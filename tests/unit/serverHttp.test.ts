import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { VercelResponseLike } from '../../shared/serverHttp';

function createMockRes() {
  const headers = new Map<string, string>();
  let statusCode = 200;
  let body: unknown = null;

  const res: VercelResponseLike = {
    status(code: number) {
      statusCode = code;
      return res;
    },
    setHeader(name: string, value: string) {
      headers.set(name.toLowerCase(), value);
    },
    json(data: unknown) {
      body = data;
    },
  };

  return {
    res,
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body as Record<string, unknown> | null;
    },
    getHeader(name: string) {
      return headers.get(name.toLowerCase());
    },
  };
}

describe('shared/serverHttp WP5 IP derivation, HMAC hashing, Upstash fallback & daily cap', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.doUnmock('@upstash/redis');
    vi.doUnmock('@upstash/ratelimit');
  });

  it('derives client IP from x-vercel-forwarded-for on Vercel, x-real-ip elsewhere, and xff only when TRUST_PROXY_XFF=true', async () => {
    const { getClientIp } = await import('../../shared/serverHttp');

    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('TRUST_PROXY_XFF', '');
    expect(
      getClientIp({
        headers: {
          'x-vercel-forwarded-for': '203.0.113.10',
          'x-forwarded-for': '198.51.100.99',
          'x-real-ip': '192.0.2.50',
        },
      })
    ).toBe('203.0.113.10');

    vi.stubEnv('VERCEL', '');
    expect(
      getClientIp({
        headers: {
          'x-forwarded-for': '198.51.100.99',
          'x-real-ip': '192.0.2.50',
        },
      })
    ).toBe('192.0.2.50');

    expect(
      getClientIp({
        headers: { 'x-forwarded-for': '198.51.100.99' },
        socket: { remoteAddress: '127.0.0.1' },
      })
    ).toBe('127.0.0.1');

    vi.stubEnv('TRUST_PROXY_XFF', 'true');
    expect(
      getClientIp({
        headers: {
          'x-forwarded-for': '198.51.100.99, 10.0.0.1',
          'x-real-ip': '192.0.2.50',
        },
      })
    ).toBe('198.51.100.99');
  });

  it('hashes client IP with RATE_LIMIT_SALT HMAC-SHA-256 and warns once when missing in production', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('RATE_LIMIT_SALT', '');

    const { hashClientIp } = await import('../../shared/serverHttp');

    const rawIp = '203.0.113.55';
    const hashA = await hashClientIp(rawIp);
    const hashB = await hashClientIp(rawIp);
    expect(hashA).toBe(hashB);
    expect(hashA).toMatch(/^ip_[0-9a-f]{24}$/);
    expect(hashA).not.toContain(rawIp);
    expect(errSpy).toHaveBeenCalledTimes(1);
    expect(String(errSpy.mock.calls[0]?.[0] ?? '')).not.toContain(rawIp);

    vi.stubEnv('RATE_LIMIT_SALT', 'custom-static-salt-value');
    const salted1 = await hashClientIp(rawIp);
    vi.stubEnv('RATE_LIMIT_SALT', 'different-static-salt-value');
    const salted2 = await hashClientIp(rawIp);
    expect(salted1).not.toBe(salted2);
  });

  it('falls back to stricter 5/min per-IP limit when Upstash errors at runtime and passes hashed IDs', async () => {
    const limitSpy = vi.fn().mockRejectedValue(new Error('Upstash network failure'));
    const seenIds: string[] = [];

    class MockRedis {
      async incr() {
        return 1;
      }
      async expire() {
        return 1;
      }
    }
    class MockRatelimit {
      static slidingWindow(max: number, windowStr: string) {
        return { max, windowStr };
      }
      async limit(id: string) {
        seenIds.push(id);
        return limitSpy(id);
      }
    }

    vi.doMock('@upstash/redis', () => ({ Redis: MockRedis }));
    vi.doMock('@upstash/ratelimit', () => ({ Ratelimit: MockRatelimit }));

    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://mock.upstash.io');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'mock-token');
    vi.stubEnv('RATE_LIMIT_SALT', 'mock-salt');

    const { createRateLimiter, enforceRateLimit } = await import('../../shared/serverHttp');
    const limiter = createRateLimiter({
      prefix: 'test:gemini',
      maxRequests: 20,
      windowMs: 60_000,
      windowStr: '1 m',
    });

    const req = { headers: { 'x-real-ip': '203.0.113.42' } };
    for (let i = 0; i < 5; i += 1) {
      const m = createMockRes();
      const ok = await enforceRateLimit(req, m.res, limiter, { requireDistributedInProd: true });
      expect(ok).toBe(true);
    }
    expect(seenIds.length).toBe(5);
    expect(seenIds[0]).toMatch(/^ip_[0-9a-f]{24}$/);
    expect(seenIds[0]).not.toContain('203.0.113.42');

    // 6th request in same minute must hit stricter 5 req/min fallback cap
    const sixth = createMockRes();
    const ok6 = await enforceRateLimit(req, sixth.res, limiter, {
      requireDistributedInProd: true,
    });
    expect(ok6).toBe(false);
    expect(sixth.statusCode).toBe(429);
    expect(sixth.body?.code).toBe('RATE_LIMITED');
  });

  it('enforces global Upstash daily ceiling AI_DAILY_REQUEST_CAP with Retry-After until UTC midnight', async () => {
    const store = new Map<string, number>();
    const expireSpy = vi.fn(async (_key: string, _seconds: number) => 1 as const);

    class MockRedis {
      async incr(key: string) {
        const next = (store.get(key) ?? 0) + 1;
        store.set(key, next);
        return next;
      }
      async expire(key: string, seconds: number) {
        return expireSpy(key, seconds);
      }
    }
    class MockRatelimit {
      static slidingWindow() {
        return {};
      }
      async limit() {
        return { success: true, reset: Date.now() + 60_000 };
      }
    }

    vi.doMock('@upstash/redis', () => ({ Redis: MockRedis }));
    vi.doMock('@upstash/ratelimit', () => ({ Ratelimit: MockRatelimit }));

    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://mock.upstash.io');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'mock-token');
    vi.stubEnv('AI_DAILY_REQUEST_CAP', '2');

    const { enforceDailyAiCap, secondsUntilNextUtcMidnight } = await import(
      '../../shared/serverHttp'
    );

    const utcDay = new Date().toISOString().slice(0, 10);
    const expectedKey = `swayam:ai:daily:${utcDay}`;

    expect(await enforceDailyAiCap(createMockRes().res)).toBe(true);
    expect(expireSpy).toHaveBeenCalledWith(expectedKey, 90_000);
    expect(await enforceDailyAiCap(createMockRes().res)).toBe(true);

    const capped = createMockRes();
    expect(await enforceDailyAiCap(capped.res)).toBe(false);
    expect(capped.statusCode).toBe(429);
    expect(capped.body?.code).toBe('RATE_LIMITED');
    const retryHeader = Number(capped.getHeader('retry-after'));
    const expectedMidnightDelta = secondsUntilNextUtcMidnight();
    expect(retryHeader).toBeGreaterThanOrEqual(1);
    expect(retryHeader).toBeLessThanOrEqual(expectedMidnightDelta + 2);
  });
});
