import type {
  AppPreferences,
  AssessmentScore,
  ChapterPack,
  ClassLevel,
  CoachPlan,
  CoachProfile,
  EarnedBadge,
  ExamTarget,
  LearningProgress,
  MistakeEntry,
  SarthiChatMessage,
  SkillPlan,
  StudyPlanTask,
} from '../types/app';
import {
  normalizeMistakeEntry,
  scheduleMistakeReview,
  type RecallOutcome,
} from './spacedRepetition';

export const STORAGE_KEYS = {
  SCHEMA_VERSION: 'swayam-schema-version',
  PREFERENCES: 'swayam-preferences',
  PROGRESS: 'swayam-progress',
  MY_CLASS_LEVEL: 'swayam-my-class-level',
  MY_CLASS_LAST: 'swayam-my-class-last',
  CLASS_PACK_PREFIX: 'swayam-class-pack:',
  PLANNER_TASKS: 'swayam-planner-tasks',
  EXAM_TARGET: 'swayam-planner-exam-target',
  COACH_PROFILE: 'swayam-coach-profile',
  COACH_PLAN: 'swayam-coach-plan',
  MENTOR_PLANS: 'swayam-mentor-plans',
  MENTOR_PROGRESS: 'swayam-mentor-progress',
  SARTHI_CHAT: 'swayam-sarthi-chat',
  HELPER_COUNT: 'swyam.helper.count',
  HELPER_DAY: 'swyam.helper.day',
} as const;

export const CURRENT_STORAGE_SCHEMA_VERSION = 3;
export const MAX_BACKUP_FILE_BYTES = 2 * 1024 * 1024;

const EXACT_LEARNER_KEYS = new Set<string>([
  STORAGE_KEYS.PROGRESS,
  STORAGE_KEYS.MY_CLASS_LEVEL,
  STORAGE_KEYS.MY_CLASS_LAST,
  STORAGE_KEYS.PLANNER_TASKS,
  STORAGE_KEYS.EXAM_TARGET,
  STORAGE_KEYS.COACH_PROFILE,
  STORAGE_KEYS.COACH_PLAN,
  STORAGE_KEYS.MENTOR_PLANS,
  STORAGE_KEYS.MENTOR_PROGRESS,
  STORAGE_KEYS.SARTHI_CHAT,
]);

export function isWhitelistedLearnerKey(key: string): boolean {
  if (!key || key === STORAGE_KEYS.PREFERENCES || key === STORAGE_KEYS.SCHEMA_VERSION) {
    return false;
  }
  if (key.includes('geminiApiKey') || key === '__proto__' || key === 'constructor' || key === 'prototype') {
    return false;
  }
  if (EXACT_LEARNER_KEYS.has(key)) return true;
  if (key.startsWith(STORAGE_KEYS.CLASS_PACK_PREFIX)) {
    const suffix = key.slice(STORAGE_KEYS.CLASS_PACK_PREFIX.length);
    return suffix.length > 0 && suffix.length <= 100 && /^[a-z0-9_-]+$/i.test(suffix);
  }
  return false;
}

export interface LearnerBackupData {
  schemaVersion: number;
  exportedAt: string;
  data: Record<string, unknown>;
}

export type ParseBackupErrorCode =
  | 'TOO_LARGE'
  | 'INVALID_JSON'
  | 'INVALID_FORMAT'
  | 'UNSUPPORTED_VERSION'
  | 'NO_VALID_DATA'
  | 'INVALID_ENTRY';

export type ParseBackupResult =
  | {
      ok: true;
      backup: LearnerBackupData;
      entryCount: number;
      ignoredKeys: string[];
    }
  | {
      ok: false;
      errorCode: ParseBackupErrorCode;
      detail?: string;
    };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function stripForbiddenKey(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripForbiddenKey);
  }
  if (isPlainObject(value)) {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === 'geminiApiKeyOptional' || k === '__proto__' || k === 'constructor') continue;
      clean[k] = stripForbiddenKey(v);
    }
    return clean;
  }
  return value;
}

