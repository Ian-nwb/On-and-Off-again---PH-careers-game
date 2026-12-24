import type { Rng } from '../../game/engine/rng';
import { isFormula, near, textAt } from '../../work/sheet';
import type { CountJob, EncodeJob, HuntJob, InboxJob, JournalJob, MatchJob, SheetJob } from '../../work/types';
import { SHOPS, filipino, money, round2, some } from '../shared/names';
import type { Family } from '../types';
import { A } from './jobs';

const n0 = (n: number) => n.toLocaleString('en-US');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November'];
const SUPPLIERS = ['Paint World', 'Northern Cement', 'Mang Tomas Tools', 'Office Corner', 'Mill and Sons', 'Bright Ideas', 'Islas Plastics', 'Sugbo Paper', 'Luzon Coffee', 'Davao Cocoa'];
const boss = (r: Rng) => r.pick(['cely', 'pia', 'berto'] as const);

/* --------------------------------------------------------- sort papers */

type Mail = InboxJob['mails'][number];
const TRAYS = ['Sales', 'Purchases', 'Costs', 'Private', 'Ask the owner'];
const PAPERS: ((r: Rng, shop: string) => Mail)[] = [
  (r, shop) => ({ from: shop, subject: `Invoice 0${r.int(400, 990)}, ${r.int(1, 28)} March`, body: `To: ${filipino(r).name}. ${money(r.int(4, 60) * 45)}. ${r.pick(['Paid in cash.', 'Payable in 15 days.', 'Paid by e-wallet.'])}`, act: 'Sales', why: 'We wrote it, so we sold it. Paid or not does not matter.' }),
  (r, shop) => ({ from: r.pick(SUPPLIERS), subject: `Invoice ${r.int(2000, 9000)}`, body: `To: ${shop}. ${r.int(10, 80)} pieces for the shelf. ${money(r.int(20, 240) * 55)}. Payable in 30 days.`, act: 'Purchases', why: 'Goods that will be sold again.' }),
  (r) => ({ from: r.pick(['Power company', 'Water company', 'Phone company']), subject: `Bill for ${r.pick(MONTHS)}`, body: `Store. ${money(r.int(90, 520) * 10)}. Please pay within 10 days.`, act: 'Costs', why: 'The store has used it up.' }),
  (r) => ({ from: 'Quikfuel', subject: `Invoice ${r.int(88000, 99000)}`, body: `Diesel for the delivery van. ${money(r.int(700, 2600))}.`, act: 'Costs', why: 'Diesel for deliveries is a cost.' }),
  (r) => ({ from: r.pick(['St. Agnes School', 'Dr. Pilar, dentist', 'Bahay Pizza', 'Toy Planet']), subject: r.pick(['For the family', 'For Angel', 'Saturday']), body: `${money(r.int(3, 80) * 100)}. Paid with the card of the store.`, act: 'Private', why: 'It was paid with the money of the store, but it has nothing to do with it.', fatal: ['Costs'] }),
  (r) => ({ from: 'A piece of cardboard', subject: `"${r.pick(['Jun 500', '3 pcs', 'pd. Tue', 'the usual'])}"`, body: 'No name, no date. Something is spilled on it.', act: 'Ask the owner', why: 'Who, what, when? Without that it is a riddle, not a paper.' }),
  (r, shop) => ({ from: 'Mrs. Lim, landlady', subject: `Rent for ${r.pick(MONTHS)}`, body: `Store of ${shop}. ${money(r.int(8, 22) * 1000)}.`, act: 'Costs', why: 'Rent of the store.' }),
  (r) => ({ from: 'Office Corner', subject: 'Paper, folders, stamps', body: `For the office. ${money(r.int(180, 1400))}.`, act: 'Costs', why: 'Used up in the office, not for the shelf.' }),
  (r, shop) => ({ from: shop, subject: `Invoice 0${r.int(100, 399)}, to a school`, body: `Delivered on ${r.int(2, 27)} March, not paid yet. ${money(r.int(40, 190) * 50)}.`, act: 'Sales', why: 'Delivered is sold.' }),
  (r) => ({ from: r.pick(SUPPLIERS), subject: 'Invoice without a name', body: `To: (empty). ${money(r.int(30, 90) * 100)}. Is that ours at all?`, act: 'Ask the owner', why: 'If our name is not on it, it is not our paper yet.' }),
];
const sorting = (r: Rng, level: 1 | 2 | 3): InboxJob => {
  const shop = r.pick(SHOPS);
  const seen = new Set<string>();
  const mails = r
    .shuffle(PAPERS)
    .map((p) => p(r, shop))
    .filter((m) => !seen.has(m.subject) && !!seen.add(m.subject))
    .slice(0, 5 + level);
  return {
    kind: 'inbox',
    id: 'bk-f',
    title: `A bag from ${shop}`.slice(0, 48),
    who: boss(r),
    brief: r.pick(['A rice bag full of paper. Every one into its tray, please.', 'This came with the tricycle, without a word. Sort it before the fan blows it away.', 'Two weeks of a small shop. Some of it is not even about the shop.']),
    minutes: 5 + level,
    learn: 'bk-docs',
    rules: ['Sales: invoices of the shop itself', 'Purchases: goods for the shelf', 'Costs: everything that is used up', 'Private: the family', 'Ask: no name, no date, not readable'],
    acts: TRAYS,
    mails,
    after: r.pick(['The bag is empty. I nearly miss it.', 'All in their trays. Now the fan may blow.', 'You did not even ask about the cardboard. Good.']),
  };
};

