import type { CalendarJob, CallJob, ChainJob, CountJob, EncodeJob, HuntJob, InboxJob, MatchJob, SheetJob, StoryJob, WriteJob } from '../../work/types';
import { isFormula, near, textAt } from '../../work/sheet';

/** Minutes to add to Manila time, in their winter. */
export const CHICAGO = -840;
export const LEEDS = -480;
export const COAST = 120;
const h = (x: number) => x * 60;

/* ------------------------------------------------------------- the week */

const gregInbox: InboxJob = {
  kind: 'inbox',
  id: 'va-greginbox',
  title: "Greg's inbox",
  who: 'greg',
  brief: 'Hey. 9 mails since last night. I am on a roof all day. Take care of it, and only bother me if it is important. G.',
  minutes: 12,
  learn: 'va-inbox',
  rules: ['Times and addresses you may answer yourself', 'Prices, discounts, lawyers: always for Greg, on top', 'Family always gets through to him', 'Receipts go to the bookkeeper', 'Ads and news: archive'],
  acts: ['Answer', 'For Greg, on top', 'Bookkeeper', 'Archive', 'Report as fraud'],
  mails: [
    { from: 'Ann Porter', address: 'ann.porter@mail.example', subject: 'Tomorrow?', body: 'Hi Greg, are you still coming tomorrow, and when? (The calendar says: Porter, tomorrow, 10:00.)', act: 'Answer', why: 'It stands in the calendar. Two minutes.' },
    { from: 'Tile World', address: 'news@tileworld.example', subject: '10 trends in kitchen design', body: 'This spring, kitchens are green! Read on.', act: 'Archive', why: 'He repairs roofs.' },
    { from: 'Dana', address: 'dana.h@mail.example', subject: 'Mom', body: 'Mom fell yesterday. She is fine, but call me when you can.', act: 'For Greg, on top', why: 'Family. Always, and right away.', fatal: ['Archive'] },
    { from: 'Ladder & Sons', address: 'shop@ladder.example', subject: 'Your receipt, 240.00', body: 'Thank you for your purchase: ladder, 8 meters.', file: 'receipt_240.pdf', act: 'Bookkeeper', why: 'A receipt.' },
    { from: 'Tom Reilly', address: 't.reilly@mail.example', subject: 'Quote', body: 'Got your quote of 7,400. If you make it 6,900, we have a deal.', act: 'For Greg, on top', also: ['Answer'], why: 'A discount. You may prepare a reply, but he decides.' },
    { from: 'Northside Tiles', address: 'billing@northside-tlles.example', subject: 'New bank details', body: 'Dear customer, we have changed our bank. Please pay the open invoice of 3,200 to the new account today.', file: 'new_account.pdf', act: 'Report as fraud', also: ['For Greg, on top'], why: 'Tlles instead of tiles, and a new account in a hurry.', fatal: ['Answer', 'Bookkeeper'] },
    { from: 'Marlow & Finch, Attorneys', address: 'office@marlowfinch.example', subject: 'Damage at 14 Elm Street', body: 'Our client asks for the repair of the damage until 20 March.', act: 'For Greg, on top', why: 'A lawyer with a date. Do not answer, not even politely.', fatal: ['Archive'] },
    { from: 'City of Chicago', address: 'permits@city.example', subject: 'Permit 88-2207 is ready', body: 'Your permit for 88 Oak Street can be picked up from Monday, 8 AM to 4 PM.', act: 'For Greg, on top', also: ['Answer'], why: 'Without this paper he may not start at Mrs. Lang\'s. Put it into the calendar as well.' },
    { from: 'Fuel Card', address: 'statement@fuelcard.example', subject: 'Your statement for February', body: 'Total 412.60. No action needed.', file: 'statement_feb.pdf', act: 'Bookkeeper', why: 'Papers for the books.' },
  ],
  after: 'Nine mails, three for me. That is the best coffee break in years. G.',
};

const gregWeek: CalendarJob = {
  kind: 'calendar',
  id: 'va-gregweek',
  title: 'Three requests for Greg',
  who: 'greg',
  brief: 'Find times for these three. The calendar shows Manila time. I work 7 AM to 5 PM here, and leave me air between the jobs. It is winter in Chicago, so I am 14 hours behind you.',
  minutes: 12,
  learn: 'va-sched',
  days: ['Mon', 'Tue', 'Wed', 'Thu'],
  from: h(20),
  to: h(32),
  busy: [
    { day: 0, at: h(21), len: 180, title: 'Porter, gutter' },
    { day: 0, at: h(26), len: 240, title: 'Oak Street, day 1' },
    { day: 1, at: h(21), len: 480, title: 'Oak Street, day 2' },
    { day: 2, at: h(22), len: 120, title: 'Reilly, look at the roof' },
    { day: 2, at: h(27), len: 180, title: 'Bank' },
    { day: 3, at: h(21), len: 120, title: 'Order material' },
    { day: 3, at: h(25), len: 300, title: 'Elm Street' },
  ],
  asks: [
    { title: 'Karen Lang, colours', len: 60, note: 'By Tuesday, because then he orders. 30 minutes of air before and after.', zones: [{ who: 'Greg', city: 'Chicago', shift: CHICAGO, from: h(7), to: h(17) }], lastDay: 1, gap: 30 },
    { title: 'Accountant', len: 90, note: 'She only works in the morning, until noon in Chicago. Not before Wednesday.', zones: [{ who: 'Greg', city: 'Chicago', shift: CHICAGO, from: h(7), to: h(17) }, { who: 'The accountant', city: 'Chicago', shift: CHICAGO, from: h(9), to: h(12) }], firstDay: 2 },
    { title: 'Call with you', len: 30, note: 'You and Greg, once a week. For you it should not be later than midnight.', zones: [{ who: 'Greg', city: 'Chicago', shift: CHICAGO, from: h(7), to: h(17) }, { who: 'You', city: 'Manila', shift: 0, from: h(9), to: h(24) }] },
  ],
  after: 'Air between the jobs. I had a sandwich. A real one.',
};

