import { useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { siApple, siGoogle } from 'simple-icons';
import { useApp } from '../../state/store';
import { useAuth } from '../../contexts/AuthContext';
import type { Role } from '../../types';
import { BRAND } from '../../config/brand';
import { cn } from '../../lib/utils';
import { Icon, Logo } from '../icons';
import type { IconName } from '../icons';
import { Button, IconButton, Sheet, spring } from '../ui';

const ROLES: { id: Role; label: string; icon: IconName; hint: string }[] = [
  { id: 'learner', label: 'Learner', icon: 'school', hint: 'Take courses & earn certificates' },
  { id: 'instructor', label: 'Instructor', icon: 'co_present', hint: 'Teach and publish courses' },
  { id: 'admin', label: 'Team admin', icon: 'supervisor_account', hint: 'Manage seats for a team' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Field({
  label,
  error,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-ink-2">{label}</span>
      <input
        {...rest}
        aria-invalid={!!error}
        className={cn(
          'h-11 w-full rounded-xl bg-subtle px-3.5 text-sm outline-none transition focus:bg-surface focus:ring-2',
          error ? 'ring-2 ring-danger/60 focus:ring-danger/60' : 'focus:ring-accent/40',
        )}
      />
      {error && <span className="mt-1 block text-[11px] font-medium text-danger">{error}</span>}
    </label>
  );
}

function AuthContent() {
  const { signIn, setAuthOpen, toast } = useApp();
  const auth = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('learner');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (mode === 'signup' && name.trim().length < 2) next.name = 'Please enter your name';
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address';
    if (password.length < 6) next.password = 'Use at least 6 characters';
    setErrors(next);
    if (Object.keys(next).length) return;
    const fallback = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const createAccount = () => {
      signIn({ name: mode === 'signup' ? name.trim() : fallback, email: email.trim(), role, provider: 'email' });
      setAuthOpen(false);
    };
    (async () => {
      try {
        if (mode === 'signup') {
          await auth.signUp({ email: email.trim(), password, fullName: name.trim() });
        } else {
          await auth.signIn({ email: email.trim(), password });
        }
        createAccount();
      } catch (err) {
        if (auth.configured) {
          setErrors({ _form: err instanceof Error ? err.message : 'Authentication failed' });
          return;
        }
        // No backend configured: keep the existing local demo account.
        createAccount();
        toast('Demo mode — VITE_API_BASE_URL is not configured, account stored on this device only.');
      }
    })();
  };

  const social = (provider: 'google' | 'apple') =>
    signIn({
      name: provider === 'google' ? 'Google User' : 'Apple User',
      email: `${provider}.user@example.com`,
      role,
      provider,
    });

  return (
    <div className="scroll-pane min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-6">
      <div className="flex items-start justify-between">
        <Logo className="size-12" animated />
        <IconButton icon="close" label="Close" variant="ghost" size="sm" onClick={() => setAuthOpen(false)} />
      </div>
      <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight">
        {mode === 'signup' ? `Join ${BRAND.name}` : 'Welcome back'}
      </h2>
      <p className="mt-1 text-sm text-ink-3">One account for every course type, on web and mobile.</p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={() => social('google')}>
          <svg viewBox="0 0 24 24" className="size-[18px]" fill={`#${siGoogle.hex}`} aria-hidden>
            <path d={siGoogle.path} />
          </svg>
          Google
        </Button>
        <Button variant="outline" onClick={() => social('apple')}>
          <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden>
            <path d={siApple.path} />
          </svg>
          Apple
        </Button>
      </div>

      <div className="my-4 flex items-center gap-3 text-[11px] text-ink-3">
        <span className="h-px flex-1 bg-line" />
        or with email
        <span className="h-px flex-1 bg-line" />
      </div>

      {errors._form && (
        <div className="mb-3 rounded-xl p-2.5 bg-danger/10 border border-danger/20">
          <span className="text-[11px] font-medium text-danger">{errors._form}</span>
        </div>
      )}

      <div className="relative mb-4 grid grid-cols-2 rounded-xl bg-subtle p-1">
        {(['signup', 'signin'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setErrors({});
            }}
            className={cn('relative rounded-lg py-2 text-xs font-semibold', mode === m ? 'text-ink' : 'text-ink-3')}
          >
            {mode === m && (
              <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-lg bg-surface shadow-sm ring-1 ring-line" transition={spring} />
            )}
            <span className="relative">{m === 'signup' ? 'Create account' : 'Sign in'}</span>
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-3" noValidate>
        <AnimatePresence initial={false}>
          {mode === 'signup' && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <Field label="Full name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" autoComplete="name" error={errors.name} />
            </motion.div>
          )}
        </AnimatePresence>
        <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" error={errors.email} />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          error={errors.password}
        />

        {mode === 'signup' && (
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-ink-2">I’m joining as</span>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  aria-pressed={role === r.id}
                  title={r.hint}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-xl p-2.5 text-[11px] font-semibold transition-all',
                    role === r.id ? 'bg-accent-soft text-accent ring-2 ring-accent' : 'bg-subtle text-ink-2 hover:bg-inset',
                  )}
                >
                  <Icon name={r.icon} className="size-5" />
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <Button type="submit" block size="lg" iconRight="arrow_forward">
          {mode === 'signup' ? 'Create account' : 'Sign in'}
        </Button>
      </form>

      <button
        type="button"
        onClick={() => signIn({ name: 'Guest learner', email: '', role: 'learner', provider: 'guest' })}
        className="mt-4 w-full text-center text-xs font-semibold text-ink-3 hover:text-ink"
      >
        Continue as guest
      </button>
      <p className="mt-4 text-center text-[11px] leading-relaxed text-ink-3">
        Demo authentication — accounts are stored on this device only. Connect your auth provider in
        <code className="mx-1 rounded bg-subtle px-1">src/state/store.tsx</code>.
      </p>
    </div>
  );
}

export function AuthSheet() {
  const { authOpen, setAuthOpen } = useApp();
  return (
    <Sheet open={authOpen} onClose={() => setAuthOpen(false)} variant="modal" label="Sign in" className="w-[min(440px,100%)]">
      {authOpen && <AuthContent />}
    </Sheet>
  );
}
