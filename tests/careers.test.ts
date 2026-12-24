import { describe, expect, it } from 'vitest';
import { CAREERS, type CareerId, PREFIX, jobsOf, loadPack, onRoad } from '../src/careers';
import type { Pack } from '../src/careers/types';
import { makeRng } from '../src/game/engine/rng';
import { blank } from '../src/game/progress';
import { areasOf, readiness, scores } from '../src/game/ready';
import { GAMES } from '../src/games';
import { CARDS, COURSES, type Card, type School, enterSchool } from '../src/school';
import { questionsOf } from '../src/school/interview';
import { makeJob, planOf } from '../src/work/day';
import type { Job } from '../src/work/types';
import { checkLesson, checkStyle } from './rules';
import { solve } from './solve';

const packs: { pack: Pack; school: School }[] = [];
for (const c of CAREERS) {
  const got = c.id === 'support' ? null : await loadPack(c.id);
  if (got) packs.push(got);
}
const only = process.env.CAREER as CareerId | undefined;
// Whoever takes one road has to get a whole career.
const list = packs.filter((p) => !only || p.pack.id === only).flatMap((p) => p.pack.roads?.list.map((r) => onRoad(p, r.id)) ?? [p]);

describe('all careers together', () => {
  it('do not share a lesson name by accident', () => {
    const lessons = new Map(COURSES.flatMap((c) => c.lessons.map((l) => [l.id, l] as const)));
    const courses = new Map(COURSES.map((c) => [c.id, c]));
    for (const { pack } of packs)
      for (const c of pack.courses) {
        // The same course may stand in another stage somewhere else, but it has to be the same lessons.
        expect((courses.get(c.id) ?? c).lessons, `course ${c.id}`).toBe(c.lessons);
        courses.set(c.id, c);
        for (const l of c.lessons) {
          expect(lessons.get(l.id) ?? l, `lesson ${l.id}`).toBe(l);
          lessons.set(l.id, l);
        }
      }
  });
  it('do not ask the same question twice', () => {
    const seen = new Map<string, Card>(CARDS.map((c) => [c.id, c]));
    const twice = new Set<string>();
    for (const { school } of packs)
      for (const c of school.cards) {
        const old = seen.get(c.id);
        if (old && old.lesson !== c.lesson) twice.add(`"${c.question.q}" stands in ${old.lesson} and in ${c.lesson}`);
        seen.set(c.id, c);
      }
    expect([...twice]).toEqual([]);
  });
  it('do not share a job name by accident', () => {
    const jobs = new Map<string, Job>();
    for (const { pack } of packs)
      for (const j of jobsOf(pack)) {
        expect(jobs.get(j.id) ?? j, `job ${j.id}`).toBe(j);
        jobs.set(j.id, j);
      }
  });
});

