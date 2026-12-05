import type { Course, CourseDate, CourseMeta, CourseModule, IconName, Instructor } from '../types';
import { hashString } from '../lib/utils';
import { generateCatalog } from './catalog';

/**
 * Upcoming session dates are generated relative to today, so the catalogue never looks stale.
 * `short` = "May 12", `full` = "May 12, 2026".
 */
function soon(days: number, time: string): CourseDate & { short: string; full: string; weekday: string } {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  const month = d.toLocaleDateString('en-US', { month: 'short' });
  const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });
  return {
    month,
    day: d.getDate(),
    time,
    iso: d.getTime(),
    short: `${month} ${d.getDate()}`,
    full: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    weekday,
  };
}

const AVATAR_HUES = [
  '#2f6bff',
  '#0e9f8e',
  '#ef3b4f',
  '#f26b1d',
  '#7c4dff',
  '#0697c2',
  '#e8458b',
  '#16a34a',
  '#b7791f',
  '#475569',
];

function ins(name: string, role: string): Instructor {
  const parts = name.split(' ');
  const initials = (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return { name, role, initials, hue: AVATAR_HUES[hashString(name) % AVATAR_HUES.length] };
}

const m = (icon: IconName, label: string, value: string): CourseMeta => ({ icon, label, value });
const mod = (title: string, ...lessons: string[]): CourseModule => ({ title, lessons });

type CourseInput = Omit<Course, 'language' | 'updated' | 'certificate'> &
  Partial<Pick<Course, 'language' | 'updated' | 'certificate'>>;

const course = (c: CourseInput): Course => ({
  language: 'English',
  updated: 'Apr 2026',
  certificate: true,
  ...c,
});

/** Hand-written flagship courses (shown first and used across the demo data). */
const CURATED: Course[] = [
  /* ------------------------------------------------------------ video */
  course({
    id: 'ts-react-architecture',
    title: 'TypeScript & React Architecture',
    description:
      'Design and ship production React apps with TypeScript: state patterns, component libraries, performance and testing that hold up long after launch.',
    type: 'video',
    category: 'Development',
    level: 'Intermediate',
    duration: '18h 40m',
    hours: 18.7,
    units: 142,
    rating: 4.9,
    reviews: 3412,
    learners: 48200,
    price: 59,
    instructor: ins('Elena Rostova', 'Principal Frontend Architect'),
    highlight: '142 HD lessons · offline download',
    highlightIcon: 'play_circle',
    meta: [
      m('schedule', 'Watch time', '18h 40m'),
      m('video_library', 'Lessons', '142 in 4K'),
      m('download', 'Offline', 'Downloadable'),
    ],
    outcomes: [
      'Model state and data flow with confidence',
      'Build a typed component library from scratch',
      'Profile and fix real rendering bottlenecks',
    ],
    syllabus: [
      mod('TypeScript for React', 'Strict mode in practice', 'Typing props, children and refs'),
      mod('State architecture', 'Local vs server state', 'Custom hooks that scale'),
      mod('Component patterns', 'Composition over configuration', 'Headless components'),
      mod('Performance & testing', 'Profiling with DevTools', 'Testing behaviour, not internals'),
    ],
  }),
  course({
    id: 'cinematic-lighting',
    title: 'Cinematic Lighting for Photographers',
    description:
      'Shape natural and artificial light like a cinematographer. Shoot portraits and interiors that feel intentional, whatever camera you own.',
    type: 'video',
    category: 'Photography',
    level: 'Beginner',
    duration: '9h 15m',
    hours: 9.25,
    units: 76,
    rating: 4.8,
    reviews: 1284,
    learners: 19400,
    price: 39,
    instructor: ins('Chloe Bennett', 'Editorial Photographer'),
    highlight: '76 lessons · RAW files included',
    highlightIcon: 'photo_camera',
    meta: [
      m('schedule', 'Watch time', '9h 15m'),
      m('video_library', 'Lessons', '76 lessons'),
      m('folder', 'Resources', '40+ lighting diagrams'),
    ],
    outcomes: [
      'Read and shape any light source',
      'Build three-point setups on a budget',
      'Colour-grade RAW files end to end',
    ],
    syllabus: [
      mod('Seeing light', 'Hard vs soft light', 'Direction and mood'),
      mod('One-light setups', 'Window-light portraits', 'The $50 softbox'),
      mod('Location lighting', 'Interiors at golden hour', 'Night exteriors'),
      mod('Finishing', 'Colour grading basics', 'Consistent skin tones'),
    ],
  }),

  /* ------------------------------------------------------------ live */
  course({
    id: 'design-systems-live',
    title: 'Designing Design Systems',
    description:
      'A six-week live cohort where you design, document and ship a token-based design system — with weekly critique from your instructor and peers.',
    type: 'live',
    category: 'Design',
    level: 'Intermediate',
    duration: '6 weeks',
    hours: 30,
    units: 12,
    rating: 4.9,
    reviews: 412,
    learners: 3200,
    price: 349,
    instructor: ins('Kenji Takahashi', 'Design Systems Lead'),
    highlight: `Next cohort ${soon(9, '').short} · 8 seats left`,
    highlightIcon: 'event',
    date: soon(9, 'Tue & Thu · 6:00 PM'),
    seatsLeft: 8,
    seatsTotal: 30,
    meta: [
      m('event', 'Next cohort', soon(9, '').full),
      m('schedule', 'Schedule', 'Tue & Thu, 6–8 PM'),
      m('group', 'Seats', '8 of 30 left'),
    ],
    outcomes: [
      'Define design tokens that scale',
      'Document components developers love',
      'Run a design critique that ships',
    ],
    syllabus: [
      mod('Foundations', 'Audit your UI', 'Tokens and naming'),
      mod('Components', 'Variants and states', 'Accessibility by default'),
      mod('Governance', 'Contribution workflow', 'Versioning'),
      mod('Rollout', 'Adoption playbook', 'Live critique'),
    ],
  }),
  course({
    id: 'data-storytelling-live',
    title: 'Data Storytelling with Tableau',
    description:
      'Turn messy dashboards into clear narratives. Present analysis that stakeholders actually act on — live, with real critique every week.',
    type: 'live',
    category: 'Data & AI',
    level: 'Intermediate',
    duration: '4 weeks',
    hours: 20,
    units: 8,
    rating: 4.8,
    reviews: 298,
    learners: 2600,
    price: 249,
    instructor: ins('Aisha Bello', 'Lead Data Scientist'),
    highlight: `Next cohort ${soon(16, '').short} · 12 seats left`,
    highlightIcon: 'event',
    date: soon(16, 'Mon & Wed · 7:00 PM'),
    seatsLeft: 12,
    seatsTotal: 40,
    meta: [
      m('event', 'Next cohort', soon(16, '').full),
      m('schedule', 'Schedule', 'Mon & Wed, 7–9 PM'),
      m('group', 'Seats', '12 of 40 left'),
    ],
    outcomes: [
      'Choose the right chart every time',
      'Structure a data story in five slides',
      'Present findings with confidence',
    ],
    syllabus: [
      mod('Narrative first', 'Question before chart', 'Audience mapping'),
      mod('Visual clarity', 'Choosing encodings', 'Removing noise'),
      mod('Dashboards', 'Layout and hierarchy', 'Interactivity that helps'),
      mod('Presenting', 'The executive readout', 'Handling questions'),
    ],
  }),

  /* ------------------------------------------------------------ bootcamp */
  course({
    id: 'fullstack-bootcamp',
    title: 'Full-Stack Web Engineering Bootcamp',
    description:
      'An intensive, mentor-led bootcamp that takes you from fundamentals to a job-ready portfolio: React, Node, SQL and cloud deployment.',
    type: 'bootcamp',
    category: 'Development',
    level: 'Beginner',
    duration: '16 weeks',
    hours: 480,
    units: 64,
    rating: 4.9,
    reviews: 1024,
    learners: 8700,
    price: 2490,
    instructor: ins('Marcus Vance', 'Staff Software Engineer'),
    highlight: `Starts ${soon(30, '').short} · 16 weeks · career support`,
    highlightIcon: 'rocket_launch',
    date: soon(30, 'Mon–Fri · 9:00 AM'),
    seatsLeft: 5,
    seatsTotal: 25,
    meta: [
      m('event', 'Starts', soon(30, '').full),
      m('schedule', 'Commitment', '40 hrs / week'),
      m('support_agent', 'Career', '1:1 coaching + hiring partners'),
    ],
    outcomes: [
      'Ship four production-grade projects',
      'Pass real technical interviews',
      'Work in a team workflow from day one',
    ],
    syllabus: [
      mod('Frontend foundations', 'HTML, CSS and modern JS', 'React and state'),
      mod('Backend & data', 'Node and APIs', 'SQL and ORMs'),
      mod('Production', 'Auth, testing and CI/CD', 'Cloud deployment'),
      mod('Career sprint', 'Portfolio and GitHub', 'Mock interviews'),
    ],
  }),
  course({
    id: 'growth-marketing-bootcamp',
    title: 'Growth Marketing Bootcamp',
    description:
      'Plan, launch and scale acquisition campaigns with real budget. Weekly experiments, real metrics and direct feedback from growth leads.',
    type: 'bootcamp',
    category: 'Marketing',
    level: 'Intermediate',
    duration: '10 weeks',
    hours: 250,
    units: 40,
    rating: 4.7,
    reviews: 530,
    learners: 4100,
    price: 1290,
    instructor: ins('Nadia Haddad', 'Growth Marketing Lead'),
    highlight: `Starts ${soon(37, '').short} · 10 weeks · ad budget included`,
    highlightIcon: 'rocket_launch',
    date: soon(37, 'Tue & Thu · 5:00 PM'),
    seatsLeft: 9,
    seatsTotal: 30,
    meta: [
      m('event', 'Starts', soon(37, '').full),
      m('schedule', 'Commitment', '25 hrs / week'),
      m('paid', 'Bonus', 'Ad budget included'),
    ],
    outcomes: [
      'Build a full-funnel acquisition plan',
      'Run experiments that compound',
      'Read analytics without guesswork',
    ],
    syllabus: [
      mod('Positioning', 'ICP and messaging', 'Offer design'),
      mod('Channels', 'Paid acquisition', 'Organic and content'),
      mod('Lifecycle', 'Email and retention', 'Referral loops'),
      mod('Scale', 'Budget allocation', 'Weekly growth review'),
    ],
  }),

  /* ------------------------------------------------------------ workshop */
  course({
    id: 'saas-landing-workshop',
    title: 'Build a SaaS Landing Page in One Day',
    description:
      'One day, one landing page. Design, build and deploy a conversion-ready SaaS landing page live, with help from the instructor at every step.',
    type: 'workshop',
    category: 'Development',
    level: 'Beginner',
    duration: '5h',
    hours: 5,
    units: 1,
    rating: 4.9,
    reviews: 640,
    learners: 5100,
    price: 79,
    instructor: ins('Ravi Kumar', 'Full-Stack Developer'),
    highlight: `${soon(14, '').weekday}, ${soon(14, '').short} · 10 AM – 3 PM`,
    highlightIcon: 'handyman',
    date: soon(14, `${soon(14, '').weekday} · 10:00 AM`),
    seatsLeft: 3,
    seatsTotal: 20,
    certificate: false,
    meta: [
      m('event', 'Date', `${soon(14, '').weekday}, ${soon(14, '').short}`),
      m('schedule', 'Time', '10:00 AM – 3:00 PM'),
      m('group', 'Spots', '3 of 20 left'),
    ],
    outcomes: [
      'Structure a high-converting page',
      'Build responsive sections fast',
      'Deploy with your own domain',
    ],
    syllabus: [
      mod('Morning: structure', 'Copy and wireframe', 'Section patterns'),
      mod('Midday: build', 'Responsive layout', 'Polish and motion'),
      mod('Afternoon: ship', 'SEO and speed', 'Deploy and Q&A'),
    ],
  }),
  course({
    id: 'public-speaking-workshop',
    title: 'Public Speaking Without Fear',
    description:
      'A small-group workshop to dismantle the fear of speaking: body, breath, structure and three live rounds of practice with gentle critique.',
    type: 'workshop',
    category: 'Personal growth',
    level: 'All levels',
    duration: '3h',
    hours: 3,
    units: 1,
    rating: 4.8,
    reviews: 415,
    learners: 3300,
    price: 49,
    instructor: ins('Omar Farouk', 'Product Leader & Speaker'),
    highlight: `${soon(15, '').weekday}, ${soon(15, '').short} · 2 PM – 5 PM`,
    highlightIcon: 'handyman',
    date: soon(15, `${soon(15, '').weekday} · 2:00 PM`),
    seatsLeft: 5,
    seatsTotal: 25,
    certificate: false,
    meta: [
      m('event', 'Date', `${soon(15, '').weekday}, ${soon(15, '').short}`),
      m('schedule', 'Time', '2:00 – 5:00 PM'),
      m('group', 'Spots', '5 of 25 left'),
    ],
    outcomes: [
      'Speak without a script',
      'Use nerves as energy',
      'Structure talks that land',
    ],
    syllabus: [
      mod('The mechanics', 'Breath and pace', 'Posture and presence'),
      mod('The message', 'Opening lines', 'Story structure'),
      mod('Practice', 'Three live rounds', 'Feedback and next steps'),
    ],
  }),

  /* ------------------------------------------------------------ interactive */
  course({
    id: 'sql-labs',
    title: 'SQL From Zero to Joins',
    description:
      'Write real SQL from your first SELECT to joins, CTEs and window functions. Every concept is an interactive lab with instant feedback.',
    type: 'interactive',
    category: 'Data & AI',
    level: 'Beginner',
    duration: '9h',
    hours: 9,
    units: 48,
    rating: 4.9,
    reviews: 4120,
    learners: 73800,
    price: 0,
    instructor: ins('Aisha Bello', 'Lead Data Scientist'),
    highlight: '48 browser labs · no setup',
    highlightIcon: 'terminal',
    meta: [
      m('terminal', 'Labs', '48 interactive'),
      m('cloud', 'Setup', 'None — runs in browser'),
      m('attach_money', 'Cost', 'Free'),
    ],
    outcomes: [
      'Query any relational database',
      'Join and aggregate with confidence',
      'Use window functions for analytics',
    ],
    syllabus: [
      mod('Selecting', 'SELECT and WHERE', 'Sorting and limits'),
      mod('Aggregating', 'GROUP BY', 'HAVING'),
      mod('Joining', 'Inner and outer joins', 'Self joins'),
      mod('Analytics', 'CTEs', 'Window functions'),
    ],
  }),
  course({
    id: 'rust-by-building',
    title: 'Rust by Building: 30 Small Programs',
    description:
      'Learn Rust by writing it. Thirty guided programs teach ownership, borrowing, traits and concurrency through hands-on practice in the browser.',
    type: 'interactive',
    category: 'Development',
    level: 'Intermediate',
    duration: '21h',
    hours: 21,
    units: 30,
    rating: 4.8,
    reviews: 760,
    learners: 11900,
    price: 69,
    instructor: ins('Marcus Vance', 'Staff Software Engineer'),
    highlight: '30 guided labs · instant compiler feedback',
    highlightIcon: 'terminal',
    meta: [
      m('terminal', 'Labs', '30 guided'),
      m('laptop_mac', 'Setup', 'Browser sandbox'),
      m('code', 'Outcome', 'A working CLI tool'),
    ],
    outcomes: [
      'Think in ownership and borrowing',
      'Write idiomatic, safe Rust',
      'Ship a small command-line tool',
    ],
    syllabus: [
      mod('Ownership', 'Moves and borrows', 'Lifetimes'),
      mod('Types', 'Enums and pattern matching', 'Traits'),
      mod('Errors & collections', 'Result and Option', 'Iterators'),
      mod('Concurrency', 'Threads', 'Channels and async'),
    ],
  }),

  /* ------------------------------------------------------------ self-paced */
  course({
    id: 'python-beginners',
    title: 'Python for Absolute Beginners',
    description:
      'Learn Python from the ground up at your own pace: short readings, runnable examples and exercises that check themselves as you go.',
    type: 'selfpaced',
    category: 'Development',
    level: 'Beginner',
    duration: '14h',
    hours: 14,
    units: 90,
    rating: 4.9,
    reviews: 5120,
    learners: 96400,
    price: 0,
    instructor: ins('Ravi Kumar', 'Full-Stack Developer'),
    highlight: 'Self-paced · 90 checked exercises',
    highlightIcon: 'schedule',
    meta: [
      m('schedule', 'Estimated time', '14 hours'),
      m('assignment', 'Exercises', '90 auto-checked'),
      m('lock', 'Access', 'Lifetime'),
    ],
    outcomes: [
      'Write clean Python from day one',
      'Work with files, APIs and data',
      'Automate a real repetitive task',
    ],
    syllabus: [
      mod('First steps', 'Installing Python', 'Variables and types'),
      mod('Control flow', 'Ifs, loops and logic', 'Functions'),
      mod('Data structures', 'Lists and dictionaries', 'Comprehensions'),
      mod('Real projects', 'Reading APIs', 'Automating spreadsheets'),
    ],
  }),
  course({
    id: 'spanish-confidence',
    title: 'Speak Spanish with Confidence',
    description:
      'Stop translating in your head. Build real conversational Spanish through spaced repetition, audio drills and short writing tasks.',
    type: 'selfpaced',
    category: 'Languages',
    level: 'Beginner',
    duration: '22h',
    hours: 22,
    units: 60,
    rating: 4.7,
    reviews: 876,
    learners: 15200,
    price: 29,
    instructor: ins('Hannah Lindqvist', 'Language Coach'),
    highlight: 'Self-paced · 60 speaking drills',
    highlightIcon: 'record_voice_over',
    language: 'English / Spanish',
    meta: [
      m('schedule', 'Estimated time', '22 hours'),
      m('record_voice_over', 'Drills', '60 speaking'),
      m('mic', 'Audio', 'Native speakers'),
    ],
    outcomes: [
      'Hold a ten-minute conversation',
      'Master the 1,000 most common words',
      'Understand native-speed audio',
    ],
    syllabus: [
      mod('Sound like a speaker', 'Pronunciation rules', 'Linking words'),
      mod('Everyday conversations', 'Ordering and travel', 'Small talk'),
      mod('Past and future', 'Telling stories', 'Making plans'),
      mod('Fluency habits', 'A daily 10-minute routine', 'Listening lab'),
    ],
  }),

  /* ------------------------------------------------------------ micro */
  course({
    id: 'git-github-micro',
    title: 'Git & GitHub in 60 Minutes',
    description:
      'Learn Git and GitHub in under an hour: commits, branches, pull requests and the five commands you will use every single day.',
    type: 'micro',
    category: 'Development',
    level: 'Beginner',
    duration: '58 min',
    hours: 1,
    units: 12,
    rating: 4.9,
    reviews: 2890,
    learners: 61200,
    price: 0,
    instructor: ins("Liam O'Connor", 'Platform Engineer'),
    highlight: '58 min · 12 bite-sized lessons',
    highlightIcon: 'bolt',
    certificate: false,
    meta: [
      m('timer', 'Length', '58 minutes'),
      m('video_library', 'Lessons', '12 bite-sized'),
      m('attach_money', 'Cost', 'Free'),
    ],
    outcomes: [
      'Branch and merge with confidence',
      'Open a clean pull request',
      'Undo almost any mistake',
    ],
    syllabus: [
      mod('The essentials', 'Commits and history', 'Branches'),
      mod('Collaboration', 'Pull requests', 'Reviews'),
      mod('Rescue', 'Undoing changes', 'Stash and rebase'),
    ],
  }),
  course({
    id: 'typography-essentials',
    title: 'Typography Essentials',
    description:
      'A fast, practical guide to type: choosing typefaces, setting scale and rhythm, and fixing the details that make text feel designed.',
    type: 'micro',
    category: 'Design',
    level: 'Beginner',
    duration: '1h 20m',
    hours: 1.3,
    units: 9,
    rating: 4.8,
    reviews: 1120,
    learners: 22800,
    price: 15,
    instructor: ins('Freya Holm', 'Illustrator & Type Designer'),
    highlight: '1h 20m · 9 bite-sized lessons',
    highlightIcon: 'bolt',
    certificate: false,
    meta: [
      m('timer', 'Length', '1h 20m'),
      m('video_library', 'Lessons', '9 bite-sized'),
      m('description', 'Bonus', 'Type scale cheat sheet'),
    ],
    outcomes: [
      'Pair typefaces with intention',
      'Build a modular type scale',
      'Fix spacing and line length',
    ],
    syllabus: [
      mod('Anatomy', 'Terms that matter', 'Optical sizes'),
      mod('Selection', 'Pairing rules', 'Variable fonts'),
      mod('Setting', 'Scale and rhythm', 'Hierarchy'),
    ],
  }),

  /* ------------------------------------------------------------ certification */
  course({
    id: 'aws-architect-cert',
    title: 'AWS Solutions Architect Prep',
    description:
      'Pass the AWS Solutions Architect exam with structured lessons, hands-on labs and two realistic mock exams that show exactly where to focus.',
    type: 'certification',
    category: 'Development',
    level: 'Advanced',
    duration: '26h',
    hours: 26,
    units: 96,
    rating: 4.9,
    reviews: 1870,
    learners: 31500,
    price: 129,
    instructor: ins('Lucas Meyer', 'Cloud Solutions Architect'),
    highlight: '2 mock exams + exam voucher',
    highlightIcon: 'workspace_premium',
    meta: [
      m('quiz', 'Exam', '65 questions · 130 min'),
      m('task_alt', 'Mock exams', '2 full-length'),
      m('redeem', 'Voucher', 'Included'),
    ],
    outcomes: [
      'Design resilient, secure architectures',
      'Estimate and cut cloud costs',
      'Walk into exam day ready',
    ],
    syllabus: [
      mod('Resilient design', 'Multi-AZ patterns', 'Load balancing'),
      mod('Security', 'IAM and policies', 'Encryption'),
      mod('Performance & cost', 'Right-sizing', 'Storage tiers'),
      mod('Exam strategy', 'Question patterns', 'Mock exam review'),
    ],
  }),
  course({
    id: 'ga4-cert-track',
    title: 'Google Analytics 4 Certification Track',
    description:
      'Master GA4 end to end — events, conversions, explorations and attribution — and pass the certification with three realistic practice tests.',
    type: 'certification',
    category: 'Marketing',
    level: 'Intermediate',
    duration: '11h',
    hours: 11,
    units: 44,
    rating: 4.7,
    reviews: 742,
    learners: 12600,
    price: 99,
    instructor: ins('Sofia Morales', 'Brand & Growth Strategist'),
    highlight: '3 practice tests · verified badge',
    highlightIcon: 'workspace_premium',
    meta: [
      m('quiz', 'Exam', '50 questions'),
      m('task_alt', 'Practice', '3 full tests'),
      m('verified', 'Validity', '12 months'),
    ],
    outcomes: [
      'Configure events and conversions',
      'Build explorations that answer questions',
      'Pass the exam on the first try',
    ],
    syllabus: [
      mod('GA4 fundamentals', 'Events and parameters', 'Data streams'),
      mod('Measurement', 'Conversions', 'Attribution'),
      mod('Analysis', 'Explorations', 'Audiences'),
      mod('Exam prep', 'Practice test', 'Review'),
    ],
  }),

  /* ------------------------------------------------------------ audio */
  course({
    id: 'deep-focus-audio',
    title: 'The Art of Deep Focus',
    description:
      'A calm audio course on attention: the science of focus, practical rituals and guided sessions you can listen to on a walk or commute.',
    type: 'audio',
    category: 'Personal growth',
    level: 'All levels',
    duration: '6h 20m',
    hours: 6.3,
    units: 24,
    rating: 4.8,
    reviews: 1560,
    learners: 27300,
    price: 19,
    instructor: ins('Amara Okafor', 'Performance Coach'),
    highlight: '24 episodes · listen offline',
    highlightIcon: 'headphones',
    certificate: false,
    meta: [
      m('headphones', 'Listening', '6h 20m'),
      m('mic', 'Episodes', '24 narrated'),
      m('download', 'Offline', 'Yes'),
    ],
    outcomes: [
      'Design a distraction-resistant workspace',
      'Plan work around your energy rhythms',
      'Recover from attention fatigue',
    ],
    syllabus: [
      mod('The science', 'What focus really is', 'Why we drift'),
      mod('Rituals', 'Starting rituals', 'Shutdown rituals'),
      mod('Guided sessions', '25-minute deep work', 'Evening reset'),
    ],
  }),
  course({
    id: 'history-of-jazz-audio',
    title: 'History of Jazz: Listen & Learn',
    description:
      'Listen your way through jazz — from New Orleans to modal and fusion — with the stories behind the recordings and what to listen for.',
    type: 'audio',
    category: 'Music',
    level: 'All levels',
    duration: '8h 45m',
    hours: 8.75,
    units: 32,
    rating: 4.9,
    reviews: 930,
    learners: 14800,
    price: 24,
    instructor: ins('Jonas Weber', 'Musicologist'),
    highlight: '32 episodes · curated playlists',
    highlightIcon: 'headphones',
    certificate: false,
    meta: [
      m('headphones', 'Listening', '8h 45m'),
      m('mic', 'Episodes', '32 narrated'),
      m('equalizer', 'Playlists', '32 curated'),
    ],
    outcomes: [
      'Recognise eras and styles by ear',
      'Hear the form and the solo',
      'Build a sustainable listening habit',
    ],
    syllabus: [
      mod('Origins', 'New Orleans', 'Swing'),
      mod('Bebop to cool', 'Bebop', 'Cool jazz'),
      mod('Modal and beyond', 'Kind of Blue', 'Fusion'),
      mod('Listening deeper', 'Form and feel', 'Building playlists'),
    ],
  }),

  /* ------------------------------------------------------------ masterclass */
  course({
    id: 'iconic-brands-masterclass',
    title: 'The Creative Process of Iconic Brands',
    description:
      'Go behind the scenes of iconic brand identities: how strategy, story and craft come together, with real case studies and teardown sessions.',
    type: 'masterclass',
    category: 'Design',
    level: 'All levels',
    duration: '5h 10m',
    hours: 5.2,
    units: 18,
    rating: 4.9,
    reviews: 2240,
    learners: 39100,
    price: 89,
    instructor: ins('Sofia Morales', 'Brand & Growth Strategist'),
    highlight: '18 lessons · filmed in 4K',
    highlightIcon: 'stars',
    meta: [
      m('video_library', 'Lessons', '18 in 4K'),
      m('subtitles', 'Captions', '8 languages'),
      m('description', 'Workbook', '60 pages'),
    ],
    outcomes: [
      'Write a brand strategy that guides design',
      'Build a memorable identity system',
      'Present brand work that sells',
    ],
    syllabus: [
      mod('Strategy', 'Positioning', 'Audience truth'),
      mod('Identity', 'Marks and type', 'Colour and motion'),
      mod('Case studies', 'Three iconic rebrands', 'What failed and why'),
      mod('Craft', 'Guidelines', 'Rollout'),
    ],
  }),
  course({
    id: 'film-scoring-masterclass',
    title: 'Film Scoring: From Sketch to Orchestra',
    description:
      'From a director’s brief to the final orchestral session: sketch themes, orchestrate, record and mix a film cue.',
    type: 'masterclass',
    category: 'Music',
    level: 'Intermediate',
    duration: '7h 30m',
    hours: 7.5,
    units: 22,
    rating: 4.9,
    reviews: 1180,
    learners: 16400,
    price: 99,
    instructor: ins('Diego Fernández', 'Composer & Producer'),
    highlight: '22 lessons · stems & score excerpts',
    highlightIcon: 'stars',
    meta: [
      m('video_library', 'Lessons', '22 in 4K'),
      m('graphic_eq', 'Materials', 'Stems and scores'),
      m('music_note', 'Level', 'Intermediate'),
    ],
    outcomes: [
      'Turn a scene into a musical idea',
      'Orchestrate for emotional clarity',
      'Run a scoring session',
    ],
    syllabus: [
      mod('The brief', 'Spotting the scene', 'Themes and motifs'),
      mod('Sketching', 'Piano sketch', 'Demo mockups'),
      mod('Orchestration', 'Assigning colours', 'Writing for strings'),
      mod('The session', 'Recording', 'Mix and delivery'),
    ],
  }),

  /* ------------------------------------------------------------ mentorship */
  course({
    id: 'pm-mentorship',
    title: '1:1 Product Management Mentorship',
    description:
      'Four private sessions with a product leader: roadmap reviews, interview prep, stakeholder tactics and a plan for your next role.',
    type: 'mentorship',
    category: 'Business',
    level: 'All levels',
    duration: '4 sessions',
    hours: 4,
    units: 4,
    rating: 4.9,
    reviews: 318,
    learners: 2100,
    price: 299,
    instructor: ins('Omar Farouk', 'Product Leader & Speaker'),
    highlight: '4 × 1:1 sessions · 60 min each',
    highlightIcon: 'diversity_3',
    certificate: false,
    meta: [
      m('diversity_3', 'Sessions', '4 × 60 min'),
      m('videocam', 'Format', '1:1 video'),
      m('calendar_month', 'Scheduling', 'Flexible'),
    ],
    outcomes: [
      'Get unstuck on a real problem',
      'Sharpen your product narrative',
      'Build a 90-day career plan',
    ],
    syllabus: [
      mod('Session 1', 'Goals and context', 'Diagnostic'),
      mod('Session 2', 'Deep dive', 'Frameworks'),
      mod('Session 3', 'Practice and feedback', 'Artefacts'),
      mod('Session 4', 'Plan', 'Next steps'),
    ],
  }),
  course({
    id: 'portfolio-mentorship',
    title: 'Portfolio Review & Career Coaching',
    description:
      'Work with a hiring manager to turn your portfolio into a story: case-study structure, presentation and interview practice.',
    type: 'mentorship',
    category: 'Design',
    level: 'Intermediate',
    duration: '3 sessions',
    hours: 2.25,
    units: 3,
    rating: 4.8,
    reviews: 205,
    learners: 1500,
    price: 199,
    instructor: ins('Zara Ahmed', 'UX Research Lead'),
    highlight: '3 × 1:1 sessions · 45 min each',
    highlightIcon: 'diversity_3',
    certificate: false,
    meta: [
      m('diversity_3', 'Sessions', '3 × 45 min'),
      m('videocam', 'Format', '1:1 video'),
      m('description', 'Bonus', 'Written review'),
    ],
    outcomes: [
      'Rewrite case studies with clarity',
      'Show impact, not just process',
      'Walk into interviews ready',
    ],
    syllabus: [
      mod('Session 1', 'Portfolio audit', 'Story arc'),
      mod('Session 2', 'Case-study rewrite', 'Visuals'),
      mod('Session 3', 'Mock interview', 'Negotiation'),
    ],
  }),

  /* ------------------------------------------------------------ degree */
  course({
    id: 'bsc-data-science',
    title: 'B.Sc. Applied Data Science',
    description:
      'An accredited online degree combining statistics, machine learning and applied research — with live seminars and a supervised thesis.',
    type: 'degree',
    category: 'Data & AI',
    level: 'Advanced',
    duration: '24 months',
    hours: 1200,
    units: 48,
    rating: 4.8,
    reviews: 210,
    learners: 1900,
    price: 9800,
    instructor: ins('Aisha Bello', 'Lead Data Scientist'),
    highlight: '24 months · 120 credits · accredited',
    highlightIcon: 'school',
    meta: [
      m('schedule', 'Duration', '24 months'),
      m('school', 'Credits', '120'),
      m('public', 'Format', 'Online, part-time'),
    ],
    outcomes: [
      'Build and deploy ML systems',
      'Publish applied research',
      'Graduate ready for senior roles',
    ],
    syllabus: [
      mod('Year 1', 'Statistics and Python', 'Data engineering'),
      mod('Year 2', 'Machine learning', 'Experimentation'),
      mod('Electives', 'NLP or computer vision', 'Responsible AI'),
      mod('Thesis', 'Proposal', 'Defense'),
    ],
  }),
  course({
    id: 'mdes-interaction',
    title: 'M.Des. in Interaction Design',
    description:
      'A master’s degree in interaction design: research, systems and craft, taught in small online studios with industry critics.',
    type: 'degree',
    category: 'Design',
    level: 'Advanced',
    duration: '18 months',
    hours: 900,
    units: 36,
    rating: 4.9,
    reviews: 128,
    learners: 1100,
    price: 12400,
    instructor: ins('Kenji Takahashi', 'Design Systems Lead'),
    highlight: '18 months · 90 credits · accredited',
    highlightIcon: 'school',
    meta: [
      m('schedule', 'Duration', '18 months'),
      m('school', 'Credits', '90'),
      m('groups', 'Format', 'Online studio'),
    ],
    outcomes: [
      'Lead interaction design projects',
      'Build a research-backed portfolio',
      'Critique and direct design teams',
    ],
    syllabus: [
      mod('Studio 1', 'Research methods', 'Interaction foundations'),
      mod('Studio 2', 'Design systems', 'Prototyping'),
      mod('Studio 3', 'Thesis studio', 'Exhibition'),
    ],
  }),

  /* ------------------------------------------------------------ project */
  course({
    id: 'ecommerce-project',
    title: 'Build a Full-Stack E-commerce App',
    description:
      'Build a production store step by step: catalogue, cart, payments, admin and deployment — with code review on every milestone.',
    type: 'project',
    category: 'Development',
    level: 'Intermediate',
    duration: '32h',
    hours: 32,
    units: 5,
    rating: 4.8,
    reviews: 1340,
    learners: 24600,
    price: 79,
    instructor: ins('Elena Rostova', 'Principal Frontend Architect'),
    highlight: '5 real projects · 1:1 code review',
    highlightIcon: 'rocket_launch',
    meta: [
      m('rocket_launch', 'Projects', '5 milestones'),
      m('code', 'Reviews', '1:1 code review'),
      m('memory', 'Stack', 'Next.js · Stripe · Postgres'),
    ],
    outcomes: [
      'Ship a full-stack store',
      'Integrate payments and webhooks',
      'Deploy and monitor',
    ],
    syllabus: [
      mod('Catalogue', 'Data model', 'Product pages'),
      mod('Cart & checkout', 'Cart state', 'Stripe checkout'),
      mod('Admin', 'Dashboard', 'Role-based access'),
      mod('Launch', 'Performance', 'Deployment'),
    ],
  }),
  course({
    id: 'newsletter-project',
    title: 'Launch a Newsletter from Scratch',
    description:
      'Go from idea to a live newsletter: niche, format, your first ten issues, a growth loop and a launch plan you can run this weekend.',
    type: 'project',
    category: 'Marketing',
    level: 'Beginner',
    duration: '8h',
    hours: 8,
    units: 4,
    rating: 4.7,
    reviews: 690,
    learners: 13700,
    price: 39,
    instructor: ins('Sofia Morales', 'Brand & Growth Strategist'),
    highlight: '4 projects · publish your first issue',
    highlightIcon: 'rocket_launch',
    meta: [
      m('rocket_launch', 'Projects', '4 milestones'),
      m('send', 'Outcome', 'A live newsletter'),
      m('schedule', 'Time', '8 hours'),
    ],
    outcomes: [
      'Define a niche readers love',
      'Write a repeatable format',
      'Launch and grow to 1,000 readers',
    ],
    syllabus: [
      mod('Positioning', 'Niche and promise', 'Format'),
      mod('Production', 'Editorial calendar', 'Writing system'),
      mod('Launch', 'Landing page', 'First 100 readers'),
      mod('Growth', 'Referrals', 'Monetisation'),
    ],
  }),

  /* ------------------------------------------------------------ ebook */
  course({
    id: 'indie-founder-ebook',
    title: "The Indie Founder's Handbook",
    description:
      'A practical handbook for solo founders: validating ideas, pricing, distribution and staying sane — in short, honest chapters.',
    type: 'ebook',
    category: 'Business',
    level: 'All levels',
    duration: '6h read',
    hours: 6,
    units: 240,
    rating: 4.8,
    reviews: 980,
    learners: 18200,
    price: 18,
    instructor: ins('Noah Goldstein', 'Startup Advisor'),
    highlight: '240 pages · PDF, EPUB & audio',
    highlightIcon: 'menu_book',
    certificate: false,
    meta: [
      m('menu_book', 'Length', '240 pages'),
      m('auto_stories', 'Formats', 'PDF · EPUB · Kindle'),
      m('headphones', 'Audio', '6h narrated'),
    ],
    outcomes: [
      'Validate before you build',
      'Price with confidence',
      'Set up repeatable distribution',
    ],
    syllabus: [
      mod('Ideas', 'Finding problems', 'Validation'),
      mod('Building', 'MVP scope', 'Shipping weekly'),
      mod('Selling', 'Pricing', 'Distribution'),
      mod('Sustaining', 'Energy', 'Systems'),
    ],
  }),
  course({
    id: 'color-theory-ebook',
    title: 'Color Theory: A Visual Guide',
    description:
      'A visual guide to colour: perception, harmony, contrast and accessible palettes, with interactive wheels and real-world examples.',
    type: 'ebook',
    category: 'Design',
    level: 'Beginner',
    duration: '4h read',
    hours: 4,
    units: 180,
    rating: 4.9,
    reviews: 1460,
    learners: 26400,
    price: 22,
    instructor: ins('Freya Holm', 'Illustrator & Type Designer'),
    highlight: '180 pages · interactive colour wheels',
    highlightIcon: 'menu_book',
    certificate: false,
    meta: [
      m('menu_book', 'Length', '180 pages'),
      m('auto_stories', 'Formats', 'PDF · EPUB'),
      m('palette', 'Extras', 'Palette files'),
    ],
    outcomes: [
      'Build harmonious palettes',
      'Design for contrast and accessibility',
      'Use colour to guide attention',
    ],
    syllabus: [
      mod('Seeing colour', 'Perception', 'Light and context'),
      mod('Harmony', 'Schemes', 'Proportion'),
      mod('Systems', 'Palettes and tokens', 'Dark mode'),
      mod('Accessibility', 'Contrast', 'Colour-blind testing'),
    ],
  }),
];

/** Total catalogue size: curated flagships + generated catalogue. */
export const CATALOG_SIZE = 2000;

export const COURSES: Course[] = [
  ...CURATED,
  ...generateCatalog(CATALOG_SIZE - CURATED.length, new Set(CURATED.map((c) => c.title))),
];

export const COURSE_BY_ID: Record<string, Course> = Object.fromEntries(COURSES.map((c) => [c.id, c]));

export const FEATURED_ID = 'design-systems-live';

export const TRENDING_IDS = ['python-beginners', 'sql-labs', 'git-github-micro', 'ts-react-architecture'];

export function coursesOfType(type: string): Course[] {
  return type === 'all' ? COURSES : COURSES.filter((c) => c.type === type);
}

export const LIVE_COURSES = COURSES.filter((c) => c.date).sort((a, b) => a.date!.iso - b.date!.iso);
