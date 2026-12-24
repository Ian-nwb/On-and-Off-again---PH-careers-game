import type { ChartJob, CountJob, EncodeJob, JournalJob, MatchJob, SheetJob } from '../../work/types';
import { isFormula, near, textAt } from '../../work/sheet';
import { A } from './jobs';

export const double: MatchJob = {
  kind: 'match',
  id: 'bk-double',
  title: 'Paint World sends a list',
  who: 'pia',
  brief: 'Paint World says that Berto still owes them something. On the left what we have paid, on the right their invoices. I have a feeling that we were too good to them.',
  minutes: 10,
  learn: 'bk-control',
  left: { title: 'What we paid', rows: [['p1', '12 Mar, invoice 2231', '5,760.00'], ['p2', '14 Mar, invoice 2236', '4,480.00'], ['p3', '19 Mar, invoice 2236', '4,480.00'], ['p4', '25 Mar, invoice 2240', '5,000.00']] },
  right: { title: 'Invoices of Paint World', rows: [['i1', '2231, 4 March', '5,760.00'], ['i2', '2236, 14 February', '4,480.00'], ['i3', '2240, 11 March, rest', '5,000.00'], ['i4', '2244, 18 March', '11,200.00']] },
  pairs: [['p1', 'i1'], ['p2', 'i2'], ['p4', 'i3']],
  reasons: ['Not paid yet, payable in 30 days', 'Paid twice, get it back or count it against the next one', 'We never bought that'],
  rest: { p3: 'Paid twice, get it back or count it against the next one', i4: 'Not paid yet, payable in 30 days' },
  end: { q: 'They want 11,200. How much do we really still have to pay?', is: 6720, hint: 'Take off what was paid twice.', why: '11,200 - 4,480 = 6,720' },
  after: 'They said sorry and "it can happen". It can. That is why there is a stamp that says PAID.',
};

export const thirteenth: CountJob = {
  kind: 'count',
  id: 'bk-13th',
  title: 'December makes everybody nervous',
  who: 'berto',
  brief: 'The 13th month! Lorna was here all year, Boy only since May, and Jun left in September. Do I have to pay Jun, too? Tell me before my wife goes shopping.',
  minutes: 9,
  learn: 'bk-wtax',
  paper: { look: 'form', head: 'Basic pay this year', table: { head: ['Name', 'Months', 'Pay a month'], rows: [['Lorna', '12', '24,000'], ['Boy', '8', '18,000'], ['Jun, left on 30 Sept.', '9', '16,000']] }, foot: 'Basic pay of the year divided by 12. At the latest on 24 December' },
  asks: [
    { q: 'What does Lorna get?', is: 24000, unit: 'pesos', hint: '12 times 24,000, divided by 12.', why: 'A full year is exactly one month of pay: 24,000' },
    { q: 'And Boy, since 1 May?', is: 12000, unit: 'pesos', hint: '8 x 18,000, divided by 12.', why: '144,000 / 12 = 12,000' },
    { q: 'And Jun, who has left?', is: 12000, unit: 'pesos', hint: 'Yes, he gets his part: 9 x 16,000, divided by 12.', why: '144,000 / 12 = 12,000. It belongs to him, also after he left' },
    { q: 'How much does Berto need altogether?', is: 48000, unit: 'pesos', hint: 'Add up the three.', why: '24,000 + 12,000 + 12,000 = 48,000' },
  ],
  after: 'Forty-eight thousand. I will put 4,000 aside every month next year. Write that down, with the date, she does not believe me.',
};

