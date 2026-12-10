import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  HelpCircle,
  Layers,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import AiConsentGatePanel from '../components/AiConsentGatePanel';
import AiDisclaimer from '../components/AiDisclaimer';
import AiErrorBanner from '../components/AiErrorBanner';
import AiFeedbackButtons from '../components/AiFeedbackButtons';
import ImageUploadConsentPanel from '../components/ImageUploadConsentPanel';
import SarthiChalkboard from '../components/SarthiChalkboard';
import SupportCard from '../components/SupportCard';
import {
  CLASS_LEVELS,
  CLASS_SUBJECTS_BY_LEVEL,
  SAMPLE_CHALKBOARD_EXAMPLES,
  findChapterById,
  getChapterPack,
  getChaptersForSubject,
  getSubjectsForLevel,
  type SampleChalkboardExample,
} from '../data/classData';
import {
  AiError,
  askClassTutor,
  checkServerAiAvailable,
  extractDoubtFromPhoto,
  generateChapterPack,
  getFriendlyAiErrorMessage,
  isAiError,
  isLiveAiAvailable,
  looksNumerical,
} from '../lib/ai';
import { detectCrisis } from '../../shared/safety';
import { hasValidAiConsent } from '../lib/consent';
import { SUPPORTED_LANGUAGES, t } from '../lib/i18n';
import { hasImageUploadConsent, recordImageUploadConsent } from '../lib/imageConsent';
import { MAX_QUESTION_LENGTH } from '../../shared/prompts';
import {
  addMistake,
  loadCachedChapterPack,
  loadPreferences,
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
  LanguageCode,
} from '../types/app';

interface TutorTurn {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  board?: BlackboardSolution;
  usedFallback?: boolean;
  label?: string;
}

