import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  Compass,
  Flame,
  GraduationCap,
  Mic,
  MicOff,
  PlayCircle,
  Send,
  Sparkles,
  Square,
  Trash2,
  UserCheck,
  Volume2,
  Wand2,
  XCircle,
} from 'lucide-react';
import type { ClassLevel, LanguageCode, LearningProgress, SarthiChatMessage } from '../types/app';
import {
  HOME_CLASS_LEVELS,
  HOME_COURSE_SUMMARIES,
  HOME_FEATURED_COURSES,
  HOME_FEATURED_VIDEO_CHAPTERS,
  getHomeDailyQuestionForLevel,
  getHomeSubjectsForLevel,
} from '../lib/homeSummary';
import AiConsentGatePanel from '../components/AiConsentGatePanel';
import AiDisclaimer from '../components/AiDisclaimer';
import AiErrorBanner from '../components/AiErrorBanner';
import AiFeedbackButtons from '../components/AiFeedbackButtons';
import SarthiChalkboard from '../components/SarthiChalkboard';
import SupportCard from '../components/SupportCard';
import {
  AiError,
  askSarthiChat,
  checkServerAiAvailable,
  getFriendlyAiErrorMessage,
  isAiError,
  isLiveAiAvailable,
} from '../lib/ai';
import { detectCrisis } from '../../shared/safety';
import { hasValidAiConsent } from '../lib/consent';
import { SUPPORTED_LANGUAGES, t } from '../lib/i18n';
import {
  addMistake,
  clearSarthiChat,
  loadPreferences,
  loadProgress,
  loadSarthiChat,
  loadSelectedClassLevel,
  recordDailyStreak,
  savePreferences,
  saveSarthiChat,
  saveSelectedClassLevel,
} from '../lib/storage';
import {
  isSttSupported,
  isTtsSupported,
  speakText,
  startListening,
  stopSpeaking,
} from '../lib/voice';

const QUICK_EXPLAIN_PROMPTS = [
  "Explain Newton's Second Law simply",
  'Explain Photosynthesis step-by-step',
  'Explain Class 8 Linear Equations with example',
  'Solve: A train covers 180 km in 3 hours',
];

function renderFormattedReply(text: string) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={lineIdx} className="h-1" />;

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