export const margin: CountJob = {
  kind: 'count',
  id: 'bk-margin',
  title: 'What should a drill cost?',
  who: 'berto',
  brief: 'I bought drills for 1,500. My cousin says: put 25 percent on top, then you earn 25 percent. Is that right? He is the one with the three wives, so I ask you.',
  minutes: 8,
  learn: 'bk-stock',
  paper: { look: 'note', head: 'Drill, model D9', rows: [['Bought for', '1,500'], ['Cousin says', '+25%'], ['Store next door sells it for', '1,980']], foot: 'Markup: on top of the cost. Margin: part of the price' },
  asks: [
    { q: 'What is the price with 25 percent on top?', is: 1875, unit: 'pesos', hint: '1,500 x 1.25.', why: '1,500 x 1.25 = 1,875' },
    { q: 'How many percent of that price stay with Berto?', is: 20, off: 0.1, unit: 'percent', hint: '375 divided by 1,875.', why: '375 / 1,875 = 20 percent. The cousin is wrong' },
    { q: 'Which price does he need, so that 25 percent of the price stay with him?', is: 2000, unit: 'pesos', hint: 'The cost has to be 75 percent of the price: 1,500 / 0.75.', why: '1,500 / 0.75 = 2,000. A quarter of 2,000 is 500' },
    { q: 'He wants to be 30 pesos cheaper than next door. How many pesos does he earn with one drill?', is: 450, unit: 'pesos', hint: 'Price next door minus 30, minus the cost.', why: '1,980 - 30 = 1,950. 1,950 - 1,500 = 450' },
  ],
  after: '1,950. And I will tell my cousin that he owes me 125 pesos for every drill of the last ten years.',
};

export const count: SheetJob = {
  kind: 'sheet',
  id: 'bk-stock',
  title: 'The shelf against the book',
  who: 'pia',
  brief: 'We counted the store on Sunday, two by two, with halo-halo. Now compare it with the book. Where is something missing, and what does it cost him?',
  minutes: 14,
  level: 2,
  learn: 'bk-stock',
  name: 'Stocktaking, 31 March',
  cols: ['Item', 'Book', 'Counted', 'Difference', 'Cost each', 'Worth'],
  rows: [
    ['Paint, white', 42, 39, '', 400],
    ['Cement, bag', 60, 60, '', 215],
    ['Hammer', 18, 17, '', 280],
    ['Nails, box', 95, 101, '', 45],
    ['Drill', 6, 5, '', 1500],
  ],
  money: 'EF',
  tools: ['fill', 'sort'],
  goals: [
    { text: 'In D2: counted minus book', hint: '=C2-B2. If something is missing, it is negative.', done: (s) => near(s, 'D2', -3) && isFormula(s, 'D2'), solve: [['set', 'D2', '=C2-B2']] },
    { text: 'In F2: what the difference is worth', hint: '=D2*E2', done: (s) => near(s, 'F2', -1200) && isFormula(s, 'F2'), solve: [['set', 'F2', '=D2*E2']] },
    { text: 'Both for all five items', hint: 'Copy D2 down to D6, then F2 down to F6.', done: (s) => [-3, 0, -1, 6, -1].every((n, i) => near(s, `D${i + 2}`, n)) && [-1200, 0, -280, 270, -1500].every((n, i) => near(s, `F${i + 2}`, n)), solve: [['fill', 'D2', 'D6'], ['fill', 'F2', 'F6']] },
    { text: 'In F8: everything together', hint: '=SUM(F2:F6)', done: (s) => near(s, 'F8', -2710) && isFormula(s, 'F8'), solve: [['set', 'F8', '=SUM(F2:F6)']] },
  ],
  after: 'Six boxes of nails too many! Boy found them behind the cement. One drill stays missing. Papa Berto says that he remembers lending it to a cousin.',
};

export const cashChart: ChartJob = {
  kind: 'chart',
  id: 'bk-cashline',
  title: 'When was the drawer empty?',
  who: 'berto',
  brief: 'Last year I had to borrow money from my wife. She still talks about it. Show me on one picture when it was, and what it looks like every month.',
  minutes: 6,
  learn: 'bk-cash',
  ask: 'He wants to see how the cash went up and down over the year.',
  x: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  series: [{ name: 'Cash at the end of the month', values: [62000, 58000, 64000, 21000, 35000, 41000, 18000, 27000, 38000, 45000, 52000, 6000] }],
  unit: 'pesos',
  right: ['line', 'bar'],
  not: { pie: 'A pie shows parts of a whole. December is not a part of April.', scatter: 'Dots show how two numbers belong together.', stack: 'There is only one thing to stack.' },
  says: [
    ['The drawer was nearly empty in December: 13th month and presents. April and July: taxes', 1, 'What, when, why. Now he can plan for it.'],
    ['Cash at the end of the month', 0.4, 'That is what it shows. What does it tell him?'],
    ['Cash went down during the year', 0.1, 'In November it was at 52,000. It has holes, not a slope.'],
  ],
  after: 'December. Of course. This year I will be ready. Do not tell my wife that you made a picture of it.',
};

