import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../../state/store';
import { COURSE_BY_ID, FEATURED_ID, TRENDING_IDS } from '../../data/courses';
import { TYPE_MAP, toneVars } from '../../data/courseTypes';
import { CHANNEL_BY_ID } from '../../data/channels';
import { MESSAGE_SUGGESTIONS, buildShareUrl, composeShare, copyText } from '../../lib/share';
import { cn, compact, formatPrice } from '../../lib/utils';
import { BrandGlyph, Icon } from '../icons';
import { Button, ProgressRing } from '../ui';
import { CourseThumb } from '../course/CourseCover';
import type { ChannelId } from '../../types';

function ContinueCard() {
  const { enrolled, openCourse } = useApp();
  const course = useMemo(() => {
    const inProgress = Object.entries(enrolled)
      .filter(([, e]) => e.progress < 100)
      .sort((a, b) => b[1].enrolledAt - a[1].enrolledAt);
    return inProgress[0] ? COURSE_BY_ID[inProgress[0][0]] : null;
  }, [enrolled]);

  if (!course) return null;
  const e = enrolled[course.id];

  return (
    <section className="rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-line">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[11px] font-semibold tracking-wider text-ink-3 uppercase">Continue learning</h2>
        <Icon name="local_library" className="size-4 text-ink-3" />
      </div>
      <div className="flex items-center gap-3">
        <CourseThumb course={course} className="h-14 w-20 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm leading-snug font-semibold">{course.title}</p>
          <p className="mt-0.5 truncate text-xs text-ink-3">{e.lastLesson}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <ProgressRing value={e.progress} size={44} stroke={4}>
          <span className="text-[11px] font-bold tabular-nums">{e.progress}%</span>
        </ProgressRing>
        <Button size="sm" className="flex-1" icon="play_arrow" onClick={() => openCourse(course.id)}>
          Resume
        </Button>
      </div>
    </section>
  );
}

const QUICK: ChannelId[] = ['whatsapp', 'x', 'linkedin', 'facebook', 'telegram'];

function QuickShareCard() {
  const { lastCourseId, openShare, logShare, toast, user } = useApp();
  const course = COURSE_BY_ID[lastCourseId] ?? COURSE_BY_ID[FEATURED_ID];
  const type = TYPE_MAP[course.type];
  const composed = useMemo(
    () => composeShare({ kind: 'course', id: course.id }, { message: MESSAGE_SUGGESTIONS[0], sender: user.shareName }),
    [course.id, user.shareName],
  );

  const onShare = async (id: ChannelId) => {
    const ch = CHANNEL_BY_ID[id];
    if (ch.kind === 'copy-open') await copyText(composed.full);
    logShare({ kind: 'course', id: course.id }, id);
    toast(`Shared to ${ch.name}`, { detail: course.title, icon: 'share', tone: 'success' });
  };

  return (
    <section className="rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-line">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[11px] font-semibold tracking-wider text-ink-3 uppercase">Quick share</h2>
        <button
          type="button"
          onClick={() => openShare({ kind: 'course', id: course.id })}
          className="text-xs font-semibold text-accent hover:underline"
        >
          Customise
        </button>
      </div>
      <div className="flex items-center gap-3">
        <CourseThumb course={course} className="h-14 w-20 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm leading-snug font-semibold">{course.title}</p>
          <p className="mt-0.5 text-xs text-ink-3">
            {type.name} · {formatPrice(course.price)}
          </p>
        </div>
      </div>
      <div className="mt-3.5 flex items-center justify-between">
        {QUICK.map((id) => {
          const ch = CHANNEL_BY_ID[id];
          return (
            <motion.a
              key={id}
              href={buildShareUrl(id, composed) ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => void onShare(id)}
              aria-label={`Share to ${ch.name}`}
              title={ch.name}
              className="grid size-10 place-items-center rounded-full shadow-sm ring-1 ring-black/10"
              style={{ backgroundColor: ch.color, color: ch.ink }}
            >
              <BrandGlyph id={ch.brand!} className="size-5" />
            </motion.a>
          );
        })}
      </div>
      <Button
        variant="soft"
        size="sm"
        block
        icon="content_copy"
        className="mt-3"
        onClick={async () => {
          await copyText(composed.url);
          toast('Link copied', { detail: course.title, icon: 'link', tone: 'accent' });
        }}
      >
        Copy link
      </Button>
    </section>
  );
}

const WEEK = [
  { d: 'M', done: true },
  { d: 'T', done: true },
  { d: 'W', done: true },
  { d: 'T', done: true },
  { d: 'F', done: false },
  { d: 'S', done: false },
  { d: 'S', done: false },
];

function StreakCard() {
  return (
    <section className="rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-line">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[11px] font-semibold tracking-wider text-ink-3 uppercase">Weekly goal</h2>
        <span className="flex items-center gap-1 text-xs font-semibold text-warn">
          <Icon name="local_fire_department" filled className="size-4" />4 day streak
        </span>
      </div>
      <div className="flex items-center gap-3">
        <ProgressRing value={80} size={52} stroke={5}>
          <span className="text-xs font-bold tabular-nums">4/5</span>
        </ProgressRing>
        <p className="text-xs leading-relaxed text-ink-2">
          One more study day to hit your goal. <span className="font-semibold text-ink">18 min</span> left today.
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between">
        {WEEK.map((w, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <span
              className={cn(
                'grid size-7 place-items-center rounded-full text-[11px] font-semibold',
                w.done ? 'bg-accent text-accent-ink' : 'bg-subtle text-ink-3',
              )}
            >
              {w.done ? <Icon name="check" className="size-3.5" /> : w.d}
            </span>
            <span className="text-[10px] text-ink-3">{w.d}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function TrendingCard() {
  const { openCourse } = useApp();
  return (
    <section className="rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-line">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[11px] font-semibold tracking-wider text-ink-3 uppercase">Trending</h2>
        <Icon name="trending_up" className="size-4 text-ink-3" />
      </div>
      <ul className="divide-y divide-line">
        {TRENDING_IDS.map((id, i) => {
          const c = COURSE_BY_ID[id];
          const t = TYPE_MAP[c.type];
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => openCourse(id)}
                className="flex w-full items-center gap-3 py-2.5 text-left transition-colors hover:text-accent"
              >
                <span className="w-4 font-display text-sm font-extrabold text-ink-3">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold">{c.title}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-3">
                    <span style={toneVars(t.hue)} className="tone tone-dot size-1.5 rounded-full" />
                    {t.short} · {compact(c.learners)} learners
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function RightRail() {
  return (
    <aside aria-label="Your activity" className="hidden w-[300px] shrink-0 border-l border-line bg-surface/60 @desktop:flex">
      <div className="scroll-pane no-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <ContinueCard />
        <QuickShareCard />
        <StreakCard />
        <TrendingCard />
      </div>
    </aside>
  );
}
