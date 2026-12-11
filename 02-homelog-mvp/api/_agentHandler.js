import { evaluateHouseholdDeterministic } from '../src/engine/lifecycleEngine.js';

const SYSTEM_GUARDRAIL_PROMPT = `You are the HomeLog by UC Customer-Owned Upkeep Agent.
You have exactly 3 tools:
1. check_lifecycle_interval
2. read_user_service_log
3. enforce_anti_nudge_guardrail

STRICT GUARDRAILS (NEVER VIOLATE):
- Zero UC scraping or account access.
- Zero discounts, coupons, promo codes, memberships, or pricing claims.
- Zero auto-booking or messaging professionals.
- Anti-Nudge Guarantee: Never recommend service for any item flagged healthy by enforce_anti_nudge_guardrail.

Given the deterministic tool evaluation JSON below, return ONLY a compact JSON object with:
{
  "agentSummary": "1 concise sentence summarizing the household upkeep state and any blocked nudges.",
  "consolidatedHeadline": "Short title for the consolidated check section if upcoming items exist, else null",
  "consolidatedSummary": "1-2 sentences explaining why bundling upcoming checks (or staying silent when healthy) protects the household."
}`;

async function enrichWithGemini(apiKey, deterministicResult) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `${SYSTEM_GUARDRAIL_PROMPT}\n\nEvaluation:\n${JSON.stringify({
                    householdContext: deterministicResult.householdContext,
                    healthyItems: deterministicResult.healthyItems.map((i) => ({
                      serviceName: i.serviceName,
                      remainingWeeks: i.remainingWeeks,
                      badge: i.badge,
                    })),
                    upcomingItems: deterministicResult.upcomingItems.map((i) => ({
                      serviceName: i.serviceName,
                      windowLabel: i.windowLabel,
                      recalledNote: i.recalledNote,
                    })),
                    blockedNudgeCount: deterministicResult.metrics.blockedNudgeCount,
                  })}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!response.ok) return null;
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function enrichWithOpenAI(apiKey, deterministicResult) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_GUARDRAIL_PROMPT },
          {
            role: 'user',
            content: JSON.stringify({
              householdContext: deterministicResult.householdContext,
              healthyItems: deterministicResult.healthyItems.map((i) => ({
                serviceName: i.serviceName,
                remainingWeeks: i.remainingWeeks,
                badge: i.badge,
              })),
              upcomingItems: deterministicResult.upcomingItems.map((i) => ({
                serviceName: i.serviceName,
                windowLabel: i.windowLabel,
                recalledNote: i.recalledNote,
              })),
              blockedNudgeCount: deterministicResult.metrics.blockedNudgeCount,
            }),
          },
        ],
      }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) return null;
    return JSON.parse(text);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function containsProhibitedCopy(text) {
  if (!text || typeof text !== 'string') return false;
  return /coupon|discount|promo|voucher|cashback|auto[- ]?book|scrape/i.test(text);
}

export async function handleHomelogAgentRequest(body, env = process.env) {
  const deterministic = evaluateHouseholdDeterministic(body || {});
  const geminiKey = (env.GEMINI_API_KEY || '').trim();
  const openAiKey = (env.OPENAI_API_KEY || '').trim();

  let llmPatch = null;
  let activeEngine = deterministic.engineMode;

  if (geminiKey) {
    llmPatch = await enrichWithGemini(geminiKey, deterministic);
    if (llmPatch) activeEngine = 'gemini-api-with-guardrails';
  } else if (openAiKey) {
    llmPatch = await enrichWithOpenAI(openAiKey, deterministic);
    if (llmPatch) activeEngine = 'openai-api-with-guardrails';
  }

  if (llmPatch) {
    const safeAgentSummary =
      llmPatch.agentSummary && !containsProhibitedCopy(llmPatch.agentSummary)
        ? llmPatch.agentSummary
        : null;
    const safeConsolidatedSummary =
      llmPatch.consolidatedSummary && !containsProhibitedCopy(llmPatch.consolidatedSummary)
        ? llmPatch.consolidatedSummary
        : null;
    const safeConsolidatedHeadline =
      deterministic.upcomingItems.length > 0 &&
      llmPatch.consolidatedHeadline &&
      !containsProhibitedCopy(llmPatch.consolidatedHeadline)
        ? llmPatch.consolidatedHeadline
        : null;

    if (safeAgentSummary) {
      deterministic.agentSummary = safeAgentSummary;
    }
    if (safeConsolidatedHeadline) {
      deterministic.consolidatedCheck.headline = safeConsolidatedHeadline;
    }
    if (safeConsolidatedSummary && deterministic.upcomingItems.length > 0) {
      deterministic.consolidatedCheck.summary = safeConsolidatedSummary;
    }
  }

  if (!deterministic.agentSummary) {
    const healthyCount = deterministic.healthyItems.length;
    const upcomingCount = deterministic.upcomingItems.length;
    deterministic.agentSummary =
      upcomingCount === 0
        ? `Evaluated ${healthyCount} logged service${healthyCount === 1 ? '' : 's'}. All items remain inside healthy lifecycle windows; ${deterministic.metrics.blockedNudgeCount} premature nudge${deterministic.metrics.blockedNudgeCount === 1 ? ' was' : 's were'} blocked.`
        : `Evaluated ${healthyCount + upcomingCount} logged services: ${upcomingCount} entering preventive 30 to 60 day recall window and ${healthyCount} protected by anti-nudge guardrail.`;
  }

  deterministic.engineMode = activeEngine;
  return deterministic;
}
