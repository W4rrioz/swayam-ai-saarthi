import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AiConsentGatePanel from '../../src/components/AiConsentGatePanel';
import ImageUploadConsentPanel from '../../src/components/ImageUploadConsentPanel';
import {
  CONSENT_VERSION,
  consentGate,
  declineAiConsentOffline,
  getAiConsentStatus,
  grantAiConsent,
  hasValidAiConsent,
  withdrawAiConsent,
  type ConsentVerificationProvider,
} from '../../src/lib/consent';
import {
  AI_DATA_TTL_MS,
  STORAGE_KEYS,
  getAiDataSavedAt,
  hasAnsweredSharedComputerQuestion,
  isSharedComputerMode,
  loadCachedChapterPack,
  loadCoachPlan,
  loadMentorPlan,
  loadSarthiChat,
  purgeExpiredAiData,
  saveCachedChapterPack,
  saveCoachPlan,
  saveMentorPlan,
  saveSarthiChat,
  setSharedComputerMode,
} from '../../src/lib/storage';

describe('WP6 AI consent gate and shared-computer / 14-day retention', () => {
  let container: HTMLDivElement | null = null;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    if (container) {
      container.remove();
      container = null;
    }
    vi.restoreAllMocks();
  });

  it('requires explicit versioned consent before allowing AI and clears chats on withdrawal', () => {
    expect(hasValidAiConsent()).toBe(false);
    expect(getAiConsentStatus().granted).toBe(false);

    const record = grantAiConsent();
    expect(record.version).toBe(CONSENT_VERSION);
    expect(Number.isFinite(Date.parse(record.grantedAt))).toBe(true);
    expect(hasValidAiConsent()).toBe(true);

    // Outdated version must fail validation and re-prompt
    localStorage.setItem(
      STORAGE_KEYS.AI_CONSENT,
      JSON.stringify({ version: CONSENT_VERSION - 1, grantedAt: record.grantedAt })
    );
    expect(hasValidAiConsent()).toBe(false);

    grantAiConsent();
    saveSarthiChat([
      { id: 'c1', role: 'user', text: 'Hello Sarthi', timestamp: new Date().toISOString() },
    ]);
    expect(loadSarthiChat()).toHaveLength(1);

    withdrawAiConsent();
    expect(hasValidAiConsent()).toBe(false);
    expect(loadSarthiChat()).toEqual([]);
    expect(localStorage.getItem(STORAGE_KEYS.AI_CONSENT)).toBeNull();
  });

  it('supports offline decline and exposes a replaceable ConsentVerificationProvider interface', () => {
    declineAiConsentOffline();
    const status = consentGate.getStatus();
    expect(status.granted).toBe(false);
    expect(status.declinedOffline).toBe(true);

    const customProvider: ConsentVerificationProvider = {
      getStatus: () => ({
        granted: true,
        record: { version: CONSENT_VERSION, grantedAt: '2026-06-01T00:00:00.000Z' },
        requiredVersion: CONSENT_VERSION,
        declinedOffline: false,
      }),
      hasValidConsent: () => true,
      grantConsent: () => ({ version: CONSENT_VERSION, grantedAt: '2026-06-01T00:00:00.000Z' }),
      declineOfflineMode: () => {},
      withdrawConsent: () => {},
    };
    expect(customProvider.hasValidConsent()).toBe(true);
  });

  it('keeps chat history & AI-derived items in sessionStorage only on shared computers', () => {
    expect(hasAnsweredSharedComputerQuestion()).toBe(false);

    saveSarthiChat([
      { id: '1', role: 'user', text: 'Local question', timestamp: new Date().toISOString() },
    ]);
    expect(localStorage.getItem(STORAGE_KEYS.SARTHI_CHAT)).not.toBeNull();

    setSharedComputerMode(true);
    expect(isSharedComputerMode()).toBe(true);
    expect(hasAnsweredSharedComputerQuestion()).toBe(true);

    // Moving to shared mode must purge AI data from localStorage and store in sessionStorage only
    expect(localStorage.getItem(STORAGE_KEYS.SARTHI_CHAT)).toBeNull();
    expect(sessionStorage.getItem(STORAGE_KEYS.SARTHI_CHAT)).not.toBeNull();

    saveCachedChapterPack('c10-sci-01', {
      notes: [{ heading: 'H', points: ['P'] }],
      quiz: [
        { question: 'Q1', options: ['a', 'b', 'c', 'd'], correctIndex: 0, explanation: 'e' },
        { question: 'Q2', options: ['a', 'b', 'c', 'd'], correctIndex: 0, explanation: 'e' },
        { question: 'Q3', options: ['a', 'b', 'c', 'd'], correctIndex: 0, explanation: 'e' },
      ],
    });
    expect(localStorage.getItem(`${STORAGE_KEYS.CLASS_PACK_PREFIX}c10-sci-01`)).toBeNull();
    expect(sessionStorage.getItem(`${STORAGE_KEYS.CLASS_PACK_PREFIX}c10-sci-01`)).not.toBeNull();

    saveMentorPlan('python', {
      slug: 'python',
      skill: 'Python',
      level: 'beginner',
      overview: 'Overview',
      modules: [],
      createdAt: new Date().toISOString(),
    });
    expect(localStorage.getItem(STORAGE_KEYS.MENTOR_PLANS)).toBeNull();
    expect(loadMentorPlan('python')?.skill).toBe('Python');

    // Simulating tab close clears all shared-device AI data
    sessionStorage.clear();
    expect(loadSarthiChat()).toEqual([]);
    expect(loadCachedChapterPack('c10-sci-01')).toBeNull();
    expect(loadMentorPlan('python')).toBeNull();
  });

  it('expires personal-device AI chats, packs, and plans cleanly after 14 days', () => {
    setSharedComputerMode(false);
    expect(isSharedComputerMode()).toBe(false);

    const now = 1_800_000_000_000;
    vi.spyOn(Date, 'now').mockReturnValue(now);

    saveSarthiChat([
      { id: 'm1', role: 'user', text: 'Old question', timestamp: new Date(now).toISOString() },
    ]);
    saveCoachPlan({
      generatedAt: new Date(now).toISOString(),
      snapshot: { overallPercent: 80, summary: 'Good' },
      strengths: [],
      focusAreas: [],
      nextActions: [],
      encouragement: 'Keep going',
      timeManagement: [],
      subjects: [],
      weeklySchedule: [],
      quizzes: [],
      recommendedCourses: [],
      careerPaths: [],
    });
    expect(getAiDataSavedAt(STORAGE_KEYS.SARTHI_CHAT)).toBe(now);
    expect(getAiDataSavedAt(STORAGE_KEYS.COACH_PLAN)).toBe(now);

    // 10 days later -> still present
    expect(purgeExpiredAiData(now + 10 * 24 * 60 * 60 * 1000)).toBe(0);
    expect(loadCoachPlan()).not.toBeNull();

    // 15 days later (> AI_DATA_TTL_MS) -> purged
    const afterExpiry = now + AI_DATA_TTL_MS + 1000;
    expect(purgeExpiredAiData(afterExpiry)).toBeGreaterThanOrEqual(2);
    expect(loadCoachPlan()).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.SARTHI_CHAT)).toBeNull();
  });

  it('renders AiConsentGatePanel and ImageUploadConsentPanel privacy copy cleanly', async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const onGranted = vi.fn();
    const onDecline = vi.fn();

    await act(async () => {
      root.render(
        <AiConsentGatePanel language="en" onGranted={onGranted} onDeclineOffline={onDecline} />
      );
    });

    expect(container.textContent).toContain('Before using Sarthi Live AI');
    expect(container.textContent).toContain('Are you using a shared computer');
    expect(container.textContent).toContain('I understand, turn on AI');
    expect(container.textContent).toContain('No thanks, use offline mode');

    // Select shared computer radio and accept
    const radios = container.querySelectorAll('input[type="radio"]');
    expect(radios).toHaveLength(2);
    await act(async () => {
      (radios[1] as HTMLInputElement).click();
    });
    const acceptBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('I understand, turn on AI')
    );
    await act(async () => {
      acceptBtn?.click();
    });

    expect(onGranted).toHaveBeenCalledTimes(1);
    expect(isSharedComputerMode()).toBe(true);
    expect(hasValidAiConsent()).toBe(true);

    await act(async () => {
      root.render(
        <ImageUploadConsentPanel
          purpose="marksheet"
          language="en"
          onAccept={() => {}}
          onCancel={() => {}}
        />
      );
    });
    expect(container.textContent).toContain('Hide or crop out your full name');

    await act(async () => {
      root.unmount();
    });
  });
});