const cakeMail: WriteJob = {
  kind: 'write',
  id: 'va-cake',
  title: 'A cake for ninety people',
  who: 'imogen',
  brief: 'A lovely bride asks for a cake for ninety, on 6 June. I can do it, lemon or carrot, about 4 pounds 50 a person. Could you answer her for me? You know how I sound: warm, a bit silly, signed "Warmly, Imogen".',
  minutes: 6,
  learn: 'va-voice',
  medium: 'mail',
  to: 'Charlotte, the bride',
  subject: 'Your cake on 6 June',
  slots: [
    { ask: 'Begin like Imogen', options: [['Hello Charlotte! Ninety people and a cake, that sounds like a very good day.', 1, 'Warm, a little smile, that is her'], ['Dear Madam, we have received your inquiry.', 0.1, 'Did a bank take over the bakery?'], ['Hi. Yes, can do.', 0.2, 'That is Greg']] },
    { ask: 'The answer', options: [['Yes, 6 June is free, and I would love to make it. Lemon or carrot, whichever makes you happier.', 1, 'The date, a yes, and the choice'], ['We offer various kinds of cakes.', 0.2, 'She asked for one'], ['It depends.', 0.1, 'On what? Imogen said yes']] },
    { ask: 'The price', options: [['For ninety people it comes to about 405 pounds, so 4.50 each, with the little sugar bees included.', 1, '90 times 4.50 is 405, and nobody gets a surprise'], ['It will not be cheap.', 0, 'Is that a threat?'], ['It comes to 450 pounds.', 0.2, 'Calculate again: 90 times 4.50']] },
    { ask: 'How it goes on', options: [['Shall we taste both on a Saturday? The 14th or the 21st, any time after two.', 1, 'Two dates, and cake. Who says no to that?'], ['Let me know.', 0.4, 'What exactly?'], ['Please pay the full amount within three days.', 0.1, 'She has not even tasted it']] },
    { ask: 'The end', options: [['Warmly, Imogen', 1, 'As always'], ['Cheers, G.', 0, 'Wrong client. This really happens'], ['Sent from my phone', 0.2, 'By whom?']] },
  ],
  after: 'She booked! And she wrote: "You sound exactly like your bread smells." I do not know what that means, but I cried.',
};

const cards: EncodeJob = {
  kind: 'encode',
  id: 'va-cards',
  title: 'Cards from the home show',
  who: 'greg',
  brief: 'Got these at the home show. One of them was in the rain. Put them into the list. G.',
  minutes: 9,
  learn: 'va-people',
  form: [
    { id: 'name', label: 'Name' },
    { id: 'company', label: 'Company' },
    { id: 'phone', label: 'Phone' },
    { id: 'mail', label: 'Email' },
  ],
  records: [
    { paper: { look: 'card', head: 'Rosalind Meyer', sub: 'Meyer Windows', rows: [['Phone', '312 555 0171'], ['Mail', 'rosalind@meyerwindows.example']], hand: ['wants new gutters in May!'] }, is: { name: 'Rosalind Meyer', company: 'Meyer Windows', phone: '312 555 0171', mail: 'rosalind@meyerwindows.example' } },
    { paper: { look: 'card', head: 'O\'Dell Chimneys', sub: 'Patrick O\'Dell, owner', rows: [['Phone', '773 555 0128'], ['Mail', 'pat@odellchimneys.example']] }, is: { name: "Patrick O'Dell", company: "O'Dell Chimneys", phone: '773 555 0128', mail: 'pat@odellchimneys.example' } },
    { paper: { look: 'card', head: 'S. Abernathy', sub: 'Lakeside Homes', rows: [['Phone', '312 555 01##'], ['Mail', 's.abernathy@lakeside.example']], hand: ['(the rain got the last two numbers)'] }, is: { name: 'S. Abernathy', company: 'Lakeside Homes', phone: '?', mail: 's.abernathy@lakeside.example' } },
  ],
  after: 'I called Rosalind. New job in May. G.',
};

const brownout: StoryJob = {
  kind: 'story',
  id: 'va-brownout',
  title: 'Darkness, 21:04',
  who: 'rowena',
  brief: 'It happens to all of us. Show me what you would do. I once finished a call by candle, sitting on a rice sack.',
  minutes: 6,
  learn: 'va-set',
  start: 'a',
  nodes: {
    a: {
      clock: '21:04',
      text: 'You are on a video call with Greg and a customer. The light goes out, the fan stops, the router dies. The laptop has 71 percent.',
      options: [
        { say: 'Turn on the hotspot of the phone and join again without the camera', to: 'b', good: 1, why: 'Back in under a minute, and without video the mobile data is enough.' },
        { say: 'Wait for a moment, it often comes back', to: 'b', good: 0.2, why: 'It does. In twenty minutes or in four hours.' },
        { say: 'Look for candles first', to: 'b', good: 0.1, why: 'The laptop has its own light. Greg does not have an assistant any more.' },
      ],
    },
    b: {
      clock: '21:06',
      text: 'You are back in the call. Greg: "You were gone. Everything okay?"',
      options: [
        { say: 'Power cut here, I am on mobile data now. I heard everything until the start date. Was it 6 April?', to: 'c', good: 1, why: 'One sentence about you, and then straight back to the work.' },
        { say: 'Oh my God, you do not know what it is like here, it happens all the time, last week for example', to: 'c', good: 0.2, why: 'The customer is listening. Tell it to your sister.' },
        { say: 'Nothing, go on', to: 'c', good: 0.4, why: 'And the start date that you missed?' },
      ],
    },
    c: {
      clock: '21:40',
      text: 'The call is over, still no power. The laptop has 58 percent, the phone 34. The report for Imogen is due at 23:00, and you need two hours for it.',
      options: [
        { say: 'Go to the co-working place at the corner, they have a generator', to: 'd', good: 1, why: 'Your plan B. That is why you looked for it in the first week.' },
        { say: 'Write to Imogen that the report will come tomorrow', to: 'd', good: 0.5, why: 'Fair, if she knows it now. But you had another way.' },
        { say: 'Work until the battery is empty and hope', to: 'd', good: 0.2, why: 'Two hours of work, 58 percent, and a phone that needs power as well.' },
      ],
    },
    d: {
      clock: 'Next morning',
      text: 'The power is back. What do you change?',
      options: [
        { say: 'Buy a power bank that can run the router, and write the plan down', good: 1, why: 'It will happen again. Now it costs you thirty seconds.' },
        { say: 'Nothing, it worked out', good: 0.3, why: 'This time.' },
        { say: 'Move to Norway', good: 0.4, why: 'Understandable. But they have no mangoes.' },
      ],
    },
  },
  after: 'Better than my rice sack.',
};

