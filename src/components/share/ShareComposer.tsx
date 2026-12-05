import { useEffect, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../state/store';
import type { ChannelId, Course, ShareTarget } from '../../types';
import { CHANNELS, CHANNEL_BY_ID, MORE_CHANNELS, POPULAR_CHANNELS } from '../../data/channels';
import type { Channel } from '../../data/channels';
import { COURSE_BY_ID, COURSES } from '../../data/courses';
import { TYPE_MAP } from '../../data/courseTypes';
import {
  MESSAGE_SUGGESTIONS,
  buildShareUrl,
  canNativeShare,
  composeShare,
  copyText,
  describeTarget,
  isHosted,
  nativeShare,
} from '../../lib/share';
import { searchCourses } from '../../lib/filter';
import { cn, formatPrice } from '../../lib/utils';
import { BrandGlyph, DrawCheck, Icon } from '../icons';
import { Button, IconButton, Sheet, TypeBadge, spring } from '../ui';
import { CourseThumb } from '../course/CourseCover';

/* ------------------------------------------------------------------ channel tile */
function ChannelGlyph({ channel, className }: { channel: Channel; className?: string }) {
  if (channel.brand) return <BrandGlyph id={channel.brand} className={className} />;
  const name = channel.id === 'email' ? 'mail' : channel.id === 'sms' ? 'sms' : 'link';
  return <Icon name={name} className={className} />;
}

function ChannelButton({
  channel,
  active,
  onClick,
  layoutKey,
}: {
  channel: Channel;
  active: boolean;
  onClick: () => void;
  layoutKey: string;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      aria-pressed={active}
      aria-label={channel.name}
      className="relative flex w-[52px] shrink-0 flex-col items-center gap-1.5 py-1"
    >
      <span className="relative grid place-items-center">
        <span
          className="grid size-11 place-items-center rounded-full shadow-sm ring-1 ring-black/10"
          style={{ backgroundColor: channel.color, color: channel.ink }}
        >
          <ChannelGlyph channel={channel} className="size-[22px]" />
        </span>
        {active && (
          <motion.span
            layoutId={`ch-ring-${layoutKey}`}
            className="pointer-events-none absolute -inset-1 rounded-full ring-2 ring-accent"
            transition={spring}
          />
        )}
      </span>
      <span className={cn('max-w-full truncate text-[10px] font-medium', active ? 'font-semibold text-ink' : 'text-ink-3')}>
        {channel.name}
      </span>
    </motion.button>
  );
}

function ChannelPicker({
  value,
  onChange,
  defaultMore,
}: {
  value: ChannelId;
  onChange: (id: ChannelId) => void;
  defaultMore: boolean;
}) {
  const [more, setMore] = useState(defaultMore);
  const key = useId();
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold text-ink-2">Share to</span>
        <button type="button" onClick={() => setMore((m) => !m)} className="text-xs font-semibold text-accent">
          {more ? 'Fewer networks' : `All ${CHANNELS.length} networks`}
        </button>
      </div>
      <div className="no-scrollbar -mx-1 flex gap-0.5 overflow-x-auto px-1">
        {POPULAR_CHANNELS.map((ch) => (
          <ChannelButton key={ch.id} channel={ch} active={value === ch.id} onClick={() => onChange(ch.id)} layoutKey={key} />
        ))}
        {!more && (
          <button
            type="button"
            onClick={() => setMore(true)}
            className="flex w-[52px] shrink-0 flex-col items-center gap-1.5 py-1"
          >
            <span className="grid size-11 place-items-center rounded-full bg-subtle text-ink-2 ring-1 ring-line">
              <Icon name="apps" className="size-[22px]" />
            </span>
            <span className="text-[10px] font-medium text-ink-3">More</span>
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {more && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="mt-1 grid grid-cols-4 gap-y-1 rounded-2xl bg-subtle/60 p-1.5 @phablet:grid-cols-5">
              {MORE_CHANNELS.map((ch) => (
                <ChannelButton key={ch.id} channel={ch} active={value === ch.id} onClick={() => onChange(ch.id)} layoutKey={key} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ message preview */
function Preview({ composed, compact }: { composed: ReturnType<typeof composeShare>; compact?: boolean }) {
  // The message body keeps its emoji for the receiving app; the on-screen preview draws an icon instead
  // so it looks right even on systems without an emoji font.
  const [intro, ...rest] = composed.text.split('\n\n');
  const details = rest.join('\n\n').replace(/^🎓 /, '');
  return (
    <div className="chat-paper rounded-2xl p-3 ring-1 ring-line">
      <div className="ml-auto max-w-[94%] rounded-2xl rounded-br-md bg-[#d9fdd3] px-3 py-2 text-[13px] leading-relaxed text-[#111b21] shadow-sm dark:bg-[#005c4b] dark:text-[#e9edef]">
        <p className={cn('whitespace-pre-line', compact && 'line-clamp-3')}>{intro}</p>
        <p className="mt-2 flex gap-1.5">
          <Icon name="school" className="mt-0.5 size-4 shrink-0" />
          <span className={cn('whitespace-pre-line', compact && 'line-clamp-3')}>{details}</span>
        </p>
        <p className="mt-1 truncate text-[12px] text-[#027eb5] underline dark:text-[#53bdeb]">{composed.url}</p>
        <p className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-[#667781] dark:text-[#99b2a8]">
          9:41
          <Icon name="done_all" className="size-3 text-[#53bdeb]" />
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ course picker (page variant) */
function CoursePicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const base = q.trim() ? searchCourses(q) : COURSES;
    const current = base.find((c) => c.id === value);
    const rest = base.filter((c) => c.id !== value).slice(0, 40);
    return current ? [current, ...rest] : rest;
  }, [q, value]);
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold text-ink-2" htmlFor="share-course-filter">
        Course to share
      </label>
      <div className="relative mb-2.5">
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
        <input
          id="share-course-filter"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter courses…"
          className="h-9 w-full rounded-xl bg-subtle pr-3 pl-9 text-sm outline-none transition focus:ring-2 focus:ring-accent/40"
        />
      </div>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {list.map((c) => {
          const active = c.id === value;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onChange(c.id)}
              aria-pressed={active}
              className={cn(
                'flex w-44 shrink-0 items-center gap-2.5 rounded-2xl p-2 text-left transition-all',
                active ? 'bg-accent-soft ring-2 ring-accent' : 'bg-subtle/70 hover:bg-subtle',
              )}
            >
              <CourseThumb course={c} className="h-11 w-16 shrink-0 rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-xs leading-tight font-semibold">{c.title}</span>
                <span className="mt-0.5 block text-[10px] text-ink-3">{TYPE_MAP[c.type].short}</span>
              </span>
            </button>
          );
        })}
        {list.length === 0 && <p className="py-4 text-sm text-ink-3">No courses match “{q}”.</p>}
      </div>
    </div>
  );
}

function CourseMini({ course }: { course: Course }) {
  const type = TYPE_MAP[course.type];
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-subtle/70 p-2.5">
      <CourseThumb course={course} className="h-14 w-22 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 font-display text-sm font-bold">{course.title}</p>
        <p className="mt-0.5 truncate text-xs text-ink-3">
          {course.instructor.name} · {formatPrice(course.price)}
        </p>
        <div className="mt-1">
          <TypeBadge type={type} size="xs" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ success state */
function ShareSuccess({
  channel,
  mode,
  composed,
  onAgain,
  onClose,
}: {
  channel: Channel;
  mode: 'opened' | 'copied';
  composed: ReturnType<typeof composeShare>;
  onAgain: () => void;
  onClose?: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center px-6 pt-6 pb-5 text-center"
    >
      <div className="relative grid size-16 place-items-center rounded-full bg-success-soft text-success">
        <DrawCheck className="size-8" />
        <motion.span
          className="absolute inset-0 rounded-full ring-2 ring-success"
          initial={{ scale: 0.8, opacity: 0.8 }}
          animate={{ scale: 1.8, opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold">
        {mode === 'opened' ? `Ready to send on ${channel.name}` : `Copied for ${channel.name}`}
      </h3>
      <p className="mt-1 max-w-xs text-sm text-ink-3">
        {mode === 'opened'
          ? 'A new tab opened with your message and link pre-filled. Choose a contact and hit send.'
          : (channel.hint ?? 'Your message and link are on the clipboard — paste them wherever you like.')}
      </p>
      <div className="mt-5 flex w-full flex-col gap-2 @phablet:flex-row">
        <Button
          variant="soft"
          className="w-full @phablet:w-auto @phablet:flex-1"
          icon="content_copy"
          onClick={() => void copyText(composed.full)}
        >
          Copy message
        </Button>
        <Button variant="primary" className="w-full @phablet:w-auto @phablet:flex-1" icon="share" onClick={onAgain}>
          Share again
        </Button>
      </div>
      {mode === 'copied' && channel.appUrl && (
        <a
          href={channel.appUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
        >
          Open {channel.name}
          <Icon name="arrow_outward" className="size-3.5" />
        </a>
      )}
      {onClose && (
        <button type="button" onClick={onClose} className="mt-4 text-xs font-semibold text-ink-3 hover:text-ink">
          Done
        </button>
      )}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ composer */
export function ShareComposer({
  target,
  variant,
  onClose,
  onPickCourse,
}: {
  target: ShareTarget;
  variant: 'sheet' | 'page';
  onClose?: () => void;
  onPickCourse?: (id: string) => void;
}) {
  const { user, setShareName, certificates, logShare, toast } = useApp();
  const isSheet = variant === 'sheet';
  const [channelId, setChannelId] = useState<ChannelId>('whatsapp');
  const [message, setMessage] = useState(MESSAGE_SUGGESTIONS[0]);
  const [recipient, setRecipient] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<{ mode: 'opened' | 'copied'; channel: Channel } | null>(null);

  useEffect(() => setResult(null), [target.id, target.kind]);

  const info = useMemo(() => describeTarget(target, certificates), [target, certificates]);
  const composed = useMemo(
    () => composeShare(target, { message, recipient, sender: user.shareName }, certificates),
    [target, message, recipient, user.shareName, certificates],
  );
  const channel = CHANNEL_BY_ID[channelId];
  const href = buildShareUrl(channelId, composed, phone);
  const isAnchor = channel.kind === 'intent' || channel.kind === 'mailto' || channel.kind === 'sms';
  const label =
    channel.kind === 'copy'
      ? 'Copy link'
      : channel.kind === 'copy-open'
        ? `Copy & open ${channel.name}`
        : channel.id === 'email'
          ? 'Share via email'
          : channel.id === 'sms'
            ? 'Share via SMS'
            : `Share on ${channel.name}`;

  const finish = (ch: Channel, mode: 'opened' | 'copied') => {
    logShare(target, ch.id);
    setResult({ mode, channel: ch });
    toast(mode === 'opened' ? `Opened ${ch.name}` : `Copied for ${ch.name}`, {
      detail: composed.title,
      icon: 'share',
      tone: 'success',
    });
  };

  const handlePrimary = async () => {
    if (channel.kind === 'copy') {
      await copyText(composed.url);
      finish(channel, 'copied');
      return;
    }
    if (channel.kind === 'copy-open') {
      await copyText(composed.full);
      window.open(channel.appUrl, '_blank', 'noopener,noreferrer');
      finish(channel, 'copied');
    }
  };

  const copyMessage = async () => {
    await copyText(composed.full);
    toast('Message copied', { detail: 'Paste it anywhere', icon: 'content_copy', tone: 'accent' });
  };

  const primary = (
    <div className="flex items-center gap-2">
      {isAnchor && href ? (
        <Button
          href={href}
          external={channel.kind === 'intent'}
          block
          size="lg"
          variant="soft"
          className="flex-1 shadow-none hover:brightness-105"
          style={{ backgroundColor: channel.color, color: channel.ink }}
          onClick={() => finish(channel, 'opened')}
        >
          <ChannelGlyph channel={channel} className="size-5" />
          {label}
        </Button>
      ) : (
        <Button
          block
          size="lg"
          variant="soft"
          className="flex-1 shadow-none hover:brightness-105"
          style={{ backgroundColor: channel.color, color: channel.ink }}
          onClick={() => void handlePrimary()}
        >
          <ChannelGlyph channel={channel} className="size-5" />
          {label}
        </Button>
      )}
      <IconButton icon="content_copy" label="Copy message" variant="soft" size="lg" onClick={() => void copyMessage()} />
      {canNativeShare() && (
        <IconButton
          icon="more_horiz"
          label="More share options"
          variant="soft"
          size="lg"
          onClick={async () => {
            const ok = await nativeShare(composed);
            if (ok) finish(channel, 'opened');
          }}
        />
      )}
    </div>
  );

  const form = (
    <div className="space-y-4">
      {isSheet ? info.course && <CourseMini course={info.course} /> : onPickCourse && <CoursePicker value={target.id} onChange={onPickCourse} />}

      <ChannelPicker value={channelId} onChange={setChannelId} defaultMore={!isSheet} />

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-ink-2" htmlFor={`share-msg-${variant}`}>
          Your note
        </label>
        <textarea
          id={`share-msg-${variant}`}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={280}
          placeholder="Add a personal note…"
          className="w-full resize-none rounded-2xl bg-subtle px-3.5 py-2.5 text-sm leading-relaxed outline-none transition focus:bg-surface focus:ring-2 focus:ring-accent/40"
        />
        <div className="no-scrollbar -mx-1 mt-2 flex gap-1.5 overflow-x-auto px-1">
          {MESSAGE_SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setMessage(s)}
              className={cn(
                'shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors',
                message === s ? 'bg-accent text-accent-ink' : 'bg-subtle text-ink-2 hover:bg-inset',
              )}
            >
              {['Thought you’d love this', 'Let’s take it together', 'Great for your career', 'A gift for you'][i]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 @phablet:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-ink-3">To (optional)</span>
          <input
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="Friend’s name"
            className="h-10 w-full rounded-xl bg-subtle px-3 text-sm outline-none transition focus:bg-surface focus:ring-2 focus:ring-accent/40"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-ink-3">From</span>
          <input
            value={user.shareName}
            onChange={(e) => setShareName(e.target.value)}
            placeholder="Your name"
            className="h-10 w-full rounded-xl bg-subtle px-3 text-sm outline-none transition focus:bg-surface focus:ring-2 focus:ring-accent/40"
          />
        </label>
      </div>

      <AnimatePresence initial={false}>
        {channelId === 'whatsapp' && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-ink-3">
                <BrandGlyph id="whatsapp" className="size-3.5 text-whatsapp" />
                WhatsApp number (optional)
              </span>
              <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 123 4567 — leave empty to pick a chat"
                className="h-10 w-full rounded-xl bg-subtle px-3 text-sm outline-none transition focus:bg-surface focus:ring-2 focus:ring-accent/40"
              />
            </label>
          </motion.div>
        )}
      </AnimatePresence>

      {isSheet && (
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-ink-2">Preview</span>
          <Preview composed={composed} compact />
        </div>
      )}
    </div>
  );

  /* ---- sheet ---- */
  if (isSheet) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between px-4 pb-2">
          <h2 className="font-display text-lg font-bold">Share</h2>
          <IconButton icon="close" label="Close" variant="ghost" size="sm" onClick={onClose} />
        </div>
        {result ? (
          <div className="scroll-pane min-h-0 flex-1 overflow-y-auto">
            <ShareSuccess
              channel={result.channel}
              mode={result.mode}
              composed={composed}
              onAgain={() => setResult(null)}
              onClose={onClose}
            />
          </div>
        ) : (
          <>
            <div className="scroll-pane min-h-0 flex-1 overflow-y-auto px-4 pb-3">{form}</div>
            <div className="shrink-0 border-t border-line bg-surface px-4 py-3">
              {primary}
              <p className="mt-2 text-center text-[11px] text-ink-3">
                {isHosted()
                  ? 'Your link points to this app, so the course opens straight away.'
                  : 'Demo link shown — host this file to get a shareable URL.'}
              </p>
            </div>
          </>
        )}
      </div>
    );
  }

  /* ---- page ---- */
  return (
    <div className="flex flex-col gap-6 @laptop:flex-row">
      <div className="min-w-0 flex-1 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line @laptop:p-6">
        <div className="mb-4">
          <h2 className="font-display text-lg font-bold">Share a course</h2>
          <p className="mt-0.5 text-sm text-ink-3">Pick a course, add a note, choose where to send it. That’s it.</p>
        </div>
        {result && (
          <div className="mb-4 overflow-hidden rounded-2xl ring-1 ring-line">
            <ShareSuccess
              channel={result.channel}
              mode={result.mode}
              composed={composed}
              onAgain={() => setResult(null)}
            />
          </div>
        )}
        {form}
        <div className="mt-5">{primary}</div>
      </div>

      <aside className="w-full shrink-0 space-y-4 @laptop:w-[340px]">
        <div className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold tracking-wider text-ink-3 uppercase">Message preview</h3>
            <span className="flex items-center gap-1 text-[11px] font-semibold text-ink-3">
              <ChannelGlyph channel={channel} className="size-3.5" />
              {channel.name}
            </span>
          </div>
          <Preview composed={composed} />
          <p className="mt-3 text-xs leading-relaxed text-ink-3">
            {channel.hint ??
              'Networks that support pre-filled text open with everything ready. The rest get the message copied to your clipboard.'}
          </p>
        </div>

        <RecentShares />
      </aside>
    </div>
  );
}

function RecentShares() {
  const { history } = useApp();
  if (history.length === 0) return null;
  return (
    <div className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
      <h3 className="mb-3 text-xs font-semibold tracking-wider text-ink-3 uppercase">Recently shared</h3>
      <ul className="space-y-2.5">
        {history.slice(0, 5).map((h) => {
          const ch = CHANNEL_BY_ID[h.channel];
          const course = h.kind === 'course' ? COURSE_BY_ID[h.refId] : undefined;
          return (
            <li key={h.id} className="flex items-center gap-2.5">
              <span
                className="grid size-7 shrink-0 place-items-center rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: ch.color, color: ch.ink }}
              >
                <ChannelGlyph channel={ch} className="size-3.5" />
              </span>
              <span className="min-w-0 flex-1 truncate text-xs font-medium">
                {course?.title ?? (h.kind === 'certificate' ? 'Certificate' : 'Course')}
              </span>
              <span className="shrink-0 text-[11px] text-ink-3">
                {new Date(h.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ modal / bottom sheet wrapper */
export function ShareSheet() {
  const { shareTarget, closeShare } = useApp();
  return (
    <Sheet open={!!shareTarget} onClose={closeShare} variant="modal" label="Share" className="w-[min(560px,100%)]">
      {shareTarget && (
        <ShareComposer
          key={`${shareTarget.kind}-${shareTarget.id}`}
          target={shareTarget}
          variant="sheet"
          onClose={closeShare}
        />
      )}
    </Sheet>
  );
}
