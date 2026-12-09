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
import AiDisclaimer from '../components/AiDisclaimer';
import AiErrorBanner from '../components/AiErrorBanner';
import SarthiChalkboard from '../components/SarthiChalkboard';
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
  checkServerGeminiConfigured,
  generateChapterPack,
  getFriendlyAiErrorMessage,
  hasConfiguredAiKey,
  isAiError,
} from '../lib/ai';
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
  const [aiReady, setAiReady] = useState(() => hasConfiguredAiKey());
  const [aiBoardMode, setAiBoardMode] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiTurns, setAiTurns] = useState<InlineAiTurn[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<AiError | null>(null);
  const [aiListening, setAiListening] = useState(false);
  const [aiVoiceError, setAiVoiceError] = useState<string | null>(null);
  const [aiSpeakingId, setAiSpeakingId] = useState<string | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);
  const packAbortRef = useRef<AbortController | null>(null);
  const stopListenRef = useRef<(() => void) | null>(null);
  const aiPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    checkServerGeminiConfigured().then((serverOk) => {
      setAiReady(serverOk || hasConfiguredAiKey());
    });
    const sync = () => {
      setProgress(loadProgress());
      setLanguage(loadPreferences().language);
      setAiReady(hasConfiguredAiKey());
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
    () => (activeChapter ? getChapterVideos(activeChapter.id) : []),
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

      const res = await askClassTutor({
        level: classLevel,
        chapter: activeChapter,
        question: trimmed,
        language,
        forceBoard: useBoard,
        history,
        signal: controller.signal,
      });

      if (res.cancelled) return;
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
      ? `${turn.board.formula ? `Formula: ${turn.board.formula}. ` : ''}${turn.board.steps
          .map((s) => s.say || s.board)
          .join('. ')}. Answer: ${turn.board.answer}`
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
          <span className="kicker">NCERT & Board Study Hub · Classes 8–12</span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip-accent">
              <Flame className="w-3.5 h-3.5" /> {progress.dailyStreak.count}-day streak
            </span>
            <span className="chip">
              <Award className="w-3.5 h-3.5 text-[var(--color-marigold)]" />
              {totalBadgesCount} badges earned
            </span>
            <Link to="/planner" className="btn-ghost py-1.5 px-3 text-xs">
              <Calendar className="w-3.5 h-3.5" /> Exam Planner
            </Link>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="section-title">My Class {classLevel} Portal</h1>
            <p className="type-lede mt-1">
              Curated YouTube lessons, revision notes, chapter quizzes, and instant Sarthi doubt solving.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select class level">
            {CLASS_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setClassLevel(lvl)}
                aria-pressed={classLevel === lvl}
                className="filter-pill font-semibold"
              >
                <GraduationCap className="w-4 h-4" />
                Class {lvl}
                {lvl === 8 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-saffron-500)] text-[var(--color-on-accent)]">
                    Popular
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Daily Question of the Day */}
      {dailyQuestion && (
        <section className="panel p-5 space-y-3 border-l-4 border-l-[var(--color-saffron-500)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--color-saffron-500)]" />
              <h2 className="font-display text-lg font-semibold">
                Class {classLevel} Question of the Day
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
                  className={`text-left p-3 rounded-xl border text-sm transition ${cls}`}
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
                  ? `Correct! Streak updated to ${progress.dailyStreak.count} day(s).`
                  : 'Incorrect — added to your Mistakes Notebook for review.'}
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
            Class {classLevel} Subject Badges (Pass any chapter quiz at 60%+ to unlock)
          </h2>
          <div className="flex flex-wrap gap-2">
            {subjectBadgeStats.map(({ subject, passedCount, unlocked }) => (
              <span
                key={subject.id}
                className={unlocked ? 'chip-accent' : 'chip'}
              >
                {unlocked ? <CheckCircle2 className="w-3.5 h-3.5" /> : null}
                {subject.name}: {passedCount}/{subject.chapters.length} passed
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
              {showPrintableTest ? 'Hide Printable Test' : 'Open Printable Practice Test'}
            </button>
          ) : (
            <span className="chip">
              Earn {Math.max(0, 3 - totalBadgesCount)} more badge(s) to unlock Printable Practice Test
            </span>
          )}
        </div>
      </section>

      {/* Printable Practice Test View */}
      {canPrintPracticeTest && showPrintableTest && (
        <section className="panel p-6 space-y-4 border-2 border-[var(--color-ink)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-ink-line)] pb-3">
            <div>
              <h2 className="type-md">Class {classLevel} Printable Practice Test</h2>
              <p className="text-xs text-[var(--color-ink-mute)]">
                Unlocked with {totalBadgesCount} badges · Print or save as PDF for offline revision
              </p>
            </div>
            <button type="button" onClick={() => window.print()} className="btn-dark py-2 px-4 text-xs">
              <Printer className="w-4 h-4" /> Print Test Sheet
            </button>
          </div>
          <ol className="space-y-4 text-sm list-decimal pl-5">
            {printableQuestions.map((item, i) => (
              <li key={`${item.chapterTitle}-${i}`} className="space-y-1">
                <p className="font-medium">
                  <span className="text-xs text-[var(--color-ink-mute)] mr-2">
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
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Subjects">
        {subjects.map((sub) => (
          <button
            key={sub.id}
            type="button"
            role="tab"
            aria-selected={activeSubject?.id === sub.id}
            aria-pressed={activeSubject?.id === sub.id}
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
              Class {classLevel} {activeSubject.name} Chapters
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
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-sm flex items-start justify-between gap-2 transition ${
                        isCurrent
                          ? 'bg-[var(--color-ink)] text-[var(--color-paper)] font-semibold'
                          : 'hover:bg-[var(--color-paper-dim)]'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="text-xs opacity-75 mr-1.5">Ch {ch.number}.</span>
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
                    Class {classLevel} · {activeChapter.subject} · Chapter {activeChapter.number}
                  </span>
                  <h2 className="type-lg">{activeChapter.title}</h2>
                  {currentVideo && (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-mute)] pt-0.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-ink)]">
                        <Youtube className="w-3.5 h-3.5 text-[var(--color-saffron-500)]" />
                        {currentVideo.channel}
                      </span>
                      <span>· {Math.round(currentVideo.durationSec / 60)} min</span>
                      {currentVideo.oneShot && <span className="sticker">One Shot</span>}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {savedChapterResult && (
                    <span className="chip-accent">
                      Best Quiz: {savedChapterResult.best}/{savedChapterResult.total}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setAiOpen((v) => !v)}
                    aria-expanded={aiOpen}
                    className="btn-primary py-2 px-4 text-xs"
                  >
                    <Sparkles className="w-4 h-4" />
                    {aiOpen ? 'Hide Ask AI' : 'Ask AI'}
                  </button>
                  <Link
                    to={`/sarthi?chapter=${encodeURIComponent(activeChapter.id)}`}
                    className="btn-ghost py-2 px-3.5 text-xs"
                  >
                    <HelpCircle className="w-4 h-4" />
                    Full Sarthi Tutor
                  </Link>
                </div>
              </div>

              {/* Curated YouTube Video Embed & Switcher */}
              {currentVideo ? (
                <div className="space-y-3">
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-[var(--color-ink-line)]">
                    <iframe
                      title={currentVideo.title}
                      src={`https://www.youtube-nocookie.com/embed/${currentVideo.id}`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-mute)]">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <Youtube className="w-4 h-4 shrink-0 text-[var(--color-saffron-500)]" />
                      <span className="font-semibold text-[var(--color-ink)] truncate max-w-md">
                        {currentVideo.title}
                      </span>
                      <span>· {currentVideo.channel}</span>
                      <span>· {Math.round(currentVideo.durationSec / 60)} min</span>
                      {currentVideo.oneShot && <span className="sticker">One Shot</span>}
                    </div>
                    {chapterVideos.length > 1 && (
                      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Switch chapter video">
                        {chapterVideos.map((v, idx) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setActiveVideoIndex(idx)}
                            className="filter-pill min-h-7 py-1 px-2.5 text-xs"
                            aria-pressed={idx === activeVideoIndex}
                          >
                            Video {idx + 1}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="tonal p-4 text-sm text-[var(--color-ink-mute)]">
                  Use the revision notes, Ask AI tutor, and practice quiz below to master this chapter.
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
                        Ask AI · Class {classLevel} {activeChapter.subject} Ch. {activeChapter.number}
                      </h3>
                      <span className={aiReady ? 'chip-accent text-[11px]' : 'chip text-[11px]'}>
                        {aiReady ? 'Gemini AI Ready' : 'Offline Guide Mode'}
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
                        Board mode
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
                          aria-label="Clear AI chat"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Clear
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setAiOpen(false)}
                        className="btn-ghost py-1 px-2 text-xs"
                        aria-label="Close Ask AI panel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Quick-Action Chips */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => askInlineAi('Explain this lecture simply', false)}
                      className="chip hover:border-[var(--color-saffron-400)] cursor-pointer transition"
                    >
                      <Sparkles className="w-3 h-3 text-[var(--color-saffron-500)]" />
                      Explain this lecture simply
                    </button>
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => askInlineAi('Summarize key formulas', false)}
                      className="chip hover:border-[var(--color-saffron-400)] cursor-pointer transition"
                    >
                      Summarize key formulas
                    </button>
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => askInlineAi('Solve a numerical on Chalkboard', true)}
                      className="chip hover:border-[var(--color-saffron-400)] cursor-pointer transition"
                    >
                      <Presentation className="w-3 h-3 text-[var(--color-peacock)]" />
                      Solve a numerical on Chalkboard
                    </button>
                  </div>

                  {/* Conversation Thread */}
                  <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                    {aiTurns.length === 0 && !aiLoading ? (
                      <div className="tonal p-3.5 text-xs sm:text-sm text-[var(--color-ink-soft)]">
                        Ask any doubt about <strong>{activeChapter.title}</strong>, switch on{' '}
                        <strong>Board mode</strong> for animated step-by-step Chalkboard numericals, or tap a quick prompt above.
                      </div>
                    ) : (
                      aiTurns.map((turn) => (
                        <div
                          key={turn.id}
                          className={`rounded-xl p-3.5 space-y-2 ${
                            turn.role === 'user'
                              ? 'bg-[var(--color-ink)] text-[var(--color-paper)] ml-6 sm:ml-12'
                              : 'bg-[var(--color-paper-light)] border border-[var(--color-ink-line)] mr-2 sm:mr-6'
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
                                {turn.usedFallback ? 'Offline Study Guide' : 'Gemini AI'}
                              </span>
                              {isTtsSupported() && (
                                <button
                                  type="button"
                                  onClick={() => handleSpeakAiTurn(turn)}
                                  className="btn-ghost py-1 px-2 text-[11px]"
                                >
                                  {aiSpeakingId === turn.id ? (
                                    <>
                                      <VolumeX className="w-3 h-3" /> Stop
                                    </>
                                  ) : (
                                    <>
                                      <Volume2 className="w-3 h-3" /> Read aloud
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
                                  Step-by-step Chalkboard solution for {activeChapter.title}:
                                </p>
                              ) : null}
                              {turn.board && (
                                <SarthiChalkboard
                                  solution={turn.board}
                                  language={language}
                                  title={`Chalkboard · Ch. ${activeChapter.number}`}
                                />
                              )}
                              {turn.usedFallback && (
                                <div className="mt-2 pt-2 border-t border-[var(--color-ink-line)]">
                                  <Link to="/my-class" className="btn-text !py-0 !text-xs">
                                    Browse Class 8–12 Notes in My Class →
                                  </Link>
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
                              ? 'Gemini is preparing your step-by-step Chalkboard...'
                              : 'Gemini is thinking...'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCancelInlineAi}
                          className="btn-ghost py-1 px-2.5 text-[11px]"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>

                  <AiErrorBanner error={aiError} onDismiss={() => setAiError(null)} />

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
                          ? `Enter a ${activeChapter.subject} numerical for Chalkboard...`
                          : `Ask a doubt on ${activeChapter.title}...`
                      }
                      className="input flex-1 text-sm"
                    />
                    {isSttSupported() && (
                      <button
                        type="button"
                        onClick={handleToggleAiMic}
                        aria-label={aiListening ? 'Stop voice input' : 'Ask with voice'}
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
                      Send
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
                    Chapter Summary & Revision Notes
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
                      Ask AI to explain notes
                    </button>
                    {chapterPack && (
                      <button
                        type="button"
                        onClick={handleSpeakNotes}
                        className="btn-ghost py-1.5 px-3 text-xs"
                      >
                        {speakingNotes ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        {speakingNotes ? 'Stop' : 'Listen'}
                      </button>
                    )}
                    {packLoading ? (
                      <button
                        type="button"
                        onClick={handleCancelPack}
                        className="btn-ghost py-1.5 px-3 text-xs"
                      >
                        Cancel
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRegeneratePack(false)}
                        className="btn-ghost py-1.5 px-3 text-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Refresh Notes & Quiz
                      </button>
                    )}
                  </div>
                </div>

                <AiErrorBanner error={packError} onDismiss={() => setPackError(null)} />

                {packLoading ? (
                  <div className="py-8 text-center text-sm text-[var(--color-ink-mute)] flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Building revision pack for {activeChapter.title}...
                  </div>
                ) : chapterPack ? (
                  <div className="space-y-4">
                    {packUsedFallback && (
                      <p className="text-xs text-[var(--color-ink-mute)]">
                        Loaded smart offline study pack (add a Gemini API key in Settings for custom chapter generation).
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
                    <AiDisclaimer language={language} />
                  </div>
                ) : (
                  <div className="tonal p-4 space-y-2 text-xs text-[var(--color-ink-soft)]">
                    <p className="font-semibold text-[var(--color-ink)]">
                      Sarthi&apos;s AI is unavailable right now.
                    </p>
                    <p>
                      AI-generated revision notes and quizzes are unavailable for this chapter while
                      offline. Curated videos above and chapters with built-in packs work offline.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRegeneratePack(false)}
                      className="btn-ghost py-1.5 px-3 text-xs"
                    >
                      Try Generating Again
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
                        <h3 className="font-display text-base font-semibold">Chapter Practice Quiz</h3>
                        {savedChapterResult && (
                          <span className="sticker">
                            Best: {savedChapterResult.best}/{savedChapterResult.total} (
                            {Math.round((savedChapterResult.best / savedChapterResult.total) * 100)}%)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-ink-mute)]">
                        Score 60% or higher to pass this chapter and unlock your {activeChapter.subject} badge.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleRegeneratePack(true)}
                        disabled={packLoading}
                        className="btn-ghost py-2 px-3 text-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Generate Fresh Quiz with AI
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizOpen((v) => !v)}
                        aria-expanded={quizOpen}
                        className="btn-primary py-2 px-4 text-xs"
                      >
                        {quizOpen ? 'Hide Quiz' : 'Take Quiz'}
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
                                      className={`text-left p-3 rounded-xl border text-xs sm:text-sm transition ${cls}`}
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
                                      Ask AI to explain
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
                            Submit Chapter Quiz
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
                              Retake Quiz
                            </button>
                            <Link to="/my-learning" className="btn-text text-xs">
                              Review mistakes in My Learning →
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
