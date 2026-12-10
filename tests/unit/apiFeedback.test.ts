import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  handleFeedbackRequest,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../../api/feedback';
import { MAX_FEEDBACK_BODY_BYTES, type ValidatedFeedback } from '../../shared/feedback';
import {
  buildFeedbackPayload,
  parseFeedbackClassLevel,
  submitAiFeedback,
} from '../../src/lib/feedback';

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
      'x-real-ip': `198.51.101.${ipCounter}`,
      'content-type': 'application/json',
      ...partialHeaders,
    },
  };
}

describe('api/feedback handleFeedbackRequest', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('accepts valid feedback metadata with optional classLevel and records only allowlisted fields', async () => {
    const recorded: ValidatedFeedback[] = [];
    const withClass = createMockRes();
    await handleFeedbackRequest(
      uniqueIpReq({
        body: {
          action: 'class-tutor-board',
          rating: 'up',
          language: 'hi',
          classLevel: 10,
          timestamp: '2026-06-01T12:00:00.000Z',
        },
      }),
      withClass.res,
      (entry) => recorded.push(entry)
    );
    expect(withClass.statusCode).toBe(200);
    expect(withClass.body).toEqual({ ok: true });
    expect(recorded[0]).toEqual({
      action: 'class-tutor-board',
      rating: 'up',
      language: 'hi',
      classLevel: 10,
      timestamp: '2026-06-01T12:00:00.000Z',
    });

    const withoutClass = createMockRes();
    await handleFeedbackRequest(
      uniqueIpReq({
        body: {
          action: 'chat',
          rating: 'down',
          language: 'en',
          timestamp: '2026-06-01T12:01:00Z',
        },
      }),
      withoutClass.res,
      (entry) => recorded.push(entry)
    );
    expect(withoutClass.statusCode).toBe(200);
    expect(recorded[1]).toEqual({
      action: 'chat',
      rating: 'down',
      language: 'en',
      timestamp: '2026-06-01T12:01:00Z',
    });
  });

  it('rejects payloads containing question text or unexpected fields with 400 INVALID_INPUT', async () => {
    const withQuestion = createMockRes();
    await handleFeedbackRequest(
      uniqueIpReq({
        body: {
          action: 'chat',
          rating: 'up',
          language: 'en',
          timestamp: '2026-06-01T12:00:00.000Z',
          question: 'Solve x + 2 = 5',
        },
      }),
      withQuestion.res
    );
    expect(withQuestion.statusCode).toBe(400);
    expect(withQuestion.body?.code).toBe('INVALID_INPUT');

    const badClassLevel = createMockRes();
    await handleFeedbackRequest(
      uniqueIpReq({
        body: {
          action: 'chat',
          rating: 'up',
          language: 'en',
          classLevel: 13,
          timestamp: '2026-06-01T12:00:00.000Z',
        },
      }),
      badClassLevel.res
    );
    expect(badClassLevel.statusCode).toBe(400);
    expect(badClassLevel.body?.code).toBe('INVALID_INPUT');

    const badMethod = createMockRes();
    await handleFeedbackRequest(uniqueIpReq({ method: 'GET' }), badMethod.res);
    expect(badMethod.statusCode).toBe(405);
  });

  it('rejects oversized bodies with 413 PAYLOAD_TOO_LARGE', async () => {
    const oversized = createMockRes();
    await handleFeedbackRequest(
      uniqueIpReq({
        body: JSON.stringify({
          action: 'chat',
          rating: 'up',
          language: 'en',
          timestamp: '2026-06-01T12:00:00.000Z',
          extra: 'a'.repeat(MAX_FEEDBACK_BODY_BYTES),
        }),
      }),
      oversized.res
    );
    expect(oversized.statusCode).toBe(413);
    expect(oversized.body?.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('enforces per-IP rate limit with 429 RATE_LIMITED and Retry-After header', async () => {
    const sharedIp = '203.0.113.88';
    for (let i = 0; i < 30; i += 1) {
      const m = createMockRes();
      await handleFeedbackRequest(
        {
          method: 'POST',
          headers: { 'x-real-ip': sharedIp, 'content-type': 'application/json' },
          body: {
            action: 'chat',
            rating: 'up',
            language: 'en',
            timestamp: '2026-06-01T12:00:00.000Z',
          },
        },
        m.res,
        () => {}
      );
      expect(m.statusCode).toBe(200);
    }

    const throttled = createMockRes();
    await handleFeedbackRequest(
      {
        method: 'POST',
        headers: { 'x-real-ip': sharedIp, 'content-type': 'application/json' },
        body: {
          action: 'chat',
          rating: 'up',
          language: 'en',
          timestamp: '2026-06-01T12:00:00.000Z',
        },
      },
      throttled.res,
      () => {}
    );
    expect(throttled.statusCode).toBe(429);
    expect(throttled.body?.code).toBe('RATE_LIMITED');
    expect(Number(throttled.getHeader('retry-after'))).toBeGreaterThanOrEqual(1);

    const wrongCt = createMockRes();
    await handleFeedbackRequest(
      {
        method: 'POST',
        headers: { 'x-real-ip': '203.0.113.89', 'content-type': 'text/plain' },
        body: '{}',
      },
      wrongCt.res,
      () => {}
    );
    expect(wrongCt.statusCode).toBe(415);
  });
});

describe('client feedback helper', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('builds strictly allowlisted payload without leaking question text and parses class labels', () => {
    expect(parseFeedbackClassLevel('Class 11')).toBe(11);
    expect(parseFeedbackClassLevel('College Year 1')).toBeUndefined();
    expect(parseFeedbackClassLevel(9)).toBe(9);

    const dirtyInput = {
      action: 'coach-plan' as const,
      rating: 'up' as const,
      language: 'en' as const,
      classLevel: 'Class 12',
      timestamp: '2026-06-01T12:00:00.000Z',
      question: 'Secret student question',
      answer: 'AI output',
    };
    const payload = buildFeedbackPayload(dirtyInput);
    expect(payload).toEqual({
      action: 'coach-plan',
      rating: 'up',
      language: 'en',
      classLevel: 12,
      timestamp: '2026-06-01T12:00:00.000Z',
    });
    expect('question' in payload).toBe(false);
    expect('answer' in payload).toBe(false);
  });

  it('handles network errors and rate limits safely without throwing', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ code: 'RATE_LIMITED' }), { status: 429 })
      )
      .mockRejectedValueOnce(new Error('offline'));
    vi.stubGlobal('fetch', fetchMock);

    const okRes = await submitAiFeedback({
      action: 'chat',
      rating: 'up',
      language: 'en',
    });
    expect(okRes).toEqual({ ok: true });

    const limitRes = await submitAiFeedback({
      action: 'chat',
      rating: 'down',
      language: 'hi',
      classLevel: 8,
    });
    expect(limitRes).toEqual({ ok: false, rateLimited: true });

    const netRes = await submitAiFeedback({
      action: 'mentor-guide',
      rating: 'up',
      language: 'ta',
    });
    expect(netRes).toEqual({ ok: false });
  });

  it('never logs client IPs or request bodies on default api/feedback log output', async () => {
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const rawIp = '203.0.113.212';

    const okRes = createMockRes();
    await handleFeedbackRequest(
      {
        method: 'POST',
        headers: { 'x-real-ip': rawIp, 'content-type': 'application/json' },
        body: {
          action: 'chat',
          rating: 'up',
          language: 'en',
          timestamp: '2026-06-01T12:00:00.000Z',
        },
      },
      okRes.res
    );
    expect(okRes.statusCode).toBe(200);

    const logged = [...infoSpy.mock.calls, ...logSpy.mock.calls, ...errSpy.mock.calls]
      .flat()
      .map(String)
      .join(' ');
    expect(logged).toContain('ai_feedback');
    expect(logged).not.toContain(rawIp);

    infoSpy.mockRestore();
    logSpy.mockRestore();
    errSpy.mockRestore();
  });
});
