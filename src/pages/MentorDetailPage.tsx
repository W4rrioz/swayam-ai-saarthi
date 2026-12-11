import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Code2,
  Copy,
  FileText,
  HelpCircle,
  Layers,
  ListChecks,
  Mic,
  MicOff,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Square,
  Tag,
  Volume2,
  X,
} from 'lucide-react';
import AiConsentGatePanel from '../components/AiConsentGatePanel';
import AiDisclaimer from '../components/AiDisclaimer';
import AiErrorBanner from '../components/AiErrorBanner';
import AiFeedbackButtons from '../components/AiFeedbackButtons';
import SupportCard from '../components/SupportCard';
import { COURSES } from '../data/courses';
import {
  SKILL_DETAILS,
  buildStarterSkillPlan,
  getSkillSyllabus,
  getSkillTopicBySlug,
  hasBuiltInSkillSyllabus,
} from '../data/skills';
import {
  AiError,
  askSkillMentorGuide,
  buildSkillMentorPlan,
  checkServerAiAvailable,
  getFriendlyAiErrorMessage,
  isAiError,
  isLiveAiAvailable,
} from '../lib/ai';
import { detectCrisis } from '../../shared/safety';
import { hasValidAiConsent } from '../lib/consent';
import { SUPPORTED_LANGUAGES, t } from '../lib/i18n';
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

type ViewMode = 'workspace' | 'full';

