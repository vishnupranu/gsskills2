import { useEffect, useId, useState } from 'react';
import type { ButtonHTMLAttributes, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { AnimatePresence, animate, motion, useDragControls, useMotionValue } from 'framer-motion';
import { Icon } from './icons';
import type { IconName } from './icons';
import { useApp } from '../state/store';
import type { CourseTypeDef, ToastItem } from '../types';
import { toneVars } from '../data/courseTypes';
import { cn, mixHex, uid } from '../lib/utils';

/* ---------------------------------------------------------------- motion presets */
export const spring = { type: 'spring', stiffness: 420, damping: 34, mass: 0.9 } as const;
export const springSoft = { type: 'spring', stiffness: 260, damping: 26 } as const;
export const springSheet = { type: 'spring', stiffness: 380, damping: 38, mass: 0.8 } as const;
export const springPop = { type: 'spring', stiffness: 430, damping: 30, mass: 0.8 } as const;
export const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

/* ---------------------------------------------------------------- button */
type ButtonVariant = 'primary' | 'ink' | 'soft' | 'ghost' | 'outline' | 'whatsapp' | 'danger' | 'glass';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

/** Button attributes minus the ones whose signatures clash with framer-motion's. */
type SafeButtonAttrs = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | 'className'
  | 'onDrag'
  | 'onDragStart'
  | 'onDragEnd'
  | 'onDragOver'
  | 'onDragEnter'
  | 'onDragLeave'
  | 'onDrop'
  | 'onAnimationStart'
  | 'onAnimationEnd'
  | 'onAnimationIteration'
>;

export interface ButtonProps extends SafeButtonAttrs {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  block?: boolean;
  href?: string;
  external?: boolean;
  className?: string;
  children?: ReactNode;
}

const BTN_VARIANT: Record<ButtonVariant, string> = {
  primary: 'btn-accent text-accent-ink',
  ink: 'bg-ink text-canvas hover:opacity-90',
  soft: 'bg-subtle text-ink hover:bg-inset',
  ghost: 'bg-transparent text-ink-2 hover:bg-subtle hover:text-ink',
  outline: 'bg-surface text-ink ring-1 ring-inset ring-line-strong hover:bg-subtle',
  whatsapp: 'bg-whatsapp text-[#052e16] shadow-[0_10px_22px_-10px_rgba(37,211,102,.7)] hover:brightness-105',
  danger: 'bg-danger-soft text-danger hover:brightness-105',
  glass: 'bg-white/15 text-white ring-1 ring-inset ring-white/25 backdrop-blur-md hover:bg-white/25',
};

const BTN_SIZE: Record<ButtonSize, string> = {
  xs: 'h-8 gap-1.5 rounded-lg px-2.5 text-xs',
  sm: 'h-9 gap-1.5 rounded-xl px-3 text-[13px]',
  md: 'h-11 gap-2 rounded-xl px-4 text-sm',
  lg: 'h-12 gap-2 rounded-2xl px-5 text-[15px]',
};

const BTN_ICON: Record<ButtonSize, string> = {
  xs: 'size-3.5',
  sm: 'size-4',
  md: 'size-[18px]',
  lg: 'size-5',
};

interface Ripple {
  id: string;
  x: number;
  y: number;
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  block,
  href,
  external,
  className,
  children,
  type = 'button',
  disabled,
  onPointerDown,
  ...rest
}: ButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const addRipple = (e: ReactPointerEvent<HTMLElement>) => {
    onPointerDown?.(e as ReactPointerEvent<HTMLButtonElement>);
    if (disabled) return;
    const r = e.currentTarget.getBoundingClientRect();
    const id = uid('rp');
    setRipples((rs) => [...rs, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
    window.setTimeout(() => setRipples((rs) => rs.filter((x) => x.id !== id)), 650);
  };

  const cls = cn(
    'relative inline-flex shrink-0 items-center justify-center overflow-hidden font-semibold whitespace-nowrap select-none transition-[background-color,color,opacity,filter] duration-150',
    'disabled:pointer-events-none disabled:opacity-50',
    BTN_VARIANT[variant],
    BTN_SIZE[size],
    block && 'w-full',
    className,
  );

  const inner = (
    <>
      {icon && <Icon name={icon} className={BTN_ICON[size]} />}
      {children}
      {iconRight && <Icon name={iconRight} className={BTN_ICON[size]} />}
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          aria-hidden
          className="pointer-events-none absolute size-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current"
          style={{ left: r.x, top: r.y }}
          initial={{ scale: 0, opacity: 0.28 }}
          animate={{ scale: 2.4, opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      ))}
    </>
  );

  if (href !== undefined) {
    return (
      <motion.a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        whileTap={{ scale: 0.97 }}
        onPointerDown={addRipple}
        className={cls}
        {...(rest as Record<string, unknown>)}
      >
        {inner}
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      onPointerDown={addRipple}
      className={cls}
      {...rest}
    >
      {inner}
    </motion.button>
  );
}

/* ---------------------------------------------------------------- icon button */
export function IconButton({
  icon,
  label,
  active,
  size = 'md',
  variant = 'soft',
  className,
  children,
  ...rest
}: Omit<ButtonProps, 'icon' | 'size' | 'variant'> & {
  icon: IconName;
  label: string;
  active?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'soft' | 'ghost' | 'outline' | 'glass';
}) {
  const dims = { sm: 'size-8', md: 'size-10', lg: 'size-11' }[size];
  const ico = { sm: 'size-4', md: 'size-5', lg: 'size-5' }[size];
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.88 }}
      className={cn(
        'grid shrink-0 place-items-center rounded-full transition-colors',
        dims,
        BTN_VARIANT[variant],
        active && variant === 'soft' && 'bg-accent-soft text-accent',
        className,
      )}
      {...rest}
    >
      {children ?? <Icon name={icon} filled={active} className={ico} />}
    </motion.button>
  );
}

