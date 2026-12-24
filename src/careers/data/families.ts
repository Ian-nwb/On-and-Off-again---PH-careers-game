import type { Rng } from '../../game/engine/rng';
import { database } from '../../work/db';
import { isFormula, near, textAt } from '../../work/sheet';
import { ask } from '../../work/sql';
import type { ChartJob, CountJob, HuntJob, SheetJob, SqlJob, WriteJob } from '../../work/types';
import { money, round2, some } from '../shared/names';
import type { Family } from '../types';

const STORES = ['Quiapo', 'Cubao', 'Baguio', 'Legazpi', 'Colon', 'Mandaue', 'Iloilo', 'Tacloban', 'Davao', 'CDO', 'GenSan', 'Zamboanga'];
const GOODS: [name: string, category: string, price: number][] = [['Rice 5 kg', 'Rice', 285], ['Corned beef', 'Canned', 42], ['Banana chips', 'Snacks', 35], ['Calamansi juice', 'Drinks', 28], ['Bottled water', 'Drinks', 18], ['Barako coffee', 'Drinks', 120], ['Laundry soap', 'Household', 32], ['Toothpaste', 'Care', 78], ['Dried mangoes', 'Snacks', 95], ['Halo-halo kit', 'Snacks', 149]];
const M6 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const n0 = (n: number) => n.toLocaleString('en-US');
const who = (r: Rng) => r.pick(['kat', 'ruben', 'faye'] as const);
const thanks = (r: Rng) => r.pick(['One look, and I got it.', 'I will steal that sentence for the meeting.', 'And now I know what I have to do. Rare feeling.', 'That fits on a sticky note. Perfect.']);

/* ------------------------------------------------------------ which chart */

