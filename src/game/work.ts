import { sound } from '../audio/sound';
import { type CareerId, careerMeta, familyById, jobById, openPack, pack } from '../careers';
import type { Pack } from '../careers/types';
import { type DayPlan, type DayRun, type DaySummary, type Result, finishJob, isOver, keyOf, makeJob, nextAt, planOf, startDay, starsOf, sumUp } from '../work/day';
import type { Job, Outcome } from '../work/types';
import { PLAN_REWARD, logDay, planDone, today } from './days';
import { openDay, pointsIn, rankIn, weekIn } from './ladder';
import { type Progress, loadDay, saveDay } from './progress';
import { stage } from './stage';
import { earn, getState, haptic, set, setProgress } from './store';

/** A job that lies open on the desk right now. */
export interface OpenJob {
  job: Job;
  from: 'day' | 'lab' | 'lesson';
  /** Number on today's list. */
  index: number | null;
  /** Set when it is finished: what came out, and what it was worth. */
  done: { outcome: Outcome; result: Result; coins: number } | null;
  /** Makes React start from the beginning. */
  key: number;
}

let keys = 0;

/* -------------------------------------------------------- choosing a job */

export async function chooseCareer(id: CareerId, then: 'home' | 'learn' = 'home') {
  sound.punch();
  haptic([20, 40, 20]);
  const got = await openPack(id, getState().progress.roads[id]);
  const p = getState().progress;
  const first = !p.begun[got];
  setProgress({ career: got, begun: first ? { ...p.begun, [got]: today() } : p.begun });
  const saved = loadDay();
  set({
    pack: pack(),
    screen: then,
    param: null,
    sheet: null,
    day: null,
    job: null,
    week: got === 'support' ? getState().week : weekIn(getState().progress, got),
    pausedDay: saved && saved.id.startsWith(`${got}:`) ? saved : null,
    welcome: first && got !== 'support' ? got : null,
    guide: null,
    tick: getState().tick + 1,
  });
  sound.play();
}

/** Takes the other road. What you learned on this one stays learned. */
export async function takeRoad(road: string) {
  const { progress } = getState();
  sound.punch();
  haptic(25);
  setProgress({ roads: { ...progress.roads, [progress.career]: road } });
  await openPack(progress.career, road);
  set({ pack: pack(), tick: getState().tick + 1 });
}

/* ------------------------------------------------------------ work days */

export function startWork(id: string) {
  const pk = pack();
  const plan = pk && planOf(pk, id);
  if (!plan) return;
  sound.unlock();
  sound.punch();
  haptic(25);
  saveDay(null);
  set({ screen: 'work', param: id, sheet: null, job: null, dayEnd: null, pausedDay: null, day: { plan, run: startDay(plan) }, splash: true });
}
export function resumeWork() {
  const { pausedDay } = getState();
  const pk = pack();
  const plan = pk && pausedDay && planOf(pk, pausedDay.id);
  if (!plan || !pausedDay) return;
  sound.unlock();
  set({ screen: 'work', param: plan.id, sheet: null, job: null, dayEnd: null, pausedDay: null, day: { plan, run: pausedDay }, splash: false });
}
export function beginDay() {
  set({ splash: false });
  sound.ping();
  haptic(20);
}
export function waitForNext() {
  const { day } = getState();
  const at = day && nextAt(day.plan, day.run);
  if (!day || at === null) return;
  sound.whoosh();
  set({ day: { ...day, run: { ...day.run, clock: at } } });
  sound.ping();
}
export function takeJob(index: number) {
  const { day } = getState();
  if (!day) return;
  sound.whoosh();
  set({ screen: 'job', job: { job: day.plan.jobs[index]!.job, from: 'day', index, done: null, key: ++keys } });
}
export function pauseWork() {
  const { day } = getState();
  const kept = day && Object.keys(day.run.results).length > 0 && !isOver(day.plan, day.run) ? day.run : null;
  saveDay(kept);
  set({ day: null, job: null, pausedDay: kept, sheet: null, screen: 'home', param: null });
  sound.play();
}
export function dropWork() {
  saveDay(null);
  set({ day: null, job: null, pausedDay: null, sheet: null, screen: 'home', param: null });
  sound.play();
}

/* ------------------------------------------------------------- practice */

export function practise(id: string, from: 'lab' | 'lesson' = 'lab') {
  const fresh = id.startsWith('any:');
  const family = fresh ? familyById(id.slice(4)) : undefined;
  const level = (Math.min(3, 1 + Math.floor(((getState().progress.jobs[id.slice(4)]?.times ?? 0) as number) / 3)) || 1) as 1 | 2 | 3;
  const job = family ? makeJob(family, Math.floor(Math.random() * 1e9), level) : jobById(id);
  if (!job) return;
  sound.unlock();
  sound.whoosh();
  set({ screen: 'job', param: id, sheet: null, job: { job, from, index: null, done: null, key: ++keys } });
}
export function again() {
  const { job } = getState();
  if (!job) return;
  const family = job.job.id.includes('#') ? familyById(keyOf(job.job.id)) : undefined;
  if (family) return practise(`any:${family.id}`, job.from === 'day' ? 'lab' : job.from);
  sound.whoosh();
  set({ job: { ...job, done: null, key: ++keys } });
}
/** Back to where the job came from. */
export function leaveJob() {
  const { job, day } = getState();
  sound.key();
  if (job?.from === 'day' && day) return set({ screen: 'work', job: null });
  if (job?.from === 'lesson') return set({ screen: 'learn', job: null, param: null });
  set({ screen: 'lab', job: null, param: null });
}