/* -------------------------------------------------------------- entries */

type Paper = JournalJob['papers'][number];
const ENTRIES: ((r: Rng, shop: string) => Paper)[] = [
  (r, shop) => {
    const x = r.int(5, 90) * 120;
    return { paper: { look: 'invoice', head: shop, sub: `Invoice 0${r.int(100, 990)}`, rows: [['To', filipino(r).name], ['Goods', money(x)]], total: [['Total', money(x)]], foot: 'Paid in cash' }, dr: [[A.cash, x]], cr: [[A.sales, x]], why: 'Cash comes in, a sale on the right.' };
  },
  (r, shop) => {
    const x = r.int(5, 90) * 150;
    return { paper: { look: 'invoice', head: shop, sub: `Invoice 0${r.int(100, 990)}`, rows: [['To', filipino(r).name], ['Goods', money(x)]], total: [['Total', money(x)]], foot: `Payable in ${r.pick([15, 30])} days` }, dr: [[A.ar, x]], cr: [[A.sales, x]], why: 'Sold, but not paid: the customer owes it to us.' };
  },
  (r) => {
    const x = r.int(5, 90) * 130;
    return { paper: { look: 'statement', head: 'Bank transfer received', rows: [['From', filipino(r).name], ['For', `Invoice 0${r.int(100, 990)} of last month`], ['Amount', money(x)]] }, dr: [[A.bank, x]], cr: [[A.ar, x]], why: 'The sale was entered last month. Now only the debt of the customer goes away.' };
  },
  (r, shop) => {
    const x = r.int(10, 160) * 110;
    return { paper: { look: 'invoice', head: r.pick(SUPPLIERS), sub: `Invoice ${r.int(2000, 9000)}`, rows: [['To', shop], ['Goods for sale', money(x)]], total: [['Total', money(x)]], foot: 'Payable in 30 days' }, dr: [[A.stock, x]], cr: [[A.ap, x]], why: 'More goods on the shelf, and we owe the supplier.' };
  },
  (r) => {
    const x = r.int(10, 160) * 110;
    return { paper: { look: 'statement', head: 'Bank transfer', rows: [['To', r.pick(SUPPLIERS)], ['For', `Invoice ${r.int(2000, 9000)}, already in the books`], ['Amount', money(x)]] }, dr: [[A.ap, x]], cr: [[A.bank, x]], why: 'The goods were entered before. Now the debt goes away.' };
  },
  (r) => {
    const x = r.int(14, 90) * 50;
    return { paper: { look: 'receipt', head: 'Quikfuel', rows: [['Diesel for deliveries', money(x)]], total: [['Total', money(x)]], foot: 'Cash' }, dr: [[A.fuel, x]], cr: [[A.cash, x]], why: 'A cost on the left, less cash on the right.' };
  },
  (r) => {
    const x = r.int(20, 99) * 50;
    return { paper: { look: 'statement', head: 'Power company', sub: r.pick(MONTHS), rows: [['Taken from the bank account', money(x)]] }, dr: [[A.power, x]], cr: [[A.bank, x]], why: 'A cost, paid from the bank.' };
  },
  (r) => {
    const x = r.int(1, 12) * 1000;
    return { paper: { look: 'note', head: 'Note from the drawer', hand: [`Took ${n0(x)} ${r.pick(['for the birthday', 'for school', 'for the wedding', 'for my mother'])}`] }, dr: [[A.draw, x]], cr: [[A.cash, x]], why: 'The owner takes something for himself. Drawings, never a cost.' };
  },
  (r) => {
    const x = r.int(2, 30) * 5000;
    return { paper: { look: 'statement', head: 'Bank statement', rows: [['From the savings of the owner', money(x)], ['For', 'the shop']] }, dr: [[A.bank, x]], cr: [[A.capital, x]], why: 'The owner puts money in. That is capital, not a sale.' };
  },
  (r) => {
    const a = r.int(20, 120) * 100;
    const i = r.int(4, 30) * 50;
    return { paper: { look: 'statement', head: 'Bank, loan', rows: [['Payment', money(a + i)], ['Of this, interest', money(i)], ['Of this, for the loan', money(a)]] }, dr: [[A.loan, a], [A.intexp, i]], cr: [[A.bank, a + i]], why: 'Only the interest is a cost.' };
  },
  (r) => {
    const now = r.int(2, 12) * 500;
    const later = r.int(3, 20) * 500;
    return { paper: { look: 'invoice', head: r.pick(SUPPLIERS), sub: `Invoice ${r.int(2000, 9000)}`, rows: [['Goods for sale', money(now + later)], ['Paid now in cash', money(now)], ['Rest in 30 days', money(later)]], total: [['Total', money(now + later)]] }, dr: [[A.stock, now + later]], cr: [[A.cash, now], [A.ap, later]], why: 'All goods on the left. On the right: what was paid, and what we still owe.' };
  },
  (r) => {
    const x = r.int(6, 70) * 1000;
    return { paper: { look: 'invoice', head: 'Office Corner', rows: [[r.pick(['Freezer', 'Shelf system', 'Computer', 'Delivery bike']), money(x)]], total: [['Total', money(x)]], foot: 'Paid by bank transfer. It should last for years' }, dr: [[A.equip, x]], cr: [[A.bank, x]], why: 'It helps for years, so it is equipment.' };
  },
];
const entries = (r: Rng, level: 1 | 2 | 3): JournalJob => {
  const shop = r.pick(SHOPS);
  const papers = r
    .shuffle(ENTRIES)
    .slice(0, 2 + level)
    .map((e) => e(r, shop));
  const need = new Set(papers.flatMap((p) => [...p.dr, ...p.cr].map((x) => x[0])));
  const more = r.shuffle([A.cash, A.bank, A.ar, A.ap, A.sales, A.supplies, A.draw, A.stock, A.rent].filter((x) => !need.has(x))).slice(0, 2 + level);
  const order: string[] = Object.values(A);
  return {
    kind: 'journal',
    id: 'bk-f',
    title: `${papers.length} papers from ${shop}`.slice(0, 48),
    who: boss(r),
    brief: r.pick(['Into the journal with them. What gets more, what gets less?', 'The morning mail. Take your time, the numbers do not run away.', 'Fresh papers. Debit is left, coffee is right behind you.']),
    minutes: 5 + papers.length * 2,
    learn: 'bk-journal',
    accounts: [...need, ...more].sort((a, b) => order.indexOf(a) - order.indexOf(b)),
    papers,
    after: r.pick(['Balanced to the centavo.', 'Left equals right, and the world is in order.', 'I would sign that.']),
  };
};

