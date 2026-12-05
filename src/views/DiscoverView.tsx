import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../state/store';
import type { CourseTypeDef, CourseTypeId, SortId } from '../types';
import { COURSES, COURSE_BY_ID, FEATURED_ID } from '../data/courses';
import { COURSE_TYPES, TYPE_MAP, toneVars } from '../data/courseTypes';
import { SORT_OPTIONS, searchCourses, sortCourses } from '../lib/filter';
import { cn, compact } from '../lib/utils';
import { Icon } from '../components/icons';
import type { IconName } from '../components/icons';
import { Button, EmptyState, easeOutExpo, spring, springSoft } from '../components/ui';
import { CourseCard, CourseCardSkeleton } from '../components/course/CourseCard';
import { CourseCover } from '../components/course/CourseCover';

/* ------------------------------------------------------------------ hero */
function HeroBanner() {
  const { openCourse, openShare } = useApp();
  const course = COURSE_BY_ID[FEATURED_ID];

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: easeOutExpo }}
      className="group relative overflow-hidden rounded-[28px] text-white shadow-hover"
      style={{ background: 'linear-gradient(120deg, #171a44 0%, #3a3fb8 46%, #7c4dff 100%)' }}
    >
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1200 420"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="hero-glow" cx=".78" cy=".18" r=".8">
            <stop offset="0" stopColor="#fff" stopOpacity=".3" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="420" fill="url(#hero-glow)" />
        <circle cx="1040" cy="70" r="200" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="1.5" />
        <circle cx="1040" cy="70" r="135" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="1.5" />
        <path
          d="M-40 370C200 270 420 430 700 310S1100 230 1260 330"
          fill="none"
          stroke="#fff"
          strokeOpacity=".16"
          strokeWidth="2"
        />
      </svg>

      <div className="relative flex flex-col gap-6 p-5 @tablet:flex-row @tablet:items-center @tablet:p-8 @laptop:p-10">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ring-white/25 backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-[#ff5d6c]" />
              Featured live cohort
            </span>
            <span className="text-xs text-white/75">
              Starts {course.date?.month} {course.date?.day} · {course.seatsLeft} seats left
            </span>
          </div>
          <h1 className="mt-3 font-display text-2xl leading-[1.12] font-extrabold tracking-tight @phablet:text-3xl @laptop:text-4xl">
            {course.title}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80 @laptop:text-[15px]">
            {course.description}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/80">
            <span className="flex items-center gap-1 font-semibold text-white">
              <Icon name="star" filled className="size-4 text-[#ffd166]" />
              {course.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <Icon name="schedule" className="size-4" />
              {course.duration}
            </span>
            <span className="flex items-center gap-1">
              <Icon name="group" className="size-4" />
              {compact(course.learners)} learners
            </span>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Button variant="glass" size="lg" iconRight="arrow_forward" onClick={() => openCourse(course.id)}>
              View course
            </Button>
            <Button
              variant="glass"
              size="lg"
              icon="share"
              onClick={() => openShare({ kind: 'course', id: course.id })}
            >
              Share
            </Button>
          </div>
        </div>

        <div className="relative w-full shrink-0 @tablet:w-[290px] @laptop:w-[350px]">
          <motion.button
            type="button"
            onClick={() => openCourse(course.id)}
            whileHover={{ scale: 1.03, rotate: -1 }}
            transition={springSoft}
            aria-label={`Open ${course.title}`}
            className="relative block aspect-[16/10] w-full overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgba(0,0,0,.6)] ring-1 ring-white/30"
          >
            <CourseCover course={course} className="absolute inset-0" />
            <span className="sheen absolute inset-0" />
          </motion.button>
          <div className="pointer-events-none absolute -top-3 -right-2 hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 shadow-lg @phablet:flex animate-[float-slow_6s_ease-in-out_infinite]">
            <Icon name="live_tv" className="size-4 text-[#ef3b4f]" />
            Tue & Thu · 6 PM
          </div>
          <div className="pointer-events-none absolute -bottom-3 -left-3 hidden items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 shadow-lg @phablet:flex animate-[float-slow-rev_7s_ease-in-out_infinite]">
            <span className="flex -space-x-1.5">
              {['A', 'M', 'J'].map((i, n) => (
                <span
                  key={i}
                  className="grid size-5 place-items-center overflow-hidden rounded-full text-[9px] leading-none font-bold text-white ring-2 ring-white"
                  style={{ background: ['#4c5bff', '#ef3b4f', '#0e9f8e'][n] }}
                >
                  {i}
                </span>
              ))}
            </span>
            +{compact(course.learners)} enrolled
          </div>
        </div>
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ type chips */
const TYPE_COUNT: Record<string, number> = COURSES.reduce<Record<string, number>>((acc, c) => {
  acc[c.type] = (acc[c.type] ?? 0) + 1;
  return acc;
}, {});

function TypeChip({
  type,
  active,
  onClick,
}: {
  type?: CourseTypeDef;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      data-active={active}
      aria-pressed={active}
      style={type ? toneVars(type.hue) : undefined}
      className={cn(
        'tone flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors',
        active ? 'tone-solid shadow-sm' : 'bg-surface text-ink-2 ring-1 ring-line hover:bg-subtle hover:text-ink',
      )}
    >
      <Icon name={type ? type.icon : 'apps'} className="size-[17px]" />
      {type ? type.short : 'All types'}
      <span className={cn('text-[11px] font-normal', active ? 'opacity-80' : 'text-ink-3')}>
        {type ? TYPE_COUNT[type.id] : COURSES.length}
      </span>
    </motion.button>
  );
}

function useOutside(ref: React.RefObject<HTMLElement | null>, onOutside: () => void) {
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onOutside();
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [ref, onOutside]);
}

function SortMenu() {
  const { sort, setSort } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false));
  const current = SORT_OPTIONS.find((o) => o.value === sort)!;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-9 items-center gap-1.5 rounded-full bg-surface px-3 text-[13px] font-semibold text-ink-2 ring-1 ring-line transition-colors hover:bg-subtle hover:text-ink"
      >
        <Icon name="swap_vert" className="size-4" />
        <span className="hidden @phablet:inline">
          <span className="hidden @desktop:inline">Sort: </span>
          {current.label}
        </span>
        <Icon name="keyboard_arrow_down" className={cn('size-4 transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full right-0 z-30 mt-2 w-56 overflow-hidden rounded-2xl bg-surface p-1.5 shadow-pop ring-1 ring-line"
          >
            {SORT_OPTIONS.map((o) => (
              <li key={o.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={sort === o.value}
                  onClick={() => {
                    setSort(o.value as SortId);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[13px] transition-colors',
                    sort === o.value ? 'bg-accent-soft font-semibold text-accent' : 'text-ink-2 hover:bg-subtle',
                  )}
                >
                  {o.label}
                  <Icon name="check" className={cn('ml-auto size-4', sort === o.value ? 'opacity-100' : 'opacity-0')} />
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

const LAYOUT_OPTIONS: { value: 'grid' | 'list'; icon: IconName; label: string }[] = [
  { value: 'grid', icon: 'grid_view', label: 'Grid view' },
  { value: 'list', icon: 'view_agenda', label: 'List view' },
];

export function LayoutToggle() {
  const { layout, setLayout } = useApp();
  return (
    <div className="flex h-9 items-center rounded-full bg-surface p-0.5 ring-1 ring-line">
      {LAYOUT_OPTIONS.map((o) => {
        const active = layout === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => setLayout(o.value)}
            aria-label={o.label}
            aria-pressed={active}
            className={cn(
              'relative grid size-8 place-items-center rounded-full transition-colors',
              active ? 'text-ink' : 'text-ink-3 hover:text-ink',
            )}
          >
            {active && (
              <motion.span layoutId="layout-pill" className="absolute inset-0 rounded-full bg-subtle" transition={spring} />
            )}
            <Icon name={o.icon} className="relative size-[18px]" />
          </button>
        );
      })}
    </div>
  );
}

/** Sticky bar: course-type chips + sort + layout. Stays pinned under the top bar while the grid scrolls. */
function TypeBar() {
  const { typeFilter, selectType } = useApp();
  const barRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  const activeType = typeFilter === 'all' ? null : TYPE_MAP[typeFilter];

  useEffect(() => {
    const bar = barRef.current;
    const scroller = bar?.closest('main');
    if (!bar || !scroller) return;
    const onScroll = () => {
      setStuck(bar.getBoundingClientRect().top - scroller.getBoundingClientRect().top <= 1);
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    el?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [typeFilter]);

  return (
    <div
      ref={barRef}
      className={cn(
        'sticky top-0 z-20 -mx-4 mt-4 px-4 py-3 transition-colors @phablet:-mx-6 @phablet:px-6',
        stuck && 'glass-canvas border-b border-line',
      )}
    >
      <div className="flex items-center gap-2">
        <div ref={scrollerRef} className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
          <TypeChip active={typeFilter === 'all'} onClick={() => selectType('all')} />
          {COURSE_TYPES.map((t) => (
            <TypeChip
              key={t.id}
              type={t}
              active={typeFilter === (t.id as CourseTypeId)}
              onClick={() => selectType(t.id)}
            />
          ))}
        </div>
        <div className="hidden shrink-0 items-center gap-2 @tablet:flex">
          <SortMenu />
          <LayoutToggle />
        </div>
      </div>

      <AnimatePresence initial={false}>
        {activeType && (
          <motion.div
            key={activeType.id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div
              style={toneVars(activeType.hue)}
              className="tone tone-bg tone-fg tone-ring mt-2.5 flex items-center gap-3 rounded-2xl px-3.5 py-2.5"
            >
              <Icon name={activeType.icon} className="size-5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">
                  {activeType.name}
                  <span className="font-normal opacity-75"> · {activeType.format}</span>
                </p>
                <p className="text-xs opacity-85">{activeType.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => selectType('all')}
                className="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              >
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ view */
const PAGE = 24;

export function DiscoverView() {
  const { typeFilter, selectType, query, setQuery, sort, layout } = useApp();
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(PAGE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 600);
    return () => window.clearTimeout(t);
  }, []);

  const list = useMemo(() => {
    const base = query.trim() ? searchCourses(query) : COURSES;
    const typed = typeFilter === 'all' ? base : base.filter((c) => c.type === typeFilter);
    return sortCourses(typed, sort);
  }, [query, typeFilter, sort]);

  // reset paging whenever the result set changes
  useEffect(() => setVisible(PAGE), [query, typeFilter, sort]);

  // infinite scroll: load the next page when the sentinel enters the scroll pane
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || loading) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setVisible((v) => Math.min(v + PAGE, list.length));
      },
      { root: el.closest('main'), rootMargin: '600px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [list.length, loading, visible]);

  const shown = list.slice(0, visible);

  const heading = typeFilter === 'all' ? 'All courses' : TYPE_MAP[typeFilter].name;

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 pt-4 pb-12 @phablet:px-6 @laptop:pt-6">
      {!query.trim() && <HeroBanner />}

      <TypeBar />

      <section className="mt-4" aria-live="polite">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-2">
            <h2 className="truncate font-display text-lg font-extrabold">{heading}</h2>
            <span className="shrink-0 text-xs text-ink-3">
              {list.length.toLocaleString('en-US')} {list.length === 1 ? 'course' : 'courses'}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2 @tablet:hidden">
            <SortMenu />
            <LayoutToggle />
          </div>
        </div>

        {loading ? (
          <div
            className={cn(
              'grid gap-4',
              layout === 'grid'
                ? 'grid-cols-1 @phablet:grid-cols-2 @min-[1180px]:grid-cols-3 @min-[1720px]:grid-cols-4'
                : 'max-w-3xl grid-cols-1',
            )}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <CourseCardSkeleton key={i} layout={layout} />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon="search"
            title="No courses found"
            description="Try another search term, or clear the filters to see the full catalogue."
            action={
              <Button
                variant="primary"
                icon="close"
                onClick={() => {
                  setQuery('');
                  selectType('all');
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <div
            className={cn(
              'grid gap-4',
              layout === 'grid'
                ? 'grid-cols-1 @phablet:grid-cols-2 @min-[1180px]:grid-cols-3 @min-[1720px]:grid-cols-4'
                : 'max-w-3xl grid-cols-1',
            )}
          >
            <AnimatePresence mode="popLayout">
              {shown.map((c, i) => (
                <CourseCard key={c.id} course={c} index={i} layout={layout} query={query} />
              ))}
            </AnimatePresence>
          </div>
        )}

        {!loading && list.length > 0 && (
          <div ref={sentinelRef} className="mt-6 flex flex-col items-center gap-3">
            <div className="h-1 w-48 overflow-hidden rounded-full bg-inset">
              <motion.div
                className="h-full rounded-full bg-accent"
                animate={{ width: `${(shown.length / list.length) * 100}%` }}
                transition={{ duration: 0.5, ease: easeOutExpo }}
              />
            </div>
            <p className="text-xs text-ink-3">
              Showing {shown.length.toLocaleString('en-US')} of {list.length.toLocaleString('en-US')} courses
            </p>
            {shown.length < list.length && (
              <Button
                variant="soft"
                size="sm"
                icon="keyboard_arrow_down"
                onClick={() => setVisible((v) => Math.min(v + PAGE, list.length))}
              >
                Load more
              </Button>
            )}
          </div>
        )}
      </section>

      <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-3 @phablet:flex-row">
        <p>© 2026 GS Academy · Every course type, one place.</p>
        <p className="flex items-center gap-1.5">
          <Icon name="verified" filled className="size-4 text-accent" />
          Share any course to WhatsApp and 20+ networks
        </p>
      </footer>
    </div>
  );
}
