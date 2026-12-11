import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  Clock,
  Compass,
  Layers,
  PlayCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  SKILL_CATEGORIES,
  SKILL_DETAILS,
  SKILL_TOPICS,
  getSkillSyllabus,
} from '../data/skills';
import { buildSupportMessage, detectCrisis } from '../../shared/safety';
import SupportCard from '../components/SupportCard';
import { t } from '../lib/i18n';
import { listAllMentorPlans } from '../lib/storage';
import { useAppLanguage } from '../lib/useLanguage';

function toSkillSlug(input: string): string {
  return (
    input
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'custom-skill'
  );
}

function formatTotalMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export function MentorPage() {
  const lang = useAppLanguage();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');
  const [customSkill, setCustomSkill] = useState<string>('');
  const [customLevel, setCustomLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [customGoal, setCustomGoal] = useState<string>('');
  const [supportText, setSupportText] = useState<string | null>(null);

  const [startedPlans, setStartedPlans] = useState(() => listAllMentorPlans());

  useEffect(() => {
    const sync = () => setStartedPlans(listAllMentorPlans());
    window.addEventListener('swayam:storage-updated', sync);
    window.addEventListener('swayam:session-reset', sync);
    return () => {
      window.removeEventListener('swayam:storage-updated', sync);
      window.removeEventListener('swayam:session-reset', sync);
    };
  }, []);

  const searchIndexBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const topic of SKILL_TOPICS) {
      const details = SKILL_DETAILS[topic.slug];
      const syllabus = getSkillSyllabus(topic.slug);
      map.set(
        topic.slug,
        [
          topic.name,
          topic.category,
          topic.summary,
          ...(details?.competencies ?? []),
          ...(syllabus?.keyTopics ?? []),
          ...(syllabus?.modules.map((m) => m.title) ?? []),
        ]
          .join(' ')
          .toLowerCase()
      );
    }
    return map;
  }, []);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKILL_TOPICS.filter((topic) => {
      if (selectedCategory !== 'All' && topic.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (searchIndexBySlug.get(topic.slug) ?? '').includes(q);
    });
  }, [selectedCategory, query, searchIndexBySlug]);

  const handleLaunchCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customSkill.trim();
    if (!cleaned) return;
    if (detectCrisis(cleaned) === 'high' || detectCrisis(customGoal) === 'high') {
      setSupportText(buildSupportMessage(lang));
      return;
    }
    setSupportText(null);
    const slug = toSkillSlug(cleaned);
    const params = new URLSearchParams();
    params.set('skill', cleaned);
    params.set('level', customLevel);
    if (customGoal.trim()) params.set('goal', customGoal.trim());
    navigate(`/mentor/${encodeURIComponent(slug)}?${params.toString()}`);
  };

  return (
    <div className="container-x py-8 space-y-8">
      {/* Header */}
      <header className="space-y-2 max-w-3xl">
        <span className="kicker">{t('mentor.kicker', lang)}</span>
        <h1 className="type-xl">{t('mentor.title', lang)}</h1>
        <p className="type-lede">
          {t('mentor.subtitle', lang, {
            topics: SKILL_TOPICS.length,
            categories: SKILL_CATEGORIES.length,
          })}
        </p>
      </header>

      {/* Custom Skill Launcher */}
      <section className="panel p-5 sm:p-6 space-y-4" aria-label={t('mentor.customLauncherAria', lang)}>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[var(--color-saffron-500)]" />
          <h2 className="type-md">{t('mentor.customHeading', lang)}</h2>
        </div>

        <form onSubmit={handleLaunchCustomSkill} className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label htmlFor="custom-skill-name" className="sr-only">
              {t('mentor.customNameLabel', lang)}
            </label>
            <input
              id="custom-skill-name"
              type="text"
              className="input"
              placeholder={t('mentor.customNamePlaceholder', lang)}
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="custom-skill-level" className="sr-only">
              {t('mentor.startingLevelLabel', lang)}
            </label>
            <select
              id="custom-skill-level"
              className="input"
              value={customLevel}
              onChange={(e) =>
                setCustomLevel(e.target.value as 'beginner' | 'intermediate' | 'advanced')
              }
            >
              <option value="beginner">{t('mentor.level.beginner', lang)}</option>
              <option value="intermediate">{t('mentor.level.intermediate', lang)}</option>
              <option value="advanced">{t('mentor.level.advanced', lang)}</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="custom-skill-goal" className="sr-only">
              {t('mentor.optionalGoalLabel', lang)}
            </label>
            <input
              id="custom-skill-goal"
              type="text"
              className="input"
              placeholder={t('mentor.optionalGoalPlaceholder', lang)}
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={!customSkill.trim()}
              className="btn-primary w-full h-full"
            >
              {t('mentor.launchBtn', lang)}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
        {supportText && <SupportCard language={lang} customText={supportText} />}
      </section>

      {/* Previously Started Mentor Plans */}
      {startedPlans.length > 0 && (
        <section className="space-y-3" aria-label={t('mentor.startedAria', lang)}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PlayCircle className="h-4 w-4 text-[var(--color-saffron-500)]" />
              <h2 className="type-md">{t('mentor.continueActiveHeading', lang)}</h2>
            </div>
            <span className="datum">
              {t('mentor.savedOnDevice', lang, { count: startedPlans.length })}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {startedPlans.map(({ slug, plan, doneCount }) => {
              const total = plan.modules.length || 1;
              const pct = Math.min(100, Math.round((doneCount / total) * 100));
              return (
                <Link
                  key={slug}
                  to={`/mentor/${encodeURIComponent(slug)}`}
                  className="card p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="chip-accent capitalize">{plan.level}</span>
                      <span className="datum">
                        {t('mentor.modulesProgress', lang, { done: doneCount, total: plan.modules.length })}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold">{plan.skill}</h3>
                    {plan.goal && (
                      <p className="text-xs text-[var(--color-ink-soft)] line-clamp-2">
                        {t('mentor.goalPrefix', lang)} {plan.goal}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="h-2 rounded-full bg-[var(--color-paper-dim)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--color-saffron-500)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold text-[var(--color-saffron-600)]">
                      <span>{t('mentor.pctComplete', lang, { pct })}</span>
                      <span>{t('mentor.resumeLink', lang)}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & 5 Category Filter Pills */}
      <section className="space-y-4" aria-label={t('mentor.catalogAria', lang)}>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-[var(--color-ink-mute)] absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              className="input !ps-10"
              placeholder={t('mentor.searchPlaceholder', lang)}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label={t('mentor.categoriesAria', lang)}>
            <button
              type="button"
              className="filter-pill"
              aria-pressed={selectedCategory === 'All'}
              onClick={() => setSelectedCategory('All')}
            >
              {t('mentor.allCount', lang, { count: SKILL_TOPICS.length })}
            </button>
            {SKILL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="filter-pill"
                aria-pressed={selectedCategory === cat.name}
                onClick={() => setSelectedCategory(cat.name)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-[var(--color-ink-mute)]">
          {t('courses.illustrativeFigures', lang)}
        </p>

        {/* Category Overview Strip when viewing a single category */}
        {selectedCategory !== 'All' && (
          <div className="tonal p-4 flex items-start gap-3">
            <Compass className="h-5 w-5 text-[var(--color-saffron-500)] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold">{selectedCategory}</h2>
              <p className="text-xs text-[var(--color-ink-soft)]">
                {SKILL_CATEGORIES.find((c) => c.name === selectedCategory)?.tagline}
              </p>
              <p className="text-[11px] text-[var(--color-ink-mute)] mt-1">
                {t('courses.illustrativeFigures', lang)}
              </p>
            </div>
          </div>
        )}

        {/* Skills Grid */}
        {filteredTopics.length === 0 ? (
          <div className="panel p-8 text-center space-y-3">
            <p className="font-semibold">{t('mentor.noMatch', lang, { query })}</p>
            <p className="text-sm text-[var(--color-ink-soft)]">
              {t('mentor.noMatchHint', lang, { query })}
            </p>
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/mentor/${encodeURIComponent(toSkillSlug(query))}?skill=${encodeURIComponent(query)}`
                )
              }
              className="btn-primary"
            >
              {t('mentor.startCustomBtn', lang, { query })}
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTopics.map((topic) => {
              const details = SKILL_DETAILS[topic.slug];
              const syllabus = getSkillSyllabus(topic.slug);
              const activePlan = startedPlans.find((p) => p.slug === topic.slug);
              const previewTopics = syllabus?.keyTopics ?? details?.competencies ?? [];
              const moduleCount = syllabus?.modules.length;
              const coreMinutes = syllabus
                ? syllabus.modules.reduce((acc, mod) => acc + mod.minutes, 0)
                : 0;

              return (
                <article key={topic.slug} className="card p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="chip">{topic.category}</span>
                      <div className="flex items-center gap-1.5">
                        {moduleCount && (
                          <span className="chip !text-[11px]">
                            <BookOpenCheck className="h-3 w-3 text-[var(--color-peacock)]" />
                            {t('mentor.modulesCount', lang, { count: moduleCount })}
                          </span>
                        )}
                        {details && <span className="chip-accent">{details.level}</span>}
                      </div>
                    </div>

                    <div>
                      <Link
                        to={`/mentor/${encodeURIComponent(topic.slug)}`}
                        className="inline-block hover:text-[var(--color-saffron-600)] transition-colors"
                      >
                        <h3 className="text-lg font-semibold">{topic.name}</h3>
                      </Link>
                      <p className="text-xs sm:text-sm text-[var(--color-ink-soft)] mt-1 line-clamp-3">
                        {topic.summary}
                      </p>
                    </div>

                    {previewTopics.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="datum block">{t('mentor.topicsPreview', lang)}</span>
                        <div className="flex flex-wrap gap-1.5">
                          {previewTopics.slice(0, 4).map((item) => (
                            <Link
                              key={item}
                              to={`/mentor/${encodeURIComponent(topic.slug)}?topic=${encodeURIComponent(item)}`}
                              className="chip !text-[11px] !py-0.5 !px-2 hover:border-[var(--color-saffron-400)] hover:text-[var(--color-saffron-600)] transition-colors"
                              title={t('mentor.openTopicTitle', lang, {
                                name: topic.name,
                                topic: item,
                              })}
                            >
                              {item}
                            </Link>
                          ))}
                          {previewTopics.length > 4 && (
                            <Link
                              to={`/mentor/${encodeURIComponent(topic.slug)}`}
                              className="chip !text-[11px] !py-0.5 !px-2 hover:border-[var(--color-saffron-400)]"
                            >
                              {t('mentor.moreCount', lang, { count: previewTopics.length - 4 })}
                            </Link>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--color-ink-line)]">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-ink-mute)]">
                      <Clock className="h-3.5 w-3.5" />
                      {coreMinutes > 0
                        ? t('mentor.syllabusHours', lang, {
                            duration: formatTotalMinutes(coreMinutes),
                            hours: topic.estimatedHours,
                          })
                        : t('mentor.estHours', lang, { hours: topic.estimatedHours })}
                    </span>

                    <Link
                      to={`/mentor/${encodeURIComponent(topic.slug)}`}
                      className="btn-primary !py-1.5 !px-3.5 !text-xs shrink-0"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      {activePlan ? t('mentor.continueBtn', lang) : t('mentor.openSyllabusBtn', lang)}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default MentorPage;