/* ------------------------------------------------------- bank and books */

const recon = (r: Rng, level: 1 | 2 | 3): MatchJob => {
  const m = r.pick(['Mar', 'Apr', 'May', 'Jul', 'Aug', 'Oct']);
  const reasons = ['Check not cashed yet', 'Deposit still on the way', 'We did not know it, write an entry'];
  const n = 2 + level;
  const used = new Set<number>();
  const sum = () => {
    for (;;) {
      const x = r.int(12, 260) * 100 + r.pick([0, 0, 50, 25]);
      if (!used.has(x)) return used.add(x), x;
    }
  };
  let day = 1;
  let check = r.int(1000, 1900);
  const left: MatchJob['left']['rows'] = [];
  const right: MatchJob['right']['rows'] = [];
  const pairs: MatchJob['pairs'] = [];
  for (let i = 0; i < n; i++) {
    day += r.int(1, 4);
    const x = sum();
    const isCheck = r.next() < 0.5;
    const who = r.pick(SUPPLIERS);
    left.push([`l${i}`, isCheck ? `${day} ${m}, check ${++check}, ${who}` : `${day} ${m}, deposit`, money(isCheck ? -x : x)]);
    right.push([`r${i}`, isCheck ? `${day + r.int(1, 4)} ${m.toUpperCase()} CHK ${check}` : `${day} ${m.toUpperCase()} DEP`, money(isCheck ? -x : x)]);
    pairs.push([`l${i}`, `r${i}`]);
  }
  const [out, way, fee] = [sum(), sum(), r.int(1, 9) * 50];
  left.push(['out', `28 ${m}, check ${check + 1}, ${r.pick(SUPPLIERS)}`, money(-out)]);
  left.push(['way', `30 ${m}, deposit`, money(way)]);
  right.push(['fee', `30 ${m.toUpperCase()} SERVICE CHARGE`, money(-fee)]);
  const rest: Record<string, string> = { out: reasons[0]!, way: reasons[1]!, fee: reasons[2]! };
  if (level > 1) {
    right.push(['cust', `27 ${m.toUpperCase()} TRF FROM ${filipino(r).last.toUpperCase()}`, money(sum())]);
    rest.cust = reasons[2]!;
  }
  const bank = r.int(300, 990) * 100 + r.int(0, 99);
  return {
    kind: 'match',
    id: 'bk-f',
    title: `${m}: the bank and the book`,
    who: r.pick(['cely', 'pia'] as const),
    brief: r.pick(['My favourite game. Find the pairs, then tell me why the rest is there.', 'The statement is here. What do they know that we do not know?', `${r.pick(SHOPS)}, one month. It has to fit in the end. It always does.`]),
    minutes: 7 + level * 2,
    learn: 'bk-bank',
    left: { title: 'Our bank book', rows: left },
    right: { title: 'Bank statement', rows: r.shuffle(right) },
    pairs,
    reasons,
    rest,
    end: { q: `The bank says ${n0(bank)} at the end. What is the true balance?`, is: bank + way - out, hint: 'Plus the deposit on the way, minus the check that is not cashed yet. The fee is already off.', why: `${n0(bank)} + ${n0(way)} - ${n0(out)} = ${n0(bank + way - out)}` },
    after: r.pick(['Fits. Life is beautiful.', 'To the centavo. I will sleep like a baby.', 'And with that, the month may go home.']),
  };
};

