import type { Rng } from '../../game/engine/rng';
import { bestPlan, endOf } from '../../work/plan';
import { isFormula, near } from '../../work/sheet';
import { bestShop, wants } from '../../work/shop';
import type { BoardJob, Card, CountJob, EncodeJob, HuntJob, InboxJob, PlanJob, PlanTask, SheetJob, ShopJob } from '../../work/types';
import { SHOPS, filipino, some } from '../shared/names';
import type { Family } from '../types';

type Level = 1 | 2 | 3;
const n0 = (n: number) => n.toLocaleString('en-US');
const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const boss = (r: Rng) => r.pick(['charing', 'charing', 'gigi', 'cely'] as const);
const done = (r: Rng) => r.pick(['Good. And now eat something, you look thin.', 'That is right. I have calculated along in my head.', 'Clean. You could open a second cart. Do not do it yet.', 'So that is how you do it without a wig shop.', 'I will show that to Buboy. He will cry, but he needs it.', 'You did not guess. That is all I wanted to see.']);

/** What people sell: cost and usual price of one. */
const GOODS: [one: string, many: string, cost: number, usual: number][] = [
  ['turon', 'turon', 9, 20],
  ['banana cue', 'banana cue', 7, 15],
  ['cup of arroz caldo', 'cups of arroz caldo', 16, 40],
  ['iced coffee', 'iced coffees', 14, 35],
  ['stick of fish balls', 'sticks of fish balls', 6, 15],
  ['cheese roll', 'cheese rolls', 11, 25],
  ['glass of halo-halo', 'glasses of halo-halo', 28, 65],
  ['cup of calamansi juice', 'cups of calamansi juice', 5, 15],
  ['egg sandwich', 'egg sandwiches', 17, 40],
  ['box of pancit', 'boxes of pancit', 32, 70],
  ['ensaymada', 'ensaymadas', 13, 30],
  ['bag of peanuts', 'bags of peanuts', 8, 20],
];
const capital = (s: string) => `${s[0]!.toUpperCase()}${s.slice(1)}`;

/* ------------------------------------------------------------ the stand */

const NEWS: [news: string, rush: number][] = [
  ['A normal day, as it stands in the book.', 1],
  ['Nothing special. The guard yawns.', 0.95],
  ['Payday. There is a line at the bank machine.', 1.8],
  ['Two days before payday. Everybody is counting coins.', 0.7],
  ['It has been raining since five, and it does not look as if it wants to stop.', 0.5],
  ['Signal number one, half of the offices are working from home.', 0.55],
  ['The school next door has a sports day, parents everywhere.', 1.7],
  ['The canteen upstairs is closed today, the cook has a wedding.', 1.6],
  ['A free lunch for everybody on the fourth floor. From the boss.', 0.65],
  ['A concert in the yard this evening. The first people are already coming at noon.', 1.9],
  ['Road works, the jeepneys stop one street further away.', 0.7],
  ['Somebody famous has posted a photo of the street.', 1.5],
  ['A public holiday. The offices are empty, but the church is full.', 0.75],
  ['The stand on the other side has overslept.', 1.35],
];
const EXTRAS: [id: string, name: string, share: number, lift: number, why: string][] = [
  ['sign', 'A bigger sign', 0.12, 0.2, 'People see you from further away.'],
  ['shade', 'A sunshade for the line', 0.16, 0.22, 'Fewer people walk away in the heat.'],
  ['chat', 'Orders by group chat', 0.05, 0.1, 'The offices order together.'],
  ['song', 'A loudspeaker with a jingle', 0.3, 0.04, 'People hear you. They do not come because of it.'],
  ['gold', 'Cups with a golden edge', 0.45, 0.06, 'Pretty, and gone after one drink.'],
];
const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** The same rules that a fair day has to follow, whatever comes out of the dice. */
function fairShop(j: ShopJob): boolean {
  const best = bestShop(j);
  return (
    best.length === j.days.length &&
    best.reduce((s, d) => s + d.profit, 0) > j.fixed * 1.5 &&
    best.some((d) => d.make < j.make[0]) &&
    new Set(best.map((d) => d.make)).size > 1 &&
    best.every((d) => d.price > j.price[0] && d.price < j.price[1]) &&
    j.days.every((_, i) => wants(j, i, j.usual, []) > 4)
  );
}
const stand = (r: Rng, level: Level): ShopJob => {
  for (;;) {
    const [one, many, cost, usual] = r.pick(GOODS);
    const crowd = r.int(8, 18) * 5;
    const from = r.int(0, 6);
    const step = usual >= 40 ? 5 : usual >= 25 ? 2 : 1;
    const low = Math.floor((usual * 0.6) / step) * step;
    const high = low + Math.ceil((usual * 1.75 - low) / step) * step;
    const care = r.pick([1.4, 1.5, 1.6, 1.8]);
    const fixed = r.int(3, 9) * 40;
    const most = Math.ceil((crowd * 2.3) / 10) * 10;
    const news = some(r, NEWS, 2 + level);
    const j: ShopJob = {
      kind: 'shop',
      id: 'biz-f',
      title: r.pick([`${capital(many)}, ${2 + level} days`, 'A cart, a price, a crowd', `${2 + level} mornings at the gate`]),
      who: 'charing',
      brief: r.pick([
        `This time ${many}. One costs you ${cost} pesos, people here are used to ${usual}. The place costs ${fixed} a day. Read the news before you go to the market.`,
        `A friend of mine is on vacation, and you are looking after her stand. ${capital(many)}. She says ${usual} pesos is normal. The rest you decide.`,
        `Let us see if it was luck last time. ${capital(many)}, ${fixed} pesos for the place each day, and a week that does what it wants.`,
      ]),
      minutes: 6 + level * 3,
      level,
      learn: r.pick(['biz-test', 'biz-price', 'biz-even', 'biz-year']),
      goods: [one, many],
      cost,
      fixed,
      cash: Math.ceil((crowd * 0.9 * cost + fixed) / 100) * 100 + r.int(0, 3) * 100,
      price: [low, high, step],
      make: [most, most > 120 ? 10 : 5],
      crowd,
      usual,
      care,
      days: news.map(([text, rush], i) => ({ name: WEEK[(from + i) % 7]!, news: text, rush })),
      after: done(r),
    };
    if (level > 1) {
      const income = crowd * (usual - cost) * news.length;
      j.extras = some(r, EXTRAS, level).map(([id, name, share, lift, why]) => ({ id, name, price: Math.max(40, Math.round((income * share) / 20) * 20), lift, why }));
    }
    if (fairShop(j)) return j;
  }
};

