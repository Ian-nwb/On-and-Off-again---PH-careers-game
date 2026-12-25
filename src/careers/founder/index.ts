import { zero } from '../../school/courses/zero';
import { boss } from '../shared/boss';
import { sheets } from '../shared/sheets';
import { SHEET_GYM } from '../shared/sheet-jobs';
import { tools } from '../shared/tools';
import type { Pack } from '../types';
import { cheats, decks, own, questions, ranks, twists } from './extra';
import { families } from './families';
import { HAND as H } from './jobs';
import * as M from './jobs2';
import { bizidea, biznum } from './lessons1';
import { bizlaw, bizsell } from './lessons2';
import { bizdeep, bizgrow, bizopen } from './lessons3';

export const pack: Pack = {
  id: 'founder',
  hello: [
    'Come in, come in. Mind the wheel. That is my first cart, from 1979. Four glasses on the first evening. Now there are eleven floors under it. Sit down, I am Charing. Everybody calls me Nanay.',
    'Up here nobody gets a job. Up here you make one. You get the cart for a year, 500 pesos to try it out, and everything that I know. Gigi shows you the offices, Buboy shows you how not to do it. If you want to understand first what a business is: the lessons are over there. If you want to smell oil: the cart is outside.',
  ],
  stages: [
    { name: 'From zero', line: 'Computers and office basics. Skip what you know' },
    { name: 'The idea', line: 'What people pay for, how to ask, and one Saturday as a test' },
    { name: 'The numbers', line: 'Cost, price, break-even, cash. The most important stage of all' },
    { name: 'Open', line: 'Name, permits, taxes, and customers who come back' },
    { name: 'It works', line: 'Suppliers, a helper, a loan, and the folder that opens doors' },
    { name: 'And deeper', line: 'A second place, a brand, a corporation, investors, and stopping' },
  ],
  courses: [zero, tools, bizidea, sheets, biznum, bizlaw, bizsell, bizgrow, bizopen, boss, bizdeep],
  week: [
    { title: 'A cart with one good wheel', line: 'Ten ideas, one hour at the elevator, and 500 pesos.', jobs: [[0, H.ideas], [12, H.listen], [24, H.turon], [36, H.firstday]] },
    { title: 'Gigi knows the way', line: 'A name, six windows, and a man with a very nice shirt.', jobs: [[0, H.name], [12, H.way], [26, H.form], [38, H.fixer], [48, H.taxpick]] },
    { title: 'Open!', line: 'The sign is hanging. Four lines on it are against the law.', jobs: [[0, H.tag], [8, H.week1], [28, H.angry], [38, H.till], [52, H.post]] },
    { title: 'Money comes, money goes', line: 'Bananas, a motorcycle, a bride.', jobs: [[0, H.flow], [12, H.suppliers], [24, H.borrow], [36, H.bigorder], [48, H.market]] },
    { title: 'Payday Friday', line: 'Today they all have money. Who gets it?', jobs: [[0, H.helper], [8, H.payday], [28, H.pitch], [42, H.month]] },
  ],
  families,
  practice: [
    { title: 'At the stand', line: 'Price, amount, rain, payday.', jobs: [H.firstday, H.week1, H.payday] },
    { title: 'Is it any good?', line: 'Sort ideas, listen, one page.', jobs: [H.ideas, H.listen, M.canvas, M.startlist] },
    { title: 'What is left?', line: 'Cost, margin, and the little bell.', jobs: [H.turon, M.margin, M.breakeven, H.market] },
    { title: 'Money that moves', line: 'The box, the weeks ahead, loans.', jobs: [H.till, H.flow, M.loancost, H.borrow, M.books] },
    { title: 'Offices', line: 'Names, windows, forms, doors.', jobs: [H.name, H.way, H.form, M.which, M.window, M.bmbe, H.taxpick] },
    { title: 'Honest or trap?', line: 'Nice shirts and urgent mails.', jobs: [H.fixer, M.mails] },
    { title: 'Customers', line: 'Complaints, stars, brides.', jobs: [H.angry, M.review, H.bigorder, H.post, H.pitch] },
    { title: 'Online', line: 'Photos, a shop, and a computer that invents things.', jobs: [M.photo, M.seller, M.aicheck] },
    { title: 'A day like any other', line: 'Rain, one pan, one tricycle.', jobs: [M.rain, M.menu, M.rounds, M.stock, M.invoice, M.chart, M.open] },
    { title: 'People', line: 'Mrs. Go, Junjun, and two friends with a napkin.', jobs: [H.suppliers, H.helper, M.partner, M.waffle] },
    { title: 'The big one', line: 'The sign is turned around. What is left?', jobs: [H.month] },
    { title: 'The spreadsheet gym', line: 'Six exercises that every owner needs one day.', jobs: [...SHEET_GYM] },
  ],
  decks,
  twists,
  ranks,
  areas: [
    { id: 'idea', name: 'An idea that somebody pays for', ad: 'Customers, problem, test', courses: ['bizidea'], jobs: ['biz-ideas', 'biz-listen', 'biz-canvas', 'biz-firstday'], game: ['founder:words', 1200] },
    { id: 'numbers', name: 'The numbers', ad: 'Cost, price, break-even, cash flow', courses: ['biznum', 'sheets'], jobs: ['biz-turon', 'biz-margin', 'biz-breakeven', 'biz-flow', 'biz-till', 'biz-stock', 'biz-f-cost', 'biz-f-even', 'biz-f-tag', 'biz-f-till', 'biz-f-flow'], game: ['founder:math', 1200] },
    { id: 'papers', name: 'Permits and taxes', ad: 'DTI or SEC, city hall, BIR', courses: ['bizlaw'], jobs: ['biz-bnrs', 'biz-way', 'biz-form1901', 'biz-taxpick', 'biz-tag', 'biz-fixer', 'biz-which', 'biz-f-papers', 'biz-f-inbox'], game: ['founder:window', 1200] },
    { id: 'sell', name: 'Customers', ad: 'Offer, place, service, online', courses: ['bizsell'], jobs: ['biz-post', 'biz-angry', 'biz-review', 'biz-bigorder', 'biz-market', 'biz-seller', 'biz-f-orders', 'biz-f-fees'] },
    { id: 'run', name: 'Running it', ad: 'Stock, suppliers, people, loans', courses: ['bizgrow'], jobs: ['biz-week1', 'biz-payday', 'biz-suppliers', 'biz-helper', 'biz-borrow', 'biz-startlist', 'biz-menu', 'biz-f-shop', 'biz-f-fill'], game: ['founder:real', 1200] },
    { id: 'client', name: 'You as a business', ad: 'Offers, contracts, invoices', courses: ['boss'], jobs: ['biz-invoice', 'biz-pitchjob', 'biz-partnerpaper', 'biz-rounds'] },
    { id: 'job', name: 'Opening the door', ad: 'The last list, the first year, the folder', courses: ['bizopen'], jobs: [] },
  ],
  sheets: cheats,
  questions,
  topics: { tech: 'The business', tickets: 'What if' },
  contract: {
    by: 'Rosario Lim',
    role: 'Owner of Tala Turon Food Stand. Has sold on rainy days, stood in line 112, and never signed anything empty.',
    rows: [
      ['Hours', 'You decide. Usually that means: all of them'],
      ['Duties', 'Frying, counting, listening, and paying yourself last, but paying yourself'],
      ['On top', 'SSS, PhilHealth and Pag-IBIG you pay on your own, so do it. And as much halo-halo as you like'],
      ['Term', 'The cart is yours for a year. After that we will talk about the second good wheel'],
    ],
  },
  resume: (p, solved) => {
    const out: string[] = [];
    const lessons = [bizidea, biznum, bizlaw, bizsell, bizgrow, bizopen, bizdeep, sheets, boss].flatMap((c) => c.lessons).filter((l) => p.lessons[l.id]).length;
    if (lessons >= 10) out.push(`Self-taught business basics: ${lessons} structured lessons on customers, pricing, cash flow, permits, taxes and growth in the Philippines`);
    if (solved >= 15) out.push(`Completed ${solved} simulated business tasks: price calculations, cash plans, quotations, permits and complaints`);
    if (['biz-turon', 'biz-breakeven', 'biz-margin', 'biz-f-cost', 'biz-f-even'].filter((id) => p.jobs[id]?.times).length >= 2) out.push('Calculates cost per unit, margin and break-even for small products');
    if (['biz-firstday', 'biz-week1', 'biz-payday', 'biz-f-shop'].filter((id) => (p.jobs[id]?.stars ?? 0) >= 4).length >= 2) out.push('Ran a simulated food stand with a profit: price, amounts, weather and payday taken into account');
    if (['biz-bnrs', 'biz-way', 'biz-form1901'].filter((id) => p.jobs[id]?.times).length >= 2) out.push('Practised the registration of a sole proprietorship: business name, barangay, city hall, BIR');
    if (p.signed.founder) out.push('Took a simulated food stand from the first idea to the first monthly closing');
    return out;
  },
  real: 'Do the real thing small: one Saturday, at most 500 pesos, only strangers count. Write down before it what counts as a yes.',
  own,
};
