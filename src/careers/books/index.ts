import { zero } from '../../school/courses/zero';
import type { Pack } from '../types';
import { job } from '../shared/job';
import { sheets } from '../shared/sheets';
import { SHEET_GYM } from '../shared/sheet-jobs';
import { tools } from '../shared/tools';
import { cheats, decks, questions, ranks, twists } from './extra';
import { families } from './families';
import { HAND as H } from './jobs';
import { cashChart, corrections, count, double, margin, ohio, plan, thirteenth, withhold } from './jobs2';
import { bkentry, bkworld } from './lessons1';
import { bkmonth, bkpay, bktax } from './lessons2';
import { bkdeep, bkwork } from './lessons3';

export const pack: Pack = {
  id: 'books',
  hello: [
    'Come in, come in. Sit. Have you eaten? Good. I am Cely. My daughters and I had our own little office. Then the halo-halo lady upstairs needed somebody for her receipts, and here we are, a whole floor. These are forty years of other people\'s receipts.',
    'You will learn to put every peso in its place. It is not hard. It only wants to be done right, and every day. And if somebody brings you a shoebox: smile. That is our bread.',
  ],
  stages: [
    { name: 'From zero', line: 'Computers and office basics. Skip what you know' },
    { name: 'The language', line: 'Own, owe, earn, and your first spreadsheets' },
    { name: 'Two sides', line: 'Debit and credit, from the paper to the trial balance' },
    { name: 'The month', line: 'Bank, payroll, taxes, reports' },
    { name: 'Job ready', line: 'Clients, controls, programs, and the way to a contract' },
    { name: 'And deeper', line: 'What the numbers want to tell you' },
  ],
  courses: [zero, tools, bkworld, sheets, bkentry, bkmonth, bkpay, bktax, bkwork, job, bkdeep],
  week: [
    { title: 'A shoebox', line: 'Mang Berto has brought his life. Sort it.', jobs: [[0, H.shoebox], [12, H.first], [28, H.drawer], [40, H.badInvoice], [54, H.askBerto]] },
    { title: 'Left and right', line: 'Loans, birthdays, and a balance that does not balance.', jobs: [[0, H.buying], [18, H.cashbook], [36, H.trial], [50, H.aging], [68, H.reminder]] },
    { title: 'The bank says something else', line: 'Tick, tick, tick. And one name that nobody knows.', jobs: [[0, H.recon], [18, H.bankEntries], [32, H.purchases], [46, double], [60, H.oddCheck]] },
    { title: 'Payday', line: 'Nobody thanks you if it is right. Everybody comes if it is wrong.', jobs: [[0, H.overtime], [12, H.payslip], [28, H.payroll], [50, H.payEntry], [68, H.whyLess]] },
    { title: 'March has to be closed', line: 'Taxes, a bag of mangoes, and the last line.', jobs: [[0, H.vat], [12, H.adjust], [30, H.nicer], [42, H.closing]] },
  ],
  families,
  practice: [
    { title: 'Papers', line: 'What is it, whose is it, where does it go?', jobs: [H.shoebox, H.purchases, H.badInvoice, H.drawer] },
    { title: 'Debit and credit', line: 'Entries, from easy to sneaky.', jobs: [H.first, H.buying, H.bankEntries, H.adjust, corrections] },
    { title: 'Detective work', line: 'It does not fit. Why not?', jobs: [H.trial, H.recon, double, H.oddCheck] },
    { title: 'Payday', line: 'Hours, contributions, tax, and the 13th month.', jobs: [H.overtime, H.payslip, H.payroll, H.payEntry, thirteenth] },
    { title: 'The tax office', line: 'Twelve percent, five percent, and a landlady.', jobs: [H.vat, withhold] },
    { title: 'People and money', line: 'Forgetful, honest, tempted.', jobs: [H.askBerto, H.whyLess, H.reminder, H.nicer] },
    { title: 'Looking ahead', line: 'Stock, prices, plans, and one picture.', jobs: [count, margin, plan, cashChart, H.aging] },
    { title: 'The big ones', line: 'A cash book, a client in Ohio, and the whole month.', jobs: [H.cashbook, ohio, H.closing] },
    { title: 'The spreadsheet gym', line: 'Six exercises that every bookkeeper needs.', jobs: [...SHEET_GYM] },
  ],
  decks,
  twists,
  ranks,
  areas: [
    { id: 'entry', name: 'Entries and ledger', ad: 'Knows journal entries, ledger, trial balance', courses: ['bkworld', 'bkentry'], jobs: ['bk-shoebox', 'bk-first', 'bk-buy', 'bk-trial', 'bk-fix', 'bk-f-entry', 'bk-f-trial', 'bk-f-sort'], game: ['books:side', 1500] },
    { id: 'month', name: 'Closing a month', ad: 'Bank reconciliation, month-end closing, reports', courses: ['bkmonth'], jobs: ['bk-recon', 'bk-bankentries', 'bk-adjust', 'bk-stock', 'bk-closing', 'bk-f-recon'], game: ['books:type', 1500] },
    { id: 'pay', name: 'Payroll', ad: 'Prepares payroll, SSS, PhilHealth, Pag-IBIG', courses: ['bkpay'], jobs: ['bk-overtime', 'bk-payslip', 'bk-payroll', 'bk-payentry', 'bk-13th', 'bk-f-pay'] },
    { id: 'tax', name: 'Taxes', ad: 'Prepares BIR returns, VAT, withholding tax', courses: ['bktax'], jobs: ['bk-vat', 'bk-withhold', 'bk-encode', 'bk-f-vat', 'bk-f-encode'], game: ['books:vat', 1200] },
    { id: 'sheets', name: 'Spreadsheets', ad: 'Proficient in Excel', courses: ['sheets', 'tools'], jobs: ['bk-cashbook', 'bk-aging', 'bk-plan', 'sh-first', 'sh-if', 'sh-lookup', 'bk-f-aging'] },
    { id: 'care', name: 'Clients and control', ad: 'Honest, detail-oriented, good with people', courses: ['bkwork'], jobs: ['bk-berto', 'bk-chase', 'bk-check', 'bk-double', 'bk-nicer', 'bk-whyless', 'bk-f-check'] },
    { id: 'job', name: 'Getting the job', ad: 'What happens before the first shoebox', courses: ['job'], jobs: [] },
  ],
  sheets: cheats,
  questions,
  topics: { tech: 'The craft', tickets: 'What if' },
  contract: {
    by: 'Celia Resurreccion',
    role: 'Bookkeeper at Halo-Halo. March was closed on the third. That has not happened since 1998.',
    rows: [
      ['Hours', '8 AM to 5 PM, Monday to Friday, and a few long evenings in April'],
      ['Pay', 'On the 15th and the 30th, calculated by yourself, checked by Pia'],
      ['Duties', 'Papers, entries, payroll, taxes, and being nice to Mang Berto'],
      ['On top', 'SSS, PhilHealth, Pag-IBIG, 13th month, and lunch. There is always lunch'],
    ],
  },
  resume: (p, solved) => {
    const out: string[] = [];
    const lessons = [bkworld, bkentry, bkmonth, bkpay, bktax, bkwork, bkdeep, sheets].flatMap((c) => c.lessons).filter((l) => p.lessons[l.id]).length;
    if (lessons >= 10) out.push(`Self-taught bookkeeping: ${lessons} structured lessons on double entry, reconciliation, payroll and Philippine business taxes`);
    if (solved >= 15) out.push(`Completed ${solved} simulated bookkeeping assignments for small businesses, from source documents to monthly reports`);
    if ((p.jobs['bk-f-recon']?.times ?? 0) + (p.jobs['bk-recon']?.times ?? 0) >= 3) out.push('Practised bank reconciliations with outstanding checks, deposits in transit and bank charges');
    if ((p.jobs['bk-payroll']?.times ?? 0) >= 1 && (p.jobs['bk-payslip']?.times ?? 0) >= 1) out.push('Can prepare a payroll with SSS, PhilHealth, Pag-IBIG and withholding tax in a spreadsheet');
    if (p.signed.books) out.push('Completed a simulated five-day work week in a bookkeeping office, including a month-end closing');
    return out;
  },
  real: 'Keep real books for one month: your family, a sari-sari store, a cousin who sells food. One spreadsheet, every receipt, compare it with the real cash at the end. That is more than most applicants have done.',
};
