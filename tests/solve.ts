import { DBS, database } from '../src/work/db';
import { type Call, judge, newCall, perfect, talk } from '../src/work/call';
import { APPS, BUGS } from '../src/work/bugs';
import { playNet } from '../src/ui/work/Term';
import { act, newSheet, where } from '../src/work/sheet';
import { git, save } from '../src/work/git';
import { buildNet } from '../src/work/net';
import { type Slot, bestPath, conflicts, entryOk, freeSlots, huntKey, scoreAlert, scoreBugs, scoreCases, scoreChart, scoreEncode, scoreHunt, scoreInbox, scoreMatch, scoreSetup, scoreStory, scoreWrite } from '../src/work/score';
import { ask, sameAnswer } from '../src/work/sql';
import { can, newRig, press } from '../src/work/rig';
import { RIGS } from '../src/work/rigs';
import type { Job } from '../src/work/types';
import { newBoard, scoreBoard, solvedBoard } from '../src/work/board';
import { bestPlan, clashes, critical, endOf, scorePlan } from '../src/work/plan';
import { bestShop, scoreShop, wants } from '../src/work/shop';

export interface Solved {
  /** What the best possible player gets. */
  score: number;
  /** What somebody gets who does the worst or nothing. */
  worst: number;
  problems: string[];
}

