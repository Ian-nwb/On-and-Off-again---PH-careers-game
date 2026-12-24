import type { CallJob, ChainJob, CountJob, EncodeJob, HuntJob, InboxJob, JournalJob, MatchJob, SheetJob, StoryJob, WriteJob } from '../../work/types';
import { isFormula, near, textAt } from '../../work/sheet';

/** The drawers of a small shop. Every journal shows a part of them. */
export const A = {
  cash: 'Cash',
  bank: 'Bank',
  ar: 'Accounts receivable',
  stock: 'Inventory',
  prepaid: 'Prepaid rent',
  equip: 'Equipment',
  accdep: 'Accumulated depreciation',
  ap: 'Accounts payable',
  accrued: 'Accrued expenses',
  sss: 'SSS payable',
  phic: 'PhilHealth payable',
  hdmf: 'Pag-IBIG payable',
  tax: 'Tax payable',
  outvat: 'Output VAT',
  invat: 'Input VAT',
  loan: 'Bank loan',
  capital: "Owner's capital",
  draw: 'Drawings',
  sales: 'Sales',
  interest: 'Interest income',
  rent: 'Rent expense',
  power: 'Electricity',
  fuel: 'Diesel',
  wages: 'Salaries expense',
  share: 'Contributions expense',
  supplies: 'Office supplies',
  fees: 'Bank fees',
  dep: 'Depreciation expense',
  intexp: 'Interest expense',
  repair: 'Repairs',
} as const;

/* ------------------------------------------------------------ Monday */

const shoebox: InboxJob = {
  kind: 'inbox',
  id: 'bk-shoebox',
  title: "Mang Berto's shoebox",
  who: 'cely',
  brief: 'Good morning! This is the shoebox of Mang Berto. Two weeks of life. Sort it into the right trays. And if something has nothing to do with the store, it does not go into the store.',
  minutes: 9,
  learn: 'bk-docs',
  rules: ['Sales: invoices that we wrote', 'Purchases: goods for the shelf', 'Costs: everything the store uses up', 'Private: the family', 'Ask Berto: no name, no date, or nobody can read it'],
  acts: ['Sales', 'Purchases', 'Costs', 'Private', 'Ask Berto'],
  mails: [
    { from: 'Berto Hardware', subject: 'Invoice 0418, 3 March', body: 'To: Mr. Lim. 2 cans of paint, white. 960.00. Paid in cash.', act: 'Sales', why: 'We wrote it, we sold it.' },
    { from: 'Paint World', subject: 'Invoice 2231, 4 March', body: 'To: Berto Hardware. 12 cans of paint, 480 each. 5,760.00. Payable in 30 days.', act: 'Purchases', why: 'Paint for the shelf.' },
    { from: 'Power company', subject: 'Bill for February', body: 'Store, Rizal Avenue 14. 4,280.00. Due on 15 March.', act: 'Costs', why: 'The light of the store is used up.' },
    { from: 'St. Agnes School', subject: 'School fees, 1st quarter', body: 'For Angel Quiambao, grade 4. 8,200.00.', act: 'Private', why: 'His granddaughter. Lovely, but not a cost of the store.', fatal: ['Costs'] },
    { from: 'A napkin', subject: '"Nails 40"', body: 'Written with a pencil. No date, no price, a coffee stain.', act: 'Ask Berto', why: '40 what? Boxes, pesos, kilos?' },
    { from: 'Quikfuel', subject: 'Invoice 88120, 9 March', body: 'Diesel, 24 liters. 1,512.00. Plate of the delivery tricycle.', act: 'Costs', why: 'Diesel for deliveries.' },
    { from: 'Berto Hardware', subject: 'Invoice 0421, 9 March', body: 'To: Aling Nena Eatery. 5 bags of cement. 1,325.00. Not paid yet.', act: 'Sales', why: 'It is a sale, although she has not paid yet.' },
    { from: 'Tindahan ni Bebang', subject: 'Receipt, 8 March', body: '2 kilos of pork, onions, soy sauce. 720.00.', act: 'Private', why: 'Adobo. Nobody sells adobo in a hardware store.' },
    { from: 'Northern Cement', subject: 'Invoice 7719, 10 March', body: 'To: Berto Hardware. 60 bags, 215 each. 12,900.00.', act: 'Purchases', why: 'Cement for the shelf.' },
  ],
  after: 'You did not even flinch at the napkin. You will fit in here.',
};

const first: JournalJob = {
  kind: 'journal',
  id: 'bk-first',
  title: 'The first four entries',
  who: 'cely',
  brief: 'Now into the journal with them. Ask yourself with every paper: what gets more, what gets less? Debit is left. That is all there is to it.',
  minutes: 12,
  learn: 'bk-journal',
  accounts: [A.cash, A.bank, A.ar, A.stock, A.ap, A.sales, A.power, A.fuel, A.draw],
  papers: [
    { paper: { look: 'invoice', head: 'Berto Hardware', sub: 'Invoice 0418, 3 March', rows: [['To', 'Mr. Lim'], ['2 cans of paint', '960.00']], total: [['Total', '960.00']], foot: 'Paid in cash' }, dr: [[A.cash, 960]], cr: [[A.sales, 960]], why: 'More cash on the left, a sale on the right.' },
    { paper: { look: 'invoice', head: 'Berto Hardware', sub: 'Invoice 0421, 9 March', rows: [['To', 'Aling Nena Eatery'], ['5 bags of cement', '1,325.00']], total: [['Total', '1,325.00']], foot: 'Pays at the end of the month' }, dr: [[A.ar, 1325]], cr: [[A.sales, 1325]], why: 'Sold is sold. She owes it to us, so it goes to accounts receivable.' },
    { paper: { look: 'invoice', head: 'Paint World', sub: 'Invoice 2231, 4 March', rows: [['To', 'Berto Hardware'], ['12 cans of paint', '5,760.00']], total: [['Total', '5,760.00']], foot: 'Payable in 30 days' }, dr: [[A.stock, 5760]], cr: [[A.ap, 5760]], why: 'More paint on the shelf, and we owe Paint World the money.' },
    { paper: { look: 'receipt', head: 'Quikfuel', sub: 'Invoice 88120, 9 March', rows: [['Diesel, 24 l', '1,512.00']], total: [['Total', '1,512.00']], foot: 'Cash. Thank you!' }, dr: [[A.fuel, 1512]], cr: [[A.cash, 1512]], why: 'A cost on the left, less cash on the right.' },
  ],
  after: 'Four papers, eight sides, all in their place. My daughters needed a week for that.',
};

