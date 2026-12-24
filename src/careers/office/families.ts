import type { Rng } from '../../game/engine/rng';
import { freeSlots } from '../../work/score';
import { isFormula, near, textAt } from '../../work/sheet';
import type { CalendarJob, Choice, EncodeJob, HuntJob, InboxJob, SheetJob, WriteJob } from '../../work/types';
import { SHOPS, digits, filipino, money, some } from '../shared/names';
import type { Family } from '../types';

const h = (x: number) => x * 60;
const pad = (n: number, w = 2) => String(n).padStart(w, '0');
const HOUSES = ['Visayas Household', 'Go Household', 'Uy Trading', 'Sugbo Paper', 'Panay Mart', 'Davao Home Center', 'Bicol Basics', 'Laguna Living', 'Islas General Store', 'Samar Supply', 'Aklan Wholesale', 'Tarlac Trading'];
const ITEMS: [code: string, name: string][] = [['PL-105', 'Pail, 12 l'], ['PL-106', 'Pail, 12 l, new'], ['PL-150', 'Pail, 20 l'], ['DP-020', 'Dipper'], ['DP-022', 'Dipper, long'], ['BS-300', 'Basin'], ['BS-330', 'Basin, large'], ['CN-410', 'Canister'], ['LD-105', 'Lid, 12 l'], ['HD-501', 'Handle']];
const COLOURS = ['blue', 'green', 'red', 'white'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const mobile = (r: Rng) => `09${pad(r.pick([5, 6, 15, 16, 17, 18, 19, 27, 35, 39, 45, 77, 95, 98, 99]))} 555 ${pad(r.int(100, 199), 4)}`;
/** Two neighbouring digits change places, somewhere at the end. */
const swap = (s: string): string => {
  const at = [...s].map((_, i) => i).filter((i) => i > 0 && /\d/.test(s[i]!) && /\d/.test(s[i - 1]!) && s[i] !== s[i - 1]);
  const i = at.at(-1);
  return i === undefined ? s : s.slice(0, i - 1) + s[i] + s[i - 1] + s.slice(i + 1);
};
const boss = (r: Rng) => r.pick(['luz', 'luz', 'ernesto', 'boyet'] as const);

/* ------------------------------------------------------- handwritten orders */

const orders = (r: Rng, level: 1 | 2 | 3): EncodeJob => {
  const n = 2 + level;
  const who = some(r, HOUSES, n);
  const broken = level > 1 ? r.int(0, n - 1) : -1;
  const records: EncodeJob['records'] = who.map((name, i) => {
    const item = r.pick(ITEMS);
    const pieces = r.int(2, 90) * 10;
    const colour = r.pick(COLOURS);
    const m = r.int(1, 12);
    const d = r.int(1, 28);
    const hurt = i === broken ? r.pick(['pieces', 'code'] as const) : null;
    const tricky = level > 1 && item[0].includes('0') && r.next() < 0.5;
    return {
      paper: {
        look: 'form',
        head: 'Order',
        sub: 'E. Timbol, on tour',
        rows: [
          ['Customer', name],
          ['Item', hurt === 'code' ? `${item[0].slice(0, 3)}###` : tricky ? item[0].replace('0', 'O') : item[0]],
          ['Pieces', hurt === 'pieces' ? `#${String(pieces).slice(1)}` : String(pieces)],
          ['Colour', colour],
          ['Deliver', `${d} ${MONTHS[m - 1]} 2026`],
        ],
        hand: r.pick([['good fish there'], ['call before noon'], ['his dog bites'], [] as string[], hurt ? ['(rain, sorry)'] : ['thank you!']]),
      },
      is: { customer: name, code: hurt === 'code' ? '?' : item[0], pieces: hurt === 'pieces' ? '?' : String(pieces), colour, date: `2026-${pad(m)}-${pad(d)}` },
    };
  });
  return {
    kind: 'encode',
    id: 'of-f',
    title: `${n} orders from the tour`,
    who: 'ernesto',
    brief: r.pick(['Fresh from my knee, written in the car. Please do not laugh.', 'New orders! Type them in, and mark what you cannot read. Better ask than guess.', 'The road was bumpy. You will see it.']),
    minutes: 6 + level * 2,
    learn: 'of-read',
    form: [
      { id: 'customer', label: 'Customer' },
      { id: 'code', label: 'Item code' },
      { id: 'pieces', label: 'Pieces', type: 'number' },
      { id: 'colour', label: 'Colour', type: 'pick', options: COLOURS },
      { id: 'date', label: 'Deliver on, YYYY-MM-DD' },
    ],
    records,
    rules: ['Codes: two letters, a dash, three digits. No letter O in them', 'Dates: 2026-03-14', 'Not readable: mark it'],
    after: r.pick(['Not one mistake! I could kiss you. I will not.', 'Storage has said: finally somebody who can read me.', 'And I could not even read the second one myself.']),
  };
};

/* --------------------------------------------------------- by ear */

const SAY = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const aloud = (s: string) => [...s.replace(/\D/g, '')].map((d) => SAY[Number(d)]).join(' ');
const spoken = (s: string) => s.split(' ').map(aloud).join(', ');
const voices = (r: Rng, level: 1 | 2 | 3): EncodeJob => {
  const n = 1 + level;
  const lost = level > 1 ? r.int(0, n - 1) : -1;
  const records: EncodeJob['records'] = Array.from({ length: n }, (_, i) => {
    const p = filipino(r);
    const no = pad(r.int(380, 990), 5);
    const tel = mobile(r);
    const hurt = i === lost;
    return {
      voice: [
        `${r.pick(['Next one', 'Okay', 'Write down'])}: ${p.last}. ${[...p.last.toUpperCase()].join(', ')}.`,
        `First name ${p.first}. ${[...p.first.toUpperCase()].join(', ')}.`,
        hurt ? `Number ${aloud(no.slice(0, 3))} ... (a truck goes by)` : `Number ${aloud(no)}.`,
        `Mobile: ${spoken(tel)}.`,
      ],
      is: { last: p.last, first: p.first, no: hurt ? '?' : no, mobile: tel },
    };
  });
  return {
    kind: 'encode',
    id: 'of-f',
    title: `${n} ${n === 1 ? 'person' : 'people'} over the phone`,
    who: boss(r),
    brief: r.pick(['The foreman reads out new people. He is standing next to the road, so listen closely.', 'New names for the list. You can hear it as often as you like.', 'Pencil up! He never says anything twice. You can.']),
    minutes: 4 + level * 2,
    learn: 'of-format',
    form: [
      { id: 'last', label: 'Last name' },
      { id: 'first', label: 'First name' },
      { id: 'no', label: 'Employee number' },
      { id: 'mobile', label: 'Mobile' },
    ],
    records,
    rules: ['Numbers with their zeros at the front', 'Mobile like this: 0917 555 0142', 'Did not hear it: mark it'],
    after: r.pick(['All of them have the right name on the first payslip. That is rarer than you think.', 'You have ears like a bat. That is a compliment.', 'Even the zeros. I am proud of the zeros.']),
  };
};

/* --------------------------------------------------- paper against screen */

const compare = (r: Rng, level: 1 | 2 | 3): HuntJob => {
  const n = 4 + level;
  const rows = some(r, HOUSES, n).map((name) => [name, r.pick(ITEMS)[0], String(r.int(12, 98) * 10 + r.int(1, 9)), mobile(r)]);
  const bad = 1 + level;
  const spots = new Set<string>();
  while (spots.size < bad) spots.add(`${r.int(0, n - 1)}-${r.int(1, 3)}`);
  const typed = rows.map((x) => [...x]);
  const wrong: HuntJob['wrong'] = [];
  for (const s of spots) {
    const [i, c] = s.split('-').map(Number) as [number, number];
    const was = rows[i]![c]!;
    const other = ITEMS.map((x) => x[0]).filter((x) => x !== was);
    let now = c === 1 ? (other.find((x) => x.slice(0, 2) === was.slice(0, 2)) ?? r.pick(other)) : swap(was);
    if (now === was) now = c === 2 ? `${was}0` : `${was.slice(0, -1)}${(Number(was.at(-1)) + 1) % 10}`;
    typed[i]![c] = now;
    wrong.push({ at: [i, c], why: `${was} on the paper, ${now} on the screen.` });
  }
  return {
    kind: 'hunt',
    id: 'of-f',
    title: `${n} lines, ${bad} mistakes`,
    who: boss(r),
    brief: r.pick(['Somebody typed this with one eye on the clock. Compare it with the paper.', 'Before it goes to the storage: four eyes, please. I have two, you have two.', 'A total does not fit. It has to be somewhere in here.']),
    minutes: 4 + level,
    learn: 'of-check',
    ask: `Tap the ${bad} cells that do not agree with the paper.`,
    source: { look: 'form', head: 'List on paper', table: { head: ['Customer', 'Code', 'Pcs', 'Mobile'], rows } },
    table: { head: ['Customer', 'Code', 'Pcs', 'Mobile'], rows: typed },
    wrong: wrong.sort((a, b) => (a.at as number[])[0]! - (b.at as number[])[0]!),
    after: r.pick(['Found before Boyet drove off. That is a full tank saved.', 'Clean. You may sign it.', 'The swapped digits. Always the swapped digits.']),
  };
};

/* ------------------------------------------------------------- filing */

const drawer = (name: string) => {
  const c = name.replace(/^The /, '')[0]!.toUpperCase();
  return c <= 'F' ? 'A to F' : c <= 'M' ? 'G to M' : c <= 'S' ? 'N to S' : 'T to Z';
};
const filing = (r: Rng, level: 1 | 2 | 3): InboxJob => {
  const acts = ['A to F', 'G to M', 'N to S', 'T to Z', 'Locked cabinet', 'Safe'];
  const names = some(r, [...HOUSES, ...SHOPS, 'The Handle Company', 'The Blue Dipper', 'Dela Cruz Hardware', 'Zamora Plastics', 'Mindoro Pails'], 4 + level);
  const mails: InboxJob['mails'] = names.map((n) => ({
    from: r.pick(['Customer', 'Supplier']),
    subject: n,
    body: r.pick([`Invoice ${r.int(4000, 9000)}.`, 'New price list, signed.', 'Letter about the delivery times.', `Delivery receipt ${r.int(4000, 9000)}.`, 'New address.']),
    act: drawer(n),
    why: n.startsWith('The ') ? `"The" does not count: ${n[4]}.` : `It begins with ${n[0]}.`,
  }));
  const p = filipino(r);
  mails.push({ from: 'Employee', subject: p.name, body: r.pick(['Medical certificate, 3 days.', 'Signed contract.', 'Warning, 2 March.', 'New bank account for the salary.']), act: 'Locked cabinet', why: 'Everything about employees is locked away.', fatal: ['A to F', 'G to M', 'N to S', 'T to Z'] });
  if (level > 1) mails.push({ from: r.pick(['City hall', 'Notary', 'Bank']), subject: r.pick(["Mayor's permit, original", 'Title of the lot, original', 'Loan contract, original']), body: 'With seal and signature.', act: 'Safe', why: 'An original that cannot be replaced.' });
  return {
    kind: 'inbox',
    id: 'of-f',
    title: `${mails.length} papers for the cabinet`,
    who: 'luz',
    brief: r.pick(['The pile is growing again. Every paper into its drawer.', 'If I look for something tomorrow, I want to find it in half a minute.', 'Boyet has "filed" it. On the floor. Would you, please?']),
    minutes: 4 + level,
    learn: 'of-file',
    rules: ['By name: A to F, G to M, N to S, T to Z', '"The" does not count', 'Everything about employees: locked cabinet', 'Our own originals: safe'],
    acts,
    mails: r.shuffle(mails),
    after: r.pick(['The floor is a floor again.', 'I have tested it: 11 seconds.', 'My mother would have hired you on the spot. She was stricter than I am.']),
  };
};

/* -------------------------------------------------------------- rooms */

const GROUPS: [title: string, note: string, from: number, to: number][] = [
  ['Drivers', 'They are only in the building until 9:30.', 8, 9.5],
  ['Sales team', 'They have customers until 10.', 10, 17],
  ['Interview, new helper', 'She can only come in the afternoon, after 1 PM.', 13, 17],
  ['Insurance man', 'He has to catch his bus at 3 PM.', 8, 15],
  ['Union talk', 'Shift change is at 2 PM, they want to be done by then.', 8, 14],
  ['Bank', 'They come between 10 and 3.', 10, 15],
  ['Catalogue photos', 'Needs morning light, so it has to be over by noon.', 8, 12],
];
const rooms = (r: Rng, level: 1 | 2 | 3): CalendarJob => {
  const days = ['Mon', 'Tue', 'Wed'];
  for (let tries = 0; ; tries++) {
    const busy: CalendarJob['busy'] = [];
    days.forEach((_, day) => {
      let at = h(8) + r.int(0, 3) * 30;
      for (let i = 0; i < 1 + level; i++) {
        const len = r.int(2, 5) * 30;
        if (at + len > h(17)) break;
        busy.push({ day, at, len, title: r.pick(['Training', 'Management', 'Sales', 'Storage', 'Accounting', 'First aid course', 'Supplier']) });
        at += len + r.int(1, 4) * 30;
      }
    });
    const asks: CalendarJob['asks'] = some(r, GROUPS, 1 + level).map(([title, note, from, to]) => {
      const len = r.pick([60, 60, 90]);
      const limit = r.next() < 0.5 ? { firstDay: 1 } : { lastDay: 1 };
      return { title, len, note: `${note} ${'firstDay' in limit ? 'Not before Tuesday.' : 'On Tuesday at the latest.'}`, zones: [{ who: title, city: 'Manila', shift: 0, from: h(from), to: h(to) }], ...limit };
    });
    const job: CalendarJob = {
      kind: 'calendar',
      id: 'of-f',
      title: `Room 2, ${asks.length} requests`,
      who: 'luz',
      brief: r.pick(['Everybody wants the room with the good chairs. Find a place for each of them.', 'Room 2 again. If there is a fight, I was at lunch.', 'Please put these into the room calendar. And read what they have written.']),
      minutes: 5 + level * 2,
      learn: 'of-event',
      days,
      from: h(8),
      to: h(17),
      busy,
      asks,
      after: r.pick(['No fight today. I am almost disappointed.', 'And nobody has to stand in the corridor.', 'You have found a hole on Tuesday? There ARE no holes on Tuesday!']),
    };
    const placed: { slot: ReturnType<typeof freeSlots>[number]; len: number; title: string }[] = [];
    const fits = asks.every((a, k) => {
      const free = freeSlots(job, k, placed);
      if (free.length < 2 || free.length > 24) return false;
      placed.push({ slot: free[0]!, len: a.len, title: a.title });
      return true;
    });
    if (fits || tries > 400) return job;
  }
};

/* ------------------------------------------------------------- writing */

type Note = { title: string; brief: string; to: string; subject?: string; medium: WriteJob['medium']; learn: string; slots: { ask: string; options: Choice[] }[] };
const NOTES: ((r: Rng) => Note)[] = [
  (r) => {
    const p = filipino(r);
    const at = `${r.int(9, 11)}:${r.pick(['05', '20', '40', '55'])}`;
    const tel = mobile(r);
    const until = r.pick(['3 PM', '4 PM', '5 PM']);
    const house = r.pick(HOUSES);
    return {
      title: `A message from ${p.name}`,
      brief: `${p.name} from ${house} has called at ${at}, for Sir Ernesto. ${p.she ? 'She' : 'He'} wants to know the price for ${r.int(2, 9) * 100} basins, today until ${until}. The number is ${tel}. Write it down for him.`,
      to: 'Sir Ernesto',
      medium: 'note',
      learn: 'of-phone',
      slots: [
        { ask: 'Who and when', options: [[`${p.name}, ${house}, called at ${at}`, 1, 'Name, company, time'], [`${p.first} called`, 0.3, `He knows four people called ${p.first}`], ['Somebody wants something', 0, 'Always']] },
        { ask: 'What for', options: [['Wants a price for basins, the amount is in your mail', 1, 'He can calculate before he calls'], ['It is about basins', 0.4, 'What about them?'], ['Sounded important', 0.1, 'Everybody does']] },
        { ask: 'What now', options: [[`Please call back today before ${until}: ${tel}`, 1, 'Date, time, number'], ['Please call back', 0.4, 'When, and which number?'], ['Will call again some time', 0, 'That is not what was said']] },
      ],
    };
  },
  (r) => {
    const what = r.pick(['The water', 'The power', 'The internet']);
    const day = r.pick(['Tuesday', 'Wednesday', 'Thursday']);
    const from = r.int(9, 13);
    const len = r.int(1, 3);
    const time = `${from}:00 to ${from + len}:00`;
    return {
      title: `${what} will be off`,
      brief: `${what} is turned off on ${day}, ${time}, because of repairs on the 2nd floor. Write it for the notice board. In five lines, not in fifty.`,
      to: 'Everybody',
      subject: `${what}, ${day}`,
      medium: 'note',
      learn: 'of-memo',
      slots: [
        { ask: 'What and when', options: [[`${what} is off on ${day}, ${time}.`, 1, 'They know it after one line'], ['There will be certain limitations this week.', 0.1, 'Which ones? When?'], [`${what} is off on ${day}.`, 0.5, 'The whole day?']] },
        { ask: 'Why', options: [['Something is being repaired on the 2nd floor.', 1, 'Short, and nobody has to ask'], ['For reasons that we cannot explain here.', 0.1, 'Now everybody has a theory'], ['Because of old pipes, a leak from 2019, and a long story.', 0.4, 'We love stories. Not on the notice board']] },
        { ask: 'What to do', options: [[{ 'The water': 'Fill a pail before. We have some.', 'The power': 'Save your work before, and pull the plugs.', 'The internet': 'Download what you need before.' }[what]!, 1, 'One thing that everybody can do'], ['Please prepare for it.', 0.3, 'How?'], ['Bad luck.', 0, 'True, and useless']] },
        { ask: 'Questions', options: [['Questions: Alex, extension 10. Thank you!', 1, 'A name and a number'], ['Please do not ask questions.', 0, 'They will. Loudly'], ['The management', 0.3, 'Who is that?']] },
      ],
    };
  },
  (r) => {
    const p = filipino(r);
    const no = r.int(4100, 4900);
    const days = r.int(2, 6);
    const day = r.pick(['Thursday', 'Friday', 'Monday']);
    return {
      title: `Delivery ${no} is late`,
      brief: `Delivery ${no} to ${p.name} will be ${days} days late, because the ship had to wait. It comes on ${day}, for sure. We pay the transport. Tell ${p.she ? 'her' : 'him'} before ${p.she ? 'she' : 'he'} asks.`,
      to: p.name,
      subject: `Delivery ${no} comes on ${day}`,
      medium: 'mail',
      learn: 'of-letter',
      slots: [
        { ask: 'The news', options: [[`Dear ${p.she ? 'Ms.' : 'Mr.'} ${p.last}, your delivery ${no} will arrive on ${day}, ${days} days later than planned.`, 1, 'What, when, how much later. In one sentence'], [`Dear ${p.she ? 'Ms.' : 'Mr.'} ${p.last}, unfortunately there have been some difficulties.`, 0.3, 'Now comes the heartbeat. Say it'], ['Dear customer, delivery times may vary.', 0, 'So may customers']] },
        { ask: 'The reason', options: [['The ship had to wait because of the weather. I am sorry about that.', 1, 'One reason, one sorry'], ['It is not our fault.', 0.1, 'Maybe. But it is your delivery'], ['We are very, very, very sorry!!!', 0.3, 'One is enough, if it is meant']] },
        { ask: 'What you do', options: [['We pay the transport this time. Boyet will call you one hour before he arrives.', 1, 'Something that can be felt'], ['We hope for your understanding.', 0.4, 'Everybody hopes for that'], ['Next time please order earlier.', 0, 'Now it was the customer?']] },
        { ask: 'The end', options: [['If that is too late for you, call me: 0917 555 0110. Alex, Tabo and Timba', 1, 'A way out, a number, a name'], ['Best regards', 0.4, 'And if it is too late?'], ['Please do not call us.', 0, 'Then they come in person']] },
      ],
    };
  },
  (r) => {
    const p = filipino(r);
    const day = r.pick(['Monday', 'Tuesday', 'Wednesday', 'Thursday']);
    const t = `${r.int(9, 11)}:${r.pick(['00', '30'])}`;
    return {
      title: `${p.first} starts on ${day}`,
      brief: `${p.name} starts on ${day} in the storage. ${p.she ? 'She' : 'He'} should be here at ${t}, ask for me, and bring two IDs, a photo, and the numbers of SSS, PhilHealth and Pag-IBIG. Write ${p.she ? 'her' : 'him'} a mail. First days are scary, so be nice.`,
      to: p.name,
      subject: `Your first day: ${day}, ${t}`,
      medium: 'mail',
      learn: 'of-hr',
      slots: [
        { ask: 'Begin', options: [[`Hello ${p.first}, welcome to Tabo and Timba! We are glad that you are coming.`, 1, 'Now it is a bit less scary'], ['Dear applicant,', 0.1, `${p.first} is not an applicant any more`], [`${p.last}, ${p.first}: start of work.`, 0, 'That sounds like a trial']] },
        { ask: 'When and where', options: [[`Please come on ${day} at ${t} to 14 Rizal Avenue, and ask for Ma'am Luz at the entrance.`, 1, 'Day, time, place, person'], [`We start on ${day}.`, 0.3, 'At 5 in the morning? At noon?'], ['You will find us.', 0.1, 'Perhaps by Friday']] },
        { ask: 'What to bring', options: [['Please bring: two IDs, a photo, and your numbers for SSS, PhilHealth and Pag-IBIG.', 1, 'A list that can be ticked off'], ['Please bring all your documents.', 0.3, 'The birth certificate of the grandfather as well?'], ['You do not need anything.', 0, 'You were told something else']] },
        { ask: 'The end', options: [['If one of them is missing, come anyway, we will sort it out. See you soon! Alex', 1, 'Nobody stays at home because of a photo'], ['Incomplete documents will not be accepted.', 0.1, 'And now nobody has slept all weekend'], ['Good luck.', 0.4, 'Does one need it?']] },
      ],
    };
  },
];
const writing = (r: Rng, level: 1 | 2 | 3): WriteJob => {
  const n = r.pick(NOTES)(r);
  return {
    kind: 'write',
    id: 'of-f',
    title: n.title.slice(0, 48),
    who: 'luz',
    brief: n.brief,
    minutes: 4 + (level > 1 ? 1 : 0),
    learn: n.learn,
    medium: n.medium,
    to: n.to,
    subject: n.subject,
    slots: n.slots,
    after: r.pick(['Nobody has called back with a question. Nobody!', 'I would only have changed one comma. And then I left it.', 'Clear, short, kind. Print it out and hang it up as a sample.']),
  };
};

/* ------------------------------------------------------------ supplies */

const THINGS: [name: string, most: number][] = [['Paper A4', 6], ['Folders', 12], ['Pens', 9], ['Tape', 4], ['Toner', 2], ['Staples', 5], ['Envelopes', 40], ['Coffee, bags', 3], ['Toilet paper', 24], ['Batteries', 4], ['Garbage bags', 15]];
const stock = (r: Rng, level: 1 | 2 | 3): SheetJob => {
  const n = 4 + level;
  const things = some(r, THINGS, n);
  const rows = things.map(([name, most]) => {
    const week = r.int(1, most);
    const wait = r.int(1, 3);
    const at = week * (wait + 1);
    const low = r.next() < 0.45;
    return [name, low ? r.int(Math.max(1, at - week), at) : at + r.int(1, week * 4 + 2), week, wait] as [string, number, number, number];
  });
  // At least one that is exactly at the line, that is where people go wrong.
  rows[0]![1] = rows[0]![2] * (rows[0]![3] + 1);
  rows[1]![1] = rows[1]![2] * (rows[1]![3] + 1) + 3;
  const last = n + 1;
  const end = n + 3;
  const at = rows.map((x) => x[2] * (x[3] + 1));
  const low = rows.map((x, i) => x[1] <= at[i]!);
  const goals: SheetJob['goals'] = [
    { text: 'In E2: at how many we have to order. What we use until it arrives, plus one week', hint: 'A week times (weeks + 1): =C2*(D2+1)', done: (s) => near(s, 'E2', at[0]!) && isFormula(s, 'E2'), solve: [['set', 'E2', '=C2*(D2+1)']] },
    { text: 'The same for all of them', hint: `Copy E2 down to E${last}.`, done: (s) => at.every((x, i) => near(s, `E${i + 2}`, x)), solve: [['fill', 'E2', `E${last}`]] },
    { text: 'Column F: "order" if there is as much as in E or less, otherwise "fine"', hint: '=IF(B2<=E2,"order","fine"), then copy it down.', done: (s) => low.every((l, i) => textAt(s, `F${i + 2}`).toLowerCase() === (l ? 'order' : 'fine')) && isFormula(s, 'F2', /IF/i), solve: [['set', 'F2', '=IF(B2<=E2,"order","fine")'], ['fill', 'F2', `F${last}`]] },
  ];
  if (level > 1) goals.push({ text: `In F${end}: how many things have to be ordered?`, hint: `=COUNTIF(F2:F${last},"order")`, done: (s) => near(s, `F${end}`, low.filter(Boolean).length) && isFormula(s, `F${end}`), solve: [['set', `F${end}`, `=COUNTIF(F2:F${last},"order")`]] });
  return {
    kind: 'sheet',
    id: 'of-f',
    title: `Supplies, ${r.pick(MONTHS)}`,
    who: 'luz',
    brief: r.pick(['Month end, and I have counted. Now tell me what we need, before it is empty.', 'Last time there were 300 envelopes and no toner. Do it with numbers, please.', 'The cabinet, counted by Boyet. He says that he is sure.']),
    minutes: 7 + level * 2,
    learn: 'of-stock',
    name: 'Supplies',
    cols: ['What', 'Here', 'A week', 'Weeks to deliver', 'Order at', 'Order?'],
    rows,
    tools: ['fill', 'sort'],
    goals,
    after: r.pick(['One order instead of five. The supplier has asked if you want to work for him.', 'And exactly at the line counts as well. You have thought of it!', 'I will sleep quietly. We have toner.']),
  };
};

/* --------------------------------------------------------------- the scanner */

const scanned = (r: Rng, level: 1 | 2 | 3): HuntJob => {
  const house = r.pick(HOUSES);
  const no = `${r.int(1, 9)}8${digits(r, 2)}`;
  const items = some(r, ITEMS, 2 + (level > 1 ? 1 : 0));
  const sums = items.map(() => r.int(4, 90) * 50);
  const total = sums.reduce((a, x) => a + x, 0);
  const tel = mobile(r);
  const day = `${r.int(10, 28)} ${r.pick(MONTHS)} 2026`;
  const right = [house, `Invoice ${no}`, day, ...items.map((x, i) => `${x[1]} ${money(sums[i]!)}`), `Total ${money(total)}`, `Mobile ${tel}`];
  /** What scanners like to see where something else stands. */
  const errors: ((s: string) => string)[] = [
    (s) => s.replace(/0(?=[^0]*$)/, 'O'),
    (s) => s.replace(/8/, 'B'),
    (s) => s.replace(/1/, '7'),
    (s) => s.replace(/5/, 'S'),
    (s) => swap(s),
  ];
  const wrong: HuntJob['wrong'] = [];
  const lines = [...right];
  for (const i of r.shuffle(right.map((_, k) => k).slice(1))) {
    if (wrong.length >= 1 + level) break;
    const now = r.shuffle(errors).map((e) => e(right[i]!)).find((x) => x !== right[i]);
    if (!now) continue;
    lines[i] = now;
    wrong.push({ at: i, why: `On the paper stands: ${right[i]}.` });
  }
  return {
    kind: 'hunt',
    id: 'of-f',
    title: `Scan of invoice ${no}`,
    who: 'luz',
    brief: r.pick(['The scanner has read it. Now a human being, please.', 'It is fast, it never complains, and it cannot tell an O from a zero.', 'The program is 91 percent sure. I am not.']),
    minutes: 4 + (level > 1 ? 1 : 0),
    learn: 'of-scan',
    ask: `${wrong.length === 1 ? 'One line was' : `${wrong.length} lines were`} read wrong. Tap them.`,
    source: { look: 'invoice', head: house, sub: `Invoice ${no}, ${day}`, rows: items.map((x, i) => [x[1], money(sums[i]!)]), total: [['Total', money(total)]], foot: `Mobile ${tel}` },
    lines,
    wrong: wrong.sort((a, b) => Number(a.at) - Number(b.at)),
    after: r.pick(['Machine and human: one to nil for you.', 'I will tell the scanner. It will not care.', 'Good. Now it may go to accounting.']),
  };
};

export const families: Family[] = [
  { id: 'of-f-orders', name: 'Orders from the tour', line: 'Handwriting, codes, dates', make: orders },
  { id: 'of-f-check', name: 'Paper against screen', line: 'Find what was typed wrong', make: compare },
  { id: 'of-f-voice', name: 'By ear', line: 'Names and numbers over the phone', make: voices },
  { id: 'of-f-file', name: 'Into the cabinet', line: 'Every paper has one drawer', make: filing },
  { id: 'of-f-write', name: 'Notes and letters', line: 'Short, clear, kind', make: writing },
  { id: 'of-f-room', name: 'Room 2', line: 'Everybody wants the good chairs', make: rooms },
  { id: 'of-f-scan', name: 'What the scanner saw', line: 'O or 0? 8 or B?', from: 2, make: scanned },
  { id: 'of-f-stock', name: 'The supply cabinet', line: 'Order before it is empty', from: 2, make: stock },
];