const threeZones: CalendarJob = {
  kind: 'calendar',
  id: 'va-threezones',
  title: 'Chicago, Leeds and you',
  who: 'rowena',
  brief: 'Greg wants to sell his old van to Imogen for deliveries. Do not ask me why. They have to talk, with you taking notes. It is winter on both sides.',
  minutes: 10,
  learn: 'va-zones',
  days: ['Tue', 'Wed', 'Thu'],
  from: h(18),
  to: h(30),
  busy: [
    { day: 0, at: h(21), len: 60, title: 'Oak Street' },
    { day: 0, at: h(22.5), len: 60, title: 'Imogen, dentist' },
    { day: 1, at: h(21), len: 120, title: 'Greg on a roof' },
    { day: 2, at: h(21), len: 60, title: 'Imogen, flour delivery' },
  ],
  asks: [
    { title: 'The van', len: 60, note: 'Greg gets up at 6 and is ready at 7. Imogen closes at 4 PM and goes home.', zones: [{ who: 'Greg', city: 'Chicago', shift: CHICAGO, from: h(7), to: h(17) }, { who: 'Imogen', city: 'Leeds', shift: LEEDS, from: h(6), to: h(16) }] },
    { title: 'Second look, with photos', len: 30, note: 'One or two days after the first talk. Same people.', zones: [{ who: 'Greg', city: 'Chicago', shift: CHICAGO, from: h(7), to: h(17) }, { who: 'Imogen', city: 'Leeds', shift: LEEDS, from: h(6), to: h(16) }], firstDay: 2 },
  ],
  after: 'The van is too big for her street. But they are friends now.',
};

const newsletter: HuntJob = {
  kind: 'hunt',
  id: 'va-newsproof',
  title: 'Before 2,400 people see it',
  who: 'imogen',
  brief: 'The newsletter goes out in an hour. My notes are on top. I typed it at 5 in the morning, so there may be a teeny tiny mistake. Or four.',
  minutes: 7,
  learn: 'va-news',
  ask: 'Compare it with the notes. Mark the four lines with mistakes.',
  source: { look: 'note', head: 'My notes', rows: [['Lemon cake', 'back on Saturday 14 March'], ['Price', '18 pounds, for 8 people'], ['Order until', 'Thursday 12 March'], ['Open on Saturday', '8 AM to 2 PM'], ['Contains', 'wheat, egg, milk, almonds']] },
  lines: [
    'Subject: 12 lemon cakes, Saturday, first come',
    'Hello! The lemon cake is back on Saturday, 15 March.',
    'It is big enough for 8 people and costs 18 pounds.',
    'Order until Thursday, 12 March, by mail or in the shop.',
    'We are open from 8 AM to 4 PM.',
    'Contains: wheat, egg, milk.',
    'Click here to order: (link to the carrot cake)',
    'Warmly, Imogen',
  ],
  wrong: [
    { at: 1, why: 'Saturday is the 14th.' },
    { at: 4, why: 'Until 2 PM, not 4.' },
    { at: 5, why: 'The almonds are missing. This one is dangerous.' },
    { at: 6, why: 'The link leads to the wrong cake. Click every link, every time.' },
  ],
  after: 'The almonds! Oh my goodness. You may have just saved somebody.',
};

const surf: InboxJob = {
  kind: 'inbox',
  id: 'va-surf',
  title: 'The surf school',
  who: 'f:Sheree',
  brief: "G'day! I run a surf school on the Gold Coast. Everybody writes at once when the sun comes out. Here is how I like it.",
  minutes: 10,
  learn: 'va-shop',
  rules: ['Free lesson on that day: book it. Today is Tuesday. Free: Wed 9:00, Thu 9:00 and 14:00. Fri is full', 'Cancel more than 24 hours before: money back', 'Cancel later: new date, no money back', 'Kids under 8, injuries, anything strange: ask Sheree', 'Groups over 10: ask Sheree'],
  acts: ['Book it', 'Offer another day', 'Money back', 'New date, no refund', 'Ask Sheree'],
  mails: [
    { from: 'Lachlan', subject: 'Lesson Thursday?', body: 'Two people, Thursday afternoon. Got room?', act: 'Book it', why: 'Thursday 14:00 is free.' },
    { from: 'Mei', subject: 'Friday morning', body: 'Hi! I would love to come on Friday at 9.', act: 'Offer another day', why: 'Friday is full, Thursday is not.' },
    { from: 'Hugo', subject: 'Cannot come', body: 'My lesson is on Friday, but I have to work. Sorry!', act: 'Money back', why: 'It is Tuesday, so it is more than 24 hours.' },
    { from: 'Bronwyn', subject: 'Tomorrow 9:00', body: 'It is raining, and I do not feel like it. Can I get my money back for tomorrow morning?', act: 'New date, no refund', why: 'Tomorrow 9:00 is less than 24 hours away if it is already past 9 today, and the rule is clear.' },
    { from: 'Aaron', subject: 'My little shark', body: 'My son is 6 and swims like a fish. Can he join on Thursday?', act: 'Ask Sheree', why: 'Under 8. She decides, not you.', fatal: ['Book it'] },
    { from: 'Tiff', subject: 'Company day', body: 'We are 14 people from an insurance company. Thursday would be great!', act: 'Ask Sheree', why: 'More than ten people.' },
    { from: 'Owen', subject: 'Shoulder', body: 'I had an operation on my shoulder three weeks ago. The doctor says it is probably okay. Wednesday at 9?', act: 'Ask Sheree', why: 'Injury. And "probably" is not a word for the ocean.', fatal: ['Book it'] },
  ],
  after: 'Legend! I only had to answer three. No worries from now on.',
};

