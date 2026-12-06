import type {
  AppPreferences,
  AssessmentScore,
  ChapterPack,
  ClassLevel,
  CoachPlan,
  CoachProfile,
  EarnedBadge,
  LearningProgress,
  MistakeEntry,
  SarthiChatMessage,
  SkillPlan,
  StudyPlanTask,
} from '../types/app';

export const STORAGE_KEYS = {
  PREFERENCES: 'swayam-preferences',
  PROGRESS: 'swayam-progress',
  MY_CLASS_LEVEL: 'swayam-my-class-level',
  MY_CLASS_LAST: 'swayam-my-class-last',
  CLASS_PACK_PREFIX: 'swayam-class-pack:',
  PLANNER_TASKS: 'swayam-planner-tasks',
  COACH_PROFILE: 'swayam-coach-profile',
  COACH_PLAN: 'swayam-coach-plan',
  MENTOR_PLANS: 'swayam-mentor-plans',
  MENTOR_PROGRESS: 'swayam-mentor-progress',
  SARTHI_CHAT: 'swayam-sarthi-chat',
  HELPER_COUNT: 'swyam.helper.count',
  HELPER_DAY: 'swyam.helper.day',
} as const;

export const DEFAULT_PREFERENCES: AppPreferences = {
  themeMode: 'millennial',
  language: 'en',
  voiceGuidance: false,
  highContrast: false,
  dyslexiaFont: false,
  reducedMotion: false,
  textScale: 1,
  geminiApiKeyOptional: '',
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
  const merged: AppPreferences = {
    ...DEFAULT_PREFERENCES,
    ...stored,
    themeMode: stored.themeMode === 'genz' ? 'genz' : 'millennial',
    textScale:
      typeof stored.textScale === 'number' && stored.textScale >= 0.85 && stored.textScale <= 1.4
        ? stored.textScale
        : 1,
  };
  return merged;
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
    mistakes: Array.isArray(stored.mistakes) ? stored.mistakes : [],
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
  entry: Omit<MistakeEntry, 'id' | 'createdAt' | 'reviewed'>
): LearningProgress {
  const p = loadProgress();
  const duplicate = p.mistakes.some(
    (m) => m.question === entry.question && m.topic === entry.topic
  );
  if (duplicate) return p;
  const newEntry: MistakeEntry = {
    ...entry,
    id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    reviewed: false,
  };
  return saveProgress({
    ...p,
    mistakes: [newEntry, ...p.mistakes].slice(0, 120),
  });
}

export function toggleMistakeReviewed(id: string): LearningProgress {
  const p = loadProgress();
  return saveProgress({
    ...p,
    mistakes: p.mistakes.map((m) => (m.id === id ? { ...m, reviewed: !m.reviewed } : m)),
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

  // Preserve language, themeMode, accessibility settings & optional user API key
  savePreferences({
    themeMode: currentPrefs.themeMode,
    language: currentPrefs.language,
    voiceGuidance: currentPrefs.voiceGuidance,
    highContrast: currentPrefs.highContrast,
    dyslexiaFont: currentPrefs.dyslexiaFont,
    reducedMotion: currentPrefs.reducedMotion,
    textScale: currentPrefs.textScale,
    geminiApiKeyOptional: currentPrefs.geminiApiKeyOptional,
  });

  window.dispatchEvent(new CustomEvent('swayam:session-reset'));
}
