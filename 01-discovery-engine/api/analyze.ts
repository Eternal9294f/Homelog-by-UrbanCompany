import { analyzeWithBestAvailableEngine } from '../src/engine/llmClassifier';
import type { FeedbackInput } from '../src/engine/types';

interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

function getEnv(): Record<string, string | undefined> {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env ?? {};
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use POST /api/analyze.' });
    return;
  }

  try {
    const body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body) as {
            items?: FeedbackInput[];
            n8nWebhookUrl?: string;
            preferBuiltin?: boolean;
          })
        : ((req.body ?? {}) as {
            items?: FeedbackInput[];
            n8nWebhookUrl?: string;
            preferBuiltin?: boolean;
          });

    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      res.status(400).json({ error: 'Request body must include a non-empty "items" array.' });
      return;
    }

    const result = await analyzeWithBestAvailableEngine(items, getEnv(), {
      n8nWebhookUrl: body.n8nWebhookUrl,
      preferBuiltin: body.preferBuiltin,
    });
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected analysis error';
    res.status(500).json({ error: message });
  }
}
