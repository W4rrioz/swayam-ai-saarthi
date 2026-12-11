import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const stopSpeakingMock = vi.fn();
const announcePageMock = vi.fn();
const isAccountsEnabledMock = vi.fn(() => false);
const getAccountSessionSnapshotMock = vi.fn();
const signOutAccountMock = vi.fn(async (_opts: unknown) => undefined);
const getSyncSnapshotMock = vi.fn();
const pushDirtyLearnerStateMock = vi.fn(async () => undefined);
const pullLearnerStateMock = vi.fn(async () => undefined);
const initAccountSyncLifecycleMock = vi.fn(() => () => undefined);

vi.mock('../../src/components/AskSarthiFab', () => ({
  default: () => null,
}));

vi.mock('../../src/lib/voice', () => ({
  stopSpeaking: () => stopSpeakingMock(),
  announcePage: (...args: unknown[]) => announcePageMock(...args),
  isTtsSupported: () => true,
  hasVoiceForLanguage: () => true,
  getSpeechVoiceStatus: () => ({ supported: true, voicesLoaded: true, hasVoice: true }),
  onVoicesChanged: () => () => undefined,
  isSpeechSynthesisSupported: () => true,
  isSpeechRecognitionSupported: () => false,
  speakText: vi.fn(),
  SPEECH_LANG_CODES: {},
}));

vi.mock('../../src/lib/supabase', () => ({
  isAccountsEnabled: () => isAccountsEnabledMock(),
  isMinorSignupEnabled: () => false,
  isSupabaseConfigured: () => false,
  getSupabaseClient: async () => null,
}));

vi.mock('../../src/lib/auth', () => ({
  AUTH_CHANGED_EVENT: 'swayam:auth-changed',
  getAccountSessionSnapshot: () => getAccountSessionSnapshotMock(),
  signOutAccount: (opts: unknown) => signOutAccountMock(opts),
}));

vi.mock('../../src/lib/sync', () => ({
  SYNC_CHANGED_EVENT: 'swayam:sync-changed',
  getSyncSnapshot: () => getSyncSnapshotMock(),
  pushDirtyLearnerState: () => pushDirtyLearnerStateMock(),
  pullLearnerState: () => pullLearnerStateMock(),
  initAccountSyncLifecycle: () => initAccountSyncLifecycleMock(),
  resolveFirstLoginConflict: vi.fn(async () => undefined),
}));

import Layout from '../../src/components/Layout';
import { loadPreferences } from '../../src/lib/storage';

