import { awardBadgesIfEligibleOrNormalize } from './syncHelpers';
import { getAccountSessionSnapshot, AUTH_CHANGED_EVENT } from './auth';
import {
  CURRENT_STORAGE_SCHEMA_VERSION,
  DEFAULT_PREFERENCES,
  DEFAULT_PROGRESS,
  STORAGE_KEYS,
  applyPreferencesToDom,
  validateLearnerEntryValue,
  validatePreferencesValue,
} from './storage';
import { getSupabaseClient, isAccountSessionSharedMode, isAccountsEnabled } from './supabase';
import type {
  AppPreferences,
  CoachProfile,
  LearningProgress,
  SkillPlan,
  StudyPlanTask,
} from '../types/app';

export const SYNC_KEYS = [
  STORAGE_KEYS.PREFERENCES,
  STORAGE_KEYS.PROGRESS,
  STORAGE_KEYS.MY_CLASS_LEVEL,
  STORAGE_KEYS.MY_CLASS_LAST,
  STORAGE_KEYS.PLANNER_TASKS,
  STORAGE_KEYS.EXAM_TARGET,
  STORAGE_KEYS.COACH_PROFILE,
  STORAGE_KEYS.MENTOR_PLANS,
  STORAGE_KEYS.MENTOR_PROGRESS,
] as const;

export const LOCAL_ONLY_KEYS = [
  STORAGE_KEYS.SCHEMA_VERSION,
  STORAGE_KEYS.CLASS_PACK_PREFIX,
  STORAGE_KEYS.COACH_PLAN,
  STORAGE_KEYS.SARTHI_CHAT,
  STORAGE_KEYS.AI_CONSENT,
  STORAGE_KEYS.SHARED_DEVICE,
  STORAGE_KEYS.AI_SAVED_AT,
  STORAGE_KEYS.HELPER_COUNT,
  STORAGE_KEYS.HELPER_DAY,
] as const;

export type SyncKey = (typeof SYNC_KEYS)[number];
export type LocalOnlyKey = (typeof LOCAL_ONLY_KEYS)[number];

const SYNC_KEY_SET = new Set<string>(SYNC_KEYS);

const SYNC_VERSIONS_KEY = 'swayam-sync-versions';
const SYNC_DIRTY_KEY = 'swayam-sync-dirty';
const SYNC_TIMESTAMPS_KEY = 'swayam-sync-timestamps';
const SYNC_BOOTSTRAPPED_PREFIX = 'swayam-sync-bootstrapped:';
export const SYNC_CHANGED_EVENT = 'swayam:sync-changed';

export type SyncStatus = 'idle' | 'synced' | 'syncing' | 'offline' | 'error';

export interface SyncCountsSummary {
  courses: number;
  lessons: number;
  quizzes: number;
  mistakes: number;
  tasks: number;
  plans: number;
  total: number;
}

export interface FirstLoginSyncConflict {
  userId: string;
  localCounts: SyncCountsSummary;
  remoteCounts: SyncCountsSummary;
  remoteData: Record<string, unknown>;
  remoteVersions: Record<string, number>;
  remoteUpdatedAt: string;
  marksSyncEnabled: boolean;
}

export interface SyncSnapshot {
  status: SyncStatus;
  eligible: boolean;
  lastSyncedAt: string | null;
  pendingCount: number;
  conflict: FirstLoginSyncConflict | null;
}

export function isSyncKey(key: string): key is SyncKey {
  return SYNC_KEY_SET.has(key);
}

function getSyncMetaStore(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return isAccountSessionSharedMode() ? sessionStorage : localStorage;
  } catch {
    return null;
  }
}

function readMetaJson<T>(key: string, fallback: T): T {
  const store = getSyncMetaStore();
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeMetaJson<T>(key: string, value: T): void {
  const store = getSyncMetaStore();
  if (!store) return;
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function readSyncVersions(): Record<string, number> {
  const raw = readMetaJson<Record<string, unknown>>(SYNC_VERSIONS_KEY, {});
  const clean: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isSyncKey(k) && typeof v === 'number' && Number.isInteger(v) && v >= 0) {
      clean[k] = v;
    }
  }
  return clean;
}

export function writeSyncVersions(versions: Record<string, number>): void {
  writeMetaJson(SYNC_VERSIONS_KEY, versions);
}

