import type { CSSProperties } from 'react';
import type { CourseTypeDef, CourseTypeId } from '../types';
import { luminance, mixHex, readableInk } from '../lib/utils';

export const COURSE_TYPES: CourseTypeDef[] = [
  {
    id: 'video',
    name: 'Video course',
    short: 'Video',
    icon: 'smart_display',
    hue: '#2f6bff',
    cta: 'Start watching',
    format: 'On-demand HD lessons',
    tagline: 'Pre-recorded lessons you can watch anytime — with captions, downloads and offline playback.',
    popular: true,
  },
  {
    id: 'live',
    name: 'Live cohort',
    short: 'Live',
    icon: 'live_tv',
    hue: '#ef3b4f',
    cta: 'Reserve seat',
    format: 'Live sessions + peers',
    tagline: 'Scheduled live classes with an instructor and classmates. Ask questions in real time, rewatch later.',
    popular: true,
  },
  {
    id: 'bootcamp',
    name: 'Bootcamp',
    short: 'Bootcamp',
    icon: 'local_fire_department',
    hue: '#f26b1d',
    cta: 'Apply now',
    format: 'Intensive · career-focused',
    tagline: 'Multi-week, mentor-led programs with deadlines, projects and career support built to get you job-ready.',
    popular: true,
  },
  {
    id: 'workshop',
    name: 'Workshop',
    short: 'Workshop',
    icon: 'handyman',
    hue: '#7a8f1e',
    cta: 'Book spot',
    format: 'One-day hands-on',
    tagline: 'Short, practical sessions where you build something real in a single day.',
  },
  {
    id: 'interactive',
    name: 'Interactive lab',
    short: 'Interactive',
    icon: 'terminal',
    hue: '#0697c2',
    cta: 'Open lab',
    format: 'Hands-on in browser',
    tagline: 'Learn by doing in an in-browser sandbox with instant feedback. Nothing to install.',
    popular: true,
  },
  {
    id: 'selfpaced',
    name: 'Self-paced course',
    short: 'Self-paced',
    icon: 'schedule',
    hue: '#0e9f8e',
    cta: 'Start learning',
    format: 'Readings + exercises',
    tagline: 'Text, exercises and quizzes. Move at your own speed with lifetime access.',
  },
  {
    id: 'micro',
    name: 'Micro-course',
    short: 'Micro',
    icon: 'bolt',
    hue: '#e0a800',
    cta: 'Start now',
    format: 'Under 2 hours',
    tagline: 'Bite-sized lessons that fit in a coffee break and finish in one sitting.',
  },
  {
    id: 'certification',
    name: 'Certification',
    short: 'Certification',
    icon: 'workspace_premium',
    hue: '#7c4dff',
    cta: 'Start exam prep',
    format: 'Exam + verified badge',
    tagline: 'Structured prep, mock exams and a verified certificate the moment you pass.',
  },
  {
    id: 'audio',
    name: 'Audio course',
    short: 'Audio',
    icon: 'headphones',
    hue: '#c13bd6',
    cta: 'Listen now',
    format: 'Listen anywhere',
    tagline: 'Narrated, podcast-style episodes made for walks, commutes and chores.',
  },
  {
    id: 'masterclass',
    name: 'Masterclass',
    short: 'Masterclass',
    icon: 'stars',
    hue: '#b7791f',
    cta: 'Watch now',
    format: 'Signature series · 4K',
    tagline: 'Cinematic, high-production series from leading practitioners, with workbooks and stems.',
  },
  {
    id: 'mentorship',
    name: 'Mentorship',
    short: 'Mentorship',
    icon: 'diversity_3',
    hue: '#e8458b',
    cta: 'Book session',
    format: '1:1 private sessions',
    tagline: 'Private sessions with a practitioner who reviews your work and maps your next move.',
  },
  {
    id: 'degree',
    name: 'Degree',
    short: 'Degree',
    icon: 'school',
    hue: '#475569',
    cta: 'Apply now',
    format: 'Accredited · part-time',
    tagline: 'Accredited online degrees with live seminars, studios and a supervised thesis.',
  },
  {
    id: 'project',
    name: 'Project course',
    short: 'Project',
    icon: 'rocket_launch',
    hue: '#16a34a',
    cta: 'Start building',
    format: 'Build real projects',
    tagline: 'Learn by shipping: milestone projects with code review and feedback on every step.',
  },
  {
    id: 'ebook',
    name: 'E-book course',
    short: 'E-book',
    icon: 'menu_book',
    hue: '#8a5a44',
    cta: 'Read now',
    format: 'Read + audio companion',
    tagline: 'Illustrated digital books with highlights, notes and an optional audio companion.',
  },
];

export const TYPE_MAP: Record<CourseTypeId, CourseTypeDef> = Object.fromEntries(
  COURSE_TYPES.map((t) => [t.id, t]),
) as Record<CourseTypeId, CourseTypeDef>;

/** CSS variables consumed by the `.tone` classes in index.css (light + dark pairs). */
export function toneVars(hue: string): CSSProperties {
  const solidDark = mixHex(hue, '#ffffff', 0.1);
  return {
    '--t-bg-l': mixHex(hue, '#ffffff', 0.87),
    '--t-fg-l': mixHex(hue, '#0b0c0f', 0.3),
    '--t-ring-l': mixHex(hue, '#ffffff', 0.68),
    '--t-solid-l': hue,
    '--t-on-l': readableInk(hue),
    '--t-bg-d': mixHex(hue, '#0b0c0f', 0.8),
    '--t-fg-d': mixHex(hue, '#ffffff', 0.46),
    '--t-ring-d': mixHex(hue, '#0b0c0f', 0.6),
    '--t-solid-d': solidDark,
    '--t-on-d': readableInk(solidDark),
  } as CSSProperties;
}

/** Pick black or white ink for an arbitrary brand colour */
export function inkOn(bg: string): string {
  return luminance(bg) > 0.4 ? '#101216' : '#ffffff';
}
