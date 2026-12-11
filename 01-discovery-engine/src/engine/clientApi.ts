import { runDeterministicAnalysis } from './classifier';
import type { AnalysisResponse, FeedbackInput } from './types';

export interface AnalyzeOptions {
  n8nWebhookUrl?: string;
  preferBuiltin?: boolean;
}

export async function runAnalysisRequest(
  items: FeedbackInput[],
  options?: AnalyzeOptions
): Promise<AnalysisResponse> {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items,
        n8nWebhookUrl: options?.n8nWebhookUrl?.trim() || undefined,
        preferBuiltin: options?.preferBuiltin ?? false,
      }),
    });

    if (response.ok) {
      const data = (await response.json()) as AnalysisResponse;
      if (data && Array.isArray(data.classifications)) {
        return data;
      }
    }
  } catch {
    // Fall back to identical shared engine in local-engine mode if no serverless endpoint is reachable
  }

  return runDeterministicAnalysis(items, 'local-engine');
}
