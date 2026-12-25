import { zero } from '../../school/courses/zero';
import type { Pack } from '../types';
import { eng } from '../shared/eng';
import { job } from '../shared/job';
import { sheets } from '../shared/sheets';
import { SHEET_GYM } from '../shared/sheet-jobs';
import { tools } from '../shared/tools';
import { cheats, decks, questions, ranks, twists } from './extra';
import { families } from './families';
import { HAND as H } from './jobs';
import { badForm, badges, goodbye, merge, ocr, permit, proof, reorder, route } from './jobs2';
import { ofday, ofencode } from './lessons1';
import { offile, ofpaper, ofrun } from './lessons2';
import { ofdeep, ofpeople } from './lessons3';

export const pack: Pack = {
  id: 'office',
  hello: [
    'Good morning! Luz Ocampo, office manager. Twenty-two years, one stapler. On this floor we are the office of companies that have none. Our biggest one is Tabo and Timba Trading.',
    'They sell pails, and Sir Ernesto sits right here with us. Everything is about paper, and about people. You will learn to type without mistakes, to find anything in half a minute, and to keep your calm when Sir Ernesto stands in front of you with sixty pictures and no projector.',
  ],
  stages: [
    { name: 'From zero', line: 'Computers and office basics. Skip what you know' },
    { name: 'First week', line: 'The front desk, clear English, your first spreadsheets' },
    { name: 'Fingers and folders', line: 'Encode without mistakes, file so that it is found' },
    { name: 'Keeping it running', line: 'Letters, minutes, supplies, events, couriers' },
    { name: 'Job ready', line: 'People, permits, emergencies, and your application' },
    { name: 'And deeper', line: 'Better processes, clever sheets, your own team' },
  ],
  courses: [zero, tools, ofday, eng, sheets, ofencode, offile, ofpaper, ofrun, ofpeople, job, ofdeep],
  week: [
    { title: 'At the door', line: 'Visitors, the phone, and the handwriting of Sir Ernesto.', jobs: [[0, H.visitors], [12, H.orders], [28, H.phone], [40, H.message], [50, H.supplies]] },
    { title: 'Four hundred names', line: 'Type it, compare it, file it.', jobs: [[0, H.attendance], [14, H.customers], [34, H.compare], [46, ocr], [58, H.drawers]] },
    { title: 'Guests from Cebu', line: 'One room, one projector, twenty-six lunches.', jobs: [[0, H.rooms], [14, H.invite], [26, H.lunch], [38, H.projector], [50, H.minutes]] },
    { title: 'Blue instead of green', line: 'Offers, letters, and two hundred wrong pails.', jobs: [[0, H.quotes], [18, H.wrongColour], [32, H.letter], [44, H.courier], [58, H.memo]] },
    { title: 'Signal number 3', line: 'Ma\'am Luz is stuck in Tagaytay. You are the office.', jobs: [[0, H.leave], [16, H.salaryList], [28, merge], [40, H.typhoon]] },
  ],
  families,
  practice: [
    { title: 'Encoding', line: 'Paper, voice, bad handwriting. No guessing.', jobs: [H.orders, H.attendance, badges, H.compare, ocr] },
    { title: 'At the front desk', line: 'Visitors, calls, messages.', jobs: [H.visitors, H.phone, H.message] },
    { title: 'Files and forms', line: 'Where does it belong, and do we need it at all?', jobs: [H.drawers, badForm, H.courier] },
    { title: 'Writing', line: 'Letters, memos, minutes, and two hundred names.', jobs: [H.invite, H.letter, H.memo, goodbye, H.minutes, proof, merge] },
    { title: 'Organizing', line: 'Rooms, lunches, tours, offers.', jobs: [H.rooms, H.lunch, route, H.quotes, H.supplies, reorder] },
    { title: 'People', line: 'Angry, nosy, nervous, and one with 500 pesos.', jobs: [H.wrongColour, H.salaryList, H.projector, permit] },
    { title: 'Lists', line: 'Names in capitals, days of leave, and a storm.', jobs: [H.customers, H.leave, H.typhoon] },
    { title: 'The spreadsheet gym', line: 'Six exercises. The office will ask you anyway.', jobs: [...SHEET_GYM] },
  ],
  decks,
  games: ['tenkey', 'typing'],
  twists,
  ranks,
  areas: [
    { id: 'encode', name: 'Encoding', ad: 'Fast and accurate data entry, 98 percent accuracy', courses: ['ofencode'], jobs: ['of-orders', 'of-names', 'of-compare', 'of-ocr', 'of-badges', 'of-f-orders', 'of-f-check', 'of-f-voice', 'of-f-scan'], game: ['tenkey', 2500] },
    { id: 'file', name: 'Files and records', ad: 'Maintains files, records and registers', courses: ['offile'], jobs: ['of-drawers', 'of-form', 'of-courier', 'of-f-file'], game: ['office:abc', 1200] },
    { id: 'write', name: 'Letters and minutes', ad: 'Drafts letters, memos and minutes of meetings', courses: ['ofpaper', 'eng'], jobs: ['of-letter', 'of-memo', 'of-minutes', 'of-proof', 'of-merge', 'of-invite', 'of-f-write'] },
    { id: 'run', name: 'Keeping things running', ad: 'Purchasing, supplies, events, coordination', courses: ['ofrun'], jobs: ['of-supplies', 'of-quotes', 'of-room', 'of-lunch', 'of-route', 'of-f-room', 'of-f-stock'] },
    { id: 'sheets', name: 'Spreadsheets', ad: 'Proficient in MS Office, especially Excel', courses: ['sheets', 'tools'], jobs: ['of-customers', 'of-leave', 'of-reorder', 'sh-first', 'sh-clean', 'sh-lookup'], game: ['typing', 2500] },
    { id: 'people', name: 'People', ad: 'Pleasant personality, front desk, works under pressure', courses: ['ofday', 'ofpeople'], jobs: ['of-visitors', 'of-phone', 'of-colour', 'of-secret-list', 'of-typhoon', 'of-permit'], game: ['office:say', 1200] },
    { id: 'job', name: 'Getting the job', ad: 'What happens before the first day', courses: ['job'], jobs: [] },
  ],
  sheets: cheats,
  questions,
  topics: { tech: 'The craft', tickets: 'What if' },
  contract: {
    by: 'Luzviminda Ocampo',
    role: 'Office administrator at Halo-Halo, for Tabo and Timba. Not one pail, not one person was lost in the storm.',
    rows: [
      ['Hours', '8 AM to 5 PM, Monday to Friday. Saturday only if a ship comes in'],
      ['Duties', 'The door, the phone, the files, the lists, and knowing where everything is'],
      ['On top', 'SSS, PhilHealth, Pag-IBIG, 13th month, and one pail of your choice every year'],
      ['Term', 'Six months of probation. I have already decided, but the law wants six months'],
    ],
  },
  resume: (p, solved) => {
    const out: string[] = [];
    const lessons = [ofday, ofencode, offile, ofpaper, ofrun, ofpeople, ofdeep, sheets].flatMap((c) => c.lessons).filter((l) => p.lessons[l.id]).length;
    if (lessons >= 10) out.push(`Self-taught office administration: ${lessons} structured lessons on data entry, records management, business writing and purchasing`);
    if (solved >= 15) out.push(`Completed ${solved} simulated office assignments, including encoding, filing, scheduling and supplier comparison`);
    if ((p.jobs['of-f-check']?.times ?? 0) + (p.jobs['of-compare']?.times ?? 0) >= 3) out.push('Trained in checking data against source documents with control totals and samples');
    if ((p.games.tenkey?.best ?? 0) >= 2500) out.push('Trained in numeric keypad data entry');
    if (p.signed.office) out.push('Completed a simulated five-day work week in a trading office, including an emergency shutdown');
    return out;
  },
  real: 'Take a free typing test on a real keyboard every week and write down the numbers. Offer a small store, your church or your barangay to turn their paper list into a clean spreadsheet. That is work experience.',
};