/* --------------------------------------------------------------- numbers */

const RECIPES: [goods: string, parts: [string, number, number][]][] = [
  ['ensaymadas', [['Flour', 40, 90], ['Butter and eggs', 80, 160], ['Cheese and sugar', 50, 110], ['Oven, gas', 20, 60], ['Boxes', 20, 70]]],
  ['tote bags', [['Canvas', 300, 700], ['Thread and handles', 60, 160], ['Print', 80, 240], ['Labels', 20, 60]]],
  ['cheese rolls', [['Flour', 40, 80], ['Cheese', 90, 180], ['Sugar and eggs', 40, 90], ['Gas', 20, 50], ['Bags', 15, 40]]],
  ['jars of chili garlic', [['Chili and garlic', 180, 420], ['Oil', 60, 140], ['Jars', 120, 260], ['Labels', 30, 80], ['Gas', 20, 50]]],
  ['candles', [['Wax', 200, 450], ['Scent', 80, 180], ['Glasses', 150, 320], ['Boxes', 40, 100]]],
  ['turon', [['Bananas', 90, 180], ['Wrappers', 50, 110], ['Sugar and langka', 60, 130], ['Oil and gas', 70, 150], ['Paper bags', 30, 70]]],
];
const costing = (r: Rng, level: Level): CountJob => {
  const [goods, parts] = r.pick(RECIPES);
  const good = r.pick([20, 25, 30, 36, 40, 45, 48]);
  const lost = level === 1 ? 0 : r.int(1, 6);
  const rows = parts.map(([name, a, b]): [string, number] => [name, r.int(a, b)]);
  // Comes out even, so that nobody argues about centavos.
  const raw = rows.reduce((s, x) => s + x[1], 0);
  const each = Math.max(2, Math.ceil(raw / good));
  rows[0]![1] += each * good - raw;
  const sum = each * good;
  const price = Math.ceil((each * r.pick([1.8, 2, 2.2, 2.5, 3])) / 5) * 5;
  const left = price - each;
  return {
    kind: 'count',
    id: 'biz-f',
    title: `What does one of them cost?`,
    who: boss(r),
    brief: `${r.pick(SHOPS)} makes ${goods} and says "about ${Math.max(1, each - r.int(2, 4))} pesos each". I do not believe a word. Here is what was really used${lost ? `, and ${lost} went wrong` : ''}.`,
    minutes: 3 + level,
    level,
    learn: level === 3 ? 'biz-price' : 'biz-cost',
    paper: { look: 'note', head: `One batch: ${good + lost} ${goods}`, rows: rows.map(([a, b]): [string, string] => [a, n0(b)]), ...(lost ? { hand: [`${lost} cannot be sold`] } : {}) },
    asks: [
      { q: 'What did the batch cost?', is: sum, unit: 'pesos', hint: 'Add up all lines.', why: `Together ${n0(sum)}` },
      { q: `What does one cost that you can ${lost ? 'really ' : ''}sell?`, is: each, off: 0.05, unit: 'pesos', hint: lost ? `Only the good ones count: ${good + lost} minus ${lost}.` : `Divide by ${good}.`, why: `${n0(sum)} / ${good} = ${each}` },
      ...(level > 1 ? [{ q: `They sell for ${price}. What is left on each?`, is: left, off: 0.05, unit: 'pesos', hint: 'Price minus cost.', why: `${price} - ${each} = ${left}` }] : []),
      ...(level > 2 ? [{ q: 'And what is the margin in percent of the price?', is: round((left / price) * 100, 1), off: 0.6, unit: 'percent', hint: 'What is left, divided by the price, times 100.', why: `${left} / ${price} = ${round((left / price) * 100, 1)} percent` }] : []),
    ],
    after: done(r),
  };
};

