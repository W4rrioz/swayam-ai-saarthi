import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Clock,
  GitCompare,
  Globe,
  Layers,
  MapPin,
  PlayCircle,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { getCourseBySlug, getCourseMeta } from '../data/courses';
import { t } from '../lib/i18n';
import SampleListingsNotice from '../components/SampleListingsNotice';
import { getYoutubeEmbedUrl, isYoutubeIdBlocked } from '../lib/youtube';
import YoutubeFallbackLink from '../components/YoutubeFallbackLink';
import {
  enrollCourse,
  loadProgress,
  toggleLessonBookmark,
} from '../lib/storage';
import { useAppLanguage } from '../lib/useLanguage';
import type { LearningProgress } from '../types/app';

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const lang = useAppLanguage();
  const course = getCourseBySlug(id ?? '');
  const meta = course ? getCourseMeta(course.slug) : undefined;

  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());

  useEffect(() => {
    const sync = () => setProgress(loadProgress());
    window.addEventListener('swayam:storage-updated', sync);
    window.addEventListener('swayam:session-reset', sync);
    return () => {
      window.removeEventListener('swayam:storage-updated', sync);
      window.removeEventListener('swayam:session-reset', sync);
    };
  }, []);

  if (!course) {
    return (
      <div className="container-x py-12">
        <div className="panel p-8 text-center space-y-4 max-w-xl mx-auto">
          <h1 className="type-lg">{t('courseDetail.notFoundTitle', lang)}</h1>
          <p className="text-sm text-[var(--color-ink-mute)]">
            {t('courseDetail.notFoundDesc', lang, { id: id ?? '' })}
          </p>
          <Link to="/courses" className="btn-primary">
            <ArrowLeft className="w-4 h-4" /> {t('courseDetail.backCourses', lang)}
          </Link>
        </div>
      </div>
    );
  }

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const completedCount = allLessons.filter((l) => progress.completedLessonIds.includes(l.id)).length;
  const progressPct = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;
  const isEnrolled = progress.enrolledCourseSlugs.includes(course.slug);
  const isBookmarked = progress.lessonBookmarks.includes(`course:${course.slug}`);

  const firstVideoLesson = allLessons.find((l) => Boolean(l.youtubeId)) ?? allLessons.find((l) => l.type === 'video');
  const rawPreviewYoutubeId = course.youtubeId ?? firstVideoLesson?.youtubeId;
  const previewYoutubeId =
    rawPreviewYoutubeId && !isYoutubeIdBlocked(rawPreviewYoutubeId) ? rawPreviewYoutubeId : undefined;

  const handleStartOrContinue = () => {
    const next = enrollCourse(course.slug);
    setProgress(next);
    navigate(`/learn/${course.slug}`);
  };

  const handleToggleBookmark = () => {
    const next = toggleLessonBookmark(`course:${course.slug}`);
    setProgress(next);
  };

  return (
    <div className="container-x py-8 space-y-8">
      <div>
        <Link to="/courses" className="btn-text">
          <ArrowLeft className="w-4 h-4" /> {t('courseDetail.allCourses', lang)}
        </Link>
      </div>

      <SampleListingsNotice language={lang} />

      {/* Hero card */}
      <section className="panel overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr]">
          <div className="p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {meta?.group && <span className="kicker">{meta.group}</span>}
              <span className="chip-accent">{course.category}</span>
              <span className="chip">{t('courses.sampleBadge', lang)}</span>
              <span className="sticker">
                {course.isFree ? t('courseDetail.freeCourse', lang) : course.priceLabel}
              </span>
            </div>

            <h1 className="type-xl">{course.title}</h1>
            <p className="type-lede">{course.description}</p>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="chip">
                <UserCheck className="w-3.5 h-3.5" /> {course.provider}
              </span>
              <span className="chip">
                <MapPin className="w-3.5 h-3.5" /> {course.mode} · {course.city}
                {meta?.state ? `, ${meta.state}` : ''}
              </span>
              <span className="chip">
                <Clock className="w-3.5 h-3.5" /> {course.duration}
              </span>
              <span className="chip">
                <Layers className="w-3.5 h-3.5" /> {course.level}
              </span>
              <span className="chip">
                <Globe className="w-3.5 h-3.5" /> {course.language}
              </span>
            </div>

            {isEnrolled && (
              <div className="tonal p-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{t('courseDetail.yourProgress', lang)}</span>
                  <span>
                    {t('courseDetail.lessonsPct', lang, {
                      done: completedCount,
                      total: allLessons.length,
                      pct: progressPct,
                    })}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--color-paper-deep)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--color-emeraldx-500)] transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button type="button" onClick={handleStartOrContinue} className="btn-primary">
                <PlayCircle className="w-4 h-4" />
                {isEnrolled
                  ? t('courseDetail.continueCourse', lang)
                  : t('courses.saveToLearning', lang)}
              </button>

              <button type="button" onClick={handleToggleBookmark} className="btn-ghost">
                {isBookmarked ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-[var(--color-saffron-500)]" />{' '}
                    {t('courses.bookmarked', lang)}
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" /> {t('courseDetail.bookmark', lang)}
                  </>
                )}
              </button>

              <Link
                to={`/courses/compare?ids=${encodeURIComponent(course.slug)}`}
                className="btn-ghost"
              >
                <GitCompare className="w-4 h-4" /> {t('courses.compare', lang)}
              </Link>
            </div>
          </div>

          {/* Thumbnail / Video Preview */}
          <div className="bg-[var(--color-paper-dim)] border-t lg:border-t-0 lg:border-l border-[var(--color-ink-line)] flex flex-col justify-between">
            {previewYoutubeId ? (
              <div className="space-y-2">
                <div className="aspect-video w-full bg-black">
                  <iframe
                    title={t('courseDetail.previewAria', lang, { title: course.title })}
                    src={getYoutubeEmbedUrl(previewYoutubeId)}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <YoutubeFallbackLink videoId={previewYoutubeId} language={lang} className="px-4" />
              </div>
            ) : (
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="w-full h-56 lg:h-64 object-cover"
              />
            )}

            <div className="p-5 space-y-2 text-sm">
              <div className="flex items-center gap-2 font-semibold">
                <Award className="w-4 h-4 text-[var(--color-saffron-500)]" />
                <span>{meta?.certification ?? t('courseDetail.completionCert', lang)}</span>
              </div>
              {meta?.trainerName && (
                <p className="text-xs text-[var(--color-ink-soft)]">
                  <strong>{t('courseDetail.instructor', lang)}</strong> {meta.trainerName} —{' '}
                  {meta.trainerBio}
                </p>
              )}
              {firstVideoLesson && !previewYoutubeId && (
                <p className="text-xs text-[var(--color-ink-mute)] flex items-center gap-1.5">
                  <PlayCircle className="w-3.5 h-3.5 text-[var(--color-saffron-500)]" />
                  {t('courseDetail.firstVideoNote', lang, {
                    title: firstVideoLesson.title,
                    duration: firstVideoLesson.duration,
                  })}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Outcomes + Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="panel p-6 space-y-3">
          <h2 className="type-md flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--color-saffron-500)]" />
            {t('courseDetail.whatLearn', lang)}
          </h2>
          <ul className="space-y-2.5 text-sm text-[var(--color-ink-soft)]">
            {course.outcomes.map((outcome) => (
              <li key={outcome} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-emeraldx-500)]" />
                <span>{outcome}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel p-6 space-y-3">
          <h2 className="type-md flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[var(--color-peacock)]" />
            {t('courseDetail.projectsOverview', lang)}
          </h2>
          {meta?.projects && meta.projects.length > 0 ? (
            <ul className="space-y-2 text-sm text-[var(--color-ink-soft)]">
              {meta.projects.map((proj) => (
                <li key={proj} className="flex items-start gap-2.5">
                  <span className="sticker mt-0.5">{t('courseDetail.projectBadge', lang)}</span>
                  <span>{proj}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--color-ink-soft)]">
              {t('courseDetail.includesOverview', lang, {
                modules: course.modules.length,
                lessons: allLessons.length,
              })}
            </p>
          )}
        </section>
      </div>

      {/* Full Syllabus */}
      <section className="panel p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="type-md">{t('courseDetail.fullSyllabus', lang)}</h2>
            <p className="text-xs text-[var(--color-ink-mute)]">
              {t('courseDetail.syllabusSub', lang, {
                modules: course.modules.length,
                lessons: allLessons.length,
              })}
            </p>
          </div>
          <button type="button" onClick={handleStartOrContinue} className="btn-primary py-2 text-xs">
            {t('courseDetail.openPlayer', lang)}
          </button>
        </div>

        <div className="space-y-4">
          {course.modules.map((mod, mIdx) => (
            <div key={mod.id} className="border border-[var(--color-ink-line)] rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-[var(--color-paper-dim)] flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold">
                  {t('courseDetail.moduleHeading', lang, { num: mIdx + 1, title: mod.title })}
                </h3>
                <span className="text-xs text-[var(--color-ink-mute)]">
                  {t('courseDetail.lessonsCount', lang, { count: mod.lessons.length })}
                </span>
              </div>
              <ul className="divide-y divide-[var(--color-ink-line)]">
                {mod.lessons.map((lesson) => {
                  const done = progress.completedLessonIds.includes(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <Link
                        to={`/learn/${course.slug}?lesson=${encodeURIComponent(lesson.id)}`}
                        onClick={() => enrollCourse(course.slug)}
                        className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[var(--color-paper-dim)]/50 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--color-emeraldx-500)]" />
                          ) : (
                            <PlayCircle className="w-4 h-4 shrink-0 text-[var(--color-saffron-500)]" />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{lesson.title}</p>
                            <p className="text-xs text-[var(--color-ink-mute)] truncate">{lesson.summary}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="chip capitalize">{lesson.type}</span>
                          <span className="text-xs text-[var(--color-ink-mute)]">{lesson.duration}</span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
