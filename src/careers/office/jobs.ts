import type { CalendarJob, CallJob, ChainJob, CountJob, EncodeJob, HuntJob, InboxJob, MatchJob, SheetJob, StoryJob, WriteJob } from '../../work/types';
import { isFormula, near, textAt } from '../../work/sheet';

const h = (x: number) => x * 60;
/** What Tabo & Timba sells. */
export const CODES = ['PL-105', 'PL-106', 'PL-150', 'DP-020', 'DP-022', 'BS-300', 'BS-330'];

/* ------------------------------------------------------------ Monday */

const visitors: InboxJob = {
  kind: 'inbox',
  id: 'of-visitors',
  title: 'Seven people at the door',
  who: 'luz',
  brief: 'Good morning! You sit at the front desk today. The visitor book is there, the coffee is there. Everybody gets a smile. Not everybody gets in.',
  minutes: 8,
  learn: 'of-front',
  rules: ['Expected today: Mr. Aquino (aircon, 9:00, to me), Ms. Tan (Sugbo Paper, 10:30, to Sir Ernesto)', 'Expected: call the colleague, he picks them up', 'Not expected, but a real matter: ask to sit down, find out who can help', 'Sellers and collectors: take a card or a flyer', 'Anybody who wants to walk in without a name: stays here'],
  acts: ['Call, get picked up', 'Offer a chair, find help', 'Take the card', 'Stays outside'],
  mails: [
    { from: 'A man with a toolbox', subject: '8:55', body: '"Morning! Aquino, Cool Air Services. Ma\'am Luz is waiting for me."', act: 'Call, get picked up', why: 'On the list, on time, says his name.' },
    { from: 'A lady with a broken pail', subject: '9:10', body: '"I bought forty of these. FORTY. Look at that!"', act: 'Offer a chair, find help', why: 'A customer with a real problem. A chair, water, and Sir Ernesto.', fatal: ['Stays outside'] },
    { from: 'A young man with a big bag', subject: '9:25', body: '"I sell socks, towels, power banks. Can I walk through the offices quickly?"', act: 'Take the card', also: ['Stays outside'], why: 'Friendly, a card, and not through the offices.' },
    { from: 'A man in a neat shirt', subject: '9:40', body: '"IT. I have to get to the server. I know the way." He is already walking.', act: 'Stays outside', why: 'No name, not on the list, and in a hurry to get to the server. You are the door.', fatal: ['Call, get picked up'] },
    { from: 'Ms. Lina Tan', subject: '10:15', body: '"I am a little early, I am sorry. Tan, Sugbo Paper, to Mr. Timbol."', act: 'Call, get picked up', why: 'Early is better than late. Call him, and offer her a coffee.' },
    { from: 'An old man with a hat', subject: '10:50', body: '"My grandson works here. Boyet. He has forgotten his lunch."', act: 'Offer a chair, find help', also: ['Call, get picked up'], why: 'Lolo with a lunch box. Call Boyet at once, before it gets cold.' },
    { from: 'A woman with a clipboard', subject: '11:20', body: '"Fire safety inspection, city hall, Reyes. Here is my ID. I am not announced."', act: 'Offer a chair, find help', also: ['Call, get picked up'], why: 'Inspectors do come without an appointment. Look at the ID, then Ma\'am Luz, right away.', fatal: ['Stays outside', 'Take the card'] },
  ],
  after: "The one with the neat shirt was no IT. Ours has a beard and never walks that fast.",
};

const orders: EncodeJob = {
  kind: 'encode',
  id: 'of-orders',
  title: "Sir Ernesto's handwriting",
  who: 'ernesto',
  brief: 'Three orders from my trip! I wrote them in the car, on my knee. If something is not clear, ask. Do not guess, last year somebody sent 700 basins to a kindergarten.',
  minutes: 10,
  learn: 'of-read',
  form: [
    { id: 'customer', label: 'Customer' },
    { id: 'code', label: 'Item code' },
    { id: 'pieces', label: 'Pieces', type: 'number' },
    { id: 'colour', label: 'Colour', type: 'pick', options: ['blue', 'green', 'red', 'white'] },
    { id: 'date', label: 'Deliver on, YYYY-MM-DD' },
  ],
  records: [
    { paper: { look: 'form', head: 'Order', rows: [['Customer', 'Visayas Household'], ['Item', 'PL-105'], ['Pieces', '240'], ['Colour', 'blue'], ['Deliver', '14 March 2026']], hand: ['very nice people, good fish'] }, is: { customer: 'Visayas Household', code: 'PL-105', pieces: '240', colour: 'blue', date: '2026-03-14' } },
    { paper: { look: 'form', head: 'Order', rows: [['Customer', 'Go Household'], ['Item', 'DP-O20'], ['Pieces', '500'], ['Colour', 'green'], ['Deliver', '20 March 2026']] }, is: { customer: 'Go Household', code: 'DP-020', pieces: '500', colour: 'green', date: '2026-03-20' } },
    { paper: { look: 'form', head: 'Order', rows: [['Customer', 'Uy Trading'], ['Item', 'BS-300'], ['Pieces', '#0'], ['Colour', 'white'], ['Deliver', '6 April 2026']], hand: ['(coffee, sorry)'] }, is: { customer: 'Uy Trading', code: 'BS-300', pieces: '?', colour: 'white', date: '2026-04-06' } },
  ],
  rules: ['Codes: two letters, a dash, three digits. There is no letter O in them', 'Dates: 2026-03-14', 'Not readable: mark it, and we call'],
  after: 'It was 70 basins. Seventy! You see? A zero is a small thing, until a truck comes.',
};

