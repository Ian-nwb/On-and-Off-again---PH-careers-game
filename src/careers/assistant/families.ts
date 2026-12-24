import type { Rng } from '../../game/engine/rng';
import { freeSlots } from '../../work/score';
import { isFormula, near } from '../../work/sheet';
import type { CalendarJob, Choice, CountJob, EncodeJob, HuntJob, InboxJob, MatchJob, SheetJob, WriteJob } from '../../work/types';
import { STREETS, american, digits, money, round2, some } from '../shared/names';
import type { Family } from '../types';

type Client = 'greg' | 'imogen' | 'sheree';
const NAME: Record<Client, string> = { greg: 'Greg', imogen: 'Imogen', sheree: 'Sheree' };
const WHO: Record<Client, string> = { greg: 'greg', imogen: 'imogen', sheree: 'f:Sheree' };
const SIGN: Record<Client, string> = { greg: 'Cheers, G.', imogen: 'Warmly, Imogen', sheree: 'See you in the water, Sheree' };
const CLIENTS: Client[] = ['greg', 'imogen', 'sheree'];
const COIN: Record<Client, string> = { greg: 'dollars', imogen: 'pounds', sheree: 'dollars' };

/* ------------------------------------------------------------- the inbox */

type Mail = InboxJob['mails'][number];
const TRADE: Record<Client, { thing: string; shop: string; slip: string; bank: string; ad: [string, string]; ask: [string, string]; family: [string, string, string] }> = {
  greg: { thing: 'the roof', shop: 'Northside Tiles', slip: 'northside-tlles.example', bank: 'northside-tiles.example', ad: ['Ladder World', 'Ladders, ladders, ladders! 20% off this week.'], ask: ['Gutter', 'Our gutter is hanging down on one side. Do you repair things like that, and when could you have a look?'], family: ['Dana', 'Mom', 'Mom is in the hospital for a check. Nothing bad. Can you call me tonight?'] },
  imogen: { thing: 'the cake', shop: 'Mill & Sons Flour', slip: 'mi11-and-sons.example', bank: 'mill-and-sons.example', ad: ['Oven Weekly', 'The seven ovens that everybody talks about.'], ask: ['A cake for Saturday week', 'Do you make cakes without nuts? It is for a school class with 25 children.'], family: ['Nan', 'Your oven', 'Darling, I smell smoke in the kitchen of the shop. Tom says it is nothing. Call me.'] },
  sheree: { thing: 'the lesson', shop: 'Wave Boards', slip: 'wave-b0ards.example', bank: 'wave-boards.example', ad: ['Beach Life', 'The ten best beaches in the world. Number four will surprise you.'], ask: ['Two beginners', 'We are two complete beginners and want to try it next week. What do we need, and what does it cost?'], family: ['Her brother Matt', 'Dad', 'Dad fell off the boat. He is fine and he is laughing. But call me.'] },
};
const MAILS: ((r: Rng, c: Client, keys: string[]) => Mail)[] = [
  (r, _c, [answer]) => {
    const p = american(r);
    const at = r.pick(['9:00', '10:00', '14:00', '15:30']);
    return { from: p.name, subject: r.pick(['When was it again?', 'Tomorrow?', 'Our date']), body: `Hi! Tomorrow, right? What time was it again? (The calendar says: ${p.last}, tomorrow, ${at}.)`, act: answer!, why: 'It stands in the calendar. You can answer that in one line.' };
  },
  (r, c, [answer, top]) => {
    const p = american(r);
    const price = r.int(4, 40) * 50;
    return { from: p.name, subject: r.pick(['The price', 'Your offer', 'About the money']), body: `Thank you for the offer of ${price} ${COIN[c]}. If you do ${TRADE[c].thing} for ${price - r.int(1, 3) * 50}, I say yes today.`, act: top!, also: [answer!], why: 'Discounts are not yours to give. Prepare an answer, but let them decide.' };
  },
  (_r, c, [, top, , archive]) => ({ from: TRADE[c].family[0], subject: TRADE[c].family[1], body: TRADE[c].family[2], act: top!, why: 'Family always gets through.', fatal: [archive!] }),
  (r, c, [, , books]) => ({ from: TRADE[c].shop, address: `billing@${TRADE[c].bank}`, subject: `Invoice ${r.int(2100, 9800)}`, body: `Thank you for your order. ${r.int(60, 900)}.${r.pick(['00', '50', '75', '20'])}, payable within 30 days, to the usual account.`, file: 'invoice.pdf', act: books!, why: 'A normal invoice, from the right address, to the usual account.' }),
  (r, c, [answer, top, books, , fraud]) => ({ from: TRADE[c].shop, address: `billing@${TRADE[c].slip}`, subject: r.pick(['New bank details', 'Please pay today', 'Change of our account']), body: `Dear customer, our bank has changed. Please pay the open ${r.int(900, 4800)} ${COIN[c]} to the new account, today if possible.`, file: 'new_account.pdf', act: fraud!, also: [top!], why: 'Look at the address, letter by letter. And a new account by mail is always a reason to call.', fatal: [answer!, books!] }),
  (_r, c, [, , , archive]) => ({ from: TRADE[c].ad[0], address: 'news@offers.example', subject: 'Only for you!', body: TRADE[c].ad[1], act: archive!, why: 'An ad. Away with it.' }),
  (r, _c, [, , books]) => ({ from: r.pick(['Fuel Card', 'Phone Company', 'Card Services']), address: 'statement@cards.example', subject: 'Your monthly statement', body: `Your statement is ready. Total: ${money(r.int(3000, 60000) / 100)}. No action needed.`, file: 'statement.pdf', act: books!, why: 'Papers for the books.' }),
  (r, c, [answer]) => ({ from: american(r).name, subject: TRADE[c].ask[0], body: TRADE[c].ask[1], act: answer!, why: 'A new customer with a normal question. The first one who answers usually gets the job.' }),
  (r, _c, [, top, , archive]) => ({ from: `${r.pick(['Marlow', 'Finch', 'Oakes', 'Sterling'])} & Partners, Attorneys`, address: 'office@attorneys.example', subject: r.pick(['Claim for damages', 'Our letter of last week']), body: `Our client expects an answer by the ${r.int(12, 28)}th.`, act: top!, why: 'Lawyers and dates go straight to the top. Not a word from you.', fatal: [archive!] }),
  (r, _c, [answer, top, , , fraud]) => ({ from: 'Mail Service', address: `support@${r.pick(['mail-team', 'secure-box', 'account-care'])}.example`, subject: r.pick(['Your mailbox is full', 'Your password ends today']), body: 'Your access will be closed in 24 hours. Log in here to keep it.', act: fraud!, also: [top!], why: 'Hurry, a threat and a link. Nobody closes a mailbox like that.', fatal: [answer!] }),
  (r, c, [answer, top, , archive]) => ({ from: american(r).name, subject: r.pick(['Very disappointed', 'This is not okay', 'Never again']), body: `I am really angry about ${TRADE[c].thing}. Nobody called me back for a week. I want to speak to ${NAME[c]}.`, act: top!, also: [answer!], why: `Somebody is angry and asks for ${NAME[c]}. That goes on top, with two lines from you what happened.`, fatal: [archive!] }),
  (r, _c, [answer, , , archive]) => ({ from: american(r).name, subject: 'Thank you!', body: r.pick(['Everything was perfect. My husband still talks about it.', 'Just wanted to say how happy we are.', 'Five stars from all of us!']), act: answer!, also: [archive!], why: 'Two warm lines cost you ten seconds. They are the best advertising there is.' }),
];
const inbox = (r: Rng, level: 1 | 2 | 3): InboxJob => {
  const c = r.pick(CLIENTS);
  const acts = ['Answer', `For ${NAME[c]}, on top`, 'Bookkeeper', 'Archive', 'Report as fraud'];
  const seen = new Set<string>();
  const mails = r
    .shuffle(MAILS)
    .map((m) => m(r, c, acts))
    .filter((m) => !seen.has(m.subject) && !!seen.add(m.subject))
    .slice(0, 5 + level);
  return {
    kind: 'inbox',
    id: 'va-f',
    title: `${mails.length} mails for ${NAME[c]}`,
    who: WHO[c],
    brief: { greg: 'On a roof until five. You know the rules. G.', imogen: 'My hands are full of dough, could you be an angel and look after the mails?', sheree: 'Surf is up! Can you go through my mails, please? You are a legend.' }[c],
    minutes: 6 + level,
    learn: 'va-inbox',
    rules: ['Questions about dates and normal requests: answer yourself', `Money, lawyers, anger, family: for ${NAME[c]}, on top`, 'Invoices and statements: bookkeeper', 'Ads: archive', 'New bank details, threats, strange addresses: report'],
    acts,
    mails,
    after: r.pick(['Empty inbox. I took a photo of it.', 'I had nearly forgotten what quiet sounds like.', 'Three mails left for me. Three!']),
  };
};