export function readDirtySyncKeys(): SyncKey[] {
  const raw = readMetaJson<unknown>(SYNC_DIRTY_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter((k): k is SyncKey => typeof k === 'string' && isSyncKey(k));
}

function writeDirtySyncKeys(keys: SyncKey[]): void {
  const unique = Array.from(new Set(keys)).filter(isSyncKey);
  writeMetaJson(SYNC_DIRTY_KEY, unique);
}

function readLocalKeyTimestamps(): Record<string, number> {
  const raw = readMetaJson<Record<string, unknown>>(SYNC_TIMESTAMPS_KEY, {});
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isSyncKey(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
      out[k] = v;
    }
  }
  return out;
}

function recordLocalKeyTimestamp(key: SyncKey, ts = Date.now()): void {
  const map = readLocalKeyTimestamps();
  map[key] = ts;
  writeMetaJson(SYNC_TIMESTAMPS_KEY, map);
}

function hasBootstrappedUser(userId: string): boolean {
  const store = getSyncMetaStore();
  if (!store) return false;
  try {
    return store.getItem(`${SYNC_BOOTSTRAPPED_PREFIX}${userId}`) === 'yes';
  } catch {
    return false;
  }
}

function markUserBootstrapped(userId: string): void {
  const store = getSyncMetaStore();
  if (!store) return;
  try {
    store.setItem(`${SYNC_BOOTSTRAPPED_PREFIX}${userId}`, 'yes');
  } catch {
    // Ignore storage quota errors
  }
}

export function validateUntrustedSyncedEntry(
  key: string,
  rawVal: unknown
): { ok: true; value: unknown } | { ok: false } {
  if (!isSyncKey(key)) return { ok: false };
  if (key === STORAGE_KEYS.PREFERENCES) {
    return validatePreferencesValue(rawVal);
  }
  return validateLearnerEntryValue(key, rawVal);
}

export function sanitizeLocalSyncValueForUpload(
  key: SyncKey,
  rawVal: unknown,
  marksSyncEnabled: boolean
): unknown {
  if (key === STORAGE_KEYS.COACH_PROFILE && rawVal && typeof rawVal === 'object' && !Array.isArray(rawVal)) {
    const profile = rawVal as CoachProfile;
    if (!marksSyncEnabled) {
      return {
        ...profile,
        marks: [],
      };
    }
  }
  return rawVal;
}

export function readLocalSyncEntry(key: SyncKey, marksSyncEnabled = false): unknown | undefined {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return undefined;
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return undefined;
    const val = key === STORAGE_KEYS.MY_CLASS_LAST ? raw : (JSON.parse(raw) as unknown);
    const validated = validateUntrustedSyncedEntry(key, val);
    if (!validated.ok) return undefined;
    return sanitizeLocalSyncValueForUpload(key, validated.value, marksSyncEnabled);
  } catch {
    return undefined;
  }
}

export function readAllLocalSyncData(marksSyncEnabled = false): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of SYNC_KEYS) {
    const val = readLocalSyncEntry(key, marksSyncEnabled);
    if (val !== undefined) {
      out[key] = val;
    }
  }
  return out;
}

let applyingRemoteSync = false;

export function writeValidatedSyncEntryLocally(key: SyncKey, val: unknown): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  const validated = validateUntrustedSyncedEntry(key, val);
  if (!validated.ok) return;

  applyingRemoteSync = true;
  try {
    if (key === STORAGE_KEYS.MY_CLASS_LAST && typeof validated.value === 'string') {
      localStorage.setItem(key, validated.value);
    } else {
      localStorage.setItem(key, JSON.stringify(validated.value));
    }
    if (key === STORAGE_KEYS.PREFERENCES) {
      applyPreferencesToDom(validated.value as AppPreferences);
    }
    window.dispatchEvent(new CustomEvent('swayam:storage-updated', { detail: { key, fromSync: true } }));
  } finally {
    applyingRemoteSync = false;
  }
}

