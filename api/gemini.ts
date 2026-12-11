import {
  MAX_REQUEST_BODY_BYTES,
  PromptValidationError,
  buildPrompt,
  isValidAiAction,
  validateAiJsonOutput,
} from '../shared/prompts';
import { AiProviderError, resolveAiProvider } from '../shared/provider';
import {
  HELPLINES,
  buildSupportMessage,
  detectPayloadCrisis,
} from '../shared/safety';
import {
  createRateLimiter,
  enforceDailyAiCap,
  enforceRateLimit,
  hmacServerIdentifier,
  parseJsonRequestBody,
  requireJsonContentType,
  resolvePositiveIntEnv,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../shared/serverHttp';
import { verifySupabaseUserFromRequest } from '../shared/supabaseServer';

export type { VercelRequestLike, VercelResponseLike };

declare const process: { env: Record<string, string | undefined> };

interface GeminiRequestBody {
  action?: unknown;
  payload?: unknown;
}

// Schools, cyber cafés, and mobile carriers often share public IPs across many students,
// so the owner may need to set a higher AI_RATE_LIMIT_PER_MIN value in production.
const DEFAULT_AI_RATE_LIMIT_PER_MIN = 20;

const geminiRateLimiter = createRateLimiter({
  prefix: 'swayam:ratelimit:gemini',
  maxRequests: () => resolvePositiveIntEnv(process.env.AI_RATE_LIMIT_PER_MIN, DEFAULT_AI_RATE_LIMIT_PER_MIN),
  windowMs: 60_000,
  windowStr: '1 m',
});

const geminiUserRateLimiter = createRateLimiter({
  prefix: 'swayam:ratelimit:gemini:user',
  maxRequests: () => resolvePositiveIntEnv(process.env.AI_RATE_LIMIT_PER_MIN, DEFAULT_AI_RATE_LIMIT_PER_MIN),
  windowMs: 60_000,
  windowStr: '1 m',
});

const geminiSchoolIpBackstopLimiter = createRateLimiter({
  prefix: 'swayam:ratelimit:gemini:schoolip',
  maxRequests: () =>
    Math.max(
      resolvePositiveIntEnv(process.env.AI_RATE_LIMIT_PER_MIN, DEFAULT_AI_RATE_LIMIT_PER_MIN) * 5,
      100
    ),
  windowMs: 60_000,
  windowStr: '1 m',
});

const AI_ENABLED_TRUTHY_VALUES = new Set(['true', '1', 'on', 'yes']);

export function isAiEnabled(rawValue: string | undefined = process.env.AI_ENABLED): boolean {
  const normalized = rawValue?.trim().toLowerCase();
  if (!normalized) return false;
  return AI_ENABLED_TRUTHY_VALUES.has(normalized);
}

export async function handleGeminiRequest(
  req: VercelRequestLike,
  res: VercelResponseLike,
  apiKeyOverride?: string,
  modelOverride?: string
): Promise<void> {
  res.setHeader('Content-Type', 'application/json');

  const apiKey = (apiKeyOverride ?? process.env.GEMINI_API_KEY ?? '').trim();
  const provider = resolveAiProvider(process.env.AI_PROVIDER);
  const aiEnabled = isAiEnabled(process.env.AI_ENABLED);

  if (req.method === 'GET') {
    res.status(200).json({ available: Boolean(aiEnabled && provider && apiKey) });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use GET or POST.', code: 'INVALID_INPUT' });
    return;
  }

  if (!aiEnabled || !provider) {
    res.status(503).json({
      error: 'Live AI is switched off right now.',
      code: 'AI_DISABLED',
    });
    return;
  }

  if (!requireJsonContentType(req, res)) return;

  // Verify Supabase bearer token if present. Invalid, expired, unverified, or pending_guardian
  // accounts fall back transparently to guest IP rate limits without failing auth.
  const verifiedUser = await verifySupabaseUserFromRequest(req);
  const activeUserId =
    verifiedUser && verifiedUser.emailVerified && verifiedUser.accountStatus === 'active'
      ? verifiedUser.userId
      : undefined;

  if (activeUserId) {
    const hashedUserId = await hmacServerIdentifier('user', activeUserId, 24);
    const userAllowed = await enforceRateLimit(req, res, geminiUserRateLimiter, {
      requireDistributedInProd: true,
      identifierOverride: hashedUserId,
    });
    if (!userAllowed) return;

    const ipBackstopAllowed = await enforceRateLimit(req, res, geminiSchoolIpBackstopLimiter, {
      requireDistributedInProd: true,
    });
    if (!ipBackstopAllowed) return;
  } else {
    const allowed = await enforceRateLimit(req, res, geminiRateLimiter, {
      requireDistributedInProd: true,
    });
    if (!allowed) return;
  }

  const parsedBody = parseJsonRequestBody(req, res, MAX_REQUEST_BODY_BYTES);
  if (!parsedBody) return;

  const body = parsedBody as GeminiRequestBody;
  if (!isValidAiAction(body.action)) {
    res.status(400).json({
      error:
        typeof body.action === 'string' && body.action
          ? 'Unknown AI action.'
          : 'Missing required "action" field.',
      code: 'INVALID_INPUT',
    });
    return;
  }

  let built: ReturnType<typeof buildPrompt>;
  try {
    built = buildPrompt(body.action, body.payload);
  } catch (err) {
    if (err instanceof PromptValidationError) {
      res.status(400).json({ error: err.message, code: 'INVALID_INPUT' });
      return;
    }
    res.status(400).json({ error: 'Invalid request payload.', code: 'INVALID_INPUT' });
    return;
  }

  const crisisLevel = detectPayloadCrisis(body.action, body.payload);
  if (crisisLevel === 'high') {
    const payloadObj =
      body.payload && typeof body.payload === 'object' && !Array.isArray(body.payload)
        ? (body.payload as { language?: unknown })
        : undefined;
    const supportLang = payloadObj?.language === 'hi' ? 'hi' : 'en';
    res.status(200).json({
      support: true,
      text: buildSupportMessage(supportLang),
      helplines: HELPLINES,
    });
    return;
  }

  if (provider.id === 'gemini' && !apiKey) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
      code: 'NO_KEY',
    });
    return;
  }

  // Enforce per-user / per-IP and global daily caps only after validation & crisis short-circuit,
  // right before invoking the upstream AI provider.
  const underDailyCap = await enforceDailyAiCap(res, req, {
    ...(activeUserId ? { verifiedActiveUserId: activeUserId } : {}),
  });
  if (!underDailyCap) return;

  try {
    const result = await provider.generate({
      action: body.action,
      systemPrompt: built.systemPrompt,
      userPrompt: built.userPrompt,
      image: built.image,
      expectJson: built.expectJson,
      apiKey,
      model: modelOverride ?? process.env.GEMINI_MODEL,
    });
    if (built.expectJson) {
      const outputCheck = validateAiJsonOutput(body.action, result.text);
      if (!outputCheck.ok) {
        res.status(502).json({
          error: 'Received an unexpected response from the AI service. Please try again.',
          code: 'BAD_RESPONSE',
        });
        return;
      }
    }
    res.status(200).json({
      text: result.text,
      ...(crisisLevel === 'moderate' ? { supportHint: true } : {}),
    });
  } catch (err) {
    if (err instanceof AiProviderError) {
      if (err.retryAfterSeconds !== undefined) {
        res.setHeader('Retry-After', String(err.retryAfterSeconds));
      }
      res.status(err.status).json({ error: err.message, code: err.code });
      return;
    }
    res.status(502).json({
      error: 'Failed to reach AI service. Please try again.',
      code: 'UPSTREAM',
    });
  }
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  return handleGeminiRequest(req, res);
}
