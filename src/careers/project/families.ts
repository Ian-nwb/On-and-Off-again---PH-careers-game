import type { Rng } from '../../game/engine/rng';
import { bestPlan, endOf } from '../../work/plan';
import { freeSlots } from '../../work/score';
import type { BoardJob, CalendarJob, Card, Choice, CountJob, EncodeJob, HuntJob, InboxJob, PlanJob, PlanTask, WriteJob } from '../../work/types';
import { filipino, some } from '../shared/names';
import type { Family } from '../types';

type Level = 1 | 2 | 3;
const h = (x: number) => x * 60;
const n0 = (n: number) => n.toLocaleString('en-US');
const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const boss = (r: Rng) => r.pick(['monching', 'issa', 'issa', 'paeng'] as const);
const done = (r: Rng) => r.pick(['Good. Next scene.', 'That holds. I have shaken it.', 'Clean. I could show that to Sir Paeng without blushing.', 'Fine work. And nobody had to shout.', 'You see it now without counting, don\'t you?', 'Printed, hung up, coffee on it. So it is official.']);
const CLIENTS = ['the clinic', 'Suki Stores', 'Berto Hardware', 'the resort in Palawan', 'San Roque School', 'the egg farm', 'Mabuhay Printing', 'the dive shop'];

/* ------------------------------------------------------------ timelines */

interface Script {
  title: string;
  brief: string;
  tasks: [id: string, name: string, days: [number, number], who: string, needs?: string[]][];
}
const SCRIPTS: Script[] = [
  {
    title: 'A small shop opens',
    brief: 'has rented a corner shop and wants to open.',
    tasks: [['clean', 'Clear and clean', [1, 2], 'Boyet'], ['power', 'Sockets and lamps', [1, 3], 'Lito', ['clean']], ['paint', 'Paint', [1, 2], 'Painter', ['power']], ['shelf', 'Shelves', [1, 2], 'Boyet', ['paint']], ['sign', 'Sign above the door', [2, 4], 'Aya'], ['stock', 'Put in the goods', [1, 2], 'Boyet', ['shelf']], ['open', 'Test day with friends', [1, 1], 'Everybody', ['stock', 'sign']]],
  },
  {
    title: 'A new website',
    brief: 'needs a new website, with a form and photos.',
    tasks: [['talk', 'Interview the client', [1, 1], 'Enzo'], ['draw', 'Design', [2, 3], 'Aya', ['talk']], ['text', 'Texts and photos', [2, 4], 'Client', ['talk']], ['build', 'Build the pages', [2, 4], 'Migs', ['draw']], ['form', 'Order form', [1, 2], 'Migs', ['draw']], ['test', 'Test on phones', [1, 2], 'Vangie', ['build', 'form', 'text']], ['live', 'Go online', [1, 1], 'Migs', ['test']]],
  },
  {
    title: 'An office moves',
    brief: 'moves to another street, with eleven desks and one aquarium.',
    tasks: [['plan', 'Measure the rooms', [1, 1], 'Issa'], ['net', 'Internet and cables', [2, 4], 'Lito', ['plan']], ['pack', 'Pack the boxes', [1, 3], 'Team'], ['desk', 'Order the desks', [1, 2], 'Issa', ['plan']], ['truck', 'Moving day', [1, 1], 'Boyet', ['pack', 'net', 'desk']], ['set', 'Connect the PCs', [1, 2], 'Lito', ['truck']], ['fish', 'Bring the aquarium', [1, 1], 'Boyet', ['truck']]],
  },
  {
    title: 'A festival in the yard',
    brief: 'celebrates its birthday, with a stage and 300 guests.',
    tasks: [['permit', 'Permit', [2, 4], 'Gigi'], ['stage', 'Build the stage', [1, 2], 'Boyet', ['permit']], ['sound', 'Sound and light', [1, 2], 'Lito', ['stage']], ['food', 'Order the food', [1, 3], 'Issa'], ['invite', 'Invitations', [1, 2], 'Aya', ['permit']], ['show', 'Rehearsal', [1, 1], 'Band', ['sound']], ['set', 'Tables and tents', [1, 2], 'Boyet', ['permit']]],
  },
  {
    title: 'New cash desks',
    brief: 'gets new cash desks, in the middle of the week, with customers.',
    tasks: [['list', 'Export the prices', [1, 1], 'Kat'], ['box', 'Unpack and connect', [1, 2], 'Lito'], ['load', 'Load the prices', [1, 2], 'Kat', ['list', 'box']], ['train', 'Train the cashiers', [1, 3], 'Tin', ['box']], ['test', 'Sell a hundred fake mangoes', [1, 1], 'Vangie', ['load']], ['print', 'New receipt paper', [1, 2], 'Boyet'], ['go', 'Switch over', [1, 1], 'Lito', ['test', 'train', 'print']]],
  },
];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const timeline = (r: Rng, level: Level): PlanJob => {
  const s = r.pick(SCRIPTS);
  const client = r.pick(CLIENTS);
  const from = r.int(1, 12);
  const tasks: PlanTask[] = s.tasks.map(([id, name, [a, b], who, needs]) => ({ id, name, len: r.int(a, b), who, ...(needs ? { needs } : {}) }));
  if (level > 1) {
    const t = r.pick(tasks.filter((x) => !x.needs));
    t.from = [r.int(1, 2), r.pick(['Not before that, the key comes that morning.', 'Until then the person is on another floor.', 'The material comes on that day.'])];
  }
  const days = Array.from({ length: 15 }, (_, i) => `${DAYS[i % 5]} ${from + i + Math.floor(i / 5) * 2}`);
  const base: PlanJob = { kind: 'plan', id: 'pm-f', title: s.title, who: r.pick(['monching', 'issa']), brief: '', minutes: 8 + level * 2, level, learn: 'pm-depend', days, deadline: days.length - 1, tasks };
  if (level > 2) {
    // Somebody is away for a day, but only if a plan is still possible.
    const t = r.pick(tasks);
    base.off = [{ who: t.who!, day: r.int(2, 6), why: `${t.who} is not here on that day.` }];
  }
  const best = bestPlan(base)!;
  const end = endOf(base, best);
  const air = level === 1 ? 2 : level === 2 ? 1 : 0;
  const shown = days.slice(0, Math.min(days.length, end + air + 1));
  const deadline = Math.min(shown.length - 1, end - 1 + air);
  return {
    ...base,
    days: shown,
    deadline,
    brief: `${client[0]!.toUpperCase()}${client.slice(1)} ${s.brief} Finished on ${shown[deadline]}, that has been promised. Put the bars where they belong. ${r.pick(['And look who is planned twice.', 'What can happen side by side?', 'First the ones that others wait for.'])}`,
    after: done(r),
  };
};