function mergeProgress(localVal: LearningProgress, remoteVal: LearningProgress): LearningProgress {
  const enrolledCourseSlugs = Array.from(
    new Set([...(localVal.enrolledCourseSlugs ?? []), ...(remoteVal.enrolledCourseSlugs ?? [])])
  ).slice(0, 200);
  const completedLessonIds = Array.from(
    new Set([...(localVal.completedLessonIds ?? []), ...(remoteVal.completedLessonIds ?? [])])
  ).slice(0, 1000);
  const lessonBookmarks = Array.from(
    new Set([...(localVal.lessonBookmarks ?? []), ...(remoteVal.lessonBookmarks ?? [])])
  ).slice(0, 500);

  const lessonNotes: Record<string, string> = {
    ...(remoteVal.lessonNotes ?? {}),
    ...(localVal.lessonNotes ?? {}),
  };

  const chapterQuizScores = { ...(remoteVal.chapterQuizScores ?? {}) };
  for (const [cid, localRes] of Object.entries(localVal.chapterQuizScores ?? {})) {
    const prev = chapterQuizScores[cid];
    if (!prev) {
      chapterQuizScores[cid] = localRes;
      continue;
    }
    const prevRatio = prev.total > 0 ? prev.best / prev.total : 0;
    const localRatio = localRes.total > 0 ? localRes.best / localRes.total : 0;
    chapterQuizScores[cid] = localRatio >= prevRatio ? localRes : prev;
  }

  const badgeMap = new Map((remoteVal.badges ?? []).map((b) => [b.id, b]));
  for (const b of localVal.badges ?? []) {
    if (!badgeMap.has(b.id)) badgeMap.set(b.id, b);
  }

  const localLast = localVal.dailyStreak?.lastDate ?? '';
  const remoteLast = remoteVal.dailyStreak?.lastDate ?? '';
  const dailyStreak =
    localLast > remoteLast
      ? localVal.dailyStreak
      : remoteLast > localLast
        ? remoteVal.dailyStreak
        : (localVal.dailyStreak?.count ?? 0) >= (remoteVal.dailyStreak?.count ?? 0)
          ? localVal.dailyStreak
          : remoteVal.dailyStreak;

  const assessmentSeen = new Set<string>();
  const assessmentScores = [...(localVal.assessmentScores ?? []), ...(remoteVal.assessmentScores ?? [])]
    .filter((a) => {
      const sig = `${a.assessmentId}\0${a.takenAt}`;
      if (assessmentSeen.has(sig)) return false;
      assessmentSeen.add(sig);
      return true;
    })
    .sort((a, b) => Date.parse(b.takenAt) - Date.parse(a.takenAt))
    .slice(0, 50);

  const mistakeMap = new Map<string, LearningProgress['mistakes'][number]>();
  for (const m of [...(remoteVal.mistakes ?? []), ...(localVal.mistakes ?? [])]) {
    const key = `${m.topic}\0${m.question}`;
    const existing = mistakeMap.get(key);
    if (!existing) {
      mistakeMap.set(key, m);
    } else {
      const existingBox = existing.box ?? 1;
      const incomingBox = m.box ?? 1;
      mistakeMap.set(key, incomingBox >= existingBox ? m : existing);
    }
  }

  return awardBadgesIfEligibleOrNormalize({
    enrolledCourseSlugs,
    completedLessonIds,
    lessonNotes,
    lessonBookmarks,
    chapterQuizScores,
    badges: Array.from(badgeMap.values()).slice(0, 100),
    dailyStreak: dailyStreak ?? DEFAULT_PROGRESS.dailyStreak,
    assessmentScores,
    mistakes: Array.from(mistakeMap.values()).slice(0, 120),
  });
}

function mergeTasks(localTasks: StudyPlanTask[], remoteTasks: StudyPlanTask[]): StudyPlanTask[] {
  const byId = new Map<string, StudyPlanTask>();
  for (const task of remoteTasks) {
    byId.set(task.id, task);
  }
  for (const task of localTasks) {
    const existing = byId.get(task.id);
    if (!existing) {
      byId.set(task.id, task);
    } else {
      byId.set(task.id, { ...existing, ...task, done: Boolean(existing.done || task.done) });
    }
  }
  return Array.from(byId.values()).slice(0, 500);
}