describe('Layout header settings menu', () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
    window.scrollTo = vi.fn();
    isAccountsEnabledMock.mockReturnValue(false);
    getAccountSessionSnapshotMock.mockResolvedValue({
      accountsEnabled: false,
      signedIn: false,
      emailVerified: false,
      userId: null,
      email: null,
      profile: null,
      consents: [],
      sharedComputer: false,
      accessToken: null,
    });
    getSyncSnapshotMock.mockReturnValue({
      status: 'idle',
      eligible: false,
      lastSyncedAt: null,
      pendingCount: 0,
      lastError: null,
      conflict: null,
    });
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    if (container) {
      container.remove();
      container = null;
    }
  });

  async function renderLayout(initialPath = '/') {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root!.render(
        <MemoryRouter initialEntries={[initialPath]}>
          <Layout>
            <Routes>
              <Route path="/" element={<h1>Home Heading</h1>} />
              <Route path="/settings" element={<h1>Settings Heading</h1>} />
              <Route path="/account" element={<h1>Account Heading</h1>} />
            </Routes>
          </Layout>
        </MemoryRouter>
      );
    });
  }

  it('replaces header quick controls with one accessible gear button, handles open/close and Escape focus return, and hides Account when accounts are off', async () => {
    await renderLayout('/');
    expect(container).not.toBeNull();

    const gearBtn = container!.querySelector<HTMLButtonElement>('[data-testid="header-settings-button"]');
    expect(gearBtn).not.toBeNull();
    expect(gearBtn!.getAttribute('aria-label')).toBe('Settings');
    expect(gearBtn!.getAttribute('aria-expanded')).toBe('false');
    expect(gearBtn!.className).toContain('min-h-[44px]');
    expect(gearBtn!.className).toContain('min-w-[44px]');

    // Old individual controls must not exist in closed header
    expect(container!.querySelector('header nav a[href="/settings"]')?.textContent).toBe('Accessibility');
    expect(container!.querySelector('header select[aria-label="Select Language"]')).toBeNull();
    expect(container!.querySelector('header button[aria-label^="Switch theme"]')).toBeNull();
    expect(container!.querySelector('header button[aria-label="Toggle Voice Guidance"]')).toBeNull();
    expect(container!.querySelector('[data-testid="sync-status-chip"]')).toBeNull();

    // Open on click
    await act(async () => {
      gearBtn!.click();
    });
    expect(gearBtn!.getAttribute('aria-expanded')).toBe('true');
    const menu = container!.querySelector('[data-testid="header-settings-menu"]');
    expect(menu).not.toBeNull();
    expect(menu!.textContent).not.toContain('Log in');
    expect(menu!.textContent).not.toContain('Sign up');
    expect(menu!.textContent).toContain('All settings');

    // Close on outside click
    await act(async () => {
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(container!.querySelector('[data-testid="header-settings-menu"]')).toBeNull();
    expect(gearBtn!.getAttribute('aria-expanded')).toBe('false');

    // Open on Enter key and close on Escape returning focus to gear
    await act(async () => {
      gearBtn!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    });
    expect(container!.querySelector('[data-testid="header-settings-menu"]')).not.toBeNull();

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(container!.querySelector('[data-testid="header-settings-menu"]')).toBeNull();
    expect(document.activeElement).toBe(gearBtn);

    // Clicking "All settings" navigates to /settings and closes on route change
    await act(async () => {
      gearBtn!.click();
    });
    const allSettingsLink = container!.querySelector<HTMLAnchorElement>(
      '[data-testid="header-settings-menu"] a[href="/settings"]'
    );
    expect(allSettingsLink).not.toBeNull();
    await act(async () => {
      allSettingsLink!.click();
    });
    expect(container!.textContent).toContain('Settings Heading');
    expect(container!.querySelector('[data-testid="header-settings-menu"]')).toBeNull();

    // Re-opening and clicking "All settings" while already on /settings still closes the menu
    await act(async () => {
      gearBtn!.click();
    });
    const sameRouteLink = container!.querySelector<HTMLAnchorElement>(
      '[data-testid="header-settings-menu"] a[href="/settings"]'
    );
    await act(async () => {
      sameRouteLink!.click();
    });
    expect(container!.querySelector('[data-testid="header-settings-menu"]')).toBeNull();
  });

  it('saves language, theme, and voice guidance changes and calls stopSpeaking when turning voice off', async () => {
    await renderLayout('/');
    const gearBtn = container!.querySelector<HTMLButtonElement>('[data-testid="header-settings-button"]')!;
    await act(async () => {
      gearBtn.click();
    });

    const menu = container!.querySelector('[data-testid="header-settings-menu"]')!;
    const select = menu.querySelector<HTMLSelectElement>('select[aria-label="Select Language"]')!;
    await act(async () => {
      select.value = 'hi';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(loadPreferences().language).toBe('hi');

    const themeButtons = Array.from(menu.querySelectorAll<HTMLButtonElement>('[role="group"] button'));
    expect(themeButtons).toHaveLength(2);
    await act(async () => {
      themeButtons[1].click();
    });
    expect(loadPreferences().themeMode).toBe('genz');
    await act(async () => {
      themeButtons[0].click();
    });
    expect(loadPreferences().themeMode).toBe('millennial');

    const voiceSwitch = menu.querySelector<HTMLButtonElement>('button[role="switch"]')!;
    expect(voiceSwitch.getAttribute('aria-checked')).toBe('false');
    await act(async () => {
      voiceSwitch.click();
    });
    expect(loadPreferences().voiceGuidance).toBe(true);
    expect(voiceSwitch.getAttribute('aria-checked')).toBe('true');

    await act(async () => {
      voiceSwitch.click();
    });
    expect(loadPreferences().voiceGuidance).toBe(false);
    expect(stopSpeakingMock).toHaveBeenCalledTimes(1);
  });

  it('shows account controls and sync dot only when accounts are enabled and sync has an error/offline status', async () => {
    isAccountsEnabledMock.mockReturnValue(true);
    getAccountSessionSnapshotMock.mockResolvedValue({
      accountsEnabled: true,
      signedIn: true,
      emailVerified: true,
      userId: 'u-1',
      email: 'student@example.org',
      profile: {
        userId: 'u-1',
        nickname: 'Aarav',
        ageBand: '18+',
        preferredLanguage: 'en',
        accountStatus: 'active',
        marksSyncEnabled: false,
        createdAt: '2026-12-10T00:00:00Z',
        lastActiveAt: '2026-12-10T00:00:00Z',
      },
      consents: [],
      sharedComputer: false,
      accessToken: 'tok-1',
    });
    getSyncSnapshotMock.mockReturnValue({
      status: 'synced',
      eligible: true,
      lastSyncedAt: '2026-12-10T00:00:00Z',
      pendingCount: 0,
      lastError: null,
      conflict: null,
    });

    await renderLayout('/');

    // User name must NEVER be visible in the header outside the menu
    expect(container!.querySelector('header nav')?.textContent).not.toContain('Aarav');
    expect(container!.querySelector('[data-testid="settings-sync-alert-dot"]')).toBeNull();

    // Sync offline/error triggers the alert dot on the gear button
    await act(async () => {
      window.dispatchEvent(
        new CustomEvent('swayam:sync-changed', {
          detail: {
            status: 'offline',
            eligible: true,
            lastSyncedAt: null,
            pendingCount: 1,
            lastError: null,
            conflict: null,
          },
        })
      );
    });
    expect(container!.querySelector('[data-testid="settings-sync-alert-dot"]')).not.toBeNull();

    // Open menu: verify Account section comes first with name, Sync now, /account link, Sign out
    const gearBtn = container!.querySelector<HTMLButtonElement>('[data-testid="header-settings-button"]')!;
    await act(async () => {
      gearBtn.click();
    });
    const menu = container!.querySelector('[data-testid="header-settings-menu"]')!;
    expect(menu.textContent).toContain('Aarav');
    expect(menu.querySelector('a[href="/account"]')).not.toBeNull();

    const syncNowBtn = Array.from(menu.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Sync now')
    );
    expect(syncNowBtn).toBeDefined();
    await act(async () => {
      syncNowBtn!.click();
    });
    expect(pushDirtyLearnerStateMock).toHaveBeenCalledTimes(1);
    expect(pullLearnerStateMock).toHaveBeenCalledTimes(1);

    const signOutBtn = Array.from(menu.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Sign out')
    );
    expect(signOutBtn).toBeDefined();
    await act(async () => {
      signOutBtn!.click();
    });
    expect(signOutAccountMock).toHaveBeenCalledWith({ scope: 'local' });
  });
});
