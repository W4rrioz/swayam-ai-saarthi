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
import { t } from '../lib/i18n';
import SampleListingsNotice from '../components/SampleListingsNotice';
import { useAppLanguage } from '../lib/useLanguage';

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
  const lang = useAppLanguage();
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
        <p className="datum">{t('search.eyebrow', lang)}</p>
        <h1 className="section-title">{t('search.title', lang)}</h1>
        <p className="type-lede max-w-2xl">
          {t('search.subtitle', lang, {
            courses: COURSES.length,
            chapters: allChapters.length,
            skills: SKILL_TOPICS.length,
          })}
        </p>
      </div>

      <SampleListingsNotice language={lang} />

      {/* Search Bar */}
      <div className="panel p-4 space-y-3">
        <div className="relative flex items-center">
          <Search className="h-4.5 w-4.5 text-[var(--color-ink-mute)] absolute left-3.5 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder={t('search.placeholder', lang)}
            className="input pl-10 pr-10"
            aria-label={t('search.inputAria', lang)}
          />
          {query && (
            <button
              type="button"
              onClick={() => updateQuery('')}
              aria-label={t('search.clearAria', lang)}
              className="absolute right-3 text-[var(--color-ink-mute)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[var(--color-ink-mute)]">{t('search.quickPicks', lang)}</span>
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
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('search.categoriesAria', lang)}>
          {(
            [
              { id: 'all', label: t('search.tab.all', lang, { count: totalCount }) },
              { id: 'courses', label: t('search.tab.courses', lang, { count: matchingCourses.length }) },
              { id: 'chapters', label: t('search.tab.chapters', lang, { count: matchingChapters.length }) },
              { id: 'skills', label: t('search.tab.skills', lang, { count: matchingSkills.length }) },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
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
              aria-label={t('search.filterLevelAria', lang)}
              value={courseLevel}
              onChange={(e) => setCourseLevel(e.target.value)}
              className="rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              <option value="all">{t('search.courseLevelAll', lang)}</option>
              <option value="Beginner">{t('mentor.level.beginner', lang)}</option>
              <option value="Intermediate">{t('mentor.level.intermediate', lang)}</option>
              <option value="Advanced">{t('mentor.level.advanced', lang)}</option>
            </select>
          )}

          {(tab === 'all' || tab === 'chapters') && (
            <select
              aria-label={t('search.filterClassAria', lang)}
              value={classFilter}
              onChange={(e) =>
                setClassFilter(
                  e.target.value === 'all' ? 'all' : (Number(e.target.value) as ClassLevel)
                )
              }
              className="rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              <option value="all">{t('search.classAll', lang)}</option>
              {CLASS_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {t('common.classLabel', lang)} {lvl}
                </option>
              ))}
            </select>
          )}

          {(tab === 'all' || tab === 'skills') && (
            <select
              aria-label={t('search.filterSkillAria', lang)}
              value={skillCat}
              onChange={(e) => setSkillCat(e.target.value)}
              className="rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              <option value="all">{t('search.skillCatAll', lang)}</option>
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
          <p className="text-base font-semibold">{t('search.emptyTitle', lang, { query })}</p>
          <p className="text-sm text-[var(--color-ink-soft)]">{t('search.emptyDesc', lang)}</p>
          <div className="flex justify-center gap-3 pt-1">
            <button type="button" onClick={() => updateQuery('')} className="btn-ghost">
              {t('search.resetFilters', lang)}
            </button>
            <Link to={`/sarthi?q=${encodeURIComponent(query)}`} className="btn-primary">
              <Sparkles className="h-4 w-4" /> {t('common.askSarthi', lang)}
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
                  {t('myLearning.tab.courses', lang, { count: matchingCourses.length })}
                </h2>
                {tab === 'all' && matchingCourses.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setTab('courses')}
                    className="btn-text text-xs"
                  >
                    {t('search.seeAllCourses', lang, { count: matchingCourses.length })}
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(tab === 'all' ? matchingCourses.slice(0, 6) : matchingCourses).map((c) => (
                  <Link key={c.slug} to={`/courses/${c.slug}`} className="card p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="chip">{c.category}</span>
                        <span className="chip !py-0 !px-1.5 !text-[10px]">
                          {t('courses.sampleBadge', lang)}
                        </span>
                      </div>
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
                  {t('search.chaptersHeading', lang, { count: matchingChapters.length })}
                </h2>
                {tab === 'all' && matchingChapters.length > 9 && (
                  <button
                    type="button"
                    onClick={() => setTab('chapters')}
                    className="btn-text text-xs"
                  >
                    {t('search.seeAllChapters', lang, { count: matchingChapters.length })}
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(tab === 'all' ? matchingChapters.slice(0, 9) : matchingChapters).map((ch) => (
                  <div key={ch.id} className="card p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="chip">
                          {t('common.classLabel', lang)} {ch.level}
                        </span>
                        <span className="datum">{ch.subject}</span>
                      </div>
                      <h3 className="text-sm font-bold text-[var(--color-ink)]">
                        {t('common.chapterShort', lang)} {ch.number}: {ch.title}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                      <Link
                        to={`/my-class?level=${ch.level}&chapter=${ch.id}`}
                        className="font-semibold text-[var(--color-saffron-600)] hover:underline inline-flex items-center gap-1"
                      >
                        {t('search.studyChapter', lang)} <ArrowRight className="h-3 w-3" />
                      </Link>
                      <Link
                        to={`/sarthi?chapter=${ch.id}`}
                        className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
                      >
                        {t('common.askSarthi', lang)}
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
                  {t('search.mentorsHeading', lang, { count: matchingSkills.length })}
                </h2>
                {tab === 'all' && matchingSkills.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setTab('skills')}
                    className="btn-text text-xs"
                  >
                    {t('search.seeAllSkills', lang, { count: matchingSkills.length })}
                  </button>
                )}
              </div>
              <p className="text-xs text-[var(--color-ink-mute)]">
                {t('courses.illustrativeFigures', lang)}
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(tab === 'all' ? matchingSkills.slice(0, 6) : matchingSkills).map((skill) => (
                  <Link
                    key={skill.slug}
                    to={`/mentor/${skill.slug}`}
                    className="card p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="chip">{skill.category}</span>
                      <span className="datum">
                        {t('search.approxHours', lang, { hours: skill.estimatedHours })}
                      </span>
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
