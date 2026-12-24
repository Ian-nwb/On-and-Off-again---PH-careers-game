import type { Rng } from '../../game/engine/rng';
import { APPS, BUGS, type Bug, SEVERITIES } from '../../work/bugs';
import { database } from '../../work/db';
import { ask } from '../../work/sql';
import type { AppId, BlankJob, BugsJob, CasesJob, CountJob, HuntJob, InboxJob, LogRow, LogsJob, SqlJob, WriteJob } from '../../work/types';
import { filipino, some } from '../shared/names';
import type { Family } from '../types';

type Level = 1 | 2 | 3;
const n0 = (n: number) => n.toLocaleString('en-US');
const who = (r: Rng) => r.pick(['vangie', 'nico', 'carla'] as const);
const thanks = (r: Rng) => r.pick(['Good eyes. I will bring you a mango.', 'If you had not been here, a customer would have found it. On Saturday.', 'Repaired. And I had been so sure.', 'I would hire you, if you were not here already.']);
const LUNCHES: [name: string, price: number][] = [['Chicken adobo', 95], ['Tapsilog', 89], ['Pinakbet', 75], ['Sinigang', 99], ['Lumpia box', 69], ['Kare-kare', 129], ['Tofu sisig', 85], ['Bangus belly', 119]];
const two = (n: number) => String(n).padStart(2, '0');

/* ------------------------------------------------------- an app to test */

/** These two cannot be seen at the same time. */
const CLASH: [string, string][] = [['age', 'eighteen']];
const APP_IDS = Object.keys(APPS) as AppId[];
const bugs = (r: Rng, level: Level): BugsJob => {
  const app = r.pick(APP_IDS);
  const found: string[] = [];
  const many = level + r.int(0, 1);
  for (const b of r.shuffle(BUGS[app])) if (found.length < many && !CLASH.some(([x, y]) => (b.id === x && found.includes(y)) || (b.id === y && found.includes(x)))) found.push(b.id);
  const build = r.int(325, 498);
  return {
    kind: 'bugs',
    id: 'qa-f',
    title: `${APPS[app].name}, build ${build}`,
    who: r.pick(['nico', 'nico', 'carla', 'vangie'] as const),
    brief: r.pick(['New build. I have only changed a small thing. You know what that means.', 'I have tidied up. Now I am afraid. Can you have a look?', 'It works on my machine. I am not allowed to say that any more, Vangie says. But it does.', `${APPS[app].about}. Please press everything that can be pressed.`, 'Before lunch, please. If it is broken, tell me gently.']),
    minutes: 6 + found.length * 2,
    level,
    learn: r.pick(['qa-eye', 'qa-border', 'qa-class']),
    app,
    bugs: found,
    after: thanks(r),
  };
};

/* ------------------------------------------------------------ the border */

const border = (r: Rng, level: Level): CountJob => {
  const [name, price] = r.pick(LUNCHES);
  const kind = r.int(0, 3);
  const base = { kind: 'count' as const, id: 'qa-f', who: who(r), minutes: 4 + level, learn: 'qa-border', after: r.pick(['Three numbers, and I know what to test.', 'Exactly there I had made a mistake once. Do not ask when. Yesterday.', 'I will write it next to the code. In red.']) };
  if (kind === 0) {
    const from = r.pick([300, 400, 500, 600, 750, 800, 1000]);
    const fee = r.pick([29, 39, 49, 59]);
    const n = Math.ceil(from / price);
    const asks: CountJob['asks'] = [
      { q: `What is the smallest number of "${name}" with free delivery?`, is: n, unit: 'pieces', hint: `${from} divided by ${price}, then round up.`, why: `${n - 1} x ${price} = ${n0((n - 1) * price)}, not enough. ${n} x ${price} = ${n0(n * price)}` },
      { q: `What do ${n - 1} pieces cost, with the delivery?`, is: (n - 1) * price + fee, unit: 'pesos', hint: `${n - 1} x ${price}, plus ${fee}.`, why: `${n0((n - 1) * price)} + ${fee} = ${n0((n - 1) * price + fee)}` },
      { q: `And ${n} pieces?`, is: n * price, unit: 'pesos', hint: 'The delivery is free now.', why: `${n0(n * price)}, no delivery` },
    ];
    if (level > 1) asks.push({ q: 'Food for how many pesos is the last amount that still pays for the delivery? Whole pesos', is: from - 1, unit: 'pesos', hint: `From ${from} it is free. So one below.`, why: `${from - 1} pays, ${from} does not. Test both of them` });
    return { ...base, title: `Free from ${from}`, brief: r.pick(['A new limit for the free delivery. Where exactly does it change?', `Carla has decided: free from ${from} pesos. Calculate the borders for me.`]), paper: { look: 'note', head: 'Delivery', rows: [[name, `${price} pesos`], ['Delivery', `${fee} pesos`], ['Free delivery', `food for ${n0(from)} pesos or more`]] }, asks };
  }
  if (kind === 1) {
    const [field, min, max, unit] = r.pick([['The name on the lunch box', 1, 20, 'letters'], ['The password', 8, 64, 'characters'], ['The text of a review', 10, 300, 'characters'], ['The user name', 3, 15, 'letters'], ['The note for the rider', 1, 120, 'characters'], ['The name of a list', 2, 30, 'letters']] as [string, number, number, string][]);
    const lo = min + r.int(0, 2);
    const hi = max + r.int(0, 4) * 5;
    const asks: CountJob['asks'] = [
      { q: 'What is the longest text that has to be accepted?', is: hi, unit, hint: 'The upper border is still allowed.', why: `${hi} yes, ${hi + 1} no` },
      { q: 'What is the shortest text that has to be refused because it is too long?', is: hi + 1, unit, hint: 'One more than allowed.', why: `${hi + 1}: here "<" and "<=" are different` },
      { q: 'And the longest text that is refused because it is too short?', is: lo - 1, unit, hint: 'One less than the lower border.', why: lo === 1 ? '0: an empty field' : `${lo - 1} no, ${lo} yes` },
    ];
    if (level > 1) asks.push({ q: 'How many different lengths are allowed altogether?', is: hi - lo + 1, hint: `${hi} minus ${lo}, plus 1, because both borders count.`, why: `${hi} - ${lo} + 1 = ${hi - lo + 1}. The plus one is forgotten by everybody` });
    return { ...base, title: `From ${lo} to ${hi} ${unit}`, brief: r.pick(['How long may it be? I need the exact numbers for the tests.', `${field}: I always forget if the border itself still counts. It does.`]), paper: { look: 'note', head: field, rows: [['At least', `${lo} ${unit}`], ['At most', `${hi} ${unit}`]] }, asks };
  }
  if (kind === 2) {
    const from = r.int(9, 11);
    const to = from + r.int(3, 6);
    const step = r.pick([15, 20, 30]);
    const count = ((to - from) * 60) / step + 1;
    const cap = r.int(4, 12);
    const asks: CountJob['asks'] = [
      { q: `How many times can be chosen? ${from}:00 and ${to}:00 both count`, is: count, unit: 'times', hint: `${to - from} hours are ${(to - from) * 60} minutes. Divide by ${step}, and add 1.`, why: `${(to - from) * 60} / ${step} + 1 = ${count}` },
      { q: 'How many lunches can be picked up in a day at most?', is: count * cap, unit: 'lunches', hint: `${count} times, ${cap} each.`, why: `${count} x ${cap} = ${count * cap}` },
      { q: `It is the ${cap + 1}th person who wants ${from}:00. How many people have to be refused?`, is: 1, unit: 'people', hint: `Only ${cap} fit.`, why: `Number ${cap} still fits, number ${cap + 1} does not. Test exactly these two` },
    ];
    return { ...base, title: `Every ${step} minutes`, brief: r.pick(['New pick-up times. How many are there, and when is it full?', 'I have built it. But I am not sure if the last one is in it.']), paper: { look: 'note', head: 'Pick-up times', rows: [['First', `${from}:00`], ['Last', `${to}:00`], ['Every', `${step} minutes`], ['At most', `${cap} lunches at the same time`]] }, asks };
  }
  const off = r.pick([5, 10, 15, 20]);
  const least = r.pick([150, 200, 250, 300]);
  const cap = r.pick([20, 25, 30, 40, 50]);
  const best = (cap * 100) / off;
  const small = least + r.int(0, 4) * 10;
  const asks: CountJob['asks'] = [
    { q: `Food for ${small} pesos: how many pesos does the voucher take off?`, is: Math.min(cap, (small * off) / 100), off: 0.01, unit: 'pesos', hint: `${off} percent of ${small}, but at most ${cap}.`, why: `${off} percent of ${small} is ${(small * off) / 100}${(small * off) / 100 > cap ? `, but more than ${cap} is not possible` : ''}` },
    { q: `Food for ${best * 2} pesos: how much does it take off?`, is: cap, unit: 'pesos', hint: 'There is a limit.', why: `${off} percent would be ${cap * 2}, but it stops at ${cap}` },
    { q: 'From which amount on does it no longer get more?', is: best, unit: 'pesos', hint: `${cap} divided by ${off} percent.`, why: `${off} percent of ${n0(best)} are exactly ${cap}. That is the hidden border, and nobody has written it down` },
    { q: 'What is the biggest amount in whole pesos at which the voucher is refused?', is: least - 1, unit: 'pesos', hint: `At least ${least}. So one less.`, why: `${least - 1} no, ${least} yes` },
  ];
  return { ...base, title: `${off} percent, at most ${cap}`, brief: r.pick(['A new voucher, with a lower limit and an upper limit. Where are the borders? One of them is hidden.', 'Marketing has invented a voucher. It has more small print than letters.']), paper: { look: 'note', head: `Voucher BAON${off}`, rows: [['Discount', `${off} percent of the food`], ['From', `${least} pesos`], ['At most', `${cap} pesos off`]] }, asks: level === 1 ? asks.slice(0, 2).concat(asks[3]!) : asks };
};