export function mergeSyncedKeyValue(
  key: SyncKey,
  localVal: unknown,
  remoteVal: unknown,
  options: {
    marksSyncEnabled: boolean;
    localTimestampMs?: number;
    remoteTimestampMs?: number;
  }
): unknown {
  if (localVal === undefined) return remoteVal;
  if (remoteVal === undefined) return localVal;

  if (key === STORAGE_KEYS.PROGRESS) {
    return mergeProgress(localVal as LearningProgress, remoteVal as LearningProgress);
  }

  if (key === STORAGE_KEYS.PLANNER_TASKS) {
    return mergeTasks(localVal as StudyPlanTask[], remoteVal as StudyPlanTask[]);
  }

  if (key === STORAGE_KEYS.MENTOR_PROGRESS) {
    const lMap = localVal as Record<string, number[]>;
    const rMap = remoteVal as Record<string, number[]>;
    const merged: Record<string, number[]> = { ...rMap };
    for (const [slug, indices] of Object.entries(lMap)) {
      merged[slug] = Array.from(new Set([...(merged[slug] ?? []), ...indices])).sort(
        (a, b) => a - b
      );
    }
    return merged;
  }

  if (key === STORAGE_KEYS.MENTOR_PLANS) {
    const lPlans = localVal as Record<string, SkillPlan>;
    const rPlans = remoteVal as Record<string, SkillPlan>;
    const merged: Record<string, SkillPlan> = { ...rPlans };
    for (const [slug, lPlan] of Object.entries(lPlans)) {
      const rPlan = merged[slug];
      if (!rPlan) {
        merged[slug] = lPlan;
      } else {
        const lTime = Date.parse(lPlan.createdAt) || 0;
        const rTime = Date.parse(rPlan.createdAt) || 0;
        merged[slug] = lTime >= rTime ? lPlan : rPlan;
      }
    }
    return merged;
  }

  if (key === STORAGE_KEYS.COACH_PROFILE) {
    const lProf = localVal as CoachProfile;
    const rProf = remoteVal as CoachProfile;
    const lTime = Date.parse(lProf.updatedAt) || 0;
    const rTime = Date.parse(rProf.updatedAt) || 0;
    const winner = lTime >= rTime ? lProf : rProf;
    if (!options.marksSyncEnabled) {
      return {
        ...winner,
        marks: Array.isArray(lProf.marks) ? lProf.marks : [],
      };
    }
    return winner;
  }

  const localTs = options.localTimestampMs ?? 0;
  const remoteTs = options.remoteTimestampMs ?? 0;
  return localTs >= remoteTs ? localVal : remoteVal;
}

export function countSyncSummaryFromMap(dataMap: Record<string, unknown>): SyncCountsSummary {
  const rawProg = dataMap[STORAGE_KEYS.PROGRESS] as Partial<LearningProgress> | undefined;
  const courses = Array.isArray(rawProg?.enrolledCourseSlugs)
    ? rawProg.enrolledCourseSlugs.length
    : 0;
  const lessons = Array.isArray(rawProg?.completedLessonIds)
    ? rawProg.completedLessonIds.length
    : 0;
  const quizzes =
    rawProg?.chapterQuizScores && typeof rawProg.chapterQuizScores === 'object'
      ? Object.keys(rawProg.chapterQuizScores).length
      : 0;
  const mistakes = Array.isArray(rawProg?.mistakes) ? rawProg.mistakes.length : 0;
  const rawTasks = dataMap[STORAGE_KEYS.PLANNER_TASKS];
  const tasks = Array.isArray(rawTasks) ? rawTasks.length : 0;
  const rawPlans = dataMap[STORAGE_KEYS.MENTOR_PLANS];
  const plans =
    rawPlans && typeof rawPlans === 'object' && !Array.isArray(rawPlans)
      ? Object.keys(rawPlans).length
      : 0;

  const hasPrefs = Boolean(
    dataMap[STORAGE_KEYS.PREFERENCES] &&
      JSON.stringify(dataMap[STORAGE_KEYS.PREFERENCES]) !== JSON.stringify(DEFAULT_PREFERENCES)
  );
  const total =
    courses +
    lessons +
    quizzes +
    mistakes +
    tasks +
    plans +
    (dataMap[STORAGE_KEYS.MY_CLASS_LEVEL] ? 1 : 0) +
    (dataMap[STORAGE_KEYS.COACH_PROFILE] ? 1 : 0) +
    (hasPrefs ? 1 : 0);

  return { courses, lessons, quizzes, mistakes, tasks, plans, total };
}

