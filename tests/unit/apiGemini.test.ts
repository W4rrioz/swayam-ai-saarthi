import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_REQUEST_BODY_BYTES } from '../../shared/prompts';
import {
  handleGeminiRequest,
  isAiEnabled,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../../api/gemini';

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

let ipCounter = 1;
function uniqueIpReq(partial: Partial<VercelRequestLike>): VercelRequestLike {
  ipCounter += 1;
  const { headers: partialHeaders, ...rest } = partial;
  return {
    method: 'POST',
    ...rest,
    headers: {
      'x-real-ip': `198.51.100.${ipCounter}`,
      'content-type': 'application/json',
      ...partialHeaders,
    },
  };
}

describe('api/gemini AI_ENABLED default-off gate', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('defaults isAiEnabled to false when unset or non-truthy, and true only for true/1/on/yes', () => {
    vi.stubEnv('AI_ENABLED', '');
    expect(isAiEnabled(undefined)).toBe(false);
    expect(isAiEnabled('')).toBe(false);
    expect(isAiEnabled('   ')).toBe(false);
    expect(isAiEnabled('false')).toBe(false);
    expect(isAiEnabled('0')).toBe(false);
    expect(isAiEnabled('off')).toBe(false);
    expect(isAiEnabled('maybe')).toBe(false);
    expect(isAiEnabled('nonsense')).toBe(false);

    expect(isAiEnabled('true')).toBe(true);
    expect(isAiEnabled(' TRUE ')).toBe(true);
    expect(isAiEnabled('1')).toBe(true);
    expect(isAiEnabled('on')).toBe(true);
    expect(isAiEnabled(' yes ')).toBe(true);
  });

  it('reports available: false on GET and returns 503 AI_DISABLED on POST when AI_ENABLED is unset or off', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    vi.stubEnv('AI_ENABLED', '');
    const getUnset = createMockRes();
    await handleGeminiRequest({ method: 'GET' }, getUnset.res, 'server-key');
    expect(getUnset.statusCode).toBe(200);
    expect(getUnset.body).toEqual({ available: false });

    const postUnset = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({ body: { action: 'chat', payload: { question: 'Hi', language: 'en' } } }),
      postUnset.res,
      'server-key'
    );
    expect(postUnset.statusCode).toBe(503);
    expect(postUnset.body).toEqual({
      error: 'Live AI is switched off right now.',
      code: 'AI_DISABLED',
    });

    vi.stubEnv('AI_ENABLED', 'nonsense');
    const postNonsense = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({ body: { action: 'chat', payload: { question: 'Hi', language: 'en' } } }),
      postNonsense.res,
      'server-key'
    );
    expect(postNonsense.statusCode).toBe(503);
    expect(postNonsense.body?.code).toBe('AI_DISABLED');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('api/gemini handleGeminiRequest', () => {
  beforeEach(() => {
    // Enable live AI explicitly in unit tests exercising live validation/upstream routes.
    vi.stubEnv('AI_ENABLED', 'true');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('returns only { available: boolean } on GET and honors AI_ENABLED truthy and falsy values', async () => {
    const mockAvail = createMockRes();
    await handleGeminiRequest({ method: 'GET' }, mockAvail.res, 'server-key');
    expect(mockAvail.statusCode).toBe(200);
    expect(mockAvail.body).toEqual({ available: true });
    expect(Object.keys(mockAvail.body ?? {})).toEqual(['available']);

    vi.stubEnv('AI_ENABLED', '1');
    const mockOne = createMockRes();
    await handleGeminiRequest({ method: 'GET' }, mockOne.res, 'server-key');
    expect(mockOne.body).toEqual({ available: true });

    const mockNoKey = createMockRes();
    await handleGeminiRequest({ method: 'GET' }, mockNoKey.res, '');
    expect(mockNoKey.statusCode).toBe(200);
    expect(mockNoKey.body).toEqual({ available: false });

    vi.stubEnv('AI_ENABLED', 'off');
    const mockDisabledGet = createMockRes();
    await handleGeminiRequest({ method: 'GET' }, mockDisabledGet.res, 'server-key');
    expect(mockDisabledGet.statusCode).toBe(200);
    expect(mockDisabledGet.body).toEqual({ available: false });

    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const mockDisabledPost = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({ body: { action: 'chat', payload: { question: 'Hi', language: 'en' } } }),
      mockDisabledPost.res,
      'server-key'
    );
    expect(mockDisabledPost.statusCode).toBe(503);
    expect(mockDisabledPost.body?.code).toBe('AI_DISABLED');
    expect(fetchSpy).not.toHaveBeenCalled();

    vi.stubEnv('AI_ENABLED', 'true');
    vi.stubEnv('AI_PROVIDER', 'unknown-provider');
    const mockBadProvider = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({ body: { action: 'chat', payload: { question: 'Hi', language: 'en' } } }),
      mockBadProvider.res,
      'server-key'
    );
    expect(mockBadProvider.statusCode).toBe(503);
    expect(mockBadProvider.body?.code).toBe('AI_DISABLED');
  });

  it('rejects unknown action with 400 INVALID_INPUT', async () => {
    const mock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({ body: { action: 'arbitrary-free-prompt', payload: { text: 'hi' } } }),
      mock.res,
      'test-key'
    );
    expect(mock.statusCode).toBe(400);
    expect(mock.body?.code).toBe('INVALID_INPUT');
  });

  it('rejects oversized bodies via content-length or serialized length with 413 PAYLOAD_TOO_LARGE', async () => {
    const headerMock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        headers: {
          'x-forwarded-for': '198.51.100.201',
          'content-length': String(MAX_REQUEST_BODY_BYTES + 1),
        },
        body: { action: 'chat', payload: { question: 'hi' } },
      }),
      headerMock.res,
      'test-key'
    );
    expect(headerMock.statusCode).toBe(413);
    expect(headerMock.body?.code).toBe('PAYLOAD_TOO_LARGE');

    const bodyMock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        body: JSON.stringify({
          action: 'chat',
          payload: { question: 'x'.repeat(MAX_REQUEST_BODY_BYTES + 100) },
        }),
      }),
      bodyMock.res,
      'test-key'
    );
    expect(bodyMock.statusCode).toBe(413);
    expect(bodyMock.body?.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('rejects disallowed image MIME type with 400 INVALID_INPUT', async () => {
    const mock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        body: {
          action: 'marksheet',
          payload: { image: { mimeType: 'image/gif', data: 'QUJDRA==' } },
        },
      }),
      mock.res,
      'test-key'
    );
    expect(mock.statusCode).toBe(400);
    expect(mock.body?.code).toBe('INVALID_INPUT');
  });

  it('returns 503 NO_KEY when server API key is missing on a valid request', async () => {
    const mock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        body: { action: 'chat', payload: { question: 'What is photosynthesis?', language: 'en' } },
      }),
      mock.res,
      ''
    );
    expect(mock.statusCode).toBe(503);
    expect(mock.body?.code).toBe('NO_KEY');
  });

  it('enforces per-IP rate limit with 429 RATE_LIMITED and Retry-After header', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({
              candidates: [{ content: { parts: [{ text: 'Hello learner' }] } }],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        )
      )
    );

    const sharedIp = '203.0.113.77';
    for (let i = 0; i < 20; i += 1) {
      const m = createMockRes();
      await handleGeminiRequest(
        {
          method: 'POST',
          headers: { 'x-real-ip': sharedIp, 'content-type': 'application/json' },
          body: { action: 'chat', payload: { question: 'Hello', language: 'en' } },
        },
        m.res,
        'test-key'
      );
      expect(m.statusCode).toBe(200);
    }

    const throttled = createMockRes();
    await handleGeminiRequest(
      {
        method: 'POST',
        headers: { 'x-real-ip': sharedIp, 'content-type': 'application/json' },
        body: { action: 'chat', payload: { question: 'Hello again', language: 'en' } },
      },
      throttled.res,
      'test-key'
    );
    expect(throttled.statusCode).toBe(429);
    expect(throttled.body?.code).toBe('RATE_LIMITED');
    expect(Number(throttled.getHeader('retry-after'))).toBeGreaterThanOrEqual(1);
  });

  it('calls Gemini with x-goog-api-key header (never in URL) and masks upstream failure details', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: 'Force = mass × acceleration.' }] } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    const okMock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        body: { action: 'chat', payload: { question: 'State Newton second law', language: 'en' } },
      }),
      okMock.res,
      'secret-gemini-key'
    );

    expect(okMock.statusCode).toBe(200);
    expect(okMock.body).toEqual({ text: 'Force = mass × acceleration.' });
    const [calledUrl, fetchOpts] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).not.toContain('key=');
    expect(calledUrl).not.toContain('secret-gemini-key');
    expect((fetchOpts.headers as Record<string, string>)['x-goog-api-key']).toBe(
      'secret-gemini-key'
    );

    // Upstream failure must not leak raw response text
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: 'INTERNAL_SECRET_TRACE' } }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    );
    const errMock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        body: { action: 'chat', payload: { question: 'Explain friction', language: 'en' } },
      }),
      errMock.res,
      'secret-gemini-key'
    );
    expect(errMock.statusCode).toBe(502);
    expect(errMock.body?.code).toBe('UPSTREAM');
    expect(JSON.stringify(errMock.body)).not.toContain('INTERNAL_SECRET_TRACE');
  });

  it('short-circuits distress inputs with 200 support card payload without calling fetch', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const chatMock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        body: {
          action: 'chat',
          payload: { question: 'I want to kill myself today', language: 'en' },
        },
      }),
      chatMock.res,
      'test-key'
    );
    expect(chatMock.statusCode).toBe(200);
    expect(chatMock.body?.support).toBe(true);
    expect(typeof chatMock.body?.text).toBe('string');
    expect(Array.isArray(chatMock.body?.helplines)).toBe(true);

    const hiCoachMock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        body: {
          action: 'coach-plan',
          payload: {
            mode: 'school',
            level: 'Class 10',
            marks: [{ subject: 'Maths', scored: 55, max: 100 }],
            interests: ['Science'],
            goal: 'मैं मरना चाहता हूँ',
            city: 'Jaipur',
            language: 'hi',
            budget: 'free',
            learningMode: 'online',
          },
        },
      }),
      hiCoachMock.res,
      'test-key'
    );
    expect(hiCoachMock.statusCode).toBe(200);
    expect(hiCoachMock.body?.support).toBe(true);
    expect(String(hiCoachMock.body?.text)).toContain('14416');

    const mentorGuideMock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        body: {
          action: 'mentor-guide',
          payload: {
            skill: 'Python',
            moduleTitle: 'Loops',
            question: 'mujhe marna hai',
            language: 'en',
          },
        },
      }),
      mentorGuideMock.res,
      'test-key'
    );
    expect(mentorGuideMock.statusCode).toBe(200);
    expect(mentorGuideMock.body?.support).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('calls provider normally and returns supportHint: true for moderate distress inputs', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: 'Let us take one small topic at a time.' }] } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    const modMock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        body: {
          action: 'chat',
          payload: { question: 'i want to disappear after exams', language: 'en' },
        },
      }),
      modMock.res,
      'test-key'
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(modMock.statusCode).toBe(200);
    expect(modMock.body).toEqual({
      text: 'Let us take one small topic at a time.',
      supportHint: true,
    });
  });

  it('rejects spoofed image magic bytes with 400 and invalid JSON model output with 502 BAD_RESPONSE', async () => {
    const spoofMock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        body: {
          action: 'marksheet',
          payload: { image: { mimeType: 'image/png', data: 'QUJDRA==' } },
        },
      }),
      spoofMock.res,
      'test-key'
    );
    expect(spoofMock.statusCode).toBe(400);
    expect(spoofMock.body?.code).toBe('INVALID_INPUT');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: 'Not valid JSON board output' }] } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
    );

    const badJsonMock = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({
        body: {
          action: 'chat-board',
          payload: { question: 'Solve 2x = 10', language: 'en' },
        },
      }),
      badJsonMock.res,
      'test-key'
    );
    expect(badJsonMock.statusCode).toBe(502);
    expect(badJsonMock.body?.code).toBe('BAD_RESPONSE');
  });

  it('requires Content-Type application/json on POST (otherwise 415)', async () => {
    const mockNoCt = createMockRes();
    await handleGeminiRequest(
      {
        method: 'POST',
        headers: { 'x-real-ip': '198.51.100.250' },
        body: { action: 'chat', payload: { question: 'Hello', language: 'en' } },
      },
      mockNoCt.res,
      'test-key'
    );
    expect(mockNoCt.statusCode).toBe(415);

    const mockTextCt = createMockRes();
    await handleGeminiRequest(
      {
        method: 'POST',
        headers: { 'x-real-ip': '198.51.100.251', 'content-type': 'text/plain' },
        body: '{"action":"chat"}',
      },
      mockTextCt.res,
      'test-key'
    );
    expect(mockTextCt.statusCode).toBe(415);
  });

  it('returns 503 SERVICE_MISCONFIGURED in Vercel production when Upstash env is missing unless ALLOW_IN_MEMORY_RATE_LIMIT=true', async () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('RATE_LIMIT_SALT', 'test-salt-for-prod-check');
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');

    const blocked = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({ body: { action: 'chat', payload: { question: 'Hello', language: 'en' } } }),
      blocked.res,
      'test-key'
    );
    expect(blocked.statusCode).toBe(503);
    expect(blocked.body?.code).toBe('SERVICE_MISCONFIGURED');

    vi.stubEnv('ALLOW_IN_MEMORY_RATE_LIMIT', 'true');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: 'Allowed with opt-in override' }] } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
    );
    const optedIn = createMockRes();
    await handleGeminiRequest(
      uniqueIpReq({ body: { action: 'chat', payload: { question: 'Hello', language: 'en' } } }),
      optedIn.res,
      'test-key'
    );
    expect(optedIn.statusCode).toBe(200);
  });

  it('supports configurable AI_RATE_LIMIT_PER_MIN', async () => {
    vi.stubEnv('AI_RATE_LIMIT_PER_MIN', '2');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({ candidates: [{ content: { parts: [{ text: 'OK' }] } }] }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        )
      )
    );

    const ip = '203.0.113.199';
    for (let i = 0; i < 2; i += 1) {
      const m = createMockRes();
      await handleGeminiRequest(
        {
          method: 'POST',
          headers: { 'x-real-ip': ip, 'content-type': 'application/json' },
          body: { action: 'chat', payload: { question: 'Hi', language: 'en' } },
        },
        m.res,
        'test-key'
      );
      expect(m.statusCode).toBe(200);
    }

    const third = createMockRes();
    await handleGeminiRequest(
      {
        method: 'POST',
        headers: { 'x-real-ip': ip, 'content-type': 'application/json' },
        body: { action: 'chat', payload: { question: 'Hi 3', language: 'en' } },
      },
      third.res,
      'test-key'
    );
    expect(third.statusCode).toBe(429);
    expect(third.body?.code).toBe('RATE_LIMITED');
  });

  it('never logs prompts, images, history, or raw client IPs to console.* during success or error paths', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const secretQuestion = 'PRIVATE_STUDENT_QUESTION_9911';
    const secretHistory = 'PRIVATE_HISTORY_TURN_8822';
    const secretIp = '203.0.113.177';
    const validPng = btoa(String.fromCharCode(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2));

    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Safe answer.' }] } }] }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ error: { message: 'Upstream fail' } }), { status: 500 })
        )
    );

    const chatMock = createMockRes();
    await handleGeminiRequest(
      {
        method: 'POST',
        headers: { 'x-real-ip': secretIp, 'content-type': 'application/json' },
        body: {
          action: 'chat',
          payload: {
            question: secretQuestion,
            language: 'en',
            history: [{ role: 'user', text: secretHistory }],
          },
        },
      },
      chatMock.res,
      'test-key'
    );
    expect(chatMock.statusCode).toBe(200);

    const imgMock = createMockRes();
    await handleGeminiRequest(
      {
        method: 'POST',
        headers: { 'x-real-ip': secretIp, 'content-type': 'application/json' },
        body: {
          action: 'marksheet',
          payload: { image: { mimeType: 'image/png', data: validPng } },
        },
      },
      imgMock.res,
      'test-key'
    );
    expect(imgMock.statusCode).toBe(502);

    const allConsoleOutput = [
      ...logSpy.mock.calls,
      ...infoSpy.mock.calls,
      ...warnSpy.mock.calls,
      ...errSpy.mock.calls,
    ]
      .flat()
      .map(String)
      .join(' ');

    expect(allConsoleOutput).not.toContain(secretQuestion);
    expect(allConsoleOutput).not.toContain(secretHistory);
    expect(allConsoleOutput).not.toContain(validPng);
    expect(allConsoleOutput).not.toContain(secretIp);

    logSpy.mockRestore();
    infoSpy.mockRestore();
    warnSpy.mockRestore();
    errSpy.mockRestore();
  });
});