const orders: SheetJob = {
  kind: 'sheet',
  id: 'va-orders',
  title: "Imogen's Saturday orders",
  who: 'imogen',
  brief: 'I need to know how many cakes to bake and how much money comes in. Tom needs the list at four in the morning. No pressure, love!',
  minutes: 14,
  learn: 'sheet-count',
  name: 'Orders for Saturday',
  cols: ['Name', 'Cake', 'Pieces', 'Price each', 'Total', 'Paid?'],
  rows: [
    ['Charlotte', 'Lemon', 2, 18, '', 'yes'],
    ['Margaret', 'Carrot', 1, 16, '', 'no'],
    ['Mr. Singh', 'Lemon', 3, 18, '', 'yes'],
    ['The school', 'Carrot', 5, 16, '', 'no'],
    ['Helen', 'Chocolate', 1, 20, '', 'yes'],
    ['Pub at the corner', 'Lemon', 4, 18, '', 'no'],
  ],
  money: 'DE',
  tools: ['fill', 'sort'],
  goals: [
    { text: 'Fill column E: pieces times price', hint: 'E2 is =C2*D2, then copy it down to E7.', done: (s) => [36, 16, 54, 80, 20, 72].every((n, i) => near(s, `E${i + 2}`, n)), solve: [['set', 'E2', '=C2*D2'], ['fill', 'E2', 'E7']] },
    { text: 'In B9: how many lemon cakes does Tom have to bake?', hint: 'Add up the pieces where the cake is Lemon: =SUMIF(B2:B7,"Lemon",C2:C7)', done: (s) => near(s, 'B9', 9) && isFormula(s, 'B9'), solve: [['set', 'B9', '=SUMIF(B2:B7,"Lemon",C2:C7)']] },
    { text: 'In E9: how much money is still open?', hint: '=SUMIF(F2:F7,"no",E2:E7)', done: (s) => near(s, 'E9', 168) && isFormula(s, 'E9'), solve: [['set', 'E9', '=SUMIF(F2:F7,"no",E2:E7)']] },
    { text: 'In A9: write a word so that Tom knows what B9 is', hint: 'For example: Lemon cakes', done: (s) => /lemon/i.test(textAt(s, 'A9')), solve: [['set', 'A9', 'Lemon cakes']] },
  ],
  after: 'Nine lemon cakes. Tom has begun to sing. It is not beautiful, but he is happy.',
};

const report: WriteJob = {
  kind: 'write',
  id: 'va-eod',
  title: 'The evening report',
  who: 'rowena',
  brief: 'Greg reads this with his first coffee. Today: inbox done. Mrs. Lang wants to start on 3 April instead of the 1st, the team is free on both days. The supplier has not answered since Friday. You sent a quote to the wrong Tom, noticed it, and took care of it.',
  minutes: 6,
  learn: 'va-report',
  medium: 'chat',
  to: 'Greg',
  slots: [
    { ask: 'Done', options: [['Done: inbox at 0, 3 quotes out, permit for Oak Street picked up.', 1, 'Three things, one line'], ['Today was a really busy day, I started early and did not even have lunch.', 0.1, 'Poor you. And what is done?'], ['Everything is done.', 0.3, 'What is everything?']] },
    { ask: 'The question', options: [['Needs you: Mrs. Lang wants to start on 3 April instead of the 1st. The team is free. Shall I confirm it?', 1, 'He can answer from his bed with one word'], ['Mrs. Lang wrote again, what should I do?', 0.2, 'Now he has to get up and look'], ['I told Mrs. Lang yes.', 0.3, 'The start date was not yours to promise']] },
    { ask: 'The mistake', options: [['My mistake: the quote for Tom Reilly went to Tom Baxter first. I asked him to delete it, and Reilly has the right one now. From now on I check the full name.', 1, 'What, what you did, what changes. Three seconds of pain'], ['There was a small mix-up, but do not worry.', 0.2, 'Now he worries'], ['(Say nothing about it)', 0, 'Tom Baxter will tell him on the golf course']] },
    { ask: 'Waiting', options: [['Waiting: the price from Northside since Friday. I call them tomorrow at 9 your time.', 1, 'Who, since when, and what you do'], ['The supplier does not answer.', 0.4, 'And now?'], ['Suppliers are unbelievable.', 0.1, 'They are. It does not help']] },
  ],
  after: 'Yes on the 3rd. Thanks for telling me about the Toms. G.',
};

const flight: CountJob = {
  kind: 'count',
  id: 'va-flight',
  title: 'The numbers of a trip',
  who: 'greg',
  brief: 'I have to be at a job in Denver, Tuesday, 9 AM. Four nights with the van guys. Work it out for me. G.',
  minutes: 8,
  learn: 'va-travel',
  paper: { look: 'screen', head: 'What you found', table: { head: ['What', 'Price', 'Extra'], rows: [['Bluebird Inn, per night', '$109', 'parking free'], ['Station House, per night', '$95', 'parking $20 a day'], ['Flight there', '$164', ''], ['Flight back', '$149', 'bag $35']] }, foot: 'Lands 14:20, his next flight leaves at 15:35' },
  asks: [
    { q: 'Bluebird Inn for four nights, in dollars?', is: 436, hint: '109 times 4.', why: '109 x 4 = 436' },
    { q: 'Station House for four nights, with parking?', is: 460, hint: '95 plus 20, times 4.', why: '115 x 4 = 460, so the "cheap" one is more expensive' },
    { q: 'Both flights together, with the bag on the way back?', is: 348, hint: '164 + 149 + 35.', why: '164 + 149 + 35 = 348' },
    { q: 'How many minutes does he have to change planes?', is: 75, unit: 'minutes', hint: 'From 14:20 to 15:35.', why: '75 minutes. Tight, tell him.' },
  ],
  after: 'Bluebird it is. Free parking, that is my language. G.',
};