const phone: CallJob = {
  kind: 'call',
  id: 'of-phone',
  title: 'Mrs. Tan is looking for Sir Ernesto',
  who: 'f:Lina Tan',
  channel: 'phone',
  brief: 'Sir Ernesto is in a meeting until 11. He has said: "Only disturb me if the building burns."',
  minutes: 6,
  learn: 'of-phone',
  mood: 48,
  hello: 'Hello, Tan here, Sugbo Paper. I need Ernesto. It is about delivery 4417. It should have been here two days ago!',
  openings: [
    ['Good morning, Mrs. Tan, this is Alex at Tabo and Timba. Sir Ernesto is in a meeting until 11. May I take care of it?', 1, 'Name, reason, and an offer.'],
    ['He is not here.', 0.1, 'He is. And she will find out.'],
    ['Hold on.', 0.1, 'How long? For what?'],
  ],
  asks: [
    { q: 'Under which number can he reach you today?', a: '0917 555 0163. Until 5, after that I pick up my daughter.', need: true },
    { q: 'Until when do you need the delivery at the latest?', a: 'Friday morning. On Friday afternoon the painters come.', need: true, mood: 4 },
    { q: 'What do you want from him exactly?', a: 'I just told you!', mood: -10, no: 'She said it in her first sentence.' },
  ],
  account: [{ name: 'Delivery 4417', rows: [['To', 'Sugbo Paper, Cebu'], ['Left here', 'Monday'], ['Status', 'On the ship, arrives Thursday evening'], ['Driver in Cebu', 'Has it for Friday, 8:00']] }],
  guide: [['Messages', ['Who, when, what, number, until when', 'Say only what you know. No promises for others']]],
  say: [
    ['Two days late, and the painters are coming. I understand that you are nervous.', 14, 'You were listening.'],
    ['That is the fault of the ship.', -6, 'She did not order a ship.'],
    ['It will surely come soon.', -8, 'Surely and soon. Two words that nobody can plan with.'],
  ],
  fixes: [
    { do: 'Look it up: it arrives on Thursday evening and will be with her on Friday at 8. Sir Ernesto calls her today after 11', ok: true, says: 'Friday at 8, that works. And he really calls?', why: 'You had the answer in the system. The call is for the friendship.' },
    { do: 'Get Sir Ernesto out of the meeting', says: 'Oh. Now he sounds angry.', why: 'The building does not burn, and you could answer it.' },
    { do: 'Tell her to call again at 11', says: 'So now I have to run after you?', why: 'You have her number. He calls her.' },
    { do: 'Promise that it will be there tomorrow', says: 'Tomorrow? Great!', why: 'Tomorrow it is still on a ship.' },
  ],
  close: [
    ['Friday, 8 o\'clock, and Sir Ernesto calls you before noon at 0917 555 0163. Have a good day, Mrs. Tan!', 1, 'Date, time, number repeated.'],
    ['Okay, bye bye!', 0.3, 'Did you write down the number?'],
    ['I will tell him that you were angry.', 0, 'She was not. Now she is.'],
  ],
  code: ['Delivery', 'Order', 'Complaint', 'Private'],
  notes: [
    ['Mrs. Tan, Sugbo Paper, delivery 4417, told her: Friday 8:00', true],
    ['Sir Ernesto to call her before noon, 0917 555 0163, until 5 PM', true],
    ['Somebody called about a delivery', false],
    ['She was a bit hysterical', false],
  ],
  after: 'Ernesto called me at 11:05. With a joke. I forgive you.',
};

const message: WriteJob = {
  kind: 'write',
  id: 'of-message',
  title: 'A note that sticks to his phone',
  who: 'luz',
  brief: 'While you were at the copier, I took a call for Sir Ernesto. Ms. Reyes from the bank, 11:15. The letter for the loan needs his signature by Thursday noon, she is at extension 14. Write him a note that he understands. He reads everything in two seconds, or not at all.',
  minutes: 4,
  learn: 'of-phone',
  medium: 'note',
  to: 'Sir Ernesto',
  slots: [
    { ask: 'Who and when', options: [['Ms. Reyes from the bank called at 11:15', 1, 'Who, from where, when'], ['Somebody from the bank called', 0.3, 'Forty people work there'], ['Call for you!', 0.1, 'From the moon?']] },
    { ask: 'What for', options: [['She needs your signature on the loan letter by Thursday, 12:00', 1, 'What, and until when'], ['It is about the loan', 0.4, 'What about it? Until when?'], ['It is very urgent!!!', 0.2, 'What is?']] },
    { ask: 'What he has to do', options: [['Please call her: bank, extension 14. The letter is on your desk', 1, 'He can do it right now'], ['Please take care of it', 0.3, 'Of what, and how?'], ['I told her that you are lazy with papers', 0, 'She has laughed. He will not']] },
  ],
  after: 'He called her while he was still reading it. A new record.',
};

const supplies: CountJob = {
  kind: 'count',
  id: 'of-supplies',
  title: 'The cabinet is nearly empty',
  who: 'luz',
  brief: 'The last admin ordered "when it is empty". For three days we wrote on the back of old invoices. Calculate it properly, please.',
  minutes: 7,
  learn: 'of-stock',
  paper: { look: 'note', head: 'Supplies', table: { head: ['What', 'A week', 'Left'], rows: [['Paper, reams', '4', '11'], ['Toner', '0.5', '3'], ['Toilet paper, rolls', '20', '64']] }, foot: 'Delivery takes 2 weeks. Safety: one week extra. Paper costs 215 a ream' },
  asks: [
    { q: 'At how many reams of paper do we have to order?', is: 12, unit: 'reams', hint: 'Two weeks until it comes, plus one week safety. 4 a week.', why: '3 weeks x 4 = 12' },
    { q: 'How many weeks does the toilet paper last? One decimal.', is: 3.2, off: 0.05, unit: 'weeks', hint: '64 divided by 20.', why: '64 / 20 = 3.2, so order this week' },
    { q: 'How much do 40 reams of paper cost?', is: 8600, unit: 'pesos', hint: '215 x 40.', why: '215 x 40 = 8,600' },
    { q: 'From 40 reams on we get 5 percent off. What do we pay then?', is: 8170, unit: 'pesos', hint: '5 percent of 8,600 are 430.', why: '8,600 - 430 = 8,170' },
  ],
  after: 'Eleven left, order at twelve. So yesterday would have been the day. Good that you are here today.',
};

/* ----------------------------------------------------------- Tuesday */

const attendance: EncodeJob = {
  kind: 'encode',
  id: 'of-names',
  title: 'Three new people on the phone',
  who: 'luz',
  brief: 'Three new helpers for the storage start on Monday. The foreman reads out their data to you. He speaks fast, and somebody is hammering behind him. You can listen as often as you want.',
  minutes: 9,
  learn: 'of-format',
  form: [
    { id: 'last', label: 'Last name' },
    { id: 'first', label: 'First name' },
    { id: 'no', label: 'Employee number' },
    { id: 'mobile', label: 'Mobile' },
  ],
  records: [
    { voice: ['Okay, first one: Dela Cruz. Two words.', 'First name Tomas, without H.', 'Number zero zero four one eight.', 'Mobile: zero nine one seven, five five five, zero one four two.'], is: { last: 'Dela Cruz', first: 'Tomas', no: '00418', mobile: '0917 555 0142' } },
    { voice: ['Next: Quiambao. Q, U, I, A, M, B, A, O.', 'Arnel, with one L at the end.', 'Zero zero four one nine.', 'Zero nine nine eight, five five five, zero one two seven.'], is: { last: 'Quiambao', first: 'Arnel', no: '00419', mobile: '0998 555 0127' } },
    { voice: ['Last one: Tangco. T, A, N, G, C, O. Not Tanco!', 'Jericho.', 'Number zero zero four two ... (bang, bang, bang)', 'Zero nine zero five, five five five, zero one eight eight.'], is: { last: 'Tangco', first: 'Jericho', no: '?', mobile: '0905 555 0188' } },
  ],
  rules: ['Numbers with their zeros at the front', 'Mobile like this: 0917 555 0142', 'If the hammer was louder: mark it'],
  after: 'Number 00420. He has shouted it to me across the yard. Now the whole street knows it.',
};

