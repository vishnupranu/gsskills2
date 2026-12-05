/**
 * Catalogue generator.
 *
 * Produces a large, realistic, *deterministic* course catalogue (same output on every load) that
 * covers every course type and category. No third-party content is scraped or copied: titles,
 * descriptions and instructors are composed from the topic taxonomy below.
 */
import type { Category, Course, CourseDate, CourseMeta, CourseModule, CourseTypeId, IconName, Level } from '../types';
import { hashString, mulberry32 } from '../lib/utils';

export const TOPICS: Record<Category, string[]> = {
  Development: [
    'JavaScript', 'TypeScript', 'React', 'Next.js', 'Vue', 'Angular', 'Svelte', 'Node.js', 'Python', 'Django',
    'FastAPI', 'Go', 'Rust', 'Java', 'Spring Boot', 'Kotlin', 'Swift', 'Flutter', 'React Native', 'GraphQL',
    'Docker', 'Kubernetes', 'AWS', 'Web Accessibility',
  ],
  'Data & AI': [
    'Machine Learning', 'Deep Learning', 'Prompt Engineering', 'LLM Apps', 'Data Analysis', 'Pandas',
    'SQL Analytics', 'Power BI', 'Tableau', 'Statistics', 'Computer Vision', 'NLP', 'Data Engineering',
    'Apache Spark', 'MLOps', 'Generative AI', 'R Programming', 'Excel Modeling', 'A/B Testing', 'Time Series',
    'Recommender Systems', 'AI Agents',
  ],
  Design: [
    'UX Research', 'UI Design', 'Figma', 'Design Systems', 'Interaction Design', 'Motion Design', 'Typography',
    'Color Theory', 'Brand Identity', 'Illustration', 'Product Design', 'Inclusive Design', 'Web Design',
    'Mobile UI', 'Prototyping', 'Design Thinking', 'Logo Design', '3D Design with Blender', 'Iconography',
    'Information Architecture',
  ],
  Business: [
    'Product Management', 'Project Management', 'Agile & Scrum', 'Leadership', 'Negotiation',
    'Startup Fundamentals', 'Financial Modeling', 'Accounting Basics', 'Business Strategy', 'Operations', 'Sales',
    'Customer Success', 'Pricing Strategy', 'Fundraising', 'Personal Finance', 'Investing', 'Entrepreneurship',
    'Remote Team Management', 'OKRs', 'Business Analytics',
  ],
  Marketing: [
    'Growth Marketing', 'SEO', 'Content Marketing', 'Copywriting', 'Email Marketing', 'Social Media Marketing',
    'Paid Ads', 'Google Ads', 'Meta Ads', 'Brand Strategy', 'Marketing Analytics', 'Influencer Marketing',
    'Video Marketing', 'Community Building', 'Product Marketing', 'Conversion Optimization', 'Affiliate Marketing',
    'Public Relations', 'Newsletter Growth', 'YouTube Growth',
  ],
  Music: [
    'Music Theory', 'Piano', 'Guitar', 'Music Production', 'Mixing & Mastering', 'Songwriting', 'Ableton Live',
    'Logic Pro', 'Sound Design', 'Vocal Training', 'Drums', 'Jazz Improvisation', 'Film Scoring', 'DJing',
    'Ear Training', 'Beat Making',
  ],
  Photography: [
    'Photography Basics', 'Portrait Photography', 'Lightroom', 'Photoshop', 'Street Photography',
    'Landscape Photography', 'Product Photography', 'Smartphone Photography', 'Studio Lighting', 'Video Editing',
    'Premiere Pro', 'DaVinci Resolve', 'Cinematography', 'Drone Filming', 'Wedding Photography', 'Color Grading',
  ],
  Languages: [
    'Spanish', 'French', 'German', 'Japanese', 'Mandarin Chinese', 'Italian', 'Portuguese', 'Korean', 'Arabic',
    'Hindi', 'English Fluency', 'Business English', 'IELTS Prep', 'Sign Language',
  ],
  'Personal growth': [
    'Productivity', 'Public Speaking', 'Mindfulness', 'Time Management', 'Emotional Intelligence',
    'Critical Thinking', 'Creative Writing', 'Career Change', 'Habit Building', 'Stress Management',
    'Communication Skills', 'Memory Techniques', 'Speed Reading', 'Wellbeing at Work',
  ],
};

