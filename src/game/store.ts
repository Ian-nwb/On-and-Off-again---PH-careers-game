import { useSyncExternalStore } from 'react';
import { buzz, sound } from '../audio/sound';
import { TWISTS, dailyNumber, shiftById, weekOf } from './content/shifts';
import { FAMILIES } from './content/generated';
import { ticketById } from './content/tickets';
import { PEOPLE } from './content/people';
import { ENGINE_VERSION, apply, createShift } from './engine/engine';
import { MAX_ACTIONS, replay, summaryOf } from './engine/replay';
import type { ShiftSummary } from './engine/score';
import type { Action, Shift, Ticket } from './engine/types';
import { type Rank, careerPoints, currentWeek, rankAt } from './career';
import { type CardState, answerCard } from './cards';
import { type Activity, PLAN_REWARD, logDay, planDone, today } from './days';
import { type Progress, blank, loadDay, loadProgress, loadShift, record, saveProgress, saveShift } from './progress';
import { stage } from './stage';
import { newStickers } from './stickers';
import { openPack, pack } from '../careers';
import type { CareerRank, Pack } from '../careers/types';
import { type DayPlan, type DayRun, type DaySummary } from '../work/day';
import { weekIn } from './ladder';
import type { OpenJob } from './work';

/** The four places on the bar at the bottom. */
export type Hub = 'home' | 'learn' | 'lab' | 'you';
export type Screen =
  | 'boot'
  | 'title'
  | Hub
  | 'shift'
  | 'review'
  | 'contract'
  | 'runbook'
  | 'interview'
  | 'course'
  | 'lesson'
  | 'test'
  | 'cards'
  | 'glossary'
  | 'console'
  | 'build'
  | 'game'
  | 'stickers'
  | 'shop'
  | 'ready'
  | 'careers'
  | 'work'
  | 'job'
  | 'dayend'
  | 'offer'
  | 'tesda'
  | 'cheats';
export const HUBS: Hub[] = ['home', 'learn', 'lab', 'you'];
/** Where "back" leads. Anything not listed goes back to the desk. */
const PARENT: Partial<Record<Screen, Hub>> = { course: 'learn', lesson: 'learn', test: 'learn', cards: 'learn', glossary: 'learn', runbook: 'learn', interview: 'learn', console: 'lab', build: 'lab', game: 'lab', stickers: 'you', shop: 'you', ready: 'you', tesda: 'learn', cheats: 'learn', job: 'lab' };
export type Tool = 'talk' | 'directory' | 'terminal' | 'remote' | 'status' | 'kb' | 'mail' | 'bench';
export type Sheet = null | { kind: 'ticket'; id: string } | { kind: 'wrap' } | { kind: 'slip'; id: string } | { kind: 'log' } | { kind: 'menu' } | { kind: 'badge' } | { kind: 'backup' } | { kind: 'paper'; id: string };

export interface Toast {
  key: number;
  tone: 'info' | 'good' | 'bad';
  title: string;
  text?: string;
}

export interface TermLine {
  kind: 'in' | 'out';
  text: string;
}

export interface AppState {
  screen: Screen;
  power: 'hung' | 'off' | 'on';
  shift: Shift | null;
  actions: Action[];
  sheet: Sheet;
  tool: Tool;
  term: Record<string, TermLine[]>;
  toasts: Toast[];
  summary: ShiftSummary | null;
  progress: Progress;
  /** Which course, lesson, mission or game the screen is about. */
  param: string | null;
  /** Which week the time card shows. */
  week: number;
  /** Set for the review that follows a promotion. */
  promoted: Rank | null;
  /** Coins the last shift brought in. */
  pay: number;
  /** Step of the tutorial, or null. */
  guide: number | null;
  /** A shift that was interrupted and can be continued. */
  paused: { shift: string; actions: Action[] } | null;
  intro: { title: string; line: string; twist?: { name: string; line: string } } | null;
  bench: { cable: string | null; port: string | null };
  /** The other careers: their content, the day that is running, and the job on the desk. */
  pack: Pack | null;
  day: { plan: DayPlan; run: DayRun } | null;
  job: OpenJob | null;
  dayEnd: DaySummary | null;
  risen: CareerRank | null;
  pausedDay: DayRun | null;
  /** The big title before a day begins. */
  splash: boolean;
  /** A career you just walked into for the first time. */
  welcome: string | null;
  /** Somebody is on the phone, so there is a window to them. */
  onCall: boolean;
  /** Bumped whenever the world should look at the state again. */
  tick: number;
}

