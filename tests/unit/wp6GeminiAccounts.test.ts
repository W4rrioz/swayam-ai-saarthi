import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleGeminiRequest } from '../../api/gemini';
import { type VercelRequestLike, type VercelResponseLike } from '../../shared/serverHttp';
import { _clearSupabaseServerCacheForTests } from '../../shared/supabaseServer';
import { askSarthiChat } from '../../src/lib/ai';
import * as authMod from '../../src/lib/auth';
import { grantAiConsent } from '../../src/lib/consent';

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
  };
}

function makeChatReq(headers: Record<string, string>, question = 'Explain inertia cleanly.'): VercelRequestLike {
  return {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...headers,
    },
    body: {
      action: 'chat',
      payload: { question, language: 'en' },
    },
  };
}

describe('WP6 account-aware /api/gemini verification, 60s cache, and guest fallbacks', () => {
  beforeEach(() => {
    _clearSupabaseServerCacheForTests();
    localStorage.clear();
    sessionStorage.clear();
    vi.stubEnv('AI_ENABLED', 'true');
    vi.stubEnv('SUPABASE_URL', 'https://exampleproj.supabase.co');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-role-secret');
    vi.stubEnv('RATE_LIMIT_SALT', 'wp6-test-salt-abcdef123456');
  });

  afterEach(() => {
    _clearSupabaseServerCacheForTests();
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('verifies valid active user token via fetch, caches ~60s, limits by salted userId without sending PII to Gemini', async () => {
    vi.stubEnv('AI_DAILY_PER_USER_CAP', '2');
    vi.stubEnv('AI_RATE_LIMIT_PER_MIN', '25');

    const geminiRequestBodies: string[] = [];
    let supabaseAuthCalls = 0;

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: unknown, init?: { body?: string }) => {
        const u = String(url);
        if (u.endsWith('/auth/v1/user')) {
          supabaseAuthCalls += 1;
          return new Response(
            JSON.stringify({
              id: 'active-user-uuid-123',
              email: 'student.secret@example.org',
              email_confirmed_at: '2026-12-01T00:00:00Z',
            }),
            { status: 200 }
          );
        }
        if (u.includes('/rest/v1/profiles')) {
          return new Response(
            JSON.stringify([{ age_band: '18+', account_status: 'active' }]),
            { status: 200 }
          );
        }
        if (u.includes('generativelanguage.googleapis.com')) {
          geminiRequestBodies.push(init?.body ?? '');
          return new Response(
            JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Inertia resists change.' }] } }] }),
            { status: 200 }
          );
        }
        return new Response('{}', { status: 404 });
      })
    );

    const token = 'valid-user-jwt-token-0001';
    const r1 = createMockRes();
    await handleGeminiRequest(
      makeChatReq({ authorization: `Bearer ${token}`, 'x-real-ip': '203.0.113.10' }),
      r1.res,
      'gemini-test-key'
    );
    expect(r1.statusCode).toBe(200);
    expect(supabaseAuthCalls).toBe(1);

    // Second request uses the ~60s token verification cache instead of hitting Supabase again
    const r2 = createMockRes();
    await handleGeminiRequest(
      makeChatReq({ authorization: `Bearer ${token}`, 'x-real-ip': '203.0.113.11' }),
      r2.res,
      'gemini-test-key'
    );
    expect(r2.statusCode).toBe(200);
    expect(supabaseAuthCalls).toBe(1);

    // Ensure neither email nor Supabase user ID is ever sent to Gemini
    expect(geminiRequestBodies.join(' ')).not.toContain('student.secret@example.org');
    expect(geminiRequestBodies.join(' ')).not.toContain('active-user-uuid-123');

    // Third request for the same user exceeds AI_DAILY_PER_USER_CAP=2 cleanly
    const r3 = createMockRes();
    await handleGeminiRequest(
      makeChatReq({ authorization: `Bearer ${token}`, 'x-real-ip': '203.0.113.12' }),
      r3.res,
      'gemini-test-key'
    );
    expect(r3.statusCode).toBe(429);
    expect(r3.body?.code).toBe('RATE_LIMITED');
  });

  it('treats invalid token, expired token, and pending_guardian account cleanly as guest IP limits', async () => {
    vi.stubEnv('AI_DAILY_PER_USER_CAP', '100');
    vi.stubEnv('AI_DAILY_PER_IP_CAP', '2');
    vi.stubEnv('AI_RATE_LIMIT_PER_MIN', '25');

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: unknown, init?: { headers?: Record<string, string> }) => {
        const u = String(url);
        const auth = init?.headers?.Authorization ?? '';
        if (u.endsWith('/auth/v1/user')) {
          if (auth.includes('invalid-tok') || auth.includes('expired-tok')) {
            return new Response(JSON.stringify({ message: 'JWT expired' }), { status: 401 });
          }
          if (auth.includes('pending-tok')) {
            return new Response(
              JSON.stringify({
                id: 'minor-pending-uuid',
                email_confirmed_at: '2026-12-01T00:00:00Z',
              }),
              { status: 200 }
            );
          }
        }
        if (u.includes('/rest/v1/profiles')) {
          return new Response(
            JSON.stringify([{ age_band: '13-15', account_status: 'pending_guardian' }]),
            { status: 200 }
          );
        }
        if (u.includes('generativelanguage.googleapis.com')) {
          return new Response(
            JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Guest answer.' }] } }] }),
            { status: 200 }
          );
        }
        return new Response('{}', { status: 404 });
      })
    );

    const sharedGuestIp = '203.0.113.55';

    // Invalid token -> succeeds as guest (#1 on sharedGuestIp)
    const badRes = createMockRes();
    await handleGeminiRequest(
      makeChatReq({ authorization: 'Bearer invalid-tok-0123456789', 'x-real-ip': sharedGuestIp }),
      badRes.res,
      'gemini-test-key'
    );
    expect(badRes.statusCode).toBe(200);

    // Pending guardian token -> treated as guest (#2 on sharedGuestIp), NOT granted user cap
    const pendRes = createMockRes();
    await handleGeminiRequest(
      makeChatReq({ authorization: 'Bearer pending-tok-0123456789', 'x-real-ip': sharedGuestIp }),
      pendRes.res,
      'gemini-test-key'
    );
    expect(pendRes.statusCode).toBe(200);

    // Expired token -> also falls under same guest IP daily cap (3rd > cap 2 -> 429)
    const expRes = createMockRes();
    await handleGeminiRequest(
      makeChatReq({ authorization: 'Bearer expired-tok-0123456789', 'x-real-ip': sharedGuestIp }),
      expRes.res,
      'gemini-test-key'
    );
    expect(expRes.statusCode).toBe(429);
    expect(expRes.body?.code).toBe('RATE_LIMITED');
  });

  it('attaches Bearer token from client session when signed in and omits it cleanly when guest', async () => {
    grantAiConsent();

    const capturedHeaders: Array<Record<string, string>> = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: unknown, init?: { headers?: Record<string, string> }) => {
        capturedHeaders.push(init?.headers ?? {});
        return new Response(JSON.stringify({ text: 'Sarthi reply.' }), { status: 200 });
      })
    );

    vi.spyOn(authMod, 'getAccessTokenForApi').mockResolvedValueOnce('client-jwt-123');
    await askSarthiChat({ question: 'Define velocity', language: 'en' });
    expect(capturedHeaders[0].Authorization).toBe('Bearer client-jwt-123');

    vi.spyOn(authMod, 'getAccessTokenForApi').mockResolvedValueOnce(null);
    await askSarthiChat({ question: 'Define speed', language: 'en' });
    expect(capturedHeaders[1].Authorization).toBeUndefined();
  });
});
