import type { SupabaseClient } from '@supabase/supabase-js';
import { isSharedComputerMode, setSharedComputerMode } from './storage';

const TRUTHY_FLAGS = new Set(['true', '1', 'on', 'yes']);
const AUTH_MODE_KEY = 'swayam-auth-storage-mode';

type EnvRecord = Partial<Record<string, string | undefined>>;

function readClientEnv(envOverride?: EnvRecord): EnvRecord {
  if (envOverride) return envOverride;
  return {
    VITE_ACCOUNTS_ENABLED: import.meta.env.VITE_ACCOUNTS_ENABLED,
    VITE_MINOR_SIGNUP_ENABLED: import.meta.env.VITE_MINOR_SIGNUP_ENABLED,
    VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
    VITE_CAPTCHA_SITE_KEY: import.meta.env.VITE_CAPTCHA_SITE_KEY,
  };
}

export function isTruthyFlag(raw: string | undefined): boolean {
  const normalized = raw?.trim().toLowerCase();
  return Boolean(normalized && TRUTHY_FLAGS.has(normalized));
}

export function isAccountsEnabled(envOverride?: EnvRecord): boolean {
  const env = readClientEnv(envOverride);
  return isTruthyFlag(env.VITE_ACCOUNTS_ENABLED);
}

export function isMinorSignupEnabled(envOverride?: EnvRecord): boolean {
  if (!isAccountsEnabled(envOverride)) return false;
  const env = readClientEnv(envOverride);
  return isTruthyFlag(env.VITE_MINOR_SIGNUP_ENABLED);
}

export function getCaptchaSiteKey(envOverride?: EnvRecord): string | null {
  if (!isAccountsEnabled(envOverride)) return null;
  const env = readClientEnv(envOverride);
  const key = env.VITE_CAPTCHA_SITE_KEY?.trim();
  return key ? key : null;
}

export function getSupabaseConfig(
  envOverride?: EnvRecord
): { url: string; anonKey: string } | null {
  const env = readClientEnv(envOverride);
  const rawUrl = env.VITE_SUPABASE_URL?.trim();
  const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim();
  if (!rawUrl || !anonKey) return null;

  try {
    const parsed = new URL(rawUrl);
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (parsed.protocol !== 'https:' && !isLocalHttp) {
      return null;
    }
    return { url: parsed.origin, anonKey };
  } catch {
    return null;
  }
}

export function isSupabaseConfigured(envOverride?: EnvRecord): boolean {
  return isAccountsEnabled(envOverride) && getSupabaseConfig(envOverride) !== null;
}

export function isAccountSessionSharedMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (sessionStorage.getItem(AUTH_MODE_KEY) === 'session') return true;
    return isSharedComputerMode();
  } catch {
    return false;
  }
}

export function setAccountSessionSharedMode(shared: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    setSharedComputerMode(shared);
    if (shared) {
      sessionStorage.setItem(AUTH_MODE_KEY, 'session');
      // Clear any persisted Supabase tokens from localStorage when switching to shared mode.
      for (const k of Object.keys(localStorage)) {
        if (k.startsWith('sb-') || k.includes('supabase.auth.token')) {
          const val = localStorage.getItem(k);
          if (val !== null && sessionStorage.getItem(k) === null) {
            sessionStorage.setItem(k, val);
          }
          localStorage.removeItem(k);
        }
      }
    } else {
      sessionStorage.removeItem(AUTH_MODE_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function clearSupabaseAuthStorage(): void {
  if (typeof window === 'undefined') return;
  for (const store of [
    typeof localStorage !== 'undefined' ? localStorage : null,
    typeof sessionStorage !== 'undefined' ? sessionStorage : null,
  ]) {
    if (!store) continue;
    try {
      for (const key of Object.keys(store)) {
        if (key.startsWith('sb-') || key.includes('supabase.auth.token') || key === AUTH_MODE_KEY) {
          store.removeItem(key);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }
}

export interface AccountStorageAdapter {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

/**
 * Custom Supabase Auth storage adapter: uses `sessionStorage` when the user
 * chose "shared computer", otherwise uses `localStorage`. Returns null/no-op
 * when accounts are disabled.
 */
export function createAccountStorageAdapter(envOverride?: EnvRecord): AccountStorageAdapter {
  const activeStore = (): Storage | null => {
    if (typeof window === 'undefined') return null;
    try {
      return isAccountSessionSharedMode() ? sessionStorage : localStorage;
    } catch {
      return null;
    }
  };

  return {
    getItem(key: string): string | null {
      if (!isAccountsEnabled(envOverride)) return null;
      const primary = activeStore();
      if (!primary) return null;
      const direct = primary.getItem(key);
      if (direct !== null) return direct;
      if (!isAccountSessionSharedMode()) {
        return null;
      }
      return null;
    },
    setItem(key: string, value: string): void {
      if (!isAccountsEnabled(envOverride)) return;
      const primary = activeStore();
      primary?.setItem(key, value);
      if (isAccountSessionSharedMode() && typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      }
    },
    removeItem(key: string): void {
      try {
        if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
        if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(key);
      } catch {
        // Ignore storage errors
      }
    },
  };
}

let cachedClient: SupabaseClient | null = null;
let cachedKey: string | null = null;
let clientPromise: Promise<SupabaseClient | null> | null = null;

/**
 * Returns the lazy Supabase browser client ONLY when `VITE_ACCOUNTS_ENABLED=true`
 * and both `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` are configured.
 * When accounts are off, `@supabase/supabase-js` is never loaded or called.
 */
export async function getSupabaseClient(
  envOverride?: EnvRecord
): Promise<SupabaseClient | null> {
  if (!isAccountsEnabled(envOverride)) {
    return null;
  }
  const cfg = getSupabaseConfig(envOverride);
  if (!cfg) {
    return null;
  }

  const cacheKey = `${cfg.url}\0${cfg.anonKey}`;
  if (cachedClient && cachedKey === cacheKey) {
    return cachedClient;
  }

  if (clientPromise && cachedKey === cacheKey) {
    return clientPromise;
  }

  cachedKey = cacheKey;
  clientPromise = import('@supabase/supabase-js')
    .then(({ createClient }) => {
      const client = createClient(cfg.url, cfg.anonKey, {
        auth: {
          storage: createAccountStorageAdapter(envOverride),
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      });
      cachedClient = client;
      return client;
    })
    .finally(() => {
      clientPromise = null;
    });

  return clientPromise;
}

export function _resetSupabaseClientForTests(): void {
  cachedClient = null;
  cachedKey = null;
  clientPromise = null;
}
