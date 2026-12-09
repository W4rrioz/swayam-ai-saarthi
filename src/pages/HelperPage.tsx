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
import { SUPPORTED_LANGUAGES, getLanguageMeta, t, type UiStringKey } from '../lib/i18n';
import {
  countLearnerSessionKeys,
  getHelperCount,
  incrementHelperCount,
  loadPreferences,
  resetLearnerSession,
  savePreferences,
} from '../lib/storage';

const DESK_TILES: Array<{
  to: string;
  titleKey: UiStringKey;
  descKey: UiStringKey;
  icon: typeof GraduationCap;
}> = [
  {
    to: '/my-class',
    titleKey: 'helper.tile.myClassTitle',
    descKey: 'helper.tile.myClassDesc',
    icon: GraduationCap,
  },
  {
    to: '/sarthi',
    titleKey: 'helper.tile.sarthiTitle',
    descKey: 'helper.tile.sarthiDesc',
    icon: Sparkles,
  },
  {
    to: '/courses',
    titleKey: 'helper.tile.coursesTitle',
    descKey: 'helper.tile.coursesDesc',
    icon: BookOpen,
  },
  {
    to: '/coach',
    titleKey: 'helper.tile.coachTitle',
    descKey: 'helper.tile.coachDesc',
    icon: Compass,
  },
  {
    to: '/mentor',
    titleKey: 'helper.tile.mentorTitle',
    descKey: 'helper.tile.mentorDesc',
    icon: UserCheck,
  },
  {
    to: '/planner',
    titleKey: 'helper.tile.plannerTitle',
    descKey: 'helper.tile.plannerDesc',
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

  const lang = prefs.language;

  const handleNextPersonReset = () => {
    resetLearnerSession();
    const nextCount = incrementHelperCount();
    setHelperCount(nextCount);
    setSessionKeys(countLearnerSessionKeys());
    const langLabel = getLanguageMeta(prefs.language).native;
    setResetMessage(
      t('helper.resetReadyMsg', lang, { lang: langLabel, theme: prefs.themeMode })
    );
  };

  return (
    <div className="container-x py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="kicker">{t('helper.eyebrow', lang)}</span>
          <h1 className="section-title">{t('helper.title', lang)}</h1>
          <p className="type-lede">{t('helper.subtitle', lang)}</p>
        </div>

        <div className="card p-4 min-w-[230px] space-y-2">
          <div className="flex items-center justify-between">
            <span className="datum">{t('helper.deskCounter', lang)}</span>
            <Users className="h-4 w-4 text-[var(--color-saffron-500)]" />
          </div>
          <p className="stat-figure">{helperCount}</p>
          <p className="text-xs text-[var(--color-ink-soft)]">
            {t('helper.learnersAssisted', lang)}
          </p>
          <button
            type="button"
            onClick={handleCountLearner}
            className="btn-ghost w-full py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> {t('helper.countPlusOne', lang)}
          </button>
        </div>
      </div>

      {/* One-Click Next Person Reset Banner */}
      <div className="card p-6 border-2 border-[var(--color-saffron-300)] bg-[var(--color-saffron-50)]/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center gap-2">
              <Laptop className="h-5 w-5 text-[var(--color-saffron-600)]" />
              <h2 className="type-md">{t('helper.nextPersonHeading', lang)}</h2>
            </div>
            <p className="text-sm text-[var(--color-ink-soft)]">
              {t('helper.nextPersonDesc', lang, { count: sessionKeys })}
            </p>
          </div>

          <button
            type="button"
            onClick={handleNextPersonReset}
            className="btn-primary px-5 py-3 text-sm shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            {t('helper.nextPersonHeading', lang)}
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
          <p className="datum">{t('helper.quickDeskSetup', lang)}</p>
          <h2 className="text-base font-bold">{t('helper.prepareLangVoice', lang)}</h2>
          <p className="text-xs text-[var(--color-ink-soft)]">
            {t('helper.stayActiveNote', lang)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 md:justify-end">
          <select
            aria-label={t('helper.deskLangAria', lang)}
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
            className="filter-pill"
            aria-pressed={prefs.voiceGuidance}
          >
            <Volume2 className="h-4 w-4" />
            {t('helper.voiceGuidancePrefix', lang)}{' '}
            {prefs.voiceGuidance ? t('common.on', lang) : t('common.off', lang)}
          </button>
        </div>
      </div>

      {/* Quick Launch Tiles for Students */}
      <section className="space-y-4">
        <div>
          <p className="datum">{t('helper.quickLaunchEyebrow', lang)}</p>
          <h2 className="type-lg mt-1">{t('helper.openToolHeading', lang)}</h2>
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
                  <h3 className="text-base font-bold text-[var(--color-ink)]">
                    {t(tile.titleKey, lang)}
                  </h3>
                  <p className="text-sm text-[var(--color-ink-soft)]">{t(tile.descKey, lang)}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-saffron-600)]">
                  {t('helper.launchTile', lang)} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
