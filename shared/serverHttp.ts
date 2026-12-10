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
  maxRequests: number | (() => number);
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

const STRICTER_FALLBACK_MAX_PER_MIN = 5;
const DEFAULT_AI_DAILY_REQUEST_CAP = 3000;
// Schools, cyber cafés, and mobile carriers share public IPs across many students,
// so the owner may need to raise AI_DAILY_PER_IP_CAP in production.
const DEFAULT_AI_DAILY_PER_IP_CAP = 400;
const DEFAULT_AI_DAILY_PER_USER_CAP = 100;
const DAILY_KEY_TTL_SECONDS = 90_000; // ~25 hours so UTC-day counters outlive the full day safely

const utf8Encoder = new TextEncoder();
let ephemeralInstanceSalt: string | null = null;
let loggedMissingSaltInProd = false;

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

export function resolvePositiveIntEnv(
  envValue: string | undefined,
  fallback: number,
  min = 1
): number {
  if (!envValue) return fallback;
  const parsed = Number(envValue.trim());
  if (!Number.isInteger(parsed) || parsed < min) return fallback;
  return parsed;
}

export function isUpstashConfigured(): boolean {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  return Boolean(url && token);
}

/**
 * Derives client IP safely:
 * - On Vercel (`VERCEL` set): uses `x-vercel-forwarded-for`.
 * - Outside Vercel (or fallback): uses `x-real-ip` by default.
 * - Trusts first `x-forwarded-for` entry ONLY when `TRUST_PROXY_XFF=true`.
 */
export function getClientIp(req: VercelRequestLike): string {
  const vercelFlag = process.env.VERCEL?.trim().toLowerCase();
  const isVercel = Boolean(vercelFlag && vercelFlag !== '0' && vercelFlag !== 'false');

  if (isVercel) {
    const vercelIp = getHeader(req.headers, 'x-vercel-forwarded-for')?.split(',')[0]?.trim();
    if (vercelIp) return vercelIp;
  }

  if (process.env.TRUST_PROXY_XFF === 'true') {
    const xff = getHeader(req.headers, 'x-forwarded-for')?.split(',')[0]?.trim();
    if (xff) return xff;
  }

  const realIp = getHeader(req.headers, 'x-real-ip')?.trim();
  if (realIp) return realIp;

  const remote = req.socket?.remoteAddress?.trim();
  if (remote) return remote;

  return 'unknown';
}