const PLACES = ['the gate', 'the market', 'the terminal', 'the school', 'the clinic', 'the church', 'the harbour', 'the office tower'];
const bell = (r: Rng, level: Level): CountJob => {
  const [one, many, cost, usual] = r.pick(GOODS);
  const left = usual - cost;
  const need = r.int(9, 40);
  const fixed = need * left;
  const place = r.pick(PLACES);
  const could = need + r.int(5, 45);
  const wage = r.int(12, 45) * left;
  const less = r.pick([2, 3, 4, 5].filter((x) => x < left - 1));
  return {
    kind: 'count',
    id: 'biz-f',
    title: 'When does the bell ring?',
    who: boss(r),
    brief: r.pick([`A stand at ${place}: ${many}. From which one on does it belong to you?`, `Somebody wants to rent ${place} and sell ${many} there. He says it will work out "somehow". Help him.`, `Before you sign anything for ${place}, take the pencil.`]),
    minutes: 3 + level,
    level,
    learn: 'biz-even',
    paper: { look: 'note', head: `At ${place}`, rows: [['Costs a day, always', `${n0(fixed)} pesos`], [`One ${one} costs`, `${cost}`], ['Price', `${usual}`], ['Could sell a day', `${could}`]] },
    asks: [
      { q: 'What is left on one?', is: left, off: 0.05, unit: 'pesos', hint: 'Price minus cost.', why: `${usual} - ${cost} = ${left}` },
      { q: 'How many have to be sold to pay the day?', is: need, unit: 'pieces', hint: `${n0(fixed)} divided by what is left on one.`, why: `${n0(fixed)} / ${left} = ${need}` },
      { q: 'What is left in the evening if everything goes as planned?', is: (could - need) * left, unit: 'pesos', hint: 'Every piece above the bell brings you the full amount.', why: `${could} - ${need} = ${could - need} pieces, times ${left} = ${n0((could - need) * left)}` },
      ...(level > 1 ? [{ q: `You also want to earn ${n0(wage)} a day for yourself. How many is it then?`, is: need + wage / left, unit: 'pieces', hint: 'Add your wage to the costs, then divide.', why: `(${n0(fixed)} + ${n0(wage)}) / ${left} = ${need + wage / left}` }] : []),
      ...(level > 2 ? [{ q: `Now lower the price by ${less} pesos. How many until the bell rings? Round up`, is: Math.ceil(fixed / (left - less)), unit: 'pieces', hint: `Only ${left - less} are left on one.`, why: `${n0(fixed)} / ${left - less} = ${round(fixed / (left - less), 1)}, so ${Math.ceil(fixed / (left - less))}` }] : []),
    ],
    after: done(r),
  };
};

const THINGS = ['jar of ube jam', 'canvas bag', 'set of candles', 'bamboo lamp', 'bag of banana chips', 'knitted octopus', 'coffee, 250 g', 'chili garlic oil', 'wooden spoon set', 'laptop sleeve'];
const market = (r: Rng, level: Level): CountJob => {
  const price = r.int(8, 40) * 20;
  const share = r.pick([8, 10, 12, 14, 15]);
  const flat = r.pick([0, 5, 5, 8, 10]);
  const pack = r.int(8, 28);
  const goods = Math.round((price * r.pick([0.3, 0.35, 0.4, 0.45])) / 5) * 5;
  const fee = round((price * share) / 100 + flat);
  const left = round(price - fee - goods - pack);
  const off = r.pick([10, 15, 20]);
  const sale = round(price * (1 - off / 100));
  const saleFee = round((sale * share) / 100 + flat);
  const saleLeft = round(sale - saleFee - goods - pack);
  const thing = r.pick(THINGS);
  return {
    kind: 'count',
    id: 'biz-f',
    title: 'What does the marketplace leave you?',
    who: r.pick(['buboy', 'cely'] as const),
    brief: r.pick([`Online shop, one ${thing}. "${price} pesos!" they shout. And what arrives in the end?`, `One ${thing} for ${price} pesos. The marketplace wants its share first. Calculate it before somebody buys a new phone from it.`, `They sell a ${thing} on the marketplace. I would like to know what is REALLY left.`]),
    minutes: 3 + level,
    level,
    learn: 'biz-fees',
    paper: { look: 'screen', head: `One ${thing}`, sub: 'Invented fees, but calculated like the real ones', rows: [['Price', n0(price)], ['Commission', `${share} %`], ...(flat ? [['Fixed fee for each order', `${flat}`] as [string, string]] : []), ['Making it', `${goods}`], ['Box and tape', `${pack}`]] },
    asks: [
      { q: 'What does the marketplace keep?', is: fee, off: 0.06, unit: 'pesos', hint: `${share} percent of ${price}${flat ? `, plus ${flat}` : ''}.`, why: `${round((price * share) / 100)}${flat ? ` + ${flat}` : ''} = ${fee}` },
      { q: 'What is left for you?', is: left, off: 0.1, unit: 'pesos', hint: 'Price minus fees, minus making it, minus the box.', why: `${price} - ${fee} - ${goods} - ${pack} = ${left}` },
      ...(level > 1 ? [{ q: `A campaign: ${off} percent off, you pay for it. What does the customer pay?`, is: sale, off: 0.06, unit: 'pesos', hint: `${off} percent of ${price} is ${round((price * off) / 100)}.`, why: `${price} - ${round((price * off) / 100)} = ${sale}` }, { q: 'And what is left then?', is: saleLeft, off: 0.1, unit: 'pesos', hint: 'Calculate the fees again, from the new price.', why: `${sale} - ${saleFee} - ${goods} - ${pack} = ${saleLeft}` }] : []),
    ],
    after: done(r),
  };
};