const initial: AppState = {
  screen: 'boot',
  power: 'hung',
  shift: null,
  actions: [],
  sheet: null,
  tool: 'talk',
  term: {},
  toasts: [],
  summary: null,
  progress: blank(),
  param: null,
  week: 1,
  promoted: null,
  pay: 0,
  guide: null,
  paused: null,
  intro: null,
  bench: { cable: null, port: null },
  pack: null,
  day: null,
  job: null,
  dayEnd: null,
  risen: null,
  pausedDay: null,
  splash: false,
  welcome: null,
  onCall: false,
  tick: 0,
};

let state = initial;
const listeners = new Set<() => void>();

export const getState = () => state;

export function set(patch: Partial<AppState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function useApp(): AppState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => initial,
  );
}

export function setProgress(patch: Partial<Progress>) {
  let progress = { ...state.progress, ...patch };
  const fresh = newStickers(progress);
  if (fresh.length) {
    const day = today();
    progress = { ...progress, stickers: { ...progress.stickers, ...Object.fromEntries(fresh.map((x) => [x.id, day])) } };
    for (const x of fresh) queueMicrotask(() => toast(`New sticker: ${x.name}`, x.how, 'good'));
  }
  set({ progress });
  saveProgress(progress);
}

let toastKey = 0;
export function toast(title: string, text?: string, tone: Toast['tone'] = 'info') {
  const key = ++toastKey;
  set({ toasts: [...state.toasts.slice(-1), { key, title, text, tone }] });
  setTimeout(() => set({ toasts: state.toasts.filter((t) => t.key !== key) }), 4200);
}

export const haptic = (pattern: number | number[]) => {
  if (state.progress.settings.haptics) buzz(pattern);
};

export function applySettings() {
  const { sound: on, music, light, text } = state.progress.settings;
  sound.setMuted(!on);
  sound.setMusic(music);
  document.documentElement.dataset.text = text;
  stage.world?.setLight(light);
}

/** Puts a backup in place of what is here. */
export function restore(progress: Progress) {
  saveShift(null);
  saveProgress(progress);
  set({ progress, shift: null, actions: [], paused: null, sheet: null, screen: 'boot', power: 'on', week: currentWeek(progress), day: null, job: null, pausedDay: null, welcome: null });
  applySettings();
  void openPack(progress.career, progress.roads[progress.career]).then((career) => {
    if (career !== progress.career) setProgress({ career });
    set({ pack: pack(), screen: 'home', week: career === 'support' ? currentWeek(progress) : weekIn(progress, career), tick: state.tick + 1 });
  });
}

/** One easy call, just to learn where things are. It is not a real shift: nothing is saved, nothing is scored. */
export const TOUR = 'practice:black-screen';

/** Steps of the tour. In between, the first call has its own order. */
export const GUIDE = { hello: 0, call: 1, desk: 2, learn: 3, lab: 4, you: 5, choice: 6 } as const;

/** The first call only exists in the basement. Upstairs the tour begins at the desk. */
export function startTour() {
  set({ sheet: null, screen: 'home', param: null, guide: state.progress.career === 'support' ? GUIDE.hello : GUIDE.desk });
}
export function tourCall() {
  startShift(TOUR, '', '');
  set({ guide: GUIDE.call, intro: null });
  act({ t: 'skip' });
}
export function endTour(done: boolean) {
  const gone = state.shift?.shift === TOUR ? { shift: null, actions: [], sheet: null, screen: 'home' as Screen } : {};
  set({ guide: null, ...gone });
  if (!state.progress.toured) setProgress({ toured: true, ...(done ? { coins: state.progress.coins + 10, earned: state.progress.earned + 10 } : {}) });
  sound.play();
}

