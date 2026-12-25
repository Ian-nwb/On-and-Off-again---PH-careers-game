import { zero } from '../../school/courses/zero';
import type { Pack } from '../types';
import { boss } from '../shared/boss';
import { eng } from '../shared/eng';
import { job } from '../shared/job';
import { sheets } from '../shared/sheets';
import { SHEET_GYM } from '../shared/sheet-jobs';
import { tools } from '../shared/tools';
import { cheats, decks, questions, ranks, twists } from './extra';
import { families } from './families';
import { HAND as H } from './jobs';
import { firstMail, fraud, hours, itinerary, minutesHunt, parcel, password, products, rates } from './jobs2';
import { vaday, vamail } from './lessons1';
import { vaadmin, vadeep, vapublic, vatime } from './lessons2';

export const pack: Pack = {
  id: 'assistant',
  hello: [
    'So you want to work for people you will never meet, at night, most of the week from your own kitchen? Good. Sit down. I have been doing that for eleven years, and for half of them the whole fourth floor with me.',
    'Halo-Halo lends us to clients all over the world. You get three of mine: a roofer in Chicago, a baker in Leeds, a surfer in Australia. They do not know what day it is here. You will know what day it is everywhere.',
  ],
  stages: [
    { name: 'From zero', line: 'Computers and office basics. Skip what you know' },
    { name: 'Your own desk', line: 'What a VA does, clear English, first spreadsheets' },
    { name: 'Mail and time', line: 'The inbox and the calendar of somebody else' },
    { name: 'Running things', line: 'Travel, receipts, shops, posts, projects' },
    { name: 'Job ready', line: 'Your price, your clients, your papers' },
    { name: 'And deeper', line: 'From one assistant to a small business' },
  ],
  courses: [zero, tools, vaday, eng, sheets, vamail, vatime, vaadmin, vapublic, boss, job, vadeep],
  week: [
    { title: 'Three inboxes', line: 'Greg, Imogen, and a power cut. Welcome to working from home.', jobs: [[0, H.gregInbox], [14, H.cakeMail], [28, H.cards], [44, H.gregWeek], [62, H.brownout]] },
    { title: 'The other side of the clock', line: 'When they wake up, you should already be done.', jobs: [[0, fraud], [12, H.newsletter], [26, H.threeZones], [42, H.orders], [62, H.report]] },
    { title: 'Greg goes to Denver', line: 'One flight, one hotel, and one very important name.', jobs: [[0, H.flight], [12, itinerary], [26, H.wrongName], [40, H.surf], [58, H.receipts]] },
    { title: 'Everybody is watching', line: 'Reviews, posts, product pages. The whole world reads along.', jobs: [[0, H.badReview], [12, H.listing], [26, products], [40, H.stormChat], [56, H.plan]] },
    { title: 'Greg has a fever', line: 'He is out, and you have the keys.', jobs: [[0, password], [12, hours], [30, H.personal], [44, H.invoice], [58, H.chaos]] },
  ],
  families,
  practice: [
    { title: 'Somebody else\'s mail', line: 'What burns, what waits, what lies?', jobs: [H.gregInbox, H.surf, fraud, H.cakeMail] },
    { title: 'Clocks and calendars', line: 'Three continents, one meeting.', jobs: [H.gregWeek, H.threeZones, H.plan, H.flight] },
    { title: 'Careful fingers', line: 'Names, numbers, and the last look before it goes out.', jobs: [H.cards, products, H.newsletter, H.listing, minutesHunt] },
    { title: 'On the road', line: 'Trips, tickets, receipts.', jobs: [itinerary, H.wrongName, H.receipts] },
    { title: 'Customers', line: 'Storms, stars and lost parcels.', jobs: [H.badReview, H.stormChat, parcel] },
    { title: 'You, the business', line: 'Prices, hours, borders, invoices.', jobs: [firstMail, rates, hours, H.invoice, H.personal, password] },
    { title: 'When things go wrong', line: 'Darkness, fever, and honest reports.', jobs: [H.brownout, H.report, H.chaos] },
    { title: 'The spreadsheet gym', line: 'Six exercises, no sweat towel needed.', jobs: [H.orders, ...SHEET_GYM] },
  ],
  decks,
  games: ['phish'],
  twists,
  ranks,
  areas: [
    { id: 'mail', name: 'Inbox and writing', ad: 'Email management, excellent written English', courses: ['vamail', 'eng'], jobs: ['va-greginbox', 'va-cake', 'va-surf', 'va-eod', 'va-f-inbox', 'va-f-reply'], game: ['assistant:mail', 1500] },
    { id: 'time', name: 'Calendars and zones', ad: 'Calendar management, willing to work US, UK or AU hours', courses: ['vatime'], jobs: ['va-gregweek', 'va-threezones', 'va-shereeweek', 'va-f-cal', 'va-f-zones'], game: ['assistant:zones', 1200] },
    { id: 'admin', name: 'Travel, research, order', ad: 'Travel booking, internet research, data entry', courses: ['vaadmin'], jobs: ['va-flight', 'va-itinerary', 'va-wrongname', 'va-receipts', 'va-cards', 'va-f-cards', 'va-f-receipts'] },
    { id: 'sheets', name: 'Spreadsheets', ad: 'Proficient in Google Sheets or Excel', courses: ['sheets'], jobs: ['va-orders', 'va-hours', 'sh-first', 'sh-percent', 'sh-if', 'sh-lookup', 'va-f-sheet'] },
    { id: 'public', name: 'Shops and social media', ad: 'Order processing, social media, customer support', courses: ['vapublic'], jobs: ['va-review', 'va-listing', 'va-products', 'va-storm', 'va-parcel', 'va-newsproof', 'va-f-check'] },
    { id: 'trust', name: 'Working alone', ad: 'Reliable, organised, works without supervision', courses: ['vaday', 'tools'], jobs: ['va-brownout', 'va-password', 'va-fraud', 'va-friday'], game: ['assistant:voice', 1200] },
    { id: 'boss', name: 'You as a business', ad: 'What no job ad tells you', courses: ['boss'], jobs: ['va-rates', 'va-invoice', 'va-boundary', 'va-pitch'] },
    { id: 'job', name: 'Getting the job', ad: 'What happens before the first client', courses: ['job'], jobs: [] },
  ],
  sheets: cheats,
  questions,
  topics: { tech: 'Tools and money', tickets: 'What if' },
  contract: {
    by: 'Rowena Batungbakal',
    role: 'Virtual assistant at Halo-Halo, for a roofer, a baker and a surf school. Greg said "keep the kid". That is a poem, for him.',
    rows: [
      ['Hours', '40 a week, spread over three time zones and one rooster'],
      ['Pay', 'Every two weeks, on time, because I know how it feels when it is not'],
      ['Duties', 'Inbox, calendar, orders, trips, and noticing things before they burn'],
      ['Promise', 'What you see at the clients stays with you'],
    ],
  },
  resume: (p, solved) => {
    const out: string[] = [];
    const lessons = [vaday, vamail, vatime, vaadmin, vapublic, sheets, vadeep].flatMap((c) => c.lessons).filter((l) => p.lessons[l.id]).length;
    if (lessons >= 10) out.push(`Self-taught virtual assistance: ${lessons} structured lessons on inbox and calendar management, travel, research, online shops and spreadsheets`);
    if (solved >= 15) out.push(`Completed ${solved} simulated assignments for clients in the US, the UK and Australia, including scheduling across time zones`);
    if ((p.jobs['va-f-check']?.times ?? 0) + (p.jobs['va-newsproof']?.times ?? 0) >= 3) out.push('Trained in proofreading prices, dates and addresses before publication');
    if ((p.jobs['va-fraud']?.stars ?? 0) >= 4 || (p.jobs['va-f-inbox']?.times ?? 0) >= 4) out.push('Recognises invoice fraud and impersonation attempts, handles client access safely');
    if (p.signed.assistant) out.push('Completed a simulated five-day work week for three clients, covering an absent business owner');
    return out;
  },
  real: 'Build one sample of each: an inbox plan, a week calendar in two time zones, a comparison of three hotels, one evening report. Without real names. That is your portfolio.',
};
