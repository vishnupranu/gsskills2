import type { Certificate, ChannelId, Course, ShareTarget } from '../types';
import { COURSE_BY_ID } from '../data/courses';
import { TYPE_MAP } from '../data/courseTypes';
import { formatPrice } from './utils';

export interface ComposeInput {
  message: string;
  recipient?: string;
  sender?: string;
}

export interface ComposedShare {
  title: string;
  subject: string;
  text: string;
  url: string;
  /** text + link, what gets copied to the clipboard */
  full: string;
}

export const MESSAGE_SUGGESTIONS = [
  'Thought you would love this one — it is exactly what we talked about.',
  'Let’s take this together and compare notes each week.',
  'Great for your next career move. Highly recommend.',
  'Gifting this to you 🎁 Enjoy!',
];

/** Base URL of the running app (falls back to a clean demo URL when opened from a local file). */
export function baseUrl(): string {
  if (typeof window === 'undefined') return 'https://gs-academy.app/';
  const { protocol, host, pathname } = window.location;
  if (protocol === 'http:' || protocol === 'https:') return `${protocol}//${host}${pathname}`;
  return 'https://gs-academy.app/';
}

export const isHosted = () =>
  typeof window !== 'undefined' && /^https?:$/.test(window.location.protocol);

export function appUrlFor(target: ShareTarget): string {
  const base = baseUrl();
  const sep = base.includes('?') ? '&' : '?';
  return target.kind === 'course'
    ? `${base}${sep}course=${encodeURIComponent(target.id)}`
    : `${base}${sep}certificate=${encodeURIComponent(target.id)}`;
}

export function describeTarget(
  target: ShareTarget,
  certificates: Certificate[] = [],
): {
  title: string;
  subtitle: string;
  course?: Course;
  certificate?: Certificate;
} {
  if (target.kind === 'course') {
    const course = COURSE_BY_ID[target.id];
    if (!course) return { title: 'GS Academy', subtitle: 'Learn anything. Share everything.' };
    const type = TYPE_MAP[course.type];
    return {
      title: course.title,
      subtitle: `${type.name} · ${course.duration} · ★ ${course.rating.toFixed(1)} · ${formatPrice(course.price)}`,
      course,
    };
  }
  const certificate = certificates.find((c) => c.id === target.id);
  const course = certificate ? COURSE_BY_ID[certificate.courseId] : undefined;
  return {
    title: course ? `${course.title} — Certificate` : 'GS Academy Certificate',
    subtitle: certificate ? `Issued ${certificate.issuedAt} · ID ${certificate.id}` : '',
    course,
    certificate,
  };
}

/** Build the message body. The link is appended separately so each network can place it properly. */
export function composeShare(
  target: ShareTarget,
  input: ComposeInput,
  certificates: Certificate[] = [],
): ComposedShare {
  const info = describeTarget(target, certificates);
  const url = appUrlFor(target);
  const greeting = input.recipient?.trim() ? `Hey ${input.recipient.trim()}! ` : '';
  const body = input.message.trim() || MESSAGE_SUGGESTIONS[0];
  const sign = input.sender?.trim() ? `\n— ${input.sender.trim()}` : '';
  const lead = target.kind === 'certificate' ? 'I just earned this certificate 🎓' : '🎓';
  const text = `${greeting}${body}\n\n${lead} ${info.title}\n${info.subtitle}${sign}`;
  return {
    title: info.title,
    subject: target.kind === 'course' ? `Check out “${info.title}” on GS Academy` : `I earned “${info.title}” on GS Academy`,
    text,
    url,
    full: `${text}\n\n${url}`,
  };
}

const enc = encodeURIComponent;

function fit(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).trimEnd()}…`;
}

/** Returns the share intent URL for a channel, or null for clipboard-only channels. */
export function buildShareUrl(channel: ChannelId, c: ComposedShare, phone?: string): string | null {
  const { text, url, subject, full } = c;
  switch (channel) {
    case 'whatsapp': {
      const digits = (phone ?? '').replace(/[^\d]/g, '');
      return `https://wa.me/${digits}?text=${enc(full)}`;
    }
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}&quote=${enc(text)}`;
    case 'x':
      return `https://twitter.com/intent/tweet?text=${enc(fit(text, 250))}&url=${enc(url)}`;
    case 'telegram':
      return `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}`;
    case 'threads':
      return `https://www.threads.net/intent/post?text=${enc(fit(full, 480))}`;
    case 'reddit':
      return `https://www.reddit.com/submit?url=${enc(url)}&title=${enc(subject)}`;
    case 'pinterest':
      return `https://pinterest.com/pin/create/button/?url=${enc(url)}&description=${enc(text)}`;
    case 'line':
      return `https://social-plugins.line.me/lineit/share?url=${enc(url)}&text=${enc(text)}`;
    case 'vk':
      return `https://vk.com/share.php?url=${enc(url)}&title=${enc(subject)}&comment=${enc(text)}`;
    case 'bluesky':
      return `https://bsky.app/intent/compose?text=${enc(fit(full, 280))}`;
    case 'mastodon':
      return `https://mastodonshare.com/?text=${enc(full)}`;
    case 'tumblr':
      return `https://www.tumblr.com/widgets/share/tool?canonicalUrl=${enc(url)}&title=${enc(subject)}&caption=${enc(text)}`;
    case 'email':
      return `mailto:?subject=${enc(subject)}&body=${enc(full)}`;
    case 'sms':
      return `sms:?&body=${enc(full)}`;
    default:
      return null;
  }
}

export function linkedInCertUrl(cert: Certificate, course: Course): string {
  const [monthName, , year] = cert.issuedAt.split(/[\s,]+/);
  const month = String(new Date(`${monthName} 1, 2000`).getMonth() + 1).padStart(2, '0');
  return `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${enc(course.title)}&organizationName=GS Academy&issueYear=${year}&issueMonth=${month}&certId=${enc(cert.id)}&certUrl=${enc(appUrlFor({ kind: 'certificate', id: cert.id }))}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export const canNativeShare = () =>
  typeof navigator !== 'undefined' && typeof navigator.share === 'function';

export async function nativeShare(c: ComposedShare): Promise<boolean> {
  try {
    await navigator.share({ title: c.title, text: c.text, url: c.url });
    return true;
  } catch {
    return false;
  }
}