/* --------------------------------------------------------------- sprints */

const POOL: [text: string, tag: string][] = [
  ['Pay with a QR code', 'payments'],
  ['Order again with one tap', 'orders'],
  ['Hide dishes with shrimp', 'menu'],
  ['See when lunch arrives', 'orders'],
  ['Change the address after ordering', 'orders'],
  ['Discount code', 'payments'],
  ['Photos load faster', 'menu'],
  ['Reminder at 10:30', 'messages'],
  ['Rate the driver', 'feedback'],
  ['Dark mode', 'looks'],
  ['Share a menu with colleagues', 'messages'],
  ['Order for a group', 'orders'],
  ['Receipt by mail', 'payments'],
  ['Search ignores typos', 'menu'],
  ['Language: Cebuano', 'looks'],
  ['Save a favourite', 'menu'],
];
const sprint = (r: Rng, level: Level): BoardJob => {
  const limit = r.pick([14, 16, 18, 20, 22]);
  const count = 6 + level;
  for (let turn = 0; ; turn++) {
    const cards: Card[] = some(r, POOL, count).map(([text, tag], i) => {
      const size = r.pick([1, 2, 2, 3, 3, 5, 5, 8]);
      return { id: `c${i}`, text, tag, col: 'log', size, worth: Math.max(1, Math.round(size * r.pick([0.6, 0.9, 1.2, 1.6, 2.2, 3]) + r.int(0, 2))) };
    });
    if (level > 1) cards[1] = { ...cards[1]!, needs: [cards[0]!.id], worth: cards[1]!.worth! + 4 };
    if (level > 2) cards[2] = { ...cards[2]!, must: true, why: 'That was promised to a client, in writing.' };
    if (cards.reduce((s, c) => s + c.size!, 0) <= limit * 1.3 && turn < 40) continue;
    return {
      kind: 'board',
      id: 'pm-f',
      title: `What fits into sprint ${r.int(15, 48)}?`,
      who: r.pick(['carla', 'issa']),
      brief: r.pick([`The team finishes about ${limit} points in two weeks. Choose what brings the most.`, `${limit} points, not one more. I have tried 30 once. It was a sad Friday.`, `Everything is important, says everybody. ${limit} points fit. So what is really important?`]),
      minutes: 5 + level,
      level,
      learn: 'pm-sprint',
      cols: [{ id: 'log', name: 'Backlog' }, { id: 'sprint', name: 'This sprint' }],
      fill: { into: 'sprint', limit, unit: ['point', 'points'], worth: 'value' },
      rules: [`At most ${limit} points`, ...(level > 2 ? [`"${cards[2]!.text}" has been promised to a client in writing`] : [])],
      cards,
      after: done(r),
    };
  }
};

/* ------------------------------------------------------------- stand-ups */

