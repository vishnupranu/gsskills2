/** Single source of truth for brand naming. Change it here and the whole app follows. */
export const BRAND = {
  name: 'GUIDESOFT IT & AI TRAININGS',
  short: 'GUIDESOFT',
  tagline: 'Train. Certify. Advance.',
  domain: 'guidesoft.app',
  /** Brand ring colours, clockwise from 12 o'clock. */
  ring: ['#1eb8ff', '#12cc86', '#a259ff', '#f4511e', '#ff6f61'] as const,
} as const;