const wrongName: StoryJob = {
  kind: 'story',
  id: 'va-wrongname',
  title: 'The name on the ticket',
  who: 'greg',
  brief: 'You booked it, right? I fly tomorrow. In my passport it says Gregory Allan Hollowell. Just saying. G.',
  minutes: 6,
  learn: 'va-travel',
  start: 'a',
  nodes: {
    a: {
      clock: '16 hours before the flight',
      text: 'You look at the booking. The ticket says: "Greg Hollowell". That was you, last week, at midnight.',
      options: [
        { say: 'Call the airline right away and ask for a name correction', to: 'b', good: 1, why: 'Small corrections are often possible, and the earlier the cheaper.' },
        { say: 'It will be fine, everybody calls him Greg', to: 'c', good: 0, why: 'The man at the counter has never met him.' },
        { say: 'Tell Greg first and ask what to do', to: 'b', good: 0.5, why: 'He has to know it. But first find out what is possible, that is a two-minute call.' },
      ],
    },
    b: {
      text: 'The airline: "We can correct it. 45 dollars. Shall I?" Your limit is 100 dollars.',
      options: [
        { say: 'Yes, please, and send me the new ticket now', to: 'd', good: 1, why: 'Within your limit, and solved in a minute.' },
        { say: 'I will ask my client tomorrow', to: 'c', good: 0.1, why: 'Tomorrow he stands at the counter.' },
        { say: 'Can you do it for free?', to: 'd', good: 0.7, why: 'A fair try. They say no, and you pay.' },
      ],
    },
    c: {
      clock: 'At the airport, 6:10',
      text: 'Greg calls. "They will not let me on. The name is wrong." In the background somebody is getting loud.',
      options: [
        { say: 'I am sorry, that is my mistake. I have the airline on the other line. Stay at the counter, two minutes.', to: 'd', good: 0.8, why: 'Late, but now everything at once: sorry, solution, instruction.' },
        { say: 'Did you not check the ticket?', to: 'd', good: 0, why: 'He pays you so that he does not have to.' },
      ],
    },
    d: {
      text: 'He is on the plane. What do you write to him?',
      options: [
        { say: 'I had booked you as "Greg". It is corrected and cost 45 dollars, I take that off my invoice. Your full name is now in my notes for every booking.', good: 1, why: 'He knows it, it costs him nothing, and it cannot happen again.' },
        { say: 'Everything is fine, have a good flight!', good: 0.3, why: 'And on the statement he finds 45 dollars.' },
        { say: 'You should really use your full name', good: 0.1, why: 'He does. In his passport.' },
      ],
    },
  },
  after: 'I have fired people for less. But they lied. You did not. G.',
};

const receipts: MatchJob = {
  kind: 'match',
  id: 'va-receipts',
  title: 'Denver, in paper',
  who: 'greg',
  brief: 'Here is what was in my jacket. The card statement is on the other side. Something is missing, something is too much. G.',
  minutes: 10,
  learn: 'va-receipts',
  left: { title: 'Receipts', rows: [['r1', 'Bluebird Inn, 4 nights', '436.00'], ['r2', 'Fuel, 10 March', '54.20'], ['r3', 'Diner, 11 March', '18.60'], ['r4', 'Screws and nails', '32.75'], ['r5', 'Parking, cash', '12.00']] },
  right: { title: 'Card statement', rows: [['s1', 'QUIKFUEL DENVER', '54.20'], ['s2', 'BLUEBIRD 4471', '436.00'], ['s3', 'HARDWARE 88', '32.75'], ['s4', 'MAMA JO DINER', '18.60'], ['s5', 'AIR WESTERN BAG', '35.00'], ['s6', 'TOYLAND', '24.99']] },
  pairs: [['r1', 's2'], ['r2', 's1'], ['r3', 's4'], ['r4', 's3']],
  reasons: ['Paid in cash', 'Receipt is missing, ask for a copy', 'Private, ask Greg'],
  rest: { r5: 'Paid in cash', s5: 'Receipt is missing, ask for a copy', s6: 'Private, ask Greg' },
  end: { q: 'What did the trip cost altogether, without the toys? Card and cash, in dollars.', is: 588.55, hint: 'All card lines except Toyland, plus the 12 dollars in cash.', why: '54.20 + 436.00 + 32.75 + 18.60 + 35.00 + 12.00 = 588.55' },
  after: 'The toys were for my nephew. Take them off. And thanks for asking instead of guessing. G.',
};

