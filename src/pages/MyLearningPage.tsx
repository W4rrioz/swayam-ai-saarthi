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
import { findChapterById } from '../data/classData';
import { COURSES, getCourseBySlug } from '../data/courses';
import {
  addMistake,
  deleteMistake,
  loadProgress,
  recordAssessmentScore,
  toggleLessonBookmark,
  toggleMistakeReviewed,
  unenrollCourse,
} from '../lib/storage';
import type { LearningProgress, MistakeEntry, SkillAssessment } from '../types/app';

type TabId = 'courses' | 'notes' | 'class' | 'assessments' | 'mistakes';

function getSpacedRepetitionLabel(mistake: MistakeEntry): string {
  const createdMs = new Date(mistake.createdAt).getTime();
  const ageDays = Number.isFinite(createdMs)
    ? Math.max(0, Math.floor((Date.now() - createdMs) / 86_400_000))
    : 0;

  if (!mistake.reviewed) {
    return ageDays >= 1 ? `Due now · Box 1 (1d interval)` : `Due today · Box 1 (1d interval)`;
  }
  if (ageDays < 3) return 'Box 2 · Revisit in 3 days';
  if (ageDays < 7) return 'Box 3 · Revisit in 7 days';
  return 'Box 4 · Mastered (21d interval)';
}

