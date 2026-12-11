import { spawn, type ChildProcess } from 'node:child_process';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const ACCOUNTS_PORT = 4518;
const ACCOUNTS_BASE_URL = `http://127.0.0.1:${ACCOUNTS_PORT}`;
const MOCK_SUPABASE_URL = 'https://mocke2e.supabase.co';

function makeMockJwt(sub: string, email: string): string {
  const b64url = (obj: unknown) =>
    Buffer.from(JSON.stringify(obj))
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const payload = b64url({
    sub,
    email,
    aud: 'authenticated',
    role: 'authenticated',
    exp: Math.floor(Date.now() / 1000) + 3600,
  });
  return `${header}.${payload}.mocksignature`;
}

async function waitForHttpReady(url: string, timeoutMs = 25_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Wait for server bind
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for Vite server at ${url}`);
}

interface MockSupabaseState {
  deleted: boolean;
  signupCount: number;
  pushCount: number;
  profile: Record<string, unknown>;
  consents: Array<Record<string, unknown>>;
  learnerData: Record<string, unknown>;
  keyVersions: Record<string, number>;
}

async function installMockSupabaseRoutes(page: Page, state: MockSupabaseState): Promise<void> {
  const jwt = makeMockJwt('e2e-user-1', 'adult.learner@example.org');

  await page.route(`${MOCK_SUPABASE_URL}/**`, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const accept = req.headers()['accept'] ?? '';
    const isSingleObj = accept.includes('vnd.pgrst.object+json');
    const method = req.method();

    if (url.pathname.endsWith('/auth/v1/signup') && method === 'POST') {
      state.signupCount += 1;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'e2e-user-1',
            email: 'adult.learner@example.org',
            aud: 'authenticated',
            role: 'authenticated',
            email_confirmed_at: null,
          },
          session: null,
        }),
      });
    }

    if (url.pathname.endsWith('/auth/v1/token') && method === 'POST') {
      if (state.deleted) {
        return route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'invalid_grant', error_description: 'Invalid login credentials' }),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          access_token: jwt,
          token_type: 'bearer',
          expires_in: 3600,
          refresh_token: 'mock-refresh-token',
          user: {
            id: 'e2e-user-1',
            aud: 'authenticated',
            role: 'authenticated',
            email: 'adult.learner@example.org',
            email_confirmed_at: '2026-12-10T00:00:00Z',
            user_metadata: {
              age_band: '18+',
              nickname: 'E2ELearner',
              preferred_language: 'en',
              initial_consents: {
                termsAccepted: true,
                privacyAccepted: true,
                aiFeaturesAccepted: false,
                dataSyncAccepted: true,
              },
            },
          },
        }),
      });
    }

    if (url.pathname.endsWith('/auth/v1/user') && method === 'GET') {
      if (state.deleted) {
        return route.fulfill({ status: 401, contentType: 'application/json', body: '{}' });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'e2e-user-1',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'adult.learner@example.org',
          email_confirmed_at: '2026-12-10T00:00:00Z',
        }),
      });
    }

    if (url.pathname.endsWith('/auth/v1/logout') && method === 'POST') {
      return route.fulfill({ status: 204, body: '' });
    }

    if (url.pathname.endsWith('/rest/v1/profiles')) {
      if (method === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(isSingleObj ? state.profile : [state.profile]),
        });
      }
      if (method === 'POST' || method === 'PATCH') {
        const body = JSON.parse(req.postData() ?? '{}') as Record<string, unknown>;
        Object.assign(state.profile, body);
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(isSingleObj ? state.profile : [state.profile]),
        });
      }
    }

    if (url.pathname.endsWith('/rest/v1/consents')) {
      if (method === 'POST') {
        const body = JSON.parse(req.postData() ?? '[]') as Array<Record<string, unknown>> | Record<string, unknown>;
        const list = Array.isArray(body) ? body : [body];
        for (const item of list) {
          const idx = state.consents.findIndex(
            (c) => c.kind === item.kind && c.version === item.version
          );
          if (idx >= 0) state.consents[idx] = { id: `c-${idx}`, ...item };
          else state.consents.push({ id: `c-${state.consents.length + 1}`, ...item });
        }
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(state.consents),
      });
    }

    if (url.pathname.endsWith('/rest/v1/learner_state')) {
      const row = {
        user_id: 'e2e-user-1',
        schema_version: 3,
        data: state.learnerData,
        key_versions: state.keyVersions,
        updated_at: new Date().toISOString(),
      };
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(isSingleObj ? row : [row]),
      });
    }

    if (url.pathname.endsWith('/rest/v1/rpc/push_learner_state_entries') && method === 'POST') {
      const args = JSON.parse(req.postData() ?? '{}') as {
        p_patch?: Record<string, unknown>;
      };
      state.pushCount += 1;
      for (const [k, v] of Object.entries(args.p_patch ?? {})) {
        state.learnerData[k] = v;
        state.keyVersions[k] = (state.keyVersions[k] ?? 0) + 1;
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          conflict_keys: [],
          schema_version: 3,
          data: state.learnerData,
          key_versions: state.keyVersions,
          updated_at: new Date().toISOString(),
        }),
      });
    }

    return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
  });

  await page.route('**/api/account/delete', async (route) => {
    state.deleted = true;
    state.learnerData = {};
    state.consents = [];
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, deleted: true }),
    });
  });
}

