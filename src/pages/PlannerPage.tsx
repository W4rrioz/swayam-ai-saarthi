import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  GraduationCap,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { CLASS_LEVELS, getSubjectsForLevel } from '../data/classData';
import {
  addPlannerTask,
  deletePlannerTask,
  loadPlannerTasks,
  loadProgress,
  loadSelectedClassLevel,
  savePlannerTasks,
  togglePlannerTask,
} from '../lib/storage';
import type { ClassLevel, LearningProgress, StudyPlanTask } from '../types/app';

const EXAM_TARGET_KEY = 'swayam-planner-exam-target';

interface ExamTarget {
  name: string;
  date: string;
}

function defaultExamDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toLocaleDateString('en-CA');
}

function todayStr(): string {
  return new Date().toLocaleDateString('en-CA');
}

function addDaysIso(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString('en-CA');
}

function loadExamTarget(): ExamTarget {
  try {
    const raw = localStorage.getItem(EXAM_TARGET_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ExamTarget>;
      if (parsed.name && parsed.date) {
        return { name: parsed.name, date: parsed.date };
      }
    }
  } catch {
    // ignore
  }
  return { name: 'Board / Term Exams', date: defaultExamDate() };
}

export default function PlannerPage() {
  const [tasks, setTasks] = useState<StudyPlanTask[]>(() => loadPlannerTasks());
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());
  const [classLevel, setClassLevel] = useState<ClassLevel>(
    () => loadSelectedClassLevel() ?? 8
  );
  const [examTarget, setExamTarget] = useState<ExamTarget>(() => loadExamTarget());

  // Custom task form state
  const [subjectOrSkill, setSubjectOrSkill] = useState('Mathematics');
  const [title, setTitle] = useState('');
  const [minutes, setMinutes] = useState(40);
  const [date, setDate] = useState(() => todayStr());
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [filterMode, setFilterMode] = useState<'all' | 'pending' | 'done' | 'today'>('all');
  const [autoNotice, setAutoNotice] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setTasks(loadPlannerTasks());
      setProgress(loadProgress());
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
      localStorage.setItem(EXAM_TARGET_KEY, JSON.stringify(examTarget));
    } catch {
      // ignore
    }
  }, [examTarget]);

  const daysUntilExam = useMemo(() => {
    const targetMs = new Date(`${examTarget.date}T00:00:00`).getTime();
    const todayMs = new Date(`${todayStr()}T00:00:00`).getTime();
    if (!Number.isFinite(targetMs)) return 0;
    return Math.ceil((targetMs - todayMs) / 86_400_000);
  }, [examTarget.date]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.done).length;
    const totalMinutes = tasks.reduce((acc, t) => acc + t.minutes, 0);
    const doneMinutes = tasks.filter((t) => t.done).reduce((acc, t) => acc + t.minutes, 0);
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, remaining: total - done, totalMinutes, doneMinutes, pct };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const today = todayStr();
    return [...tasks]
      .filter((t) => {
        if (filterMode === 'pending') return !t.done;
        if (filterMode === 'done') return t.done;
        if (filterMode === 'today') return t.date === today;
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date) || Number(a.done) - Number(b.done));
  }, [tasks, filterMode]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const next = addPlannerTask({
      title: title.trim(),
      subjectOrSkill: subjectOrSkill.trim() || 'General',
      date: date || todayStr(),
      minutes: Math.max(10, Math.min(240, Number(minutes) || 30)),
      priority,
    });
    setTasks(next);
    setTitle('');
    setAutoNotice(null);
  };

  const handleAutoBuildPlan = () => {
    const subjects = getSubjectsForLevel(classLevel);
    const existingPendingTitles = new Set(
      tasks.filter((t) => !t.done).map((t) => t.title.toLowerCase())
    );

    const candidates: Array<{
      title: string;
      subjectOrSkill: string;
      minutes: number;
      priority: 'high' | 'medium' | 'low';
      notes: string;
    }> = [];

    // Prioritize weak (<60%) chapters first, then unpassed/unattempted chapters
    for (const sub of subjects) {
      for (const ch of sub.chapters) {
        const res = progress.chapterQuizScores[ch.id];
        if (res && res.total > 0 && res.best / res.total < 0.6) {
          const taskTitle = `Revise Ch ${ch.number}: ${ch.title}`;
          if (!existingPendingTitles.has(taskTitle.toLowerCase())) {
            candidates.push({
              title: taskTitle,
              subjectOrSkill: `Class ${classLevel} ${sub.name}`,
              minutes: 45,
              priority: 'high',
              notes: `Weak chapter (best ${res.best}/${res.total}) — watch video & retake quiz.`,
            });
          }
        }
      }
    }

    for (const sub of subjects) {
      for (const ch of sub.chapters) {
        if (candidates.length >= 7) break;
        const res = progress.chapterQuizScores[ch.id];
        const passed = res && res.total > 0 && res.best / res.total >= 0.6;
        if (!passed) {
          const taskTitle = `Study Ch ${ch.number}: ${ch.title}`;
          if (
            !existingPendingTitles.has(taskTitle.toLowerCase()) &&
            !candidates.some((c) => c.title.includes(ch.title))
          ) {
            candidates.push({
              title: taskTitle,
              subjectOrSkill: `Class ${classLevel} ${sub.name}`,
              minutes: 35,
              priority: 'medium',
              notes: 'Unpassed chapter — read notes and complete the chapter quiz.',
            });
          }
        }
      }
      if (candidates.length >= 7) break;
    }

    if (candidates.length === 0) {
      setAutoNotice(
        `All chapters in Class ${classLevel} already have pending tasks or passing scores!`
      );
      return;
    }

    const generated: StudyPlanTask[] = candidates.slice(0, 7).map((item, idx) => ({
      id: `auto-${Date.now()}-${idx}`,
      title: item.title,
      subjectOrSkill: item.subjectOrSkill,
      date: addDaysIso(idx),
      minutes: item.minutes,
      done: false,
      priority: item.priority,
      notes: item.notes,
    }));

    const next = savePlannerTasks([...generated, ...tasks]);
    setTasks(next);
    setAutoNotice(
      `Added ${generated.length} study blocks across the next ${generated.length} days from your Class ${classLevel} weak & unpassed chapters.`
    );
  };

  return (
    <div className="container-x py-8 space-y-6">
      {/* Header */}
      <header className="space-y-3">
        <span className="kicker">Class 8–12 Exam Timetable</span>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="section-title">Exam Study & Timetable Planner</h1>
            <p className="type-lede mt-1">
              Build a balanced daily study schedule around your exam countdown and weak chapters — saved privately on this device.
            </p>
          </div>
          <Link to="/my-class" className="btn-ghost">
            <GraduationCap className="w-4 h-4" /> Open Class 8–12 Portal
          </Link>
        </div>
      </header>

      {/* Countdown + Stats Row */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5">
        <div className="panel p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="type-md flex items-center gap-2">
              <Target className="w-5 h-5 text-[var(--color-saffron-500)]" />
              Exam Countdown
            </h2>
            <span className="sticker">
              {daysUntilExam > 0
                ? `${daysUntilExam} day${daysUntilExam === 1 ? '' : 's'} left`
                : daysUntilExam === 0
                  ? 'Exam Day Today'
                  : 'Date Passed'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="exam-name" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
                Target Exam Name
              </label>
              <input
                id="exam-name"
                type="text"
                value={examTarget.name}
                onChange={(e) => setExamTarget((prev) => ({ ...prev, name: e.target.value }))}
                className="input py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="exam-date" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
                Target Exam Date
              </label>
              <input
                id="exam-date"
                type="date"
                value={examTarget.date}
                onChange={(e) => setExamTarget((prev) => ({ ...prev, date: e.target.value }))}
                className="input py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Completion Stats */}
        <div className="panel p-5 space-y-3 flex flex-col justify-between">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <span className="datum">Completed</span>
              <p className="stat-figure mt-1">
                {stats.done}/{stats.total}
              </p>
            </div>
            <div>
              <span className="datum">Study Time</span>
              <p className="stat-figure mt-1">{stats.totalMinutes}m</p>
            </div>
            <div>
              <span className="datum">Done Time</span>
              <p className="stat-figure mt-1 text-[var(--color-emeraldx-500)]">{stats.doneMinutes}m</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span>Overall Timetable Completion</span>
              <span>{stats.pct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--color-paper-deep)] overflow-hidden">
              <div
                className="h-full bg-[var(--color-emeraldx-500)] transition-all"
                style={{ width: `${stats.pct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Auto-build from Weak/Unpassed Chapters */}
      <section className="panel p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-[var(--color-peacock)]">
        <div className="space-y-1.5">
          <h2 className="font-display text-xl font-semibold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--color-peacock)]" />
            Smart Class 8–12 Timetable Generator
          </h2>
          <p className="text-sm text-[var(--color-ink-soft)]">
            Automatically schedules your weak (&lt;60%) and unpassed chapters into daily 35–45 min blocks.
          </p>
          {autoNotice && (
            <p className="text-xs font-semibold text-[var(--color-emeraldx-500)]">{autoNotice}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={classLevel}
            onChange={(e) => setClassLevel(Number(e.target.value) as ClassLevel)}
            aria-label="Class level for auto-build"
            className="input w-auto py-2 text-sm"
          >
            {CLASS_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                Class {lvl}
              </option>
            ))}
          </select>
          <button type="button" onClick={handleAutoBuildPlan} className="btn-primary">
            <Sparkles className="w-4 h-4" />
            Auto-build plan from my weak/unpassed Class {classLevel} chapters
          </button>
        </div>
      </section>

      {/* Add Task Form + Task List */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
        <form onSubmit={handleAddTask} className="panel p-5 space-y-4">
          <h2 className="type-md flex items-center gap-2">
            <Plus className="w-5 h-5 text-[var(--color-saffron-500)]" />
            Add Study Task
          </h2>

          <div>
            <label htmlFor="task-subject" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
              Subject or Skill
            </label>
            <input
              id="task-subject"
              type="text"
              required
              value={subjectOrSkill}
              onChange={(e) => setSubjectOrSkill(e.target.value)}
              placeholder="e.g., Class 8 Science, Maths, Python"
              className="input py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="task-title" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
              Chapter or Topic
            </label>
            <input
              id="task-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Linear Equations exercise 2.2"
              className="input py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-mins" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
                Duration (mins)
              </label>
              <input
                id="task-mins"
                type="number"
                min={10}
                max={240}
                step={5}
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="input py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="task-priority" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
                className="input py-2 text-sm"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="task-date" className="block text-xs font-medium text-[var(--color-ink-mute)] mb-1">
              Scheduled Date
            </label>
            <input
              id="task-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input py-2 text-sm"
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            <Plus className="w-4 h-4" /> Add to Timetable
          </button>
        </form>

        {/* Timetable List */}
        <section className="panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="type-md flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[var(--color-indigo)]" />
              Scheduled Study Blocks
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'today', 'pending', 'done'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setFilterMode(mode)}
                  aria-pressed={filterMode === mode}
                  className="filter-pill min-h-8 py-1 px-3 text-xs capitalize"
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="tonal p-8 text-center space-y-2">
              <p className="text-sm font-medium">No study tasks in this view</p>
              <p className="text-xs text-[var(--color-ink-mute)]">
                Add a custom task on the left or click Auto-build plan above to schedule your Class {classLevel} chapters.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {filteredTasks.map((task) => (
                <li
                  key={task.id}
                  className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 transition ${
                    task.done
                      ? 'bg-[var(--color-paper-dim)]/60 border-[var(--color-ink-line)] opacity-75'
                      : 'bg-[var(--color-paper-light)] border-[var(--color-ink-line)]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => setTasks(togglePlannerTask(task.id))}
                      aria-label={task.done ? `Mark ${task.title} incomplete` : `Mark ${task.title} done`}
                      className="mt-0.5 shrink-0 text-[var(--color-emeraldx-500)]"
                    >
                      {task.done ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Circle className="w-5 h-5 text-[var(--color-ink-mute)]" />
                      )}
                    </button>

                    <div className="min-w-0 space-y-1">
                      <p className={`text-sm font-semibold ${task.done ? 'line-through' : ''}`}>
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="chip">{task.subjectOrSkill}</span>
                        <span className="chip">
                          <Clock className="w-3 h-3" /> {task.minutes} min
                        </span>
                        <span className="chip">{task.date}</span>
                        <span
                          className={
                            task.priority === 'high'
                              ? 'chip-accent capitalize'
                              : 'chip capitalize'
                          }
                        >
                          {task.priority}
                        </span>
                      </div>
                      {task.notes && (
                        <p className="text-xs text-[var(--color-ink-mute)]">{task.notes}</p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setTasks(deletePlannerTask(task.id))}
                    aria-label={`Delete ${task.title}`}
                    className="p-1.5 rounded-lg hover:bg-[var(--color-paper-dim)] text-[var(--color-ink-mute)] shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