const REASONS = ['rent', 'wages', 'a new freezer', 'the permit', 'ingredients for a big order', 'repairs', 'taxes', 'a second pan'];
const ahead = (r: Rng, level: Level): CountJob => {
  const count = 2 + level;
  const start = r.int(10, 60) * 100;
  let box = start;
  const rows = Array.from({ length: count }, (_, i) => {
    const plus = r.int(30, 120) * 100;
    // One of the later weeks hurts.
    const minus = i === count - 2 ? plus + box - r.int(-25, 12) * 100 : r.int(25, 100) * 100;
    box += plus - minus;
    return { plus, minus, box, why: r.pick(REASONS) };
  });
  const low = Math.min(...rows.map((x) => x.box));
  return {
    kind: 'count',
    id: 'biz-f',
    title: `The next ${count} weeks`,
    who: 'cely',
    brief: r.pick([`${r.pick(SHOPS)}: a good business, and still sometimes nothing in the box. Look ahead with them.`, 'On paper it is a profit. But paper cannot buy rice. How much is in the box at the end of each week?', 'Do that every Sunday, it takes ten minutes. If it is below zero, type the minus.']),
    minutes: 3 + level,
    level,
    learn: 'biz-cash',
    paper: { look: 'note', head: 'Looking ahead', sub: `In the box today: ${n0(start)}`, table: { head: ['Week', 'Comes in', 'Goes out', 'Mostly for'], rows: rows.map((x, i) => [`${i + 1}`, n0(x.plus), n0(x.minus), x.why]) } },
    asks: [
      ...rows.map((x, i) => ({ q: `End of week ${i + 1}?`, is: x.box, unit: 'pesos', hint: `${n0(i ? rows[i - 1]!.box : start)} plus ${n0(x.plus)} minus ${n0(x.minus)}.`, why: `${n0(i ? rows[i - 1]!.box : start)} + ${n0(x.plus)} - ${n0(x.minus)} = ${n0(x.box)}` })),
      ...(level > 1 ? [{ q: 'How much would be missing so that at least 1,000 are always in the box? Type 0 if nothing', is: Math.max(0, 1000 - low), unit: 'pesos', hint: 'Look for the lowest number, and how far it is from 1,000.', why: `The lowest is ${n0(low)}, so ${n0(Math.max(0, 1000 - low))}` }] : []),
    ],
    after: done(r),
  };
};

/* -------------------------------------------------------------- the box */

const till = (r: Rng, level: Level): SheetJob => {
  const count = 4 + level;
  const start = r.pick([300, 500, 800, 1000]);
  const wrong = r.int(1, count - 1);
  const gap = r.pick([-200, -150, -100, -80, -50, 50, 100]);
  const rows = Array.from({ length: count }, (_, i) => {
    const sales = r.int(40, 260) * 10;
    const out = r.pick([0, 0, 120, 240, 85, 310]);
    return [WEEK[i % 7]!.slice(0, 3), start, sales, out, '', start + sales - out + (i === wrong ? gap : 0)];
  });
  const end = count + 1;
  const should = (i: number) => start + Number(rows[i]![2]) - Number(rows[i]![3]);
  const sum = rows.reduce((s, x) => s + Number(x[2]), 0);
  return {
    kind: 'sheet',
    id: 'biz-f',
    title: 'Does the box agree?',
    who: 'cely',
    brief: `${r.pick(SHOPS)} counts the box every evening. On one day something is wrong. ${r.pick(['Let the table find it.', 'I already see it. Do you?', 'Do not tell me "about". The box does not know that word.'])}`,
    minutes: 5 + level * 2,
    level,
    learn: 'biz-pocket',
    name: 'Cash box',
    cols: ['Day', 'In the morning', 'Cash sales', 'Paid out', 'Should be', 'Counted', 'Difference'],
    rows,
    money: 'BCDEFG',
    tools: ['fill'],
    goals: [
      { text: 'E2: what should be in the box in the evening?', hint: 'Morning plus sales minus paid out: =B2+C2-D2', done: (s) => near(s, 'E2', should(0)) && isFormula(s, 'E2'), solve: [['set', 'E2', '=B2+C2-D2']] },
      { text: `Copy it down to E${end}`, hint: `Copy E2 down to E${end}.`, done: (s) => near(s, `E${end}`, should(count - 1)) && near(s, 'E3', should(1)) && isFormula(s, `E${end}`), solve: [['fill', 'E2', `E${end}`]] },
      { text: `G2 to G${end}: counted minus should be`, hint: '=F2-E2, then copy it down.', done: (s) => near(s, `G${wrong + 2}`, gap) && near(s, 'G2', 0) && isFormula(s, `G${end}`), solve: [['set', 'G2', '=F2-E2'], ['fill', 'G2', `G${end}`]] },
      ...(level > 1 ? [{ text: `C${end + 2}: all sales together`, hint: `=SUM(C2:C${end})`, done: (s: Parameters<SheetJob['goals'][number]['done']>[0]) => near(s, `C${end + 2}`, sum) && isFormula(s, `C${end + 2}`), solve: [['set', `C${end + 2}`, `=SUM(C2:C${end})`]] as SheetJob['goals'][number]['solve'] }] : []),
    ],
    after: `${rows[wrong]![0]}, ${gap > 0 ? `${gap} pesos too much. Somebody has got too little change` : `${-gap} pesos missing. Now you know which day you have to ask about`}.`,
  };
};