function getOrCreateEphemeralSalt(): string {
  if (!ephemeralInstanceSalt) {
    const bytes = new Uint8Array(32);
    globalThis.crypto.getRandomValues(bytes);
    ephemeralInstanceSalt = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return ephemeralInstanceSalt;
}

function getRateLimitSalt(): string {
  const configured = process.env.RATE_LIMIT_SALT?.trim();
  if (configured) return configured;

  const isProd =
    process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
  if (isProd && !loggedMissingSaltInProd) {
    loggedMissingSaltInProd = true;
    console.error(
      '[swayam] RATE_LIMIT_SALT is missing in production; using an ephemeral per-instance salt.'
    );
  }
  return getOrCreateEphemeralSalt();
}

/**
 * Returns a truncated hex HMAC-SHA-256 keyed by RATE_LIMIT_SALT so raw IPs,
 * user IDs, and guardian emails are never stored or sent in plain form.
 */
export async function hmacServerIdentifier(
  prefix: string,
  value: string,
  hexLength = 24
): Promise<string> {
  const salt = getRateLimitSalt();
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    utf8Encoder.encode(salt),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await globalThis.crypto.subtle.sign('HMAC', key, utf8Encoder.encode(value));
  const hex = Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex.slice(0, hexLength)}`;
}

/**
 * Returns a truncated hex HMAC-SHA-256 of the client IP keyed by RATE_LIMIT_SALT
 * so raw IPs are never persisted or transmitted to external stores.
 */
export async function hashClientIp(ip: string): Promise<string> {
  return hmacServerIdentifier('ip', ip, 24);
}

let cachedRedisKey: string | null = null;
let cachedRedisClient: Redis | null = null;

function getUpstashRedisClient(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  const cacheKey = `${url}\0${token}`;
  if (cachedRedisClient && cachedRedisKey === cacheKey) {
    return cachedRedisClient;
  }
  cachedRedisClient = new Redis({ url, token });
  cachedRedisKey = cacheKey;
  return cachedRedisClient;
}

export function createRateLimiter(config: RateLimitConfig): RateLimiter {
  // Best-effort in-memory rate limiter for local dev or fallback when Redis is unavailable.
  const memoryRateStore = new Map<string, number[]>();
  let cachedUpstashKey: string | null = null;
  let cachedUpstashLimiter: Ratelimit | null = null;

  function resolveMaxRequests(): number {
    return typeof config.maxRequests === 'function' ? config.maxRequests() : config.maxRequests;
  }

  function checkMemoryRateLimit(identifier: string, limitOverride?: number): RateLimitResult {
    const limit = Math.max(1, limitOverride ?? resolveMaxRequests());
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const recent = (memoryRateStore.get(identifier) ?? []).filter((ts) => ts > windowStart);

    if (recent.length >= limit) {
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

    const maxRequests = resolveMaxRequests();
    const cacheKey = `${url}\0${token}\0${config.prefix}\0${maxRequests}\0${config.windowStr}`;
    if (cachedUpstashLimiter && cachedUpstashKey === cacheKey) {
      return cachedUpstashLimiter;
    }

    const redis = getUpstashRedisClient() ?? new Redis({ url, token });
    cachedUpstashLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(maxRequests, config.windowStr),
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
          // If Upstash fails at runtime, fall back to a stricter 5 req/min in-memory limit.
          const stricterCap = Math.min(resolveMaxRequests(), STRICTER_FALLBACK_MAX_PER_MIN);
          return checkMemoryRateLimit(identifier, stricterCap);
        }
      }
      return checkMemoryRateLimit(identifier);
    },
  };
}

export async function enforceRateLimit(
  req: VercelRequestLike,
  res: VercelResponseLike,
  limiter: RateLimiter,
  options?: { requireDistributedInProd?: boolean; identifierOverride?: string }
): Promise<boolean> {
  if (
    options?.requireDistributedInProd &&
    process.env.VERCEL_ENV === 'production' &&
    !isUpstashConfigured() &&
    process.env.ALLOW_IN_MEMORY_RATE_LIMIT !== 'true'
  ) {
    res.status(503).json({
      error: 'AI rate-limiting service is not configured on the server.',
      code: 'SERVICE_MISCONFIGURED',
    });
    return false;
  }

  const identifier =
    options?.identifierOverride ?? (await hashClientIp(getClientIp(req)));
  const rate = await limiter.checkRateLimit(identifier);
  if (rate.success) return true;

  const retryAfterSeconds = Math.max(1, Math.ceil((rate.reset - Date.now()) / 1000));
  res.setHeader('Retry-After', String(retryAfterSeconds));
  res.status(429).json({
    error: 'Too many requests. Please wait a moment and try again.',
    code: 'RATE_LIMITED',
  });
  return false;
}

const memoryDailyCounters = new Map<string, number>();
const memoryPerIpDailyCounters = new Map<string, number>();
const memoryPerUserDailyCounters = new Map<string, number>();

export function secondsUntilNextUtcMidnight(nowMs = Date.now()): number {
  const now = new Date(nowMs);
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0,
    0
  );
  return Math.max(1, Math.ceil((nextMidnight - nowMs) / 1000));
}

async function incrementDailyCounter(
  redisKey: string,
  memoryStore: Map<string, number>,
  utcDay: string
): Promise<number> {
  const redis = getUpstashRedisClient();
  if (redis) {
    try {
      const count = await redis.incr(redisKey);
      if (count === 1) {
        await redis.expire(redisKey, DAILY_KEY_TTL_SECONDS).catch(() => {});
      }
      return count;
    } catch {
      // Fall back to process-local counter if Upstash errors transiently
    }
  }

  for (const existingKey of memoryStore.keys()) {
    if (!existingKey.endsWith(`:${utcDay}`)) {
      memoryStore.delete(existingKey);
    }
  }
  const prev = memoryStore.get(redisKey) ?? 0;
  const next = prev + 1;
  memoryStore.set(redisKey, next);
  return next;
}

/**
 * Enforces UTC-day AI ceilings before calling the upstream provider:
 * - For verified active signed-in users: enforces per-user daily cap (`AI_DAILY_PER_USER_CAP`, default 100)
 *   plus a looser shared-IP backstop so schools/labs sharing an IP are not blocked.
 * - For guests (unauthenticated, invalid/expired token, unverified email, or pending_guardian):
 *   enforces the per-IP daily cap (`AI_DAILY_PER_IP_CAP`, default 400).
 * - Finally increments and enforces the global UTC-day cap (`AI_DAILY_REQUEST_CAP`, default 3000).
 */
export async function enforceDailyAiCap(
  res: VercelResponseLike,
  req?: VercelRequestLike,
  options?: { verifiedActiveUserId?: string }
): Promise<boolean> {
  const perIpCap = resolvePositiveIntEnv(
    process.env.AI_DAILY_PER_IP_CAP,
    DEFAULT_AI_DAILY_PER_IP_CAP,
    0
  );
  const perUserCap = resolvePositiveIntEnv(
    process.env.AI_DAILY_PER_USER_CAP,
    DEFAULT_AI_DAILY_PER_USER_CAP,
    0
  );
  const globalCap = resolvePositiveIntEnv(
    process.env.AI_DAILY_REQUEST_CAP,
    DEFAULT_AI_DAILY_REQUEST_CAP,
    0
  );
  const utcDay = new Date().toISOString().slice(0, 10);
  const clientHash = await hashClientIp(getClientIp(req ?? {}));

  if (options?.verifiedActiveUserId) {
    const userHash = await hmacServerIdentifier('user', options.verifiedActiveUserId, 24);
    const perUserKey = `swayam:ai:daily:user:${userHash}:${utcDay}`;
    const userCount = await incrementDailyCounter(
      perUserKey,
      memoryPerUserDailyCounters,
      utcDay
    );
    if (userCount > perUserCap) {
      const retryAfter = secondsUntilNextUtcMidnight();
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({
        error:
          "You have reached today's personal AI question limit. Offline chapter notes and quizzes still work — please try again tomorrow.",
        code: 'RATE_LIMITED',
      });
      return false;
    }

    // Looser shared-IP backstop (5x guest IP cap or min 2000) for schools/cyber cafés.
    const looserIpDailyCap = Math.max(perIpCap * 5, 2000);
    const looserIpKey = `swayam:ai:daily:schoolip:${clientHash}:${utcDay}`;
    const looserIpCount = await incrementDailyCounter(
      looserIpKey,
      memoryPerIpDailyCounters,
      utcDay
    );
    if (looserIpCount > looserIpDailyCap) {
      const retryAfter = secondsUntilNextUtcMidnight();
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({
        error:
          "Your network has used today's shared AI question limit. Offline chapter notes and quizzes still work — please try again tomorrow.",
        code: 'RATE_LIMITED',
      });
      return false;
    }
  } else {
    const perIpKey = `swayam:ai:daily:ip:${clientHash}:${utcDay}`;
    const ipCount = await incrementDailyCounter(perIpKey, memoryPerIpDailyCounters, utcDay);
    if (ipCount > perIpCap) {
      const retryAfter = secondsUntilNextUtcMidnight();
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({
        error:
          "Your network has used today's shared AI question limit. Offline chapter notes and quizzes still work — please try again tomorrow.",
        code: 'RATE_LIMITED',
      });
      return false;
    }
  }

  const globalKey = `swayam:ai:daily:${utcDay}`;
  const globalCount = await incrementDailyCounter(globalKey, memoryDailyCounters, utcDay);
  if (globalCount > globalCap) {
    const retryAfter = secondsUntilNextUtcMidnight();
    res.setHeader('Retry-After', String(retryAfter));
    res.status(429).json({
      error:
        'Sarthi has reached its daily shared AI capacity for today. Please try again tomorrow, or keep using offline chapter notes and quizzes.',
      code: 'RATE_LIMITED',
    });
    return false;
  }

  return true;
}

export function requireJsonContentType(req: VercelRequestLike, res: VercelResponseLike): boolean {
  const contentType = getHeader(req.headers, 'content-type') ?? '';
  if (!/^application\/(?:[\w.+-]+\+)?json(?:\s*;|$)/i.test(contentType.trim())) {
    res.status(415).json({
      error: 'Unsupported Media Type. Content-Type must be application/json.',
      code: 'INVALID_INPUT',
    });
    return false;
  }
  return true;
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
