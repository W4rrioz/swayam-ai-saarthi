import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  GraduationCap,
  HelpCircle,
  Loader2,
  Mic,
  MicOff,
  Presentation,
  Printer,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
  Youtube,
} from 'lucide-react';
import AiConsentGatePanel from '../components/AiConsentGatePanel';
import AiDisclaimer from '../components/AiDisclaimer';
import AiErrorBanner from '../components/AiErrorBanner';
import AiFeedbackButtons from '../components/AiFeedbackButtons';
import SarthiChalkboard from '../components/SarthiChalkboard';
import SupportCard from '../components/SupportCard';
import YoutubeFallbackLink from '../components/YoutubeFallbackLink';
import {
  CLASS_LEVELS,
  findChapterById,
  getChapterPack,
  getChapterVideos,
  getDailyQuestionForLevel,
  getSubjectsForLevel,
} from '../data/classData';
import {
  AiError,
  askClassTutor,
  checkServerAiAvailable,
  generateChapterPack,
  getFriendlyAiErrorMessage,
  isAiError,
  isLiveAiAvailable,
} from '../lib/ai';
import { detectCrisis } from '../../shared/safety';
import { hasValidAiConsent } from '../lib/consent';
import { filterBlockedYoutubeVideos, getYoutubeEmbedUrl } from '../lib/youtube';
import { t } from '../lib/i18n';
import {
  addMistake,
  loadCachedChapterPack,
  loadLastChapterId,
  loadPreferences,
  loadProgress,
  loadSelectedClassLevel,
  recordChapterQuizScore,
  recordDailyStreak,
  saveCachedChapterPack,
  saveLastChapterId,
  saveSelectedClassLevel,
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
  ChapterPack,
  ClassChapter,
  ClassLevel,
  LearningProgress,
} from '../types/app';

interface InlineAiTurn {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  board?: BlackboardSolution;
  usedFallback?: boolean;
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

function parseClassLevelParam(raw: string | null): ClassLevel | null {
  const num = Number(raw);
  return num === 8 || num === 9 || num === 10 || num === 11 || num === 12 ? num : null;
}

function resolveRouteSelection(params: URLSearchParams): {
  level: ClassLevel;
  subjectId: string;
  chapterId: string;
} {
  const chapterParam = params.get('chapter');
  if (chapterParam) {
    const found = findChapterById(chapterParam);
    if (found) {
      return {
        level: found.level,
        subjectId: found.subjectId,
        chapterId: found.id,
      };
    }
  }

  const levelParam = parseClassLevelParam(params.get('level'));
  const level: ClassLevel = levelParam ?? loadSelectedClassLevel() ?? 8;
  const levelSubjects = getSubjectsForLevel(level);

  const subjectParam = params.get('subject')?.trim().toLowerCase();
  if (subjectParam) {
    const matchedSubject = levelSubjects.find(
      (s) =>
        s.id.toLowerCase() === subjectParam ||
        s.code.toLowerCase() === subjectParam ||
        s.name.toLowerCase() === subjectParam ||
        s.name.toLowerCase().includes(subjectParam)
    );
    if (matchedSubject) {
      return {
        level,
        subjectId: matchedSubject.id,
        chapterId: matchedSubject.chapters[0]?.id ?? '',
      };
    }
  }

  const lastId = loadLastChapterId();
  if (lastId && !levelParam) {
    const match = levelSubjects.find((s) => s.chapters.some((c) => c.id === lastId));
    if (match) {
      return { level, subjectId: match.id, chapterId: lastId };
    }
  }

  const firstSub = levelSubjects[0];
  return {
    level,
    subjectId: firstSub?.id ?? '',
    chapterId: firstSub?.chapters[0]?.id ?? '',
  };
}

export default function MyClassPage() {
  const [searchParams] = useSearchParams();
  const initialSelection = useMemo(() => resolveRouteSelection(searchParams), []);

  const [classLevel, setClassLevel] = useState<ClassLevel>(initialSelection.level);
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());
  const [language, setLanguage] = useState(() => loadPreferences().language);