function formatSlugToName(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function resolveLevel(
  levelParam: string | null,
  detailsLevel?: 'Beginner' | 'Intermediate' | 'Advanced'
): SkillPlan['level'] {
  if (levelParam === 'beginner' || levelParam === 'intermediate' || levelParam === 'advanced') {
    return levelParam;
  }
  if (detailsLevel === 'Intermediate') return 'intermediate';
  if (detailsLevel === 'Advanced') return 'advanced';
  return 'beginner';
}

function formatTotalMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0 min';
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

function topicMatchesNeedle(topicText: string, needle: string): boolean {
  const a = topicText.toLowerCase().trim();
  const b = needle.toLowerCase().trim();
  return a === b || a.includes(b) || b.includes(a);
}

function findModuleIndexForTopic(modules: SkillModule[], topicTag: string): number {
  const needle = topicTag.trim().toLowerCase();
  if (!needle || modules.length === 0) return 0;

  const exactIdx = modules.findIndex((m) =>
    (m.topics ?? []).some((t) => t.toLowerCase().trim() === needle)
  );
  if (exactIdx !== -1) return exactIdx;

  const partialTopicIdx = modules.findIndex((m) =>
    (m.topics ?? []).some((t) => topicMatchesNeedle(t, needle))
  );
  if (partialTopicIdx !== -1) return partialTopicIdx;

  const contentIdx = modules.findIndex((m) => {
    const hay = [m.title, m.concept, ...(m.summaryNotes ?? [])].join(' ').toLowerCase();
    return hay.includes(needle);
  });
  if (contentIdx !== -1) return contentIdx;

  const tokens = needle.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  if (tokens.length > 0) {
    let bestIdx = 0;
    let bestScore = 0;
    modules.forEach((m, idx) => {
      const hay = [m.title, ...(m.topics ?? []), m.concept].join(' ').toLowerCase();
      const score = tokens.reduce((acc, tok) => (hay.includes(tok) ? acc + 1 : acc), 0);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    });
    if (bestScore > 0) return bestIdx;
  }

  return 0;
}

function formatCheatSheetMarkdown(plan: SkillPlan, keyTopics: string[], summarySheet: string[]): string {
  const lines: string[] = [
    `# ${plan.skill} — Quick Revision Cheat Sheet (${plan.level})`,
    '',
    plan.overview,
  ];
  if (keyTopics.length > 0) {
    lines.push('', `**Key Topics:** ${keyTopics.join(' · ')}`);
  }
  if (summarySheet.length > 0) {
    lines.push('', '## Summary Notes');
    summarySheet.forEach((note, i) => lines.push(`${i + 1}. ${note}`));
  }
  return lines.join('\n');
}

function formatModuleNotesMarkdown(skillName: string, mod: SkillModule, idx: number): string {
  const lines: string[] = [
    `## ${skillName} — Module ${idx + 1}: ${mod.title} (${mod.minutes} min)`,
    '',
    `**Core Concept:** ${mod.concept}`,
  ];
  if (mod.topics && mod.topics.length > 0) {
    lines.push('', `**Topics Covered:** ${mod.topics.join(', ')}`);
  }
  if (mod.summaryNotes && mod.summaryNotes.length > 0) {
    lines.push('', '**Summary Notes:**');
    mod.summaryNotes.forEach((note) => lines.push(`- ${note}`));
  }
  if (mod.exampleSnippet) {
    lines.push('', '**Example:**', '```', mod.exampleSnippet, '```');
  }
  if (mod.commonMistake) {
    lines.push('', `**Common Pitfall:** ${mod.commonMistake}`);
  }
  lines.push('', `**Practice Task:** ${mod.practiceTask}`);
  lines.push(`**Self-Check Question:** ${mod.checkQuestion}`);
  return lines.join('\n');
}

function formatFullSyllabusMarkdown(
  plan: SkillPlan,
  keyTopics: string[],
  summarySheet: string[]
): string {
  const header = formatCheatSheetMarkdown(plan, keyTopics, summarySheet);
  const body = plan.modules.map((mod, idx) => formatModuleNotesMarkdown(plan.skill, mod, idx));
  return [header, '', '---', '', ...body].join('\n\n');
}

export function MentorDetailPage() {
  const { slug: rawSlug = 'python' } = useParams<{ slug: string }>();
  const slug = useMemo(() => rawSlug.trim().toLowerCase() || 'python', [rawSlug]);
  const [searchParams] = useSearchParams();
  const prefs = useMemo(() => loadPreferences(), []);

  const topic = useMemo(() => getSkillTopicBySlug(slug), [slug]);
  const details = useMemo(() => SKILL_DETAILS[slug], [slug]);
  const isBuiltIn = useMemo(() => hasBuiltInSkillSyllabus(slug), [slug]);
  const builtInSyllabus = useMemo(() => getSkillSyllabus(slug), [slug]);

  const skillDisplayName = useMemo(
    () => topic?.name ?? searchParams.get('skill')?.trim() ?? formatSlugToName(slug),
    [topic, searchParams, slug]
  );

  const requestedLevelParam = searchParams.get('level');
  const requestedGoalParam = searchParams.get('goal');
  const requestedTopicParam = searchParams.get('topic');

  const defaultLevel = useMemo(
    () => resolveLevel(requestedLevelParam, details?.level),
    [requestedLevelParam, details]
  );

  const [level, setLevel] = useState<SkillPlan['level']>(defaultLevel);
  const [goal, setGoal] = useState<string>(requestedGoalParam ?? '');
  const [language, setLanguage] = useState<LanguageCode>(prefs.language);
  const [aiReady, setAiReady] = useState<boolean>(() => isLiveAiAvailable());

  const [plan, setPlan] = useState<SkillPlan | null>(() => {
    const existing = loadMentorPlan(slug);
    const hasExplicitOverrides =
      Boolean(requestedLevelParam) || Boolean(requestedGoalParam?.trim());
    const canReuseExisting =
      existing &&
      (existing.schemaVersion ?? 0) >= 2 &&
      (!hasExplicitOverrides || existing.isAiCustom);

    if (canReuseExisting) {
      return existing;
    }
    const nextLevel = requestedLevelParam
      ? defaultLevel
      : existing?.level ?? defaultLevel;
    const nextGoal = requestedGoalParam?.trim() || existing?.goal || undefined;
    const starter = buildStarterSkillPlan(slug, nextLevel, nextGoal);
    if (hasBuiltInSkillSyllabus(slug)) {
      saveMentorPlan(slug, starter);
      return starter;
    }
    return { ...starter, skill: skillDisplayName };
  });

  const [doneIndices, setDoneIndices] = useState<number[]>(() => loadMentorProgress(slug));
  const [activeModIdx, setActiveModIdx] = useState<number>(() => {
    if (requestedTopicParam && plan?.modules?.length) {
      return findModuleIndexForTopic(plan.modules, requestedTopicParam);
    }
    return 0;
  });
  const [viewMode, setViewMode] = useState<ViewMode>('workspace');
  const [topicFilter, setTopicFilter] = useState<string>('');
  const [highlightedTopic, setHighlightedTopic] = useState<string | null>(
    requestedTopicParam?.trim() || null
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [generatingPlan, setGeneratingPlan] = useState<boolean>(false);
  const [planError, setPlanError] = useState<AiError | null>(null);
  const [planSupportText, setPlanSupportText] = useState<string | null>(null);
  const [planSupportHint, setPlanSupportHint] = useState<boolean>(false);
  const [planFallback, setPlanFallback] = useState<boolean>(false);
  const [aiCustomizedSlug, setAiCustomizedSlug] = useState<string | null>(null);

  // Per-module Socratic Mentor chat state
  const [chatsByModule, setChatsByModule] = useState<Record<number, MentorMessage[]>>({});
  const [question, setQuestion] = useState<string>('');
  const [askingMentor, setAskingMentor] = useState<boolean>(false);
  const [mentorError, setMentorError] = useState<AiError | null>(null);
  const [mentorSupportText, setMentorSupportText] = useState<string | null>(null);
  const [mentorSupportHint, setMentorSupportHint] = useState<boolean>(false);
  const [showPlanConsentGate, setShowPlanConsentGate] = useState<boolean>(false);
  const [showMentorConsentGate, setShowMentorConsentGate] = useState<boolean>(false);
  const [pendingMentorQuestion, setPendingMentorQuestion] = useState<string | null>(null);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const planAbortRef = useRef<AbortController | null>(null);
  const mentorAbortRef = useRef<AbortController | null>(null);
  const stopListeningRef = useRef<(() => void) | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const autoFetchedCustomSlugsRef = useRef<Set<string>>(new Set());

  // Latest snapshots for slug/query-change effect without noisy re-triggers
  const latestInitRef = useRef({
    defaultLevel,
    requestedLevelParam,
    goalParam: requestedGoalParam ?? '',
    topicParam: requestedTopicParam ?? '',
    skillDisplayName,
    language,
  });
  latestInitRef.current = {
    defaultLevel,
    requestedLevelParam,
    goalParam: requestedGoalParam ?? '',
    topicParam: requestedTopicParam ?? '',
    skillDisplayName,
    language,
  };

  useEffect(() => {
    let active = true;
    checkServerAiAvailable().then((serverReady) => {
      if (active) {
        setAiReady(serverReady);
      }
    });
    const onReset = () => {
      setDoneIndices(loadMentorProgress(slug));
      setChatsByModule({});
    };
    window.addEventListener('swayam:session-reset', onReset);
    return () => {
      active = false;
      window.removeEventListener('swayam:session-reset', onReset);
    };
  }, [slug]);

  // Load or upgrade plan cleanly whenever slug or explicit URL params change
  useEffect(() => {
    const {
      defaultLevel: initLevel,
      requestedLevelParam: explicitLevel,
      goalParam: initGoal,
      topicParam: initTopic,
      skillDisplayName: initSkillName,
      language: initLanguage,
    } = latestInitRef.current;

    const existing = loadMentorPlan(slug);
    planAbortRef.current?.abort();
    planAbortRef.current = null;
    mentorAbortRef.current?.abort();
    mentorAbortRef.current = null;
    setAskingMentor(false);
    setMentorError(null);
    setPlanError(null);
    setDoneIndices(loadMentorProgress(slug));
    setViewMode('workspace');
    setTopicFilter('');
    setChatsByModule({});
    setPlanFallback(false);

    const hasExplicitOverrides = Boolean(explicitLevel) || Boolean(initGoal.trim());
    const matchesExistingOverrides =
      existing &&
      (!explicitLevel || existing.level === initLevel) &&
      (!initGoal.trim() || (existing.goal ?? '') === initGoal.trim());

    if (
      existing &&
      (existing.schemaVersion ?? 0) >= 2 &&
      (!hasExplicitOverrides || matchesExistingOverrides || existing.isAiCustom)
    ) {
      setPlan(existing);
      setLevel(existing.level);
      setGoal(existing.goal ?? '');
      setGeneratingPlan(false);
      if (initTopic.trim()) {
        setActiveModIdx(findModuleIndexForTopic(existing.modules, initTopic));
        setHighlightedTopic(initTopic.trim());
      } else {
        setActiveModIdx(0);
        setHighlightedTopic(null);
      }
      return;
    }

    const targetLevel = explicitLevel ? initLevel : existing?.level ?? initLevel;
    const targetGoal = initGoal.trim() || existing?.goal || undefined;
    const starterBase = buildStarterSkillPlan(slug, targetLevel, targetGoal);
    const starter: SkillPlan = hasBuiltInSkillSyllabus(slug)
      ? starterBase
      : { ...starterBase, skill: initSkillName };

    // Built-in skills load instantaneously from rich static syllabus — zero blocking AI call!
    if (hasBuiltInSkillSyllabus(slug)) {
      saveMentorPlan(slug, starter);
      setPlan(starter);
      setLevel(starter.level);
      setGoal(starter.goal ?? '');
      setGeneratingPlan(false);
      setAiCustomizedSlug(null);
      if (initTopic.trim()) {
        setActiveModIdx(findModuleIndexForTopic(starter.modules, initTopic));
        setHighlightedTopic(initTopic.trim());
      } else {
        setActiveModIdx(0);
        setHighlightedTopic(null);
      }
      return;
    }

    // Custom/unknown skills: show structured v2 starter immediately, trigger AI build at most once per slug
    setPlan(starter);
    setLevel(starter.level);
    setGoal(starter.goal ?? '');
    if (initTopic.trim()) {
      setActiveModIdx(findModuleIndexForTopic(starter.modules, initTopic));
      setHighlightedTopic(initTopic.trim());
    } else {
      setActiveModIdx(0);
      setHighlightedTopic(null);
    }

    const initialGoalCrisis = detectCrisis(targetGoal ?? '');
    setPlanSupportHint(initialGoalCrisis === 'moderate');

    if (autoFetchedCustomSlugsRef.current.has(slug) || (!hasValidAiConsent() && initialGoalCrisis !== 'high')) {
      saveMentorPlan(slug, starter);
      setGeneratingPlan(false);
      return;
    }

    const controller = new AbortController();
    planAbortRef.current = controller;
    setGeneratingPlan(true);

    buildSkillMentorPlan({
      slug,
      skill: initSkillName,
      level: targetLevel,
      goal: targetGoal,
      language: initLanguage,
      signal: controller.signal,
    })
      .then(({ plan: generated, usedFallback, support, supportHint, supportText, error, cancelled }) => {
        if (controller.signal.aborted || cancelled) return;
        if (support && supportText) {
          setPlanSupportText(supportText);
          return;
        }
        if (supportHint) {
          setPlanSupportHint(true);
        }
        autoFetchedCustomSlugsRef.current.add(slug);
        const chosen = usedFallback ? starter : generated;
        saveMentorPlan(slug, chosen);
        setPlan(chosen);
        setPlanFallback(usedFallback);
        if (error) setPlanError(error);
        if (!usedFallback) {
          setAiCustomizedSlug(slug);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setPlanError(
          isAiError(err) ? err : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'))
        );
      })
      .finally(() => {
        if (planAbortRef.current === controller) {
          planAbortRef.current = null;
          setGeneratingPlan(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [slug, requestedLevelParam, requestedGoalParam, requestedTopicParam]);

  useEffect(() => {
    const syncLang = () => setLanguage(loadPreferences().language);
    window.addEventListener('swayam:storage-updated', syncLang);
    window.addEventListener('swayam:session-reset', syncLang);
    return () => {
      window.removeEventListener('swayam:storage-updated', syncLang);
      window.removeEventListener('swayam:session-reset', syncLang);
      planAbortRef.current?.abort();
      mentorAbortRef.current?.abort();
      stopListeningRef.current?.();
      stopSpeaking();
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const isAiTailoredPlan = useMemo(() => {
    if (!isBuiltIn || !plan || !builtInSyllabus) return false;
    if (typeof plan.isAiCustom === 'boolean') return plan.isAiCustom;
    if (aiCustomizedSlug === slug) return true;
    return !plan.overview.startsWith(builtInSyllabus.overview);
  }, [isBuiltIn, plan, builtInSyllabus, aiCustomizedSlug, slug]);

  const handleCopy = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard may be blocked in restricted contexts; ignore gracefully
    }
    setCopiedKey(key);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  }, []);

  const handleLevelChange = (nextLevel: SkillPlan['level']) => {
    setLevel(nextLevel);
    if (isBuiltIn && !isAiTailoredPlan) {
      const updated = buildStarterSkillPlan(slug, nextLevel, goal.trim() || undefined);
      saveMentorPlan(slug, updated);
      setPlan(updated);
      setPlanFallback(false);
    }
  };

  const handleApplyStarterGoal = (starterGoal: string) => {
    setGoal(starterGoal);
    if (isBuiltIn && !isAiTailoredPlan) {
      const updated = buildStarterSkillPlan(slug, level, starterGoal);
      saveMentorPlan(slug, updated);
      setPlan(updated);
      setPlanFallback(false);
    }
  };

  const handleResetToStandardSyllabus = () => {
    if (!isBuiltIn) return;
    const standard = buildStarterSkillPlan(slug, level, goal.trim() || undefined);
    saveMentorPlan(slug, standard);
    setPlan(standard);
    setPlanFallback(false);
    setAiCustomizedSlug(null);
    setActiveModIdx(0);
  };

  const handleCancelPlan = () => {
    planAbortRef.current?.abort();
    planAbortRef.current = null;
    setGeneratingPlan(false);
  };

  const handleGenerateCustomRoadmap = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (generatingPlan) return;
    if (detectCrisis(goal) !== 'high' && !hasValidAiConsent()) {
      setShowPlanConsentGate(true);
      setPlanError(null);
      return;
    }
    planAbortRef.current?.abort();
    const controller = new AbortController();
    planAbortRef.current = controller;

    setGeneratingPlan(true);
    setPlanError(null);
    setPlanSupportText(null);
    setPlanSupportHint(false);
    try {
      const { plan: nextPlan, usedFallback, support, supportHint, supportText, error, cancelled } =
        await buildSkillMentorPlan({
          slug,
          skill: skillDisplayName,
          level,
          goal: goal.trim() || undefined,
          language,
          signal: controller.signal,
        });
      if (cancelled || controller.signal.aborted) return;
      if (support && supportText) {
        setPlanSupportText(supportText);
        return;
      }
      if (supportHint) {
        setPlanSupportHint(true);
      }
      saveMentorPlan(slug, nextPlan);
      setPlan(nextPlan);
      setPlanFallback(usedFallback);
      if (error) setPlanError(error);
      setAiCustomizedSlug(usedFallback ? null : slug);
      setActiveModIdx(0);
    } catch (err) {
      if (controller.signal.aborted) return;
      setPlanError(
        isAiError(err) ? err : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'))
      );
    } finally {
      if (planAbortRef.current === controller) {
        planAbortRef.current = null;
        setGeneratingPlan(false);
      }
    }
  };

  const modules = useMemo(() => plan?.modules ?? [], [plan]);
  const activeModule: SkillModule | undefined = modules[activeModIdx] ?? modules[0];

  const keyTopics = useMemo(() => {
    if (plan?.keyTopics && plan.keyTopics.length > 0) return plan.keyTopics;
    return Array.from(new Set(modules.flatMap((m) => m.topics ?? [])));
  }, [plan, modules]);

  const summarySheet = useMemo(() => {
    if (plan?.summarySheet && plan.summarySheet.length > 0) return plan.summarySheet;
    return modules
      .map((m) => m.summaryNotes?.[0])
      .filter((n): n is string => Boolean(n));
  }, [plan, modules]);

  const totalSyllabusMinutes = useMemo(
    () => modules.reduce((sum, m) => sum + (Number(m.minutes) || 0), 0),
    [modules]
  );

  const filteredModulesWithIndex = useMemo(() => {
    const q = topicFilter.trim().toLowerCase();
    return modules
      .map((mod, idx) => ({ mod, idx }))
      .filter(({ mod }) => {
        if (!q) return true;
        const hay = [
          mod.title,
          mod.concept,
          ...(mod.topics ?? []),
          ...(mod.summaryNotes ?? []),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
  }, [modules, topicFilter]);

  const handleJumpToModule = (targetIdx: number, highlightTopic?: string) => {
    if (targetIdx < 0 || targetIdx >= modules.length) return;
    setViewMode('workspace');
    setTopicFilter('');
    setActiveModIdx(targetIdx);
    setHighlightedTopic(highlightTopic ?? null);
    window.requestAnimationFrame(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleJumpToTopic = (topicTag: string) => {
    const targetIdx = findModuleIndexForTopic(modules, topicTag);
    handleJumpToModule(targetIdx, topicTag);
  };

  const handleToggleModuleDone = (modIndex: number) => {
    const isDone = doneIndices.includes(modIndex);
    const updated = toggleMentorModule(slug, modIndex, !isDone);
    setDoneIndices(updated);
    recordDailyStreak();
  };

  const handleMarkDoneAndNext = () => {
    if (!activeModule) return;
    if (!doneIndices.includes(activeModule.index)) {
      const updated = toggleMentorModule(slug, activeModule.index, true);
      setDoneIndices(updated);
      recordDailyStreak();
    }
    if (activeModIdx < modules.length - 1) {
      handleJumpToModule(activeModIdx + 1);
    }
  };

  const handleCancelMentor = useCallback(() => {
    mentorAbortRef.current?.abort();
    mentorAbortRef.current = null;
    setAskingMentor(false);
  }, []);

  const sendToSocraticMentor = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || !activeModule || askingMentor) return;

      if (detectCrisis(trimmed) !== 'high' && !hasValidAiConsent()) {
        setPendingMentorQuestion(trimmed);
        setShowMentorConsentGate(true);
        setMentorError(null);
        return;
      }

      mentorAbortRef.current?.abort();
      const controller = new AbortController();
      mentorAbortRef.current = controller;

      const modKey = activeModule.index;
      setQuestion('');
      setVoiceError(null);
      setMentorError(null);
      setMentorSupportText(null);
      setMentorSupportHint(false);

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
          moduleConcept: activeModule.concept,
          moduleTopics: activeModule.topics,
          moduleSummaryNotes: activeModule.summaryNotes,
          question: trimmed,
          language,
          signal: controller.signal,
        });

        if (res.cancelled || controller.signal.aborted) return;
        if (res.support && res.answer) {
          setMentorSupportText(res.answer);
          return;
        }
        if (res.supportHint) {
          setMentorSupportHint(true);
        }
        if (res.error) {
          setMentorError(res.error);
        }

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
      } catch (err) {
        if (controller.signal.aborted) return;
        setMentorError(
          isAiError(err) ? err : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'))
        );
      } finally {
        if (mentorAbortRef.current === controller) {
          mentorAbortRef.current = null;
          setAskingMentor(false);
        }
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
        t('mentorDetail.quickExplain', language, { title: activeModule.title }),
        t('mentorDetail.quickHint', language, { task: activeModule.practiceTask }),
        t('mentorDetail.quickCheck', language, { q: activeModule.checkQuestion }),
      ]
    : [];

  return (
    <div className="container-x py-8 space-y-6">
      {/* Breadcrumb & Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to="/mentor" className="btn-text !py-1">
          <ArrowLeft className="h-4 w-4" />
          {t('mentorDetail.backAll', language)}
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={t('mentorDetail.langAria', language)}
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

          <span className={aiReady ? 'chip-accent' : 'chip'}>
            <Sparkles className="h-3.5 w-3.5" />
            {aiReady ? t('mentorDetail.liveGemini', language) : t('mentorDetail.offlineGuide', language)}
          </span>
        </div>
      </div>

      {/* Skill Overview & Personalizer */}
      <header className="panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip">{topic?.category ?? t('mentorDetail.customSkill', language)}</span>
              <span className="chip-accent capitalize">{plan?.level ?? level}</span>
              <span className="chip">
                <Layers className="h-3 w-3 text-[var(--color-peacock)]" />
                {t('mentor.modulesCount', language, { count: modules.length })}
              </span>
              <span className="chip">
                <Clock className="h-3 w-3" />
                {formatTotalMinutes(totalSyllabusMinutes)}
                {topic ? ` ${t('mentorDetail.masterySuffix', language, { hours: topic.estimatedHours })}` : ''}
              </span>
              <span className="chip">
                <BookOpenCheck className="h-3 w-3 text-[var(--color-emeraldx-500)]" />
                {plan?.isAiCustom && !planFallback
                  ? t('mentorDetail.aiCustomized', language)
                  : t('coach.offlineTemplateBannerTitle', language)}
              </span>
            </div>
            <h1 className="type-xl">{skillDisplayName}</h1>
            <p className="type-lede">
              {plan?.overview ??
                topic?.summary ??
                t('mentorDetail.defaultOverview', language, { skill: skillDisplayName })}
            </p>
            <p className="text-xs text-[var(--color-ink-mute)]">
              {t('courses.illustrativeFigures', language)}
            </p>
          </div>

          {/* Progress Card */}
          <div className="tonal p-4 min-w-[230px] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="datum">{t('mentorDetail.syllabusProgress', language)}</span>
              <span className="font-bold text-[var(--color-ink)]">{progressPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--color-paper-deep)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--color-emeraldx-500)] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-xs text-[var(--color-ink-soft)]">
              {t('mentorDetail.modulesCompleted', language, {
                done: completedCount,
                total: modules.length,
              })}
            </p>
          </div>
        </div>

        {/* Customize / Level / Goal Bar */}
        <form
          onSubmit={handleGenerateCustomRoadmap}
          className="pt-4 border-t border-[var(--color-ink-line)] space-y-3 print:hidden"
        >
          <div className="grid gap-3 md:grid-cols-12 items-end">
            <div className="md:col-span-3">
              <label
                htmlFor="mentor-level"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1"
              >
                {t('mentorDetail.yourLevel', language)}
              </label>
              <select
                id="mentor-level"
                className="input !py-2 !text-sm"
                value={level}
                onChange={(e) => handleLevelChange(e.target.value as SkillPlan['level'])}
              >
                <option value="beginner">{t('mentor.level.beginner', language)}</option>
                <option value="intermediate">{t('mentor.level.intermediate', language)}</option>
                <option value="advanced">{t('mentor.level.advanced', language)}</option>
              </select>
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="mentor-goal"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)] mb-1"
              >
                {t('mentorDetail.learningGoal', language)}
              </label>
              <input
                id="mentor-goal"
                type="text"
                className="input !py-2 !text-sm"
                placeholder={t('mentorDetail.goalPlaceholder', language, { skill: skillDisplayName })}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />
            </div>

            <div className="md:col-span-4 flex flex-wrap gap-2">
              {generatingPlan ? (
                <button
                  type="button"
                  onClick={handleCancelPlan}
                  className="btn-ghost flex-1 !py-2.5 !px-3.5 !text-xs"
                >
                  {t('mentorDetail.cancelRoadmap', language)}
                </button>
              ) : (
                <button
                  type="submit"
                  className="btn-primary flex-1 !py-2.5 !px-3.5 !text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {isBuiltIn
                    ? t('mentorDetail.customizeAi', language)
                    : t('mentorDetail.rebuildRoadmap', language)}
                </button>
              )}

              {isBuiltIn && (isAiTailoredPlan || Boolean(plan?.goal)) && (
                <button
                  type="button"
                  onClick={handleResetToStandardSyllabus}
                  className="btn-ghost !py-2.5 !px-3.5 !text-xs"
                  title={t('mentorDetail.standardTitle', language)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t('mentorDetail.standardSyllabus', language)}
                </button>
              )}
            </div>
          </div>

          {topic?.starterGoals && topic.starterGoals.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="datum me-1">{t('mentorDetail.starterGoals', language)}</span>
              {topic.starterGoals.map((sg) => (
                <button
                  key={sg}
                  type="button"
                  onClick={() => handleApplyStarterGoal(sg)}
                  aria-pressed={goal === sg}
                  className="filter-pill !min-h-0 !py-1 !px-2.5 !text-[11px]"
                >
                  {sg}
                </button>
              ))}
            </div>
          )}

          {showPlanConsentGate && (
            <AiConsentGatePanel
              language={language}
              compact
              onGranted={() => {
                setShowPlanConsentGate(false);
                void handleGenerateCustomRoadmap();
              }}
              onDeclineOffline={() => {
                setShowPlanConsentGate(false);
                if (detectCrisis(goal) === 'moderate') {
                  setPlanSupportHint(true);
                }
              }}
            />
          )}
          {planSupportText && <SupportCard language={language} customText={planSupportText} compact />}
          {planSupportHint && !planSupportText && (
            <SupportCard variant="hint" language={language} />
          )}
          <AiErrorBanner error={planError} onDismiss={() => setPlanError(null)} language={language} />

          {(planFallback || !plan?.isAiCustom) && (
            <div className="tonal px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-soft)] border border-[var(--color-saffron-300)]">
              <span>
                <strong className="text-[var(--color-ink)]">
                  {t('coach.offlineTemplateBannerTitle', language)}
                </strong>{' '}
                {t('mentorDetail.offlineBannerDesc', language)}{' '}
                <Link to="/settings" className="underline">
                  {t('mentorDetail.settingsLink', language)}
                </Link>
                .
              </span>
            </div>
          )}
          {plan?.isAiCustom && !planFallback && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <AiDisclaimer language={language} />
              <AiFeedbackButtons
                key={plan.createdAt}
                action="mentor-plan"
                language={language}
                compact
              />
            </div>
          )}
        </form>
      </header>

      {/* Syllabus Overview, Interactive Topics & Quick Revision Summary Notes */}
      {(keyTopics.length > 0 || summarySheet.length > 0) && (
        <section
          className="panel p-5 sm:p-6 space-y-5"
          aria-label={t('mentorDetail.overviewAria', language)}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="datum">{t('mentorDetail.blueprintKicker', language)}</span>
              <h2 className="type-md">{t('mentorDetail.topicsNotesHeading', language)}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <div
                className="inline-flex rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-dim)] p-1"
                role="tablist"
                aria-label={t('mentorDetail.viewModeAria', language)}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'workspace'}
                  onClick={() => setViewMode('workspace')}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    viewMode === 'workspace'
                      ? 'bg-[var(--color-ink)] text-[var(--color-paper)]'
                      : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {t('mentorDetail.interactiveWorkspace', language)}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'full'}
                  onClick={() => setViewMode('full')}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    viewMode === 'full'
                      ? 'bg-[var(--color-ink)] text-[var(--color-paper)]'
                      : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {t('mentorDetail.fullSyllabusNotes', language)}
                </button>
              </div>

              {plan && (
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('full', formatFullSyllabusMarkdown(plan, keyTopics, summarySheet))
                  }
                  className="btn-ghost !py-1.5 !px-3 !text-xs"
                >
                  {copiedKey === 'full' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--color-emeraldx-500)]" />
                      {t('mentorDetail.copiedAllNotes', language)}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {t('mentorDetail.copyFullNotes', language)}
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setViewMode('full');
                  window.setTimeout(() => window.print(), 80);
                }}
                className="btn-ghost !py-1.5 !px-3 !text-xs"
              >
                <Printer className="h-3.5 w-3.5" />
                {t('mentorDetail.print', language)}
              </button>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12 items-start">
            {/* Interactive Key Topics */}
            {keyTopics.length > 0 && (
              <div className="lg:col-span-6 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)]">
                    <Tag className="h-3.5 w-3.5 text-[var(--color-saffron-500)]" />
                    {t('mentorDetail.keyTopicsHeading', language, { count: keyTopics.length })}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {keyTopics.map((topicTag) => {
                    const targetIdx = findModuleIndexForTopic(modules, topicTag);
                    const belongsToActive =
                      viewMode === 'workspace' &&
                      activeModule &&
                      (activeModule.topics ?? []).some((t) => topicMatchesNeedle(t, topicTag));

                    return (
                      <button
                        key={topicTag}
                        type="button"
                        onClick={() => handleJumpToTopic(topicTag)}
                        title={t('mentorDetail.jumpModuleTitle', language, {
                          num: targetIdx + 1,
                          title: modules[targetIdx]?.title ?? '',
                        })}
                        className={`filter-pill !min-h-0 !py-1.5 !px-3 !text-xs ${
                          belongsToActive
                            ? '!border-[var(--color-saffron-500)] !bg-[var(--color-saffron-50)] !text-[var(--color-saffron-700)]'
                            : ''
                        }`}
                      >
                        <span>{topicTag}</span>
                        <span className="text-[10px] opacity-70">M{targetIdx + 1}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick Revision Summary Sheet */}
            {summarySheet.length > 0 && (
              <div
                className={`${
                  keyTopics.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12'
                } tonal p-4 space-y-3`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ListChecks className="h-4 w-4 text-[var(--color-peacock)]" />
                    <h3 className="text-sm font-semibold">
                      {t('mentorDetail.quickRevisionHeading', language)}
                    </h3>
                  </div>

                  {plan && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          'sheet',
                          formatCheatSheetMarkdown(plan, keyTopics, summarySheet)
                        )
                      }
                      className="chip cursor-pointer hover:border-[var(--color-saffron-300)]"
                    >
                      {copiedKey === 'sheet' ? (
                        <>
                          <Check className="h-3 w-3 text-[var(--color-emeraldx-500)]" />
                          {t('mentorDetail.copied', language)}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          {t('mentorDetail.copyCheatSheet', language)}
                        </>
                      )}
                    </button>
                  )}
                </div>

                <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--color-ink)]">
                  {summarySheet.map((point, i) => (
                    <li key={`${i}-${point.slice(0, 20)}`} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--color-saffron-500)] shrink-0" />
                      <span className="leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* VIEW MODE 1: Interactive Module Workspace + Socratic Mentor */}
      {viewMode === 'workspace' ? (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Left: Module-by-Module Syllabus List */}
          <section className="lg:col-span-5 space-y-3" aria-label={t('mentorDetail.modulesAria', language)}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="type-md">
                {t('mentorDetail.syllabusModules', language, { count: modules.length })}
              </h2>
              <span className="datum">
                {t('mentorDetail.totalMinutes', language, { duration: formatTotalMinutes(totalSyllabusMinutes) })}
              </span>
            </div>

            {modules.length > 1 && (
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-[var(--color-ink-mute)] absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  className="input !py-2 !ps-9 !pe-8 !text-xs"
                  placeholder={t('mentorDetail.filterPlaceholder', language)}
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  aria-label={t('mentorDetail.filterAria', language)}
                />
                {topicFilter && (
                  <button
                    type="button"
                    onClick={() => setTopicFilter('')}
                    aria-label={t('mentorDetail.clearFilterAria', language)}
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[var(--color-ink-mute)] hover:text-[var(--color-ink)] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            {filteredModulesWithIndex.length === 0 ? (
              <div className="panel p-5 text-center space-y-2">
                <p className="text-sm font-medium">
                  {t('mentorDetail.noModulesMatch', language, { filter: topicFilter })}
                </p>
                <button
                  type="button"
                  onClick={() => setTopicFilter('')}
                  className="btn-text !py-0 !text-xs"
                >
                  {t('mentorDetail.showAllModules', language, { count: modules.length })}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredModulesWithIndex.map(({ mod, idx }) => {
                  const isDone = doneIndices.includes(mod.index);
                  const isActive = idx === activeModIdx;
                  const modTopics = mod.topics ?? [];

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
                              ? t('mentorDetail.markIncompleteAria', language, { title: mod.title })
                              : t('mentorDetail.markCompleteAria', language, { title: mod.title })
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
                          onClick={() => handleJumpToModule(idx)}
                          className="flex-1 min-w-0 text-start space-y-2 cursor-pointer"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="datum">
                              {t('mentorDetail.moduleLabel', language, { num: idx + 1 })}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {isDone && (
                                <span className="chip !py-0.5 !px-2 !text-[10px] !text-[var(--color-emeraldx-500)]">
                                  {t('mentorDetail.done', language)}
                                </span>
                              )}
                              <span className="chip !py-0.5 !px-2 !text-[11px]">
                                {mod.minutes} {t('common.min', language)}
                              </span>
                            </div>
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

                          {modTopics.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 pt-0.5">
                              {modTopics.slice(0, 3).map((t) => (
                                <span
                                  key={t}
                                  className="chip !py-0.5 !px-2 !text-[10px] !font-medium"
                                >
                                  {t}
                                </span>
                              ))}
                              {modTopics.length > 3 && (
                                <span className="text-[11px] text-[var(--color-ink-mute)] px-1">
                                  {t('mentorDetail.moreTopics', language, {
                                    count: modTopics.length - 3,
                                  })}
                                </span>
                              )}
                            </div>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right: Active Module Workspace + Socratic AI Mentor Chat */}
          <section
            ref={workspaceRef}
            id="module-workspace"
            className="lg:col-span-7 space-y-5 scroll-mt-20"
            aria-label={t('mentorDetail.activeAria', language)}
          >
            {activeModule && (
              <div className="panel p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="datum">
                      {t('mentorDetail.moduleOf', language, {
                        num: activeModIdx + 1,
                        total: modules.length,
                        minutes: activeModule.minutes,
                      })}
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
                    {doneIndices.includes(activeModule.index)
                      ? t('mentorDetail.completed', language)
                      : t('mentorDetail.markModuleDone', language)}
                  </button>
                </div>

                {/* 1. Core Concept */}
                <div className="tonal p-4 space-y-1.5">
                  <span className="datum">{t('mentorDetail.coreConcept', language)}</span>
                  <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                    {activeModule.concept}
                  </p>
                </div>

                {/* 2. Topics Covered in This Module */}
                {activeModule.topics && activeModule.topics.length > 0 && (
                  <div className="space-y-2">
                    <span className="datum block">
                      {t('mentorDetail.topicsCovered', language, { count: activeModule.topics.length })}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeModule.topics.map((topicItem) => {
                        const isMatched =
                          highlightedTopic && topicMatchesNeedle(topicItem, highlightedTopic);
                        return (
                          <span
                            key={topicItem}
                            className={
                              isMatched
                                ? 'chip-accent !text-xs'
                                : 'chip !text-xs'
                            }
                          >
                            {topicItem}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 3. Summary Notes & Key Takeaways */}
                {activeModule.summaryNotes && activeModule.summaryNotes.length > 0 && (
                  <div className="card-flat p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 datum">
                        <FileText className="h-3.5 w-3.5 text-[var(--color-peacock)]" />
                        {t('mentorDetail.summaryTakeaways', language)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            `mod-notes-${activeModule.index}`,
                            formatModuleNotesMarkdown(skillDisplayName, activeModule, activeModIdx)
                          )
                        }
                        className="chip cursor-pointer hover:border-[var(--color-saffron-300)]"
                      >
                        {copiedKey === `mod-notes-${activeModule.index}` ? (
                          <>
                            <Check className="h-3 w-3 text-[var(--color-emeraldx-500)]" />
                            {t('mentorDetail.copied', language)}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t('mentorDetail.copyNotes', language)}
                          </>
                        )}
                      </button>
                    </div>

                    <ul className="space-y-1.5 text-sm text-[var(--color-ink)]">
                      {activeModule.summaryNotes.map((note, i) => (
                        <li key={`${i}-${note.slice(0, 16)}`} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--color-peacock)] shrink-0" />
                          <span className="leading-relaxed">{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 4. Practical Example / Snippet */}
                {activeModule.exampleSnippet && (
                  <div className="rounded-[var(--radius-card)] border border-[var(--color-ink-line)] bg-[var(--color-paper-dim)] overflow-hidden">
                    <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-[var(--color-ink-line)] bg-[var(--color-paper-deep)]">
                      <span className="inline-flex items-center gap-1.5 datum">
                        <Code2 className="h-3.5 w-3.5 text-[var(--color-saffron-500)]" />
                        {t('mentorDetail.practicalExample', language)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            `snippet-${activeModule.index}`,
                            activeModule.exampleSnippet ?? ''
                          )
                        }
                        className="chip cursor-pointer"
                      >
                        {copiedKey === `snippet-${activeModule.index}` ? (
                          <>
                            <Check className="h-3 w-3 text-[var(--color-emeraldx-500)]" />
                            {t('mentorDetail.copied', language)}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t('mentorDetail.copySnippet', language)}
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-4 overflow-x-auto text-xs sm:text-[13px] leading-relaxed font-mono text-[var(--color-ink)] whitespace-pre-wrap">
                      <code>{activeModule.exampleSnippet}</code>
                    </pre>
                  </div>
                )}

                {/* 5. Common Pitfall to Avoid */}
                {activeModule.commonMistake && (
                  <div className="rounded-lg border border-[var(--color-saffron-300)] bg-[var(--color-saffron-50)] p-3.5 space-y-1">
                    <span className="inline-flex items-center gap-1.5 datum !text-[var(--color-saffron-700)]">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {t('mentorDetail.commonPitfall', language)}
                    </span>
                    <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                      {activeModule.commonMistake}
                    </p>
                  </div>
                )}

                {/* 6. Hands-on Practice Task & Self-Check Question */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="tonal p-4 space-y-1.5">
                    <span className="datum">{t('mentorDetail.practiceTask', language)}</span>
                    <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                      {activeModule.practiceTask}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[var(--color-saffron-300)] bg-[var(--color-saffron-50)] p-4 flex flex-col justify-between gap-2.5">
                    <div className="space-y-1">
                      <span className="datum !text-[var(--color-saffron-700)]">
                        {t('mentorDetail.selfCheck', language)}
                      </span>
                      <p className="text-sm text-[var(--color-ink)] font-medium leading-relaxed">
                        {activeModule.checkQuestion}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        sendToSocraticMentor(
                          `Give me a hint to answer this self-check question: "${activeModule.checkQuestion}"`
                        )
                      }
                      className="btn-text !py-0 !text-xs self-start"
                    >
                      {t('mentorDetail.askHintLink', language)}
                    </button>
                  </div>
                </div>

                {/* Prev / Next Module Navigation */}
                {modules.length > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--color-ink-line)]">
                    <button
                      type="button"
                      disabled={activeModIdx <= 0}
                      onClick={() => handleJumpToModule(activeModIdx - 1)}
                      className="btn-ghost !py-1.5 !px-3.5 !text-xs"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      {t('mentorDetail.prevModule', language)}
                    </button>

                    <div className="flex items-center gap-2">
                      {activeModIdx < modules.length - 1 ? (
                        <button
                          type="button"
                          onClick={handleMarkDoneAndNext}
                          className="btn-primary !py-1.5 !px-3.5 !text-xs"
                        >
                          {doneIndices.includes(activeModule.index)
                            ? t('mentorDetail.nextModule', language)
                            : t('mentorDetail.completeNext', language)}
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleToggleModuleDone(activeModule.index)}
                          className="btn-primary !py-1.5 !px-3.5 !text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {doneIndices.includes(activeModule.index)
                            ? t('mentorDetail.allDone', language)
                            : t('mentorDetail.finishFinal', language)}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Per-Module Socratic AI Mentor Chat */}
            <div className="panel p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-[var(--color-saffron-500)]" />
                  <h3 className="text-base font-semibold">
                    {t('mentorDetail.socraticMentorHeading', language, {
                      title: activeModule?.title ?? skillDisplayName,
                    })}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  {(chatsByModule[activeModIdx] ?? []).length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        handleCancelMentor();
                        stopSpeaking();
                        setSpeakingId(null);
                        setMentorError(null);
                        setMentorSupportText(null);
                        setChatsByModule((prev) => ({ ...prev, [activeModIdx]: [] }));
                      }}
                      className="btn-ghost !py-1 !px-2.5 !text-xs"
                    >
                      {t('chat.clearChats', language)}
                    </button>
                  )}
                  <span className="datum">{t('mentorDetail.guidesWithHints', language)}</span>
                </div>
              </div>

              {moduleQuickPrompts.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {moduleQuickPrompts.map((qp) => (
                    <button
                      key={qp}
                      type="button"
                      onClick={() => sendToSocraticMentor(qp)}
                      className="filter-pill !h-auto !min-h-0 !py-1.5 !text-xs text-start"
                    >
                      {qp}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-3 max-h-[380px] overflow-y-auto pe-1">
                {activeMessages.length === 0 ? (
                  <div className="tonal p-4 text-xs sm:text-sm text-[var(--color-ink-soft)]">
                    {t('mentorDetail.emptyChat', language)}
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
                          <span className="datum">{t('mentorDetail.skillMentorName', language)}</span>
                          <div className="flex items-center gap-2">
                            {msg.usedFallback && (
                              <span className="chip !text-[10px]">
                                {t('mentorDetail.offlineChip', language)}
                              </span>
                            )}
                            {isTtsSupported() && (
                              <button
                                type="button"
                                onClick={() => handleSpeakMessage(msg.id, msg.text)}
                                className="chip !text-[11px] cursor-pointer"
                              >
                                {speakingId === msg.id ? (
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
                      )}
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                      {msg.role === 'mentor' && msg.usedFallback && (
                        <div className="pt-1 border-t border-[var(--color-ink-line)]">
                          <Link to="/my-class" className="btn-text !py-0 !text-xs">
                            {t('myClass.browseNotesLink', language)}
                          </Link>
                        </div>
                      )}
                      {msg.role === 'mentor' && !msg.usedFallback && (
                        <div className="pt-1 flex justify-end">
                          <AiFeedbackButtons action="mentor-guide" language={language} compact />
                        </div>
                      )}
                    </div>
                  ))
                )}

                {askingMentor && (
                  <div className="tonal p-3 text-xs text-[var(--color-ink-soft)] flex items-center justify-between gap-3">
                    <span className="animate-pulse">{t('mentorDetail.thinkingHint', language)}</span>
                    <button
                      type="button"
                      onClick={handleCancelMentor}
                      className="btn-ghost !py-1 !px-2.5 !text-[11px]"
                    >
                      {t('common.cancel', language)}
                    </button>
                  </div>
                )}
              </div>

              {showMentorConsentGate && (
                <AiConsentGatePanel
                  language={language}
                  compact
                  onGranted={() => {
                    setShowMentorConsentGate(false);
                    const nextQ = pendingMentorQuestion;
                    setPendingMentorQuestion(null);
                    if (nextQ) {
                      void sendToSocraticMentor(nextQ);
                    }
                  }}
                  onDeclineOffline={() => {
                    setShowMentorConsentGate(false);
                    if (pendingMentorQuestion && detectCrisis(pendingMentorQuestion) === 'moderate') {
                      setMentorSupportHint(true);
                    }
                    setPendingMentorQuestion(null);
                  }}
                />
              )}
              {mentorSupportText && <SupportCard language={language} customText={mentorSupportText} compact />}
              {mentorSupportHint && !mentorSupportText && (
                <SupportCard variant="hint" language={language} />
              )}
              <AiErrorBanner error={mentorError} onDismiss={() => setMentorError(null)} language={language} />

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
                  placeholder={t('mentorDetail.inputPlaceholder', language, {
                    title: activeModule?.title ?? skillDisplayName,
                  })}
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
                    aria-label={
                      isListening
                        ? t('myClass.stopVoiceAria', language)
                        : t('mentorDetail.speakAria', language)
                    }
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
                  <span className="hidden sm:inline">{t('common.send', language)}</span>
                </button>
              </form>

              {voiceError && <p className="text-xs text-[var(--color-danger)]">{voiceError}</p>}
              <AiDisclaimer language={language} />
            </div>

            {/* Matching Courses from Catalog */}
            {relatedCourses.length > 0 && (
              <div className="panel p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[var(--color-peacock)]" />
                    <h3 className="text-base font-semibold">
                      {t('mentorDetail.relatedCourses', language)}
                    </h3>
                  </div>
                  <Link to="/courses" className="btn-text !py-0 !text-xs">
                    {t('mentorDetail.allCoursesLink', language)}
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
      ) : (
        /* VIEW MODE 2: Full Expanded Syllabus & Summary Notes */
        <section className="space-y-4" aria-label={t('mentorDetail.fullAria', language)}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="type-md">
                {t('mentorDetail.fullHeading', language, { count: modules.length })}
              </h2>
              <p className="text-xs text-[var(--color-ink-soft)]">
                {t('mentorDetail.fullSubtitle', language)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewMode('workspace')}
              className="btn-ghost !py-1.5 !px-3.5 !text-xs"
            >
              {t('mentorDetail.backWorkspace', language)}
            </button>
          </div>

          <div className="space-y-4">
            {modules.map((mod, idx) => {
              const isDone = doneIndices.includes(mod.index);
              return (
                <article key={mod.index} className="panel p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--color-ink-line)]">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="datum">
                          {t('mentorDetail.moduleLabel', language, { num: idx + 1 })}
                        </span>
                        <span className="chip !text-[11px]">
                          {mod.minutes} {t('common.min', language)}
                        </span>
                        {isDone && (
                          <span className="chip-accent !text-[11px]">
                            {t('mentorDetail.completed', language)}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold">{mod.title}</h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleModuleDone(mod.index)}
                        className="btn-ghost !py-1.5 !px-3 !text-xs"
                      >
                        <CheckCircle2
                          className={`h-3.5 w-3.5 ${
                            isDone ? 'text-[var(--color-emeraldx-500)]' : ''
                          }`}
                        />
                        {isDone
                          ? t('mentorDetail.completed', language)
                          : t('mentorDetail.markDone', language)}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleJumpToModule(idx)}
                        className="btn-primary !py-1.5 !px-3 !text-xs"
                      >
                        {t('mentorDetail.openWorkspace', language)}
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-[var(--color-ink)] leading-relaxed">{mod.concept}</p>

                  {mod.topics && mod.topics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {mod.topics.map((t) => (
                        <span key={t} className="chip !text-xs">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="grid gap-4 lg:grid-cols-2">
                    {mod.summaryNotes && mod.summaryNotes.length > 0 && (
                      <div className="tonal p-4 space-y-2">
                        <span className="datum block">
                          {t('mentorDetail.summaryNotesLabel', language)}
                        </span>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--color-ink)]">
                          {mod.summaryNotes.map((note, noteIdx) => (
                            <li
                              key={`${noteIdx}-${note.slice(0, 14)}`}
                              className="flex items-start gap-2"
                            >
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--color-peacock)] shrink-0" />
                              <span>{note}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {mod.exampleSnippet && (
                      <div className="rounded-[var(--radius-card)] border border-[var(--color-ink-line)] bg-[var(--color-paper-dim)] overflow-hidden">
                        <div className="flex items-center justify-between px-3.5 py-2 border-b border-[var(--color-ink-line)] bg-[var(--color-paper-deep)]">
                          <span className="datum">{t('mentorDetail.exampleLabel', language)}</span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(`full-snip-${mod.index}`, mod.exampleSnippet ?? '')
                            }
                            className="chip !text-[11px] cursor-pointer"
                          >
                            {copiedKey === `full-snip-${mod.index}`
                              ? t('mentorDetail.copied', language)
                              : t('mentorDetail.copyShort', language)}
                          </button>
                        </div>
                        <pre className="p-3.5 overflow-x-auto text-xs font-mono text-[var(--color-ink)] whitespace-pre-wrap">
                          <code>{mod.exampleSnippet}</code>
                        </pre>
                      </div>
                    )}
                  </div>

                  {mod.commonMistake && (
                    <div className="rounded-lg border border-[var(--color-saffron-300)] bg-[var(--color-saffron-50)] p-3 text-xs sm:text-sm text-[var(--color-ink)]">
                      <strong className="text-[var(--color-saffron-700)]">
                        {t('mentorDetail.pitfallShort', language)}{' '}
                      </strong>
                      {mod.commonMistake}
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2 text-xs sm:text-sm">
                    <div className="tonal p-3">
                      <span className="datum block mb-1">
                        {t('mentorDetail.practiceTaskShort', language)}
                      </span>
                      <p>{mod.practiceTask}</p>
                    </div>
                    <div className="tonal p-3">
                      <span className="datum block mb-1">
                        {t('mentorDetail.selfCheck', language)}
                      </span>
                      <p>{mod.checkQuestion}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default MentorDetailPage;
