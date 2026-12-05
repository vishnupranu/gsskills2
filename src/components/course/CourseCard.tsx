import { AnimatePresence, motion } from 'framer-motion';
import type { Course } from '../../types';
import { TYPE_MAP, toneVars } from '../../data/courseTypes';
import { useApp, useCourseState } from '../../state/store';
import { cn, compact, formatPrice } from '../../lib/utils';
import { Icon } from '../icons';
import { Avatar, Button, IconButton, ProgressBar, Skeleton, TypeBadge, easeOutExpo, spring, springPop, springSoft } from '../ui';
import { CourseCover, Highlight } from './CourseCover';

export function SaveButton({
  saved,
  onToggle,
  className,
}: {
  saved: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.8 }}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-label={saved ? 'Remove from saved' : 'Save course'}
      aria-pressed={saved}
      className={cn(
        'relative grid size-9 shrink-0 place-items-center rounded-full backdrop-blur-md transition-colors',
        saved ? 'bg-accent text-accent-ink' : 'bg-white/90 text-neutral-800 hover:bg-white',
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={saved ? 'on' : 'off'}
          initial={{ scale: 0.4, rotate: -35, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={springPop}
          className="grid place-items-center"
        >
          <Icon name="bookmark" filled={saved} className="size-[18px]" />
        </motion.span>
      </AnimatePresence>
      {saved && (
        <motion.span
          className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-accent"
          initial={{ scale: 0.7, opacity: 0.9 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        />
      )}
    </motion.button>
  );
}

export function CourseCard({
  course,
  index = 0,
  layout = 'grid',
  query = '',
}: {
  course: Course;
  index?: number;
  layout?: 'grid' | 'list';
  query?: string;
}) {
  const { openCourse, openShare, toggleSave, startEnroll } = useApp();
  const { saved, enrolled, progress } = useCourseState(course.id);
  const type = TYPE_MAP[course.type];
  const list = layout === 'list';
  const delay = Math.min((index % 24) * 0.035, 0.3);
  const cta = enrolled ? (progress >= 100 ? 'Review' : 'Continue') : type.cta;

  return (
    <motion.article
      layout
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.16 } }}
      transition={spring}
      className={cn(
        'group relative flex overflow-hidden rounded-[22px] bg-surface shadow-card ring-1 ring-line transition-shadow duration-300 hover:shadow-hover',
        list ? 'flex-row' : 'flex-col',
      )}
    >
      <motion.div
        variants={{
          hidden: { opacity: 0, y: 24, scale: 0.96 },
          shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, delay, ease: easeOutExpo } },
        }}
        initial="hidden"
        animate="shown"
        whileHover={{ y: -4 }}
        transition={springSoft}
        className={cn('flex h-full w-full', list ? 'flex-row' : 'flex-col')}
      >
        {/* cover */}
        <button
          type="button"
          onClick={() => openCourse(course.id)}
          aria-label={`Open ${course.title}`}
          className={cn(
            'relative block shrink-0 overflow-hidden text-left',
            list ? 'w-[118px] self-stretch @phablet:w-[210px]' : 'aspect-[16/10] w-full',
          )}
        >
          <CourseCover course={course} className="absolute inset-0" />
          <span className="sheen absolute inset-0" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <span className="absolute top-3 left-3">
            <TypeBadge type={type} variant="glass" />
          </span>
          {!list && (
            <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <span className="grid size-12 place-items-center rounded-full bg-white/92 text-neutral-900 shadow-lg">
                <Icon name="play_arrow" className="size-6" />
              </span>
            </span>
          )}
        </button>

        <SaveButton
          saved={saved}
          onToggle={() => toggleSave(course.id)}
          className="absolute top-2.5 right-2.5 z-10"
        />

        {/* body */}
        <div className="flex min-w-0 flex-1 flex-col p-3.5 @phablet:p-4">
          <div
            className={cn(
              'flex items-center justify-between gap-2 text-[11px] font-medium text-ink-3',
              list && 'pr-12',
            )}
          >
            <span className="truncate">
              {course.category} · {course.level}
            </span>
            <span className="shrink-0 font-display text-sm font-extrabold text-ink">{formatPrice(course.price)}</span>
          </div>

          <h3 className="mt-1 line-clamp-2 font-display text-[16px] leading-[1.3] font-bold tracking-[-0.01em] text-ink">
            <button
              type="button"
              onClick={() => openCourse(course.id)}
              className="text-left transition-colors hover:text-accent"
            >
              <Highlight text={course.title} q={query} />
            </button>
          </h3>

          <div className="mt-2 hidden items-center gap-2 @phablet:flex">
            <Avatar name={course.instructor.name} hue={course.instructor.hue} size="sm" />
            <span className="truncate text-xs text-ink-2">{course.instructor.name}</span>
          </div>

          <div
            style={toneVars(type.hue)}
            className="tone tone-bg tone-fg mt-2.5 flex max-w-full items-center gap-1.5 self-start rounded-lg px-2 py-1 text-[11px] font-semibold"
          >
            <Icon name={course.highlightIcon} className="size-3.5" />
            <span className="truncate">{course.highlight}</span>
          </div>

          <div className="mt-auto pt-3">
            <div className="flex items-center gap-3 text-xs text-ink-2">
              <span className="flex items-center gap-1 font-semibold text-ink">
                <Icon name="star" filled className="size-3.5 text-[#f5a524]" />
                {course.rating.toFixed(1)}
                <span className="font-normal text-ink-3">({compact(course.reviews)})</span>
              </span>
              <span className="flex items-center gap-1">
                <Icon name="schedule" className="size-3.5 text-ink-3" />
                {course.duration}
              </span>
              <span className="hidden items-center gap-1 @phablet:flex">
                <Icon name="group" className="size-3.5 text-ink-3" />
                {compact(course.learners)}
              </span>
            </div>

            {enrolled && <ProgressBar value={progress} className="mt-2.5" />}

            <div className="mt-3 flex items-center gap-2">
              <Button
                size="sm"
                variant={enrolled ? 'soft' : 'primary'}
                className="flex-1"
                iconRight="arrow_forward"
                onClick={() => startEnroll(course.id)}
              >
                {cta}
              </Button>
              <IconButton
                icon="share"
                label={`Share ${course.title}`}
                variant="soft"
                onClick={() => openShare({ kind: 'course', id: course.id })}
              />
            </div>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}

export function CourseCardSkeleton({ layout = 'grid' }: { layout?: 'grid' | 'list' }) {
  const list = layout === 'list';
  return (
    <div
      className={cn(
        'flex overflow-hidden rounded-[22px] bg-surface shadow-card ring-1 ring-line',
        list ? 'flex-row' : 'flex-col',
      )}
    >
      <Skeleton className={cn('shrink-0 rounded-none', list ? 'w-[118px] @phablet:w-[210px]' : 'aspect-[16/10] w-full')} />
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-5 w-5/6" />
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-6 w-40 rounded-lg" />
        <div className="mt-3 flex gap-2">
          <Skeleton className="h-9 flex-1 rounded-xl" />
          <Skeleton className="size-9 rounded-full" />
        </div>
      </div>
    </div>
  );
}
