import type { Course, SortId } from '../types';
import { COURSES } from '../data/courses';
import { TYPE_MAP } from '../data/courseTypes';

export const SORT_OPTIONS: { value: SortId; label: string }[] = [
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'shortest', label: 'Shortest first' },
];

function haystack(c: Course): string {
  return `${c.title} ${c.instructor.name} ${c.category} ${TYPE_MAP[c.type].name} ${TYPE_MAP[c.type].short} ${c.level} ${
    c.price === 0 ? 'free' : ''
  } ${c.description}`.toLowerCase();
}

/** Every whitespace-separated term must match somewhere in the course. */
export function searchCourses(q: string): Course[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const terms = s.split(/\s+/);
  return COURSES.filter((c) => {
    const hay = haystack(c);
    return terms.every((t) => hay.includes(t));
  });
}

export function sortCourses(list: Course[], sort: SortId): Course[] {
  const out = list.slice();
  switch (sort) {
    case 'rating':
      return out.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    case 'price-asc':
      return out.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return out.sort((a, b) => b.price - a.price);
    case 'shortest':
      return out.sort((a, b) => a.hours - b.hours);
    default:
      return out.sort((a, b) => b.learners - a.learners);
  }
}
