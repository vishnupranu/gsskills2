import { useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../state/store';
import { COURSE_BY_ID } from '../data/courses';
import { COURSE_TYPES } from '../data/courseTypes';
import { CHANNELS } from '../data/channels';
import { BRAND } from '../config/brand';
import { BrandGlyph, Icon, Logo } from '../components/icons';
import type { IconName } from '../components/icons';
import {
  Avatar,
  Button,
  Counter,
  EmptyState,
  IconButton,
  ProgressBar,
  ProgressRing,
  Segmented,
  Skeleton,
  Switch,
  TypeBadge,
  easeOutExpo,
} from '../components/ui';
import { CourseCard } from '../components/course/CourseCard';

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, ease: easeOutExpo }}
      className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line @laptop:p-6"
    >
      <h2 className="font-display text-lg font-bold">{title}</h2>
      <p className="mt-0.5 mb-4 text-sm text-ink-3">{description}</p>
      {children}
    </motion.section>
  );
}

const TOKENS: { name: string; v: string }[] = [
  { name: 'canvas', v: '--bg-canvas' },
  { name: 'surface', v: '--bg-surface' },
  { name: 'subtle', v: '--bg-subtle' },
  { name: 'inset', v: '--bg-inset' },
  { name: 'ink', v: '--ink' },
  { name: 'ink-2', v: '--ink-2' },
  { name: 'ink-3', v: '--ink-3' },
  { name: 'accent', v: '--accent' },
  { name: 'success', v: '--success' },
  { name: 'warn', v: '--warn' },
  { name: 'danger', v: '--danger' },
  { name: 'whatsapp', v: '--whatsapp' },
];

const ICONS: IconName[] = [
  'explore', 'local_library', 'live_tv', 'bookmark', 'workspace_premium', 'share', 'search', 'notifications',
  'play_circle', 'schedule', 'school', 'terminal', 'headphones', 'stars', 'rocket_launch', 'menu_book',
  'payments', 'lock', 'verified', 'trophy', 'palette', 'bolt', 'groups', 'download',
];

