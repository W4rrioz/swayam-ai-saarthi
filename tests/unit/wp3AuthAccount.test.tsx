import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sanitizeNickname, validatePassword } from '../../shared/passwordPolicy';
import { STORAGE_KEYS } from '../../src/lib/storage';
import * as supabaseMod from '../../src/lib/supabase';
import AccountPage from '../../src/pages/AccountPage';
import LoginPage from '../../src/pages/LoginPage';
import ResetPasswordPage from '../../src/pages/ResetPasswordPage';
import SignupPage from '../../src/pages/SignupPage';

function clickEl(el: Element | null): void {
  if (!el) throw new Error('Expected element to click');
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

function setInputValue(el: HTMLInputElement | null, value: string): void {
  if (!el) throw new Error('Expected input element');
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('WP3 password policy, signup/login/reset flows, shared mode, and AccountPage', () => {
  let container: HTMLDivElement | null = null;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    supabaseMod._resetSupabaseClientForTests();
  });

  afterEach(() => {
    if (container) {
      container.remove();
      container = null;
    }
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('enforces 10-character minimum, bundled deny-list, and 30-char nickname sanitization', () => {
    expect(validatePassword('short999')).toEqual({ ok: false, reason: 'too_short' });
    expect(validatePassword('a'.repeat(129))).toEqual({ ok: false, reason: 'too_long' });
    expect(validatePassword('password123')).toEqual({ ok: false, reason: 'common_password' });
    expect(validatePassword('1234567890')).toEqual({ ok: false, reason: 'common_password' });
    expect(validatePassword('aaaaaaaaaa')).toEqual({ ok: false, reason: 'common_password' });
    expect(validatePassword('KaveriStudy#2026')).toEqual({ ok: true });

    const dirty = '  \u202EAsha\u200B  Sharma   Class 10 Student Long Nickname  ';
    const clean = sanitizeNickname(dirty);
    expect(clean.length).toBeLessThanOrEqual(30);
    expect(clean).not.toContain('\u202E');
    expect(clean).not.toContain('\u200B');
  });

  it('renders disabled accounts card with guest fallback when VITE_ACCOUNTS_ENABLED is off', async () => {
    vi.stubEnv('VITE_ACCOUNTS_ENABLED', 'false');

    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <SignupPage />
        </MemoryRouter>
      );
    });

    expect(container.textContent).toContain('Accounts are turned off right now');
    expect(container.querySelector('a[href="/"]')).not.toBeNull();
    expect(container.querySelector('input[type="password"]')).toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('enforces age bands, minor closed message, unticked checkboxes, and neutral signup response', async () => {
    vi.stubEnv('VITE_ACCOUNTS_ENABLED', 'true');
    vi.stubEnv('VITE_MINOR_SIGNUP_ENABLED', 'false');
    vi.stubEnv('VITE_SUPABASE_URL', 'https://exampleproj.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');

    const signUpMock = vi
      .fn()
      .mockResolvedValueOnce({ data: { user: { id: 'u1', identities: [] } }, error: null });

    vi.spyOn(supabaseMod, 'getSupabaseClient').mockResolvedValue({
      auth: { signUp: signUpMock },
    } as never);

    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <SignupPage />
        </MemoryRouter>
      );
    });

    const radios = container.querySelectorAll('[role="radio"]');
    await act(async () => {
      clickEl(radios[0]); // Under 13
    });
    expect(container.textContent).toContain('not open for under-13s');
    expect(container.querySelector('#signup-email')).toBeNull();

    await act(async () => {
      clickEl(radios[1]); // 13-15
    });
    expect(container.textContent).toContain('Accounts for students under 18 are not open yet');
    expect(container.querySelector('#signup-email')).toBeNull();

    await act(async () => {
      clickEl(radios[3]); // 18+
    });
    expect(container.querySelector('#signup-email')).not.toBeNull();

    const checkboxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    expect(checkboxes.length).toBe(4);
    expect(Array.from(checkboxes).every((cb) => !cb.checked)).toBe(true);

    await act(async () => {
      setInputValue(container?.querySelector('#signup-email') ?? null, 'existing@example.org');
      setInputValue(container?.querySelector('#signup-password') ?? null, 'StrongStudy!2026');
      setInputValue(container?.querySelector('#signup-nickname') ?? null, 'Asha12');
      clickEl(checkboxes[0]); // Terms
      clickEl(checkboxes[1]); // Privacy
    });

    await act(async () => {
      container?.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(signUpMock).toHaveBeenCalledTimes(1);
    expect(
      container.querySelector('[data-testid="signup-neutral-confirmation"]')?.textContent
    ).toContain('If this email can be registered, check your inbox');

    await act(async () => {
      root.unmount();
    });
  });

  it('requires CAPTCHA token before signup when VITE_CAPTCHA_SITE_KEY is set', async () => {
    vi.stubEnv('VITE_ACCOUNTS_ENABLED', 'true');
    vi.stubEnv('VITE_CAPTCHA_SITE_KEY', 'turnstile-test-site-key');
    vi.stubEnv('VITE_SUPABASE_URL', 'https://exampleproj.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');

    const signUpMock = vi.fn();
    vi.spyOn(supabaseMod, 'getSupabaseClient').mockResolvedValue({
      auth: { signUp: signUpMock },
    } as never);

    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <SignupPage />
        </MemoryRouter>
      );
    });

    const radios = container.querySelectorAll('[role="radio"]');
    await act(async () => {
      clickEl(radios[3]); // 18+
    });
    expect(container.querySelector('[data-testid="captcha-widget"]')).not.toBeNull();

    const checkboxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    await act(async () => {
      setInputValue(container?.querySelector('#signup-email') ?? null, 'learner@example.org');
      setInputValue(container?.querySelector('#signup-password') ?? null, 'StrongStudy!2026');
      clickEl(checkboxes[0]);
      clickEl(checkboxes[1]);
    });

    await act(async () => {
      container?.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(signUpMock).not.toHaveBeenCalled();
    expect(container.textContent).toContain('complete the verification check');

    await act(async () => {
      root.unmount();
    });
  });

  it('shows identical neutral confirmation on password reset regardless of account existence', async () => {
    vi.stubEnv('VITE_ACCOUNTS_ENABLED', 'true');
    vi.stubEnv('VITE_SUPABASE_URL', 'https://exampleproj.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');

    const resetMock = vi.fn().mockResolvedValue({ data: {}, error: { message: 'User not found' } });
    vi.spyOn(supabaseMod, 'getSupabaseClient').mockResolvedValue({
      auth: { resetPasswordForEmail: resetMock },
    } as never);

    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <ResetPasswordPage />
        </MemoryRouter>
      );
    });

    await act(async () => {
      setInputValue(container?.querySelector('#reset-email') ?? null, 'unknown@example.org');
    });

    await act(async () => {
      container?.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(resetMock).toHaveBeenCalledTimes(1);
    expect(
      container.querySelector('[data-testid="reset-neutral-confirmation"]')?.textContent
    ).toContain('If an account matches this email address');

    await act(async () => {
      root.unmount();
    });
  });

  it('stores auth session in sessionStorage on shared computer login and wipes study data on sign-out', async () => {
    vi.stubEnv('VITE_ACCOUNTS_ENABLED', 'true');
    vi.stubEnv('VITE_SUPABASE_URL', 'https://exampleproj.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');

    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify({ completedLessonIds: ['l1'] }));

    const signInMock = vi.fn().mockImplementation(async () => {
      const adapter = supabaseMod.createAccountStorageAdapter({ VITE_ACCOUNTS_ENABLED: 'true' });
      adapter.setItem('sb-exampleproj-auth-token', '{"access_token":"tok"}');
      return {
        data: { user: { id: 'u1', email_confirmed_at: '2026-12-10T00:00:00Z' } },
        error: null,
      };
    });
    const signOutMock = vi.fn().mockResolvedValue({ error: null });

    vi.spyOn(supabaseMod, 'getSupabaseClient').mockResolvedValue({
      auth: {
        signInWithPassword: signInMock,
        signOut: signOutMock,
        getSession: vi.fn().mockResolvedValue({
          data: {
            session: {
              access_token: 'tok',
              user: {
                id: 'u1',
                email: 'student@example.org',
                email_confirmed_at: '2026-12-10T00:00:00Z',
                user_metadata: {},
              },
            },
          },
        }),
      },
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: {
                user_id: 'u1',
                nickname: '<script>alert(1)</script>',
                age_band: '18+',
                preferred_language: 'en',
                account_status: 'active',
                marks_sync_enabled: false,
                created_at: '2026-12-10T00:00:00Z',
                last_active_at: new Date().toISOString(),
              },
            }),
          }),
        }),
        update: () => ({ eq: async () => ({ error: null }) }),
      }),
    } as never);

    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      );
    });

    await act(async () => {
      setInputValue(container?.querySelector('#login-email') ?? null, 'student@example.org');
      setInputValue(container?.querySelector('#login-password') ?? null, 'StrongStudy!2026');
      clickEl(container?.querySelector('input[type="checkbox"]') ?? null); // shared computer YES
    });

    await act(async () => {
      container?.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(signInMock).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem('sb-exampleproj-auth-token')).toBe('{"access_token":"tok"}');
    expect(localStorage.getItem('sb-exampleproj-auth-token')).toBeNull();

    // Now render AccountPage and verify plain-text nickname & automatic shared-mode wipe on sign-out.
    await act(async () => {
      root.render(
        <MemoryRouter>
          <AccountPage />
        </MemoryRouter>
      );
    });

    expect(container.querySelector('script')).toBeNull();
    expect(
      (container.querySelector('#account-nickname') as HTMLInputElement | null)?.value
    ).toContain('<script>alert(1)</script>');

    const marksSwitch = container.querySelector('[role="switch"]');
    expect(marksSwitch?.getAttribute('aria-checked')).toBe('false');

    const signOutBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.trim() === 'Sign out'
    );
    await act(async () => {
      clickEl(signOutBtn ?? null);
    });

    expect(signOutMock).toHaveBeenCalledWith({ scope: 'local' });
    expect(localStorage.getItem(STORAGE_KEYS.PROGRESS)).toBeNull();
    expect(sessionStorage.getItem('sb-exampleproj-auth-token')).toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
