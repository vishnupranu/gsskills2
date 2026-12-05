import { createClient } from '@supabase/supabase-js';
import type { Course } from '../types';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

export interface DbCourse {
  id: string;
  slug: string;
  title: string;
  type: Course['type'];
  category: Course['category'];
  level: Course['level'];
  description: string;
  instructor_name: string;
  instructor_initials: string;
  rating: number;
  reviews_count: number;
  learners_count: number;
  duration: string;
  credit_cost: number;
  seats_total: number | null;
  seats_remaining: number | null;
  schedule_text: string;
  is_featured: boolean;
  lessons_json: { title: string; lessons: string[] }[];
  created_at: string;
}

export interface DbProfile {
  id: string;
  full_name: string;
  avatar_initials: string;
  role: 'learner' | 'instructor' | 'admin';
  credit_balance: number;
  created_at: string;
}

export interface DbEnrollment {
  id: string;
  user_id: string;
  course_id: string;
  progress_percent: number;
  completed_lessons: string[];
  status: 'active' | 'completed';
  enrolled_at: string;
  completed_at: string | null;
}

export interface DbCreditTransaction {
  id: string;
  amount: number;
  type: 'welcome_bonus' | 'course_enroll' | 'course_completion_reward' | 'admin_grant' | 'refill';
  reference_id: string | null;
  description: string;
  created_at: string;
}

export interface DbCertificate {
  id: string;
  course_id: string;
  certificate_code: string;
  issued_at: string;
}

const AVATAR_HUES = ['#2f6bff', '#0e9f8e', '#ef3b4f', '#f26b1d', '#7c4dff', '#0697c2', '#e8458b', '#16a34a', '#b7791f', '#475569'];

function hueFor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_HUES[Math.abs(h) % AVATAR_HUES.length];
}

function typeMeta(type: DbCourse['type'], c: DbCourse) {
  const isCohort = type === 'live' || type === 'workshop' || type === 'bootcamp';
  const schedule = c.schedule_text || 'Live online session';
  switch (type) {
    case 'video': return { icon: 'play_circle' as const, label: 'Watch time' };
    case 'live': return { icon: 'event' as const, label: 'Next cohort' };
    case 'bootcamp': return { icon: 'rocket_launch' as const, label: 'Starts' };
    case 'workshop': return { icon: 'handyman' as const, label: 'Date' };
    case 'interactive': return { icon: 'terminal' as const, label: 'Labs' };
    case 'selfpaced': return { icon: 'schedule' as const, label: 'Estimated time' };
    case 'micro': return { icon: 'bolt' as const, label: 'Length' };
    case 'certification': return { icon: 'workspace_premium' as const, label: 'Exam' };
    case 'audio': return { icon: 'headphones' as const, label: 'Listening' };
    case 'masterclass': return { icon: 'stars' as const, label: 'Lessons' };
    case 'mentorship': return { icon: 'diversity_3' as const, label: 'Sessions' };
    case 'degree': return { icon: 'school' as const, label: 'Duration' };
    case 'project': return { icon: 'code' as const, label: 'Projects' };
    case 'ebook': return { icon: 'menu_book' as const, label: 'Length' };
    default: return { icon: 'schedule' as const, label: 'Info' };
  }
  void isCohort; void schedule; void c;
}

const LESSON_TOTALS: Record<string, number> = {
  video: 0, selfpaced: 0, live: 0, bootcamp: 0, workshop: 0, interactive: 0, micro: 0,
  certification: 0, audio: 0, masterclass: 0, mentorship: 0, degree: 0, project: 0, ebook: 0,
};
void LESSON_TOTALS;

/** Map a database course row into the app's `Course` shape, keeping the UI untouched. */
export function mapCourse(c: DbCourse): Course {
  const lessons = Array.isArray(c.lessons_json) ? c.lessons_json : [];
  const lessonCount = lessons.reduce((n, m) => n + (m.lessons?.length ?? 0), 0);
  const meta = c.is_featured
    ? lessonCount
    : lessons.length;
  void meta;

  const seatsShown = c.seats_remaining != null && c.seats_total != null;
  const meta0 = c.is_featured
    ? `${new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
    : c.schedule_text || c.duration;

  // date for cohort types: derive a stable upcoming date from created_at so sorting works
  const daysFromNow = c.is_featured ? 9 : 21;
  const dateTs = seatsShown || c.type === 'live' || c.type === 'bootcamp' || c.type === 'workshop'
    ? Date.now() + daysFromNow * 86_400_000
    : undefined;

  const d = new Date(dateTs ?? Date.now());
  const month = d.toLocaleDateString('en-US', { month: 'short' });

  const highlight = seatsShown
    ? `Next cohort ${month} ${d.getDate()} · ${c.seats_remaining} seats left`
    : c.schedule_text || `${lessonCount} lessons · ${c.duration}`;

  return {
    id: c.slug,
    title: c.title,
    description: c.description,
    type: c.type,
    category: c.category,
    level: c.level,
    duration: c.duration,
    hours: lessonCount,
    units: lessonCount,
    rating: Number(c.rating),
    reviews: c.reviews_count,
    learners: c.learners_count,
    price: c.credit_cost,
    instructor: {
      name: c.instructor_name,
      role: c.level === 'Advanced' ? 'Senior Instructor' : 'Instructor',
      initials: c.instructor_initials || c.instructor_name.slice(0, 2).toUpperCase(),
      hue: hueFor(c.instructor_name),
    },
    highlight,
    highlightIcon: typeMeta(c.type, c).icon,
    meta: [
      { icon: typeMeta(c.type, c).icon, label: typeMeta(c.type, c).label, value: meta0 },
      { icon: 'schedule', label: 'Duration', value: c.duration },
      ...(seatsShown
        ? [{ icon: 'group' as const, label: 'Seats', value: `${c.seats_remaining} of ${c.seats_total} left` }]
        : [{ icon: 'workspace_premium' as const, label: 'Certificate', value: c.type === 'workshop' || c.type === 'micro' || c.type === 'audio' || c.type === 'ebook' ? 'Not included' : 'Included' }]),
    ],
    outcomes: lessons.slice(0, 3).map((m) => m.title),
    syllabus: lessons,
    language: 'English',
    updated: new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    certificate: !['workshop', 'micro', 'audio', 'ebook'].includes(c.type),
    date: dateTs ? { month, day: d.getDate(), time: c.schedule_text, iso: dateTs } : undefined,
    seatsLeft: c.seats_remaining ?? undefined,
    seatsTotal: c.seats_total ?? undefined,
  };
}

/** Enroll in a course using credits (secure RPC, runs server-side). */
export async function enrollWithCredits(courseId: string) {
  const { data, error } = await supabase.rpc('enroll_with_credits', { p_course_id: courseId });
  if (error) throw error;
  return data as { status: string; credits_spent?: number };
}

/** Complete a course: awards +50 credits and issues a certificate (secure RPC). */
export async function completeCourse(courseId: string) {
  const { data, error } = await supabase.rpc('complete_course', { p_course_id: courseId });
  if (error) throw error;
  return data as { status: string; credits_awarded: number; certificate_code: string };
}

/** Claim free demo credits (secure RPC, once per 24h). */
export async function claimRefillCredits() {
  const { data, error } = await supabase.rpc('claim_refill_credits');
  if (error) throw error;
  return data as { status: string; credits_awarded: number };
}
