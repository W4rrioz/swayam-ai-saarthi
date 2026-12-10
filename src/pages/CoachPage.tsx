import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Compass,
  FileImage,
  GraduationCap,
  Layers,
  Plus,
  RefreshCw,
  Sparkles,
  Square,
  Target,
  Trash2,
  Upload,
  Volume2,
  XCircle,
} from 'lucide-react';
import AiConsentGatePanel from '../components/AiConsentGatePanel';
import AiDisclaimer from '../components/AiDisclaimer';
import AiErrorBanner from '../components/AiErrorBanner';
import AiFeedbackButtons from '../components/AiFeedbackButtons';
import ImageUploadConsentPanel from '../components/ImageUploadConsentPanel';
import SampleListingsNotice from '../components/SampleListingsNotice';
import SupportCard from '../components/SupportCard';
import { CLASS_SUBJECTS_BY_LEVEL } from '../data/classData';
import { COURSES } from '../data/courses';
import {
  AiError,
  buildCoachPlan,
  buildFallbackCoachPlan,
  checkServerAiAvailable,
  extractMarksheetFromImage,
  getFriendlyAiErrorMessage,
  isAiError,
  isLiveAiAvailable,
} from '../lib/ai';
import { buildSupportMessage, detectPayloadCrisis } from '../../shared/safety';
import { hasValidAiConsent } from '../lib/consent';
import { SUPPORTED_LANGUAGES, t, type UiStringKey } from '../lib/i18n';
import { hasImageUploadConsent, recordImageUploadConsent } from '../lib/imageConsent';
import {
  addPlannerTask,
  loadCoachPlan,
  loadCoachProfile,
  loadPreferences,
  saveCoachPlan,
  saveCoachProfile,
} from '../lib/storage';
import { isTtsSupported, speakText, stopSpeaking } from '../lib/voice';
import type {
  ClassLevel,
  CoachPlan,
  CoachProfile,
  CoachSubjectMark,
  LanguageCode,
} from '../types/app';

const COACH_CHECKLIST_KEY = 'swayam-coach-weekly-done';

type CoachTabId = 'overview' | 'subjects' | 'study-plan' | 'practice' | 'courses' | 'career';

const TABS: Array<{ id: CoachTabId; labelKey: UiStringKey }> = [
  { id: 'overview', labelKey: 'coach.tab.overview' },
  { id: 'subjects', labelKey: 'coach.tab.subjects' },
  { id: 'study-plan', labelKey: 'coach.tab.studyPlan' },
  { id: 'practice', labelKey: 'coach.tab.practice' },
  { id: 'courses', labelKey: 'coach.tab.courses' },
  { id: 'career', labelKey: 'coach.tab.career' },
];

const STAGE_OPTIONS: Array<{
  id: string;
  labelKey: UiStringKey;
  mode: CoachProfile['mode'];
  level: string;
}> = [
  { id: 'c8', labelKey: 'coach.stage.c8', mode: 'school', level: 'Class 8' },
  { id: 'c9', labelKey: 'coach.stage.c9', mode: 'school', level: 'Class 9' },
  { id: 'c10', labelKey: 'coach.stage.c10', mode: 'school', level: 'Class 10' },
  { id: 'c11', labelKey: 'coach.stage.c11', mode: 'school', level: 'Class 11' },
  { id: 'c12', labelKey: 'coach.stage.c12', mode: 'school', level: 'Class 12' },
  { id: 'college', labelKey: 'coach.stage.college', mode: 'college', level: 'College' },
  { id: 'career', labelKey: 'coach.stage.career', mode: 'skill', level: 'Career Learner' },
];

const SUGGESTED_TOPICS = [
  'Algebra & Equations',
  'Trigonometry',
  'Physics Numericals',
  'Organic Chemistry',
  'Biology Diagrams',
  'English Grammar',
  'Social Science History',
  'Python & Coding',
  'Data & Excel',
  'Spoken Communication',
];