export function SarthiTutorPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialChapterParam = searchParams.get('chapter');
  const prefs = useMemo(() => loadPreferences(), []);

  const initialSetup = useMemo(() => {
    if (initialChapterParam) {
      const found = findChapterById(initialChapterParam);
      if (found) {
        return {
          level: found.level,
          subjectId: found.subjectId,
          chapterId: found.id,
        };
      }
    }
    const savedLevel = loadSelectedClassLevel() ?? 8;
    const subjects = getSubjectsForLevel(savedLevel);
    const firstSubject = subjects[0];
    const firstChapter = firstSubject?.chapters[0];
    return {
      level: savedLevel,
      subjectId: firstSubject?.id ?? '',
      chapterId: firstChapter?.id ?? '',
    };
  }, [initialChapterParam]);

  const [level, setLevel] = useState<ClassLevel>(initialSetup.level);
  const [subjectId, setSubjectId] = useState<string>(initialSetup.subjectId);
  const [chapterId, setChapterId] = useState<string>(initialSetup.chapterId);
  const [language, setLanguage] = useState<LanguageCode>(prefs.language);

  const [activeTab, setActiveTab] = useState<'tutor' | 'quiz'>('tutor');
  const [boardMode, setBoardMode] = useState<boolean>(false);
  const [question, setQuestion] = useState<string>('');
  const [turns, setTurns] = useState<TutorTurn[]>([]);
  const [isAsking, setIsAsking] = useState<boolean>(false);
  const [askError, setAskError] = useState<AiError | null>(null);
  const [supportText, setSupportText] = useState<string | null>(null);
  const [supportHint, setSupportHint] = useState<boolean>(false);
  const [showConsentGate, setShowConsentGate] = useState<boolean>(false);
  const [pendingAsk, setPendingAsk] = useState<{ text: string; forceBoard?: boolean } | null>(null);

  // Photo-a-doubt states (no image binary or data URL persisted anywhere)
  const [photoConsentGiven, setPhotoConsentGiven] = useState<boolean>(() =>
    hasImageUploadConsent()
  );
  const [showPhotoConsent, setShowPhotoConsent] = useState<boolean>(false);
  const [extractingPhoto, setExtractingPhoto] = useState<boolean>(false);
  const [pendingPhotoQuestion, setPendingPhotoQuestion] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const photoAbortRef = useRef<AbortController | null>(null);

  // Voice states
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speakingTurnId, setSpeakingTurnId] = useState<string | null>(null);
  const stopListeningRef = useRef<(() => void) | null>(null);
  const askAbortRef = useRef<AbortController | null>(null);
  const packAbortRef = useRef<AbortController | null>(null);

  // Chapter quiz states
  const [chapterPack, setChapterPack] = useState<ChapterPack | null>(null);
  const [packLoading, setPackLoading] = useState<boolean>(false);
  const [packError, setPackError] = useState<AiError | null>(null);
  const [packFallback, setPackFallback] = useState<boolean>(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const consumedQueryRef = useRef<string | null>(null);

  const subjects = useMemo(() => CLASS_SUBJECTS_BY_LEVEL[level] ?? getSubjectsForLevel(level), [level]);
  const chapters = useMemo(() => getChaptersForSubject(level, subjectId), [level, subjectId]);
  const currentChapter: ClassChapter | undefined = useMemo(
    () => chapters.find((c) => c.id === chapterId) ?? chapters[0],
    [chapters, chapterId]
  );

  // Sync URL ?chapter= when chapter changes (preserving other params such as ?q=)
  useEffect(() => {
    if (currentChapter) {
      saveSelectedClassLevel(level);
      saveLastChapterId(currentChapter.id);
      if (searchParams.get('chapter') !== currentChapter.id) {
        const next = new URLSearchParams(searchParams);
        next.set('chapter', currentChapter.id);
        setSearchParams(next, { replace: true });
      }
    }
  }, [level, currentChapter, searchParams, setSearchParams]);

  // Load chapter pack whenever currentChapter changes
  useEffect(() => {
    if (!currentChapter) return;
    packAbortRef.current?.abort();
    setSelectedOptions({});
    setQuizSubmitted(false);
    setQuizScore(0);
    setPackError(null);

    const prebuilt = getChapterPack(currentChapter.id);
    if (prebuilt) {
      setChapterPack(prebuilt);
      setPackFallback(false);
      setPackLoading(false);
      return;
    }

    const cached = loadCachedChapterPack(currentChapter.id);
    if (cached) {
      setChapterPack(cached);
      setPackFallback(false);
      setPackLoading(false);
      return;
    }

    if (!hasValidAiConsent()) {
      setChapterPack(null);
      setPackFallback(true);
      setPackLoading(false);
      return;
    }

    const controller = new AbortController();
    packAbortRef.current = controller;
    setPackLoading(true);
    generateChapterPack({ chapter: currentChapter, language, signal: controller.signal })
      .then(({ pack, usedFallback, error, cancelled }) => {
        if (controller.signal.aborted || cancelled) return;
        setChapterPack(pack);
        setPackFallback(usedFallback);
        if (error) setPackError(error);
        if (pack && !usedFallback) {
          saveCachedChapterPack(currentChapter.id, pack);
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
  }, [currentChapter, language]);

  // Sync global language changes from header/Settings & cleanup speech/mic/requests on unmount
  useEffect(() => {
    const sync = () => setLanguage(loadPreferences().language);
    const syncConsent = () => {
      setPhotoConsentGiven(hasImageUploadConsent());
      setShowPhotoConsent(false);
      setPendingPhotoQuestion(null);
    };
    window.addEventListener('swayam:storage-updated', sync);
    window.addEventListener('swayam:session-reset', sync);
    window.addEventListener('swayam:session-reset', syncConsent);
    return () => {
      window.removeEventListener('swayam:storage-updated', sync);
      window.removeEventListener('swayam:session-reset', sync);
      window.removeEventListener('swayam:session-reset', syncConsent);
      askAbortRef.current?.abort();
      packAbortRef.current?.abort();
      photoAbortRef.current?.abort();
      stopListeningRef.current?.();
      stopSpeaking();
    };
  }, []);

  const handleSelectLevel = (nextLevel: ClassLevel) => {
    setLevel(nextLevel);
    const nextSubjects = getSubjectsForLevel(nextLevel);
    const firstSub = nextSubjects[0];
    setSubjectId(firstSub?.id ?? '');
    setChapterId(firstSub?.chapters[0]?.id ?? '');
  };

  const handleSelectSubject = (nextSubId: string) => {
    setSubjectId(nextSubId);
    const nextChaps = getChaptersForSubject(level, nextSubId);
    setChapterId(nextChaps[0]?.id ?? '');
  };

  const starterPrompts = useMemo(() => {
    const title = currentChapter?.title ?? (language === 'hi' ? 'यह अध्याय' : 'this chapter');
    const subj = currentChapter?.subject ?? (language === 'hi' ? 'यह विषय' : 'this subject');
    return [
      t('tutor.starterExplain', language, { title }),
      t('tutor.starterNumerical', language, { title }),
      t('tutor.starterMistakes', language, { level, subject: subj, title }),
      t('tutor.starterSummary', language, { title }),
    ];
  }, [currentChapter, level, language]);

  const handleCancelAsk = useCallback(() => {
    askAbortRef.current?.abort();
    askAbortRef.current = null;
    setIsAsking(false);
  }, []);

  const handleRequestPhotoUpload = () => {
    if (extractingPhoto || isAsking) return;
    if (!hasValidAiConsent()) {
      setShowConsentGate(true);
      return;
    }
    if (hasImageUploadConsent()) {
      setPhotoConsentGiven(true);
      photoInputRef.current?.click();
      return;
    }
    setShowPhotoConsent(true);
  };

  const handleAcceptPhotoConsent = () => {
    recordImageUploadConsent();
    setPhotoConsentGiven(true);
    setShowPhotoConsent(false);
    photoInputRef.current?.click();
  };

  const handleCancelPhotoExtract = () => {
    photoAbortRef.current?.abort();
    photoAbortRef.current = null;
    setExtractingPhoto(false);
  };

  const handlePhotoFileSelected = async (file: File | undefined) => {
    if (!file || extractingPhoto) return;
    if (!hasImageUploadConsent()) {
      setShowPhotoConsent(true);
      return;
    }

    photoAbortRef.current?.abort();
    const controller = new AbortController();
    photoAbortRef.current = controller;
    setExtractingPhoto(true);
    setAskError(null);

    try {
      const res = await extractDoubtFromPhoto(file, {
        language,
        signal: controller.signal,
      });
      if (res.cancelled || controller.signal.aborted) return;
      if (!res.usedFallback && res.question) {
        setPendingPhotoQuestion(res.question);
      } else if (res.error) {
        setAskError(res.error);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setAskError(
        isAiError(err) ? err : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'))
      );
    } finally {
      if (photoAbortRef.current === controller) {
        photoAbortRef.current = null;
        setExtractingPhoto(false);
      }
    }
  };

  const handleCancelPack = useCallback(() => {
    packAbortRef.current?.abort();
    packAbortRef.current = null;
    setPackLoading(false);
  }, []);

  const submitQuestion = useCallback(
    async (rawText: string, overrideForceBoard?: boolean) => {
      const trimmed = rawText.trim();
      if (!trimmed || isAsking) return;

      if (detectCrisis(trimmed) !== 'high' && !hasValidAiConsent()) {
        setPendingAsk({ text: trimmed, forceBoard: overrideForceBoard });
        setShowConsentGate(true);
        setAskError(null);
        return;
      }

      askAbortRef.current?.abort();
      const controller = new AbortController();
      askAbortRef.current = controller;

      setActiveTab('tutor');
      setQuestion('');
      setVoiceError(null);
      setAskError(null);
      setSupportText(null);
      setSupportHint(false);

      const userTurn: TutorTurn = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };
      setTurns((prev) => [...prev, userTurn]);
      setIsAsking(true);

      const historyPayload = turns
        .filter((t) => t.text)
        .slice(-4)
        .map((t) => ({ role: t.role, text: t.text ?? '' }));

      try {
        const useBoard = overrideForceBoard ?? (boardMode || looksNumerical(trimmed));
        const res = await askClassTutor({
          level,
          chapter: currentChapter,
          chapterPack,
          question: trimmed,
          language,
          forceBoard: useBoard,
          history: historyPayload,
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
          setAskError(res.error);
        }

        const assistantTurn: TutorTurn = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.answer,
          board: res.board,
          usedFallback: res.usedFallback,
          label: currentChapter
            ? `${t('common.classLabel', language)} ${level} ${currentChapter.subject} · ${t('common.chapterShort', language)} ${currentChapter.number}`
            : `${t('common.classLabel', language)} ${level}`,
        };
        setTurns((prev) => [...prev, assistantTurn]);
        recordDailyStreak();
        setTimeout(() => {
          chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 80);
      } catch (err) {
        if (controller.signal.aborted) return;
        setAskError(
          isAiError(err) ? err : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'))
        );
      } finally {
        if (askAbortRef.current === controller) {
          askAbortRef.current = null;
          setIsAsking(false);
        }
      }
    },
    [isAsking, turns, boardMode, level, currentChapter, chapterPack, language]
  );

  // Consume ?q= query param from Home/Search deep-links and ask Sarthi immediately
  useEffect(() => {
    const qParam = searchParams.get('q')?.trim();
    if (!qParam || consumedQueryRef.current === qParam) return;
    consumedQueryRef.current = qParam;
    void submitQuestion(qParam);
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, submitQuestion]);

  const handleLoadSampleBoard = (sample: SampleChalkboardExample) => {
    setActiveTab('tutor');
    const userTurn: TutorTurn = {
      id: `sample-u-${Date.now()}`,
      role: 'user',
      text: sample.prompt,
    };
    const boardTurn: TutorTurn = {
      id: `sample-a-${Date.now()}`,
      role: 'assistant',
      board: sample.solution,
      label: t('tutor.sampleBoardLabel', language, {
        level: sample.level,
        subject: sample.subject,
      }),
    };
    setTurns((prev) => [...prev, userTurn, boardTurn]);
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  };

  const handleToggleMic = () => {
    setVoiceError(null);
    if (isListening) {
      stopListeningRef.current?.();
      stopListeningRef.current = null;
      setIsListening(false);
      return;
    }
    const stopper = startListening(language, {
      onPartial: (partial) => setQuestion(partial),
      onFinal: (finalText) => {
        setQuestion(finalText);
        setIsListening(false);
      },
      onError: (msg) => {
        setVoiceError(msg);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
        stopListeningRef.current = null;
      },
    });
    if (stopper) {
      stopListeningRef.current = stopper;
      setIsListening(true);
    }
  };

  const handleSpeakTurn = (turnId: string, text: string) => {
    if (speakingTurnId === turnId) {
      stopSpeaking();
      setSpeakingTurnId(null);
      return;
    }
    speakText(text, language, {
      onStart: () => setSpeakingTurnId(turnId),
      onEnd: () => setSpeakingTurnId(null),
    });
  };

  const handleSubmitQuiz = () => {
    if (!chapterPack || !currentChapter) return;
    let correct = 0;
    chapterPack.quiz.forEach((q, idx) => {
      const chosen = selectedOptions[idx];
      if (chosen === q.correctIndex) {
        correct += 1;
      } else if (chosen !== undefined) {
        addMistake({
          source: 'chapter-quiz',
          topic: `Class ${level} ${currentChapter.subject}: ${currentChapter.title}`,
          question: q.question,
          chosenAnswer: q.options[chosen] ?? 'Not answered',
          correctAnswer: q.options[q.correctIndex],
          explanation: q.explanation,
        });
      }
    });
    setQuizScore(correct);
    setQuizSubmitted(true);
    recordChapterQuizScore(currentChapter.id, correct, chapterPack.quiz.length);
    recordDailyStreak();
  };

  const handleAskAboutWrongAnswer = (qIndex: number) => {
    if (!chapterPack) return;
    const q = chapterPack.quiz[qIndex];
    const chosenIdx = selectedOptions[qIndex];
    const chosenText = chosenIdx !== undefined ? q.options[chosenIdx] : 'no option';
    const correctText = q.options[q.correctIndex];
    const prompt = `In "${currentChapter?.title ?? 'this chapter'}", for the question: "${q.question}", I selected "${chosenText}", but the correct answer is "${correctText}". Please explain simply why "${correctText}" is right and why my choice was wrong.`;
    submitQuestion(prompt, false);
  };

  const handleRegeneratePack = async () => {
    if (!currentChapter || packLoading) return;
    packAbortRef.current?.abort();
    const controller = new AbortController();
    packAbortRef.current = controller;

    setPackLoading(true);
    setPackError(null);
    setSelectedOptions({});
    setQuizSubmitted(false);
    try {
      const { pack, usedFallback, error, cancelled } = await generateChapterPack({
        chapter: currentChapter,
        language,
        signal: controller.signal,
      });
      if (cancelled || controller.signal.aborted) return;
      setChapterPack(pack);
      setPackFallback(usedFallback);
      if (error) setPackError(error);
      if (pack && !usedFallback) {
        saveCachedChapterPack(currentChapter.id, pack);
      }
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

  const [hasLiveKey, setHasLiveKey] = useState<boolean>(() => isLiveAiAvailable());

  useEffect(() => {
    let active = true;
    checkServerAiAvailable().then((avail) => {
      if (active) setHasLiveKey(avail);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="container-x py-8 space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <span className="kicker">{t('tutor.kicker', language)}</span>
          <h1 className="type-xl">{t('tutor.title', language)}</h1>
          <p className="type-lede max-w-2xl">{t('tutor.subtitle', language)}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="sr-only" htmlFor="sarthi-lang">
            {t('tutor.languageLabel', language)}
          </label>
          <select
            id="sarthi-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="input !w-auto !py-2 !text-sm"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native} ({l.label})
              </option>
            ))}
          </select>

          <span className={hasLiveKey ? 'chip-accent' : 'chip'}>
            <Sparkles className="h-3.5 w-3.5" />
            {hasLiveKey ? t('tutor.liveReady', language) : t('tutor.offlineGuide', language)}
          </span>
        </div>
      </header>

      {/* Class -> Subject -> Chapter Selector */}
      <section className="panel p-4 sm:p-5 space-y-4" aria-label={t('tutor.selectorAria', language)}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="datum mr-2">{t('tutor.classPrefix', language)}</span>
          {CLASS_LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              className="filter-pill"
              aria-pressed={level === lvl}
              onClick={() => handleSelectLevel(lvl)}
            >
              {t('common.classLabel', language)} {lvl}
              {lvl === 8 && (
                <span className="chip-accent !py-0 !px-1.5 !text-[10px]">
                  {t('tutor.starter', language)}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label htmlFor="tutor-subject" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1.5">
              {t('common.subject', language)}
            </label>
            <select
              id="tutor-subject"
              className="input"
              value={subjectId}
              onChange={(e) => handleSelectSubject(e.target.value)}
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {t('tutor.chaptersCount', language, {
                    subject: sub.name,
                    count: sub.chapters.length,
                  })}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tutor-chapter" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1.5">
              {t('tutor.chapterLabel', language)}
            </label>
            <select
              id="tutor-chapter"
              className="input"
              value={currentChapter?.id ?? ''}
              onChange={(e) => setChapterId(e.target.value)}
            >
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {t('common.chapterShort', language)} {ch.number}: {ch.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {currentChapter && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[var(--color-ink-line)]">
            <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--color-ink-soft)]">
              <BookOpen className="h-4 w-4 text-[var(--color-saffron-500)]" />
              <span>
                {t('tutor.activeLabel', language)}{' '}
                <strong className="text-[var(--color-ink)]">
                  {t('common.classLabel', language)} {level} {currentChapter.subject}
                </strong>{' '}
                — {t('common.chapterShort', language)} {currentChapter.number}: {currentChapter.title}
              </span>
            </div>
            <Link
              to={`/my-class?chapter=${encodeURIComponent(currentChapter.id)}`}
              className="btn-text !py-1"
            >
              {t('tutor.openInClassHub', language)}
            </Link>
          </div>
        )}
      </section>

      {/* Main Split: Mobile Tab Switcher + Desktop Two-Column */}
      <div className="flex gap-2 lg:hidden">
        <button
          type="button"
          className="filter-pill flex-1 justify-center"
          aria-pressed={activeTab === 'tutor'}
          onClick={() => setActiveTab('tutor')}
        >
          <Sparkles className="h-4 w-4" />
          {t('tutor.tabTutorBoard', language)}
        </button>
        <button
          type="button"
          className="filter-pill flex-1 justify-center"
          aria-pressed={activeTab === 'quiz'}
          onClick={() => setActiveTab('quiz')}
        >
          <ClipboardCheck className="h-4 w-4" />
          {t('tutor.tabChapterQuiz', language)}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left/Main: Tutor & Chalkboard */}
        <section
          className={`lg:col-span-7 space-y-5 ${activeTab === 'quiz' ? 'hidden lg:block' : ''}`}
          aria-label={t('tutor.workspaceAria', language)}
        >
          {/* 1-Click Sample Chalkboard Examples */}
          <div className="panel p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[var(--color-saffron-500)]" />
                <h2 className="text-base font-semibold">{t('tutor.sampleHeading', language)}</h2>
              </div>
              <span className="datum">
                {t('tutor.workedProblems', language, { count: SAMPLE_CHALKBOARD_EXAMPLES.length })}
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {SAMPLE_CHALKBOARD_EXAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadSampleBoard(sample)}
                  className={`card-flat p-3 text-left cursor-pointer ${
                    sample.level === level ? 'ring-1 ring-[var(--color-saffron-300)]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="chip-accent !text-[11px]">
                      {t('common.classLabel', language)} {sample.level} · {sample.subject}
                    </span>
                    <span className="text-xs font-semibold text-[var(--color-saffron-600)]">
                      {t('tutor.watchSample', language)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--color-ink)] line-clamp-2">
                    {sample.prompt}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Curated Chapter Starter Prompts */}
          <div className="space-y-2">
            <span className="datum">{t('tutor.starterPrompts', language)}</span>
            <div className="flex flex-wrap gap-2">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => submitQuestion(prompt)}
                  className="filter-pill !text-xs text-left !h-auto !py-2"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Conversation & Chalkboard Stage */}
          <div className="panel p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {currentChapter ? (
                <span className="chip text-[11px]">
                  {t('tutor.contextChip', language, {
                    level,
                    subject: currentChapter.subject,
                    number: currentChapter.number,
                  })}
                </span>
              ) : (
                <span />
              )}
              {turns.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    handleCancelAsk();
                    stopSpeaking();
                    setSpeakingTurnId(null);
                    setAskError(null);
                    setSupportText(null);
                    setTurns([]);
                  }}
                  className="btn-ghost !py-1 !px-2.5 !text-xs"
                >
                  {t('chat.clearChats', language)}
                </button>
              )}
            </div>
            {turns.length === 0 ? (
              <div className="tonal p-6 text-center space-y-2">
                <Sparkles className="h-6 w-6 mx-auto text-[var(--color-saffron-500)]" />
                <p className="font-semibold text-[var(--color-ink)]">
                  {t('tutor.askAnything', language, {
                    target: currentChapter?.title ?? `${t('common.classLabel', language)} ${level}`,
                  })}
                </p>
                <p className="text-sm text-[var(--color-ink-soft)] max-w-md mx-auto">
                  {t('tutor.emptyHintPart1', language)}{' '}
                  <strong>{t('myClass.boardMode', language)}</strong>{' '}
                  {t('tutor.emptyHintPart2', language)}
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[620px] overflow-y-auto pr-1">
                {turns.map((turn) => (
                  <div
                    key={turn.id}
                    className={
                      turn.role === 'user'
                        ? 'ml-auto max-w-[88%] rounded-2xl bg-[var(--color-saffron-500)] text-[var(--color-on-accent)] px-4 py-3 text-sm'
                        : 'space-y-3'
                    }
                  >
                    {turn.role === 'user' ? (
                      <p className="whitespace-pre-wrap">{turn.text}</p>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="datum">
                            {t('tutor.sarthiName', language)} {turn.label ? `· ${turn.label}` : ''}
                          </span>
                          <div className="flex items-center gap-2">
                            {turn.usedFallback && (
                              <span className="chip !text-[11px]">
                                {t('tutor.offlineChip', language)}
                              </span>
                            )}
                            {turn.text && isTtsSupported() && (
                              <button
                                type="button"
                                onClick={() => handleSpeakTurn(turn.id, turn.text ?? '')}
                                className="chip hover:border-[var(--color-saffron-500)] cursor-pointer"
                              >
                                {speakingTurnId === turn.id ? (
                                  <>
                                    <Square className="h-3 w-3" /> {t('common.stop', language)}
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="h-3 w-3" /> {t('common.speak', language)}
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>

                        {turn.board && (
                          <SarthiChalkboard
                            solution={turn.board}
                            title={turn.label ?? t('chalkboard.defaultTitle', language)}
                            language={language}
                          />
                        )}

                        {turn.text && (
                          <div className="tonal p-4 text-sm whitespace-pre-wrap text-[var(--color-ink)] leading-relaxed space-y-2">
                            <p>{turn.text}</p>
                            {turn.usedFallback && (
                              <Link
                                to={
                                  currentChapter
                                    ? `/my-class?chapter=${encodeURIComponent(currentChapter.id)}`
                                    : '/my-class'
                                }
                                className="btn-text !py-0 !text-xs inline-flex"
                              >
                                {t('myClass.browseNotesLink', language)}
                              </Link>
                            )}
                          </div>
                        )}
                        {!turn.usedFallback && !turn.id.startsWith('sample-') && (
                          <div className="flex justify-end">
                            <AiFeedbackButtons
                              action={turn.board ? 'class-tutor-board' : 'class-tutor-text'}
                              language={language}
                              classLevel={level}
                              compact
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {isAsking && (
                  <div className="tonal p-4 text-sm text-[var(--color-ink-soft)] flex items-center justify-between gap-3">
                    <span className="animate-pulse">{t('tutor.preparing', language)}</span>
                    <button
                      type="button"
                      onClick={handleCancelAsk}
                      className="btn-ghost !py-1 !px-3 !text-xs"
                    >
                      {t('common.cancel', language)}
                    </button>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            )}

            {showConsentGate && (
              <AiConsentGatePanel
                language={language}
                compact
                onGranted={() => {
                  setShowConsentGate(false);
                  const next = pendingAsk;
                  setPendingAsk(null);
                  if (next) {
                    void submitQuestion(next.text, next.forceBoard);
                  }
                }}
                onDeclineOffline={() => {
                  setShowConsentGate(false);
                  if (pendingAsk && detectCrisis(pendingAsk.text) === 'moderate') {
                    setSupportHint(true);
                  }
                  setPendingAsk(null);
                }}
              />
            )}
            {supportText && <SupportCard language={language} customText={supportText} />}
            {supportHint && !supportText && <SupportCard variant="hint" language={language} />}

            <AiErrorBanner error={askError} onDismiss={() => setAskError(null)} language={language} />

            {showPhotoConsent && !photoConsentGiven && (
              <ImageUploadConsentPanel
                purpose="photo-doubt"
                language={language}
                onAccept={handleAcceptPhotoConsent}
                onCancel={() => setShowPhotoConsent(false)}
              />
            )}

            {extractingPhoto && (
              <div className="tonal p-3 rounded-xl text-xs text-[var(--color-ink-soft)] flex items-center justify-between gap-2">
                <span className="animate-pulse">{t('tutor.photoReading', language)}</span>
                <button
                  type="button"
                  onClick={handleCancelPhotoExtract}
                  className="btn-ghost !py-1 !px-3 !text-xs"
                >
                  {t('common.cancel', language)}
                </button>
              </div>
            )}

            {pendingPhotoQuestion !== null && (
              <div className="rounded-xl border border-[var(--color-saffron-400)] bg-[var(--color-saffron-50)]/60 p-3.5 space-y-2.5">
                <label
                  htmlFor="photo-doubt-confirm-input"
                  className="block text-xs font-semibold text-[var(--color-ink)]"
                >
                  {t('tutor.photoConfirmLabel', language)}
                </label>
                <textarea
                  id="photo-doubt-confirm-input"
                  rows={3}
                  maxLength={MAX_QUESTION_LENGTH}
                  value={pendingPhotoQuestion}
                  onChange={(e) => setPendingPhotoQuestion(e.target.value)}
                  className="input w-full text-sm"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!pendingPhotoQuestion.trim() || isAsking}
                    onClick={() => {
                      const trimmed = pendingPhotoQuestion.trim();
                      if (!trimmed || isAsking) return;
                      setPendingPhotoQuestion(null);
                      void submitQuestion(trimmed);
                    }}
                    className="btn-primary !py-1.5 !px-3.5 !text-xs"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {t('tutor.photoConfirmSolve', language)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingPhotoQuestion(null)}
                    className="btn-ghost !py-1.5 !px-3 !text-xs"
                  >
                    {t('tutor.photoDiscard', language)}
                  </button>
                </div>
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitQuestion(question);
              }}
              className="space-y-3 pt-2 border-t border-[var(--color-ink-line)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--color-ink-soft)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={boardMode}
                    onChange={(e) => setBoardMode(e.target.checked)}
                    className="h-4 w-4 accent-[var(--color-saffron-500)]"
                  />
                  <span>{t('tutor.forceBoard', language)}</span>
                </label>

                {turns.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      handleCancelAsk();
                      stopSpeaking();
                      setAskError(null);
                      setTurns([]);
                    }}
                    className="btn-text !py-0 !text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t('tutor.clearChat', language)}
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  className="input flex-1"
                  placeholder={t('tutor.inputPlaceholder', language, {
                    target: currentChapter?.title ?? `${t('common.classLabel', language)} ${level}`,
                  })}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  disabled={isAsking}
                />

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label={t('tutor.photoDoubtAria', language)}
                  tabIndex={-1}
                  className="sr-only"
                  disabled={extractingPhoto || isAsking}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    void handlePhotoFileSelected(file);
                  }}
                />
                <button
                  type="button"
                  onClick={handleRequestPhotoUpload}
                  disabled={extractingPhoto || isAsking}
                  className="btn-ghost !px-3.5"
                  aria-label={t('tutor.photoDoubtAria', language)}
                  title={t('tutor.photoDoubtBtn', language)}
                >
                  <Camera className="h-4 w-4" />
                </button>

                {isSttSupported() && (
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    className={`btn-ghost !px-3.5 ${
                      isListening ? '!bg-[var(--color-saffron-500)] !text-[var(--color-on-accent)]' : ''
                    }`}
                    aria-label={isListening ? t('tutor.stopListening', language) : t('tutor.askByVoice', language)}
                    title={isListening ? t('tutor.stopListening', language) : t('tutor.speakQuestion', language)}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </button>
                )}

                <button
                  type="submit"
                  className="btn-primary !px-5"
                  disabled={!question.trim() || isAsking}
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('tutor.askBtn', language)}</span>
                </button>
              </div>

              {voiceError && (
                <p className="text-xs text-[var(--color-danger)]">{voiceError}</p>
              )}
              <AiDisclaimer language={language} />
            </form>
          </div>
        </section>

        {/* Right: Inline Chapter Practice Quiz & Notes */}
        <aside
          className={`lg:col-span-5 space-y-5 ${activeTab === 'tutor' ? 'hidden lg:block' : ''}`}
          aria-label={t('tutor.practiceAsideAria', language)}
        >
          <div className="panel p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="datum">{t('tutor.inlinePractice', language)}</span>
                <h2 className="type-md mt-0.5">
                  {currentChapter?.title ?? t('tutor.tabChapterQuiz', language)}
                </h2>
              </div>

              {packLoading ? (
                <button
                  type="button"
                  onClick={handleCancelPack}
                  className="btn-ghost !py-1.5 !px-3 !text-xs"
                >
                  {t('common.cancel', language)}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRegeneratePack}
                  className="btn-ghost !py-1.5 !px-3 !text-xs"
                  title={t('tutor.refreshTitle', language)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t('tutor.refreshBtn', language)}
                </button>
              )}
            </div>

            <AiErrorBanner error={packError} onDismiss={() => setPackError(null)} />

            {packLoading && (
              <div className="tonal p-5 text-sm text-[var(--color-ink-soft)]">
                {t('tutor.loadingPack', language)}
              </div>
            )}

            {!packLoading && !chapterPack && (
              <div className="tonal p-4 space-y-2.5 text-xs text-[var(--color-ink-soft)]">
                <p className="font-semibold text-[var(--color-ink)]">
                  {t('myClass.aiUnavailableTitle', language)}
                </p>
                <p>{t('tutor.unavailableDesc', language)}</p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={
                      currentChapter
                        ? `/my-class?chapter=${encodeURIComponent(currentChapter.id)}`
                        : '/my-class'
                    }
                    className="btn-text !py-0 !text-xs"
                  >
                    {t('tutor.openClassNotes', language)}
                  </Link>
                  <button
                    type="button"
                    onClick={handleRegeneratePack}
                    className="btn-ghost !py-1 !px-3 !text-xs"
                  >
                    {t('common.retry', language)}
                  </button>
                </div>
              </div>
            )}

            {!packLoading && chapterPack && (
              <>
                {packFallback && (
                  <p className="text-xs text-[var(--color-ink-mute)]">
                    {t('tutor.offlinePackNote', language)}
                  </p>
                )}

                {/* Concise Revision Notes */}
                {chapterPack.notes.length > 0 && (
                  <details className="tonal p-3.5" open>
                    <summary className="cursor-pointer font-semibold text-sm text-[var(--color-ink)]">
                      {t('tutor.quickRevisionNotes', language, { count: chapterPack.notes.length })}
                    </summary>
                    <div className="mt-3 space-y-3">
                      {chapterPack.notes.map((sec) => (
                        <div key={sec.heading} className="space-y-1">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-saffron-600)]">
                            {sec.heading}
                          </h3>
                          <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--color-ink-soft)]">
                            {sec.points.map((pt, i) => (
                              <li key={i}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </details>
                )}

                {/* Quiz Questions */}
                <div className="space-y-4">
                  {chapterPack.quiz.map((q, qIdx) => {
                    const chosen = selectedOptions[qIdx];
                    const isCorrect = quizSubmitted && chosen === q.correctIndex;
                    const isWrong = quizSubmitted && chosen !== q.correctIndex;

                    return (
                      <div key={qIdx} className="card-flat p-3.5 space-y-2.5">
                        <p className="text-sm font-semibold text-[var(--color-ink)]">
                          Q{qIdx + 1}. {q.question}
                        </p>

                        <div className="space-y-1.5">
                          {q.options.map((opt, optIdx) => {
                            const selected = chosen === optIdx;
                            let stateStyle =
                              'border-[var(--color-ink-line)] bg-[var(--color-paper-light)]';
                            if (quizSubmitted) {
                              if (optIdx === q.correctIndex) {
                                stateStyle =
                                  'border-[var(--color-emeraldx-500)] bg-[var(--color-emeraldx-500)]/10 font-semibold';
                              } else if (selected && optIdx !== q.correctIndex) {
                                stateStyle =
                                  'border-[var(--color-danger)] bg-[var(--color-danger)]/10';
                              }
                            } else if (selected) {
                              stateStyle =
                                'border-[var(--color-saffron-500)] bg-[var(--color-saffron-50)] font-medium';
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={quizSubmitted}
                                onClick={() =>
                                  setSelectedOptions((prev) => ({ ...prev, [qIdx]: optIdx }))
                                }
                                className={`w-full text-left rounded-lg border px-3 py-2 text-xs sm:text-sm transition cursor-pointer disabled:cursor-default ${stateStyle}`}
                              >
                                <span className="font-mono mr-2 opacity-70">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {quizSubmitted && (
                          <div className="pt-2 space-y-2 border-t border-[var(--color-ink-line)]">
                            <div className="flex items-start gap-2 text-xs">
                              {isCorrect ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-emeraldx-500)] mt-0.5" />
                              ) : (
                                <XCircle className="h-4 w-4 shrink-0 text-[var(--color-danger)] mt-0.5" />
                              )}
                              <p className="text-[var(--color-ink-soft)]">{q.explanation}</p>
                            </div>

                            {isWrong && (
                              <button
                                type="button"
                                onClick={() => handleAskAboutWrongAnswer(qIdx)}
                                className="btn-primary !py-1.5 !px-3 !text-xs w-full"
                              >
                                <HelpCircle className="h-3.5 w-3.5" />
                                {t('tutor.askExplainWrong', language)}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Quiz Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  {!quizSubmitted ? (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(selectedOptions).length === 0}
                      className="btn-primary w-full"
                    >
                      {t('tutor.checkAnswers', language, {
                        answered: Object.keys(selectedOptions).length,
                        total: chapterPack.quiz.length,
                      })}
                    </button>
                  ) : (
                    <>
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold text-[var(--color-ink)]">
                          {t('tutor.scoreSummary', language, {
                            score: quizScore,
                            total: chapterPack.quiz.length,
                          })}
                        </p>
                        <p className="text-xs text-[var(--color-ink-mute)]">
                          {t('tutor.wrongSaved', language)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOptions({});
                          setQuizSubmitted(false);
                          setQuizScore(0);
                        }}
                        className="btn-ghost !py-2 !px-4 !text-xs"
                      >
                        {t('tutor.retryQuiz', language)}
                      </button>
                    </>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--color-ink-line)]">
                  <AiDisclaimer language={language} />
                  {!packFallback && (
                    <AiFeedbackButtons
                      key={`pack-${currentChapter?.id ?? level}`}
                      action="chapter-pack"
                      language={language}
                      classLevel={level}
                      compact
                    />
                  )}
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default SarthiTutorPage;
