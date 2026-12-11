import type {
  AppPreferences,
  AssessmentScore,
  BlackboardSolution,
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
  isValidLanguageCode,
  sanitizeInlineText,
  sanitizeMultilineText,
} from '../../shared/prompts';
import {
  normalizeMistakeEntry,
  scheduleMistakeReview,
  type RecallOutcome,
} from './spacedRepetition';
import { ensureLanguageLoaded } from './i18nTranslations';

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
  AI_CONSENT: 'swayam-ai-consent',
  SHARED_DEVICE: 'swayam-shared-device',
  AI_SAVED_AT: 'swayam-ai-saved-at',
  HELPER_COUNT: 'swyam.helper.count',
  HELPER_DAY: 'swyam.helper.day',
} as const;

export const CURRENT_STORAGE_SCHEMA_VERSION = 3;
export const MAX_BACKUP_FILE_BYTES = 2 * 1024 * 1024;
export const AI_DATA_TTL_MS = 14 * 24 * 60 * 60 * 1000;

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

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function containsForbiddenProtoKey(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some(containsForbiddenProtoKey);
  }
  if (value && typeof value === 'object') {
    for (const key of Object.getOwnPropertyNames(value)) {
      if (FORBIDDEN_PROTO_KEYS.has(key)) return true;
      const child = (value as Record<string, unknown>)[key];
      if (containsForbiddenProtoKey(child)) return true;
    }
  }
  return false;
}

function hasOnlyAllowedKeys(
  obj: Record<string, unknown>,
  allowed: ReadonlySet<string>,
  ignoreLegacyKeys: ReadonlySet<string> = new Set(['geminiApiKeyOptional'])
): boolean {
  for (const key of Object.keys(obj)) {
    if (ignoreLegacyKeys.has(key)) continue;
    if (!allowed.has(key)) return false;
  }
  return true;
}

function cleanStr(val: unknown, maxLen: number): string | null {
  if (typeof val !== 'string' || val.length > maxLen) return null;
  return sanitizeInlineText(val).slice(0, maxLen);
}

function cleanNonEmptyStr(val: unknown, maxLen: number): string | null {
  const cleaned = cleanStr(val, maxLen);
  return cleaned && cleaned.length > 0 ? cleaned : null;
}

function cleanOptionalStr(val: unknown, maxLen: number): string | undefined | null {
  if (val === undefined) return undefined;
  return cleanStr(val, maxLen);
}

function cleanStrArray(val: unknown, maxItems: number, maxLen: number): string[] | null {
  if (!Array.isArray(val) || val.length > maxItems) return null;
  const out: string[] = [];
  for (const item of val) {
    const s = cleanStr(item, maxLen);
    if (s === null) return null;
    out.push(s);
  }
  return out;
}

function isFiniteInRange(val: unknown, min: number, max: number): val is number {
  return typeof val === 'number' && Number.isFinite(val) && val >= min && val <= max;
}

const BOARD_KEYS = new Set(['given', 'formula', 'steps', 'answer', 'tip']);
const BOARD_STEP_KEYS = new Set(['board', 'say']);

function validateBoardObject(val: unknown): BlackboardSolution | null {
  if (!isPlainObject(val) || !hasOnlyAllowedKeys(val, BOARD_KEYS)) return null;
  const given = cleanStrArray(val.given, 20, 400);
  const formula = cleanStr(val.formula, 400);
  const answer = cleanStr(val.answer, 400);
  const tip = cleanOptionalStr(val.tip, 400);
  if (!given || formula === null || answer === null || tip === null) return null;
  if (!Array.isArray(val.steps) || val.steps.length > 30) return null;
  const steps: Array<{ board: string; say: string }> = [];
  for (const st of val.steps) {
    if (!isPlainObject(st) || !hasOnlyAllowedKeys(st, BOARD_STEP_KEYS)) return null;
    const board = cleanStr(st.board, 500);
    const say = cleanStr(st.say, 500);
    if (board === null || say === null) return null;
    steps.push({ board, say });
  }
  return { given, formula, steps, answer, ...(tip !== undefined ? { tip } : {}) };
}

const QUIZ_QUESTION_KEYS = new Set(['question', 'options', 'correctIndex', 'explanation']);

function validateQuizQuestionsList(
  val: unknown,
  maxItems: number
): Array<{ question: string; options: string[]; correctIndex: number; explanation: string }> | null {
  if (!Array.isArray(val) || val.length > maxItems) return null;
  const out: Array<{ question: string; options: string[]; correctIndex: number; explanation: string }> = [];
  for (const item of val) {
    if (!isPlainObject(item) || !hasOnlyAllowedKeys(item, QUIZ_QUESTION_KEYS)) return null;
    const question = cleanNonEmptyStr(item.question, 600);
    const options = cleanStrArray(item.options, 6, 300);
    const explanation = cleanStr(item.explanation, 800);
    if (
      !question ||
      !options ||
      options.length < 2 ||
      explanation === null ||
      !isFiniteInRange(item.correctIndex, 0, options.length - 1) ||
      !Number.isInteger(item.correctIndex)
    ) {
      return null;
    }
    out.push({ question, options, correctIndex: item.correctIndex, explanation });
  }
  return out;
}