test.describe('WP9 guest regression and mocked account E2E flows', () => {
  test('guest mode on default flags shows no account links and keeps local study working', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const supabaseRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('supabase.co')) {
        supabaseRequests.push(req.url());
      }
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#main-content')).toBeVisible();
    await expect(page.locator('header a[href="/login"]')).toHaveCount(0);
    await expect(page.locator('header a[href="/account"]')).toHaveCount(0);

    await page.goto('/signup', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Accounts are turned off right now')).toBeVisible();
    expect(supabaseRequests).toEqual([]);
  });

  test.describe('with VITE_ACCOUNTS_ENABLED=true and Supabase mocked', () => {
    let devProc: ChildProcess | null = null;

    test.beforeAll(async () => {
      test.setTimeout(60_000);
      const viteBin = resolve(process.cwd(), 'node_modules/vite/bin/vite.js');
      devProc = spawn(
        process.execPath,
        [viteBin, '--host', '127.0.0.1', '--port', String(ACCOUNTS_PORT), '--strictPort'],
        {
          cwd: process.cwd(),
          stdio: 'ignore',
          env: {
            ...process.env,
            NO_PROXY: '127.0.0.1,localhost',
            no_proxy: '127.0.0.1,localhost',
            VITE_ACCOUNTS_ENABLED: 'true',
            VITE_MINOR_SIGNUP_ENABLED: 'false',
            VITE_SUPABASE_URL: MOCK_SUPABASE_URL,
            VITE_SUPABASE_ANON_KEY: 'mock-anon-key-e2e',
          },
        }
      );
      await waitForHttpReady(ACCOUNTS_BASE_URL, 45_000);
    });

    test.afterAll(async () => {
      if (devProc && !devProc.killed) {
        devProc.kill();
      }
    });

    test('adult signup, shared-mode login, synced course progress, sign-out wipe, and account deletion', async ({
      browser,
    }) => {
      test.setTimeout(90_000);
      const context = await browser.newContext();
      const page = await context.newPage();

      const state: MockSupabaseState = {
        deleted: false,
        signupCount: 0,
        pushCount: 0,
        profile: {
          user_id: 'e2e-user-1',
          nickname: 'E2ELearner',
          age_band: '18+',
          preferred_language: 'en',
          account_status: 'active',
          marks_sync_enabled: false,
          created_at: '2026-12-10T00:00:00Z',
          last_active_at: new Date().toISOString(),
        },
        consents: [
          {
            id: 'c1',
            kind: 'terms',
            version: 2,
            granted_at: '2026-12-10T00:00:00Z',
            withdrawn_at: null,
          },
          {
            id: 'c2',
            kind: 'privacy',
            version: 2,
            granted_at: '2026-12-10T00:00:00Z',
            withdrawn_at: null,
          },
          {
            id: 'c3',
            kind: 'data_sync',
            version: 1,
            granted_at: '2026-12-10T00:00:00Z',
            withdrawn_at: null,
          },
        ],
        learnerData: {},
        keyVersions: {},
      };

      await installMockSupabaseRoutes(page, state);

      // 1. Adult sign-up (18+) with separate unticked checkboxes
      await page.goto(`${ACCOUNTS_BASE_URL}/signup`, { waitUntil: 'domcontentloaded' });
      await page.getByRole('radio', { name: /18 or older/i }).click();
      await page.locator('#signup-email').fill('adult.learner@example.org');
      await page.locator('#signup-password').fill('StrongStudy!2026');
      await page.locator('#signup-nickname').fill('E2ELearner');
      const signupCheckboxes = page.locator('form input[type="checkbox"]');
      await signupCheckboxes.nth(0).check(); // Terms
      await signupCheckboxes.nth(1).check(); // Privacy
      await signupCheckboxes.nth(3).check(); // Data sync optional
      await page.getByRole('button', { name: 'Create account' }).click();

      await expect(page.getByTestId('signup-neutral-confirmation')).toBeVisible();
      expect(state.signupCount).toBe(1);

      // 2. Shared-computer login -> session stored strictly in sessionStorage
      await page.goto(`${ACCOUNTS_BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
      await page.locator('#login-email').fill('adult.learner@example.org');
      await page.locator('#login-password').fill('StrongStudy!2026');
      await page.locator('form input[type="checkbox"]').check(); // Shared computer YES
      await page.getByRole('button', { name: 'Sign in' }).click();

      await expect(page).toHaveURL(/\/account/);
      await expect(page.getByText('adult.learner@example.org')).toBeVisible();
      const storagePlacement = await page.evaluate(() => ({
        sessionHasSb: Object.keys(sessionStorage).some((k) => k.startsWith('sb-')),
        localHasSb: Object.keys(localStorage).some((k) => k.startsWith('sb-')),
      }));
      expect(storagePlacement.sessionHasSb).toBe(true);
      expect(storagePlacement.localHasSb).toBe(false);

      // 3. Open a course detail page, save it to My Learning, and trigger sync -> verifies RPC push and Synced chip
      await page.goto(`${ACCOUNTS_BASE_URL}/courses`, { waitUntil: 'domcontentloaded' });
      const firstCourseLink = page.locator('article h2 a[href^="/courses/"]').first();
      await expect(firstCourseLink).toBeVisible({ timeout: 15_000 });
      await firstCourseLink.click();

      const firstSaveBtn = page.getByRole('button', { name: /Save to my learning/i }).first();
      await expect(firstSaveBtn).toBeVisible();
      await firstSaveBtn.click();

      await expect.poll(() => state.pushCount, { timeout: 10_000 }).toBeGreaterThanOrEqual(1);
      await expect(page.locator('header nav').getByText('E2ELearner')).toHaveCount(0);
      await page.getByTestId('header-settings-button').click();
      await expect(page.getByTestId('sync-status-chip')).toContainText('Synced');

      // 4. Sign out in shared mode -> wipes local study progress and auth session
      await page.goto(`${ACCOUNTS_BASE_URL}/account`, { waitUntil: 'domcontentloaded' });
      await page.getByRole('button', { name: 'Sign out', exact: true }).click();
      await expect(page).toHaveURL(`${ACCOUNTS_BASE_URL}/`);

      const afterSignOut = await page.evaluate(() => ({
        progress: localStorage.getItem('swayam-progress'),
        sessionSb: Object.keys(sessionStorage).some((k) => k.startsWith('sb-')),
      }));
      expect(afterSignOut.progress).toBeNull();
      expect(afterSignOut.sessionSb).toBe(false);

      // 5. Log in again and permanently delete account
      await page.goto(`${ACCOUNTS_BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
      await page.locator('#login-email').fill('adult.learner@example.org');
      await page.locator('#login-password').fill('StrongStudy!2026');
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page).toHaveURL(/\/account/);

      await page.getByRole('button', { name: /Delete my account and all my data/i }).click();
      await page.getByRole('button', { name: /Confirm permanent deletion/i }).click();
      await expect(page).toHaveURL(`${ACCOUNTS_BASE_URL}/`);
      expect(state.deleted).toBe(true);

      await context.close();
    });
  });
});