type Draw = Pick<ChartJob, 'title' | 'brief' | 'ask' | 'x' | 'series' | 'unit' | 'right' | 'not' | 'says' | 'learn'>;
const CHARTS: ((r: Rng) => Draw)[] = [
  (r) => {
    const s = r.pick(STORES);
    const up = r.next() < 0.5;
    let v = r.int(20, 60) * 100;
    const values = M6.map(() => (v = Math.max(300, Math.round(v * (up ? 1 : 0.85) + r.int(up ? 50 : -300, up ? 600 : 60)))));
    const change = Math.round(((values[5]! - values[0]!) / values[0]!) * 100);
    const word = change > 0 ? 'more' : 'less';
    return {
      title: `${s}, month by month`,
      brief: `How has ${s} developed this year? I have a call with them in ten minutes.`,
      ask: `Show how the sales in ${s} have developed from January to June.`,
      x: M6,
      series: [{ name: `Sales, ${s}`, values }],
      unit: 'pesos',
      right: ['line', 'bar'],
      not: { pie: 'Months are not slices of a whole. They follow each other.', scatter: 'There is only time and one number.', stack: 'Nothing to stack here.' },
      says: [
        [`${s} sells ${Math.abs(change)} percent ${word} in June than in January`, 1, 'How much, compared with when. That is a message.'],
        [`${s}: sales by month`, 0.4, 'That is what it is. What does it say?'],
        [change > 0 ? `${s} is the best store` : `${s} has to be closed`, 0, 'You only see one store. It says nothing about the others.'],
      ],
      learn: 'da-which',
    };
  },
  (r) => {
    const x = some(r, STORES, 6);
    const values = x.map(() => r.int(9, 90) * 100).sort((a, b) => b - a);
    if (values[0] === values[1]) values[0]! += 300;
    return {
      title: 'Who is in front?',
      brief: r.pick(['Six stores. Who sells the most? Everybody should see it at once.', 'For the notice board: the six stores next to each other.']),
      ask: 'Compare six stores with each other.',
      x,
      series: [{ name: 'Sales this month', values }],
      unit: 'pesos',
      right: ['bar'],
      not: { line: `Between ${x[0]} and ${x[1]} there is no "in between".`, pie: 'Six slices. Nobody can see which one is bigger.', scatter: 'Each store has only one number.', stack: 'You want to compare them, not pile them up.' },
      says: [
        [`${x[0]} is in front with ${n0(values[0]!)} pesos, ${x[5]} is last with ${n0(values[5]!)}`, 1, 'First and last, with numbers.'],
        ['Sales of the stores', 0.4, 'And who is in front?'],
        [`${x[0]} sells more than all the others together`, values[0]! > values.slice(1).reduce((a, b) => a + b, 0) ? 0.9 : 0, 'Add them up. That is not true.'],
      ],
      learn: 'da-which',
    };
  },
  (r) => {
    const [a, b, k] = r.pick([
      ['Degrees', 'Bottles of water sold', 1],
      ['Minutes in the queue', 'Satisfied customers in percent', -1],
      ['Flyers in the mailbox', 'New customers', 1],
      ['Price of the mango in pesos', 'Mangoes sold', -1],
    ] as [string, string, 1 | -1][]);
    const x0 = r.int(3, 26);
    const xs = Array.from({ length: 8 }, (_, i) => x0 + i * r.pick([1, 2]) + i);
    const ys = xs.map((_, i) => Math.max(1, Math.round((k === 1 ? 12 + i * 9 : 90 - i * 9) + r.int(-4, 4))));
    return {
      title: 'Do they belong together?',
      brief: `${a} and ${b.toLowerCase()}, eight weeks. Do the two have anything to do with each other? I have a bet with my brother.`,
      ask: `Show if "${a.toLowerCase()}" and "${b.toLowerCase()}" go together.`,
      x: xs.map((_, i) => String(i + 1)),
      series: [
        { name: a, values: xs },
        { name: b, values: ys },
      ],
      right: ['scatter'],
      not: { line: 'Two lines with two units. You cannot see how one belongs to the other.', bar: 'Two different units next to each other. The eye compares things that cannot be compared.', pie: 'Parts of which whole?', stack: 'You cannot pile up two different units.' },
      says: [
        [`The higher "${a.toLowerCase()}", the ${k === 1 ? 'higher' : 'lower'} "${b.toLowerCase()}"`, 1, 'What goes together, and in which direction. No "because".'],
        ['There is no connection', 0, 'The dots nearly stand in a line.'],
        [`${a} and ${b.toLowerCase()}`, 0.3, 'These are the names of the axes. What about them?'],
      ],
      learn: 'da-corr',
    };
  },
  (r) => {
    const share = r.int(55, 82);
    const [a, b] = r.pick([['With card', 'Without card'], ['Cash', 'E-wallet'], ['Regulars', 'New customers']] as [string, string][]);
    return {
      title: `${a} or ${b.toLowerCase()}?`,
      brief: 'Only two groups. I want to see how big each of them is, of all purchases.',
      ask: 'Show two parts of one whole.',
      x: [a, b],
      series: [{ name: 'Share of the purchases', values: [share, 100 - share] }],
      unit: '%',
      right: ['pie', 'bar'],
      not: { line: 'Nothing develops from one group into the other.', scatter: 'Two numbers that belong to one whole, not to two axes.' },
      says: [
        [`${share} of 100 purchases: ${a.toLowerCase()}`, 1, 'One number that sticks.'],
        ['Distribution', 0.2, 'Of what?'],
        [`Everybody pays the same way`, 0, `${share} to ${100 - share} is not everybody.`],
      ],
      learn: 'da-which',
    };
  },
  (r) => {
    const cats = some(r, ['Rice', 'Snacks', 'Drinks', 'Household', 'Care'], 3);
    const x = r.pick([['Jan', 'Feb', 'Mar', 'Apr'], ['Mar', 'Apr', 'May', 'Jun'], ['Week 1', 'Week 2', 'Week 3', 'Week 4']]);
    const grow = r.int(0, 2);
    const series = cats.map((name, i) => {
      const base = r.int(3, 9);
      return { name, values: x.map((_, k) => (i === grow ? base + k * 2 : base + r.int(0, 1))) };
    });
    return {
      title: 'The whole and its parts',
      brief: 'How much is it altogether, and what is it made of? Both in one picture, for every period.',
      ask: `Show the total over time, and in it the parts of ${cats.join(', ').toLowerCase()}.`,
      x,
      series,
      unit: 'thousand pesos',
      right: ['stack'],
      not: { line: 'You see the parts, but nowhere the whole.', bar: 'Twelve single bars, and nobody can add them up by eye.', pie: 'One pie for each period? Then compare four pies.', scatter: 'Nothing here is measured against something else.' },
      says: [
        [`${cats[grow]} grows all the time and pushes the total up`, 1, 'The part that moves, and what it does to the whole.'],
        ['Categories over time', 0.3, 'And what is happening?'],
        [`${cats[(grow + 1) % 3]} is growing the fastest`, 0, 'It hardly moves. Look at the layer that gets thicker.'],
      ],
      learn: 'da-which',
    };
  },
];
const chart = (r: Rng, level: 1 | 2 | 3): ChartJob => ({ kind: 'chart', id: 'da-f', who: who(r), minutes: 3 + (level > 1 ? 1 : 0), after: thanks(r), ...r.pick(level === 1 ? CHARTS.slice(0, 4) : CHARTS)(r) });

/* ------------------------------------------------------------- the middle */