function validateRemoteDataMap(rawData: unknown): Record<string, unknown> {
  if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
    return {};
  }
  const clean: Record<string, unknown> = {};
  for (const key of Object.getOwnPropertyNames(rawData)) {
    if (!isSyncKey(key)) continue;
    const rawVal = (rawData as Record<string, unknown>)[key];
    const validated = validateUntrustedSyncedEntry(key, rawVal);
    if (validated.ok) {
      clean[key] = validated.value;
    }
  }
  return clean;
}

function parseRemoteKeyVersions(rawVersions: unknown): Record<string, number> {
  if (!rawVersions || typeof rawVersions !== 'object' || Array.isArray(rawVersions)) {
    return {};
  }
  const clean: Record<string, number> = {};
  for (const key of Object.getOwnPropertyNames(rawVersions)) {
    if (!isSyncKey(key)) continue;
    const val = (rawVersions as Record<string, unknown>)[key];
    if (typeof val === 'number' && Number.isInteger(val) && val >= 0) {
      clean[key] = val;
    }
  }
  return clean;
}

// ==================== SYNC CONTROLLER SINGLETON ====================

let syncSnapshot: SyncSnapshot = {
  status: 'idle',
  eligible: false,
  lastSyncedAt: null,
  pendingCount: 0,
  conflict: null,
};

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let lastPullAtMs = 0;
let initializedListeners = false;

function emitSyncChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SYNC_CHANGED_EVENT, { detail: syncSnapshot }));
  }
}

function setSyncState(patch: Partial<SyncSnapshot>): void {
  syncSnapshot = {
    ...syncSnapshot,
    ...patch,
    pendingCount: readDirtySyncKeys().length,
  };
  emitSyncChanged();
}

export function getSyncSnapshot(): SyncSnapshot {
  return syncSnapshot;
}

function isBrowserOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

async function getEligibleSyncContext(): Promise<{
  eligible: boolean;
  userId?: string;
  marksSyncEnabled?: boolean;
}> {
  if (!isAccountsEnabled()) return { eligible: false };
  const snap = await getAccountSessionSnapshot();
  if (!snap.signedIn || !snap.emailVerified || !snap.userId || !snap.profile) {
    return { eligible: false };
  }
  if (snap.profile.accountStatus !== 'active') {
    return { eligible: false };
  }
  const hasDataSync = snap.consents.some(
    (c) => c.kind === 'data_sync' && c.withdrawnAt === null
  );
  if (!hasDataSync) {
    return { eligible: false };
  }
  return {
    eligible: true,
    userId: snap.userId,
    marksSyncEnabled: snap.profile.marksSyncEnabled,
  };
}

export async function pullLearnerState(): Promise<void> {
  if (!isAccountsEnabled()) return;
  try {
    const ctx = await getEligibleSyncContext();
    if (!ctx.eligible || !ctx.userId) {
      setSyncState({ status: 'idle', eligible: false, conflict: null });
      return;
    }

    if (!isBrowserOnline()) {
      setSyncState({ status: 'offline', eligible: true });
      return;
    }

    const client = await getSupabaseClient();
    if (!client) return;

    setSyncState({ status: 'syncing', eligible: true });

    const { data: stateRow, error } = await client
      .from('learner_state')
      .select('data, key_versions, updated_at')
      .eq('user_id', ctx.userId)
      .maybeSingle();

    if (error) {
      setSyncState({ status: isBrowserOnline() ? 'error' : 'offline', eligible: true });
      return;
    }

    const remoteData = validateRemoteDataMap((stateRow as { data?: unknown } | null)?.data);
    const remoteVersions = parseRemoteKeyVersions(
      (stateRow as { key_versions?: unknown } | null)?.key_versions
    );
    const remoteUpdatedAt =
      typeof (stateRow as { updated_at?: unknown } | null)?.updated_at === 'string'
        ? ((stateRow as { updated_at: string }).updated_at)
        : '';

    const localData = readAllLocalSyncData(Boolean(ctx.marksSyncEnabled));
    const localCounts = countSyncSummaryFromMap(localData);
    const remoteCounts = countSyncSummaryFromMap(remoteData);

    // On first login on a device that already has local progress, pause and ask the user.
    if (!hasBootstrappedUser(ctx.userId) && localCounts.total > 0) {
      setSyncState({
        status: 'synced',
        eligible: true,
        conflict: {
          userId: ctx.userId,
          localCounts,
          remoteCounts,
          remoteData,
          remoteVersions,
          remoteUpdatedAt,
          marksSyncEnabled: Boolean(ctx.marksSyncEnabled),
        },
      });
      return;
    }

    markUserBootstrapped(ctx.userId);

    const localTimestamps = readLocalKeyTimestamps();
    const dirtySet = new Set(readDirtySyncKeys());
    const remoteUpdatedMs = Date.parse(remoteUpdatedAt) || 0;

    for (const key of SYNC_KEYS) {
      const rVal = remoteData[key];
      if (rVal === undefined) continue;
      const lRaw =
        typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
      let lParsed: unknown | undefined;
      if (lRaw !== null) {
        try {
          lParsed = key === STORAGE_KEYS.MY_CLASS_LAST ? lRaw : JSON.parse(lRaw);
        } catch {
          lParsed = undefined;
        }
      }

      if (lParsed === undefined) {
        writeValidatedSyncEntryLocally(key, rVal);
      } else if (!dirtySet.has(key)) {
        const merged = mergeSyncedKeyValue(key, lParsed, rVal, {
          marksSyncEnabled: Boolean(ctx.marksSyncEnabled),
          localTimestampMs: localTimestamps[key] ?? 0,
          remoteTimestampMs: remoteUpdatedMs,
        });
        writeValidatedSyncEntryLocally(key, merged);
      }
    }

    writeSyncVersions(remoteVersions);
    lastPullAtMs = Date.now();
    setSyncState({
      status: 'synced',
      eligible: true,
      lastSyncedAt: new Date().toISOString(),
      conflict: null,
    });
  } catch {
    setSyncState({ status: isBrowserOnline() ? 'error' : 'offline' });
  }
}

