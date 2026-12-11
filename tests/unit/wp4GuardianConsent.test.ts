import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleGuardianConfirm } from '../../api/guardian/confirm';
import { handleGuardianRequest } from '../../api/guardian/request';
import {
  GuardianVerifierError,
  digiLockerStubVerifier,
  emailLinkDevVerifier,
  resolveGuardianVerifier,
} from '../../shared/guardianVerification';
import { type VercelRequestLike, type VercelResponseLike } from '../../shared/serverHttp';
import * as supabaseServerMod from '../../shared/supabaseServer';
import { _clearSupabaseServerCacheForTests, sha256Hex } from '../../shared/supabaseServer';

interface StoredConsentRow {
  id: string;
  user_id: string;
  guardian_email_hash: string;
  token_hash: string;
  revoke_token_hash: string;
  status: 'sent' | 'confirmed' | 'expired' | 'revoked';
  verification_method: string;
  expires_at: string;
  confirmed_at: string | null;
}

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

let testIpSeq = 10;
function makeReq(partial: Partial<VercelRequestLike>): VercelRequestLike {
  testIpSeq += 1;
  return {
    method: 'POST',
    ...partial,
    headers: {
      'content-type': 'application/json',
      'x-real-ip': `198.51.101.${testIpSeq}`,
      ...partial.headers,
    },
  };
}

function createInMemoryGuardianAdminMock(initial?: {
  rows?: StoredConsentRow[];
  profileStatus?: 'pending_guardian' | 'active';
}) {
  const rows: StoredConsentRow[] = initial?.rows ? [...initial.rows] : [];
  let profileStatus: string = initial?.profileStatus ?? 'pending_guardian';
  const deletedUsers: string[] = [];

  const admin = {
    auth: {
      admin: {
        deleteUser: vi.fn(async (uid: string) => {
          deletedUsers.push(uid);
          for (let i = rows.length - 1; i >= 0; i -= 1) {
            if (rows[i].user_id === uid) rows.splice(i, 1);
          }
          return { error: null };
        }),
      },
    },
    from(table: string) {
      if (table === 'guardian_consents') {
        return {
          insert: async (payload: Omit<StoredConsentRow, 'id' | 'confirmed_at'>) => {
            rows.push({
              id: `gc-${rows.length + 1}`,
              confirmed_at: null,
              ...payload,
            });
            return { error: null };
          },
          select: () => ({
            eq(col: string, val: string) {
              return {
                maybeSingle: async () => {
                  const found = rows.find((r) => (r as unknown as Record<string, unknown>)[col] === val);
                  return { data: found ? { ...found } : null, error: null };
                },
              };
            },
          }),
          update(patch: Partial<StoredConsentRow>) {
            const filters: Array<{ col: string; val: unknown }> = [];
            const execFilter = () =>
              rows.filter((r) =>
                filters.every((f) => (r as unknown as Record<string, unknown>)[f.col] === f.val)
              );
            const builder = {
              eq(col: string, val: unknown) {
                filters.push({ col, val });
                return builder;
              },
              select() {
                return {
                  maybeSingle: async () => {
                    const matched = execFilter();
                    if (matched.length === 0) return { data: null, error: null };
                    Object.assign(matched[0], patch);
                    return { data: { ...matched[0] }, error: null };
                  },
                };
              },
              then(resolve: (res: { error: null }) => void) {
                for (const m of execFilter()) {
                  Object.assign(m, patch);
                }
                resolve({ error: null });
              },
            };
            return builder;
          },
        };
      }

      if (table === 'profiles') {
        return {
          update(patch: { account_status?: string }) {
            return {
              eq: async () => {
                if (patch.account_status) profileStatus = patch.account_status;
                return { error: null };
              },
            };
          },
        };
      }

      throw new Error(`Unexpected table ${table}`);
    },
  };

  return {
    admin,
    rows,
    deletedUsers,
    getProfileStatus: () => profileStatus,
  };
}