const drawer: CountJob = {
  kind: 'count',
  id: 'bk-drawer',
  title: 'Count the drawer',
  who: 'berto',
  brief: 'I counted it three times and got three numbers. You count it.',
  minutes: 7,
  learn: 'bk-petty',
  paper: { look: 'note', head: 'Cash drawer, Saturday evening', table: { head: ['Bill or coin', 'Pieces'], rows: [['1,000', '7'], ['500', '4'], ['100', '18'], ['50', '9'], ['20', '14'], ['5', '6']] }, foot: 'In the morning there were 2,000. Sales in cash: 11,390. Paid out: 1,512 for diesel, 298 for tape' },
  asks: [
    { q: 'How much is really in the drawer?', is: 11560, unit: 'pesos', hint: '7,000 + 2,000 + 1,800 + 450 + 280 + 30.', why: '7,000 + 2,000 + 1,800 + 450 + 280 + 30 = 11,560' },
    { q: 'How much should be in it?', is: 11580, unit: 'pesos', hint: 'Start + sales - what was paid out.', why: '2,000 + 11,390 - 1,512 - 298 = 11,580' },
    { q: 'How much is missing?', is: 20, unit: 'pesos', hint: 'What should be there, minus what is there.', why: '11,580 - 11,560 = 20. Write it down as "cash short", do not fill it up' },
  ],
  after: 'Twenty pesos! That was the ice cream for the dog. I forgot.',
};

const askBerto: CallJob = {
  kind: 'call',
  id: 'bk-berto',
  title: 'Mang Berto has no time',
  who: 'berto',
  channel: 'desk',
  brief: 'He stands at the counter. Three papers are missing for February. He hates paper. He likes coffee and he likes saving money.',
  minutes: 8,
  learn: 'bk-client',
  mood: 42,
  hello: 'What is it now? I brought you the whole box. I have a delivery waiting outside.',
  openings: [
    ['Good that you are here, Mang Berto. Two minutes, three papers, and I save you 480 pesos.', 1, 'Short, and it is about his money.'],
    ['Good morning sir, I would like to discuss the completeness of your documentation.', 0.1, 'He did not understand a word, and he does not want to.'],
    ['You forgot half of it again.', 0, 'He turns around and leaves.'],
  ],
  asks: [
    { q: 'What did you buy on 14 February at Paint World? The bank shows 4,480.', a: 'Valentine! No, wait. Brushes. A whole box of brushes.', need: true },
    { q: 'Where is the invoice for it?', a: 'In the tricycle. Under the seat. With the spare tire.', need: true },
    { q: 'Can you prove that you did not make it up?', a: 'Excuse me?', mood: -25, no: 'He has been a client since 1991.' },
  ],
  account: [
    { name: 'February, open', rows: [['14 Feb, Paint World', '4,480, on the bank statement, no invoice'], ['VAT in it', '480'], ['21 Feb, Quikfuel', '1,120, no invoice'], ['Phone bill', 'missing']] },
  ],
  guide: [['Missing papers', ['No invoice: the VAT in it cannot be taken off', 'A supplier can always print a copy', 'Never write a paper for somebody else']]],
  say: [
    ['In that one invoice there are 480 pesos of VAT that you get back. Without the paper the tax office keeps them.', 16, 'Now he is listening.'],
    ['It is the law.', -4, 'So is wearing a helmet.'],
    ['Would you like a coffee?', 8, 'He would.'],
  ],
  fixes: [
    { do: 'Give him a red box for the cash register: every paper goes in, Boy brings it on Fridays. The three missing ones on a list for today', ok: true, says: 'A box. Hm. A box I can do. Boy! Go look under the seat!', why: 'One place, one day, one list. And he does not have to think about it.' },
    { do: 'Enter it without the papers, he has said what it was', says: 'See? It works like that, too!', why: 'And in the audit it is a rumour. The VAT is lost as well.' },
    { do: 'Write the invoices yourself from what he says', fatal: true, says: 'You can do that? Great!', why: 'That is forgery. It costs you everything.' },
    { do: 'Tell him that you cannot work like this', says: 'Then I will go to somebody who can.', why: 'Since 1991! Cely would have a word with you.' },
  ],
  close: [
    ['So: brushes, diesel, phone bill, by tonight with Boy. And from now on, everything into the red box.', 1, 'Three things, one date, one system.'],
    ['Please try to be more careful.', 0.2, 'He will not. He has a store to run.'],
    ['Good, bye.', 0.3, 'What does he have to bring now?'],
  ],
  code: ['Missing papers', 'New client', 'Tax question', 'Complaint'],
  notes: [
    ['14 Feb, 4,480: box of brushes, invoice comes today with Boy', true],
    ['Red box at the cash register, Boy brings it every Friday', true],
    ['Berto was in a bad mood', false],
    ['All papers complete', false],
  ],
  after: 'The invoice was under the seat. So was my other shoe.',
};

const badInvoice: HuntJob = {
  kind: 'hunt',
  id: 'bk-wronginvoice',
  title: 'Paint World cannot calculate',
  who: 'pia',
  brief: 'Before anybody pays, somebody has to check it. I looked at it and something is strange. Compare it with the delivery receipt on top.',
  minutes: 7,
  learn: 'bk-buy',
  ask: 'Two lines of the invoice are wrong. Tap them.',
  source: { look: 'form', head: 'Delivery receipt 881', sub: 'Signed by Boy', rows: [['Paint, white', '24 cans'], ['Paint, blue', '10 cans'], ['Brushes', '36 pieces'], ['Tape', '50 rolls'], ['Price list', 'white 480, blue 510, brush 45, tape 28']] },
  table: { head: ['Item', 'Qty', 'Price', 'Amount'], rows: [['Paint, white', '24', '480', '11,520'], ['Paint, blue', '12', '510', '6,120'], ['Brushes', '36', '45', '1,620'], ['Tape', '50', '28', '1,700']] },
  wrong: [
    { at: 1, why: 'Only 10 cans came, not 12. That is 1,020 pesos.' },
    { at: 3, why: '50 x 28 is 1,400, not 1,700.' },
  ],
  after: '1,320 pesos, just for looking. Mama will buy you a halo-halo.',
};

/* ----------------------------------------------------------- Tuesday */

const buying: JournalJob = {
  kind: 'journal',
  id: 'bk-buy',
  title: 'Berto buys, owes and pays',
  who: 'cely',
  brief: 'Today it gets a little more interesting. One of them has three lines. And one of them is about a birthday.',
  minutes: 14,
  learn: 'bk-buy',
  accounts: [A.cash, A.bank, A.stock, A.equip, A.ap, A.loan, A.draw, A.sales, A.intexp, A.supplies],
  papers: [
    { paper: { look: 'invoice', head: 'Paint World', sub: 'Invoice 2240, 11 March', rows: [['Paint and brushes', '8,000.00'], ['Paid now, in cash', '3,000.00'], ['Rest in 30 days', '5,000.00']], total: [['Total', '8,000.00']] }, dr: [[A.stock, 8000]], cr: [[A.cash, 3000], [A.ap, 5000]], why: 'The whole paint on the left. On the right what he gave and what he still owes.' },
    { paper: { look: 'statement', head: 'Bank transfer', sub: '12 March', rows: [['To', 'Paint World'], ['For', 'Invoice 2231 from 4 March'], ['Amount', '5,760.00']] }, dr: [[A.ap, 5760]], cr: [[A.bank, 5760]], why: 'It was entered as a purchase on 4 March. Now only the debt goes away.' },
    { paper: { look: 'invoice', head: 'Office Corner', sub: 'Invoice 330, 12 March', rows: [['Cash register, model K2', '18,000.00']], total: [['Total', '18,000.00']], foot: 'Paid by bank transfer' }, dr: [[A.equip, 18000]], cr: [[A.bank, 18000]], why: 'It will help for years. So it is equipment, not a cost of March.' },
    { paper: { look: 'note', head: 'Note from the drawer', hand: ['Took 5,000 for the birthday of Angel. B.'] }, dr: [[A.draw, 5000]], cr: [[A.cash, 5000]], why: 'The owner takes something for himself: drawings. Not a cost.' },
    { paper: { look: 'statement', head: 'Bank, loan 4471', sub: '15 March', rows: [['Payment', '11,000.00'], ['Of this, interest', '1,800.00'], ['Of this, for the loan', '9,200.00']] }, dr: [[A.loan, 9200], [A.intexp, 1800]], cr: [[A.bank, 11000]], why: 'Only the interest is a cost. The rest makes the debt smaller.' },
  ],
  after: 'You got the loan right at the first try? Sit down, I need a photo of this.',
};