/* ---------------------------------------------------------- the calendar */

const HOME: Record<Client, { city: string; winter: number; summer: number; from: number; to: number; win: [number, number]; does: string[] }> = {
  greg: { city: 'Chicago', winter: -840, summer: -780, from: 7, to: 17, win: [20, 32], does: ['Roof, Oak Street', 'Material', 'Porter, gutter', 'Bank', 'Reilly', 'Truck inspection'] },
  imogen: { city: 'Leeds', winter: -480, summer: -420, from: 6, to: 16, win: [13, 24], does: ['Baking', 'Flour delivery', 'Wedding tasting', 'Market', 'Accountant', 'Tom, day off'] },
  sheree: { city: 'Gold Coast', winter: 120, summer: 120, from: 8, to: 18, win: [6, 17], does: ['Lesson', 'Board repair', 'Company day', 'Photos', 'Rescue training', 'Kids lesson'] },
};
const GUESTS: [title: string, city: string, winter: number, summer: number, from: number, to: number, note: string][] = [
  ['Supplier', 'New York', -780, -720, 9, 17, 'They work from 9 to 5 in New York.'],
  ['Insurance', 'Chicago', -840, -780, 9, 16, 'The office in Chicago is open from 9 AM to 4 PM.'],
  ['Web designer', 'London', -480, -420, 10, 18, 'He gets up late: 10 AM to 6 PM in London.'],
  ['Printer', 'Berlin', -420, -360, 8, 16, 'They work from 8 to 4 in Berlin.'],
  ['Photographer', 'Sydney', 120, 120, 9, 17, 'From 9 to 5 in Sydney. It is winter there.'],
  ['You, weekly call', 'Manila', 0, 0, 9, 24, 'For you it may be anything between 9 AM and midnight.'],
];
const plan = (r: Rng, level: 1 | 2 | 3): CalendarJob => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu'];
  for (let tries = 0; ; tries++) {
    const c = r.pick(CLIENTS);
    const h = HOME[c];
    const summer = r.next() < 0.5;
    const shift = summer ? h.summer : h.winter;
    const [a, z] = h.win;
    const from = a * 60;
    const to = z * 60;
    // Their working hours, on the clock in Manila.
    const [open, shut] = [Math.max(from, h.from * 60 - shift), Math.min(to, h.to * 60 - shift)];
    const busy: CalendarJob['busy'] = [];
    days.forEach((_, day) => {
      let at = open;
      const n = r.int(1, 2) + (level > 1 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        at += r.int(0, 3) * 30;
        const len = r.int(2, 6) * 30;
        if (at + len > shut) break;
        busy.push({ day, at, len, title: r.pick(h.does) });
        at += len;
      }
    });
    const me = { who: NAME[c], city: h.city, shift, from: h.from * 60, to: h.to * 60 };
    const guests = some(r, GUESTS.filter((g) => g[1] !== h.city), level > 1 ? 2 : 1);
    const asks: CalendarJob['asks'] = guests.map((g) => {
      const len = r.pick([30, 60, 60, 90]);
      return { title: g[0], len, note: `${g[6]} It takes ${len} minutes.`, zones: [me, { who: g[0].startsWith('You') ? 'You' : g[0], city: g[1], shift: summer ? g[3] : g[2], from: g[4] * 60, to: g[5] * 60 }] };
    });
    const p = american(r);
    const late = r.next() < 0.5;
    const cut = r.int(1, 2);
    asks.push({ title: p.name, len: 60, note: late ? `Not before ${days[cut]}. And 30 minutes of air before and after.` : `On ${days[cut]} at the latest. And 30 minutes of air before and after.`, zones: [me], gap: 30, ...(late ? { firstDay: cut } : { lastDay: cut }) });
    const job: CalendarJob = {
      kind: 'calendar',
      id: 'va-f',
      title: `${asks.length} dates for ${NAME[c]}`,
      who: WHO[c],
      brief: `Please find a time for these. The calendar shows Manila time. ${h.city} is ${Math.abs(shift) / 60} hours ${shift < 0 ? 'behind' : 'ahead of'} you right now, and I work from ${h.from}:00 to ${h.to}:00.`,
      minutes: 7 + level * 2,
      learn: 'va-sched',
      days,
      from,
      to,
      busy,
      asks,
      after: r.pick(['All of them on the first try. How do you do that?', 'And nobody had to get up at three.', 'I even have time for lunch.']),
    };
    const placed: { slot: ReturnType<typeof freeSlots>[number]; len: number; title: string }[] = [];
    const all = (days.length * (to - from)) / 30;
    const fits = asks.every((x, k) => {
      const free = freeSlots(job, k, placed);
      if (free.length < 2 || free.length > all * 0.45) return false;
      placed.push({ slot: free[0]!, len: x.len, title: x.title });
      return true;
    });
    if (fits || tries > 300) return job;
  }
};

