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
  ShieldCheck,
  Sparkles,
  Square,
  Target,
  Trash2,
  Upload,
  Volume2,
  XCircle,
} from 'lucide-react';
import AiDisclaimer from '../components/AiDisclaimer';
import AiErrorBanner from '../components/AiErrorBanner';
import { CLASS_SUBJECTS_BY_LEVEL } from '../data/classData';
import { COURSES } from '../data/courses';
import {
  AiError,
  buildCoachPlan,
  extractMarksheetFromImage,
  getFriendlyAiErrorMessage,
  hasConfiguredAiKey,
  isAiError,
} from '../lib/ai';
import { SUPPORTED_LANGUAGES } from '../lib/i18n';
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
const MARKSHEET_OCR_CONSENT_KEY = 'swayam-marksheet-ocr-consent';

function hasMarksheetOcrConsent(): boolean {
  try {
    return (
      typeof sessionStorage !== 'undefined' &&
      sessionStorage.getItem(MARKSHEET_OCR_CONSENT_KEY) === 'granted'
    );
  } catch {
    return false;
  }
}

function recordMarksheetOcrConsent(): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(MARKSHEET_OCR_CONSENT_KEY, 'granted');
    }
  } catch {
    // ignore storage errors cleanly
  }
}

type CoachTabId = 'overview' | 'subjects' | 'study-plan' | 'practice' | 'courses' | 'career';

const TABS: Array<{ id: CoachTabId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'subjects', label: 'Subjects' },
  { id: 'study-plan', label: 'Study Plan' },
  { id: 'practice', label: 'Practice' },
  { id: 'courses', label: 'Courses' },
  { id: 'career', label: 'Career Roadmap' },
];