const WORK = ['Floor plan', 'Price list', 'Invitation', 'Cable list', 'Menu', 'Contract', 'Sign', 'Photos', 'Test run', 'Delivery', 'Permit papers', 'Training plan', 'Inventory', 'Safety check'];
const SAID: Record<string, string[]> = {
  todo: ['I have not begun with "{x}" yet, that is for tomorrow.', '"{x}"? Not touched. First I finish the other thing.'],
  doing: ['I am working on "{x}" right now, about half of it is there.', '"{x}" is on my desk, open. I will go on with it after this.'],
  stuck: ['With "{x}" I cannot go on. I need a signature, and nobody picks up.', '"{x}" stands still. The file that I need is with the client.'],
  check: ['"{x}" is ready from my side. Could somebody please look at it?', 'I have finished "{x}", but nobody has checked it yet.'],
  done: ['"{x}" is finished, Issa has checked it, it is with the client.', '"{x}": checked, sent, thank you, bye.'],
};
const standup = (r: Rng, level: Level): BoardJob => {
  const cols = [{ id: 'todo', name: 'To do' }, { id: 'doing', name: 'Doing' }, { id: 'stuck', name: 'Stuck' }, { id: 'check', name: 'Checking' }, { id: 'done', name: 'Done' }];
  const work = some(r, WORK, 4 + level);
  const people = some(r, ['Lito', 'Aya', 'Boyet', 'Gigi', 'Enzo', 'Vangie', 'Marge', 'Nico'], work.length);
  const is: Record<string, string> = {};
  const cards: Card[] = [];
  const heard: [string, string][] = [];
  work.forEach((x, i) => {
    const to = i < 2 ? ['done', 'stuck'][i]! : r.pick(cols).id;
    const from = r.pick(cols.filter((c) => c.id !== to && c.id !== 'done')).id;
    // One card in five already hangs where it should.
    cards.push({ id: `w${i}`, text: x, who: people[i]!, col: i > 2 && r.next() < 0.2 ? to : from, why: `${people[i]} said it at the stand-up.` });
    is[`w${i}`] = to;
    heard.push([people[i]!, r.pick(SAID[to]!).replace('{x}', x)]);
  });
  return {
    kind: 'board',
    id: 'pm-f',
    title: 'After the stand-up',
    who: 'issa',
    brief: r.pick(['Everybody has run off again. The board shows the day before yesterday. Move the cards.', 'Fifteen minutes, and I have only written down what they said. You move the cards.', 'Please be strict. "Nearly done" is not a column.']),
    minutes: 4 + level,
    level,
    learn: 'pm-kanban',
    heard: r.shuffle(heard),
    rules: ['Checking: finished, but nobody has looked at it', 'Stuck: cannot go on without help'],
    cols,
    cards,
    is,
    after: done(r),
  };
};

/* --------------------------------------------------------------- numbers */

