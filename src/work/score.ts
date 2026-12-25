import type { AlertJob, BugsJob, CalendarJob, CasesJob, ChartJob, ChartKind, EncodeJob, HuntJob, InboxJob, JournalJob, MatchJob, Outcome, StoryJob, WriteJob } from './types';
import { BUGS } from './bugs';

const share = (got: number, of: number) => (of ? Math.max(0, Math.min(1, got / of)) : 1);
const pct = (x: number) => Math.round(Math.max(0, Math.min(1, x)) * 100);

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/* -------------------------------------------------------------- writing */

export function scoreWrite(job: WriteJob, picks: number[]): Outcome {
  const good: string[] = [];
  const bad: string[] = [];
  let sum = 0;
  job.slots.forEach((s, i) => {
    const o = s.options[picks[i] ?? -1];
    sum += o?.[1] ?? 0;
    (o && o[1] >= 0.95 ? good : bad).push(`${s.ask}${s.ask.endsWith('?') ? '' : ':'} ${o?.[2] ?? 'left out'}`);
  });
  return { score: pct(sum / job.slots.length), good, bad };
}

export function scoreStory(job: StoryJob, path: number[]): Outcome {
  const good: string[] = [];
  const bad: string[] = [];
  let at = job.start;
  let sum = 0;
  for (const i of path) {
    const o = job.nodes[at]!.options[i]!;
    sum += o.good;
    (o.good >= 0.95 ? good : bad).push(o.why);
    if (!o.to) break;
    at = o.to;
  }
  return { score: pct(sum / Math.max(1, path.length)), good, bad };
}
/** The option with the most sense in it, step by step. */
export function bestPath(job: StoryJob): number[] {
  const path: number[] = [];
  let at: string | undefined = job.start;
  while (at && path.length < 30) {
    const options: { good: number; to?: string }[] = job.nodes[at]!.options;
    if (!options.length) break;
    const i = options.reduce((m, o, k) => (o.good > options[m]!.good ? k : m), 0);
    path.push(i);
    at = options[i]!.to;
  }
  return path;
}

/* ------------------------------------------------------------- encoding */

/** Capitals and double spaces are not mistakes, digits and letters are. */
export const plainText = (s: string) =>
  s
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[\u2018\u2019]/g, "'")
    .toLowerCase();
const plainNumber = (s: string) => s.replace(/[,\s\u20b1]|php/gi, '').replace(/^0+(?=\d)/, (z) => z).replace(/\.0+$|(\.\d*?)0+$/, '$1');
export function fieldOk(job: EncodeJob, id: string, typed: string, is: string): boolean {
  const type = job.form.find((f) => f.id === id)?.type;
  return type === 'number' ? plainNumber(typed) === plainNumber(is) : plainText(typed) === plainText(is);
}
export interface Typed {
  values: Record<string, string>;
  flags: string[];
}
export function scoreEncode(job: EncodeJob, typed: Typed[]): Outcome {
  let right = 0;
  let of = 0;
  const bad: string[] = [];
  job.records.forEach((r, i) => {
    for (const f of job.form) {
      const is = r.is[f.id] ?? '';
      const t = typed[i] ?? { values: {}, flags: [] };
      of++;
      if (is === '?') {
        if (t.flags.includes(f.id)) right++;
        else bad.push(`${f.label}: nobody can read that. Flag it, never guess.`);
      } else if (!t.flags.includes(f.id) && fieldOk(job, f.id, t.values[f.id] ?? '', is)) right++;
      else bad.push(t.flags.includes(f.id) ? `${f.label}: it was readable, "${is}".` : `${f.label}: "${(t.values[f.id] ?? '').trim() || 'empty'}" instead of "${is}".`);
    }
  });
  const k = share(right, of);
  // One wrong field in twenty is already bad in this job.
  return { score: pct(1 - (1 - k) * 2.2), good: bad.length ? [`${right} of ${of} fields right`] : [`All ${of} fields right`], bad: bad.slice(0, 5) };
}

/* -------------------------------------------------------- mail and dates */

