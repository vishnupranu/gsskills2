import type { IconName } from './components/icons';

export type { IconName };

export type CourseTypeId =
  | 'video'
  | 'selfpaced'
  | 'live'
  | 'bootcamp'
  | 'workshop'
  | 'micro'
  | 'certification'
  | 'audio'
  | 'interactive'
  | 'masterclass'
  | 'mentorship'
  | 'degree'
  | 'project'
  | 'ebook';

export type Level = 'Beginner' | 'Intermediate' | 'Advanced' | 'All levels';

export type Category =
  | 'Development'
  | 'Data & AI'
  | 'Design'
  | 'Business'
  | 'Marketing'
  | 'Music'
  | 'Photography'
  | 'Languages'
  | 'Personal growth';

export type ViewId =
  | 'discover'
  | 'learning'
  | 'live'
  | 'saved'
  | 'certificates'
  | 'share'
  | 'design'
  | 'profile';

export type Role = 'learner' | 'instructor' | 'admin';

export interface Account {
  id: string;
  name: string;
  email: string;
  role: Role;
  provider: 'email' | 'google' | 'apple' | 'guest';
  createdAt: number;
}

export interface Order {
  id: string;
  courseId: string;
  amount: number;
  method: 'paypal' | 'demo';
  payer?: string;
  at: number;
}

export type SortId = 'popular' | 'rating' | 'price-asc' | 'price-desc' | 'shortest';
export type DeviceMode = 'web' | 'tablet' | 'mobile';
export type Theme = 'light' | 'dark';

export type ChannelId =
  | 'whatsapp'
  | 'facebook'
  | 'x'
  | 'linkedin'
  | 'telegram'
  | 'instagram'
  | 'threads'
  | 'messenger'
  | 'reddit'
  | 'pinterest'
  | 'snapchat'
  | 'tiktok'
  | 'discord'
  | 'line'
  | 'vk'
  | 'bluesky'
  | 'mastodon'
  | 'tumblr'
  | 'email'
  | 'sms'
  | 'copy';

export interface Instructor {
  name: string;
  role: string;
  initials: string;
  hue: string;
}

export interface CourseModule {
  title: string;
  lessons: string[];
}

export interface CourseMeta {
  icon: IconName;
  label: string;
  value: string;
}

export interface CourseDate {
  month: string;
  day: number;
  time: string;
  /** timestamp used for sorting */
  iso: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  type: CourseTypeId;
  category: Category;
  level: Level;
  duration: string;
  hours: number;
  units: number;
  rating: number;
  reviews: number;
  learners: number;
  price: number;
  instructor: Instructor;
  /** type-specific one-liner shown on the card */
  highlight: string;
  highlightIcon: IconName;
  /** type-specific tiles shown in the detail sheet */
  meta: CourseMeta[];
  outcomes: string[];
  syllabus: CourseModule[];
  language: string;
  updated: string;
  certificate: boolean;
  date?: CourseDate;
  seatsLeft?: number;
  seatsTotal?: number;
}

export interface CourseTypeDef {
  id: CourseTypeId;
  name: string;
  short: string;
  icon: IconName;
  hue: string;
  cta: string;
  format: string;
  tagline: string;
  popular?: boolean;
}

export interface Enrollment {
  progress: number;
  lastLesson: string;
  enrolledAt: number;
}

export interface Certificate {
  id: string;
  courseId: string;
  issuedAt: string;
}

export interface ShareRecord {
  id: string;
  kind: 'course' | 'certificate';
  refId: string;
  channel: ChannelId;
  at: number;
}

export interface ShareTarget {
  kind: 'course' | 'certificate';
  id: string;
}

export interface ToastItem {
  id: string;
  title: string;
  detail?: string;
  icon?: IconName;
  tone?: 'default' | 'success' | 'accent';
}

/* ---------------------------------------------------------------- multi-tenant foundation (Milestone 1) */

export interface Org {
  orgId: string;
  name: string;
  slug: string;
  plan: string;
  status: string;
  ownerId: string | null;
  createdAt: string;
}

export interface Membership {
  userId: string;
  email: string;
  fullName: string;
  role: string;
  status: 'active' | 'invited' | 'left' | 'removed';
  invitedAt: string | null;
  joinedAt: string | null;
}

export interface OrgRole {
  id: string;
  key: string;
  name: string;
  description: string | null;
  builtin: boolean;
  permissionKeys: string[];
}

export interface Permission {
  key: string;
  resource: string;
  action: string;
  description: string;
}

export interface Session {
  token: string;
  userId: string;
  email: string;
  expiresAt: string;
}

export interface TenantContext {
  orgId: string | null;
  userId: string;
}
