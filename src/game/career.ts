import { DAYS, isRanked, weekId } from './content/shifts';
import type { Progress } from './progress';

export interface Rank {
  id: string;
  /** Career points needed. */
  at: number;
  title: string;
  short: string;
  /** What the building says about it. */
  line: string;
  /** What people with this title do in real life. */
  real: string;
  /** What turns up in the basement. The tower has the same list in 3D. */
  present?: string;
}

/** The usual way up from a service desk, with one flight of stairs left out. */
export const RANKS: Rank[] = [
  { id: 'trainee', at: 0, title: 'Trainee', short: 'Trainee', line: 'You have a chair and a password.', real: 'Listens in on calls, learns the tools, takes the easy tickets.' },
  { id: 'l1', at: 3_000, title: 'Help Desk L1', short: 'L1', line: 'The phone is yours now. So is Gerald.', real: 'First contact. Sign-ins, printers, Outlook, a first look at everything, and good notes.', present: 'A framed photo of your first ticket' },
  { id: 'l15', at: 12_000, title: 'Help Desk L1.5', short: 'L1.5', line: 'People ask for you by name. Mostly before coffee.', real: 'Takes the tickets that L1 gets stuck on, writes the runbook, shows new people around.', present: 'A plant that would like more light than this' },
  { id: 'l2', at: 28_000, title: 'Service Desk L2', short: 'L2', line: 'You may now say "it depends".', real: 'Root causes, device images, policies, server-side work. Fewer calls, longer ones.', present: 'A lamp of your own' },
  { id: 'senior', at: 55_000, title: 'Senior L2', short: 'Senior', line: 'You own a second screwdriver.', real: 'Leads incidents, automates what comes up every week, decides what goes to other teams.', present: 'A rug, so that it stops echoing' },
  { id: 'l3', at: 95_000, title: 'Systems Administrator', short: 'Sysadmin', line: 'They gave you the key to the server room. The good key.', real: 'Owns servers, network or cloud. Changes, backups, security, and scripts for all of it.', present: 'The power sign from the old server room' },
  { id: 'lead', at: 150_000, title: 'Service Desk Lead', short: 'Lead', line: 'You have meetings about meetings.', real: 'Runs the queue, the rota and the numbers, and keeps the team sane.', present: 'An espresso machine. Tell nobody' },
  { id: 'head', at: 250_000, title: 'Head of IT', short: 'Head of IT', line: 'You still get asked about the printer.', real: 'Budgets, vendors, risk, hiring. And yes, still the printer.', present: 'The golden switch' },
];

export const cleared = (p: Progress, shift: string) => !!p.best[shift] && p.best[shift]!.grade !== 'news';

/** The best run of every ranked shift, added up. The server counts the same way. */
export const careerPoints = (p: Progress) => Object.entries(p.best).reduce((sum, [id, b]) => sum + (isRanked(id) && b.grade !== 'news' ? b.points : 0), 0);

export const rankAt = (points: number): Rank => RANKS.findLast((r) => points >= r.at) ?? RANKS[0]!;
export const nextRank = (points: number): Rank | null => RANKS.find((r) => r.at > points) ?? null;

/** The week you are in: the first one whose Friday is still ahead of you. */
export function currentWeek(p: Progress): number {
  let week = 1;
  while (cleared(p, weekId(week, 'fri')) && (week > 1 || p.signed.support)) week++;
  return week;
}

/** Friday of week 1 is behind you and Nina is waiting with a pen. */
export const contractDue = (p: Progress) => cleared(p, 'fri') && !p.signed.support;

export function dayOpen(p: Progress, week: number, index: number): boolean {
  const id = weekId(week, DAYS[index]!.id);
  if (p.best[id]) return true;
  if (index > 0) return cleared(p, weekId(week, DAYS[index - 1]!.id));
  return week === 1 || (cleared(p, weekId(week - 1, 'fri')) && !!p.signed.support);
}

/** What comes after a finished shift. */
export function nextShift(p: Progress, week: number, index: number): { week: number; index: number } | null {
  const next = index < DAYS.length - 1 ? { week, index: index + 1 } : { week: week + 1, index: 0 };
  return dayOpen(p, next.week, next.index) ? next : null;
}
