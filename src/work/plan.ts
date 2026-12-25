import type { Outcome, PlanJob, PlanTask } from './types';

/** Where every bar begins. Bars without a place are missing. */
export type Starts = Record<string, number | undefined>;
export interface Clash {
  task: string;
  text: string;
}

export const startOf = (t: PlanTask, s: Starts): number | undefined => t.at ?? s[t.id];
const offFor = (job: PlanJob, t: PlanTask, from: number, len = t.len) => job.off?.find((o) => o.who === t.who && o.day >= from && o.day < from + len);

/** The column after the last bar. */
export const endOf = (job: PlanJob, s: Starts): number => Math.max(0, ...job.tasks.map((t) => (startOf(t, s) ?? 0) + (startOf(t, s) === undefined ? 0 : t.len)));

/** Everything that cannot work, in the words of somebody who has to do it. */
export function clashes(job: PlanJob, s: Starts): Clash[] {
  const out: Clash[] = [];
  const day = (i: number) => job.days[i] ?? 'the week after';
  job.tasks.forEach((t, k) => {
    const at = startOf(t, s);
    if (at === undefined) return void out.push({ task: t.id, text: `${t.name} has no place yet.` });
    if (at + t.len > job.days.length) out.push({ task: t.id, text: `${t.name} does not fit any more, it would end after ${day(job.days.length - 1)}.` });
    if (t.from && at < t.from[0]) out.push({ task: t.id, text: `${t.name}: not before ${day(t.from[0])}. ${t.from[1]}` });
    if (t.by && at + t.len - 1 > t.by[0]) out.push({ task: t.id, text: `${t.name}: done by ${day(t.by[0])}. ${t.by[1]}` });
    for (const id of t.needs ?? []) {
      const n = job.tasks.find((x) => x.id === id)!;
      const from = startOf(n, s);
      if (from !== undefined && at < from + n.len) out.push({ task: t.id, text: `${t.name} has to wait for "${n.name}", and that takes until ${day(from + n.len - 1)}.` });
    }
    for (const o of job.tasks.slice(0, k)) {
      const b = startOf(o, s);
      if (t.who && o.who === t.who && b !== undefined && at < b + o.len && b < at + t.len) out.push({ task: t.id, text: `${t.who} cannot do "${o.name}" and "${t.name}" at the same time.` });
    }
    const away = offFor(job, t, at);
    if (away) out.push({ task: t.id, text: `${t.name}: ${away.why}` });
  });
  const end = endOf(job, s);
  if (!out.length && end - 1 > job.deadline) out.push({ task: '', text: `It ends on ${day(end - 1)}. It has to be finished on ${day(job.deadline)}.` });
  return out;
}

/** The earliest end that is possible, and how. Tries every order that makes sense. */
export function bestPlan(job: PlanJob): Starts | null {
  const tail = new Map<string, number>();
  const rest = (t: PlanTask): number => {
    const have = tail.get(t.id);
    if (have !== undefined) return have;
    const n = t.len + Math.max(0, ...job.tasks.filter((x) => x.needs?.includes(t.id)).map(rest));
    tail.set(t.id, n);
    return n;
  };
  const by = new Map(job.tasks.map((t) => [t.id, t]));
  let best: Starts | null = null;
  let bestEnd = Infinity;
  const fixed: Starts = Object.fromEntries(job.tasks.filter((t) => t.at !== undefined).map((t) => [t.id, t.at]));
  const place = (s: Starts, left: PlanTask[], end: number) => {
    if (end >= bestEnd) return;
    if (!left.length) {
      best = { ...s };
      bestEnd = end;
      return;
    }
    const ready = left.filter((t) => (t.needs ?? []).every((n) => s[n] !== undefined)).sort((a, b) => rest(b) - rest(a));
    for (const t of ready) {
      let at = Math.max(t.from?.[0] ?? 0, ...(t.needs ?? []).map((n) => s[n]! + by.get(n)!.len));
      const busy = () => job.tasks.some((o) => o !== t && t.who && o.who === t.who && s[o.id] !== undefined && at < s[o.id]! + o.len && s[o.id]! < at + t.len) || !!offFor(job, t, at);
      while (at + t.len <= job.days.length && busy()) at++;
      // Later it only gets fuller, so whoever does not fit now never will.
      if (at + t.len > job.days.length || at + rest(t) >= bestEnd || (t.by && at + t.len - 1 > t.by[0])) return;
      place({ ...s, [t.id]: at }, left.filter((x) => x !== t), Math.max(end, at + t.len));
    }
  };
  place(fixed, job.tasks.filter((t) => t.at === undefined), endOf(job, fixed));
  return best;
}

/** One day longer, and the end moves as well: these are the ones to watch. */
export function critical(job: PlanJob): string[] {
  const end = (j: PlanJob) => {
    const s = bestPlan(j);
    return s ? endOf(j, s) : Infinity;
  };
  const roomy = { ...job, days: [...job.days, '+1', '+2'] };
  const now = end(roomy);
  return job.tasks.filter((t) => t.at === undefined && end({ ...roomy, tasks: job.tasks.map((x) => (x === t ? { ...x, len: x.len + 1 } : x)) }) > now).map((t) => t.id);
}

const SHARE = [1, 0.85, 0.7, 0.55, 0.45];
export function scorePlan(job: PlanJob, s: Starts, slips: number, shown: boolean, picks: number[]): Outcome {
  const holds = !clashes(job, s).length;
  const plan = shown ? 0.2 : holds ? (SHARE[slips] ?? 0.35) : 0;
  const then = job.then ?? [];
  const said = then.map((q, i) => q.options[picks[i] ?? -1]);
  const talk = then.length ? said.reduce((sum, o) => sum + (o?.[1] ?? 0), 0) / then.length : plan;
  const early = job.deadline - (endOf(job, s) - 1);
  return {
    score: Math.round(100 * (then.length ? 0.7 * plan + 0.3 * talk : plan)),
    good: [
      ...(holds && !shown ? [slips ? 'The plan holds' : 'The plan holds, at the first try'] : []),
      ...(holds && !shown && early > 0 ? [`${early} ${(job.unit ?? ['day', 'days'])[early === 1 ? 0 : 1]} of air before the deadline`] : []),
      ...said.flatMap((o) => (o && o[1] >= 0.95 ? [o[2]] : [])),
    ],
    bad: [...(shown ? ['Somebody else had to make the plan'] : slips ? [`${slips} ${slips === 1 ? 'time' : 'times'} something did not fit when you checked`] : []), ...said.flatMap((o) => (o && o[1] < 0.95 ? [o[2]] : []))],
  };
}