const CHAT_MSG_KEYS = new Set(['id', 'role', 'text', 'board', 'usedFallback', 'timestamp']);
const TASK_KEYS = new Set(['id', 'title', 'subjectOrSkill', 'date', 'minutes', 'done', 'priority', 'notes']);
const EXAM_TARGET_KEYS = new Set(['name', 'date']);
const COACH_MARK_KEYS = new Set(['subject', 'scored', 'max']);
const COACH_PROFILE_KEYS = new Set([
  'mode',
  'level',
  'stream',
  'marks',
  'interests',
  'goal',
  'city',
  'language',
  'budget',
  'learningMode',
  'updatedAt',
]);
const COACH_PLAN_KEYS = new Set([
  'generatedAt',
  'isOfflineTemplate',
  'snapshot',
  'strengths',
  'focusAreas',
  'nextActions',
  'encouragement',
  'timeManagement',
  'subjects',
  'weeklySchedule',
  'quizzes',
  'recommendedCourses',
  'careerPaths',
]);
const COACH_FOCUS_KEYS = new Set(['subject', 'why', 'firstStep']);
const COACH_SUBJECT_KEYS = new Set(['subject', 'scored', 'max', 'percent', 'band', 'note']);
const COACH_WEEKLY_KEYS = new Set(['day', 'focus', 'task', 'minutes']);
const COACH_COURSE_KEYS = new Set(['title', 'reason', 'courseSlug', 'isFree']);
const COACH_CAREER_KEYS = new Set(['title', 'fitReason', 'nextStep', 'horizon']);
const PROGRESS_KEYS = new Set([
  'enrolledCourseSlugs',
  'completedLessonIds',
  'lessonNotes',
  'lessonBookmarks',
  'chapterQuizScores',
  'badges',
  'dailyStreak',
  'assessmentScores',
  'mistakes',
]);
const QUIZ_RESULT_KEYS = new Set(['best', 'total', 'lastAttemptAt']);
const BADGE_KEYS = new Set(['id', 'title', 'description', 'earnedAt']);
const STREAK_KEYS = new Set(['count', 'lastDate']);
const ASSESSMENT_SCORE_KEYS = new Set(['assessmentId', 'title', 'score', 'total', 'takenAt']);
const MISTAKE_KEYS = new Set([
  'id',
  'source',
  'topic',
  'question',
  'chosenAnswer',
  'correctAnswer',
  'explanation',
  'createdAt',
  'reviewed',
  'box',
  'nextReviewAt',
]);
const SKILL_PLAN_KEYS = new Set([
  'slug',
  'skill',
  'level',
  'goal',
  'overview',
  'keyTopics',
  'summarySheet',
  'schemaVersion',
  'isAiCustom',
  'modules',
  'createdAt',
]);
const SKILL_MODULE_KEYS = new Set([
  'index',
  'title',
  'minutes',
  'concept',
  'topics',
  'summaryNotes',
  'exampleSnippet',
  'commonMistake',
  'practiceTask',
  'checkQuestion',
]);
const CHAPTER_PACK_KEYS = new Set(['notes', 'quiz']);
const CHAPTER_NOTE_KEYS = new Set(['heading', 'points']);

export function validatePreferencesValue(rawVal: unknown): { ok: true; value: AppPreferences } | { ok: false } {
  if (containsForbiddenProtoKey(rawVal)) {
    return { ok: false };
  }
  let parsed = rawVal;
  if (typeof rawVal === 'string') {
    try {
      parsed = JSON.parse(rawVal);
    } catch {
      return { ok: false };
    }
    if (containsForbiddenProtoKey(parsed)) {
      return { ok: false };
    }
  }
  if (!isPlainObject(parsed)) return { ok: false };
  const lang = typeof parsed.language === 'string' && isValidLanguageCode(parsed.language)
    ? parsed.language
    : DEFAULT_PREFERENCES.language;
  return {
    ok: true,
    value: {
      themeMode: parsed.themeMode === 'genz' ? 'genz' : 'millennial',
      language: lang,
      voiceGuidance:
        typeof parsed.voiceGuidance === 'boolean'
          ? parsed.voiceGuidance
          : DEFAULT_PREFERENCES.voiceGuidance,
      highContrast:
        typeof parsed.highContrast === 'boolean'
          ? parsed.highContrast
          : DEFAULT_PREFERENCES.highContrast,
      dyslexiaFont:
        typeof parsed.dyslexiaFont === 'boolean'
          ? parsed.dyslexiaFont
          : DEFAULT_PREFERENCES.dyslexiaFont,
      reducedMotion:
        typeof parsed.reducedMotion === 'boolean'
          ? parsed.reducedMotion
          : DEFAULT_PREFERENCES.reducedMotion,
      textScale:
        typeof parsed.textScale === 'number' &&
        Number.isFinite(parsed.textScale) &&
        parsed.textScale >= 0.85 &&
        parsed.textScale <= 1.4
          ? parsed.textScale
          : DEFAULT_PREFERENCES.textScale,
    },
  };
}