const cashbook: SheetJob = {
  kind: 'sheet',
  id: 'bk-cashbook',
  title: 'The cash book of the week',
  who: 'pia',
  brief: 'Papa of a friend keeps his cash book in a school notebook. Can you make it live in a sheet? I want to see after each line how much there is.',
  minutes: 14,
  learn: 'bk-ledger',
  name: 'Cash, 2 to 7 March',
  cols: ['Day', 'What', 'In', 'Out', 'Balance'],
  rows: [
    ['Start', 'Carried over', '', '', 8000],
    ['Mon', 'Sales', 9600, ''],
    ['Tue', 'Rent', '', 6000],
    ['Tue', 'Sales', 7400, ''],
    ['Wed', 'To the bank', '', 15000],
    ['Thu', 'Sales', 8250, ''],
    ['Fri', 'Diesel', '', 1512],
  ],
  money: 'CDE',
  tools: ['fill'],
  goals: [
    { text: 'In E3: the balance after the sales on Monday', hint: 'The balance above, plus in, minus out: =E2+C3-D3', done: (s) => near(s, 'E3', 17600) && isFormula(s, 'E3'), solve: [['set', 'E3', '=E2+C3-D3']] },
    { text: 'Copy it down to Friday', hint: 'Stay on E3, Copy down, tap E8.', done: (s) => [17600, 11600, 19000, 4000, 12250, 10738].every((n, i) => near(s, `E${i + 3}`, n)), solve: [['fill', 'E3', 'E8']] },
    { text: 'In C10 and D10: how much came in, how much went out', hint: '=SUM(C3:C8), and the same for D', done: (s) => near(s, 'C10', 25250) && near(s, 'D10', 22512) && isFormula(s, 'C10') && isFormula(s, 'D10'), solve: [['set', 'C10', '=SUM(C3:C8)'], ['set', 'D10', '=SUM(D3:D8)']] },
    { text: 'In E10: check it. Start plus in minus out', hint: '=E2+C10-D10. It has to be the same as E8.', done: (s) => near(s, 'E10', 10738) && isFormula(s, 'E10'), solve: [['set', 'E10', '=E2+C10-D10']] },
  ],
  after: 'He showed it to everybody in the barbershop.',
};

const trial: HuntJob = {
  kind: 'hunt',
  id: 'bk-trial',
  title: 'It does not balance',
  who: 'cely',
  brief: 'Left 136,200, right 138,630. No, do not start from the top. Look at the ledger on the paper, and find the lines that were copied wrong.',
  minutes: 10,
  level: 2,
  learn: 'bk-trial',
  ask: 'Three rows do not agree with the ledger. Tap them.',
  source: { look: 'statement', head: 'Balances in the ledger', rows: [['Cash', '12,250 left'], ['Bank', '61,400 left'], ['Receivable', '14,350 left'], ['Inventory', '38,900 left'], ['Payable', '22,600 right'], ['Loan', '40,000 right'], ['Capital', '50,000 right'], ['Sales', '26,300 right'], ['Rent', '6,000 left'], ['Diesel', '6,000 left']] },
  table: { head: ['Account', 'Debit', 'Credit'], rows: [['Cash', '12,250', ''], ['Bank', '64,100', ''], ['Receivable', '14,350', ''], ['Inventory', '38,900', ''], ['Payable', '', '22,600'], ['Loan', '', '40,000'], ['Capital', '', '50,000'], ['Sales', '', '26,030'], ['Rent', '6,000', ''], ['Diesel', '600', '']] },
  wrong: [
    { at: 1, why: '61,400, not 64,100. Two digits swapped, a difference of 2,700.' },
    { at: 7, why: '26,300, not 26,030. Swapped again, 270.' },
    { at: 9, why: '6,000, not 600. A zero is missing.' },
  ],
  after: 'Three. And each of them left footprints. Now you know why I do not trust anybody who has never made a mistake.',
};

const aging: SheetJob = {
  kind: 'sheet',
  id: 'bk-aging',
  title: 'Who owes Berto money?',
  who: 'berto',
  brief: 'Everybody says "I will pay on Friday". Which Friday? Make me a list. Who is late, and how much is it?',
  minutes: 14,
  learn: 'bk-chase',
  name: 'Open invoices, 31 March',
  cols: ['Customer', 'Days late', 'Amount', 'What to do'],
  rows: [
    ['Aling Nena Eatery', 0, 1325],
    ['Lim Construction', 40, 7250],
    ['Panaderya Lola Ising', 12, 2980],
    ['Kape Kanto', 0, 4400],
    ['Triple J Vulcanizing', 65, 3150],
    ['St. Agnes School', 33, 9800],
  ],
  money: 'C',
  tools: ['fill', 'sort'],
  goals: [
    { text: 'In D2: "call" if it is more than 30 days late, otherwise "wait"', hint: '=IF(B2>30,"call","wait")', done: (s) => /^(call|wait)$/i.test(textAt(s, 'D2')) && isFormula(s, 'D2', /IF/i), solve: [['set', 'D2', '=IF(B2>30,"call","wait")']] },
    { text: 'The same for everybody', hint: 'Copy D2 down to D7.', done: (s) => [2, 3, 4, 5, 6, 7].every((r) => /^(call|wait)$/i.test(textAt(s, `D${r}`))) && [2, 3, 4, 5, 6, 7].filter((r) => /call/i.test(textAt(s, `D${r}`))).length === 3, solve: [['fill', 'D2', 'D7']] },
    { text: 'In C9: how much money do the late ones owe altogether?', hint: '=SUMIF(D2:D7,"call",C2:C7)', done: (s) => near(s, 'C9', 20200) && isFormula(s, 'C9'), solve: [['set', 'C9', '=SUMIF(D2:D7,"call",C2:C7)']] },
    { text: 'Sort it: the longest wait on top', hint: 'Tap a cell in column B, then Tools, Sort, big to small.', done: (s) => textAt(s, 'A2').startsWith('Triple J') && textAt(s, 'A3').startsWith('Lim'), solve: [['sort', 'B', 'za']] },
    { text: 'In D9: how many percent of all open money is that?', hint: '=C9/SUM(C2:C7)', done: (s) => near(s, 'D9', 20200 / 28905, 0.001) && isFormula(s, 'D9'), solve: [['set', 'D9', '=C9/SUM(C2:C7)']] },
  ],
  after: 'Triple J! He sat here yesterday and drank my coffee!',
};