const customers: SheetJob = {
  kind: 'sheet',
  id: 'of-customers',
  title: 'The customer list of three summers',
  who: 'ernesto',
  brief: 'Three interns have typed this list. One liked capitals, one liked spaces, one liked abbreviations. I love all my customers, but I do not want to greet them twice.',
  minutes: 15,
  level: 2,
  learn: 'sheet-clean',
  name: 'Customers',
  cols: ['Customer', 'City', 'Pieces', 'Clean name', '', 'Visayas'],
  rows: [
    ['VISAYAS HOUSEHOLD', 'Cebu City', 240],
    ['go household ', 'Bacolod', 500],
    [' uy trading', 'Davao', 70],
    ['Visayas Household', 'Cebu', 120],
    ['SUGBO PAPER', 'Cebu', 40],
    ['Go  Household', 'Bacolod', 160],
  ],
  tools: ['fill', 'dupes', 'replace', 'sort'],
  goals: [
    { text: 'In D2: the name without extra spaces and with proper capitals', hint: '=PROPER(TRIM(A2))', done: (s) => textAt(s, 'D2') === 'Visayas Household' && isFormula(s, 'D2'), solve: [['set', 'D2', '=PROPER(TRIM(A2))']] },
    { text: 'The same for all of them', hint: 'Copy D2 down to D7.', done: (s) => ['Visayas Household', 'Go Household', 'Uy Trading', 'Visayas Household', 'Sugbo Paper', 'Go Household'].every((t, i) => textAt(s, `D${i + 2}`) === t), solve: [['fill', 'D2', 'D7']] },
    { text: 'Everywhere "Cebu City" instead of "Cebu"', hint: 'If you replace "Cebu" by "Cebu City", one of them becomes "Cebu City City". So first make all of them "Cebu", then replace once more.', done: (s) => [2, 5, 6].every((r) => textAt(s, `B${r}`) === 'Cebu City'), solve: [['replace', 'B', 'Cebu City', 'Cebu'], ['replace', 'B', 'Cebu', 'Cebu City']] },
    { text: 'In F2: how many pieces did Visayas Household order altogether?', hint: '=SUMIF(D2:D7,"Visayas Household",C2:C7)', done: (s) => near(s, 'F2', 360) && isFormula(s, 'F2'), solve: [['set', 'F2', '=SUMIF(D2:D7,"Visayas Household",C2:C7)']] },
  ],
  after: '360 pieces! I thought she had bought 240 and somebody else 120. She gets a calendar this year. A big one.',
};

const compare: HuntJob = {
  kind: 'hunt',
  id: 'of-compare',
  title: 'Paper against screen',
  who: 'luz',
  brief: 'This was typed yesterday, by somebody who wanted to go home. The paper is on top. Find what is wrong, before Boyet drives to the wrong place.',
  minutes: 8,
  learn: 'of-check',
  ask: 'Four cells do not agree with the paper. Tap them.',
  source: { look: 'form', head: 'Delivery list on paper', table: { head: ['Customer', 'Code', 'Pcs', 'Mobile'], rows: [['Visayas Household', 'PL-105', '240', '0917 555 0163'], ['Go Household', 'DP-020', '500', '0998 555 0127'], ['Uy Trading', 'BS-300', '70', '0905 555 0141'], ['Sugbo Paper', 'PL-150', '40', '0917 555 0119'], ['Panay Mart', 'DP-022', '315', '0918 555 0176']] } },
  table: { head: ['Customer', 'Code', 'Pcs', 'Mobile'], rows: [['Visayas Household', 'PL-105', '240', '0917 555 0136'], ['Go Household', 'DP-020', '500', '0998 555 0127'], ['Uy Trading', 'BS-300', '700', '0905 555 0141'], ['Sugbo Paper', 'PL-105', '40', '0917 555 0119'], ['Panay Mart', 'DP-022', '351', '0918 555 0176']] },
  wrong: [
    { at: [0, 3], why: '0163 on the paper, 0136 on the screen. The last two digits are swapped.' },
    { at: [2, 2], why: '70 basins, not 700. The kindergarten sends its regards.' },
    { at: [3, 1], why: 'PL-150, not PL-105. Same digits, other pail.' },
    { at: [4, 2], why: '315, not 351.' },
  ],
  after: 'Four of twenty. He gets a coffee from me, and a talk.',
};

const drawers: InboxJob = {
  kind: 'inbox',
  id: 'of-drawers',
  title: 'Which drawer?',
  who: 'luz',
  brief: 'This is the pile "to be filed". It has been lying here since the fiesta. The rules hang inside the door: last name first, companies as they are written, without "The".',
  minutes: 7,
  learn: 'of-file',
  rules: ['Customers and suppliers by name: A to F, G to M, N to S, T to Z', '"The" does not count, Dela Cruz stands under D', 'Everything about employees: locked cabinet', 'Our own permits and contracts: safe'],
  acts: ['A to F', 'G to M', 'N to S', 'T to Z', 'Locked cabinet', 'Safe'],
  mails: [
    { from: 'Customer', subject: 'Visayas Household', body: 'Order 4417 and delivery receipt.', act: 'T to Z', why: 'V.' },
    { from: 'Supplier', subject: 'The Handle Company', body: 'Offer for 10,000 handles.', act: 'G to M', why: '"The" does not count, so H.' },
    { from: 'Employee', subject: 'Boyet Sarmiento', body: 'Medical certificate, 2 days.', act: 'Locked cabinet', why: 'Health of an employee. Nobody else may read it.', fatal: ['N to S'] },
    { from: 'Customer', subject: 'Tomas Dela Cruz, sari-sari store', body: 'Price list, signed.', act: 'A to F', why: 'Dela Cruz stands under D.' },
    { from: 'City hall', subject: "Mayor's permit 2026", body: 'The original, with a dry seal.', act: 'Safe', why: 'An original that you never want to look for.' },
    { from: 'Supplier', subject: 'Sugbo Paper', body: 'Invoice 8812.', act: 'N to S', why: 'S.' },
    { from: 'Customer', subject: 'Go Household', body: 'New address in Bacolod.', act: 'G to M', why: 'G.' },
    { from: 'Employee', subject: 'Payroll of March', body: 'With all names.', act: 'Locked cabinet', why: 'Salaries. Locked, always.', fatal: ['A to F', 'G to M', 'N to S', 'T to Z'] },
    { from: 'Supplier', subject: 'Uy Plastics', body: 'Certificate for the new green.', act: 'T to Z', why: 'U.' },
  ],
  after: 'The table has a surface! I had forgotten that it is brown.',
};