/* ------------------------------------------------------------- payslips */

const payslip = (r: Rng, level: 1 | 2 | 3): CountJob => {
  const p = filipino(r);
  // Only pay that stands exactly on a step of the SSS table.
  const pay = (level === 1 ? r.int(20, 38) : level === 2 ? r.int(44, 60) : r.int(60, 68)) * 500;
  const [sss, phic, hdmf] = [pay * 0.05, pay * 0.025, 200];
  const off = round2(sss + phic + hdmf);
  const left = round2(pay - off);
  const tax = left > 20833 ? round2((left - 20833) * 0.15) : 0;
  const asks: CountJob['asks'] = [
    { q: `SSS for ${p.first}?`, is: sss, unit: 'pesos', hint: '5 percent. Take 10 percent and halve it.', why: `${n0(pay)} x 0.05 = ${n0(sss)}` },
    { q: 'What do the three take off together?', is: off, off: 0.01, unit: 'pesos', hint: `SSS, then PhilHealth with 2.5 percent, then 200 for Pag-IBIG.`, why: `${n0(sss)} + ${n0(phic)} + 200 = ${n0(off)}` },
  ];
  if (level > 1) asks.push({ q: 'How much tax? Two decimals. If there is none, write 0.', is: tax, off: 0.06, unit: 'pesos', hint: `After the three, ${n0(left)} are left. Only what is over 20,833 is taxed, with 15 percent.`, why: tax ? `(${n0(left)} - 20,833) x 0.15 = ${money(tax)}` : `${n0(left)} is below 20,833, so there is no tax` });
  asks.push({ q: `What does ${p.first} get on payday?`, is: round2(left - tax), off: 0.06, unit: 'pesos', hint: 'The pay minus everything that is taken off.', why: `${n0(pay)} - ${money(round2(off + tax))} = ${money(round2(left - tax))}` });
  if (level > 2) asks.push({ q: `And what does ${p.first} cost the owner, with his share? SSS 10 percent plus 30, PhilHealth 2.5 percent, Pag-IBIG 200.`, is: pay * 1.125 + 230, off: 0.01, unit: 'pesos', hint: 'The full pay, plus his three parts.', why: `${n0(pay)} + ${n0(pay * 0.1 + 30)} + ${n0(phic)} + 200 = ${n0(pay * 1.125 + 230)}` });
  return {
    kind: 'count',
    id: 'bk-f',
    title: `Payslip for ${p.name}`,
    who: boss(r),
    brief: r.pick([`${p.first} started this month. Make it right the first time, people remember that.`, 'Payday is on Friday, and Friday comes every week faster.', `${p.first} asked me what will be left. I said: ask our new genius.`]),
    minutes: 5 + level * 2,
    learn: 'bk-deduct',
    paper: { look: 'note', head: p.name, rows: [['Pay a month', n0(pay)], ['SSS', '5%'], ['PhilHealth', '2.5%'], ['Pag-IBIG', '200'], ...(level > 1 ? ([['Tax', '15% of what is over 20,833 after these three']] as [string, string][]) : [])], foot: 'Rules of 2026' },
    asks,
    after: r.pick(['Right to the centavo. That is respect.', 'On time and correct. Nobody will ever thank you for it. I do.', 'Folded, signed, handed over with a smile.']),
  };
};

