import type { FeedbackRating, ValidatedFeedback } from '../../shared/feedback';
import type { AiAction } from '../../shared/prompts';
import type { ClassLevel, LanguageCode } from '../types/app';

export type { FeedbackRating };

export interface SubmitFeedbackInput {
  action: AiAction;
  rating: FeedbackRating;
  language: LanguageCode;
  classLevel?: string | number | null;
  timestamp?: string;
}

export interface SubmitFeedbackResult {
  ok: boolean;
  rateLimited?: boolean;
}

export function parseFeedbackClassLevel(value?: string | number | null): ClassLevel | undefined {
  if (typeof value === 'number') {
    return value === 8 || value === 9 || value === 10 || value === 11 || value === 12
      ? value
      : undefined;
  }
  if (typeof value === 'string') {
    const match = value.match(/\b(8|9|10|11|12)\b/);
    if (match) {
      const parsed = Number(match[1]);
      if (parsed === 8 || parsed === 9 || parsed === 10 || parsed === 11 || parsed === 12) {
        return parsed;
      }
    }
  }
  return undefined;
}

/**
 * Constructs a strictly allowlisted payload (action, rating, language, optional classLevel,
 * timestamp only) so question text, prompts, and user identifiers are never transmitted.
 */
export function buildFeedbackPayload(input: SubmitFeedbackInput): ValidatedFeedback {
  const classLevel = parseFeedbackClassLevel(input.classLevel);
  const timestamp =
    typeof input.timestamp === 'string' && input.timestamp.trim().length > 0
      ? input.timestamp.trim()
      : new Date().toISOString();

  return {
    action: input.action,
    rating: input.rating,
    language: input.language,
    ...(classLevel !== undefined ? { classLevel } : {}),
    timestamp,
  };
}

export async function submitAiFeedback(input: SubmitFeedbackInput): Promise<SubmitFeedbackResult> {
  try {
    const payload = buildFeedbackPayload(input);
    const response = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    if (response.status === 429) {
      return { ok: false, rateLimited: true };
    }
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}