const middle = (r: Rng, level: 1 | 2 | 3): CountJob => {
  const n = level === 1 ? 5 : 7;
  const base = r.int(8, 40) * 10;
  const v = Array.from({ length: n }, () => base + r.int(-6, 9) * 10);
  const elephant = level > 1;
  if (elephant) v[r.int(0, n - 1)] = base * r.int(9, 18);
  // So that the mean comes out even.
  const rest = v.reduce((a, b) => a + b, 0) % n;
  const small = v.indexOf(Math.min(...v));
  v[small]! += (n - rest) % n;
  const sorted = [...v].sort((a, b) => a - b);
  const mean = v.reduce((a, b) => a + b, 0) / n;
  const median = sorted[(n - 1) / 2]!;
  const what = r.pick(['Receipts', 'Waiting customers', 'Boxes in a delivery', 'Visitors in an hour']);
  const asks: CountJob['asks'] = [
    { q: 'What is the mean?', is: mean, off: 0.01, hint: `Add them all up, ${n0(mean * n)}, and divide by ${n}.`, why: `${n0(mean * n)} / ${n} = ${n0(mean)}` },
    { q: 'What is the median?', is: median, hint: 'Sort them from small to big and take the one in the middle.', why: `${sorted.map(n0).join(', ')}: the middle one is ${n0(median)}` },
    { q: 'And the range?', is: sorted.at(-1)! - sorted[0]!, hint: 'Biggest minus smallest.', why: `${n0(sorted.at(-1)!)} - ${n0(sorted[0]!)} = ${n0(sorted.at(-1)! - sorted[0]!)}` },
  ];
  if (elephant) asks.push({ q: 'Which number would you tell somebody who wants to know what is normal?', is: median, hint: 'One value is an elephant. Which middle does not care about it?', why: `The median, ${n0(median)}. The mean is pulled up by one single value` });
  return {
    kind: 'count',
    id: 'da-f',
    title: `${n} numbers, one middle`,
    who: who(r),
    brief: r.pick(['What is normal here? I need one number, but the right one.', 'Somebody said "on average". Which average? Calculate it.', 'Look at these before you calculate. Is there an elephant in the room?']),
    minutes: 4 + level,
    learn: 'da-mean',
    paper: { look: 'note', head: what, sub: r.pick(STORES), rows: v.map((x, i) => [`${i + 1}.`, n0(x)]) },
    asks,
    after: r.pick(['So that is normal. I had a completely different picture.', 'The median. I will order a T-shirt with that.', 'And there was an elephant. There always is.']),
  };
};

/* --------------------------------------------------------------- percent */

const percent = (r: Rng, level: 1 | 2 | 3): CountJob => {
  const s = r.pick(STORES);
  const old = r.int(4, 40) * 500;
  const p = r.pick([5, 10, 12, 15, 20, 25, 30, 40]) * (r.next() < 0.6 ? 1 : -1);
  const now = Math.round(old * (1 + p / 100));
  const receipts = r.int(4, 30) * 10;
  const basket = r.int(9, 48) * 5;
  const visitors = receipts * r.pick([2, 4, 5]);
  const asks: CountJob['asks'] = [
    { q: `From ${n0(old)} to ${n0(now)}: how many percent is that? Write a fall with a minus.`, is: p, off: 0.05, unit: 'percent', hint: `The difference is ${n0(now - old)}. Divide it by ${n0(old)}, by where you came from.`, why: `${n0(now - old)} / ${n0(old)} = ${p} percent` },
    { q: `${n0(receipts)} receipts, ${n0(receipts * basket)} pesos. How much is the average basket?`, is: basket, unit: 'pesos', hint: 'Sales divided by receipts.', why: `${n0(receipts * basket)} / ${n0(receipts)} = ${basket}` },
    { q: `${n0(visitors)} visitors, ${n0(receipts)} of them bought something. How many percent?`, is: (receipts / visitors) * 100, off: 0.05, unit: 'percent', hint: 'Buyers divided by visitors.', why: `${n0(receipts)} / ${n0(visitors)} = ${(receipts / visitors) * 100} percent` },
  ];
  if (level > 1) {
    const q = r.pick([10, 20, 25, 50]);
    asks.push({ q: `A price of 400 falls by ${q} percent and then rises by ${q} percent. What is it now?`, is: round2(400 * (1 - q / 100) * (1 + q / 100)), off: 0.01, unit: 'pesos', hint: `First take off ${q} percent. Then ${q} percent of the new, smaller price on top.`, why: `400, then ${400 * (1 - q / 100)}, then ${round2(400 * (1 - q / 100) * (1 + q / 100))}. Not 400!` });
  }
  if (level > 2) {
    const [a, b] = [r.int(4, 8) * 5, r.pick([5, 10])];
    asks.push({ q: `The share of card customers rises from ${a} to ${a + b} percent. How many percent more is that, in relation?`, is: (b / a) * 100, off: 0.1, unit: 'percent', hint: `${b} percentage points, divided by the ${a} from before. One decimal.`, why: `${b} / ${a} = ${round2((b / a) * 100)} percent, but only ${b} percentage points` });
  }
  return {
    kind: 'count',
    id: 'da-f',
    title: `Percent for ${s}`,
    who: who(r),
    brief: r.pick(['Percent of what? Always ask that. And then calculate.', `A few numbers from ${s}. The manager wants to know if she may be happy.`, 'Last month against this month. Without a calculator I get another result every time.']),
    minutes: 4 + level,
    learn: 'da-percent',
    paper: { look: 'note', head: `Suki ${s}`, rows: [['Sales last month', n0(old)], ['Sales this month', n0(now)], ['Yesterday, visitors', n0(visitors)], ['Yesterday, receipts', n0(receipts)], ['Yesterday, sales', n0(receipts * basket)]] },
    asks,
    after: r.pick([p > 0 ? 'She may be happy.' : 'She may not be happy. But now she knows by how much.', 'Finally somebody who says percent OF WHAT.', 'I have compared it with mine. Yours is right.']),
  };
};

