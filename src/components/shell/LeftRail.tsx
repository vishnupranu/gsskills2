import { motion } from 'framer-motion';
import { useApp } from '../../state/store';
import { RAIL_NAV } from '../../data/nav';
import { COURSE_TYPES, toneVars } from '../../data/courseTypes';
import { COURSES } from '../../data/courses';
import { Icon } from '../icons';
import { Button, spring } from '../ui';
import { cn } from '../../lib/utils';


const TYPE_COUNT: Record<string, number> = COURSES.reduce<Record<string, number>>((acc, c) => {
  acc[c.type] = (acc[c.type] ?? 0) + 1;
  return acc;
}, {});

export function LeftRail() {
  const { view, navigate, typeFilter, selectType, saved, enrolled, certificates, account } = useApp();
  const badges: Record<string, number | undefined> = {
    learning: Object.values(enrolled).filter((e) => e.progress < 100).length || undefined,
    saved: saved.length || undefined,
    certificates: certificates.length || undefined,
  };

  return (
    <aside
      aria-label="Primary"
      className="hidden shrink-0 border-r border-line bg-surface/60 @tablet:flex @tablet:w-[80px] @laptop:w-[248px]"
    >
      <div className="scroll-pane no-scrollbar flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2 @laptop:p-3">
        <nav className="flex flex-col gap-1">
          {RAIL_NAV.map((item) => {
            const active = view === item.id;
            const showItem = !item.role || item.role === account?.role;
            if (!showItem) return null;
  
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                title={item.label}
                className={cn(
                  'relative flex w-full items-center rounded-xl font-medium transition-colors',
                  'flex-col gap-1 px-1 py-2 text-[10px] @laptop:flex-row @laptop:gap-3 @laptop:px-3 @laptop:py-2.5 @laptop:text-sm',
                  active ? 'text-ink' : 'text-ink-3 hover:bg-subtle hover:text-ink',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="rail-active"
                    className="absolute inset-0 rounded-xl bg-subtle ring-1 ring-line"
                    transition={spring}
                  />
                )}
                <Icon name={item.icon} filled={active} className="relative size-[22px]" />
                <span className="relative @laptop:hidden">{item.short}</span>
                <span className="relative hidden @laptop:inline">{item.label}</span>
                {badges[item.id] !== undefined && (
                  <span className="relative ml-auto hidden rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent @laptop:inline">
                    {badges[item.id]}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="my-2 h-px bg-line" />

        <div className="hidden @laptop:block">
          <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-ink-3 uppercase">Course types</p>
          <div className="flex flex-col gap-0.5">
            {COURSE_TYPES.map((t) => {
              const active = view === 'discover' && typeFilter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectType(t.id)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-left text-[13px] transition-colors',
                    active ? 'bg-subtle font-semibold text-ink' : 'text-ink-2 hover:bg-subtle/70',
                  )}
                >
                  <span style={toneVars(t.hue)} className="tone tone-dot size-2 shrink-0 rounded-full" />
                  <span className="truncate">{t.name}</span>
                  <span className="ml-auto text-[11px] text-ink-3">{TYPE_COUNT[t.id]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-auto hidden pt-4 @laptop:[@media(min-height:1000px)]:block">
          <div
            className="relative overflow-hidden rounded-2xl p-4 text-white"
            style={{ background: 'linear-gradient(135deg, #4c5bff, #8b5cf6)' }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -top-8 -right-8 size-28 rounded-full bg-white/20 blur-xl"
            />
            <p className="font-display text-sm font-bold">Learning is better together</p>
            <p className="mt-1 text-xs text-white/85">Send a course to a friend and study side by side.</p>
            <Button size="sm" variant="glass" icon="share" className="mt-3" onClick={() => navigate('share')}>
              Share a course
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