/* ------------------------------------------------------------- messages */

type Mail = InboxJob['mails'][number];
const ACTS = ['Answer today', 'Pay', 'Calendar', 'Report as scam', 'Delete'];
const letters = (r: Rng, level: Level): InboxJob => {
  const p = () => filipino(r);
  const day = () => `${r.int(2, 28)} ${r.pick(['March', 'May', 'July', 'September', 'October'])}`;
  const real: ((r: Rng) => Mail)[] = [
    (x) => { const a = p(); const n = x.int(2, 9) * 10; return { from: a.name, address: 'chat', subject: `${n} pieces for ${WEEK[x.int(0, 5)]}`, body: x.pick([`Hi! We need ${n} for our team, at ${x.int(1, 5)} PM. Is that possible?`, `For a birthday: ${n} pieces. Could you also write a card?`]), act: 'Answer today', why: 'An order. Whoever answers first gets it.' }; },
    (x) => { const a = p(); return { from: a.name, address: 'chat', subject: x.pick(['Two were missing', 'It arrived cold', 'Wrong order']), body: x.pick(['I ordered ten, there were eight. I am not angry, I only wanted to tell you.', 'Half an hour late and cold. What do we do now?', 'That was not mine! Somebody else has my cheese ones now.']), act: 'Answer today', why: 'A complaint that is answered today is forgotten tomorrow.' }; },
    (x) => { const n = x.int(8, 40) * 30; return { from: x.pick(['Mrs. Go', 'Gas and Go', 'Paper World']), address: 'billing@supplier.example', subject: `Delivery of ${day()}, ${n0(n)} pesos`, body: `As agreed: ${n0(n)} pesos, payable by Saturday, the same way as always.`, act: 'Pay', why: 'You know them, you got the goods, and the way is the usual one.' }; },
    (x) => { const n = x.int(9, 30) * 60; return { from: 'Landlord', address: 'santiago.realty@mail.example', subject: `Place at the gate, ${n0(n)} for this month`, body: 'As in the contract, by the 5th. Thank you for always being on time.', act: 'Pay', why: 'It stands in your contract.' }; },
    (x) => ({ from: 'BIR reminder in your own app', address: 'my calendar', subject: `Income tax for the quarter, due ${x.pick(['15 May', '15 August', '15 November'])}`, body: 'In two weeks. You need the sales and the costs of all three months for it.', act: 'Calendar', why: 'A real date. Block an evening for it now.' }),
    (x) => ({ from: 'City health office', address: 'health@cityhall.example', subject: `Health check, ${day()}`, body: `Your health certificate runs out. Your appointment: ${x.int(8, 11)} AM, window ${x.int(2, 9)}. Please bring the old one.`, act: 'Calendar', why: 'Without the certificate you must not touch any food.' }),
    (x) => ({ from: 'Fire station', address: 'inspection@firestation.example', subject: `Inspection on ${day()}`, body: `Between ${x.int(9, 11)} and noon. Please have the extinguisher ready, and the exit clear.`, act: 'Calendar', why: 'They come only once. Be there.' }),
  ];
  const bad: ((r: Rng) => Mail)[] = [
    () => ({ from: 'DTI Renewal Team', address: 'dti@name-renewal-ph.example', subject: 'Your business name will be DELETED today', body: 'Confirm within 2 hours with your bank details. Final notice!', act: 'Report as scam', why: 'It is valid for five years, and no office asks for bank details like that.', fatal: ['Pay'] }),
    (x) => ({ from: `${x.pick(['Mrs. Go', 'Paper World', 'Gas and Go'])} (new number)`, address: '0999 555 0' + x.int(100, 199), subject: 'New account, urgent', body: 'Please send this week\'s payment to this e-wallet from now on. We have changed the bank. Do not call, we are in a meeting.', act: 'Report as scam', why: 'New account, in a hurry, "do not call". Call the old number.', fatal: ['Pay'] }),
    (x) => ({ from: 'EasyCash', address: 'approved@easycash.example', subject: `APPROVED: ${x.int(2, 9)}0,000 pesos`, body: 'You did not even have to apply! Only a processing fee of 1,500 in advance, and access to your contacts.', act: 'Report as scam', why: 'Whoever wants money in advance has none to lend.', fatal: ['Pay'] }),
    () => ({ from: 'E-wallet support', address: 'support@wallet-check.example', subject: 'Your wallet is blocked', body: 'To unblock it, send us the code that you will receive by text message now.', act: 'Report as scam', why: 'The code is the key. Nobody who works there asks for it.' }),
    () => ({ from: 'Customer "Maria"', address: 'chat', subject: 'Paid too much by mistake', body: 'Hi, I sent 5,000 instead of 500, see the screenshot. Please send back 4,500 quickly, my child is in hospital!', act: 'Report as scam', why: 'Look into your account, not at the screenshot. Nothing has arrived.', fatal: ['Pay'] }),
  ];
  const junk: ((r: Rng) => Mail)[] = [
    (x) => ({ from: 'Award committee', address: 'winner@best-of-asia.example', subject: 'You have been nominated!', body: `Trophy and certificate for only ${n0(x.int(9, 25) * 1000)} pesos.`, act: 'Delete', also: ['Report as scam'], why: 'If the winner has to pay, it is a shop for trophies.' }),
    (x) => ({ from: 'Follower Factory', address: 'boost@followers.example', subject: `${x.int(2, 9)},000 followers by tomorrow`, body: 'Real people! From countries that you have never heard of!', act: 'Delete', also: ['Report as scam'], why: 'They will never buy a banana from you.' }),
    () => ({ from: 'Office World', address: 'news@officeworld.example', subject: 'Pens, 3 for 2', body: 'Only this week. Also in green.', act: 'Delete', why: 'Advertising. You have pens.' }),
  ];
  const mails = r.shuffle([...some(r, real, 2 + level), ...some(r, bad, level === 1 ? 1 : 2), ...some(r, junk, 1)].map((f) => f(r)));
  const seen = new Set<string>();
  return {
    kind: 'inbox',
    id: 'biz-f',
    title: r.pick(['Messages before the oil is hot', 'Everybody has your address', 'Ten minutes for the mail']),
    who: r.pick(['gigi', 'charing'] as const),
    brief: r.pick(['Customers, offices, and people who want your money. Who is who?', 'Sort them quickly, there is somebody at the cart.', 'I have looked over your shoulder. One of them is not honest.']),
    minutes: 3 + level,
    level,
    learn: 'biz-fix',
    rules: ['Orders and complaints: answer today', 'Bills that you know: pay', 'Offices with a real date: into the calendar', 'In a hurry, wants money or a code: report it'],
    acts: ACTS,
    mails: mails.filter((m) => !seen.has(m.subject) && seen.add(m.subject)),
    after: done(r),
  };
};