const numbers = (r: Rng, level: Level): CountJob => {
  const kind = r.int(0, 4);
  const base = { kind: 'count' as const, id: 'pm-f', who: boss(r), minutes: 4 + level, level, after: done(r) };
  if (kind === 0) {
    const rows = some(r, ['Cables', 'Paint', 'Texts', 'Training', 'Testing', 'Permit', 'Design', 'Packing'], 1 + level).map((name) => {
      const best = r.int(1, 5);
      const is = best + r.int(1, 4);
      const normal = r.int(best, is);
      const worst = is * 6 - best - 4 * normal;
      return { name, best, normal, worst: Math.max(normal, worst), is: round((best + 4 * normal + Math.max(normal, worst)) / 6) };
    });
    const sum = round(rows.reduce((s, x) => s + x.is, 0));
    return {
      ...base,
      title: 'Three guesses each',
      brief: 'I have asked them for the best, the normal and the worst case. Turn it into days for the plan.',
      learn: 'pm-estimate',
      paper: { look: 'note', head: 'Days', table: { head: ['Task', 'Best', 'Normal', 'Worst'], rows: rows.map((x) => [x.name, String(x.best), String(x.normal), String(x.worst)]) }, foot: '(best + 4 x normal + worst) / 6' },
      asks: [...rows.map((x) => ({ q: `${x.name}: how many days do we plan?`, is: x.is, off: 0.06, unit: 'days', hint: `(${x.best} + 4 x ${x.normal} + ${x.worst}) / 6`, why: `${x.best + 4 * x.normal + x.worst} / 6 = ${x.is}` })), ...(rows.length > 1 ? [{ q: 'One after another: how many days together?', is: sum, off: 0.1, unit: 'days', hint: 'Add your results.', why: `Together ${sum}` }] : [])],
    };
  }
  if (kind === 1) {
    const list = Array.from({ length: 3 }, () => r.int(14, 30));
    while (list.reduce((a, b) => a + b, 0) % 3) list[2]!++;
    const v = list.reduce((a, b) => a + b, 0) / 3;
    const sprints = r.int(3, 8);
    const left = v * sprints - r.int(0, Math.min(4, v - 1));
    return {
      ...base,
      title: 'When will it be finished?',
      brief: `${r.pick(['Sir Paeng', 'The client', 'Everybody'])} wants a date. These were the last three sprints. Each of them takes two weeks.`,
      learn: 'pm-points',
      paper: { look: 'note', head: 'Points', rows: [...list.map((x, i): [string, string] => [`Sprint ${20 + i}`, `${x} finished`]), ['Still open', `${left}`]] },
      asks: [
        { q: 'What is the velocity?', is: v, unit: 'points', hint: 'The average of the three.', why: `${list.join(' + ')} = ${v * 3}, divided by 3 is ${v}` },
        { q: 'How many sprints do we still need? Round up', is: sprints, unit: 'sprints', hint: `${left} divided by the velocity, then up to the next whole number.`, why: `${left} / ${v} = ${round(left / v, 1)}, so ${sprints}` },
        { q: 'And in weeks?', is: sprints * 2, unit: 'weeks', hint: 'Two weeks per sprint.', why: `${sprints * 2} weeks. Say it with a "probably"` },
      ],
    };
  }
  if (kind === 2) {
    const a = [r.int(2, 5), r.int(1, 4), r.int(1, 4)];
    const total = a.reduce((x, y) => x + y, 0);
    const slack = r.int(1, Math.max(1, total - 3));
    const b = total - slack;
    const b1 = r.int(1, Math.max(1, b - 1));
    const b2 = b - b1;
    return {
      ...base,
      title: 'Two chains, one opening',
      brief: 'Two things run side by side, and both of them have to be finished. When is the end, and who has time?',
      learn: 'pm-depend',
      paper: { look: 'note', head: 'Days', rows: [['Chain A', `power ${a[0]}, then paint ${a[1]}, then furniture ${a[2]}`], ['Chain B', b2 ? `papers ${b1}, then inspection ${b2}` : `papers ${b1}`]] },
      asks: [
        { q: 'After how many days is everything finished, at the earliest?', is: total, unit: 'days', hint: 'Add up each chain. The longer one decides.', why: `Chain A: ${a.join(' + ')} = ${total}. Chain B: ${b}. The longer one counts` },
        { q: 'How many days of float does chain B have?', is: slack, unit: 'days', hint: 'The end minus the length of chain B.', why: `${total} - ${b} = ${slack}` },
        { q: `The paint takes ${slack + 1} days longer. How long does everything take now?`, is: total + slack + 1, unit: 'days', hint: 'The paint is on the critical path.', why: `${total} + ${slack + 1} = ${total + slack + 1}. Every day there is a day at the end` },
      ],
    };
  }
  if (kind === 3) {
    const cost = r.int(8, 60) * 5000;
    const share = r.pick([10, 15, 20]);
    const paid = Math.round((cost * r.pick([0.3, 0.4, 0.5])) / 1000) * 1000;
    const ordered = Math.round((cost * r.pick([0.1, 0.2, 0.25])) / 1000) * 1000;
    const budget = cost + (cost * share) / 100;
    return {
      ...base,
      title: 'How much may we still spend?',
      brief: `A budget for ${r.pick(CLIENTS)}. The work costs ${n0(cost)} pesos, and we add ${share} percent as a reserve. Then I want to know where we stand.`,
      learn: 'pm-budget',
      paper: { look: 'statement', head: 'Today', rows: [['Planned work', n0(cost)], ['Reserve', `${share} %`], ['Paid', n0(paid)], ['Ordered, not paid', n0(ordered)]] },
      asks: [
        { q: 'How big is the reserve?', is: (cost * share) / 100, unit: 'pesos', hint: `${share} percent of ${n0(cost)}.`, why: `${n0((cost * share) / 100)}` },
        { q: 'And the whole budget?', is: budget, unit: 'pesos', hint: 'Work plus reserve.', why: `${n0(budget)}` },
        { q: 'How much of it can we still decide about?', is: budget - paid - ordered, unit: 'pesos', hint: 'Budget minus paid minus ordered.', why: `${n0(budget)} - ${n0(paid)} - ${n0(ordered)} = ${n0(budget - paid - ordered)}. What is ordered is gone as well` },
      ],
    };
  }
  const price = r.int(4, 30) * 6000;
  const months = r.pick([4, 5, 6, 8, 10, 12, 15]);
  const save = price / months;
  const years = r.pick([2, 3]);
  return {
    ...base,
    title: 'Does it pay off?',
    brief: `${r.pick(['A new printer', 'Better lamps', 'A second van', 'A program for the invoices'])} for ${r.pick(CLIENTS)}. Is it worth it, and from when on?`,
    learn: 'pm-value',
    paper: { look: 'note', head: 'The idea', rows: [['Costs once', `${n0(price)} pesos`], ['Saves per month', `${n0(round(save))} pesos`]] },
    asks: [
      { q: 'After how many months has it paid for itself?', is: months, off: 0.05, unit: 'months', hint: 'Costs divided by savings per month.', why: `${n0(price)} / ${n0(round(save))} = ${months}` },
      { q: `What is left after ${years} years, when its price is paid?`, is: round(save) * years * 12 - price, off: 60, unit: 'pesos', hint: `${years * 12} months of savings, minus the costs.`, why: `${n0(round(save) * years * 12)} - ${n0(price)} = ${n0(round(save) * years * 12 - price)}` },
    ],
  };
};