/* -------------------------------------------------------------- dirty data */

const dirt = (r: Rng, level: 1 | 2 | 3): HuntJob => {
  const n = 6 + level;
  const store = r.pick(STORES);
  const m = r.int(1, 6);
  const day = (d: number) => `2026-0${m}-${String(d).padStart(2, '0')}`;
  let d = r.int(1, 9);
  const good = Array.from({ length: n }, () => {
    d += r.int(0, 2);
    const g = r.pick(GOODS);
    const qty = r.int(1, 12);
    return { day: day(d), g, qty, amount: qty * g[2] };
  });
  const rows = good.map((x) => [x.day, x.g[0], String(x.qty), money(x.amount)]);
  const wrong: HuntJob['wrong'] = [];
  const kinds = r.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 2 + level);
  const at = some(r, rows.map((_, i) => i), kinds.length);
  kinds.forEach((k, i) => {
    const y = at[i]!;
    const x = good[y]!;
    const row = rows[y]!;
    if (k === 0) (row[0] = `2026-0${m}-3${m === 2 ? 0 : 2}`), wrong.push({ at: [y, 0], why: 'This day does not exist.' });
    else if (k === 1) (row[2] = `-${x.qty}`), wrong.push({ at: [y, 2], why: `Minus ${x.qty}, but the amount is in plus. A return, or a slip? Ask.` });
    else if (k === 2) (row[3] = money(x.amount * 10)), wrong.push({ at: [y, 3], why: `${x.qty} x ${x.g[2]} is ${money(x.amount)}. A zero too many.` });
    else if (k === 3) (row[2] = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][x.qty]!), wrong.push({ at: [y, 2], why: 'A word where a number should be. Nobody can add that up.' });
    else if (k === 4) (row[0] = row[0]!.replace('2026', r.pick(['2062', '2016', '1926']))), wrong.push({ at: [y, 0], why: 'The year. Two digits have danced.' });
    else (row[3] = ''), wrong.push({ at: [y, 3], why: 'Empty. Nobody knows what was paid. Do not calculate it as zero.' });
  });
  return {
    kind: 'hunt',
    id: 'da-f',
    title: `Raw file from ${store}`,
    who: r.pick(['kat', 'kat', 'ruben'] as const),
    brief: r.pick(['Typed by hand. Look at it before it gets into the database.', 'Something in there is not possible. Or several things.', `${store} has sent its file. ${store} types very fast.`]),
    minutes: 4 + level,
    learn: 'da-dirt',
    ask: `${wrong.length} cells cannot be right. Tap them.`,
    source: { look: 'note', head: 'Prices', rows: [...new Set(good.map((x) => x.g))].map((g) => [g[0], money(g[2])]) },
    table: { head: ['Day', 'Product', 'Qty', 'Amount'], rows },
    wrong: wrong.sort((a, b) => (a.at as number[])[0]! - (b.at as number[])[0]!),
    after: r.pick(['Clean. It may come in.', 'I will call them. Friendly. Sort of.', 'If that had gone into the report ... I do not want to think about it.']),
  };
};

/* --------------------------------------------------------- the database */