/* ------------------------------------------------------------------ VAT */

const vat = (r: Rng, level: 1 | 2 | 3): CountJob => {
  const shop = r.pick(SHOPS);
  const s = r.int(20, 160) * 5000;
  const b = r.int(10, Math.max(11, Math.floor((s / 5000) * 0.8))) * 5000;
  const lost = r.int(1, 9) * 1000;
  const v = (x: number) => round2(x * 1.12);
  const asks: CountJob['asks'] = [
    { q: 'Sales without VAT?', is: s, off: 0.5, unit: 'pesos', hint: 'Divide by 1.12.', why: `${n0(v(s))} / 1.12 = ${n0(s)}` },
    { q: 'How much output VAT is that?', is: round2(s * 0.12), off: 0.5, unit: 'pesos', hint: 'With VAT minus without VAT.', why: `${n0(v(s))} - ${n0(s)} = ${n0(round2(s * 0.12))}` },
    { q: 'How much input VAT can be taken off?', is: round2(b * 0.12), off: 0.5, unit: 'pesos', hint: `Only what has a VAT invoice. ${n0(v(b))} / 1.12, and the rest is VAT.`, why: `${n0(v(b))} - ${n0(b)} = ${n0(round2(b * 0.12))}` },
    { q: 'What has to be paid?', is: round2((s - b) * 0.12), off: 0.5, unit: 'pesos', hint: 'Output minus input.', why: `${n0(round2(s * 0.12))} - ${n0(round2(b * 0.12))} = ${n0(round2((s - b) * 0.12))}` },
  ];
  if (level > 1) asks.push({ q: 'And what did the purchases without an invoice cost extra?', is: round2(lost * 0.12), off: 0.5, unit: 'pesos', hint: 'The VAT that is hidden in them.', why: `${n0(v(lost))} / 1.12 = ${n0(lost)}, so ${n0(round2(lost * 0.12))} are lost` });
  const q = r.int(1, 4);
  return {
    kind: 'count',
    id: 'bk-f',
    title: `VAT, quarter ${q}`,
    who: boss(r),
    brief: `${shop}. ${r.pick(['Everything on the paper is with VAT. Divide, do not multiply.', 'The date is on the calendar in red. Calculate it, I will file it.', 'Twelve percent, four questions, one coffee.'])}`,
    minutes: 6 + level,
    learn: 'bk-vat',
    paper: { look: 'statement', head: shop, sub: `Quarter ${q}, with 12% VAT in it`, rows: [['Sales', n0(v(s))], ['Purchases with VAT invoice', n0(v(b))], ...(level > 1 ? ([['Purchases without invoice', n0(v(lost))]] as [string, string][]) : [])] },
    asks,
    after: r.pick(['Filed. The tax office can come and drink coffee.', 'Not a peso too much, not a peso too little.', 'Good. And tell them about the missing invoices. Again.']),
  };
};

