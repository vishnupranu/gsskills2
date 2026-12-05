import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../state/store';
import type { Certificate, Course } from '../types';
import { COURSE_BY_ID } from '../data/courses';
import { TYPE_MAP } from '../data/courseTypes';
import { copyText, linkedInCertUrl } from '../lib/share';
import { Button, EmptyState, IconButton, ProgressBar, TypeBadge, easeOutExpo } from '../components/ui';
import { CourseThumb } from '../components/course/CourseCover';

const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

function CertificateArt({
  cert,
  course,
  name,
  svgRef,
}: {
  cert: Certificate;
  course: Course;
  name: string;
  svgRef?: React.Ref<SVGSVGElement>;
}) {
  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 640 440"
      className="block h-auto w-full rounded-xl shadow-sm ring-1 ring-black/5"
      role="img"
      aria-label={`Certificate for ${course.title}`}
    >
      <defs>
        <linearGradient id="cert-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f1f3ff" />
        </linearGradient>
        <linearGradient id="cert-accent" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4c5bff" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <rect width="640" height="440" fill="url(#cert-bg)" />
      <rect x="18" y="18" width="604" height="404" rx="14" fill="none" stroke="url(#cert-accent)" strokeWidth="2" />
      <rect x="28" y="28" width="584" height="384" rx="10" fill="none" stroke="#c7ccff" strokeWidth="1" />
      <g transform="translate(520 352)" fill="none" stroke="#4c5bff" strokeOpacity=".16">
        {[0, 30, 60, 90, 120, 150].map((a) => (
          <ellipse key={a} rx="72" ry="26" transform={`rotate(${a})`} />
        ))}
      </g>
      <g transform="translate(520 352)">
        <circle r="34" fill="url(#cert-accent)" />
        <path
          d="M0-16l4.7 9.5 10.5 1.5-7.6 7.4 1.8 10.5L0 7.5-9.4 12.9l1.8-10.5-7.6-7.4 10.5-1.5z"
          fill="#fff"
        />
      </g>
      <g transform="translate(56 54)">
        <rect width="36" height="36" rx="11" fill="url(#cert-accent)" />
        <path d="M13 11v14l11.5-7z" fill="#fff" />
      </g>
      <text x="104" y="79" fontSize="18" fontWeight="800" fill="#101216" fontFamily={SANS}>
        GS Academy
      </text>
      <text x="56" y="150" fontSize="13" letterSpacing="4" fontWeight="700" fill="#4c5bff" fontFamily={SANS}>
        CERTIFICATE OF COMPLETION
      </text>
      <text x="56" y="184" fontSize="14" fill="#676c75" fontFamily={SANS}>
        This certifies that
      </text>
      <text x="56" y="232" fontSize="36" fontWeight="800" fill="#101216" fontFamily={SANS}>
        {name}
      </text>
      <line x1="56" y1="248" x2="420" y2="248" stroke="#d5d8e6" strokeWidth="1.5" />
      <text x="56" y="282" fontSize="14" fill="#676c75" fontFamily={SANS}>
        has successfully completed
      </text>
      <text x="56" y="314" fontSize="22" fontWeight="700" fill="#101216" fontFamily={SANS}>
        {course.title}
      </text>
      <text x="56" y="372" fontSize="12" fill="#676c75" fontFamily={SANS}>
        Issued {cert.issuedAt} · ID {cert.id}
      </text>
      <path
        d="M56 394c14-18 22 6 34-8s18 10 30-4 20 8 34-6"
        fill="none"
        stroke="#101216"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <text x="56" y="412" fontSize="10" fill="#8b919b" fontFamily={SANS}>
        GS Academy Academic Board
      </text>
    </svg>
  );
}

async function downloadPng(svg: SVGSVGElement, filename: string) {
  const xml = new XMLSerializer().serializeToString(svg);
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Could not render certificate'));
    img.src = url;
  });
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1320;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }, 'image/png');
}