/* ---------------------------------------------------------- few tests */

const cases = (r: Rng, level: Level): CasesJob => {
  const base = { kind: 'cases' as const, id: 'qa-f', who: who(r), minutes: 4 + (level > 1 ? 1 : 0), after: r.pick(['Few, but the right ones. I like that.', 'I would have taken twenty. Of the same kind.', 'Saved me two hours. I will spend them on coffee.']) };
  const kind = r.int(0, 4);
  if (kind === 0) {
    const lo = r.pick([1, 1, 2, 5, 10]);
    const hi = lo + r.pick([4, 9, 14, 19, 49, 90]);
    const what = r.pick(['Number of lunches', 'Number of people', 'Table number', 'Points to use', 'Days in advance']);
    const mid = Math.round((lo + hi) / 2);
    return {
      ...base,
      title: `${what}: ${lo} to ${hi}`,
      brief: `A number field. From ${lo} to ${hi}. Which tests do we really need?`,
      learn: 'qa-border',
      rule: `"${what}" takes whole numbers from ${lo} to ${hi}. Everything else is refused.`,
      need: { under: `${lo - 1}, just below`, low: `${lo}, the lowest one allowed`, high: `${hi}, the highest one allowed`, over: `${hi + 1}, just above`, ...(level > 1 ? { word: 'Something that is not a whole number' } : {}) },
      options: r.shuffle<[string, string]>([[String(lo - 1), 'under'], [String(lo), 'low'], [String(hi), 'high'], [String(hi + 1), 'over'], ...(level > 1 ? ([['two', 'word'], [`${lo}.5`, 'word']] as [string, string][]) : []), [String(mid), ''], [String(mid + 1), ''], [String(hi + 500), '']]),
      max: level > 1 ? 5 : 4,
      why: 'At the border two rules touch. In the middle nothing happens.',
    };
  }
  if (kind === 1) {
    const mb = r.pick([2, 5, 8, 10]);
    const [a, b] = r.pick([['jpg', 'png'], ['pdf', 'jpg'], ['png', 'webp']] as [string, string][]);
    const what = r.pick(['A photo of the lunch', 'A picture for the profile', 'The receipt', 'A photo of the delivery']);
    return {
      ...base,
      title: `${what}, up to ${mb} MB`,
      brief: 'People can upload something now. I am already afraid. Which files do we try?',
      learn: 'qa-class',
      rule: `You can upload ${a} and ${b}, up to ${mb} MB. If anything else comes, a message appears.`,
      need: { a: `A ${a}`, b: `A ${b}`, type: 'A type that is not allowed', big: `More than ${mb} MB`, ...(level > 1 ? { fake: 'A file that only pretends to be a picture', none: 'An empty file' } : {}) },
      options: r.shuffle<[string, string]>([[`lunch.${a}, 1.1 MB`, 'a'], [`lunch.${b}, 0.9 MB`, 'b'], [`beach.${a}, 1.4 MB`, 'a'], ['song.mp3, 1.2 MB', 'type'], ['film.mov, 1.8 MB', 'type'], [`huge.${a}, ${mb + 1} MB`, 'big'], ...(level > 1 ? ([[`letter.txt, renamed to letter.${b}`, 'fake'], [`nothing.${a}, 0 bytes`, 'none']] as [string, string][]) : []), [`cat.${b}, 1.0 MB`, 'b']]),
      max: level > 1 ? 6 : 4,
      why: 'What is on the picture does not matter. What kind of file it is does.',
    };
  }
  if (kind === 2) {
    const max = r.pick([15, 20, 30, 40]);
    const what = r.pick(['The name on the lunch box', 'The name of a list', 'The company name', 'The note for the rider']);
    return {
      ...base,
      title: `${what}: up to ${max} letters`,
      brief: 'Only a small text field. What can go wrong there? I know that you will tell me.',
      learn: 'qa-class',
      rule: `"${what}" must not be empty and has at most ${max} letters. Every letter is allowed, spaces at the ends are cut off.`,
      need: { ok: 'A normal text', none: 'Nothing', space: 'Only spaces', max: `Exactly ${max} letters`, over: `${max + 1} letters`, ...(level > 1 ? { odd: 'Letters that are not in the English alphabet' } : {}) },
      options: r.shuffle<[string, string]>([[r.pick(['Alma', 'Office', 'For Ben']), 'ok'], [r.pick(['Maria', 'Tita Baby', 'Third floor']), 'ok'], ['(nothing)', 'none'], ['five spaces', 'space'], [`a text with ${max} letters`, 'max'], [`a text with ${max + 1} letters`, 'over'], ...(level > 1 ? ([['Niña Muñoz 🍚', 'odd']] as [string, string][]) : []), ['Carlo', '']]),
      max: level > 1 ? 6 : 5,
      why: 'Nothing, only air, the border, one too many, and a letter from home.',
    };
  }
  if (kind === 3) {
    const days = r.pick([5, 6, 7, 14, 30]);
    return {
      ...base,
      title: `Up to ${days} days ahead`,
      brief: 'People can order in advance now. Calendars are full of traps. Which days do we try?',
      learn: 'qa-border',
      rule: `You can choose today and the next ${days} days. Not on Sundays. Days in the past are gray.`,
      need: { today: 'Today', last: `In ${days} days, the last one allowed`, over: `In ${days + 1} days`, past: 'Yesterday', sun: 'A Sunday in between' },
      options: r.shuffle<[string, string]>([['Today', 'today'], [`Today plus ${days}`, 'last'], [`Today plus ${days + 1}`, 'over'], ['Yesterday', 'past'], ['The next Sunday', 'sun'], ['The day after tomorrow', ''], ['A day in 1998', 'past'], [`Today plus ${days + 40}`, '']]),
      max: 5,
      why: 'The first, the last, one too far, one too early, and the exception.',
    };
  }
  const tries = r.pick([3, 4, 5]);
  const wait = r.pick([10, 15, 30]);
  return {
    ...base,
    title: `Locked after ${tries} tries`,
    brief: `After ${tries} wrong passwords the account is locked for ${wait} minutes. What do we have to try so that we can sleep?`,
    learn: 'qa-state',
    rule: `After ${tries} wrong passwords in a row, the account is locked for ${wait} minutes. A right password sets the counter back to zero.`,
    need: { before: `${tries - 1} times wrong, then right: you get in`, lock: `${tries} times wrong, then right: locked`, after: `Locked, wait ${wait} minutes, then right: you get in`, reset: `Wrong, right, then ${tries - 1} times wrong: not locked` },
    options: r.shuffle<[string, string]>([[`${tries - 1} wrong ones, then the right one`, 'before'], [`${tries} wrong ones, then the right one`, 'lock'], [`Get locked, wait ${wait} minutes, then the right one`, 'after'], [`1 wrong, 1 right, log out, ${tries - 1} wrong, then the right one`, 'reset'], ['The right password at once', ''], [`${tries + 20} wrong ones`, 'lock'], ['1 wrong one, then the right one', 'before'], ['The password of somebody else', '']]),
    max: 4,
    why: 'Just before, exactly at, after the time, and the counter back to zero.',
  };
};

