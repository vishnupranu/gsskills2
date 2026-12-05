import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  Account,
  Order,
  Certificate,
  ChannelId,
  CourseTypeId,
  DeviceMode,
  Enrollment,
  ShareRecord,
  ShareTarget,
  SortId,
  Theme,
  ToastItem,
  ViewId,
} from '../types';
import { COURSE_BY_ID } from '../data/courses';
import { TYPE_MAP } from '../data/courseTypes';
import { uid } from '../lib/utils';

const KEY = 'skillora.v1';
const DAY = 86_400_000;

export interface UserProfile {
  name: string;
  handle: string;
  title: string;
  shareName: string;
}

interface Persisted {
  theme: Theme;
  saved: string[];
  enrolled: Record<string, Enrollment>;
  certificates: Certificate[];
  reminders: string[];
  history: ShareRecord[];
  user: UserProfile;
  layout: 'grid' | 'list';
  notifRead: boolean;
  reduceMotion: boolean;
  lastCourseId: string;
  account: Account | null;
  orders: Order[];
}

function defaults(): Persisted {
  const now = Date.now();
  return {
    theme:
      (typeof window !== 'undefined' && (window as unknown as { __SKILLORA_THEME__?: Theme }).__SKILLORA_THEME__) ||
      'light',
    saved: [
      'design-systems-live',
      'iconic-brands-masterclass',
      'typography-essentials',
      'history-of-jazz-audio',
    ],
    enrolled: {
      'ts-react-architecture': {
        progress: 62,
        lastLesson: 'Custom hooks that scale',
        enrolledAt: now - 12 * DAY,
      },
      'deep-focus-audio': { progress: 24, lastLesson: 'Starting rituals', enrolledAt: now - 5 * DAY },
      'sql-labs': { progress: 100, lastLesson: 'Window functions', enrolledAt: now - 40 * DAY },
      'git-github-micro': { progress: 100, lastLesson: 'Stash and rebase', enrolledAt: now - 55 * DAY },
    },
    certificates: [
      { id: 'SK-2026-8841', courseId: 'sql-labs', issuedAt: 'Mar 28, 2026' },
      { id: 'SK-2026-7712', courseId: 'git-github-micro', issuedAt: 'Mar 14, 2026' },
    ],
    reminders: ['design-systems-live'],
    history: [
      { id: 'h1', kind: 'course', refId: 'design-systems-live', channel: 'whatsapp', at: now - 2 * 3600_000 },
      { id: 'h2', kind: 'course', refId: 'python-beginners', channel: 'linkedin', at: now - DAY },
      { id: 'h3', kind: 'certificate', refId: 'SK-2026-8841', channel: 'x', at: now - 3 * DAY },
    ],
    user: { name: 'Alex Rivera', handle: '@alexrivera', title: 'Product Designer', shareName: 'Alex' },
    layout: 'grid',
    notifRead: false,
    reduceMotion: false,
    lastCourseId: 'design-systems-live',
    account: null,
    orders: [],
  };
}

function load(): Persisted {
  const base = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const p = JSON.parse(raw) as Partial<Persisted>;
    return {
      ...base,
      ...p,
      user: { ...base.user, ...(p.user ?? {}) },
      enrolled: { ...base.enrolled, ...(p.enrolled ?? {}) },
    };
  } catch {
    return base;
  }
}

interface AppContextValue {
  /* persisted */
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  saved: string[];
  toggleSave: (id: string) => void;
  enrolled: Record<string, Enrollment>;
  enroll: (id: string) => void;
  advance: (id: string, amount?: number) => void;
  certificates: Certificate[];
  reminders: string[];
  toggleReminder: (id: string) => void;
  history: ShareRecord[];
  logShare: (target: ShareTarget, channel: ChannelId) => void;
  user: UserProfile;
  setShareName: (name: string) => void;
  layout: 'grid' | 'list';
  setLayout: (l: 'grid' | 'list') => void;
  notifRead: boolean;
  markNotificationsRead: () => void;
  reduceMotion: boolean;
  setReduceMotion: (v: boolean) => void;
  lastCourseId: string;
  resetAll: () => void;

