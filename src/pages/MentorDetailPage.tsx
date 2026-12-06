import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  HelpCircle,
  Mic,
  MicOff,
  RefreshCw,
  Send,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { COURSES } from '../data/courses';
import { SKILL_DETAILS, buildStarterSkillPlan, getSkillTopicBySlug } from '../data/skills';
import { askSkillMentorGuide, buildSkillMentorPlan, hasConfiguredAiKey } from '../lib/ai';
import { SUPPORTED_LANGUAGES } from '../lib/i18n';
import {
  loadMentorPlan,
  loadMentorProgress,
  loadPreferences,
  recordDailyStreak,
  saveMentorPlan,
  toggleMentorModule,
} from '../lib/storage';
import {
  isSttSupported,
  isTtsSupported,
  speakText,
  startListening,
  stopSpeaking,
} from '../lib/voice';
import type { LanguageCode, SkillModule, SkillPlan } from '../types/app';

interface MentorMessage {
  id: string;
  role: 'user' | 'mentor';
  text: string;
  usedFallback?: boolean;
}

function formatSlugToName(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function MentorDetailPage() {
  const { slug = 'python' } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const prefs = useMemo(() => loadPreferences(), []);

  const topic = useMemo(() => getSkillTopicBySlug(slug), [slug]);
  const details = useMemo(() => SKILL_DETAILS[slug], [slug]);
  const skillDisplayName = useMemo(
    () => topic?.name ?? searchParams.get('skill')?.trim() ?? formatSlugToName(slug),
    [topic, searchParams, slug]
  );

  const initialLevelParam = searchParams.get('level');
  const defaultLevel: SkillPlan['level'] =
    initialLevelParam === 'intermediate' || initialLevelParam === 'advanced'
      ? initialLevelParam
      : details?.level === 'Intermediate'
        ? 'intermediate'
        : details?.level === 'Advanced'
          ? 'advanced'
          : 'beginner';

  const [level, setLevel] = useState<SkillPlan['level']>(defaultLevel);
  const [goal, setGoal] = useState<string>(searchParams.get('goal') ?? '');
  const [language, setLanguage] = useState<LanguageCode>(prefs.language);

  const [plan, setPlan] = useState<SkillPlan | null>(() => loadMentorPlan(slug));
  const [doneIndices, setDoneIndices] = useState<number[]>(() => loadMentorProgress(slug));
  const [activeModIdx, setActiveModIdx] = useState<number>(0);
  const [generatingPlan, setGeneratingPlan] = useState<boolean>(false);
  const [planFallback, setPlanFallback] = useState<boolean>(false);

  // Per-module Socratic Mentor chat state
  const [chatsByModule, setChatsByModule] = useState<Record<number, MentorMessage[]>>({});
  const [question, setQuestion] = useState<string>('');
  const [askingMentor, setAskingMentor] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const stopListeningRef = useRef<(() => void) | null>(null);

  // Load or build initial plan when slug changes
  useEffect(() => {
    const existing = loadMentorPlan(slug);
    setDoneIndices(loadMentorProgress(slug));
    setActiveModIdx(0);
    setChatsByModule({});

    if (existing) {
      setPlan(existing);
      setLevel(existing.level);
      setGoal(existing.goal ?? '');
      return;
    }

    let cancelled = false;
    const starter = buildStarterSkillPlan(slug, defaultLevel, searchParams.get('goal') ?? undefined);
    setPlan(starter);
    setGeneratingPlan(true);

    buildSkillMentorPlan({
      slug,
      skill: skillDisplayName,
      level: defaultLevel,
      goal: searchParams.get('goal') ?? undefined,
      language,
    })
      .then(({ plan: generated, usedFallback }) => {
        if (cancelled) return;
        const chosen = usedFallback && topic ? starter : generated;
        saveMentorPlan(slug, chosen);
        setPlan(chosen);
        setPlanFallback(usedFallback);
      })
      .finally(() => {
        if (!cancelled) setGeneratingPlan(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, defaultLevel, skillDisplayName, topic, language, searchParams]);

  useEffect(() => {
    return () => {
      stopListeningRef.current?.();
      stopSpeaking();
    };
  }, []);

  const handleGenerateCustomRoadmap = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (generatingPlan) return;
    setGeneratingPlan(true);
    try {
      const { plan: nextPlan, usedFallback } = await buildSkillMentorPlan({
        slug,
        skill: skillDisplayName,
        level,
        goal: goal.trim() || undefined,
        language,
      });
      saveMentorPlan(slug, nextPlan);
      setPlan(nextPlan);
      setPlanFallback(usedFallback);
      setActiveModIdx(0);
    } finally {
      setGeneratingPlan(false);
    }
  };

  const modules = plan?.modules ?? [];
  const activeModule: SkillModule | undefined = modules[activeModIdx] ?? modules[0];

  const handleToggleModuleDone = (modIndex: number) => {
    const isDone = doneIndices.includes(modIndex);
    const updated = toggleMentorModule(slug, modIndex, !isDone);
    setDoneIndices(updated);
    recordDailyStreak();
  };

  const sendToSocraticMentor = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || !activeModule || askingMentor) return;

      const modKey = activeModule.index;
      setQuestion('');
      setVoiceError(null);

      const userMsg: MentorMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };
      setChatsByModule((prev) => ({
        ...prev,
        [modKey]: [...(prev[modKey] ?? []), userMsg],
      }));
      setAskingMentor(true);

      try {
        const res = await askSkillMentorGuide({
          skill: skillDisplayName,
          moduleTitle: activeModule.title,
          question: trimmed,
          language,
        });

        const mentorMsg: MentorMessage = {
          id: `m-${Date.now()}`,
          role: 'mentor',
          text: res.answer,
          usedFallback: res.usedFallback,
        };
        setChatsByModule((prev) => ({
          ...prev,
          [modKey]: [...(prev[modKey] ?? []), mentorMsg],
        }));
        recordDailyStreak();
      } finally {
        setAskingMentor(false);
      }
    },
    [activeModule, askingMentor, skillDisplayName, language]
  );

  const handleToggleMic = () => {
    setVoiceError(null);
    if (isListening) {
      stopListeningRef.current?.();
      stopListeningRef.current = null;
      setIsListening(false);
      return;
    }
    const stopper = startListening(language, {
      onPartial: (text) => setQuestion(text),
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

  const handleSpeakMessage = (msgId: string, text: string) => {
    if (speakingId === msgId) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    speakText(text, language, {
      onStart: () => setSpeakingId(msgId),
      onEnd: () => setSpeakingId(null),
    });
  };

  const relatedCourses = useMemo(() => {
    const tokens = `${skillDisplayName} ${topic?.category ?? ''}`
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 2);
    return COURSES.filter((c) => {
      const hay = `${c.title} ${c.category} ${c.description}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    }).slice(0, 3);
  }, [skillDisplayName, topic]);

  const completedCount = modules.filter((m) => doneIndices.includes(m.index)).length;
  const progressPct = modules.length > 0 ? Math.round((completedCount / modules.length) * 100) : 0;
  const activeMessages = activeModule ? chatsByModule[activeModule.index] ?? [] : [];

  const moduleQuickPrompts = activeModule
    ? [
        `Explain "${activeModule.title}" with a simple beginner example.`,
        `Give me a hint on how to approach: ${activeModule.practiceTask}`,
        `Here is my thought on the check question ("${activeModule.checkQuestion}") — can you guide me?`,
      ]
    : [];

  return (
    <div className="container-x py-8 space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/mentor" className="btn-text !py-1">
          <ArrowLeft className="h-4 w-4" />
          All Skill Mentors
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Mentor language"
            className="input !w-auto !py-1.5 !text-xs"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native} ({l.label})
              </option>
            ))}
          </select>

          <span className={hasConfiguredAiKey() ? 'chip-accent' : 'chip'}>
            <Sparkles className="h-3.5 w-3.5" />
            {hasConfiguredAiKey() ? 'Live Socratic Gemini' : 'Offline Socratic Guide'}
          </span>
        </div>
      </div>

      {/* Skill Overview & Personalizer */}
      <header className="panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip">{topic?.category ?? 'Custom Skill'}</span>
              <span className="chip-accent capitalize">{plan?.level ?? level}</span>
              {topic && (
                <span className="chip">
                  <Clock className="h-3 w-3" /> {topic.estimatedHours} hrs est.
                </span>
              )}
            </div>
            <h1 className="type-xl">{skillDisplayName}</h1>
            <p className="type-lede">
              {plan?.overview ?? topic?.summary ?? `Self-paced guided roadmap for ${skillDisplayName}.`}
            </p>
          </div>

          {/* Progress Ring / Bar Card */}
          <div className="tonal p-4 min-w-[220px] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="datum">Roadmap Progress</span>
              <span className="font-bold text-[var(--color-ink)]">{progressPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--color-paper-deep)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--color-emeraldx-500)] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-xs text-[var(--color-ink-soft)]">
              {completedCount} of {modules.length} modules completed
            </p>
          </div>
        </div>

        {/* Customize / Regenerate Plan Bar */}
        <form
          onSubmit={handleGenerateCustomRoadmap}
          className="pt-4 border-t border-[var(--color-ink-line)] space-y-3"
        >
          <div className="grid gap-3 md:grid-cols-12 items-end">
            <div className="md:col-span-3">
              <label
                htmlFor="mentor-level"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1"
              >
                Your Level
              </label>
              <select
                id="mentor-level"
                className="input !py-2 !text-sm"
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillPlan['level'])}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div className="md:col-span-6">
              <label
                htmlFor="mentor-goal"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1"
              >
                Learning Goal (optional)
              </label>
              <input
                id="mentor-goal"
                type="text"
                className="input !py-2 !text-sm"
                placeholder={`e.g. Build a small ${skillDisplayName} project in 3 weeks`}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={generatingPlan}
                className="btn-primary w-full !py-2.5 !text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${generatingPlan ? 'animate-spin' : ''}`} />
                {generatingPlan ? 'Building Roadmap…' : 'Customize / Rebuild Plan'}
              </button>
            </div>
          </div>

          {topic?.starterGoals && topic.starterGoals.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="datum mr-1">Starter goals:</span>
              {topic.starterGoals.map((sg) => (
                <button
                  key={sg}
                  type="button"
                  onClick={() => setGoal(sg)}
                  className="filter-pill !min-h-0 !py-1 !px-2.5 !text-[11px]"
                >
                  {sg}
                </button>
              ))}
            </div>
          )}

          {planFallback && (
            <p className="text-xs text-[var(--color-ink-mute)]">
              Using structured offline roadmap. Add a Gemini API key in{' '}
              <Link to="/settings" className="underline">
                Settings
              </Link>{' '}
              for custom AI-tailored modules.
            </p>
          )}
        </form>
      </header>

      {/* Main Two-Column Workspace: Modules Checklist + Per-Module Socratic Chat */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left: Module-by-Module Checklist */}
        <section className="lg:col-span-5 space-y-3" aria-label="Skill roadmap modules">
          <h2 className="type-md">Modules ({modules.length})</h2>

          <div className="space-y-3">
            {modules.map((mod, idx) => {
              const isDone = doneIndices.includes(mod.index);
              const isActive = idx === activeModIdx;

              return (
                <div
                  key={mod.index}
                  className={`card p-4 transition ${
                    isActive
                      ? 'border-[var(--color-saffron-500)] ring-1 ring-[var(--color-saffron-400)]'
                      : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleModuleDone(mod.index)}
                      className="mt-0.5 shrink-0 cursor-pointer"
                      aria-label={
                        isDone
                          ? `Mark ${mod.title} incomplete`
                          : `Mark ${mod.title} complete`
                      }
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-5 w-5 text-[var(--color-emeraldx-500)]" />
                      ) : (
                        <Circle className="h-5 w-5 text-[var(--color-ink-mute)]" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveModIdx(idx)}
                      className="flex-1 text-left space-y-1.5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="datum">Module {idx + 1}</span>
                        <span className="chip !text-[11px]">{mod.minutes} min</span>
                      </div>
                      <h3
                        className={`text-sm sm:text-base font-semibold ${
                          isDone ? 'line-through opacity-75' : ''
                        }`}
                      >
                        {mod.title}
                      </h3>
                      <p className="text-xs text-[var(--color-ink-soft)] line-clamp-2">
                        {mod.concept}
                      </p>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Active Module Detail + Socratic AI Mentor Chat */}
        <section className="lg:col-span-7 space-y-5" aria-label="Active module and Socratic mentor">
          {activeModule && (
            <div className="panel p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="datum">
                    Module {activeModIdx + 1} · {activeModule.minutes} min
                  </span>
                  <h2 className="type-md mt-0.5">{activeModule.title}</h2>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleModuleDone(activeModule.index)}
                  className={
                    doneIndices.includes(activeModule.index)
                      ? 'btn-ghost !py-1.5 !px-3.5 !text-xs'
                      : 'btn-primary !py-1.5 !px-3.5 !text-xs'
                  }
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {doneIndices.includes(activeModule.index) ? 'Completed' : 'Mark Module Done'}
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="tonal p-3.5 space-y-1">
                  <span className="datum">Key Concept</span>
                  <p className="text-[var(--color-ink)]">{activeModule.concept}</p>
                </div>

                <div className="tonal p-3.5 space-y-1">
                  <span className="datum">Hands-On Practice Task</span>
                  <p className="text-[var(--color-ink)]">{activeModule.practiceTask}</p>
                </div>

                <div className="rounded-lg border border-[var(--color-saffron-300)] bg-[var(--color-saffron-50)] p-3.5 space-y-1">
                  <span className="datum !text-[var(--color-saffron-700)]">
                    Self-Check Question
                  </span>
                  <p className="text-[var(--color-ink)] font-medium">
                    {activeModule.checkQuestion}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Per-Module Socratic AI Mentor Chat */}
          <div className="panel p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-[var(--color-saffron-500)]" />
                <h3 className="text-base font-semibold">
                  Socratic Mentor — {activeModule?.title ?? skillDisplayName}
                </h3>
              </div>
              <span className="datum">Guides with hints</span>
            </div>

            {moduleQuickPrompts.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {moduleQuickPrompts.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    onClick={() => sendToSocraticMentor(qp)}
                    className="filter-pill !h-auto !py-1.5 !text-xs text-left"
                  >
                    {qp}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {activeMessages.length === 0 ? (
                <div className="tonal p-4 text-xs sm:text-sm text-[var(--color-ink-soft)]">
                  Try explaining your answer to the Self-Check Question above, or ask your Socratic
                  Mentor for a hint on the practice task!
                </div>
              ) : (
                activeMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={
                      msg.role === 'user'
                        ? 'ml-auto max-w-[85%] rounded-2xl bg-[var(--color-saffron-500)] text-[var(--color-on-accent)] px-4 py-2.5 text-sm'
                        : 'tonal p-4 space-y-2'
                    }
                  >
                    {msg.role === 'mentor' && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="datum">Skill Mentor</span>
                        <div className="flex items-center gap-2">
                          {msg.usedFallback && <span className="chip !text-[10px]">Offline</span>}
                          {isTtsSupported() && (
                            <button
                              type="button"
                              onClick={() => handleSpeakMessage(msg.id, msg.text)}
                              className="chip !text-[11px] cursor-pointer"
                            >
                              {speakingId === msg.id ? (
                                <>
                                  <Square className="h-3 w-3" /> Stop
                                </>
                              ) : (
                                <>
                                  <Volume2 className="h-3 w-3" /> Listen
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  </div>
                ))
              )}

              {askingMentor && (
                <div className="tonal p-3 text-xs text-[var(--color-ink-soft)] animate-pulse">
                  Mentor is thinking of a guiding hint…
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendToSocraticMentor(question);
              }}
              className="flex gap-2 pt-2 border-t border-[var(--color-ink-line)]"
            >
              <input
                type="text"
                className="input flex-1"
                placeholder={`Ask your mentor about "${activeModule?.title ?? skillDisplayName}"…`}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={askingMentor}
              />

              {isSttSupported() && (
                <button
                  type="button"
                  onClick={handleToggleMic}
                  className={`btn-ghost !px-3.5 ${
                    isListening ? '!bg-[var(--color-saffron-500)] !text-[var(--color-on-accent)]' : ''
                  }`}
                  aria-label={isListening ? 'Stop voice input' : 'Speak to mentor'}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}

              <button
                type="submit"
                disabled={!question.trim() || askingMentor}
                className="btn-primary !px-4"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>

            {voiceError && (
              <p className="text-xs text-[var(--color-danger)]">{voiceError}</p>
            )}
          </div>

          {/* Matching Courses from Catalog */}
          {relatedCourses.length > 0 && (
            <div className="panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[var(--color-peacock)]" />
                  <h3 className="text-base font-semibold">Related Courses in स्वYAM</h3>
                </div>
                <Link to="/courses" className="btn-text !py-0 !text-xs">
                  All Courses →
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {relatedCourses.map((c) => (
                  <Link key={c.slug} to={`/courses/${c.slug}`} className="card-flat p-3 space-y-1.5">
                    <span className="chip-accent !text-[10px]">{c.priceLabel}</span>
                    <h4 className="text-xs font-semibold line-clamp-2">{c.title}</h4>
                    <p className="text-[11px] text-[var(--color-ink-mute)]">{c.duration}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default MentorDetailPage;