/* ---------------------------------------------------------------- how bad */

type Rep = [subject: string, body: string, sev: 'Critical' | 'High' | 'Medium' | 'Low', why: string, also?: string];
const REPORTS: Rep[] = [
  ['Order arrives twice', 'If I tap "Order" twice quickly, two orders arrive, and I pay for both.', 'Critical', 'Money, and it happens easily.'],
  ['Strange address in my profile', 'In my profile there is the address of a man I do not know. And his phone number.', 'Critical', 'Personal data of a stranger.'],
  ['Nobody can log in', 'Since the update everybody gets "Something went wrong" at the login. I have asked four colleagues.', 'Critical', 'Nobody can order at all. Everything stands still.', 'High'],
  ['Points have disappeared', 'I had 1,200 points. After the update: 0. My sister as well.', 'Critical', 'Data of customers is gone.', 'High'],
  ['Receipt for the wrong amount', 'I paid 285, but the receipt says 95. My boss will not give me the money back like that.', 'High', 'Wrong amounts on paper, and there is no way around it.', 'Critical'],
  ['Cannot pay with the wallet', 'The button "Pay with wallet" does nothing. By card it works.', 'High', 'Something important is broken. There is another way, but not for everybody.', 'Medium'],
  ['No button on small phones', 'On my phone the button "Order" is behind the menu. I cannot reach it, whatever I do.', 'High', 'Whoever has a small phone goes hungry.'],
  ['Screen reader says nothing', 'I am blind. In the cart my phone only says "button, button, button". I do not know which one is for paying.', 'High', 'There is no way around it for her.'],
  ['No mail for the new password', 'I have forgotten my password and asked for a new one three times. No mail. Not in the spam either.', 'High', 'She stays outside until somebody helps her.'],
  ['Vegetarian filter shows chicken', 'I switched on "no meat", and at the top there was chicken adobo. I nearly ordered it.', 'High', 'For some people that is a question of faith or health.', 'Medium'],
  ['Cart is empty after turning', 'If I turn the phone, the cart is empty. I have to put everything in again.', 'Medium', 'Annoying. But everything can be put in again.', 'High'],
  ['Search does not know adobo', 'If I type "ADOBO" in capitals, nothing is found. In small letters it works.', 'Medium', 'There is a way around it, if you know it.'],
  ['Sorting is strange', '"Cheapest first" puts 1,250 before 95.', 'Medium', 'Wrong, but you can read the prices yourself.'],
  ['Photo takes for ever', 'The photo of my profile needs half a minute to upload. Then it is there.', 'Medium', 'It works in the end.', 'Low'],
  ['Have to log in every day', 'I tick "stay logged in", and the next day I have to log in again.', 'Medium', 'Every day a small stone in the shoe.'],
  ['Back button goes too far', 'If I press "Back" in a dish, I land on the start page and not in the list.', 'Medium', 'A detour, nobody is stuck.', 'Low'],
  ['Comma in the wrong place', 'Under "About us" there is a comma too many.', 'Low', 'A comma. It hurts, but only teachers.'],
  ['Logo is crooked', 'On my tablet the logo stands a bit further to the left than on my phone.', 'Low', 'Nobody orders less because of that.'],
  ['The gray is too gray', 'I find the gray of the background sad.', 'Low', 'A matter of taste. Say thank you.'],
  ['Typo on the button', 'It says "Oder" instead of "Order" on the small button in the help.', 'Low', 'Ugly, but everybody understands it.'],
  ['Animation stutters', 'The little steam above the rice stutters when I scroll.', 'Low', 'The rice is still warm.'],
  ['Icon from last year', 'In the settings there is still the old icon.', 'Low', 'Three people will notice it. One of them wrote to us.'],
];
const severity = (r: Rng, level: Level): InboxJob => {
  const levels = ['Critical', 'High', 'Medium', 'Low'] as const;
  // At least one of each, so that there is something to compare.
  const first = levels.map((l) => r.pick(REPORTS.filter((x) => x[2] === l)));
  const rest = some(r, REPORTS.filter((x) => !first.includes(x)), level);
  const list = r.shuffle([...first, ...rest]);
  return {
    kind: 'inbox',
    id: 'qa-f',
    title: `${list.length} reports, all "urgent"`,
    who: 'vangie',
    brief: r.pick(['Support has marked everything as urgent again. Please sort: how much damage does it do?', 'The weekend was long, the list is longer. What burns, what smokes, what is only a candle?', 'If everything is urgent, nothing is. Bring some order into it.']),
    minutes: 4 + level,
    learn: 'qa-sev',
    rules: ['Critical: money, data or safety, or nobody can order at all', 'High: something important does not work, and there is no way around it', 'Medium: annoying, but there is a way around it', 'Low: ugly, nobody is hurt'],
    acts: [...levels],
    mails: list.map(([subject, body, act, why, also]) => ({ from: r.pick(['Support', 'Customer', 'App store']), subject, body, act, ...(also ? { also: [also] } : {}), why })),
    after: r.pick(['Now I know where to begin.', 'And the gray stays gray.', 'One look, and everybody knows what to do. I should frame this.']),
  };
};