function validateLearnerEntryValue(key: string, rawVal: unknown): { ok: true; value: unknown } | { ok: false } {
  const cleaned = stripForbiddenKey(rawVal);

  if (key === STORAGE_KEYS.MY_CLASS_LAST) {
    if (typeof cleaned !== 'string' || cleaned.trim().length === 0 || cleaned.length > 120) {
      return { ok: false };
    }
    return { ok: true, value: cleaned };
  }

  // Allow stringified JSON values inside backup entries for JSON-backed keys, parsing explicitly.
  let parsed = cleaned;
  if (typeof cleaned === 'string') {
    try {
      parsed = stripForbiddenKey(JSON.parse(cleaned));
    } catch {
      return { ok: false };
    }
  }

  if (key === STORAGE_KEYS.MY_CLASS_LEVEL) {
    if (parsed === null || parsed === 8 || parsed === 9 || parsed === 10 || parsed === 11 || parsed === 12) {
      return { ok: true, value: parsed };
    }
    return { ok: false };
  }

  if (key === STORAGE_KEYS.PLANNER_TASKS || key === STORAGE_KEYS.SARTHI_CHAT) {
    return Array.isArray(parsed) ? { ok: true, value: parsed } : { ok: false };
  }

  if (key === STORAGE_KEYS.EXAM_TARGET) {
    if (
      !isPlainObject(parsed) ||
      typeof parsed.name !== 'string' ||
      parsed.name.length > 120 ||
      typeof parsed.date !== 'string' ||
      parsed.date.length > 32
    ) {
      return { ok: false };
    }
    return { ok: true, value: { name: parsed.name, date: parsed.date } };
  }

  if (key === STORAGE_KEYS.COACH_PROFILE || key === STORAGE_KEYS.COACH_PLAN) {
    return parsed === null || isPlainObject(parsed) ? { ok: true, value: parsed } : { ok: false };
  }

  if (
    key === STORAGE_KEYS.PROGRESS ||
    key === STORAGE_KEYS.MENTOR_PLANS ||
    key === STORAGE_KEYS.MENTOR_PROGRESS
  ) {
    return isPlainObject(parsed) ? { ok: true, value: parsed } : { ok: false };
  }

  if (key.startsWith(STORAGE_KEYS.CLASS_PACK_PREFIX)) {
    if (!isPlainObject(parsed) || !Array.isArray(parsed.notes) || !Array.isArray(parsed.quiz)) {
      return { ok: false };
    }
    return { ok: true, value: parsed };
  }

  return { ok: false };
}

/**
 * Exports all learner-session keys as a versioned JSON backup object, excluding preferences and any API key.
 */
export function exportLearnerBackup(): LearnerBackupData {
  const schemaVersion = runMigrations();
  const data: Record<string, unknown> = {};

  if (isBrowser()) {
    try {
      const keys = Object.keys(localStorage).sort();
      for (const key of keys) {
        if (!isWhitelistedLearnerKey(key)) continue;
        const raw = localStorage.getItem(key);
        if (raw === null) continue;
        if (key === STORAGE_KEYS.MY_CLASS_LAST) {
          data[key] = raw;
          continue;
        }
        try {
          const parsed = JSON.parse(raw) as unknown;
          data[key] = stripForbiddenKey(parsed);
        } catch {
          // Skip corrupt values rather than exporting invalid JSON.
        }
      }
    } catch {
      // ignore storage access issues
    }
  }

  return {
    schemaVersion,
    exportedAt: new Date().toISOString(),
    data,
  };
}

/**
 * Parses and validates a learner progress backup JSON string before overwriting local storage.
 */