/* -------------------------------------------------------------- the cards */

const FIRMS = ['Windows', 'Plumbing', 'Gardens', 'Catering', 'Paint', 'Lighting', 'Flowers', 'Floors', 'Music', 'Travel', 'Books', 'Kitchens'];
const cards = (r: Rng, level: 1 | 2 | 3): EncodeJob => {
  const c = r.pick(CLIENTS);
  const n = 2 + level;
  const broken = r.int(0, n - 1);
  const seen = new Set<string>();
  const records: EncodeJob['records'] = [];
  while (records.length < n) {
    const p = american(r);
    if (seen.has(p.last)) continue;
    seen.add(p.last);
    const firm = `${p.last} ${r.pick(FIRMS)}`;
    const phone = `${r.pick(['312', '773', '614', '212'])} 555 01${digits(r, 2)}`;
    const mail = `${r.pick([p.first.toLowerCase(), `${p.first[0]!.toLowerCase()}.${p.last.toLowerCase()}`, 'office'])}@${p.last.toLowerCase()}.example`;
    const hurt = records.length === broken && level > 1 ? r.pick(['phone', 'mail'] as const) : null;
    const hand = r.pick([['call back in May!'], ['nice, talks a lot'], ['knows Dana'], [] as string[], [] as string[]]);
    records.push({
      paper: {
        look: r.pick(['card', 'card', 'note'] as const),
        head: r.next() < 0.5 ? p.name : firm,
        sub: '',
        rows: [
          ['Name', p.name],
          ['Company', firm],
          ['Phone', hurt === 'phone' ? `${phone.slice(0, -2)}##` : phone],
          ['Mail', hurt === 'mail' ? `${mail[0]}###${mail.slice(mail.indexOf('@'))}` : mail],
        ],
        hand: hurt ? ['(coffee was here)'] : hand,
      },
      is: { name: p.name, company: firm, phone: hurt === 'phone' ? '?' : phone, mail: hurt === 'mail' ? '?' : mail },
    });
  }
  return {
    kind: 'encode',
    id: 'va-f',
    title: `${n} cards from the ${r.pick(['fair', 'glove box', 'market', 'coat pocket'])}`,
    who: WHO[c],
    brief: r.pick(['Could you put these into my contacts? If you cannot read something, mark it, and I will ask.', 'New people! Into the list, please. Do not guess, I once called a zoo.', 'These have been lying around for weeks. Into the list with them.']),
    minutes: 5 + level * 2,
    learn: 'va-people',
    form: [
      { id: 'name', label: 'Name' },
      { id: 'company', label: 'Company' },
      { id: 'phone', label: 'Phone' },
      { id: 'mail', label: 'Email' },
    ],
    records,
    after: r.pick(['Now I can finally throw away the paper.', 'I have already called one of them.', 'It looks like a real company now.']),
  };
};

