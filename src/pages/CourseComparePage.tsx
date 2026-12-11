import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  GitCompare,
  PlayCircle,
  Plus,
  X,
} from 'lucide-react';
import { COURSE_META, COURSES, getCourseBySlug } from '../data/courses';
import { t } from '../lib/i18n';
import SampleListingsNotice from '../components/SampleListingsNotice';
import { enrollCourse } from '../lib/storage';
import { useAppLanguage } from '../lib/useLanguage';
import type { Course } from '../types/app';

function totalLessons(course: Course): number {
  return course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
}

function videoLessonsCount(course: Course): number {
  return course.modules.reduce(
    (acc, m) => acc + m.lessons.filter((l) => Boolean(l.youtubeId) || l.type === 'video').length,
    0
  );
}

export default function CourseComparePage() {
  const lang = useAppLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [highlightDiff, setHighlightDiff] = useState(false);
  const [pickerSlug, setPickerSlug] = useState('');

  const selectedCourses = useMemo(() => {
    const raw = searchParams.get('ids') ?? '';
    const ids = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const seen = new Set<string>();
    const result: Course[] = [];
    for (const id of ids) {
      const course = getCourseBySlug(id);
      if (course && !seen.has(course.slug)) {
        seen.add(course.slug);
        result.push(course);
      }
      if (result.length >= 3) break;
    }
    return result;
  }, [searchParams]);

  const updateIds = (slugs: string[]) => {
    if (slugs.length === 0) {
      setSearchParams({});
    } else {
      setSearchParams({ ids: slugs.slice(0, 3).join(',') });
    }
  };

  const addCourse = (slug: string) => {
    if (!slug) return;
    if (selectedCourses.some((c) => c.slug === slug)) return;
    if (selectedCourses.length >= 3) return;
    updateIds([...selectedCourses.map((c) => c.slug), slug]);
    setPickerSlug('');
  };

  const removeCourse = (slug: string) => {
    updateIds(selectedCourses.filter((c) => c.slug !== slug).map((c) => c.slug));
  };

  const availableCourses = COURSES.filter(
    (c) => !selectedCourses.some((sel) => sel.slug === c.slug)
  );

  const rows: Array<{ label: string; values: string[]; render?: (c: Course) => string }> = [
    {
      label: t('courseCompare.row.groupCategory', lang),
      values: selectedCourses.map(
        (c) => `${COURSE_META[c.slug]?.group ?? t('courseCompare.general', lang)} · ${c.category}`
      ),
    },
    {
      label: t('courseCompare.row.provider', lang),
      values: selectedCourses.map((c) => c.provider),
    },
    {
      label: t('courseCompare.row.duration', lang),
      values: selectedCourses.map((c) => c.duration),
    },
    {
      label: t('courseCompare.row.level', lang),
      values: selectedCourses.map((c) => c.level),
    },
    {
      label: t('courseCompare.row.mode', lang),
      values: selectedCourses.map((c) => c.mode),
    },
    {
      label: t('courseCompare.row.cityState', lang),
      values: selectedCourses.map((c) => {
        const st = COURSE_META[c.slug]?.state;
        return st && c.city !== 'Online' ? `${c.city}, ${st}` : c.city;
      }),
    },
    {
      label: t('courseCompare.row.fee', lang),
      values: selectedCourses.map((c) => (c.isFree ? t('common.free', lang) : c.priceLabel)),
    },
    {
      label: t('common.language', lang),
      values: selectedCourses.map((c) => c.language),
    },
    {
      label: t('courseCompare.row.modulesLessons', lang),
      values: selectedCourses.map((c) =>
        t('courses.modulesLessons', lang, {
          modules: c.modules.length,
          lessons: totalLessons(c),
        })
      ),
    },
    {
      label: t('courseCompare.row.videoLessons', lang),
      values: selectedCourses.map((c) =>
        t('courseCompare.videoCount', lang, { count: videoLessonsCount(c) })
      ),
    },
    {
      label: t('courseCompare.row.cert', lang),
      values: selectedCourses.map(
        (c) => COURSE_META[c.slug]?.certification ?? t('courseCompare.certDefault', lang)
      ),
    },
  ];

  return (
    <div className="container-x py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/courses" className="btn-text">
          <ArrowLeft className="w-4 h-4" /> {t('courseDetail.backCourses', lang)}
        </Link>
        {selectedCourses.length >= 2 && (
          <button
            type="button"
            onClick={() => setHighlightDiff((v) => !v)}
            aria-pressed={highlightDiff}
            className="filter-pill"
          >
            {t('courseCompare.highlightDiff', lang)}
          </button>
        )}
      </div>

      <header className="space-y-2">
        <span className="kicker">{t('courseCompare.kicker', lang)}</span>
        <h1 className="section-title">{t('courseCompare.title', lang)}</h1>
        <p className="type-lede">{t('courseCompare.subtitle', lang)}</p>
      </header>

      <SampleListingsNotice language={lang} />

      {/* Picker */}
      <section className="panel p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1">
            <label htmlFor="compare-picker" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
              {t('courseCompare.pickerLabel', lang, { count: selectedCourses.length })}
            </label>
            <select
              id="compare-picker"
              value={pickerSlug}
              onChange={(e) => addCourse(e.target.value)}
              disabled={selectedCourses.length >= 3}
              className="input py-2 text-sm"
            >
              <option value="">
                {selectedCourses.length >= 3
                  ? t('courseCompare.maxReached', lang)
                  : t('courseCompare.selectPlaceholder', lang)}
              </option>
              {availableCourses.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.title} ({c.isFree ? t('common.free', lang) : c.priceLabel} · {c.level})
                </option>
              ))}
            </select>
          </div>

          {selectedCourses.length > 0 && (
            <button
              type="button"
              onClick={() => updateIds([])}
              className="btn-ghost self-end py-2 text-xs"
            >
              {t('courseCompare.clearAll', lang)}
            </button>
          )}
        </div>

        {selectedCourses.length < 2 && (
          <div className="tonal p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-[var(--color-saffron-500)]" />
              <span>
                {selectedCourses.length === 0
                  ? t('courseCompare.needTwo', lang)
                  : t('courseCompare.needOneMore', lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                updateIds(['course-python-programming', 'course-prompt-engineering', 'course-full-stack'])
              }
              className="btn-primary py-1.5 px-3 text-xs"
            >
              <Plus className="w-3.5 h-3.5" /> {t('courseCompare.loadTrio', lang)}
            </button>
          </div>
        )}
      </section>

      {/* Comparison Table */}
      {selectedCourses.length >= 2 && (
        <div className="panel overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[var(--color-ink-line)] bg-[var(--color-paper-dim)]/60">
                <th className="p-4 text-xs uppercase tracking-wider text-[var(--color-ink-mute)] w-48 align-top">
                  {t('courseCompare.attribute', lang)}
                </th>
                {selectedCourses.map((course) => (
                  <th key={course.slug} className="p-4 align-top min-w-[210px]">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <Link to={`/courses/${course.slug}`} className="font-display text-lg font-semibold hover:underline">
                          {course.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeCourse(course.slug)}
                          aria-label={t('courseCompare.removeAria', lang, { title: course.title })}
                          className="p-1 rounded-md hover:bg-[var(--color-paper-deep)]"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <Link
                          to={`/learn/${course.slug}`}
                          onClick={() => enrollCourse(course.slug)}
                          className="btn-primary py-1 px-3 text-xs"
                        >
                          <PlayCircle className="w-3.5 h-3.5" /> {t('coach.start', lang)}
                        </Link>
                        <Link to={`/courses/${course.slug}`} className="btn-ghost py-1 px-3 text-xs">
                          {t('courseCompare.details', lang)}
                        </Link>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--color-ink-line)] text-sm">
              {rows.map((row) => {
                const differs = new Set(row.values).size > 1;
                return (
                  <tr
                    key={row.label}
                    className={
                      highlightDiff && differs
                        ? 'bg-[var(--color-saffron-50)]/60'
                        : undefined
                    }
                  >
                    <td className="p-4 font-semibold text-xs text-[var(--color-ink-mute)] align-top">
                      {row.label}
                      {differs && highlightDiff && (
                        <span className="block text-[10px] text-[var(--color-saffron-600)] mt-0.5">
                          {t('courseCompare.differs', lang)}
                        </span>
                      )}
                    </td>
                    {row.values.map((val, idx) => (
                      <td key={`${row.label}-${idx}`} className="p-4 align-top text-[var(--color-ink)]">
                        {val}
                      </td>
                    ))}
                  </tr>
                );
              })}

              <tr>
                <td className="p-4 font-semibold text-xs text-[var(--color-ink-mute)] align-top">
                  {t('courseCompare.keyOutcomes', lang)}
                </td>
                {selectedCourses.map((course) => (
                  <td key={`${course.slug}-outcomes`} className="p-4 align-top">
                    <ul className="space-y-1.5 text-xs text-[var(--color-ink-soft)]">
                      {course.outcomes.map((out) => (
                        <li key={out} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--color-emeraldx-500)]" />
                          <span>{out}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