export function parseLearnerBackup(rawText: string): ParseBackupResult {
  const bytes = new TextEncoder().encode(rawText).byteLength;
  if (bytes > MAX_BACKUP_FILE_BYTES) {
    return { ok: false, errorCode: 'TOO_LARGE' };
  }

  let parsedOuter: unknown;
  try {
    parsedOuter = JSON.parse(rawText);
  } catch {
    return { ok: false, errorCode: 'INVALID_JSON' };
  }

  if (!isPlainObject(parsedOuter) || !isPlainObject(parsedOuter.data)) {
    return { ok: false, errorCode: 'INVALID_FORMAT' };
  }

  const schemaVersion = parsedOuter.schemaVersion;
  if (
    typeof schemaVersion !== 'number' ||
    !Number.isInteger(schemaVersion) ||
    schemaVersion < 1 ||
    schemaVersion > CURRENT_STORAGE_SCHEMA_VERSION
  ) {
    return { ok: false, errorCode: 'UNSUPPORTED_VERSION' };
  }

  const validData: Record<string, unknown> = {};
  const ignoredKeys: string[] = [];

  for (const [key, value] of Object.entries(parsedOuter.data)) {
    if (!isWhitelistedLearnerKey(key)) {
      ignoredKeys.push(key);
      continue;
    }
    const checked = validateLearnerEntryValue(key, value);
    if (!checked.ok) {
      return { ok: false, errorCode: 'INVALID_ENTRY', detail: key };
    }
    validData[key] = checked.value;
  }

  const entryCount = Object.keys(validData).length;
  if (entryCount === 0) {
    return { ok: false, errorCode: 'NO_VALID_DATA' };
  }

  return {
    ok: true,
    backup: {
      schemaVersion,
      exportedAt: typeof parsedOuter.exportedAt === 'string' ? parsedOuter.exportedAt : '',
      data: validData,
    },
    entryCount,
    ignoredKeys,
  };
}

/**
 * Applies a validated backup by clearing previous learner keys and writing restored entries.
 * Never modifies preferences.
 */
export function applyLearnerBackup(backup: LearnerBackupData): number {
  if (!isBrowser()) return 0;

  let written = 0;
  try {
    for (const existingKey of Object.keys(localStorage)) {
      if (isWhitelistedLearnerKey(existingKey)) {
        localStorage.removeItem(existingKey);
      }
    }

    for (const [key, value] of Object.entries(backup.data)) {
      if (!isWhitelistedLearnerKey(key)) continue;
      const checked = validateLearnerEntryValue(key, value);
      if (!checked.ok) continue;

      if (key === STORAGE_KEYS.MY_CLASS_LAST && typeof checked.value === 'string') {
        localStorage.setItem(key, checked.value);
      } else {
        localStorage.setItem(key, JSON.stringify(checked.value));
      }
      written += 1;
    }

    runMigrations();
    window.dispatchEvent(new CustomEvent('swayam:storage-updated', { detail: { key: 'backup-import' } }));
  } catch {
    // ignore storage errors
  }
  return written;
}

export const DEFAULT_PREFERENCES: AppPreferences = {
  themeMode: 'millennial',
  language: 'en',
  voiceGuidance: false,
  highContrast: false,
  dyslexiaFont: false,
  reducedMotion: false,
  textScale: 1,
};

export const DEFAULT_PROGRESS: LearningProgress = {
  enrolledCourseSlugs: [],
  completedLessonIds: [],
  lessonNotes: {},
  lessonBookmarks: [],
  chapterQuizScores: {},
  badges: [],
  dailyStreak: { count: 0, lastDate: null },
  assessmentScores: [],
  mistakes: [],
};

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('swayam:storage-updated', { detail: { key } }));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function todayIso(): string {
  return new Date().toLocaleDateString('en-CA');
}

// ---------------- Preferences ----------------

export function applyPreferencesToDom(prefs: AppPreferences): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.mode = prefs.themeMode;
  root.dataset.contrast = prefs.highContrast ? 'high' : 'normal';
  root.dataset.dyslexia = prefs.dyslexiaFont ? 'on' : 'off';
  root.dataset.motion = prefs.reducedMotion ? 'reduced' : 'full';
  root.style.setProperty('--text-scale', String(prefs.textScale || 1));
  root.lang = prefs.language || 'en';
  root.dir = prefs.language === 'ur' ? 'rtl' : 'ltr';

  const metaTheme = document.querySelector('meta[name=theme-color]');
  if (metaTheme) {
    metaTheme.setAttribute('content', prefs.themeMode === 'genz' ? '#0d0f15' : '#f6f1e7');
  }
}

