import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../state/store';
import type { DeviceMode } from '../../types';
import { Icon } from '../icons';
import type { IconName } from '../icons';
import { cn } from '../../lib/utils';
import { Toaster } from '../ui';
import { TopBar, SearchOverlay } from './TopBar';
import { LeftRail } from './LeftRail';
import { RightRail } from './RightRail';
import { BottomTabs } from './BottomTabs';
import { CourseDetail } from '../course/CourseDetail';
import { ShareSheet } from '../share/ShareComposer';
import { CheckoutSheet } from '../checkout/CheckoutSheet';
import { AuthSheet } from '../auth/AuthSheet';

const DEVICE_META: Record<DeviceMode, { label: string; icon: IconName; spec: string }> = {
  web: { label: 'Web', icon: 'desktop_windows', spec: 'Responsive · fills the window' },
  tablet: { label: 'Tablet', icon: 'tablet_mac', spec: '768 px · icon rail + two columns' },
  mobile: { label: 'Mobile', icon: 'phone', spec: '390 px · bottom tab bar' },
};

const FRAME_SHADOW =
  'shadow-[0_0_0_10px_#0b0c10,0_0_0_11px_rgba(255,255,255,0.14),0_50px_120px_-30px_rgba(0,0,0,0.6)]';

/**
 * The stage fills the viewport. In "web" mode the app fills it edge to edge;
 * in tablet / mobile mode the same app is rendered inside a device frame so both
 * layouts can be used from one build.
 */
export function Stage({ children }: { children: ReactNode }) {
  const { device, setDevice } = useApp();
  const framed = device !== 'web';

  return (
    <div
      className={cn(
        'relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-canvas',
        framed && 'stage-dots',
      )}
    >
      {framed && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--accent)_18%,transparent),transparent_62%)]"
        />
      )}

      <AnimatePresence>
        {framed && (
          <motion.div
            key="device-toolbar"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
            className="relative z-20 mb-3 flex shrink-0 items-center gap-3"
          >
            <div className="flex items-center rounded-2xl bg-surface p-1 shadow-card ring-1 ring-line">
              {(['web', 'tablet', 'mobile'] as DeviceMode[]).map((d) => {
                const active = device === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDevice(d)}
                    aria-pressed={active}
                    className={cn(
                      'flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors',
                      active ? 'bg-ink text-canvas' : 'text-ink-3 hover:text-ink',
                    )}
                  >
                    <Icon name={DEVICE_META[d].icon} className="size-4" />
                    {DEVICE_META[d].label}
                  </button>
                );
              })}
            </div>
            <span className="hidden text-xs text-ink-3 sm:inline">{DEVICE_META[device].spec}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={cn(
          'relative flex min-h-0 flex-col overflow-hidden bg-canvas',
          device === 'web' && 'h-full w-full',
          device === 'tablet' &&
            cn('h-[min(1024px,calc(100dvh-5.5rem))] w-[768px] shrink-0 rounded-[34px]', FRAME_SHADOW),
          device === 'mobile' &&
            cn('h-[min(844px,calc(100dvh-5.5rem))] w-[390px] shrink-0 rounded-[50px]', FRAME_SHADOW),
        )}
      >
        {children}
      </div>
    </div>
  );
}

function StatusBar({ device }: { device: DeviceMode }) {
  return (
    <div
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-between font-semibold select-none',
        device === 'mobile' ? 'h-11 px-7 text-[13px]' : 'h-7 px-5 text-xs',
      )}
    >
      <span>9:41</span>
      <div className="flex items-center gap-1.5">
        <Icon name="signal_cellular_alt" className="size-4" />
        <Icon name="wifi" className="size-4" />
        <Icon name="battery_full" className="size-5" />
      </div>
    </div>
  );
}

/**
 * Locked app shell: the top bar, left rail, right rail and bottom tabs never scroll.
 * Only the centre pane scrolls, and overlays (sheets, toasts) are trapped inside the shell.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { setShellWidth, view, device, setSearchOpen } = useApp();
  const shellRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setShellWidth(Math.round(entry.contentRect.width));
    });
    ro.observe(el);
    setShellWidth(el.clientWidth);
    return () => ro.disconnect();
  }, [setShellWidth]);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [view]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const input = document.getElementById('global-search') as HTMLInputElement | null;
        if (input && input.offsetParent !== null) input.focus();
        else setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSearchOpen]);

  return (
    <div
      ref={shellRef}
      className="@container relative flex h-full w-full flex-col overflow-hidden bg-canvas text-ink"
    >
      {device !== 'web' && <StatusBar device={device} />}
      <TopBar />

      <div className="flex min-h-0 flex-1">
        <LeftRail />
        <main ref={mainRef} className="scroll-pane relative min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
          {children}
        </main>
        <RightRail />
      </div>

      <BottomTabs />

      <div className="pointer-events-none absolute inset-0 z-40">
        <CourseDetail />
        <ShareSheet />
        <CheckoutSheet />
        <AuthSheet />
        <SearchOverlay />
        <Toaster />
      </div>

      {device === 'mobile' && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-1.5 z-[90] flex justify-center">
          <span className="h-1 w-32 rounded-full bg-ink/40" />
        </div>
      )}
    </div>
  );
}
