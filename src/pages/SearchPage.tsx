import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Search,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import type { ClassChapter, ClassLevel } from '../types/app';
import { CLASS_LEVELS, CLASS_SUBJECTS_BY_LEVEL } from '../data/classData';
import { COURSES, getCourseMeta } from '../data/courses';
import { SKILL_CATEGORIES, SKILL_TOPICS } from '../data/skills';

type SearchTab = 'all' | 'courses' | 'chapters' | 'skills';

const QUICK_SEARCH_CHIPS = [
  'Python',
  'Friction',
  'Trigonometry',
  'Prompt Engineering',
  'Figma',
  'Electricity',
  'Solar',
  'Public Speaking',
];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [tab, setTab] = useState<SearchTab>('all');
  const [courseLevel, setCourseLevel] = useState<string>('all');
  const [classFilter, setClassFilter] = useState<ClassLevel | 'all'>('all');
  const [skillCat, setSkillCat] = useState<string>('all');

  const allChapters = useMemo(() => {
    const list: ClassChapter[] = [];
    for (const lvl of CLASS_LEVELS) {
      for (const subject of CLASS_SUBJECTS_BY_LEVEL[lvl] ?? []) {
        for (const ch of subject.chapters) {
          list.push(ch);
        }
      }
    }
    return list;
  }, []);

  const normalizedQ = query.trim().toLowerCase();

  const matchingCourses = useMemo(() => {
    return COURSES.filter((c) => {
      if (courseLevel !== 'all' && c.level !== courseLevel) return false;
      if (!normalizedQ) return true;
      const meta = getCourseMeta(c.slug);
      const hay = [
        c.title,
        c.category,
        c.provider,
        c.description,
        c.city,
        meta?.group ?? '',
        ...c.outcomes,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(normalizedQ);
    });
  }, [courseLevel, normalizedQ]);

  const matchingChapters = useMemo(() => {
    return allChapters.filter((ch) => {
      if (classFilter !== 'all' && ch.level !== classFilter) return false;
      if (!normalizedQ) return true;
      const hay = `${ch.title} ${ch.subject} class ${ch.level} ${ch.youtubeTitle ?? ''}`.toLowerCase();
      return hay.includes(normalizedQ);
    });
  }, [allChapters, classFilter, normalizedQ]);

  const matchingSkills = useMemo(() => {
    return SKILL_TOPICS.filter((s) => {
      if (skillCat !== 'all' && s.category !== skillCat) return false;
      if (!normalizedQ) return true;
      const hay = `${s.name} ${s.category} ${s.summary} ${s.starterGoals.join(' ')}`.toLowerCase();
      return hay.includes(normalizedQ);
    });
  }, [skillCat, normalizedQ]);

  const totalCount =
    matchingCourses.length + matchingChapters.length + matchingSkills.length;

  const updateQuery = (next: string) => {
    setQuery(next);
    if (next.trim()) {
      setSearchParams({ q: next }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <div className="container-x py-8 space-y-6">
      <div className="space-y-2">
        <p className="datum">Unified Search</p>
        <h1 className="section-title">Search Courses, Class 8–12 &amp; Skills</h1>
        <p className="type-lede max-w-2xl">
          Instant search across {COURSES.length} skill courses, {allChapters.length} NCERT chapters,
          and {SKILL_TOPICS.length} AI mentor skill tracks.
        </p>
      </div>

      {/* Search Bar */}
      <div className="panel p-4 space-y-3">
        <div className="relative flex items-center">
          <Search className="h-4.5 w-4.5 text-[var(--color-ink-mute)] absolute left-3.5 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder="Search by topic, subject, course, or skill (e.g. Class 8 Science, Python, Figma)…"
            className="input pl-10 pr-10"
            aria-label="Search across courses, chapters, and skills"
          />
          {query && (
            <button
              type="button"
              onClick={() => updateQuery('')}
              aria-label="Clear search"
              className="absolute right-3 text-[var(--color-ink-mute)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[var(--color-ink-mute)]">Quick picks:</span>
          {QUICK_SEARCH_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => updateQuery(chip)}
              className="chip hover:border-[var(--color-saffron-400)] cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs & Sub-filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Result categories">
          {(
            [
              { id: 'all', label: `All (${totalCount})` },
              { id: 'courses', label: `Courses (${matchingCourses.length})` },
              { id: 'chapters', label: `Class 8–12 (${matchingChapters.length})` },
              { id: 'skills', label: `Skill Mentors (${matchingSkills.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              aria-pressed={tab === item.id}
              onClick={() => setTab(item.id)}
              className="filter-pill"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(tab === 'all' || tab === 'courses') && (
            <select
              aria-label="Filter courses by level"
              value={courseLevel}
              onChange={(e) => setCourseLevel(e.target.value)}
              className="rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              <option value="all">Course Level: All</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          )}

          {(tab === 'all' || tab === 'chapters') && (
            <select
              aria-label="Filter chapters by class"
              value={classFilter}
              onChange={(e) =>
                setClassFilter(
                  e.target.value === 'all' ? 'all' : (Number(e.target.value) as ClassLevel)
                )
              }
              className="rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              <option value="all">Class: All (8–12)</option>
              {CLASS_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  Class {lvl}
                </option>
              ))}
            </select>
          )}

          {(tab === 'all' || tab === 'skills') && (
            <select
              aria-label="Filter skills by category"
              value={skillCat}
              onChange={(e) => setSkillCat(e.target.value)}
              className="rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              <option value="all">Skill Category: All</option>
              {SKILL_CATEGORIES.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Results */}
      {totalCount === 0 ? (
        <div className="panel p-8 text-center space-y-3">
          <p className="text-base font-semibold">No matching items found for "{query}".</p>
          <p className="text-sm text-[var(--color-ink-soft)]">
            Try another keyword or ask Sarthi AI directly for help on this topic.
          </p>
          <div className="flex justify-center gap-3 pt-1">
            <button type="button" onClick={() => updateQuery('')} className="btn-ghost">
              Reset Filters
            </button>
            <Link to={`/sarthi?q=${encodeURIComponent(query)}`} className="btn-primary">
              <Sparkles className="h-4 w-4" /> Ask Sarthi
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Courses Results */}
          {(tab === 'all' || tab === 'courses') && matchingCourses.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="type-md flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-[var(--color-saffron-500)]" />
                  Courses ({matchingCourses.length})
                </h2>
                {tab === 'all' && matchingCourses.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setTab('courses')}
                    className="btn-text text-xs"
                  >
                    See all {matchingCourses.length} courses
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(tab === 'all' ? matchingCourses.slice(0, 6) : matchingCourses).map((c) => (
                  <Link key={c.slug} to={`/courses/${c.slug}`} className="card p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="chip">{c.category}</span>
                      <span className="chip-accent">{c.level}</span>
                    </div>
                    <h3 className="text-base font-bold text-[var(--color-ink)]">{c.title}</h3>
                    <p className="text-xs text-[var(--color-ink-soft)] line-clamp-2">
                      {c.description}
                    </p>
                    <p className="text-xs text-[var(--color-ink-mute)]">
                      {c.provider} · {c.mode} · {c.priceLabel}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Class 8–12 Chapters Results */}
          {(tab === 'all' || tab === 'chapters') && matchingChapters.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="type-md flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-[var(--color-peacock)]" />
                  Class 8–12 Chapters ({matchingChapters.length})
                </h2>
                {tab === 'all' && matchingChapters.length > 9 && (
                  <button
                    type="button"
                    onClick={() => setTab('chapters')}
                    className="btn-text text-xs"
                  >
                    See all {matchingChapters.length} chapters
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(tab === 'all' ? matchingChapters.slice(0, 9) : matchingChapters).map((ch) => (
                  <div key={ch.id} className="card p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="chip">Class {ch.level}</span>
                        <span className="datum">{ch.subject}</span>
                      </div>
                      <h3 className="text-sm font-bold text-[var(--color-ink)]">
                        Ch {ch.number}: {ch.title}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                      <Link
                        to={`/my-class?level=${ch.level}&chapter=${ch.id}`}
                        className="font-semibold text-[var(--color-saffron-600)] hover:underline inline-flex items-center gap-1"
                      >
                        Study Chapter <ArrowRight className="h-3 w-3" />
                      </Link>
                      <Link
                        to={`/sarthi?chapter=${ch.id}`}
                        className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
                      >
                        Ask Sarthi
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Skill Mentors Results */}
          {(tab === 'all' || tab === 'skills') && matchingSkills.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="type-md flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-[var(--color-emeraldx-500)]" />
                  Self-Paced Skill Mentors ({matchingSkills.length})
                </h2>
                {tab === 'all' && matchingSkills.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setTab('skills')}
                    className="btn-text text-xs"
                  >
                    See all {matchingSkills.length} skills
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(tab === 'all' ? matchingSkills.slice(0, 6) : matchingSkills).map((skill) => (
                  <Link
                    key={skill.slug}
                    to={`/mentor/${skill.slug}`}
                    className="card p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="chip">{skill.category}</span>
                      <span className="datum">~{skill.estimatedHours} hrs</span>
                    </div>
                    <h3 className="text-base font-bold text-[var(--color-ink)]">{skill.name}</h3>
                    <p className="text-xs text-[var(--color-ink-soft)] line-clamp-2">
                      {skill.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
