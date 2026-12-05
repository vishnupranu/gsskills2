import { motion } from 'framer-motion';
import { useApp } from '../state/store';
import type { DeviceMode } from '../types';
import { COURSE_BY_ID } from '../data/courses';
import { cn } from '../lib/utils';
import { Icon } from '../components/icons';
import type { IconName } from '../components/icons';
import { Avatar, Button, Counter, Segmented, Switch, easeOutExpo } from '../components/ui';

const WEEK = [
  { d: 'Mon', m: 35 },
  { d: 'Tue', m: 50 },
  { d: 'Wed', m: 20 },
  { d: 'Thu', m: 65 },
  { d: 'Fri', m: 40 },
  { d: 'Sat', m: 70 },
  { d: 'Sun', m: 25 },
];
const TODAY = 4;
const MAX = Math.max(...WEEK.map((w) => w.m));

const THEME_OPTIONS: { value: 'light' | 'dark'; label: string; icon: IconName }[] = [
  { value: 'light', label: 'Light', icon: 'light_mode' },
  { value: 'dark', label: 'Dark', icon: 'dark_mode' },
];
const DEVICE_OPTIONS: { value: DeviceMode; label: string; icon: IconName }[] = [
  { value: 'web', label: 'Web', icon: 'desktop_windows' },
  { value: 'tablet', label: 'Tablet', icon: 'tablet_mac' },
  { value: 'mobile', label: 'Mobile', icon: 'phone' },
];

export function ProfileView() {
  const {
    user,
    enrolled,
    certificates,
    saved,
    history,
    theme,
    setTheme,
    reduceMotion,
    setReduceMotion,
    device,
    setDevice,
    resetAll,
    account,
    signOut,
    setAuthOpen,
    orders,
    navigate,
  } = useApp();

  const enrolledCount = Object.keys(enrolled).length;
  const completed = Object.values(enrolled).filter((e) => e.progress >= 100).length;
  const hours = Object.entries(enrolled).reduce(
    (s, [id, e]) => s + ((COURSE_BY_ID[id]?.hours ?? 0) * e.progress) / 100,
    0,
  );
  const stats = [
    { icon: 'local_library' as IconName, label: 'Enrolled', value: enrolledCount },
    { icon: 'schedule' as IconName, label: 'Hours learned', value: Math.round(hours) },
    { icon: 'workspace_premium' as IconName, label: 'Certificates', value: certificates.length },
    { icon: 'share' as IconName, label: 'Courses shared', value: history.length },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-5 @phablet:px-6 @laptop:py-7">
      <header className="flex items-center gap-4">
        <Avatar name={user.name} hue="#4c5bff" size="xl" />
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-extrabold tracking-tight">{user.name}</h1>
          <p className="truncate text-sm text-ink-3">
            {user.title} · {user.handle}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-ink-3">
            <Icon name="local_fire_department" filled className="size-3.5 text-warn" />4 day streak · {saved.length}{' '}
            saved courses
          </p>
        </div>
      </header>

      <section className="mt-5 flex flex-col gap-3 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line @phablet:flex-row @phablet:items-center">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
          <Icon name={account ? 'verified' : 'person'} filled={!!account} className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">
            {account ? `${account.name} · ${account.role === 'admin' ? 'Team admin' : account.role === 'instructor' ? 'Instructor' : 'Learner'}` : 'You’re not signed in'}
          </p>
          <p className="truncate text-xs text-ink-3">
            {account
              ? `${account.email || 'Guest session'} · ${orders.length} ${orders.length === 1 ? 'purchase' : 'purchases'} · via ${account.provider}`
              : 'Sign in to sync progress, purchases and certificates across devices.'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="soft" icon="palette" onClick={() => navigate('design')}>
            Design system
          </Button>
          {account ? (
            <Button size="sm" variant="danger" icon="logout" onClick={signOut}>
              Sign out
            </Button>
          ) : (
            <Button size="sm" icon="person" onClick={() => setAuthOpen(true)}>
              Sign in
            </Button>
          )}
        </div>
      </section>

      {orders.length > 0 && (
        <section className="mt-5 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
          <h2 className="mb-3 font-display text-base font-bold">Purchases</h2>
          <ul className="divide-y divide-line">
            {orders.slice(0, 6).map((o) => (
              <li key={o.id} className="flex items-center gap-3 py-2.5 text-sm">
                <Icon name="payments" className="size-5 text-ink-3" />
                <span className="min-w-0 flex-1 truncate font-medium">{COURSE_BY_ID[o.courseId]?.title ?? o.courseId}</span>
                <span className="hidden text-xs text-ink-3 @phablet:inline">{o.method === 'paypal' ? 'PayPal' : 'Demo'} · {o.id}</span>
                <span className="font-semibold">${o.amount.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3 @tablet:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: i * 0.05, ease: easeOutExpo }}
            className="rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-line"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent">
              <Icon name={s.icon} className="size-[18px]" />
            </span>
            <p className="mt-2 font-display text-2xl leading-none font-extrabold">
              <Counter value={s.value} />
            </p>
            <p className="mt-1 text-xs text-ink-3">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <section className="mt-5 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-base font-bold">This week</h2>
          <span className="text-xs text-ink-3">5h 05m · {completed} courses completed</span>
        </div>
        <div className="flex h-36 items-end justify-between gap-2">
          {WEEK.map((w, i) => (
            <div key={w.d} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-[10px] font-semibold text-ink-3">{w.m}m</span>
              <motion.div
                className={cn('w-full max-w-9 rounded-t-xl rounded-b-md', i === TODAY ? 'bg-accent' : 'bg-inset')}
                initial={{ height: 0 }}
                animate={{ height: `${(w.m / MAX) * 100}%` }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.06, ease: easeOutExpo }}
              />
              <span className={cn('text-[11px]', i === TODAY ? 'font-bold text-ink' : 'text-ink-3')}>{w.d}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
        <h2 className="mb-2 font-display text-base font-bold">Settings</h2>
        <div className="divide-y divide-line">
          <div className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="text-sm font-semibold">Appearance</p>
              <p className="text-xs text-ink-3">Light or dark theme</p>
            </div>
            <Segmented options={THEME_OPTIONS} value={theme} onChange={setTheme} layoutId="theme-seg" />
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="text-sm font-semibold">Reduce motion</p>
              <p className="text-xs text-ink-3">Tone down animations and transitions</p>
            </div>
            <Switch checked={reduceMotion} onChange={setReduceMotion} label="Reduce motion" />
          </div>
          <div className="hidden items-center justify-between gap-4 py-3 @tablet:flex">
            <div>
              <p className="text-sm font-semibold">Device preview</p>
              <p className="text-xs text-ink-3">See the mobile and tablet layouts</p>
            </div>
            <Segmented options={DEVICE_OPTIONS} value={device} onChange={setDevice} layoutId="device-seg-profile" />
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="text-sm font-semibold">Demo data</p>
              <p className="text-xs text-ink-3">Reset enrolments, saved courses and history</p>
            </div>
            <Button size="sm" variant="danger" icon="update" onClick={resetAll}>
              Reset
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
