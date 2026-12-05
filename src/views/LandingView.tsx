// src/views/LandingView.tsx
// Public landing page for GUIDESOFT IT & AI TRAININGS.
// Shown to unauthenticated visitors; signing in switches to the role-based
// dashboard shell. All catalogue courses remain available via Discover.
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../state/store';
import { BRAND } from '../config/brand';
import { COURSES } from '../data/courses';
import { TYPE_MAP } from '../data/courseTypes';
import { cn } from '../lib/utils';
import { Button, IconButton } from '../components/ui';
import { Icon } from '../components/icons';
import type { IconName } from '../components/icons';
import { ContactForm } from '../components/contact/ContactForm';
import type { Role } from '../types';

const FEATURED = COURSES.slice(0, 6);

const FEATURES = [
  { icon: 'school', title: 'IT & AI trainings', body: 'Developer, data, cloud, cybersecurity and AI courses for every level.' },
  { icon: 'workspace_premium', title: 'Industry certificates', body: 'Earn verifiable certificates on completion and share them anywhere.' },
  { icon: 'admin_panel_settings', title: 'Role-based access', body: 'Learner, instructor and team-admin dashboards with granular permissions.' },
  { icon: 'explore', title: '2,000+ courses', body: 'The full catalogue is available to every signed-in account.' },
];

