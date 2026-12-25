import { describe, expect, it } from 'vitest';
import { BENCH, BENCH_JOBS } from '../src/careers/support/bench';
import { BENCH_FAMILIES } from '../src/careers/support/families';
import { makeRng } from '../src/game/engine/rng';
import { blank } from '../src/game/progress';
import { GAMES } from '../src/games';
import { BROKEN } from '../src/lab/build';
import { MISSIONS } from '../src/lab/missions';
import { SUPPORT_SCHOOL } from '../src/school';
import { UNITS, partsOf, shareOf } from '../src/school/tesda';
import { type RigId, can, newRig, pageOf, press } from '../src/work/rig';
import { RIGS } from '../src/work/rigs';
import { checkStyle } from './rules';
import { solve } from './solve';

describe('the bench in tech support', () => {
  it('has jobs that can be done, and done wrong', () => {
    const wrong: string[] = [];
    for (const j of BENCH_JOBS) {
      const s = solve(j);
      for (const p of s.problems) wrong.push(`${j.id}: ${p}`);
      if (s.score < 95) wrong.push(`${j.id}: the best way only gets ${s.score}`);
      if (s.worst > 55) wrong.push(`${j.id}: the worst way still gets ${s.worst}`);
      checkStyle(j, j.id);
      if (!j.learn || !SUPPORT_SCHOOL.lesson.has(j.learn)) wrong.push(`${j.id}: no lesson ${j.learn}`);
      expect(j.id).toMatch(/^it-/);
    }
    expect(wrong).toEqual([]);
    expect(new Set(BENCH_JOBS.map((j) => j.id)).size).toBe(BENCH_JOBS.length);
    expect(BENCH.length).toBe(5);
  });
  it('never runs out of work', () => {
    const wrong = new Set<string>();
    for (const f of BENCH_FAMILIES) {
      const seen = new Set<string>();
      for (let seed = 0; seed < 150; seed++)
        for (const level of [1, 2, 3] as const) {
          const j = f.make(makeRng(seed * 7919 + level), level);
          const s = solve(j);
          for (const p of s.problems) wrong.add(`${f.id} (${seed}, ${level}): ${p}`);
          if (s.score < 95) wrong.add(`${f.id} (${seed}, ${level}): the best way only gets ${s.score}`);
          if (s.worst > 55) wrong.add(`${f.id} (${seed}, ${level}): the worst way still gets ${s.worst}`);
          if (!j.learn || !SUPPORT_SCHOOL.lesson.has(j.learn)) wrong.add(`${f.id}: no lesson ${j.learn}`);
          seen.add(JSON.stringify(j));
          checkStyle(j, f.id);
        }
      if (seen.size < 60) wrong.add(`${f.id}: only ${seen.size} different ones`);
    }
    expect([...wrong].slice(0, 20)).toEqual([]);
  });
});