/* --------------------------------------------------------- Wednesday */

const rooms: CalendarJob = {
  kind: 'calendar',
  id: 'of-room',
  title: 'Everybody wants room 2',
  who: 'luz',
  brief: 'Room 2 has the projector and the good chairs. Three groups want it this week. Find a place for each of them, and leave half an hour in between, somebody has to clean up the coffee.',
  minutes: 9,
  learn: 'of-event',
  days: ['Wed', 'Thu', 'Fri'],
  from: h(8),
  to: h(17),
  busy: [
    { day: 0, at: h(9), len: 90, title: 'Sales, Sir Ernesto' },
    { day: 0, at: h(13), len: 120, title: 'Training, storage' },
    { day: 1, at: h(8), len: 120, title: 'Bank' },
    { day: 1, at: h(14), len: 60, title: 'Interview' },
    { day: 2, at: h(10), len: 60, title: 'Insurance' },
    { day: 2, at: h(13), len: 90, title: 'Management' },
  ],
  asks: [
    { title: 'Customers from Cebu', len: 120, note: 'They land on Thursday morning and can be here from 10:30. Before 5 PM they have to go back to the airport.', zones: [{ who: 'Guests', city: 'Manila', shift: 0, from: h(10.5), to: h(16) }], firstDay: 1, lastDay: 1, gap: 30 },
    { title: 'Drivers, safety', len: 60, note: 'The drivers are only in the building in the morning, until 9.', zones: [{ who: 'Drivers', city: 'Manila', shift: 0, from: h(8), to: h(9) }], gap: 0 },
    { title: 'Catalogue, last look', len: 90, note: 'Not before Friday, the photos are missing. Sir Ernesto wants to be home at 5.', zones: [{ who: 'Sir Ernesto', city: 'Manila', shift: 0, from: h(8), to: h(17) }], firstDay: 2, gap: 30 },
  ],
  after: 'Three groups, one room, no blood. You should work for the United Nations.',
};

const invite: WriteJob = {
  kind: 'write',
  id: 'of-invite',
  title: 'An invitation for the Cebu people',
  who: 'ernesto',
  brief: 'Write to Mrs. Tan and her people: Thursday, 12 March, 10:30, here, room 2, until about 12:30. We show them the new green pail. Lunch after that. I need to know who does not eat pork. Boyet can pick them up at the airport.',
  minutes: 6,
  learn: 'of-event',
  medium: 'mail',
  to: 'Mrs. Lina Tan, Sugbo Paper',
  subject: 'Thursday, 12 March, 10:30: our new pail, and lunch',
  slots: [
    { ask: 'The invitation', options: [['Dear Mrs. Tan, we would like to show you and your team our new green pail on Thursday, 12 March, from 10:30 to 12:30.', 1, 'Who, what, day, from when to when'], ['Dear Mrs. Tan, you are cordially invited to a very special event.', 0.2, 'A wedding?'], ['Dear Mrs. Tan, please come by on Thursday.', 0.3, 'Which one, when, what for?']] },
    { ask: 'Where', options: [['We meet in room 2 on the 3rd floor, 14 Rizal Avenue. Boyet can pick you up at the airport, which flight do you take?', 1, 'The way, and a question that solves it'], ['You know where we are.', 0.3, 'She has been here once, in 2019'], ['Take a taxi.', 0.1, 'Boyet has polished the car for this']] },
    { ask: 'Lunch', options: [['After that we would like to have lunch with you. Is there anything that somebody does not eat, pork for example?', 1, 'Friendly, and you know it before you order'], ['There will be lechon!', 0.2, 'For everybody?'], ['Lunch is included.', 0.4, 'And the lady who does not eat pork?']] },
    { ask: 'The end', options: [['A short answer by Tuesday would help me: how many are you? Alex, office, 0917 555 0110', 1, 'One question, one date, one number'], ['Please let us know.', 0.3, 'What, until when, whom?'], ['We are looking forward to your positive response at your earliest convenience.', 0.2, 'Eleven words, and no date in them']] },
  ],
  after: 'Five people, one without pork, flight at 8:40. She wrote back in ten minutes. With a smiley!',
};

const lunch: CountJob = {
  kind: 'count',
  id: 'of-lunch',
  title: 'Lunch for twenty-six',
  who: 'luz',
  brief: 'Call the caterer before 11, then we get the good spring rolls. Calculate it first. I have 6,000 pesos for this, and not a peso more.',
  minutes: 7,
  learn: 'of-event',
  paper: { look: 'note', head: 'Lunch on Thursday', rows: [['Us', '21 people'], ['From Cebu', '5 people'], ['Without pork', '1 from Cebu, 3 of us'], ['Menu with pork', '195 each'], ['Menu with chicken', '210 each'], ['Delivery', '350'], ['Always order', '2 more with chicken']] },
  asks: [
    { q: 'How many menus with pork?', is: 22, hint: '26 people minus those who do not eat pork.', why: '26 - 4 = 22' },
    { q: 'How many with chicken, with the two extra?', is: 6, hint: '4 without pork, plus 2.', why: '4 + 2 = 6' },
    { q: 'What does it cost altogether, with delivery?', is: 5900, unit: 'pesos', hint: '22 x 195, plus 6 x 210, plus 350.', why: '4,290 + 1,260 + 350 = 5,900' },
    { q: 'How much is left of the 6,000?', is: 100, unit: 'pesos', hint: '6,000 minus the total.', why: '6,000 - 5,900 = 100. Enough for calamansi' },
  ],
  after: 'A hundred pesos left. Buy calamansi. And you get the first spring roll.',
};