const QUICK_DOORS = [
  {
    to: '/sarthi',
    title: 'Sarthi AI Tutor',
    subtitle: 'Step-by-step animated chalk blackboard, NCERT doubts & voice support.',
    badge: 'Voice + Chalkboard',
    icon: Sparkles,
    accent: 'text-[var(--color-saffron-600)] bg-[var(--color-saffron-50)]',
  },
  {
    to: '/my-class',
    title: 'Class 8–12 Study Hub',
    subtitle: 'Curated chapter videos, crisp revision notes, and topic quizzes.',
    badge: 'Class 8 Highlighted',
    icon: GraduationCap,
    accent: 'text-[var(--color-peacock)] bg-[var(--color-paper-dim)]',
  },
  {
    to: '/courses',
    title: 'Free Skill Courses',
    subtitle: '40 curated courses across Tech, Trades, Healthcare, and Competitive Prep.',
    badge: '40 Courses',
    icon: BookOpen,
    accent: 'text-[var(--color-indigo)] bg-[var(--color-paper-dim)]',
  },
  {
    to: '/coach',
    title: 'AI Study & Career Coach',
    subtitle: 'Upload a marksheet or enter marks to build a tailored 6-tab weekly plan.',
    badge: 'Marksheet OCR',
    icon: Compass,
    accent: 'text-[var(--color-rani)] bg-[var(--color-paper-dim)]',
  },
  {
    to: '/mentor',
    title: 'Self-Paced Skill Mentor',
    subtitle: '22 practical skills with module checklists and a Socratic mentor guide.',
    badge: '22 Skills',
    icon: UserCheck,
    accent: 'text-[var(--color-emeraldx-500)] bg-[var(--color-paper-dim)]',
  },
  {
    to: '/planner',
    title: 'Exam Study Planner',
    subtitle: 'Auto-build a timetable from weak chapters and track daily study goals.',
    badge: 'Timetable',
    icon: Calendar,
    accent: 'text-[var(--color-marigold)] bg-[var(--color-paper-dim)]',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [lang, setLang] = useState<LanguageCode>(() => loadPreferences().language);
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());
  const [selectedLevel, setSelectedLevel] = useState<ClassLevel>(
    () => loadSelectedClassLevel() ?? 8
  );
  const [dqLevel, setDqLevel] = useState<ClassLevel>(() => loadSelectedClassLevel() ?? 8);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  // Main-screen Sarthi AI Study Chatbot state
  const [chatMessages, setChatMessages] = useState<SarthiChatMessage[]>(() => loadSarthiChat());
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<AiError | null>(null);
  const [supportText, setSupportText] = useState<string | null>(null);
  const [supportHint, setSupportHint] = useState<boolean>(false);
  const [showConsentGate, setShowConsentGate] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [aiReady, setAiReady] = useState<boolean>(() => isLiveAiAvailable());
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const chatAbortRef = useRef<AbortController | null>(null);
  const stopListenRef = useRef<(() => void) | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const chatSectionRef = useRef<HTMLElement | null>(null);
  const prevMsgCountRef = useRef<number>(chatMessages.length);

  useEffect(() => {
    let active = true;
    checkServerAiAvailable().then((serverReady) => {
      if (active) {
        setAiReady(serverReady);
      }
    });

    const sync = () => {
      setLang(loadPreferences().language);
      setProgress(loadProgress());
      setChatMessages(loadSarthiChat());
      setAiReady(isLiveAiAvailable());
    };
    window.addEventListener('swayam:storage-updated', sync);
    window.addEventListener('swayam:session-reset', sync);
    return () => {
      active = false;
      window.removeEventListener('swayam:storage-updated', sync);
      window.removeEventListener('swayam:session-reset', sync);
    };
  }, []);

  useEffect(() => {
    const el = chatScrollRef.current;
    if (!el) return;
    if (chatMessages.length > prevMsgCountRef.current || chatLoading) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
    prevMsgCountRef.current = chatMessages.length;
  }, [chatMessages.length, chatLoading]);

  useEffect(() => {
    return () => {
      chatAbortRef.current?.abort();
      stopListenRef.current?.();
      stopSpeaking();
    };
  }, []);

  const handleChatLanguageChange = (nextLang: LanguageCode) => {
    setLang(nextLang);
    savePreferences({ language: nextLang });
  };

  const handleCancelChat = () => {
    chatAbortRef.current?.abort();
    chatAbortRef.current = null;
    setChatLoading(false);
  };

  const sendChatQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || chatLoading) return;

    if (detectCrisis(trimmed) !== 'high' && !hasValidAiConsent()) {
      setPendingQuestion(trimmed);
      setShowConsentGate(true);
      setChatError(null);
      return;
    }

    chatAbortRef.current?.abort();
    const controller = new AbortController();
    chatAbortRef.current = controller;

    setVoiceError(null);
    setChatError(null);
    const currentHistory = loadSarthiChat();
    const userMsg: SarthiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...currentHistory, userMsg];
    setChatMessages(nextHistory);
    saveSarthiChat(nextHistory);
    setChatInput('');
    setChatLoading(true);

    try {
      setSupportText(null);
      setSupportHint(false);
      const res = await askSarthiChat({
        question: trimmed,
        language: lang,
        history: nextHistory,
        signal: controller.signal,
      });
      if (res.cancelled) return;
      if (res.support) {
        setSupportText(res.text);
        return;
      }
      if (res.supportHint) {
        setSupportHint(true);
      }
      if (res.error) {
        setChatError(res.error);
      }
      if (!res.usedFallback) {
        setAiReady(true);
      }
      const assistantMsg: SarthiChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.text,
        board: res.board,
        usedFallback: res.usedFallback,
        timestamp: new Date().toISOString(),
      };
      const updated = [...nextHistory, assistantMsg];
      setChatMessages(updated);
      saveSarthiChat(updated);
    } catch (err) {
      if (controller.signal.aborted) return;
      const typedErr = isAiError(err)
        ? err
        : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'));
      setChatError(typedErr);
    } finally {
      if (chatAbortRef.current === controller) {
        chatAbortRef.current = null;
        setChatLoading(false);
      }
    }
  };

  const handleToggleMic = () => {
    setVoiceError(null);
    if (listening) {
      stopListenRef.current?.();
      stopListenRef.current = null;
      setListening(false);
      return;
    }

    const stop = startListening(lang, {
      onPartial: (text) => setChatInput(text),
      onFinal: (text) => {
        setChatInput(text);
        setListening(false);
      },
      onError: (msg) => {
        setVoiceError(msg);
        setListening(false);
      },
      onEnd: () => {
        setListening(false);
      },
    });

    if (stop) {
      stopListenRef.current = stop;
      setListening(true);
    }
  };

  const handleSpeakReply = (msg: SarthiChatMessage) => {
    if (speakingId === msg.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    const speechBody = msg.board
      ? `${msg.text}. Formula: ${msg.board.formula}. ${msg.board.steps
          .map((s) => s.say || s.board)
          .join('. ')}. Answer: ${msg.board.answer}`
      : msg.text;
    speakText(speechBody, lang, {
      onStart: () => setSpeakingId(msg.id),
      onEnd: () => setSpeakingId(null),
    });
  };

  const handleClearChat = () => {
    handleCancelChat();
    stopSpeaking();
    setSpeakingId(null);
    setChatError(null);
    setSupportText(null);
    setChatMessages([]);
    clearSarthiChat();
  };

  const handleExplainDailyInHomeChat = () => {
    if (!dailyQuestion) return;
    const correctOption = dailyQuestion.options[dailyQuestion.correctIndex] ?? '';
    const prompt = `Explain this Class ${dailyQuestion.level} ${dailyQuestion.subject} question step-by-step: "${dailyQuestion.question}" (Correct answer: "${correctOption}")`;
    chatSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    void sendChatQuestion(prompt);
  };

  const dailyQuestion = useMemo(() => getHomeDailyQuestionForLevel(dqLevel), [dqLevel]);
  const subjectsForLevel = useMemo(
    () => getHomeSubjectsForLevel(selectedLevel),
    [selectedLevel]
  );

  const startedCourses = useMemo(
    () =>
      progress.enrolledCourseSlugs
        .map((slug) => HOME_COURSE_SUMMARIES.find((c) => c.slug === slug))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [progress.enrolledCourseSlugs]
  );

  const featuredCourses = HOME_FEATURED_COURSES;
  const featuredVideoChapters = HOME_FEATURED_VIDEO_CHAPTERS;

  const handleSelectDailyOption = (idx: number) => {
    if (!dailyQuestion || selectedOption !== null) return;
    setSelectedOption(idx);
    const updated = recordDailyStreak();
    setProgress(updated);

    if (idx !== dailyQuestion.correctIndex) {
      addMistake({
        source: 'daily-question',
        topic: `Class ${dailyQuestion.level} ${dailyQuestion.subject} — ${dailyQuestion.chapterTitle}`,
        question: dailyQuestion.question,
        chosenAnswer: dailyQuestion.options[idx] ?? '',
        correctAnswer: dailyQuestion.options[dailyQuestion.correctIndex] ?? '',
        explanation: dailyQuestion.explanation,
      });
    }
  };

  const handleSwitchDqLevel = (lvl: ClassLevel) => {
    setDqLevel(lvl);
    setSelectedOption(null);
  };

  const handleLaunchSubject = (level: ClassLevel, subjectId: string) => {
    saveSelectedClassLevel(level);
    navigate(`/my-class?level=${level}&subject=${encodeURIComponent(subjectId)}`);
  };

  const passedQuizCount = Object.values(progress.chapterQuizScores).filter(
    (q) => q.total > 0 && q.best / q.total >= 0.6
  ).length;

  return (
    <div className="space-y-12 pb-8">
      {/* Hero Section */}
      <section className="ledger border-b border-[var(--color-ink-line)] py-10 sm:py-14">
        <div className="container-x grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="kicker">{t('hero.badge', lang)}</span>
            <h1 className="type-hero text-[var(--color-ink)]">
              {t('hero.title1', lang)}{' '}
              <span className="text-[var(--color-saffron-500)]">{t('hero.title2', lang)}</span>
            </h1>
            <p className="type-lede max-w-2xl">{t('hero.subtitle', lang)}</p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/sarthi" className="btn-primary">
                <Sparkles className="h-4 w-4" />
                {t('cta.askSarthi', lang)}
              </Link>
              <Link to="/my-class" className="btn-ghost">
                <GraduationCap className="h-4 w-4" />
                {t('cta.studyClass', lang)}
              </Link>
              <Link to="/courses" className="btn-text px-2">
                {t('cta.browseCourses', lang)} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Continue Learning Progress Card */}
          <div className="lg:col-span-5">
            <div className="card p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="datum">Your Device Progress</p>
                  <h2 className="type-md mt-0.5">Continue Learning</h2>
                </div>
                <span className="chip-accent">
                  <Flame className="h-3.5 w-3.5" />
                  {progress.dailyStreak.count}d streak
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="tonal p-3 text-center">
                  <p className="stat-figure text-2xl">{startedCourses.length}</p>
                  <p className="text-[11px] text-[var(--color-ink-soft)] mt-1">Courses</p>
                </div>
                <div className="tonal p-3 text-center">
                  <p className="stat-figure text-2xl">{passedQuizCount}</p>
                  <p className="text-[11px] text-[var(--color-ink-soft)] mt-1">Chapters Passed</p>
                </div>
                <div className="tonal p-3 text-center">
                  <p className="stat-figure text-2xl">{progress.badges.length}</p>
                  <p className="text-[11px] text-[var(--color-ink-soft)] mt-1">Badges</p>
                </div>
              </div>

              {startedCourses.length > 0 ? (
                <div className="space-y-2.5">
                  {startedCourses.slice(0, 2).map((course) => {
                    const totalLessons = course.lessonIds.length;
                    const doneLessons = course.lessonIds.filter((id) =>
                      progress.completedLessonIds.includes(id)
                    ).length;
                    const pct =
                      totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;
                    return (
                      <Link
                        key={course.slug}
                        to={`/learn/${course.slug}`}
                        className="block rounded-xl border border-[var(--color-ink-line)] bg-[var(--color-paper)] p-3 hover:border-[var(--color-saffron-400)] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-sm font-semibold">
                          <span className="truncate">{course.title}</span>
                          <span className="text-xs text-[var(--color-saffron-600)] shrink-0">
                            {pct}%
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--color-paper-deep)] overflow-hidden">
                          <div
                            className="h-full bg-[var(--color-saffron-500)] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[var(--color-ink-line)] bg-[var(--color-paper)] p-3.5 text-xs text-[var(--color-ink-soft)]">
                  Start any Class 8–12 chapter quiz or free skill course. Your notes, badges, and
                  streak save automatically on this device.
                </div>
              )}

              {progress.badges.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {progress.badges.slice(0, 4).map((b) => (
                    <span key={b.id} className="chip text-[11px]">
                      <Award className="h-3 w-3 text-[var(--color-marigold)]" />
                      {b.title}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-1 text-xs">
                <Link to="/my-learning" className="btn-text py-1">
                  Open My Learning <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link to="/helper" className="text-[var(--color-ink-mute)] hover:text-[var(--color-ink)]">
                  Shared desk? Helper Mode
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main-Screen Sarthi AI Study Chatbot */}
      <section
        id="home-sarthi-chat"
        ref={chatSectionRef}
        className="container-x"
        aria-label="Sarthi AI Study Chatbot"
      >
        <div className="card overflow-hidden">
          {/* Chatbot Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-ink-line)] bg-[var(--color-paper-dim)]/70 px-5 py-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-saffron-500)] text-[var(--color-on-accent)] shadow-sm">
                <Bot className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="type-md text-[var(--color-ink)]">Sarthi AI Study Chatbot</h2>
                  {aiReady ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-emeraldx-500)]/30 bg-[var(--color-emeraldx-500)]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-emeraldx-500)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-emeraldx-500)] animate-pulse" />
                      Gemini AI Ready
                    </span>
                  ) : (
                    <Link
                      to="/settings"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-ink-soft)] hover:border-[var(--color-saffron-400)]"
                    >
                      Offline Mode · Open Settings
                    </Link>
                  )}
                </div>
                <p className="text-xs text-[var(--color-ink-soft)] mt-0.5">
                  Ask any Class 8–12 doubt, numerical, or skill concept right here — synced with Ask Sarthi.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Sarthi chatbot language"
                value={lang}
                onChange={(e) => handleChatLanguageChange(e.target.value as LanguageCode)}
                className="rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native} ({l.label})
                  </option>
                ))}
              </select>

              {chatMessages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  className="btn-ghost py-1.5 px-3 text-xs"
                  aria-label={t('chat.clearChats', lang)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t('chat.clearChats', lang)}
                </button>
              )}

              <Link to="/sarthi" className="btn-text text-xs px-2 py-1">
                Full Chalkboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Quick "Ask to Explain" Prompt Chips */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-5 py-3">
            <span className="datum mr-1">Ask to explain:</span>
            {QUICK_EXPLAIN_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={chatLoading}
                onClick={() => void sendChatQuestion(chip)}
                className="rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper)] px-3 py-1 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-saffron-400)] hover:bg-[var(--color-saffron-50)] transition-colors cursor-pointer disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Scrollable Conversation Thread */}
          <div
            ref={chatScrollRef}
            className="max-h-[420px] min-h-[200px] overflow-y-auto px-5 py-4 space-y-4 bg-[var(--color-paper)]/55"
          >
            {chatMessages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--color-ink-line)] bg-[var(--color-paper-light)] p-5 text-center space-y-2">
                <p className="text-sm font-semibold text-[var(--color-ink)]">
                  Namaste! Type a question, tap the mic, or pick an "Ask to explain" chip above.
                </p>
                <p className="text-xs text-[var(--color-ink-soft)] max-w-xl mx-auto">
                  Equations and numericals automatically open an interactive Sarthi Chalkboard step-by-step right inside this chat.
                </p>
              </div>
            ) : (
              chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`w-fit max-w-[95%] sm:max-w-[85%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-[var(--color-saffron-500)] text-[var(--color-on-accent)]'
                        : 'panel text-[var(--color-ink)]'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <>
                        {renderFormattedReply(msg.text)}
                        {msg.board && (
                          <div className="mt-3">
                            <SarthiChalkboard
                              solution={msg.board}
                              language={lang}
                              title="Sarthi Chalkboard"
                            />
                          </div>
                        )}
                        {msg.usedFallback && (
                          <div className="mt-2.5 pt-2 border-t border-[var(--color-ink-line)]">
                            <Link to="/my-class" className="btn-text !py-0 !text-xs">
                              Browse Class 8–12 Notes in My Class →
                            </Link>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {msg.role === 'assistant' && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 px-1">
                      <button
                        type="button"
                        disabled={chatLoading}
                        onClick={() =>
                          void sendChatQuestion(
                            'Explain that even more simply with an everyday example'
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-ink)] hover:border-[var(--color-saffron-400)] hover:text-[var(--color-saffron-600)] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Wand2 className="h-3 w-3 text-[var(--color-saffron-500)]" />
                        Explain simpler
                      </button>

                      {isTtsSupported() && (
                        <button
                          type="button"
                          onClick={() => handleSpeakReply(msg)}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-ink-soft)] hover:text-[var(--color-saffron-600)] transition-colors cursor-pointer"
                        >
                          {speakingId === msg.id ? (
                            <>
                              <Square className="h-3 w-3 fill-current" />
                              {t('common.stop', lang)}
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3 w-3" />
                              {t('common.speak', lang)}
                            </>
                          )}
                        </button>
                      )}
                      {!msg.usedFallback && (
                        <AiFeedbackButtons
                          action={msg.board ? 'chat-board' : 'chat'}
                          language={lang}
                          compact
                        />
                      )}
                    </div>
                  )}
                </div>
              ))
            )}

            {chatLoading && (
              <div className="panel w-fit px-4 py-3 text-xs text-[var(--color-ink-soft)] flex items-center gap-3">
                <span className="voice-bars scale-75" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
                <span>Sarthi is preparing your explanation…</span>
                <button
                  type="button"
                  onClick={handleCancelChat}
                  className="btn-ghost !py-1 !px-2.5 !text-[11px]"
                >
                  Cancel
                </button>
              </div>
            )}
            {showConsentGate && (
              <AiConsentGatePanel
                language={lang}
                compact
                onGranted={() => {
                  setShowConsentGate(false);
                  const nextQ = pendingQuestion;
                  setPendingQuestion(null);
                  if (nextQ) {
                    void sendChatQuestion(nextQ);
                  }
                }}
                onDeclineOffline={() => {
                  setShowConsentGate(false);
                  if (pendingQuestion && detectCrisis(pendingQuestion) === 'moderate') {
                    setSupportHint(true);
                  }
                  setPendingQuestion(null);
                }}
              />
            )}
            {supportText && <SupportCard language={lang} customText={supportText} compact />}
            {supportHint && !supportText && <SupportCard variant="hint" language={lang} />}
            <AiErrorBanner error={chatError} onDismiss={() => setChatError(null)} language={lang} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendChatQuestion(chatInput);
            }}
            className="border-t border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-5 py-3.5 space-y-2"
          >
            {voiceError && (
              <p className="text-xs text-[var(--color-danger)]">{voiceError}</p>
            )}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              {isSttSupported() && (
                <button
                  type="button"
                  onClick={handleToggleMic}
                  aria-label={listening ? 'Stop voice input' : 'Start voice input'}
                  title={t('common.micTap', lang)}
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border cursor-pointer transition-colors ${
                    listening
                      ? 'border-[var(--color-saffron-500)] bg-[var(--color-saffron-500)] text-[var(--color-on-accent)] animate-pulse'
                      : 'border-[var(--color-ink-line)] bg-[var(--color-paper)] text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask any Class 8–12 question, formula, numerical, or skill doubt..."
                className="input flex-1 min-w-[200px] py-2 text-sm"
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || chatLoading}
                className="btn-primary h-10 px-4 shrink-0 text-sm"
              >
                <Send className="h-4 w-4" />
                Ask / Explain
              </button>
            </div>
            <AiDisclaimer language={lang} />
          </form>
        </div>
      </section>

      {/* Quick-Door Tiles */}
      <section className="container-x space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="datum">Six Study Doors</p>
            <h2 className="section-title mt-1">Where do you want to start?</h2>
          </div>
          <Link to="/search" className="btn-ghost py-2 text-xs">
            Search Everything <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_DOORS.map((door) => {
            const Icon = door.icon;
            return (
              <Link key={door.to} to={door.to} className="card p-5 flex flex-col justify-between gap-4 group">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`grid h-10 w-10 place-items-center rounded-xl border border-[var(--color-ink-line)] ${door.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="chip text-[11px]">{door.badge}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-saffron-600)] transition-colors">
                      {door.title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{door.subtitle}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-saffron-600)]">
                  Open <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Class 8–12 Quick Launcher + Daily Question of the Day */}
      <section className="container-x grid gap-6 lg:grid-cols-12">
        {/* Class 8–12 Quick Subject Launcher */}
        <div className="lg:col-span-7 card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="datum">NCERT Curriculum · Classes 8–12</p>
              <h2 className="type-lg mt-1">Class 8–12 Quick Subject Launcher</h2>
            </div>
            <span className="sticker">Class 8 Focus</span>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select Class Level">
            {HOME_CLASS_LEVELS.map((lvl) => {
              const active = selectedLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedLevel(lvl);
                    saveSelectedClassLevel(lvl);
                  }}
                  className={`filter-pill ${
                    lvl === 8 && !active ? 'border-[var(--color-saffron-400)]' : ''
                  }`}
                >
                  Class {lvl}
                  {lvl === 8 && (
                    <span className="ml-1 rounded-full bg-[var(--color-saffron-500)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--color-on-accent)]">
                      Popular
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {subjectsForLevel.map((subject) => (
              <button
                key={subject.id}
                type="button"
                onClick={() => handleLaunchSubject(selectedLevel, subject.id)}
                className="card-flat p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
              >
                <div>
                  <p className="datum">Class {selectedLevel}</p>
                  <p className="text-base font-bold text-[var(--color-ink)] mt-0.5">
                    {subject.name}
                  </p>
                  <p className="text-xs text-[var(--color-ink-soft)] mt-0.5">
                    {subject.chapterCount} chapters · Notes, Video &amp; Quiz
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--color-saffron-600)]" />
              </button>
            ))}
          </div>
        </div>

        {/* Daily Question of the Day Widget */}
        <div className="lg:col-span-5 card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="datum">Daily Practice · Build Streak</p>
              <h2 className="type-md mt-0.5">Question of the Day</h2>
            </div>
            <select
              aria-label="Daily question class level"
              value={dqLevel}
              onChange={(e) => handleSwitchDqLevel(Number(e.target.value) as ClassLevel)}
              className="rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper)] px-3 py-1 text-xs font-semibold cursor-pointer"
            >
              {HOME_CLASS_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  Class {lvl}
                </option>
              ))}
            </select>
          </div>

          {dailyQuestion ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="chip">{dailyQuestion.subject}</span>
                <span className="chip">{dailyQuestion.chapterTitle}</span>
              </div>

              <p className="text-base font-semibold text-[var(--color-ink)] leading-snug">
                {dailyQuestion.question}
              </p>

              <div className="space-y-2">
                {dailyQuestion.options.map((opt, idx) => {
                  const isPicked = selectedOption === idx;
                  const isCorrect = idx === dailyQuestion.correctIndex;
                  const revealed = selectedOption !== null;

                  let styleClass =
                    'border-[var(--color-ink-line)] bg-[var(--color-paper)] hover:border-[var(--color-saffron-400)]';
                  if (revealed) {
                    if (isCorrect) {
                      styleClass =
                        'border-[var(--color-emeraldx-500)] bg-[var(--color-emeraldx-500)]/10 text-[var(--color-ink)]';
                    } else if (isPicked) {
                      styleClass =
                        'border-[var(--color-danger)] bg-[var(--color-danger)]/10 text-[var(--color-ink)]';
                    } else {
                      styleClass = 'border-[var(--color-ink-line)] bg-[var(--color-paper)] opacity-65';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleSelectDailyOption(idx)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                    >
                      <span>{opt}</span>
                      {revealed && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-emeraldx-500)]" />
                      )}
                      {revealed && isPicked && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-[var(--color-danger)]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="rounded-xl border border-[var(--color-ink-line)] bg-[var(--color-paper-dim)] p-3.5 space-y-2 text-xs">
                  <p className="font-semibold text-[var(--color-ink)]">
                    {selectedOption === dailyQuestion.correctIndex
                      ? 'Correct! Daily streak updated.'
                      : 'Saved to your Mistakes Notebook for review.'}
                  </p>
                  <p className="text-[var(--color-ink-soft)]">{dailyQuestion.explanation}</p>
                  <div className="flex flex-wrap items-center gap-3 pt-0.5">
                    <button
                      type="button"
                      onClick={handleExplainDailyInHomeChat}
                      className="btn-primary py-1.5 px-3 text-xs"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Ask Sarthi to explain
                    </button>
                    <Link
                      to={`/sarthi?q=${encodeURIComponent(dailyQuestion.question)}`}
                      className="btn-text py-0.5 text-xs"
                    >
                      Open in Full Tutor <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-[var(--color-ink-soft)]">
              No daily question available for Class {dqLevel}.
            </p>
          )}
        </div>
      </section>

      {/* Featured YouTube Chapter Lessons & Free Courses */}
      <section className="container-x space-y-8">
        {/* Featured Class 8–12 YouTube Lessons */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="datum">YouTube One-Shot &amp; Chapter Lessons</p>
              <h2 className="section-title mt-1">Featured Video Lessons</h2>
            </div>
            <Link to="/my-class" className="btn-text">
              Browse all Class 8–12 videos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredVideoChapters.map(({ chapter, channel }) => (
              <Link
                key={chapter.id}
                to={`/my-class?level=${chapter.level}&chapter=${chapter.id}`}
                className="card overflow-hidden flex flex-col"
              >
                <div className="relative aspect-video bg-[var(--color-paper-deep)]">
                  {chapter.youtubeId && (
                    <img
                      src={`https://i.ytimg.com/vi/${chapter.youtubeId}/mqdefault.jpg`}
                      alt={chapter.youtubeTitle || chapter.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="badge-soft absolute bottom-2 left-2">
                    <PlayCircle className="h-3.5 w-3.5 text-[var(--color-saffron-500)]" />
                    Class {chapter.level}
                  </span>
                </div>
                <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="datum">{chapter.subject}</p>
                    <h3 className="text-sm font-bold text-[var(--color-ink)] mt-1 line-clamp-2">
                      {chapter.title}
                    </h3>
                  </div>
                  <p className="text-xs text-[var(--color-ink-mute)] pt-2">{channel}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Featured Skill Courses */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="datum">Curated Skill Catalog</p>
              <h2 className="section-title mt-1">Featured Free Courses</h2>
              <p className="text-xs text-[var(--color-ink-mute)] mt-1">
                {t('courses.illustrativeFigures', lang)}
              </p>
            </div>
            <Link to="/courses" className="btn-text">
              View all 40 courses <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.map((course) => (
                <div
                  key={course.slug}
                  data-group={course.group}
                  className="card course-ticket flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/9] bg-[var(--color-paper-deep)] overflow-hidden">
                      <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="course-ticket-group">{course.group}</span>
                          <span className="chip !py-0 !px-1.5 !text-[10px]">
                            {t('courses.sampleBadge', lang)}
                          </span>
                        </div>
                        <span className="chip text-[11px]">{course.priceLabel}</span>
                      </div>
                      <h3 className="text-base font-bold text-[var(--color-ink)] line-clamp-2">
                        {course.title}
                      </h3>
                      <p className="text-xs text-[var(--color-ink-soft)] line-clamp-2">
                        {course.provider} · {course.duration}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 pb-4 flex items-center justify-between gap-2">
                    <Link
                      to={`/learn/${course.slug}`}
                      className="btn-primary py-1.5 px-3 text-xs"
                    >
                      Start Learning
                    </Link>
                    <Link
                      to={`/courses/${course.slug}`}
                      className="text-xs font-semibold text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}