/* ----------------------------------------------------------------- done */

const remember = (p: Progress, id: string, stars: number): Progress['jobs'] => {
  const key = keyOf(id);
  const old = p.jobs[key];
  return { ...p.jobs, [key]: { stars: Math.max(stars, old?.stars ?? 0), times: (old?.times ?? 0) + 1 } };
};

/** Every program ends here, with a number and a few honest sentences. */
export function finish(outcome: Outcome) {
  const { job, day, progress } = getState();
  if (!job || job.done) return;
  const good = !outcome.fatal && outcome.score >= 60;
  if (good) sound.good();
  else sound.bad();
  sound.stamp();
  haptic(good ? [30, 40, 60] : [60, 40, 60]);
  stage.world?.reactGuest(outcome.fatal ? 'bad' : outcome.score >= 80 ? 'good' : outcome.score >= 50 ? 'fine' : 'bad');
  if (job.from === 'day' && day && job.index !== null) {
    const run = finishJob(day.plan, day.run, job.index, outcome);
    const result = run.results[job.job.id]!;
    setProgress({ jobs: remember(progress, job.job.id, result.stars) });
    set({ day: { ...day, run }, job: { ...job, done: { outcome, result, coins: 0 } } });
    saveDay(isOver(day.plan, run) ? null : run);
    return;
  }
  const stars = outcome.fatal ? 1 : starsOf(outcome.score);
  const before = progress.jobs[keyOf(job.job.id)];
  const fresh = job.job.id.includes('#');
  const coins = outcome.fatal ? 1 : before && !fresh ? 2 : stars >= 4 ? 12 : stars >= 3 ? 8 : 3;
  earn('lab', coins, { jobs: remember(progress, job.job.id, stars) });
  set({ job: { ...job, done: { outcome, coins, result: { score: outcome.score, points: 0, stars, late: false, good: outcome.good, bad: outcome.bad, fatal: outcome.fatal } } } });
}

/** Puts the receipt away. After the last one comes the review. */
export function nextUp() {
  const { day, job } = getState();
  if (job?.from !== 'day' || !day) return leaveJob();
  sound.whoosh();
  if (!isOver(day.plan, day.run)) return set({ screen: 'work', job: null });
  endDay(day.plan, day.run);
}
function endDay(plan: DayPlan, run: DayRun) {
  const { progress: p } = getState();
  const pk = pack()!;
  const sum: DaySummary = sumUp(plan, run);
  const before = rankIn(pk.ranks, pointsIn(p, pk.id));
  const old = p.work[plan.id];
  const best = !old || sum.points > old.points ? { points: sum.points, percent: sum.percent, grade: sum.grade } : old;
  const pay = sum.fatal ? 0 : Math.max(2, Math.floor(sum.points / 200));
  const days = logDay(p.days, 'shift');
  const bonus = planDone(days, today()) && p.planned !== today() ? PLAN_REWARD : 0;
  setProgress({ work: { ...p.work, [plan.id]: best }, days, coins: p.coins + pay + bonus, earned: p.earned + pay + bonus, planned: bonus ? today() : p.planned });
  const after = rankIn(pk.ranks, pointsIn(getState().progress, pk.id));
  saveDay(null);
  set({ screen: 'dayend', job: null, day: null, dayEnd: sum, pay: pay + bonus, risen: after.at > before.at ? after : null, week: plan.week || getState().week });
  if (sum.grade === 'exceeds' || sum.grade === 'meets') stage.world?.cheer();
}

/** The trial week is over, and they want to keep you. */
export function signOffer(signature: string | null) {
  const { progress } = getState();
  setProgress({ signed: { ...progress.signed, [progress.career]: today() }, ...(signature ? { signature } : {}) });
  set({ week: 2 });
}

export const firmOf = (career: string) => careerMeta(career).firm;
export const followingDay = (pk: Pack, id: string): string | null => {
  const [, w, d] = id.split(':');
  const [week, dayNo] = [Number(w), Number(d)];
  if (!Number.isFinite(week) || !Number.isFinite(dayNo)) return null;
  const next = dayNo < 4 ? [week, dayNo + 1] : [week + 1, 0];
  return openDay(getState().progress, pk.id, next[0]!, next[1]!) ? `${pk.id}:${next[0]}:${next[1]}` : null;
};