const projector: StoryJob = {
  kind: 'story',
  id: 'of-projector',
  title: 'Ten minutes to go',
  who: 'ernesto',
  brief: 'The people from Cebu are in the elevator, and the wall stays dark! I have sixty pictures of pails! Do something!',
  minutes: 5,
  learn: 'of-event',
  start: 'a',
  nodes: {
    a: {
      clock: '10:20',
      text: 'The projector hums, but there is only a blue picture: "No signal". Sir Ernesto presses all the buttons, one after the other.',
      options: [
        { say: '"I take over here. Would you greet our guests? I need five minutes"', to: 'b', good: 1, why: 'He is better at greeting than at cables. And you have your hands free.' },
        { say: 'Press buttons together with him', to: 'c', good: 0.1, why: 'Now the menu is in Korean.' },
        { say: 'Call the technician', to: 'c', good: 0.3, why: 'He comes tomorrow. First look yourself: it is usually the cable.' },
      ],
    },
    b: {
      clock: '10:22',
      text: 'It hums, so there is power. "No signal" means: nothing comes from the laptop. What do you check first?',
      options: [
        { say: 'Whether the cable sits tight on both sides, then Windows and P on the laptop, and choose "Duplicate"', to: 'd', good: 1, why: 'Cable and the second screen. That is it in nine of ten cases.' },
        { say: 'Restart the projector', to: 'd', good: 0.4, why: 'Takes three minutes, and the cable is still loose.' },
        { say: 'Take another room', to: 'd', good: 0.2, why: 'With five guests in the elevator?' },
      ],
    },
    c: {
      clock: '10:26',
      text: 'The guests are at the door. The wall is still dark, and Sir Ernesto is red. What now?',
      options: [
        { say: 'Bring in the real pails, all three greens, and coffee. "We begin with something you can touch"', to: 'd', good: 0.9, why: 'Sixty pictures cannot do what a pail in your hand can do.' },
        { say: '"I am so sorry, everything is broken here"', to: 'd', good: 0.1, why: 'They want to buy pails from people who have things under control.' },
      ],
    },
    d: {
      clock: '12:40',
      text: 'It went well. They are ordering. What do you do before you go to lunch?',
      options: [
        { say: 'Tape a note to the projector: "No signal? Push in the cable, Windows + P, Duplicate". And order a spare cable', good: 1, why: 'Next time it takes thirty seconds, even without you.' },
        { say: 'Nothing, it works now', good: 0.2, why: 'Until the next time.' },
        { say: 'Tell everybody how red he was', good: 0, why: 'He is sitting next to you. With your spring roll.' },
      ],
    },
  },
  after: 'Twelve hundred green pails! And at the beginning I thought about jumping out of the window. It is only the third floor, but still.',
};

const minutes: HuntJob = {
  kind: 'hunt',
  id: 'of-minutes',
  title: 'What did we decide?',
  who: 'luz',
  brief: 'You wrote the minutes, good. I was there as well, and I have my own notes. Compare them. In a week nobody remembers it, then the paper is right.',
  minutes: 7,
  learn: 'of-minutes',
  ask: 'Three lines of the minutes do not fit my notes. Tap them.',
  source: { look: 'note', head: 'Notes of Ma\'am Luz', text: ['Ernesto: 1,200 green pails for Cebu, price 82', 'Storage: ready on 27 March, Tomas is responsible', 'New truck company: Boyet asks three, by 20 March', 'Red pails: out, from 1 April', 'Next meeting: 14 April, 10:00, room 2'] },
  lines: ['Cebu orders 1,200 green pails at 82 pesos', 'Storage has them ready by 27 March (Tomas)', 'Boyet asks two truck companies by 20 March', 'Red pails are taken out of the catalogue from 1 May', 'Next meeting: 14 April, 14:00, room 2'],
  wrong: [
    { at: 2, why: 'Three companies, not two.' },
    { at: 3, why: 'From 1 April. A month too many, and Ernesto sells reds until then.' },
    { at: 4, why: '10:00, not 14:00. Probably from the 14 in front of it.' },
  ],
  after: 'Now it is right. And Ernesto cannot say any more that he did not know about the red ones.',
};

/* ---------------------------------------------------------- Thursday */

const quotes: SheetJob = {
  kind: 'sheet',
  id: 'of-quotes',
  title: 'Three offers for handles',
  who: 'luz',
  brief: 'We need 5,000 handles for the green pails. Three offers, all of them calculate differently. Make it so that I can compare them. And write behind it which one is the cheapest.',
  minutes: 14,
  level: 2,
  learn: 'of-offers',
  name: 'Handles, 5,000 pieces',
  cols: ['Supplier', 'Price each', 'Pieces', 'Delivery', 'Total', 'Days'],
  rows: [
    ['The Handle Company', 3.2, 5000, 0, '', 9],
    ['Uy Plastics', 2.9, 5000, 1800, '', 6],
    ['Handy Handles', 2.75, 5000, 2600, '', 21],
  ],
  money: 'BDE',
  tools: ['fill', 'sort'],
  goals: [
    { text: 'In E2: price times pieces, plus delivery', hint: '=B2*C2+D2', done: (s) => near(s, 'E2', 16000) && isFormula(s, 'E2'), solve: [['set', 'E2', '=B2*C2+D2']] },
    { text: 'The same for the other two', hint: 'Copy E2 down to E4.', done: (s) => [16000, 16300, 16350].every((n) => [2, 3, 4].some((r) => near(s, `E${r}`, n))), solve: [['fill', 'E2', 'E4']] },
    { text: 'In E6: the lowest total', hint: '=MIN(E2:E4)', done: (s) => near(s, 'E6', 16000) && isFormula(s, 'E6'), solve: [['set', 'E6', '=MIN(E2:E4)']] },
    { text: 'In E7: how much more does the most expensive one cost?', hint: '=MAX(E2:E4)-E6', done: (s) => near(s, 'E7', 350) && isFormula(s, 'E7'), solve: [['set', 'E7', '=MAX(E2:E4)-E6']] },
    { text: 'We need them in 7 days. Write into A6 the name of the supplier who can do that', hint: 'Look at the column with the days. Only one of them is fast enough.', done: (s) => /uy/i.test(textAt(s, 'A6')), solve: [['set', 'A6', 'Uy Plastics']] },
  ],
  after: 'The "cheapest" one saves 300 pesos and comes two days too late. Uy it is. That is what I wanted to see: the price AND the date.',
};