export const corrections: JournalJob = {
  kind: 'journal',
  id: 'bk-fix',
  title: 'Somebody was in a hurry',
  who: 'cely',
  brief: 'The temp from last summer. Nice boy, fast fingers. Too fast. Four mistakes. You do not erase anything, you put it right with a new entry.',
  minutes: 14,
  level: 3,
  learn: 'bk-fix',
  accounts: [A.cash, A.bank, A.stock, A.equip, A.ap, A.sales, A.rent, A.fuel, A.supplies, A.draw, A.repair],
  papers: [
    { paper: { look: 'note', head: 'Mistake 1', rows: [['What it was', 'Diesel, 1,500'], ['What he wrote', 'Debit rent, credit cash']] }, dr: [[A.fuel, 1500]], cr: [[A.rent, 1500]], why: 'Out of the rent, into the diesel. The cash was right all along.' },
    { paper: { look: 'note', head: 'Mistake 2', rows: [['What it was', 'Cash sale, 9,600'], ['What he wrote', '6,900 on both sides']] }, dr: [[A.cash, 2700]], cr: [[A.sales, 2700]], why: 'Only the missing part, on both sides.' },
    { paper: { look: 'note', head: 'Mistake 3', rows: [['What it was', 'New shelf for the store, 7,400, by bank'], ['What he wrote', 'Debit office supplies, credit bank']] }, dr: [[A.equip, 7400]], cr: [[A.supplies, 7400]], why: 'A shelf stays for ten years. It is not a pencil.' },
    { paper: { look: 'note', head: 'Mistake 4', rows: [['What it was', 'Berto took 2,000 for a wedding'], ['What he wrote', 'Debit repairs, credit cash']] }, dr: [[A.draw, 2000]], cr: [[A.repair, 2000]], why: 'Nothing was repaired. Except perhaps the family peace.' },
  ],
  after: 'Clean. And everybody can still see what happened. That is what I like about our craft: it does not lie, and it does not forget.',
};

export const withhold: CountJob = {
  kind: 'count',
  id: 'bk-withhold',
  title: 'The landlady gets a paper',
  who: 'cely',
  brief: 'Mrs. Lim calls every quarter: "You paid me too little!" No, we did not. 5 percent of the rent goes to the tax office for her. Calculate it, so that I can explain it to her. Again.',
  minutes: 7,
  learn: 'bk-hold',
  paper: { look: 'form', head: 'Rent, store of Mang Berto', rows: [['Rent a month', '15,000'], ['Held back for the tax office', '5 percent'], ['Quarter', 'April, May, June']], foot: 'She gets a certificate for it, Form 2307' },
  asks: [
    { q: 'How much is held back each month?', is: 750, unit: 'pesos', hint: '10 percent would be 1,500.', why: '15,000 x 0.05 = 750' },
    { q: 'How much does Mrs. Lim get on her account each month?', is: 14250, unit: 'pesos', hint: 'The rent minus what is held back.', why: '15,000 - 750 = 14,250' },
    { q: 'Which amount stands on her certificate for the quarter?', is: 2250, unit: 'pesos', hint: 'Three months.', why: '3 x 750 = 2,250' },
    { q: 'And how much rent expense does Berto have in the quarter?', is: 45000, unit: 'pesos', hint: 'The full rent, not what she gets on her account.', why: '3 x 15,000 = 45,000. The 5 percent are part of the rent' },
  ],
  after: 'She said "Aaah". She says that every quarter.',
};

