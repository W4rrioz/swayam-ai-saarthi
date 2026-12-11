import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  FileText,
  Flame,
  GraduationCap,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import { ASSESSMENT_PASS_PERCENT, SKILL_ASSESSMENTS } from '../data/assessments';
import { CLASS_LEVELS, findChapterById, getSubjectsForLevel } from '../data/classData';
import { COURSES, getCourseBySlug } from '../data/courses';
import { t } from '../lib/i18n';
import {
  buildSubjectMockTest,
  getAvailableSubjectMockQuestions,
  type MockTestQuestion,
} from '../lib/mockTest';
import {
  LEITNER_MAX_BOX,
  daysUntilNextReview,
  getDueMistakes,
  getLeitnerIntervalDays,
  isMistakeDue,
  normalizeMistakeEntry,
} from '../lib/spacedRepetition';
import {
  addMistake,
  deleteMistake,
  loadProgress,
  loadSelectedClassLevel,
  recordAssessmentScore,
  reviewMistakeRecall,
  toggleLessonBookmark,
  toggleMistakeReviewed,
  unenrollCourse,
} from '../lib/storage';
import { useAppLanguage } from '../lib/useLanguage';
import type {
  AssessmentQuestion,
  ClassLevel,
  LanguageCode,
  LearningProgress,
  MistakeEntry,
  SkillAssessment,
} from '../types/app';

type TabId = 'courses' | 'notes' | 'class' | 'assessments' | 'mistakes';
type TimedTestSession = Omit<SkillAssessment, 'questions'> & {
  questions: Array<AssessmentQuestion | MockTestQuestion>;
};

function parseMockClassLevel(raw: string | null): ClassLevel | null {
  const n = Number(raw);
  return n === 8 || n === 9 || n === 10 || n === 11 || n === 12 ? n : null;
}

function getSpacedRepetitionLabel(mistake: MistakeEntry, lang: LanguageCode): string {
  const normalized = normalizeMistakeEntry(mistake);
  if (isMistakeDue(normalized)) {
    return t('myLearning.sr.boxDue', lang, { box: normalized.box });
  }
  const days = Math.max(1, daysUntilNextReview(normalized));
  return t('myLearning.sr.boxScheduled', lang, { box: normalized.box, days });
}