/* ---------------------------------------------------------- earned value */

const value = (r: Rng, level: Level): CountJob => {
  const bac = r.int(4, 20) * 50000;
  const pv = Math.round((bac * r.pick([0.3, 0.4, 0.5, 0.6])) / 1000) * 1000;
  const spi = r.pick([0.8, 0.85, 0.9, 0.95, 1.05, 1.1]);
  const ev = Math.round((pv * spi) / 100) * 100;
  const cpi = r.pick([0.75, 0.8, 0.9, 0.95, 1.05, 1.1].filter((x) => x !== spi));
  const ac = Math.round(ev / cpi / 100) * 100;
  const s = round(ev / pv);
  const c = round(ev / ac);
  const eac = Math.round(bac / (ev / ac));
  return {
    kind: 'count',
    id: 'pm-f',
    title: 'Really on track?',
    who: r.pick(['cely', 'monching']),
    brief: `${r.pick(['Everybody says "it is going well".', 'They say ninety percent.', 'It feels fine, they say.'])} I do not want feelings. The project for ${r.pick(CLIENTS)}, in four numbers.`,
    minutes: 4 + level,
    level,
    learn: level > 2 ? 'pm-forecast' : 'pm-watch',
    paper: { look: 'statement', head: 'Status today', rows: [['Whole plan (BAC)', n0(bac)], ['Planned by today (PV)', n0(pv)], ['Really done (EV)', n0(ev)], ['Spent (AC)', n0(ac)]] },
    asks: [
      { q: 'SPI? Two decimals', is: s, off: 0.011, hint: 'EV divided by PV.', why: `${n0(ev)} / ${n0(pv)} = ${s}. ${s < 1 ? 'Slower than planned' : 'Faster than planned'}` },
      { q: 'CPI? Two decimals', is: c, off: 0.011, hint: 'EV divided by AC.', why: `${n0(ev)} / ${n0(ac)} = ${c}. ${c < 1 ? 'More expensive than planned' : 'Cheaper than planned'}` },
      ...(level > 1 ? [{ q: 'How far above the plan is the spending? Write minus if it is below', is: ac - ev, off: 1, unit: 'pesos', hint: 'What was spent, minus what has been done for it: AC - EV.', why: `${n0(ac)} - ${n0(ev)} = ${n0(ac - ev)}` }] : []),
      ...(level > 2 ? [{ q: 'If it goes on like this: the cost in the end?', is: eac, off: Math.max(2000, eac * 0.012), unit: 'pesos', hint: 'BAC divided by CPI.', why: `About ${n0(eac)}` }] : []),
    ],
    after: c < 0.9 ? 'Then I will have to talk to Sir Paeng. With numbers, and with a chocolate.' : done(r),
  };
};

/* ---------------------------------------------------------- status lines */

type Slot = { ask: string; options: Choice[] };
const status = (r: Rng, level: Level): WriteJob => {
  const client = r.pick(CLIENTS);
  const from = r.int(8, 20);
  const slip = r.int(1, 4);
  const holds = r.next() < 0.5;
  const thing = r.pick(['the floor', 'the design', 'the delivery', 'the test', 'the permit', 'the training']);
  const who = r.pick(['Lito', 'Aya', 'Boyet', 'Gigi']);
  const spent = r.int(20, 80) * 5000;
  const budget = Math.round((spent * r.pick([1.3, 1.5, 2])) / 1000) * 1000;
  const slots: Slot[] = [
    holds
      ? { ask: 'First line', options: [[`The date holds: finished on ${from + 8} June. One thing needs attention.`, 1, 'The most important thing, and one hook to read on'], ['Everything is on track!', 0.3, 'And line three says something else'], ['It was a busy week.', 0, 'For whom is that news?']] }
      : { ask: 'First line', options: [[`We will be finished on ${from + 8 + slip} June instead of ${from + 8} June.`, 1, 'The bad news first, with a new date'], ['There is a slight delay.', 0.2, 'Slight is what the other one decides'], ['Unfortunately circumstances have changed.', 0, 'Which ones? And what does it mean?']] },
    { ask: 'What has happened?', options: [[`${thing[0]!.toUpperCase()}${thing.slice(1)} came ${slip} ${slip === 1 ? 'day' : 'days'} late${holds ? ', we catch up on Saturday' : ', and everything else waits for it'}.`, 1, 'A thing, a number, and what it means'], [`${who} was too slow.`, 0, 'A name is not a reason. And he will read it'], ['Various issues.', 0.1, 'Various how many?']] },
    { ask: 'Money', options: [[`${n0(spent)} of ${n0(budget)} pesos spent.`, 1, 'Two numbers, done'], ['Costs are under control.', 0.1, 'Under whose control?'], ['It got a bit more expensive.', 0.2, 'A bit is not a number']] },
  ];
  if (level > 1) slots.push({ ask: 'What do you need?', options: [[`From you by tomorrow noon: a yes or no to overtime on Saturday, ${n0(r.int(3, 9) * 1000)} pesos.`, 1, 'One question that can be answered with one word'], ['Your support would be appreciated.', 0.2, 'What kind? A hug?'], ['Nothing for now.', 0.3, 'You do need something. Say it']] });
  if (level > 2) slots.push({ ask: 'The end', options: [[`Next report on Friday at 3. Alex`, 1, 'They know when they will hear from you'], ['Please do not hesitate to contact me.', 0.3, 'They will not. They will call'], ['Hoping for the best!', 0, 'Hope is not a plan']] });
  return {
    kind: 'write',
    id: 'pm-f',
    title: `Status: ${client}`.slice(0, 48),
    who: boss(r),
    brief: `${holds ? 'Something was late, but the date holds.' : 'We will not make the date.'} Write it to ${client}. Short enough for the elevator.`,
    minutes: 3 + level,
    level,
    learn: 'pm-status',
    medium: 'mail',
    to: client[0]!.toUpperCase() + client.slice(1),
    subject: `Status, week ${r.int(20, 48)}: ${holds ? 'YELLOW' : 'RED'}`,
    slots,
    after: r.pick(['Answer: "Clear. Thank you." Two words and a full stop. That is applause.', 'Sent, read, understood. The holy trinity.', 'They have not called. That is the best sign.']),
  };
};