/* ---------------------------------------------------------------- avatar */
const AV_SIZE = {
  xs: 'size-5 text-[9px]',
  sm: 'size-6 text-[10px]',
  md: 'size-8 text-xs',
  lg: 'size-11 text-sm',
  xl: 'size-16 text-lg',
};

export function Avatar({
  name,
  hue,
  size = 'md',
  className,
}: {
  name: string;
  hue: string;
  size?: keyof typeof AV_SIZE;
  className?: string;
}) {
  const parts = name.split(' ');
  const initials = (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  return (
    <span
      aria-hidden
      className={cn(
        'relative grid shrink-0 place-items-center rounded-full font-semibold tracking-tight text-white select-none',
        AV_SIZE[size],
        className,
      )}
      style={{
        background: `linear-gradient(135deg, ${mixHex(hue, '#ffffff', 0.2)}, ${mixHex(hue, '#000000', 0.14)})`,
      }}
    >
      {initials}
      <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/25" />
    </span>
  );
}

/* ---------------------------------------------------------------- progress */
export function ProgressBar({
  value,
  tone = 'accent',
  className,
}: {
  value: number;
  tone?: 'accent' | 'success' | 'ink';
  className?: string;
}) {
  const fill = { accent: 'bg-accent', success: 'bg-success', ink: 'bg-ink' }[tone];
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-inset', className)}
    >
      <motion.div
        className={cn('h-full rounded-full', fill)}
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ duration: 1, ease: easeOutExpo }}
      />
    </div>
  );
}

export function ProgressRing({
  value,
  size = 56,
  stroke = 5,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-inset)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - Math.max(0, Math.min(100, value)) / 100) }}
          transition={{ duration: 1.2, ease: easeOutExpo }}
        />
      </svg>
      {children && <div className="absolute inset-0 grid place-items-center">{children}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- animated counter */
export function Counter({ value, format }: { value: number; format?: (n: number) => string }) {
  const mv = useMotionValue(0);
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const controls = animate(mv, value, { duration: 1.2, ease: easeOutExpo, onUpdate: (v) => setDisplay(v) });
    return () => controls.stop();
  }, [mv, value]);
  return <span className="tabular-nums">{format ? format(display) : Math.round(display)}</span>;
}

/* ---------------------------------------------------------------- segmented control */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className,
}: {
  options: { value: T; label?: string; icon: IconName }[];
  value: T;
  onChange: (v: T) => void;
  layoutId: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn('relative inline-flex shrink-0 items-center rounded-xl bg-subtle p-1', className)}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={o.label ?? o.value}
            title={o.label ?? o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              'relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
              active ? 'text-ink' : 'text-ink-3 hover:text-ink-2',
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-lg bg-surface shadow-sm ring-1 ring-line"
                transition={spring}
              />
            )}
            <Icon name={o.icon} filled={active} className="relative size-[18px]" />
            {o.label && <span className="relative hidden @laptop:inline">{o.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- switch */
export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200',
        checked ? 'bg-accent' : 'bg-inset',
      )}
    >
      <motion.span
        className="absolute top-1 left-1 size-5 rounded-full bg-white shadow-sm"
        animate={{ x: checked ? 20 : 0 }}
        transition={spring}
      />
    </button>
  );
}

