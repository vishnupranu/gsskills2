import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../state/store';
import { Icon, Logo } from '../icons';
import type { IconName } from '../icons';
import { Avatar, Button, IconButton, Segmented, TypeBadge, springPop } from '../ui';
import { CourseThumb, Highlight } from '../course/CourseCover';
import { searchCourses } from '../../lib/filter';
import { COURSES } from '../../data/courses';
import { TYPE_MAP } from '../../data/courseTypes';
import { POPULAR_SEARCHES } from '../../data/nav';
import type { DeviceMode } from '../../types';
import { cn } from '../../lib/utils';
import { BRAND } from '../../config/brand';

const DEVICE_OPTIONS: { value: DeviceMode; label: string; icon: IconName }[] = [
  { value: 'web', label: 'Web', icon: 'desktop_windows' },
  { value: 'tablet', label: 'Tablet', icon: 'tablet_mac' },
  { value: 'mobile', label: 'Mobile', icon: 'phone' },
];

const NOTIFICATIONS: { icon: IconName; title: string; detail: string; time: string; tone: string }[] = [
  {
    icon: 'live_tv',
    title: 'Designing Design Systems starts soon',
    detail: 'Live cohort · 8 seats left',
    time: '2h ago',
    tone: 'bg-danger-soft text-danger',
  },
  {
    icon: 'workspace_premium',
    title: 'Your SQL certificate is ready',
    detail: 'Share it to LinkedIn or WhatsApp',
    time: '1d ago',
    tone: 'bg-accent-soft text-accent',
  },
  {
    icon: 'stars',
    title: 'New masterclass from Sofia Morales',
    detail: 'The Creative Process of Iconic Brands',
    time: '3d ago',
    tone: 'bg-success-soft text-success',
  },
];

function SearchBox() {
  const { query, setQuery, navigate, openCourse } = useApp();
  const [focused, setFocused] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const results = useMemo(() => searchCourses(query).slice(0, 6), [query]);
  const open = focused && query.trim().length > 0;

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setFocused(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  return (
    <div ref={wrapRef} className="relative w-full">
      <label className="relative flex h-10 w-full items-center gap-2 rounded-full bg-subtle px-3.5 ring-1 ring-transparent transition focus-within:bg-surface focus-within:ring-accent/50 focus-within:shadow-[0_0_0_4px_var(--accent-soft)]">
        <Icon name="search" className="size-5 text-ink-3" />
        <input
          id="global-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setFocused(false);
              navigate('discover');
            }
            if (e.key === 'Escape') {
              (e.target as HTMLInputElement).blur();
              setFocused(false);
            }
          }}
          placeholder="Search courses, instructors, topics…"
          autoComplete="off"
          className="h-full w-full bg-transparent text-sm outline-none placeholder:text-ink-3"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="grid size-6 place-items-center rounded-full hover:bg-inset"
          >
            <Icon name="close" className="size-4 text-ink-3" />
          </button>
        ) : (
          <kbd className="hidden rounded-md border border-line-strong bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-ink-3 @laptop:inline-block">
            ⌘K
          </kbd>
        )}
      </label>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl bg-surface shadow-pop ring-1 ring-line"
          >
            {results.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-ink-3">No courses match “{query}”</div>
            ) : (
              <ul className="divide-y divide-line">
                {results.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setFocused(false);
                        openCourse(c.id);
                      }}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-subtle"
                    >
                      <CourseThumb course={c} className="h-10 w-16 shrink-0 rounded-lg" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          <Highlight text={c.title} q={query} />
                        </p>
                        <p className="truncate text-xs text-ink-3">
                          {c.instructor.name} · {c.duration}
                        </p>
                      </div>
                      <TypeBadge type={TYPE_MAP[c.type]} size="xs" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={() => {
                setFocused(false);
                navigate('discover');
              }}
              className="flex w-full items-center justify-center gap-1.5 border-t border-line bg-subtle/60 py-2.5 text-xs font-semibold text-accent transition-colors hover:bg-subtle"
            >
              View all results
              <Icon name="arrow_forward" className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NotificationsPopover({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.97 }}
          transition={{ duration: 0.18 }}
          className="absolute top-full right-0 z-50 mt-2 w-[min(340px,calc(100vw-1.5rem))] origin-top-right overflow-hidden rounded-2xl bg-surface shadow-pop ring-1 ring-line"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="font-display text-sm font-bold">Notifications</p>
            <span className="rounded-full bg-subtle px-2 py-0.5 text-[11px] font-semibold text-ink-3">3 new</span>
          </div>
          <ul className="divide-y divide-line">
            {NOTIFICATIONS.map((n, i) => (
              <motion.li
                key={n.title}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 + i * 0.05 }}
                className="flex items-start gap-3 px-4 py-3"
              >
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', n.tone)}>
                  <Icon name={n.icon} className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-snug font-semibold">{n.title}</p>
                  <p className="truncate text-xs text-ink-3">{n.detail}</p>
                </div>
                <span className="shrink-0 text-[11px] text-ink-3">{n.time}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function TopBar() {
  const {
    theme,
    toggleTheme,
    device,
    setDevice,
    openShare,
    lastCourseId,
    navigate,
    setSearchOpen,
    notifRead,
    markNotificationsRead,
    user,
    account,
    setAuthOpen,
  } = useApp();
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="glass relative z-30 flex h-14 shrink-0 items-center gap-2 border-b border-line px-3 @phablet:px-4 @tablet:h-16 @laptop:px-5">
      <button
        type="button"
        onClick={() => navigate('discover')}
        className="flex shrink-0 items-center gap-2.5 rounded-xl pr-1"
        aria-label="GS Academy home"
      >
        <Logo className="size-9 @tablet:size-10" />
        <span className="font-display text-[17px] font-extrabold tracking-tight @tablet:text-lg">{BRAND.name}</span>
      </button>

      <div className="mx-auto hidden w-full max-w-xl @tablet:block">
        <SearchBox />
      </div>

      <div className="ml-auto flex items-center gap-0.5 @phablet:gap-1.5">
        <IconButton
          icon="search"
          label="Search courses"
          variant="ghost"
          className="@tablet:hidden"
          onClick={() => setSearchOpen(true)}
        />

        <div className="hidden @laptop:block">
          <Segmented options={DEVICE_OPTIONS} value={device} onChange={setDevice} layoutId="device-seg" />
        </div>

        <IconButton
          icon={theme === 'dark' ? 'light_mode' : 'dark_mode'}
          label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          variant="ghost"
          onClick={toggleTheme}
          className="overflow-hidden"
        >
          <motion.span
            key={theme}
            initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            transition={springPop}
            className="grid place-items-center"
          >
            <Icon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} className="size-5" />
          </motion.span>
        </IconButton>

        <div className="relative">
          <IconButton
            icon="notifications"
            label="Notifications"
            variant="ghost"
            onClick={() => {
              setNotifOpen((o) => !o);
              markNotificationsRead();
            }}
          />
          {!notifRead && (
            <span className="pointer-events-none absolute top-2 right-2 size-2 rounded-full bg-danger ring-2 ring-surface" />
          )}
          <NotificationsPopover open={notifOpen} onClose={() => setNotifOpen(false)} />
        </div>

        <Button
          variant="primary"
          size="sm"
          icon="share"
          className="hidden @tablet:inline-flex"
          onClick={() => openShare({ kind: 'course', id: lastCourseId })}
        >
          Share
        </Button>

        {account ? (
          <button
            type="button"
            onClick={() => navigate('profile')}
            aria-label="Your profile"
            className="ml-1 rounded-full transition-transform active:scale-95"
          >
            <Avatar name={user.name} hue="#4c5bff" size="md" />
          </button>
        ) : (
          <Button size="sm" variant="ink" icon="person" className="ml-1" aria-label="Sign in" onClick={() => setAuthOpen(true)}>
            <span className="hidden @phablet:inline">Sign in</span>
          </Button>
        )}
      </div>
    </header>
  );
}