const reminder: WriteJob = {
  kind: 'write',
  id: 'bk-chase',
  title: 'A letter to St. Agnes',
  who: 'pia',
  brief: 'The school owes Berto 9,800 for paint, invoice 0397, 33 days late. Sister Teresita is lovely and forgets everything. His granddaughter goes there. So: friendly, but he wants his money.',
  minutes: 6,
  learn: 'bk-chase',
  medium: 'mail',
  to: 'Sister Teresita, St. Agnes School',
  subject: 'Invoice 0397 for the blue paint',
  slots: [
    { ask: 'Begin', options: [['Good morning, Sister Teresita, I am writing for Berto Hardware about the paint for the classrooms.', 1, 'Who, for whom, about what, in one friendly sentence'], ['URGENT: OVERDUE PAYMENT', 0, 'To a nun?'], ['How are the children? And the garden? And the weather up there?', 0.2, 'Sweet. She still does not know what you want']] },
    { ask: 'The facts', options: [['Invoice 0397 over 9,800 pesos was due on 26 February. Perhaps it got lost, here it is again.', 1, 'Number, amount, date, and a door for her to walk through'], ['There is still something open.', 0.2, 'What? She has a drawer full of open things'], ['You have not paid for more than a month.', 0.3, 'True. It sounds like a sermon']] },
    { ask: 'What should happen', options: [['Could you transfer it by Friday? The account number is on the invoice.', 1, 'One date, and everything that she needs'], ['Please pay soon.', 0.3, 'Soon is a very long word'], ['If not, Angel cannot go to school with you any more.', 0, 'What does the child have to do with it?']] },
    { ask: 'The end', options: [['If you have any question, please call me, 0917 555 0119. Thank you! Alex, bookkeeping for Berto Hardware', 1, 'A person with a number'], ['Best regards', 0.4, 'Whose?'], ['We are watching you.', 0, 'So is somebody else, she would say']] },
  ],
  after: 'She paid on the same day, and there was a rosary in the envelope.',
};

/* --------------------------------------------------------- Wednesday */

const recon: MatchJob = {
  kind: 'match',
  id: 'bk-recon',
  title: 'The bank says something else',
  who: 'cely',
  brief: 'My favourite hour of the month. On the left our book, on the right the bank. Tick what belongs together. And then tell me why the rest is there.',
  minutes: 14,
  level: 2,
  learn: 'bk-bank',
  left: { title: 'Our bank book', rows: [['a1', '5 Mar, deposit', '15,000.00'], ['a2', '9 Mar, check 1044, Paint World', '-5,760.00'], ['a3', '12 Mar, transfer, cash register', '-18,000.00'], ['a4', '20 Mar, deposit', '22,400.00'], ['a5', '28 Mar, check 1045, rent', '-15,000.00'], ['a6', '31 Mar, deposit', '12,000.00']] },
  right: { title: 'Bank statement', rows: [['b1', '05 MAR DEP', '15,000.00'], ['b2', '12 MAR TRF OFFICE CORNER', '-18,000.00'], ['b3', '13 MAR CHK 1044', '-5,760.00'], ['b4', '20 MAR DEP', '22,400.00'], ['b5', '31 MAR SERVICE CHARGE', '-250.00'], ['b6', '31 MAR INTEREST', '38.00']] },
  pairs: [['a1', 'b1'], ['a2', 'b3'], ['a3', 'b2'], ['a4', 'b4']],
  reasons: ['Check not cashed yet', 'Deposit still on the way', 'We did not know it, write an entry'],
  rest: { a5: 'Check not cashed yet', a6: 'Deposit still on the way', b5: 'We did not know it, write an entry', b6: 'We did not know it, write an entry' },
  end: { q: 'The bank says 61,388.00. What is the true balance on 31 March?', is: 58388, hint: 'Bank balance plus the deposit on the way, minus the check that is not cashed yet.', why: '61,388 + 12,000 - 15,000 = 58,388' },
  after: 'Fits. Do you feel that? That is the feeling.',
};

const bankEntries: JournalJob = {
  kind: 'journal',
  id: 'bk-bankentries',
  title: 'Four things only the bank knew',
  who: 'cely',
  brief: 'The bank knew four things that we did not. Tell the books about them.',
  minutes: 9,
  learn: 'bk-bank',
  accounts: [A.cash, A.bank, A.ar, A.sales, A.interest, A.fees, A.ap, A.power],
  papers: [
    { paper: { look: 'statement', head: 'Bank statement', rows: [['31 March', 'Service charge'], ['Amount', '-250.00']] }, dr: [[A.fees, 250]], cr: [[A.bank, 250]], why: 'A cost, and less money in the bank.' },
    { paper: { look: 'statement', head: 'Bank statement', rows: [['31 March', 'Interest for the quarter'], ['Amount', '38.00']] }, dr: [[A.bank, 38]], cr: [[A.interest, 38]], why: 'The bank gave us something. 38 pesos. Do not spend it all at once.' },
    { paper: { look: 'statement', head: 'Bank statement', rows: [['25 March', 'Transfer from Kape Kanto'], ['For', 'Invoice 0402'], ['Amount', '4,400.00']] }, dr: [[A.bank, 4400]], cr: [[A.ar, 4400]], why: 'The sale was in the books already. Now they do not owe it any more.' },
    { paper: { look: 'statement', head: 'Bank statement', rows: [['27 March', 'Check from Triple J returned'], ['Reason', 'Not enough funds'], ['Amount', '-3,150.00']] }, dr: [[A.ar, 3150]], cr: [[A.bank, 3150]], why: 'The check bounced. The money is gone again, and he owes it again.' },
  ],
  after: 'Triple J again. I will tell Berto. He will like that not at all.',
};