/* ---------------------------------------------------------------- course type badge */
export function TypeBadge({
  type,
  variant = 'soft',
  size = 'sm',
  className,
}: {
  type: CourseTypeDef;
  variant?: 'soft' | 'solid' | 'glass';
  size?: 'xs' | 'sm';
  className?: string;
}) {
  return (
    <span
      style={toneVars(type.hue)}
      className={cn(
        'tone inline-flex shrink-0 items-center gap-1 rounded-full font-semibold whitespace-nowrap',
        size === 'xs' ? 'h-5 px-1.5 text-[10px]' : 'h-6 px-2 text-[11px]',
        variant === 'soft' && 'tone-bg tone-fg tone-ring',
        variant === 'solid' && 'tone-solid',
        variant === 'glass' && 'bg-white/92 text-neutral-900 shadow-sm backdrop-blur-md',
        className,
      )}
    >
      <Icon name={type.icon} className={size === 'xs' ? 'size-3' : 'size-3.5'} />
      {type.short}
    </span>
  );
}

/* ---------------------------------------------------------------- sheet / drawer / modal */
export function Sheet({
  open,
  onClose,
  variant = 'drawer',
  label,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  variant?: 'drawer' | 'modal';
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  const { isPhone } = useApp();
  const controls = useDragControls();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="pointer-events-auto absolute inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label={label}
        >
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
          />
          {isPhone ? (
            <motion.div
              className={cn(
                'absolute inset-x-0 bottom-0 flex max-h-[92%] flex-col overflow-hidden rounded-t-[28px] bg-surface shadow-pop',
                className,
              )}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={springSheet}
              drag="y"
              dragControls={controls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 110 || info.velocity.y > 650) onClose();
              }}
            >
              <div
                onPointerDown={(e) => controls.start(e)}
                className="flex shrink-0 touch-none justify-center pt-2.5 pb-1"
              >
                <span className="h-1.5 w-11 rounded-full bg-line-strong" />
              </div>
              {children}
            </motion.div>
          ) : variant === 'drawer' ? (
            <motion.div
              className={cn(
                'absolute inset-y-0 right-0 flex w-[min(580px,100%)] flex-col overflow-hidden border-l border-line bg-surface shadow-pop',
                className,
              )}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={springSheet}
            >
              {children}
            </motion.div>
          ) : (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
              <motion.div
                className={cn(
                  'pointer-events-auto relative flex max-h-full w-[min(640px,100%)] flex-col overflow-hidden rounded-[28px] bg-surface shadow-pop',
                  className,
                )}
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 10 }}
                transition={springPop}
              >
                {children}
              </motion.div>
            </div>
          )}
        </div>
      )}
    </AnimatePresence>
  );
}

/* ---------------------------------------------------------------- toasts */
export function Toaster() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-20 z-[80] flex flex-col items-center gap-2 px-4 @tablet:bottom-6">
      <AnimatePresence initial={false}>
        {toasts.map((t: ToastItem) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 26, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={springPop}
            className="pointer-events-auto relative flex w-full max-w-sm items-center gap-3 overflow-hidden rounded-2xl bg-ink px-3.5 py-3 text-canvas shadow-pop"
          >
            <span
              className={cn(
                'grid size-8 shrink-0 place-items-center rounded-xl',
                t.tone === 'success'
                  ? 'bg-[#25d366] text-[#052e16]'
                  : t.tone === 'accent'
                    ? 'bg-accent text-accent-ink'
                    : 'bg-white/15',
              )}
            >
              <Icon name={t.icon ?? 'check_circle'} className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{t.title}</p>
              {t.detail && <p className="truncate text-xs opacity-70">{t.detail}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss"
              className="grid size-7 shrink-0 place-items-center rounded-lg opacity-60 transition-opacity hover:opacity-100"
            >
              <Icon name="close" className="size-4" />
            </button>
            <motion.span
              className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-current opacity-30"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 3.2, ease: 'linear' }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------------------------------------------------------------- misc */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: IconName;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line-strong bg-surface/50 px-6 py-16 text-center"
    >
      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent">
        <Icon name={icon} className="size-7" />
      </span>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-3">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-xl', className)} />;
}

/** Stable unique id for SVG defs */
export function useSvgId(prefix: string) {
  const raw = useId();
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9]/g, '')}`;
}