/* ------------------------------------------------------ check an invoice */

const GOODS: [string, number][] = [['Paint, white', 480], ['Paint, blue', 510], ['Brush', 45], ['Tape', 28], ['Cement, bag', 215], ['Nails, box', 45], ['Hammer', 280], ['Lamp', 165], ['Rope, 10 m', 95], ['Bucket', 85], ['Sandpaper', 12], ['Gloves', 60]];
const checkInvoice = (r: Rng, level: 1 | 2 | 3): HuntJob => {
  const goods = some(r, GOODS, 4 + level);
  const qty = goods.map(() => r.int(2, 24) * 2);
  const bad = new Set(some(r, goods.map((_, i) => i), level));
  const wrong: HuntJob['wrong'] = [];
  const rows = goods.map(([name, price], i) => {
    let [q, p, a] = [qty[i]!, price, qty[i]! * price];
    if (bad.has(i)) {
      const how = r.int(0, 2);
      if (how === 0) {
        q += r.pick([2, 4, 10]);
        a = q * p;
        wrong.push({ at: i, why: `${qty[i]} came, ${q} are on the invoice.` });
      } else if (how === 1) {
        p += r.pick([5, 10, 20]);
        a = q * p;
        wrong.push({ at: i, why: `The price is ${price}, not ${p}.` });
      } else {
        a += r.pick([100, 200, 90, 1000]);
        wrong.push({ at: i, why: `${q} x ${p} is ${n0(q * p)}, not ${n0(a)}.` });
      }
    }
    return [name, String(q), String(p), n0(a)];
  });
  return {
    kind: 'hunt',
    id: 'bk-f',
    title: `Invoice ${r.int(1100, 9900)}: is it right?`,
    who: boss(r),
    brief: r.pick(['Before anybody pays: compare it with what really came. Suppliers are nice people who cannot calculate.', 'Boy signed for the delivery. The invoice came a day later. Do they know each other?', 'I have a feeling. My feelings are worth about 800 pesos a month.']),
    minutes: 4 + level,
    learn: 'bk-buy',
    ask: level === 1 ? 'One line is wrong. Tap it.' : `${level} lines are wrong. Tap them.`,
    source: { look: 'form', head: 'Delivery receipt and price list', sub: 'Signed by Boy', rows: goods.map(([name, price], i) => [name, `${qty[i]} pieces at ${price}`]) },
    table: { head: ['Item', 'Qty', 'Price', 'Amount'], rows },
    wrong,
    after: r.pick(['They said "oh". They always say "oh".', 'That paid for lunch. For everybody.', 'New invoice is on its way. The right one.']),
  };
};

/* ------------------------------------------------------- trial balances */

