import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Bot,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  FileText,
  HelpCircle,
  Loader2,
  Menu,
  Mic,
  MicOff,
  PlayCircle,
  Save,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import AiDisclaimer from '../components/AiDisclaimer';
import AiErrorBanner from '../components/AiErrorBanner';
import AiFeedbackButtons from '../components/AiFeedbackButtons';
import SarthiChalkboard from '../components/SarthiChalkboard';
import SupportCard from '../components/SupportCard';
import YoutubeFallbackLink from '../components/YoutubeFallbackLink';
import { getCourseBySlug, getCourseMeta } from '../data/courses';
import {
  AiError,
  askSarthiChat,
  checkServerAiAvailable,
  getFriendlyAiErrorMessage,
  isAiError,
  isLiveAiAvailable,
} from '../lib/ai';
import { buildSupportMessage, detectCrisis } from '../../shared/safety';
import { t } from '../lib/i18n';
import { getYoutubeEmbedUrl, isYoutubeIdBlocked } from '../lib/youtube';
import {
  enrollCourse,
  loadPreferences,
  loadProgress,
  saveLessonNote,
  toggleLessonBookmark,
  toggleLessonComplete,
} from '../lib/storage';
import {
  isSttSupported,
  isTtsSupported,
  speakText,
  startListening,
  stopSpeaking,
} from '../lib/voice';
import type {
  BlackboardSolution,
  Course,
  CourseLesson,
  CourseModule,
  LanguageCode,
  LearningProgress,
  SarthiChatMessage,
} from '../types/app';

interface FlatLesson {
  module: CourseModule;
  moduleIndex: number;
  lesson: CourseLesson;
  flatIndex: number;
}

interface LessonAiTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  board?: BlackboardSolution;
  usedFallback?: boolean;
  timestamp: string;
}

function renderFormattedText(text: string) {
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {text.split('\n').map((line, lineIdx) => {
        if (!line.trim()) return <div key={lineIdx} className="h-1" />;
        const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((seg, i) => {
          if (seg.startsWith('**') && seg.endsWith('**')) {
            return (
              <strong key={i} className="font-semibold text-[var(--color-ink)]">
                {seg.slice(2, -2)}
              </strong>
            );
          }
          if (seg.startsWith('`') && seg.endsWith('`')) {
            return (
              <code
                key={i}
                className="rounded bg-[var(--color-paper-deep)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-ink)]"
              >
                {seg.slice(1, -1)}
              </code>
            );
          }
          return <span key={i}>{seg}</span>;
        });
        return (
          <p key={lineIdx} className="whitespace-pre-wrap">
            {parts}
          </p>
        );
      })}
    </div>
  );
}

function buildLessonCheck(
  course: Course,
  mod: CourseModule,
  lesson: CourseLesson,
  lang: LanguageCode
) {
  const outcome = course.outcomes[mod.lessons.indexOf(lesson) % Math.max(1, course.outcomes.length)] ?? course.outcomes[0];
  return {
    question: t('learn.check.question', lang, { lesson: lesson.title, module: mod.title }),
    options: [
      outcome
        ? t('learn.check.opt1WithOutcome', lang, { lesson: lesson.title, outcome })
        : t('learn.check.opt1Fallback', lang, { lesson: lesson.title }),
      t('learn.check.opt2', lang),
      t('learn.check.opt3', lang),
      t('learn.check.opt4', lang),
    ],
    correctIndex: 0,
    explanation: t('learn.check.explanation', lang, {
      summary: lesson.summary,
      target: outcome ?? course.title,
    }),
  };
}