/* --------------------------------------------------------------- the zones */

const PLACES: [city: string, winter: number, summer: number][] = [
  ['Chicago', -14, -13],
  ['New York', -13, -12],
  ['Los Angeles', -16, -15],
  ['London', -8, -7],
  ['Berlin', -7, -6],
  ['Dubai', -4, -4],
  ['Tokyo', 1, 1],
  ['Gold Coast', 2, 2],
];
const clock = (m: number) => {
  const x = ((m % 1440) + 1440) % 1440;
  return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
};
const digital = (m: number) => {
  const x = ((m % 1440) + 1440) % 1440;
  return Math.floor(x / 60) * 100 + (x % 60);
};
const zones = (r: Rng, level: 1 | 2 | 3): CountJob => {
  const summer = r.next() < 0.5;
  const where = some(r, PLACES, 3);
  const off = (p: (typeof PLACES)[number]) => (summer ? p[2] : p[1]) * 60;
  const far = (p: (typeof PLACES)[number]) => `${Math.abs(off(p) / 60)} hours ${off(p) < 0 ? 'behind' : 'ahead'}`;
  const asks: CountJob['asks'] = [];
  const [a, b, c] = where as [(typeof PLACES)[number], (typeof PLACES)[number], (typeof PLACES)[number]];
  const t1 = r.int(16, 46) * 30;
  asks.push({ q: `It is ${clock(t1)} in Manila. What time is it in ${a[0]}?`, is: digital(t1 + off(a)), hint: `${a[0]} is ${far(a)}. If you fall below zero, add 24 hours. Write 21:30 as 2130.`, why: `${clock(t1)} in Manila is ${clock(t1 + off(a))} in ${a[0]}` });
  const t2 = r.int(14, 34) * 30;
  asks.push({ q: `Somebody in ${b[0]} wants a call at ${clock(t2)}, their time. When is that for you?`, is: digital(t2 - off(b)), hint: `Now the other way round. ${b[0]} is ${far(b)}. Write 21:30 as 2130.`, why: `${clock(t2)} in ${b[0]} is ${clock(t2 - off(b))} in Manila` });
  if (level > 1) {
    const len = r.int(3, 6) * 60 + r.pick([15, 30, 45]);
    const t3 = r.int(18, 40) * 30;
    asks.push({ q: `You start a task at ${clock(t3)} in Manila, and it takes ${Math.floor(len / 60)} hours ${len % 60} minutes. What time is it in ${c[0]} when you are done?`, is: digital(t3 + len + off(c)), hint: `First the time in Manila at the end, then to ${c[0]}: ${far(c)}. Write 21:30 as 2130.`, why: `Done at ${clock(t3 + len)} in Manila, that is ${clock(t3 + len + off(c))} in ${c[0]}` });
  }
  if (level > 2) {
    const gap = Math.abs(off(a) - off(b)) / 60;
    asks.push({ q: `How many hours lie between ${a[0]} and ${b[0]}?`, is: gap, unit: 'hours', hint: 'Compare both with Manila, then take the difference.', why: `${a[0]} is ${far(a)}, ${b[0]} is ${far(b)}: ${gap} hours` });
  }
  return {
    kind: 'count',
    id: 'va-f',
    title: `${where.map((p) => p[0]).join(', ')}`.slice(0, 48),
    who: WHO[r.pick(CLIENTS)],
    brief: r.pick(['Everybody wants something from me at some o\'clock. Whose o\'clock? Please sort it out.', 'I have mixed up the hours again and woke up a man in his bed. Can you do this for me?', 'Three cities, one calendar. Tell me what time it is, before I call somebody at 4 AM again.']),
    minutes: 4 + level * 2,
    learn: 'va-zones',
    paper: { look: 'note', head: summer ? 'Summer in the north' : 'Winter in the north', sub: 'Seen from Manila', rows: where.map((p) => [p[0], far(p)]), foot: 'Write times as one number: 21:30 is 2130, 8:00 is 800' },
    asks,
    after: r.pick(['Nobody was woken up. A great day.', 'I will never do this in my head again.', 'You should have been a pilot.']),
  };
};

/* --------------------------------------------------------------- replies */