const badReview: WriteJob = {
  kind: 'write',
  id: 'va-review',
  title: 'Two stars for a birthday',
  who: 'imogen',
  brief: 'Oh, this one hurts. Helen writes: "The cake said HAPPY BIRTHDAY JOHN. My husband is called JOAN. No, wait: my wife is called Joan. Never again. Two stars." Everybody can read it. Help!',
  minutes: 6,
  learn: 'va-review',
  medium: 'post',
  to: 'Helen, and everybody else',
  slots: [
    { ask: 'Begin', options: [['Oh Helen. A birthday cake with the wrong name on it is not a small thing.', 1, 'Warm, serious, and exactly what happened'], ['Dear customer, thank you for your valuable feedback.', 0.1, 'That sounds like a machine with an apron'], ['It is only one letter!', 0, 'For Joan it is another person']] },
    { ask: 'What went wrong', options: [['We misheard it on the phone, and nobody read it back to you. That was our mistake.', 1, 'The reason, and no excuse'], ['You should have spelled it.', 0, 'Four hundred people just saw that'], ['Mistakes happen.', 0.3, 'They do. This one happened to her']] },
    { ask: 'What changes', options: [['From today we read every name back before we write it.', 1, 'The people who read along needed this sentence'], ['It will never happen again.', 0.4, 'Nobody can promise that. Say what you do'], ['We will talk to our staff.', 0.4, 'About the weather?']] },
    { ask: 'How to go on', options: [['May I bake Joan a new one? Write to me at hello@pratt-bakes.example. Imogen', 1, 'A cake solves more problems than any lawyer'], ['Please change your review.', 0.1, 'Maybe she will by herself. If you ask, never'], ['You get 10% off next time.', 0.4, 'Off a cake for John?']] },
  ],
  after: 'She changed it to five stars, all by herself, and Joan sent a photo. I am crying again.',
};

const listing: HuntJob = {
  kind: 'hunt',
  id: 'va-listing',
  title: 'The product page',
  who: 'f:Sheree',
  brief: 'I wrote this page for our beginner board last night, after two beers. The data sheet from the maker is on top. Can you check it before it goes online?',
  minutes: 7,
  learn: 'va-list',
  ask: 'Four lines on the page are wrong. Which ones?',
  source: { look: 'card', head: 'Data sheet, board B-80', rows: [['Length', '8 feet (244 cm)'], ['Weight', '6.4 kg'], ['Carries up to', '90 kg'], ['Material', 'Foam, soft top'], ['In the box', 'Board, 3 fins, leash'], ['Colours', 'Blue, yellow']] },
  lines: [
    'Beginner surfboard, soft top, 8 feet',
    'So calm under your feet that you stand on the first day',
    'Length: 8 feet (224 cm)',
    'Light: only 6.4 kg',
    'For riders up to 190 kg',
    'Soft foam: it does not hurt when it hits you',
    'In the box: board, 3 fins, leash and a bag',
    'Colours: blue, yellow, red',
    'Free to send back within 30 days',
  ],
  wrong: [
    { at: 2, why: '244 centimeters. Two digits swapped.' },
    { at: 4, why: '90 kilos, not 190. Somebody would sink.' },
    { at: 6, why: 'There is no bag in the box. That is five angry mails a week.' },
    { at: 7, why: 'There is no red one.' },
  ],
  after: 'A hundred and ninety! That would be a submarine. Thanks, mate.',
};

const stormChat: CallJob = {
  kind: 'call',
  id: 'va-storm',
  title: 'No waves for Priya',
  who: 'f:Priya',
  channel: 'chat',
  brief: 'You look after the chat of the surf school today. Sheree is on the beach and looks at a very black cloud.',
  minutes: 7,
  learn: 'va-shop',
  mood: 48,
  hello: 'Hi, I have a lesson at 2 today. The sky looks scary?? Is it happening? I paid 79 dollars.',
  openings: [
    ['Hi, this is Alex from the Gold Coast surf school. I am looking at the weather with Sheree right now. What is your name?', 1, 'You are there, and you are on it.'],
    ['Hello, please check our terms.', 0.1, 'She asked about a cloud.'],
    ['Heyyy!', 0.3, 'And who are you?'],
  ],
  asks: [
    { q: 'What is the name on your booking?', a: 'Priya N. Two o\'clock, one person.', need: true },
    { q: 'Until when are you on the Gold Coast?', a: 'Until Saturday. I fly home at noon.', need: true, mood: 4 },
    { q: 'Can you swim?', a: 'Yes? I ticked that already.', no: 'It stands in the booking.' },
  ],
  account: [
    { name: 'Today', rows: [['Lesson', 'Tue 14:00, Priya N., paid 79'], ['Warning', 'Storm with lightning from 13:30. Sheree has closed the beach']] },
    { name: 'Free lessons', rows: [['Thu', '9:00 and 14:00'], ['Fri', 'full'], ['Sat', '9:00, ends at 10:30']] },
  ],
  guide: [['Bad weather', ['If WE cancel: new date or all the money back, the customer decides', 'Lightning: nobody goes into the water, no discussion']]],
  say: [
    ['Your nose is right. Nobody goes into the water with lightning, so we are cancelling it.', 14, 'Clear, and safety first.'],
    ['It is only a cloud.', -20, 'Sheree has closed the beach.'],
    ['Sorry for the inconvenience.', -4, 'It is a thunderstorm, not an inconvenience.'],
  ],
  fixes: [
    { do: 'We cancel, so you choose: Thursday at 9 or at 2, or all 79 dollars back', ok: true, says: 'Thursday at 9, please! That is nice of you.', why: 'You cancelled, so she chooses. And both dates are before her flight.' },
    { do: 'Come on Friday instead', says: 'Your website says that Friday is full?', why: 'It is. Look before you offer.' },
    { do: 'Less than 24 hours before, so there is no money back', says: 'But YOU are cancelling!', why: 'The rule is for customers who cancel, not for storms.' },
    { do: 'Come at 2, we will see', fatal: true, says: 'Okay, see you at 2!', why: 'You sent somebody into the water during lightning.' },
  ],
  close: [
    ['Done: Thursday, 9:00, the 79 dollars move along. You will get a mail in a minute. Stay dry!', 1, 'Date, money, proof.'],
    ['Ok bye', 0.2, 'And what is her new time?'],
    ['Please rate us!', 0.1, 'After she stood on a board.'],
  ],
  code: ['Weather, new date', 'Customer cancelled', 'Refund', 'Complaint'],
  notes: [
    ['Storm, we cancelled Tue 14:00, moved to Thu 9:00, already paid', true],
    ['Flies home on Saturday at noon', true],
    ['Afraid of a bit of rain', false],
    ['Refund of 79 dollars sent', false],
  ],
  after: 'I stood for four seconds!! Best day ever!',
};

