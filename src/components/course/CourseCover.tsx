import { useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Category, Course } from '../../types';
import { cn, hashString, mulberry32 } from '../../lib/utils';
import { useSvgId } from '../ui';

/** Gradient pairs — each course picks one deterministically from its id. */
const PALETTES: [string, string][] = [
  ['#3b6bff', '#8a5cf6'],
  ['#ff6a4d', '#ffb347'],
  ['#12b8a6', '#7be495'],
  ['#1b5cff', '#22c3e6'],
  ['#7a4dff', '#ff6fb5'],
  ['#ff4d6d', '#ff9e5e'],
  ['#2b2f77', '#6b4dff'],
  ['#0ea5a4', '#3b82f6'],
  ['#f59e0b', '#ef4444'],
  ['#4f46e5', '#06b6d4'],
  ['#10b981', '#0ea5e9'],
  ['#8b5cf6', '#ec4899'],
];

const line = {
  fill: 'none',
  stroke: '#fff',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const panel = (
  <rect
    x="150"
    y="48"
    width="214"
    height="150"
    rx="16"
    fill="#fff"
    fillOpacity=".14"
    stroke="#fff"
    strokeOpacity=".45"
    strokeWidth="1.5"
  />
);

/** Category-specific line art, drawn in a 400×250 box. */
const MOTIFS: Record<Category, () => ReactNode> = {
  Development: () => (
    <g>
      {panel}
      <circle cx="170" cy="66" r="3.5" fill="#fff" fillOpacity=".75" />
      <circle cx="183" cy="66" r="3.5" fill="#fff" fillOpacity=".45" />
      <circle cx="196" cy="66" r="3.5" fill="#fff" fillOpacity=".3" />
      <path d="M190 96l-17 15 17 15M244 96l17 15-17 15M224 90l-13 42" {...line} strokeWidth="3.4" />
      <rect x="170" y="148" width="124" height="7" rx="3.5" fill="#fff" fillOpacity=".6" />
      <rect x="170" y="164" width="86" height="7" rx="3.5" fill="#fff" fillOpacity=".38" />
      <rect x="170" y="180" width="104" height="7" rx="3.5" fill="#fff" fillOpacity=".24" />
    </g>
  ),
  'Data & AI': () => (
    <g>
      {panel}
      <path d="M172 178h170" {...line} strokeOpacity=".5" strokeWidth="2" />
      {[38, 62, 50, 88, 112].map((h, i) => (
        <rect key={i} x={178 + i * 33} y={178 - h} width="20" height={h} rx="5" fill="#fff" fillOpacity={0.32 + i * 0.11} />
      ))}
      <path d="M182 130l32-26 30 12 34-44 42-18" {...line} strokeWidth="3" />
      <circle cx="320" cy="54" r="5" fill="#fff" />
      <path d="M342 78l3.2 8.3 8.3 3.2-8.3 3.2-3.2 8.3-3.2-8.3-8.3-3.2 8.3-3.2z" fill="#fff" fillOpacity=".9" />
    </g>
  ),
  Design: () => (
    <g>
      <circle cx="206" cy="112" r="50" fill="#fff" fillOpacity=".24" />
      <rect
        x="238"
        y="72"
        width="96"
        height="96"
        rx="14"
        fill="#fff"
        fillOpacity=".14"
        stroke="#fff"
        strokeOpacity=".5"
        strokeWidth="1.5"
        transform="rotate(12 286 120)"
      />
      <path d="M294 60l44 76h-88z" fill="#fff" fillOpacity=".42" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M160 192c40-6 70-40 96-64s46-42 78-44" {...line} strokeWidth="2.6" />
      <circle cx="160" cy="192" r="4.5" fill="#fff" />
      <circle cx="334" cy="84" r="4.5" fill="#fff" />
    </g>
  ),
  Business: () => (
    <g>
      {panel}
      <path
        d="M174 178v-26M208 178v-44M242 178v-60M276 178v-78M310 178v-96"
        {...line}
        strokeOpacity=".55"
        strokeWidth="14"
      />
      <path d="M174 134l34-22 34-10 34-26 30-14" {...line} strokeWidth="3.2" />
      <path d="M288 58h18v18" {...line} strokeWidth="3.2" />
      <circle cx="336" cy="150" r="20" fill="#fff" fillOpacity=".3" />
      <circle cx="336" cy="150" r="11" {...line} strokeWidth="2.4" />
    </g>
  ),
  Marketing: () => (
    <g>
      <path
        d="M170 106v38a8 8 0 0 0 8 8h14l58 34V62l-58 34h-14a8 8 0 0 0-8 8z"
        fill="#fff"
        fillOpacity=".26"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M214 154v24a8 8 0 0 0 16 0v-17" {...line} strokeWidth="2.6" />
      <path d="M272 96a30 30 0 0 1 0 56M288 80a50 50 0 0 1 0 88" {...line} strokeWidth="2.8" />
      <path d="M332 66l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fff" fillOpacity=".92" />
      <circle cx="346" cy="150" r="6" fill="#fff" fillOpacity=".6" />
      <circle cx="320" cy="178" r="4" fill="#fff" fillOpacity=".45" />
    </g>
  ),
  Music: () => (
    <g>
      {panel}
      {[26, 48, 70, 38, 84, 56, 30].map((h, i) => (
        <rect key={i} x={170 + i * 19} y={123 - h / 2} width="10" height={h} rx="5" fill="#fff" fillOpacity={0.45 + (i % 3) * 0.16} />
      ))}
      <ellipse cx="312" cy="154" rx="11" ry="8.5" transform="rotate(-18 312 154)" fill="#fff" />
      <ellipse cx="346" cy="144" rx="11" ry="8.5" transform="rotate(-18 346 144)" fill="#fff" />
      <path d="M321.5 150V84l35-9v68" {...line} strokeWidth="4" />
      <path d="M321.5 94l35-9" {...line} strokeWidth="7" />
    </g>
  ),
  Photography: () => (
    <g>
      <path d="M158 78V62h16M350 78V62h-16M158 170v16h16M350 170v16h-16" {...line} strokeWidth="2.8" />
      <circle cx="254" cy="124" r="52" fill="#fff" fillOpacity=".16" stroke="#fff" strokeWidth="2.6" />
      <path
        d="M254 72l26 45h-52zM306 124l-45 26v-52zM254 176l-26-45h52zM202 124l45-26v52z"
        fill="#fff"
        fillOpacity=".28"
        stroke="#fff"
        strokeOpacity=".7"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="254" cy="124" r="11" fill="#fff" fillOpacity=".88" />
    </g>
  ),
  Languages: () => (
    <g>
      <path
        d="M158 64h116a14 14 0 0 1 14 14v54a14 14 0 0 1-14 14h-70l-30 26v-26h-16a14 14 0 0 1-14-14V78a14 14 0 0 1 14-14z"
        fill="#fff"
        fillOpacity=".22"
        stroke="#fff"
        strokeOpacity=".6"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <text x="216" y="121" textAnchor="middle" fontSize="44" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">
        Aa
      </text>
      <path
        d="M250 130h104a14 14 0 0 1 14 14v40a14 14 0 0 1-14 14h-12v22l-26-22h-66a14 14 0 0 1-14-14v-40a14 14 0 0 1 14-14z"
        fill="#fff"
        fillOpacity=".14"
        stroke="#fff"
        strokeOpacity=".5"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="302" cy="164" r="24" {...line} strokeWidth="2.2" />
      <path d="M278 164h48M302 140c9 8 9 40 0 48M302 140c-9 8-9 40 0 48" {...line} strokeWidth="1.8" />
    </g>
  ),
  'Personal growth': () => (
    <g>
      <circle cx="332" cy="76" r="20" fill="#fff" fillOpacity=".36" />
      <path d="M150 198l70-110 38 58 22-32 62 84z" fill="#fff" fillOpacity=".22" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M196 124l24 20 12-14" {...line} strokeOpacity=".7" strokeWidth="2" />
      <path d="M220 88V50l30 10-30 10" fill="#fff" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
    </g>
  ),
};

const SHAPES: ReactNode[] = [
  <path key="plus" d="M0-7v14M-7 0h14" />,
  <circle key="ring" r="6" />,
  <path key="arc" d="M-10 4c5-8 15-8 20 0" />,
  <path key="tri" d="M0-7l6 12h-12z" />,
  <circle key="dot" r="2.6" fill="#fff" stroke="none" />,
];

export function CourseCover({ course, className }: { course: Course; className?: string }) {
  const id = useSvgId('cv');
  const seed = useMemo(() => hashString(course.id), [course.id]);
  const palette = PALETTES[seed % PALETTES.length];
  const deco = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: 7 }, () => ({
      x: 18 + r() * 364,
      y: 12 + r() * 226,
      rot: Math.floor(r() * 360),
      s: 0.6 + r() * 0.9,
      kind: Math.floor(r() * SHAPES.length),
      o: 0.22 + r() * 0.4,
    }));
  }, [seed]);
  const Motif = MOTIFS[course.category];

  return (
    <svg
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMid slice"
      className={cn('block h-full w-full', className)}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palette[0]} />
          <stop offset="1" stopColor={palette[1]} />
        </linearGradient>
        <radialGradient id={`${id}-h`} cx=".85" cy=".08" r=".9">
          <stop offset="0" stopColor="#fff" stopOpacity=".42" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-p`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="400" height="250" fill={`url(#${id}-g)`} />
      <rect width="400" height="250" fill={`url(#${id}-p)`} />
      <rect width="400" height="250" fill={`url(#${id}-h)`} />
      <circle cx="52" cy="236" r="120" fill="#fff" fillOpacity=".08" />
      <g className="cover-float">
        <Motif />
      </g>
      <g stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round">
        {deco.map((d, i) => (
          <g key={i} transform={`translate(${d.x} ${d.y}) rotate(${d.rot}) scale(${d.s})`} opacity={d.o}>
            {SHAPES[d.kind]}
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Small cover thumbnail used in lists, pickers and search results. */
export function CourseThumb({ course, className }: { course: Course; className?: string }) {
  return (
    <span className={cn('relative block overflow-hidden bg-subtle', className)}>
      <CourseCover course={course} className="absolute inset-0" />
    </span>
  );
}

/** Highlights the matching part of `text` for a search query. */
export function Highlight({ text, q }: { text: string; q: string }) {
  const s = q.trim();
  if (!s) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(s.toLowerCase());
  if (idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-sm bg-accent-soft text-accent">{text.slice(idx, idx + s.length)}</mark>
      {text.slice(idx + s.length)}
    </>
  );
}