type Ask = { text: string; answer: string; hint: string; ordered?: boolean; hard: number };
const CATS = ['Rice', 'Snacks', 'Drinks', 'Household', 'Canned', 'Care'];
const REGIONS = ['Luzon', 'Visayas', 'Mindanao'];
const TOWNS: [id: number, name: string][] = [[1, 'Suki Quiapo'], [2, 'Suki Cubao'], [5, 'Suki Colon'], [6, 'Suki Mandaue'], [9, 'Suki Davao'], [11, 'Suki GenSan']];
const MONTH: [name: string, from: string, to: string][] = [['January', '2026-01-01', '2026-02-01'], ['March', '2026-03-01', '2026-04-01'], ['April', '2026-04-01', '2026-05-01'], ['June', '2026-06-01', '2026-07-01']];
const QUESTIONS: ((r: Rng) => Ask)[] = [
  (r) => {
    const c = r.pick(CATS);
    return { text: `Name and price of all products in the category ${c}`, answer: `SELECT name, price FROM products WHERE category = '${c}'`, hint: `WHERE category = '${c}'`, hard: 1 };
  },
  (r) => {
    const p = r.pick([20, 30, 50, 100]);
    return { text: `Names of all products that cost less than ${p} pesos`, answer: `SELECT name FROM products WHERE price < ${p}`, hint: `WHERE price < ${p}`, hard: 1 };
  },
  (r) => {
    const g = r.pick(REGIONS);
    return { text: `Name and city of the stores in ${g}`, answer: `SELECT name, city FROM stores WHERE region = '${g}'`, hint: `WHERE region = '${g}'`, hard: 1 };
  },
  (r) => {
    const n = r.int(3, 6);
    const [col, word] = r.pick([['points', 'points']] as [string, string][]);
    return { text: `Name and points of the ${n} customers with the most points, the most on top`, answer: `SELECT name, ${col} FROM customers ORDER BY ${word} DESC LIMIT ${n}`, hint: `ORDER BY points DESC LIMIT ${n}`, ordered: true, hard: 1 };
  },
  (r) => {
    const [m, a, b] = r.pick(MONTH);
    return { text: `How many sales were there in ${m}? One number`, answer: `SELECT COUNT(*) FROM sales WHERE day >= '${a}' AND day < '${b}'`, hint: `COUNT(*), WHERE day >= '${a}' AND day < '${b}'`, hard: 1 };
  },
  (r) => {
    const [id, name] = r.pick(TOWNS);
    return { text: `Sum of all amounts of store ${id} (${name}). One number`, answer: `SELECT SUM(amount) FROM sales WHERE store_id = ${id}`, hint: `SUM(amount), WHERE store_id = ${id}`, hard: 1 };
  },
  (r) => {
    const [m, a, b] = r.pick(MONTH);
    return { text: `${m}: each store_id and the sum of its amounts`, answer: `SELECT store_id, SUM(amount) FROM sales WHERE day >= '${a}' AND day < '${b}' GROUP BY store_id`, hint: 'Filter the month with WHERE, then GROUP BY store_id', hard: 2 };
  },
  (r) => {
    const [m, a, b] = r.pick(MONTH);
    return { text: `${m}: name of each category and how many pieces were sold`, answer: `SELECT p.category, SUM(s.qty) FROM sales s JOIN products p ON p.id = s.product_id WHERE s.day >= '${a}' AND s.day < '${b}' GROUP BY p.category`, hint: 'JOIN products p ON p.id = s.product_id, SUM(s.qty), GROUP BY p.category', hard: 2 };
  },
  (r) => {
    const g = r.pick(REGIONS);
    return { text: `${g}: name of each store and the number of its sales`, answer: `SELECT st.name, COUNT(*) FROM sales s JOIN stores st ON st.id = s.store_id WHERE st.region = '${g}' GROUP BY st.name`, hint: `JOIN stores st ON st.id = s.store_id, WHERE st.region = '${g}', GROUP BY st.name`, hard: 2 };
  },
  (r) => {
    const n = r.pick([20, 25, 30, 50]);
    return { text: `All store_ids with more than ${n} sales, and how many they have`, answer: `SELECT store_id, COUNT(*) FROM sales GROUP BY store_id HAVING COUNT(*) > ${n}`, hint: `GROUP BY store_id HAVING COUNT(*) > ${n}`, hard: 2 };
  },
  (r) => {
    const n = r.int(3, 5);
    const c = r.pick(['Snacks', 'Drinks']);
    return { text: `The best ${n === 3 ? 'three' : n === 4 ? 'four' : 'five'} days for ${c}: day and sum, the best on top`, answer: `SELECT s.day, SUM(s.amount) AS total FROM sales s JOIN products p ON p.id = s.product_id WHERE p.category = '${c}' GROUP BY s.day ORDER BY total DESC LIMIT ${n}`, hint: `JOIN products, WHERE p.category = '${c}', GROUP BY s.day, sort down, LIMIT ${n}`, ordered: true, hard: 3 };
  },
  (r) => {
    const [m, a, b] = r.pick(MONTH);
    return { text: `All 12 stores with the number of their sales in ${m}, also if it is zero`, answer: `SELECT st.name, COUNT(s.id) FROM stores st LEFT JOIN sales s ON s.store_id = st.id AND s.day >= '${a}' AND s.day < '${b}' GROUP BY st.name`, hint: 'stores LEFT JOIN sales, the month belongs into the ON, and count s.id', hard: 3 };
  },
  (r) => {
    const c = r.pick(['Snacks', 'Drinks', 'Household', 'Canned', 'Care']);
    return { text: `Names of the products in ${c} that cost more than the average of this category`, answer: `SELECT name FROM products WHERE category = '${c}' AND price > (SELECT AVG(price) FROM products WHERE category = '${c}')`, hint: `price > (SELECT AVG(price) FROM products WHERE category = '${c}')`, hard: 3 };
  },
  (r) => {
    const g = r.pick(REGIONS);
    return { text: `Customers who bought in ${g}: how many different ones are there? One number`, answer: `SELECT COUNT(DISTINCT s.customer_id) FROM sales s JOIN stores st ON st.id = s.store_id WHERE st.region = '${g}'`, hint: 'COUNT(DISTINCT s.customer_id) with a JOIN to the stores', hard: 3 };
  },
];
const sql = (r: Rng, level: 1 | 2 | 3): SqlJob => {
  const db = database('suki');
  const goals: SqlJob['goals'] = [];
  const pool = r.shuffle(QUESTIONS.map((q) => q(r))).filter((q) => q.hard <= level && q.hard >= level - 1);
  for (const q of pool) {
    if (goals.length >= 3) break;
    // An empty answer would look like a mistake.
    const a = ask(db, q.answer);
    if (a.error || !a.rows.length) continue;
    goals.push({ text: q.text, answer: q.answer, hint: q.hint, ...(q.ordered ? { ordered: true } : {}) });
  }
  // The easy one first.
  goals.sort((a, b) => a.answer.length - b.answer.length);
  return {
    kind: 'sql',
    id: 'da-f',
    title: `${goals.length} questions, ${r.pick(['before lunch', 'one coffee', 'no detours', 'one database', 'in a row'])}`,
    who: who(r),
    brief: r.pick(['Ask the database, not me. It has better memory.', 'Three quick ones. Well, quick for you.', 'I could guess it. But then you would shake your head again.']),
    minutes: 6 + level * 2,
    learn: level === 1 ? 'sql-where' : level === 2 ? 'sql-group' : 'sql-sub',
    db: 'suki',
    goals,
    after: thanks(r),
  };
};