describe('machines', () => {
  it('survive somebody who presses everything', () => {
    for (const id of Object.keys(RIGS) as RigId[]) {
      const rig = RIGS[id];
      const r = makeRng(42);
      for (let round = 0; round < 40; round++) {
        let s = newRig(rig, round % 2 && id === 'setup' ? { d0: 'efi,msr,win,rec', d1: 'photos' } : {});
        for (let k = 0; k < 60 && !s.fatal; k++) {
          const acts = [
            ...(rig.nav === 'tabs' ? rig.pages(s.v).map((p) => `page:${p.id}`) : []),
            ...pageOf(rig, s).items.flatMap((i) => (i.t === 'do' ? [`do:${i.id}`] : i.t === 'toggle' ? [`set:${i.key}=true`, `set:${i.key}=false`] : i.t === 'pick' ? i.options.map((o) => `set:${i.key}=${o[0]}`) : i.t === 'rows' ? i.rows.map((x) => `set:${i.key}=${x[0]}`) : i.t === 'field' ? [`set:${i.key}=${r.pick(['admin', '192.168.10.5', 'D:\\Shares\\X', 'corp.kariton.example', '', 'Long-Enough-Password-1'])}`] : i.t === 'order' ? Object.keys(i.names).map((x) => `up:${i.key}:${x}`) : [])),
          ];
          if (!acts.length) break;
          const a = r.pick(acts);
          expect(can(rig, s, a), `${id}: ${a}`).toBe(true);
          s = press(rig, s, a);
          expect(JSON.stringify(s)).not.toMatch(/undefined|NaN/);
          expect(pageOf(rig, s).items.length).toBeGreaterThan(0);
        }
      }
    }
  });
  it('only do what was saved', () => {
    const rig = RIGS.router;
    let s = newRig(rig, { in: true, online: true });
    for (const a of ['page:wifi', 'set:ssid=New', 'page:lan']) s = press(rig, s, a);
    expect(s.page).toBe('wifi');
    expect(s.bad).toBe(true);
    expect(s.v.ssid).toBe('New');
    expect(s.kept.ssid).toBe('Router-4F2A');
    s = press(rig, s, 'do:save');
    expect(s.kept.ssid).toBe('New');
  });
  it('do not forgive everything', () => {
    let s = newRig(RIGS.stick, { image: 'win', device: 'f' });
    s = press(RIGS.stick, press(RIGS.stick, s, 'do:start'), 'do:yes');
    expect(s.fatal).toMatch(/HANA_BACKUP/);
    let w = newRig(RIGS.setup, { page: 'disk', d0: 'efi,msr,win,rec', d1: 'photos' });
    w = press(RIGS.setup, press(RIGS.setup, w, 'set:row=photos'), 'do:del');
    expect(w.fatal).toMatch(/PHOTOS/);
  });
});

describe('the TESDA list', () => {
  it('leads to things that exist, and can be finished', () => {
    const jobs = new Set(BENCH_JOBS.map((j) => j.id));
    const p = blank();
    for (const u of UNITS)
      for (const s of u.skills) {
        checkStyle(s, s.text);
        for (const l of s.lessons) expect(SUPPORT_SCHOOL.lesson.has(l), `${s.text}: ${l}`).toBe(true);
        for (const j of s.jobs ?? []) expect(jobs.has(j), `${s.text}: ${j}`).toBe(true);
        for (const b of s.builds ?? []) expect(b === 'guided' || b === 'alone' || BROKEN.some((x) => `case:${x.id}` === b), `${s.text}: ${b}`).toBe(true);
        for (const m of s.missions ?? []) expect(MISSIONS.some((x) => x.id === m), `${s.text}: ${m}`).toBe(true);
        for (const g of s.games ?? []) expect(GAMES.some((x) => x.id === g), `${s.text}: ${g}`).toBe(true);
        expect(shareOf(partsOf(s, p))).toBe(0);
        expect(partsOf(s, p).length).toBeGreaterThan(1);
      }
    expect(UNITS.map((u) => u.skills.length)).toEqual([5, 4, 3, 5]);
    for (const l of SUPPORT_SCHOOL.lessons) p.lessons[l.id] = { stars: 3, times: 1, day: 1 };
    for (const j of BENCH_JOBS) p.jobs[j.id] = { stars: 5, times: 1 };
    p.builds = { guided: 1, alone: 1, best: 200, cases: BROKEN.map((b) => b.id) };
    for (const m of MISSIONS) p.missions[m.id] = { times: 1, clean: true };
    for (const g of GAMES) p.games[g.id] = { best: 1, times: 1 };
    for (const u of UNITS) for (const s of u.skills) expect(shareOf(partsOf(s, p)), s.text).toBe(1);
    // Nobody practises something that counts nowhere.
    const used = new Set(UNITS.flatMap((u) => u.skills.flatMap((s) => s.jobs ?? [])));
    expect(BENCH_JOBS.filter((j) => !used.has(j.id)).map((j) => j.id)).toEqual([]);
  });
});
