import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, CircleDashed, Clock3, ListChecks, PenLine } from 'lucide-react';
import { course, finalExam } from '../content/course';
import { chapters, getCourseScope } from '../content/registry';
import { setChecklistTask, useProgress, type Progress } from '../lib/progress';
import { cn } from '../lib/cn';
import { Badge } from '../components/ui/Badge';
import { ButtonLink } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ThreadLanes } from '../components/home/ThreadLanes';
import type { Chapter } from '../content/schema';

function Hero() {
  const first = chapters[0];
  const totalQuestions = chapters.reduce((n, c) => n + c.quiz.length, 0);
  const totalEssays = chapters.reduce((n, c) => n + c.essays.length, 0);

  return (
    <section className="dot-grid relative overflow-hidden border-b border-line">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-14 sm:px-6 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pt-20 lg:pb-20">
        <div className="space-y-7">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 font-mono text-[0.7rem] tracking-[0.14em] text-muted uppercase">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden /> Study companion · Final exam edition
          </p>
          <div className="space-y-4">
            <h1 className="text-[2.35rem] leading-[1.05] font-medium sm:text-[3.4rem] lg:text-[3.75rem]">
              {course.name}
              <span className="block text-muted italic">reviewed, practised, understood.</span>
            </h1>
            <p className="max-w-xl text-[1.05rem] text-ink-2">{course.tagline}</p>
            <p className="text-sm text-muted">
              Prepared by <span className="font-medium text-ink">{course.owner}</span>
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            {first && (
              <ButtonLink to={`/lectures/${first.meta.id}`} size="lg">
                Start with Lecture {first.meta.number} <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            )}
            <ButtonLink to="/essays" variant="secondary" size="lg">
              <PenLine className="size-4" aria-hidden /> Essay practice
            </ButtonLink>
          </div>
          <dl className="flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6">
            {[
              ['Lectures', chapters.length],
              ['Quiz questions', totalQuestions],
              ['Essay prompts', totalEssays],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="numeral text-3xl text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative rounded-[1.75rem] border border-line bg-surface/80 p-4 shadow-lift backdrop-blur-sm sm:p-6">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="font-mono text-[0.7rem] tracking-[0.14em] text-faint uppercase">#pragma omp parallel</span>
            <span className="flex gap-1.5" aria-hidden>
              <span className="size-2 rounded-full bg-line-strong" />
              <span className="size-2 rounded-full bg-line-strong" />
              <span className="size-2 rounded-full bg-warm" />
            </span>
          </div>
          <ThreadLanes />
          <p className="px-1 pt-1 text-sm text-muted">
            One idea runs through the course: split the work, run it at the same time, then coordinate the results.
          </p>
        </div>
      </div>
    </section>
  );
}

interface ExamStatProps {
  label: string;
  barLabel: string;
  value: number;
  max: number;
  tone?: 'accent' | 'warm';
}

function ExamStat({ label, barLabel, value, max, tone }: ExamStatProps) {
  return (
    <div className="min-w-0 space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-xs text-muted">
        <span className="truncate">{label}</span>
        <span className="font-mono text-ink">
          {value}/{max}
        </span>
      </div>
      <ProgressBar value={value} max={max} label={barLabel} tone={tone} />
    </div>
  );
}

function FinalExamSection({ progress }: { progress: Progress }) {
  const scope = getCourseScope();
  const available = scope.filter((e) => e.chapter);
  const attempted = available.filter((e) => e.chapter && progress.quizzes[e.chapter.meta.id]).length;
  const reviewed = available.filter((e) => e.chapter && progress.reviewed[e.chapter.meta.id]).length;
  const tasks = finalExam.tasks;
  // Count only ids of current tasks, so stale ids in saved data never inflate the total.
  const tasksDone = tasks.filter((t) => progress.finalChecklist[t.id]).length;

  return (
    <section id="final-exam" aria-labelledby="final-exam-heading" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-20 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface">
        <div className="relative overflow-hidden bg-ink px-5 py-6 text-bg sm:px-8 dark:bg-surface-2 dark:text-ink">
          <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-56 rounded-full border-[28px] border-accent/20" />
          <div className="relative min-w-0">
            <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-70">Final exam</p>
            <h2 id="final-exam-heading" className="mt-2 text-[1.85rem] leading-tight font-medium text-inherit sm:text-[2.2rem]">
              Final Exam Checklist
            </h2>
            <p className="mt-1.5 max-w-xl text-[0.95rem] opacity-80">
              All {scope.length} lectures on this site. Confirm the exam scope in your course announcements.
            </p>
          </div>
        </div>

        <div className="space-y-7 p-5 sm:p-8">
          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
            <ExamStat label="Reviewed" barLabel="Lectures reviewed" value={reviewed} max={available.length} tone="warm" />
            <ExamStat label="Quizzes attempted" barLabel="Quizzes attempted" value={attempted} max={available.length} />
            <ExamStat label="Tasks done" barLabel="Preparation tasks done" value={tasksDone} max={tasks.length} />
          </div>

          <div>
            <h3 className="text-lg">Preparation tasks</h3>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Preparation tasks">
              {tasks.map((task) => (
                <li key={task.id} className="flex">
                  <label className="flex min-h-11 w-full cursor-pointer items-start gap-3 rounded-2xl border border-line bg-surface-2 p-3.5 transition-colors hover:border-line-strong has-checked:border-accent/50 has-checked:bg-accent-soft">
                    <input
                      type="checkbox"
                      checked={Boolean(progress.finalChecklist[task.id])}
                      onChange={(e) => setChecklistTask(task.id, e.target.checked)}
                      className="mt-0.5 size-5 shrink-0 accent-[var(--accent)]"
                    />
                    <span className="min-w-0">
                      <span className="block text-[0.95rem] leading-snug font-medium text-ink">{task.title}</span>
                      <span className="mt-1 block text-[0.82rem] leading-snug text-muted">{task.detail}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg">Lectures</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-label="Lecture progress">
              {scope.map((entry) => {
                const record = entry.chapter ? progress.quizzes[entry.chapter.meta.id] : undefined;
                const isReviewed = entry.chapter ? progress.reviewed[entry.chapter.meta.id] : false;
                return (
                  <li
                    key={entry.number}
                    className="relative flex min-h-12 items-center gap-2.5 rounded-2xl border border-line px-3 py-2 transition-colors hover:border-line-strong hover:bg-surface-2"
                  >
                    {isReviewed || record ? (
                      <CheckCircle2 className="size-5 shrink-0 text-good" aria-label="Studied" />
                    ) : (
                      <CircleDashed className="size-5 shrink-0 text-faint" aria-label="Not studied yet" />
                    )}
                    <span className="shrink-0 font-mono text-xs text-faint">{String(entry.number).padStart(2, '0')}</span>
                    {entry.chapter ? (
                      <Link
                        to={`/lectures/${entry.chapter.meta.id}`}
                        title={entry.title}
                        className="line-clamp-3 min-w-0 flex-1 text-sm leading-snug text-ink after:absolute after:inset-0 after:rounded-2xl hover:text-accent-ink sm:line-clamp-2"
                      >
                        {entry.title}
                      </Link>
                    ) : (
                      <span className="line-clamp-3 min-w-0 flex-1 text-sm leading-snug text-muted sm:line-clamp-2">{entry.title}</span>
                    )}
                    {!entry.chapter ? (
                      <Badge className="shrink-0">Not yet added</Badge>
                    ) : record ? (
                      <Badge tone="accent" className="shrink-0">
                        Best {record.bestScore}/{record.total}
                      </Badge>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// Below `sm` the three actions must fit a 320px screen: tighter padding, gap, text and icons.
const actionClass = 'flex-1 max-sm:gap-1.5 max-sm:px-2.5 max-sm:text-[0.8125rem] md:flex-none';
const actionIcon = 'size-3.5 sm:size-4';

function LectureRow({ chapter, progress }: { chapter: Chapter; progress: Progress }) {
  const { meta } = chapter;
  const record = progress.quizzes[meta.id];
  const base = `/lectures/${meta.id}`;
  return (
    <li className="group relative grid grid-cols-1 gap-3.5 rounded-3xl border border-line bg-surface p-4 transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-soft sm:gap-5 sm:p-7 md:grid-cols-[5.5rem_1fr_auto] md:items-center md:gap-7">
      <span aria-hidden className="numeral text-[2.6rem] leading-none text-accent/80 transition-colors group-hover:text-accent sm:text-[3.25rem] md:text-[4.25rem]">
        {String(meta.number).padStart(2, '0')}
      </span>
      <div className="min-w-0 space-y-2 sm:space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[0.7rem] tracking-[0.14em] text-muted uppercase">Lecture {meta.number}</span>
          {progress.reviewed[meta.id] && <Badge tone="good">Reviewed</Badge>}
          {record && (
            <Badge tone="accent">
              Best {record.bestScore}/{record.total}
            </Badge>
          )}
        </div>
        <h3 className="text-[1.25rem] leading-snug [overflow-wrap:anywhere] sm:text-[1.6rem] sm:leading-tight">
          <Link to={base} className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none">
            {meta.title}
          </Link>
        </h3>
        <p className="max-w-2xl text-[0.92rem] text-muted sm:text-[0.96rem]">{meta.description}</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-muted" aria-label="Study activities">
          <li className="flex items-center gap-1.5">
            <Clock3 className="size-3.5" aria-hidden /> ~{meta.estimatedMinutes} min review
          </li>
          <li className="flex items-center gap-1.5">
            <ListChecks className="size-3.5" aria-hidden /> {chapter.quiz.length}-question quiz
          </li>
          <li className="flex items-center gap-1.5">
            <PenLine className="size-3.5" aria-hidden /> {chapter.essays.length} essay prompts
          </li>
        </ul>
      </div>
      <div className="relative z-10 flex min-w-0 flex-wrap gap-1.5 sm:flex-nowrap sm:gap-2 md:flex-col">
        <ButtonLink to={base} size="sm" className={actionClass}>
          <BookOpen className={actionIcon} aria-hidden /> Review
        </ButtonLink>
        <ButtonLink to={`${base}/quiz`} size="sm" variant="secondary" className={actionClass}>
          <ListChecks className={actionIcon} aria-hidden /> Quiz
        </ButtonLink>
        <ButtonLink to={`${base}/essays`} size="sm" variant="ghost" className={actionClass}>
          <PenLine className={actionIcon} aria-hidden /> Essays
        </ButtonLink>
      </div>
    </li>
  );
}

function LectureDirectory({ progress }: { progress: Progress }) {
  const missing = getCourseScope().filter((e) => !e.chapter);
  return (
    <section id="lectures" aria-labelledby="lectures-heading" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-24 sm:px-6">
      <SectionHeading
        id="lectures-heading"
        eyebrow="Lecture directory"
        title="Pick a lecture, then review, write, test"
        lead="Each lecture has a structured review, essay prompts with model answers, and a 20-question quiz with explanations."
      />
      {chapters.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-dashed border-line-strong p-8 text-center text-muted">
          No lectures have been added yet.
        </p>
      ) : (
        <ol className="mt-10 space-y-4">
          {chapters.map((c) => (
            <LectureRow key={c.meta.id} chapter={c} progress={progress} />
          ))}
        </ol>
      )}
      {missing.length > 0 && (
        <ul className="mt-4 space-y-3" aria-label="Lectures not yet added">
          {missing.map((m) => (
            <li
              key={m.number}
              className="flex items-center gap-4 rounded-3xl border border-dashed border-line-strong px-5 py-4 text-muted sm:px-7"
            >
              <span className="numeral text-3xl text-faint">{String(m.number).padStart(2, '0')}</span>
              <span className="min-w-0 flex-1">{m.title}</span>
              <Badge>Not yet added</Badge>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function StudyMethod() {
  const steps = [
    { icon: BookOpen, title: 'Review', text: 'Read the lecture review. Pay special attention to the amber exam-focus notes.' },
    { icon: PenLine, title: 'Write', text: 'Draft an essay answer before revealing the model, then compare the key concepts.' },
    { icon: ListChecks, title: 'Test', text: 'Take the 20-question quiz. Read every explanation, especially for lucky guesses.' },
  ];
  return (
    <section aria-labelledby="method-heading" className="mx-auto max-w-6xl px-4 pt-24 sm:px-6">
      <SectionHeading id="method-heading" eyebrow="How to use this site" title="A three-pass study loop" />
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="relative rounded-3xl border border-line bg-surface p-6">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="numeral text-2xl text-faint">{i + 1}</span>
            </div>
            <h3 className="mt-5 text-xl">{title}</h3>
            <p className={cn('mt-2 text-[0.95rem] text-muted')}>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function HomePage() {
  const progress = useProgress();
  return (
    <>
      <Hero />
      <FinalExamSection progress={progress} />
      <LectureDirectory progress={progress} />
      <StudyMethod />
    </>
  );
}
