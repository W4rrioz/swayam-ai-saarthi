import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AccountAgeBand, AccountStatus } from '../src/lib/auth';
import { getHeader, type VercelRequestLike } from './serverHttp';

declare const process: { env: Record<string, string | undefined> };

export interface VerifiedServerUser {
  userId: string;
  emailVerified: boolean;
  ageBand: AccountAgeBand | null;
  accountStatus: AccountStatus | null;
}

const TOKEN_CACHE_TTL_MS = 60_000;
const MAX_TOKEN_CACHE_ENTRIES = 1000;

interface CachedUserEntry {
  expiresAt: number;
  user: VerifiedServerUser;
}

const tokenCache = new Map<string, CachedUserEntry>();

export function _clearSupabaseServerCacheForTests(): void {
  tokenCache.clear();
}

export function getServerSupabaseConfig(): {
  url: string;
  serviceRoleKey: string;
  anonKey: string;
} | null {
  const url = (process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
  const anonKey = (process.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
  if (!url || !serviceRoleKey) return null;
  try {
    const parsed = new URL(url);
    return {
      url: parsed.origin,
      serviceRoleKey,
      anonKey: anonKey || serviceRoleKey,
    };
  } catch {
    return null;
  }
}

export function createServerSupabaseAdminClient(): SupabaseClient | null {
  const cfg = getServerSupabaseConfig();
  if (!cfg) return null;
  return createClient(cfg.url, cfg.serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

const utf8Encoder = new TextEncoder();

export async function sha256Hex(raw: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', utf8Encoder.encode(raw));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateRandomHexToken(byteCount = 32): string {
  const bytes = new Uint8Array(byteCount);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function constantTimeEqualString(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i += 1) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

export function extractBearerToken(req: VercelRequestLike): string | null {
  const auth = getHeader(req.headers, 'authorization');
  if (!auth) return null;
  const match = auth.match(/^Bearer\s+(\S+)$/i);
  if (!match?.[1]) return null;
  const token = match[1].trim();
  return token.length >= 16 && token.length <= 4096 ? token : null;
}

/**
 * Verifies a user's Supabase JWT by calling Supabase Auth's `/auth/v1/user`
 * endpoint directly via `fetch` and loading their profile status. Caches the
 * verified non-PII summary (`userId`, `emailVerified`, `ageBand`, `accountStatus`)
 * by SHA-256 token hash for ~60s unless `skipCache` is set.
 * Never caches or returns plain emails or raw tokens.
 */
export async function verifySupabaseUserFromRequest(
  req: VercelRequestLike,
  options?: { skipCache?: boolean; nowMs?: number }
): Promise<VerifiedServerUser | null> {
  const token = extractBearerToken(req);
  if (!token) return null;

  const cfg = getServerSupabaseConfig();
  if (!cfg) return null;

  const now = options?.nowMs ?? Date.now();
  const cacheKey = await sha256Hex(token);

  if (!options?.skipCache) {
    const cached = tokenCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.user;
    }
    if (cached) {
      tokenCache.delete(cacheKey);
    }
  }

  try {
    const authRes = await fetch(`${cfg.url}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: cfg.serviceRoleKey,
        Authorization: `Bearer ${token}`,
      },
    });
    if (!authRes.ok) {
      tokenCache.delete(cacheKey);
      return null;
    }

    const userJson = (await authRes.json().catch(() => null)) as {
      id?: unknown;
      email_confirmed_at?: unknown;
      confirmed_at?: unknown;
    } | null;

    if (!userJson || typeof userJson.id !== 'string' || !userJson.id.trim()) {
      return null;
    }

    const userId = userJson.id.trim();
    const emailVerified = Boolean(userJson.email_confirmed_at || userJson.confirmed_at);

    let ageBand: AccountAgeBand | null = null;
    let accountStatus: AccountStatus | null = null;

    const profRes = await fetch(
      `${cfg.url}/rest/v1/profiles?user_id=eq.${encodeURIComponent(userId)}&select=age_band,account_status`,
      {
        method: 'GET',
        headers: {
          apikey: cfg.serviceRoleKey,
          Authorization: `Bearer ${cfg.serviceRoleKey}`,
        },
      }
    );

    if (profRes.ok) {
      const rows = (await profRes.json().catch(() => null)) as Array<{
        age_band?: unknown;
        account_status?: unknown;
      }> | null;
      const row = Array.isArray(rows) ? rows[0] : undefined;
      if (row) {
        if (row.age_band === '13-15' || row.age_band === '16-17' || row.age_band === '18+') {
          ageBand = row.age_band;
        }
        if (
          row.account_status === 'pending_guardian' ||
          row.account_status === 'active' ||
          row.account_status === 'suspended'
        ) {
          accountStatus = row.account_status;
        }
      }
    }

    const verifiedUser: VerifiedServerUser = {
      userId,
      emailVerified,
      ageBand,
      accountStatus,
    };

    if (!options?.skipCache) {
      if (tokenCache.size >= MAX_TOKEN_CACHE_ENTRIES) {
        const oldestKey = tokenCache.keys().next().value;
        if (oldestKey) tokenCache.delete(oldestKey);
      }
      tokenCache.set(cacheKey, {
        expiresAt: now + TOKEN_CACHE_TTL_MS,
        user: verifiedUser,
      });
    }

    return verifiedUser;
  } catch {
    return null;
  }
}

export async function deleteSupabaseAuthUserById(userId: string): Promise<boolean> {
  const cfg = getServerSupabaseConfig();
  if (!cfg || !userId.trim()) return false;

  const admin = createServerSupabaseAdminClient();
  if (!admin) return false;
  const { error } = await admin.auth.admin.deleteUser(userId.trim());
  return !error;
}
