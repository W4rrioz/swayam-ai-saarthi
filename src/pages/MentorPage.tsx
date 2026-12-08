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
import { listAllMentorPlans } from '../lib/storage';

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
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');
  const [customSkill, setCustomSkill] = useState<string>('');
  const [customLevel, setCustomLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [customGoal, setCustomGoal] = useState<string>('');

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
        <span className="kicker">Self-Paced AI Skill Mentor</span>
        <h1 className="type-xl">Learn Any Skill, Module by Module</h1>
        <p className="type-lede">
          Pick from {SKILL_TOPICS.length} guided skills across {SKILL_CATEGORIES.length} tracks —
          each with an instant full syllabus, topic breakdown, and quick revision notes — or type
          any custom skill you want to learn.
        </p>
      </header>

      {/* Custom Skill Launcher */}
      <section className="panel p-5 sm:p-6 space-y-4" aria-label="Custom skill mentor launcher">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[var(--color-saffron-500)]" />
          <h2 className="type-md">Start a Custom Skill Roadmap</h2>
        </div>

        <form onSubmit={handleLaunchCustomSkill} className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label htmlFor="custom-skill-name" className="sr-only">
              Custom skill name
            </label>
            <input
              id="custom-skill-name"
              type="text"
              className="input"
              placeholder="Enter any skill (e.g. SQL Joins, Spoken English, Excel Macros)…"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="custom-skill-level" className="sr-only">
              Starting level
            </label>
            <select
              id="custom-skill-level"
              className="input"
              value={customLevel}
              onChange={(e) =>
                setCustomLevel(e.target.value as 'beginner' | 'intermediate' | 'advanced')
              }
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="custom-skill-goal" className="sr-only">
              Optional goal
            </label>
            <input
              id="custom-skill-goal"
              type="text"
              className="input"
              placeholder="Goal (optional)"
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
              Launch
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </section>

      {/* Previously Started Mentor Plans */}
      {startedPlans.length > 0 && (
        <section className="space-y-3" aria-label="Started skill plans">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PlayCircle className="h-4 w-4 text-[var(--color-saffron-500)]" />
              <h2 className="type-md">Continue Your Active Mentors</h2>
            </div>
            <span className="datum">{startedPlans.length} saved on device</span>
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
                        {doneCount}/{plan.modules.length} modules
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold">{plan.skill}</h3>
                    {plan.goal && (
                      <p className="text-xs text-[var(--color-ink-soft)] line-clamp-2">
                        Goal: {plan.goal}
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
                      <span>{pct}% complete</span>
                      <span>Resume →</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & 5 Category Filter Pills */}
      <section className="space-y-4" aria-label="Skill catalog">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-[var(--color-ink-mute)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              className="input !pl-10"
              placeholder="Search skills, syllabus topics, or tools…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Skill categories">
            <button
              type="button"
              className="filter-pill"
              aria-pressed={selectedCategory === 'All'}
              onClick={() => setSelectedCategory('All')}
            >
              All ({SKILL_TOPICS.length})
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

        {/* Category Overview Strip when viewing a single category */}
        {selectedCategory !== 'All' && (
          <div className="tonal p-4 flex items-start gap-3">
            <Compass className="h-5 w-5 text-[var(--color-saffron-500)] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold">{selectedCategory}</h2>
              <p className="text-xs text-[var(--color-ink-soft)]">
                {SKILL_CATEGORIES.find((c) => c.name === selectedCategory)?.tagline}
              </p>
            </div>
          </div>
        )}

        {/* Skills Grid */}
        {filteredTopics.length === 0 ? (
          <div className="panel p-8 text-center space-y-3">
            <p className="font-semibold">No matching skill found for “{query}”.</p>
            <p className="text-sm text-[var(--color-ink-soft)]">
              You can launch a custom AI Mentor roadmap for “{query}” right now!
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
              Start Mentor for “{query}”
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
                            {moduleCount} modules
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
                        <span className="datum block">Topics Preview</span>
                        <div className="flex flex-wrap gap-1.5">
                          {previewTopics.slice(0, 4).map((item) => (
                            <Link
                              key={item}
                              to={`/mentor/${encodeURIComponent(topic.slug)}?topic=${encodeURIComponent(item)}`}
                              className="chip !text-[11px] !py-0.5 !px-2 hover:border-[var(--color-saffron-400)] hover:text-[var(--color-saffron-600)] transition-colors"
                              title={`Open ${topic.name} syllabus at ${item}`}
                            >
                              {item}
                            </Link>
                          ))}
                          {previewTopics.length > 4 && (
                            <Link
                              to={`/mentor/${encodeURIComponent(topic.slug)}`}
                              className="chip !text-[11px] !py-0.5 !px-2 hover:border-[var(--color-saffron-400)]"
                            >
                              +{previewTopics.length - 4} more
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
                        ? `${formatTotalMinutes(coreMinutes)} syllabus · ${topic.estimatedHours}h mastery`
                        : `${topic.estimatedHours} hrs est.`}
                    </span>

                    <Link
                      to={`/mentor/${encodeURIComponent(topic.slug)}`}
                      className="btn-primary !py-1.5 !px-3.5 !text-xs shrink-0"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      {activePlan ? 'Continue' : 'Open Syllabus'}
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