export async function pushDirtyLearnerState(keysOverride?: SyncKey[]): Promise<void> {
  if (!isAccountsEnabled()) return;
  try {
    if (syncSnapshot.conflict) {
      // Wait for the student to resolve Upload / Use Account / Merge first.
      return;
    }

    const ctx = await getEligibleSyncContext();
    if (!ctx.eligible || !ctx.userId) {
      setSyncState({ status: 'idle', eligible: false });
      return;
    }

    const keysToPush = keysOverride ?? readDirtySyncKeys();
    if (keysToPush.length === 0) return;

    if (!isBrowserOnline()) {
      setSyncState({ status: 'offline', eligible: true });
      return;
    }

    const client = await getSupabaseClient();
    if (!client) return;

    setSyncState({ status: 'syncing', eligible: true });

    let versions = readSyncVersions();
    const marksEnabled = Boolean(ctx.marksSyncEnabled);

    const buildPatchAndExpected = (keys: SyncKey[]) => {
      const patch: Record<string, unknown> = {};
      const expected: Record<string, number> = {};
      for (const key of keys) {
        const val = readLocalSyncEntry(key, marksEnabled);
        if (val !== undefined) {
          patch[key] = val;
        }
        expected[key] = versions[key] ?? 0;
      }
      return { patch, expected };
    };

    const { patch, expected } = buildPatchAndExpected(keysToPush);
    if (Object.keys(patch).length === 0) {
      writeDirtySyncKeys([]);
      setSyncState({ status: 'synced', eligible: true, lastSyncedAt: new Date().toISOString() });
      return;
    }

    const { data: rpcRes, error } = await client.rpc('push_learner_state_entries', {
      p_expected_versions: expected,
      p_patch: patch,
      p_schema_version: CURRENT_STORAGE_SCHEMA_VERSION,
    });

    if (error || !rpcRes || typeof rpcRes !== 'object') {
      setSyncState({ status: isBrowserOnline() ? 'error' : 'offline', eligible: true });
      return;
    }

    const resObj = rpcRes as {
      ok?: boolean;
      conflict_keys?: unknown;
      data?: unknown;
      key_versions?: unknown;
      updated_at?: unknown;
    };

    if (resObj.ok) {
      writeSyncVersions(parseRemoteKeyVersions(resObj.key_versions));
      const remaining = readDirtySyncKeys().filter((k) => !keysToPush.includes(k));
      writeDirtySyncKeys(remaining);
      setSyncState({
        status: 'synced',
        eligible: true,
        lastSyncedAt: new Date().toISOString(),
      });
      return;
    }

    // Conflict returned from atomic RPC: validate remote data, merge conflicting keys, and retry push once.
    const serverData = validateRemoteDataMap(resObj.data);
    versions = parseRemoteKeyVersions(resObj.key_versions);
    const conflictKeys = Array.isArray(resObj.conflict_keys)
      ? resObj.conflict_keys.filter((k): k is SyncKey => typeof k === 'string' && isSyncKey(k))
      : keysToPush;

    const remoteUpdatedMs =
      typeof resObj.updated_at === 'string' ? Date.parse(resObj.updated_at) || 0 : 0;
    const localTimestamps = readLocalKeyTimestamps();

    const retryPatch: Record<string, unknown> = { ...patch };
    const retryExpected: Record<string, number> = {};
    for (const k of keysToPush) {
      retryExpected[k] = versions[k] ?? 0;
    }

    for (const cKey of conflictKeys) {
      const localRaw =
        typeof localStorage !== 'undefined' ? localStorage.getItem(cKey) : null;
      let localParsed: unknown | undefined;
      if (localRaw !== null) {
        try {
          localParsed = cKey === STORAGE_KEYS.MY_CLASS_LAST ? localRaw : JSON.parse(localRaw);
        } catch {
          localParsed = undefined;
        }
      }
      const remoteVal = serverData[cKey];
      const merged = mergeSyncedKeyValue(cKey, localParsed, remoteVal, {
        marksSyncEnabled: marksEnabled,
        localTimestampMs: localTimestamps[cKey] ?? Date.now(),
        remoteTimestampMs: remoteUpdatedMs,
      });
      if (merged !== undefined) {
        writeValidatedSyncEntryLocally(cKey, merged);
        retryPatch[cKey] = sanitizeLocalSyncValueForUpload(cKey, merged, marksEnabled);
      }
      retryExpected[cKey] = versions[cKey] ?? 0;
    }

    const { data: retryRes, error: retryError } = await client.rpc('push_learner_state_entries', {
      p_expected_versions: retryExpected,
      p_patch: retryPatch,
      p_schema_version: CURRENT_STORAGE_SCHEMA_VERSION,
    });

    if (retryError || !retryRes || !(retryRes as { ok?: boolean }).ok) {
      setSyncState({ status: isBrowserOnline() ? 'error' : 'offline', eligible: true });
      return;
    }

    writeSyncVersions(parseRemoteKeyVersions((retryRes as { key_versions?: unknown }).key_versions));
    const remaining = readDirtySyncKeys().filter((k) => !keysToPush.includes(k));
    writeDirtySyncKeys(remaining);
    setSyncState({
      status: 'synced',
      eligible: true,
      lastSyncedAt: new Date().toISOString(),
    });
  } catch {
    setSyncState({ status: isBrowserOnline() ? 'error' : 'offline' });
  }
}