const oddCheck: StoryJob = {
  kind: 'story',
  id: 'bk-check',
  title: 'RDV Trading',
  who: 'cely',
  brief: 'You asked me about a name on the statement of the bakery. I do not know it either. Think slowly now, and say nothing at the counter.',
  minutes: 7,
  learn: 'bk-control',
  start: 'a',
  nodes: {
    a: {
      text: 'Panaderya Lola Ising pays "RDV Trading" 15,000 every month, always on the 11th. There is no invoice. The cashier of the bakery is called Rico Dela Vega.',
      show: { k: 'table', head: ['Date', 'To', 'Amount'], rows: [['11 Jan', 'RDV TRADING', '15,000'], ['11 Feb', 'RDV TRADING', '15,000'], ['11 Mar', 'RDV TRADING', '15,000']] },
      options: [
        { say: 'Collect it quietly: all payments, who released them, and whether anything was ever delivered', to: 'b', good: 1, why: 'First facts, then words.' },
        { say: 'Call Rico and ask him', to: 'c', good: 0.1, why: 'If it is true, the papers will be gone in an hour.' },
        { say: 'Book it as "Other expenses"', to: 'c', good: 0, why: 'Now you are helping.' },
      ],
    },
    b: {
      text: 'There are five payments, released by Rico alone. No order, no delivery. The address of RDV Trading is his own. Whom do you tell?',
      options: [
        { say: 'Aling Cely, now, with the papers. And together the owner, in person', to: 'd', good: 1, why: 'Not alone, not by phone, only to the one whose money it is.' },
        { say: 'The police', to: 'd', good: 0.4, why: 'That is for the owner to decide. She does not even know it yet.' },
        { say: 'The other people in the bakery', to: 'd', good: 0, why: 'If you are wrong, you have ruined a man. If you are right, he is warned.' },
      ],
    },
    c: {
      text: '"RDV? Oh, that is for flour. The invoices are at home", says Rico. Fast. A little too fast. Now what?',
      options: [
        { say: 'Thank him, go to Cely, and show her what you have', to: 'b', good: 0.8, why: 'Late, but now the right way.' },
        { say: 'Believe him', to: 'd', good: 0, why: 'Flour comes from the mill, and the mill sends invoices.' },
      ],
    },
    d: {
      text: 'Lola Ising sits in front of you, very quiet. "Seventy-five thousand. He was at my grandson\'s baptism." What do you say?',
      options: [
        { say: '"I am sorry. These are the papers. Let us change the passwords and the rights at the bank today, and then you decide calmly what comes next"', to: 'e', good: 1, why: 'First stop the bleeding. Everything else can wait until tomorrow.' },
        { say: '"You should have checked it"', to: 'e', good: 0, why: 'She knows that. She will know it for the rest of her life.' },
        { say: '"I always thought that he was strange"', to: 'e', good: 0.1, why: 'You did not. And it does not help her.' },
      ],
    },
    e: {
      text: 'What do you suggest, so that it cannot happen again?',
      options: [
        { say: 'Two people for each payment, new suppliers only with address and tax number, and the statement goes to her every month', good: 1, why: 'Three rules, no camera, no suspicion.' },
        { say: 'Only family at the cash register', good: 0.2, why: 'Families have cousins like Rico, too.' },
        { say: 'No bank any more, only cash', good: 0, why: 'Then you would not even have found it.' },
      ],
    },
  },
  after: 'He paid it back, in small parts. She still bakes for his mother. People are complicated. Numbers are not.',
};

const purchases: EncodeJob = {
  kind: 'encode',
  id: 'bk-encode',
  title: 'Three invoices into the purchase book',
  who: 'pia',
  brief: 'Into the purchase book, please. Number, supplier, amount without VAT, VAT. If something does not stand on the paper, do not calculate it. Mark it.',
  minutes: 10,
  learn: 'bk-vat',
  form: [
    { id: 'no', label: 'Invoice number' },
    { id: 'from', label: 'Supplier' },
    { id: 'net', label: 'Amount without VAT', type: 'number' },
    { id: 'vat', label: 'VAT', type: 'number' },
  ],
  records: [
    { paper: { look: 'invoice', head: 'Paint World', sub: 'VAT invoice 2244', rows: [['Paint, 20 cans', '10,000.00'], ['VAT 12%', '1,200.00']], total: [['Total', '11,200.00']] }, is: { no: '2244', from: 'Paint World', net: '10000', vat: '1200' } },
    { paper: { look: 'invoice', head: 'Northern Cement', sub: 'VAT invoice 7731', rows: [['Cement, 50 bags', '9,600.00'], ['VAT 12%', '1,152.00']], total: [['Total', '10,752.00']], hand: ['delivered 18 March, Boy'] }, is: { no: '7731', from: 'Northern Cement', net: '9600', vat: '1152' } },
    { paper: { look: 'receipt', head: 'Mang Tomas Tools', sub: 'Receipt, no number', rows: [['3 hammers', '1,680.00']], total: [['Total', '1,680.00']], foot: 'Thank you, come again' }, is: { no: '?', from: 'Mang Tomas Tools', net: '1680', vat: '?' } },
  ],
  rules: ['Amounts without commas: 10000', 'No VAT on the paper: mark the field, do not calculate'],
  after: 'You did not make up a VAT for Mang Tomas. The last one did. That was a long April.',
};

/* ---------------------------------------------------------- Thursday */

const payslip: CountJob = {
  kind: 'count',
  id: 'bk-payslip',
  title: "Lorna's payslip",
  who: 'cely',
  brief: 'Lorna works for Berto and earns 30,000 a month. She got a raise and is proud. Make her a payslip that she can keep.',
  minutes: 11,
  learn: 'bk-wtax',
  paper: { look: 'note', head: 'Rules, 2026', rows: [['SSS', '5% of the pay'], ['PhilHealth', '2.5% of the pay'], ['Pag-IBIG', '200'], ['Tax', '15% of what is over 20,833 after these three']], foot: 'Lorna: 30,000 a month' },
  asks: [
    { q: 'SSS for Lorna?', is: 1500, unit: 'pesos', hint: '5 percent of 30,000. Ten percent would be 3,000.', why: '30,000 x 0.05 = 1,500' },
    { q: 'What do SSS, PhilHealth and Pag-IBIG take off together?', is: 2450, unit: 'pesos', hint: '1,500 + 750 + 200.', why: '1,500 + 750 + 200 = 2,450' },
    { q: 'What is left for the tax calculation?', is: 27550, unit: 'pesos', hint: '30,000 minus the three.', why: '30,000 - 2,450 = 27,550' },
    { q: 'How much tax? Two decimals.', is: 1007.55, off: 0.06, unit: 'pesos', hint: 'First 27,550 - 20,833. Then 15 percent of that.', why: '6,717 x 0.15 = 1,007.55' },
    { q: 'And what does Lorna get?', is: 26542.45, off: 0.06, unit: 'pesos', hint: '27,550 minus the tax.', why: '27,550 - 1,007.55 = 26,542.45' },
  ],
  after: 'She folded it twice and put it next to the picture of her children.',
};

const overtime: CountJob = {
  kind: 'count',
  id: 'bk-overtime',
  title: "Boy's busy week",
  who: 'berto',
  brief: 'Boy worked like a horse. Friday until late, and on the holiday, too. Pay him right. If you pay him wrong, he sings in the tricycle, and nobody wants that.',
  minutes: 10,
  learn: 'bk-gross',
  paper: { look: 'form', head: 'Time record, Boy', sub: '680 pesos a day, 8 hours', rows: [['Mon to Thu', '8 hours each'], ['Fri', '8 hours and 4 hours of overtime, signed'], ['Sat, regular holiday', '8 hours'], ['Rates', 'overtime +25%, regular holiday double']], hand: ['ok. Berto'] },
  asks: [
    { q: 'What does Boy get for one normal hour?', is: 85, unit: 'pesos', hint: '680 divided by 8.', why: '680 / 8 = 85' },
    { q: 'The 4 hours of overtime on Friday?', is: 425, unit: 'pesos', hint: '85 x 1.25, and that times 4.', why: '106.25 x 4 = 425' },
    { q: 'The holiday on Saturday?', is: 1360, unit: 'pesos', hint: 'Double of a normal day.', why: '680 x 2 = 1,360' },
    { q: 'The whole week together?', is: 5185, unit: 'pesos', hint: 'Five normal days, plus overtime, plus holiday.', why: '3,400 + 425 + 1,360 = 5,185' },
  ],
  after: 'He sang anyway. But a happy song.',
};

