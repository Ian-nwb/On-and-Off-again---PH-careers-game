import { describe, expect, it } from 'vitest';
import { careerPoints } from '../src/game/career';
import { SHOP } from '../src/game/content/shop';
import { blank, exportProgress, importProgress, mend } from '../src/game/progress';
import { nextStep, readiness, resumeLines, scores, verdict } from '../src/game/ready';
import { ALL_STICKERS, MORE, TAGS, newStickers } from '../src/game/stickers';
import { type CareerId, jobsOf, loadPack } from '../src/careers';
import { GAMES } from '../src/games';
import { MAILS, PORTS, RUSH, dealPair, sameNetwork } from '../src/games/data';
import { BROKEN, BUILD, LOOKS } from '../src/lab/build';
import { FAULTS } from '../src/lab/faults';
import { MISSIONS } from '../src/lab/missions';
import { CARDS, COURSES, LESSONS } from '../src/school';
import { BENCH_JOBS } from '../src/careers/support/bench';
import { QUESTIONS, STORIES } from '../src/school/interview';
import { GLOSSARY } from '../src/school/words';

describe('building a PC', () => {
  it('can be done in the order that Mags teaches', () => {
    const done: string[] = [];
    for (const s of BUILD) {
      for (const need of [...Object.keys(s.needs ?? {}), ...Object.keys(s.better ?? {})]) expect(done, `${s.id} needs ${need}`).toContain(need);
      expect(!!s.ask || (!!s.where && !!s.spots?.length), s.id).toBe(true);
      if (s.ask) expect(s.ask.options.filter((o) => o.ok)).toHaveLength(1);
      for (const spot of s.spots ?? []) expect(Object.keys(s.not ?? {}), s.id).not.toContain(spot);
      done.push(s.id);
    }
    expect(new Set(done).size).toBe(BUILD.length);
  });
  it('has one cause for every broken PC', () => {
    expect(new Set(BROKEN.map((b) => b.defect)).size).toBe(BROKEN.length);
    for (const b of BROKEN) expect(Object.keys(LOOKS), b.id).toContain(b.look);
  });
});