export function validateLearnerEntryValue(key: string, rawVal: unknown): { ok: true; value: unknown } | { ok: false } {
  if (containsForbiddenProtoKey(rawVal)) {
    return { ok: false };
  }

  if (key === STORAGE_KEYS.MY_CLASS_LAST) {
    if (typeof rawVal !== 'string' || rawVal.trim().length === 0 || rawVal.length > 120) {
      return { ok: false };
    }
    const clean = sanitizeInlineText(rawVal);
    return clean.length > 0 && clean.length <= 120 ? { ok: true, value: clean } : { ok: false };
  }

  // Allow stringified JSON values inside backup entries for JSON-backed keys, parsing explicitly.
  let parsed = rawVal;
  if (typeof rawVal === 'string') {
    try {
      parsed = JSON.parse(rawVal);
    } catch {
      return { ok: false };
    }
    if (containsForbiddenProtoKey(parsed)) {
      return { ok: false };
    }
  }

  if (key === STORAGE_KEYS.MY_CLASS_LEVEL) {
    if (parsed === null || parsed === 8 || parsed === 9 || parsed === 10 || parsed === 11 || parsed === 12) {
      return { ok: true, value: parsed };
    }
    return { ok: false };
  }

  if (key === STORAGE_KEYS.SARTHI_CHAT) {
    if (!Array.isArray(parsed) || parsed.length > 200) return { ok: false };
    const cleanMessages: SarthiChatMessage[] = [];
    for (const item of parsed) {
      if (!isPlainObject(item) || !hasOnlyAllowedKeys(item, CHAT_MSG_KEYS)) return { ok: false };
      const id = cleanNonEmptyStr(item.id, 120);
      if (!id || (item.role !== 'user' && item.role !== 'assistant')) return { ok: false };
      if (typeof item.text !== 'string' || item.text.length > 4000) return { ok: false };
      const text = sanitizeMultilineText(item.text).slice(0, 4000);
      const timestamp = cleanStr(item.timestamp, 64);
      if (timestamp === null) return { ok: false };
      if (item.usedFallback !== undefined && typeof item.usedFallback !== 'boolean') {
        return { ok: false };
      }
      let board: BlackboardSolution | undefined;
      if (item.board !== undefined) {
        const checkedBoard = validateBoardObject(item.board);
        if (!checkedBoard) return { ok: false };
        board = checkedBoard;
      }
      cleanMessages.push({
        id,
        role: item.role,
        text,
        ...(board ? { board } : {}),
        ...(item.usedFallback !== undefined ? { usedFallback: item.usedFallback } : {}),
        timestamp,
      });
    }
    return { ok: true, value: cleanMessages };
  }

  if (key === STORAGE_KEYS.PLANNER_TASKS) {
    if (!Array.isArray(parsed) || parsed.length > 500) return { ok: false };
    const tasks: StudyPlanTask[] = [];
    for (const item of parsed) {
      if (!isPlainObject(item) || !hasOnlyAllowedKeys(item, TASK_KEYS)) return { ok: false };
      const id = cleanNonEmptyStr(item.id, 120);
      const title = cleanNonEmptyStr(item.title, 200);
      const subjectOrSkill = cleanStr(item.subjectOrSkill, 150);
      const date = cleanNonEmptyStr(item.date, 32);
      const notes = cleanOptionalStr(item.notes, 500);
      if (
        !id ||
        !title ||
        subjectOrSkill === null ||
        !date ||
        !isFiniteInRange(item.minutes, 0, 1440) ||
        typeof item.done !== 'boolean' ||
        (item.priority !== 'high' && item.priority !== 'medium' && item.priority !== 'low') ||
        notes === null
      ) {
        return { ok: false };
      }
      tasks.push({
        id,
        title,
        subjectOrSkill,
        date,
        minutes: item.minutes,
        done: item.done,
        priority: item.priority,
        ...(notes !== undefined ? { notes } : {}),
      });
    }
    return { ok: true, value: tasks };
  }

  if (key === STORAGE_KEYS.EXAM_TARGET) {
    if (!isPlainObject(parsed) || !hasOnlyAllowedKeys(parsed, EXAM_TARGET_KEYS)) {
      return { ok: false };
    }
    const name = cleanStr(parsed.name, 120);
    const date = cleanStr(parsed.date, 32);
    if (name === null || date === null) return { ok: false };
    return { ok: true, value: { name, date } };
  }

  if (key === STORAGE_KEYS.COACH_PROFILE) {
    if (parsed === null) return { ok: true, value: null };
    if (!isPlainObject(parsed) || !hasOnlyAllowedKeys(parsed, COACH_PROFILE_KEYS)) {
      return { ok: false };
    }
    if (parsed.mode !== 'school' && parsed.mode !== 'college' && parsed.mode !== 'skill') {
      return { ok: false };
    }
    const level = cleanNonEmptyStr(parsed.level, 80);
    const stream = cleanOptionalStr(parsed.stream, 120);
    const interests = cleanStrArray(parsed.interests, 25, 150);
    const goal = cleanStr(parsed.goal, 500);
    const city = cleanStr(parsed.city, 100);
    const updatedAt = cleanStr(parsed.updatedAt, 64);
    if (
      !level ||
      stream === null ||
      !Array.isArray(parsed.marks) ||
      parsed.marks.length > 30 ||
      !interests ||
      goal === null ||
      city === null ||
      !isValidLanguageCode(parsed.language) ||
      (parsed.budget !== 'free' &&
        parsed.budget !== 'under-1000' &&
        parsed.budget !== 'under-3000' &&
        parsed.budget !== 'any') ||
      (parsed.learningMode !== 'online' &&
        parsed.learningMode !== 'offline' &&
        parsed.learningMode !== 'hybrid' &&
        parsed.learningMode !== 'any') ||
      updatedAt === null
    ) {
      return { ok: false };
    }
    const marks: CoachProfile['marks'] = [];
    for (const m of parsed.marks) {
      if (!isPlainObject(m) || !hasOnlyAllowedKeys(m, COACH_MARK_KEYS)) return { ok: false };
      const subject = cleanNonEmptyStr(m.subject, 100);
      if (!subject || !isFiniteInRange(m.scored, 0, 10000) || !isFiniteInRange(m.max, 1, 10000)) {
        return { ok: false };
      }
      marks.push({ subject, scored: m.scored, max: m.max });
    }
    return {
      ok: true,
      value: {
        mode: parsed.mode,
        level,
        ...(stream !== undefined ? { stream } : {}),
        marks,
        interests,
        goal,
        city,
        language: parsed.language,
        budget: parsed.budget,
        learningMode: parsed.learningMode,
        updatedAt,
      },
    };
  }

  if (key === STORAGE_KEYS.COACH_PLAN) {
    if (parsed === null) return { ok: true, value: null };
    if (!isPlainObject(parsed) || !hasOnlyAllowedKeys(parsed, COACH_PLAN_KEYS)) {
      return { ok: false };
    }
    const generatedAt = cleanStr(parsed.generatedAt, 64);
    if (
      generatedAt === null ||
      (parsed.isOfflineTemplate !== undefined && typeof parsed.isOfflineTemplate !== 'boolean') ||
      !isPlainObject(parsed.snapshot) ||
      !hasOnlyAllowedKeys(parsed.snapshot, new Set(['overallPercent', 'summary']))
    ) {
      return { ok: false };
    }
    const summary = cleanStr(parsed.snapshot.summary, 1000);
    if (
      summary === null ||
      (parsed.snapshot.overallPercent !== null && !isFiniteInRange(parsed.snapshot.overallPercent, 0, 100))
    ) {
      return { ok: false };
    }
    const strengths = cleanStrArray(parsed.strengths, 20, 300);
    const nextActions = cleanStrArray(parsed.nextActions, 20, 300);
    const timeManagement = cleanStrArray(parsed.timeManagement, 20, 300);
    const encouragement = cleanStr(parsed.encouragement, 600);
    const quizzes = validateQuizQuestionsList(parsed.quizzes, 20);
    if (
      !strengths ||
      !nextActions ||
      !timeManagement ||
      encouragement === null ||
      !quizzes ||
      !Array.isArray(parsed.focusAreas) ||
      parsed.focusAreas.length > 20 ||
      !Array.isArray(parsed.subjects) ||
      parsed.subjects.length > 30 ||
      !Array.isArray(parsed.weeklySchedule) ||
      parsed.weeklySchedule.length > 21 ||
      !Array.isArray(parsed.recommendedCourses) ||
      parsed.recommendedCourses.length > 20 ||
      !Array.isArray(parsed.careerPaths) ||
      parsed.careerPaths.length > 12
    ) {
      return { ok: false };
    }
    const focusAreas: CoachPlan['focusAreas'] = [];
    for (const f of parsed.focusAreas) {
      if (!isPlainObject(f) || !hasOnlyAllowedKeys(f, COACH_FOCUS_KEYS)) return { ok: false };
      const subject = cleanNonEmptyStr(f.subject, 120);
      const why = cleanStr(f.why, 400);
      const firstStep = cleanStr(f.firstStep, 400);
      if (!subject || why === null || firstStep === null) return { ok: false };
      focusAreas.push({ subject, why, firstStep });
    }
    const subjects: CoachPlan['subjects'] = [];
    for (const s of parsed.subjects) {
      if (!isPlainObject(s) || !hasOnlyAllowedKeys(s, COACH_SUBJECT_KEYS)) return { ok: false };
      const subject = cleanNonEmptyStr(s.subject, 120);
      const note = cleanStr(s.note, 400);
      if (
        !subject ||
        note === null ||
        !isFiniteInRange(s.scored, 0, 10000) ||
        !isFiniteInRange(s.max, 1, 10000) ||
        !isFiniteInRange(s.percent, 0, 100) ||
        (s.band !== 'strong' && s.band !== 'steady' && s.band !== 'focus')
      ) {
        return { ok: false };
      }
      subjects.push({ subject, scored: s.scored, max: s.max, percent: s.percent, band: s.band, note });
    }
    const weeklySchedule: CoachPlan['weeklySchedule'] = [];
    for (const w of parsed.weeklySchedule) {
      if (!isPlainObject(w) || !hasOnlyAllowedKeys(w, COACH_WEEKLY_KEYS)) return { ok: false };
      const day = cleanNonEmptyStr(w.day, 60);
      const focus = cleanStr(w.focus, 150);
      const task = cleanStr(w.task, 400);
      if (!day || focus === null || task === null || !isFiniteInRange(w.minutes, 0, 1440)) {
        return { ok: false };
      }
      weeklySchedule.push({ day, focus, task, minutes: w.minutes });
    }
    const recommendedCourses: CoachPlan['recommendedCourses'] = [];
    for (const c of parsed.recommendedCourses) {
      if (!isPlainObject(c) || !hasOnlyAllowedKeys(c, COACH_COURSE_KEYS)) return { ok: false };
      const title = cleanNonEmptyStr(c.title, 200);
      const reason = cleanStr(c.reason, 400);
      const courseSlug = cleanOptionalStr(c.courseSlug, 120);
      if (!title || reason === null || courseSlug === null || typeof c.isFree !== 'boolean') {
        return { ok: false };
      }
      recommendedCourses.push({
        title,
        reason,
        ...(courseSlug !== undefined ? { courseSlug } : {}),
        isFree: c.isFree,
      });
    }
    const careerPaths: CoachPlan['careerPaths'] = [];
    for (const cp of parsed.careerPaths) {
      if (!isPlainObject(cp) || !hasOnlyAllowedKeys(cp, COACH_CAREER_KEYS)) return { ok: false };
      const title = cleanNonEmptyStr(cp.title, 200);
      const fitReason = cleanStr(cp.fitReason, 400);
      const nextStep = cleanStr(cp.nextStep, 400);
      const horizon = cleanStr(cp.horizon, 120);
      if (!title || fitReason === null || nextStep === null || horizon === null) return { ok: false };
      careerPaths.push({ title, fitReason, nextStep, horizon });
    }
    return {
      ok: true,
      value: {
        generatedAt,
        ...(parsed.isOfflineTemplate !== undefined
          ? { isOfflineTemplate: parsed.isOfflineTemplate }
          : {}),
        snapshot: { overallPercent: parsed.snapshot.overallPercent, summary },
        strengths,
        focusAreas,
        nextActions,
        encouragement,
        timeManagement,
        subjects,
        weeklySchedule,
        quizzes,
        recommendedCourses,
        careerPaths,
      },
    };
  }

  if (key === STORAGE_KEYS.PROGRESS) {
    if (!isPlainObject(parsed) || !hasOnlyAllowedKeys(parsed, PROGRESS_KEYS)) return { ok: false };
    const enrolledCourseSlugs = cleanStrArray(parsed.enrolledCourseSlugs, 200, 120);
    const completedLessonIds = cleanStrArray(parsed.completedLessonIds, 1000, 120);
    const lessonBookmarks = cleanStrArray(parsed.lessonBookmarks, 500, 120);
    if (!enrolledCourseSlugs || !completedLessonIds || !lessonBookmarks) return { ok: false };
    if (!isPlainObject(parsed.lessonNotes) || Object.keys(parsed.lessonNotes).length > 500) {
      return { ok: false };
    }
    const lessonNotes: Record<string, string> = {};
    for (const [noteKey, noteVal] of Object.entries(parsed.lessonNotes)) {
      if (noteKey.length > 120) return { ok: false };
      const cleanNote = cleanStr(noteVal, 2000);
      if (cleanNote === null) return { ok: false };
      lessonNotes[sanitizeInlineText(noteKey)] = cleanNote;
    }
    if (
      !isPlainObject(parsed.chapterQuizScores) ||
      Object.keys(parsed.chapterQuizScores).length > 500
    ) {
      return { ok: false };
    }
    const chapterQuizScores: LearningProgress['chapterQuizScores'] = {};
    for (const [ck, cv] of Object.entries(parsed.chapterQuizScores)) {
      if (ck.length > 120 || !isPlainObject(cv) || !hasOnlyAllowedKeys(cv, QUIZ_RESULT_KEYS)) {
        return { ok: false };
      }
      const lastAttemptAt = cleanStr(cv.lastAttemptAt, 64);
      if (
        !isFiniteInRange(cv.best, 0, 1000) ||
        !isFiniteInRange(cv.total, 0, 1000) ||
        lastAttemptAt === null
      ) {
        return { ok: false };
      }
      chapterQuizScores[sanitizeInlineText(ck)] = {
        best: cv.best,
        total: cv.total,
        lastAttemptAt,
      };
    }
    if (!Array.isArray(parsed.badges) || parsed.badges.length > 100) return { ok: false };
    const badges: EarnedBadge[] = [];
    for (const b of parsed.badges) {
      if (!isPlainObject(b) || !hasOnlyAllowedKeys(b, BADGE_KEYS)) return { ok: false };
      const id = cleanNonEmptyStr(b.id, 100);
      const title = cleanNonEmptyStr(b.title, 150);
      const description = cleanStr(b.description, 400);
      const earnedAt = cleanStr(b.earnedAt, 64);
      if (!id || !title || description === null || earnedAt === null) return { ok: false };
      badges.push({ id, title, description, earnedAt });
    }
    if (
      !isPlainObject(parsed.dailyStreak) ||
      !hasOnlyAllowedKeys(parsed.dailyStreak, STREAK_KEYS) ||
      !isFiniteInRange(parsed.dailyStreak.count, 0, 10000) ||
      (parsed.dailyStreak.lastDate !== null &&
        typeof parsed.dailyStreak.lastDate !== 'string')
    ) {
      return { ok: false };
    }
    const lastDate =
      parsed.dailyStreak.lastDate === null
        ? null
        : cleanStr(parsed.dailyStreak.lastDate, 32);
    if (parsed.dailyStreak.lastDate !== null && lastDate === null) return { ok: false };
    if (!Array.isArray(parsed.assessmentScores) || parsed.assessmentScores.length > 200) {
      return { ok: false };
    }
    const assessmentScores: AssessmentScore[] = [];
    for (const a of parsed.assessmentScores) {
      if (!isPlainObject(a) || !hasOnlyAllowedKeys(a, ASSESSMENT_SCORE_KEYS)) return { ok: false };
      const assessmentId = cleanNonEmptyStr(a.assessmentId, 120);
      const title = cleanNonEmptyStr(a.title, 200);
      const takenAt = cleanStr(a.takenAt, 64);
      if (
        !assessmentId ||
        !title ||
        !isFiniteInRange(a.score, 0, 1000) ||
        !isFiniteInRange(a.total, 0, 1000) ||
        takenAt === null
      ) {
        return { ok: false };
      }
      assessmentScores.push({
        assessmentId,
        title,
        score: a.score,
        total: a.total,
        takenAt,
      });
    }
    if (!Array.isArray(parsed.mistakes) || parsed.mistakes.length > 120) {
      return { ok: false };
    }
    const mistakes: MistakeEntry[] = [];
    for (const m of parsed.mistakes) {
      if (!isPlainObject(m) || !hasOnlyAllowedKeys(m, MISTAKE_KEYS)) return { ok: false };
      const id = cleanNonEmptyStr(m.id, 120);
      const topic = cleanStr(m.topic, 200);
      const question = cleanStr(m.question, 1000);
      const chosenAnswer = cleanStr(m.chosenAnswer, 400);
      const correctAnswer = cleanStr(m.correctAnswer, 400);
      const explanation = cleanStr(m.explanation, 1000);
      const createdAt = cleanStr(m.createdAt, 64);
      const nextReviewAt = cleanOptionalStr(m.nextReviewAt, 64);
      if (
        !id ||
        (m.source !== 'chapter-quiz' &&
          m.source !== 'assessment' &&
          m.source !== 'daily-question' &&
          m.source !== 'practice') ||
        topic === null ||
        question === null ||
        chosenAnswer === null ||
        correctAnswer === null ||
        explanation === null ||
        createdAt === null ||
        typeof m.reviewed !== 'boolean' ||
        (m.box !== undefined && (!isFiniteInRange(m.box, 1, 5) || !Number.isInteger(m.box))) ||
        nextReviewAt === null
      ) {
        return { ok: false };
      }
      mistakes.push({
        id,
        source: m.source,
        topic,
        question,
        chosenAnswer,
        correctAnswer,
        explanation,
        createdAt,
        reviewed: m.reviewed,
        ...(m.box !== undefined ? { box: m.box } : {}),
        ...(nextReviewAt !== undefined ? { nextReviewAt } : {}),
      });
    }
    return {
      ok: true,
      value: {
        enrolledCourseSlugs,
        completedLessonIds,
        lessonNotes,
        lessonBookmarks,
        chapterQuizScores,
        badges,
        dailyStreak: { count: parsed.dailyStreak.count, lastDate },
        assessmentScores,
        mistakes,
      },
    };
  }

  if (key === STORAGE_KEYS.MENTOR_PLANS) {
    if (!isPlainObject(parsed) || Object.keys(parsed).length > 60) return { ok: false };
    const cleanPlans: Record<string, SkillPlan> = {};
    for (const [slugKey, rawPlan] of Object.entries(parsed)) {
      if (
        slugKey.length === 0 ||
        slugKey.length > 100 ||
        !isPlainObject(rawPlan) ||
        !hasOnlyAllowedKeys(rawPlan, SKILL_PLAN_KEYS)
      ) {
        return { ok: false };
      }
      const slug = cleanNonEmptyStr(rawPlan.slug, 100);
      const skill = cleanNonEmptyStr(rawPlan.skill, 150);
      const goal = cleanOptionalStr(rawPlan.goal, 500);
      const overview = cleanStr(rawPlan.overview, 1500);
      const keyTopics = rawPlan.keyTopics !== undefined ? cleanStrArray(rawPlan.keyTopics, 20, 120) : undefined;
      const summarySheet =
        rawPlan.summarySheet !== undefined ? cleanStrArray(rawPlan.summarySheet, 15, 400) : undefined;
      const createdAt = cleanStr(rawPlan.createdAt, 64);
      if (
        !slug ||
        !skill ||
        (rawPlan.level !== 'beginner' &&
          rawPlan.level !== 'intermediate' &&
          rawPlan.level !== 'advanced') ||
        goal === null ||
        overview === null ||
        keyTopics === null ||
        summarySheet === null ||
        (rawPlan.schemaVersion !== undefined && !isFiniteInRange(rawPlan.schemaVersion, 1, 10)) ||
        (rawPlan.isAiCustom !== undefined && typeof rawPlan.isAiCustom !== 'boolean') ||
        !Array.isArray(rawPlan.modules) ||
        rawPlan.modules.length > 20 ||
        createdAt === null
      ) {
        return { ok: false };
      }
      const modules: SkillPlan['modules'] = [];
      for (const m of rawPlan.modules) {
        if (!isPlainObject(m) || !hasOnlyAllowedKeys(m, SKILL_MODULE_KEYS)) return { ok: false };
        const title = cleanNonEmptyStr(m.title, 200);
        const concept = cleanStr(m.concept, 1000);
        const topics = m.topics !== undefined ? cleanStrArray(m.topics, 12, 150) : undefined;
        const summaryNotes =
          m.summaryNotes !== undefined ? cleanStrArray(m.summaryNotes, 12, 500) : undefined;
        const exampleSnippet = cleanOptionalStr(m.exampleSnippet, 1000);
        const commonMistake = cleanOptionalStr(m.commonMistake, 500);
        const practiceTask = cleanStr(m.practiceTask, 500);
        const checkQuestion = cleanStr(m.checkQuestion, 500);
        if (
          !isFiniteInRange(m.index, 0, 50) ||
          !title ||
          !isFiniteInRange(m.minutes, 1, 600) ||
          concept === null ||
          topics === null ||
          summaryNotes === null ||
          exampleSnippet === null ||
          commonMistake === null ||
          practiceTask === null ||
          checkQuestion === null
        ) {
          return { ok: false };
        }
        modules.push({
          index: m.index,
          title,
          minutes: m.minutes,
          concept,
          ...(topics !== undefined ? { topics } : {}),
          ...(summaryNotes !== undefined ? { summaryNotes } : {}),
          ...(exampleSnippet !== undefined ? { exampleSnippet } : {}),
          ...(commonMistake !== undefined ? { commonMistake } : {}),
          practiceTask,
          checkQuestion,
        });
      }
      cleanPlans[sanitizeInlineText(slugKey)] = {
        slug,
        skill,
        level: rawPlan.level,
        ...(goal !== undefined ? { goal } : {}),
        overview,
        ...(keyTopics !== undefined ? { keyTopics } : {}),
        ...(summarySheet !== undefined ? { summarySheet } : {}),
        ...(rawPlan.schemaVersion !== undefined ? { schemaVersion: rawPlan.schemaVersion } : {}),
        ...(rawPlan.isAiCustom !== undefined ? { isAiCustom: rawPlan.isAiCustom } : {}),
        modules,
        createdAt,
      };
    }
    return { ok: true, value: cleanPlans };
  }

  if (key === STORAGE_KEYS.MENTOR_PROGRESS) {
    if (!isPlainObject(parsed) || Object.keys(parsed).length > 60) return { ok: false };
    const cleanProgress: Record<string, number[]> = {};
    for (const [slugKey, indices] of Object.entries(parsed)) {
      if (
        slugKey.length > 100 ||
        !Array.isArray(indices) ||
        indices.length > 40 ||
        !indices.every((idx) => isFiniteInRange(idx, 0, 50) && Number.isInteger(idx))
      ) {
        return { ok: false };
      }
      cleanProgress[sanitizeInlineText(slugKey)] = [...indices];
    }
    return { ok: true, value: cleanProgress };
  }

  if (key.startsWith(STORAGE_KEYS.CLASS_PACK_PREFIX)) {
    if (
      !isPlainObject(parsed) ||
      !hasOnlyAllowedKeys(parsed, CHAPTER_PACK_KEYS) ||
      !Array.isArray(parsed.notes) ||
      parsed.notes.length > 15
    ) {
      return { ok: false };
    }
    const notes: ChapterPack['notes'] = [];
    for (const n of parsed.notes) {
      if (!isPlainObject(n) || !hasOnlyAllowedKeys(n, CHAPTER_NOTE_KEYS)) return { ok: false };
      const heading = cleanNonEmptyStr(n.heading, 200);
      const points = cleanStrArray(n.points, 12, 500);
      if (!heading || !points) return { ok: false };
      notes.push({ heading, points });
    }
    const quiz = validateQuizQuestionsList(parsed.quiz, 20);
    if (!quiz) return { ok: false };
    return { ok: true, value: { notes, quiz } };
  }

  return { ok: false };
}