const TYPES: CourseTypeId[] = [
  'video', 'selfpaced', 'live', 'bootcamp', 'workshop', 'interactive', 'micro',
  'certification', 'audio', 'masterclass', 'mentorship', 'degree', 'project', 'ebook',
];

const TITLES: Record<CourseTypeId, string[]> = {
  video: ['{T}: The Complete Guide', 'Mastering {T}', '{T} Crash Course', 'Modern {T} from Scratch'],
  selfpaced: ['{T} Fundamentals', 'Learn {T} at Your Own Pace', '{T} Essentials'],
  live: ['{T} Live Cohort', '{T}: Live Studio', 'Live {T} Lab'],
  bootcamp: ['{T} Bootcamp', '{T} Career Bootcamp', 'Intensive {T} Bootcamp'],
  workshop: ['{T} in One Day', 'Hands-on {T} Workshop', '{T} Weekend Workshop'],
  interactive: ['{T} Interactive Labs', 'Practice {T} in the Browser', '{T} by Doing'],
  micro: ['{T} in 60 Minutes', '{T} Quick Start', '{T} in a Coffee Break'],
  certification: ['{T} Certification Prep', 'Certified {T} Professional', '{T} Exam Prep'],
  audio: ['{T}: The Audio Course', 'Listen & Learn {T}', '{T} on the Go'],
  masterclass: ['{T} Masterclass', 'The Art of {T}', '{T}: Signature Series'],
  mentorship: ['1:1 {T} Mentorship', '{T} Coaching Program', 'Private {T} Mentoring'],
  degree: ['Professional Diploma in {T}', 'Graduate Certificate in {T}'],
  project: ['Build Real Projects with {T}', '{T} Project Course', 'Ship a {T} Portfolio Project'],
  ebook: ['The {T} Handbook', '{T}: A Visual Guide', 'The Practical {T} Playbook'],
};

