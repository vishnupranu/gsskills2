/*
# Seed the courses catalog (24 flagship courses)

1. Purpose
- Populates `courses` with the 24 hand-written flagship courses from the original static catalog,
  preserving exact titles, instructors, ratings, review counts, learner counts, durations and types.
- Dollar prices are converted into credit tiers: 0 (free), 50, 100, 250, 500, 1200.
- Live / workshop / bootcamp rows get seats_total + seats_remaining so seat booking works.
- "Designing Design Systems" is flagged is_featured = true (hero course).
- Each course gets a structured syllabus in lessons_json.

2. Idempotency
- Uses ON CONFLICT (slug) DO UPDATE so re-running refreshes fields without duplicates.
- Stable slug values act as the natural key; no generated UUIDs are referenced.

3. Security
- No policy changes; this seed runs as the migration owner (bypasses RLS by design).
*/

INSERT INTO public.courses
  (slug, title, type, category, level, description, instructor_name, instructor_initials,
   rating, reviews_count, learners_count, duration, credit_cost,
   seats_total, seats_remaining, schedule_text, is_featured, lessons_json)
VALUES
  ('ts-react-architecture','TypeScript & React Architecture','video','Development','Intermediate',
   'Design and ship production React apps with TypeScript: state patterns, component libraries, performance and testing that hold up long after launch.',
   'Elena Rostova','ER',4.9,3412,48200,'18h 40m',100,NULL,NULL,'',false,
   '[{"title":"TypeScript for React","lessons":["Strict mode in practice","Typing props, children and refs"]},{"title":"State architecture","lessons":["Local vs server state","Custom hooks that scale"]},{"title":"Component patterns","lessons":["Composition over configuration","Headless components"]},{"title":"Performance & testing","lessons":["Profiling with DevTools","Testing behaviour, not internals"]}]'::jsonb),

  ('cinematic-lighting','Cinematic Lighting for Photographers','video','Photography','Beginner',
   'Shape natural and artificial light like a cinematographer. Shoot portraits and interiors that feel intentional, whatever camera you own.',
   'Chloe Bennett','CB',4.8,1284,19400,'9h 15m',100,NULL,NULL,'',false,
   '[{"title":"Seeing light","lessons":["Hard vs soft light","Direction and mood"]},{"title":"One-light setups","lessons":["Window-light portraits","The $50 softbox"]},{"title":"Location lighting","lessons":["Interiors at golden hour","Night exteriors"]},{"title":"Finishing","lessons":["Colour grading basics","Consistent skin tones"]}]'::jsonb),

  ('design-systems-live','Designing Design Systems','live','Design','Intermediate',
   'A six-week live cohort where you design, document and ship a token-based design system — with weekly critique from your instructor and peers.',
   'Kenji Takahashi','KT',4.9,412,3200,'6 weeks',500,30,8,'Tue & Thu · 6:00 PM',true,
   '[{"title":"Foundations","lessons":["Audit your UI","Tokens and naming"]},{"title":"Components","lessons":["Variants and states","Accessibility by default"]},{"title":"Governance","lessons":["Contribution workflow","Versioning"]},{"title":"Rollout","lessons":["Adoption playbook","Live critique"]}]'::jsonb),

  ('data-storytelling-live','Data Storytelling with Tableau','live','Data & AI','Intermediate',
   'Turn messy dashboards into clear narratives. Present analysis that stakeholders actually act on — live, with real critique every week.',
   'Aisha Bello','AB',4.8,298,2600,'4 weeks',500,40,12,'Mon & Wed · 7:00 PM',false,
   '[{"title":"Narrative first","lessons":["Question before chart","Audience mapping"]},{"title":"Visual clarity","lessons":["Choosing encodings","Removing noise"]},{"title":"Dashboards","lessons":["Layout and hierarchy","Interactivity that helps"]},{"title":"Presenting","lessons":["The executive readout","Handling questions"]}]'::jsonb),

  ('fullstack-bootcamp','Full-Stack Web Engineering Bootcamp','bootcamp','Development','Beginner',
   'An intensive, mentor-led bootcamp that takes you from fundamentals to a job-ready portfolio: React, Node, SQL and cloud deployment.',
   'Marcus Vance','MV',4.9,1024,8700,'16 weeks',1200,25,5,'Mon–Fri · 9:00 AM',false,
   '[{"title":"Frontend foundations","lessons":["HTML, CSS and modern JS","React and state"]},{"title":"Backend & data","lessons":["Node and APIs","SQL and ORMs"]},{"title":"Production","lessons":["Auth, testing and CI/CD","Cloud deployment"]},{"title":"Career sprint","lessons":["Portfolio and GitHub","Mock interviews"]}]'::jsonb),

  ('growth-marketing-bootcamp','Growth Marketing Bootcamp','bootcamp','Marketing','Intermediate',
   'Plan, launch and scale acquisition campaigns with real budget. Weekly experiments, real metrics and direct feedback from growth leads.',
   'Nadia Haddad','NH',4.7,530,4100,'10 weeks',1200,30,9,'Tue & Thu · 5:00 PM',false,
   '[{"title":"Positioning","lessons":["ICP and messaging","Offer design"]},{"title":"Channels","lessons":["Paid acquisition","Organic and content"]},{"title":"Lifecycle","lessons":["Email and retention","Referral loops"]},{"title":"Scale","lessons":["Budget allocation","Weekly growth review"]}]'::jsonb),

  ('saas-landing-workshop','Build a SaaS Landing Page in One Day','workshop','Development','Beginner',
   'One day, one landing page. Design, build and deploy a conversion-ready SaaS landing page live, with help from the instructor at every step.',
   'Priya Raman','PR',4.9,187,5400,'5h',250,20,7,'Saturday · 10:00 AM',false,
   '[{"title":"Morning — plan","lessons":["Offer and audience","Wireframe the page"]},{"title":"Afternoon — build","lessons":["Hero and social proof","Pricing and FAQ"]},{"title":"Ship it","lessons":["Deploy and domain","Analytics and next steps"]}]'::jsonb),

  ('sql-labs','SQL Labs: Practice Real Queries','interactive','Data & AI','Beginner',
   'Learn SQL by doing: dozens of browser-based labs on real datasets with instant feedback. Nothing to install.',
   'Omar Farouk','OF',4.8,934,15600,'12h',100,NULL,NULL,'',false,
   '[{"title":"SELECT basics","lessons":["Your first query","Filtering and sorting"]},{"title":"Joins","lessons":["Inner and outer joins","Self joins"]},{"title":"Aggregations","lessons":["GROUP BY","HAVING and windows"]},{"title":"Window functions","lessons":["Ranking","Running totals"]}]'::jsonb),

  ('deep-focus-audio','Deep Focus: The Audio Course','audio','Personal growth','All levels',
   'A narrated audio course on building deep-focus habits: attention, rituals, environment and recovery.',
   'Yuki Tanaka','YT',4.7,612,9800,'4h 30m',50,NULL,NULL,'',false,
   '[{"title":"Attention","lessons":["The myth of multitasking","Attention residue"]},{"title":"Rituals","lessons":["Starting rituals","Shutdown rituals"]},{"title":"Environment","lessons":["Designing your space","Digital minimalism"]}]'::jsonb),

  ('product-lead-masterclass','The Art of Product Leadership','masterclass','Business','Advanced',
   'A cinematic masterclass with senior product leaders on vision, strategy, hiring and shipping at scale.',
   'Grace Osei','GO',4.9,289,7200,'6h 30m',250,NULL,NULL,'',false,
   '[{"title":"Vision","lessons":["Crafting a north star","Communicating strategy"]},{"title":"Teams","lessons":["Hiring PMs","Coaching for outcomes"]},{"title":"Execution","lessons":["Roadmaps that flex","Saying no"]}]'::jsonb),

  ('ux-research-mentorship','1:1 UX Research Mentorship','mentorship','Design','Intermediate',
   'Private 1:1 sessions with a senior UX researcher: portfolio reviews, study design and career mapping.',
   'Leila Haddad','LH',4.9,143,1800,'4 sessions',500,NULL,NULL,'',false,
   '[{"title":"Session 1","lessons":["Goals and gap map","Portfolio review"]},{"title":"Session 2","lessons":["Study design workshop","Recruiting ethically"]},{"title":"Session 3","lessons":["Analysis and synthesis","Stakeholder readouts"]},{"title":"Session 4","lessons":["Career roadmap","Negotiation and next steps"]}]'::jsonb),

  ('ml-foundations-degree','Professional Diploma in Machine Learning','degree','Data & AI','Intermediate',
   'An accredited, part-time online diploma covering the full ML pipeline — from statistics to production MLOps — with live seminars and a supervised capstone.',
   'Viktor Petrov','VP',4.8,412,2400,'12 months',1200,NULL,NULL,'',false,
   '[{"title":"Term 1","lessons":["Maths and statistics refresher","Python for ML"]},{"title":"Term 2","lessons":["Supervised learning","Model evaluation"]},{"title":"Term 3","lessons":["Deep learning","MLOps and deployment"]},{"title":"Capstone","lessons":["Project proposal","Supervised capstone build"]}]'::jsonb),

  ('portfolio-projects-react','Ship a React Portfolio Project','project','Development','Intermediate',
   'Build a real, shippable React project with 1:1 code review at every milestone — a portfolio piece employers actually read.',
   'Rafael Costa','RC',4.8,367,8900,'24h',100,NULL,NULL,'',false,
   '[{"title":"Milestone 1","lessons":["Scope and architecture","Repo and tooling setup"]},{"title":"Milestone 2","lessons":["Core feature build","State and data layer"]},{"title":"Milestone 3","lessons":["Testing and polish","Deploy and present"]}]'::jsonb),

  ('brand-strategy-ebook','The Startup Handbook','ebook','Business','Beginner',
   'A practical handbook for early-stage founders: validation, pricing and distribution with worksheets and templates.',
   'Noah Goldstein','NG',4.7,523,18200,'6h read',50,NULL,NULL,'',false,
   '[{"title":"Ideas","lessons":["Finding problems","Validation"]},{"title":"Building","lessons":["MVP scope","Shipping weekly"]},{"title":"Selling","lessons":["Pricing","Distribution"]},{"title":"Sustaining","lessons":["Energy","Systems"]}]'::jsonb),

  ('color-theory-ebook','Color Theory: A Visual Guide','ebook','Design','Beginner',
   'A visual guide to colour: perception, harmony, contrast and accessible palettes, with interactive wheels and real-world examples.',
   'Freya Holm','FH',4.9,1460,26400,'4h read',50,NULL,NULL,'',false,
   '[{"title":"Seeing colour","lessons":["Perception","Light and context"]},{"title":"Harmony","lessons":["Schemes","Proportion"]},{"title":"Systems","lessons":["Palettes and tokens","Dark mode"]},{"title":"Accessibility","lessons":["Contrast","Colour-blind testing"]}]'::jsonb),

  ('python-beginners','Python for Absolute Beginners','selfpaced','Development','Beginner',
   'Go from zero to confident Python: syntax, data structures, files and APIs — with checked exercises throughout.',
   'Amara Okafor','AO',4.8,2140,62500,'14h',0,NULL,NULL,'',false,
   '[{"title":"First steps","lessons":["Install and run","Variables and types"]},{"title":"Control flow","lessons":["If and loops","Functions"]},{"title":"Data","lessons":["Lists and dicts","Files and JSON"]},{"title":"Real programs","lessons":["APIs and requests","A tiny project"]}]'::jsonb),

  ('git-github-micro','Git & GitHub in 60 Minutes','micro','Development','Beginner',
   'A bite-sized intro to version control: commits, branches, pull requests and collaboration — in one coffee break.',
   'Jonas Weber','JW',4.7,890,21400,'60 min',50,NULL,NULL,'',false,
   '[{"title":"Basics","lessons":["What is version control","Your first commit"]},{"title":"Branching","lessons":["Branch and merge","Pull requests"]},{"title":"Team flow","lessons":["Stash and rebase","Resolving conflicts"]}]'::jsonb),

  ('pmp-cert-prep','PMP Certification Prep','certification','Business','Advanced',
   'Structured exam prep for the PMP: process groups, agile hybrid and two full-length mock exams with a verified badge.',
   'Daniel Park','DP',4.8,678,11300,'32h',250,NULL,NULL,'',false,
   '[{"title":"Framework","lessons":["Process groups","Tailoring"]},{"title":"Domain mastery","lessons":["People","Process and business"]},{"title":"Exam craft","lessons":["Question strategies","Mock exam 1 and 2"]}]'::jsonb),

  ('figma-interactive-labs','Figma Interactive Labs','interactive','Design','Beginner',
   'Hands-on Figma labs that run right in your browser: components, variants, auto-layout and prototyping with instant checks.',
   'Sofia Morales','SM',4.8,745,13800,'8h',0,NULL,NULL,'',false,
   '[{"title":"Foundations","lessons":["Frames and shapes","Styles and variables"]},{"title":"Components","lessons":["Variants and props","Auto layout deep-dive"]},{"title":"Prototype","lessons":["Flows and interactions","Share and handoff"]}]'::jsonb),

  ('seo-live-cohort','SEO Live Cohort','live','Marketing','Beginner',
   'A five-week live cohort on modern SEO: intent research, on-page, technical health and link earning — with site audits in class.',
   'Zara Ahmed','ZA',4.7,212,4300,'5 weeks',500,30,11,'Tue & Thu · 6:00 PM',false,
   '[{"title":"Intent","lessons":["Keyword research","Search intent mapping"]},{"title":"On-page","lessons":["Content structure","Internal linking"]},{"title":"Technical","lessons":["Core Web Vitals","Crawl and index health"]},{"title":"Off-page","lessons":["Link earning","Reporting and next steps"]}]'::jsonb),

  ('piano-jazz-masterclass','Jazz Improvisation Masterclass','masterclass','Music','Intermediate',
   'Learn jazz improvisation from a working pianist: modes, comping, standards and filming of real practice sessions in 4K.',
   'Camila Herrera','CH',4.9,198,5600,'5h 30m',250,NULL,NULL,'',false,
   '[{"title":"Language","lessons":["Modes and colours","Licks that sing"]},{"title":"Harmony","lessons":["Comping and voicings","Playing through standards"]},{"title":"Performance","lessons":["Time and feel","Filmed practice sessions"]}]'::jsonb),

  ('street-photography-workshop','Street Photography Weekend Workshop','workshop','Photography','All levels',
   'A hands-on weekend workshop shooting the city: composition, candid technique and an edit-and-critique session on Sunday.',
   'Tariq Rahman','TR',4.8,143,3900,'6h',250,20,6,'Saturday · 10:00 AM',false,
   '[{"title":"Saturday morning","lessons":["Composition walk","Candid technique"]},{"title":"Saturday afternoon","lessons":["Light and shadow","Story in a frame"]},{"title":"Sunday","lessons":["Edit and cull","Group critique"]}]'::jsonb),

  ('spanish-audio-course','Spanish on the Go: Audio Course','audio','Languages','Beginner',
   'A narrated podcast-style Spanish course for commutes and chores — dialogues, drills and spaced repetition.',
   'Mei Chen','MC',4.7,834,17800,'6h 20m',50,NULL,NULL,'',false,
   '[{"title":"Greetings","lessons":["Hola — first words","Ordering coffee"]},{"title":"Everyday","lessons":["Directions","Shopping and numbers"]},{"title":"Conversation","lessons":["Small talk","Telling your story"]}]'::jsonb),

  ('habit-building-micro','Habit Building in a Coffee Break','micro','Personal growth','Beginner',
   'A 45-minute micro-course on the science of habits: cue, craving, response, reward — and how to stack a new habit this week.',
   'Hana Kobayashi','HK',4.8,421,9700,'45 min',0,NULL,NULL,'',false,
   '[{"title":"Science","lessons":["The habit loop","Identity-based habits"]},{"title":"Practice","lessons":["Habit stacking","Design your environment"]}]'::jsonb)
ON CONFLICT (slug) DO UPDATE SET
  title             = EXCLUDED.title,
  type              = EXCLUDED.type,
  category          = EXCLUDED.category,
  level             = EXCLUDED.level,
  description       = EXCLUDED.description,
  instructor_name   = EXCLUDED.instructor_name,
  instructor_initials = EXCLUDED.instructor_initials,
  rating            = EXCLUDED.rating,
  reviews_count     = EXCLUDED.reviews_count,
  learners_count    = EXCLUDED.learners_count,
  duration          = EXCLUDED.duration,
  credit_cost       = EXCLUDED.credit_cost,
  seats_total       = EXCLUDED.seats_total,
  seats_remaining   = EXCLUDED.seats_remaining,
  schedule_text     = EXCLUDED.schedule_text,
  is_featured       = EXCLUDED.is_featured,
  lessons_json      = EXCLUDED.lessons_json;