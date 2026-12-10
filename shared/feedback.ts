import type { ClassLevel, LanguageCode } from '../src/types/app';
import { isValidAiAction, isValidLanguageCode, type AiAction } from './prompts';

export const MAX_FEEDBACK_BODY_BYTES = 2048;

export type FeedbackRating = 'up' | 'down';

export interface ValidatedFeedback {
  action: AiAction;
  rating: FeedbackRating;
  language: LanguageCode;
  classLevel?: ClassLevel;
  timestamp: string;
}

export class FeedbackValidationError extends Error {
  readonly code = 'INVALID_INPUT' as const;

  constructor(message: string) {
    super(message);
    this.name = 'FeedbackValidationError';
  }
}

const ALLOWED_FEEDBACK_KEYS = new Set(['action', 'rating', 'language', 'classLevel', 'timestamp']);

const VALID_CLASS_LEVELS = new Set<number>([8, 9, 10, 11, 12]);
const ISO_TIMESTAMP_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/;

export function validateFeedbackPayload(raw: unknown): ValidatedFeedback {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new FeedbackValidationError('Feedback body must be a JSON object.');
  }

  const record = raw as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (!ALLOWED_FEEDBACK_KEYS.has(key)) {
      throw new FeedbackValidationError(
        `Unexpected field "${key}". Feedback accepts only action, rating, language, classLevel, and timestamp.`
      );
    }
  }

  if (!isValidAiAction(record.action)) {
    throw new FeedbackValidationError('Invalid or missing feedback action.');
  }

  if (record.rating !== 'up' && record.rating !== 'down') {
    throw new FeedbackValidationError('Rating must be "up" or "down".');
  }

  if (!isValidLanguageCode(record.language)) {
    throw new FeedbackValidationError('Invalid or missing language code.');
  }

  let classLevel: ClassLevel | undefined;
  if (record.classLevel !== undefined && record.classLevel !== null) {
    if (
      typeof record.classLevel !== 'number' ||
      !Number.isInteger(record.classLevel) ||
      !VALID_CLASS_LEVELS.has(record.classLevel)
    ) {
      throw new FeedbackValidationError('classLevel must be an integer between 8 and 12.');
    }
    classLevel = record.classLevel as ClassLevel;
  }

  if (typeof record.timestamp !== 'string') {
    throw new FeedbackValidationError('timestamp must be an ISO-8601 string.');
  }
  const trimmedTimestamp = record.timestamp.trim();
  if (
    trimmedTimestamp.length === 0 ||
    trimmedTimestamp.length > 40 ||
    !ISO_TIMESTAMP_PATTERN.test(trimmedTimestamp) ||
    !Number.isFinite(Date.parse(trimmedTimestamp))
  ) {
    throw new FeedbackValidationError('timestamp must be a valid ISO-8601 date string.');
  }

  return {
    action: record.action,
    rating: record.rating,
    language: record.language,
    ...(classLevel !== undefined ? { classLevel } : {}),
    timestamp: trimmedTimestamp,
  };
}