export default function LearnPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const course = getCourseBySlug(slug ?? '');
  const meta = course ? getCourseMeta(course.slug) : undefined;

  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());
  const [language, setLanguage] = useState(() => loadPreferences().language);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const flatLessons: FlatLesson[] = useMemo(() => {
    if (!course) return [];
    const items: FlatLesson[] = [];
    course.modules.forEach((mod, mIdx) => {
      mod.lessons.forEach((lesson) => {
        items.push({
          module: mod,
          moduleIndex: mIdx,
          lesson,
          flatIndex: items.length,
        });
      });
    });
    return items;
  }, [course]);

  const requestedLessonId = searchParams.get('lesson');
  const activeEntry = useMemo(() => {
    if (flatLessons.length === 0) return undefined;
    if (requestedLessonId) {
      const match = flatLessons.find((f) => f.lesson.id === requestedLessonId);
      if (match) return match;
    }
    const firstIncomplete = flatLessons.find(
      (f) => !progress.completedLessonIds.includes(f.lesson.id)
    );
    return firstIncomplete ?? flatLessons[0];
  }, [flatLessons, requestedLessonId, progress.completedLessonIds]);

  const activeLesson = activeEntry?.lesson;

  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [selectedCheckOption, setSelectedCheckOption] = useState<number | null>(null);
  const [speaking, setSpeaking] = useState(false);

  // Inline Ask AI doubt box state
  const [aiOpen, setAiOpen] = useState(false);
  const [aiReady, setAiReady] = useState(() => isLiveAiAvailable());
  const [aiInput, setAiInput] = useState('');
  const [aiTurns, setAiTurns] = useState<LessonAiTurn[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<AiError | null>(null);
  const [supportText, setSupportText] = useState<string | null>(null);
  const [supportHint, setSupportHint] = useState<boolean>(false);
  const [aiListening, setAiListening] = useState(false);
  const [aiVoiceError, setAiVoiceError] = useState<string | null>(null);
  const [aiSpeakingId, setAiSpeakingId] = useState<string | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);
  const stopListenRef = useRef<(() => void) | null>(null);
  const aiPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (course) {
      const next = enrollCourse(course.slug);
      setProgress(next);
    }
  }, [course]);

  useEffect(() => {
    checkServerAiAvailable().then((serverOk) => {
      setAiReady(serverOk);
    });
    const sync = () => {
      setProgress(loadProgress());
      setLanguage(loadPreferences().language);
      setAiReady(isLiveAiAvailable());
    };
    window.addEventListener('swayam:storage-updated', sync);
    window.addEventListener('swayam:session-reset', sync);
    return () => {
      window.removeEventListener('swayam:storage-updated', sync);
      window.removeEventListener('swayam:session-reset', sync);
      aiAbortRef.current?.abort();
      stopListenRef.current?.();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (!activeLesson) return;
    aiAbortRef.current?.abort();
    aiAbortRef.current = null;
    setAiLoading(false);
    setAiError(null);
    setSupportText(null);
    setSupportHint(false);
    setNoteDraft(progress.lessonNotes[activeLesson.id] ?? '');
    setNoteSavedToast(false);
    setQuizOpen(false);
    setSelectedCheckOption(null);
    setAiTurns([]);
    setAiInput('');
    setAiVoiceError(null);
    setAiSpeakingId(null);
    stopListenRef.current?.();
    stopListenRef.current = null;
    setAiListening(false);
    stopSpeaking();
    setSpeaking(false);
  }, [activeLesson?.id]);

  if (!course || !activeEntry || !activeLesson) {
    return (
      <div className="container-x py-12">
        <div className="panel p-8 text-center space-y-4 max-w-xl mx-auto">
          <h1 className="type-lg">{t('learn.unavailableTitle', language)}</h1>
          <p className="text-sm text-[var(--color-ink-mute)]">
            {t('learn.unavailableDesc', language)}
          </p>
          <Link to="/courses" className="btn-primary">
            <ArrowLeft className="w-4 h-4" /> {t('myLearning.browseCourses', language)}
          </Link>
        </div>
      </div>
    );
  }

  const completedInCourse = flatLessons.filter((f) =>
    progress.completedLessonIds.includes(f.lesson.id)
  ).length;
  const progressPct = Math.round((completedInCourse / flatLessons.length) * 100);
  const isCompleted = progress.completedLessonIds.includes(activeLesson.id);
  const isBookmarked = progress.lessonBookmarks.includes(activeLesson.id);
  const rawYoutubeId =
    activeLesson.youtubeId ?? (activeLesson.type === 'video' ? course.youtubeId : undefined);
  const activeYoutubeId =
    rawYoutubeId && !isYoutubeIdBlocked(rawYoutubeId) ? rawYoutubeId : undefined;

  const prevLesson = activeEntry.flatIndex > 0 ? flatLessons[activeEntry.flatIndex - 1] : undefined;
  const nextLesson =
    activeEntry.flatIndex < flatLessons.length - 1
      ? flatLessons[activeEntry.flatIndex + 1]
      : undefined;

  const checkData = buildLessonCheck(course, activeEntry.module, activeLesson, language);

  const selectLesson = (lessonId: string) => {
    setSearchParams({ lesson: lessonId });
    setSidebarOpen(false);
  };

  const handleToggleComplete = () => {
    const next = toggleLessonComplete(activeLesson.id);
    setProgress(next);
  };

  const handleToggleBookmark = () => {
    const next = toggleLessonBookmark(activeLesson.id);
    setProgress(next);
  };

  const handleSaveNote = () => {
    const next = saveLessonNote(activeLesson.id, noteDraft);
    setProgress(next);
    setNoteSavedToast(true);
    setTimeout(() => setNoteSavedToast(false), 2200);
  };

  const handleToggleSpeak = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const textToRead = `${activeLesson.title}. ${activeLesson.summary}. Key outcomes: ${course.outcomes.join('. ')}`;
    speakText(textToRead, language, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  const handleCancelAi = () => {
    aiAbortRef.current?.abort();
    aiAbortRef.current = null;
    setAiLoading(false);
  };

  const askInlineAi = async (rawPrompt: string) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed || aiLoading) return;

    aiAbortRef.current?.abort();
    const controller = new AbortController();
    aiAbortRef.current = controller;

    setAiOpen(true);
    setAiVoiceError(null);
    setAiError(null);
    setSupportText(null);
    setSupportHint(false);
    const localCrisis = detectCrisis(trimmed);
    if (localCrisis === 'high') {
      setSupportText(buildSupportMessage(language));
      return;
    }
    const now = new Date().toISOString();

    const userTurn: LessonAiTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: now,
    };
    const nextTurns = [...aiTurns, userTurn];
    setAiTurns(nextTurns);
    setAiInput('');
    setAiLoading(true);

    window.setTimeout(() => {
      aiPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);

    try {
      const history: SarthiChatMessage[] = nextTurns.slice(-6).map((t) => ({
        id: t.id,
        role: t.role,
        text: t.text,
        timestamp: t.timestamp,
      }));

      const contextualQuestion = [
        `Lesson Context — Course: ${course.title} (${course.provider} · ${course.category})`,
        `Module ${activeEntry.moduleIndex + 1}: ${activeEntry.module.title}`,
        `Lesson: ${activeLesson.title} (${activeLesson.type}, ${activeLesson.duration})`,
        `Lesson Summary: ${activeLesson.summary}`,
        `Student Question: ${trimmed}`,
      ].join('\n');

      const res = await askSarthiChat({
        question: contextualQuestion,
        language,
        history,
        signal: controller.signal,
      });

      if (res.cancelled) return;
      if (res.support) {
        setSupportText(res.text);
        return;
      }
      if (res.supportHint || localCrisis === 'moderate') {
        setSupportHint(true);
      }
      if (res.error) {
        setAiError(res.error);
      }

      const assistantTurn: LessonAiTurn = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.text,
        board: res.board,
        usedFallback: res.usedFallback,
        timestamp: new Date().toISOString(),
      };
      setAiTurns((prev) => [...prev, assistantTurn]);
    } catch (err) {
      if (controller.signal.aborted) return;
      const typedErr = isAiError(err)
        ? err
        : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'));
      setAiError(typedErr);
    } finally {
      if (aiAbortRef.current === controller) {
        aiAbortRef.current = null;
        setAiLoading(false);
      }
    }
  };

  const handleToggleAiMic = () => {
    if (aiListening) {
      stopListenRef.current?.();
      stopListenRef.current = null;
      setAiListening(false);
      return;
    }
    setAiVoiceError(null);
    const stop = startListening(language, {
      onPartial: (txt) => setAiInput(txt),
      onFinal: (txt) => setAiInput(txt),
      onError: (msg) => {
        setAiVoiceError(msg);
        setAiListening(false);
      },
      onEnd: () => {
        setAiListening(false);
        stopListenRef.current = null;
      },
    });
    if (stop) {
      stopListenRef.current = stop;
      setAiListening(true);
    }
  };

  const handleSpeakAiTurn = (turn: LessonAiTurn) => {
    if (aiSpeakingId === turn.id) {
      stopSpeaking();
      setAiSpeakingId(null);
      return;
    }
    const boardSpeech = turn.board
      ? `${turn.board.formula ? `${t('chalkboard.formulaPrefix', language)} ${turn.board.formula}. ` : ''}${turn.board.steps
          .map((s) => s.say || s.board)
          .join('. ')}. ${t('chalkboard.answerPrefix', language)} ${turn.board.answer}`
      : '';
    const fullText = [turn.text, boardSpeech].filter(Boolean).join('. ');
    if (!fullText) return;
    speakText(fullText, language, {
      onStart: () => setAiSpeakingId(turn.id),
      onEnd: () => setAiSpeakingId(null),
    });
  };

  const renderSidebarContent = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Link to={`/courses/${course.slug}`} className="btn-text text-xs">
          <ArrowLeft className="w-3.5 h-3.5" /> {t('learn.courseOverview', language)}
        </Link>
        <h2 className="font-display text-lg font-semibold leading-snug">{course.title}</h2>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-mute)]">
            <span>{t('learn.courseProgress', language)}</span>
            <span className="text-[var(--color-ink)] font-semibold">
              {completedInCourse}/{flatLessons.length} ({progressPct}%)
            </span>
          </div>
          <div
            className="h-2.5 rounded-full bg-[var(--color-paper-deep)] overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-[var(--color-emeraldx-500)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {course.modules.map((mod, mIdx) => (
          <div key={mod.id} className="border border-[var(--color-ink-line)] rounded-xl overflow-hidden">
            <div className="px-3 py-2 bg-[var(--color-paper-dim)] text-xs font-semibold">
              {t('learn.modulePrefix', language, { num: mIdx + 1, title: mod.title })}
            </div>
            <ul className="divide-y divide-[var(--color-ink-line)]">
              {mod.lessons.map((lesson) => {
                const done = progress.completedLessonIds.includes(lesson.id);
                const bookmarked = progress.lessonBookmarks.includes(lesson.id);
                const isCurrent = lesson.id === activeLesson.id;

                return (
                  <li key={lesson.id}>
                    <div
                      className={`flex items-start gap-2 px-3 py-2.5 text-xs transition ${
                        isCurrent
                          ? 'bg-[var(--color-saffron-50)] text-[var(--color-ink)] font-semibold'
                          : 'hover:bg-[var(--color-paper-dim)]/50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const next = toggleLessonComplete(lesson.id);
                          setProgress(next);
                        }}
                        aria-label={
                          done
                            ? t('mentorDetail.markIncompleteAria', language, { title: lesson.title })
                            : t('mentorDetail.markCompleteAria', language, { title: lesson.title })
                        }
                        className="mt-0.5 shrink-0 text-[var(--color-emeraldx-500)]"
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Circle className="w-4 h-4 text-[var(--color-ink-mute)]" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => selectLesson(lesson.id)}
                        className="flex-1 text-start min-w-0"
                      >
                        <span className="block truncate">{lesson.title}</span>
                        <span className="text-[11px] text-[var(--color-ink-mute)] flex items-center gap-1.5 mt-0.5">
                          <span className="capitalize">{lesson.type}</span>
                          <span>·</span>
                          <span>{lesson.duration}</span>
                          {bookmarked && <BookmarkCheck className="w-3 h-3 text-[var(--color-saffron-500)]" />}
                        </span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="container-x py-6">
      {/* Mobile Sidebar Toggle */}
      <div className="lg:hidden mb-4 flex items-center justify-between gap-3 panel p-3">
        <button
          type="button"
          onClick={() => setSidebarOpen((v) => !v)}
          className="btn-ghost py-1.5 px-3 text-xs"
        >
          {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          {t('learn.syllabusCount', language, {
            done: completedInCourse,
            total: flatLessons.length,
          })}
        </button>
        <span className="text-xs font-semibold text-[var(--color-emeraldx-500)]">
          {t('learn.pctComplete', language, { pct: progressPct })}
        </span>
      </div>

      {sidebarOpen && (
        <div className="lg:hidden mb-5 panel p-4">{renderSidebarContent()}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block panel p-4 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
          {renderSidebarContent()}
        </aside>

        {/* Main Lesson Pane */}
        <main className="space-y-6 min-w-0">
          <section className="panel p-5 sm:p-6 space-y-6">
            {/* 1. Lecture Header & Lecture Information */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="kicker">
                    {t('learn.moduleTag', language, {
                      num: activeEntry.moduleIndex + 1,
                      title: activeEntry.module.title,
                    })}
                  </span>
                  <span className="chip capitalize">{activeLesson.type}</span>
                  <span className="chip">{activeLesson.duration}</span>
                  <span className="chip">{course.provider}</span>
                  <span className="chip">{course.category}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAiOpen((v) => !v)}
                    aria-expanded={aiOpen}
                    className="btn-primary py-1.5 px-3.5 text-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {aiOpen ? t('myClass.hideAskAi', language) : t('myClass.askAi', language)}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleSpeak}
                    className="btn-ghost py-1.5 px-3 text-xs"
                  >
                    {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    {speaking ? t('common.stop', language) : t('common.speak', language)}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleBookmark}
                    className="btn-ghost py-1.5 px-3 text-xs"
                    aria-pressed={isBookmarked}
                  >
                    {isBookmarked ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5 text-[var(--color-saffron-500)]" />{' '}
                        {t('courses.bookmarked', language)}
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" /> {t('courseDetail.bookmark', language)}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleComplete}
                    className={isCompleted ? 'btn-dark py-1.5 px-3.5 text-xs' : 'btn-ghost py-1.5 px-3.5 text-xs'}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isCompleted ? t('mentorDetail.completed', language) : t('learn.markComplete', language)}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <h1 className="type-lg">{activeLesson.title}</h1>
                {course.outcomes.length > 0 && (
                  <div className="tonal p-3.5 rounded-xl space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-mute)]">
                      {t('learn.coreOutcomes', language, { level: course.level, mode: course.mode })}
                    </p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-[var(--color-ink-soft)]">
                      {course.outcomes.map((outcome) => (
                        <li key={outcome} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--color-emeraldx-500)]" />
                          <span>{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Video Player or Guided Lesson Walkthrough */}
            {activeYoutubeId ? (
              <div className="space-y-2">
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-[var(--color-ink-line)]">
                  <iframe
                    title={activeLesson.title}
                    src={getYoutubeEmbedUrl(activeYoutubeId)}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <YoutubeFallbackLink videoId={activeYoutubeId} language={language} />
              </div>
            ) : activeLesson.type === 'video' ? (
              <div className="tonal p-5 rounded-xl border border-[var(--color-ink-line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <PlayCircle className="w-8 h-8 shrink-0 text-[var(--color-saffron-500)] mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">{t('learn.guidedModeTitle', language)}</p>
                    <p className="text-xs text-[var(--color-ink-soft)]">
                      {t('learn.guidedModeDesc', language)}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={handleToggleSpeak} className="btn-primary py-2 px-4 text-xs shrink-0">
                  <Volume2 className="w-3.5 h-3.5" />
                  {speaking ? t('learn.stopAudio', language) : t('learn.playAudioGuide', language)}
                </button>
              </div>
            ) : null}

            {/* 2. Inline Gemini Ask AI Doubt Box */}
            {aiOpen && (
              <div
                ref={aiPanelRef}
                className="rounded-2xl border border-[var(--color-saffron-200)] bg-[var(--color-paper-dim)]/65 p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Bot className="w-5 h-5 text-[var(--color-saffron-500)]" />
                    <h2 className="font-display text-base font-semibold">
                      {t('learn.askAiTitle', language, { title: activeLesson.title })}
                    </h2>
                    <span className={aiReady ? 'chip-accent text-[11px]' : 'chip text-[11px]'}>
                      {aiReady ? t('myClass.geminiReady', language) : t('myClass.offlineGuideMode', language)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {aiTurns.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          handleCancelAi();
                          stopSpeaking();
                          setAiSpeakingId(null);
                          setAiError(null);
                          setAiTurns([]);
                        }}
                        className="btn-ghost py-1 px-2.5 text-xs"
                        aria-label={t('myClass.clearChatAria', language)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t('common.clear', language)}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setAiOpen(false)}
                      className="btn-ghost py-1 px-2 text-xs"
                      aria-label={t('myClass.closeAiAria', language)}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Quick Prompt Chips */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => askInlineAi(t('learn.quickExplain', language))}
                    className="chip hover:border-[var(--color-saffron-400)] cursor-pointer transition"
                  >
                    <Sparkles className="w-3 h-3 text-[var(--color-saffron-500)]" />
                    {t('learn.quickExplain', language)}
                  </button>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => askInlineAi(t('learn.quickExample', language))}
                    className="chip hover:border-[var(--color-saffron-400)] cursor-pointer transition"
                  >
                    {t('learn.quickExample', language)}
                  </button>
                </div>

                {/* Conversation Thread */}
                <div className="space-y-3 max-h-[380px] overflow-y-auto pe-1">
                  {aiTurns.length === 0 && !aiLoading ? (
                    <div className="tonal p-3.5 text-xs sm:text-sm text-[var(--color-ink-soft)]">
                      {t('learn.emptyAiPart1', language)}{' '}
                      <strong>{activeLesson.title}</strong> {t('learn.emptyAiIn', language)}{' '}
                      <em>{activeEntry.module.title}</em>
                      {t('learn.emptyAiPart2', language)}
                    </div>
                  ) : (
                    aiTurns.map((turn) => (
                      <div
                        key={turn.id}
                        className={`rounded-xl p-3.5 space-y-2 ${
                          turn.role === 'user'
                            ? 'bg-[var(--color-ink)] text-[var(--color-paper)] ms-6 sm:ms-12'
                            : 'bg-[var(--color-paper-light)] border border-[var(--color-ink-line)] me-2 sm:me-6'
                        }`}
                      >
                        {turn.role === 'assistant' && (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={
                                turn.usedFallback
                                  ? 'chip text-[10px] py-0.5 px-2'
                                  : 'chip-accent text-[10px] py-0.5 px-2'
                              }
                            >
                              <Sparkles className="w-3 h-3" />
                              {turn.usedFallback
                                ? t('myClass.offlineStudyGuide', language)
                                : t('myClass.geminiAi', language)}
                            </span>
                            {isTtsSupported() && (
                              <button
                                type="button"
                                onClick={() => handleSpeakAiTurn(turn)}
                                className="btn-ghost py-1 px-2 text-[11px]"
                              >
                                {aiSpeakingId === turn.id ? (
                                  <>
                                    <VolumeX className="w-3 h-3" /> {t('common.stop', language)}
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-3 h-3" /> {t('myClass.readAloud', language)}
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        )}

                        {turn.role === 'user' ? (
                          <p className="text-sm whitespace-pre-wrap">{turn.text}</p>
                        ) : (
                          <>
                            {renderFormattedText(turn.text)}
                            {turn.board && (
                              <SarthiChalkboard
                                solution={turn.board}
                                language={language}
                                title={t('learn.chalkboardTitle', language, { title: activeLesson.title })}
                              />
                            )}
                            {turn.usedFallback && (
                              <div className="mt-2 pt-2 border-t border-[var(--color-ink-line)]">
                                <Link to="/my-class" className="btn-text !py-0 !text-xs">
                                  {t('myClass.browseNotesLink', language)}
                                </Link>
                              </div>
                            )}
                            {!turn.usedFallback && (
                              <div className="pt-1.5 flex justify-end">
                                <AiFeedbackButtons
                                  action={turn.board ? 'chat-board' : 'chat'}
                                  language={language}
                                  compact
                                />
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    ))
                  )}

                  {aiLoading && (
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-ink-mute)] p-2">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-[var(--color-saffron-500)]" />
                        <span>{t('myClass.loadingThink', language)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCancelAi}
                        className="btn-ghost py-1 px-2.5 text-[11px]"
                      >
                        {t('common.cancel', language)}
                      </button>
                    </div>
                  )}
                </div>

                {supportText && <SupportCard language={language} customText={supportText} compact />}
                {supportHint && !supportText && <SupportCard variant="hint" language={language} />}
                <AiErrorBanner error={aiError} onDismiss={() => setAiError(null)} />

                {aiVoiceError && (
                  <p className="text-xs text-[var(--color-danger)]">{aiVoiceError}</p>
                )}

                {/* Input Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    askInlineAi(aiInput);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder={t('learn.doubtPlaceholder', language, { title: activeLesson.title })}
                    className="input flex-1 text-sm"
                  />
                  {isSttSupported() && (
                    <button
                      type="button"
                      onClick={handleToggleAiMic}
                      aria-label={
                        aiListening
                          ? t('myClass.stopVoiceAria', language)
                          : t('myClass.askVoiceAria', language)
                      }
                      className={aiListening ? 'btn-primary py-2.5 px-3' : 'btn-ghost py-2.5 px-3'}
                    >
                      {aiListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={!aiInput.trim() || aiLoading}
                    className="btn-primary py-2.5 px-4 text-xs"
                  >
                    <Send className="w-4 h-4" />
                    {t('common.send', language)}
                  </button>
                </form>
                <AiDisclaimer language={language} />
              </div>
            )}

            {/* 3. Lesson Reading Notes & Key Takeaways */}
            <div className="border-t border-[var(--color-ink-line)] pt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="type-md flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[var(--color-saffron-500)]" />
                  {t('learn.notesTakeaways', language)}
                </h2>
                <button
                  type="button"
                  onClick={() => askInlineAi('Summarize the key takeaways from this lecture simply')}
                  className="btn-ghost py-1.5 px-3 text-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[var(--color-saffron-500)]" />
                  {t('myClass.askExplainNotes', language)}
                </button>
              </div>
              <p className="text-sm sm:text-base text-[var(--color-ink-soft)] leading-relaxed">
                {activeLesson.summary}
              </p>
              <div className="tonal p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)]">
                  {t('learn.practicalChecklist', language)}
                </h3>
                <ul className="space-y-1.5 text-sm text-[var(--color-ink-soft)]">
                  <li>
                    {t('learn.focusConnectPart1', language)}{' '}
                    <strong>{activeLesson.title}</strong> {t('learn.focusConnectPart2', language)}{' '}
                    <em>{activeEntry.module.title}</em>.
                  </li>
                  {course.outcomes[0] && (
                    <li>{t('learn.coreGoalBullet', language, { goal: course.outcomes[0] })}</li>
                  )}
                  {meta?.projects?.[0] && (
                    <li>
                      {t('learn.miniProjectBullet', language, { project: meta.projects[0] })}
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {/* 4. Quiz When Asked: Quick Practice Check */}
            <div className="border-t border-[var(--color-ink-line)] pt-5 space-y-4">
              <div className="tonal p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-[var(--color-peacock)]" />
                    <h2 className="font-display text-base font-semibold">
                      {t('learn.quickPracticeCheck', language)}
                    </h2>
                    {selectedCheckOption !== null && (
                      <span
                        className={
                          selectedCheckOption === checkData.correctIndex ? 'chip-accent' : 'chip'
                        }
                      >
                        {selectedCheckOption === checkData.correctIndex
                          ? t('learn.answeredCorrectly', language)
                          : t('myLearning.reviewed', language)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--color-ink-mute)]">
                    {t('learn.testUnderstanding', language, { title: activeLesson.title })}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setQuizOpen((v) => !v)}
                  aria-expanded={quizOpen}
                  className="btn-primary py-2 px-4 text-xs"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {quizOpen ? t('learn.hideQuiz', language) : t('learn.takeQuiz', language)}
                </button>
              </div>

              {quizOpen && (
                <div className="space-y-4 pt-1">
                  <p className="text-sm font-medium">{checkData.question}</p>
                  <div className="space-y-2">
                    {checkData.options.map((opt, idx) => {
                      const chosen = selectedCheckOption === idx;
                      const answered = selectedCheckOption !== null;
                      const isRight = idx === checkData.correctIndex;
                      let borderCls = 'border-[var(--color-ink-line)] hover:border-[var(--color-saffron-300)]';
                      if (answered && isRight) {
                        borderCls = 'border-[var(--color-emeraldx-500)] bg-[var(--color-emeraldx-500)]/10';
                      } else if (chosen && !isRight) {
                        borderCls = 'border-[var(--color-danger)] bg-[var(--color-saffron-50)]';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedCheckOption(idx)}
                          className={`w-full text-start p-3 rounded-xl border text-sm transition ${borderCls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {selectedCheckOption !== null && (
                    <div className="tonal p-3.5 text-xs sm:text-sm space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold">
                          {selectedCheckOption === checkData.correctIndex
                            ? t('learn.correctWellDone', language)
                            : t('learn.notQuite', language)}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            const chosenText = checkData.options[selectedCheckOption] ?? '';
                            const correctText = checkData.options[checkData.correctIndex] ?? '';
                            const prompt =
                              selectedCheckOption === checkData.correctIndex
                                ? `Explain why '${correctText}' is the key takeaway for '${checkData.question}' in '${activeLesson.title}'.`
                                : `Explain why the correct answer to '${checkData.question}' is '${correctText}' instead of '${chosenText}'.`;
                            askInlineAi(prompt);
                          }}
                          className="btn-text text-xs py-0"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          {t('myClass.askExplainQuestion', language)}
                        </button>
                      </div>
                      <p className="text-[var(--color-ink-soft)]">{checkData.explanation}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 5. Personal Lesson Notes Editor */}
            <div className="border-t border-[var(--color-ink-line)] pt-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="type-md flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[var(--color-indigo)]" />
                  {t('learn.personalNotesTitle', language)}
                </h2>
                {noteSavedToast && (
                  <span className="text-xs font-semibold text-[var(--color-emeraldx-500)]">
                    {t('learn.savedToast', language)}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--color-ink-mute)]">
                {t('learn.notesHelperDesc', language)}
              </p>
              <textarea
                rows={4}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder={t('learn.notesPlaceholder', language)}
                className="input"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link to="/my-learning" className="btn-text text-xs">
                  {t('learn.viewAllNotes', language)}
                </Link>
                <button type="button" onClick={handleSaveNote} className="btn-primary py-2 px-4 text-xs">
                  <Save className="w-3.5 h-3.5" /> {t('learn.saveNote', language)}
                </button>
              </div>
            </div>
          </section>

          {/* Prev / Next Lesson Bar */}
          <div className="flex items-center justify-between gap-3 pt-2">
            {prevLesson ? (
              <button
                type="button"
                onClick={() => selectLesson(prevLesson.lesson.id)}
                className="btn-ghost"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="truncate max-w-[160px] sm:max-w-xs">{prevLesson.lesson.title}</span>
              </button>
            ) : (
              <span />
            )}

            {nextLesson ? (
              <button
                type="button"
                onClick={() => selectLesson(nextLesson.lesson.id)}
                className="btn-primary"
              >
                <span className="truncate max-w-[160px] sm:max-w-xs">{nextLesson.lesson.title}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <Link to="/my-learning" className="btn-primary">
                {t('learn.finishViewLearning', language)} <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