const HEY: Record<Client, (n: string) => Choice[]> = {
  greg: (n) => [[`${n}, thanks for writing.`, 1, 'Short, that is how he sounds'], [`Dearest ${n}, what a wonderful surprise to hear from you!`, 0.1, 'Greg has never written the word dearest'], ['To whom it may concern', 0.1, 'It concerns somebody with a name']],
  imogen: (n) => [[`Hello ${n}! How lovely to hear from you.`, 1, 'Warm, like her shop at seven in the morning'], [`${n}. Got it.`, 0.2, 'That is Greg'], ['Dear customer,', 0.2, 'She knows all of them by name']],
  sheree: (n) => [[`G'day ${n}, thanks for the message!`, 1, 'Loose and friendly, that is her'], [`Dear ${n}, we acknowledge receipt of your message.`, 0, 'Is that the tax office?'], [`${n}!!!!!!`, 0.2, 'She is loud, but not that loud']],
};
const BYE: Record<Client, Choice[]> = {
  greg: [[SIGN.greg, 1, 'As always'], [SIGN.imogen, 0, 'Wrong client. It happens, and it is embarrassing'], ['Have a wonderful, blessed and sunny day!', 0.2, 'He would never']],
  imogen: [[SIGN.imogen, 1, 'As always'], [SIGN.greg, 0, 'Wrong client. She has flour on her hands, not tar'], ['Best regards, the management', 0.1, 'It is only her and Tom']],
  sheree: [[SIGN.sheree, 1, 'As always'], [SIGN.greg, 0, 'Wrong client'], ['Sincerely yours', 0.3, 'In a wetsuit?']],
};
type Topic = { title: string; line: string; subject: string; slots: { ask: string; options: Choice[] }[] };
const TOPICS: ((r: Rng, c: Client) => Topic)[] = [
  (r) => {
    const [d1, d2] = some(r, ['Tuesday', 'Wednesday', 'Thursday', 'Friday'], 2) as [string, string];
    const t = r.pick(['9 AM', '10 AM', '2 PM', '3 PM']);
    return {
      title: 'A date has to move',
      line: `Tomorrow does not work, I am ill. I could do ${d1} or ${d2}, ${t}.`,
      subject: 'Our date tomorrow',
      slots: [
        { ask: 'The news', options: [['I am ill and cannot make it tomorrow. I am sorry.', 1, 'The most important thing first'], ['There has been a change in the schedule.', 0.3, 'Which one? They have to look for the news'], ['Something came up.', 0.2, 'Sounds like something better came up']] },
        { ask: 'What now?', options: [[`Would ${d1} or ${d2} work for you, at ${t}?`, 1, 'Two dates, and one word is enough as an answer'], ['When would it suit you?', 0.3, 'That will be five more mails'], ['I will get in touch.', 0.1, 'When?']] },
      ],
    };
  },
  (r, c) => {
    const price = r.int(8, 60) * 10;
    const n = r.int(2, 4);
    return {
      title: 'What does it cost?',
      line: `Somebody asks what it costs. ${price} ${COIN[c]}, everything included. I can start in ${n} weeks.`,
      subject: 'Your question about the price',
      slots: [
        { ask: 'The number', options: [[`It comes to ${price} ${COIN[c]}, everything included.`, 1, 'A number, and no surprise later'], ['It depends on many things.', 0.2, 'You have the number. Say it'], [`From ${price - 40} ${COIN[c]}.`, 0.1, 'And later it is more? That is how you lose people']] },
        { ask: 'When?', options: [[`I could start in ${n} weeks. Shall I keep a day free for you?`, 1, 'A date, and an easy next step'], ['Soon.', 0.2, 'Soon is not a date'], ['Tomorrow!', 0, `You were told ${n} weeks`]] },
      ],
    };
  },
  (r, c) => {
    const days = r.int(8, 25);
    const sum = r.int(12, 90) * 10;
    return {
      title: 'Somebody forgot to pay',
      line: `An invoice is ${days} days late: ${sum} ${COIN[c]}. A good customer. Friendly, please, the first time.`,
      subject: 'A little reminder',
      slots: [
        { ask: 'Say it', options: [[`The invoice over ${sum} ${COIN[c]} is still open. It was due ${days} days ago, perhaps it got lost.`, 1, 'Facts, and a door through which they can walk with their head up'], ['You have not paid!', 0.1, 'True, and the last time that they ordered'], ['I hope that you are well and have a nice week.', 0.2, 'Nice. And what do you want?']] },
        { ask: 'What should happen?', options: [['I am sending it again. Could you pay it by Friday?', 1, 'The paper, the date, done'], ['Please pay whenever you can.', 0.2, 'That will be never'], ['Otherwise I call my lawyer.', 0, 'It is the first reminder. Breathe']] },
      ],
    };
  },
  (r, c) => {
    const left = r.pick(['on Friday', 'next Tuesday', 'in ten days']);
    const what = { greg: 'the black shingles', imogen: 'the lemon cake', sheree: 'the blue board' }[c];
    return {
      title: 'Sold out',
      line: `Somebody wants ${what}. We have none left. New ones come ${left}.`,
      subject: `About ${what}`,
      slots: [
        { ask: 'The truth', options: [[`Bad news first: ${what} just ran out.`, 1, 'Said right away'], ['Unfortunately, this product is currently not available.', 0.4, 'True, but it sounds like a machine'], ['We might have one somewhere.', 0, 'You have none']] },
        { ask: 'And then?', options: [[`New ones come ${left}. Shall I put one aside with your name on it?`, 1, 'A date, and it is as good as sold'], ['Please try again later.', 0.2, 'They will try somewhere else'], ['Take another one.', 0.2, 'They wanted this one']] },
      ],
    };
  },
  (r, _c) => {
    const n = r.int(2, 6);
    return {
      title: 'A mistake on our side',
      line: `We were supposed to call somebody back ${n} days ago, and nobody did. Say sorry and offer a call today between 2 and 4.`,
      subject: 'We owe you a call',
      slots: [
        { ask: 'Own it', options: [[`We promised to call you ${n} days ago, and we did not. I am sorry.`, 1, 'One sentence, no excuse'], ['We have been extremely busy.', 0.1, 'So have they'], ['There seems to have been a misunderstanding.', 0, 'No. There was a promise']] },
        { ask: 'Make it good', options: [['Is today between 2 and 4 okay? We will call you, and this time it is in the calendar.', 1, 'Today, a time, and a little smile'], ['Feel free to call us.', 0.2, 'You owe THEM a call'], ['We will do better in the future.', 0.3, 'And today?']] },
      ],
    };
  },
  (r, c) => {
    const p = american(r);
    const code = { greg: '88 Oak Street', imogen: '3 Mill Lane', sheree: 'the blue hut at the beach' }[c];
    const t = r.pick(['8:30', '9:00', '10:15', '14:00']);
    const d = r.pick(['Monday', 'Tuesday', 'Wednesday', 'Thursday']);
    return {
      title: 'Yes, it is on',
      line: `Please confirm: ${d}, ${t}, ${code}. They should bring ${{ greg: 'the plan of the house', imogen: 'their appetite', sheree: 'a towel and sunscreen' }[c]}. The other person is called ${p.name}.`,
      subject: `${d}, ${t}`,
      slots: [
        { ask: 'Confirm it', options: [[`It is all set: ${d}, ${t}, ${code}.`, 1, 'Day, time, place. They can put it straight into the calendar'], ['Your appointment is confirmed.', 0.3, 'Which one, when, where?'], [`${d} works.`, 0.4, 'At what time? And where?']] },
        { ask: 'What to bring?', options: [[`Please bring ${{ greg: 'the plan of the house', imogen: 'a big appetite', sheree: 'a towel and sunscreen' }[c]}, that is all.`, 1, 'They will be glad that somebody told them'], ['Please come prepared.', 0.2, 'For what?'], ['You do not need anything.', 0, 'They do. It was in your instructions']] },
      ],
    };
  },
];
const reply = (r: Rng, level: 1 | 2 | 3): WriteJob => {
  const c = r.pick(CLIENTS);
  const p = american(r);
  const t = r.pick(TOPICS)(r, c);
  return {
    kind: 'write',
    id: 'va-f',
    title: t.title,
    who: WHO[c],
    brief: `${t.line} ${{ greg: 'Write it like me: short. G.', imogen: 'And please make it sound like me: warm.', sheree: 'Make it sound like me, will you? Not like a bank.' }[c]}`,
    minutes: 4 + (level > 1 ? 1 : 0),
    learn: 'va-voice',
    medium: 'mail',
    to: p.name,
    subject: t.subject,
    slots: [{ ask: 'The first line', options: HEY[c](p.first) }, ...t.slots, { ask: 'The last line', options: BYE[c] }],
    after: { greg: 'Sounds like me on a good day. G.', imogen: 'I would have written it exactly like that, only with more typos!', sheree: 'Ha! My mum thought that I wrote it.' }[c],
  };
};