export function loadPreferences(): AppPreferences {
  const stored = readJson<Partial<AppPreferences>>(STORAGE_KEYS.PREFERENCES, {});
  return {
    themeMode: stored.themeMode === 'genz' ? 'genz' : 'millennial',
    language: stored.language ?? DEFAULT_PREFERENCES.language,
    voiceGuidance:
      typeof stored.voiceGuidance === 'boolean'
        ? stored.voiceGuidance
        : DEFAULT_PREFERENCES.voiceGuidance,
    highContrast:
      typeof stored.highContrast === 'boolean'
        ? stored.highContrast
        : DEFAULT_PREFERENCES.highContrast,
    dyslexiaFont:
      typeof stored.dyslexiaFont === 'boolean'
        ? stored.dyslexiaFont
        : DEFAULT_PREFERENCES.dyslexiaFont,
    reducedMotion:
      typeof stored.reducedMotion === 'boolean'
        ? stored.reducedMotion
        : DEFAULT_PREFERENCES.reducedMotion,
    textScale:
      typeof stored.textScale === 'number' && stored.textScale >= 0.85 && stored.textScale <= 1.4
        ? stored.textScale
        : DEFAULT_PREFERENCES.textScale,
  };
}

export function savePreferences(patch: Partial<AppPreferences>): AppPreferences {
  const next = { ...loadPreferences(), ...patch };
  writeJson(STORAGE_KEYS.PREFERENCES, next);
  applyPreferencesToDom(next);
  return next;
}

// ---------------- Learning Progress & Badges ----------------

export function loadProgress(): LearningProgress {
  const stored = readJson<Partial<LearningProgress>>(STORAGE_KEYS.PROGRESS, {});
  return {
    ...DEFAULT_PROGRESS,
    ...stored,
    enrolledCourseSlugs: Array.isArray(stored.enrolledCourseSlugs) ? stored.enrolledCourseSlugs : [],
    completedLessonIds: Array.isArray(stored.completedLessonIds) ? stored.completedLessonIds : [],
    lessonNotes: stored.lessonNotes && typeof stored.lessonNotes === 'object' ? stored.lessonNotes : {},
    lessonBookmarks: Array.isArray(stored.lessonBookmarks) ? stored.lessonBookmarks : [],
    chapterQuizScores:
      stored.chapterQuizScores && typeof stored.chapterQuizScores === 'object'
        ? stored.chapterQuizScores
        : {},
    badges: Array.isArray(stored.badges) ? stored.badges : [],
    dailyStreak:
      stored.dailyStreak && typeof stored.dailyStreak === 'object'
        ? stored.dailyStreak
        : { count: 0, lastDate: null },
    assessmentScores: Array.isArray(stored.assessmentScores) ? stored.assessmentScores : [],
    mistakes: Array.isArray(stored.mistakes)
      ? stored.mistakes.map((m) => normalizeMistakeEntry(m))
      : [],
  };
}

function awardBadgesIfEligible(progress: LearningProgress): LearningProgress {
  const existing = new Set(progress.badges.map((b) => b.id));
  const now = new Date().toISOString();
  const candidates: EarnedBadge[] = [];

  const maybeAdd = (id: string, title: string, description: string, condition: boolean) => {
    if (condition && !existing.has(id)) {
      candidates.push({ id, title, description, earnedAt: now });
      existing.add(id);
    }
  };

  maybeAdd(
    'first-enroll',
    'First Step',
    'Enrolled in your first skill course',
    progress.enrolledCourseSlugs.length >= 1
  );
  maybeAdd(
    'lesson-starter',
    'Lesson Starter',
    'Completed your first course lesson',
    progress.completedLessonIds.length >= 1
  );
  maybeAdd(
    'five-lessons',
    'Consistent Learner',
    'Completed 5 lessons across courses',
    progress.completedLessonIds.length >= 5
  );

  const passedChapters = Object.values(progress.chapterQuizScores).filter(
    (q) => q.total > 0 && q.best / q.total >= 0.6
  ).length;
  maybeAdd('chapter-ace', 'Chapter Master', 'Passed your first Class 8–12 chapter quiz', passedChapters >= 1);
  maybeAdd('five-chapters', 'Board Scholar', 'Passed 5 Class 8–12 chapter quizzes', passedChapters >= 5);
  maybeAdd('streak-3', '3-Day Streak', 'Practised 3 days in a row', progress.dailyStreak.count >= 3);
  maybeAdd(
    'assessment-pro',
    'Skill Tested',
    'Completed a timed skill assessment',
    progress.assessmentScores.length >= 1
  );

  if (candidates.length === 0) return progress;
  return { ...progress, badges: [...progress.badges, ...candidates] };
}