const payroll: SheetJob = {
  kind: 'sheet',
  id: 'bk-payroll',
  title: 'Payroll for the bakery',
  who: 'pia',
  brief: 'Five people, and Lola Ising wants it by noon. Percentages stand in their own cells on the right, because they change every few years, and I am not typing all of this again.',
  minutes: 18,
  level: 3,
  learn: 'bk-deduct',
  name: 'Payroll, March',
  cols: ['Name', 'Pay', 'SSS', 'PhilHealth', 'Pag-IBIG', 'Net', '', 'Rate'],
  rows: [
    ['Tomas', 20000, '', '', 200, '', 'SSS', 0.05],
    ['Marites', 18000, '', '', 200, '', 'PhilHealth', 0.025],
    ['Jun', 16000, '', '', 200],
    ['Liza', 16000, '', '', 200],
    ['Nonoy', 15000, '', '', 200],
  ],
  money: 'BCDEF',
  tools: ['fill'],
  goals: [
    { text: 'In C2: SSS for Tomas, with the rate from H2', hint: '=B2*$H$2. The dollar signs keep the rate where it is.', done: (s) => near(s, 'C2', 1000) && isFormula(s, 'C2', /H\$?2/i), solve: [['set', 'C2', '=B2*$H$2']] },
    { text: 'In D2: PhilHealth for Tomas, with the rate from H3', hint: '=B2*$H$3', done: (s) => near(s, 'D2', 500) && isFormula(s, 'D2', /H\$?3/i), solve: [['set', 'D2', '=B2*$H$3']] },
    { text: 'Both for all five', hint: 'Copy C2 down to C6, then D2 down to D6.', done: (s) => [1000, 900, 800, 800, 750].every((n, i) => near(s, `C${i + 2}`, n)) && [500, 450, 400, 400, 375].every((n, i) => near(s, `D${i + 2}`, n)), solve: [['fill', 'C2', 'C6'], ['fill', 'D2', 'D6']] },
    { text: 'Column F: what everybody gets', hint: '=B2-C2-D2-E2, then copy it down.', done: (s) => [18300, 16450, 14600, 14600, 13675].every((n, i) => near(s, `F${i + 2}`, n)) && isFormula(s, 'F2'), solve: [['set', 'F2', '=B2-C2-D2-E2'], ['fill', 'F2', 'F6']] },
    { text: 'In F8: how much money has to be on the account on Friday?', hint: '=SUM(F2:F6)', done: (s) => near(s, 'F8', 77625) && isFormula(s, 'F8'), solve: [['set', 'F8', '=SUM(F2:F6)']] },
  ],
  after: 'Eleven thirty! Lola Ising sent a bag of pandesal. I ate two on the stairs.',
};

const whyLess: CallJob = {
  kind: 'call',
  id: 'bk-whyless',
  title: 'Where is my money?',
  who: 'm:Nonoy',
  channel: 'desk',
  brief: 'Nonoy from the bakery stands at the counter with his payslip. It is his first real job. Take your time, somebody has to explain it to him once.',
  minutes: 7,
  learn: 'bk-deduct',
  mood: 34,
  hello: 'Lola Ising said 15,000. Here it says 13,675. Somebody took 1,325 pesos from me!',
  openings: [
    ['Hello Nonoy, good that you ask. Come, we go through it together, line by line.', 1, 'He has a right to know. And you have a chair.'],
    ['That is normal, everybody has that.', 0.2, 'For him it is the first time.'],
    ['Did you not read your contract?', 0, 'He is nineteen. Did you read yours?'],
  ],
  asks: [
    { q: 'Is it your first payslip?', a: 'Yes. Before that I helped my uncle, he just gave me money.', need: true, mood: 6 },
    { q: 'Do you have your SSS and PhilHealth numbers already?', a: 'SSS yes. The other one, I am not sure. Is that bad?', need: true },
    { q: 'What do you need the money for?', a: 'That is none of your business.', mood: -14, no: 'It is not.' },
  ],
  account: [
    { name: 'Payslip, Nonoy', rows: [['Basic pay', '15,000.00'], ['SSS', '-750.00'], ['PhilHealth', '-375.00'], ['Pag-IBIG', '-200.00'], ['Tax', '0.00'], ['Net', '13,675.00']] },
    { name: 'What Lola Ising pays on top', rows: [['SSS', '1,530.00'], ['PhilHealth', '375.00'], ['Pag-IBIG', '200.00']] },
  ],
  say: [
    ['Nobody took it. It is in three pots with your name on them: for when you are sick, for a hospital, for a house.', 18, 'Simple, true, and it has his name on it.'],
    ['And Lola Ising puts 2,105 pesos on top for you, every month.', 12, 'He did not know that. Hardly anybody does.'],
    ['It is the law, you cannot change it.', -5, 'True. It explains nothing.'],
  ],
  fixes: [
    { do: 'Go through every line with him, show him how he can look at his SSS account himself, and help him to get the PhilHealth number', ok: true, says: 'So I can see it on my phone? And if I break my leg, they pay? Okay. Okay, that is good.', why: 'Now he checks it himself every month. That is the best protection there is.' },
    { do: 'Pay him the 1,325 pesos back so that he is satisfied', fatal: true, says: 'Really? Thank you!', why: 'It is not your money, and without contributions he has nothing when he gets ill.' },
    { do: 'Send him back to Lola Ising', says: 'She sent me to you.', why: 'She did. Because you know it.' },
    { do: 'Tell him that he will understand it when he is older', says: 'I have two brothers in school. I understand money.', why: 'He does.' },
  ],
  close: [
    ['Bring your ID on Friday, then we do the PhilHealth number in ten minutes. And keep every payslip.', 1, 'A date, and a piece of advice for life.'],
    ['All clear? Good.', 0.3, 'And the PhilHealth number?'],
    ['Next, please!', 0, 'There is nobody else here.'],
  ],
  code: ['Payslip question', 'Missing papers', 'Complaint', 'New employee'],
  notes: [
    ['First payslip, explained line by line, all numbers are right', true],
    ['Has no PhilHealth number yet, comes on Friday with his ID', true],
    ['Supports his brothers', false],
    ['Payslip was wrong', false],
  ],
  after: 'My mother says that I should frame it.',
};

