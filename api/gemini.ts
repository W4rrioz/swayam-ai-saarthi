import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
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

declare const process: { env: Record<string, string | undefined> };

export interface VercelRequestLike {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

export interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface GeminiRequestBody {
  action?: unknown;
  payload?: unknown;
}

const UPSTREAM_TIMEOUT_MS = 25_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_WINDOW_STR = '1 m' as const;

// Best-effort in-memory rate limiter for local dev only; on serverless without
// Upstash Redis, cold starts and concurrent instances do not share memory.
const memoryRateStore = new Map<string, number[]>();

let cachedUpstashKey: string | null = null;
let cachedUpstashLimiter: Ratelimit | null = null;

function getHeader(
  headers: Record<string, string | string[] | undefined> | undefined,
  name: string
): string | undefined {
  if (!headers) return undefined;
  const direct = headers[name];
  if (direct !== undefined) {
    return Array.isArray(direct) ? direct[0] : direct;
  }
  const target = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === target) {
      return Array.isArray(value) ? value[0] : value;
    }
  }
  return undefined;
}

function getClientIp(req: VercelRequestLike): string {
  const xff = getHeader(req.headers, 'x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = getHeader(req.headers, 'x-real-ip')?.trim();
  if (realIp) return realIp;
  const remote = req.socket?.remoteAddress?.trim();
  if (remote) return remote;
  return 'unknown';
}

function checkMemoryRateLimit(identifier: string): { success: boolean; reset: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (memoryRateStore.get(identifier) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    memoryRateStore.set(identifier, recent);
    const reset = recent[0] + RATE_LIMIT_WINDOW_MS;
    return { success: false, reset };
  }

  recent.push(now);
  memoryRateStore.set(identifier, recent);

  if (memoryRateStore.size > 500) {
    for (const [key, timestamps] of memoryRateStore.entries()) {
      const alive = timestamps.filter((ts) => ts > windowStart);
      if (alive.length === 0) {
        memoryRateStore.delete(key);
      } else {
        memoryRateStore.set(key, alive);
      }
    }
  }

  return { success: true, reset: now + RATE_LIMIT_WINDOW_MS };
}

function getUpstashLimiter(): Ratelimit | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  const cacheKey = `${url}\0${token}`;
  if (cachedUpstashLimiter && cachedUpstashKey === cacheKey) {
    return cachedUpstashLimiter;
  }

  const redis = new Redis({ url, token });
  cachedUpstashLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW_STR),
    prefix: 'swayam:ratelimit:gemini',
  });
  cachedUpstashKey = cacheKey;
  return cachedUpstashLimiter;
}

async function checkRateLimit(identifier: string): Promise<{ success: boolean; reset: number }> {
  const upstash = getUpstashLimiter();
  if (upstash) {
    try {
      const res = await upstash.limit(identifier);
      return { success: res.success, reset: res.reset };
    } catch {
      // Fall back to in-memory limiter if Upstash is temporarily unreachable
    }
  }
  return checkMemoryRateLimit(identifier);
}

const utf8Encoder = new TextEncoder();

function utf8ByteLength(text: string): number {
  return utf8Encoder.encode(text).byteLength;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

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

  const clientIp = getClientIp(req);
  const rate = await checkRateLimit(clientIp);
  if (!rate.success) {
    const retryAfterSeconds = Math.max(1, Math.ceil((rate.reset - Date.now()) / 1000));
    res.setHeader('Retry-After', String(retryAfterSeconds));
    res.status(429).json({
      error: 'Too many requests. Please wait a moment and try again.',
      code: 'RATE_LIMITED',
    });
    return;
  }

  const contentLengthHeader = getHeader(req.headers, 'content-length');
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_REQUEST_BODY_BYTES) {
      res.status(413).json({
        error: 'Request body exceeds the maximum allowed size.',
        code: 'PAYLOAD_TOO_LARGE',
      });
      return;
    }
  }

  let rawBody: unknown;
  try {
    rawBody = req.body;
  } catch {
    res.status(400).json({ error: 'Invalid JSON request body.', code: 'INVALID_INPUT' });
    return;
  }

  let parsedBody: unknown;
  if (typeof rawBody === 'string') {
    if (utf8ByteLength(rawBody) > MAX_REQUEST_BODY_BYTES) {
      res.status(413).json({
        error: 'Request body exceeds the maximum allowed size.',
        code: 'PAYLOAD_TOO_LARGE',
      });
      return;
    }
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body.', code: 'INVALID_INPUT' });
      return;
    }
  } else if (rawBody !== undefined && rawBody !== null) {
    try {
      const serialized = JSON.stringify(rawBody);
      if (utf8ByteLength(serialized) > MAX_REQUEST_BODY_BYTES) {
        res.status(413).json({
          error: 'Request body exceeds the maximum allowed size.',
          code: 'PAYLOAD_TOO_LARGE',
        });
        return;
      }
      parsedBody = rawBody;
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body.', code: 'INVALID_INPUT' });
      return;
    }
  }

  if (!isPlainRecord(parsedBody)) {
    res.status(400).json({ error: 'Request body must be a JSON object.', code: 'INVALID_INPUT' });
    return;
  }

  const body = parsedBody as GeminiRequestBody;
  if (!isValidAiAction(body.action)) {
    res.status(400).json({
      error: typeof body.action === 'string' && body.action ? 'Unknown AI action.' : 'Missing required "action" field.',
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
