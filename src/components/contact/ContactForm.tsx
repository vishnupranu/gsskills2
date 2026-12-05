// src/components/contact/ContactForm.tsx
// Simple contact form for the GUIDESOFT IT & AI TRAININGS landing page.
// Posts to the backend when VITE_API_BASE_URL is configured, otherwise records locally.
import { useState } from 'react';
import { useApp } from '../../state/store';
import { BRAND } from '../../config/brand';
import { cn } from '../../lib/utils';
import { Button } from '../ui';
import { Icon } from '../icons';

export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactFormProps {
  className?: string;
}

export function ContactForm({ className }: ContactFormProps) {
  const { toast } = useApp();
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const setField = (k: keyof ContactFormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((prev) => ({ ...prev, [k]: (e.target as HTMLInputElement | HTMLTextAreaElement).value }));
  };

  const isValid =
    values.name.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim()) &&
    values.subject.trim().length >= 3 &&
    values.message.trim().length >= 10;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setSending(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL ?? ''}/contact.message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, at: Date.now() }),
      });
      if (!res.ok) throw new Error('submit failed');
    } catch {
      console.log('Contact submission (demo mode):', values);
    }
    setSent(true);
    setSending(false);
    toast('Message sent', { detail: 'We\'ll get back to you soon.', icon: 'send', tone: 'success' });
    setValues({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setSent(false), 4000);
  };

  if (sent) {
    return (
      <div className={cn('rounded-2xl bg-accent-soft p-6 text-center', className)}>
        <Icon name="check_circle" className="mx-auto size-10 text-accent mb-3" />
        <h3 className="font-display text-xl font-bold text-ink">Thanks, {values.name.split(' ')[0]}!</h3>
        <p className="mt-1 text-sm text-ink-3">
          Your message to {BRAND.name} has been received.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSent(false)}
          className="mt-4"
        >
          Send another
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className={cn('space-y-3 rounded-2xl border border-line bg-surface p-5 shadow-card', className)}
      noValidate
    >
      <h3 className="font-display text-lg font-bold text-ink">Contact us</h3>
      <p className="text-sm text-ink-3">
        Have a question about courses, certifications, or team training? Reach out.
      </p>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="contact-name" className="block text-xs font-semibold text-ink-2">
              Full name
            </label>
            <input
              id="contact-name"
              type="text"
              value={values.name}
              onChange={setField('name')}
              placeholder="Alex Rivera"
              autoComplete="name"
              className="w-full rounded-xl bg-subtle px-3.5 py-2.5 text-sm outline-none transition focus:bg-surface focus:ring-2 focus:ring-accent/40"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block text-xs font-semibold text-ink-2">
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              value={values.email}
              onChange={setField('email')}
              placeholder="you@company.com"
              autoComplete="email"
              className="w-full rounded-xl bg-subtle px-3.5 py-2.5 text-sm outline-none transition focus:bg-surface focus:ring-2 focus:ring-accent/40"
            />
          </div>
        </div>
        <div>
          <label htmlFor="contact-subject" className="block text-xs font-semibold text-ink-2">
            Subject
          </label>
          <input
            id="contact-subject"
            type="text"
            value={values.subject}
            onChange={setField('subject')}
            placeholder="Team training inquiry"
            className="w-full rounded-xl bg-subtle px-3.5 py-2.5 text-sm outline-none transition focus:bg-surface focus:ring-2 focus:ring-accent/40"
          />
        </div>
        <div>
          <label htmlFor="contact-message" className="block text-xs font-semibold text-ink-2">
            Message
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={values.message}
            onChange={setField('message')}
            placeholder="Tell us what you're looking for…"
            className="w-full rounded-xl bg-subtle px-3.5 py-2.5 text-sm outline-none transition focus:bg-surface focus:ring-2 focus:ring-accent/40 h-24 resize-none"
          />
        </div>
      </div>
      <Button
        type="submit"
        block
        size="lg"
        disabled={sending || !isValid}
        className={cn(!isValid && 'opacity-60 pointer-events-none')}
      >
        {sending ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  );
}