/* ---------------------------------------------------------- action items */

const THINGS = ['price list', 'floor plan', 'cable list', 'contract', 'photos', 'menu', 'invitation', 'permit'];
const actions = (r: Rng, level: Level): EncodeJob => {
  const people = some(r, ['Aya', 'Boyet', 'Enzo', 'Gigi', 'Issa', 'Lito', 'Marge', 'Nico'], 6);
  const things = some(r, THINGS, 6);
  const first = r.int(3, 20);
  const days = DAYS.map((d, i) => `${d} ${first + i}`);
  const count = 2 + level;
  const mute = level > 1 ? r.int(0, count - 1) : -1;
  const records: EncodeJob['records'] = Array.from({ length: count }, (_, i) => {
    const who = people[i]!;
    const what = things[i]!;
    const d = r.int(0, 4);
    const wrong = (d + r.int(1, 4)) % 5;
    const long = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const voice =
      i === mute
        ? r.pick([[`${who} here. The ${what}, yes, I will take care of it.`, 'Soon.', 'Really soon.'], [`Who does the ${what}?`, `I can do that, says ${who}.`, 'And then the phone rang, and everybody talked about lunch.']])
        : r.pick([
            [`The ${what}? ${who} here, that is mine.`, `Not ${long[wrong]}, there I am on another floor.`, `${long[d]} works.`],
            [`${who}, could you do the ${what}?`, `Sure. By ${long[wrong]}?`, `No, ${long[d]} is enough.`],
            [`I need the ${what}, by ${long[d]}.`, `Fine, says ${who}. ${long[d]}.`],
          ]);
    return { voice, is: { who, what, day: i === mute ? '?' : days[d]! } };
  });
  return {
    kind: 'encode',
    id: 'pm-f',
    title: 'Who, what, until when?',
    who: 'issa',
    brief: r.pick(['A recording of the meeting. Please write down only what comes out of it.', 'They all talked at once again. Three questions, more I do not want to know.', 'Listen twice if you have to. Better than asking everybody again tomorrow.']),
    minutes: 4 + level * 2,
    level,
    learn: 'pm-meet',
    form: [
      { id: 'who', label: 'Who', type: 'pick', options: [...people].sort() },
      { id: 'what', label: 'What', type: 'pick', options: [...things].sort() },
      { id: 'day', label: 'Until', type: 'pick', options: days },
    ],
    records,
    rules: ['The last thing that they agree on counts', 'No day was mentioned: mark it'],
    after: done(r),
  };
};

/* ------------------------------------------------------------------ RACI */