describe('the breakroom', () => {
  it('has fair mails', () => {
    const [bad, good] = [MAILS.filter((m) => m.phish), MAILS.filter((m) => !m.phish)];
    expect(bad.length).toBeGreaterThanOrEqual(10);
    expect(good.length).toBeGreaterThanOrEqual(10);
    // Good mails only come from places that make sense, and never link anywhere else.
    for (const m of good) expect(m.link?.[1] ?? 'mostlyfreight.example', m.subject).toMatch(/(^|\.)mostlyfreight\.example/);
    for (const m of MAILS) expect(m.address, m.subject).toMatch(/\.example$/);
  });
  it('knows its subnets', () => {
    expect(sameNetwork('10.0.1.70', '10.0.1.130', 26)).toBe(false);
    expect(sameNetwork('10.0.1.70', '10.0.1.126', 26)).toBe(true);
    expect(sameNetwork('192.168.1.5', '192.168.2.5', 24)).toBe(false);
    expect(sameNetwork('172.16.9.1', '172.16.200.9', 16)).toBe(true);
    let seed = 3;
    const rnd = () => ((seed = (seed * 48271) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 4000; i++) {
      const p = dealPair(i % 30, rnd);
      expect(p.same, `${p.a} ${p.b} /${p.bits}`).toBe(sameNetwork(p.a, p.b, p.bits));
      for (const ip of [p.a, p.b]) {
        const parts = ip.split('.').map(Number);
        expect(parts.every((x) => x >= 0 && x <= 255), ip).toBe(true);
        // Never the name of the network, and never the broadcast address.
        const size = 2 ** (32 - Math.max(24, p.bits));
        expect([0, size - 1], `${ip}/${p.bits}`).not.toContain(parts[3]! % size);
      }
      expect(p.a).not.toBe(p.b);
    }
  });
  it('has no doubles', () => {
    for (const list of [PORTS.map((x) => x[0]), PORTS.map((x) => x[1]), RUSH.map((x) => x.text), MAILS.map((x) => x.subject + x.from), GAMES.map((g) => g.id)]) expect(new Set<unknown>(list).size).toBe(list.length);
    expect(new Set(RUSH.map((x) => x.priority))).toEqual(new Set([1, 2, 3, 4, 5]));
  });
});

describe('you', () => {
  const all = () => {
    const p = blank();
    p.lessons = Object.fromEntries(LESSONS.map((l) => [l.id, { stars: 3, times: 1, day: 1 }]));
    p.tests = Object.fromEntries([...COURSES.map((c) => c.id), 'final', 'mock'].map((id) => [id, { best: 100, passed: true, times: 1, day: 1 }]));
    p.cards = Object.fromEntries(CARDS.map((c) => [c.id, { box: 5, due: 1, right: 5, wrong: 0 }]));
    p.missions = Object.fromEntries([...MISSIONS.map((m) => m.id), ...FAULTS.map((f) => `fault:${f.id}`)].map((id) => [id, { times: 1, clean: true }]));
    p.games = Object.fromEntries(GAMES.map((g) => [g.id, { best: 5000, times: 9 }]));
    p.builds = { guided: 1, alone: 1, best: 200, cases: BROKEN.map((b) => b.id) };
    p.tickets = Object.fromEntries(['net', 'signin', 'print', 'mail', 'slow', 'meeting', 'bench', 'phish', 'caller'].flatMap((f) => Array.from({ length: 7 }, (_, i) => [`${f}/x${i}`, { points: 1000, stars: 5, times: 3 }])));
    p.interview = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'got' as const]));
    p.stories = Object.fromEntries(STORIES.map((s) => [s.id, { s: 'It was a long day', t: 'I had to help', a: 'I looked at it first', r: 'It worked again' }]));
    p.jobs = Object.fromEntries(BENCH_JOBS.map((j) => [j.id, { stars: 5, times: 1 }]));
    p.owned = SHOP.map((x) => x.id);
    p.earned = 5000;
    return p;
  };
  it('starts at nothing and can reach the top', () => {
    expect(readiness(scores(blank()))).toBe(0);
    expect(nextStep(blank(), scores(blank()))).toEqual({ text: LESSONS[0]!.title, screen: 'lesson', param: LESSONS[0]!.id });
    expect(resumeLines(blank())).toEqual([]);
    const p = all();
    for (const s of scores(p)) expect(s.total, s.area.id).toBeCloseTo(1);
    expect(verdict(readiness(scores(p))).title).toBe('They should call you');
    expect(resumeLines(p)).toHaveLength(6);
    expect(resumeLines(p).join(' ')).toContain('simulat');
  });
  it('always knows a next step', () => {
    const p = blank();
    for (const l of LESSONS) {
      const step = nextStep(p, scores(p));
      expect(step.text.length).toBeGreaterThan(2);
      p.lessons[l.id] = { stars: 3, times: 1, day: 1 };
    }
    expect(careerPoints(p)).toBe(0);
  });
  it('has stickers that can all be earned', async () => {
    const p = all();
    for (const [id, tag] of Object.entries(TAGS)) {
      const { pack } = (await loadPack(id as CareerId))!;
      const jobs = jobsOf(pack);
      p.begun[id] = 1;
      p.signed[id] = 1;
      p.work[`${id}:1:0`] = { points: 1, percent: 90, grade: 'exceeds' };
      for (const l of pack.courses.flatMap((c) => c.lessons)) p.lessons[l.id] = { stars: 3, times: 1, day: 1 };
      for (const j of jobs) p.jobs[j.id] = { stars: 5, times: 1 };
      // The sticker for one special job names a job that is really there.
      const one = MORE.find((s) => s.id === `${tag}-one`)!;
      const named = one.how.match(/"(.+)"/)![1]!;
      const real = jobs.filter((j) => j.title === named || j.title.startsWith(`${named}, in `));
      expect(real.length, one.how).toBeGreaterThan(0);
      for (const j of real) expect(one.got({ ...blank(), jobs: { [j.id]: { stars: 5, times: 1 } } }), j.id).toBe(1);
    }
    p.best = { mon: { points: 1, percent: 90, grade: 'exceeds' }, fri: { points: 1, percent: 90, grade: 'exceeds' }, 'week:4:fri': { points: 1, percent: 90, grade: 'exceeds' } };
    p.tickets['black-screen'] = { points: 1000, stars: 5, times: 1 };
    const day = Math.floor(Date.now() / 864e5);
    p.days = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [day + 1 - i, { lesson: 1 }]));
    expect(newStickers(p).map((s) => s.id)).toEqual(ALL_STICKERS.map((s) => s.id));
    expect(new Set(ALL_STICKERS.map((s) => s.id)).size).toBe(ALL_STICKERS.length);
    expect(new Set(ALL_STICKERS.map((s) => s.name)).size).toBe(ALL_STICKERS.length);
    expect(newStickers(blank())).toEqual([]);
  });
  it('keeps everything through a backup', async () => {
    const p = { ...all(), seenIntro: true };
    expect(await importProgress(await exportProgress(p))).toEqual(p);
    expect(await importProgress('OFFON2:nonsense')).toBeNull();
    expect(await importProgress('')).toBeNull();
    // A save from version 1 gets all the new fields.
    const old = mend({ v: 1, player: 'x', seenIntro: true, best: { mon: { points: 4000, percent: 90, grade: 'exceeds' } }, tickets: {}, skills: {}, interview: {}, settings: { sound: false, music: true, haptics: true } });
    expect(old.best.mon!.points).toBe(4000);
    expect(old.settings).toMatchObject({ sound: false, text: 'm', light: false, remind: '' });
    expect(old.toured).toBe(false);
    expect(old.builds.cases).toEqual([]);
  });
});

describe('words', () => {
  it('are explained once', () => {
    expect(new Set(GLOSSARY.map((w) => w.word.toLowerCase())).size).toBe(GLOSSARY.length);
    expect(GLOSSARY.length).toBeGreaterThan(150);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) expect(q.hits.length, q.q).toBeGreaterThanOrEqual(3);
  });
  it('keep to the house style', () => {
    for (const list of [BUILD, BROKEN, LOOKS, MAILS, RUSH, PORTS, SHOP, ALL_STICKERS, QUESTIONS, STORIES, GLOSSARY.map((g) => g.meaning), FAULTS]) expect(JSON.stringify(list)).not.toMatch(/[\u2013\u2014]/);
  });
});