const FIRST = [
  'Amara', 'Lucas', 'Priya', 'Mateo', 'Hana', 'Noah', 'Leila', 'Daniel', 'Yuki', 'Sofia', 'Kwame', 'Elena',
  'Arjun', 'Chloe', 'Omar', 'Ingrid', 'Rafael', 'Mei', 'Jonas', 'Zara', 'Tariq', 'Camila', 'Felix', 'Aisha',
  'Viktor', 'Nadia', 'Hugo', 'Fatima', 'Kenji', 'Grace',
];
const LAST = [
  'Okafor', 'Meyer', 'Raman', 'Silva', 'Kobayashi', 'Goldstein', 'Haddad', 'Park', 'Tanaka', 'Morales',
  'Mensah', 'Rostova', 'Kapoor', 'Bennett', 'Farouk', 'Lindqvist', 'Costa', 'Chen', 'Weber', 'Ahmed',
  'Rahman', 'Herrera', 'Novak', 'Bello', 'Petrov', 'Nair', 'Laurent', 'Zahra', 'Takahashi', 'Osei',
];
const ROLES: Record<Category, string[]> = {
  Development: ['Staff Software Engineer', 'Principal Engineer', 'Full-Stack Developer', 'Platform Engineer'],
  'Data & AI': ['Lead Data Scientist', 'ML Engineer', 'Analytics Lead', 'AI Researcher'],
  Design: ['Design Director', 'Senior Product Designer', 'UX Research Lead', 'Brand Designer'],
  Business: ['Product Leader', 'Startup Advisor', 'Operations Director', 'CFO & Advisor'],
  Marketing: ['Growth Lead', 'Brand Strategist', 'Content Director', 'Performance Marketer'],
  Music: ['Composer & Producer', 'Session Musician', 'Mixing Engineer', 'Music Educator'],
  Photography: ['Editorial Photographer', 'Cinematographer', 'Colorist', 'Video Editor'],
  Languages: ['Language Coach', 'Linguist', 'Certified Teacher', 'Interpreter'],
  'Personal growth': ['Performance Coach', 'Psychologist', 'Author & Speaker', 'Career Coach'],
};
const HUES = ['#2f6bff', '#0e9f8e', '#ef3b4f', '#f26b1d', '#7c4dff', '#0697c2', '#e8458b', '#16a34a', '#b7791f', '#475569'];
const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced', 'All levels'];
const UPDATED = ['Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'Nov 2025', 'Dec 2025'];

const m = (icon: IconName, label: string, value: string): CourseMeta => ({ icon, label, value });

function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function upcoming(days: number, time: string): CourseDate & { label: string } {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  const month = d.toLocaleDateString('en-US', { month: 'short' });
  return { month, day: d.getDate(), time, iso: d.getTime(), label: `${month} ${d.getDate()}` };
}

interface Details {
  duration: string;
  hours: number;
  units: number;
  price: number;
  highlight: string;
  highlightIcon: IconName;
  meta: CourseMeta[];
  certificate: boolean;
  date?: CourseDate;
  seatsLeft?: number;
  seatsTotal?: number;
}

function pick<T>(r: () => number, list: readonly T[]): T {
  return list[Math.floor(r() * list.length)];
}

function details(type: CourseTypeId, r: () => number): Details {
  const int = (a: number, b: number) => Math.round(a + r() * (b - a));
  const price = (opts: number[]) => pick(r, opts);
  switch (type) {
    case 'video': {
      const h = int(4, 32);
      const n = int(40, 180);
      return {
        duration: `${h}h ${pick(r, ['05', '15', '30', '45'])}m`, hours: h, units: n,
        price: price([0, 19, 29, 39, 49, 59, 79]), certificate: true,
        highlight: `${n} HD lessons · offline download`, highlightIcon: 'play_circle',
        meta: [m('schedule', 'Watch time', `${h} hours`), m('video_library', 'Lessons', `${n} in HD`), m('download', 'Offline', 'Downloadable')],
      };
    }
    case 'selfpaced': {
      const h = int(6, 30);
      const n = int(30, 120);
      return {
        duration: `${h}h`, hours: h, units: n, price: price([0, 0, 19, 29, 39]), certificate: true,
        highlight: `Self-paced · ${n} checked exercises`, highlightIcon: 'schedule',
        meta: [m('schedule', 'Estimated time', `${h} hours`), m('assignment', 'Exercises', `${n} auto-checked`), m('lock', 'Access', 'Lifetime')],
      };
    }
    case 'live': {
      const weeks = int(3, 8);
      const seatsTotal = pick(r, [20, 25, 30, 40]);
      const seatsLeft = int(2, Math.floor(seatsTotal / 2));
      const date = upcoming(int(5, 60), pick(r, ['Tue & Thu · 6:00 PM', 'Mon & Wed · 7:00 PM', 'Sat · 10:00 AM']));
      return {
        duration: `${weeks} weeks`, hours: weeks * 4, units: weeks * 2, price: price([149, 199, 249, 299, 349, 449]),
        certificate: true, date, seatsLeft, seatsTotal,
        highlight: `Next cohort ${date.label} · ${seatsLeft} seats left`, highlightIcon: 'event',
        meta: [m('event', 'Next cohort', date.label), m('schedule', 'Schedule', date.time), m('group', 'Seats', `${seatsLeft} of ${seatsTotal} left`)],
      };
    }
    case 'bootcamp': {
      const weeks = int(8, 20);
      const seatsTotal = pick(r, [20, 25, 30]);
      const seatsLeft = int(2, 12);
      const date = upcoming(int(14, 90), pick(r, ['Mon–Fri · 9:00 AM', 'Tue & Thu · 5:00 PM']));
      return {
        duration: `${weeks} weeks`, hours: weeks * 25, units: weeks * 4, price: price([990, 1290, 1890, 2490, 3490]),
        certificate: true, date, seatsLeft, seatsTotal,
        highlight: `Starts ${date.label} · ${weeks} weeks · career support`, highlightIcon: 'rocket_launch',
        meta: [m('event', 'Starts', date.label), m('schedule', 'Commitment', `${pick(r, [20, 25, 40])} hrs / week`), m('support_agent', 'Career', '1:1 coaching')],
      };
    }
    case 'workshop': {
      const h = int(2, 6);
      const seatsTotal = pick(r, [15, 20, 25]);
      const seatsLeft = int(1, 10);
      const date = upcoming(int(3, 45), pick(r, ['Saturday · 10:00 AM', 'Sunday · 2:00 PM', 'Friday · 4:00 PM']));
      return {
        duration: `${h}h`, hours: h, units: 1, price: price([29, 49, 59, 79, 99]), certificate: false,
        date, seatsLeft, seatsTotal,
        highlight: `${date.label} · ${date.time.split(' · ')[1]}`, highlightIcon: 'handyman',
        meta: [m('event', 'Date', date.label), m('schedule', 'Length', `${h} hours`), m('group', 'Spots', `${seatsLeft} of ${seatsTotal} left`)],
      };
    }
    case 'interactive': {
      const n = int(20, 60);
      const h = int(6, 24);
      return {
        duration: `${h}h`, hours: h, units: n, price: price([0, 0, 29, 49, 69]), certificate: true,
        highlight: `${n} browser labs · no setup`, highlightIcon: 'terminal',
        meta: [m('terminal', 'Labs', `${n} interactive`), m('cloud', 'Setup', 'Runs in browser'), m('task_alt', 'Feedback', 'Instant')],
      };
    }
    case 'micro': {
      const mins = int(35, 110);
      const n = int(6, 14);
      return {
        duration: mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins} min`, hours: mins / 60, units: n,
        price: price([0, 0, 9, 15, 19]), certificate: false,
        highlight: `${mins} min · ${n} bite-sized lessons`, highlightIcon: 'bolt',
        meta: [m('timer', 'Length', `${mins} minutes`), m('video_library', 'Lessons', `${n} bite-sized`), m('description', 'Bonus', 'Cheat sheet')],
      };
    }
    case 'certification': {
      const h = int(10, 40);
      const tests = int(2, 4);
      return {
        duration: `${h}h`, hours: h, units: int(40, 120), price: price([79, 99, 129, 149, 199]), certificate: true,
        highlight: `${tests} mock exams · verified badge`, highlightIcon: 'workspace_premium',
        meta: [m('quiz', 'Exam', `${pick(r, [50, 60, 65])} questions`), m('task_alt', 'Mock exams', `${tests} full-length`), m('verified', 'Badge', 'Verified')],
      };
    }
    case 'audio': {
      const h = int(3, 12);
      const n = int(12, 40);
      return {
        duration: `${h}h ${pick(r, ['10', '20', '40'])}m`, hours: h, units: n, price: price([0, 12, 19, 24]),
        certificate: false, highlight: `${n} episodes · listen offline`, highlightIcon: 'headphones',
        meta: [m('headphones', 'Listening', `${h} hours`), m('mic', 'Episodes', `${n} narrated`), m('download', 'Offline', 'Yes')],
      };
    }
    case 'masterclass': {
      const n = int(12, 30);
      const h = int(4, 10);
      return {
        duration: `${h}h ${pick(r, ['10', '30', '50'])}m`, hours: h, units: n, price: price([79, 89, 99, 129]),
        certificate: true, highlight: `${n} lessons · filmed in 4K`, highlightIcon: 'stars',
        meta: [m('video_library', 'Lessons', `${n} in 4K`), m('subtitles', 'Captions', `${int(4, 12)} languages`), m('description', 'Workbook', 'Included')],
      };
    }
    case 'mentorship': {
      const n = int(2, 6);
      const mins = pick(r, [30, 45, 60]);
      return {
        duration: `${n} sessions`, hours: (n * mins) / 60, units: n, price: price([149, 199, 249, 299, 399]),
        certificate: false, highlight: `${n} × 1:1 sessions · ${mins} min each`, highlightIcon: 'diversity_3',
        meta: [m('diversity_3', 'Sessions', `${n} × ${mins} min`), m('videocam', 'Format', '1:1 video'), m('calendar_month', 'Scheduling', 'Flexible')],
      };
    }
    case 'degree': {
      const months = pick(r, [9, 12, 18, 24]);
      const credits = months * 5;
      return {
        duration: `${months} months`, hours: months * 50, units: credits / 2.5, price: price([4900, 6800, 9800, 12400]),
        certificate: true, highlight: `${months} months · ${credits} credits · accredited`, highlightIcon: 'school',
        meta: [m('schedule', 'Duration', `${months} months`), m('school', 'Credits', String(credits)), m('public', 'Format', 'Online, part-time')],
      };
    }
    case 'project': {
      const n = int(3, 7);
      const h = int(8, 40);
      return {
        duration: `${h}h`, hours: h, units: n, price: price([29, 39, 59, 79]), certificate: true,
        highlight: `${n} real projects · code review`, highlightIcon: 'rocket_launch',
        meta: [m('rocket_launch', 'Projects', `${n} milestones`), m('code', 'Reviews', '1:1 feedback'), m('schedule', 'Time', `${h} hours`)],
      };
    }
    case 'ebook':
    default: {
      const pages = int(120, 320);
      const h = Math.round(pages / 40);
      return {
        duration: `${h}h read`, hours: h, units: pages, price: price([0, 12, 18, 22, 29]), certificate: false,
        highlight: `${pages} pages · PDF, EPUB & audio`, highlightIcon: 'menu_book',
        meta: [m('menu_book', 'Length', `${pages} pages`), m('auto_stories', 'Formats', 'PDF · EPUB'), m('headphones', 'Audio', 'Narrated')],
      };
    }
  }
}

function syllabus(topic: string, r: () => number): CourseModule[] {
  const t = topic;
  const pool: [string, string[]][] = [
    [`Foundations of ${t}`, ['Why it matters', 'Core vocabulary', 'Setting up your toolkit']],
    [`Core ${t} techniques`, ['The essential workflow', 'Common patterns', 'Mistakes to avoid']],
    [`Applied ${t}`, ['Real-world case study', 'Guided practice', 'Feedback loop']],
    [`Advanced ${t}`, ['Going deeper', 'Performance and quality', 'Expert habits']],
    ['Capstone & next steps', ['Capstone brief', 'Review and polish', 'Your learning roadmap']],
  ];
  const take = 3 + Math.floor(r() * 3);
  return pool.slice(0, take - 1).concat([pool[4]]).map(([title, lessons]) => ({ title, lessons }));
}

function build(category: Category, topic: string, type: CourseTypeId): Course {
  const titleTpl = TITLES[type][hashString(`${topic}|${type}`) % TITLES[type].length];
  const title = titleTpl.replace('{T}', topic);
  const seed = hashString(title);
  const r = mulberry32(seed);
  const d = details(type, r);
  const level = type === 'degree' || type === 'certification' ? pick(r, ['Intermediate', 'Advanced'] as Level[]) : pick(r, LEVELS);
  const name = `${pick(r, FIRST)} ${pick(r, LAST)}`;
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('');
  const learners = Math.round((type === 'degree' || type === 'mentorship' ? 300 + r() * 3000 : 800 + r() * r() * 90000) / 10) * 10;
  const reviews = Math.max(12, Math.round(learners * (0.04 + r() * 0.06)));
  return {
    id: slug(title),
    title,
    description: `${title} takes you from ${level === 'Beginner' ? 'zero' : 'solid basics'} to confident, practical ${topic} skills — with clear explanations, real examples and exercises you can apply straight away.`,
    type,
    category,
    level,
    duration: d.duration,
    hours: Math.round(d.hours * 10) / 10,
    units: Math.round(d.units),
    rating: Math.round((4.2 + r() * 0.75) * 10) / 10,
    reviews,
    learners,
    price: d.price,
    instructor: { name, role: pick(r, ROLES[category]), initials, hue: HUES[seed % HUES.length] },
    highlight: d.highlight,
    highlightIcon: d.highlightIcon,
    meta: d.meta,
    outcomes: [
      `Understand the core ideas behind ${topic}`,
      `Apply ${topic} to a real project with confidence`,
      `Build a repeatable ${topic} practice you keep improving`,
    ],
    syllabus: syllabus(topic, r),
    language: category === 'Languages' ? `English / ${topic.split(' ')[0]}` : 'English',
    updated: pick(r, UPDATED),
    certificate: d.certificate,
    date: d.date,
    seatsLeft: d.seatsLeft,
    seatsTotal: d.seatsTotal,
  };
}

/** Generate `count` unique courses, skipping any title already in `exclude`. */
export function generateCatalog(count: number, exclude: Set<string>): Course[] {
  const pairs: [Category, string, CourseTypeId][] = [];
  (Object.keys(TOPICS) as Category[]).forEach((cat) =>
    TOPICS[cat].forEach((topic) => TYPES.forEach((type) => pairs.push([cat, topic, type]))),
  );
  const r = mulberry32(20260501);
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  const out: Course[] = [];
  const seenTitles = new Set(exclude);
  const seenIds = new Set<string>();
  for (const [cat, topic, type] of pairs) {
    if (out.length >= count) break;
    const c = build(cat, topic, type);
    if (seenTitles.has(c.title) || seenIds.has(c.id)) continue;
    seenTitles.add(c.title);
    seenIds.add(c.id);
    out.push(c);
  }
  return out;
}