const raci = (r: Rng, level: Level): HuntJob => {
  const people = some(r, ['Alex', 'Aya', 'Gigi', 'Issa', 'Lito', 'Luz', 'Migs'], 3 + (level > 1 ? 1 : 0));
  const jobs = some(r, ['Choose the supplier', 'Get the permit', 'Write the texts', 'Test everything', 'Train the staff', 'Order the food', 'Send the bill', 'Invite the guests', 'Book the truck', 'Draw the plan'], 4 + level);
  const bad = some(r, jobs.map((_, i) => i), 1 + (level > 1 ? 1 : 0) + (level > 2 ? 1 : 0));
  const wrong: HuntJob['wrong'] = [];
  const rows = jobs.map((job, i) => {
    const order = r.shuffle(people.map((_, k) => k));
    const cells = people.map(() => '');
    cells[order[0]!] = 'A';
    cells[order[1]!] = 'R';
    if (order[2] !== undefined) cells[order[2]] = r.pick(['C', 'I', '']);
    if (order[3] !== undefined) cells[order[3]] = r.pick(['I', '', 'R']);
    if (bad.includes(i)) {
      const how = r.pick(['two', 'none', 'nobody'] as const);
      if (how === 'two') cells[order[2]!] = 'A';
      if (how === 'none') cells[order[0]!] = 'I';
      if (how === 'nobody') people.forEach((_, k) => cells[k] === 'R' && (cells[k] = 'C'));
      wrong.push({ at: i, why: `${job}: ${how === 'two' ? 'two As. Two bosses are no boss.' : how === 'none' ? 'no A. Nobody answers for it.' : 'no R. Everybody knows about it, nobody does it.'}` });
    }
    return [job, ...cells];
  });
  return {
    kind: 'hunt',
    id: 'pm-f',
    title: 'Four letters, one mess',
    who: 'issa',
    brief: r.pick(['Another table with the four letters. Is it all right like this?', 'Before I send that to everybody: could you look at it with your cold eyes?', 'Somebody has "only quickly" changed it.']),
    minutes: 3 + level,
    level,
    learn: 'pm-raci',
    ask: `${bad.length === 1 ? 'One row' : `${bad.length} rows`} will cause trouble. Tap ${bad.length === 1 ? 'it' : 'them'}.`,
    source: { look: 'note', head: 'Rules', rows: [['A', 'exactly one per row'], ['R', 'at least one per row'], ['C', 'asked before'], ['I', 'told afterwards']] },
    table: { head: ['Task', ...people], rows },
    wrong,
    after: done(r),
  };
};

/* ---------------------------------------------------------------- wishes */

const wishes = (r: Rng, level: Level): InboxJob => {
  const p = () => filipino(r).first;
  const pool: InboxJob['mails'] = [
    { from: p(), subject: 'While you are at it', body: 'Could you also put a second counter there? Only a small one, about 35,000.', act: 'Change request', why: 'New, and it costs money. Write it down, look at what it means, let the sponsor decide.' },
    { from: p(), subject: 'A bit bigger?', body: 'The client would like 80 seats instead of 60. That is only 20 more.', act: 'Change request', why: 'A third more chairs, tables, plates. That is another project than the one on the page.' },
    { from: p(), subject: 'New logo', body: 'We have a new logo since yesterday. Everything that is already printed is still the old one.', act: 'Change request', why: 'It means printing again. Somebody has to say yes to that.' },
    { from: p(), subject: 'My cousin in Batangas', body: 'He says that the tile factory might go on strike in two weeks.', act: 'Risk list', why: 'It may happen, it is not here yet. Write it down, with a plan B.' },
    { from: p(), subject: 'Clouds', body: 'The long forecast says: rain in the week of the opening.', act: 'Risk list', why: 'Not yet, but perhaps. A tent and a time at which you decide.' },
    { from: p(), subject: 'Only one', body: 'Lito is the only one who knows the password of the building control. He is riding a motorcycle to work.', act: 'Risk list', why: 'If something happens to him, everything stands still. Two people should know it.' },
    { from: p(), subject: 'The door', body: 'The new fridge does not fit through the door. It is standing in the rain.', act: 'Do it now', why: 'That is not a risk any more, that is a problem, and it is getting wet.' },
    { from: p(), subject: 'Nobody here', body: 'The electrician is standing in front of the locked gate. He leaves in 15 minutes.', act: 'Do it now', why: 'One phone call. Otherwise a whole day is gone.' },
    { from: p(), subject: 'Signature', body: 'The city hall closes at 3. Your signature is missing on page 2. I am standing in line.', act: 'Do it now', why: 'It is on the critical path, and somebody is already waiting there.' },
    { from: p(), subject: 'Arrived', body: 'All 60 chairs are here. Counted, checked, in room 4.', act: 'Only to know', why: 'Tick it off, say thank you.' },
    { from: p(), subject: 'Vacation', body: 'I am away for two days in September.', act: 'Only to know', why: 'Your project ends in June. Into the calendar, done.' },
    { from: p(), subject: 'Minutes', body: 'Here are the minutes from yesterday. Nothing in them for you.', act: 'Only to know', why: 'She says it herself.' },
  ];
  const kinds = ['Change request', 'Risk list', 'Do it now', 'Only to know'];
  const must = kinds.map((k) => r.pick(pool.filter((m) => m.act === k)));
  const mails = r.shuffle([...must, ...some(r, pool.filter((m) => !must.includes(m)), level)]);
  return {
    kind: 'inbox',
    id: 'pm-f',
    title: `${mails.length} messages since breakfast`,
    who: r.pick(['issa', 'monching']),
    brief: r.pick(['Not everything that is loud is urgent. Sort it.', 'Four drawers. Do not think too long, but think.', 'What burns, what could burn, what is new, and what may simply be read?']),
    minutes: 3 + level,
    level,
    learn: 'pm-change',
    rules: ['New wish that costs time or money: change request', 'May happen: risk list', 'Is happening: now', 'Nothing to do: only to know'],
    acts: kinds,
    mails,
    after: done(r),
  };
};

