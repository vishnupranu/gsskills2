import { AnimatePresence } from 'framer-motion';
import { useApp } from '../state/store';
import { COURSE_BY_ID } from '../data/courses';
import { cn } from '../lib/utils';
import { Button, EmptyState } from '../components/ui';
import { CourseCard } from '../components/course/CourseCard';

export function SavedView() {
  const { saved, navigate, layout } = useApp();
  const courses = saved.map((id) => COURSE_BY_ID[id]).filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-5 @phablet:px-6 @laptop:py-7">
      <header className="mb-4">
        <h1 className="font-display text-2xl font-extrabold tracking-tight">Saved</h1>
        <p className="mt-1 text-sm text-ink-3">
          {courses.length === 0
            ? 'Tap the bookmark on any course to keep it here.'
            : `${courses.length} ${courses.length === 1 ? 'course' : 'courses'} saved for later.`}
        </p>
      </header>

      {courses.length === 0 ? (
        <EmptyState
          icon="bookmark"
          title="Your saved list is empty"
          description="Browse the catalogue and bookmark anything that catches your eye."
          action={
            <Button variant="primary" icon="explore" onClick={() => navigate('discover')}>
              Explore courses
            </Button>
          }
        />
      ) : (
        <div
          className={cn(
            'grid gap-4',
            layout === 'grid'
              ? 'grid-cols-1 @phablet:grid-cols-2 @min-[1180px]:grid-cols-3 @min-[1720px]:grid-cols-4'
              : 'max-w-3xl grid-cols-1',
          )}
        >
          <AnimatePresence mode="popLayout">
            {courses.map((c, i) => (
              <CourseCard key={c.id} course={c} index={i} layout={layout} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
