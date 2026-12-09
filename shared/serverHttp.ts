import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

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

export interface RateLimitConfig {
  prefix: string;
  maxRequests: number;
  windowMs: number;
  windowStr: `${number} s` | `${number} m` | `${number} h` | `${number} d`;
}

export interface RateLimitResult {
  success: boolean;
  reset: number;
}

export interface RateLimiter {
  checkRateLimit: (identifier: string) => Promise<RateLimitResult>;
}

const utf8Encoder = new TextEncoder();

export function utf8ByteLength(text: string): number {
  return utf8Encoder.encode(text).byteLength;
}

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function getHeader(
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

export function getClientIp(req: VercelRequestLike): string {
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

export function createRateLimiter(config: RateLimitConfig): RateLimiter {
  // Best-effort in-memory rate limiter for local dev only; on serverless without
  // Upstash Redis, cold starts and concurrent instances do not share memory.
  const memoryRateStore = new Map<string, number[]>();
  let cachedUpstashKey: string | null = null;
  let cachedUpstashLimiter: Ratelimit | null = null;

  function checkMemoryRateLimit(identifier: string): RateLimitResult {
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const recent = (memoryRateStore.get(identifier) ?? []).filter((ts) => ts > windowStart);

    if (recent.length >= config.maxRequests) {
      memoryRateStore.set(identifier, recent);
      const reset = recent[0] + config.windowMs;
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

    return { success: true, reset: now + config.windowMs };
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
      limiter: Ratelimit.slidingWindow(config.maxRequests, config.windowStr),
      prefix: config.prefix,
    });
    cachedUpstashKey = cacheKey;
    return cachedUpstashLimiter;
  }

  return {
    async checkRateLimit(identifier: string): Promise<RateLimitResult> {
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
    },
  };
}

export async function enforceRateLimit(
  req: VercelRequestLike,
  res: VercelResponseLike,
  limiter: RateLimiter
): Promise<boolean> {
  const clientIp = getClientIp(req);
  const rate = await limiter.checkRateLimit(clientIp);
  if (rate.success) return true;

  const retryAfterSeconds = Math.max(1, Math.ceil((rate.reset - Date.now()) / 1000));
  res.setHeader('Retry-After', String(retryAfterSeconds));
  res.status(429).json({
    error: 'Too many requests. Please wait a moment and try again.',
    code: 'RATE_LIMITED',
  });
  return false;
}

export function parseJsonRequestBody(
  req: VercelRequestLike,
  res: VercelResponseLike,
  maxBytes: number
): Record<string, unknown> | null {
  const contentLengthHeader = getHeader(req.headers, 'content-length');
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
      res.status(413).json({
        error: 'Request body exceeds the maximum allowed size.',
        code: 'PAYLOAD_TOO_LARGE',
      });
      return null;
    }
  }

  let rawBody: unknown;
  try {
    rawBody = req.body;
  } catch {
    res.status(400).json({ error: 'Invalid JSON request body.', code: 'INVALID_INPUT' });
    return null;
  }

  let parsedBody: unknown;
  if (typeof rawBody === 'string') {
    if (utf8ByteLength(rawBody) > maxBytes) {
      res.status(413).json({
        error: 'Request body exceeds the maximum allowed size.',
        code: 'PAYLOAD_TOO_LARGE',
      });
      return null;
    }
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body.', code: 'INVALID_INPUT' });
      return null;
    }
  } else if (rawBody !== undefined && rawBody !== null) {
    try {
      const serialized = JSON.stringify(rawBody);
      if (utf8ByteLength(serialized) > maxBytes) {
        res.status(413).json({
          error: 'Request body exceeds the maximum allowed size.',
          code: 'PAYLOAD_TOO_LARGE',
        });
        return null;
      }
      parsedBody = rawBody;
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body.', code: 'INVALID_INPUT' });
      return null;
    }
  }

  if (!isPlainRecord(parsedBody)) {
    res.status(400).json({ error: 'Request body must be a JSON object.', code: 'INVALID_INPUT' });
    return null;
  }

  return parsedBody;
}
