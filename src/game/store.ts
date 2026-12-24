'use client';

import { useSyncExternalStore } from 'react';
import { buzz, sound } from '../audio/sound';
import { type TicketStats, fetchStats } from './api';
import { TWISTS, dailyNumber, isRanked, shiftById, weekOf } from './content/shifts';
import { ticketById } from './content/tickets';
import { PEOPLE } from './content/people';
import { ENGINE_VERSION, apply, createShift } from './engine/engine';
import { MAX_ACTIONS, replay, summaryOf } from './engine/replay';
import type { ShiftSummary } from './engine/score';
import type { Action, Shift, Ticket } from './engine/types';
import { type Rank, careerPoints, currentWeek, rankAt } from './career';
import { type Sent, enqueue, flush } from './outbox';
import { type Progress, blank, loadProgress, loadShift, record, saveProgress, saveShift } from './progress';
import { stage } from './stage';

export type Screen = 'boot' | 'title' | 'home' | 'shift' | 'review' | 'contract' | 'runbook' | 'interview' | 'board';
export type Tool = 'talk' | 'directory' | 'terminal' | 'remote' | 'status' | 'kb' | 'mail' | 'bench';
export type Sheet = null | { kind: 'ticket'; id: string } | { kind: 'wrap' } | { kind: 'slip'; id: string } | { kind: 'log' } | { kind: 'menu' } | { kind: 'badge' };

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
  stats: TicketStats | null;
  /** Which week the time card shows. */
  week: number;
  /** Set for the review that follows a promotion. */
  promoted: Rank | null;
  /** What the scoreboard answered, per shift. */
  sent: Record<string, Sent>;
  /** A shift that was interrupted and can be continued. */
  paused: { shift: string; actions: Action[] } | null;
  intro: { title: string; line: string; twist?: { name: string; line: string } } | null;
  bench: { cable: string | null; port: string | null };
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
  stats: null,
  week: 1,
  promoted: null,
  sent: {},
  paused: null,
  intro: null,
  bench: { cable: null, port: null },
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
  const progress = { ...state.progress, ...patch };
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
  const { sound: on, music } = state.progress.settings;
  sound.setMuted(!on);
  sound.setMusic(music);
}

/* ---------------------------------------------------------------- start */

export function init() {
  const progress = loadProgress();
  const saved = loadShift();
  const usable = saved && saved.v === ENGINE_VERSION && shiftById(saved.shift) && saved.actions.length > 0 && saved.actions.length <= MAX_ACTIONS;
  set({
    progress,
    paused: usable ? { shift: saved.shift, actions: saved.actions } : null,
    week: currentWeek(progress),
    screen: progress.seenIntro ? 'home' : 'title',
    power: progress.seenIntro ? 'on' : 'hung',
  });
  if (saved && !usable) saveShift(null);
  applySettings();
  fetchStats()
    .then((r) => set({ stats: r.tickets }))
    .catch(() => undefined);
  void sendScores();
  window.addEventListener('online', () => void sendScores());
}

/** Hand in whatever is waiting. Shifts played offline go out as soon as there is a connection. */
export async function sendScores() {
  const { initials, player } = state.progress;
  if (!initials) return;
  const stopped = await flush({ player, initials }, (shift, sent) => set({ sent: { ...state.sent, [shift]: sent } }));
  if (stopped === 'initials') {
    setProgress({ initials: '' });
    toast('Pick other letters', 'Those three are not allowed on the scoreboard.', 'bad');
  }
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

export function go(screen: Screen) {
  sound.unlock();
  set({ screen, sheet: null });
  if (screen === 'home') sound.play();
}

/* ---------------------------------------------------------------- shift */

const DAY_NAMES: Record<string, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday' };

export function shiftName(id: string): string {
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
  saveShift(null);
  set({ shift: null, actions: [], paused: null, sheet: null, screen: 'home' });
  sound.play();
}

export function pauseToHome() {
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
  saveShift(after.over ? null : { v: ENGINE_VERSION, shift: after.shift, actions });
  if (!after.over) sound.play(openCount(after));
  if (after.over && !closed) finishShift();
  return true;
}

/** After the last slip: score it, store it, show the review. */
export function finishShift() {
  const { shift } = state;
  if (!shift?.over) return;
  const summary = summaryOf(shift);
  const before = rankAt(careerPoints(state.progress));
  setProgress(record(state.progress, summary));
  const after = rankAt(careerPoints(state.progress));
  const at = weekOf(shift.shift);
  set({ summary, screen: 'review', sheet: null, promoted: after.at > before.at ? after : null, week: at?.week ?? state.week });
  if (isRanked(shift.shift) && summary.grade !== 'news') {
    enqueue({ shift: shift.shift, engine: ENGINE_VERSION, actions: state.actions, points: summary.points });
    if (state.progress.initials && state.progress.settings.share) void sendScores();
  }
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
