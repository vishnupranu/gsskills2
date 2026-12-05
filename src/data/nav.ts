import type { IconName } from '../types';

export type Role = 'learner' | 'instructor' | 'admin';

export interface NavItem {
  id: 'discover' | 'learning' | 'live' | 'saved' | 'certificates' | 'share' | 'design' | 'profile' | 'admin';
  label: string;
  short: string;
  icon: IconName;
  /** Minimum role required to see this item. */
  role?: Role;
}

/** Left rail (web / tablet) */
export const RAIL_NAV: NavItem[] = [
  { id: 'discover', label: 'Discover', short: 'Discover', icon: 'explore' },
  { id: 'learning', label: 'My learning', short: 'Learn', icon: 'local_library' },
  { id: 'live', label: 'Live & upcoming', short: 'Live', icon: 'live_tv' },
  { id: 'saved', label: 'Saved', short: 'Saved', icon: 'bookmark' },
  { id: 'certificates', label: 'Certificates', short: 'Certs', icon: 'workspace_premium' },
  { id: 'share', label: 'Share hub', short: 'Share', icon: 'share' },
  { id: 'design', label: 'Design system', short: 'Design', icon: 'palette' },
  { id: 'profile', label: 'Profile', short: 'Me', icon: 'person' },
  { id: 'admin', label: 'Admin console', short: 'Admin', icon: 'settings', role: 'admin' },
];

/** Bottom tab bar (mobile). `share` is rendered as the raised action button. */
export const TAB_NAV: NavItem[] = [
  { id: 'discover', label: 'Discover', short: 'Discover', icon: 'explore' },
  { id: 'learning', label: 'Learning', short: 'Learning', icon: 'local_library' },
  { id: 'share', label: 'Share', short: 'Share', icon: 'share' },
  { id: 'saved', label: 'Saved', short: 'Saved', icon: 'bookmark' },
  { id: 'profile', label: 'Me', short: 'Me', icon: 'person' },
];

export const POPULAR_SEARCHES = ['TypeScript', 'Design', 'Free', 'Live', 'Python', 'AI', 'Spanish', 'Bootcamp'];
