import {
  aggregateAnalysis,
  inferCategory,
  runDeterministicAnalysis,
} from './classifier';
import type {
  AnalysisResponse,
  ClassifiedItem,
  FeedbackInput,
  ThemeLabel,
} from './types';

const VALID_LABELS = new Set<ThemeLabel>([
  'POST_SERVICE_MEMORY_GAP',
  'CATEGORY_AMNESIA',
  'PREVENTIVE_UPKEEP_BLIND_SPOT',
  'LOCAL_PROVIDER_LOCK_IN',
  'OUT_OF_SCOPE_SUPPLY_OR_PRICING',
]);

const SYSTEM_PROMPT = `You are an Associate Product Manager (Consumer Growth) at Urban Company analyzing public customer feedback to uncover why satisfied first-time core-service customers churn silently within 90 days.

Classify each item into EXACTLY ONE of these 5 labels:
1. OUT_OF_SCOPE_SUPPLY_OR_PRICING: 1-2 star pro complaints, late arrivals, no-shows, rude behavior, refund disputes, discount/coupon demands, pricing complaints, InstaHelp issues, or redo disputes. (Bias mitigation: removes Negativity Bias.)
2. POST_SERVICE_MEMORY_GAP: Satisfied/neutral user forgets exact package, spare part, chemical, gas type, stylist notes, or warranty details from a past visit due to missing home/service memory.
3. CATEGORY_AMNESIA: Satisfied user loves UC for one category (e.g. Salon or Cleaning) and forgets UC covers other home verticals (Plumbing, Electrical, Appliance repair), searching Google or rivals instead.
4. PREVENTIVE_UPKEEP_BLIND_SPOT: Satisfied user lacks visibility into maintenance intervals (RO filter, AC pre-summer service, geyser descaling, chimney cleaning) and only reacts on breakdown.
5. LOCAL_PROVIDER_LOCK_IN: Satisfied user saves a technician's or beautician's personal phone/WhatsApp number or relies on apartment MyGate/RWA contacts to rebook directly off-platform.

Return valid JSON only: {"results": [{"index": 0, "predicted_label": "...", "confidence": 0.9, "rationale": "...", "matched_signals": ["..."]}]}`;

interface RawLlmResult {
  index?: number;
  predicted_label?: string;
  confidence?: number;
  rationale?: string;
  matched_signals?: string[];
}

function mapLlmResults(
  items: FeedbackInput[],
  rawResults: RawLlmResult[],
  mode: 'gemini' | 'openai'
): AnalysisResponse | null {
  if (!Array.isArray(rawResults) || rawResults.length !== items.length) {
    return null;
  }

  const classified: ClassifiedItem[] = items.map((item, idx) => {
    const match = rawResults.find((r) => r.index === idx) ?? rawResults[idx];
    const label = match?.predicted_label as ThemeLabel;
    if (!VALID_LABELS.has(label)) {
      throw new Error(`Invalid label from ${mode}: ${String(match?.predicted_label)}`);
    }
    const inScope = label !== 'OUT_OF_SCOPE_SUPPLY_OR_PRICING';
    return {
      id: item.id ?? idx + 1,
      source: item.source?.trim() || 'Pasted User Feedback',
      category: item.category?.trim() || inferCategory(item.text),
      rating: typeof item.rating === 'number' ? item.rating : null,
      text: item.text.trim(),
      predicted_label: label,
      in_scope_predicted: inScope,
      has_actionable_churn_signal: inScope,
      confidence:
        typeof match?.confidence === 'number'
          ? Math.max(0.5, Math.min(0.99, Number(match.confidence.toFixed(2))))
          : 0.88,
      rationale:
        match?.rationale?.trim() ||
        `Classified as ${label} via ${mode.toUpperCase()} semantic pass.`,
      matched_signals: Array.isArray(match?.matched_signals)
        ? match.matched_signals.slice(0, 4)
        : [mode],
      filter_stage: inScope ? 'SILENT_CHURN_ISOLATED' : 'NEGATIVITY_BIAS_FILTERED',
    };
  });

  return aggregateAnalysis(classified, mode, 'api');
}