function CertificateCard({ cert, course, name }: { cert: Certificate; course: Course; name: string }) {
  const { openShare, toast } = useApp();
  const svgRef = useRef<SVGSVGElement>(null);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: easeOutExpo }}
      className="flex flex-col rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line"
    >
      <CertificateArt cert={cert} course={course} name={name} svgRef={svgRef} />
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold">{course.title}</p>
          <p className="text-xs text-ink-3">
            Issued {cert.issuedAt} · {cert.id}
          </p>
        </div>
        <TypeBadge type={TYPE_MAP[course.type]} size="xs" />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <Button
          size="sm"
          className="flex-1"
          icon="share"
          onClick={() => openShare({ kind: 'certificate', id: cert.id })}
        >
          Share
        </Button>
        <Button
          href={linkedInCertUrl(cert, course)}
          external
          size="sm"
          variant="soft"
          onClick={() =>
            toast('Opening LinkedIn', { detail: 'Your certificate details are pre-filled', icon: 'share', tone: 'success' })
          }
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3.25 3.5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM5.85 9.4h2.8V17h-2.8V9.4ZM11 9.4h2.7v1.05c.5-.75 1.35-1.25 2.5-1.25 2 0 3.3 1.3 3.3 3.6V17h-2.8v-3.8c0-1.05-.55-1.7-1.45-1.7-.9 0-1.45.65-1.45 1.7V17H11V9.4Z"
            />
          </svg>
          Add to LinkedIn
        </Button>
        <IconButton
          icon="download"
          label="Download certificate"
          variant="soft"
          size="sm"
          onClick={async () => {
            if (!svgRef.current) return;
            try {
              await downloadPng(svgRef.current, `skillora-${course.id}-certificate.png`);
              toast('Certificate downloaded', { detail: 'PNG · 1920 × 1320', icon: 'download', tone: 'success' });
            } catch {
              toast('Could not download', { icon: 'info' });
            }
          }}
        />
        <IconButton
          icon="content_copy"
          label="Copy certificate link"
          variant="soft"
          size="sm"
          onClick={async () => {
            await copyText(`${window.location.origin}${window.location.pathname}#certificate=${cert.id}`);
            toast('Certificate link copied', { icon: 'link', tone: 'accent' });
          }}
        />
      </div>
    </motion.article>
  );
}

export function CertificatesView() {
  const { certificates, enrolled, user, openCourse, navigate } = useApp();
  const earned = certificates
    .map((cert) => ({ cert, course: COURSE_BY_ID[cert.courseId] }))
    .filter((x) => !!x.course);
  const inProgress = Object.entries(enrolled)
    .map(([id, e]) => ({ course: COURSE_BY_ID[id], e }))
    .filter((x) => x.course && x.course.certificate && x.e.progress > 0 && x.e.progress < 100)
    .sort((a, b) => b.e.progress - a.e.progress);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-5 @phablet:px-6 @laptop:py-7">
      <header className="mb-4">
        <h1 className="font-display text-2xl font-extrabold tracking-tight">Certificates</h1>
        <p className="mt-1 text-sm text-ink-3">
          Verified credentials you can share to WhatsApp, LinkedIn, X or download as a PNG.
        </p>
      </header>

      {earned.length === 0 ? (
        <EmptyState
          icon="workspace_premium"
          title="No certificates yet"
          description="Finish a course and your certificate will appear here, ready to share."
          action={
            <Button variant="primary" icon="explore" onClick={() => navigate('discover')}>
              Explore courses
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 @tablet:grid-cols-2">
          {earned.map(({ cert, course }) => (
            <CertificateCard key={cert.id} cert={cert} course={course} name={user.name} />
          ))}
        </div>
      )}

      {inProgress.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-display text-base font-bold">In progress</h2>
          <ul className="space-y-2.5">
            {inProgress.map(({ course, e }) => (
              <li
                key={course.id}
                className="flex items-center gap-3 rounded-2xl bg-surface p-3 shadow-card ring-1 ring-line"
              >
                <CourseThumb course={course} className="h-12 w-18 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{course.title}</p>
                  <ProgressBar value={e.progress} className="mt-1.5" />
                </div>
                <span className="w-10 shrink-0 text-right text-xs font-semibold tabular-nums">{e.progress}%</span>
                <IconButton
                  icon="arrow_forward"
                  label={`Continue ${course.title}`}
                  variant="soft"
                  size="sm"
                  onClick={() => openCourse(course.id)}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