/** Full-screen search for phones. */
export function SearchOverlay() {
  const { searchOpen, setSearchOpen, query, setQuery, openCourse, navigate } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    if (query.trim()) return searchCourses(query);
    return COURSES.slice().sort((a, b) => b.learners - a.learners);
  }, [query]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          className="pointer-events-auto absolute inset-0 z-[60] flex flex-col bg-canvas"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex shrink-0 items-center gap-1.5 border-b border-line px-2 py-2">
            <IconButton icon="arrow_back" label="Close search" variant="ghost" onClick={() => setSearchOpen(false)} />
            <label className="flex h-10 flex-1 items-center gap-2 rounded-full bg-subtle px-3.5 ring-1 ring-transparent focus-within:bg-surface focus-within:ring-accent/50">
              <Icon name="search" className="size-5 text-ink-3" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSearchOpen(false);
                    navigate('discover');
                  }
                }}
                placeholder="Search courses, instructors, topics…"
                autoComplete="off"
                className="h-full w-full bg-transparent text-sm outline-none placeholder:text-ink-3"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="grid size-6 place-items-center rounded-full hover:bg-inset"
                >
                  <Icon name="close" className="size-4 text-ink-3" />
                </button>
              )}
            </label>
          </div>

          <div className="scroll-pane min-h-0 flex-1 overflow-y-auto p-4">
            {!query.trim() && (
              <>
                <p className="mb-2 text-[11px] font-semibold tracking-wider text-ink-3 uppercase">Popular searches</p>
                <div className="mb-5 flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setQuery(s)}
                      className="rounded-full bg-subtle px-3 py-1.5 text-xs font-semibold text-ink-2 transition-colors hover:bg-inset hover:text-ink"
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <p className="mb-2 text-[11px] font-semibold tracking-wider text-ink-3 uppercase">Most popular</p>
              </>
            )}

            {results.length === 0 ? (
              <p className="py-12 text-center text-sm text-ink-3">No courses match “{query}”</p>
            ) : (
              <ul className="space-y-1">
                {results.slice(0, 12).map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        openCourse(c.id);
                      }}
                      className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-subtle"
                    >
                      <CourseThumb course={c} className="h-12 w-20 shrink-0 rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          <Highlight text={c.title} q={query} />
                        </p>
                        <p className="truncate text-xs text-ink-3">
                          {c.instructor.name} · {c.duration}
                        </p>
                      </div>
                      <TypeBadge type={TYPE_MAP[c.type]} size="xs" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {query.trim() && results.length > 0 && (
              <Button
                block
                variant="soft"
                className="mt-4"
                iconRight="arrow_forward"
                onClick={() => {
                  setSearchOpen(false);
                  navigate('discover');
                }}
              >
                View all results
              </Button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