/* ---------------------------------------------------------------- start */

/** Switched on, but never chose a floor. */
const undecided = (p: Progress) => !p.toured && !Object.keys(p.begun).length && !Object.keys(p.best).length;

export function init() {
  const progress = loadProgress();
  // The other careers live in files of their own, so the desk waits for the right one.
  const elsewhere = progress.seenIntro && progress.career !== 'support';
  const saved = loadShift();
  const usable = saved && saved.v === ENGINE_VERSION && shiftById(saved.shift) && saved.actions.length > 0 && saved.actions.length <= MAX_ACTIONS;
  set({
    progress,
    paused: usable ? { shift: saved.shift, actions: saved.actions } : null,
    week: currentWeek(progress),
    screen: elsewhere ? 'boot' : !progress.seenIntro ? 'title' : undecided(progress) ? 'careers' : 'home',
    power: progress.seenIntro ? 'on' : 'hung',
    // Also for people who come back from version 1: half the building is new.
    guide: progress.seenIntro && !progress.toured && !elsewhere && !undecided(progress) ? GUIDE.hello : null,
  });
  if (saved && !usable) saveShift(null);
  applySettings();
  if (!elsewhere) return;
  void openPack(progress.career, progress.roads[progress.career]).then((career) => {
    const day = loadDay();
    if (career !== progress.career) setProgress({ career });
    set({ pack: pack(), screen: 'home', week: career === 'support' ? currentWeek(progress) : weekIn(progress, career), pausedDay: day?.id.startsWith(`${career}:`) ? day : null, tick: state.tick + 1 });
  });
}

export async function flip() {
  sound.unlock();
  if (state.power === 'hung') {
    set({ power: 'off' });
    sound.switchOff();
    haptic(40);
    stage.world?.power.set(false);
    stage.world?.freeze(false);
    await stage.world?.blackout();
  } else if (state.power === 'off') {
    set({ power: 'on' });
    sound.switchOn();
    haptic([20, 40, 30]);
    stage.world?.power.set(true);
    await stage.world?.boot();
    setProgress({ seenIntro: true });
    sound.play();
  }
}

export function go(screen: Screen, param: string | null = null) {
  sound.unlock();
  set({ screen, param, sheet: null });
  if (screen === 'home') sound.play();
}

export const hubOf = (screen: Screen): Hub => ((HUBS as Screen[]).includes(screen) ? (screen as Hub) : (PARENT[screen] ?? 'home'));
export const goBack = () => go(hubOf(state.screen));

/* -------------------------------------------------- learning and earning */

/**
 * The one way to get paid. Notes the day, pays the coins, and pays the bonus
 * once everything on today's list is done.
 */
export function earn(what: Activity, coins: number, patch: Partial<Progress> = {}): number {
  const p = state.progress;
  const days = logDay(patch.days ?? p.days, what);
  const day = today();
  const bonus = planDone(days, day) && p.planned !== day ? PLAN_REWARD : 0;
  setProgress({ ...patch, days, coins: p.coins + coins + bonus, earned: p.earned + coins + bonus, ...(bonus ? { planned: day } : {}) });
  if (bonus) queueMicrotask(() => toast("Today's list is done", `${bonus} coins on top.`, 'good'));
  return coins + bonus;
}

export interface Answer {
  card: string;
  right: boolean;
}
/** Phone calls count for the stars, but they are not cards. */
const withCards = (answers: Answer[]): Record<string, CardState> => answers.filter((a) => a.card).reduce((deck, a) => answerCard(deck, a.card, a.right), state.progress.cards);

/** Three stars for a lesson without a wrong answer, two for a decent one, one for getting through. */
export const starsFor = (answers: Answer[]) => {
  const k = answers.length ? answers.filter((a) => a.right).length / answers.length : 1;
  return k === 1 ? 3 : k >= 0.7 ? 2 : 1;
};

