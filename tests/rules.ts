import { expect } from 'vitest';
import { FAMILIES } from '../src/game/content/generated';
import { GAMES } from '../src/games';
import { BROKEN } from '../src/lab/build';
import { MISSIONS } from '../src/lab/missions';
import { isQuestion, minutesOf } from '../src/school';
import type { Lesson } from '../src/school/types';

const text = (x: unknown) => JSON.stringify(x);

/** What every lesson has to look like, whatever career it belongs to. */
export function checkLesson(l: Lesson) {
  expect(l.steps.length, 'steps').toBeGreaterThanOrEqual(7);
  expect(l.steps.filter(isQuestion).length, 'questions').toBeGreaterThanOrEqual(3);
  expect(minutesOf(l)).toBeLessThan(16);
  expect(l.goal, 'goal continues a sentence').toMatch(/^[a-z]/);
  expect(l.goal.endsWith('.')).toBe(false);
  if (l.then?.drill) expect(FAMILIES.map((f) => f.id)).toContain(l.then.drill);
  if (l.then?.mission) expect(MISSIONS.map((m) => m.id)).toContain(l.then.mission);
  if (l.then?.build) expect(['guided', 'alone', ...BROKEN.map((b) => `case:${b.id}`)]).toContain(l.then.build);
  if (l.then?.game) expect(GAMES.map((g) => g.id)).toContain(l.then.game);

  for (const s of l.steps) {
    const distinct = (list: string[], what: string) => expect(new Set(list).size, `${what} in ${text(s).slice(0, 90)}`).toBe(list.length);
    switch (s.t) {
      case 'pick':
        expect(s.options.filter((o) => o.ok).length, s.q).toBe(1);
        expect(s.options.length, s.q).toBeGreaterThanOrEqual(3);
        for (const o of s.options) expect(o.why.length, `why of ${o.text}`).toBeGreaterThan(1);
        distinct(s.options.map((o) => o.text), 'options');
        break;
      case 'many':
        expect(s.yes.length, s.q).toBeGreaterThanOrEqual(2);
        expect(s.no.length, s.q).toBeGreaterThanOrEqual(1);
        distinct([...s.yes, ...s.no], 'options');
        break;
      case 'order':
        expect(s.items.length, s.q).toBeGreaterThanOrEqual(3);
        distinct(s.items, 'items');
        break;
      case 'match':
        expect(s.pairs.length, s.q).toBeGreaterThanOrEqual(3);
        distinct(s.pairs.map((p) => p[0]), 'left');
        distinct(s.pairs.map((p) => p[1]), 'right');
        break;
      case 'sort':
        expect(s.bins.length, s.q).toBeGreaterThanOrEqual(2);
        distinct(s.bins.flatMap((b) => b[1]), 'items');
        break;
      case 'type':
        expect(s.accept[0]!.length, s.q).toBeGreaterThan(0);
        expect(s.hint, `hint for ${s.q}`).toBeTruthy();
        break;
      case 'spot':
        for (const i of s.at) expect(s.lines[i]?.trim(), s.q).toBeTruthy();
        expect(s.lines.filter((x) => x.trim()).length).toBeGreaterThanOrEqual(3);
        break;
      case 'flow': {
        const { things, links, beats } = s.scene;
        const at = new Map(things.map((t) => [t.id, t]));
        expect(at.size).toBe(things.length);
        for (const t of things) {
          expect(t.x, t.id).toBeGreaterThanOrEqual(0);
          expect(t.x, t.id).toBeLessThanOrEqual(100);
          expect(t.y, t.id).toBeGreaterThanOrEqual(0);
          expect(t.y, t.id).toBeLessThanOrEqual(100);
        }
        const joined = (a: string, b: string) => links.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
        for (const [a, b] of links) expect(at.has(a) && at.has(b), `${a}-${b}`).toBe(true);
        for (const b of beats) {
          expect(at.has(b.from) && at.has(b.to), `${b.from}>${b.to}`).toBe(true);
          if (b.from !== b.to) expect(joined(b.from, b.to), `no line for ${b.from}>${b.to} in ${s.title}`).toBe(true);
          expect(b.label.length, b.label).toBeLessThanOrEqual(20);
        }
        for (const a of things) for (const b of things) if (a !== b) expect(Math.hypot((a.x - b.x) * 2.9, (a.y - b.y) * 1.7), `${a.id} and ${b.id} overlap in ${s.title}`).toBeGreaterThan(52);
        break;
      }
      case 'talk':
        for (const t of s.turns) {
          expect(t.you.length).toBeGreaterThanOrEqual(3);
          expect(t.you[0]![1], t.they).toBe(Math.max(...t.you.map((y) => y[1])));
        }
        // The good answers have to be enough to win.
        expect(s.turns.reduce((m, t) => Math.min(100, m + t.you[0]![1]), 45), s.title).toBeGreaterThanOrEqual(70);
        break;
    }
  }
}
/** No long dashes, no links to places that exist. */
export function checkStyle(x: unknown, what: string) {
  const all = text(x);
  expect(all, what).not.toMatch(/[\u2013\u2014]/);
  // In lessons and exercises about JavaScript these two words are the topic. In generated work they would be a mistake.
  if (!/^(web|qa)(?!-f)|^web-f-bug$|^out$/.test(what)) expect(all, what).not.toMatch(/undefined|\[object Object\]/);
  expect(all, `${what}: real names in links`).not.toMatch(/https?:\/\/(?![^"\s]*example)[^"\s]+\.com/);
  expect(all, `${what}: mail to real places`).not.toMatch(/@[\w-]+\.(com|net|org|ph)\b/);
}