describe.each(list.map((p) => [p.pack.id + (p.pack.road ? ` with ${p.pack.road}` : ''), p] as const))('%s', (_, { pack, school }) => {
  const id = pack.id;
  const jobs = jobsOf(pack);
  it('is big enough', () => {
    expect(pack.stages.length).toBe(6);
    expect(school.lessons.length, 'lessons').toBeGreaterThanOrEqual(55);
    expect(jobs.length, 'jobs by hand').toBeGreaterThanOrEqual(30);
    expect(pack.families.length, 'families').toBeGreaterThanOrEqual(5);
    expect(pack.decks.length, 'decks').toBeGreaterThanOrEqual(3);
    expect(pack.sheets.length, 'cheat sheets').toBeGreaterThanOrEqual(5);
    expect(pack.questions.length, 'questions').toBeGreaterThanOrEqual(8);
    expect(pack.areas.length, 'areas').toBeGreaterThanOrEqual(6);
    expect(pack.courses.map((c) => c.stage)).toEqual(pack.courses.map((c) => c.stage).sort());
    pack.stages.forEach((_, i) => expect(pack.courses.some((c) => c.stage === i), `stage ${i}`).toBe(true));
  });
  it('has lessons in good shape', () => {
    for (const c of pack.courses)
      for (const l of c.lessons)
        try {
          checkLesson(l);
          checkStyle(l, l.id);
        } catch (e) {
          throw new Error(`${l.id}: ${(e as Error).message}`);
        }
  });
  it('uses its own letters for its own jobs', () => {
    for (const j of jobs) expect(j.id, j.title).toMatch(new RegExp(`^(${PREFIX[id]}|sh|sq|gt)-`));
    for (const f of pack.families) expect(f.id).toMatch(new RegExp(`^${PREFIX[id]}-f-`));
    const ids = [...jobs.map((j) => j.id), ...pack.families.map((f) => f.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('has jobs that can be done, and done wrong', () => {
    const wrong: string[] = [];
    for (const j of jobs) {
      const s = solve(j);
      for (const p of s.problems) wrong.push(`${j.id}: ${p}`);
      if (s.score < 95) wrong.push(`${j.id}: the best way only gets ${s.score}`);
      if (s.worst > 55) wrong.push(`${j.id}: the worst way still gets ${s.worst}`);
      checkStyle(j, j.id);
      if (j.learn && !school.lesson.has(j.learn)) wrong.push(`${j.id}: no lesson ${j.learn}`);
    }
    expect(wrong).toEqual([]);
  });
  it('has links that lead somewhere', () => {
    const known = new Set([...jobs.map((j) => j.id), ...pack.families.map((f) => f.id)]);
    for (const l of school.lessons) if (l.then?.job && pack.courses.find((c) => c.lessons.includes(l))) expect(known.has(l.then.job) || l.then.job.startsWith('sh-') || l.then.job.startsWith('sq-') || l.then.job.startsWith('gt-'), `${l.id} to ${l.then.job}`).toBe(true);
    const games = new Set([...GAMES.map((g) => g.id), ...pack.decks.map((d) => `${id}:${d.id}`)]);
    for (const a of pack.areas) {
      for (const c of a.courses) expect(pack.courses.some((x) => x.id === c), `${a.id}: course ${c}`).toBe(true);
      for (const j of a.jobs) expect(known.has(j), `${a.id}: job ${j}`).toBe(true);
      if (a.game) expect(games.has(a.game[0]), `${a.id}: game ${a.game[0]}`).toBe(true);
    }
    expect(pack.areas.at(-1)!.id).toBe('job');
    for (const g of pack.games ?? []) expect(GAMES.some((x) => x.id === g), g).toBe(true);
    // Every own course counts somewhere, apart from the ones for later.
    for (const c of pack.courses) if (c.stage > 0 && c.stage < 5) expect(pack.areas.some((a) => a.courses.includes(c.id)), `course ${c.id} counts nowhere`).toBe(true);
  });
  it('has a first week with five days', () => {
    expect(pack.week.length).toBe(5);
    const seen = new Set<string>();
    pack.week.forEach((d, i) => {
      expect(d.jobs.length, d.title).toBeGreaterThanOrEqual(4);
      expect(d.jobs[0]![0]).toBe(0);
      expect(d.jobs.map((j) => j[0])).toEqual(d.jobs.map((j) => j[0]).sort((a, b) => a - b));
      for (const [, j] of d.jobs) {
        expect(seen.has(j.id), `${j.id} twice`).toBe(false);
        seen.add(j.id);
      }
      expect(planOf(pack, `${id}:1:${i}`)?.jobs.length).toBe(d.jobs.length);
    });
  });
  it('never runs out of work', () => {
    const wrong = new Set<string>();
    for (const f of pack.families) {
      const seen = new Set<string>();
      for (let seed = 0; seed < 150; seed++)
        for (const level of [1, 2, 3] as const) {
          const j = f.make(makeRng(seed * 7919 + level), level);
          const s = solve(j);
          for (const p of s.problems) wrong.add(`${f.id} (${seed}, ${level}): ${p}`);
          if (s.score < 95) wrong.add(`${f.id} (${seed}, ${level}): the best way only gets ${s.score}`);
          if (s.worst > 55) wrong.add(`${f.id} (${seed}, ${level}): the worst way still gets ${s.worst}`);
          if (j.learn && !school.lesson.has(j.learn)) wrong.add(`${f.id}: no lesson ${j.learn}`);
          seen.add(JSON.stringify(j));
          checkStyle(j, f.id);
        }
      if (seen.size < 60) wrong.add(`${f.id}: only ${seen.size} different ones`);
    }
    expect([...wrong].slice(0, 20)).toEqual([]);
    for (let w = 2; w < 60; w++)
      for (let d = 0; d < 5; d++) {
        const p = planOf(pack, `${id}:${w}:${d}`)!;
        expect(p.jobs.length).toBeGreaterThanOrEqual(5);
        expect(new Set(p.jobs.map((x) => x.job.id)).size).toBe(p.jobs.length);
      }
    expect(planOf(pack, `${id}:daily:2026-12-25`)!.jobs.length).toBe(4);
    const f = pack.families[0]!;
    expect(JSON.stringify(makeJob(f, 77, 2))).toBe(JSON.stringify(makeJob(f, 77, 2)));
  });
  it('has fair quick games', () => {
    for (const d of pack.decks) {
      expect(d.cards.length, d.id).toBeGreaterThanOrEqual(12);
      expect(new Set(d.cards.map((c) => c.show)).size, `${d.id}: double`).toBe(d.cards.length);
      for (const c of d.cards) {
        checkStyle(c, d.id);
        if (d.fixed) expect(d.fixed, c.show).toContain(c.right);
        else {
          const others = (c.others ?? d.cards.map((x) => x.right)).filter((x) => x !== c.right);
          expect(new Set(others).size, `${d.id}: ${c.show}`).toBeGreaterThanOrEqual(2);
          if (c.others) expect(c.others, c.show).not.toContain(c.right);
        }
      }
    }
  });
  it('can be finished, and then somebody should call you', () => {
    enterSchool(school);
    const p = blank();
    p.career = id;
    expect(readiness(scores(p, pack))).toBe(0);
    for (const l of school.lessons) p.lessons[l.id] = { stars: 3, times: 1, day: 1 };
    for (const c of pack.courses) p.tests[c.id] = { best: 100, passed: true, times: 1, day: 1 };
    for (const c of school.cards) p.cards[c.id] = { box: 5, due: 999999, right: 5, wrong: 0 };
    for (const j of jobs) p.jobs[j.id] = { stars: 5, times: 3 };
    for (const f of pack.families) p.jobs[f.id] = { stars: 5, times: 5 };
    for (const a of pack.areas) if (a.game) p.games[a.game[0]] = { best: 9999, times: 1 };
    for (const q of questionsOf(pack)) p.interview[q.id] = 'got';
    for (const s of ['upset', 'cause', 'mistake', 'taught']) p.stories[s] = { s: 'x'.repeat(20), t: 'x'.repeat(20), a: 'x'.repeat(20), r: 'x'.repeat(20) };
    p.signed[id] = 1;
    for (const s of scores(p, pack)) expect(s.total, s.area.id).toBeCloseTo(1, 5);
    expect(areasOf(pack).length).toBe(pack.areas.length);
    const lines = pack.resume(p, 60);
    expect(lines.length).toBeGreaterThanOrEqual(3);
    for (const l of lines) expect(l).toMatch(/^[A-Z]/);
    expect(pack.resume(blank(), 0)).toEqual([]);
    const qs = questionsOf(pack);
    expect(qs.length).toBeGreaterThanOrEqual(25);
    expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
  });
  it('keeps to the house style', () => {
    checkStyle({ ...pack, courses: [], families: [] }, id);
    for (const c of pack.courses) expect(c.color).toMatch(/^#[0-9a-f]{6}$/);
    expect(pack.ranks[0]!.at).toBe(0);
    expect(pack.ranks.map((r) => r.at)).toEqual(pack.ranks.map((r) => r.at).sort((a, b) => a - b));
  });
});
