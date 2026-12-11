import { analyzeWithBestAvailableEngine } from '../../src/engine/llmClassifier';
import type { FeedbackInput } from '../../src/engine/types';

function getEnv(): Record<string, string | undefined> {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env ?? {};
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed. Use POST /api/analyze.' }),
      { status: 405, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = (await req.json()) as {
      items?: FeedbackInput[];
      n8nWebhookUrl?: string;
      preferBuiltin?: boolean;
    };
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Request body must include a non-empty "items" array.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const result = await analyzeWithBestAvailableEngine(items, getEnv(), {
      n8nWebhookUrl: body.n8nWebhookUrl,
      preferBuiltin: body.preferBuiltin,
    });
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected analysis error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
