import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleAccountDelete } from '../../api/account/delete';
import { handlePurgeInactiveCron } from '../../api/cron/purge-inactive';
import { type VercelRequestLike, type VercelResponseLike } from '../../shared/serverHttp';
import * as supabaseServerMod from '../../shared/supabaseServer';
import { _clearSupabaseServerCacheForTests } from '../../shared/supabaseServer';
import {
  buildAccountDataExport,
  deleteAccountFromServer,
  updateLastActiveIfStale,
} from '../../src/lib/auth';
import { STORAGE_KEYS } from '../../src/lib/storage';
import * as supabaseMod from '../../src/lib/supabase';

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

let reqIpSeq = 1;
function makePost(partial: Partial<VercelRequestLike>): VercelRequestLike {
  reqIpSeq += 1;
  return {
    method: 'POST',
    ...partial,
    headers: {
      'content-type': 'application/json',
      'x-real-ip': `198.51.102.${reqIpSeq}`,
      ...partial.headers,
    },
  };
}

describe('WP7 account deletion (cascade), server-row export, daily login activity update & purge cron', () => {
  beforeEach(() => {
    _clearSupabaseServerCacheForTests();
    localStorage.clear();
    sessionStorage.clear();
    vi.stubEnv('SUPABASE_URL', 'https://exampleproj.supabase.co');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-role-secret');
    vi.stubEnv('RATE_LIMIT_SALT', 'wp7-salt-1234567890');
  });

  afterEach(() => {
    _clearSupabaseServerCacheForTests();
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('verifies token, deletes auth user cleanly with cascade, and wipes local device storage', async () => {
    // Simulated relational store with cascade delete across all 4 tables
    const db = {
      authUsers: new Set(['u-del-1', 'u-keep-2']),
      profiles: new Map([
        ['u-del-1', { user_id: 'u-del-1' }],
        ['u-keep-2', { user_id: 'u-keep-2' }],
      ]),
      learnerState: new Map([
        ['u-del-1', { user_id: 'u-del-1', data: { test: 1 } }],
        ['u-keep-2', { user_id: 'u-keep-2', data: { test: 2 } }],
      ]),
      consents: new Map([
        ['u-del-1', [{ kind: 'terms', version: 2 }]],
        ['u-keep-2', [{ kind: 'terms', version: 2 }]],
      ]),
      guardianConsents: new Map([['u-del-1', [{ status: 'confirmed' }]]]),
    };

    vi.spyOn(supabaseServerMod, 'verifySupabaseUserFromRequest').mockResolvedValueOnce({
      userId: 'u-del-1',
      emailVerified: true,
      ageBand: '18+',
      accountStatus: 'active',
    });

    vi.spyOn(supabaseServerMod, 'deleteSupabaseAuthUserById').mockImplementation(async (uid) => {
      db.authUsers.delete(uid);
      db.profiles.delete(uid);
      db.learnerState.delete(uid);
      db.consents.delete(uid);
      db.guardianConsents.delete(uid);
      return true;
    });

    // Unconfirmed delete request -> 400
    const unconfirmed = createMockRes();
    await handleAccountDelete(
      makePost({ headers: { 'content-type': 'application/json', authorization: 'Bearer jwt-1234567890123456' }, body: { confirm: false } }),
      unconfirmed.res
    );
    expect(unconfirmed.statusCode).toBe(400);

    // Valid delete request -> deletes user & cascades all rows
    const deletedRes = createMockRes();
    await handleAccountDelete(
      makePost({ headers: { 'content-type': 'application/json', authorization: 'Bearer jwt-1234567890123456' }, body: { confirm: true } }),
      deletedRes.res
    );
    expect(deletedRes.statusCode).toBe(200);
    expect(deletedRes.body).toEqual({ ok: true, deleted: true });

    expect(db.authUsers.has('u-del-1')).toBe(false);
    expect(db.profiles.has('u-del-1')).toBe(false);
    expect(db.learnerState.has('u-del-1')).toBe(false);
    expect(db.consents.has('u-del-1')).toBe(false);
    expect(db.guardianConsents.has('u-del-1')).toBe(false);
    expect(db.authUsers.has('u-keep-2')).toBe(true);
    expect(db.profiles.has('u-keep-2')).toBe(true);

    // Client delete flow wipes local data and signs out cleanly
    vi.stubEnv('VITE_ACCOUNTS_ENABLED', 'true');
    vi.stubEnv('VITE_SUPABASE_URL', 'https://exampleproj.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-key');
    localStorage.setItem(STORAGE_KEYS.PROGRESS, '{"completedLessonIds":["l1"]}');
    localStorage.setItem('sb-exampleproj-auth-token', '{"access_token":"tok"}');
    const signOutSpy = vi.fn().mockResolvedValue({ error: null });

    vi.spyOn(supabaseMod, 'getSupabaseClient').mockResolvedValue({
      auth: {
        getSession: vi.fn().mockResolvedValue({ data: { session: { access_token: 'tok' } } }),
        signOut: signOutSpy,
      },
    } as never);

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ ok: true, deleted: true }), { status: 200 }))
    );

    const clientDel = await deleteAccountFromServer();
    expect(clientDel.ok).toBe(true);
    expect(signOutSpy).toHaveBeenCalledWith({ scope: 'local' });
    expect(localStorage.getItem(STORAGE_KEYS.PROGRESS)).toBeNull();
    expect(localStorage.getItem('sb-exampleproj-auth-token')).toBeNull();
  });

  it('builds export bundle from the signed-in user database rows rather than localStorage only', async () => {
    vi.stubEnv('VITE_ACCOUNTS_ENABLED', 'true');
    vi.stubEnv('VITE_SUPABASE_URL', 'https://exampleproj.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-key');
    localStorage.setItem(STORAGE_KEYS.MY_CLASS_LEVEL, '8');

    const mockClient = {
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'u-exp-1' } } }),
      },
      from(table: string) {
        return {
          select: () => ({
            eq: () => {
              if (table === 'profiles') {
                return {
                  maybeSingle: async () => ({
                    data: {
                      user_id: 'u-exp-1',
                      nickname: 'Meera',
                      age_band: '18+',
                      preferred_language: 'hi',
                      account_status: 'active',
                      marks_sync_enabled: false,
                      created_at: '2026-01-01T00:00:00Z',
                      last_active_at: '2026-12-10T00:00:00Z',
                    },
                  }),
                };
              }
              if (table === 'learner_state') {
                return {
                  maybeSingle: async () => ({
                    data: {
                      schema_version: 3,
                      data: { [STORAGE_KEYS.MY_CLASS_LEVEL]: 12 },
                    },
                  }),
                };
              }
              return Promise.resolve({
                data: [
                  {
                    id: 'c1',
                    kind: 'terms',
                    version: 2,
                    granted_at: '2026-12-10T00:00:00Z',
                    withdrawn_at: null,
                  },
                ],
              });
            },
          }),
        };
      },
    };

    vi.spyOn(supabaseMod, 'getSupabaseClient').mockResolvedValue(mockClient as never);

    const exported = await buildAccountDataExport();
    expect(exported.schemaVersion).toBe(3);
    expect(exported.data[STORAGE_KEYS.MY_CLASS_LEVEL]).toBe(12);
    expect(exported.account?.profile?.nickname).toBe('Meera');
    expect(exported.account?.consents).toHaveLength(1);
  });

  it('updates last_active_at at most once per day on login and enforces CRON_SECRET + ACCOUNT_PURGE_ENABLED in purge cron', async () => {
    const updateEqSpy = vi.fn().mockResolvedValue({ error: null });
    const mockClient = {
      from: () => ({
        update: () => ({ eq: updateEqSpy }),
      }),
    };

    // Fresh (< 24h) -> skipped
    await updateLastActiveIfStale(mockClient as never, {
      userId: 'u1',
      nickname: null,
      ageBand: '18+',
      preferredLanguage: 'en',
      accountStatus: 'active',
      marksSyncEnabled: false,
      createdAt: '2026-01-01T00:00:00Z',
      lastActiveAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    });
    expect(updateEqSpy).not.toHaveBeenCalled();

    // Stale (> 24h) -> updated
    await updateLastActiveIfStale(mockClient as never, {
      userId: 'u1',
      nickname: null,
      ageBand: '18+',
      preferredLanguage: 'en',
      accountStatus: 'active',
      marksSyncEnabled: false,
      createdAt: '2026-01-01T00:00:00Z',
      lastActiveAt: new Date(Date.now() - 25 * 3600 * 1000).toISOString(),
    });
    expect(updateEqSpy).toHaveBeenCalledTimes(1);

    // Cron missing / wrong secret -> 503 then 401
    const noSecretRes = createMockRes();
    await handlePurgeInactiveCron({ method: 'GET', headers: {} }, noSecretRes.res);
    expect(noSecretRes.statusCode).toBe(503);

    vi.stubEnv('CRON_SECRET', 'super-secret-cron-token-123456');
    const badSecretRes = createMockRes();
    await handlePurgeInactiveCron(
      { method: 'GET', headers: { authorization: 'Bearer wrong-token-12345678' } },
      badSecretRes.res
    );
    expect(badSecretRes.statusCode).toBe(401);

    // Disabled ACCOUNT_PURGE_ENABLED -> 200 skipped
    vi.stubEnv('ACCOUNT_PURGE_ENABLED', 'false');
    const disabledRes = createMockRes();
    await handlePurgeInactiveCron(
      { method: 'GET', headers: { authorization: 'Bearer super-secret-cron-token-123456' } },
      disabledRes.res
    );
    expect(disabledRes.statusCode).toBe(200);
    expect(disabledRes.body?.skipped).toBe(true);

    // Enabled -> deletes stale users older than retention days cleanly without logging IDs
    vi.stubEnv('ACCOUNT_PURGE_ENABLED', 'true');
    vi.stubEnv('ACCOUNT_RETENTION_DAYS', '365');
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    const deletedIds: string[] = [];

    vi.spyOn(supabaseServerMod, 'createServerSupabaseAdminClient').mockReturnValue({
      from: () => ({
        select: () => ({
          lt: () => ({
            limit: async () => ({
              data: [{ user_id: 'stale-user-secret-id-1' }, { user_id: 'stale-user-secret-id-2' }],
              error: null,
            }),
          }),
        }),
      }),
    } as never);
    vi.spyOn(supabaseServerMod, 'deleteSupabaseAuthUserById').mockImplementation(async (uid) => {
      deletedIds.push(uid);
      return true;
    });

    const activeRes = createMockRes();
    await handlePurgeInactiveCron(
      { method: 'GET', headers: { authorization: 'Bearer super-secret-cron-token-123456' } },
      activeRes.res
    );
    expect(activeRes.statusCode).toBe(200);
    expect(activeRes.body?.purgedCount).toBe(2);
    expect(deletedIds).toEqual(['stale-user-secret-id-1', 'stale-user-secret-id-2']);
    expect(infoSpy.mock.calls.flat().join(' ')).not.toContain('stale-user-secret-id');
  });
});