const wrongColour: CallJob = {
  kind: 'call',
  id: 'of-colour',
  title: 'Two hundred blue pails',
  who: 'm:Ramon Gallego',
  channel: 'phone',
  brief: 'Davao Home Center. In our system stands an order for green ones. On the delivery receipt stands blue. You may offer up to 10 percent off, or an exchange.',
  minutes: 8,
  learn: 'of-upset',
  mood: 26,
  hello: 'Two hundred BLUE pails! Do you people need glasses? I have ordered green! There is a poster in my window: GREEN pails, from Saturday!',
  openings: [
    ['Mr. Gallego, this is Alex from the office. Blue instead of green, and the poster says Saturday. That is our mistake, and I will sort it out now.', 1, 'You have understood it, you own it, you act.'],
    ['Are you sure that you ordered green?', 0, 'He has a poster.'],
    ['I will connect you with sales.', 0.2, 'And there he begins again from the start, only louder.'],
  ],
  asks: [
    { q: 'How many green ones do you need for Saturday at the least?', a: 'Fifty would be enough for the first day. The rest can come next week.', need: true, mood: 8 },
    { q: 'Could you sell some of the blue ones, if the price was right?', a: 'Hm. Eighty, perhaps. If you do something about the price.', need: true, mood: 4 },
    { q: 'Do your customers really care about the colour?', a: 'Do YOU care about the colour of your shirt?', mood: -14, no: 'He does. That is why he ordered green.' },
  ],
  account: [
    { name: 'Order 4431', rows: [['Item', 'PL-106, green, 200'], ['Delivered', 'PL-105, blue, 200'], ['Typed by', 'Us']] },
    { name: 'Storage', rows: [['PL-106, green', '180 here'], ['Express to Davao', '1 day, up to 60 pieces'], ['Normal truck and ship', '5 days']] },
  ],
  guide: [['Our mistake', ['We pay the transport, both ways', 'Up to 10 percent off if he keeps the wrong ones', 'Always a date, never "soon"']]],
  say: [
    ['With a poster in the window I would be angry, too.', 14, 'He is not alone any more.'],
    ['Blue is also a nice colour.', -18, 'Please.'],
    ['The boss of the storage was on vacation.', -6, 'And that should make him feel better?'],
  ],
  fixes: [
    { do: '60 green ones by express, there on Friday. The other 60 by ship next week. He keeps 80 blue ones with 10 percent off, we pick up the rest for free', ok: true, says: 'Friday? And you pay for all that? Okay. Okay, that is a word.', why: 'His Saturday is saved, and it costs us less than sending everything back and forth.' },
    { do: 'Send 200 green ones with the next ship', says: 'Five days? Saturday is in TWO days!', why: 'You did not listen to the poster.' },
    { do: 'Give him 10 percent off everything, and he keeps the blue ones', says: 'And what do I put into the window? Sunglasses?', why: 'He needs green ones. A discount does not change the colour.' },
    { do: 'Ask him to send everything back at his own cost', fatal: true, says: 'Now I will tell you where you can put your pails.', why: 'Our mistake, and he pays? You have just lost Davao.' },
  ],
  close: [
    ['60 green ones on Friday, 60 next Wednesday, 80 blue ones at 10 percent off. I will send you that in writing in ten minutes.', 1, 'Numbers, dates, in writing.'],
    ['It will all be fine!', 0.2, 'He wants numbers.'],
    ['Next time please check your order.', 0, 'He did. We did not.'],
  ],
  code: ['Complaint, our mistake', 'New order', 'Delivery', 'Payment'],
  notes: [
    ['60 green by express for Friday, 60 green by ship next week', true],
    ['Keeps 80 blue at 10 percent off, rest is picked up at our cost', true],
    ['Customer ordered the wrong colour', false],
    ['Very loud', false],
  ],
  after: 'The green ones came on Friday at nine. I have sold thirty before lunch. And eleven blue ones.',
};

const letter: WriteJob = {
  kind: 'write',
  id: 'of-letter',
  title: 'To the city hall, properly',
  who: 'luz',
  brief: 'Our business permit, number 2207, ends on 31 March. The fire inspection is only on 4 April. We need 15 more days. Write to Ms. Reyes at the business permits office. Polite, short, so that she can only say yes.',
  minutes: 7,
  learn: 'of-letter',
  medium: 'mail',
  to: 'Ms. C. Reyes, Business Permits Office',
  subject: 'Permit 2207: request for an extension of 15 days',
  slots: [
    { ask: 'The first sentence', options: [['Dear Ms. Reyes, our business permit no. 2207 ends on 31 March 2026.', 1, 'Name, number, date. She already has the file in her hand'], ['Dear Sir or Madam, we are a well-known trading company with a long tradition.', 0.1, 'Pails. Since 1994. And what do you want?'], ['Hi Ms. Reyes, quick question!', 0.2, 'It is the city hall, not the group chat']] },
    { ask: 'The request', options: [['The fire inspection is on 4 April. Therefore we ask you to extend the permit by 15 days, until 15 April.', 1, 'Reason, request, a date'], ['We need more time.', 0.3, 'How much, and why?'], ['It is not our fault that the inspectors are so slow.', 0, 'She has lunch with them']] },
    { ask: 'The proof', options: [['Enclosed you will find a copy of the permit and the confirmation of the inspection.', 1, 'She has to look for nothing'], ['We can send documents if you want.', 0.4, 'Then she has to write to you. Send them now'], ['You can believe us.', 0, 'She would like to. She may not']] },
    { ask: 'The end', options: [['For questions you can reach me at 0917 555 0110. Sincerely, Luzviminda Ocampo, Office Manager', 1, 'A number, a name, a position'], ['Please hurry.', 0, 'This turns 3 days into 10'], ['Thank you in advance for your most kind and generous consideration.', 0.4, 'Polite. But whom does she call?']] },
  ],
  after: 'Approved in two days! She has put a note next to it: "If only everybody wrote like that."',
};

const courier: MatchJob = {
  kind: 'match',
  id: 'of-courier',
  title: 'What did we send?',
  who: 'boyet',
  brief: 'Boss, the courier wants money for a whole month. On the left is our list, on the right is his bill. I only know that I did not send anything to Batanes. Where IS Batanes?',
  minutes: 9,
  learn: 'of-courier',
  left: { title: 'Our list', rows: [['a', '3 Mar, contract, Makati', '120.00'], ['b', '5 Mar, samples, Cebu', '340.00'], ['c', '9 Mar, catalogues, Iloilo', '410.00'], ['d', '12 Mar, letter, city hall, by Boyet', '0.00'], ['e', '18 Mar, handles, Davao', '275.00']] },
  right: { title: 'Bill of the courier', rows: [['1', '0303 MKT DOC', '120.00'], ['2', '0503 CEB PKG 2KG', '340.00'], ['3', '0903 ILO PKG 5KG', '410.00'], ['4', '1103 BSO PKG 8KG', '1,150.00'], ['5', '1803 DVO PKG 1KG', '275.00']] },
  pairs: [['a', '1'], ['b', '2'], ['c', '3'], ['e', '5']],
  reasons: ['Not sent by courier, all fine', 'Not ours, ask for proof and do not pay it', 'Forgotten, write it into the list'],
  rest: { d: 'Not sent by courier, all fine', 4: 'Not ours, ask for proof and do not pay it' },
  end: { q: 'So how much do we pay?', is: 1145, hint: 'Only what fits together.', why: '120 + 340 + 410 + 275 = 1,145' },
  after: 'Batanes was for another company. They said sorry. And boss, I have looked it up: it is very, very far up.',
};

