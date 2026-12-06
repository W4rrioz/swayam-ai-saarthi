import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  GraduationCap,
  Laptop,
  Plus,
  RotateCcw,
  Sparkles,
  UserCheck,
  Users,
  Volume2,
} from 'lucide-react';
import type { AppPreferences, LanguageCode } from '../types/app';
import { SUPPORTED_LANGUAGES, getLanguageMeta } from '../lib/i18n';
import {
  countLearnerSessionKeys,
  getHelperCount,
  incrementHelperCount,
  loadPreferences,
  resetLearnerSession,
  savePreferences,
} from '../lib/storage';

const DESK_TILES = [
  {
    to: '/my-class',
    title: 'Class 8–12 Study Hub',
    desc: 'Open NCERT chapter videos, notes, and quizzes.',
    icon: GraduationCap,
  },
  {
    to: '/sarthi',
    title: 'Sarthi AI Tutor (Voice + Board)',
    desc: 'Ask school doubts by typing or speaking aloud.',
    icon: Sparkles,
  },
  {
    to: '/courses',
    title: 'Free Skill Courses',
    desc: 'Browse 40 job-ready & foundational skill courses.',
    icon: BookOpen,
  },
  {
    to: '/coach',
    title: 'AI Study & Career Coach',
    desc: 'Scan a marksheet or enter marks for a study plan.',
    icon: Compass,
  },
  {
    to: '/mentor',
    title: 'Self-Paced Skill Mentor',
    desc: 'Pick from 22 practical skills with guided modules.',
    icon: UserCheck,
  },
  {
    to: '/planner',
    title: 'Exam Study Planner',
    desc: 'Build a daily revision timetable for Class 8–12.',
    icon: Calendar,
  },
];

export default function HelperPage() {
  const [prefs, setPrefs] = useState<AppPreferences>(() => loadPreferences());
  const [helperCount, setHelperCount] = useState<number>(() => getHelperCount());
  const [sessionKeys, setSessionKeys] = useState<number>(() => countLearnerSessionKeys());
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const refreshCounts = () => {
    setPrefs(loadPreferences());
    setHelperCount(getHelperCount());
    setSessionKeys(countLearnerSessionKeys());
  };

  useEffect(() => {
    window.addEventListener('swayam:storage-updated', refreshCounts);
    window.addEventListener('swayam:session-reset', refreshCounts);
    return () => {
      window.removeEventListener('swayam:storage-updated', refreshCounts);
      window.removeEventListener('swayam:session-reset', refreshCounts);
    };
  }, []);

  const handleCountLearner = () => {
    const next = incrementHelperCount();
    setHelperCount(next);
  };

  const handleNextPersonReset = () => {
    resetLearnerSession();
    const nextCount = incrementHelperCount();
    setHelperCount(nextCount);
    setSessionKeys(countLearnerSessionKeys());
    const langLabel = getLanguageMeta(prefs.language).native;
    setResetMessage(
      `Ready for the next learner! Previous study history, chats, and notes were cleared, while Language (${langLabel}) and Theme (${prefs.themeMode}) stayed intact.`
    );
  };

  return (
    <div className="container-x py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="kicker">Shared Computer Desk</span>
          <h1 className="section-title">Cyber-Café Helper Mode</h1>
          <p className="type-lede">
            Designed for cyber-cafés, school computer labs, community libraries, and shared family
            devices. Help a student start in seconds, then clear their private session in one click
            before the next person sits down.
          </p>
        </div>

        <div className="card p-4 min-w-[230px] space-y-2">
          <div className="flex items-center justify-between">
            <span className="datum">Today's Desk Counter</span>
            <Users className="h-4 w-4 text-[var(--color-saffron-500)]" />
          </div>
          <p className="stat-figure">{helperCount}</p>
          <p className="text-xs text-[var(--color-ink-soft)]">
            learners assisted at this desk today
          </p>
          <button
            type="button"
            onClick={handleCountLearner}
            className="btn-ghost w-full py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Count +1 Learner
          </button>
        </div>
      </div>

      {/* One-Click Next Person Reset Banner */}
      <div className="card p-6 border-2 border-[var(--color-saffron-300)] bg-[var(--color-saffron-50)]/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center gap-2">
              <Laptop className="h-5 w-5 text-[var(--color-saffron-600)]" />
              <h2 className="type-md">Next Person (Reset Session)</h2>
            </div>
            <p className="text-sm text-[var(--color-ink-soft)]">
              Clears the current learner's course progress, quiz scores, marksheet plans, planner
              tasks, and Sarthi chat ({sessionKeys} stored items), while keeping your desk's
              language and theme settings ready.
            </p>
          </div>

          <button
            type="button"
            onClick={handleNextPersonReset}
            className="btn-primary px-5 py-3 text-sm shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            Next Person (Reset Session)
          </button>
        </div>

        {resetMessage && (
          <div
            role="status"
            className="rounded-xl border border-[var(--color-emeraldx-500)]/40 bg-[var(--color-paper-light)] p-3.5 text-sm text-[var(--color-ink)] flex items-start gap-2.5"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-emeraldx-500)] mt-0.5" />
            <span>{resetMessage}</span>
          </div>
        )}
      </div>

      {/* Desk Language & Voice Quick Setup */}
      <div className="panel p-5 grid gap-4 md:grid-cols-2 items-center">
        <div className="space-y-1">
          <p className="datum">Quick Desk Setup</p>
          <h2 className="text-base font-bold">Prepare language &amp; voice for the student</h2>
          <p className="text-xs text-[var(--color-ink-soft)]">
            These preferences stay active even after you reset a learner's session.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 md:justify-end">
          <select
            aria-label="Desk default language"
            value={prefs.language}
            onChange={(e) => {
              const next = savePreferences({ language: e.target.value as LanguageCode });
              setPrefs(next);
            }}
            className="input w-auto py-2 text-sm"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native} ({l.label})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              const next = savePreferences({ voiceGuidance: !prefs.voiceGuidance });
              setPrefs(next);
            }}
            className={`filter-pill ${prefs.voiceGuidance ? '' : ''}`}
            aria-pressed={prefs.voiceGuidance}
          >
            <Volume2 className="h-4 w-4" />
            Voice Guidance: {prefs.voiceGuidance ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* Quick Launch Tiles for Students */}
      <section className="space-y-4">
        <div>
          <p className="datum">Quick Launch for Learners</p>
          <h2 className="type-lg mt-1">Open a Study Tool Directly</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DESK_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <Link key={tile.to} to={tile.to} className="card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--color-ink-line)] bg-[var(--color-paper-dim)] text-[var(--color-saffron-600)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-bold text-[var(--color-ink)]">{tile.title}</h3>
                  <p className="text-sm text-[var(--color-ink-soft)]">{tile.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-saffron-600)]">
                  Launch <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