const payEntry: JournalJob = {
  kind: 'journal',
  id: 'bk-payentry',
  title: 'The payroll goes into the books',
  who: 'cely',
  brief: 'Bakery, March. Two entries: what the people earned, and what Lola Ising pays on top. Forget the second one, and April will be very unpleasant.',
  minutes: 14,
  level: 3,
  learn: 'bk-payentry',
  accounts: [A.bank, A.wages, A.share, A.sss, A.phic, A.hdmf, A.tax, A.cash],
  papers: [
    { paper: { look: 'statement', head: 'Panaderya Lola Ising', sub: 'Payroll March, 5 people', rows: [['Gross pay', '85,000.00'], ['Taken off: SSS', '4,250.00'], ['Taken off: PhilHealth', '2,125.00'], ['Taken off: Pag-IBIG', '1,000.00'], ['Paid out by bank', '77,625.00']] }, dr: [[A.wages, 85000]], cr: [[A.sss, 4250], [A.phic, 2125], [A.hdmf, 1000], [A.bank, 77625]], why: 'The full pay is the cost. On the right stands everybody who gets a part of it.' },
    { paper: { look: 'statement', head: 'Panaderya Lola Ising', sub: 'Share of the employer, March', rows: [['SSS', '8,650.00'], ['PhilHealth', '2,125.00'], ['Pag-IBIG', '1,000.00'], ['Together', '11,775.00']] }, dr: [[A.share, 11775]], cr: [[A.sss, 8650], [A.phic, 2125], [A.hdmf, 1000]], why: 'A second cost. Nothing is paid yet, so three debts on the right.' },
    { paper: { look: 'statement', head: 'Bank transfer', sub: '10 April', rows: [['To', 'SSS'], ['For', 'March, both shares'], ['Amount', '12,900.00']] }, dr: [[A.sss, 12900]], cr: [[A.bank, 12900]], why: '4,250 + 8,650. After that the SSS account is at zero, and you can sleep.' },
  ],
  after: 'Zero on the SSS account. I like zeros. They mean that nobody will call.',
};

/* ------------------------------------------------------------ Friday */

const adjust: JournalJob = {
  kind: 'journal',
  id: 'bk-adjust',
  title: 'What belongs to March?',
  who: 'cely',
  brief: 'The last day of the month. Nobody has paid any of this today, and still it belongs to March. Whose month is it? That is the only question.',
  minutes: 13,
  level: 3,
  learn: 'bk-adjust',
  accounts: [A.cash, A.bank, A.prepaid, A.accdep, A.accrued, A.equip, A.rent, A.power, A.dep, A.wages],
  papers: [
    { paper: { look: 'form', head: 'Rental contract', rows: [['Paid on 1 January', '90,000.00'], ['For', 'January to June'], ['Booked as', 'Prepaid rent']], hand: ['March: use up one month'] }, dr: [[A.rent, 15000]], cr: [[A.prepaid, 15000]], why: '90,000 for six months. One slice of 15,000 belongs to March.' },
    { paper: { look: 'note', head: 'Power company', rows: [['Meter on 31 March', 'read by Boy'], ['Bill comes on', '8 April'], ['Probably', '4,300.00']] }, dr: [[A.power, 4300]], cr: [[A.accrued, 4300]], why: 'Used in March, paid in April. So a cost now, and a debt.' },
    { paper: { look: 'form', head: 'List of equipment', rows: [['Delivery truck', '480,000.00'], ['Helps for', '60 months'], ['Worth at the end', '0.00']], hand: ['one month!'] }, dr: [[A.dep, 8000]], cr: [[A.accdep, 8000]], why: '480,000 / 60. The truck itself stays at its price, the counter next to it grows.' },
    { paper: { look: 'form', head: 'Time records', rows: [['27 to 31 March', 'Lorna and Boy'], ['Payday', '5 April'], ['For these days', '6,800.00']] }, dr: [[A.wages, 6800]], cr: [[A.accrued, 6800]], why: 'They worked in March. That payday is in April does not matter.' },
  ],
  after: 'Now March is really March. Most shops never see their real March.',
};

const vat: CountJob = {
  kind: 'count',
  id: 'bk-vat',
  title: 'The VAT of the quarter',
  who: 'cely',
  brief: 'January to March, Berto Hardware. All amounts are with 12 percent VAT inside. Divide, do not multiply. I will be listening.',
  minutes: 9,
  learn: 'bk-vat',
  paper: { look: 'statement', head: 'Berto Hardware, first quarter', table: { head: ['', 'With VAT'], rows: [['Sales', '1,344,000'], ['Purchases with VAT invoice', '1,008,000'], ['Purchases without invoice', '22,400']] }, foot: 'Return and payment: by 25 April' },
  asks: [
    { q: 'What are the sales without VAT?', is: 1200000, unit: 'pesos', hint: '1,344,000 / 1.12.', why: '1,344,000 / 1.12 = 1,200,000' },
    { q: 'How much output VAT is in it?', is: 144000, unit: 'pesos', hint: 'With VAT minus without VAT.', why: '1,344,000 - 1,200,000 = 144,000' },
    { q: 'How much input VAT may he take off?', is: 108000, unit: 'pesos', hint: 'Only the purchases with an invoice. 1,008,000 / 1.12 are 900,000.', why: '1,008,000 - 900,000 = 108,000' },
    { q: 'What does he have to pay?', is: 36000, unit: 'pesos', hint: 'Output minus input.', why: '144,000 - 108,000 = 36,000' },
    { q: 'And how much did the missing invoices cost him?', is: 2400, unit: 'pesos', hint: 'The VAT in 22,400.', why: '22,400 / 1.12 = 20,000. So 2,400 are lost' },
  ],
  after: '2,400 pesos in the tricycle, under the seat. I told him. He bought a bigger box.',
};

const nicer: StoryJob = {
  kind: 'story',
  id: 'bk-nicer',
  title: 'A little nicer, for the bank',
  who: 'berto',
  brief: 'I need a loan for a second truck. The bank wants to see the numbers of last year. Could you make them a little nicer? Just a little.',
  minutes: 6,
  learn: 'bk-secret',
  start: 'a',
  nodes: {
    a: {
      text: 'He has brought a bag of mangoes. He is not a bad man. He wants a truck.',
      options: [
        { say: '"I cannot change what happened, Mang Berto. But I can show the bank everything that is really good. Do you have ten minutes?"', to: 'b', good: 1, why: 'A no to the lie, a yes to him.' },
        { say: '"How much nicer?"', to: 'c', good: 0, why: 'You have just opened a door that does not close again.' },
        { say: '"That is a crime!"', to: 'b', good: 0.4, why: 'It is. He knows it now. And he takes the mangoes home again.' },
      ],
    },
    b: {
      text: '"What is really good about it? 37,000 a month. The bank will laugh."',
      options: [
        { say: '"Twelve months without a loss, the first loan is always paid on time, and the truck would save you 9,000 a month for deliveries. Banks love that"', to: 'd', good: 1, why: 'Three true things. A bank does not want pretty numbers, it wants its money back.' },
        { say: '"Then ask for less money"', to: 'd', good: 0.6, why: 'Not stupid. But first show what is there.' },
        { say: '"We could leave out the rent"', to: 'c', good: 0, why: 'And the bank asks who your landlord is.' },
      ],
    },
    c: {
      text: 'Aling Cely stands in the door. She has heard everything. She says nothing. She looks at the mangoes.',
      options: [
        { say: '"I was wrong. No, Mang Berto, we do not do that. But I will help you with a real plan"', to: 'd', good: 0.8, why: 'The hardest sentence of the week, and the best one.' },
        { say: '"We were only joking"', to: 'd', good: 0.1, why: 'Nobody has laughed.' },
      ],
    },
    d: {
      text: 'The bank calls you: "Is it true that Mr. Quiambao has another loan?" What do you say?',
      options: [
        { say: '"I may only talk about my clients if they allow it. Mr. Quiambao will send you everything himself today"', good: 1, why: 'You do not lie, and you do not tell. You call Berto right after.' },
        { say: '"Yes, 140,800 pesos"', good: 0.1, why: 'True, and it was not yours to say.' },
        { say: '"No, no, everything is fine"', good: 0, why: 'A lie to a bank, with your name on it.' },
      ],
    },
  },
  after: 'They gave it to me! The lady said that she has never seen a hardware store with such clean books. I said: I know. It was me.',
};