const memo: WriteJob = {
  kind: 'write',
  id: 'of-memo',
  title: 'The two places at the gate',
  who: 'luz',
  brief: 'From Monday, 16 March, the two parking places next to the gate are only for deliveries. The trucks stand on the street, and we already have two tickets. People can park behind the building. Write a memo. Nobody should feel like a criminal.',
  minutes: 5,
  learn: 'of-memo',
  medium: 'note',
  to: 'Everybody',
  subject: 'Parking at the gate',
  slots: [
    { ask: 'What and when', options: [['From Monday, 16 March, the two places next to the gate are for deliveries only.', 1, 'After one sentence everybody knows it'], ['It has come to our attention that the parking situation leaves much to be desired.', 0, 'Who is supposed to finish reading that?'], ['Parking is forbidden!', 0.2, 'Everywhere? For everybody? Since when?']] },
    { ask: 'Why', options: [['Our trucks had to stop on the street and got two tickets.', 1, 'A reason that everybody understands'], ['Because the management has decided so.', 0.1, 'That is not a reason. That is a wall'], ['Because some colleagues only think of themselves.', 0, 'And who feels meant? Everybody']] },
    { ask: 'What instead', options: [['Please park behind the building, there is space for ten cars.', 1, 'A no with a yes next to it'], ['Please find another solution.', 0.3, 'You have one. Say it'], ['Whoever still parks there will be towed away.', 0.1, 'Perhaps later. Not in the first memo']] },
    { ask: 'The end', options: [['Questions? Alex, extension 10. Thank you!', 1, 'A person, and a word that costs nothing'], ['The management', 0.3, 'Who is that? Can one call it?'], ['There will be no discussion.', 0, 'There will be. In the canteen']] },
  ],
  after: 'On Monday both places were free. On Tuesday, too. I have been trying that for six years.',
};

/* ------------------------------------------------------------ Friday */

const leave: SheetJob = {
  kind: 'sheet',
  id: 'of-leave',
  title: 'Who still has vacation?',
  who: 'luz',
  brief: 'Everybody wants off in Holy Week. Before I say yes to anybody, I want to know who has how many days left. And somebody has already taken more than he has.',
  minutes: 12,
  learn: 'of-hr',
  name: 'Leave 2026',
  cols: ['Name', 'Days a year', 'Taken', 'Asks for', 'Left after', 'Okay?'],
  rows: [
    ['Boyet', 15, 6.5, 4],
    ['Ernesto', 20, 11, 5],
    ['Tomas', 5, 3, 4],
    ['Rita', 15, 12, 3],
    ['Lito', 15, 14, 3],
  ],
  tools: ['fill', 'sort'],
  goals: [
    { text: 'In E2: days a year, minus taken, minus what he asks for', hint: '=B2-C2-D2', done: (s) => near(s, 'E2', 4.5) && isFormula(s, 'E2'), solve: [['set', 'E2', '=B2-C2-D2']] },
    { text: 'The same for everybody', hint: 'Copy E2 down to E6.', done: (s) => [4.5, 4, -2, 0, -2].every((n, i) => near(s, `E${i + 2}`, n)), solve: [['fill', 'E2', 'E6']] },
    { text: 'In F2 to F6: "yes" if it is enough, "no" if it goes below zero', hint: '=IF(E2>=0,"yes","no"). Exactly zero is still enough.', done: (s) => ['yes', 'yes', 'no', 'yes', 'no'].every((t, i) => textAt(s, `F${i + 2}`).toLowerCase() === t) && isFormula(s, 'F2', /IF/i), solve: [['set', 'F2', '=IF(E2>=0,"yes","no")'], ['fill', 'F2', 'F6']] },
    { text: 'In D8: how many days of leave do they ask for altogether, if we only count the yes?', hint: '=SUMIF(F2:F6,"yes",D2:D6)', done: (s) => near(s, 'D8', 12) && isFormula(s, 'D8'), solve: [['set', 'D8', '=SUMIF(F2:F6,"yes",D2:D6)']] },
  ],
  after: 'Tomas and Lito. I will talk with them, and find something: unpaid, or next year. Nobody has to miss his mother in Holy Week.',
};

const salaryList: StoryJob = {
  kind: 'story',
  id: 'of-secret-list',
  title: 'The list on the copier',
  who: 'luz',
  brief: 'This one happened to me in my second year. Let us see how you do.',
  minutes: 6,
  learn: 'of-secret',
  start: 'a',
  nodes: {
    a: {
      clock: '8:20',
      text: 'On the copier lies a sheet, face up: all names of the company, and next to them what everybody earns. Three colleagues are already on their way to get coffee.',
      options: [
        { say: 'Turn it over, take it, and bring it to Ma\'am Luz right away', to: 'b', good: 1, why: 'First out of sight, then to the person it belongs to.' },
        { say: 'Look up quickly what Ernesto earns', to: 'c', good: 0, why: 'You cannot unsee it. And your face tells everything.' },
        { say: 'Leave it, it is not yours', to: 'c', good: 0.1, why: 'In a minute it belongs to the whole canteen.' },
      ],
    },
    b: {
      text: 'She goes pale. "I was sure that I had taken it." Then Rita comes in: "Is that the list with the salaries? Is it true that Ernesto gets twice as much as I do?"',
      options: [
        { say: '"I do not know what stands in it, and I would not say it either. If you have a question about your pay, Ma\'am Luz has time for you"', to: 'd', good: 1, why: 'True, clear, and Rita has a door through which she can walk.' },
        { say: '"What list?"', to: 'd', good: 0.2, why: 'She saw it. Now you have lied as well.' },
        { say: '"Twice? Not quite"', to: 'd', good: 0, why: 'There it is, out in the world.' },
      ],
    },
    c: {
      clock: '8:23',
      text: 'Rita stands behind you: "Oh! Is that what I think it is?" Two others are looking over her shoulder.',
      options: [
        { say: 'Take the sheet, turn it over: "That does not concern any of us. I will take it to Ma\'am Luz"', to: 'b', good: 0.8, why: 'Late, but firm. And you put yourself on the same side as them.' },
        { say: '"Only a quick look, then I put it away"', to: 'd', good: 0, why: 'Now there are four of you, and by noon it will be twenty.' },
      ],
    },
    d: {
      text: 'In the evening Ma\'am Luz asks you: "How can we make sure that this never happens again?" What do you suggest?',
      options: [
        { say: 'Print with a PIN: the copier only prints when you are standing in front of it', good: 1, why: 'Nearly every copier can do that. It takes a minute to turn it on.' },
        { say: 'A sign: "Please do not forget anything"', good: 0.3, why: 'It hangs next to the one about the cups.' },
        { say: 'Find out who has read it, and warn them', good: 0.1, why: 'It was not their fault. It was a sheet of paper.' },
      ],
    },
  },
  after: 'In my second year I left it on the copier myself. For a whole lunch break. That is why I went pale.',
};