function formatTimer(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MyLearningPage() {
  const lang = useAppLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabId) || 'courses';
  const [activeTab, setActiveTab] = useState<TabId>(
    ['courses', 'notes', 'class', 'assessments', 'mistakes'].includes(initialTab)
      ? initialTab
      : 'courses'
  );

  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());

  // Timed Mock Test selector state
  const initialMockLevel: ClassLevel =
    parseMockClassLevel(searchParams.get('level')) ?? loadSelectedClassLevel() ?? 8;
  const initialMockSubjects = getSubjectsForLevel(initialMockLevel);
  const requestedMockSubject = searchParams.get('subject')?.trim();
  const initialMockSubjectId =
    initialMockSubjects.find((s) => s.id === requestedMockSubject)?.id ??
    initialMockSubjects[0]?.id ??
    '';

  const [mockLevel, setMockLevel] = useState<ClassLevel>(initialMockLevel);
  const [mockSubjectId, setMockSubjectId] = useState<string>(initialMockSubjectId);
  const [mockQuestionLimit, setMockQuestionLimit] = useState<number>(10);

  // Timed Assessment Runner state (shared for Skill Assessments & Class/Subject Mock Tests)
  const [activeAssessment, setActiveAssessment] = useState<TimedTestSession | null>(null);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [assessmentSubmitted, setAssessmentSubmitted] = useState(false);

  // Mistakes Notebook filter & active recall state
  const [mistakeStatusFilter, setMistakeStatusFilter] = useState<'all' | 'due' | 'reviewed'>('all');
  const [mistakeSourceFilter, setMistakeSourceFilter] = useState<
    'all' | MistakeEntry['source']
  >('all');
  const [revealedMistakeId, setRevealedMistakeId] = useState<string | null>(null);
  const [recallNotice, setRecallNotice] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setProgress(loadProgress());
    window.addEventListener('swayam:storage-updated', sync);
    window.addEventListener('swayam:session-reset', sync);
    return () => {
      window.removeEventListener('swayam:storage-updated', sync);
      window.removeEventListener('swayam:session-reset', sync);
    };
  }, []);

  const switchTab = (tab: TabId) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Timer tick when an assessment is running
  useEffect(() => {
    if (!activeAssessment || assessmentSubmitted) return;
    if (secondsLeft <= 0) {
      finalizeAssessment();
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeAssessment?.id, assessmentSubmitted, secondsLeft]);

  const mockSubjects = useMemo(() => getSubjectsForLevel(mockLevel), [mockLevel]);
  const activeMockSubject = useMemo(
    () => mockSubjects.find((s) => s.id === mockSubjectId) ?? mockSubjects[0],
    [mockSubjects, mockSubjectId]
  );
  const availableMockQuestions = useMemo(
    () =>
      activeMockSubject
        ? getAvailableSubjectMockQuestions({ level: mockLevel, subjectId: activeMockSubject.id })
        : [],
    [mockLevel, activeMockSubject]
  );
  const previewMockTest = useMemo(
    () =>
      activeMockSubject
        ? buildSubjectMockTest({
            level: mockLevel,
            subjectId: activeMockSubject.id,
            maxQuestions: mockQuestionLimit,
          })
        : null,
    [mockLevel, activeMockSubject, mockQuestionLimit]
  );
  const recentMockScores = useMemo(
    () => progress.assessmentScores.filter((s) => s.assessmentId.startsWith('mock-')).slice(0, 4),
    [progress.assessmentScores]
  );

  const handleSelectMockLevel = (nextLevel: ClassLevel) => {
    setMockLevel(nextLevel);
    const nextSubs = getSubjectsForLevel(nextLevel);
    if (!nextSubs.some((s) => s.id === mockSubjectId)) {
      setMockSubjectId(nextSubs[0]?.id ?? '');
    }
  };

  const handleStartMockTest = () => {
    if (!activeMockSubject) return;
    const generated = buildSubjectMockTest({
      level: mockLevel,
      subjectId: activeMockSubject.id,
      maxQuestions: mockQuestionLimit,
    });
    if (!generated) return;
    startAssessment(generated);
  };

  const startAssessment = (assessment: TimedTestSession) => {
    setActiveAssessment(assessment);
    setAssessmentAnswers({});
    setSecondsLeft(assessment.durationMinutes * 60);
    setAssessmentSubmitted(false);
  };

  const finalizeAssessment = () => {
    if (!activeAssessment || assessmentSubmitted) return;
    let score = 0;
    activeAssessment.questions.forEach((q) => {
      const picked = assessmentAnswers[q.id];
      if (picked === q.correctIndex) {
        score += 1;
      } else {
        const mistakeTopic =
          'topicLabel' in q && typeof q.topicLabel === 'string' && q.topicLabel
            ? q.topicLabel
            : activeAssessment.title;
        addMistake({
          source: 'assessment',
          topic: mistakeTopic,
          question: q.question,
          chosenAnswer:
            picked !== undefined
              ? (q.options[picked] ?? t('myLearning.noOption', lang))
              : t('myLearning.timedOut', lang),
          correctAnswer: q.options[q.correctIndex] ?? '',
          explanation: q.explanation,
        });
      }
    });

    const next = recordAssessmentScore({
      assessmentId: activeAssessment.id,
      title: activeAssessment.title,
      score,
      total: activeAssessment.questions.length,
      takenAt: new Date().toISOString(),
    });
    setProgress(next);
    setAssessmentSubmitted(true);
  };

  // Lookup helpers for lessons & courses
  const lessonIndex = useMemo(() => {
    const map = new Map<string, { courseSlug: string; courseTitle: string; lessonTitle: string; moduleTitle: string }>();
    for (const c of COURSES) {
      for (const m of c.modules) {
        for (const l of m.lessons) {
          map.set(l.id, {
            courseSlug: c.slug,
            courseTitle: c.title,
            lessonTitle: l.title,
            moduleTitle: m.title,
          });
        }
      }
    }
    return map;
  }, []);

  const enrolledCourses = useMemo(() => {
    return progress.enrolledCourseSlugs
      .map((slug) => getCourseBySlug(slug))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [progress.enrolledCourseSlugs]);

  const bookmarkedCourses = useMemo(() => {
    return progress.lessonBookmarks
      .filter((b) => b.startsWith('course:'))
      .map((b) => getCourseBySlug(b.replace('course:', '')))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [progress.lessonBookmarks]);

  const bookmarkedLessons = useMemo(() => {
    return progress.lessonBookmarks
      .filter((b) => !b.startsWith('course:'))
      .map((id) => ({ id, info: lessonIndex.get(id) }))
      .filter((item): item is { id: string; info: NonNullable<typeof item.info> } => Boolean(item.info));
  }, [progress.lessonBookmarks, lessonIndex]);

  const savedNotes = useMemo(() => {
    return Object.entries(progress.lessonNotes).map(([lessonId, note]) => ({
      lessonId,
      note,
      info: lessonIndex.get(lessonId),
    }));
  }, [progress.lessonNotes, lessonIndex]);

  const chapterQuizEntries = useMemo(() => {
    return Object.entries(progress.chapterQuizScores).map(([chapterId, result]) => ({
      chapterId,
      result,
      chapter: findChapterById(chapterId),
    }));
  }, [progress.chapterQuizScores]);

  const dueMistakes = useMemo(() => getDueMistakes(progress.mistakes), [progress.mistakes]);
  const dueMistakesCount = dueMistakes.length;
  const activeDueCard = dueMistakes[0];
  const recallRevealed = activeDueCard ? revealedMistakeId === activeDueCard.id : false;

  const nextScheduledDays = useMemo(() => {
    const scheduled = progress.mistakes
      .filter((m) => !isMistakeDue(m))
      .map((m) => daysUntilNextReview(m))
      .filter((d) => d > 0);
    return scheduled.length > 0 ? Math.min(...scheduled) : null;
  }, [progress.mistakes]);

  const filteredMistakes = useMemo(() => {
    return progress.mistakes.filter((m) => {
      const due = isMistakeDue(m);
      if (mistakeStatusFilter === 'due' && !due) return false;
      if (mistakeStatusFilter === 'reviewed' && due) return false;
      if (mistakeSourceFilter !== 'all' && m.source !== mistakeSourceFilter) return false;
      return true;
    });
  }, [progress.mistakes, mistakeStatusFilter, mistakeSourceFilter]);

  const handleRecallGrade = (outcome: 'got-it' | 'missed-it') => {
    if (!activeDueCard) return;
    const currentBox = normalizeMistakeEntry(activeDueCard).box;
    const next = reviewMistakeRecall(activeDueCard.id, outcome);
    setProgress(next);
    setRevealedMistakeId(null);
    if (outcome === 'got-it') {
      const nextBox = Math.min(LEITNER_MAX_BOX, currentBox + 1);
      const days = getLeitnerIntervalDays(nextBox);
      setRecallNotice(t('myLearning.recallMovedToast', lang, { box: nextBox, days }));
    } else {
      setRecallNotice(t('myLearning.recallMissedToast', lang));
    }
  };

  return (
    <div className="container-x py-8 space-y-6">
      <header className="space-y-3">
        <span className="kicker">{t('myLearning.kicker', lang)}</span>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="section-title">{t('myLearning.title', lang)}</h1>
            <p className="type-lede mt-1">{t('myLearning.subtitle', lang)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/courses" className="btn-ghost">
              {t('myLearning.browseCourses', lang)}
            </Link>
            <Link to="/my-class" className="btn-primary">
              <GraduationCap className="w-4 h-4" /> {t('myLearning.classPortal', lang)}
            </Link>
          </div>
        </div>
      </header>

      {/* Summary Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="panel p-4 space-y-1">
          <span className="datum">{t('myLearning.stat.coursesStarted', lang)}</span>
          <p className="stat-figure">{enrolledCourses.length}</p>
        </div>
        <div className="panel p-4 space-y-1">
          <span className="datum">{t('myLearning.stat.lessonsDone', lang)}</span>
          <p className="stat-figure">{progress.completedLessonIds.length}</p>
        </div>
        <div className="panel p-4 space-y-1">
          <span className="datum">{t('myLearning.stat.dailyStreak', lang)}</span>
          <p className="stat-figure flex items-center gap-1.5">
            {progress.dailyStreak.count}
            <Flame className="w-6 h-6 text-[var(--color-saffron-500)]" />
          </p>
        </div>
        <div className="panel p-4 space-y-1">
          <span className="datum">{t('myLearning.stat.badges', lang)}</span>
          <p className="stat-figure">{progress.badges.length}</p>
        </div>
        <div className="panel p-4 space-y-1 col-span-2 sm:col-span-1">
          <span className="datum">{t('myLearning.stat.mistakesDue', lang)}</span>
          <p className="stat-figure text-[var(--color-saffron-600)]">{dueMistakesCount}</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('myLearning.sectionsAria', lang)}>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'courses'}
          onClick={() => switchTab('courses')}
          className="filter-pill"
        >
          <PlayCircle className="w-4 h-4" />{' '}
          {t('myLearning.tab.courses', lang, { count: enrolledCourses.length })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'notes'}
          onClick={() => switchTab('notes')}
          className="filter-pill"
        >
          <Bookmark className="w-4 h-4" />{' '}
          {t('myLearning.tab.notes', lang, {
            count: bookmarkedLessons.length + bookmarkedCourses.length + savedNotes.length,
          })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'class'}
          onClick={() => switchTab('class')}
          className="filter-pill"
        >
          <Award className="w-4 h-4" />{' '}
          {t('myLearning.tab.class', lang, { count: progress.badges.length })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'assessments'}
          onClick={() => switchTab('assessments')}
          className="filter-pill"
        >
          <ClipboardCheck className="w-4 h-4" />{' '}
          {t('myLearning.tab.assessments', lang, { count: SKILL_ASSESSMENTS.length })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'mistakes'}
          onClick={() => switchTab('mistakes')}
          className="filter-pill"
        >
          <AlertCircle className="w-4 h-4" />{' '}
          {t('myLearning.tab.mistakes', lang, { count: progress.mistakes.length })}
        </button>
      </div>

      {/* TAB 1: Enrolled Courses */}
      {activeTab === 'courses' && (
        <section className="space-y-4">
          {enrolledCourses.length === 0 ? (
            <div className="panel p-8 text-center space-y-3">
              <BookOpen className="w-8 h-8 mx-auto text-[var(--color-saffron-500)]" />
              <h2 className="type-md">{t('myLearning.noCoursesTitle', lang)}</h2>
              <p className="text-sm text-[var(--color-ink-mute)]">
                {t('myLearning.noCoursesDesc', lang)}
              </p>
              <Link to="/courses" className="btn-primary">
                {t('myLearning.explore40', lang)}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enrolledCourses.map((course) => {
                const allLessons = course.modules.flatMap((m) => m.lessons);
                const doneCount = allLessons.filter((l) =>
                  progress.completedLessonIds.includes(l.id)
                ).length;
                const pct = allLessons.length > 0 ? Math.round((doneCount / allLessons.length) * 100) : 0;

                return (
                  <article key={course.slug} className="panel p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="chip">{course.category}</span>
                        <h2 className="font-display text-xl font-semibold mt-2">
                          <Link to={`/courses/${course.slug}`} className="hover:underline">
                            {course.title}
                          </Link>
                        </h2>
                        <p className="text-xs text-[var(--color-ink-mute)] mt-0.5">
                          {course.provider} · {course.duration}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setProgress(unenrollCourse(course.slug))}
                        aria-label={t('myLearning.removeStartedAria', lang, { title: course.title })}
                        className="p-1.5 rounded-lg hover:bg-[var(--color-paper-dim)] text-[var(--color-ink-mute)]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span>
                          {t('myLearning.lessonsCompleted', lang, {
                            done: doneCount,
                            total: allLessons.length,
                          })}
                        </span>
                        <span className="font-semibold text-[var(--color-emeraldx-500)]">{pct}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[var(--color-paper-deep)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--color-emeraldx-500)] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <Link to={`/courses/${course.slug}`} className="btn-text text-xs">
                        {t('myLearning.courseDetails', lang)}
                      </Link>
                      <Link to={`/learn/${course.slug}`} className="btn-primary py-2 px-4 text-xs">
                        <PlayCircle className="w-3.5 h-3.5" />
                        {pct === 100
                          ? t('myLearning.reviewCourse', lang)
                          : t('myLearning.resumeLearning', lang)}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Bookmarks & Personal Notes */}
      {activeTab === 'notes' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bookmarks */}
          <div className="panel p-5 space-y-4">
            <h2 className="type-md flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-[var(--color-saffron-500)]" />
              {t('myLearning.bookmarkedHeading', lang)}
            </h2>
            {bookmarkedLessons.length === 0 && bookmarkedCourses.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-mute)]">
                {t('myLearning.noBookmarks', lang)}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {bookmarkedCourses.map((c) => (
                  <li
                    key={`bm-c-${c.slug}`}
                    className="tonal p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="sticker me-2">{t('myLearning.courseTag', lang)}</span>
                      <Link to={`/courses/${c.slug}`} className="text-sm font-semibold hover:underline">
                        {c.title}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProgress(toggleLessonBookmark(`course:${c.slug}`))}
                      aria-label={t('myLearning.removeBookmarkAria', lang, { title: c.title })}
                      className="btn-ghost py-1 px-2.5 text-xs"
                    >
                      {t('common.remove', lang)}
                    </button>
                  </li>
                ))}
                {bookmarkedLessons.map(({ id, info }) => (
                  <li key={id} className="tonal p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/learn/${info.courseSlug}?lesson=${encodeURIComponent(id)}`}
                        className="text-sm font-semibold hover:underline block truncate"
                      >
                        {info.lessonTitle}
                      </Link>
                      <span className="text-xs text-[var(--color-ink-mute)] block truncate">
                        {info.courseTitle} · {info.moduleTitle}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProgress(toggleLessonBookmark(id))}
                      className="btn-ghost py-1 px-2.5 text-xs shrink-0"
                    >
                      {t('common.remove', lang)}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Personal Notes */}
          <div className="panel p-5 space-y-4">
            <h2 className="type-md flex items-center gap-2">
              <FileText className="w-5 h-5 text-[var(--color-indigo)]" />
              {t('myLearning.savedNotesHeading', lang)}
            </h2>
            {savedNotes.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-mute)]">
                {t('myLearning.noNotes', lang)}
              </p>
            ) : (
              <ul className="space-y-3">
                {savedNotes.map(({ lessonId, note, info }) => (
                  <li key={lessonId} className="tonal p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">
                        {info ? info.lessonTitle : lessonId}
                      </span>
                      {info && (
                        <Link
                          to={`/learn/${info.courseSlug}?lesson=${encodeURIComponent(lessonId)}`}
                          className="btn-text text-xs py-0"
                        >
                          {t('myLearning.openLessonArrow', lang)}
                        </Link>
                      )}
                    </div>
                    {info && (
                      <p className="text-xs text-[var(--color-ink-mute)]">
                        {info.courseTitle} · {info.moduleTitle}
                      </p>
                    )}
                    <p className="text-sm text-[var(--color-ink-soft)] whitespace-pre-wrap bg-[var(--color-paper-light)] p-2.5 rounded-lg border border-[var(--color-ink-line)]">
                      {note}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: Class 8-12 Quiz Scores & Badges */}
      {activeTab === 'class' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="panel p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="type-md flex items-center gap-2">
                <Award className="w-5 h-5 text-[var(--color-marigold)]" />
                {t('myLearning.earnedBadges', lang)}
              </h2>
              <span className="chip-accent">
                <Flame className="w-3.5 h-3.5" />{' '}
                {t('myLearning.dayStreakCount', lang, { count: progress.dailyStreak.count })}
              </span>
            </div>

            {progress.badges.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-mute)]">
                {t('myLearning.noBadges', lang)}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {progress.badges.map((badge) => (
                  <div key={badge.id} className="tonal p-3.5 space-y-1 border border-[var(--color-ink-line)]">
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      <CheckCircle2 className="w-4 h-4 text-[var(--color-emeraldx-500)]" />
                      {badge.title}
                    </div>
                    <p className="text-xs text-[var(--color-ink-soft)]">{badge.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="type-md flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[var(--color-saffron-500)]" />
                {t('myLearning.classScoresHeading', lang)}
              </h2>
              <Link to="/my-class" className="btn-text text-xs">
                {t('myLearning.openClassPortalArrow', lang)}
              </Link>
            </div>

            {chapterQuizEntries.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-mute)]">
                {t('myLearning.noClassQuizzes', lang)}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {chapterQuizEntries.map(({ chapterId, result, chapter }) => {
                  const pct = result.total > 0 ? Math.round((result.best / result.total) * 100) : 0;
                  const passed = pct >= 60;
                  return (
                    <li key={chapterId} className="tonal p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {chapter
                            ? `${t('common.classLabel', lang)} ${chapter.level} ${chapter.subject}: ${chapter.title}`
                            : chapterId}
                        </p>
                        <p className="text-xs text-[var(--color-ink-mute)]">
                          {t('myLearning.bestScorePct', lang, {
                            best: result.best,
                            total: result.total,
                            pct,
                          })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={passed ? 'sticker' : 'chip'}>
                          {passed ? t('myLearning.passed', lang) : t('myLearning.practice', lang)}
                        </span>
                        <Link
                          to={`/sarthi?chapter=${encodeURIComponent(chapterId)}`}
                          className="btn-ghost py-1 px-2.5 text-xs"
                        >
                          {t('common.askSarthi', lang)}
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* TAB 4: Timed Skill Assessments */}
      {activeTab === 'assessments' && (
        <section className="space-y-5">
          {activeAssessment ? (
            <div className="panel p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-ink-line)] pb-4">
                <div>
                  <span className="chip-accent">{activeAssessment.category}</span>
                  <h2 className="type-lg mt-1">{activeAssessment.title}</h2>
                </div>
                <div className="flex items-center gap-3">
                  <span className="chip text-sm font-mono font-semibold">
                    <Timer className="w-4 h-4 text-[var(--color-saffron-500)]" />
                    {formatTimer(secondsLeft)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveAssessment(null)}
                    className="btn-ghost py-1.5 px-3 text-xs"
                  >
                    {t('myLearning.exitTest', lang)}
                  </button>
                </div>
              </div>

              <div className="space-y-5">
                {activeAssessment.questions.map((q, qIdx) => {
                  const chosen = assessmentAnswers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="space-y-2.5 pb-4 border-b border-[var(--color-ink-line)] last:border-b-0 last:pb-0"
                    >
                      <p className="text-sm font-semibold">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const selected = chosen === oIdx;
                          const isRight = oIdx === q.correctIndex;
                          let cls = 'border-[var(--color-ink-line)] hover:border-[var(--color-saffron-300)]';
                          if (assessmentSubmitted) {
                            if (isRight) {
                              cls = 'border-[var(--color-emeraldx-500)] bg-[var(--color-emeraldx-500)]/10 font-medium';
                            } else if (selected) {
                              cls = 'border-[var(--color-danger)] bg-[var(--color-saffron-50)]';
                            }
                          } else if (selected) {
                            cls = 'border-[var(--color-saffron-500)] bg-[var(--color-saffron-50)] font-medium';
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={assessmentSubmitted}
                              onClick={() =>
                                setAssessmentAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                              }
                              className={`text-start p-3 rounded-xl border text-xs sm:text-sm transition ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {assessmentSubmitted && (
                        <p className="text-xs text-[var(--color-ink-soft)] bg-[var(--color-paper-dim)] p-2.5 rounded-lg">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {!assessmentSubmitted ? (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-[var(--color-ink-mute)]">
                    {t('myLearning.answeredProgress', lang, {
                      answered: Object.keys(assessmentAnswers).length,
                      total: activeAssessment.questions.length,
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={finalizeAssessment}
                    className="btn-primary"
                  >
                    {t('myLearning.submitTimed', lang)}
                  </button>
                </div>
              ) : (
                <div className="tonal p-4 flex flex-wrap items-center justify-between gap-3">
                  {(() => {
                    const correctCount = activeAssessment.questions.filter(
                      (q) => assessmentAnswers[q.id] === q.correctIndex
                    ).length;
                    const total = activeAssessment.questions.length;
                    const pct = Math.round((correctCount / total) * 100);
                    const passed = pct >= ASSESSMENT_PASS_PERCENT;
                    return (
                      <div>
                        <p className="text-base font-semibold">
                          {t('myLearning.assessmentScore', lang, {
                            score: correctCount,
                            total,
                            pct,
                            status: passed
                              ? t('myLearning.passedExcl', lang)
                              : t('myLearning.keepPractising', lang),
                          })}
                        </p>
                        <p className="text-xs text-[var(--color-ink-soft)]">
                          {t('myLearning.wrongSavedAuto', lang)}
                        </p>
                      </div>
                    );
                  })()}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startAssessment(activeAssessment)}
                      className="btn-ghost py-2 px-3 text-xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> {t('myLearning.retake', lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveAssessment(null);
                        switchTab('mistakes');
                      }}
                      className="btn-primary py-2 px-3 text-xs"
                    >
                      {t('myLearning.openMistakesArrow', lang)}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Timed Class 8-12 Subject Mock Tests */}
              <div className="panel p-5 space-y-4 border-s-4 border-s-[var(--color-saffron-500)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="type-md flex items-center gap-2">
                      <Timer className="w-5 h-5 text-[var(--color-saffron-500)]" />
                      {t('myLearning.mock.title', lang)}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--color-ink-soft)] mt-1">
                      {t('myLearning.mock.desc', lang)}
                    </p>
                  </div>
                  <Link
                    to={`/my-class?level=${mockLevel}`}
                    className="btn-text !py-0 text-xs shrink-0"
                  >
                    {t('myLearning.openClassPortalArrow', lang)}
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <div>
                    <label
                      htmlFor="mock-class-select"
                      className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1"
                    >
                      {t('myLearning.mock.classAria', lang)}
                    </label>
                    <select
                      id="mock-class-select"
                      value={mockLevel}
                      onChange={(e) => handleSelectMockLevel(Number(e.target.value) as ClassLevel)}
                      aria-label={t('myLearning.mock.classAria', lang)}
                      className="input py-2 text-sm"
                    >
                      {CLASS_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {t('common.classLabel', lang)} {lvl}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="mock-subject-select"
                      className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1"
                    >
                      {t('myLearning.mock.subjectAria', lang)}
                    </label>
                    <select
                      id="mock-subject-select"
                      value={activeMockSubject?.id ?? ''}
                      onChange={(e) => setMockSubjectId(e.target.value)}
                      aria-label={t('myLearning.mock.subjectAria', lang)}
                      className="input py-2 text-sm"
                    >
                      {mockSubjects.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="mock-count-select"
                      className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1"
                    >
                      {t('myLearning.mock.countLabel', lang)}
                    </label>
                    <select
                      id="mock-count-select"
                      value={mockQuestionLimit}
                      onChange={(e) => setMockQuestionLimit(Number(e.target.value))}
                      className="input py-2 text-sm"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={15}>15</option>
                      <option value={0}>
                        {t('myLearning.mock.allOption', lang, {
                          count: availableMockQuestions.length,
                        })}
                      </option>
                    </select>
                  </div>
                </div>

                {previewMockTest ? (
                  <div className="tonal p-3.5 rounded-xl flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm font-medium text-[var(--color-ink)]">
                      {t('myLearning.mock.readySummary', lang, {
                        picked: previewMockTest.questions.length,
                        total: availableMockQuestions.length,
                        mins: previewMockTest.durationMinutes,
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={handleStartMockTest}
                      className="btn-primary py-2 px-4 text-xs"
                    >
                      <Timer className="w-4 h-4" />
                      {t('myLearning.mock.startBtn', lang)}
                    </button>
                  </div>
                ) : (
                  <div className="tonal p-3.5 rounded-xl text-xs text-[var(--color-ink-soft)]">
                    {t('myLearning.mock.noneAvailable', lang, {
                      level: mockLevel,
                      subject: activeMockSubject?.name ?? '',
                    })}
                  </div>
                )}

                {recentMockScores.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="datum">{t('myLearning.mock.recentScores', lang)}</span>
                    <div className="flex flex-wrap gap-2">
                      {recentMockScores.map((s) => (
                        <span key={`${s.assessmentId}-${s.takenAt}`} className="chip text-xs">
                          {s.title}: {s.score}/{s.total} (
                          {s.total > 0 ? Math.round((s.score / s.total) * 100) : 0}%)
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SKILL_ASSESSMENTS.map((assess) => {
                const attempts = progress.assessmentScores.filter(
                  (a) => a.assessmentId === assess.id
                );
                const best = attempts.reduce(
                  (max, a) => Math.max(max, Math.round((a.score / a.total) * 100)),
                  0
                );

                return (
                  <article key={assess.id} className="panel p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="chip-accent">{assess.category}</span>
                        <span className="chip">
                          <Clock className="w-3 h-3" />{' '}
                          {t('myLearning.minQs', lang, {
                            min: assess.durationMinutes,
                            qs: assess.questions.length,
                          })}
                        </span>
                      </div>
                      <h2 className="font-display text-xl font-semibold">{assess.title}</h2>
                      <p className="text-sm text-[var(--color-ink-soft)]">{assess.description}</p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--color-ink-line)]">
                      <span className="text-xs text-[var(--color-ink-mute)]">
                        {attempts.length > 0
                          ? attempts.length === 1
                            ? t('myLearning.bestAttemptsSingular', lang, { best })
                            : t('myLearning.bestAttemptsPlural', lang, {
                                best,
                                count: attempts.length,
                              })
                          : t('myLearning.passMark', lang, { pct: ASSESSMENT_PASS_PERCENT })}
                      </span>
                      <button
                        type="button"
                        onClick={() => startAssessment(assess)}
                        className="btn-primary py-2 px-4 text-xs"
                      >
                        {t('myLearning.startTimedTest', lang)}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 5: Mistakes Notebook */}
      {activeTab === 'mistakes' && (
        <section className="space-y-4">
          {/* Due Today — Recall Practice */}
          {progress.mistakes.length > 0 && (
            <div className="panel p-5 sm:p-6 space-y-4 border-2 border-[var(--color-saffron-300)]/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="type-md">{t('myLearning.dueSectionTitle', lang)}</h2>
                  <p className="text-xs text-[var(--color-ink-soft)] mt-0.5">
                    {t('myLearning.dueSectionDesc', lang)}
                  </p>
                </div>
                <span className={dueMistakes.length > 0 ? 'chip-accent' : 'sticker'}>
                  {dueMistakes.length > 0
                    ? t('myLearning.dueRemainingBadge', lang, { count: dueMistakes.length })
                    : t('myLearning.caughtUpTitle', lang)}
                </span>
              </div>

              {recallNotice && (
                <p className="text-xs rounded-xl border border-[var(--color-emeraldx-500)]/40 bg-[var(--color-emeraldx-500)]/10 px-3 py-2 text-[var(--color-ink)]">
                  {recallNotice}
                </p>
              )}

              {activeDueCard ? (
                <div className="tonal p-4 sm:p-5 rounded-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="chip-accent">{activeDueCard.topic}</span>
                    <span className="chip">{getSpacedRepetitionLabel(activeDueCard, lang)}</span>
                  </div>

                  <p className="text-xs text-[var(--color-ink-mute)]">
                    {t('myLearning.recallPromptHint', lang)}
                  </p>
                  <p className="text-base font-semibold text-[var(--color-ink)]">
                    {activeDueCard.question}
                  </p>

                  {!recallRevealed ? (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setRevealedMistakeId(activeDueCard.id);
                          setRecallNotice(null);
                        }}
                        aria-expanded={recallRevealed}
                        className="btn-primary py-2 px-4 text-xs"
                      >
                        <Eye className="w-4 h-4" />
                        {t('myLearning.revealAnswer', lang)}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      <div className="p-3 rounded-lg bg-[var(--color-emeraldx-500)]/10 border border-[var(--color-emeraldx-500)]/40 text-xs sm:text-sm space-y-1">
                        <span className="font-semibold block text-[var(--color-emeraldx-500)]">
                          {t('myLearning.correctAnswer', lang)}
                        </span>
                        <p className="font-medium text-[var(--color-ink)]">
                          {activeDueCard.correctAnswer}
                        </p>
                        {activeDueCard.explanation && (
                          <p className="text-xs text-[var(--color-ink-soft)] pt-1">
                            {activeDueCard.explanation}
                          </p>
                        )}
                      </div>

                      {activeDueCard.chosenAnswer && (
                        <p className="text-xs text-[var(--color-ink-mute)]">
                          <strong>{t('myLearning.yourAnswer', lang)}</strong>{' '}
                          {activeDueCard.chosenAnswer}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleRecallGrade('got-it')}
                          className="btn-primary py-2 px-4 text-xs"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {t('myLearning.gotItBtn', lang, {
                            nextBox: Math.min(LEITNER_MAX_BOX, activeDueCard.box + 1),
                          })}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRecallGrade('missed-it')}
                          className="btn-ghost py-2 px-4 text-xs border-[var(--color-danger)]/40 text-[var(--color-danger)]"
                        >
                          <RotateCcw className="w-4 h-4" />
                          {t('myLearning.missedItBtn', lang)}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="tonal p-4 rounded-xl flex items-start gap-3 text-sm">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-[var(--color-emeraldx-500)] mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold text-[var(--color-ink)]">
                      {t('myLearning.caughtUpTitle', lang)}
                    </p>
                    <p className="text-xs text-[var(--color-ink-soft)]">
                      {t('myLearning.caughtUpDesc', lang)}
                      {nextScheduledDays !== null &&
                        ` ${t('myLearning.caughtUpNextIn', lang, { days: nextScheduledDays })}`}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="panel p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'due', 'reviewed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setMistakeStatusFilter(status)}
                  aria-pressed={mistakeStatusFilter === status}
                  className="filter-pill"
                >
                  {status === 'all'
                    ? t('myLearning.mistakesAll', lang, { count: progress.mistakes.length })
                    : status === 'due'
                      ? t('myLearning.mistakesDue', lang, { count: dueMistakesCount })
                      : t('myLearning.mistakesReviewed', lang, {
                          count: progress.mistakes.length - dueMistakesCount,
                        })}
                </button>
              ))}
            </div>

            <select
              value={mistakeSourceFilter}
              onChange={(e) => setMistakeSourceFilter(e.target.value as typeof mistakeSourceFilter)}
              aria-label={t('myLearning.filterSourceAria', lang)}
              className="input w-auto py-1.5 text-xs"
            >
              <option value="all">{t('myLearning.source.all', lang)}</option>
              <option value="assessment">{t('myLearning.source.assessment', lang)}</option>
              <option value="chapter-quiz">{t('myLearning.source.chapterQuiz', lang)}</option>
              <option value="daily-question">{t('myLearning.source.dailyQuestion', lang)}</option>
              <option value="practice">{t('myLearning.source.practice', lang)}</option>
            </select>
          </div>

          {filteredMistakes.length === 0 ? (
            <div className="panel p-8 text-center space-y-3">
              <Sparkles className="w-8 h-8 mx-auto text-[var(--color-emeraldx-500)]" />
              <h2 className="type-md">{t('myLearning.noMistakesTitle', lang)}</h2>
              <p className="text-sm text-[var(--color-ink-mute)]">
                {t('myLearning.noMistakesDesc', lang)}
              </p>
              <button
                type="button"
                onClick={() => switchTab('assessments')}
                className="btn-primary"
              >
                {t('myLearning.tryAssessment', lang)}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMistakes.map((m) => (
                <article key={m.id} className="panel p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="chip-accent">{m.topic}</span>
                      <span className="chip">{getSpacedRepetitionLabel(m, lang)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setProgress(toggleMistakeReviewed(m.id))}
                        className={m.reviewed ? 'btn-dark py-1.5 px-3 text-xs' : 'btn-primary py-1.5 px-3 text-xs'}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {m.reviewed
                          ? t('myLearning.reviewed', lang)
                          : t('myLearning.markReviewed', lang)}
                      </button>
                      <button
                        type="button"
                        onClick={() => setProgress(deleteMistake(m.id))}
                        aria-label={t('myLearning.deleteMistakeAria', lang)}
                        className="btn-ghost py-1.5 px-2.5 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base font-semibold">{m.question}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-[var(--color-saffron-50)] border border-[var(--color-saffron-200)]">
                      <span className="font-semibold block text-[var(--color-saffron-700)]">
                        {t('myLearning.yourAnswer', lang)}
                      </span>
                      {m.chosenAnswer}
                    </div>
                    <div className="p-2.5 rounded-lg bg-[var(--color-emeraldx-500)]/10 border border-[var(--color-emeraldx-500)]/40">
                      <span className="font-semibold block text-[var(--color-emeraldx-500)]">
                        {t('myLearning.correctAnswer', lang)}
                      </span>
                      {m.correctAnswer}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-soft)]">
                    <span>{m.explanation}</span>
                    <Link to="/sarthi" className="btn-text text-xs py-0 shrink-0">
                      {t('myLearning.askSarthiThis', lang)}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