/* -------------------------------------------------------------- receipts */

const BOUGHT: [paper: string, bank: string][] = [
  ['Fuel', 'QUIKFUEL 0088'],
  ['Hotel, one night', 'STATION HOUSE INN'],
  ['Paint and brushes', 'COLOR CORNER'],
  ['Office paper', 'PAPERLAND ONLINE'],
  ['Lunch with a customer', 'MAMA JO DINER'],
  ['Printer ink', 'INKWORLD COM'],
  ['Parking', 'CITY PARK 12'],
  ['Phone bill', 'NORTHTEL MOBILE'],
  ['Flour, 10 bags', 'MILL AND SONS'],
  ['New lamp', 'BRIGHT IDEAS LTD'],
];
const ODD: [bank: string, reason: number][] = [
  ['TOYLAND', 2],
  ['STREAMFLIX', 2],
  ['CLOUD STORAGE MONTHLY', 1],
  ['AIR WESTERN BAG', 1],
  ['TAXI 4-11', 1],
];
const receipts = (r: Rng, level: 1 | 2 | 3): MatchJob => {
  const reasons = ['Paid in cash', 'Receipt is missing, ask for a copy', 'Looks private, ask'];
  const c = r.pick(CLIENTS);
  const n = 3 + level;
  const things = some(r, BOUGHT, n + 1);
  const cash = things.pop()!;
  const cents = () => r.int(9, 240) + r.pick([0, 0.2, 0.5, 0.75, 0.99]);
  const sums = new Set<number>();
  while (sums.size < n + 3) sums.add(round2(cents()));
  const list = [...sums];
  // The bigger the pile, the more it needs somebody who looks at the amounts, not only at the names.
  const odd = some(r, ODD, level > 1 ? 2 : 1);
  const left: MatchJob['left']['rows'] = things.map((t, i) => [`l${i}`, t[0], money(list[i]!)]);
  left.push(['cash', `${cash[0]}, cash`, money(list[n]!)]);
  const right: MatchJob['right']['rows'] = things.map((t, i) => [`r${i}`, t[1], money(list[i]!)]);
  odd.forEach((o, i) => right.push([`o${i}`, o[0], money(list[n + 1 + i]!)]));
  const total = round2(list.slice(0, n + 1).reduce((a, x) => a + x, 0) + odd.reduce((a, o, i) => a + (o[1] === 1 ? list[n + 1 + i]! : 0), 0));
  return {
    kind: 'match',
    id: 'va-f',
    title: `${left.length} receipts, one statement`,
    who: WHO[c],
    brief: r.pick(['Everything out of my bag. Compare it with the card, please, before the bookkeeper sees it.', 'End of the month! Can you find out what belongs together, and what is missing?', 'I am sure that something is not right here. I just do not know what.']),
    minutes: 6 + level * 2,
    learn: 'va-receipts',
    left: { title: 'Receipts', rows: r.shuffle(left) },
    right: { title: 'Card statement', rows: r.shuffle(right) },
    pairs: things.map((_, i) => [`l${i}`, `r${i}`]),
    reasons,
    rest: { cash: reasons[0]!, ...Object.fromEntries(odd.map((o, i) => [`o${i}`, reasons[o[1]]!])) },
    ...(level > 1 ? { end: { q: 'What did the business spend altogether? Card and cash, without the private things.', is: total, hint: 'All receipts, plus the card lines whose receipt is only missing.', why: `Everything except the private lines: ${money(total)}` } } : {}),
    after: r.pick(['So that is where it went.', 'The bookkeeper sent you a heart. I have known her for ten years, and I never got a heart.', 'My bag weighs a kilo less.']),
  };
};