export async function resolveFirstLoginConflict(
  choice: 'use-local' | 'use-remote' | 'merge'
): Promise<void> {
  const conflict = syncSnapshot.conflict;
  if (!conflict) return;

  try {
    setSyncState({ status: 'syncing', eligible: true });
    const client = await getSupabaseClient();
    if (!client) {
      setSyncState({ status: 'offline' });
      return;
    }

    const marksEnabled = conflict.marksSyncEnabled;
    const localRawFull = readAllLocalSyncData(true);
    const localForUpload = readAllLocalSyncData(marksEnabled);
    const remoteData = conflict.remoteData;
    const versions = conflict.remoteVersions;

    if (choice === 'use-remote') {
      applyingRemoteSync = true;
      try {
        for (const key of SYNC_KEYS) {
          if (remoteData[key] !== undefined) {
            if (key === STORAGE_KEYS.COACH_PROFILE && !marksEnabled && localRawFull[key]) {
              const localProf = localRawFull[key] as CoachProfile;
              const remoteProf = remoteData[key] as CoachProfile;
              writeValidatedSyncEntryLocally(key, {
                ...remoteProf,
                marks: Array.isArray(localProf.marks) ? localProf.marks : [],
              });
            } else {
              writeValidatedSyncEntryLocally(key, remoteData[key]);
            }
          }
        }
      } finally {
        applyingRemoteSync = false;
      }
      writeSyncVersions(versions);
      writeDirtySyncKeys([]);
      markUserBootstrapped(conflict.userId);
      setSyncState({
        status: 'synced',
        eligible: true,
        lastSyncedAt: new Date().toISOString(),
        conflict: null,
      });
      return;
    }

    const keysToSend = Array.from(
      new Set<SyncKey>([
        ...SYNC_KEYS.filter((k) => localForUpload[k] !== undefined),
        ...SYNC_KEYS.filter((k) => remoteData[k] !== undefined),
      ])
    );

    const nextPatch: Record<string, unknown> = {};
    const expected: Record<string, number> = {};

    for (const key of keysToSend) {
      expected[key] = versions[key] ?? 0;
      if (choice === 'use-local') {
        if (localForUpload[key] !== undefined) {
          nextPatch[key] = localForUpload[key];
        }
      } else {
        // Merge both cleanly
        const mergedLocalFull = mergeSyncedKeyValue(
          key,
          localRawFull[key],
          remoteData[key],
          {
            marksSyncEnabled: marksEnabled,
            localTimestampMs: Date.now(),
            remoteTimestampMs: Date.parse(conflict.remoteUpdatedAt) || 0,
          }
        );
        if (mergedLocalFull !== undefined) {
          writeValidatedSyncEntryLocally(key, mergedLocalFull);
          nextPatch[key] = sanitizeLocalSyncValueForUpload(key, mergedLocalFull, marksEnabled);
        }
      }
    }

    if (Object.keys(nextPatch).length > 0) {
      const { data: rpcRes, error } = await client.rpc('push_learner_state_entries', {
        p_expected_versions: expected,
        p_patch: nextPatch,
        p_schema_version: CURRENT_STORAGE_SCHEMA_VERSION,
      });
      if (error || !rpcRes || !(rpcRes as { ok?: boolean }).ok) {
        setSyncState({ status: isBrowserOnline() ? 'error' : 'offline' });
        return;
      }
      writeSyncVersions(parseRemoteKeyVersions((rpcRes as { key_versions?: unknown }).key_versions));
    }

    writeDirtySyncKeys([]);
    markUserBootstrapped(conflict.userId);
    setSyncState({
      status: 'synced',
      eligible: true,
      lastSyncedAt: new Date().toISOString(),
      conflict: null,
    });
  } catch {
    setSyncState({ status: isBrowserOnline() ? 'error' : 'offline' });
  }
}

