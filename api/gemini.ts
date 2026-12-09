import {
  buildGeminiGenerationConfig,
  getGeminiGenerateContentUrl,
  resolveServerGeminiModel,
} from '../shared/config';
import {
  GEMINI_SAFETY_SETTINGS,
  MAX_REQUEST_BODY_BYTES,
  PromptValidationError,
  buildPrompt,
  isValidAiAction,
} from '../shared/prompts';
import {
  createRateLimiter,
  enforceRateLimit,
  parseJsonRequestBody,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../shared/serverHttp';

export type { VercelRequestLike, VercelResponseLike };

declare const process: { env: Record<string, string | undefined> };

interface GeminiRequestBody {
  action?: unknown;
  payload?: unknown;
}

const UPSTREAM_TIMEOUT_MS = 25_000;
const geminiRateLimiter = createRateLimiter({
  prefix: 'swayam:ratelimit:gemini',
  maxRequests: 20,
  windowMs: 60_000,
  windowStr: '1 m',
});

export async function handleGeminiRequest(
  req: VercelRequestLike,
  res: VercelResponseLike,
  apiKeyOverride?: string,
  modelOverride?: string
): Promise<void> {
  res.setHeader('Content-Type', 'application/json');

  const apiKey = (apiKeyOverride ?? process.env.GEMINI_API_KEY ?? '').trim();

  if (req.method === 'GET') {
    res.status(200).json({ configured: Boolean(apiKey) });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use GET or POST.', code: 'INVALID_INPUT' });
    return;
  }

  const allowed = await enforceRateLimit(req, res, geminiRateLimiter);
  if (!allowed) return;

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

  if (!apiKey) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
      code: 'NO_KEY',
    });
    return;
  }

  const parts: Array<Record<string, unknown>> = [{ text: built.userPrompt }];
  if (built.image) {
    parts.push({
      inlineData: {
        mimeType: built.image.mimeType,
        data: built.image.data,
      },
    });
  }

  const endpoint = getGeminiGenerateContentUrl(
    resolveServerGeminiModel(modelOverride ?? process.env.GEMINI_MODEL)
  );
  const generationConfig = buildGeminiGenerationConfig(body.action, built.expectJson);

  const upstreamController = new AbortController();
  const upstreamTimer = setTimeout(() => upstreamController.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: built.systemPrompt }] },
        contents: [{ role: 'user', parts }],
        safetySettings: GEMINI_SAFETY_SETTINGS,
        generationConfig,
      }),
      signal: upstreamController.signal,
    });

    const data = (await upstream.json().catch(() => null)) as {
      candidates?: Array<{
        finishReason?: string;
        content?: { parts?: Array<{ text?: string }> };
      }>;
      promptFeedback?: { blockReason?: string };
    } | null;

    if (!upstream.ok || !data) {
      if (upstream.status === 429) {
        const retryHeader = upstream.headers?.get?.('retry-after');
        const retryNum = retryHeader ? Number(retryHeader) : NaN;
        if (Number.isFinite(retryNum) && retryNum > 0) {
          res.setHeader('Retry-After', String(Math.ceil(retryNum)));
        }
        res.status(429).json({
          error: 'AI service is temporarily busy. Please try again shortly.',
          code: 'RATE_LIMITED',
        });
        return;
      }

      if (upstream.status === 401 || upstream.status === 403) {
        res.status(502).json({
          error: 'AI service authentication failed on the server.',
          code: 'UPSTREAM',
        });
        return;
      }

      if (upstream.status === 408 || upstream.status === 504) {
        res.status(504).json({
          error: 'AI service timed out. Please try again.',
          code: 'TIMEOUT',
        });
        return;
      }

      res.status(502).json({
        error: 'AI service is temporarily unavailable. Please try again.',
        code: 'UPSTREAM',
      });
      return;
    }

    const blockReason = data.promptFeedback?.blockReason;
    const finishReason = data.candidates?.[0]?.finishReason;
    if (blockReason || finishReason === 'SAFETY' || finishReason === 'PROHIBITED_CONTENT') {
      res.status(422).json({
        error: 'This request could not be answered due to safety guidelines.',
        code: 'BLOCKED',
      });
      return;
    }

    const text =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim() ?? '';

    if (!text) {
      res.status(502).json({
        error: 'AI returned an empty response. Please try again.',
        code: 'BAD_RESPONSE',
      });
      return;
    }

    res.status(200).json({ text });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      res.status(504).json({
        error: 'AI service timed out. Please try again.',
        code: 'TIMEOUT',
      });
      return;
    }
    res.status(502).json({
      error: 'Failed to reach AI service. Please try again.',
      code: 'UPSTREAM',
    });
  } finally {
    clearTimeout(upstreamTimer);
  }
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  return handleGeminiRequest(req, res);
}