/* ---------------------------------------------------------- order sheets */

const GOODS: Record<Client, [string, number][]> = {
  greg: [['Shingles, box', 29.5], ['Gutter, 3 m', 18], ['Nails, box', 7.25], ['Paint, 5 l', 42]],
  imogen: [['Lemon cake', 18], ['Carrot cake', 16], ['Brown bread', 3.5], ['Scones, 6', 7.2]],
  sheree: [['Lesson', 79], ['Board for a day', 45], ['Leash', 34.5], ['Wax', 6.5]],
};
const sheet = (r: Rng, level: 1 | 2 | 3): SheetJob => {
  const c = r.pick(CLIENTS);
  const goods = some(r, GOODS[c], 3);
  const n = 4 + level;
  const rows: (string | number)[][] = [];
  const names = new Set<string>();
  while (names.size < n) names.add(american(r).last);
  [...names].forEach((name, i) => {
    const g = i < 3 ? goods[i]! : r.pick(goods);
    rows.push([name, g[0], r.int(1, 9), g[1], '', r.next() < 0.5 ? 'yes' : 'no']);
  });
  if (!rows.some((x) => x[5] === 'no')) rows[1]![5] = 'no';
  if (!rows.some((x) => x[5] === 'yes')) rows[2]![5] = 'yes';
  const last = n + 1;
  const end = n + 3;
  const totals = rows.map((x) => round2(Number(x[2]) * Number(x[3])));
  const all = round2(totals.reduce((a, x) => a + x, 0));
  const open = round2(totals.reduce((a, x, i) => a + (rows[i]![5] === 'no' ? x : 0), 0));
  const top = goods[0]!;
  const pieces = rows.reduce((a, x) => a + (x[1] === top[0] ? Number(x[2]) : 0), 0);
  const goals: SheetJob['goals'] = [
    { text: 'Fill column E: pieces times price', hint: `E2 is =C2*D2. Copy it down to E${last}.`, done: (s) => totals.every((t, i) => near(s, `E${i + 2}`, t)) && isFormula(s, 'E2'), solve: [['set', 'E2', '=C2*D2'], ['fill', 'E2', `E${last}`]] },
    { text: `In E${end}: everything together`, hint: `=SUM(E2:E${last})`, done: (s) => near(s, `E${end}`, all) && isFormula(s, `E${end}`), solve: [['set', `E${end}`, `=SUM(E2:E${last})`]] },
  ];
  if (level > 1) goals.push({ text: `In C${end}: how many times "${top[0]}"?`, hint: `=SUMIF(B2:B${last},"${top[0]}",C2:C${last})`, done: (s) => near(s, `C${end}`, pieces) && isFormula(s, `C${end}`), solve: [['set', `C${end}`, `=SUMIF(B2:B${last},"${top[0]}",C2:C${last})`]] });
  if (level > 2) goals.push({ text: `In E${end + 1}: how much of it is not paid yet?`, hint: `=SUMIF(F2:F${last},"no",E2:E${last})`, done: (s) => near(s, `E${end + 1}`, open) && isFormula(s, `E${end + 1}`), solve: [['set', `E${end + 1}`, `=SUMIF(F2:F${last},"no",E2:E${last})`]] });
  return {
    kind: 'sheet',
    id: 'va-f',
    title: `${n} orders for ${r.pick(['Monday', 'Thursday', 'Friday', 'Saturday'])}`,
    who: WHO[c],
    brief: r.pick(['What do I need, and what does it bring? My head is full, so let the sheet do it.', 'Can you make this add up, please? I got three different numbers.', 'Orders came in all night. Quick overview, please.']),
    minutes: 7 + level * 2,
    learn: 'sheet-count',
    name: `Orders, ${NAME[c]}`,
    cols: ['Name', 'What', 'Pieces', 'Price each', 'Total', 'Paid?'],
    rows,
    money: 'DE',
    tools: ['fill', 'sort'],
    goals,
    after: r.pick(['One look and I know it. Lovely.', 'And you did that while I was looking for my glasses.', 'Those are good numbers. I will sleep well.']),
  };
};