export function scoreInbox(job: InboxJob, acts: string[]): Outcome {
  const bad: string[] = [];
  let sum = 0;
  let fatal: string | undefined;
  job.mails.forEach((m, i) => {
    const a = acts[i] ?? '';
    if (a === m.act) sum++;
    else if (m.also?.includes(a)) sum += 0.8;
    else bad.push(`${m.subject}: ${m.act}. ${m.why}`);
    if (m.fatal?.includes(a)) fatal = `${m.subject}: ${m.why}`;
  });
  return { score: fatal ? Math.min(20, pct(sum / job.mails.length)) : pct(sum / job.mails.length), good: [`${job.mails.length - bad.length} of ${plural(job.mails.length, 'mail')} went to the right place`], bad: bad.slice(0, 5), fatal };
}

export const hhmm = (m: number) => {
  const x = ((m % 1440) + 1440) % 1440;
  const h = Math.floor(x / 60);
  return `${h % 12 || 12}:${String(x % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
export interface Slot {
  day: number;
  at: number;
}
/** Why this time does not work, or nothing. */
export function conflicts(job: CalendarJob, ask: CalendarJob['asks'][number], s: Slot, placed: { slot: Slot; len: number; title: string }[] = []): string[] {
  const out: string[] = [];
  const gap = ask.gap ?? 0;
  for (const b of [...job.busy, ...placed.map((p) => ({ day: p.slot.day, at: p.slot.at, len: p.len, title: p.title }))]) {
    if (b.day !== s.day) continue;
    if (s.at < b.at + b.len && b.at < s.at + ask.len) out.push(`It overlaps with ${b.title}.`);
    else if (gap && s.at < b.at + b.len + gap && b.at < s.at + ask.len + gap) out.push(`Less than ${gap} minutes to ${b.title}.`);
  }
  for (const z of ask.zones) {
    const local = s.at + z.shift;
    const from = ((local % 1440) + 1440) % 1440;
    const day = Math.floor(local / 1440);
    if (from < z.from || from + ask.len > z.to) out.push(`For ${z.who} in ${z.city} it is ${hhmm(local)}${day < 0 ? ' the day before' : day > 0 ? ' the day after' : ''}.`);
  }
  if (ask.lastDay !== undefined && s.day > ask.lastDay) out.push(`That is too late. It has to happen by ${job.days[ask.lastDay]}.`);
  if (ask.firstDay !== undefined && s.day < ask.firstDay) out.push(`That is too early. Not before ${job.days[ask.firstDay]}.`);
  if (s.at < job.from || s.at + ask.len > job.to) out.push('Outside of your own hours.');
  return out;
}
export function freeSlots(job: CalendarJob, k: number, placed: { slot: Slot; len: number; title: string }[] = []): Slot[] {
  const out: Slot[] = [];
  job.days.forEach((_, day) => {
    for (let at = job.from; at < job.to; at += 30) if (!conflicts(job, job.asks[k]!, { day, at }, placed).length) out.push({ day, at });
  });
  return out;
}

/** Counting, searching, chart headlines: one try is great, two are fine. */
export const triesToShare = (tries: number) => (tries <= 0 ? 1 : tries === 1 ? 0.6 : tries === 2 ? 0.35 : 0.15);
export function scoreTries(list: { ask: string; tries: number; shown?: boolean; why?: string }[]): Outcome {
  const sum = list.reduce((s, x) => s + (x.shown ? 0 : triesToShare(x.tries)), 0);
  const clean = list.filter((x) => !x.tries && !x.shown);
  return {
    score: pct(sum / Math.max(1, list.length)),
    good: clean.length ? [clean.length === list.length ? 'Everything right at the first try' : `${clean.length} of ${list.length} right at the first try`] : [],
    bad: list.filter((x) => x.tries || x.shown).map((x) => `${x.ask}${x.why ? ` ${x.why}` : ''}`).slice(0, 5),
  };
}
/** Work at the keyboard: every hint costs a little, "show me" costs a lot. */
export function scoreGoals(goals: number, hints: number, shown: number, extra: string[] = []): Outcome {
  const score = pct(1 - (hints * 0.12 + shown * 0.6) / Math.max(1, goals));
  return { score, good: [hints || shown ? 'It works' : 'It works, and you did it alone', ...extra], bad: [...(hints ? [`${plural(hints, 'hint')} on the way`] : []), ...(shown ? [`${plural(shown, 'step')} that you had to be shown`] : [])] };
}

/** Machines: the same, and every "that did not work" costs a little as well. */
export function scoreSetup(goals: number, hints: number, shown: number, slips: number, reached: number, fatal?: string | null): Outcome {
  if (fatal) return { score: Math.min(15, pct((reached / Math.max(1, goals)) * 0.15)), good: [], bad: ['Before you press "delete", read the name out loud. Every time.'], fatal };
  const o = scoreGoals(goals, hints, shown);
  return { ...o, score: Math.max(0, o.score - Math.max(0, slips - 1) * 4), bad: [...o.bad, ...(slips > 1 ? [`${plural(slips, 'time')} the machine said no`] : [])] };
}

/* ------------------------------------------------------------- checking */

const key = (at: number | [number, number]) => (typeof at === 'number' ? String(at) : at.join());
export function scoreHunt(job: HuntJob, taps: string[]): Outcome {
  const wanted = job.wrong.map((w) => key(w.at));
  const hit = taps.filter((t) => wanted.includes(t)).length;
  const off = taps.length - hit;
  return {
    score: pct(share(hit, wanted.length) - off * 0.2),
    good: hit ? [`${hit} of ${plural(wanted.length, 'mistake')} found`] : [],
    bad: [...job.wrong.filter((w) => !taps.includes(key(w.at))).map((w) => `Missed: ${w.why}`), ...(off ? [`${plural(off, 'time')} you marked something that was fine`] : [])],
  };
}
export const huntKey = key;

export function scoreMatch(job: MatchJob, slips: number, wrongRest: string[], endTries: number, shown: boolean): Outcome {
  const parts = [1 - Math.min(1, slips * 0.12), share(Object.keys(job.rest).length - wrongRest.length, Object.keys(job.rest).length), ...(job.end ? [shown ? 0 : triesToShare(endTries)] : [])];
  const name = (id: string) => [...job.left.rows, ...job.right.rows].find((r) => r[0] === id)?.[1] ?? id;
  return {
    score: pct(parts.reduce((a, b) => a + b, 0) / parts.length),
    good: [...(slips ? [] : ['Every pair right at the first try']), ...(wrongRest.length || !Object.keys(job.rest).length ? [] : ['You knew what to do with the leftovers']), ...(job.end && !endTries && !shown ? ['And the number at the bottom is right'] : [])],
    bad: [...(slips ? [`${plural(slips, 'pair')} did not belong together`] : []), ...wrongRest.map((id) => `${name(id)}: ${job.rest[id]}`), ...(job.end && (endTries || shown) ? [job.end.why] : [])],
  };
}

type Side = [account: string, amount: number][];
const sameSide = (a: Side, b: Side) => a.length === b.length && a.every(([acc, n]) => b.some(([x, m]) => x === acc && Math.abs(m - n) < 0.005));
export const entryOk = (p: JournalJob['papers'][number], dr: Side, cr: Side) => sameSide(p.dr, dr) && sameSide(p.cr, cr);
export function entryHint(p: JournalJob['papers'][number], dr: Side, cr: Side): string {
  const sum = (s: Side) => s.reduce((t, [, n]) => t + n, 0);
  if (Math.abs(sum(dr) - sum(cr)) > 0.005) return `Debit is ${sum(dr).toFixed(2)} and credit is ${sum(cr).toFixed(2)}. They always have to be the same.`;
  if (sameSide(p.dr, cr) && sameSide(p.cr, dr)) return 'Right accounts, wrong sides. Ask what came in: that is the debit.';
  const all = [...p.dr, ...p.cr].map(([a]) => a);
  const odd = [...dr, ...cr].find(([a]) => !all.includes(a));
  if (odd) return `${odd[0]} has nothing to do with this paper.`;
  const missing = all.find((a) => ![...dr, ...cr].some(([x]) => x === a));
  if (missing) return 'One account is missing.';
  return 'The accounts are right. Look at the amounts, and at who stands on which side.';
}

/* ------------------------------------------------------------- analysing */

export function scoreChart(job: ChartJob, kind: ChartKind, says: number, tries: number): Outcome {
  const right = job.right.includes(kind);
  const line = job.says[says]!;
  return {
    score: pct(((right ? 1 : tries ? 0.3 : 0) + line[1]) / 2),
    good: [...(right ? ['The chart answers the question'] : []), ...(line[1] >= 0.95 ? [line[2]] : [])],
    bad: [...(right ? [] : [job.not?.[kind] ?? `A ${job.right[0]} chart would answer that at once.`]), ...(line[1] < 0.95 ? [line[2]] : [])],
  };
}

export interface Report {
  bug: string | null;
  severity: string;
  text: string;
}
export function scoreBugs(job: BugsJob, reports: Report[]): Outcome {
  const known = BUGS[job.app];
  const found = new Set(reports.map((r) => r.bug).filter((b): b is string => !!b && job.bugs.includes(b)));
  const wrong = reports.filter((r) => !r.bug || !job.bugs.includes(r.bug));
  const sev = [...found].filter((b) => reports.find((r) => r.bug === b)!.severity === known.find((k) => k.id === b)!.severity).length;
  return {
    score: pct(0.8 * share(found.size, job.bugs.length) + 0.2 * share(sev, job.bugs.length) - wrong.length * 0.12),
    good: [`${found.size} of ${plural(job.bugs.length, 'bug')} found`, ...(sev === found.size && found.size ? ['Every one with the right severity'] : [])],
    bad: [...job.bugs.filter((b) => !found.has(b)).map((b) => `Still in there: ${known.find((k) => k.id === b)!.title}`), ...wrong.map((r) => `Not a bug: ${r.text}`), ...(sev < found.size ? ['Look at the severity again: who is hurt, and how much?'] : [])],
  };
}
export function scoreCases(job: CasesJob, taken: number[]): Outcome {
  const covered = new Set(taken.map((i) => job.options[i]![1]).filter((c) => c in job.need));
  const all = Object.keys(job.need);
  const missing = all.filter((c) => !covered.has(c));
  const spare = taken.length - covered.size;
  const things = (n: number) => (job.noun ? `${n} ${job.noun[n === 1 ? 0 : 1]}` : plural(n, 'test'));
  return {
    score: pct(share(covered.size, all.length) - spare * 0.12),
    good: [job.noun ? `${covered.size} of ${all.length} things covered with ${things(taken.length)}` : `${covered.size} of ${plural(all.length, 'case')} covered with ${things(taken.length)}`],
    bad: [...missing.map((c) => `${job.noun ? 'Missing' : 'Nobody tests this'}: ${job.need[c]}`), ...(spare > 0 ? [`${things(spare)} that ${spare === 1 ? 'tells' : 'tell'} you nothing new`] : [])],
  };
}
export function scoreAlert(job: AlertJob, verdict: string, severity: string | null, acts: number[], opened: number[]): Outcome {
  const good: string[] = [];
  const bad: string[] = [];
  const names = { true: 'a real attack', benign: 'real, but harmless', false: 'a false alarm' };
  const right = verdict === job.verdict;
  if (right) good.push(`Yes, this was ${names[job.verdict]}. ${job.why}`);
  else bad.push(`This was ${names[job.verdict]}. ${job.why}`);
  const parts: [number, number][] = [[right ? 1 : 0, 45]];
  if (job.severity) {
    const scale = ['low', 'medium', 'high', 'critical'];
    const off = severity ? Math.abs(scale.indexOf(severity) - scale.indexOf(job.severity)) : 3;
    parts.push([off === 0 ? 1 : off === 1 ? 0.5 : 0, 12]);
    if (off) bad.push(`The severity is ${job.severity}.`);
  }
  const wanted = job.acts.map((a, i) => (a[1] ? i : -1)).filter((i) => i >= 0);
  const have = acts.filter((i) => wanted.includes(i)).length;
  const extra = acts.filter((i) => !wanted.includes(i));
  parts.push([share(have, wanted.length) - extra.length * 0.35, 33]);
  for (const i of wanted) if (!acts.includes(i)) bad.push(`Not done: ${job.acts[i]![0]}. ${job.acts[i]![2]}`);
  for (const i of extra) bad.push(`${job.acts[i]![0]}: ${job.acts[i]![2]}`);
  const keys = job.clues.map((c, i) => (c.key ? i : -1)).filter((i) => i >= 0);
  const seen = keys.filter((i) => opened.includes(i)).length;
  parts.push([share(seen, keys.length), 10]);
  if (seen < keys.length) bad.push(`You decided without looking at: ${job.clues[keys.find((i) => !opened.includes(i))!]!.name}`);
  const score = pct(parts.reduce((s, [x, w]) => s + Math.max(0, x) * w, 0) / parts.reduce((s, [, w]) => s + w, 0));
  return { score, good, bad: bad.slice(0, 5), fatal: job.verdict === 'true' && verdict === 'false' && (job.severity === 'critical' || job.severity === 'high') ? `You closed a real attack as a false alarm. ${job.why}` : undefined };
}