export function finishLesson(id: string, answers: Answer[]): { stars: number; coins: number } {
  const p = state.progress;
  const old = p.lessons[id];
  const stars = starsFor(answers);
  const coins = old ? Math.max(2, (stars - old.stars) * 5) : 5 + stars * 5;
  earn('lesson', coins, {
    lessons: { ...p.lessons, [id]: { stars: Math.max(stars, old?.stars ?? 0), times: (old?.times ?? 0) + 1, day: today() } },
    cards: withCards(answers),
  });
  return { stars, coins };
}

export const PASS = 80;
export function finishTest(id: string, answers: Answer[], pass = PASS): { percent: number; passed: boolean; coins: number } {
  const p = state.progress;
  const old = p.tests[id];
  const percent = Math.round((answers.filter((a) => a.right).length / Math.max(1, answers.length)) * 100);
  const passed = percent >= pass;
  const coins = passed && !old?.passed ? 50 : passed ? 10 : 5;
  earn('lesson', coins, {
    tests: { ...p.tests, [id]: { best: Math.max(percent, old?.best ?? 0), passed: passed || !!old?.passed, times: (old?.times ?? 0) + 1, day: today() } },
    // The placement test asks about things nobody has explained yet, so those do not become cards.
    cards: id.endsWith('place') ? p.cards : withCards(answers),
  });
  return { percent, passed, coins };
}

export function finishCards(answers: Answer[]): number {
  const coins = Math.min(10, 2 + answers.filter((a) => a.right).length);
  earn('cards', coins, { cards: withCards(answers) });
  return coins;
}

export function finishMission(id: string, clean: boolean): number {
  const p = state.progress;
  const old = p.missions[id];
  const coins = old ? 2 : clean ? 15 : 10;
  earn('lab', coins, { missions: { ...p.missions, [id]: { times: (old?.times ?? 0) + 1, clean: clean || !!old?.clean } } });
  return coins;
}

export function finishGame(id: string, points: number): { coins: number; record: boolean } {
  const p = state.progress;
  const old = p.games[id];
  const record = points > (old?.best ?? 0);
  const coins = Math.max(1, Math.min(15, Math.floor(points / 100)));
  earn('game', coins, { games: { ...p.games, [id]: { best: Math.max(points, old?.best ?? 0), times: (old?.times ?? 0) + 1 } } });
  return { coins, record };
}

export function finishBuild(kind: 'guided' | 'alone' | 'case', detail: number | string): number {
  const p = state.progress;
  const b = p.builds;
  if (kind === 'case') {
    const seen = b.cases.includes(detail as string);
    const coins = seen ? 2 : 10;
    earn('lab', coins, { builds: { ...b, cases: seen ? b.cases : [...b.cases, detail as string] } });
    return coins;
  }
  const coins = b[kind] ? 5 : kind === 'alone' ? 30 : 20;
  earn('lab', coins, { builds: { ...b, [kind]: b[kind] + 1, best: kind === 'alone' ? (b.best ? Math.min(b.best, detail as number) : (detail as number)) : b.best } });
  return coins;
}

export function buy(id: string, price: number): boolean {
  const p = state.progress;
  if (p.owned.includes(id) || p.coins < price) return false;
  sound.punch();
  haptic([20, 30, 50]);
  setProgress({ coins: p.coins - price, owned: [...p.owned, id], placed: [...p.placed, id] });
  return true;
}

export function place(id: string) {
  const p = state.progress;
  sound.key();
  setProgress({ placed: p.placed.includes(id) ? p.placed.filter((x) => x !== id) : [...p.placed, id] });
}
/* ---------------------------------------------------------------- shift */

const DAY_NAMES: Record<string, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday' };

export function shiftName(id: string): string {
  if (id === TOUR) return 'Training';
  if (id.startsWith('daily:')) return `Daily #${dailyNumber(id)}`;
  const at = weekOf(id);
  if (!at) return 'Practice';
  return at.week === 1 ? DAY_NAMES[at.day]! : `${DAY_NAMES[at.day]}, week ${at.week}`;
}