const plan: CalendarJob = {
  kind: 'calendar',
  id: 'va-shereeweek',
  title: 'Sheree wants to breathe',
  who: 'f:Sheree',
  brief: 'I teach in the morning and in the afternoon, and I want to eat like a human being. We are two hours ahead of you. Find a place for these, will you?',
  minutes: 9,
  learn: 'va-cal',
  days: ['Wed', 'Thu', 'Fri'],
  from: h(6),
  to: h(17),
  busy: [
    { day: 0, at: h(7), len: 120, title: 'Lesson, 9:00 there' },
    { day: 0, at: h(12), len: 120, title: 'Lesson, 14:00 there' },
    { day: 1, at: h(7), len: 120, title: 'Lesson, 9:00 there' },
    { day: 1, at: h(12), len: 120, title: 'Lesson, 14:00 there' },
    { day: 2, at: h(7), len: 300, title: 'Company day, 14 people' },
    { day: 2, at: h(14), len: 60, title: 'Board repair' },
  ],
  asks: [
    { title: 'Insurance, call', len: 60, note: 'Their office is open from 10 AM to 3 PM on the Gold Coast. An hour of air to the lessons, she has to get out of the wetsuit.', zones: [{ who: 'Insurance', city: 'Gold Coast', shift: COAST, from: h(10), to: h(15) }], gap: 60 },
    { title: 'Photographer', len: 90, note: 'Only with afternoon light: not before 3 PM there, and over by 6 PM.', zones: [{ who: 'Photographer', city: 'Gold Coast', shift: COAST, from: h(15), to: h(18) }], gap: 30 },
    { title: 'Talk with you', len: 30, note: 'In your working hours, 9 to 6. On Friday, please, to look back at the week.', zones: [{ who: 'You', city: 'Manila', shift: 0, from: h(9), to: h(18) }, { who: 'Sheree', city: 'Gold Coast', shift: COAST, from: h(8), to: h(18) }], firstDay: 2 },
  ],
  after: 'I had lunch. On a chair! With a fork!',
};

const personal: StoryJob = {
  kind: 'story',
  id: 'va-boundary',
  title: 'Just a small favour',
  who: 'rowena',
  brief: 'This one is about you, not about them. Eleven years, and I still practise it.',
  minutes: 6,
  learn: 'boss-deal',
  start: 'a',
  nodes: {
    a: {
      clock: 'Thursday, 18:20',
      text: 'You have 10 hours a week for Greg, and 9 of them are used. He writes: "Could you just quickly redo the website? The texts and the pictures. Should not take long."',
      options: [
        { say: 'Gladly. That is about 12 hours on top. I can start on Monday, at the normal rate. Shall I?', to: 'b', good: 1, why: 'Yes to him, and a number to the work.' },
        { say: 'Sure!', to: 'c', good: 0, why: 'Twelve hours for free. And next month there is another "quickly".' },
        { say: 'That is not in our agreement.', to: 'b', good: 0.4, why: 'True, and a bit like a lawyer. He only wanted to ask.' },
      ],
    },
    b: {
      text: '"12 hours? I thought you do that in an evening. Can we do it cheaper?"',
      options: [
        { say: 'We can make it smaller: only the texts, 5 hours. The pictures later. What is more important to you?', to: 'd', good: 1, why: 'Less money, less work. You did not give anything away.' },
        { say: 'Okay, 6 hours then.', to: 'd', good: 0.2, why: 'And where do the other six come from? From your sleep.' },
        { say: 'Take it or leave it.', to: 'd', good: 0.3, why: 'He may leave it.' },
      ],
    },
    c: {
      clock: 'Saturday, 23:50',
      text: 'It is nearly midnight. You are sitting there with the pictures of roofs, and your family has gone to bed. Two more hours. What do you do?',
      options: [
        { say: 'Stop, and tell Greg on Monday: it is more than I thought, 12 hours. I need to charge the rest', to: 'd', good: 0.8, why: 'Awkward, but it ends here. Next time say it on Thursday.' },
        { say: 'Finish it, he will surely notice', to: 'd', good: 0.1, why: 'He will not. For him it was "quickly".' },
      ],
    },
    d: {
      clock: 'Monday',
      text: 'Greg agrees. How do you make sure that you do not have this talk again every month?',
      options: [
        { say: 'Put it into writing: 10 hours are included, everything on top is asked first, with an estimate', good: 1, why: 'One sentence, and both of you can relax.' },
        { say: 'Hope that he has learned it', good: 0.2, why: 'He has a hammer in his hand all day. He will forget it.' },
        { say: 'Answer more slowly from now on', good: 0, why: 'Then he only learns that you are slow.' },
      ],
    },
  },
  after: 'Look at you. It took me four years to say that sentence.',
};

const invoice: CountJob = {
  kind: 'count',
  id: 'va-invoice',
  title: 'The end of the month',
  who: 'rowena',
  brief: 'Write your own invoice for Greg. Look at your notes, and choose the better way to get the money home.',
  minutes: 8,
  learn: 'boss-invoice',
  paper: { look: 'note', head: 'March, Greg', rows: [['Agreed', '40 hours at 8 dollars'], ['On top', '5 hours for the website, same rate'], ['Name on the ticket', 'minus 45 dollars, my mistake'], ['Way A', 'no fee, 54.00 pesos for a dollar'], ['Way B', 'fee 4 dollars, 57.00 pesos for a dollar']] },
  asks: [
    { q: 'What do the 45 hours cost, in dollars?', is: 360, hint: '40 plus 5 hours, times 8.', why: '45 x 8 = 360' },
    { q: 'And what is the total of the invoice?', is: 315, hint: 'Take off the 45 dollars.', why: '360 - 45 = 315' },
    { q: 'How many pesos arrive with way A?', is: 17010, unit: 'pesos', hint: '315 times 54.', why: '315 x 54 = 17,010' },
    { q: 'And with way B?', is: 17727, unit: 'pesos', hint: 'First take off the fee: 311 dollars. Then times 57.', why: '311 x 57 = 17,727. The one with the fee is better' },
  ],
  after: 'Seven hundred pesos for one minute of calculating. I would not mind that hourly rate.',
};