/* -------------------------------------------------------------- choosing */

const WISHES: [text: string, pesos: [number, number], use: [number, number]][] = [
  ['Ingredients for the next week', [16, 30], [16, 20]],
  ['Used second pan', [8, 18], [11, 17]],
  ['Repair of the cart', [6, 14], [9, 15]],
  ['Fire extinguisher', [7, 10], [10, 14]],
  ['Bigger cooler box', [9, 16], [6, 11]],
  ['Price list that can be read from far away', [3, 7], [7, 11]],
  ['Advertisement in the area', [3, 9], [3, 9]],
  ['T-shirts with a logo', [10, 20], [2, 5]],
  ['Neon sign', [25, 45], [4, 8]],
  ['A helper for three afternoons', [18, 26], [9, 16]],
  ['Better boxes for deliveries', [5, 11], [6, 10]],
  ['A course in bookkeeping', [6, 15], [5, 10]],
  ['Thermometer for the oil', [2, 4], [5, 8]],
  ['Umbrella for the line', [6, 13], [5, 10]],
];
const spend = (r: Rng, level: Level): BoardJob => {
  for (;;) {
    const cards: Card[] = some(r, WISHES, 6 + level).map(([text, [a, b], [c, d]], i) => ({ id: `w${i}`, text, col: 'wish', size: r.int(a, b) * 100, worth: r.int(c, d) }));
    if (level > 1) cards[0] = { ...cards[0]!, must: true, why: 'She has promised it to a customer.' };
    const all = cards.reduce((s, c) => s + c.size!, 0);
    const limit = Math.round((all * r.pick([0.45, 0.5, 0.55, 0.6])) / 500) * 500;
    if (all < limit * 1.3 || (cards[0]!.must && cards[0]!.size! > limit * 0.6)) continue;
    return {
      kind: 'board',
      id: 'biz-f',
      title: `${n0(limit)} pesos, and too many wishes`,
      who: 'charing',
      brief: r.pick([`${r.pick(SHOPS)} has ${n0(limit)} pesos and this list. The number on the right says how much good it does. Choose what brings the most.`, `Everything is important, everybody says. ${n0(limit)} pesos. So what is REALLY important?`, `Help them to spend ${n0(limit)} pesos so that they are not sorry about it next month.`]),
      minutes: 4 + level,
      level,
      learn: 'biz-start',
      cols: [{ id: 'wish', name: 'Wishes' }, { id: 'buy', name: 'Buy it' }],
      fill: { into: 'buy', limit, unit: ['peso', 'pesos'], worth: 'points' },
      rules: [`At most ${n0(limit)} pesos`, ...(level > 1 ? [`"${cards[0]!.text}" has to be in it, that has been promised`] : [])],
      cards,
      after: done(r),
    };
  }
};