export function startShift(id: string, title: string, line: string) {
  const def = shiftById(id);
  if (!def) return;
  sound.unlock();
  sound.punch();
  haptic(25);
  saveShift(null);
  set({
    screen: 'shift',
    shift: createShift(def, ticketById),
    actions: [],
    sheet: null,
    tool: 'talk',
    term: {},
    summary: null,
    paused: null,
    intro: { title, line, twist: def.twist ? TWISTS[def.twist] : undefined },
  });
}

/** One fresh ticket from a family, cause unknown. */
export function startDrill(family: string) {
  const name = FAMILIES.find((f) => f.id === family)?.name;
  if (name) startShift(`practice:${family}:${Math.floor(Math.random() * 1e6)}`, 'One ticket', `${name}. Find out why.`);
}

/** Leave the splash; the first ticket arrives. */
export function beginShift() {
  set({ intro: null });
  sound.play(1);
  act({ t: 'skip' });
}

export function resumeShift() {
  const { paused } = state;
  if (!paused) return;
  sound.unlock();
  const s = replay(paused.shift, paused.actions);
  if (!s || s.over) {
    saveShift(null);
    set({ paused: null });
    return;
  }
  set({ screen: 'shift', shift: { ...s, fx: [] }, actions: paused.actions, paused: null, sheet: null, tool: 'talk', term: {}, summary: null, intro: null });
  sound.play(openCount(s));
}

export function abandonShift() {
  if (state.shift?.shift === TOUR) return endTour(false);
  saveShift(null);
  set({ shift: null, actions: [], paused: null, sheet: null, screen: 'home' });
  sound.play();
}

export function pauseToHome() {
  if (state.shift?.shift === TOUR) return endTour(false);
  if (state.shift && !state.shift.over && state.actions.length) {
    set({ paused: { shift: state.shift.shift, actions: state.actions } });
  }
  set({ shift: null, sheet: null, screen: 'home' });
  sound.play();
}

export const activeTicket = (s: Shift | null): Ticket | null => (s?.active ? (s.tickets.find((t) => t.id === s.active) ?? null) : null);
export const isOpen = (t: Ticket) => t.status !== 'closed';
export const openCount = (s: Shift) => s.tickets.filter((t) => isOpen(t) && !t.parent).length;
export const nameOf = (ticketId: string) => PEOPLE[ticketById(ticketId).who];

/** The one door through which the player changes the simulation. */
export function act(action: Action): boolean {
  const before = state.shift;
  if (!before || before.over) return false;
  const after = apply(before, action, ticketById);
  if (after === before) return false;
  const actions = [...state.actions, action];
  const patch: Partial<AppState> = { shift: after, actions, tick: state.tick + 1 };

  const quiet = action.t === 'skip';
  for (const fx of after.fx) {
    switch (fx.k) {
      case 'arrive': {
        const def = ticketById(fx.id);
        if (def.channel === 'phone') sound.ring();
        else sound.ping();
        haptic(def.channel === 'phone' ? [60, 60, 60] : 20);
        const linked = after.tickets.find((t) => t.id === fx.id)?.parent;
        if (after.active && after.active !== fx.id && !linked) queueMicrotask(() => toast(`New ticket: ${nameOf(fx.id).first}`, def.subject));
        break;
      }
      case 'say':
        if (fx.tone === 'down') {
          haptic(30);
          stage.world?.react(ticketById(fx.id).who, 'shake');
        }
        break;
      case 'stamp':
        sound.stamp();
        haptic(35);
        break;
      case 'clue':
        sound.clue();
        break;
      case 'back':
        sound.ping();
        if (after.active !== fx.id && !quiet) queueMicrotask(() => toast(`${nameOf(fx.id).first} is ready`, 'You can carry on with that ticket.'));
        break;
      case 'sla':
        queueMicrotask(() => toast(fx.which === 'response' ? 'Response time missed' : 'Resolution time missed', `${nameOf(fx.id).first}: ${ticketById(fx.id).subject}`, 'bad'));
        sound.bad();
        break;
      case 'strike':
        // A breach says it all by itself.
        if (after.over !== 'breach') queueMicrotask(() => toast('Policy strike', fx.text, 'bad'));
        sound.bad();
        haptic([50, 30, 50]);
        stage.world?.shake(0.12);
        break;
      case 'miss':
        haptic(40);
        break;
      case 'major':
        sound.siren();
        haptic([80, 40, 80]);
        break;
      case 'out':
        patch.term = {
          ...state.term,
          ...patch.term,
          [fx.id]: [
            ...(state.term[fx.id] ?? []),
            ...(action.t === 'cmd' ? [{ kind: 'in' as const, text: action.line }] : []),
            ...fx.lines.flatMap((l) => l.split('\n')).map((text) => ({ kind: 'out' as const, text })),
          ],
        };
        break;
      case 'breach':
        sound.quiet();
        sound.siren();
        haptic([200, 80, 200, 80, 400]);
        stage.world?.setSiren(true);
        stage.world?.shake(0.4);
        break;
      default:
        break;
    }
  }
  if (action.t === 'cmd' && action.line.trim().toLowerCase().match(/^(cls|clear)$/) && after.active) patch.term = { ...state.term, [after.active]: [] };
  if (action.t === 'cmd') sound.enter();

  const closed = after.fx.find((f) => f.k === 'closed' && f.id === before.active);
  if (closed && closed.k === 'closed') {
    const result = after.tickets.find((t) => t.id === closed.id)!.result!;
    patch.sheet = { kind: 'slip', id: closed.id };
    if (result.stars >= 4) {
      sound.good();
      queueMicrotask(() => stage.world?.react(ticketById(closed.id).who, 'hop'));
    } else if (result.outcome !== 'breach') sound.bad();
  }
  set(patch);
  if (after.shift !== TOUR) saveShift(after.over ? null : { v: ENGINE_VERSION, shift: after.shift, actions });
  if (!after.over) sound.play(openCount(after));
  if (after.over && !closed) finishShift();
  return true;
}

