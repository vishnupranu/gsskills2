import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../state/store';
import { COURSE_BY_ID } from '../data/courses';
import { TYPE_MAP } from '../data/courseTypes';
import { cn } from '../lib/utils';
import { Icon } from '../components/icons';
import type { IconName } from '../components/icons';
import { Button, Counter, EmptyState, IconButton, ProgressBar, TypeBadge, easeOutExpo, spring } from '../components/ui';
import { CourseThumb } from '../components/course/CourseCover';

function StatTile({ icon, label, value }: { icon: IconName; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-line">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
        <Icon name={icon} className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="font-display text-lg leading-tight font-extrabold">{value}</p>
        <p className="truncate text-xs text-ink-3">{label}</p>
      </div>
    </div>
  );
}

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'progress', label: 'In progress' },
  { id: 'done', label: 'Completed' },
] as const;

export function LearningView() {
  const { enrolled, openCourse, openShare, navigate } = useApp();
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('all');

  const items = useMemo(
    () =>
      Object.entries(enrolled)
        .map(([id, e]) => ({ course: COURSE_BY_ID[id], e }))
        .filter((x) => !!x.course)
        .sort((a, b) => b.e.enrolledAt - a.e.enrolledAt),
    [enrolled],
  );
  const filtered = items.filter((x) =>
    tab === 'all' ? true : tab === 'progress' ? x.e.progress < 100 : x.e.progress >= 100,
  );
  const inProgress = items.filter((x) => x.e.progress < 100).length;
  const completed = items.length - inProgress;
  const hours = items.reduce((s, x) => s + (x.course.hours * x.e.progress) / 100, 0);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-5 @phablet:px-6 @laptop:py-7">
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight">My learning</h1>
        <p className="mt-1 text-sm text-ink-3">Pick up right where you left off.</p>
      </header>

      <div className="mt-4 grid grid-cols-1 gap-3 @phablet:grid-cols-3">
        <StatTile icon="play_circle" label="Courses in progress" value={<Counter value={inProgress} />} />
        <StatTile
          icon="schedule"
          label="Time learned"
          value={
            <>
              <Counter value={hours} format={(n) => n.toFixed(1)} />
              <span className="text-sm font-bold">h</span>
            </>
          }
        />
        <StatTile icon="workspace_premium" label="Completed" value={<Counter value={completed} />} />
      </div>

      <div className="mt-5 mb-3 flex items-center justify-between">
        <div className="flex gap-1 rounded-full bg-subtle p-1">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  'relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                  active ? 'text-ink' : 'text-ink-3 hover:text-ink',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="learn-tab"
                    className="absolute inset-0 rounded-full bg-surface shadow-sm ring-1 ring-line"
                    transition={spring}
                  />
                )}
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </div>
        <span className="text-xs text-ink-3">{filtered.length} courses</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="local_library"
          title="Nothing here yet"
          description="Enrol in a course and it will show up here with your progress."
          action={
            <Button variant="primary" icon="explore" onClick={() => navigate('discover')}>
              Explore courses
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map(({ course, e }, i) => (
            <motion.li
              key={course.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: i * 0.04, ease: easeOutExpo }}
              className="flex flex-col gap-3 rounded-2xl bg-surface p-3 shadow-card ring-1 ring-line @phablet:flex-row @phablet:items-center @phablet:p-4"
            >
              <button
                type="button"
                onClick={() => openCourse(course.id)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <CourseThumb course={course} className="h-18 w-28 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <TypeBadge type={TYPE_MAP[course.type]} size="xs" />
                  <p className="mt-1 line-clamp-1 font-display text-sm font-bold @phablet:text-[15px]">{course.title}</p>
                  <p className="mt-0.5 truncate text-xs text-ink-3">
                    {e.progress >= 100 ? 'Completed' : `Next: ${e.lastLesson}`}
                  </p>
                </div>
              </button>
              <div className="flex items-center gap-2.5 @phablet:w-64">
                <div className="min-w-0 flex-1">
                  <ProgressBar value={e.progress} tone={e.progress >= 100 ? 'success' : 'accent'} />
                  <p className="mt-1 text-[11px] text-ink-3">{e.progress}% complete</p>
                </div>
                <IconButton
                  icon="share"
                  label={`Share ${course.title}`}
                  variant="soft"
                  size="sm"
                  onClick={() => openShare({ kind: 'course', id: course.id })}
                />
                <Button
                  size="sm"
                  variant={e.progress >= 100 ? 'soft' : 'primary'}
                  icon={e.progress >= 100 ? 'repeat' : 'play_arrow'}
                  onClick={() => openCourse(course.id)}
                >
                  {e.progress >= 100 ? 'Review' : 'Continue'}
                </Button>
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