/* ------------------------------------------------------------ last check */

const proofread = (r: Rng, level: 1 | 2 | 3): HuntJob => {
  const c = r.pick(CLIENTS);
  const p = american(r);
  const day = r.pick(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  const date = r.int(3, 26);
  const month = r.pick(['March', 'April', 'May', 'September', 'October']);
  const [h1, price, people] = [r.int(8, 15), r.int(12, 95) * 5, r.int(4, 40)];
  const street = `${r.int(11, 98)} ${r.pick(STREETS)}`;
  const phone = `555 01${digits(r, 2)}`;
  const swap = (s: string) => (s[0] === s[1] ? `${s[0]}${(Number(s[1]) + 1) % 10}` : `${s[1]}${s[0]}`);
  const what = { greg: 'your new roof', imogen: 'your cake tasting', sheree: 'your surf day' }[c];
  const facts: [label: string, right: string, line: (v: string) => string, wrong: string, why: string][] = [
    ['Date', `${day}, ${date} ${month}`, (v) => `We see each other on ${v}.`, `${day}, ${date + (r.next() < 0.5 ? 1 : 10)} ${month}`, `It is the ${date} of ${month}.`],
    ['Time', `${h1}:00`, (v) => `We start at ${v}.`, `${h1 + r.pick([1, 2])}:00`, `${h1}:00. Somebody would be standing there too late.`],
    ['Address', street, (v) => `The address is ${v}.`, `${swap(street.slice(0, 2))}${street.slice(2)}`, `Number ${street.slice(0, 2)}. Two digits swapped, and you ring at the wrong house.`],
    ['Price', `${price} ${COIN[c]}`, (v) => `It costs ${v}, everything included.`, `${price + r.pick([10, 50, 100])} ${COIN[c]}`, `${price} was agreed.`],
    ['People', `${people}`, (v) => `We plan for ${v} people.`, `${people + r.pick([1, 10])}`, `${people} people.`],
    ['Phone', phone, (v) => `If something comes up, call ${v}.`, `${phone.slice(0, -2)}${swap(phone.slice(-2))}`, `The number ends with ${phone.slice(-2)}.`],
  ];
  const bad = new Set(some(r, facts.map((_, i) => i), 1 + level));
  const wrongName = level > 1 && r.next() < 0.5;
  const lines = [`Hello ${wrongName ? american(r).first + 'a' : p.first},`, `here is everything about ${what} on one page.`, ...facts.map((f, i) => f[2](bad.has(i) ? f[3] : f[1])), SIGN[c]];
  const wrong = [...bad].map((i) => ({ at: i + 2, why: facts[i]![4] }));
  if (wrongName) wrong.push({ at: 0, why: `The customer is called ${p.name}. The name is the first thing that people see.` });
  return {
    kind: 'hunt',
    id: 'va-f',
    title: `Before it goes to ${p.name}`,
    who: WHO[c],
    brief: r.pick(['I wrote this in a hurry. Would you compare it with my notes before it goes out?', 'Four eyes see more than two, and mine are tired. Check it, please.', 'I have a bad feeling about the numbers in there.']),
    minutes: 4 + level,
    learn: 'va-voice',
    ask: `Mark every line that does not fit the notes. There ${wrong.length === 1 ? 'is one' : `are ${wrong.length}`}.`,
    source: { look: 'note', head: `Notes: ${p.name}`, rows: facts.map((f) => [f[0], f[1]]) },
    lines,
    wrong: wrong.sort((a, b) => a.at - b.at),
    after: r.pick(['Good eyes. That would have been embarrassing.', 'What would I do without you? Drive to the wrong house.', 'Sent. The right version.']),
  };
};

export const families: Family[] = [
  { id: 'va-f-inbox', name: 'A full inbox', line: 'What burns, what waits, what is a trick?', make: inbox },
  { id: 'va-f-reply', name: 'In somebody else\'s voice', line: 'Answer as Greg, Imogen or Sheree', make: reply },
  { id: 'va-f-cal', name: 'Dates and zones', line: 'Find times that work on two continents', make: plan },
  { id: 'va-f-zones', name: 'What time is it there?', line: 'Convert it before somebody wakes up', make: zones },
  { id: 'va-f-cards', name: 'A stack of cards', line: 'Into the contacts, without guessing', make: cards },
  { id: 'va-f-check', name: 'The last look', line: 'Find what is wrong before it goes out', make: proofread },
  { id: 'va-f-receipts', name: 'A bag of receipts', line: 'Paper against card', from: 2, make: receipts },
  { id: 'va-f-sheet', name: 'Orders in a sheet', line: 'Totals, counts, who still has to pay', from: 2, make: sheet },
];