const chaos: ChainJob = {
  kind: 'chain',
  id: 'va-friday',
  title: 'Greg has a fever',
  who: 'greg',
  brief: 'Sick. 39 degrees. Cannot get up. Three jobs today and tomorrow, 200 mails. You have the keys. Do what I would do. G.',
  minutes: 24,
  due: 100,
  learn: 'va-report',
  parts: [
    {
      kind: 'inbox',
      id: 'va-friday-1',
      title: 'What burns?',
      who: 'rowena',
      brief: 'First look over everything. What has to happen today, what waits until he can think again, and what does he have to know even with a fever?',
      minutes: 7,
      rules: ['Today: somebody is waiting for him today or tomorrow', 'Next week: can wait without harm', 'Wake him: only danger, family, or money above 5,000', 'Nothing: ads and noise'],
      acts: ['Today', 'Next week', 'Wake him', 'Nothing'],
      mails: [
        { from: 'Karen Lang', subject: 'See you at 10!', body: 'The coffee is ready. I have invited my neighbour, she needs a roof as well.', act: 'Today', why: 'She is expecting him in three hours.' },
        { from: 'Roof Magazine', subject: 'Win a drill', body: 'Take part until Sunday!', act: 'Nothing', why: 'He has four drills.' },
        { from: 'Joe, Northside', subject: '40 boxes', body: 'The price for the boxes is 1,180. It is valid until the end of the month.', act: 'Next week', why: 'There is time until the end of the month.' },
        { from: 'Miguel, on the roof', subject: 'Beam', body: 'Boss, one beam on Elm Street is rotten. I would not walk on it. People live under it. What do we do?', act: 'Wake him', why: 'Somebody could get hurt. Fever or not.', fatal: ['Next week', 'Nothing'] },
        { from: 'Tom Reilly', subject: 'Tomorrow 8 AM', body: 'My wife has taken the day off for you. See you tomorrow.', act: 'Today', why: 'Tomorrow is in a few hours. She has taken a day off.' },
        { from: 'Dana', subject: 'Soup', body: 'I am driving over with soup. Tell him to open the door.', act: 'Wake him', also: ['Today'], why: 'Family. And soup.' },
      ],
    },
    {
      kind: 'calendar',
      id: 'va-friday-2',
      title: 'Move the week',
      who: 'rowena',
      brief: 'He will be back on Tuesday at the earliest. Move the two customers. Manila time in the calendar, Chicago is 14 hours behind.',
      minutes: 7,
      days: ['Mon', 'Tue', 'Wed', 'Thu'],
      from: h(20),
      to: h(32),
      busy: [
        { day: 1, at: h(21), len: 240, title: 'Elm Street, beam' },
        { day: 1, at: h(27), len: 120, title: 'Doctor' },
        { day: 2, at: h(21), len: 60, title: 'Material' },
        { day: 2, at: h(26), len: 240, title: 'Porter' },
        { day: 3, at: h(23), len: 480, title: 'Oak Street' },
      ],
      asks: [
        { title: 'Karen Lang and her neighbour', len: 90, note: 'Both have time in the morning: 9 AM to noon in Chicago. Not before Tuesday.', zones: [{ who: 'Greg', city: 'Chicago', shift: CHICAGO, from: h(7), to: h(17) }, { who: 'Karen', city: 'Chicago', shift: CHICAGO, from: h(9), to: h(12) }], firstDay: 1 },
        { title: 'Reilly', len: 120, note: 'Mrs. Reilly is a nurse and works nights: only from 7 to 10 AM. Not before Tuesday.', zones: [{ who: 'Greg', city: 'Chicago', shift: CHICAGO, from: h(7), to: h(17) }, { who: 'Mrs. Reilly', city: 'Chicago', shift: CHICAGO, from: h(7), to: h(10) }], firstDay: 1 },
      ],
    },
    {
      kind: 'write',
      id: 'va-friday-3',
      title: 'Tell Karen',
      who: 'rowena',
      brief: 'The coffee is ready, the neighbour is on her way. Write to her now. You sign it with your own name.',
      minutes: 4,
      medium: 'mail',
      to: 'Karen Lang',
      subject: 'Greg cannot come at 10 today',
      slots: [
        { ask: 'First sentence', options: [['Greg is ill and cannot come at 10 today. I am sorry, I know that the coffee is ready.', 1, 'The news first, and you noticed the coffee'], ['I hope this email finds you well.', 0, 'It finds her with two cups in her hand'], ['Unfortunately, there have been changes in our schedule.', 0.3, 'Which ones? She has to look for it']] },
        { ask: 'The new date', options: [['Would Wednesday at 9:30 AM work for you and your neighbour? He has an hour and a half for you both.', 1, 'A day, a time, and the neighbour is not forgotten'], ['He will get in touch when he is better.', 0.2, 'When is that?'], ['When would it suit you?', 0.4, 'You have the calendar open. Offer something']] },
        { ask: 'The end', options: [['Until then I am here for anything about your roof. Alex, for Greg Hollowell', 1, 'She has somebody. And you are you'], ['Cheers, G.', 0.1, 'He is lying in bed. Do not write in his name that he is ill'], ['Please do not reply to this mail.', 0, 'Why not?']] },
      ],
    },
  ],
  after: 'Slept for two days. Woke up, and nothing was on fire. Raise. Talk Tuesday. G.',
};

export const HAND = { gregInbox, gregWeek, cakeMail, cards, brownout, threeZones, newsletter, surf, orders, report, flight, wrongName, receipts, badReview, listing, stormChat, plan, personal, invoice, chaos };