/* --------------------------------------------------------------- orders */

const orders = (r: Rng, level: Level): EncodeJob => {
  const list = some(r, GOODS, 1 + level).map(([, many, , usual]) => {
    const a = filipino(r);
    const qty = r.int(2, 15) * 10;
    const day = `${r.int(3, 27)} ${r.pick(['August', 'September', 'November'])}`;
    const total = qty * usual;
    const lost = level > 1 && r.next() < 0.4 ? r.pick(['date', 'pay'] as const) : null;
    const pay = r.pick(['Half now', 'On delivery', 'Paid']);
    const said = { 'Half now': 'I will send you half of it now.', 'On delivery': 'I will pay when it arrives.', Paid: 'I have already sent all of it with the e-wallet.' }[pay]!;
    const words = [
      `${r.pick(['Hi! This is', 'Good morning,', 'Hello, my name is'])} ${a.name}.`,
      r.pick([`Could we get ${qty} ${many}? ${usual} pesos each, right?`, `We would like ${qty} ${many}, for ${usual} each, as it says on your page.`]),
      ...(lost === 'date' ? [r.pick(['For our party, soon.', 'I will tell you the day later.'])] : [`It is for ${day}.`]),
      ...(lost === 'pay' ? [r.pick(['How does it work with paying?', 'We will talk about the money later.'])] : [said]),
    ];
    return { a, words, is: { to: a.name, what: many, qty: String(qty), total: String(total), date: lost === 'date' ? '?' : day, pay: lost === 'pay' ? '?' : pay } };
  });
  return {
    kind: 'encode',
    id: 'biz-f',
    title: list.length > 1 ? `${list.length} orders out of the chat` : 'One order out of the chat',
    who: r.pick(['gigi', 'cely', 'buboy'] as const),
    brief: r.pick(['Orders out of the chat, into the list. Otherwise on that day nobody knows what to fry.', 'Please write them down properly, with the total. If somebody has not said something, mark it.', 'A chat is not a list. Make one out of it.']),
    minutes: 3 + level * 2,
    level,
    learn: 'biz-deal',
    form: [
      { id: 'to', label: 'Name' },
      { id: 'what', label: 'What', type: 'pick', options: [...new Set([...list.map((x) => x.is.what), ...some(r, GOODS, 3).map((g) => g[1])])].sort() },
      { id: 'qty', label: 'Pieces', type: 'number' },
      { id: 'total', label: 'Total in pesos', type: 'number' },
      { id: 'date', label: 'Date' },
      { id: 'pay', label: 'Payment', type: 'pick', options: ['Half now', 'On delivery', 'Paid'] },
    ],
    records: list.map((x) => ({ paper: { look: 'screen' as const, head: 'Chat', text: x.words }, is: x.is })),
    rules: ['Total: pieces times price', 'Not said: mark it, and we ask'],
    after: done(r),
  };
};

/* --------------------------------------------------------------- permits */

