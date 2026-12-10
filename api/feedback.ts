import {
  FeedbackValidationError,
  MAX_FEEDBACK_BODY_BYTES,
  validateFeedbackPayload,
  type ValidatedFeedback,
} from '../shared/feedback';
import {
  createRateLimiter,
  enforceRateLimit,
  parseJsonRequestBody,
  requireJsonContentType,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../shared/serverHttp';

export type { VercelRequestLike, VercelResponseLike };

const feedbackRateLimiter = createRateLimiter({
  prefix: 'swayam:ratelimit:feedback',
  maxRequests: 30,
  windowMs: 60_000,
  windowStr: '1 m',
});

export async function handleFeedbackRequest(
  req: VercelRequestLike,
  res: VercelResponseLike,
  onRecord?: (feedback: ValidatedFeedback) => void
): Promise<void> {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use POST.', code: 'INVALID_INPUT' });
    return;
  }

  if (!requireJsonContentType(req, res)) return;

  const allowed = await enforceRateLimit(req, res, feedbackRateLimiter);
  if (!allowed) return;

  const parsedBody = parseJsonRequestBody(req, res, MAX_FEEDBACK_BODY_BYTES);
  if (!parsedBody) return;

  let validated: ValidatedFeedback;
  try {
    validated = validateFeedbackPayload(parsedBody);
  } catch (err) {
    if (err instanceof FeedbackValidationError) {
      res.status(400).json({ error: err.message, code: 'INVALID_INPUT' });
      return;
    }
    res.status(400).json({ error: 'Invalid feedback payload.', code: 'INVALID_INPUT' });
    return;
  }

  // Only allowlisted aggregate metadata is emitted; question text and client IPs are never logged.
  const safeRecord: ValidatedFeedback = {
    action: validated.action,
    rating: validated.rating,
    language: validated.language,
    ...(validated.classLevel !== undefined ? { classLevel: validated.classLevel } : {}),
    timestamp: validated.timestamp,
  };

  if (onRecord) {
    onRecord(safeRecord);
  } else {
    console.info(JSON.stringify({ event: 'ai_feedback', ...safeRecord }));
  }

  res.status(200).json({ ok: true });
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  return handleFeedbackRequest(req, res);
}
