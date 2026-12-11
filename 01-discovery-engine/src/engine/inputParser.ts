import { inferCategory } from './classifier';
import type { FeedbackInput } from './types';

export function parseFeedbackInput(raw: string): FeedbackInput[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // Attempt JSON parsing first (supports array of objects, array of strings, or { items/reviews: [...] })
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      const list = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object'
          ? ((parsed as { items?: unknown[]; reviews?: unknown[] }).items ??
            (parsed as { reviews?: unknown[] }).reviews ??
            [parsed])
          : [];

      const normalized: FeedbackInput[] = [];
      list.forEach((entry, index) => {
        if (typeof entry === 'string' && entry.trim()) {
          normalized.push({
            id: index + 1,
            source: 'Pasted JSON String',
            category: inferCategory(entry),
            rating: null,
            text: entry.trim(),
          });
        } else if (entry && typeof entry === 'object') {
          const obj = entry as Record<string, unknown>;
          const textVal = String(obj.text ?? obj.review ?? obj.comment ?? obj.body ?? '').trim();
          if (textVal) {
            normalized.push({
              id: (obj.id as number | string | undefined) ?? index + 1,
              source: typeof obj.source === 'string' ? obj.source : 'Pasted JSON',
              category:
                typeof obj.category === 'string' ? obj.category : inferCategory(textVal),
              rating: typeof obj.rating === 'number' ? obj.rating : null,
              text: textVal,
            });
          }
        }
      });

      if (normalized.length > 0) return normalized;
    } catch {
      // Fall through to plain-text line parsing
    }
  }

  // Plain-text parsing: split on blank lines or individual non-empty lines
  const lines = trimmed
    .split(/\n+/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((line) => line.length >= 8);

  return lines.map((line, index) => {
    // Support optional "Source | Rating | Text" shorthand
    const pipeParts = line.split('|').map((p) => p.trim());
    if (pipeParts.length === 3) {
      const maybeRating = Number(pipeParts[1]);
      return {
        id: index + 1,
        source: pipeParts[0] || 'Pasted Feedback',
        category: inferCategory(pipeParts[2]),
        rating: Number.isFinite(maybeRating) && maybeRating >= 1 && maybeRating <= 5 ? maybeRating : null,
        text: pipeParts[2],
      };
    }

    return {
      id: index + 1,
      source: 'Live Reviewer Paste',
      category: inferCategory(line),
      rating: null,
      text: line,
    };
  });
}
