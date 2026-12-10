import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildContentSecurityPolicy } from '../../shared/csp';
import {
  _resetSupabaseClientForTests,
  clearSupabaseAuthStorage,
  createAccountStorageAdapter,
  getCaptchaSiteKey,
  getSupabaseClient,
  isAccountsEnabled,
  isMinorSignupEnabled,
  isSupabaseConfigured,
  setAccountSessionSharedMode,
} from '../../src/lib/supabase';

describe('WP1 Supabase foundations, feature flags, shared storage, and CSP', () => {
  beforeEach(() => {
    _resetSupabaseClientForTests();
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    _resetSupabaseClientForTests();
    localStorage.clear();
    sessionStorage.clear();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('defaults account and minor signup flags to false and returns null client without network calls', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    expect(isAccountsEnabled({})).toBe(false);
    expect(isMinorSignupEnabled({})).toBe(false);
    expect(isSupabaseConfigured({})).toBe(false);
    expect(
      isMinorSignupEnabled({ VITE_ACCOUNTS_ENABLED: 'false', VITE_MINOR_SIGNUP_ENABLED: 'true' })
    ).toBe(false);

    const clientWhenOff = await getSupabaseClient({
      VITE_ACCOUNTS_ENABLED: 'false',
      VITE_SUPABASE_URL: 'https://demo.supabase.co',
      VITE_SUPABASE_ANON_KEY: 'anon-key',
    });
    expect(clientWhenOff).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();

    const clientMissingUrl = await getSupabaseClient({
      VITE_ACCOUNTS_ENABLED: 'true',
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_ANON_KEY: 'anon-key',
    });
    expect(clientMissingUrl).toBeNull();
  });

  it('creates a lazy Supabase client when enabled and configured, without executing network requests on init', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const env = {
      VITE_ACCOUNTS_ENABLED: 'true',
      VITE_MINOR_SIGNUP_ENABLED: 'yes',
      VITE_SUPABASE_URL: 'https://exampleproj.supabase.co/some/path',
      VITE_SUPABASE_ANON_KEY: 'public-anon-key-test',
      VITE_CAPTCHA_SITE_KEY: '0x4AAAAAA_test',
    };

    expect(isAccountsEnabled(env)).toBe(true);
    expect(isMinorSignupEnabled(env)).toBe(true);
    expect(isSupabaseConfigured(env)).toBe(true);
    expect(getCaptchaSiteKey(env)).toBe('0x4AAAAAA_test');

    const client = await getSupabaseClient(env);
    expect(client).not.toBeNull();
    expect(await getSupabaseClient(env)).toBe(client);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('switches Supabase Auth storage adapter to sessionStorage in shared-computer mode', () => {
    const env = { VITE_ACCOUNTS_ENABLED: 'true' };
    const adapter = createAccountStorageAdapter(env);

    setAccountSessionSharedMode(false);
    adapter.setItem('sb-test-auth-token', 'personal-session');
    expect(localStorage.getItem('sb-test-auth-token')).toBe('personal-session');
    expect(sessionStorage.getItem('sb-test-auth-token')).toBeNull();

    setAccountSessionSharedMode(true);
    expect(localStorage.getItem('sb-test-auth-token')).toBeNull();
    expect(sessionStorage.getItem('sb-test-auth-token')).toBe('personal-session');

    adapter.setItem('sb-test-auth-token', 'shared-session');
    expect(sessionStorage.getItem('sb-test-auth-token')).toBe('shared-session');
    expect(localStorage.getItem('sb-test-auth-token')).toBeNull();

    clearSupabaseAuthStorage();
    expect(sessionStorage.getItem('sb-test-auth-token')).toBeNull();
  });

  it('builds CSP scoped to exact Supabase origin and adds Turnstile only when configured', () => {
    const baseCsp = buildContentSecurityPolicy();
    expect(baseCsp).toContain("script-src 'self'");
    expect(baseCsp).toContain("connect-src 'self' https://*.supabase.co");
    expect(baseCsp).not.toContain('challenges.cloudflare.com');

    const exactCsp = buildContentSecurityPolicy({
      supabaseUrl: 'https://abcxyz.supabase.co',
      captchaSiteKey: 'turnstile-site-key',
    });
    expect(exactCsp).toContain("connect-src 'self' https://abcxyz.supabase.co https://challenges.cloudflare.com");
    expect(exactCsp).toContain("script-src 'self' https://challenges.cloudflare.com");
    expect(exactCsp).toContain("frame-src https://www.youtube-nocookie.com https://challenges.cloudflare.com");
    expect(exactCsp).not.toContain('https://*.supabase.co');
  });

  it('locks vercel.json Content-Security-Policy connect-src to the exact production Supabase origin', () => {
    const vercelRaw = fs.readFileSync(path.join('vercel.json'), 'utf8');
    const vercelConfig = JSON.parse(vercelRaw) as {
      headers?: Array<{ headers?: Array<{ key: string; value: string }> }>;
    };
    const cspHeader = vercelConfig.headers?.[0]?.headers?.find(
      (h) => h.key.toLowerCase() === 'content-security-policy'
    );
    expect(cspHeader).toBeDefined();
    expect(cspHeader!.value).toContain(
      "connect-src 'self' https://eybiohevdbseqodhgkez.supabase.co"
    );
    expect(cspHeader!.value).not.toContain('https://*.supabase.co');
  });
});