function formatTimer(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MyLearningPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabId) || 'courses';
  const [activeTab, setActiveTab] = useState<TabId>(
    ['courses', 'notes', 'class', 'assessments', 'mistakes'].includes(initialTab)
      ? initialTab
      : 'courses'
  );

  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());

  // Timed Assessment Runner state
  const [activeAssessment, setActiveAssessment] = useState<SkillAssessment | null>(null);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [assessmentSubmitted, setAssessmentSubmitted] = useState(false);

  // Mistakes Notebook filter state
  const [mistakeStatusFilter, setMistakeStatusFilter] = useState<'all' | 'due' | 'reviewed'>('all');
  const [mistakeSourceFilter, setMistakeSourceFilter] = useState<
    'all' | MistakeEntry['source']
  >('all');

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

  const startAssessment = (assessment: SkillAssessment) => {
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
        addMistake({
          source: 'assessment',
          topic: activeAssessment.title,
          question: q.question,
          chosenAnswer:
            picked !== undefined ? (q.options[picked] ?? 'No option') : 'Timed out / Unanswered',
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

  const filteredMistakes = useMemo(() => {
    return progress.mistakes.filter((m) => {
      if (mistakeStatusFilter === 'due' && m.reviewed) return false;
      if (mistakeStatusFilter === 'reviewed' && !m.reviewed) return false;
      if (mistakeSourceFilter !== 'all' && m.source !== mistakeSourceFilter) return false;
      return true;
    });
  }, [progress.mistakes, mistakeStatusFilter, mistakeSourceFilter]);

  const dueMistakesCount = progress.mistakes.filter((m) => !m.reviewed).length;

  return (
    <div className="container-x py-8 space-y-6">
      <header className="space-y-3">
        <span className="kicker">Saved Locally on This Device</span>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="section-title">My Learning Hub</h1>
            <p className="type-lede mt-1">
              Track enrolled courses, personal notes, Class 8–12 badges, timed skill assessments, and your spaced-repetition Mistakes Notebook.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/courses" className="btn-ghost">
              Browse Courses
            </Link>
            <Link to="/my-class" className="btn-primary">
              <GraduationCap className="w-4 h-4" /> Class 8–12 Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Summary Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="panel p-4 space-y-1">
          <span className="datum">Courses Started</span>
          <p className="stat-figure">{enrolledCourses.length}</p>
        </div>
        <div className="panel p-4 space-y-1">
          <span className="datum">Lessons Done</span>
          <p className="stat-figure">{progress.completedLessonIds.length}</p>
        </div>
        <div className="panel p-4 space-y-1">
          <span className="datum">Daily Streak</span>
          <p className="stat-figure flex items-center gap-1.5">
            {progress.dailyStreak.count}
            <Flame className="w-6 h-6 text-[var(--color-saffron-500)]" />
          </p>
        </div>
        <div className="panel p-4 space-y-1">
          <span className="datum">Badges</span>
          <p className="stat-figure">{progress.badges.length}</p>
        </div>
        <div className="panel p-4 space-y-1 col-span-2 sm:col-span-1">
          <span className="datum">Mistakes Due</span>
          <p className="stat-figure text-[var(--color-saffron-600)]">{dueMistakesCount}</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="My Learning sections">
        <button
          type="button"
          role="tab"
          aria-pressed={activeTab === 'courses'}
          onClick={() => switchTab('courses')}
          className="filter-pill"
        >
          <PlayCircle className="w-4 h-4" /> Courses ({enrolledCourses.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-pressed={activeTab === 'notes'}
          onClick={() => switchTab('notes')}
          className="filter-pill"
        >
          <Bookmark className="w-4 h-4" /> Bookmarks & Notes ({bookmarkedLessons.length + bookmarkedCourses.length + savedNotes.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-pressed={activeTab === 'class'}
          onClick={() => switchTab('class')}
          className="filter-pill"
        >
          <Award className="w-4 h-4" /> Class 8–12 & Badges ({progress.badges.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-pressed={activeTab === 'assessments'}
          onClick={() => switchTab('assessments')}
          className="filter-pill"
        >
          <ClipboardCheck className="w-4 h-4" /> Skill Assessments ({SKILL_ASSESSMENTS.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-pressed={activeTab === 'mistakes'}
          onClick={() => switchTab('mistakes')}
          className="filter-pill"
        >
          <AlertCircle className="w-4 h-4" /> Mistakes Notebook ({progress.mistakes.length})
        </button>
      </div>

      {/* TAB 1: Enrolled Courses */}
      {activeTab === 'courses' && (
        <section className="space-y-4">
          {enrolledCourses.length === 0 ? (
            <div className="panel p-8 text-center space-y-3">
              <BookOpen className="w-8 h-8 mx-auto text-[var(--color-saffron-500)]" />
              <h2 className="type-md">No courses started yet</h2>
              <p className="text-sm text-[var(--color-ink-mute)]">
                Pick any free or catalog skill course to begin tracking lessons on this device.
              </p>
              <Link to="/courses" className="btn-primary">
                Explore 40 Courses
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
                        aria-label={`Remove ${course.title} from started courses`}
                        className="p-1.5 rounded-lg hover:bg-[var(--color-paper-dim)] text-[var(--color-ink-mute)]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span>
                          {doneCount} of {allLessons.length} lessons completed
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
                        Course Details
                      </Link>
                      <Link to={`/learn/${course.slug}`} className="btn-primary py-2 px-4 text-xs">
                        <PlayCircle className="w-3.5 h-3.5" />
                        {pct === 100 ? 'Review Course' : 'Resume Learning'}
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
              Bookmarked Lessons & Courses
            </h2>
            {bookmarkedLessons.length === 0 && bookmarkedCourses.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-mute)]">
                No bookmarks yet. Tap the bookmark icon on any course card or inside the Course Player.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {bookmarkedCourses.map((c) => (
                  <li
                    key={`bm-c-${c.slug}`}
                    className="tonal p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="sticker mr-2">Course</span>
                      <Link to={`/courses/${c.slug}`} className="text-sm font-semibold hover:underline">
                        {c.title}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProgress(toggleLessonBookmark(`course:${c.slug}`))}
                      aria-label={`Remove bookmark ${c.title}`}
                      className="btn-ghost py-1 px-2.5 text-xs"
                    >
                      Remove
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
                      Remove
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
              Saved Personal Lesson Notes
            </h2>
            {savedNotes.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-mute)]">
                No lesson notes saved yet. Write notes inside any lesson in the Course Player.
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
                          Open lesson →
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
                Earned Badges & Daily Streak
              </h2>
              <span className="chip-accent">
                <Flame className="w-3.5 h-3.5" /> {progress.dailyStreak.count} day streak
              </span>
            </div>

            {progress.badges.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-mute)]">
                Start a course, complete lessons, or pass a Class 8–12 chapter quiz to earn your first badge!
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
                Class 8–12 Chapter Quiz Scores
              </h2>
              <Link to="/my-class" className="btn-text text-xs">
                Open Class Portal →
              </Link>
            </div>

            {chapterQuizEntries.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-mute)]">
                No Class 8–12 chapter quizzes attempted yet. Visit Class 8–12 Portal to test yourself!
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
                            ? `Class ${chapter.level} ${chapter.subject}: ${chapter.title}`
                            : chapterId}
                        </p>
                        <p className="text-xs text-[var(--color-ink-mute)]">
                          Best score: {result.best}/{result.total} ({pct}%)
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={passed ? 'sticker' : 'chip'}>
                          {passed ? 'Passed' : 'Practice'}
                        </span>
                        <Link
                          to={`/sarthi?chapter=${encodeURIComponent(chapterId)}`}
                          className="btn-ghost py-1 px-2.5 text-xs"
                        >
                          Ask Sarthi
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
                    Exit Test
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
                              className={`text-left p-3 rounded-xl border text-xs sm:text-sm transition ${cls}`}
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
                    Answered {Object.keys(assessmentAnswers).length} of{' '}
                    {activeAssessment.questions.length} questions
                  </span>
                  <button
                    type="button"
                    onClick={finalizeAssessment}
                    className="btn-primary"
                  >
                    Submit Timed Assessment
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
                          Score: {correctCount}/{total} ({pct}%) —{' '}
                          {passed ? 'Passed!' : 'Keep Practising'}
                        </p>
                        <p className="text-xs text-[var(--color-ink-soft)]">
                          Any wrong answers were automatically saved to your Mistakes Notebook.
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
                      <RotateCcw className="w-3.5 h-3.5" /> Retake
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveAssessment(null);
                        switchTab('mistakes');
                      }}
                      className="btn-primary py-2 px-3 text-xs"
                    >
                      Open Mistakes Notebook →
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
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
                          <Clock className="w-3 h-3" /> {assess.durationMinutes} min · {assess.questions.length} Qs
                        </span>
                      </div>
                      <h2 className="font-display text-xl font-semibold">{assess.title}</h2>
                      <p className="text-sm text-[var(--color-ink-soft)]">{assess.description}</p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--color-ink-line)]">
                      <span className="text-xs text-[var(--color-ink-mute)]">
                        {attempts.length > 0 ? `Best: ${best}% (${attempts.length} attempt${attempts.length > 1 ? 's' : ''})` : `Pass mark: ${ASSESSMENT_PASS_PERCENT}%`}
                      </span>
                      <button
                        type="button"
                        onClick={() => startAssessment(assess)}
                        className="btn-primary py-2 px-4 text-xs"
                      >
                        Start Timed Test
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: Mistakes Notebook */}
      {activeTab === 'mistakes' && (
        <section className="space-y-4">
          <div className="panel p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'due', 'reviewed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setMistakeStatusFilter(status)}
                  aria-pressed={mistakeStatusFilter === status}
                  className="filter-pill capitalize"
                >
                  {status === 'all'
                    ? `All (${progress.mistakes.length})`
                    : status === 'due'
                      ? `Due (${dueMistakesCount})`
                      : `Reviewed (${progress.mistakes.length - dueMistakesCount})`}
                </button>
              ))}
            </div>

            <select
              value={mistakeSourceFilter}
              onChange={(e) => setMistakeSourceFilter(e.target.value as typeof mistakeSourceFilter)}
              aria-label="Filter mistakes by source"
              className="input w-auto py-1.5 text-xs"
            >
              <option value="all">All Sources</option>
              <option value="assessment">Skill Assessments</option>
              <option value="chapter-quiz">Class 8–12 Quizzes</option>
              <option value="daily-question">Daily Questions</option>
              <option value="practice">Practice</option>
            </select>
          </div>

          {filteredMistakes.length === 0 ? (
            <div className="panel p-8 text-center space-y-3">
              <Sparkles className="w-8 h-8 mx-auto text-[var(--color-emeraldx-500)]" />
              <h2 className="type-md">Your Mistakes Notebook is clear</h2>
              <p className="text-sm text-[var(--color-ink-mute)]">
                Wrong answers from Timed Skill Assessments, Class 8–12 chapter quizzes, and Daily Questions appear here automatically with spaced-repetition intervals.
              </p>
              <button
                type="button"
                onClick={() => switchTab('assessments')}
                className="btn-primary"
              >
                Try a Skill Assessment
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMistakes.map((m) => (
                <article key={m.id} className="panel p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="chip-accent">{m.topic}</span>
                      <span className="chip">{getSpacedRepetitionLabel(m)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setProgress(toggleMistakeReviewed(m.id))}
                        className={m.reviewed ? 'btn-dark py-1.5 px-3 text-xs' : 'btn-primary py-1.5 px-3 text-xs'}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {m.reviewed ? 'Reviewed' : 'Mark Reviewed'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setProgress(deleteMistake(m.id))}
                        aria-label="Delete mistake"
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
                        Your Answer:
                      </span>
                      {m.chosenAnswer}
                    </div>
                    <div className="p-2.5 rounded-lg bg-[var(--color-emeraldx-500)]/10 border border-[var(--color-emeraldx-500)]/40">
                      <span className="font-semibold block text-[var(--color-emeraldx-500)]">
                        Correct Answer:
                      </span>
                      {m.correctAnswer}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-soft)]">
                    <span>{m.explanation}</span>
                    <Link to="/sarthi" className="btn-text text-xs py-0 shrink-0">
                      Ask Sarthi about this →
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
