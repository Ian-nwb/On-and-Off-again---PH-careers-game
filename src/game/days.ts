/** Days are counted in the phone's own time zone, because streaks end at the player's midnight. */
export const dayOf = (d: Date): number => Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / 86_400_000);
export const today = (): number => dayOf(new Date());

export type Activity = 'lesson' | 'shift' | 'cards' | 'lab' | 'game';
export type DayLog = Partial<Record<Activity, number>>;

const KEEP = 180;

/** Notes that something was done today, and forgets what is half a year old. */
export function logDay(days: Record<string, DayLog>, what: Activity, day = today()): Record<string, DayLog> {
  const next: Record<string, DayLog> = {};
  for (const [k, v] of Object.entries(days)) if (Number(k) > day - KEEP) next[k] = v;
  const log = next[day] ?? {};
  next[day] = { ...log, [what]: (log[what] ?? 0) + 1 };
  return next;
}

/** Days in a row, today included if there is something in it. Yesterday still counts while today is young. */
export function streak(days: Record<string, DayLog>, day = today()): number {
  let at = days[day] ? day : day - 1;
  let n = 0;
  while (days[at]) {
    n++;
    at--;
  }
  return n;
}

/** The three things on today's list. */
export const PLAN: { what: Activity; title: string; line: string }[] = [
  { what: 'lesson', title: 'One lesson', line: 'Something new for the head' },
  { what: 'cards', title: 'One round of cards', line: 'So that yesterday stays in' },
  { what: 'shift', title: 'One shift', line: 'And now for real, sort of' },
];
export const PLAN_REWARD = 25;
export const planDone = (days: Record<string, DayLog>, day = today()) => PLAN.every((p) => (days[day]?.[p.what] ?? 0) > 0);
