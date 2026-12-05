/** Single source of truth for brand naming. Change it here and the whole app follows. */
export const BRAND = {
  name: 'GS Academy',
  short: 'GS',
  tagline: 'Learn anything. Share everything.',
  domain: 'gs-academy.app',
  /** The five ring colours of the GS mark, clockwise from 12 o'clock. */
  ring: ['#1eb8ff', '#12cc86', '#a259ff', '#f4511e', '#ff6f61'] as const,
} as const;