/** After the last slip: score it, store it, show the review. */
export function finishShift() {
  const { shift } = state;
  if (!shift?.over) return;
  const summary = summaryOf(shift);
  if (shift.shift === TOUR) {
    const { tickets } = record(state.progress, summary);
    set({ shift: null, actions: [], sheet: null, screen: 'home', guide: state.guide === null ? null : GUIDE.desk });
    return setProgress({ tickets });
  }
  const before = rankAt(careerPoints(state.progress));
  const pay = summary.grade === 'news' ? 0 : Math.max(2, Math.floor(summary.points / 200));
  // The day is already noted in record(), so this only pays.
  const recorded = record(state.progress, summary);
  const day = today();
  const bonus = planDone(recorded.days, day) && recorded.planned !== day ? PLAN_REWARD : 0;
  setProgress({ ...recorded, coins: recorded.coins + pay + bonus, earned: recorded.earned + pay + bonus, planned: bonus ? day : recorded.planned });
  const after = rankAt(careerPoints(state.progress));
  const at = weekOf(shift.shift);
  set({ summary, pay: pay + bonus, screen: 'review', param: null, sheet: null, promoted: after.at > before.at ? after : null, week: at?.week ?? state.week });
  stage.world?.setSiren(false);
  if (summary.grade === 'exceeds' || summary.grade === 'meets') stage.world?.cheer();
}

/** Put a finished slip away and return to the queue. */
export function dismissSlip() {
  sound.whoosh();
  if (state.shift?.over) return finishShift();
  set({ sheet: null });
}

export function openTicket(id: string) {
  const t = state.shift?.tickets.find((x) => x.id === id);
  if (!t || !isOpen(t)) return;
  sound.key();
  if (!t.triage || t.parent) return set({ sheet: { kind: 'ticket', id } });
  pickUp(id);
}

export function pickUp(id: string) {
  sound.whoosh();
  set({ tool: 'talk', sheet: null, bench: { cable: null, port: null } });
  act({ t: 'open', id });
}

export function openTool(tool: Tool) {
  sound.key();
  const t = activeTicket(state.shift);
  if (!t) return;
  set({ tool, bench: { cable: null, port: null } });
  if (t.status !== 'open') return;
  if ((tool === 'directory' || tool === 'status' || tool === 'mail' || tool === 'bench') && !t.opened.includes(tool)) act({ t: 'tool', tool });
}