export function saveProgress(progress: LearningProgress): LearningProgress {
  const enriched = awardBadgesIfEligible(progress);
  writeJson(STORAGE_KEYS.PROGRESS, enriched);
  return enriched;
}

export function enrollCourse(slug: string): LearningProgress {
  const p = loadProgress();
  if (p.enrolledCourseSlugs.includes(slug)) return p;
  return saveProgress({ ...p, enrolledCourseSlugs: [...p.enrolledCourseSlugs, slug] });
}

export function unenrollCourse(slug: string): LearningProgress {
  const p = loadProgress();
  return saveProgress({
    ...p,
    enrolledCourseSlugs: p.enrolledCourseSlugs.filter((s) => s !== slug),
  });
}

export function toggleLessonComplete(lessonId: string): LearningProgress {
  const p = loadProgress();
  const exists = p.completedLessonIds.includes(lessonId);
  const completedLessonIds = exists
    ? p.completedLessonIds.filter((id) => id !== lessonId)
    : [...p.completedLessonIds, lessonId];
  return saveProgress({ ...p, completedLessonIds });
}

export function saveLessonNote(lessonId: string, note: string): LearningProgress {
  const p = loadProgress();
  const lessonNotes = { ...p.lessonNotes };
  if (note.trim()) {
    lessonNotes[lessonId] = note;
  } else {
    delete lessonNotes[lessonId];
  }
  return saveProgress({ ...p, lessonNotes });
}

export function toggleLessonBookmark(lessonId: string): LearningProgress {
  const p = loadProgress();
  const exists = p.lessonBookmarks.includes(lessonId);
  const lessonBookmarks = exists
    ? p.lessonBookmarks.filter((id) => id !== lessonId)
    : [...p.lessonBookmarks, lessonId];
  return saveProgress({ ...p, lessonBookmarks });
}

export function recordChapterQuizScore(
  chapterId: string,
  score: number,
  total: number
): LearningProgress {
  const p = loadProgress();
  const prev = p.chapterQuizScores[chapterId];
  const prevRatio = prev && prev.total > 0 ? prev.best / prev.total : -1;
  const nextRatio = total > 0 ? score / total : 0;
  const bestResult =
    !prev || nextRatio >= prevRatio
      ? { best: score, total, lastAttemptAt: new Date().toISOString() }
      : { ...prev, lastAttemptAt: new Date().toISOString() };

  return saveProgress({
    ...p,
    chapterQuizScores: {
      ...p.chapterQuizScores,
      [chapterId]: bestResult,
    },
  });
}

export function recordDailyStreak(): LearningProgress {
  const p = loadProgress();
  const today = todayIso();
  if (p.dailyStreak.lastDate === today) return p;

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = yesterdayDate.toLocaleDateString('en-CA');

  const count = p.dailyStreak.lastDate === yesterday ? p.dailyStreak.count + 1 : 1;
  return saveProgress({
    ...p,
    dailyStreak: { count, lastDate: today },
  });
}

export function recordAssessmentScore(entry: AssessmentScore): LearningProgress {
  const p = loadProgress();
  return saveProgress({
    ...p,
    assessmentScores: [entry, ...p.assessmentScores].slice(0, 50),
  });
}

export function addMistake(
  entry: Omit<MistakeEntry, 'id' | 'createdAt' | 'reviewed' | 'box' | 'nextReviewAt'>
): LearningProgress {
  const p = loadProgress();
  const duplicate = p.mistakes.some(
    (m) => m.question === entry.question && m.topic === entry.topic
  );
  if (duplicate) return p;
  const nowIso = new Date().toISOString();
  const newEntry: MistakeEntry = {
    ...entry,
    id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: nowIso,
    reviewed: false,
    box: 1,
    nextReviewAt: nowIso,
  };
  return saveProgress({
    ...p,
    mistakes: [newEntry, ...p.mistakes].slice(0, 120),
  });
}

export function reviewMistakeRecall(
  id: string,
  outcome: RecallOutcome,
  now: Date = new Date()
): LearningProgress {
  const p = loadProgress();
  return saveProgress({
    ...p,
    mistakes: p.mistakes.map((m) => (m.id === id ? scheduleMistakeReview(m, outcome, now) : m)),
  });
}