export function LandingView() {
  const { signIn, toast, account } = useApp();
  const [authOpen, setAuthOpen] = useState(false);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('learner');

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) { toast('Enter a valid email address', { tone: 'success' }); return; }
    if (password.length < 6) { toast('Use at least 6 characters', { tone: 'success' }); return; }
    if (mode === 'signup' && name.trim().length < 2) { toast('Please enter your name', { tone: 'success' }); return; }
    signIn({ name: mode === 'signup' ? name.trim() : email.split('@')[0], email: email.trim(), role, provider: 'email' });
    setAuthOpen(false);
  };

  const continueAsGuest = () => {
    signIn({ name: 'Guest learner', email: '', role: 'learner', provider: 'guest' });
    setAuthOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-50 border-b border-line bg-canvas/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 @laptop:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="rounded-xl p-1.5 bg-accent ring-1 ring-accent/30">
                <Icon name="rocket_launch" className="size-6 text-accent-ink" />
              </div>
              <span className="font-display text-xl font-extrabold tracking-tight text-ink">{BRAND.name}</span>
            </div>
            <nav className="hidden @laptop:flex items-center gap-6 text-sm font-medium text-ink-2">
              <a href="#features" className="transition-colors hover:text-ink">Features</a>
              <a href="#courses" className="transition-colors hover:text-ink">Courses</a>
              <a href="#contact" className="transition-colors hover:text-ink">Contact</a>
            </nav>
            <div className="flex items-center gap-3">
              {account ? (
                <Button size="sm" icon="settings">Dashboard</Button>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setAuthOpen(true)}>Sign in</Button>
              )}
              <Button size="sm" icon="explore">Browse courses</Button>
            </div>
          </div>
        </div>
      </header>
      <section className="relative px-4 pt-20 pb-32 @laptop:pt-32 @laptop:pb-40 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_top,color-mix(in_oklab,var(--accent)_12%,transparent),transparent)] -z-10" aria-hidden />
        <div className="max-w-7xl mx-auto">
          <div className="text-center @laptop:max-w-3xl @laptop:mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-[11px] font-semibold text-accent uppercase tracking-wider">Open enrolment</span>
            <h1 className="mt-6 font-display text-5xl font-extrabold tracking-tight text-ink @laptop:text-6xl @laptop:leading-[1.1]">{BRAND.name}</h1>
            <p className="mt-4 text-xl text-ink-3 @laptop:text-2xl max-w-2xl mx-auto leading-relaxed">{BRAND.tagline} Practical IT and AI trainings, role-based access and verifiable certificates.</p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" icon="login" onClick={() => setAuthOpen(true)} className="w-full sm:w-auto">Sign in & start learning</Button>
              <Button size="lg" variant="outline" icon="explore" className="w-full sm:w-auto">Browse all courses</Button>
            </div>
            <p className="mt-6 text-xs text-ink-3">Already have an account? <button onClick={() => setAuthOpen(true)} className="text-accent font-semibold underline underline-offset-4 hover:text-accent">
                <Icon person className="mr-1 size-4" />Sign in</button></p>
          </div>
        </div>
      </section>

      <section id="features" className="px-4 py-20 @laptop:py-32 bg-surface">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl font-bold text-ink @laptop:text-4xl">Everything you need to train your team</h2>
            <p className="mt-3 text-xl text-ink-3 max-w-2xl mx-auto">Role-based dashboards, granular permissions and a catalogue built for modern IT and AI careers.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-5 @laptop:gap-7">
            {FEATURES.map((f) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: FEATURES.indexOf(f) * 0.1 }} whileHover={{ y: -4 }} className="rounded-2xl p-6 border border-line bg-canvas/50 hover:border-accent/40 transition-colors">
                <div className="rounded-xl bg-accent-soft p-3 text-accent mb-4"><Icon name={f.icon as IconName} className="size-5" /></div>
                <h3 className="font-semibold text-ink">{f.title}</h3>
                <p className="mt-2 text-sm text-ink-3 leading-relaxed">{f.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="courses" className="px-4 py-20 @laptop:py-32">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="font-display text-3xl font-bold text-ink @laptop:text-4xl">Popular courses</h2>
              <p className="mt-2 text-sm text-ink-3">Part of a {COURSES.length}-course catalogue. All courses available after sign-in.</p>
            </div>
            <Button variant="outline" size="sm">View all {COURSES.length}</Button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 @laptop:gap-6">
            {FEATURED.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
        </div>
      </section>

      <section id="contact" className="px-4 py-20 @laptop:py-32 bg-surface">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-2xl border border-line bg-canvas p-8 @laptop:p-12 shadow-card">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-ink @laptop:text-3xl">Get in touch</h2>
              <p className="mt-2 text-sm text-ink-3">Questions about courses, certifications or team training? Send us a message.</p>
            </div>
            <ContactForm className="max-w-md @laptop:max-w-lg" />
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-surface py-10 @laptop:py-16 mt-auto">
        <div className="max-w-7xl mx-auto px-4 @laptop:px-6 flex flex-col @laptop:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="rounded-xl p-1 bg-accent"><Icon name="rocket_launch" className="size-5 text-accent-ink" /></div>
            <span className="font-display text-sm font-bold text-ink">{BRAND.name}</span>
          </div>
          <p className="text-xs text-ink-3">{BRAND.name} · Role-based IT & AI trainings · Certificates on completion</p>
          <div className="flex items-center gap-5 text-xs text-ink-3">
            <a href="#" className="hover:text-ink transition-colors">Privacy</a>
            <a href="#" className="hover:text-ink transition-colors">Terms</a>
            <a href="#" className="hover:text-ink transition-colors">Support</a>
          </div>
        </div>
      </footer>
      {account ? null : (
        <AnimatePresence>
          {authOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-canvas/90 backdrop-blur-sm flex items-center justify-center" onClick={() => setAuthOpen(false)}>
              <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} className="relative w-full max-w-md mx-auto rounded-2xl border border-line bg-surface p-6 shadow-pop" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-lg font-bold text-ink">{mode === 'signup' ? 'Create account' : 'Welcome back'}</h3>
                  <IconButton icon="close" label="Close" variant="ghost" size="sm" onClick={() => setAuthOpen(false)} />
                </div>
                <p className="mb-6 text-sm text-ink-3">Join {BRAND.name} to access the full catalogue and your dashboard.</p>
                <form onSubmit={handleSignIn} className="space-y-3" noValidate>
                  {mode === 'signup' && <input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="w-full rounded-xl bg-subtle px-3.5 py-2.5 text-sm outline-none focus:bg-surface focus:ring-2 focus:ring-accent/40" />}
                  <input autoComplete="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="w-full rounded-xl bg-subtle px-3.5 py-2.5 text-sm outline-none focus:bg-surface focus:ring-2 focus:ring-accent/40" />
                  <input autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 chars)" className="w-full rounded-xl bg-subtle px-3.5 py-2.5 text-sm outline-none focus:bg-surface focus:ring-2 focus:ring-accent/40" />
                  <div><label className="mb-1.5 block text-xs font-semibold text-ink-2">Join as</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['learner','instructor','admin'].map((r) => (
                        <button key={r} type="button" onClick={() => setRole(r as Role)} aria-pressed={role === r} className={cn('rounded-xl p-2 text-[11px] font-semibold transition-colors', role === r ? 'bg-accent text-accent-ink ring-1 ring-accent' : 'bg-subtle text-ink-2 hover:bg-inset')}>{r}</button>
                      ))}
                    </div></div>
                  <Button type="submit" block size="lg" iconRight="arrow_forward">{mode === 'signup' ? 'Create account' : 'Sign in'}</Button>
                  <button type="button" onClick={continueAsGuest} className="mt-3 w-full text-center text-xs font-semibold text-ink-3 hover:text-ink">Continue as guest</button>
                  <p className="mt-3 text-center text-[11px] text-ink-3">Already have an account? <button type="button" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')} className="text-accent font-semibold underline underline-offset-4">{mode === 'signin' ? 'Create an account' : 'Sign in instead'}</button></p>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}


function CourseCard({ course }: { course: (typeof COURSES)[number] }) {
  const TypeDef = TYPE_MAP[course.type];
  return (
    <motion.div whileHover={{ y: -6 }} className="group relative rounded-2xl overflow-hidden border border-line bg-surface shadow-card">
      <div className="h-40 bg-subtle relative">
        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-ink-2 uppercase tracking-wider" style={{ background: `linear-gradient(135deg, ${TypeDef.hue}22, ${TypeDef.hue}44)` }}>
          {TypeDef.short}
        </div>
        <span className="absolute top-2 right-2 rounded-lg px-2 py-0.5 bg-ink/90 text-canvas text-[10px] font-medium">{course.price === 0 ? 'Free' : '$' + course.price.toLocaleString('en-US')}</span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-ink line-clamp-1">{course.title}</h3>
        <p className="mt-1 text-xs text-ink-3">{course.instructor.name} · {course.level}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-accent">{course.rating.toFixed(1)}</span>
          <Button size="xs" variant="ghost" icon="chevron_right" />
        </div>
      </div>
    </motion.div>
  );
}