const trial = (r: Rng, level: 1 | 2 | 3): HuntJob => {
  const accounts: [string, 'left' | 'right'][] = [['Cash', 'left'], ['Bank', 'left'], ['Receivable', 'left'], ['Inventory', 'left'], ['Payable', 'right'], ['Loan', 'right'], ['Sales', 'right'], ['Rent', 'left'], ['Salaries', 'left']];
  const sums = accounts.map(() => (r.int(1, 9) * 10 + r.pick([1, 2, 3, 4, 5, 6, 7, 8])) * 1000 + r.int(1, 9) * 100);
  const bad = some(r, accounts.map((_, i) => i), 1 + (level > 1 ? 1 : 0) + (level > 2 ? 1 : 0));
  const wrong: HuntJob['wrong'] = [];
  const rows = accounts.map(([name, side], i) => {
    let x = sums[i]!;
    let at = side;
    if (bad.includes(i)) {
      const how = r.int(0, 2);
      const s = String(x);
      if (how === 0 && s[0] !== s[1]) {
        x = Number(s[1]! + s[0]! + s.slice(2));
        wrong.push({ at: i, why: `${n0(sums[i]!)}, not ${n0(x)}. Two digits swapped, and the difference can be divided by 9.` });
      } else if (how === 1) {
        at = side === 'left' ? 'right' : 'left';
        wrong.push({ at: i, why: `${name} belongs on the ${side === 'left' ? 'debit' : 'credit'} side. On the wrong side it counts double.` });
      } else {
        x = x / 10;
        wrong.push({ at: i, why: `A zero is missing: ${n0(sums[i]!)}, not ${n0(x)}.` });
      }
    }
    return [name, at === 'left' ? n0(x) : '', at === 'right' ? n0(x) : ''];
  });
  return {
    kind: 'hunt',
    id: 'bk-f',
    title: `Trial balance, ${r.pick(MONTHS)}`,
    who: r.pick(['cely', 'pia'] as const),
    brief: r.pick(['It does not balance. It never does on the first try. Compare it with the ledger.', 'Something was copied wrong. Do not add up everything again, look for footprints.', `${r.pick(SHOPS)}. Left is not right, and that is not right.`]),
    minutes: 5 + level,
    learn: 'bk-trial',
    ask: wrong.length === 1 ? 'One row does not agree with the ledger. Tap it.' : `${wrong.length} rows do not agree with the ledger. Tap them.`,
    source: { look: 'statement', head: 'Balances in the ledger', rows: accounts.map(([name, side], i) => [name, `${n0(sums[i]!)} ${side}`]) },
    table: { head: ['Account', 'Debit', 'Credit'], rows },
    wrong: wrong.sort((a, b) => Number(a.at) - Number(b.at)),
    after: r.pick(['Balanced. I can hear angels.', 'Found in minutes. The last one searched for two days.', 'It was the zero. It is always the zero.']),
  };
};

/* ------------------------------------------------------------- encoding */

const encode = (r: Rng, level: 1 | 2 | 3): EncodeJob => {
  const n = 2 + level;
  const broken = level > 1 ? r.int(0, n - 1) : -1;
  const from = some(r, SUPPLIERS, n);
  const m = r.pick(['March', 'April', 'May', 'August', 'October']);
  const records: EncodeJob['records'] = from.map((name, i) => {
    const net = r.int(8, 180) * 100;
    const tax = net * 0.12;
    const no = String(r.int(1200, 9800));
    const date = `${r.int(1, 28)} ${m}`;
    const hurt = i === broken ? r.pick(['vat', 'no'] as const) : null;
    return {
      paper: {
        look: hurt === 'vat' ? 'receipt' : 'invoice',
        head: name,
        sub: hurt === 'no' ? 'VAT invoice no. #### (torn off)' : hurt === 'vat' ? `Receipt ${no}` : `VAT invoice ${no}`,
        rows: [['Date', date], [r.pick(['Goods', 'Delivery', 'Material']), money(net)], ...(hurt === 'vat' ? [] : ([['VAT 12%', money(tax)]] as [string, string][]))],
        total: [['Total', money(hurt === 'vat' ? net : net + tax)]],
      },
      is: { no: hurt === 'no' ? '?' : no, date, from: name, net: String(net), vat: hurt === 'vat' ? '?' : String(tax) },
    };
  });
  return {
    kind: 'encode',
    id: 'bk-f',
    title: `${n} invoices for the purchase book`,
    who: boss(r),
    brief: r.pick(['Into the purchase book, please. If something is missing on the paper, mark it. Do not make it up.', 'Clean fingers, clean numbers. No calculating what is not there.', 'A small stack before lunch. Finish each paper before you answer the phone.']),
    minutes: 5 + level * 2,
    learn: 'bk-docs',
    form: [
      { id: 'no', label: 'Number' },
      { id: 'date', label: 'Date' },
      { id: 'from', label: 'Supplier' },
      { id: 'net', label: 'Without VAT', type: 'number' },
      { id: 'vat', label: 'VAT', type: 'number' },
    ],
    records,
    rules: ['Amounts without commas', 'No VAT on the paper or number torn off: mark the field'],
    after: r.pick(['No mistakes. I checked twice, because I did not believe it.', 'Fast and right. Usually you only get one of the two.', 'The purchase book sends its regards.']),
  };
};

/* ---------------------------------------------------------------- aging */

