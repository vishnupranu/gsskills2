import { motion } from 'framer-motion';
import { useApp } from '../../state/store';
import { TAB_NAV } from '../../data/nav';
import { Icon } from '../icons';
import { spring } from '../ui';
import { cn } from '../../lib/utils';

export function BottomTabs() {
  const { view, navigate, device } = useApp();
  const shareActive = view === 'share';

  return (
    <nav
      aria-label="Primary"
      className={cn(
        'glass relative z-30 flex shrink-0 items-center justify-around border-t border-line px-1 @tablet:hidden',
        device === 'mobile' ? 'h-20 pb-5' : 'h-16',
      )}
    >
      {TAB_NAV.map((item) => {
        if (item.id === 'share') {
          return (
            <motion.button
              key="share"
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('share')}
              aria-label="Share hub"
              aria-current={shareActive ? 'page' : undefined}
              className={cn(
                'btn-accent relative -mt-7 grid size-14 shrink-0 place-items-center rounded-full text-accent-ink shadow-btn ring-4',
                shareActive ? 'ring-accent/30' : 'ring-canvas',
              )}
            >
              {!shareActive && (
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-accent opacity-35 animate-[ping-soft_2.8s_cubic-bezier(0,0,0.2,1)_infinite]"
                />
              )}
              <Icon name="share" filled={shareActive} className="relative size-6" />
            </motion.button>
          );
        }
        const active = view === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.id)}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'relative flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[10px] font-semibold transition-colors',
              active ? 'text-accent' : 'text-ink-3',
            )}
          >
            <span className="relative grid size-10 place-items-center">
              {active && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-1 rounded-full bg-accent-soft"
                  transition={spring}
                />
              )}
              <motion.span
                animate={{ y: active ? -1 : 0, scale: active ? 1.1 : 1 }}
                transition={spring}
                className="relative grid place-items-center"
              >
                <Icon name={item.icon} filled={active} className="size-[22px]" />
              </motion.span>
            </span>
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