  const subjects = useMemo(() => getSubjectsForLevel(classLevel), [classLevel]);

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(initialSelection.subjectId);

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId) ?? subjects[0],
    [subjects, selectedSubjectId]
  );

  const [selectedChapterId, setSelectedChapterId] = useState<string>(initialSelection.chapterId);

  useEffect(() => {
    const hasDeepLink =
      searchParams.has('chapter') || searchParams.has('level') || searchParams.has('subject');
    if (!hasDeepLink) return;
    const resolved = resolveRouteSelection(searchParams);
    setClassLevel(resolved.level);
    setSelectedSubjectId(resolved.subjectId);
    setSelectedChapterId(resolved.chapterId);
  }, [searchParams]);

  const activeChapter: ClassChapter | undefined = useMemo(() => {
    const ch = activeSubject?.chapters.find((c) => c.id === selectedChapterId);
    return ch ?? activeSubject?.chapters[0];
  }, [activeSubject, selectedChapterId]);

  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [chapterPack, setChapterPack] = useState<ChapterPack | null>(null);
  const [packLoading, setPackLoading] = useState(false);
  const [packError, setPackError] = useState<AiError | null>(null);
  const [packUsedFallback, setPackUsedFallback] = useState(false);

  // Daily question state
  const dailyQuestion = useMemo(() => getDailyQuestionForLevel(classLevel), [classLevel]);
  const [dailyChoice, setDailyChoice] = useState<number | null>(null);

  // Chapter quiz state (collapsed until asked)
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [speakingNotes, setSpeakingNotes] = useState(false);
  const [showPrintableTest, setShowPrintableTest] = useState(false);

  // Inline Ask AI tutor state
  const [aiOpen, setAiOpen] = useState(false);
  const [aiReady, setAiReady] = useState(() => isLiveAiAvailable());
  const [aiBoardMode, setAiBoardMode] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiTurns, setAiTurns] = useState<InlineAiTurn[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<AiError | null>(null);
  const [supportText, setSupportText] = useState<string | null>(null);
  const [supportHint, setSupportHint] = useState<boolean>(false);
  const [showConsentGate, setShowConsentGate] = useState(false);
  const [pendingInlineAsk, setPendingInlineAsk] = useState<{ text: string; forceBoard?: boolean } | null>(
    null
  );
  const [aiListening, setAiListening] = useState(false);
  const [aiVoiceError, setAiVoiceError] = useState<string | null>(null);
  const [aiSpeakingId, setAiSpeakingId] = useState<string | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);
  const packAbortRef = useRef<AbortController | null>(null);
  const stopListenRef = useRef<(() => void) | null>(null);
  const aiPanelRef = useRef<HTMLDivElement | null>(null);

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
      packAbortRef.current?.abort();
      stopListenRef.current?.();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    saveSelectedClassLevel(classLevel);
    const nextSubjects = getSubjectsForLevel(classLevel);
    if (!nextSubjects.some((s) => s.id === selectedSubjectId)) {
      const firstSub = nextSubjects[0];
      setSelectedSubjectId(firstSub?.id ?? '');
      setSelectedChapterId(firstSub?.chapters[0]?.id ?? '');
    }
    setDailyChoice(null);
  }, [classLevel]);

  useEffect(() => {
    if (!activeSubject) return;
    if (!activeSubject.chapters.some((c) => c.id === selectedChapterId)) {
      setSelectedChapterId(activeSubject.chapters[0]?.id ?? '');
    }
  }, [activeSubject]);

  useEffect(() => {
    if (!activeChapter) return;
    aiAbortRef.current?.abort();
    aiAbortRef.current = null;
    setAiLoading(false);
    setAiError(null);
    packAbortRef.current?.abort();
    setPackError(null);

    saveLastChapterId(activeChapter.id);
    setActiveVideoIndex(0);
    setQuizOpen(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setAiTurns([]);
    setAiInput('');
    setAiVoiceError(null);
    setAiSpeakingId(null);
    stopListenRef.current?.();
    stopListenRef.current = null;
    setAiListening(false);
    stopSpeaking();
    setSpeakingNotes(false);

    const existing = getChapterPack(activeChapter.id) ?? loadCachedChapterPack(activeChapter.id);
    if (existing) {
      setChapterPack(existing);
      setPackUsedFallback(false);
      setPackLoading(false);
      return;
    }

    if (!hasValidAiConsent()) {
      setChapterPack(null);
      setPackUsedFallback(true);
      setPackLoading(false);
      return;
    }

    const controller = new AbortController();
    packAbortRef.current = controller;
    setPackLoading(true);
    setChapterPack(null);
    generateChapterPack({ chapter: activeChapter, language, signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted || res.cancelled) return;
        setChapterPack(res.pack);
        setPackUsedFallback(res.usedFallback);
        if (res.error) setPackError(res.error);
        if (res.pack && !res.usedFallback) {
          saveCachedChapterPack(activeChapter.id, res.pack);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setPackError(
          isAiError(err) ? err : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'))
        );
      })
      .finally(() => {
        if (packAbortRef.current === controller) {
          packAbortRef.current = null;
          setPackLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [activeChapter?.id, language]);

  const chapterVideos = useMemo(
    () => (activeChapter ? filterBlockedYoutubeVideos(getChapterVideos(activeChapter.id)) : []),
    [activeChapter]
  );
  const currentVideo = chapterVideos[activeVideoIndex] ?? chapterVideos[0];

  // Subject badges unlocked across this class (>=60% on at least 1 chapter in the subject)
  const subjectBadgeStats = useMemo(() => {
    return subjects.map((sub) => {
      const passed = sub.chapters.filter((ch) => {
        const res = progress.chapterQuizScores[ch.id];
        return res && res.total > 0 && res.best / res.total >= 0.6;
      }).length;
      return {
        subject: sub,
        passedCount: passed,
        unlocked: passed >= 1,
      };
    });
  }, [subjects, progress.chapterQuizScores]);

  const unlockedSubjectBadges = subjectBadgeStats.filter((s) => s.unlocked).length;
  const totalBadgesCount = unlockedSubjectBadges + progress.badges.length;
  const canPrintPracticeTest = totalBadgesCount >= 3;

  const handleDailyAnswer = (idx: number) => {
    if (!dailyQuestion || dailyChoice !== null) return;
    setDailyChoice(idx);
    const updated = recordDailyStreak();
    setProgress(updated);
    if (idx !== dailyQuestion.correctIndex) {
      const next = addMistake({
        source: 'daily-question',
        topic: `Class ${dailyQuestion.level} ${dailyQuestion.subject} — ${dailyQuestion.chapterTitle}`,
        question: dailyQuestion.question,
        chosenAnswer: dailyQuestion.options[idx] ?? '',
        correctAnswer: dailyQuestion.options[dailyQuestion.correctIndex] ?? '',
        explanation: dailyQuestion.explanation,
      });
      setProgress(next);
    }
  };

  const handleSubmitQuiz = () => {
    if (!activeChapter || !chapterPack) return;
    const total = chapterPack.quiz.length;
    let score = 0;
    chapterPack.quiz.forEach((q, idx) => {
      const picked = quizAnswers[idx];
      if (picked === q.correctIndex) {
        score += 1;
      } else if (picked !== undefined) {
        addMistake({
          source: 'chapter-quiz',
          topic: `Class ${activeChapter.level} ${activeChapter.subject} — ${activeChapter.title}`,
          question: q.question,
          chosenAnswer: q.options[picked] ?? '',
          correctAnswer: q.options[q.correctIndex] ?? '',
          explanation: q.explanation,
        });
      }
    });
    const updated = recordChapterQuizScore(activeChapter.id, score, total);
    setProgress(updated);
    setQuizSubmitted(true);
  };

  const handleCancelPack = () => {
    packAbortRef.current?.abort();
    packAbortRef.current = null;
    setPackLoading(false);
  };

  const handleRegeneratePack = async (openQuizAfter = false) => {
    if (!activeChapter || packLoading) return;
    if (openQuizAfter) setQuizOpen(true);
    packAbortRef.current?.abort();
    const controller = new AbortController();
    packAbortRef.current = controller;

    setPackLoading(true);
    setPackError(null);
    try {
      const res = await generateChapterPack({
        chapter: activeChapter,
        language,
        signal: controller.signal,
      });
      if (res.cancelled || controller.signal.aborted) return;
      setChapterPack(res.pack);
      setPackUsedFallback(res.usedFallback);
      if (res.error) setPackError(res.error);
      if (res.pack && !res.usedFallback) {
        saveCachedChapterPack(activeChapter.id, res.pack);
      }
      setQuizAnswers({});
      setQuizSubmitted(false);
    } catch (err) {
      if (controller.signal.aborted) return;
      setPackError(
        isAiError(err) ? err : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'))
      );
    } finally {
      if (packAbortRef.current === controller) {
        packAbortRef.current = null;
        setPackLoading(false);
      }
    }
  };

  const handleSpeakNotes = () => {
    if (!chapterPack || !activeChapter) return;
    if (speakingNotes) {
      stopSpeaking();
      setSpeakingNotes(false);
      return;
    }
    const text = `${activeChapter.title}. ${chapterPack.notes
      .map((n) => `${n.heading}. ${n.points.join('. ')}`)
      .join('. ')}`;
    speakText(text, language, {
      onStart: () => setSpeakingNotes(true),
      onEnd: () => setSpeakingNotes(false),
    });
  };

  const handleCancelInlineAi = () => {
    aiAbortRef.current?.abort();
    aiAbortRef.current = null;
    setAiLoading(false);
  };

  const askInlineAi = async (rawPrompt: string, forceBoard?: boolean) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed || !activeChapter || aiLoading) return;

    if (detectCrisis(trimmed) !== 'high' && !hasValidAiConsent()) {
      setAiOpen(true);
      setPendingInlineAsk({ text: trimmed, forceBoard });
      setShowConsentGate(true);
      setAiError(null);
      return;
    }

    aiAbortRef.current?.abort();
    const controller = new AbortController();
    aiAbortRef.current = controller;

    setAiOpen(true);
    setAiVoiceError(null);
    setAiError(null);
    const useBoard = forceBoard ?? aiBoardMode;
    if (forceBoard) setAiBoardMode(true);

    const userTurn: InlineAiTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextTurns = [...aiTurns, userTurn];
    setAiTurns(nextTurns);
    setAiInput('');
    setAiLoading(true);

    window.setTimeout(() => {
      aiPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);

    try {
      const history = nextTurns
        .filter((t) => t.text)
        .slice(-6)
        .map((t) => ({ role: t.role, text: t.text ?? '' }));

      setSupportText(null);
      setSupportHint(false);
      const res = await askClassTutor({
        level: classLevel,
        chapter: activeChapter,
        chapterPack,
        question: trimmed,
        language,
        forceBoard: useBoard,
        history,
        signal: controller.signal,
      });

      if (res.cancelled) return;
      if (res.support && res.answer) {
        setSupportText(res.answer);
        return;
      }
      if (res.supportHint) {
        setSupportHint(true);
      }
      if (res.error) {
        setAiError(res.error);
      }

      const assistantTurn: InlineAiTurn = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.answer,
        board: res.board,
        usedFallback: res.usedFallback,
      };
      setAiTurns((prev) => [...prev, assistantTurn]);
    } catch (err) {
      if (controller.signal.aborted) return;
      setAiError(
        isAiError(err) ? err : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'))
      );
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

  const handleSpeakAiTurn = (turn: InlineAiTurn) => {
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

  const printableQuestions = useMemo(() => {
    const items: Array<{ chapterTitle: string; subject: string; question: string; options: string[]; correctIndex: number }> = [];
    for (const sub of subjects) {
      for (const ch of sub.chapters) {
        const pack = getChapterPack(ch.id) ?? loadCachedChapterPack(ch.id);
        if (pack?.quiz) {
          pack.quiz.slice(0, 2).forEach((q) => {
            items.push({
              chapterTitle: ch.title,
              subject: sub.name,
              question: q.question,
              options: q.options,
              correctIndex: q.correctIndex,
            });
          });
        }
        if (items.length >= 10) break;
      }
      if (items.length >= 10) break;
    }
    return items;
  }, [subjects, chapterPack]);

  const savedChapterResult = activeChapter ? progress.chapterQuizScores[activeChapter.id] : undefined;

  return (
    <div className="container-x py-8 space-y-6">
      {/* Header & Class Selector */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="kicker">{t('myClass.kicker', language)}</span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip-accent">
              <Flame className="w-3.5 h-3.5" /> {t('myClass.dayStreak', language, { count: progress.dailyStreak.count })}
            </span>
            <span className="chip">
              <Award className="w-3.5 h-3.5 text-[var(--color-marigold)]" />
              {t('myClass.badgesEarned', language, { count: totalBadgesCount })}
            </span>
            <Link to="/planner" className="btn-ghost py-1.5 px-3 text-xs">
              <Calendar className="w-3.5 h-3.5" /> {t('myClass.examPlanner', language)}
            </Link>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="section-title">{t('myClass.portalTitle', language, { level: classLevel })}</h1>
            <p className="type-lede mt-1">{t('myClass.portalSubtitle', language)}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('myClass.selectClassAria', language)}>
            {CLASS_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setClassLevel(lvl)}
                aria-pressed={classLevel === lvl}
                className="filter-pill font-semibold"
              >
                <GraduationCap className="w-4 h-4" />
                {t('common.classLabel', language)} {lvl}
                {lvl === 8 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-saffron-500)] text-[var(--color-on-accent)]">
                    {t('myClass.popular', language)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Daily Question of the Day */}
      {dailyQuestion && (
        <section className="panel p-5 space-y-3 border-s-4 border-s-[var(--color-saffron-500)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--color-saffron-500)]" />
              <h2 className="font-display text-lg font-semibold">
                {t('myClass.questionOfDay', language, { level: classLevel })}
              </h2>
            </div>
            <span className="chip">
              {dailyQuestion.subject} · {dailyQuestion.chapterTitle}
            </span>
          </div>

          <p className="text-sm sm:text-base font-medium">{dailyQuestion.question}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {dailyQuestion.options.map((opt, idx) => {
              const answered = dailyChoice !== null;
              const isCorrect = idx === dailyQuestion.correctIndex;
              const isChosen = idx === dailyChoice;
              let cls = 'border-[var(--color-ink-line)] hover:border-[var(--color-saffron-300)]';
              if (answered && isCorrect) {
                cls = 'border-[var(--color-emeraldx-500)] bg-[var(--color-emeraldx-500)]/10 font-medium';
              } else if (isChosen && !isCorrect) {
                cls = 'border-[var(--color-danger)] bg-[var(--color-saffron-50)]';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onClick={() => handleDailyAnswer(idx)}
                  className={`text-start p-3 rounded-xl border text-sm transition ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {dailyChoice !== null && (
            <div className="tonal p-3.5 text-xs sm:text-sm space-y-1">
              <p className="font-semibold">
                {dailyChoice === dailyQuestion.correctIndex
                  ? t('myClass.dailyCorrect', language, { count: progress.dailyStreak.count })
                  : t('myClass.dailyIncorrect', language)}
              </p>
              <p className="text-[var(--color-ink-soft)]">{dailyQuestion.explanation}</p>
            </div>
          )}
        </section>
      )}

      {/* Subject Badges & Printable Practice Test Banner */}
      <section className="panel p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Award className="w-4 h-4 text-[var(--color-marigold)]" />
            {t('myClass.subjectBadges', language, { level: classLevel })}
          </h2>
          <div className="flex flex-wrap gap-2">
            {subjectBadgeStats.map(({ subject, passedCount, unlocked }) => (
              <span
                key={subject.id}
                className={unlocked ? 'chip-accent' : 'chip'}
              >
                {unlocked ? <CheckCircle2 className="w-3.5 h-3.5" /> : null}
                {t('myClass.passedCount', language, {
                  subject: subject.name,
                  passed: passedCount,
                  total: subject.chapters.length,
                })}
              </span>
            ))}
          </div>
        </div>

        <div className="shrink-0">
          {canPrintPracticeTest ? (
            <button
              type="button"
              onClick={() => setShowPrintableTest((v) => !v)}
              className="btn-primary py-2 px-4 text-xs"
            >
              <Printer className="w-4 h-4" />
              {showPrintableTest
                ? t('myClass.hidePrintableTest', language)
                : t('myClass.openPrintableTest', language)}
            </button>
          ) : (
            <span className="chip">
              {t('myClass.earnBadgesUnlock', language, { count: Math.max(0, 3 - totalBadgesCount) })}
            </span>
          )}
        </div>
      </section>

      {/* Printable Practice Test View */}
      {canPrintPracticeTest && showPrintableTest && (
        <section className="panel p-6 space-y-4 border-2 border-[var(--color-ink)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-ink-line)] pb-3">
            <div>
              <h2 className="type-md">{t('myClass.printableTitle', language, { level: classLevel })}</h2>
              <p className="text-xs text-[var(--color-ink-mute)]">
                {t('myClass.printableDesc', language, { count: totalBadgesCount })}
              </p>
            </div>
            <button type="button" onClick={() => window.print()} className="btn-dark py-2 px-4 text-xs">
              <Printer className="w-4 h-4" /> {t('myClass.printTestSheet', language)}
            </button>
          </div>
          <ol className="space-y-4 text-sm list-decimal ps-5">
            {printableQuestions.map((item, i) => (
              <li key={`${item.chapterTitle}-${i}`} className="space-y-1">
                <p className="font-medium">
                  <span className="text-xs text-[var(--color-ink-mute)] me-2">
                    [{item.subject} · {item.chapterTitle}]
                  </span>
                  {item.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-[var(--color-ink-soft)]">
                  {item.options.map((opt, oIdx) => (
                    <span key={opt}>
                      {String.fromCharCode(65 + oIdx)}. {opt}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Subject Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('myClass.subjectsAria', language)}>
        {subjects.map((sub) => (
          <button
            key={sub.id}
            type="button"
            role="tab"
            aria-selected={activeSubject?.id === sub.id}
            onClick={() => {
              setSelectedSubjectId(sub.id);
              setSelectedChapterId(sub.chapters[0]?.id ?? '');
            }}
            className="filter-pill"
          >
            {sub.name} ({sub.chapters.length})
          </button>
        ))}
      </div>

      {/* Chapter List + Active Chapter Workspace */}
      {activeSubject && activeChapter && (
        <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-6 items-start">
          {/* Chapter List */}
          <aside className="panel p-3 space-y-2 max-h-[680px] overflow-y-auto">
            <h2 className="px-2 pt-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)]">
              {t('myClass.chaptersHeading', language, { level: classLevel, subject: activeSubject.name })}
            </h2>
            <ul className="space-y-1">
              {activeSubject.chapters.map((ch) => {
                const res = progress.chapterQuizScores[ch.id];
                const passed = res && res.total > 0 && res.best / res.total >= 0.6;
                const isCurrent = ch.id === activeChapter.id;
                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedChapterId(ch.id)}
                      className={`w-full text-start px-3 py-2.5 rounded-xl text-sm flex items-start justify-between gap-2 transition ${
                        isCurrent
                          ? 'bg-[var(--color-ink)] text-[var(--color-paper)] font-semibold'
                          : 'hover:bg-[var(--color-paper-dim)]'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="text-xs opacity-75 me-1.5">
                          {t('common.chapterShort', language)} {ch.number}.
                        </span>
                        {ch.title}
                      </span>
                      {passed && (
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isCurrent ? 'text-[var(--color-emeraldx-400)]' : 'text-[var(--color-emeraldx-500)]'
                          }`}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Active Chapter Lecture Panel */}
          <div className="min-w-0">
            <section className="panel p-5 sm:p-6 space-y-6">
              {/* 1. Lecture Information & Header Actions */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <span className="datum">
                    {t('myClass.chapterMeta', language, {
                      level: classLevel,
                      subject: activeChapter.subject,
                      num: activeChapter.number,
                    })}
                  </span>
                  <h2 className="type-lg">{activeChapter.title}</h2>
                  {currentVideo && (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-mute)] pt-0.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-ink)]">
                        <Youtube className="w-3.5 h-3.5 text-[var(--color-saffron-500)]" />
                        {currentVideo.channel}
                      </span>
                      <span>
                        · {Math.round(currentVideo.durationSec / 60)} {t('common.min', language)}
                      </span>
                      {currentVideo.oneShot && (
                        <span className="sticker">{t('myClass.oneShot', language)}</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {savedChapterResult && (
                    <span className="chip-accent">
                      {t('myClass.bestQuiz', language, {
                        best: savedChapterResult.best,
                        total: savedChapterResult.total,
                      })}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setAiOpen((v) => !v)}
                    aria-expanded={aiOpen}
                    className="btn-primary py-2 px-4 text-xs"
                  >
                    <Sparkles className="w-4 h-4" />
                    {aiOpen ? t('myClass.hideAskAi', language) : t('myClass.askAi', language)}
                  </button>
                  <Link
                    to={`/sarthi?chapter=${encodeURIComponent(activeChapter.id)}`}
                    className="btn-ghost py-2 px-3.5 text-xs"
                  >
                    <HelpCircle className="w-4 h-4" />
                    {t('myClass.fullSarthiTutor', language)}
                  </Link>
                </div>
              </div>

              {/* Curated YouTube Video Embed & Switcher */}
              {currentVideo ? (
                <div className="space-y-3">
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-[var(--color-ink-line)]">
                    <iframe
                      title={currentVideo.title}
                      src={getYoutubeEmbedUrl(currentVideo.id)}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <YoutubeFallbackLink videoId={currentVideo.id} language={language} />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-mute)]">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <Youtube className="w-4 h-4 shrink-0 text-[var(--color-saffron-500)]" />
                      <span className="font-semibold text-[var(--color-ink)] truncate max-w-md">
                        {currentVideo.title}
                      </span>
                      <span>· {currentVideo.channel}</span>
                      <span>
                        · {Math.round(currentVideo.durationSec / 60)} {t('common.min', language)}
                      </span>
                      {currentVideo.oneShot && (
                        <span className="sticker">{t('myClass.oneShot', language)}</span>
                      )}
                    </div>
                    {chapterVideos.length > 1 && (
                      <div
                        className="flex flex-wrap gap-1.5"
                        role="group"
                        aria-label={t('myClass.switchVideoAria', language)}
                      >
                        {chapterVideos.map((v, idx) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setActiveVideoIndex(idx)}
                            className="filter-pill min-h-7 py-1 px-2.5 text-xs"
                            aria-pressed={idx === activeVideoIndex}
                          >
                            {t('myClass.videoN', language, { n: idx + 1 })}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="tonal p-4 text-sm text-[var(--color-ink-mute)]">
                  {t('myClass.noVideoDesc', language)}
                </div>
              )}

              {/* 2. Inline Gemini Ask AI Doubt Box */}
              {aiOpen && (
                <div
                  ref={aiPanelRef}
                  className="rounded-2xl border border-[var(--color-saffron-200)] bg-[var(--color-paper-dim)]/65 p-4 sm:p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Bot className="w-5 h-5 text-[var(--color-saffron-500)]" />
                      <h3 className="font-display text-base font-semibold">
                        {t('myClass.askAiHeading', language, {
                          level: classLevel,
                          subject: activeChapter.subject,
                          num: activeChapter.number,
                        })}
                      </h3>
                      <span className={aiReady ? 'chip-accent text-[11px]' : 'chip text-[11px]'}>
                        {aiReady ? t('myClass.geminiReady', language) : t('myClass.offlineGuideMode', language)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setAiBoardMode((v) => !v)}
                        aria-pressed={aiBoardMode}
                        className={`filter-pill min-h-7 py-1 px-2.5 text-xs ${
                          aiBoardMode ? 'bg-[var(--color-ink)] text-[var(--color-paper)]' : ''
                        }`}
                      >
                        <Presentation className="w-3.5 h-3.5" />
                        {t('myClass.boardMode', language)}
                      </button>
                      {aiTurns.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            handleCancelInlineAi();
                            stopSpeaking();
                            setAiSpeakingId(null);
                            setAiError(null);
                            setAiTurns([]);
                          }}
                          className="btn-ghost py-1 px-2.5 text-xs"
                          aria-label={t('chat.clearChats', language)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {t('chat.clearChats', language)}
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

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip text-[11px]">
                      {t('tutor.contextChip', language, {
                        level: classLevel,
                        subject: activeChapter.subject,
                        number: activeChapter.number,
                      })}
                    </span>
                  </div>

                  {/* Quick-Action Chips */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => askInlineAi(t('myClass.quickExplain', language), false)}
                      className="chip hover:border-[var(--color-saffron-400)] cursor-pointer transition"
                    >
                      <Sparkles className="w-3 h-3 text-[var(--color-saffron-500)]" />
                      {t('myClass.quickExplain', language)}
                    </button>
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => askInlineAi(t('myClass.quickFormulas', language), false)}
                      className="chip hover:border-[var(--color-saffron-400)] cursor-pointer transition"
                    >
                      {t('myClass.quickFormulas', language)}
                    </button>
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => askInlineAi(t('myClass.quickNumerical', language), true)}
                      className="chip hover:border-[var(--color-saffron-400)] cursor-pointer transition"
                    >
                      <Presentation className="w-3 h-3 text-[var(--color-peacock)]" />
                      {t('myClass.quickNumerical', language)}
                    </button>
                  </div>

                  {/* Conversation Thread */}
                  <div className="space-y-3 max-h-[420px] overflow-y-auto pe-1">
                    {aiTurns.length === 0 && !aiLoading ? (
                      <div className="tonal p-3.5 text-xs sm:text-sm text-[var(--color-ink-soft)]">
                        {t('myClass.emptyAiPart1', language)}{' '}
                        <strong>{activeChapter.title}</strong>
                        {t('myClass.emptyAiPart2', language)}{' '}
                        <strong>{t('myClass.boardMode', language)}</strong>{' '}
                        {t('myClass.emptyAiPart3', language)}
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
                              {turn.text ? (
                                renderFormattedText(turn.text)
                              ) : turn.board ? (
                                <p className="text-xs text-[var(--color-ink-mute)]">
                                  {t('myClass.chalkboardFor', language, { title: activeChapter.title })}
                                </p>
                              ) : null}
                              {turn.board && (
                                <SarthiChalkboard
                                  solution={turn.board}
                                  language={language}
                                  title={t('myClass.chalkboardTitle', language, { num: activeChapter.number })}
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
                                <div className="pt-1 flex justify-end">
                                  <AiFeedbackButtons
                                    action={turn.board ? 'class-tutor-board' : 'class-tutor-text'}
                                    language={language}
                                    classLevel={classLevel}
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
                          <span>
                            {aiBoardMode
                              ? t('myClass.loadingBoard', language)
                              : t('myClass.loadingThink', language)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCancelInlineAi}
                          className="btn-ghost py-1 px-2.5 text-[11px]"
                        >
                          {t('common.cancel', language)}
                        </button>
                      </div>
                    )}
                  </div>

                  {showConsentGate && (
                    <AiConsentGatePanel
                      language={language}
                      compact
                      onGranted={() => {
                        setShowConsentGate(false);
                        const next = pendingInlineAsk;
                        setPendingInlineAsk(null);
                        if (next) {
                          void askInlineAi(next.text, next.forceBoard);
                        }
                      }}
                      onDeclineOffline={() => {
                        setShowConsentGate(false);
                        if (pendingInlineAsk && detectCrisis(pendingInlineAsk.text) === 'moderate') {
                          setSupportHint(true);
                        }
                        setPendingInlineAsk(null);
                      }}
                    />
                  )}
                  {supportText && <SupportCard language={language} customText={supportText} compact />}
                  {supportHint && !supportText && (
                    <SupportCard variant="hint" language={language} />
                  )}
                  <AiErrorBanner error={aiError} onDismiss={() => setAiError(null)} language={language} />

                  {aiVoiceError && (
                    <p className="text-xs text-[var(--color-danger)]">{aiVoiceError}</p>
                  )}

                  {/* Doubt Input Bar */}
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
                      placeholder={
                        aiBoardMode
                          ? t('myClass.inputBoardPlaceholder', language, { subject: activeChapter.subject })
                          : t('myClass.inputDoubtPlaceholder', language, { title: activeChapter.title })
                      }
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

              {/* 3. Notes Inside: Chapter Summary & Revision Notes */}
              <div className="border-t border-[var(--color-ink-line)] pt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="type-md flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[var(--color-peacock)]" />
                    {t('myClass.notesHeading', language)}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        askInlineAi(
                          `Explain the key concepts and revision notes for Chapter ${activeChapter.number}: ${activeChapter.title} simply with an everyday example.`,
                          false
                        )
                      }
                      className="btn-ghost py-1.5 px-3 text-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[var(--color-saffron-500)]" />
                      {t('myClass.askExplainNotes', language)}
                    </button>
                    {chapterPack && (
                      <button
                        type="button"
                        onClick={handleSpeakNotes}
                        className="btn-ghost py-1.5 px-3 text-xs"
                      >
                        {speakingNotes ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        {speakingNotes ? t('common.stop', language) : t('common.speak', language)}
                      </button>
                    )}
                    {packLoading ? (
                      <button
                        type="button"
                        onClick={handleCancelPack}
                        className="btn-ghost py-1.5 px-3 text-xs"
                      >
                        {t('common.cancel', language)}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRegeneratePack(false)}
                        className="btn-ghost py-1.5 px-3 text-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {t('myClass.refreshNotesQuiz', language)}
                      </button>
                    )}
                  </div>
                </div>

                <AiErrorBanner error={packError} onDismiss={() => setPackError(null)} />

                {packLoading ? (
                  <div className="py-8 text-center text-sm text-[var(--color-ink-mute)] flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />{' '}
                    {t('myClass.buildingPack', language, { title: activeChapter.title })}
                  </div>
                ) : chapterPack ? (
                  <div className="space-y-4">
                    {packUsedFallback && (
                      <p className="text-xs text-[var(--color-ink-mute)]">
                        {t('myClass.offlinePackBanner', language)}
                      </p>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {chapterPack.notes.map((sec) => (
                        <div key={sec.heading} className="tonal p-4 space-y-2">
                          <h4 className="font-semibold text-sm">{sec.heading}</h4>
                          <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--color-ink-soft)]">
                            {sec.points.map((pt) => (
                              <li key={pt}>• {pt}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <AiDisclaimer language={language} />
                      {!packUsedFallback && (
                        <AiFeedbackButtons
                          key={`pack-${activeChapter.id}`}
                          action="chapter-pack"
                          language={language}
                          classLevel={classLevel}
                          compact
                        />
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="tonal p-4 space-y-2 text-xs text-[var(--color-ink-soft)]">
                    <p className="font-semibold text-[var(--color-ink)]">
                      {t('myClass.aiUnavailableTitle', language)}
                    </p>
                    <p>{t('myClass.aiUnavailableNotesDesc', language)}</p>
                    <button
                      type="button"
                      onClick={() => handleRegeneratePack(false)}
                      className="btn-ghost py-1.5 px-3 text-xs"
                    >
                      {t('myClass.tryGeneratingAgain', language)}
                    </button>
                  </div>
                )}
              </div>

              {/* 4. Quiz When Asked: Chapter Quiz Launcher + Expandable Practice Quiz */}
              {chapterPack && (
                <div className="border-t border-[var(--color-ink-line)] pt-5 space-y-5">
                  <div className="tonal p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <ClipboardCheck className="w-4 h-4 text-[var(--color-saffron-500)]" />
                        <h3 className="font-display text-base font-semibold">
                          {t('myClass.chapterPracticeQuiz', language)}
                        </h3>
                        {savedChapterResult && (
                          <span className="sticker">
                            {t('myClass.bestScore', language, {
                              best: savedChapterResult.best,
                              total: savedChapterResult.total,
                              pct: Math.round((savedChapterResult.best / savedChapterResult.total) * 100),
                            })}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-ink-mute)]">
                        {t('myClass.passPrompt', language, { subject: activeChapter.subject })}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/my-learning?tab=assessments&level=${classLevel}&subject=${encodeURIComponent(selectedSubjectId)}`}
                        className="btn-text py-1.5 px-2 text-xs"
                      >
                        {t('myClass.subjectMockTestLink', language)}
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRegeneratePack(true)}
                        disabled={packLoading}
                        className="btn-ghost py-2 px-3 text-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {t('myClass.generateFreshQuiz', language)}
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizOpen((v) => !v)}
                        aria-expanded={quizOpen}
                        className="btn-primary py-2 px-4 text-xs"
                      >
                        {quizOpen ? t('myClass.hideQuiz', language) : t('myClass.takeQuiz', language)}
                      </button>
                    </div>
                  </div>

                  {quizOpen && (
                    <div className="space-y-5 pt-1">
                      <div className="space-y-5">
                        {chapterPack.quiz.map((q, qIdx) => {
                          const chosen = quizAnswers[qIdx];
                          const chosenText = chosen !== undefined ? (q.options[chosen] ?? '') : '';
                          const correctText = q.options[q.correctIndex] ?? '';
                          return (
                            <div
                              key={q.question}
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
                                  if (quizSubmitted) {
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
                                      disabled={quizSubmitted}
                                      onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                                      className={`text-start p-3 rounded-xl border text-xs sm:text-sm transition ${cls}`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                              {quizSubmitted && (
                                <div className="text-xs text-[var(--color-ink-soft)] bg-[var(--color-paper-dim)] p-2.5 rounded-lg flex flex-wrap items-center justify-between gap-2">
                                  <span>{q.explanation}</span>
                                  {chosen !== q.correctIndex && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        askInlineAi(
                                          `Explain why the correct answer to '${q.question}' is '${correctText}' instead of '${chosenText}'`,
                                          false
                                        )
                                      }
                                      className="btn-text text-xs py-0"
                                    >
                                      <Sparkles className="w-3.5 h-3.5" />
                                      {t('myClass.askExplainQuestion', language)}
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        {!quizSubmitted ? (
                          <button
                            type="button"
                            disabled={Object.keys(quizAnswers).length < chapterPack.quiz.length}
                            onClick={handleSubmitQuiz}
                            className="btn-primary"
                          >
                            {t('myClass.submitChapterQuiz', language)}
                          </button>
                        ) : (
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setQuizAnswers({});
                                setQuizSubmitted(false);
                              }}
                              className="btn-ghost"
                            >
                              {t('myClass.retakeQuiz', language)}
                            </button>
                            <Link to="/my-learning" className="btn-text text-xs">
                              {t('myClass.reviewMistakesLink', language)}
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