function readChecklist(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(COACH_CHECKLIST_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function writeChecklist(map: Record<string, boolean>): void {
  try {
    localStorage.setItem(COACH_CHECKLIST_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function CoachPage() {
  const prefs = useMemo(() => loadPreferences(), []);
  const savedProfile = useMemo(() => loadCoachProfile(), []);
  const savedPlan = useMemo(() => loadCoachPlan(), []);

  const [showWizard, setShowWizard] = useState<boolean>(!savedPlan);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);

  // Step 1 state
  const [mode, setMode] = useState<CoachProfile['mode']>(savedProfile?.mode ?? 'school');
  const [level, setLevel] = useState<string>(savedProfile?.level ?? 'Class 10');
  const [stream, setStream] = useState<string>(savedProfile?.stream ?? '');
  const [goal, setGoal] = useState<string>(
    savedProfile?.goal ?? 'Score 85%+ in exams and build strong tech foundations'
  );
  const [dailyHours, setDailyHours] = useState<number>(2);

  // Step 2 state
  const [marks, setMarks] = useState<CoachSubjectMark[]>(
    savedProfile?.marks?.length
      ? savedProfile.marks
      : [
          { subject: 'Mathematics', scored: 72, max: 100 },
          { subject: 'Science', scored: 76, max: 100 },
          { subject: 'English', scored: 81, max: 100 },
          { subject: 'Social Science', scored: 68, max: 100 },
        ]
  );
  const [extracting, setExtracting] = useState<boolean>(false);
  const [extractNote, setExtractNote] = useState<string | null>(null);
  const [extractError, setExtractError] = useState<AiError | null>(null);
  const [ocrConsentGiven, setOcrConsentGiven] = useState<boolean>(() =>
    hasImageUploadConsent()
  );
  const [showOcrConsentModal, setShowOcrConsentModal] = useState<boolean>(false);
  const marksheetInputRef = useRef<HTMLInputElement | null>(null);

  // Step 3 state
  const [language, setLanguage] = useState<LanguageCode>(
    savedProfile?.language ?? prefs.language
  );
  const [weakTopics, setWeakTopics] = useState<string[]>(
    savedProfile?.interests?.length ? savedProfile.interests : ['Physics Numericals', 'Algebra & Equations']
  );
  const [customTopic, setCustomTopic] = useState<string>('');
  const [learningMode, setLearningMode] = useState<CoachProfile['learningMode']>(
    savedProfile?.learningMode ?? 'online'
  );
  const [budget, setBudget] = useState<CoachProfile['budget']>(savedProfile?.budget ?? 'free');

  // Plan & Workspace state
  const [plan, setPlan] = useState<CoachPlan | null>(savedPlan);
  const [usedFallback, setUsedFallback] = useState<boolean>(
    () => savedPlan?.isOfflineTemplate ?? false
  );
  const [generating, setGenerating] = useState<boolean>(false);
  const [aiReady, setAiReady] = useState<boolean>(() => isLiveAiAvailable());
  const [planError, setPlanError] = useState<AiError | null>(null);
  const [supportText, setSupportText] = useState<string | null>(null);
  const [supportHint, setSupportHint] = useState<boolean>(false);
  const [showConsentGate, setShowConsentGate] = useState<boolean>(false);
  const [pendingConsentAction, setPendingConsentAction] = useState<'plan' | 'ocr' | null>(null);
  const [activeTab, setActiveTab] = useState<CoachTabId>('overview');

  const extractAbortRef = useRef<AbortController | null>(null);
  const planAbortRef = useRef<AbortController | null>(null);

  // Interactive Workspace states
  const [weeklyDone, setWeeklyDone] = useState<Record<string, boolean>>(() => readChecklist());
  const [plannerAddedNotice, setPlannerAddedNotice] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    void checkServerAiAvailable().then((ready) => {
      if (active) setAiReady(ready);
    });
    const syncConsent = () => {
      setOcrConsentGiven(hasImageUploadConsent());
      setShowOcrConsentModal(false);
    };
    const syncLang = () => setLanguage(loadPreferences().language);
    window.addEventListener('swayam:storage-updated', syncLang);
    window.addEventListener('swayam:session-reset', syncConsent);
    window.addEventListener('swayam:session-reset', syncLang);
    return () => {
      active = false;
      window.removeEventListener('swayam:storage-updated', syncLang);
      window.removeEventListener('swayam:session-reset', syncConsent);
      window.removeEventListener('swayam:session-reset', syncLang);
      extractAbortRef.current?.abort();
      planAbortRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  const handleStageSelect = (opt: (typeof STAGE_OPTIONS)[number]) => {
    setMode(opt.mode);
    setLevel(opt.level);
  };

  const handleCancelExtract = () => {
    extractAbortRef.current?.abort();
    extractAbortRef.current = null;
    setExtracting(false);
  };

  const handleRequestMarksheetUpload = () => {
    if (extracting) return;
    if (!hasValidAiConsent()) {
      setPendingConsentAction('ocr');
      setShowConsentGate(true);
      return;
    }
    if (hasImageUploadConsent()) {
      setOcrConsentGiven(true);
      marksheetInputRef.current?.click();
      return;
    }
    setShowOcrConsentModal(true);
  };

  const handleAcceptOcrConsent = () => {
    recordImageUploadConsent();
    setOcrConsentGiven(true);
    setShowOcrConsentModal(false);
    marksheetInputRef.current?.click();
  };

  const handleUploadMarksheet = async (file: File | undefined) => {
    if (!file || extracting) return;
    if (!hasImageUploadConsent()) {
      setShowOcrConsentModal(true);
      return;
    }
    extractAbortRef.current?.abort();
    const controller = new AbortController();
    extractAbortRef.current = controller;

    setExtracting(true);
    setExtractNote(null);
    setExtractError(null);
    try {
      const res = await extractMarksheetFromImage(file, { signal: controller.signal });
      if (res.cancelled || controller.signal.aborted) return;
      if (res.marks.length > 0) {
        setMarks(res.marks);
      }
      if (res.level) setLevel(res.level);
      if (res.stream) setStream(res.stream);
      if (res.error) {
        setExtractError(res.error);
      }
      if (!res.usedFallback) {
        setExtractNote(t('coach.extractSuccess', language, { count: res.marks.length }));
      } else {
        setExtractNote(t('coach.extractUnavailable', language));
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setExtractError(
        isAiError(err) ? err : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'))
      );
    } finally {
      if (extractAbortRef.current === controller) {
        extractAbortRef.current = null;
        setExtracting(false);
      }
    }
  };

  const handleUpdateMark = (idx: number, field: keyof CoachSubjectMark, value: string) => {
    setMarks((prev) =>
      prev.map((m, i) => {
        if (i !== idx) return m;
        if (field === 'subject') return { ...m, subject: value };
        const num = Math.max(0, Number(value) || 0);
        return { ...m, [field]: num };
      })
    );
  };

  const handleAddMarkRow = () => {
    setMarks((prev) => [...prev, { subject: '', scored: 70, max: 100 }]);
  };

  const handleRemoveMarkRow = (idx: number) => {
    setMarks((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleTopic = (topic: string) => {
    setWeakTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleAddCustomTopic = () => {
    const t = customTopic.trim();
    if (!t) return;
    if (!weakTopics.includes(t)) {
      setWeakTopics((prev) => [...prev, t]);
    }
    setCustomTopic('');
  };

  const handleCancelGeneratePlan = () => {
    planAbortRef.current?.abort();
    planAbortRef.current = null;
    setGenerating(false);
  };

  const handleGeneratePlan = async () => {
    if (generating) return;
    planAbortRef.current?.abort();
    const controller = new AbortController();
    planAbortRef.current = controller;

    setGenerating(true);
    setPlanError(null);
    setSupportText(null);
    setSupportHint(false);
    const cleanedMarks = marks
      .filter((m) => m.subject.trim().length > 0 && m.max > 0)
      .map((m) => ({
        subject: m.subject.trim(),
        scored: Math.min(m.max, Math.max(0, m.scored)),
        max: m.max,
      }));

    const profile: CoachProfile = {
      mode,
      level,
      stream: stream.trim() || undefined,
      marks: cleanedMarks,
      interests: [...weakTopics, `${dailyHours} hrs/day study commitment`],
      goal: goal.trim() || 'Build strong academic and practical skills',
      city: savedProfile?.city ?? 'India',
      language,
      budget,
      learningMode,
      updatedAt: new Date().toISOString(),
    };

    saveCoachProfile(profile);

    if (detectPayloadCrisis('coach-plan', profile) !== 'high' && !hasValidAiConsent()) {
      planAbortRef.current = null;
      setGenerating(false);
      setPendingConsentAction('plan');
      setShowConsentGate(true);
      return;
    }

    try {
      const result = await buildCoachPlan(profile, { signal: controller.signal });
      if (result.cancelled || controller.signal.aborted) return;
      if (result.support && result.supportText) {
        setSupportText(result.supportText);
        return;
      }
      if (result.supportHint) {
        setSupportHint(true);
      }
      if (result.error) {
        setPlanError(result.error);
      }
      saveCoachPlan(result.plan);
      setPlan(result.plan);
      setUsedFallback(result.usedFallback);
      setShowWizard(false);
      setActiveTab('overview');
      setQuizAnswers({});
    } catch (err) {
      if (controller.signal.aborted) return;
      setPlanError(
        isAiError(err) ? err : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'))
      );
    } finally {
      if (planAbortRef.current === controller) {
        planAbortRef.current = null;
        setGenerating(false);
      }
    }
  };

  const handleToggleDayDone = (day: string) => {
    setWeeklyDone((prev) => {
      const next = { ...prev, [day]: !prev[day] };
      writeChecklist(next);
      return next;
    });
  };

  const handlePushScheduleToPlanner = () => {
    if (!plan) return;
    const today = new Date();
    plan.weeklySchedule.forEach((slot, idx) => {
      const d = new Date(today);
      d.setDate(today.getDate() + idx);
      addPlannerTask({
        title: `${slot.day}: ${slot.task}`,
        subjectOrSkill: slot.focus,
        date: d.toLocaleDateString('en-CA'),
        minutes: slot.minutes,
        priority: idx < 2 ? 'high' : 'medium',
        notes: 'Added from AI Coach weekly schedule',
      });
    });
    setPlannerAddedNotice(t('coach.plannerAdded', language));
    setTimeout(() => setPlannerAddedNotice(null), 4000);
  };

  // Match Class 8–12 chapters for Practice tab
  const recommendedChapters = useMemo(() => {
    const match = level.match(/(\d+)/);
    const parsedNum = match ? Number(match[1]) : 8;
    const clsLevel: ClassLevel =
      parsedNum === 8 || parsedNum === 9 || parsedNum === 10 || parsedNum === 11 || parsedNum === 12
        ? parsedNum
        : 8;
    const subjects = CLASS_SUBJECTS_BY_LEVEL[clsLevel] ?? [];
    const focusNames = new Set(
      (plan?.focusAreas ?? []).map((f) => f.subject.toLowerCase())
    );
    const prioritized = subjects.flatMap((s) =>
      s.chapters.slice(0, focusNames.has(s.name.toLowerCase()) ? 3 : 2)
    );
    return { clsLevel, chapters: prioritized.slice(0, 6) };
  }, [level, plan]);

  // Match courses from COURSES for Courses tab
  const matchedCourses = useMemo(() => {
    const recSlugs = new Set(
      (plan?.recommendedCourses ?? []).map((r) => r.courseSlug).filter(Boolean)
    );
    const directMatches = COURSES.filter((c) => recSlugs.has(c.slug));
    const queryWords = `${goal} ${weakTopics.join(' ')} ${stream}`
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3);

    const extra = COURSES.filter((c) => {
      if (recSlugs.has(c.slug)) return false;
      if (budget === 'free' && !c.isFree) return false;
      const hay = `${c.title} ${c.category} ${c.description}`.toLowerCase();
      return queryWords.some((w) => hay.includes(w));
    });

    const combined = [...directMatches, ...extra];
    if (combined.length < 3) {
      for (const c of COURSES) {
        if (!combined.some((x) => x.slug === c.slug) && (budget !== 'free' || c.isFree)) {
          combined.push(c);
        }
        if (combined.length >= 6) break;
      }
    }
    return combined.slice(0, 6);
  }, [plan, goal, weakTopics, stream, budget]);

  const weeklyCompletedCount = plan
    ? plan.weeklySchedule.filter((s) => weeklyDone[s.day]).length
    : 0;

  const handleSpeakSummary = () => {
    if (!plan || !isTtsSupported()) return;
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    const text = `${plan.snapshot.summary} Strengths: ${plan.strengths.join(', ')}. Top actions: ${plan.nextActions.join('. ')}. ${plan.encouragement}`;
    speakText(text, language, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  return (
    <div className="container-x py-8 space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <span className="kicker">{t('coach.kicker', language)}</span>
          <h1 className="type-xl">{t('coach.title', language)}</h1>
          <p className="type-lede max-w-2xl">{t('coach.subtitle', language)}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={aiReady ? 'chip-accent' : 'chip'}>
            <Sparkles className="h-3.5 w-3.5" />
            {aiReady
              ? t('coach.visionReady', language)
              : t('coach.offlineTemplateChip', language)}
          </span>

          {plan && (
            <button
              type="button"
              onClick={() => {
                setShowWizard((prev) => !prev);
                setWizardStep(1);
              }}
              className="btn-ghost !py-2 !px-4 !text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {showWizard ? t('coach.backToPlan', language) : t('coach.updateProfile', language)}
            </button>
          )}
        </div>
      </header>

      {/* 3-Step Guided Wizard */}
      {showWizard && (
        <section className="panel p-5 sm:p-7 space-y-6" aria-label={t('coach.wizardAria', language)}>
          {/* Stepper Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--color-ink-line)]">
            {[
              { step: 1 as const, label: t('coach.step1Label', language) },
              { step: 2 as const, label: t('coach.step2Label', language) },
              { step: 3 as const, label: t('coach.step3Label', language) },
            ].map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={() => setWizardStep(item.step)}
                className={`filter-pill flex-1 justify-center ${
                  wizardStep === item.step ? 'font-bold' : ''
                }`}
                aria-pressed={wizardStep === item.step}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Step 1: Student Stage, Goal, Daily Hours */}
          {wizardStep === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="type-md">{t('coach.step1Title', language)}</h2>
                <p className="text-sm text-[var(--color-ink-soft)] mt-1">
                  {t('coach.step1Desc', language)}
                </p>
              </div>

              <div className="space-y-2">
                <span className="datum">{t('coach.classStage', language)}</span>
                <div className="flex flex-wrap gap-2">
                  {STAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className="filter-pill"
                      aria-pressed={level === opt.level && mode === opt.mode}
                      onClick={() => handleStageSelect(opt)}
                    >
                      {t(opt.labelKey, language)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="coach-stream"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1.5"
                  >
                    {t('coach.streamLabel', language)}
                  </label>
                  <input
                    id="coach-stream"
                    type="text"
                    className="input"
                    placeholder={t('coach.streamPlaceholder', language)}
                    value={stream}
                    onChange={(e) => setStream(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="coach-hours"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1.5"
                  >
                    {t('coach.dailyHours', language, { hours: dailyHours })}
                  </label>
                  <input
                    id="coach-hours"
                    type="range"
                    min={1}
                    max={8}
                    step={0.5}
                    value={dailyHours}
                    onChange={(e) => setDailyHours(Number(e.target.value))}
                    className="w-full accent-[var(--color-saffron-500)] mt-2"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="coach-goal"
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1.5"
                >
                  {t('coach.goalLabel', language)}
                </label>
                <input
                  id="coach-goal"
                  type="text"
                  className="input"
                  placeholder={t('coach.goalPlaceholder', language)}
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setWizardStep(2)}
                  className="btn-primary"
                >
                  {t('coach.nextMarks', language)}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Upload Marksheet or Enter Marks Manually */}
          {wizardStep === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="type-md">{t('coach.step2Title', language)}</h2>
                <p className="text-sm text-[var(--color-ink-soft)] mt-1">
                  {t('coach.step2Desc', language)}
                </p>
              </div>

              <div className="tonal p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-start gap-3">
                  <FileImage className="h-5 w-5 text-[var(--color-saffron-500)] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-ink)]">
                      {t('coach.ocrCardTitle', language)}
                    </p>
                    <p className="text-xs text-[var(--color-ink-soft)]">
                      {t('coach.ocrCardDesc', language)}
                    </p>
                    {ocrConsentGiven && (
                      <p className="text-[11px] text-[var(--color-ink-mute)] mt-0.5">
                        {t('coach.ocrConsentRecorded', language)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    ref={marksheetInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label={t('coach.uploadMarksheet', language)}
                    tabIndex={-1}
                    className="sr-only"
                    disabled={extracting}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      void handleUploadMarksheet(file);
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleRequestMarksheetUpload}
                    disabled={extracting}
                    className="btn-ghost !py-2 !px-4 !text-xs cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {extracting ? t('coach.scanning', language) : t('coach.uploadMarksheet', language)}
                  </button>
                  {extracting && (
                    <button
                      type="button"
                      onClick={handleCancelExtract}
                      className="btn-ghost !py-2 !px-3 !text-xs"
                    >
                      {t('common.cancel', language)}
                    </button>
                  )}
                </div>
              </div>

              {showConsentGate && pendingConsentAction === 'ocr' && (
                <AiConsentGatePanel
                  language={language}
                  compact
                  onGranted={() => {
                    setShowConsentGate(false);
                    setPendingConsentAction(null);
                    if (hasImageUploadConsent()) {
                      setOcrConsentGiven(true);
                      marksheetInputRef.current?.click();
                    } else {
                      setShowOcrConsentModal(true);
                    }
                  }}
                  onDeclineOffline={() => {
                    setShowConsentGate(false);
                    setPendingConsentAction(null);
                  }}
                />
              )}

              {showOcrConsentModal && !ocrConsentGiven && (
                <ImageUploadConsentPanel
                  purpose="marksheet"
                  language={language}
                  onAccept={handleAcceptOcrConsent}
                  onCancel={() => setShowOcrConsentModal(false)}
                />
              )}

              <AiErrorBanner error={extractError} onDismiss={() => setExtractError(null)} />

              {extractNote && (
                <div className="rounded-lg border border-[var(--color-saffron-300)] bg-[var(--color-saffron-50)] p-3 text-xs text-[var(--color-ink)]">
                  {extractNote}
                </div>
              )}

              <div className="space-y-2.5">
                <div className="grid grid-cols-12 gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] px-1">
                  <span className="col-span-6">{t('coach.colSubject', language)}</span>
                  <span className="col-span-2">{t('coach.colScored', language)}</span>
                  <span className="col-span-2">{t('coach.colMax', language)}</span>
                  <span className="col-span-2 text-right">{t('common.remove', language)}</span>
                </div>

                {marks.map((m, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      aria-label={t('coach.subjectNAria', language, { n: idx + 1 })}
                      className="input col-span-6 !py-2 !text-sm"
                      placeholder={t('coach.subjectPlaceholder', language)}
                      value={m.subject}
                      onChange={(e) => handleUpdateMark(idx, 'subject', e.target.value)}
                    />
                    <input
                      type="number"
                      aria-label={t('coach.scoredNAria', language, { n: idx + 1 })}
                      className="input col-span-2 !py-2 !text-sm"
                      min={0}
                      max={m.max}
                      value={m.scored}
                      onChange={(e) => handleUpdateMark(idx, 'scored', e.target.value)}
                    />
                    <input
                      type="number"
                      aria-label={t('coach.maxNAria', language, { n: idx + 1 })}
                      className="input col-span-2 !py-2 !text-sm"
                      min={1}
                      value={m.max}
                      onChange={(e) => handleUpdateMark(idx, 'max', e.target.value)}
                    />
                    <div className="col-span-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveMarkRow(idx)}
                        className="nav-icon"
                        aria-label={t('coach.removeSubjectAria', language, {
                          subject: m.subject || t('common.subject', language),
                        })}
                      >
                        <Trash2 className="h-4 w-4 text-[var(--color-danger)]" />
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddMarkRow}
                  className="btn-text !text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t('coach.addSubject', language)}
                </button>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setWizardStep(1)}
                  className="btn-ghost"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t('common.back', language)}
                </button>
                <button
                  type="button"
                  onClick={() => setWizardStep(3)}
                  className="btn-primary"
                >
                  {t('coach.nextLanguageTopics', language)}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Preferred Language & Weak Topics -> Generate */}
          {wizardStep === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="type-md">{t('coach.step3Title', language)}</h2>
                <p className="text-sm text-[var(--color-ink-soft)] mt-1">
                  {t('coach.step3Desc', language)}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="coach-lang"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1.5"
                  >
                    {t('coach.preferredLanguage', language)}
                  </label>
                  <select
                    id="coach-lang"
                    className="input"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.native} ({l.label})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="coach-mode"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1.5"
                  >
                    {t('coach.courseMode', language)}
                  </label>
                  <select
                    id="coach-mode"
                    className="input"
                    value={learningMode}
                    onChange={(e) =>
                      setLearningMode(e.target.value as CoachProfile['learningMode'])
                    }
                  >
                    <option value="online">{t('coach.modeOnline', language)}</option>
                    <option value="hybrid">{t('coach.modeHybrid', language)}</option>
                    <option value="offline">{t('coach.modeOffline', language)}</option>
                    <option value="any">{t('coach.modeAny', language)}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="coach-budget"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1.5"
                  >
                    {t('coach.courseFilter', language)}
                  </label>
                  <select
                    id="coach-budget"
                    className="input"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value as CoachProfile['budget'])}
                  >
                    <option value="free">{t('coach.budgetFree', language)}</option>
                    <option value="any">{t('coach.budgetAny', language)}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2.5">
                <span className="datum">{t('coach.weakTopicsLabel', language)}</span>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      className="filter-pill"
                      aria-pressed={weakTopics.includes(topic)}
                      onClick={() => toggleTopic(topic)}
                    >
                      {topic}
                    </button>
                  ))}
                  {weakTopics
                    .filter((t) => !SUGGESTED_TOPICS.includes(t))
                    .map((custom) => (
                      <button
                        key={custom}
                        type="button"
                        className="filter-pill"
                        aria-pressed={true}
                        onClick={() => toggleTopic(custom)}
                      >
                        {custom} ×
                      </button>
                    ))}
                </div>

                <div className="flex gap-2 max-w-md pt-1">
                  <input
                    type="text"
                    className="input !py-2 !text-sm"
                    placeholder={t('coach.customTopicPlaceholder', language)}
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomTopic();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomTopic}
                    className="btn-ghost !py-2 !px-4 !text-xs shrink-0"
                  >
                    {t('common.add', language)}
                  </button>
                </div>
              </div>

              {showConsentGate && pendingConsentAction === 'plan' && (
                <AiConsentGatePanel
                  language={language}
                  compact
                  onGranted={() => {
                    setShowConsentGate(false);
                    setPendingConsentAction(null);
                    void handleGeneratePlan();
                  }}
                  onDeclineOffline={() => {
                    setShowConsentGate(false);
                    setPendingConsentAction(null);
                    const offlineProfile = loadCoachProfile();
                    if (offlineProfile) {
                      const offlineCrisis = detectPayloadCrisis('coach-plan', offlineProfile);
                      if (offlineCrisis === 'high') {
                        setSupportText(buildSupportMessage(language));
                        return;
                      }
                      if (offlineCrisis === 'moderate') {
                        setSupportHint(true);
                      }
                      const offlinePlan = buildFallbackCoachPlan(offlineProfile);
                      saveCoachPlan(offlinePlan);
                      setPlan(offlinePlan);
                      setUsedFallback(true);
                      setShowWizard(false);
                      setActiveTab('overview');
                      setQuizAnswers({});
                    }
                  }}
                />
              )}
              {supportText && <SupportCard language={language} customText={supportText} />}
              {supportHint && !supportText && <SupportCard variant="hint" language={language} />}
              <AiErrorBanner error={planError} onDismiss={() => setPlanError(null)} language={language} />

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setWizardStep(2)}
                  className="btn-ghost"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t('common.back', language)}
                </button>
                <div className="flex items-center gap-2">
                  {generating && (
                    <button
                      type="button"
                      onClick={handleCancelGeneratePlan}
                      className="btn-ghost"
                    >
                      {t('common.cancel', language)}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleGeneratePlan}
                    disabled={generating}
                    className="btn-primary"
                  >
                    <Sparkles className="h-4 w-4" />
                    {generating ? t('coach.buildingPlan', language) : t('coach.generatePlan', language)}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 6-Tab Interactive Coach Workspace */}
      {plan && !showWizard && (
        <div className="space-y-6">
          {supportText && <SupportCard language={language} customText={supportText} />}
          {supportHint && !supportText && <SupportCard variant="hint" language={language} />}
          <AiErrorBanner error={planError} onDismiss={() => setPlanError(null)} language={language} />
          {(usedFallback || plan.isOfflineTemplate) && (
            <div className="tonal px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-soft)] border border-[var(--color-saffron-300)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip !text-[11px] font-semibold">
                  {t('coach.offlineTemplateBannerTitle', language)}
                </span>
                <span>{t('coach.offlineTemplateBannerDesc', language)}</span>
              </div>
              <Link to="/settings" className="btn-text !py-0 !text-xs">
                {t('coach.openSettingsLink', language)}
              </Link>
            </div>
          )}

          {/* Tab Navigation */}
          <nav className="flex flex-wrap gap-2" aria-label={t('coach.sectionsAria', language)}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className="filter-pill"
                aria-pressed={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                {t(tab.labelKey, language)}
                {tab.id === 'study-plan' && (
                  <span className="ml-1 text-[11px] opacity-75">
                    ({weeklyCompletedCount}/{plan.weeklySchedule.length})
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 lg:grid-cols-3">
                <div className="panel p-5 lg:col-span-2 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="datum">{t('coach.snapshotLabel', language, { level })}</span>
                      <h2 className="type-md mt-1">{t('coach.blueprintHeading', language)}</h2>
                    </div>
                    {isTtsSupported() && (
                      <button
                        type="button"
                        onClick={handleSpeakSummary}
                        className="btn-ghost !py-1.5 !px-3.5 !text-xs"
                      >
                        {isSpeaking ? (
                          <>
                            <Square className="h-3.5 w-3.5" /> {t('common.stop', language)}
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" /> {t('common.speak', language)}
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <p className="text-sm sm:text-base text-[var(--color-ink-soft)]">
                    {plan.snapshot.summary}
                  </p>

                  <div className="tonal p-4 border-l-4 border-[var(--color-saffron-500)]">
                    <p className="text-sm italic text-[var(--color-ink)]">
                      “{plan.encouragement}”
                    </p>
                  </div>
                </div>

                <div className="panel p-5 flex flex-col justify-between gap-4">
                  <div>
                    <span className="datum">{t('coach.academicScore', language)}</span>
                    <div className="stat-figure mt-2">
                      {plan.snapshot.overallPercent !== null
                        ? `${plan.snapshot.overallPercent}%`
                        : t('coach.skillTrack', language)}
                    </div>
                    <p className="text-xs text-[var(--color-ink-mute)] mt-1">
                      {t('coach.acrossSubjects', language, { count: plan.subjects.length })}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <span className="datum">{t('coach.topStrengths', language)}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {plan.strengths.map((st, idx) => (
                        <span key={idx} className="chip-accent">
                          {st}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="panel p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-[var(--color-saffron-500)]" />
                    <h3 className="text-base font-semibold">{t('coach.priorityActions', language)}</h3>
                  </div>
                  <ul className="space-y-2.5 text-sm text-[var(--color-ink-soft)]">
                    {plan.nextActions.map((act, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="chip-accent !px-2 !py-0.5 !text-[11px] shrink-0">
                          {i + 1}
                        </span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="panel p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <CalendarCheck className="h-4 w-4 text-[var(--color-peacock)]" />
                    <h3 className="text-base font-semibold">{t('coach.timeManagement', language)}</h3>
                  </div>
                  <ul className="space-y-2 text-sm text-[var(--color-ink-soft)] list-disc pl-5">
                    {plan.timeManagement.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Subjects */}
          {activeTab === 'subjects' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {plan.subjects.map((sub) => {
                  const bandLabel =
                    sub.band === 'strong'
                      ? t('coach.bandStrong', language)
                      : sub.band === 'steady'
                        ? t('coach.bandSteady', language)
                        : t('coach.bandFocus', language);
                  const barColor =
                    sub.band === 'strong'
                      ? 'bg-[var(--color-emeraldx-500)]'
                      : sub.band === 'steady'
                        ? 'bg-[var(--color-peacock)]'
                        : 'bg-[var(--color-saffron-500)]';

                  return (
                    <div key={sub.subject} className="card p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-semibold">{sub.subject}</h3>
                        <span
                          className={
                            sub.band === 'focus' ? 'chip-accent' : 'chip'
                          }
                        >
                          {bandLabel} · {sub.percent}%
                        </span>
                      </div>

                      <div className="h-2.5 rounded-full bg-[var(--color-paper-dim)] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: `${Math.min(100, sub.percent)}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs text-[var(--color-ink-mute)]">
                        <span>
                          {t('coach.scoreLine', language, { scored: sub.scored, max: sub.max })}
                        </span>
                        <Link to="/sarthi" className="btn-text !py-0 !text-xs">
                          {t('coach.askSarthiArrow', language)}
                        </Link>
                      </div>

                      <p className="text-sm text-[var(--color-ink-soft)]">{sub.note}</p>
                    </div>
                  );
                })}
              </div>

              {plan.focusAreas.length > 0 && (
                <div className="panel p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-[var(--color-saffron-500)]" />
                    <h3 className="text-base font-semibold">{t('coach.priorityFocusAreas', language)}</h3>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    {plan.focusAreas.map((area) => (
                      <div key={area.subject} className="tonal p-4 space-y-2">
                        <h4 className="font-semibold text-sm text-[var(--color-ink)]">
                          {area.subject}
                        </h4>
                        <p className="text-xs text-[var(--color-ink-soft)]">{area.why}</p>
                        <p className="text-xs font-medium text-[var(--color-saffron-700)]">
                          {t('coach.firstStep', language)} {area.firstStep}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Study Plan */}
          {activeTab === 'study-plan' && (
            <div className="panel p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="datum">{t('coach.weeklyRoutineEyebrow', language)}</span>
                  <h2 className="type-md mt-0.5">
                    {t('coach.weeklyChecklistHeading', language, {
                      done: weeklyCompletedCount,
                      total: plan.weeklySchedule.length,
                    })}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={handlePushScheduleToPlanner}
                  className="btn-ghost !py-2 !px-4 !text-xs"
                >
                  <CalendarCheck className="h-3.5 w-3.5" />
                  {t('coach.addWeekPlanner', language)}
                </button>
              </div>

              {plannerAddedNotice && (
                <div className="rounded-lg border border-[var(--color-emeraldx-500)] bg-[var(--color-emeraldx-500)]/10 px-3 py-2 text-xs font-medium text-[var(--color-ink)] flex items-center justify-between">
                  <span>{plannerAddedNotice}</span>
                  <Link to="/planner" className="btn-text !py-0 !text-xs">
                    {t('coach.openPlannerLink', language)}
                  </Link>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {plan.weeklySchedule.map((slot) => {
                  const checked = Boolean(weeklyDone[slot.day]);
                  return (
                    <button
                      key={slot.day}
                      type="button"
                      onClick={() => handleToggleDayDone(slot.day)}
                      className={`card-flat p-4 text-left space-y-2 cursor-pointer ${
                        checked ? 'opacity-75 bg-[var(--color-paper-dim)]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="datum">{slot.day}</span>
                        <span className="chip !text-[11px]">
                          {slot.minutes} {t('common.min', language)}
                        </span>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          className={`h-5 w-5 shrink-0 mt-0.5 ${
                            checked
                              ? 'text-[var(--color-emeraldx-500)]'
                              : 'text-[var(--color-ink-mute)]'
                          }`}
                        />
                        <div className="space-y-1">
                          <h3
                            className={`text-sm font-semibold ${
                              checked ? 'line-through text-[var(--color-ink-mute)]' : ''
                            }`}
                          >
                            {slot.focus}
                          </h3>
                          <p className="text-xs text-[var(--color-ink-soft)]">{slot.task}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 4: Practice */}
          {activeTab === 'practice' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 panel p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="datum">
                      {t('coach.classChaptersKicker', language, { level: recommendedChapters.clsLevel })}
                    </span>
                    <h2 className="type-md mt-0.5">{t('coach.recommendedChapters', language)}</h2>
                  </div>
                  <Link to="/my-class" className="btn-text !text-xs">
                    {t('coach.allChaptersLink', language)}
                  </Link>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {recommendedChapters.chapters.map((ch) => (
                    <div key={ch.id} className="card-flat p-3.5 space-y-2">
                      <span className="chip !text-[11px]">
                        {t('common.classLabel', language)} {ch.level} · {ch.subject}
                      </span>
                      <h3 className="text-sm font-semibold">
                        {t('common.chapterShort', language)} {ch.number}: {ch.title}
                      </h3>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Link
                          to={`/sarthi?chapter=${encodeURIComponent(ch.id)}`}
                          className="btn-primary !py-1.5 !px-3 !text-xs"
                        >
                          {t('coach.tutorAndQuiz', language)}
                        </Link>
                        <Link
                          to={`/my-class?chapter=${encodeURIComponent(ch.id)}`}
                          className="btn-ghost !py-1.5 !px-3 !text-xs"
                        >
                          {t('coach.notesAndVideo', language)}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 panel p-5 space-y-4">
                <div>
                  <span className="datum">{t('coach.quickStudyDrill', language)}</span>
                  <h2 className="type-md mt-0.5">{t('coach.checkInQuiz', language)}</h2>
                </div>

                <div className="space-y-4">
                  {plan.quizzes.map((q, qIdx) => {
                    const chosen = quizAnswers[qIdx];
                    const answered = chosen !== undefined;
                    return (
                      <div key={qIdx} className="tonal p-3.5 space-y-2">
                        <p className="text-sm font-semibold">{q.question}</p>
                        <div className="space-y-1.5">
                          {q.options.map((opt, optIdx) => {
                            const selected = chosen === optIdx;
                            const isRight = optIdx === q.correctIndex;
                            let cls =
                              'border-[var(--color-ink-line)] bg-[var(--color-paper-light)]';
                            if (answered) {
                              if (isRight) {
                                cls =
                                  'border-[var(--color-emeraldx-500)] bg-[var(--color-emeraldx-500)]/10 font-semibold';
                              } else if (selected) {
                                cls =
                                  'border-[var(--color-danger)] bg-[var(--color-danger)]/10';
                              }
                            }
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                                }
                                className={`w-full text-left rounded-lg border px-3 py-2 text-xs cursor-pointer ${cls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {answered && (
                          <div className="flex items-start gap-2 text-xs pt-1 text-[var(--color-ink-soft)]">
                            {chosen === q.correctIndex ? (
                              <CheckCircle2 className="h-4 w-4 text-[var(--color-emeraldx-500)] shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="h-4 w-4 text-[var(--color-danger)] shrink-0 mt-0.5" />
                            )}
                            <span>{q.explanation}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: Courses */}
          {activeTab === 'courses' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="datum">{t('coach.matchedCatalog', language)}</span>
                  <h2 className="type-md mt-0.5">{t('coach.alignedCourses', language)}</h2>
                </div>
                <Link to="/courses" className="btn-text !text-xs">
                  {t('coach.browseAll40', language)}
                </Link>
              </div>

              <SampleListingsNotice language={language} />

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {matchedCourses.map((course) => {
                  const aiRec = plan.recommendedCourses.find(
                    (r) => r.courseSlug === course.slug
                  );
                  return (
                    <article key={course.slug} className="card p-5 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="chip">{course.category}</span>
                            <span className="chip !py-0 !px-1.5 !text-[10px]">
                              {t('courses.sampleBadge', language)}
                            </span>
                          </div>
                          <span className={course.isFree ? 'chip-accent' : 'chip'}>
                            {course.priceLabel}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold">{course.title}</h3>
                        <p className="text-xs text-[var(--color-ink-soft)] line-clamp-3">
                          {aiRec?.reason ?? course.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--color-ink-line)]">
                        <span className="text-xs text-[var(--color-ink-mute)]">
                          {course.level} · {course.mode}
                        </span>
                        <div className="flex gap-2">
                          <Link
                            to={`/courses/${course.slug}`}
                            className="btn-ghost !py-1.5 !px-3 !text-xs"
                          >
                            {t('coach.syllabus', language)}
                          </Link>
                          <Link
                            to={`/learn/${course.slug}`}
                            className="btn-primary !py-1.5 !px-3 !text-xs"
                          >
                            {t('coach.start', language)}
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 6: Career Roadmap (Educational Trajectory Only) */}
          {activeTab === 'career' && (
            <div className="space-y-5">
              <div className="panel p-5 space-y-2">
                <div className="flex items-center gap-2">
                  <Compass className="h-5 w-5 text-[var(--color-saffron-500)]" />
                  <h2 className="type-md">{t('coach.trajectoryHeading', language)}</h2>
                </div>
                <p className="text-sm text-[var(--color-ink-soft)]">
                  {t('coach.trajectoryDesc', language)}
                </p>
                <p className="text-xs text-[var(--color-ink-mute)]">
                  {t('courses.illustrativeFigures', language)}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {plan.careerPaths.map((path, idx) => (
                  <article key={idx} className="card p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="chip-accent">{path.horizon}</span>
                        <GraduationCap className="h-4 w-4 text-[var(--color-ink-mute)]" />
                      </div>
                      <h3 className="text-lg font-semibold">{path.title}</h3>
                      <p className="text-sm text-[var(--color-ink-soft)]">{path.fitReason}</p>
                    </div>

                    <div className="tonal p-3 space-y-2">
                      <span className="datum">{t('coach.nextMilestone', language)}</span>
                      <p className="text-xs font-medium text-[var(--color-ink)]">
                        {path.nextStep}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="panel p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Layers className="h-5 w-5 text-[var(--color-peacock)] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-semibold">
                      {t('coach.mentorPromptHeading', language)}
                    </h3>
                    <p className="text-xs text-[var(--color-ink-soft)]">
                      {t('coach.mentorPromptDesc', language)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link to="/mentor" className="btn-primary !py-2 !px-4 !text-xs">
                    <BookOpen className="h-3.5 w-3.5" />
                    {t('coach.openSkillMentor', language)}
                  </Link>
                </div>
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-[var(--color-ink-line)] flex flex-wrap items-center justify-between gap-2">
            <AiDisclaimer language={language} />
            {!usedFallback && !plan.isOfflineTemplate && (
              <AiFeedbackButtons
                key={plan.generatedAt}
                action="coach-plan"
                language={language}
                classLevel={level}
                compact
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CoachPage;