/**
 * Exports all learner-session keys as a versioned JSON backup object, excluding preferences and any API key.
 */
function stripLegacyKeysForExport(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripLegacyKeysForExport);
  }
  if (isPlainObject(value)) {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === 'geminiApiKeyOptional' || FORBIDDEN_PROTO_KEYS.has(k)) continue;
      clean[k] = stripLegacyKeysForExport(v);
    }
    return clean;
  }
  return value;
}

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
          data[key] = stripLegacyKeysForExport(parsed);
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

  if (containsForbiddenProtoKey(parsedOuter)) {
    return { ok: false, errorCode: 'INVALID_FORMAT' };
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

  for (const key of Object.getOwnPropertyNames(parsedOuter.data)) {
    const value = parsedOuter.data[key];
    if (FORBIDDEN_PROTO_KEYS.has(key)) {
      return { ok: false, errorCode: 'INVALID_FORMAT' };
    }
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
  if (containsForbiddenProtoKey(backup)) return 0;

  let written = 0;
  try {
    for (const existingKey of Object.keys(localStorage)) {
      if (isWhitelistedLearnerKey(existingKey)) {
        localStorage.removeItem(existingKey);
      }
    }

    for (const key of Object.getOwnPropertyNames(backup.data)) {
      if (!isWhitelistedLearnerKey(key)) continue;
      const checked = validateLearnerEntryValue(key, backup.data[key]);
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
  void ensureLanguageLoaded(next.language);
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

function isAiDerivedKey(key: string): boolean {
  return (
    key === STORAGE_KEYS.SARTHI_CHAT ||
    key === STORAGE_KEYS.COACH_PLAN ||
    key === STORAGE_KEYS.MENTOR_PLANS ||
    key.startsWith(STORAGE_KEYS.CLASS_PACK_PREFIX)
  );
}

export function isSharedComputerMode(): boolean {
  if (!isBrowser()) return false;
  try {
    if (sessionStorage.getItem(STORAGE_KEYS.SHARED_DEVICE) === 'yes') {
      return true;
    }
    if (localStorage.getItem(STORAGE_KEYS.SHARED_DEVICE) === 'no') {
      return false;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

export function hasAnsweredSharedComputerQuestion(): boolean {
  if (!isBrowser()) return false;
  try {
    if (sessionStorage.getItem(STORAGE_KEYS.SHARED_DEVICE) === 'yes') return true;
    const saved = localStorage.getItem(STORAGE_KEYS.SHARED_DEVICE);
    return saved === 'no';
  } catch {
    return false;
  }
}

function readAiSavedAtMap(): Record<string, number> {
  if (!isBrowser()) return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AI_SAVED_AT);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!isPlainObject(parsed)) return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        out[k] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function writeAiSavedAtMap(map: Record<string, number>): void {
  if (!isBrowser()) return;
  try {
    if (Object.keys(map).length === 0) {
      localStorage.removeItem(STORAGE_KEYS.AI_SAVED_AT);
    } else {
      localStorage.setItem(STORAGE_KEYS.AI_SAVED_AT, JSON.stringify(map));
    }
  } catch {
    // ignore storage errors
  }
}

export function getAiDataSavedAt(key: string): number | null {
  const map = readAiSavedAtMap();
  return typeof map[key] === 'number' ? map[key] : null;
}

export function setSharedComputerMode(shared: boolean): void {
  if (!isBrowser()) return;
  try {
    if (shared) {
      sessionStorage.setItem(STORAGE_KEYS.SHARED_DEVICE, 'yes');
      localStorage.removeItem(STORAGE_KEYS.SHARED_DEVICE);

      // Move any existing AI chat / AI-derived keys & consent to sessionStorage so nothing remains on disk.
      const localKeys = Object.keys(localStorage);
      for (const k of localKeys) {
        if (isAiDerivedKey(k) || k === STORAGE_KEYS.AI_CONSENT) {
          const val = localStorage.getItem(k);
          if (val !== null && sessionStorage.getItem(k) === null) {
            sessionStorage.setItem(k, val);
          }
          localStorage.removeItem(k);
        }
      }
      localStorage.removeItem(STORAGE_KEYS.AI_SAVED_AT);
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.SHARED_DEVICE);
      localStorage.setItem(STORAGE_KEYS.SHARED_DEVICE, 'no');

      // Move session-held AI items into localStorage with a fresh savedAt if present
      const now = Date.now();
      const map = readAiSavedAtMap();
      for (const k of Object.keys(sessionStorage)) {
        if (isAiDerivedKey(k) || k === STORAGE_KEYS.AI_CONSENT) {
          const val = sessionStorage.getItem(k);
          if (val !== null && localStorage.getItem(k) === null) {
            localStorage.setItem(k, val);
            if (isAiDerivedKey(k)) {
              map[k] = now;
            }
          }
          sessionStorage.removeItem(k);
        }
      }
      writeAiSavedAtMap(map);
    }
    window.dispatchEvent(new CustomEvent('swayam:storage-updated', { detail: { key: 'shared-device' } }));
  } catch {
    // ignore storage errors
  }
}

export function purgeExpiredAiData(nowMs = Date.now()): number {
  if (!isBrowser() || isSharedComputerMode()) return 0;

  let purged = 0;
  try {
    const map = readAiSavedAtMap();
    let mapChanged = false;
    for (const key of Object.keys(localStorage)) {
      if (!isAiDerivedKey(key)) continue;
      const savedAt = map[key];
      if (typeof savedAt === 'number') {
        if (nowMs - savedAt > AI_DATA_TTL_MS) {
          localStorage.removeItem(key);
          delete map[key];
          mapChanged = true;
          purged += 1;
        }
      } else {
        // Legacy pre-TTL entries begin their 14-day retention window on first read/migration.
        map[key] = nowMs;
        mapChanged = true;
      }
    }

    for (const key of Object.keys(map)) {
      if (localStorage.getItem(key) === null) {
        delete map[key];
        mapChanged = true;
      }
    }

    if (mapChanged) {
      writeAiSavedAtMap(map);
    }
  } catch {
    // ignore storage errors
  }
  return purged;
}

function readAiDerivedJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    if (isSharedComputerMode()) {
      const raw = sessionStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    }

    purgeExpiredAiData();
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeAiDerivedJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    const serialized = JSON.stringify(value);
    if (isSharedComputerMode()) {
      sessionStorage.setItem(key, serialized);
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, serialized);
      const map = readAiSavedAtMap();
      map[key] = Date.now();
      writeAiSavedAtMap(map);
    }
    window.dispatchEvent(new CustomEvent('swayam:storage-updated', { detail: { key } }));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCachedChapterPack(chapterId: string): ChapterPack | null {
  return readAiDerivedJson<ChapterPack | null>(`${STORAGE_KEYS.CLASS_PACK_PREFIX}${chapterId}`, null);
}

export function saveCachedChapterPack(chapterId: string, pack: ChapterPack): void {
  writeAiDerivedJson(`${STORAGE_KEYS.CLASS_PACK_PREFIX}${chapterId}`, pack);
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
  return readAiDerivedJson<CoachPlan | null>(STORAGE_KEYS.COACH_PLAN, null);
}

export function saveCoachPlan(plan: CoachPlan): void {
  writeAiDerivedJson(STORAGE_KEYS.COACH_PLAN, plan);
}

// ---------------- Self-Paced Skill Mentor ----------------

export function loadMentorPlan(slug: string): SkillPlan | null {
  const map = readAiDerivedJson<Record<string, SkillPlan>>(STORAGE_KEYS.MENTOR_PLANS, {});
  return map[slug] ?? null;
}

export function saveMentorPlan(slug: string, plan: SkillPlan): void {
  const map = readAiDerivedJson<Record<string, SkillPlan>>(STORAGE_KEYS.MENTOR_PLANS, {});
  map[slug] = plan;
  writeAiDerivedJson(STORAGE_KEYS.MENTOR_PLANS, map);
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
  const plans = readAiDerivedJson<Record<string, SkillPlan>>(STORAGE_KEYS.MENTOR_PLANS, {});
  const progress = readJson<Record<string, number[]>>(STORAGE_KEYS.MENTOR_PROGRESS, {});
  return Object.entries(plans).map(([slug, plan]) => ({
    slug,
    plan,
    doneCount: (progress[slug] ?? []).length,
  }));
}

// ---------------- Ask Sarthi Chat History ----------------

export function loadSarthiChat(): SarthiChatMessage[] {
  const list = readAiDerivedJson<SarthiChatMessage[]>(STORAGE_KEYS.SARTHI_CHAT, []);
  if (!Array.isArray(list)) return [];
  const cutoff = Date.now() - AI_DATA_TTL_MS;
  return list.filter((msg) => {
    const ts = Date.parse(msg.timestamp);
    return !Number.isFinite(ts) || ts >= cutoff;
  });
}

export function saveSarthiChat(messages: SarthiChatMessage[]): void {
  writeAiDerivedJson(STORAGE_KEYS.SARTHI_CHAT, messages.slice(-40));
}

export function clearSarthiChat(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(STORAGE_KEYS.SARTHI_CHAT);
    sessionStorage.removeItem(STORAGE_KEYS.SARTHI_CHAT);
    const map = readAiSavedAtMap();
    if (map[STORAGE_KEYS.SARTHI_CHAT] !== undefined) {
      delete map[STORAGE_KEYS.SARTHI_CHAT];
      writeAiSavedAtMap(map);
    }
    window.dispatchEvent(
      new CustomEvent('swayam:storage-updated', { detail: { key: STORAGE_KEYS.SARTHI_CHAT } })
    );
  } catch {
    // ignore storage errors
  }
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
  STORAGE_KEYS.AI_CONSENT,
  STORAGE_KEYS.SHARED_DEVICE,
  STORAGE_KEYS.AI_SAVED_AT,
  'swayam-sync-',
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

  purgeExpiredAiData();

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