  /* accounts + commerce */
  account: Account | null;
  signIn: (a: Omit<Account, 'id' | 'createdAt'>) => void;
  signOut: () => void;
  authOpen: boolean;
  setAuthOpen: (v: boolean) => void;
  orders: Order[];
  checkoutCourseId: string | null;
  closeCheckout: () => void;
  /** Free → enrol, paid → checkout, enrolled → open the course. */
  startEnroll: (id: string) => void;
  completePurchase: (courseId: string, method: Order['method'], amount: number, payer?: string) => Order;

  /* navigation + transient UI */
  view: ViewId;
  navigate: (v: ViewId) => void;
  typeFilter: CourseTypeId | 'all';
  selectType: (t: CourseTypeId | 'all') => void;
  query: string;
  setQuery: (q: string) => void;
  sort: SortId;
  setSort: (s: SortId) => void;
  device: DeviceMode;
  setDevice: (d: DeviceMode) => void;
  shellWidth: number;
  setShellWidth: (w: number) => void;
  isPhone: boolean;
  isTablet: boolean;
  activeCourseId: string | null;
  openCourse: (id: string) => void;
  closeCourse: () => void;
  shareTarget: ShareTarget | null;
  openShare: (target: ShareTarget) => void;
  closeShare: () => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  toasts: ToastItem[];
  toast: (title: string, opts?: Omit<ToastItem, 'id' | 'title'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Persisted>(load);
  const [view, setView] = useState<ViewId>('discover');
  const [typeFilter, setTypeFilter] = useState<CourseTypeId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortId>('popular');
  const [device, setDevice] = useState<DeviceMode>('web');
  const [shellWidth, setShellWidth] = useState(1280);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [checkoutCourseId, setCheckoutCourseId] = useState<string | null>(null);

  /* persist */
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* storage unavailable */
    }
  }, [p]);

  /* theme */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', p.theme === 'dark');
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      p.theme === 'dark' ? '#0a0b0e' : '#f3f2ee',
    );
  }, [p.theme]);

  /* device preview: fall back to web when the window is too small for the frame */
  useEffect(() => {
    if (device === 'web') return;
    const need = (device === 'tablet' ? 768 : 390) + 40;
    const onResize = () => {
      if (window.innerWidth < need) setDevice('web');
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [device]);

  /* deep links: #course=id / #certificate=id */
  useEffect(() => {
    const apply = () => {
      const m = window.location.hash.match(/^#(course|certificate)=([\w-]+)$/);
      if (!m) return;
      if (m[1] === 'course' && COURSE_BY_ID[m[2]]) {
        setActiveCourseId(m[2]);
        setP((s) => ({ ...s, lastCourseId: m[2] }));
      }
      if (m[1] === 'certificate') setView('certificates');
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, []);

  const toast = useCallback((title: string, opts: Omit<ToastItem, 'id' | 'title'> = {}) => {
    const id = uid('toast');
    setToasts((t) => [...t.slice(-2), { id, title, ...opts }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const setTheme = useCallback((theme: Theme) => setP((s) => ({ ...s, theme })), []);
  const toggleTheme = useCallback(() => setP((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' })), []);

  const toggleSave = useCallback(
    (id: string) => {
      const course = COURSE_BY_ID[id];
      const wasSaved = p.saved.includes(id);
      setP((s) => ({
        ...s,
        saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [id, ...s.saved],
      }));
      if (course) {
        toast(wasSaved ? 'Removed from saved' : 'Saved to your list', {
          detail: course.title,
          icon: wasSaved ? 'bookmark' : 'bookmark',
          tone: wasSaved ? 'default' : 'accent',
        });
      }
    },
    [p.saved, toast],
  );

  const enroll = useCallback(
    (id: string) => {
      const course = COURSE_BY_ID[id];
      if (!course) return;
      if (p.enrolled[id]) return;
      const first = course.syllabus[0];
      setP((s) => ({
        ...s,
        lastCourseId: id,
        enrolled: {
          ...s.enrolled,
          [id]: {
            progress: 0,
            lastLesson: first?.lessons[0] ?? first?.title ?? 'Getting started',
            enrolledAt: Date.now(),
          },
        },
      }));
      const scheduled = course.type === 'live' || course.type === 'bootcamp' || course.type === 'workshop';
      toast(course.type === 'degree' ? 'Application started' : 'You’re enrolled!', {
        detail:
          course.type === 'degree'
            ? 'Admissions will email you the next steps.'
            : scheduled
              ? 'Your seat is reserved — calendar invite sent.'
              : course.title,
        icon: TYPE_MAP[course.type].icon,
        tone: 'success',
      });
    },
    [p.enrolled, toast],
  );

  const advance = useCallback(
    (id: string, amount = 12) => {
      const course = COURSE_BY_ID[id];
      if (!course) return;
      const current = p.enrolled[id];
      if (!current) return;
      const progress = Math.min(100, current.progress + amount);
      const completed = progress >= 100 && current.progress < 100;
      setP((s) => {
        const e = s.enrolled[id];
        if (!e) return s;
        const nextProgress = Math.min(100, e.progress + amount);
        const done = nextProgress >= 100 && e.progress < 100;
        let certificates = s.certificates;
        if (done && course.certificate && !s.certificates.some((c) => c.courseId === id)) {
          certificates = [
            {
              id: `SK-2026-${Math.floor(1000 + Math.random() * 9000)}`,
              courseId: id,
              issuedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            },
            ...s.certificates,
          ];
        }
        return {
          ...s,
          enrolled: { ...s.enrolled, [id]: { ...e, progress: nextProgress } },
          certificates,
        };
      });
      if (completed) {
        toast('Course complete!', {
          detail: course.certificate ? 'Your certificate is ready to share.' : course.title,
          icon: 'workspace_premium',
          tone: 'success',
        });
      } else {
        toast('Progress saved', { detail: `${course.title} · ${progress}%`, icon: 'check_circle', tone: 'success' });
      }
    },
    [p.enrolled, toast],
  );

  const toggleReminder = useCallback(
    (id: string) => {
      const course = COURSE_BY_ID[id];
      const on = p.reminders.includes(id);
      setP((s) => ({
        ...s,
        reminders: s.reminders.includes(id) ? s.reminders.filter((x) => x !== id) : [...s.reminders, id],
      }));
      if (course) {
        toast(on ? 'Reminder removed' : 'Reminder set', {
          detail: `${course.title} · ${course.date ? `${course.date.month} ${course.date.day}` : ''}`,
          icon: 'notifications',
          tone: on ? 'default' : 'accent',
        });
      }
    },
    [p.reminders, toast],
  );

  const logShare = useCallback((target: ShareTarget, channel: ChannelId) => {
    setP((s) => ({
      ...s,
      history: [
        { id: uid('sh'), kind: target.kind, refId: target.id, channel, at: Date.now() },
        ...s.history,
      ].slice(0, 30),
    }));
  }, []);

  const setShareName = useCallback((shareName: string) => {
    setP((s) => ({ ...s, user: { ...s.user, shareName } }));
  }, []);

  const setLayout = useCallback((layout: 'grid' | 'list') => setP((s) => ({ ...s, layout })), []);
  const markNotificationsRead = useCallback(() => setP((s) => ({ ...s, notifRead: true })), []);
  const setReduceMotion = useCallback((reduceMotion: boolean) => setP((s) => ({ ...s, reduceMotion })), []);

  const resetAll = useCallback(() => {
    const fresh = defaults();
    setP((s) => ({ ...fresh, theme: s.theme }));
    toast('Demo data reset', { icon: 'update' });
  }, [toast]);

  const navigate = useCallback((v: ViewId) => setView(v), []);
  const selectType = useCallback((t: CourseTypeId | 'all') => {
    setTypeFilter(t);
    setView('discover');
  }, []);

  const openCourse = useCallback((id: string) => {
    setActiveCourseId(id);
    setP((s) => ({ ...s, lastCourseId: id }));
    try {
      history.replaceState(null, '', `#course=${id}`);
    } catch {
      /* sandboxed */
    }
  }, []);

  const closeCourse = useCallback(() => {
    setActiveCourseId(null);
    try {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch {
      /* sandboxed */
    }
  }, []);

  const openShare = useCallback((target: ShareTarget) => setShareTarget(target), []);
  const closeShare = useCallback(() => setShareTarget(null), []);

  const signIn = useCallback(
    (a: Omit<Account, 'id' | 'createdAt'>) => {
      const account: Account = { ...a, id: uid('usr'), createdAt: Date.now() };
      setP((s) => ({
        ...s,
        account,
        user: {
          ...s.user,
          name: a.name,
          shareName: a.name.split(' ')[0],
          handle: `@${a.email.split('@')[0]}`,
          title: a.role === 'instructor' ? 'Instructor' : a.role === 'admin' ? 'Team admin' : 'Learner',
        },
      }));
      setAuthOpen(false);
      toast(a.provider === 'guest' ? 'Browsing as guest' : `Welcome, ${a.name.split(' ')[0]}!`, {
        detail: a.provider === 'guest' ? 'Create an account any time to sync progress' : a.email,
        icon: 'person',
        tone: 'success',
      });
    },
    [toast],
  );

  const signOut = useCallback(() => {
    setP((s) => ({ ...s, account: null }));
    toast('Signed out', { icon: 'logout' });
  }, [toast]);

  const startEnroll = useCallback(
    (id: string) => {
      const course = COURSE_BY_ID[id];
      if (!course) return;
      if (p.enrolled[id]) openCourse(id);
      else if (course.price === 0) enroll(id);
      else setCheckoutCourseId(id);
    },
    [p.enrolled, openCourse, enroll],
  );

  const closeCheckout = useCallback(() => setCheckoutCourseId(null), []);

  const completePurchase = useCallback(
    (courseId: string, method: Order['method'], amount: number, payer?: string) => {
      const order: Order = { id: `GS-${Date.now().toString(36).toUpperCase()}`, courseId, amount, method, payer, at: Date.now() };
      setP((s) => ({ ...s, orders: [order, ...s.orders] }));
      enroll(courseId);
      return order;
    },
    [enroll],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      theme: p.theme,
      setTheme,
      toggleTheme,
      saved: p.saved,
      toggleSave,
      enrolled: p.enrolled,
      enroll,
      advance,
      certificates: p.certificates,
      reminders: p.reminders,
      toggleReminder,
      history: p.history,
      logShare,
      user: p.user,
      setShareName,
      layout: p.layout,
      setLayout,
      notifRead: p.notifRead,
      markNotificationsRead,
      reduceMotion: p.reduceMotion,
      setReduceMotion,
      lastCourseId: p.lastCourseId,
      resetAll,
      account: p.account,
      signIn,
      signOut,
      authOpen,
      setAuthOpen,
      orders: p.orders,
      checkoutCourseId,
      closeCheckout,
      startEnroll,
      completePurchase,
      view,
      navigate,
      typeFilter,
      selectType,
      query,
      setQuery,
      sort,
      setSort,
      device,
      setDevice,
      shellWidth,
      setShellWidth,
      isPhone: shellWidth < 768,
      isTablet: shellWidth >= 768 && shellWidth < 1024,
      activeCourseId,
      openCourse,
      closeCourse,
      shareTarget,
      openShare,
      closeShare,
      searchOpen,
      setSearchOpen,
      toasts,
      toast,
      dismissToast,
    }),
    [
      p,
      setTheme,
      toggleTheme,
      toggleSave,
      enroll,
      advance,
      toggleReminder,
      logShare,
      setShareName,
      setLayout,
      markNotificationsRead,
      setReduceMotion,
      resetAll,
      signIn,
      signOut,
      authOpen,
      checkoutCourseId,
      closeCheckout,
      startEnroll,
      completePurchase,
      view,
      navigate,
      typeFilter,
      selectType,
      query,
      sort,
      device,
      shellWidth,
      activeCourseId,
      openCourse,
      closeCourse,
      shareTarget,
      openShare,
      closeShare,
      searchOpen,
      toasts,
      toast,
      dismissToast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

export function useCourseState(id: string) {
  const { saved, enrolled } = useApp();
  const e = enrolled[id];
  return {
    saved: saved.includes(id),
    enrolled: !!e,
    progress: e?.progress ?? 0,
    lastLesson: e?.lastLesson ?? '',
  };
}