/* ------------------------------------------------------ target and result */

const target = (r: Rng, level: 1 | 2 | 3): SheetJob => {
  const n = 4 + level;
  const limit = r.pick([0.8, 0.9, 1]);
  const stores = some(r, STORES, n);
  const rows = stores.map((s) => {
    const t = r.int(8, 40) * 100;
    return [s, t, Math.round(t * r.pick([0.55, 0.7, 0.75, 0.85, 0.95, 1.05, 1.2, 1.4]))] as [string, number, number];
  });
  // One exactly at the line.
  rows[0]![2] = Math.round(rows[0]![1] * limit);
  if (!rows.some((x) => x[2] / x[1] < limit)) rows[1]![2] = Math.round(rows[1]![1] * (limit - 0.2));
  const last = n + 1;
  const end = n + 3;
  const rate = rows.map((x) => x[2] / x[1]);
  const low = rate.map((x) => x < limit - 1e-9);
  const all = rows.reduce((a, x) => a + x[2], 0) / rows.reduce((a, x) => a + x[1], 0);
  const goals: SheetJob['goals'] = [
    { text: 'Column D: result divided by target, for every store', hint: `=C2/B2, then copy it down to D${last}.`, done: (s) => rate.every((x, i) => near(s, `D${i + 2}`, x, 0.001)) && isFormula(s, 'D2'), solve: [['set', 'D2', '=C2/B2'], ['fill', 'D2', `D${last}`]] },
    { text: `Column E: "call" if less than ${limit} was reached, otherwise "ok"`, hint: `=IF(D2<${limit},"call","ok"), then copy it down. Exactly ${limit} is still ok.`, done: (s) => low.every((l, i) => textAt(s, `E${i + 2}`).toLowerCase() === (l ? 'call' : 'ok')) && isFormula(s, 'E2', /IF/i), solve: [['set', 'E2', `=IF(D2<${limit},"call","ok")`], ['fill', 'E2', `E${last}`]] },
    { text: `In E${end}: how many do we have to call?`, hint: `=COUNTIF(E2:E${last},"call")`, done: (s) => near(s, `E${end}`, low.filter(Boolean).length) && isFormula(s, `E${end}`), solve: [['set', `E${end}`, `=COUNTIF(E2:E${last},"call")`]] },
  ];
  if (level > 1) goals.push({ text: `In D${end}: all results together, divided by all targets together`, hint: `=SUM(C2:C${last})/SUM(B2:B${last}). Not the average of the percentages.`, done: (s) => near(s, `D${end}`, all, 0.001) && isFormula(s, `D${end}`, /SUM/i), solve: [['set', `D${end}`, `=SUM(C2:C${last})/SUM(B2:B${last})`]] });
  return {
    kind: 'sheet',
    id: 'da-f',
    title: `Target and result, ${n} stores`,
    who: 'ruben',
    brief: r.pick(['Whom do I have to call? Tell me in one column.', 'Plan and truth, next to each other. I will get a coffee first.', `Below ${limit * 100} percent I pick up the phone.`]),
    minutes: 6 + level * 2,
    learn: 'da-percent',
    name: 'Target and result',
    cols: ['Store', 'Target', 'Result', 'Reached', 'Call?'],
    rows,
    money: 'BC',
    tools: ['fill', 'sort'],
    goals,
    after: r.pick(['I am calling them now. Wish me luck. Or them.', 'Clear. Thank you. And the ones who made it get a call as well, a nice one.', 'No surprises in it. Except one.']),
  };
};