export function scheduleDirtyPushForKey(key: string): void {
  if (!isAccountsEnabled() || applyingRemoteSync || !isSyncKey(key)) return;
  const current = readDirtySyncKeys();
  if (!current.includes(key)) {
    writeDirtySyncKeys([...current, key]);
  }
  recordLocalKeyTimestamp(key);

  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void pushDirtyLearnerState();
  }, 1500);
}

export function initAccountSyncLifecycle(): () => void {
  if (!isAccountsEnabled() || typeof window === 'undefined' || initializedListeners) {
    return () => {};
  }
  initializedListeners = true;

  const onStorageUpdated = (ev: Event) => {
    const custom = ev as CustomEvent<{ key?: string; fromSync?: boolean }>;
    if (custom.detail?.fromSync) return;
    if (custom.detail?.key && isSyncKey(custom.detail.key)) {
      scheduleDirtyPushForKey(custom.detail.key);
    }
  };

  const onVisibilityChange = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      void pushDirtyLearnerState();
    }
  };

  const onWindowFocus = () => {
    if (Date.now() - lastPullAtMs >= 5000) {
      void pullLearnerState();
    }
  };

  const onOnline = () => {
    void pushDirtyLearnerState().then(() => pullLearnerState());
  };

  const onOffline = () => {
    if (syncSnapshot.eligible) {
      setSyncState({ status: 'offline' });
    }
  };

  const onAuthChanged = () => {
    void pullLearnerState();
  };

  window.addEventListener('swayam:storage-updated', onStorageUpdated);
  window.addEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
  window.addEventListener('focus', onWindowFocus);
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  // Initial pull on startup when already signed in & active
  void pullLearnerState();

  return () => {
    initializedListeners = false;
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    window.removeEventListener('swayam:storage-updated', onStorageUpdated);
    window.removeEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
    window.removeEventListener('focus', onWindowFocus);
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    }
  };
}

export function _resetSyncStateForTests(): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  applyingRemoteSync = false;
  lastPullAtMs = 0;
  initializedListeners = false;
  syncSnapshot = {
    status: 'idle',
    eligible: false,
    lastSyncedAt: null,
    pendingCount: 0,
    conflict: null,
  };
}