async function callN8nWebhook(
  items: FeedbackInput[],
  webhookUrl: string
): Promise<AnalysisResponse | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data = (await response.json()) as Partial<AnalysisResponse>;
    if (!Array.isArray(data.classifications) || data.classifications.length !== items.length) {
      return null;
    }
    const normalized: ClassifiedItem[] = data.classifications.map((c, idx) => {
      const label = VALID_LABELS.has(c.predicted_label)
        ? c.predicted_label
        : 'OUT_OF_SCOPE_SUPPLY_OR_PRICING';
      const inScope = label !== 'OUT_OF_SCOPE_SUPPLY_OR_PRICING';
      return {
        id: c.id ?? items[idx]?.id ?? idx + 1,
        source: c.source ?? items[idx]?.source ?? 'Public Feedback',
        category: c.category ?? items[idx]?.category ?? 'General Home Service',
        rating: c.rating ?? items[idx]?.rating ?? null,
        text: c.text ?? items[idx]?.text ?? '',
        predicted_label: label,
        in_scope_predicted: inScope,
        has_actionable_churn_signal: c.has_actionable_churn_signal ?? inScope,
        confidence: typeof c.confidence === 'number' ? c.confidence : 0.88,
        rationale: c.rationale || 'Classified via live n8n webhook.',
        matched_signals: Array.isArray(c.matched_signals) ? c.matched_signals : ['n8n_webhook'],
        filter_stage: inScope ? 'SILENT_CHURN_ISOLATED' : 'NEGATIVITY_BIAS_FILTERED',
      };
    });
    return aggregateAnalysis(normalized, 'n8n-webhook', 'n8n-webhook');
  } finally {
    clearTimeout(timeout);
  }
}

async function callGemini(items: FeedbackInput[], apiKey: string): Promise<AnalysisResponse | null> {
  const payload = items.map((item, index) => ({
    index,
    source: item.source ?? 'Unknown',
    category: item.category ?? 'General',
    rating: item.rating ?? null,
    text: item.text,
  }));

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: JSON.stringify(payload) }] }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) return null;
  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return null;

  const parsed = JSON.parse(rawText) as { results?: RawLlmResult[] };
  return mapLlmResults(items, parsed.results ?? [], 'gemini');
}

async function callOpenAI(items: FeedbackInput[], apiKey: string): Promise<AnalysisResponse | null> {
  const payload = items.map((item, index) => ({
    index,
    source: item.source ?? 'Unknown',
    category: item.category ?? 'General',
    rating: item.rating ?? null,
    text: item.text,
  }));

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: JSON.stringify(payload) },
      ],
    }),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) return null;

  const parsed = JSON.parse(rawText) as { results?: RawLlmResult[] };
  return mapLlmResults(items, parsed.results ?? [], 'openai');
}

export async function analyzeWithBestAvailableEngine(
  items: FeedbackInput[],
  env: Record<string, string | undefined>,
  options?: { n8nWebhookUrl?: string; preferBuiltin?: boolean }
): Promise<AnalysisResponse> {
  const n8nUrl = (options?.n8nWebhookUrl ?? env.N8N_WEBHOOK_URL)?.trim();
  const geminiKey = env.GEMINI_API_KEY?.trim();
  const openaiKey = env.OPENAI_API_KEY?.trim();

  if (!options?.preferBuiltin && n8nUrl) {
    try {
      const n8nResult = await callN8nWebhook(items, n8nUrl);
      if (n8nResult) return n8nResult;
    } catch {
      // Fall through cleanly to LLM or deterministic classifier
    }
  }

  // For large corpora (> 45 items), use deterministic scoring by default to keep API response fast and predictable
  if (items.length <= 45 && geminiKey) {
    try {
      const geminiResult = await callGemini(items, geminiKey);
      if (geminiResult) return geminiResult;
    } catch {
      // Fall through cleanly
    }
  }

  if (items.length <= 45 && openaiKey) {
    try {
      const openaiResult = await callOpenAI(items, openaiKey);
      if (openaiResult) return openaiResult;
    } catch {
      // Fall through cleanly
    }
  }

  return runDeterministicAnalysis(items, 'api');
}