describe('WP4 guardian verification, request & confirm/revoke lifecycle, and rate limiting', () => {
  beforeEach(() => {
    _clearSupabaseServerCacheForTests();
    vi.stubEnv('SUPABASE_URL', 'https://exampleproj.supabase.co');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-role-test-secret');
    vi.stubEnv('RATE_LIMIT_SALT', 'guardian-test-salt-value-12345');
    vi.stubEnv('EMAIL_PROVIDER', 'resend');
    vi.stubEnv('RESEND_API_KEY', 're_test_key');
    vi.stubEnv('EMAIL_FROM', 'noreply@example.org');
    vi.stubEnv('GUARDIAN_VERIFIER', 'email_link_dev');
    vi.stubEnv('VERCEL_ENV', 'development');
  });

  afterEach(() => {
    _clearSupabaseServerCacheForTests();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('refuses non-real verifiers in production and keeps OWNER placeholder in digilocker_stub', async () => {
    expect(resolveGuardianVerifier('email_link_dev', 'development').method).toBe('email_link_dev');
    expect(() => resolveGuardianVerifier('email_link_dev', 'production')).toThrowError(
      GuardianVerifierError
    );
    expect(() => resolveGuardianVerifier('digilocker_stub', 'production')).toThrowError(
      GuardianVerifierError
    );
    expect(() => resolveGuardianVerifier(undefined, 'production')).toThrowError(
      GuardianVerifierError
    );

    vi.stubEnv('VERCEL_ENV', 'production');
    await expect(
      emailLinkDevVerifier.start({ userId: 'u1', guardianEmail: 'p@example.org' })
    ).rejects.toThrowError(/cannot be used in production/i);
    await expect(emailLinkDevVerifier.complete({ token: 'abc' })).rejects.toThrowError(
      /cannot activate minor accounts in production/i
    );

    await expect(
      digiLockerStubVerifier.start({ userId: 'u1', guardianEmail: 'p@example.org' })
    ).rejects.toThrowError(/\{\{OWNER:/);
  });

  it('creates hashed 32-byte tokens & HMAC email, sends email without logging PII, and supports single-use confirm & reuse rejection', async () => {
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const dbMock = createInMemoryGuardianAdminMock();
    vi.spyOn(supabaseServerMod, 'createServerSupabaseAdminClient').mockReturnValue(
      dbMock.admin as never
    );
    vi.spyOn(supabaseServerMod, 'verifySupabaseUserFromRequest').mockResolvedValue({
      userId: 'minor-user-1',
      emailVerified: true,
      ageBand: '13-15',
      accountStatus: 'pending_guardian',
    });

    let capturedEmailText = '';
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: unknown, init?: { body?: string }) => {
        if (init?.body) {
          const parsed = JSON.parse(init.body) as { text?: string };
          capturedEmailText = parsed.text ?? '';
        }
        return new Response(JSON.stringify({ id: 'email-1' }), { status: 200 });
      })
    );

    const guardianEmail = 'guardian.secret@example.org';
    const reqRes = createMockRes();
    await handleGuardianRequest(
      makeReq({
        headers: {
          'content-type': 'application/json',
          authorization: 'Bearer user-jwt-token-0123456789abcdef',
          'x-real-ip': '198.51.101.201',
        },
        body: { guardianEmail },
      }),
      reqRes.res
    );

    expect(reqRes.statusCode).toBe(200);
    expect(reqRes.body?.status).toBe('sent');
    expect(dbMock.rows).toHaveLength(1);
    const savedRow = dbMock.rows[0];
    expect(savedRow.guardian_email_hash).toMatch(/^guardian_/);
    expect(savedRow.guardian_email_hash).not.toContain('guardian.secret');

    const confirmMatch = capturedEmailText.match(/\/guardian\/confirm\?token=([a-f0-9]+)/i);
    const revokeMatch = capturedEmailText.match(/mode=revoke&token=([a-f0-9]+)/i);
    expect(confirmMatch?.[1]).toHaveLength(64);
    expect(revokeMatch?.[1]).toHaveLength(64);

    const confirmToken = confirmMatch![1];
    expect(savedRow.token_hash).toBe(await sha256Hex(confirmToken));
    expect(savedRow.token_hash).not.toBe(confirmToken);

    // Ensure console never logged tokens or guardian email
    const allLogged = [...infoSpy.mock.calls, ...logSpy.mock.calls, ...errorSpy.mock.calls]
      .flat()
      .join(' ');
    expect(allLogged).not.toContain(guardianEmail);
    expect(allLogged).not.toContain(confirmToken);

    // Wrong token is rejected with 400
    const wrongRes = createMockRes();
    await handleGuardianConfirm(
      makeReq({
        body: { action: 'confirm', token: '0'.repeat(64), agreed: true, guardianName: 'Parent Name' },
      }),
      wrongRes.res
    );
    expect(wrongRes.statusCode).toBe(400);
    expect(wrongRes.body?.code).toBe('INVALID_TOKEN');

    // Valid token confirms and sets account_status to active
    const okConfirmRes = createMockRes();
    await handleGuardianConfirm(
      makeReq({
        body: { action: 'confirm', token: confirmToken, agreed: true, guardianName: 'Ramesh Verma' },
      }),
      okConfirmRes.res
    );
    expect(okConfirmRes.statusCode).toBe(200);
    expect(okConfirmRes.body?.status).toBe('confirmed');
    expect(dbMock.getProfileStatus()).toBe('active');
    expect(dbMock.rows[0].status).toBe('confirmed');

    // Reusing the same confirmation token is rejected (single use)
    const reuseRes = createMockRes();
    await handleGuardianConfirm(
      makeReq({
        body: { action: 'confirm', token: confirmToken, agreed: true, guardianName: 'Ramesh Verma' },
      }),
      reuseRes.res
    );
    expect(reuseRes.statusCode).toBe(409);
    expect(reuseRes.body?.code).toBe('TOKEN_ALREADY_USED');
  });

  it('rejects expired tokens, revokes & cascades delete on revoke, refuses in prod, and enforces rate limits', async () => {
    const expiredToken = 'a'.repeat(64);
    const activeRevokeToken = 'b'.repeat(64);
    const prodConfirmToken = 'c'.repeat(64);

    const dbMock = createInMemoryGuardianAdminMock({
      rows: [
        {
          id: 'row-exp',
          user_id: 'u-exp',
          guardian_email_hash: 'guardian_hash_exp_1234',
          token_hash: await sha256Hex(expiredToken),
          revoke_token_hash: await sha256Hex('d'.repeat(64)),
          status: 'sent',
          verification_method: 'email_link_dev',
          expires_at: new Date(Date.now() - 60_000).toISOString(),
          confirmed_at: null,
        },
        {
          id: 'row-rev',
          user_id: 'u-rev',
          guardian_email_hash: 'guardian_hash_rev_1234',
          token_hash: await sha256Hex(prodConfirmToken),
          revoke_token_hash: await sha256Hex(activeRevokeToken),
          status: 'sent',
          verification_method: 'email_link_dev',
          expires_at: new Date(Date.now() + 86_400_000).toISOString(),
          confirmed_at: null,
        },
      ],
    });
    vi.spyOn(supabaseServerMod, 'createServerSupabaseAdminClient').mockReturnValue(
      dbMock.admin as never
    );

    // 1. Expired token -> 410 TOKEN_EXPIRED
    const expRes = createMockRes();
    await handleGuardianConfirm(
      makeReq({
        body: { action: 'confirm', token: expiredToken, agreed: true, guardianName: 'Guardian' },
      }),
      expRes.res
    );
    expect(expRes.statusCode).toBe(410);
    expect(expRes.body?.code).toBe('TOKEN_EXPIRED');
    expect(dbMock.rows.find((r) => r.id === 'row-exp')?.status).toBe('expired');

    // 2. In production, non-real verifier refuses confirm so minor cannot become active
    vi.stubEnv('VERCEL_ENV', 'production');
    const prodRes = createMockRes();
    await handleGuardianConfirm(
      makeReq({
        body: {
          action: 'confirm',
          token: prodConfirmToken,
          agreed: true,
          guardianName: 'Guardian',
        },
      }),
      prodRes.res
    );
    expect(prodRes.statusCode).toBe(503);
    expect(prodRes.body?.code).toBe('PRODUCTION_REFUSED');
    expect(dbMock.getProfileStatus()).toBe('pending_guardian');

    // 3. Revoke flow works cleanly and deletes auth user via service-role delete helper
    vi.stubEnv('VERCEL_ENV', 'development');
    const deleteSpy = vi.spyOn(supabaseServerMod, 'deleteSupabaseAuthUserById').mockResolvedValue(true);
    const revokeRes = createMockRes();
    await handleGuardianConfirm(
      makeReq({
        body: { action: 'revoke', token: activeRevokeToken },
      }),
      revokeRes.res
    );
    expect(revokeRes.statusCode).toBe(200);
    expect(revokeRes.body?.status).toBe('revoked');
    expect(deleteSpy).toHaveBeenCalledWith('u-rev');

    // Reusing revoke link is rejected cleanly
    const secondRevoke = createMockRes();
    await handleGuardianConfirm(
      makeReq({
        body: { action: 'revoke', token: activeRevokeToken },
      }),
      secondRevoke.res
    );
    expect(secondRevoke.statusCode).toBe(409);

    // 4. Rate limiting on guardian endpoints (20/min confirm limit, 21st request -> 429)
    const fixedIp = '198.51.101.240';
    let lastStatus = 200;
    let retryHeader: string | undefined;
    for (let i = 0; i < 21; i += 1) {
      const rateRes = createMockRes();
      await handleGuardianConfirm(
        makeReq({
          headers: { 'content-type': 'application/json', 'x-real-ip': fixedIp },
          body: { action: 'confirm', token: 'e'.repeat(64), agreed: true, guardianName: 'Parent' },
        }),
        rateRes.res
      );
      lastStatus = rateRes.statusCode;
      retryHeader = rateRes.getHeader('retry-after');
      if (lastStatus === 429) break;
    }
    expect(lastStatus).toBe(429);
    expect(retryHeader).toBeTruthy();
  });
});