/* ------------------------------------------------------- write it down */

/** Which sentence of the spec each bug breaks. */
const BREAKS: Record<AppId, Record<string, number>> = {
  signup: { name: 0, mail: 1, short: 2, same: 3, terms: 4, age: 5, eighteen: 5, welcome: 6 },
  cart: { eleven: 0, negative: 0, sum: 1, delivery: 2, voucher: 3, empty: 4, stay: 5 },
  booking: { sunday: 1, early: 2, late: 2, full: 3, stuck: 4, other: 5 },
  wallet: { more: 0, zero: 0, minus: 0, limit: 1, digits: 2, list: 4, twice: 5 },
  search: { case: 0, part: 1, meat: 2, sort: 3, nothing: 4, sold: 5 },
};
const small = (s: string) => (/^[A-Z](?![A-Z0-9])/.test(s) ? s[0]!.toLowerCase() + s.slice(1) : s);
const report = (r: Rng, level: Level): WriteJob => {
  const app = r.pick(APP_IDS);
  const b: Bug = r.pick(BUGS[app]);
  const name = APPS[app].name;
  const build = r.int(325, 498);
  const phone = r.pick(['Android 13, 6.1 inch', 'Android 15, 6.6 inch', 'Android 10, 5.0 inch', 'iPhone, two years old']);
  const sev = SEVERITIES.indexOf(b.severity);
  const other = [...SEVERITIES].map((s, i) => [s, Math.abs(i - sev)] as const).filter(([, d]) => d > 0).sort((x, y) => x[1] - y[1]);
  return {
    kind: 'write',
    id: 'qa-f',
    title: `Write it down: ${name}`,
    who: r.pick(['vangie', 'nico'] as const),
    brief: `${r.pick(['You just showed me this:', 'Support has called, and I have seen it too:', 'I have found something on the bus:'])} ${small(b.title)}. ${r.pick(['Please turn it into a real report.', 'Write it so that nobody has to ask.', 'Write it down before I forget it.'])}`,
    minutes: 4 + (level > 1 ? 1 : 0),
    learn: r.pick(['qa-report', 'qa-title']),
    medium: 'report',
    to: 'Bug tracker, project Baon',
    slots: [
      {
        ask: 'Title',
        options: [
          [`${name}: ${small(b.title)}`, 1, 'Where it is and what happens. Everybody understands it, even in the meeting.'],
          [`${name} is broken`, 0.2, 'What about it is broken?'],
          [r.pick(['URGENT!!! Please look at this!', 'Found something strange', 'Bug from today']), 0, 'Nobody can find that again next week.'],
        ],
      },
      {
        ask: 'Steps',
        options: [
          [b.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'), 1, 'One action per line. Anybody can cook this.'],
          [r.pick(['Just use it for a while, then you see it', 'Do what I did']), 0, 'What did you do?'],
          [`1. Open the app\n2. Look around\n3. Go to "${name}"\n4. Then it happens`, 0.2, 'The interesting step is missing.'],
        ],
      },
      {
        ask: 'Expected',
        options: [
          [`As the spec says: "${APPS[app].spec[BREAKS[app][b.id]!]!}"`, 1, 'With the sentence from the spec nobody has to argue.'],
          ['It should work', 0.1, 'What would you see then?'],
          ['As in other apps', 0.2, 'In which ones? They all do it differently.'],
        ],
      },
      {
        ask: 'How severe?',
        options: [
          [`${b.severity[0]!.toUpperCase()}${b.severity.slice(1)}`, 1, b.why],
          ...other.slice(0, 2).map(([s, d]): [string, number, string] => [`${s[0]!.toUpperCase()}${s.slice(1)}`, d === 1 ? 0.5 : 0.1, SEVERITIES.indexOf(s) > sev ? 'Not that bad. If you call everything a fire, nobody comes any more.' : 'Worse than that. Who is hurt, and how much?']),
        ],
      },
      ...(level > 1
        ? [
            {
              ask: 'Where did you see it?',
              options: [
                [`Baon 2.4.0 (${build}), ${phone}, test server, account new-user-07`, 1, 'Version, phone, server, account. Now he can stand exactly where you stood.'],
                ['On my phone', 0.1, 'Which one, with which version?'],
                ['In the newest version', 0.3, 'Newest when? There were three today.'],
              ] as [string, number, string][],
            },
          ]
        : []),
    ],
    after: r.pick(['Reading, nodding, repairing. That is how I like it.', 'No questions. I am almost disappointed.', 'I can see it in front of me. Unfortunately.']),
  };
};

/* --------------------------------------------------------- the database */

type Ask = { text: string; answer: string; hint: string; hard: number; ordered?: boolean };
const PEOPLE = ['Alma Cruz', 'Ben Uy', 'Cora Diaz', 'Dan Lim', 'Ella Ramos', 'Fred Tan', 'Gigi Soriano', 'Ina Flores', 'Joey Santos', 'Kim Velasco', 'Leo Aquino'];
const QUESTIONS: ((r: Rng) => Ask)[] = [
  (r) => ((s) => ({ text: `How many orders have the status "${s}"? One number`, answer: `SELECT COUNT(*) FROM orders WHERE status = '${s}'`, hint: `COUNT(*), WHERE status = '${s}'`, hard: 1 }))(r.pick(['delivered', 'cancelled', 'new', 'paid'])),
  (r) => ((p) => ({ text: `Name and price of all lunches that cost less than ${p} pesos`, answer: `SELECT name, price FROM lunches WHERE price < ${p}`, hint: `WHERE price < ${p}`, hard: 1 }))(r.pick([75, 80, 90, 96, 100])),
  () => ({ text: 'Which lunches have a stock below zero? Name and stock', answer: 'SELECT name, stock FROM lunches WHERE stock < 0', hint: 'WHERE stock < 0', hard: 1 }),
  () => ({ text: 'Which users have no email address? The id is enough', answer: 'SELECT id FROM users WHERE email IS NULL', hint: 'WHERE email IS NULL. Not "= NULL"', hard: 1 }),
  (r) => ((c) => ({ text: `Names of all users in ${c}`, answer: `SELECT name FROM users WHERE city = '${c}'`, hint: `WHERE city = '${c}'`, hard: 1 }))(r.pick(['Manila', 'Cebu', 'Davao'])),
  (r) => ((q) => ({ text: `Ids of all orders with ${q} pieces or more`, answer: `SELECT id FROM orders WHERE qty >= ${q}`, hint: `WHERE qty >= ${q}`, hard: 1 }))(r.int(3, 5)),
  (r) => ((n) => ({ text: `Name and price of the ${n} most expensive lunches, the most expensive on top`, answer: `SELECT name, price FROM lunches ORDER BY price DESC LIMIT ${n}`, hint: `ORDER BY price DESC LIMIT ${n}`, ordered: true, hard: 1 }))(r.int(2, 5)),
  () => ({ text: 'Which email addresses exist more than once?', answer: 'SELECT email FROM users WHERE email IS NOT NULL GROUP BY email HAVING COUNT(*) > 1', hint: 'GROUP BY email HAVING COUNT(*) > 1', hard: 2 }),
  () => ({ text: 'Which orders have more than one payment? Give the order_id', answer: 'SELECT order_id FROM payments GROUP BY order_id HAVING COUNT(*) > 1', hint: 'GROUP BY order_id HAVING COUNT(*) > 1', hard: 2 }),
  () => ({ text: 'Which orders have no payment at all? The id is enough', answer: 'SELECT o.id FROM orders o LEFT JOIN payments p ON p.order_id = o.id WHERE p.id IS NULL', hint: 'LEFT JOIN payments p ON p.order_id = o.id WHERE p.id IS NULL', hard: 2 }),
  () => ({ text: 'Which orders belong to a user that does not exist? The id is enough', answer: 'SELECT o.id FROM orders o LEFT JOIN users u ON u.id = o.user_id WHERE u.id IS NULL', hint: 'LEFT JOIN users u ON u.id = o.user_id WHERE u.id IS NULL', hard: 2 }),
  (r) => ((p) => ({ text: `${p}: ids of all orders`, answer: `SELECT o.id FROM orders o JOIN users u ON u.id = o.user_id WHERE u.name = '${p}'`, hint: `JOIN users u ON u.id = o.user_id WHERE u.name = '${p}'`, hard: 2 }))(r.pick(PEOPLE)),
  (r) => ((l) => ({ text: `How many pieces of "${l}" were ordered altogether? One number`, answer: `SELECT SUM(o.qty) FROM orders o JOIN lunches l ON l.id = o.lunch_id WHERE l.name = '${l}'`, hint: 'SUM(o.qty), JOIN lunches l ON l.id = o.lunch_id', hard: 2 }))(r.pick(['Chicken adobo', 'Tapsilog', 'Pinakbet', 'Lumpia box', 'Kare-kare'])),
  (r) => ((c) => ({ text: `How many orders came from ${c}? One number`, answer: `SELECT COUNT(*) FROM orders o JOIN users u ON u.id = o.user_id WHERE u.city = '${c}'`, hint: `JOIN users u ON u.id = o.user_id WHERE u.city = '${c}'`, hard: 2 }))(r.pick(['Manila', 'Cebu', 'Davao'])),
  () => ({ text: 'Which orders have a wrong total? Give the id of every order where total is not qty times price', answer: 'SELECT o.id FROM orders o JOIN lunches l ON l.id = o.lunch_id WHERE o.total <> o.qty * l.price', hint: 'JOIN lunches l ON l.id = o.lunch_id WHERE o.total <> o.qty * l.price', hard: 3 }),
  () => ({ text: 'Which cancelled orders have a payment that is still "ok"? The id of the order', answer: "SELECT o.id FROM orders o JOIN payments p ON p.order_id = o.id WHERE o.status = 'cancelled' AND p.status = 'ok'", hint: "JOIN payments p ON p.order_id = o.id WHERE o.status = 'cancelled' AND p.status = 'ok'", hard: 3 }),
  () => ({ text: 'Which locked users (active = 0) have orders? Each name only once', answer: 'SELECT DISTINCT u.name FROM users u JOIN orders o ON o.user_id = u.id WHERE u.active = 0', hint: 'SELECT DISTINCT u.name ... WHERE u.active = 0', hard: 3 }),
  () => ({ text: 'Which users have never ordered anything? The id is enough', answer: 'SELECT u.id FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE o.id IS NULL', hint: 'LEFT JOIN orders o ON o.user_id = u.id WHERE o.id IS NULL', hard: 3 }),
  (r) => ((n) => ({ text: `Names of the users with ${n} orders or more, and how many they have`, answer: `SELECT u.name, COUNT(*) FROM orders o JOIN users u ON u.id = o.user_id GROUP BY u.name HAVING COUNT(*) >= ${n}`, hint: `GROUP BY u.name HAVING COUNT(*) >= ${n}`, hard: 3 }))(r.int(4, 6)),
  (r) => ((m) => ({ text: `Which lunches were ordered less than ${m} times (number of orders)? Name and number`, answer: `SELECT l.name, COUNT(*) FROM orders o JOIN lunches l ON l.id = o.lunch_id GROUP BY l.name HAVING COUNT(*) < ${m}`, hint: `GROUP BY l.name HAVING COUNT(*) < ${m}`, hard: 3 }))(r.pick([6, 8, 10, 12])),
];
const sql = (r: Rng, level: Level): SqlJob => {
  const db = database('baon');
  const goals: SqlJob['goals'] = [];
  for (const q of r.shuffle(QUESTIONS.map((x) => x(r))).filter((x) => x.hard <= level && x.hard >= level - 1)) {
    if (goals.length >= 3) break;
    const a = ask(db, q.answer);
    if (a.error || !a.rows.length) continue;
    goals.push({ text: q.text, answer: q.answer, hint: q.hint, ...(q.ordered ? { ordered: true } : {}) });
  }
  goals.sort((a, b) => a.answer.length - b.answer.length);
  return {
    kind: 'sql',
    id: 'qa-f',
    title: r.pick(['Behind the page', 'What does the table say?', 'Three looks into the database', 'The page says yes. And the data?', 'Before the coffee']),
    who: r.pick(['vangie', 'nico'] as const),
    brief: r.pick(['On the page everything is fine. That is what makes me suspicious.', 'I need three facts, not three feelings.', 'New data on the test server. Have a look at whether it makes sense.']),
    minutes: 5 + level * 2,
    level,
    learn: level === 1 ? 'sql-where' : 'qa-data',
    db: 'baon',
    goals,
    after: thanks(r),
  };
};

/* ------------------------------------------------- sentences with holes */

const VAGUE: [string, string][] = [
  ['The page should load quickly.', 'How quickly, and on which phone?'],
  ['The button is easy to find.', 'For whom? 8 of 10 people within 10 seconds would be something.'],
  ['The text has a good size.', 'Good for a hawk or for Lola?'],
  ['If something goes wrong, the user is informed.', 'How, where, with which words?'],
  ['It works like in other apps.', 'In which ones? They all do it differently.'],
  ['The list is sorted in a sensible way.', 'By price, by name, by hunger?'],
  ['Old entries are deleted from time to time.', 'After how many days? By whom?'],
  ['The design is modern and friendly.', 'Ask three people what modern is.'],
  ['Several photos are possible, etc.', 'How many are several? And what is hidden behind "etc."?'],
  ['It should also work on older phones, if possible.', 'How old? And what if it is not possible?'],
  ['Large amounts are checked.', 'From how many pesos on? And by whom?'],
  ['The user gets regular reminders.', 'Every hour or every year?'],
  ['The search shows relevant results.', 'Relevant is what people wanted. So what exactly?'],
  ['Everything is saved safely.', 'What does safe mean here? Encrypted? Who may read it?'],
  ['The app should be stable.', 'So how many crashes per 1,000 starts are fine?'],
  ['Special cases are treated accordingly.', 'Which cases, and according to what?'],
];
const FEATURES: [name: string, lines: (r: Rng) => string[]][] = [
  ['Favorites', (r) => [`You can save up to ${r.int(2, 6) * 10} favorites.`, 'A tap on the heart saves a lunch, a second tap removes it.', 'Without a login, the heart leads to the login page.', 'A lunch that no longer exists disappears from the favorites.', 'The newest favorite is at the top.', 'An empty list says: "No favorites yet."']],
  ['Reviews', (r) => [`A review has 1 to 5 stars and at most ${r.int(2, 5) * 100} characters.`, 'Only people who have ordered the lunch can review it.', `A review can be changed within ${r.pick([24, 48, 72])} hours.`, 'Every person can review each lunch once.', 'Reviews without a text are allowed.', 'The average is shown with one decimal place.']],
  ['Points', (r) => [`For every ${r.pick([10, 20, 50])} pesos you get 1 point.`, `${r.pick([50, 100, 200])} points are worth ${r.pick([20, 25, 50])} pesos.`, 'If an order is cancelled, its points are taken away again.', `Points expire after ${r.pick([12, 18, 24])} months.`, 'You cannot pay for the delivery with points.', 'The number of points is always 0 or more.']],
  ['Group orders', (r) => [`Up to ${r.int(5, 15)} people can join one order.`, 'The link for joining is valid for 2 hours.', 'Only the person who began can send the order.', 'Every person sees only their own price.', 'If somebody leaves, their lunches disappear from the order.', `The order closes by itself at ${r.int(9, 11)}:30.`]],
  ['Where is my lunch?', (r) => [`The map shows a new position every ${r.pick([10, 15, 30])} seconds.`, 'Without a position, the last known one is shown, with the time.', 'The phone number of the rider is never shown.', `If the rider is less than ${r.pick([200, 300, 500])} meters away, a message appears.`, 'After the delivery the map disappears.', 'The arrival time is shown in steps of 5 minutes.']],
];
const spec = (r: Rng, level: Level): HuntJob => {
  const [name, lines] = r.pick(FEATURES);
  const bad = some(r, VAGUE, 1 + level);
  const good = some(r, lines(r), 4 + (level > 1 ? 1 : 0));
  const all = r.shuffle([...bad.map((x) => ({ t: x[0], why: x[1] })), ...good.map((t) => ({ t, why: '' }))]);
  return {
    kind: 'hunt',
    id: 'qa-f',
    title: `Read before it is built: ${name}`,
    who: 'carla',
    brief: r.pick(['My newest idea. Please find the holes before Nico falls into them.', 'Tomorrow is planning. What will he ask me?', 'I have written it at night. In the light of day I am not so sure any more.']),
    minutes: 3 + level,
    learn: 'qa-spec',
    ask: `Which ${bad.length === 2 ? 'two' : bad.length === 3 ? 'three' : 'four'} sentences can nobody test?`,
    lines: all.map((x) => x.t),
    wrong: all.flatMap((x, i) => (x.why ? [{ at: i, why: x.why }] : [])),
    after: r.pick(['I see. In my head it was all so clear.', 'I will put numbers in there. Real ones.', 'You are a filter for my enthusiasm. That is a compliment.']),
  };
};

/* ------------------------------------------------- which number comes back */

type Req = [line: string, body: string, code: string, why: string];
const CODES = ['200 OK', '201 Created', '400 Bad Request', '401 Log in first', '404 Not found'];
const requests = (r: Rng): Req[] => {
  const [l, p] = r.pick(LUNCHES);
  const id = r.int(140, 990);
  const q = r.int(2, 9);
  return [
    [`GET /orders/${id}`, `You are Alma, and order ${id} is yours.`, '200 OK', 'It is there, it is yours, here it is.'],
    ['GET /menu', 'Without a login. The menu is public.', '200 OK', 'Everybody may look at food.'],
    [`GET /lunches?max=${p}`, `All lunches up to ${p} pesos. There are some.`, '200 OK', 'A question with an answer.'],
    ['GET /lunches?max=1', 'All lunches up to 1 peso. There are none.', '200 OK', 'The question was fine, the answer is an empty list. Nothing found in a list is not an error.'],
    ['POST /orders', `{ "lunch": "${l}", "qty": ${q} }, logged in`, '201 Created', 'Something new exists now.'],
    ['POST /reviews', '{ "stars": 5, "text": "Good" }, logged in, and she has ordered it', '201 Created', 'A new review, five stars.'],
    ['POST /users', 'A new account, everything filled in correctly', '201 Created', 'A new user has been created.'],
    ['POST /orders', `{ "lunch": "${l}", "qty": ${-q} }, logged in`, '400 Bad Request', 'Minus lunches do not exist. The one who asked made the mistake.'],
    ['POST /orders', `{ "lunch": "${l}", "qty": "many" }, logged in`, '400 Bad Request', '"Many" is not a number.'],
    ['POST /reviews', '{ "stars": 11 }, logged in', '400 Bad Request', 'From 1 to 5. Eleven is only for guitar amplifiers.'],
    ['POST /users', '{ "email": "alma" }', '400 Bad Request', 'That is not an address.'],
    ['POST /orders', `{ "lunch": "${l}", "qty": ${q} }, without a token`, '401 Log in first', 'Who are you? First log in.'],
    ['GET /wallet', 'The token is from last year and has expired.', '401 Log in first', 'An expired token is no token.'],
    ['POST /login', 'Right address, wrong password', '401 Log in first', 'And the message must not say which of the two was wrong.'],
    ['GET /orders/999999', 'Logged in. There is no order with this number.', '404 Not found', 'Not there.'],
    ['GET /lunchs', 'Somebody has forgotten a letter in the address.', '404 Not found', 'This address does not exist. lunches would.'],
    [`GET /orders/${id + 1}`, 'You are Alma, but this order belongs to Ben. The rule of the house: act as if it did not exist.', '404 Not found', '403 would be possible as well. But 404 does not even tell that there is something.'],
    [`DELETE /favorites/${r.int(40, 90)}`, 'Logged in. This favorite was deleted yesterday already.', '404 Not found', 'It is gone. Twice does not work.'],
  ];
};
const codes = (r: Rng, level: Level): InboxJob => {
  const pool = requests(r);
  const list: Req[] = [];
  for (const x of r.shuffle(pool)) if (list.length < 4 + level && !list.some((y) => y[0] === x[0] && y[1] === x[1])) list.push(x);
  const seen = new Map<string, number>();
  return {
    kind: 'inbox',
    id: 'qa-f',
    title: `${list.length} questions for the server`,
    who: 'nico',
    brief: r.pick(['I am building the API. Tell me what it should answer, then I will build it like that. This time in this order.', 'Before I program it: which number belongs to which case?', 'I always mix up two of them. I am not saying which ones.']),
    minutes: 3 + level,
    learn: 'qa-api',
    rules: ['200: here you are. 201: something new was created', '400: the question makes no sense', '401: I do not know who you are', '404: this does not exist, or not for you'],
    acts: CODES,
    mails: list.map(([line, body, act, why]) => {
      const n = (seen.get(line) ?? 0) + 1;
      seen.set(line, n);
      return { from: r.pick(['App', 'Website', 'Robot']), subject: n > 1 ? `${line} (${n})` : line, body, act, why };
    }),
    after: r.pick(['Okay, it was 401 and 404. Now you know.', 'Built. And this time the numbers mean something.', 'So a 200 with the text "error" is not okay. Noted. I have to go and change something.']),
  };
};

/* ---------------------------------------------------------------- in the log */

const logs = (r: Rng, level: Level): LogsJob => {
  const users = some(r, ['alma', 'ben', 'cora', 'dan', 'ella', 'fred', 'gigi', 'ina', 'joey', 'kim', 'leo'], 6);
  const versions = ['2.3.9', '2.4.0', '2.4.1'];
  const sick = r.pick(versions);
  const part = r.pick(['payments', 'photos', 'search', 'orders']);
  const what = { payments: r.pick(['timeout after 5000 ms', 'bank says no answer']), photos: r.pick(['file is empty', 'out of memory']), search: r.pick(['cannot read "ñ"', 'index not found']), orders: r.pick(['total is missing', 'lunch is null']) }[part]!;
  const h = r.int(0, 8);
  let m = r.int(0, 9);
  let s = r.int(0, 59);
  const rows: LogRow[] = [];
  const n = 11 + level * 2;
  const bad = some(r, Array.from({ length: n }, (_, i) => i), 2 + level);
  const ok: Record<string, string> = { payments: 'paid', photos: 'photo saved', search: 'results sent', orders: 'order created' };
  const parts = Object.keys(ok);
  for (let i = 0; i < n; i++) {
    s += r.int(8, 55);
    while (s > 59) (s -= 60), m++;
    const fails = bad.includes(i);
    const p = fails ? part : r.pick(parts);
    const v = fails ? sick : r.pick(versions.filter((x) => x !== sick || p !== part));
    rows.push({ time: `${two(h)}:${two(m)}:${two(s)}`, level: fails ? 'ERROR' : r.next() < 0.12 ? 'WARN' : 'INFO', user: r.pick(users), app: v, part: p, msg: fails ? what : ok[p]! });
  }
  const errors = rows.filter((x) => x.level === 'ERROR');
  const first = errors[0]!;
  const manila = `${h + 8}:${first.time.slice(3, 5)}`;
  const goals: LogsJob['goals'] = [
    { text: 'How many errors are there?', is: [String(errors.length)], hint: 'level=ERROR, then count the lines.', why: `${errors.length} lines with ERROR` },
    { text: 'In which part of the system?', is: [part], hint: 'Look at the column "part" of the errors.', why: `Always ${part}. Everything else is running` },
    { text: 'Which version of the app do all of them have?', is: [sick], hint: `level=ERROR, and look at the column "app".`, why: `${sick}. In the other versions ${part} works. So it is about what was changed there` },
  ];
  if (level > 1) goals.push({ text: 'The log is in UTC. What time was it in Manila when the first error happened? Like 12:34', is: [manila, two(h + 8) + manila.slice(-3), `${manila}:${first.time.slice(6)}`], hint: `The first one was at ${first.time}. Plus 8 hours.`, why: `${first.time.slice(0, 5)} UTC is ${manila} in Manila` });
  if (level > 2) {
    const last = errors.at(-1)!;
    goals.push({ text: 'Who was the last one to see the error?', is: [last.user!], hint: 'level=ERROR, the line at the bottom, column "user".', why: `${last.user}. Ask what was tapped, it is still fresh` });
  }
  return {
    kind: 'logs',
    id: 'qa-f',
    title: r.pick(['Something is red', 'What do they have in common?', 'A quarter of an hour in the log', 'Read what the server says', 'Who is suffering here?']),
    who: r.pick(['vangie', 'nico'] as const),
    brief: r.pick(['The phone in support is ringing. The log knows why.', 'A few errors, and I do not see a pattern. You are good at patterns.', 'Do not read all of it. Filter.']),
    minutes: 4 + level,
    level,
    learn: 'qa-logs',
    fields: ['level', 'user', 'app', 'part', 'msg'],
    rows,
    goals,
    after: r.pick([`${sick}, of course. I will look at what I have done there.`, 'Found in five minutes. Without a filter I would still be scrolling.', 'I will tell support. They can breathe again.']),
  };
};

/* -------------------------------------------------------------- robots */

const robot = (r: Rng, level: Level): BlankJob => {
  const [l, p] = r.pick(LUNCHES);
  const person = filipino(r).first;
  const click: BlankJob['gaps'][number] = { hint: 'Tap on it', accept: ['click'], why: '.click(), the finger of the robot' };
  const goto: BlankJob['gaps'][number] = { hint: 'Open the page', accept: ['goto'], why: 'page.goto, like typing an address' };
  const button: BlankJob['gaps'][number] = { hint: 'What is it that you tap on?', options: [['button', 1, 'The role. A screen reader would say the same'], ['orange', 0, 'Robots do not see colours'], ['div', 0, 'That is not a role']] };
  const label: BlankJob['gaps'][number] = { hint: 'Find the field by the text next to it', options: [['getByLabel', 1, 'The field with this label'], ['getByRole', 0, 'It needs a role like button first, not the text of a field'], ['getById', 0, 'Playwright does not have that']] };
  const fill: BlankJob['gaps'][number] = { hint: 'Type something in', accept: ['fill'], why: 'fill replaces what was there' };
  const expect: BlankJob['gaps'][number] = { hint: 'Check it', accept: ['expect'], why: 'Without expect the test is always green' };
  const aw: BlankJob['gaps'][number] = { hint: 'Do not run ahead, let it finish', accept: ['await'], why: 'Every step takes a moment' };
  const see: BlankJob['gaps'][number] = { hint: 'It has to be there', options: [['toBeVisible', 1, 'And it waits a little by itself'], ['toBeHidden', 0, 'Exactly the opposite'], ['toBePretty', 0, 'If only that existed']] };
  const n = r.int(2, 6);
  const [title, file, code, gaps, brief] = r.pick([
    [`${l}, ${n} pieces`, 'cart.spec.js', `test('adds ${n} pieces', async ({ page }) => {\n  await page.{{1}}('/menu');\n  const more = page.getByRole('{{2}}',\n    { name: 'More ${l}' });\n\n  for (let i = 0; i < ${n}; i++)\n    {{3}} more.click();\n\n  await {{4}}(page.getByTestId('food'))\n    .toHaveText('${n0(n * p)}');\n});`, [goto, button, aw, expect], `Somebody has to tap ${n} times on plus and calculate ${n} times ${p}. Every night. Not me.`],
    [`Hello, ${person}`, 'signup.spec.js', `test('greets by name', async ({ page }) => {\n  await page.goto('/signup');\n  await page.{{1}}('Name')\n    .{{2}}('${person}');\n  await page.getByLabel('Age').fill('${r.int(18, 70)}');\n  await page.getByRole('button',\n    { name: 'Sign up' }).{{3}}();\n\n  await expect(\n    page.getByText('Welcome, ${person}!'))\n    .{{4}}();\n});`, [label, fill, click, see], 'The welcome page showed the email again last week. Let a robot watch it.'],
    [`Search for "${l.split(' ')[0]!.toLowerCase()}"`, 'search.spec.js', `test('finds ${l.toLowerCase()}',\n  async ({ page }) => {\n  await page.{{1}}('/search');\n  await page.getByLabel('Search')\n    .{{2}}('${l.split(' ')[0]!.toUpperCase()}');\n\n  const list = page.getByRole('listitem');\n  await {{3}}(list).toHaveCount(1);\n  await expect(page.getByText('${l}'))\n    .{{4}}();\n});`, [goto, fill, expect, see], 'Capital letters in the search. We have repaired it twice. Not a third time.'],
    ['Nothing in the cart', 'empty.spec.js', `test('refuses an empty cart',\n  {{1}} ({ page }) => {\n  await page.goto('/cart');\n  await page.getByRole('{{2}}',\n    { name: 'Order' }).{{3}}();\n\n  await expect(\n    page.getByText('Your cart is empty.'))\n    .{{4}}();\n});`, [{ hint: 'So that await works inside', options: [['async', 1, 'async outside, await inside'], ['await', 0, 'Inside, yes. Out here it is the other word'], ['function', 0, 'The arrow already does that']] }, button, click, see], `The kitchen has cooked nothing, ${n} times, and delivered it. We want a test for that.`],
    [`Password for ${person}`, 'login.spec.js', `test('refuses a wrong password',\n  async ({ page }) => {\n  await page.goto('/login');\n  await page.{{1}}('Email')\n    .fill('${person.toLowerCase()}@test.example');\n  await page.getByLabel('Password')\n    .{{2}}('wrong-${n}');\n  {{3}} page.getByRole('button',\n    { name: 'Log in' }).click();\n\n  await {{4}}(page.getByRole('alert'))\n    .toContainText('Wrong email or password');\n});`, [label, fill, aw, expect], 'Every night somebody should try a wrong password. A robot does not get frustrated by it.'],
  ] as [string, string, string, BlankJob['gaps'], string][]);
  return {
    kind: 'blank',
    id: 'qa-f',
    title: `Robot: ${title}`,
    who: r.pick(['vangie', 'nico'] as const),
    brief,
    minutes: 4 + level,
    level,
    learn: r.pick(['qa-pw', 'qa-find']),
    lang: 'JavaScript',
    file,
    code,
    gaps,
    runs: [{ ask: `npx playwright test ${file.split('.')[0]}`, out: `Running 1 test using 1 worker\n\n  1 passed (${(r.int(8, 29) / 10).toFixed(1)}s)`, gaps: [1, 2, 3, 4], bad: '1 failed. Read the hint of the gap that is marked.' }],
    after: r.pick(['Green. And tonight it will be green again. I love robots.', 'One thing less that I have to click by hand.', 'It works while I sleep. That is my dream job.']),
  };
};

const fam = (id: string, name: string, line: string, make: Family['make'], from?: number): Family => ({
  id: `qa-f-${id}`,
  name,
  line,
  ...(from ? { from } : {}),
  make: (r, level) => ({ ...make(r, level), id: `qa-f-${id}` }),
});
export const families: Family[] = [
  fam('bugs', 'A new build', 'Five apps, and somebody has touched them', bugs),
  fam('report', 'Write it down', 'A bug, and a report that nobody has to ask about', report),
  fam('sev', 'All of it urgent', 'Reports from support, sorted by damage', severity),
  fam('border', 'At the border', 'Limits, vouchers, times: where exactly does it change?', border),
  fam('cases', 'Few tests', 'As few as possible, nothing forgotten', cases),
  fam('spec', 'Read before it is built', 'Sentences that nobody can test', spec),
  fam('sql', 'Behind the page', 'The test database and its secrets', sql, 2),
  fam('codes', '200, 201, 400, 401, 404', 'What should the server answer?', codes, 2),
  fam('logs', 'In the log', 'What do all the errors have in common?', logs, 3),
  fam('robot', 'Robots', 'Tests in Playwright, with holes', robot, 3),
];