/* ------------------------------------------------------- sums by category */

const pivot = (r: Rng, level: 1 | 2 | 3): SheetJob => {
  const cats = some(r, ['Rice', 'Snacks', 'Drinks', 'Household'], 2 + (level > 1 ? 1 : 0));
  const n = 5 + level;
  const goods = GOODS.filter((g) => cats.includes(g[1]));
  const rows: (string | number)[][] = Array.from({ length: n }, (_, i) => {
    const g = i < cats.length ? goods.find((x) => x[1] === cats[i])! : r.pick(goods);
    return [r.pick(STORES), g[1], r.int(2, 60) * 10];
  });
  const last = n + 1;
  const sum = (c: string) => rows.reduce((a, x) => a + (x[1] === c ? Number(x[2]) : 0), 0);
  const total = rows.reduce((a, x) => a + Number(x[2]), 0);
  const goals: SheetJob['goals'] = cats.map((c, i) => ({
    text: `In F${i + 2}: the sales of "${c}"`,
    hint: `=SUMIF(B2:B${last},E${i + 2},C2:C${last}). E${i + 2} is the cell with the word ${c}.`,
    done: (s) => near(s, `F${i + 2}`, sum(c)) && isFormula(s, `F${i + 2}`),
    solve: [['set', `F${i + 2}`, `=SUMIF(B2:B${last},"${c}",C2:C${last})`]] as SheetJob['goals'][number]['solve'],
  }));
  goals.push({ text: `In G2: which share of everything is "${cats[0]}"?`, hint: `Its sum, divided by the sum of column C: =F2/SUM(C2:C${last})`, done: (s) => near(s, 'G2', sum(cats[0]!) / total, 0.001) && isFormula(s, 'G2'), solve: [['set', 'G2', `=F2/SUM(C2:C${last})`]] });
  rows.forEach((row, i) => i < cats.length && row.push('', cats[i]!));
  return {
    kind: 'sheet',
    id: 'da-f',
    title: `What do we sell? ${n} lines`,
    who: who(r),
    brief: r.pick(['A list from the cash desk. I want it by category.', 'Too many lines, too few answers. Add it up per category, please.', 'How much of it is what? One small table is enough.']),
    minutes: 6 + level * 2,
    learn: 'sheet-count',
    name: 'Sales by category',
    cols: ['Store', 'Category', 'Sales', '', 'Category', 'Total', 'Share'],
    rows,
    money: 'CF',
    tools: ['fill', 'sort'],
    goals,
    after: thanks(r),
  };
};

/* ------------------------------------------------------------- A/B tests */

const abtest = (r: Rng, level: 1 | 2 | 3): CountJob => {
  const na = r.int(4, 12) * 500;
  const nb = r.next() < 0.5 ? na : na + r.pick([500, 1000]);
  const ra = r.int(20, 60) / 10;
  const rb = round2(ra + r.pick([-0.8, -0.4, 0.4, 0.6, 1, 1.4]));
  const [a, b] = [Math.round((na * ra) / 100), Math.round((nb * rb) / 100)];
  const [pa, pb] = [(a / na) * 100, (b / nb) * 100];
  const what = r.pick([['blue button', 'green button'], ['short text', 'long text'], ['photo of rice', 'photo of a family'], ['subject with name', 'subject without name']] as [string, string][]);
  const asks: CountJob['asks'] = [
    { q: `Conversion of A (${what[0]}), in percent?`, is: pa, off: 0.02, unit: 'percent', hint: `${n0(a)} divided by ${n0(na)}.`, why: `${n0(a)} / ${n0(na)} = ${round2(pa)} percent` },
    { q: `Conversion of B (${what[1]}), in percent?`, is: pb, off: 0.02, unit: 'percent', hint: `${n0(b)} divided by ${n0(nb)}.`, why: `${n0(b)} / ${n0(nb)} = ${round2(pb)} percent` },
    { q: 'How many more purchases does the better one bring for every 10,000 visitors? Round it.', is: Math.abs(Math.round((pb - pa) * 100)), off: 1.5, hint: 'The difference of the two rates, for 10,000 people.', why: `${round2(Math.abs(pb - pa))} percent of 10,000 are ${Math.abs(Math.round((pb - pa) * 100))}. ${pb > pa ? 'B' : 'A'} wins` },
  ];
  if (level > 1) asks.push({ q: 'Before the test somebody said: "Only if it is at least 0.5 points better, we switch to B." Do we switch? 1 for yes, 0 for no.', is: pb - pa >= 0.495 ? 1 : 0, hint: 'Is B minus A at least 0.5?', why: pb - pa >= 0.495 ? `B is ${round2(pb - pa)} points better. Yes` : `B minus A is ${round2(pb - pa)}. No, we stay with A` });
  return {
    kind: 'count',
    id: 'da-f',
    title: `${what[0]} or ${what[1]}?`.replace(/^./, (c) => c.toUpperCase()).slice(0, 48),
    who: 'faye',
    brief: r.pick(['Half saw this, half saw that. I have a favourite, but I will not tell you.', 'The test is over! Drum roll, please. And then the numbers.', 'I promised not to look before you have calculated it.']),
    minutes: 5 + level,
    learn: 'da-ab',
    paper: { look: 'screen', head: 'Result of the test, two weeks', table: { head: ['Version', 'Visitors', 'Bought'], rows: [[`A, ${what[0]}`, n0(na), n0(a)], [`B, ${what[1]}`, n0(nb), n0(b)]] } },
    asks,
    after: r.pick(['My favourite has lost. I am very grown up about it.', 'YES! I mean: interesting.', 'So we do what the customers want, and not what I want. Fine. FINE.']),
  };
};

