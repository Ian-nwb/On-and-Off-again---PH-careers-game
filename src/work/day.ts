import type { Family, Pack, Twist } from '../careers/types';
import { careerMeta } from '../careers/meta';
import { hash, makeRng } from '../game/engine/rng';
import type { GradeId } from '../game/engine/score';
import type { Job, Outcome } from './types';

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
export const DAY_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;

export interface DayPlan {
  id: string;
  week: number;
  day: number;
  title: string;
  line: string;
  start: number;
  twist?: Twist;
  jobs: { at: number; job: Job }[];
}
export interface Result {
  score: number;
  points: number;
  stars: number;
  late: boolean;
  good: string[];
  bad: string[];
  fatal?: string;
}
/** A day that is running. Small enough to save after every job. */
export interface DayRun {
  id: string;
  clock: number;
  results: Record<string, Result>;
}

export const dayKey = (career: string, week: number, day: number) => `${career}:${week}:${day}`;
export const dailyKey = (career: string, d: Date) => `${career}:daily:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const LINES = ['The coffee machine works again. For now.', 'Somebody left a sticky note: "Good luck."', 'It is quiet. Too quiet.', 'Payday. Everybody is nice, and everybody is in a hurry.', 'It rains, and half of the office is late.', 'The boss is in a good mood. Nobody knows why.', 'New week, old problems, better you.', 'There is cake in the kitchen. There was cake in the kitchen.'];
const TITLES = [
  ['Back again', 'Monday, slowly', 'Here we go', 'A full inbox'],
  ['In the flow', 'One after another', 'Business as usual', 'No drama, please'],
  ['Halfway', 'The middle one', 'Uphill', 'Hump day'],
  ['Almost there', 'The long one', 'Second wind', 'Nearly'],
  ['The last mile', 'Before the weekend', 'Friday, of course', 'Everything at once'],
];

function fromFamilies(pack: Pack, seed: string, count: number, level: 1 | 2 | 3, week: number): Job[] {
  const r = makeRng(hash(seed));
  const open = pack.families.filter((f) => (f.from ?? 1) <= week);
  let bag: Family[] = [];
  const jobs: Job[] = [];
  for (let i = 0; i < count; i++) {
    if (!bag.length) bag = r.shuffle(open);
    const f = bag.pop()!;
    jobs.push(makeJob(f, hash(`${seed}/${i}`), level));
  }
  return jobs;
}
export function makeJob(f: Family, seed: number, level: 1 | 2 | 3): Job {
  const job = f.make(makeRng(seed), level);
  return { ...job, id: `${f.id}#${seed}` };
}
/** "invoice#1234" was made by the family "invoice". */
export const keyOf = (id: string) => id.split('#')[0]!;

export function planOf(pack: Pack, id: string): DayPlan | null {
  const [career, a, b] = id.split(':');
  if (career !== pack.id) return null;
  const start = careerMeta(pack.id).hours[0];
  if (a === 'daily') {
    const jobs = fromFamilies(pack, id, 4, 2, 9);
    return { id, week: 0, day: 0, title: 'Today only', line: 'Four jobs. Tomorrow there are four others.', start, jobs: jobs.map((job, i) => ({ at: i * 25, job })) };
  }
  const [week, day] = [Number(a), Number(b)];
  if (!(week >= 1) || !(day >= 0 && day < 5)) return null;
  if (week === 1) {
    const d = pack.week[day]!;
    return { id, week, day, title: d.title, line: d.line, start, jobs: d.jobs.map(([at, job]) => ({ at, job })) };
  }
  const r = makeRng(hash(`${id}!`));
  const twist = day === 0 ? undefined : r.next() < 0.55 ? r.pick(pack.twists) : undefined;
  const level = week <= 2 ? 1 : week <= 4 ? 2 : 3;
  const count = Math.min(8, 5 + (week > 3 ? 1 : 0) + (day === 4 ? 1 : 0) + (twist?.more ?? 0));
  const jobs = fromFamilies(pack, id, count, level, week);
  const gap = Math.max(8, 30 - week * 2 - (twist?.quick ?? 0));
  let at = 0;
  return {
    id,
    week,
    day,
    title: r.pick(TITLES[day]!),
    line: twist ? twist.line : r.pick(LINES),
    start,
    twist,
    jobs: jobs.map((job, i) => {
      if (i) at += r.int(Math.max(2, gap - 8), gap);
      return { at, job: twist?.quick && job.due ? { ...job, due: Math.max(job.minutes + 10, job.due - twist.quick) } : job };
    }),
  };
}

/** Everything has a deadline, even if nobody says so. */
export const dueOf = (plan: DayPlan, i: number) => plan.start + plan.jobs[i]!.at + (plan.jobs[i]!.job.due ?? plan.jobs[i]!.job.minutes * 3 + 30);
export const startDay = (plan: DayPlan): DayRun => ({ id: plan.id, clock: plan.start, results: {} });
export const waiting = (plan: DayPlan, run: DayRun) => plan.jobs.map((x, i) => ({ ...x, i })).filter(({ at, job }) => plan.start + at <= run.clock && !run.results[job.id]);
export const nextAt = (plan: DayPlan, run: DayRun): number | null => {
  const later = plan.jobs.filter(({ at, job }) => plan.start + at > run.clock && !run.results[job.id]).map((x) => plan.start + x.at);
  return later.length ? Math.min(...later) : null;
};
export const isOver = (plan: DayPlan, run: DayRun) => plan.jobs.every(({ job }) => run.results[job.id]);

export const starsOf = (score: number) => (score >= 95 ? 5 : score >= 80 ? 4 : score >= 60 ? 3 : score >= 35 ? 2 : 1);
/** Puts a finished job away and moves the clock. */
export function finishJob(plan: DayPlan, run: DayRun, i: number, o: Outcome): DayRun {
  const { job } = plan.jobs[i]!;
  const clock = Math.max(run.clock, plan.start + plan.jobs[i]!.at) + job.minutes + (o.extra ?? 0) + (o.score < 60 ? Math.ceil(job.minutes * 0.4) : 0);
  const late = clock > dueOf(plan, i);
  const points = o.fatal ? 0 : Math.max(0, Math.round(o.score * 10) - (late ? 150 : 0));
  return { ...run, clock, results: { ...run.results, [job.id]: { score: o.score, points, stars: o.fatal ? 1 : Math.max(1, starsOf(o.score) - (late ? 1 : 0)), late, good: o.good, bad: o.bad, fatal: o.fatal } } };
}

export interface DaySummary {
  id: string;
  points: number;
  max: number;
  percent: number;
  grade: GradeId;
  late: number;
  fatal?: string;
  jobs: { job: Job; result: Result }[];
}
export function sumUp(plan: DayPlan, run: DayRun): DaySummary {
  const jobs = plan.jobs.flatMap(({ job }) => (run.results[job.id] ? [{ job, result: run.results[job.id]! }] : []));
  const points = jobs.reduce((s, x) => s + x.result.points, 0);
  const max = plan.jobs.length * 1000;
  const percent = Math.round((points / max) * 100);
  const fatal = jobs.find((x) => x.result.fatal)?.result.fatal;
  const grade: GradeId = fatal ? (percent >= 50 ? 'improve' : 'hr') : percent >= 90 ? 'exceeds' : percent >= 75 ? 'meets' : percent >= 55 ? 'mostly' : percent >= 35 ? 'improve' : 'hr';
  return { id: run.id, points, max, percent, grade, late: jobs.filter((x) => x.result.late).length, fatal, jobs };
}
