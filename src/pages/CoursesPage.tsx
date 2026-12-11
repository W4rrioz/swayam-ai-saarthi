import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Filter,
  GitCompare,
  MapPin,
  PlayCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  COURSE_CATEGORIES,
  COURSE_CITIES,
  COURSE_GROUPS,
  COURSE_META,
  COURSES,
} from '../data/courses';
import { t } from '../lib/i18n';
import SampleListingsNotice from '../components/SampleListingsNotice';
import { loadPreferences, loadProgress, toggleLessonBookmark } from '../lib/storage';
import type { Course, LearningProgress } from '../types/app';

const COMPARE_STORAGE_KEY = 'swayam-compare-course-slugs';

function courseHasVideo(course: Course): boolean {
  if (course.youtubeId) return true;
  return course.modules.some((m) => m.lessons.some((l) => Boolean(l.youtubeId) || l.type === 'video'));
}

function countLessons(course: Course): number {
  return course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
}

function readCompareSelection(): string[] {
  try {
    const raw = sessionStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
  } catch {
    return [];
  }
}

export default function CoursesPage() {
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());
  const [lang, setLang] = useState(() => loadPreferences().language);

  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('All');
  const [category, setCategory] = useState('All');
  const [mode, setMode] = useState<'All' | 'Online' | 'Offline' | 'Hybrid'>('All');
  const [city, setCity] = useState('All');
  const [level, setLevel] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [priceFilter, setPriceFilter] = useState<'All' | 'Free' | 'Paid'>('All');
  const [sortBy, setSortBy] = useState<'recommended' | 'title' | 'free-first' | 'lessons' | 'video-first'>('recommended');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [compareSlugs, setCompareSlugs] = useState<string[]>(() => readCompareSelection());
  const [compareNotice, setCompareNotice] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setProgress(loadProgress());
      setLang(loadPreferences().language);
    };
    window.addEventListener('swayam:storage-updated', sync);
    window.addEventListener('swayam:session-reset', sync);
    return () => {
      window.removeEventListener('swayam:storage-updated', sync);
      window.removeEventListener('swayam:session-reset', sync);
    };
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareSlugs));
    } catch {
      // ignore
    }
  }, [compareSlugs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = COURSES.filter((course) => {
      const meta = COURSE_META[course.slug];
      if (group !== 'All' && meta?.group !== group) return false;
      if (category !== 'All' && course.category !== category) return false;
      if (mode !== 'All' && course.mode !== mode) return false;
      if (city !== 'All' && course.city !== city) return false;
      if (level !== 'All' && course.level !== level) return false;
      if (priceFilter === 'Free' && !course.isFree) return false;
      if (priceFilter === 'Paid' && course.isFree) return false;
      if (onlyBookmarked && !progress.lessonBookmarks.includes(`course:${course.slug}`)) return false;

      if (q) {
        const hay = [
          course.title,
          course.description,
          course.category,
          course.provider,
          course.city,
          meta?.group ?? '',
          ...course.outcomes,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'free-first') return Number(b.isFree) - Number(a.isFree) || a.title.localeCompare(b.title);
      if (sortBy === 'lessons') return countLessons(b) - countLessons(a);
      if (sortBy === 'video-first') return Number(courseHasVideo(b)) - Number(courseHasVideo(a));
      return 0;
    });
  }, [query, group, category, mode, city, level, priceFilter, sortBy, onlyBookmarked, progress.lessonBookmarks]);

  const visibleCourses = showAll ? filtered : filtered.slice(0, 12);

  const toggleCompare = (slug: string) => {
    setCompareNotice(null);
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((s) => s !== slug);
      }
      if (prev.length >= 3) {
        setCompareNotice(t('courses.compareLimit', lang));
        return prev;
      }
      return [...prev, slug];
    });
  };

  const handleBookmark = (slug: string) => {
    const next = toggleLessonBookmark(`course:${slug}`);
    setProgress(next);
  };

  const resetFilters = () => {
    setQuery('');
    setGroup('All');
    setCategory('All');
    setMode('All');
    setCity('All');
    setLevel('All');
    setPriceFilter('All');
    setSortBy('recommended');
    setOnlyBookmarked(false);
  };

  const hasActiveFilters =
    query !== '' ||
    group !== 'All' ||
    category !== 'All' ||
    mode !== 'All' ||
    city !== 'All' ||
    level !== 'All' ||
    priceFilter !== 'All' ||
    onlyBookmarked;

  return (
    <div className="container-x py-8 space-y-6">
      {/* Header */}
      <header className="space-y-3">
        <span className="kicker">{t('courses.kicker', lang)}</span>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="section-title">{t('courses.title', lang)}</h1>
            <p className="type-lede mt-2 max-w-2xl">{t('courses.subtitle', lang)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyBookmarked((v) => !v)}
              className="filter-pill"
              aria-pressed={onlyBookmarked}
            >
              <Bookmark className="w-4 h-4" />
              {t('courses.bookmarked', lang)}
            </button>
            <Link to="/my-learning" className="btn-ghost">
              {t('courses.myLearning', lang)}
            </Link>
          </div>
        </div>
      </header>

      <SampleListingsNotice language={lang} />

      {/* Search & Filters Panel */}
      <section className="panel p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-[var(--color-ink-mute)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('courses.searchPlaceholder', lang)}
              className="input ps-10"
              aria-label={t('courses.searchAria', lang)}
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="course-sort" className="text-xs font-medium text-[var(--color-ink-mute)] whitespace-nowrap">
              {t('courses.sortLabel', lang)}
            </label>
            <select
              id="course-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="input py-2 text-sm"
            >
              <option value="recommended">{t('courses.sort.recommended', lang)}</option>
              <option value="free-first">{t('courses.sort.freeFirst', lang)}</option>
              <option value="video-first">{t('courses.sort.videoFirst', lang)}</option>
              <option value="lessons">{t('courses.sort.lessons', lang)}</option>
              <option value="title">{t('courses.sort.title', lang)}</option>
            </select>
          </div>
        </div>

        {/* Group pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-ink-mute)] me-1">
            <Filter className="w-3.5 h-3.5" /> {t('courses.groupLabel', lang)}
          </span>
          {['All', ...COURSE_GROUPS].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              aria-pressed={group === g}
              className="filter-pill"
            >
              {g === 'All' ? t('common.all', lang) : g}
            </button>
          ))}
        </div>

        {/* Detailed dropdown filters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div>
            <label htmlFor="filter-category" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
              {t('courses.categoryLabel', lang)}
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input py-2 text-sm"
            >
              <option value="All">{t('courses.allCategories', lang)}</option>
              {COURSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-mode" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
              {t('courses.modeLabel', lang)}
            </label>
            <select
              id="filter-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as typeof mode)}
              className="input py-2 text-sm"
            >
              <option value="All">{t('courses.allModes', lang)}</option>
              <option value="Online">{t('courses.mode.online', lang)}</option>
              <option value="Offline">{t('courses.mode.offline', lang)}</option>
              <option value="Hybrid">{t('courses.mode.hybrid', lang)}</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-city" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
              {t('courses.cityLabel', lang)}
            </label>
            <select
              id="filter-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="input py-2 text-sm"
            >
              <option value="All">{t('courses.allCities', lang)}</option>
              <option value="Online">{t('courses.mode.online', lang)}</option>
              {COURSE_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-level" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
              {t('courses.levelLabel', lang)}
            </label>
            <select
              id="filter-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as typeof level)}
              className="input py-2 text-sm"
            >
              <option value="All">{t('courses.allLevels', lang)}</option>
              <option value="Beginner">{t('mentor.level.beginner', lang)}</option>
              <option value="Intermediate">{t('mentor.level.intermediate', lang)}</option>
              <option value="Advanced">{t('mentor.level.advanced', lang)}</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-price" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
              {t('courses.feeLabel', lang)}
            </label>
            <select
              id="filter-price"
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value as typeof priceFilter)}
              className="input py-2 text-sm"
            >
              <option value="All">{t('courses.feeAll', lang)}</option>
              <option value="Free">{t('courses.feeFree', lang)}</option>
              <option value="Paid">{t('courses.feePaid', lang)}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--color-ink-mute)]">
          <span>
            {t('courses.showingCount', lang, { count: filtered.length, total: COURSES.length })}
          </span>
          {hasActiveFilters && (
            <button type="button" onClick={resetFilters} className="btn-text text-xs">
              <X className="w-3.5 h-3.5" /> {t('courses.resetFilters', lang)}
            </button>
          )}
        </div>
      </section>

      {/* Compare Bar */}
      {(compareSlugs.length > 0 || compareNotice) && (
        <section
          aria-live="polite"
          className="glass p-4 sticky top-20 z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-2 border-[var(--color-saffron-400)]"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <GitCompare className="w-4 h-4 text-[var(--color-saffron-500)]" />
              <span>{t('courses.compareHeading', lang, { count: compareSlugs.length })}</span>
            </div>
            {compareNotice && <p className="text-xs text-[var(--color-saffron-600)]">{compareNotice}</p>}
            <div className="flex flex-wrap gap-1.5">
              {compareSlugs.map((slug) => {
                const c = COURSES.find((item) => item.slug === slug);
                if (!c) return null;
                return (
                  <span key={slug} className="chip-accent">
                    {c.title}
                    <button
                      type="button"
                      onClick={() => toggleCompare(slug)}
                      aria-label={t('courses.removeCompareAria', lang, { title: c.title })}
                      className="ml-1 hover:opacity-75"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCompareSlugs([]);
                setCompareNotice(null);
              }}
              className="btn-ghost py-2 px-3 text-xs"
            >
              {t('common.clear', lang)}
            </button>
            <Link
              to={`/courses/compare?ids=${encodeURIComponent(compareSlugs.join(','))}`}
              className="btn-primary py-2 px-4 text-xs"
            >
              <GitCompare className="w-3.5 h-3.5" />
              {t('courses.compareNow', lang)}
            </Link>
          </div>
        </section>
      )}

      {/* Course Grid */}
      {filtered.length === 0 ? (
        <div className="panel p-10 text-center space-y-3">
          <Sparkles className="w-8 h-8 mx-auto text-[var(--color-saffron-500)]" />
          <h2 className="type-md">{t('courses.emptyTitle', lang)}</h2>
          <p className="text-sm text-[var(--color-ink-mute)]">
            {t('courses.emptyDesc', lang)}
          </p>
          <button type="button" onClick={resetFilters} className="btn-primary">
            {t('courses.showAllCourses', lang)}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleCourses.map((course) => {
              const meta = COURSE_META[course.slug];
              const hasVideo = courseHasVideo(course);
              const lessonCount = countLessons(course);
              const isBookmarked = progress.lessonBookmarks.includes(`course:${course.slug}`);
              const isCompared = compareSlugs.includes(course.slug);
              const isEnrolled = progress.enrolledCourseSlugs.includes(course.slug);

              return (
                <article
                  key={course.id}
                  className="card course-ticket flex flex-col justify-between"
                  data-group={meta?.group ?? 'Technology'}
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden bg-[var(--color-paper-dim)]">
                      <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute top-2.5 start-2.5 flex flex-wrap gap-1.5">
                        <span className="sticker">
                          {course.isFree ? t('common.free', lang) : course.priceLabel}
                        </span>
                        {hasVideo && (
                          <span className="badge-soft">
                            <PlayCircle className="w-3.5 h-3.5 text-[var(--color-saffron-500)]" />
                            {t('courses.youtubeLessons', lang)}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleBookmark(course.slug)}
                        aria-label={
                          isBookmarked
                            ? t('courses.removeBookmarkAria', lang, { title: course.title })
                            : t('courses.bookmarkAria', lang, { title: course.title })
                        }
                        className="absolute top-2.5 end-2.5 w-8 h-8 rounded-full grid place-items-center bg-[var(--color-paper-light)]/90 border border-[var(--color-ink-line)] text-[var(--color-ink)] hover:scale-105 transition"
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="w-4 h-4 text-[var(--color-saffron-500)]" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <div className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="course-ticket-group">{meta?.group ?? course.category}</span>
                          <span className="chip !py-0 !px-1.5 !text-[10px]">
                            {t('courses.sampleBadge', lang)}
                          </span>
                        </div>
                        {isEnrolled && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-emeraldx-500)]">
                            <CheckCircle2 className="w-3.5 h-3.5" /> {t('courses.savedBadge', lang)}
                          </span>
                        )}
                      </div>

                      <h2 className="font-display text-xl font-semibold leading-snug">
                        <Link to={`/courses/${course.slug}`} className="hover:underline">
                          {course.title}
                        </Link>
                      </h2>

                      <p className="text-xs text-[var(--color-ink-mute)]">{course.provider}</p>

                      <p className="text-sm text-[var(--color-ink-soft)] line-clamp-2">
                        {course.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <span className="chip">{course.level}</span>
                        <span className="chip">
                          <MapPin className="w-3 h-3" /> {course.mode} · {course.city}
                        </span>
                        <span className="chip">
                          <Clock className="w-3 h-3" />{' '}
                          {t('courses.modulesLessons', lang, {
                            modules: course.modules.length,
                            lessons: lessonCount,
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 border-t border-[var(--color-ink-line)] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCompare(course.slug)}
                      aria-pressed={isCompared}
                      className="filter-pill min-h-8 px-3 py-1 text-xs"
                    >
                      <GitCompare className="w-3.5 h-3.5" />
                      {isCompared ? t('courses.compared', lang) : t('courses.compare', lang)}
                    </button>

                    <Link to={`/courses/${course.slug}`} className="btn-primary py-1.5 px-3.5 text-xs">
                      {isEnrolled ? t('mentor.continueBtn', lang) : t('courses.viewCourse', lang)}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {filtered.length > 12 && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="btn-ghost"
              >
                {showAll
                  ? t('courses.showFirst12', lang)
                  : t('courses.showAllMatching', lang, { count: filtered.length })}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