export function DesignSystemView() {
  const { toast } = useApp();
  const [seg, setSeg] = useState<'grid' | 'list'>('grid');
  const [on, setOn] = useState(true);
  const sample = COURSE_BY_ID['design-systems-live'];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 @phablet:px-6 @laptop:py-7">
      <header className="flex items-center gap-4">
        <Logo className="size-14" animated />
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{BRAND.name} design system</h1>
          <p className="mt-0.5 text-sm text-ink-3">Tokens, components and patterns used across web and mobile.</p>
        </div>
      </header>

      <Section id="brand" title="Brand" description="The GS mark: a five-colour ring for the five ways people learn here.">
        <div className="flex flex-wrap items-center gap-6">
          <Logo className="size-24" />
          <div className="flex gap-2">
            {BRAND.ring.map((c) => (
              <div key={c} className="text-center">
                <span className="block size-12 rounded-2xl ring-1 ring-black/10" style={{ background: c }} />
                <span className="mt-1 block font-mono text-[10px] text-ink-3">{c}</span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section id="color" title="Colour tokens" description="Semantic CSS variables; every token has a light and dark value.">
        <div className="grid grid-cols-3 gap-3 @tablet:grid-cols-6">
          {TOKENS.map((t) => (
            <div key={t.name}>
              <span className="block h-14 rounded-2xl ring-1 ring-line" style={{ background: `var(${t.v})` }} />
              <p className="mt-1.5 text-xs font-semibold">{t.name}</p>
              <p className="font-mono text-[10px] text-ink-3">{t.v}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 mb-2 text-xs font-semibold text-ink-2">Course-type tones (14)</p>
        <div className="flex flex-wrap gap-1.5">
          {COURSE_TYPES.map((t) => (
            <TypeBadge key={t.id} type={t} />
          ))}
        </div>
      </Section>

      <Section id="type" title="Typography" description="Plus Jakarta Sans for display, Inter for UI and long-form text.">
        <div className="space-y-2">
          <p className="font-display text-4xl font-extrabold tracking-tight">Display 36 / 800</p>
          <p className="font-display text-2xl font-extrabold tracking-tight">Heading 24 / 800</p>
          <p className="font-display text-lg font-bold">Title 18 / 700</p>
          <p className="text-sm text-ink-2">Body 14 / 400 — The quick brown fox jumps over the lazy dog.</p>
          <p className="text-[11px] font-semibold tracking-wider text-ink-3 uppercase">Overline 11 / 600</p>
        </div>
      </Section>

      <Section id="buttons" title="Buttons" description="Ripple feedback, press scale and consistent sizing (xs → lg).">
        <div className="flex flex-wrap items-center gap-2">
          <Button>Primary</Button>
          <Button variant="ink">Ink</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="whatsapp" icon="send">WhatsApp</Button>
          <Button icon="share" iconRight="arrow_forward">With icons</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button size="xs">XS</Button>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <IconButton icon="bookmark" label="Save" />
          <IconButton icon="bookmark" label="Saved" active />
          <IconButton icon="share" label="Share" variant="outline" />
          <IconButton icon="more_horiz" label="More" variant="ghost" />
        </div>
      </Section>

      <Section id="controls" title="Form controls" description="Inputs, segmented controls and switches.">
        <div className="grid gap-4 @tablet:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink-2">Text input</span>
            <input placeholder="Type something…" className="h-11 w-full rounded-xl bg-subtle px-3.5 text-sm outline-none transition focus:bg-surface focus:ring-2 focus:ring-accent/40" />
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <Segmented
              options={[
                { value: 'grid', label: 'Grid', icon: 'grid_view' },
                { value: 'list', label: 'List', icon: 'view_agenda' },
              ]}
              value={seg}
              onChange={setSeg}
              layoutId="ds-seg"
            />
            <Switch checked={on} onChange={setOn} label="Demo switch" />
          </div>
        </div>
      </Section>

      <Section id="feedback" title="Feedback & data" description="Progress, counters, skeletons, avatars and toasts.">
        <div className="grid gap-5 @tablet:grid-cols-2">
          <div className="space-y-3">
            <ProgressBar value={72} />
            <ProgressBar value={100} tone="success" />
            <div className="flex items-center gap-4">
              <ProgressRing value={64}>
                <span className="text-xs font-bold">64%</span>
              </ProgressRing>
              <p className="font-display text-3xl font-extrabold">
                <Counter value={2000} format={(n) => Math.round(n).toLocaleString('en-US')} />
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex -space-x-2">
              {['Amara Okafor', 'Lucas Meyer', 'Priya Raman', 'Mateo Silva'].map((n, i) => (
                <Avatar key={n} name={n} hue={['#2f6bff', '#ef3b4f', '#0e9f8e', '#7c4dff'][i]} size="lg" className="ring-2 ring-surface" />
              ))}
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <Button size="sm" variant="soft" icon="notifications" onClick={() => toast('This is a toast', { detail: 'Auto-dismisses after 3 seconds', icon: 'check_circle', tone: 'success' })}>
              Show toast
            </Button>
          </div>
        </div>
      </Section>

      <Section id="icons" title="Icons" description="Material Symbols inlined as SVG (outlined + filled), plus 20 brand glyphs.">
        <div className="grid grid-cols-6 gap-2 @tablet:grid-cols-12">
          {ICONS.map((n) => (
            <div key={n} title={n} className="grid aspect-square place-items-center rounded-xl bg-subtle/70 text-ink-2">
              <Icon name={n} className="size-5" />
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {CHANNELS.filter((c) => c.brand).map((c) => (
            <span key={c.id} title={c.name} className="grid size-9 place-items-center rounded-full ring-1 ring-black/10" style={{ background: c.color, color: c.ink }}>
              <BrandGlyph id={c.brand!} className="size-[18px]" />
            </span>
          ))}
        </div>
      </Section>

      <Section id="cards" title="Course card & empty state" description="The core content unit, and what users see when a list is empty.">
        <div className="grid gap-4 @tablet:grid-cols-2">
          {sample && <CourseCard course={sample} />}
          <EmptyState icon="inbox" title="Nothing here yet" description="Empty states explain what goes here and offer a next step." action={<Button size="sm">Take action</Button>} />
        </div>
      </Section>
    </div>
  );
}