/* ------------------------------------------------------ one good sentence */

const sentence = (r: Rng, level: 1 | 2 | 3): WriteJob => {
  const s = r.pick(STORES);
  const old = r.int(10, 60) * 100;
  const p = r.pick([-40, -25, -20, -10, 10, 20, 25, 50]);
  const now = Math.round(old * (1 + p / 100));
  const up = p > 0;
  const reason = up ? r.pick(['the new bakery opened next to the entrance', 'the store across the street has closed', 'the second cash desk is open']) : r.pick(['the road in front of the store is being repaired', 'the aircon has been broken', 'a new market has opened around the corner']);
  const next = up ? r.pick(['try the same in two other stores', 'order more fresh goods there']) : r.pick(['call the manager and ask what the customers say', 'put a sign and a flyer at the bus stop']);
  const hole = r.pick(['Two days are missing, the upload failed.', 'The visitor counter was broken for a week.', 'The month is only three weeks old.']);
  return {
    kind: 'write',
    id: 'da-f',
    title: `Four sentences about ${s}`,
    who: 'ruben',
    brief: `${s}: ${n0(old)} last month, ${n0(now)} this month. Since the change ${reason}. ${hole} Your idea: ${next}. Write it so that I understand it at a red light.`,
    minutes: 4 + (level > 1 ? 1 : 0),
    learn: 'da-story',
    medium: 'chat',
    to: 'Ruben',
    slots: [
      { ask: 'What happened?', options: [[`${s} sells ${Math.abs(p)} percent ${up ? 'more' : 'less'} than last month: ${n0(now)} instead of ${n0(old)}.`, 1, 'Who, how much, against what'], [`There is something going on in ${s}.`, 0.1, 'Good or bad? He is already nervous'], [`${s} is ${up ? 'exploding' : 'collapsing'}!!!`, 0.1, `${Math.abs(p)} percent, no fire`]] },
      { ask: 'Why?', options: [[`It began when ${reason}. Probably because of it.`, 1, 'What you know, and what you only suspect, neatly separated'], [`It is because ${reason}, that is proven.`, 0.3, 'Is it? It fits, that is all'], ['Nobody knows why.', 0.2, 'You have an idea. Say that it is an idea']] },
      { ask: 'How sure is it?', options: [[`${hole} The direction is clear, the exact number is not.`, 1, 'He knows how much weight he may put on it'], ['The data is perfect.', 0, 'You know better'], ['It could all be wrong.', 0.2, 'Then why did you send it?']] },
      { ask: 'What now?', options: [[`I suggest: ${next}. Okay?`, 1, 'One suggestion, one word as an answer'], ['We should keep an eye on it.', 0.2, 'Whose eye, until when?'], ['What do you think?', 0.4, 'He asked you first']] },
    ],
    after: r.pick(['The light is still red. Thank you.', 'Okay. Do it.', 'I have read it to my wife. She said: at least one of you can write.']),
  };
};

export const families: Family[] = [
  { id: 'da-f-chart', name: 'Which chart?', line: 'The question chooses, not your mood', make: chart },
  { id: 'da-f-sql', name: 'Ask the database', line: 'Three questions, real tables', make: sql },
  { id: 'da-f-dirt', name: 'Raw files', line: 'Find what cannot be true', make: dirt },
  { id: 'da-f-mean', name: 'What is normal?', line: 'Mean, median, and an elephant', make: middle },
  { id: 'da-f-percent', name: 'Percent of what?', line: 'Growth, baskets, conversion', make: percent },
  { id: 'da-f-target', name: 'Target and result', line: 'Who made it, whom do we call?', make: target },
  { id: 'da-f-say', name: 'One good message', line: 'Numbers for people at a red light', make: sentence },
  { id: 'da-f-pivot', name: 'Sums by category', line: 'A small pivot, by hand', from: 2, make: pivot },
  { id: 'da-f-ab', name: 'A or B?', line: 'Read the result of a test', from: 2, make: abtest },
];
