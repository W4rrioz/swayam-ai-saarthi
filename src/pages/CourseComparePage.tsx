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
import { enrollCourse } from '../lib/storage';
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
      label: 'Group & Category',
      values: selectedCourses.map((c) => `${COURSE_META[c.slug]?.group ?? 'General'} · ${c.category}`),
    },
    {
      label: 'Provider',
      values: selectedCourses.map((c) => c.provider),
    },
    {
      label: 'Duration',
      values: selectedCourses.map((c) => c.duration),
    },
    {
      label: 'Level',
      values: selectedCourses.map((c) => c.level),
    },
    {
      label: 'Mode',
      values: selectedCourses.map((c) => c.mode),
    },
    {
      label: 'City / State',
      values: selectedCourses.map((c) => {
        const st = COURSE_META[c.slug]?.state;
        return st && c.city !== 'Online' ? `${c.city}, ${st}` : c.city;
      }),
    },
    {
      label: 'Catalog Fee Info',
      values: selectedCourses.map((c) => (c.isFree ? 'Free' : c.priceLabel)),
    },
    {
      label: 'Language',
      values: selectedCourses.map((c) => c.language),
    },
    {
      label: 'Modules & Lessons',
      values: selectedCourses.map((c) => `${c.modules.length} modules · ${totalLessons(c)} lessons`),
    },
    {
      label: 'Video / YouTube Lessons',
      values: selectedCourses.map((c) => `${videoLessonsCount(c)} video lessons`),
    },
    {
      label: 'Certification',
      values: selectedCourses.map((c) => COURSE_META[c.slug]?.certification ?? 'Skill Completion'),
    },
  ];

  return (
    <div className="container-x py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/courses" className="btn-text">
          <ArrowLeft className="w-4 h-4" /> Back to Courses
        </Link>
        {selectedCourses.length >= 2 && (
          <button
            type="button"
            onClick={() => setHighlightDiff((v) => !v)}
            aria-pressed={highlightDiff}
            className="filter-pill"
          >
            Highlight differences
          </button>
        )}
      </div>

      <header className="space-y-2">
        <span className="kicker">Side-by-Side Comparison</span>
        <h1 className="section-title">Compare Up to 3 Courses</h1>
        <p className="type-lede">
          Compare duration, level, mode, city, provider, syllabus size, video lessons, and learning outcomes.
        </p>
      </header>

      {/* Picker */}
      <section className="panel p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1">
            <label htmlFor="compare-picker" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
              Add a course to compare ({selectedCourses.length}/3 selected)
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
                  ? 'Maximum 3 courses selected — remove one below to swap'
                  : 'Select a course to add...'}
              </option>
              {availableCourses.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.title} ({c.isFree ? 'Free' : c.priceLabel} · {c.level})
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
              Clear All
            </button>
          )}
        </div>

        {selectedCourses.length < 2 && (
          <div className="tonal p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-[var(--color-saffron-500)]" />
              <span>
                {selectedCourses.length === 0
                  ? 'Pick at least 2 courses above (or try a quick preset) to compare them side-by-side.'
                  : 'Pick 1 more course above to start side-by-side comparison.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                updateIds(['course-python-programming', 'course-prompt-engineering', 'course-full-stack'])
              }
              className="btn-primary py-1.5 px-3 text-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Load Popular Tech Trio
            </button>
          </div>
        )}
      </section>

      {/* Comparison Table */}
      {selectedCourses.length >= 2 && (
        <div className="panel overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[var(--color-ink-line)] bg-[var(--color-paper-dim)]/60">
                <th className="p-4 text-xs uppercase tracking-wider text-[var(--color-ink-mute)] w-48 align-top">
                  Attribute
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
                          aria-label={`Remove ${course.title}`}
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
                          <PlayCircle className="w-3.5 h-3.5" /> Start
                        </Link>
                        <Link to={`/courses/${course.slug}`} className="btn-ghost py-1 px-3 text-xs">
                          Details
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
                          Differs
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
                  Key Outcomes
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