const closing: ChainJob = {
  kind: 'chain',
  id: 'bk-closing',
  title: 'March has to be closed',
  who: 'cely',
  brief: 'Berto Hardware, the whole month. Find what is wrong, repair it, make the report, and then explain it to him so that he understands it. I am at the back if you need me. You will not need me.',
  minutes: 30,
  due: 110,
  level: 3,
  learn: 'bk-close',
  parts: [
    {
      kind: 'hunt',
      id: 'bk-closing-1',
      title: 'The look at what is strange',
      who: 'cely',
      brief: 'February and March, next to each other. Three lines make no sense.',
      minutes: 6,
      ask: 'Tap the three rows that need a question.',
      table: { head: ['Account', 'February', 'March'], rows: [['Sales', '441,000', '460,000'], ['Cost of the goods', '322,000', '335,000'], ['Rent', '15,000', '30,000'], ['Salaries', '38,000', '38,400'], ['Electricity', '4,190', '430'], ['Diesel', '3,150', '3,512'], ['Phone', '1,299', '0'], ['Depreciation', '8,000', '8,000']] },
      wrong: [
        { at: 2, why: '30,000? The rent is 15,000. Somebody has used up two months, or paid and booked it as well.' },
        { at: 4, why: '430 instead of 4,300. A zero is missing.' },
        { at: 6, why: 'No phone bill in March? It lies under the seat of the tricycle.' },
      ],
    },
    {
      kind: 'journal',
      id: 'bk-closing-2',
      title: 'Put it right',
      who: 'cely',
      brief: 'Three corrections. Do not erase anything. A new entry, so that everybody can see what happened.',
      minutes: 8,
      accounts: [A.cash, A.bank, A.prepaid, A.accrued, A.rent, A.power, 'Phone', A.wages],
      papers: [
        { paper: { look: 'note', head: 'Rent', rows: [['Should be', '15,000.00'], ['In the books', '30,000.00'], ['Booked against', 'Prepaid rent, twice']] }, dr: [[A.prepaid, 15000]], cr: [[A.rent, 15000]], why: 'One of the two goes back to where it came from.' },
        { paper: { look: 'note', head: 'Electricity', rows: [['Should be', '4,300.00'], ['In the books', '430.00'], ['Booked against', 'Accrued expenses']] }, dr: [[A.power, 3870]], cr: [[A.accrued, 3870]], why: 'Only the missing part: 4,300 - 430.' },
        { paper: { look: 'invoice', head: 'Phone company', sub: 'March', rows: [['Phone and internet', '1,299.00']], total: [['Due on 12 April', '1,299.00']] }, dr: [['Phone', 1299]], cr: [[A.accrued, 1299]], why: 'Used in March, not paid yet.' },
      ],
    },
    {
      kind: 'sheet',
      id: 'bk-closing-3',
      title: 'The report',
      who: 'pia',
      brief: 'Now the income statement. One page, with formulas, so that April only takes a minute.',
      minutes: 8,
      name: 'Berto Hardware, March',
      cols: ['', 'March', 'Share of sales'],
      rows: [
        ['Sales', 460000],
        ['Cost of the goods', 335000],
        ['Gross profit', ''],
        ['Rent', 15000],
        ['Salaries', 38400],
        ['Electricity', 4300],
        ['Diesel', 3512],
        ['Phone', 1299],
        ['Depreciation', 8000],
        ['All costs', ''],
        ['Net profit', ''],
      ],
      money: 'B',
      goals: [
        { text: 'In B4: the gross profit', hint: 'Sales minus the cost of the goods: =B2-B3', done: (s) => near(s, 'B4', 125000) && isFormula(s, 'B4'), solve: [['set', 'B4', '=B2-B3']] },
        { text: 'In B11: all costs together', hint: '=SUM(B5:B10). Without the goods, they are off already.', done: (s) => near(s, 'B11', 70511) && isFormula(s, 'B11'), solve: [['set', 'B11', '=SUM(B5:B10)']] },
        { text: 'In B12: the net profit', hint: '=B4-B11', done: (s) => near(s, 'B12', 54489) && isFormula(s, 'B12'), solve: [['set', 'B12', '=B4-B11']] },
        { text: 'In C12: what is left of every 100 pesos of sales? As a share', hint: 'Net profit divided by sales: =B12/B2', done: (s) => near(s, 'C12', 54489 / 460000, 0.0005) && isFormula(s, 'C12'), solve: [['set', 'C12', '=B12/B2']] },
      ],
    },
    {
      kind: 'write',
      id: 'bk-closing-4',
      title: 'In the words of Berto',
      who: 'cely',
      brief: 'He does not read tables. Write him four sentences. He takes them along to the barbershop.',
      minutes: 5,
      medium: 'note',
      to: 'Mang Berto',
      slots: [
        { ask: 'How was it?', options: [['March was good: of every 100 pesos that came in, almost 12 stayed with you.', 1, 'One number that he can hold in his hand'], ['The net margin was 11.8 percent.', 0.4, 'True. And now he nods without understanding it'], ['Everything is in the attachment.', 0, 'He uses it as a coaster']] },
        { ask: 'What is new?', options: [['You sold 19,000 more than in February, mostly paint.', 1, 'What, how much, why'], ['Sales have developed positively.', 0.2, 'Like a baby?'], ['There were some changes.', 0.1, 'Which ones?']] },
        { ask: 'Where is the money?', options: [['54,000 is what you earned. 20,000 of it are still with customers who are late, so call Mr. Lim.', 1, 'He asks that every month. This time you were faster'], ['The money is in the bank.', 0.1, 'He will look'], ['Profit is not cash.', 0.4, 'Right. Tell him where it is']] },
        { ask: 'One thing for April', options: [['For April: the phone bill into the red box, please, not under the seat.', 1, 'One wish. He can do that'], ['Please improve your processes.', 0, 'His what?'], ['Seven things that you should change:', 0.1, 'He stops at number two']] },
      ],
    },
  ],
  after: 'Closed, on the third. He read your note out loud at the barbershop. Twice. I have a chair for you, by the window. And I have a contract.',
};

export const HAND = { shoebox, first, drawer, askBerto, badInvoice, buying, cashbook, trial, aging, reminder, recon, bankEntries, oddCheck, purchases, payslip, overtime, payroll, whyLess, payEntry, adjust, vat, nicer, closing };