/** Plays a job in the best way and in a bad way, and looks for things that cannot work. */
export function solve(job: Job): Solved {
  const problems: string[] = [];
  const bad = (x: string) => void problems.push(x);
  const need = (ok: boolean, x: string) => void (ok || bad(x));
  need(job.title.length > 0 && job.title.length <= 48, `title "${job.title}"`);
  need(job.brief.length > 0, 'no brief');
  need(job.minutes >= 2 && job.minutes <= 40, `minutes ${job.minutes}`);
  switch (job.kind) {
    case 'call': {
      let c: Call = newCall(job);
      for (const a of perfect(job)) {
        const n = talk(job, c, a, 'Firm');
        if (n === c) bad(`nothing happens: ${JSON.stringify(a)}`);
        c = n;
      }
      const o = judge(job, c);
      if (o.fatal) bad(`fatal on the best way: ${o.fatal}`);
      if (c.step !== 'over') bad(`ends in ${c.step}`);
      need(job.impostor || job.fixes.filter((f) => f.ok).length === 1, 'one right solution');
      need(!job.impostor || !job.fixes.some((f) => f.ok), 'an impostor gets nothing');
      need(new Set(job.fixes.map((f) => f.do)).size === job.fixes.length, 'double solutions');
      need(new Set(job.asks.map((f) => f.q)).size === job.asks.length, 'double questions');
      need(new Set(job.notes.map((f) => f[0])).size === job.notes.length, 'double notes');
      need(new Set(job.code).size === job.code.length, 'double codes');
      need(job.notes.some((n) => n[1]) && job.notes.some((n) => !n[1]), 'notes need both kinds');
      need(job.impostor || job.close.length >= 3, 'three goodbyes');
      need(job.impostor || job.say.some((s) => s[1] > 0), 'something kind to say');
      need(!job.asks.some((a) => a.no && a.need), 'needed and useless at once');
      // The worst way: rude, and the wrong thing.
      let w = newCall(job);
      w = talk(job, w, { t: 'open', i: 1 }, 'Firm');
      job.say.forEach((s, i) => s[1] < 0 && (w = talk(job, w, { t: 'say', i }, 'Firm')));
      const wrong = job.fixes.findIndex((f) => !f.ok);
      if (w.step === 'talk') w = talk(job, w, { t: 'fix', i: wrong }, 'Firm');
      if (w.step === 'talk') w = talk(job, w, { t: 'refuse' }, 'Firm');
      if (w.step === 'wrap') w = talk(job, w, { t: 'wrap', code: job.code[1] ?? '', notes: [job.notes.findIndex((n) => !n[1])] }, 'Firm');
      return { score: o.score, worst: judge(job, w).score, problems };
    }
    case 'write': {
      need(job.slots.length >= 2, 'too short');
      for (const s of job.slots) {
        need(s.options.length >= 3, `${s.ask}: three options`);
        need(s.options[0]![1] === 1 && s.options.slice(1).every((o) => o[1] < 0.95), `${s.ask}: the first one has to be the best`);
        need(new Set(s.options.map((o) => o[0])).size === s.options.length, `${s.ask}: double`);
      }
      return { score: scoreWrite(job, job.slots.map(() => 0)).score, worst: scoreWrite(job, job.slots.map((s) => s.options.length - 1)).score, problems };
    }
    case 'story': {
      const seen = new Set<string>();
      const walk = (id: string, depth: number) => {
        const n = job.nodes[id];
        if (!n) return bad(`no scene ${id}`);
        if (depth > 20) return bad('goes round in circles');
        seen.add(id);
        if (n.options.length && !n.options.some((o) => o.good >= 0.8)) bad(`${id}: no good option`);
        if (n.options.length === 1) bad(`${id}: only one option`);
        for (const o of n.options) if (o.to && !seen.has(o.to)) walk(o.to, depth + 1);
      };
      walk(job.start, 0);
      for (const id of Object.keys(job.nodes)) need(seen.has(id), `nobody gets to ${id}`);
      const path = bestPath(job);
      const worst: number[] = [];
      let at: string | undefined = job.start;
      while (at && worst.length < 20) {
        const options: { good: number; to?: string }[] = job.nodes[at]!.options;
        const i = options.reduce((m, o, k) => (o.good < options[m]!.good ? k : m), 0);
        worst.push(i);
        at = options[i]?.to;
      }
      return { score: scoreStory(job, path).score, worst: scoreStory(job, worst).score, problems };
    }
    case 'sheet': {
      let s = newSheet(job.cols, job.rows);
      job.goals.forEach((g, i) => {
        if (g.done(s)) bad(`goal ${i + 1} is done before anybody did it: ${g.text}`);
        for (const a of g.solve) {
          // Every cell has to be there, so that somebody can tap it.
          for (const x of a[0] === 'set' ? [a[1]] : a[0] === 'fill' ? [a[1], a[2]] : []) {
            const [col, row] = where(x);
            need(col < s.cols && row < s.rows, `goal ${i + 1}: ${x} is outside of the sheet`);
          }
          s = act(s, a);
        }
        if (!g.done(s)) bad(`goal ${i + 1} is not reached: ${g.text}`);
      });
      job.goals.forEach((g, i) => need(g.done(s), `goal ${i + 1} is broken again at the end`));
      return { score: 100, worst: 0, problems };
    }
    case 'setup': {
      const rig = RIGS[job.rig];
      let s = newRig(rig, job.start);
      need(!job.goals[0]!.done(s.kept), 'the first step is done before anybody did it');
      const after: number[] = [];
      const reached = () => {
        const n = job.goals.findIndex((g) => !g.done(s.kept));
        return n < 0 ? job.goals.length : n;
      };
      for (const a of job.solution) {
        need(can(rig, s, a), `cannot do "${a}" on the page ${s.page}`);
        s = press(rig, s, a);
        need(!s.bad, `"${a}": ${s.say ?? s.fatal}`);
        after.push(reached());
      }
      need(reached() === job.goals.length, `ends after ${reached()} of ${job.goals.length} steps: ${job.goals[reached()]?.text}`);
      need(after.every((n, i) => !i || n >= after[i - 1]!), 'a step that was done gets lost on the way');
      for (const g of job.goals) need(g.hint.length > 5, `${g.text}: hint`);
      need(new Set(job.goals.map((g) => g.text)).size === job.goals.length, 'double steps');
      return { score: scoreSetup(job.goals.length, 0, 0, s.slips, job.goals.length).score, worst: scoreSetup(job.goals.length, 0, job.goals.length, 9, 0).score, problems };
    }
    case 'encode': {
      for (const [i, r] of job.records.entries()) {
        need(!!r.paper || !!r.voice, `record ${i} has nothing to read`);
        for (const f of job.form) {
          const is = r.is[f.id];
          need(is !== undefined, `record ${i}: ${f.id} is missing`);
          if (f.type === 'pick' && is !== '?') need(!!f.options?.includes(is!), `record ${i}: ${f.id} "${is}" cannot be chosen`);
          // Whatever has to be typed has to be readable somewhere.
          if (is && is !== '?' && r.paper && f.type !== 'pick' && !job.rules?.length) need(JSON.stringify(r.paper).toLowerCase().includes(is.toLowerCase()), `record ${i}: "${is}" does not stand on the paper`);
        }
      }
      const full = job.records.map((r) => ({ values: Object.fromEntries(Object.entries(r.is).filter(([, v]) => v !== '?')), flags: Object.entries(r.is).filter(([, v]) => v === '?').map(([k]) => k) }));
      return { score: scoreEncode(job, full).score, worst: scoreEncode(job, []).score, problems };
    }
    case 'inbox': {
      for (const m of job.mails) {
        need(job.acts.includes(m.act), `${m.subject}: no key "${m.act}"`);
        for (const a of [...(m.also ?? []), ...(m.fatal ?? [])]) need(job.acts.includes(a), `${m.subject}: no key "${a}"`);
      }
      need(new Set(job.mails.map((m) => m.subject)).size === job.mails.length, 'double subjects');
      return { score: scoreInbox(job, job.mails.map((m) => m.act)).score, worst: scoreInbox(job, job.mails.map((m) => job.acts.find((a) => a !== m.act && !m.also?.includes(a))!)).score, problems };
    }
    case 'calendar': {
      const placed: { slot: Slot; len: number; title: string }[] = [];
      job.asks.forEach((a, k) => {
        const free = freeSlots(job, k, placed);
        if (!free.length) return bad(`${a.title}: no time left`);
        need(!conflicts(job, a, free[0]!, placed).length, 'free but not free');
        placed.push({ slot: free[0]!, len: a.len, title: a.title });
        const all = job.days.length * ((job.to - job.from) / 30);
        need(free.length < all * 0.6, `${a.title}: nearly every time works`);
      });
      return { score: 100, worst: 0, problems };
    }
    case 'count':
      for (const a of job.asks) {
        need(Number.isFinite(a.is), `${a.q}: no number`);
        need(a.hint.length > 3 && a.why.length > 3, `${a.q}: hint and reason`);
      }
      return { score: 100, worst: 0, problems };
    case 'hunt': {
      const keys = job.wrong.map((w) => huntKey(w.at));
      for (const w of job.wrong) {
        if (job.lines) need(typeof w.at === 'number' && !!job.lines[w.at], `line ${w.at}`);
        else if (typeof w.at === 'number') need(!!job.table?.rows[w.at], `row ${w.at}`);
        else need(job.table?.rows[w.at[0]]?.[w.at[1]] !== undefined, `cell ${w.at}`);
      }
      need(new Set(job.wrong.map((w) => typeof w.at)).size === 1, 'rows and cells mixed');
      return { score: scoreHunt(job, keys).score, worst: scoreHunt(job, []).score, problems };
    }
    case 'match': {
      const ids = [...job.left.rows, ...job.right.rows].map((r) => r[0]);
      need(new Set(ids).size === ids.length, 'double ids');
      const used = [...job.pairs.flat(), ...Object.keys(job.rest)];
      need([...used].sort().join() === [...ids].sort().join(), `every line needs a partner or a reason: ${ids.filter((i) => !used.includes(i))}`);
      for (const [l, r] of job.pairs) need(job.left.rows.some((x) => x[0] === l) && job.right.rows.some((x) => x[0] === r), `pair ${l} ${r}`);
      for (const x of Object.values(job.rest)) need(job.reasons.includes(x), `reason ${x}`);
      return { score: scoreMatch(job, 0, [], 0, false).score, worst: scoreMatch(job, 9, Object.keys(job.rest), 3, true).score, problems };
    }
    case 'journal':
      for (const p of job.papers) {
        const sum = (s: [string, number][]) => s.reduce((t, x) => t + x[1], 0);
        need(Math.abs(sum(p.dr) - sum(p.cr)) < 0.005, `${p.paper.head}: ${sum(p.dr)} and ${sum(p.cr)}`);
        for (const [a, n] of [...p.dr, ...p.cr]) {
          need(job.accounts.includes(a), `${p.paper.head}: no account ${a}`);
          need(n > 0, `${a}: ${n}`);
        }
        need(p.dr.length <= 4 && p.cr.length <= 4, 'more than four lines');
        need(entryOk(p, p.dr, p.cr), 'entry');
      }
      need(new Set(job.accounts).size === job.accounts.length, 'double accounts');
      return { score: 100, worst: 0, problems };
    case 'code':
      need(job.goals.length > 0, 'no goals');
      for (const f of Object.keys(job.solution)) need(job.files.some((x) => x.name === f && !x.lock), `solution for ${f}`);
      return { score: 100, worst: 0, problems };
    case 'blank': {
      const marks = [...job.code.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1]));
      need(marks.join() === job.gaps.map((_, i) => i + 1).join(), `gaps ${marks} for ${job.gaps.length}`);
      for (const g of job.gaps) {
        need(!!g.options !== !!g.accept, 'options or words');
        need(g.hint.length > 2, 'hint');
        if (g.options) {
          need(g.options.length >= 3, `${g.hint}: three options`);
          need(g.options[0]![1] === 1, `${g.hint}: the first one is right`);
          need(new Set(g.options.map((o) => o[0])).size === g.options.length, `${g.hint}: double`);
        }
      }
      need(job.runs.length > 0, 'nothing to run');
      for (const r of job.runs) need(r.gaps.length > 0 && r.gaps.every((x) => x >= 1 && x <= job.gaps.length), `run ${r.ask}`);
      const used = new Set(job.runs.flatMap((r) => r.gaps));
      job.gaps.forEach((_, i) => need(used.has(i + 1), `gap ${i + 1} changes nothing`));
      return { score: 100, worst: 0, problems };
    }
    case 'git': {
      let r = job.repo();
      const typed: string[] = [];
      if (job.goals[0]!.done(r, typed)) bad('done before it began');
      for (const line of job.solution) {
        const m = /^edit (\S+)\n([^]*)$/.exec(line);
        if (m) r = save(r, m[1]!, m[2]!);
        else {
          typed.push(line);
          const x = git(r, line);
          if (x.out.some((o) => /^(fatal|error)/.test(o)) && !/may fail/.test(line)) bad(`${line}: ${x.out.join(' ')}`);
          r = x.repo;
        }
      }
      job.goals.forEach((g, i) => need(g.done(r, typed), `goal ${i + 1} is not reached: ${g.text}`));
      return { score: 100, worst: 0, problems };
    }
    case 'sql': {
      const db = database(job.db);
      need(job.db in DBS, 'database');
      for (const g of job.goals) {
        const a = ask(db, g.answer);
        need(!a.error, `${g.text}: ${a.error}`);
        need(a.rows.length > 0, `${g.text}: nothing comes back`);
        need(!sameAnswer(a, ask(db, 'SELECT 1')), 'trivial');
      }
      return { score: 100, worst: 0, problems };
    }
    case 'chart':
      for (const s of job.series) need(s.values.length === job.x.length, `${s.name}: ${s.values.length} values for ${job.x.length}`);
      need(job.says[0]![1] === 1 && job.says.slice(1).every((x) => x[1] < 0.95) && job.says.length >= 3, 'headlines');
      need(!job.right.includes('stack') || job.series.length > 1, 'stack needs more than one');
      need(!job.right.includes('scatter') || job.series.length === 2, 'dots need two');
      return { score: scoreChart(job, job.right[0]!, 0, 0).score, worst: scoreChart(job, (['pie', 'line', 'bar'] as const).find((k) => !job.right.includes(k))!, job.says.length - 1, 1).score, problems };
    case 'bugs': {
      const known = BUGS[job.app];
      need(!!APPS[job.app], 'app');
      for (const b of job.bugs) need(known.some((k) => k.id === b), `no bug ${b} in ${job.app}`);
      return { score: scoreBugs(job, job.bugs.map((b) => ({ bug: b, severity: known.find((k) => k.id === b)!.severity, text: b }))).score, worst: scoreBugs(job, []).score, problems };
    }
    case 'cases': {
      const best = Object.keys(job.need).map((c) => job.options.findIndex((o) => o[1] === c));
      best.forEach((i, k) => need(i >= 0, `nothing covers ${Object.keys(job.need)[k]}`));
      need(job.max >= best.length, `${job.max} are not enough for ${best.length}`);
      for (const o of job.options) need(o[1] in job.need || o[1] === '', `${o[0]} covers ${o[1]}`);
      need(job.options.length > best.length + 1, 'too few to choose from');
      return { score: scoreCases(job, best).score, worst: scoreCases(job, []).score, problems };
    }
    case 'alert': {
      const wanted = job.acts.map((a, i) => (a[1] ? i : -1)).filter((i) => i >= 0);
      need(wanted.length > 0 && wanted.length < job.acts.length, 'right and wrong acts');
      need((job.verdict === 'true') === !!job.severity, 'severity only for real ones');
      need(job.clues.some((c) => c.key), 'one clue has to matter');
      const o = scoreAlert(job, job.verdict, job.severity ?? null, wanted, job.clues.map((_, i) => i));
      return { score: o.score, worst: scoreAlert(job, job.verdict === 'true' ? 'false' : 'true', null, job.acts.map((_, i) => i).filter((i) => !wanted.includes(i)), []).score, problems };
    }
    case 'logs':
      need(job.rows.length >= 8, 'too few lines');
      for (const r of job.rows) for (const f of Object.keys(r)) need(f === 'time' || job.fields.includes(f), `field ${f}`);
      for (const g of job.goals) need(g.is.length > 0 && g.is.every((x) => x.length > 0), `${g.text}: no answer`);
      return { score: 100, worst: 0, problems };
    case 'net': {
      const start = buildNet(job.lab);
      const firstDoing = job.goals.find((g) => g.done);
      if (firstDoing?.done!(start, [])) bad(`done before it began: ${firstDoing.text}`);
      const { net, typed, errors } = playNet(job);
      problems.push(...errors);
      job.goals.forEach((g, i) => need(!!g.is?.length || !!g.done?.(net, typed), `goal ${i + 1} is not reached: ${g.text}`));
      return { score: 100, worst: 0, problems };
    }
    case 'plan': {
      const ids = job.tasks.map((t) => t.id);
      need(new Set(ids).size === ids.length && new Set(job.tasks.map((t) => t.name)).size === ids.length, 'double tasks');
      for (const t of job.tasks) for (const x of t.needs ?? []) need(ids.includes(x) && x !== t.id, `${t.name} needs ${x}`);
      need(job.deadline < job.days.length, 'the deadline is not in the calendar');
      need(job.tasks.filter((t) => t.at === undefined).length >= 3, 'too few bars');
      const best = bestPlan(job);
      if (!best) return bad('no plan works at all'), { score: 0, worst: 0, problems };
      need(!clashes(job, best).length, `the best plan does not hold: ${clashes(job, best)[0]?.text}`);
      need(endOf(job, best) - 1 <= job.deadline, `the earliest end is ${job.days[endOf(job, best) - 1]}, the deadline is ${job.days[job.deadline]}`);
      need(critical(job).length > 0, 'nothing is critical');
      // Everything on the first day must not be a plan.
      need(clashes(job, Object.fromEntries(ids.map((x) => [x, 0]))).length > 0, 'any order works');
      for (const q of job.then ?? []) {
        need(q.options.length >= 3 && q.options[0]![1] === 1 && q.options.slice(1).every((o) => o[1] < 0.95), `${q.q}: the first answer has to be the best`);
        need(new Set(q.options.map((o) => o[0])).size === q.options.length, `${q.q}: double`);
      }
      return { score: scorePlan(job, best, 0, false, (job.then ?? []).map(() => 0)).score, worst: scorePlan(job, best, 9, true, (job.then ?? []).map((q) => q.options.length - 1)).score, problems };
    }
    case 'board': {
      const cols = job.cols.map((c) => c.id);
      const ids = job.cards.map((c) => c.id);
      need(new Set(ids).size === ids.length && new Set(job.cards.map((c) => c.text)).size === ids.length, 'double cards');
      need(!!job.is !== !!job.fill, 'one right place, or a limit');
      for (const c of job.cards) {
        need(cols.includes(c.col), `${c.text}: no column ${c.col}`);
        for (const x of c.needs ?? []) need(ids.includes(x), `${c.text} needs ${x}`);
        if (job.fill) need((c.size ?? 0) > 0 && (c.worth ?? 0) >= 0, `${c.text}: size and worth`);
      }
      for (const [c, col] of Object.entries(job.is ?? {})) need(ids.includes(c) && cols.includes(col), `${c} in ${col}`);
      if (job.is) {
        need(ids.every((x) => job.is![x]), 'every card needs a place');
        need(job.cards.filter((c) => job.is![c.id] !== c.col).length >= 3, 'hardly anything to move');
        for (const c of job.cols) if (c.max) need(ids.filter((x) => job.is![x] === c.id).length <= c.max, `${c.name}: too many`);
      } else {
        need(job.cards.reduce((s, c) => s + c.size!, 0) > job.fill!.limit * 1.15, 'everything fits, so nobody has to choose');
        need(job.cards.length <= 14, 'too many cards');
      }
      return { score: scoreBoard(job, solvedBoard(job)).score, worst: scoreBoard(job, newBoard(job)).score, problems };
    }
    case 'shop': {
      const best = bestShop(job);
      const profit = best.reduce((s, d) => s + d.profit, 0);
      need(best.length === job.days.length, 'broke even on the best way');
      need(profit > job.fixed, `only ${profit} to earn`);
      need(job.price[0] < job.usual && job.usual < job.price[1], 'the usual price is not in the middle');
      need(best.some((d) => d.make > 0 && d.make < job.make[0]), 'as many as possible is always right');
      need(new Set(best.map((d) => d.make)).size > 1, 'every day is the same');
      need(best.every((d) => d.price > job.price[0] && d.price < job.price[1]), `the best price is at the edge: ${best.map((d) => d.price)}`);
      need(job.days.every((_, i) => wants(job, i, job.usual, []) > 0), 'a day without anybody');
      return { score: scoreShop(job, best).score, worst: scoreShop(job, []).score, problems };
    }
    case 'chain': {
      const parts = job.parts.map(solve);
      parts.forEach((p, i) => problems.push(...p.problems.map((x) => `part ${i + 1}: ${x}`)));
      need(new Set(job.parts.map((p) => p.id)).size === job.parts.length, 'double ids');
      return { score: Math.min(...parts.map((p) => p.score)), worst: Math.max(...parts.map((p) => p.worst)), problems };
    }
  }
}