export function toggleMistakeReviewed(id: string): LearningProgress {
  const p = loadProgress();
  const now = new Date();
  return saveProgress({
    ...p,
    mistakes: p.mistakes.map((m) => {
      if (m.id !== id) return m;
      return m.reviewed
        ? { ...normalizeMistakeEntry(m, now), box: 1, nextReviewAt: now.toISOString(), reviewed: false }
        : scheduleMistakeReview(m, 'got-it', now);
    }),
  });
}

export function deleteMistake(id: string): LearningProgress {
  const p = loadProgress();
  return saveProgress({
    ...p,
    mistakes: p.mistakes.filter((m) => m.id !== id),
  });
}

// ---------------- My Class (8–12) & Cached Packs ----------------

export function loadSelectedClassLevel(): ClassLevel | null {
  const val = readJson<number | null>(STORAGE_KEYS.MY_CLASS_LEVEL, null);
  return val === 8 || val === 9 || val === 10 || val === 11 || val === 12 ? val : null;
}

export function saveSelectedClassLevel(level: ClassLevel | null): void {
  writeJson(STORAGE_KEYS.MY_CLASS_LEVEL, level);
}

export function loadLastChapterId(): string | null {
  if (!isBrowser()) return null;
  return localStorage.getItem(STORAGE_KEYS.MY_CLASS_LAST);
}

export function saveLastChapterId(chapterId: string): void {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.MY_CLASS_LAST, chapterId);
}

export function loadCachedChapterPack(chapterId: string): ChapterPack | null {
  return readJson<ChapterPack | null>(`${STORAGE_KEYS.CLASS_PACK_PREFIX}${chapterId}`, null);
}

export function saveCachedChapterPack(chapterId: string, pack: ChapterPack): void {
  writeJson(`${STORAGE_KEYS.CLASS_PACK_PREFIX}${chapterId}`, pack);
}

// ---------------- Study Planner ----------------

export function loadPlannerTasks(): StudyPlanTask[] {
  return readJson<StudyPlanTask[]>(STORAGE_KEYS.PLANNER_TASKS, []);
}

export function savePlannerTasks(tasks: StudyPlanTask[]): StudyPlanTask[] {
  writeJson(STORAGE_KEYS.PLANNER_TASKS, tasks);
  return tasks;
}

export function addPlannerTask(
  input: Omit<StudyPlanTask, 'id' | 'done'>
): StudyPlanTask[] {
  const tasks = loadPlannerTasks();
  const next: StudyPlanTask = {
    ...input,
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    done: false,
  };
  return savePlannerTasks([next, ...tasks]);
}

export function togglePlannerTask(id: string): StudyPlanTask[] {
  const tasks = loadPlannerTasks().map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  return savePlannerTasks(tasks);
}

export function deletePlannerTask(id: string): StudyPlanTask[] {
  const tasks = loadPlannerTasks().filter((t) => t.id !== id);
  return savePlannerTasks(tasks);
}

export function defaultExamDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toLocaleDateString('en-CA');
}

export function loadExamTarget(): ExamTarget {
  const fallback: ExamTarget = { name: 'Board / Term Exams', date: defaultExamDate() };
  const stored = readJson<Partial<ExamTarget> | null>(STORAGE_KEYS.EXAM_TARGET, null);
  if (stored && typeof stored.name === 'string' && typeof stored.date === 'string' && stored.date) {
    return { name: stored.name, date: stored.date };
  }
  return fallback;
}

export function saveExamTarget(target: ExamTarget): ExamTarget {
  const sanitized: ExamTarget = {
    name: target.name.slice(0, 120),
    date: target.date.slice(0, 32),
  };
  writeJson(STORAGE_KEYS.EXAM_TARGET, sanitized);
  return sanitized;
}

// ---------------- AI Academic Coach ----------------

export function loadCoachProfile(): CoachProfile | null {
  return readJson<CoachProfile | null>(STORAGE_KEYS.COACH_PROFILE, null);
}

export function saveCoachProfile(profile: CoachProfile): void {
  writeJson(STORAGE_KEYS.COACH_PROFILE, profile);
}

