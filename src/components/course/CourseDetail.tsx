import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp, useCourseState } from '../../state/store';
import type { ChannelId, Course } from '../../types';
import { COURSE_BY_ID } from '../../data/courses';
import { TYPE_MAP } from '../../data/courseTypes';
import { CHANNEL_BY_ID } from '../../data/channels';
import { MESSAGE_SUGGESTIONS, buildShareUrl, composeShare, copyText } from '../../lib/share';
import { compact, formatPrice } from '../../lib/utils';
import { BrandGlyph, Icon } from '../icons';
import { Avatar, Button, IconButton, ProgressRing, Sheet, TypeBadge, easeOutExpo, spring } from '../ui';
import { CourseCover } from './CourseCover';
import { SaveButton } from './CourseCard';

const QUICK: ChannelId[] = ['whatsapp', 'x', 'linkedin', 'facebook', 'telegram'];

function DetailContent({ course }: { course: Course }) {
  const { closeCourse, openShare, startEnroll, advance, toggleSave, user, logShare, toast, navigate, certificates } =
    useApp();
  const { saved, enrolled, progress, lastLesson } = useCourseState(course.id);
  const type = TYPE_MAP[course.type];
  const [openModule, setOpenModule] = useState(0);
  const cert = certificates.find((c) => c.courseId === course.id);

  const composed = useMemo(
    () => composeShare({ kind: 'course', id: course.id }, { message: MESSAGE_SUGGESTIONS[0], sender: user.shareName }),
    [course.id, user.shareName],
  );

  return (
    <>
      <header className="flex shrink-0 items-center gap-1.5 border-b border-line px-3 py-2.5">
        <IconButton icon="close" label="Close" variant="ghost" onClick={closeCourse} />
        <span className="ml-1 truncate text-sm font-semibold text-ink-2">{type.name}</span>
        <div className="ml-auto flex items-center gap-1">
          <SaveButton
            saved={saved}
            onToggle={() => toggleSave(course.id)}
            className={saved ? '' : 'bg-subtle text-ink-2 hover:bg-inset'}
          />
          <IconButton
            icon="share"
            label="Share course"
            variant="ghost"
            onClick={() => openShare({ kind: 'course', id: course.id })}
          />
        </div>
      </header>

      <div className="scroll-pane min-h-0 flex-1 overflow-y-auto">
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <motion.div
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1, ease: easeOutExpo }}
            className="absolute inset-0"
          >
            <CourseCover course={course} />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <div className="absolute bottom-3 left-4 flex items-center gap-2">
            <TypeBadge type={type} variant="glass" />
            <span className="rounded-full bg-black/45 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur">
              {course.level}
            </span>
          </div>
        </div>

        <div className="space-y-6 p-4 @phablet:p-6">
          <div>
            <p className="text-xs font-medium text-ink-3">{course.category}</p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-extrabold tracking-tight">{course.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{course.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-2">
              <span className="flex items-center gap-1 font-semibold text-ink">
                <Icon name="star" filled className="size-4 text-[#f5a524]" />
                {course.rating.toFixed(1)}
                <span className="font-normal text-ink-3">({compact(course.reviews)} reviews)</span>
              </span>
              <span className="flex items-center gap-1">
                <Icon name="group" className="size-4 text-ink-3" />
                {compact(course.learners)} learners
              </span>
              <span className="flex items-center gap-1">
                <Icon name="language" className="size-4 text-ink-3" />
                {course.language}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {course.meta.map((m) => (
              <div key={m.label} className="rounded-2xl bg-subtle/70 p-3">
                <Icon name={m.icon} className="size-4 text-ink-3" />
                <p className="mt-1.5 text-[11px] text-ink-3">{m.label}</p>
                <p className="text-xs leading-snug font-semibold">{m.value}</p>
              </div>
            ))}
          </div>

          {enrolled && (
            <div className="flex items-center gap-3 rounded-2xl bg-accent-soft p-3.5">
              <ProgressRing value={progress} size={48} stroke={4.5}>
                <span className="text-[11px] font-bold tabular-nums">{progress}%</span>
              </ProgressRing>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{progress >= 100 ? 'Completed' : 'In progress'}</p>
                <p className="truncate text-xs text-ink-2">{lastLesson}</p>
              </div>
              {progress < 100 && (
                <Button size="sm" icon="play_arrow" onClick={() => advance(course.id)}>
                  Continue
                </Button>
              )}
            </div>
          )}

          <section>
            <h3 className="mb-2.5 font-display text-base font-bold">What you’ll learn</h3>
            <ul className="space-y-2">
              {course.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-2.5 text-sm text-ink-2">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success-soft text-success">
                    <Icon name="check" className="size-3.5" />
                  </span>
                  {o}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2.5 font-display text-base font-bold">Syllabus</h3>
            <div className="divide-y divide-line overflow-hidden rounded-2xl ring-1 ring-line">
              {course.syllabus.map((mod, i) => {
                const open = openModule === i;
                return (
                  <div key={mod.title}>
                    <button
                      type="button"
                      onClick={() => setOpenModule(open ? -1 : i)}
                      aria-expanded={open}
                      className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-subtle"
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-subtle text-xs font-bold text-ink-2">
                        {i + 1}
                      </span>
                      <span className="min-w-0 flex-1 text-sm font-semibold">{mod.title}</span>
                      <span className="shrink-0 text-[11px] text-ink-3">{mod.lessons.length} lessons</span>
                      <motion.span animate={{ rotate: open ? 180 : 0 }} transition={spring} className="text-ink-3">
                        <Icon name="keyboard_arrow_down" className="size-5" />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <ul className="space-y-1.5 px-3.5 pb-3 pl-13">
                            {mod.lessons.map((l) => (
                              <li key={l} className="flex items-center gap-2 text-[13px] text-ink-2">
                                <Icon name="play_circle" className="size-4 text-ink-3" />
                                {l}
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="flex items-center gap-3 rounded-2xl bg-subtle/70 p-3.5">
            <Avatar name={course.instructor.name} hue={course.instructor.hue} size="lg" />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{course.instructor.name}</p>
              <p className="text-xs text-ink-3">{course.instructor.role}</p>
            </div>
          </section>

          <section>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="font-display text-base font-bold">Share this course</h3>
              <button
                type="button"
                onClick={() => openShare({ kind: 'course', id: course.id })}
                className="text-xs font-semibold text-accent hover:underline"
              >
                Add a note
              </button>
            </div>
            <div className="flex items-center justify-between gap-1">
              {QUICK.map((id) => {
                const ch = CHANNEL_BY_ID[id];
                return (
                  <motion.a
                    key={id}
                    href={buildShareUrl(id, composed) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.9 }}
                    aria-label={`Share to ${ch.name}`}
                    title={ch.name}
                    onClick={async () => {
                      if (ch.kind === 'copy-open') await copyText(composed.full);
                      logShare({ kind: 'course', id: course.id }, id);
                      toast(`Shared to ${ch.name}`, { detail: course.title, icon: 'share', tone: 'success' });
                    }}
                    className="grid size-11 place-items-center rounded-full shadow-sm ring-1 ring-black/10"
                    style={{ backgroundColor: ch.color, color: ch.ink }}
                  >
                    <BrandGlyph id={ch.brand!} className="size-5" />
                  </motion.a>
                );
              })}
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                aria-label="Copy link"
                title="Copy link"
                onClick={async () => {
                  await copyText(composed.url);
                  toast('Link copied', { detail: course.title, icon: 'link', tone: 'accent' });
                }}
                className="grid size-11 place-items-center rounded-full bg-subtle text-ink-2 ring-1 ring-line"
              >
                <Icon name="link" className="size-5" />
              </motion.button>
            </div>
          </section>

          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-ink-3">Last updated</dt>
              <dd className="mt-0.5 font-semibold">{course.updated}</dd>
            </div>
            <div>
              <dt className="text-ink-3">Certificate</dt>
              <dd className="mt-0.5 font-semibold">{course.certificate ? 'Included' : 'Not included'}</dd>
            </div>
          </dl>
        </div>
      </div>

      <footer className="flex shrink-0 items-center gap-3 border-t border-line bg-surface px-4 py-3">
        <div className="min-w-0">
          <p className="font-display text-lg font-extrabold">{enrolled ? 'Enrolled' : formatPrice(course.price)}</p>
          <p className="truncate text-[11px] text-ink-3">
            {course.certificate ? 'Certificate included' : 'Lifetime access'}
          </p>
        </div>
        {enrolled ? (
          progress >= 100 ? (
            cert ? (
              <Button
                className="ml-auto"
                variant="soft"
                icon="workspace_premium"
                onClick={() => {
                  closeCourse();
                  navigate('certificates');
                }}
              >
                View certificate
              </Button>
            ) : (
              <Button className="ml-auto" variant="soft" icon="check_circle" disabled>
                Completed
              </Button>
            )
          ) : (
            <Button className="ml-auto" icon="play_arrow" onClick={() => advance(course.id)}>
              Continue lesson
            </Button>
          )
        ) : (
          <Button className="ml-auto" iconRight="arrow_forward" onClick={() => startEnroll(course.id)}>
            {course.price > 0 ? `${type.cta} · ${formatPrice(course.price)}` : type.cta}
          </Button>
        )}
      </footer>
    </>
  );
}

export function CourseDetail() {
  const { activeCourseId, closeCourse } = useApp();
  const course = activeCourseId ? COURSE_BY_ID[activeCourseId] : null;
  return (
    <Sheet open={!!course} onClose={closeCourse} variant="drawer" label={course?.title}>
      {course && <DetailContent key={course.id} course={course} />}
    </Sheet>
  );
}