const aging = (r: Rng, level: 1 | 2 | 3): SheetJob => {
  const n = 4 + level;
  const limit = r.pick([15, 30, 30, 45]);
  const who = some(r, SHOPS, n);
  const days = who.map(() => r.int(0, 80));
  days[0] = limit;
  days[1] = limit + r.int(3, 40);
  const sums = who.map(() => r.int(12, 260) * 50);
  const order = r.shuffle(who.map((_, i) => i));
  const rows: (string | number)[][] = order.map((i) => [who[i]!, days[i]!, sums[i]!]);
  const last = n + 1;
  const late = rows.map((x) => Number(x[1]) > limit);
  const total = rows.reduce((a, x, i) => a + (late[i] ? Number(x[2]) : 0), 0);
  const all = rows.reduce((a, x) => a + Number(x[2]), 0);
  const count = late.filter(Boolean).length;
  const end = n + 3;
  const goals: SheetJob['goals'] = [
    { text: `In D2: "late" if it is more than ${limit} days, otherwise "ok"`, hint: `=IF(B2>${limit},"late","ok")`, done: (s) => /^(late|ok)$/i.test(textAt(s, 'D2')) && isFormula(s, 'D2', /IF/i), solve: [['set', 'D2', `=IF(B2>${limit},"late","ok")`]] },
    { text: 'The same for everybody', hint: `Copy D2 down to D${last}. Exactly ${limit} days is not late yet.`, done: (s) => late.every((l, i) => textAt(s, `D${i + 2}`).toLowerCase() === (l ? 'late' : 'ok')), solve: [['fill', 'D2', `D${last}`]] },
    { text: `In C${end}: how much money is late?`, hint: `=SUMIF(D2:D${last},"late",C2:C${last})`, done: (s) => near(s, `C${end}`, total) && isFormula(s, `C${end}`), solve: [['set', `C${end}`, `=SUMIF(D2:D${last},"late",C2:C${last})`]] },
  ];
  if (level > 1) goals.push({ text: `In B${end}: how many of them are late?`, hint: `=COUNTIF(D2:D${last},"late")`, done: (s) => near(s, `B${end}`, count) && isFormula(s, `B${end}`), solve: [['set', `B${end}`, `=COUNTIF(D2:D${last},"late")`]] });
  if (level > 2) goals.push({ text: `In D${end}: which share of all open money is late?`, hint: `=C${end}/SUM(C2:C${last})`, done: (s) => near(s, `D${end}`, total / all, 0.001) && isFormula(s, `D${end}`), solve: [['set', `D${end}`, `=C${end}/SUM(C2:C${last})`]] });
  return {
    kind: 'sheet',
    id: 'bk-f',
    title: `Who is late? ${n} customers`,
    who: boss(r),
    brief: r.pick([`Monday is phone day. More than ${limit} days is late. Whom do we call?`, `They all said "tomorrow". Let the sheet say who is over ${limit} days.`, 'Money that sleeps in other people\'s pockets. Wake it up.']),
    minutes: 8 + level * 2,
    learn: 'bk-chase',
    name: 'Open invoices',
    cols: ['Customer', 'Days', 'Amount', 'Status'],
    rows,
    money: 'C',
    tools: ['fill', 'sort'],
    goals,
    after: r.pick(['Three calls, two promises, one transfer. A good Monday.', 'I will call them myself. They are afraid of me.', 'Now I know who gets coffee and who does not.']),
  };
};

export const families: Family[] = [
  { id: 'bk-f-sort', name: 'A bag of papers', line: 'Sales, costs, or grandma\'s dentist?', make: sorting },
  { id: 'bk-f-entry', name: 'Into the journal', line: 'Debit left, credit right', make: entries },
  { id: 'bk-f-check', name: 'Check the invoice', line: 'Before anybody pays it', make: checkInvoice },
  { id: 'bk-f-encode', name: 'The purchase book', line: 'Encode it, do not invent it', make: encode },
  { id: 'bk-f-recon', name: 'Bank against book', line: 'Find the pairs, explain the rest', make: recon },
  { id: 'bk-f-pay', name: 'Payslips', line: 'From gross to net', make: payslip },
  { id: 'bk-f-aging', name: 'Who is late?', line: 'Open invoices in a sheet', make: aging },
  { id: 'bk-f-trial', name: 'It does not balance', line: 'Follow the footprints', from: 2, make: trial },
  { id: 'bk-f-vat', name: 'Twelve percent', line: 'Output, input, and what has to be paid', from: 2, make: vat },
];