export function loadCoachPlan(): CoachPlan | null {
  return readJson<CoachPlan | null>(STORAGE_KEYS.COACH_PLAN, null);
}

export function saveCoachPlan(plan: CoachPlan): void {
  writeJson(STORAGE_KEYS.COACH_PLAN, plan);
}

// ---------------- Self-Paced Skill Mentor ----------------

export function loadMentorPlan(slug: string): SkillPlan | null {
  const map = readJson<Record<string, SkillPlan>>(STORAGE_KEYS.MENTOR_PLANS, {});
  return map[slug] ?? null;
}

export function saveMentorPlan(slug: string, plan: SkillPlan): void {
  const map = readJson<Record<string, SkillPlan>>(STORAGE_KEYS.MENTOR_PLANS, {});
  map[slug] = plan;
  writeJson(STORAGE_KEYS.MENTOR_PLANS, map);
}

export function loadMentorProgress(slug: string): number[] {
  const map = readJson<Record<string, number[]>>(STORAGE_KEYS.MENTOR_PROGRESS, {});
  return map[slug] ?? [];
}

export function toggleMentorModule(slug: string, moduleIndex: number, done: boolean): number[] {
  const map = readJson<Record<string, number[]>>(STORAGE_KEYS.MENTOR_PROGRESS, {});
  const set = new Set(map[slug] ?? []);
  if (done) set.add(moduleIndex);
  else set.delete(moduleIndex);
  const sorted = [...set].sort((a, b) => a - b);
  map[slug] = sorted;
  writeJson(STORAGE_KEYS.MENTOR_PROGRESS, map);
  return sorted;
}

export function listAllMentorPlans(): Array<{ slug: string; plan: SkillPlan; doneCount: number }> {
  const plans = readJson<Record<string, SkillPlan>>(STORAGE_KEYS.MENTOR_PLANS, {});
  const progress = readJson<Record<string, number[]>>(STORAGE_KEYS.MENTOR_PROGRESS, {});
  return Object.entries(plans).map(([slug, plan]) => ({
    slug,
    plan,
    doneCount: (progress[slug] ?? []).length,
  }));
}

// ---------------- Ask Sarthi Chat History ----------------

export function loadSarthiChat(): SarthiChatMessage[] {
  return readJson<SarthiChatMessage[]>(STORAGE_KEYS.SARTHI_CHAT, []);
}

export function saveSarthiChat(messages: SarthiChatMessage[]): void {
  writeJson(STORAGE_KEYS.SARTHI_CHAT, messages.slice(-40));
}

// ---------------- Cyber-Café Helper Mode & Session Reset ----------------

export function getHelperCount(): number {
  if (!isBrowser()) return 0;
  try {
    if (localStorage.getItem(STORAGE_KEYS.HELPER_DAY) !== todayIso()) return 0;
    return Number(localStorage.getItem(STORAGE_KEYS.HELPER_COUNT) ?? 0) || 0;
  } catch {
    return 0;
  }
}

export function incrementHelperCount(): number {
  if (!isBrowser()) return 0;
  const today = todayIso();
  const next = getHelperCount() + 1;
  try {
    localStorage.setItem(STORAGE_KEYS.HELPER_DAY, today);
    localStorage.setItem(STORAGE_KEYS.HELPER_COUNT, String(next));
    window.dispatchEvent(new CustomEvent('swayam:storage-updated', { detail: { key: 'helper' } }));
  } catch {
    // ignore
  }
  return next;
}

const LEARNER_KEY_PREFIXES = [
  STORAGE_KEYS.PROGRESS,
  STORAGE_KEYS.MY_CLASS_LEVEL,
  STORAGE_KEYS.MY_CLASS_LAST,
  STORAGE_KEYS.CLASS_PACK_PREFIX,
  STORAGE_KEYS.PLANNER_TASKS,
  STORAGE_KEYS.EXAM_TARGET,
  STORAGE_KEYS.COACH_PROFILE,
  STORAGE_KEYS.COACH_PLAN,
  STORAGE_KEYS.MENTOR_PLANS,
  STORAGE_KEYS.MENTOR_PROGRESS,
  STORAGE_KEYS.SARTHI_CHAT,
];

