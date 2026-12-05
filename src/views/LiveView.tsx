import { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../state/store';
import { LIVE_COURSES } from '../data/courses';
import { TYPE_MAP, toneVars } from '../data/courseTypes';
import { cn } from '../lib/utils';
import { Icon } from '../components/icons';
import { Avatar, Button, IconButton, TypeBadge, easeOutExpo } from '../components/ui';
import { CourseThumb } from '../components/course/CourseCover';

const FILTERS = [
  { id: 'all', label: 'All sessions' },
  { id: 'live', label: 'Live cohorts' },
  { id: 'workshop', label: 'Workshops' },
  { id: 'bootcamp', label: 'Bootcamps' },
] as const;

export function LiveView() {
  const { reminders, toggleReminder, openCourse, openShare, toast } = useApp();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');
  const list = LIVE_COURSES.filter((c) => filter === 'all' || c.type === filter).slice(0, 30);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-5 @phablet:px-6 @laptop:py-7">
      <header>
        <div className="flex items-center gap-2">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-75" />
            <span className="relative inline-flex size-2.5 rounded-full bg-danger" />
          </span>
          <span className="text-[11px] font-semibold tracking-wider text-danger uppercase">Live now</span>
        </div>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight">Live & upcoming</h1>
        <p className="mt-1 text-sm text-ink-3">
          Cohorts, workshops and bootcamps with real instructors and real deadlines.
        </p>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: easeOutExpo }}
        className="mt-4 flex flex-col gap-3 rounded-2xl bg-ink p-4 text-canvas @phablet:flex-row @phablet:items-center"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/12">
          <Icon name="videocam" className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">Open design critique — drop-in session</p>
          <p className="truncate text-xs opacity-70">Hosted by Kenji Takahashi · 48 people in the room</p>
        </div>
        <Button
          size="sm"
          variant="glass"
          icon="arrow_outward"
          onClick={() =>
            toast('You’re in the room', { detail: 'Open critique session', icon: 'videocam', tone: 'success' })
          }
        >
          Join
        </Button>
      </motion.div>

      <div className="no-scrollbar mt-5 mb-3 flex gap-1.5 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cn(
              'shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors',
              filter === f.id ? 'bg-ink text-canvas' : 'bg-surface text-ink-2 ring-1 ring-line hover:bg-subtle',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {list.map((c, i) => {
          const t = TYPE_MAP[c.type];
          const reminded = reminders.includes(c.id);
          const taken = ((c.seatsTotal ?? 1) - (c.seatsLeft ?? 0)) / (c.seatsTotal ?? 1);
          return (
            <motion.li
              key={c.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: i * 0.05, ease: easeOutExpo }}
              className="flex flex-col gap-3 rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-line @phablet:flex-row @phablet:items-center"
            >
              <div
                style={toneVars(t.hue)}
                className="tone tone-bg tone-fg flex w-14 shrink-0 flex-col items-center justify-center self-start rounded-2xl py-2 @phablet:self-stretch"
              >
                <span className="text-[10px] font-bold tracking-wider uppercase">{c.date!.month}</span>
                <span className="font-display text-xl leading-none font-extrabold">{c.date!.day}</span>
              </div>

              <button
                type="button"
                onClick={() => openCourse(c.id)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <CourseThumb course={c} className="hidden h-16 w-26 shrink-0 rounded-xl @phablet:block" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <TypeBadge type={t} size="xs" />
                    <span className="truncate text-[11px] text-ink-3">{c.date!.time}</span>
                  </div>
                  <p className="mt-1 line-clamp-1 font-display text-[15px] font-bold">{c.title}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <Avatar name={c.instructor.name} hue={c.instructor.hue} size="xs" />
                    <span className="truncate text-xs text-ink-3">{c.instructor.name}</span>
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-2.5 @phablet:w-60">
                <div className="min-w-0 flex-1">
                  <div
                    style={toneVars(t.hue)}
                    className="tone h-1.5 w-full overflow-hidden rounded-full bg-inset"
                  >
                    <motion.div
                      className="tone-dot h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${taken * 100}%` }}
                      transition={{ duration: 0.9, ease: easeOutExpo }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-ink-3">
                    <span className="font-semibold text-ink">{c.seatsLeft}</span> of {c.seatsTotal} seats left
                  </p>
                </div>
                <IconButton
                  icon="notifications"
                  label={reminded ? 'Remove reminder' : 'Remind me'}
                  active={reminded}
                  size="sm"
                  onClick={() => toggleReminder(c.id)}
                />
                <IconButton
                  icon="share"
                  label={`Share ${c.title}`}
                  variant="soft"
                  size="sm"
                  onClick={() => openShare({ kind: 'course', id: c.id })}
                />
              </div>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