/* ------------------------------------------------------------- invitations */

const meeting = (r: Rng, level: Level): CalendarJob => {
  for (;;) {
    const days = some(r, [0, 1, 2, 3, 4], 2 + (level > 1 ? 1 : 0)).sort().map((d) => DAYS[d]!);
    const busy: CalendarJob['busy'] = [];
    days.forEach((_, day) => {
      let at = h(8) + r.int(0, 2) * 30;
      while (at < h(17)) {
        const len = r.pick([30, 60, 60, 90, 120]);
        if (at + len <= h(18)) busy.push({ day, at, len, title: r.pick(['Sponsor', 'Supplier', 'Team', 'Site visit', 'Bank', 'Training']) });
        at += len + r.pick([30, 60, 60, 90, 120]);
      }
    });
    const people = some(r, [['Lito', '8th floor', 8, 16], ['Tin', '3rd floor, before her shift', 15, 19], ['The cook', 'Quiapo', 9, 14], ['Mr. Koh', 'Singapore', 9, 18], ['Kat', '5th floor', 10, 18], ['Sir Paeng', 'Head office', 9, 17]] as [string, string, number, number][], 1 + level);
    const asks: CalendarJob['asks'] = [
      {
        title: r.pick(['Weekly status', 'Kick-off', 'Look at the offers', 'Lessons learned']),
        len: r.pick([30, 60]),
        note: r.pick(['Everybody has to be there.', 'It cannot be moved again, so please get it right the first time.']),
        zones: people.map(([who, city, a, b]) => ({ who, city, shift: 0, from: h(a), to: h(b) })),
        ...(level > 1 ? { lastDay: days.length - 2 } : {}),
      },
      {
        title: r.pick(['Call with London', 'Call with the client in Leeds']),
        len: 30,
        note: 'They are 7 hours behind you.',
        zones: [{ who: r.pick(['Ms. Hart', 'Mr. Doyle']), city: 'London', shift: -h(7), from: h(8), to: h(16) }],
        ...(level > 2 ? { gap: 30 } : {}),
      },
    ];
    const job: CalendarJob = {
      kind: 'calendar',
      id: 'pm-f',
      title: 'Two appointments, many people',
      who: 'issa',
      brief: r.pick(['Could you find times for these two? I have already tried it with a pencil.', 'Everybody says "I am flexible". Nobody is flexible.', 'Two meetings, one week. Please not over lunch, if it can be avoided.']),
      minutes: 5 + level,
      level,
      learn: 'pm-kick',
      days,
      from: h(8),
      to: h(19),
      busy,
      asks,
      after: done(r),
    };
    const placed: { slot: { day: number; at: number }; len: number; title: string }[] = [];
    const all = days.length * 22;
    const fine = asks.every((a, k) => {
      const free = freeSlots(job, k, placed);
      if (!free.length || free.length >= all * 0.55) return false;
      placed.push({ slot: free[0]!, len: a.len, title: a.title });
      return true;
    });
    // Whatever the player takes first, there has to be something left for the second one.
    const second = freeSlots(job, 1).filter((s) => !freeSlots(job, 0).some((f) => f.day === s.day && f.at === s.at));
    if (fine && second.length) return job;
  }
};

export const families: Family[] = [
  { id: 'pm-f-plan', name: 'Timelines', line: 'Bars that wait for each other', make: timeline },
  { id: 'pm-f-standup', name: 'After the stand-up', line: 'Make the board honest', make: standup },
  { id: 'pm-f-sprint', name: 'Sprint planning', line: 'Not everything fits', from: 2, make: sprint },
  { id: 'pm-f-count', name: 'Days and pesos', line: 'Estimates, velocity, float, budget', make: numbers },
  { id: 'pm-f-value', name: 'Earned value', line: 'Really on track?', from: 2, make: value },
  { id: 'pm-f-status', name: 'Status reports', line: 'Short enough for the elevator', make: status },
  { id: 'pm-f-actions', name: 'Action items', line: 'Who, what, until when', make: actions },
  { id: 'pm-f-raci', name: 'Who does it?', line: 'Four letters', make: raci },
  { id: 'pm-f-inbox', name: 'Wishes and worries', line: 'Change, risk, or now?', make: wishes },
  { id: 'pm-f-meet', name: 'Appointments', line: 'Many people, one table', from: 2, make: meeting },
];