export function countLearnerSessionKeys(): number {
  if (!isBrowser()) return 0;
  let count = 0;
  try {
    for (const key of Object.keys(localStorage)) {
      if (LEARNER_KEY_PREFIXES.some((prefix) => key.startsWith(prefix))) {
        count += 1;
      }
    }
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith('swayam')) {
        count += 1;
      }
    }
  } catch {
    // ignore
  }
  return count;
}

/**
 * Clears all learning, progress, coach, mentor, mistakes, chat, and planner keys
 * for shared cyber-café / library devices while preserving language and theme preferences.
 */
export function resetLearnerSession(): void {
  if (!isBrowser()) return;
  const currentPrefs = loadPreferences();

  try {
    for (const key of Object.keys(localStorage)) {
      if (LEARNER_KEY_PREFIXES.some((prefix) => key.startsWith(prefix))) {
        localStorage.removeItem(key);
      }
    }
    sessionStorage.clear();
  } catch {
    // ignore
  }

  // Preserve language, themeMode & accessibility settings
  savePreferences({
    themeMode: currentPrefs.themeMode,
    language: currentPrefs.language,
    voiceGuidance: currentPrefs.voiceGuidance,
    highContrast: currentPrefs.highContrast,
    dyslexiaFont: currentPrefs.dyslexiaFont,
    reducedMotion: currentPrefs.reducedMotion,
    textScale: currentPrefs.textScale,
  });

  window.dispatchEvent(new CustomEvent('swayam:session-reset'));
}

/**
 * Runs schema migrations before the app renders.
 * - Version 1 matches the initial storage layout.
 * - Version 2 backfills safe Leitner `box` and `nextReviewAt` defaults on existing mistake entries.
 * - Version 3 removes any previously saved `geminiApiKeyOptional` from stored preferences.
 * Corrupt values never throw or delete data.
 */
export function runMigrations(): number {
  if (!isBrowser()) return CURRENT_STORAGE_SCHEMA_VERSION;
  let storedVersion = 0;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SCHEMA_VERSION);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isInteger(parsed) && parsed > 0) {
        storedVersion = parsed;
      }
    }
  } catch {
    storedVersion = 0;
  }

  if (storedVersion < 2) {
    try {
      const rawProgress = localStorage.getItem(STORAGE_KEYS.PROGRESS);
      if (rawProgress) {
        const parsed = JSON.parse(rawProgress) as unknown;
        if (isPlainObject(parsed) && Array.isArray(parsed.mistakes)) {
          let changed = false;
          const now = new Date();
          const migratedMistakes = parsed.mistakes.map((item) => {
            if (!isPlainObject(item)) return item;
            const entry = item as unknown as MistakeEntry;
            const hasBox =
              typeof entry.box === 'number' &&
              Number.isInteger(entry.box) &&
              entry.box >= 1 &&
              entry.box <= 5;
            const hasNext =
              typeof entry.nextReviewAt === 'string' &&
              Number.isFinite(Date.parse(entry.nextReviewAt));
            if (hasBox && hasNext) return item;
            changed = true;
            return normalizeMistakeEntry(entry, now);
          });
          if (changed) {
            localStorage.setItem(
              STORAGE_KEYS.PROGRESS,
              JSON.stringify({ ...parsed, mistakes: migratedMistakes })
            );
          }
        }
      }
    } catch {
      // Never throw or delete corrupt progress data
    }
  }

  if (storedVersion < 3) {
    try {
      const rawPrefs = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
      if (rawPrefs) {
        const parsed = JSON.parse(rawPrefs) as unknown;
        if (isPlainObject(parsed) && Object.prototype.hasOwnProperty.call(parsed, 'geminiApiKeyOptional')) {
          const cleaned = { ...parsed };
          delete cleaned.geminiApiKeyOptional;
          localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(cleaned));
        }
      }
    } catch {
      // Never throw or delete corrupt preference data
    }
  }

  if (storedVersion < CURRENT_STORAGE_SCHEMA_VERSION) {
    try {
      localStorage.setItem(
        STORAGE_KEYS.SCHEMA_VERSION,
        String(CURRENT_STORAGE_SCHEMA_VERSION)
      );
    } catch {
      // Ignore storage quota / access errors gracefully
    }
    return CURRENT_STORAGE_SCHEMA_VERSION;
  }

  return storedVersion;
}