const STAGE_OPTIONS: Array<{
  id: string;
  label: string;
  mode: CoachProfile['mode'];
  level: string;
}> = [
  { id: 'c8', label: 'Class 8', mode: 'school', level: 'Class 8' },
  { id: 'c9', label: 'Class 9', mode: 'school', level: 'Class 9' },
  { id: 'c10', label: 'Class 10 (Board)', mode: 'school', level: 'Class 10' },
  { id: 'c11', label: 'Class 11', mode: 'school', level: 'Class 11' },
  { id: 'c12', label: 'Class 12 (Board)', mode: 'school', level: 'Class 12' },
  { id: 'college', label: 'College Student', mode: 'college', level: 'College' },
  { id: 'career', label: 'Skill & Career Learner', mode: 'skill', level: 'Career Learner' },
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
    hasMarksheetOcrConsent()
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
  const [planError, setPlanError] = useState<AiError | null>(null);
  const [activeTab, setActiveTab] = useState<CoachTabId>('overview');

  const extractAbortRef = useRef<AbortController | null>(null);
  const planAbortRef = useRef<AbortController | null>(null);

  // Interactive Workspace states
  const [weeklyDone, setWeeklyDone] = useState<Record<string, boolean>>(() => readChecklist());
  const [plannerAddedNotice, setPlannerAddedNotice] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  useEffect(() => {
    const syncConsent = () => {
      setOcrConsentGiven(hasMarksheetOcrConsent());
      setShowOcrConsentModal(false);
    };
    window.addEventListener('swayam:session-reset', syncConsent);
    return () => {
      window.removeEventListener('swayam:session-reset', syncConsent);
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
    if (hasMarksheetOcrConsent()) {
      setOcrConsentGiven(true);
      marksheetInputRef.current?.click();
      return;
    }
    setShowOcrConsentModal(true);
  };

  const handleAcceptOcrConsent = () => {
    recordMarksheetOcrConsent();
    setOcrConsentGiven(true);
    setShowOcrConsentModal(false);
    marksheetInputRef.current?.click();
  };

  const handleUploadMarksheet = async (file: File | undefined) => {
    if (!file || extracting) return;
    if (!hasMarksheetOcrConsent()) {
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
        setExtractNote(
          `Extracted ${res.marks.length} subjects from your marksheet! Review or tweak any row below.`
        );
      } else {
        setExtractNote(
          'Marksheet OCR is unavailable right now. Your marks table was kept unchanged — please enter or adjust your marks manually below.'
        );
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

    try {
      const result = await buildCoachPlan(profile, { signal: controller.signal });
      if (result.cancelled || controller.signal.aborted) return;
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
    setPlannerAddedNotice('Weekly tasks added to your Study Planner!');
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
          <span className="kicker">Zero Login · Saved Locally</span>
          <h1 className="type-xl">AI Student Study &amp; Career Coach</h1>
          <p className="type-lede max-w-2xl">
            Build a personalized weekly timetable, diagnose strong vs focus subjects from your
            marksheet or manual scores, and map an educational roadmap.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={hasConfiguredAiKey() ? 'chip-accent' : 'chip'}>
            <Sparkles className="h-3.5 w-3.5" />
            {hasConfiguredAiKey() ? 'Gemini Vision + Coach Ready' : 'Offline Template Mode'}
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
              {showWizard ? 'Back to My Plan' : 'Update Profile / Retake Wizard'}
            </button>
          )}
        </div>
      </header>

      {/* 3-Step Guided Wizard */}
      {showWizard && (
        <section className="panel p-5 sm:p-7 space-y-6" aria-label="Coach setup wizard">
          {/* Stepper Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--color-ink-line)]">
            {[
              { step: 1 as const, label: '1. Class & Goal' },
              { step: 2 as const, label: '2. Marksheet / Scores' },
              { step: 3 as const, label: '3. Language & Weak Topics' },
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
                <h2 className="type-md">Who are we planning for?</h2>
                <p className="text-sm text-[var(--color-ink-soft)] mt-1">
                  Select your current class or learning stage, target goal, and daily study time.
                </p>
              </div>

              <div className="space-y-2">
                <span className="datum">Class / Stage</span>
                <div className="flex flex-wrap gap-2">
                  {STAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className="filter-pill"
                      aria-pressed={level === opt.level && mode === opt.mode}
                      onClick={() => handleStageSelect(opt)}
                    >
                      {opt.label}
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
                    Stream / Track (optional)
                  </label>
                  <input
                    id="coach-stream"
                    type="text"
                    className="input"
                    placeholder="e.g. Science (PCM/PCB), Commerce, Arts, Tech"
                    value={stream}
                    onChange={(e) => setStream(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="coach-hours"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1.5"
                  >
                    Daily Study Hours Available: {dailyHours} hrs/day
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
                  Target Goal or Exam
                </label>
                <input
                  id="coach-goal"
                  type="text"
                  className="input"
                  placeholder="e.g. Score 90% in Class 10 Boards, learn Python + Maths"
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
                  Next: Subject Marks
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Upload Marksheet or Enter Marks Manually */}
          {wizardStep === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="type-md">Upload Marksheet or Enter Subject Scores</h2>
                <p className="text-sm text-[var(--color-ink-soft)] mt-1">
                  Upload a photo of your report card for AI extraction (Gemini Vision when
                  configured), or edit/add your subject marks directly.
                </p>
              </div>

              <div className="tonal p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-start gap-3">
                  <FileImage className="h-5 w-5 text-[var(--color-saffron-500)] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-ink)]">
                      Marksheet Photo Scan (Sent to Gemini only · Image never stored)
                    </p>
                    <p className="text-xs text-[var(--color-ink-soft)]">
                      Supports JPG, PNG, WebP. Populates the editable marks table below; only extracted marks can be saved.
                    </p>
                    {ocrConsentGiven && (
                      <p className="text-[11px] text-[var(--color-ink-mute)] mt-0.5">
                        Session upload consent recorded · Photos are discarded immediately after extraction.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    ref={marksheetInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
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
                    {extracting ? 'Scanning…' : 'Upload Marksheet'}
                  </button>
                  {extracting && (
                    <button
                      type="button"
                      onClick={handleCancelExtract}
                      className="btn-ghost !py-2 !px-3 !text-xs"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {showOcrConsentModal && !ocrConsentGiven && (
                <div
                  role="region"
                  aria-label="Marksheet photo scan consent"
                  className="rounded-xl border border-[var(--color-saffron-400)] bg-[var(--color-saffron-50)]/70 p-4 space-y-3 text-xs text-[var(--color-ink)]"
                >
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-[var(--color-saffron-600)] shrink-0 mt-0.5" />
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold">
                        Permission needed before uploading your marksheet photo
                      </p>
                      <ul className="list-disc pl-4 space-y-1 text-[var(--color-ink-soft)]">
                        <li>
                          <strong>What is sent:</strong> The resized photo you choose, solely to
                          read your subject names and marks.
                        </li>
                        <li>
                          <strong>Where it goes:</strong> Sent to Google Gemini through our{' '}
                          <code>/api/gemini</code> server (or directly if you saved your own API key
                          in Settings).
                        </li>
                        <li>
                          <strong>We do not store the image:</strong> Neither our server nor this
                          browser saves the image (not in state or <code>localStorage</code>). Only
                          the extracted marks table may be saved with your plan.
                        </li>
                      </ul>
                      <p className="text-[11px] text-[var(--color-ink-mute)]">
                        Asked once per browser session. You can also type marks manually below without
                        uploading any photo.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAcceptOcrConsent}
                      className="btn-primary !py-1.5 !px-3.5 !text-xs"
                    >
                      I Understand — Choose Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowOcrConsentModal(false)}
                      className="btn-ghost !py-1.5 !px-3 !text-xs"
                    >
                      Cancel — Enter Manually
                    </button>
                  </div>
                </div>
              )}

              <AiErrorBanner error={extractError} onDismiss={() => setExtractError(null)} />

              {extractNote && (
                <div className="rounded-lg border border-[var(--color-saffron-300)] bg-[var(--color-saffron-50)] p-3 text-xs text-[var(--color-ink)]">
                  {extractNote}
                </div>
              )}

              <div className="space-y-2.5">
                <div className="grid grid-cols-12 gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] px-1">
                  <span className="col-span-6">Subject</span>
                  <span className="col-span-2">Scored</span>
                  <span className="col-span-2">Max</span>
                  <span className="col-span-2 text-right">Remove</span>
                </div>

                {marks.map((m, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      aria-label={`Subject ${idx + 1}`}
                      className="input col-span-6 !py-2 !text-sm"
                      placeholder="Subject name"
                      value={m.subject}
                      onChange={(e) => handleUpdateMark(idx, 'subject', e.target.value)}
                    />
                    <input
                      type="number"
                      aria-label={`Scored marks ${idx + 1}`}
                      className="input col-span-2 !py-2 !text-sm"
                      min={0}
                      max={m.max}
                      value={m.scored}
                      onChange={(e) => handleUpdateMark(idx, 'scored', e.target.value)}
                    />
                    <input
                      type="number"
                      aria-label={`Max marks ${idx + 1}`}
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
                        aria-label={`Remove ${m.subject || 'subject'}`}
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
                  Add another subject
                </button>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setWizardStep(1)}
                  className="btn-ghost"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setWizardStep(3)}
                  className="btn-primary"
                >
                  Next: Language &amp; Topics
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Preferred Language & Weak Topics -> Generate */}
          {wizardStep === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="type-md">Language &amp; Focus Topics</h2>
                <p className="text-sm text-[var(--color-ink-soft)] mt-1">
                  Pick the language you want your coach plan in and select topics that need extra
                  attention.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="coach-lang"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1.5"
                  >
                    Preferred Language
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
                    Course Mode
                  </label>
                  <select
                    id="coach-mode"
                    className="input"
                    value={learningMode}
                    onChange={(e) =>
                      setLearningMode(e.target.value as CoachProfile['learningMode'])
                    }
                  >
                    <option value="online">Online Self-Paced</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="offline">Offline / Classroom</option>
                    <option value="any">Any Mode</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="coach-budget"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1.5"
                  >
                    Course Filter
                  </label>
                  <select
                    id="coach-budget"
                    className="input"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value as CoachProfile['budget'])}
                  >
                    <option value="free">100% Free Courses Only</option>
                    <option value="any">Show All Courses</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2.5">
                <span className="datum">Weak Topics / Skill Interests</span>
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
                    placeholder="Add another weak topic or interest…"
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
                    Add
                  </button>
                </div>
              </div>

              <AiErrorBanner error={planError} onDismiss={() => setPlanError(null)} />

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setWizardStep(2)}
                  className="btn-ghost"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <div className="flex items-center gap-2">
                  {generating && (
                    <button
                      type="button"
                      onClick={handleCancelGeneratePlan}
                      className="btn-ghost"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleGeneratePlan}
                    disabled={generating}
                    className="btn-primary"
                  >
                    <Sparkles className="h-4 w-4" />
                    {generating ? 'Building Your Plan…' : 'Generate AI Coach Plan'}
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
          <AiErrorBanner error={planError} onDismiss={() => setPlanError(null)} />
          {(usedFallback || plan.isOfflineTemplate) && (
            <div className="tonal px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-soft)] border border-[var(--color-saffron-300)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip !text-[11px] font-semibold">
                  Offline template, not personalized by AI
                </span>
                <span>
                  Calculated from your entered marks using a standard study template. Add a Gemini
                  API key in Settings for a personalized AI plan.
                </span>
              </div>
              <Link to="/settings" className="btn-text !py-0 !text-xs">
                Open Settings →
              </Link>
            </div>
          )}

          {/* Tab Navigation */}
          <nav className="flex flex-wrap gap-2" aria-label="Coach workspace sections">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className="filter-pill"
                aria-pressed={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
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
                      <span className="datum">Coach Snapshot · {level}</span>
                      <h2 className="type-md mt-1">Your Personalized Study Blueprint</h2>
                    </div>
                    {isTtsSupported() && (
                      <button
                        type="button"
                        onClick={handleSpeakSummary}
                        className="btn-ghost !py-1.5 !px-3.5 !text-xs"
                      >
                        {isSpeaking ? (
                          <>
                            <Square className="h-3.5 w-3.5" /> Stop
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" /> Listen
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
                    <span className="datum">Academic Score</span>
                    <div className="stat-figure mt-2">
                      {plan.snapshot.overallPercent !== null
                        ? `${plan.snapshot.overallPercent}%`
                        : 'Skill Track'}
                    </div>
                    <p className="text-xs text-[var(--color-ink-mute)] mt-1">
                      Across {plan.subjects.length} evaluated subjects
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <span className="datum">Top Strengths</span>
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
                    <h3 className="text-base font-semibold">Priority Next Actions</h3>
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
                    <h3 className="text-base font-semibold">Time Management Habits</h3>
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
                      ? 'Strong'
                      : sub.band === 'steady'
                        ? 'Steady'
                        : 'Focus Needed';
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
                          Score: {sub.scored} / {sub.max}
                        </span>
                        <Link to="/sarthi" className="btn-text !py-0 !text-xs">
                          Ask Sarthi →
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
                    <h3 className="text-base font-semibold">Priority Focus Areas</h3>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    {plan.focusAreas.map((area) => (
                      <div key={area.subject} className="tonal p-4 space-y-2">
                        <h4 className="font-semibold text-sm text-[var(--color-ink)]">
                          {area.subject}
                        </h4>
                        <p className="text-xs text-[var(--color-ink-soft)]">{area.why}</p>
                        <p className="text-xs font-medium text-[var(--color-saffron-700)]">
                          First step: {area.firstStep}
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
                  <span className="datum">Weekly Routine · Saved on Device</span>
                  <h2 className="type-md mt-0.5">
                    7-Day Study Checklist ({weeklyCompletedCount}/{plan.weeklySchedule.length} done)
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={handlePushScheduleToPlanner}
                  className="btn-ghost !py-2 !px-4 !text-xs"
                >
                  <CalendarCheck className="h-3.5 w-3.5" />
                  Add Week to Exam Planner
                </button>
              </div>

              {plannerAddedNotice && (
                <div className="rounded-lg border border-[var(--color-emeraldx-500)] bg-[var(--color-emeraldx-500)]/10 px-3 py-2 text-xs font-medium text-[var(--color-ink)] flex items-center justify-between">
                  <span>{plannerAddedNotice}</span>
                  <Link to="/planner" className="btn-text !py-0 !text-xs">
                    Open Planner →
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
                        <span className="chip !text-[11px]">{slot.minutes} min</span>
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
                    <span className="datum">Class {recommendedChapters.clsLevel} Chapters</span>
                    <h2 className="type-md mt-0.5">Recommended Chapters to Practise</h2>
                  </div>
                  <Link to="/my-class" className="btn-text !text-xs">
                    All Chapters →
                  </Link>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {recommendedChapters.chapters.map((ch) => (
                    <div key={ch.id} className="card-flat p-3.5 space-y-2">
                      <span className="chip !text-[11px]">
                        Class {ch.level} · {ch.subject}
                      </span>
                      <h3 className="text-sm font-semibold">
                        Ch {ch.number}: {ch.title}
                      </h3>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Link
                          to={`/sarthi?chapter=${encodeURIComponent(ch.id)}`}
                          className="btn-primary !py-1.5 !px-3 !text-xs"
                        >
                          Tutor &amp; Quiz
                        </Link>
                        <Link
                          to={`/my-class?chapter=${encodeURIComponent(ch.id)}`}
                          className="btn-ghost !py-1.5 !px-3 !text-xs"
                        >
                          Notes &amp; Video
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 panel p-5 space-y-4">
                <div>
                  <span className="datum">Quick Study Drill</span>
                  <h2 className="type-md mt-0.5">Coach Check-In Quiz</h2>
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
                  <span className="datum">Matched From स्वYAM Catalog</span>
                  <h2 className="type-md mt-0.5">Courses Aligned With Your Plan</h2>
                </div>
                <Link to="/courses" className="btn-text !text-xs">
                  Browse all 40 courses →
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {matchedCourses.map((course) => {
                  const aiRec = plan.recommendedCourses.find(
                    (r) => r.courseSlug === course.slug
                  );
                  return (
                    <article key={course.slug} className="card p-5 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="chip">{course.category}</span>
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
                            Syllabus
                          </Link>
                          <Link
                            to={`/learn/${course.slug}`}
                            className="btn-primary !py-1.5 !px-3 !text-xs"
                          >
                            Start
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
                  <h2 className="type-md">Educational &amp; Skill Trajectory</h2>
                </div>
                <p className="text-sm text-[var(--color-ink-soft)]">
                  Explore long-term learning tracks that match your current strengths and goals.
                  Pick one track to start a self-paced skill roadmap with Skill Mentor.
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
                      <span className="datum">Next Learning Milestone</span>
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
                      Ready to practise a skill module-by-module?
                    </h3>
                    <p className="text-xs text-[var(--color-ink-soft)]">
                      Open Self-Paced Skill Mentor for 22 guided roadmaps or enter any custom skill.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link to="/mentor" className="btn-primary !py-2 !px-4 !text-xs">
                    <BookOpen className="h-3.5 w-3.5" />
                    Open Skill Mentor
                  </Link>
                </div>
              </div>
            </div>
          )}

          <AiDisclaimer
            language={language}
            className="pt-3 border-t border-[var(--color-ink-line)]"
          />
        </div>
      )}
    </div>
  );
}

export default CoachPage;