const typhoon: ChainJob = {
  kind: 'chain',
  id: 'of-typhoon',
  title: 'Signal number 3',
  who: 'luz',
  brief: 'I am stuck in Tagaytay, the road is closed. You are the office now. Tomorrow signal no. 3 is expected. I trust you. And please take the pails up from the cellar.',
  minutes: 26,
  due: 100,
  level: 3,
  learn: 'of-safe',
  parts: [
    {
      kind: 'inbox',
      id: 'of-typhoon-1',
      title: 'What has to happen today?',
      who: 'luz',
      brief: 'It is 1 PM. The rain begins at 5. Decide quickly.',
      minutes: 7,
      rules: ['Now: people, power, water, promises for today', 'Move: everything that can wait until after the storm', 'Leave it: not important'],
      acts: ['Now', 'Move it', 'Leave it'],
      mails: [
        { from: 'Storage', subject: '3,000 pails in the cellar', body: '"The drain is clogged again. Last time the water stood 40 centimeters high."', act: 'Now', why: 'Water comes from below. Pails swim, boxes do not.' },
        { from: 'Boyet', subject: 'Tour to Laguna', body: '"One more delivery, 60 kilometers. Can I still drive?"', act: 'Move it', why: 'He would drive back in the middle of the storm.', fatal: ['Now'] },
        { from: 'Sugbo Paper', subject: 'Meeting tomorrow at 10', body: '"We will be there on time!"', act: 'Move it', why: 'Their plane will not fly either.' },
        { from: 'Rita, pregnant, 8th month', subject: 'May I go home earlier?', body: '"I need two hours, and the jeepneys stop at 4."', act: 'Now', why: 'She goes now. Not at 4.', fatal: ['Move it', 'Leave it'] },
        { from: 'Print shop', subject: 'Proof of the catalogue', body: '"When you have time."', act: 'Leave it', also: ['Move it'], why: 'After the storm there will be time.' },
        { from: 'Server cabinet', subject: 'Stands on the floor, 1st floor, next to the window', body: 'A cable hangs down. The window has always leaked a little.', act: 'Now', why: 'Shut it down, up onto the table, away from the window, backup taken along.' },
        { from: 'Gym around the corner', subject: 'Only today: 50% off', body: '"Get ready for summer!"', act: 'Leave it', why: 'Not today.' },
      ],
    },
    {
      kind: 'write',
      id: 'of-typhoon-2',
      title: 'A message to everybody',
      who: 'luz',
      brief: 'The government has suspended work for tomorrow, and so do we. Everybody goes home at 3 PM today. Write it so that nobody has to ask back.',
      minutes: 5,
      medium: 'chat',
      to: 'All 24 people',
      slots: [
        { ask: 'The most important thing', options: [['Because of the typhoon we close today at 3 PM. Tomorrow, Friday, nobody comes to work.', 1, 'Two facts, no question left'], ['Please monitor the weather situation closely.', 0.1, 'And? Do we work or not?'], ['Whoever is afraid may go home.', 0, 'And then the brave ones drive into the flood']] },
        { ask: 'Before you go', options: [['Before you leave: unplug everything, papers up from the floor, windows closed.', 1, 'Three things that everybody can do'], ['Please leave everything tidy.', 0.2, 'It is not about tidiness'], ['Take the computers home.', 0.1, 'In the rain, on a jeepney?']] },
        { ask: 'Be reachable', options: [['When you are home, write "safe" here. If you need help: 0917 555 0110, day and night.', 1, 'Now you know how everybody is'], ['Take care!', 0.5, 'Nice. How will you know if they did?'], ['Do not call, the lines are full.', 0, 'And if somebody sits on a roof?']] },
        { ask: 'And then?', options: [['Tomorrow at 5 PM I will write here if we open on Monday.', 1, 'A time. Nobody has to wonder'], ['More information follows.', 0.3, 'When?'], ['See you on Monday!', 0.3, 'If there is still a street by then']] },
      ],
    },
    {
      kind: 'count',
      id: 'of-typhoon-3',
      title: 'Is everybody safe?',
      who: 'luz',
      brief: 'Eight in the evening, the wind is howling. How many have not answered yet?',
      minutes: 4,
      paper: { look: 'note', head: 'Who has written "safe"?', rows: [['People in the company', '24'], ['Wrote "safe"', '17'], ['Called you', '3'], ['On vacation, in Iloilo, all fine', '1'], ['Boyet says: Tomas is with me', '1']] },
      asks: [
        { q: 'Of how many do you know that they are safe?', is: 22, hint: '17 + 3 + 1 + 1.', why: '17 + 3 + 1 + 1 = 22. Tomas counts, Boyet has seen him' },
        { q: 'How many do you still have to call?', is: 2, hint: '24 minus those who are safe.', why: '24 - 22 = 2. You call now, not tomorrow' },
      ],
    },
    {
      kind: 'story',
      id: 'of-typhoon-4',
      title: 'The day after',
      who: 'luz',
      brief: 'The road is open again, I am on my way. What do you find?',
      minutes: 5,
      start: 'a',
      nodes: {
        a: {
          text: 'You are the first one at the building. There is water in the cellar, knee-high, and the light down there is still on. The pails are upstairs. What do you do first?',
          options: [
            { say: 'Do not go in. Turn off the main switch from outside, take photos, call the electrician', to: 'b', good: 1, why: 'Water and electricity. No pail is worth it.' },
            { say: 'Go down quickly and turn off the light', to: 'b', good: 0, why: 'This would be the last thing that you ever turned off.' },
            { say: 'Start to scoop, we have enough pails', to: 'b', good: 0.1, why: 'We do. But first the power.' },
          ],
        },
        b: {
          text: 'The electrician was here, the water is out. The insurance asks what is damaged. What do they get from you?',
          options: [
            { say: 'Photos with date, a list with every item, its price, and the invoice', good: 1, why: 'Before anything is thrown away. That is money.' },
            { say: '"Quite a lot"', good: 0, why: 'Then they pay "quite a little".' },
            { say: 'A rough number, and the photos later', good: 0.4, why: 'Later the carpet lies on the street.' },
          ],
        },
      },
    },
  ],
  after: 'Not one pail. Not one person. I have sat in Tagaytay and was not afraid for a minute. Well, for one. Come into my office on Monday, I have a paper for you.',
};

export const HAND = { visitors, orders, phone, message, supplies, attendance, customers, compare, drawers, rooms, invite, lunch, projector, minutes, quotes, wrongColour, letter, courier, memo, leave, salaryList, typhoon };