export const plan: SheetJob = {
  kind: 'sheet',
  id: 'bk-plan',
  title: 'Five weeks ahead',
  who: 'cely',
  brief: 'Look out of the front window for once. Tax, wages, rent: we know when it goes out. Show me which week will be tight, before it is tight.',
  minutes: 14,
  level: 2,
  learn: 'bk-cash',
  name: 'Cash plan, April',
  cols: ['Week', 'In', 'Out', 'Left', 'Tight?'],
  rows: [
    ['Today', '', '', 60000],
    ['1', 45000, 52000],
    ['2', 45000, 38000],
    ['3', 40000, 31000],
    ['4', 45000, 98000],
    ['5', 52000, 34000],
  ],
  money: 'BCD',
  tools: ['fill'],
  goals: [
    { text: 'In D3: what is left after week 1', hint: '=D2+B3-C3', done: (s) => near(s, 'D3', 53000) && isFormula(s, 'D3'), solve: [['set', 'D3', '=D2+B3-C3']] },
    { text: 'The same for all weeks', hint: 'Copy D3 down to D7.', done: (s) => [53000, 60000, 69000, 16000, 34000].every((n, i) => near(s, `D${i + 3}`, n)), solve: [['fill', 'D3', 'D7']] },
    { text: 'In E3 to E7: "careful" if less than 20,000 are left, otherwise "ok"', hint: '=IF(D3<20000,"careful","ok"), then copy it down.', done: (s) => ['ok', 'ok', 'ok', 'careful', 'ok'].every((t, i) => textAt(s, `E${i + 3}`).toLowerCase() === t) && isFormula(s, 'E3', /IF/i), solve: [['set', 'E3', '=IF(D3<20000,"careful","ok")'], ['fill', 'E3', 'E7']] },
    { text: 'In D9: the lowest point of the five weeks', hint: '=MIN(D3:D7)', done: (s) => near(s, 'D9', 16000) && isFormula(s, 'D9'), solve: [['set', 'D9', '=MIN(D3:D7)']] },
  ],
  after: 'Week 4, the VAT. Berto will wait with the new sign until May. See? No drama. Drama is only what you do not see coming.',
};

export const ohio: EncodeJob = {
  kind: 'encode',
  id: 'bk-ohio',
  title: 'Receipts from Ohio',
  who: 'm:Walter Finch',
  brief: 'Hi! I run a bike shop in Ohio, and Cely told me that you are the best. Here are three receipts. I write dates the American way, so watch out.',
  minutes: 9,
  learn: 'bk-abroad',
  form: [
    { id: 'date', label: 'Date, like 3 Apr' },
    { id: 'from', label: 'Shop' },
    { id: 'total', label: 'Total', type: 'number' },
    { id: 'kind', label: 'Account', type: 'pick', options: ['Parts for sale', 'Repairs and tools', 'Rent', 'Ask Walter'] },
  ],
  records: [
    { paper: { look: 'receipt', head: 'Harbor Supplies', sub: '04/03/2026', rows: [['12 bike chains, for the shop shelf', '214.80']], total: [['Total', '$214.80']] }, is: { date: '3 Apr', from: 'Harbor Supplies', total: '214.80', kind: 'Parts for sale' } },
    { paper: { look: 'receipt', head: 'Toolbox Inc.', sub: '05/11/2026', rows: [['Wrench set for the workshop', '89.00']], total: [['Total', '$89.00']] }, is: { date: '11 May', from: 'Toolbox Inc.', total: '89', kind: 'Repairs and tools' } },
    { paper: { look: 'receipt', head: 'Pizza Corner', sub: '05/12/2026', rows: [['2 large, extra cheese', '41.50']], total: [['Total', '$41.50']], hand: ['yum'] }, is: { date: '12 May', from: 'Pizza Corner', total: '41.50', kind: 'Ask Walter' } },
  ],
  rules: ['Walter writes the month first: 04/03 is 3 Apr', 'Food: ask him who was there and why', 'Amounts without the dollar sign'],
  after: 'The pizza was with my mechanics, after inventory. You are right to ask. My last guy put it under "parts".',
};