const KINDS: [what: string, needs: string[]][] = [
  ['a carinderia with four tables', ['health', 'fire']],
  ['a laundry shop', ['fire', 'water']],
  ['a stall for fruit', ['health']],
  ['a bakery in the garage', ['health', 'fire', 'power']],
  ['a repair shop for phones', ['fire']],
  ['a small gym', ['fire', 'power', 'water']],
];
const permits = (r: Rng, level: Level): PlanJob => {
  const [what, extra] = r.pick(KINDS);
  const owner = filipino(r);
  const from = r.int(1, 12);
  const days = Array.from({ length: 16 }, (_, i) => `${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i % 5]} ${from + i + Math.floor(i / 5) * 2}`);
  const own: Record<string, PlanTask> = {
    health: { id: 'health', name: 'Health certificate', len: r.int(1, 3), who: 'Clinic' },
    fire: { id: 'fire', name: 'Fire inspection', len: r.int(1, 2), who: 'Inspector', needs: ['brgy'] },
    water: { id: 'water', name: 'Water tested', len: r.int(2, 3), who: 'Laboratory' },
    power: { id: 'power', name: 'Electrician checks the lines', len: r.int(1, 2), who: 'Electrician' },
  };
  const tasks: PlanTask[] = [
    { id: 'name', name: 'Name at the DTI', len: 1, who: owner.first },
    { id: 'lease', name: 'Rental contract', len: r.int(1, 2), who: 'Landlord' },
    { id: 'brgy', name: 'Barangay clearance', len: 1, who: owner.first, needs: ['name', 'lease'] },
    ...extra.map((x) => own[x]!),
    { id: 'hall', name: 'Mayor\'s permit', len: r.int(2, 4), who: 'City hall', needs: ['brgy', ...extra] },
    { id: 'bir', name: 'Register with the BIR', len: 1, who: owner.first, needs: ['hall'] },
    { id: 'inv', name: 'Invoices printed', len: r.int(1, 3), who: 'Print shop', needs: ['bir'] },
  ];
  if (level > 1) tasks[1] = { ...tasks[1]!, from: [r.int(1, 2), 'The landlord only comes back on that day'] };
  if (level > 2) tasks.push({ id: 'sign', name: 'Paint the sign', len: r.int(1, 3), who: 'Buboy', needs: ['name'] });
  const base: PlanJob = { kind: 'plan', id: 'biz-f', title: `Papers for ${what}`.slice(0, 48), who: 'gigi', brief: '', minutes: 6 + level, level, learn: 'biz-city', days, deadline: days.length - 1, tasks };
  const end = endOf(base, bestPlan(base)!);
  const air = level === 1 ? 2 : level === 2 ? 1 : 0;
  const shown = days.slice(0, Math.min(days.length, end + air + 1));
  const deadline = Math.min(shown.length - 1, end - 1 + air);
  return {
    ...base,
    days: shown,
    deadline,
    brief: `${owner.name} wants to open ${what}, and all papers have to be there on ${shown[deadline]}. ${r.pick(['What can be done side by side? Nobody likes waiting twice.', 'You know the way by now. Show it to them.', 'If they do it one after the other, they will still be standing there at Christmas.'])}`,
    after: r.pick(['That is the way. I would have drawn it exactly like that.', 'Two things at the same time, and nobody has to run. Beautiful.', 'I will print that and hang it up next to window 4.']),
  };
};

/* ---------------------------------------------------------------- prices */

const labels = (r: Rng, level: Level): HuntJob => {
  const want = r.pick([40, 45, 50]);
  const count = 5 + level;
  const list = some(r, GOODS, count);
  const bad = new Set(some(r, list.map((_, i) => i), level === 1 ? 2 : 3));
  const rows = list.map(([one, , cost], i) => {
    const low = bad.has(i) ? r.pick([-0.1, 0.1, 0.2, 0.3]) : r.pick([want / 100 + 0.06, want / 100 + 0.12, 0.7]);
    let price = Math.round(cost / (1 - low));
    // Rounding must not turn a good one into a bad one.
    if (!bad.has(i)) while ((price - cost) / price < want / 100 + 0.02) price++;
    return { one, cost, price, share: (price - cost) / price };
  });
  return {
    kind: 'hunt',
    id: 'biz-f',
    title: 'Prices that do not feed anybody',
    who: r.pick(['cely', 'charing'] as const),
    brief: `${r.pick(SHOPS)} has made a new price list. ${r.pick(['With the heart, I am afraid. Look at it with your head.', 'Some of these prices are presents.', 'They sell a lot, and there is never anything left. I have an idea why.'])}`,
    minutes: 3 + level,
    level,
    learn: 'biz-price',
    ask: `Tap every line on which less than ${want} percent of the price is left.`,
    source: { look: 'note', head: 'How to calculate it', rows: [['Left', 'price minus cost'], ['In percent', 'left divided by the price'], ['Quick check', `the cost must be at most ${100 - want} percent of the price`]] },
    table: { head: ['Item', 'Costs', 'Price'], rows: rows.map((x) => [capital(x.one), String(x.cost), String(x.price)]) },
    wrong: rows.flatMap((x, i) => (x.share < want / 100 ? [{ at: i, why: `${capital(x.one)}: ${x.price} - ${x.cost} = ${x.price - x.cost}, that is ${Math.round(x.share * 100)} percent.` }] : [])),
    after: done(r),
  };
};

export const families: Family[] = [
  { id: 'biz-f-shop', name: 'At the stand', line: 'Price, amount, weather, payday', make: stand },
  { id: 'biz-f-cost', name: 'What does one cost?', line: 'Down to the paper bag', make: costing },
  { id: 'biz-f-even', name: 'The bell', line: 'From which piece on is it yours?', make: bell },
  { id: 'biz-f-tag', name: 'Price lists', line: 'Find the presents', make: labels },
  { id: 'biz-f-till', name: 'The cash box', line: 'Should be, is, difference', make: till },
  { id: 'biz-f-flow', name: 'Weeks ahead', line: 'Profit is not money', from: 2, make: ahead },
  { id: 'biz-f-inbox', name: 'The mail of an owner', line: 'Orders, offices, crooks', make: letters },
  { id: 'biz-f-orders', name: 'Orders', line: 'Out of the chat, into the list', make: orders },
  { id: 'biz-f-fill', name: 'Too many wishes', line: 'Little money, long list', make: spend },
  { id: 'biz-f-papers', name: 'Permits', line: 'Which window first?', from: 2, make: permits },
  { id: 'biz-f-fees', name: 'Selling online', line: 'Commission, box, campaign', from: 2, make: market },
];
