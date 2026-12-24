import type { Level, Priority } from './types';

/** Impact by urgency, the way ServiceNow ships it. */
export const MATRIX: Record<Level, Record<Level, Priority>> = {
  1: { 1: 1, 2: 2, 3: 3 },
  2: { 1: 2, 2: 3, 3: 4 },
  3: { 1: 3, 2: 4, 3: 5 },
};

export const PRIORITY_NAMES: Record<Priority, string> = {
  1: 'Critical',
  2: 'High',
  3: 'Moderate',
  4: 'Low',
  5: 'Planning',
};

/** Minutes. Tighter than most companies so that a shift fits on a phone. */
export const SLA: Record<Priority, { respond: number; resolve: number }> = {
  1: { respond: 5, resolve: 60 },
  2: { respond: 12, resolve: 90 },
  3: { respond: 25, resolve: 120 },
  4: { respond: 45, resolve: 240 },
  5: { respond: 120, resolve: 480 },
};

export const IMPACT_NAMES: Record<Level, string> = { 1: 'Whole company', 2: 'Team or floor', 3: 'One person' };
export const URGENCY_NAMES: Record<Level, string> = { 1: 'Work has stopped', 2: 'Slowed down', 3: 'Can wait' };

export const MAX_POINTS = 1000;

export const POINTS = {
  cause: 400,
  triage: 100,
  tested: 100,
  notes: 150,
  sla: 100,
  speed: 100,
  csat: 50,
  miss: -40,
  hint: -25,
  harm: -150,
  strike: -250,
} as const;
