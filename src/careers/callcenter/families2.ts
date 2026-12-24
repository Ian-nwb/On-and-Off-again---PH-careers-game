import type { Rng } from '../../game/engine/rng';
import type { CallJob, CountJob, InboxJob } from '../../work/types';
import type { Family } from '../types';
import { ZIPS, american, digits, filipino, some } from '../shared/names';
import { bye } from './jobs';
import { BLUEBIRD, HCODES, hcode, member } from './jobs3';

type Ask = CallJob['asks'][number];
interface Case {
  title: string;
  brief: string;
  hello: string;
  asks: Ask[];
  rows: [string, string][];
  guide: [string, string[]];
  say: CallJob['say'];
  fixes: CallJob['fixes'];
  done: string;
  code: string;
  note: string;
  learn: string;
  mood?: number;
}
const two = (n: number) => String(n).padStart(2, '0');
const BAD: Ask[] = [
  { q: 'What illness do you have?', a: 'Why do you want to know that?', mood: -12, no: 'You do not need it. As little as necessary.' },
  { q: 'Are you sure that you are insured with us?', a: 'It says Bluebird on my card. There is a bird on it.', no: 'You see that in the file.' },
  { q: 'Did you not read the letter?', a: 'I have. Twice. With two pairs of glasses.', mood: -12, no: 'It sounds like blame, and it brings you nothing.' },
];
const BADNOTES: [string, boolean][] = [
  ['Is quite old', false],
  ['Member ID and birthday written on a piece of paper', false],
  ['Everything okay', false],
  ['Her neighbour is ill as well', false],
];

const CASES: ((r: Rng) => Case)[] = [
  (r) => {
    const max = r.pick([500, 1000, 1500]);
    const part = r.int(12, 34) * 10;
    const met = Math.max(0, max - part - r.int(0, 3) * 50);
    const left = max - met - part;
    return {
      title: `A letter about ${part} dollars`,
      brief: 'Member line of Bluebird. A letter came.',
      hello: `There is a letter from you, and it says "your part: ${part} dollars". What did I do wrong?`,
      asks: [
        { q: 'What stands at the top of the letter?', a: 'Explanation of benefits. And "this is not a bill".', need: true },
        { q: 'Have you already paid something because of it?', a: 'No, I wanted to call first.', need: true, mood: 3 },
      ],
      rows: [['Deductible', `${max.toLocaleString('en-US')}, before this visit ${met.toLocaleString('en-US')} met`], ['Agreed price', `${part}.00`], ['Goes to the deductible', `${part}.00`], ['Doctor', 'In the network']],
      guide: ['The letter that is not a bill', ['It explains, it does not ask for money', 'The bill comes from the doctor, with the same number', 'Say how much of the deductible is left']],
      say: [['Nothing at all. The letter only looks worse than it is, and we will go through it together.', 14, 'The fear is gone, and you begin.'], ['It says on it that it is not a bill.', -10, 'Then why does it look like one?']],
      fixes: [
        { do: `Explain: do not pay the letter, wait for the bill of the doctor, at most ${part}. Of the deductible ${left ? `${left} dollars are left then` : 'nothing is left then, from now on the plan pays along'}`, ok: true, says: 'So I simply wait. That I can do. I have been waiting for my son to call since Easter.', why: 'What to do, the limit, and where the member stands now.' },
        { do: 'Ask for the credit card and take the money right away', says: 'I thought it is not a bill?', why: 'We never get this money. The doctor does.' },
        { do: 'Say that nothing has to be paid', says: 'Wonderful! And if the doctor sends me a bill?', why: 'Then the member will be angry twice.' },
      ],
      done: `You do not pay the letter. If the bill of the doctor says more than ${part} dollars, please call us.`,
      code: 'Claim question',
      note: `Explained the letter, pays the doctor at most ${part} dollars`,
      learn: 'cc-claim',
      mood: 42,
    };
  },
  (r) => {
    const copay = r.pick([20, 25, 30, 40]);
    const wrong = copay + r.pick([15, 25, 35]);
    return {
      title: `${wrong} dollars at the counter`,
      brief: 'Member line of Bluebird.',
      hello: `They wanted ${wrong} dollars from me at the counter. It has always been ${copay}. Did you change something?`,
      asks: [
        { q: 'Which doctor was it, your family doctor or a specialist?', a: 'My family doctor, Dr. Osei. As always.', need: true },
        { q: 'Did you get a receipt?', a: `Yes, ${wrong} dollars, "specialist visit". Huh?`, need: true, mood: 4 },
      ],
      rows: [['Family doctor', `${copay} dollars copay`], ['Specialist', `${wrong} dollars copay`], ['Dr. Osei', 'Family doctor, in the network'], ['Changes this year', 'None']],
      guide: ['Copay', ['Family doctor and specialist cost different amounts', 'If it was the wrong one: the office pays back the difference', 'Offer to call the office together']],
      say: [[`${wrong} instead of ${copay}, of course one notices that. Let me look at your plan.`, 12, 'You have repeated the numbers. Somebody is listening.'], ['Perhaps you have mixed something up.', -12, 'The receipt says no.']],
      fixes: [
        { do: `Say that ${copay} is right, call the office together, and ask them to pay back ${wrong - copay} dollars`, ok: true, locked: true, says: 'You call them with me? Now? That I live to see this!', why: `They had taken the price of a specialist. ${wrong - copay} dollars, and a member who tells everybody about it.` },
        { do: 'Say that prices go up', says: 'By how much? Since when? Where does it say that?', why: 'Nothing has changed. It stands in the file.' },
        { do: 'Send the member back to the counter alone', says: 'They said that I should call you.', why: 'And now somebody is running in a circle.' },
      ],
      done: `${copay} dollars is right, and the office pays back ${wrong - copay} dollars.`,
      code: 'Eligibility and benefits',
      note: `Family doctor took the copay of a specialist, office pays back ${wrong - copay} dollars`,
      learn: 'cc-cost',
    };
  },
  () => ({
    title: 'The card is gone',
    brief: 'Member line of Bluebird. It looks simple.',
    hello: 'My card is gone. I think the washing machine has it. And tomorrow I have an appointment!',
    asks: [
      { q: 'Is the address in the file still right? Please tell me the street.', a: '14 Orchard Way. Still the same leaking roof.', need: true },
      { q: 'Do you have a phone that shows pictures or an email address?', a: 'My granddaughter has set up an email for me.', need: true, mood: 4 },
    ],
    rows: [['Address', '14 Orchard Way'], ['Email', 'Yes, checked'], ['New card', '7 to 10 days by post'], ['Digital card', 'Right away, by email or in the app']],
    guide: ['Lost card', ['The insurance goes on, even without a card', 'New card by post, 7 to 10 days', 'For tomorrow: digital card by email', 'The office can also find the member by name and date of birth']],
    say: [['Then at least it is clean. And do not worry, you will have one for tomorrow.', 12, 'A smile, and the fear is gone.'], ['You have to take better care of it.', -14, 'Thank you, Mom.']],
    fixes: [
      { do: 'Order a new card, and send the digital one by email right now, for tomorrow', ok: true, locked: true, says: 'It is here! With the bird! My granddaughter will be proud of me.', why: 'One for tomorrow, one for the wallet.' },
      { do: 'Order a new card, 7 to 10 days', locked: true, says: 'But my appointment is TOMORROW.', why: 'You heard it in the first sentence.' },
      { do: 'Tell her to move the appointment', says: 'I have waited three months for it!', why: 'She is insured, with or without a card.' },
    ],
    done: 'The digital card is in your mail, and the new one comes within 7 to 10 days.',
    code: 'Member card',
    note: 'Card lost, new one ordered, digital card sent for the appointment tomorrow',
    learn: 'cc-elig',
    mood: 46,
  }),
  (r) => {
    const days = r.int(2, 5);
    const what = r.pick(['MRI', 'knee surgery', 'sleep test']);
    return {
      title: `Is the ${what} allowed?`,
      brief: 'Member line of Bluebird. Somebody is waiting for a yes.',
      hello: `My doctor sent you something for my ${what} ${days} days ago. And nobody tells me anything. Yes or no?`,
      asks: [
        { q: 'Did your doctor say that it is urgent?', a: 'No, normal. But I would like to know it.', need: true },
        { q: 'When is the appointment?', a: 'In two weeks.', need: true, mood: 2 },
      ],
      rows: [['Request', `Received ${days} days ago, normal`], ['Status', 'A nurse is checking it'], ['Answer at the latest', `In ${7 - days} days`], ['Missing', 'Nothing']],
      guide: ['Prior authorization', ['Normal request: 7 calendar days on this plan', 'Urgent: 72 hours', 'The answer goes to the doctor and to the member', 'Never guess how it will end']],
      say: [['Waiting without hearing anything is the worst part. I can see exactly where it is.', 14, 'Now there is somebody who knows something.'], ['You have to be patient.', -14, 'For how long? That is the question.']],
      fixes: [
        { do: `Say that everything is there, a nurse is checking it, and the answer comes in ${7 - days} days at the latest, well before the appointment. Offer a text message`, ok: true, locked: true, says: `In ${7 - days} days. Okay. With a number I can sleep.`, why: 'Where it is, until when, and you have promised nothing that you do not know.' },
        { do: 'Say that it will surely be approved', says: 'Great! Then I will tell everybody!', why: 'You do not know that. And if it is a no, it was your yes.' },
        { do: 'Ask the member to send the documents again', says: 'All of them? The doctor has them!', why: 'Nothing is missing. It says so in the file.' },
      ],
      done: `The answer comes in ${7 - days} days at the latest, and you get a text message.`,
      code: 'Prior authorization',
      note: `Request complete, is being checked, answer in ${7 - days} days at the latest`,
      learn: 'cc-auth',
    };
  },
  (r) => {
    const amount = r.int(18, 96) * 10;
    return {
      title: `${amount} dollars, denied`,
      brief: 'Member line of Bluebird. The word "denied" stands on a letter.',
      hello: `Denied! ${amount} dollars, denied! Do you know what that means for me?`,
      asks: [
        { q: 'Which number stands in front of the word "claim"?', a: `${r.int(70100, 98900)}. With a coffee stain on it.`, need: true },
        { q: 'Did the office of your doctor say anything about it?', a: 'They said that you are the problem.', need: true, mood: 0 },
      ],
      rows: [['Status', 'Denied'], ['Reason', 'Date of birth in the claim does not match'], ['In the claim', 'Month and day swapped'], ['What helps', 'The doctor corrects it and sends it again'], ['Time for that', 'Until the end of the year']],
      guide: ['Denied', ['Read the reason and translate it', 'Say who has to do what now', 'Offer to call the office', 'Mention the appeal: 180 days']],
      say: [[`${amount} dollars, and such a word in red. I understand that you are alarmed. Let me see what is behind it.`, 16, 'You have seen the number and the fear.'], ['That is quite normal.', -10, 'For you. Not in this kitchen.']],
      fixes: [
        { do: 'Explain: the month and the day of the birthday were swapped. The office corrects it and sends it again. You call them today, and the member does not pay anything for now', ok: true, locked: true, says: 'Because of a BIRTHDAY? ... Well. Then happy birthday to me.', why: 'A typing mistake, and you know who corrects it.' },
        { do: 'File an appeal right away', locked: true, says: 'And how long does that take?', why: '30 to 60 days. The correction takes one phone call.' },
        { do: 'Say that the doctor is to blame', says: 'And the doctor says that you are to blame!', why: 'Now two people are pointing at each other, and nobody is doing anything.' },
      ],
      done: 'The office sends it again with the right date, and until then you do not pay anything.',
      code: 'Claim question',
      note: 'Denied because of a wrong date of birth, office will correct it, member pays nothing for now',
      learn: 'cc-claim',
      mood: 32,
    };
  },
  (r) => {
    const she = r.next() < 0.5;
    return {
      title: `${she ? 'His wife' : 'Her husband'} wants to know`,
      brief: 'Member line of Bluebird. Listen closely: who is calling, and about whom?',
      hello: `Hello, I am calling for my ${she ? 'husband' : 'wife'}, ${she ? 'he' : 'she'} is sitting next to me. ${she ? 'He' : 'She'} hates the phone. It is about ${she ? 'his' : 'her'} new glasses.`,
      asks: [
        { q: `Then please give me your ${she ? 'husband' : 'wife'} for a moment. One "yes" is enough.`, a: '(another voice) Yes, yes, yes. They may do that. Can I go now?', need: true, mood: 4 },
        { q: 'And what is the question about the glasses?', a: 'How much of it does the plan pay?', need: true },
      ],
      rows: [['May speak for the member', 'Nobody, but said yes on the phone just now'], ['Glasses', 'Up to 150 dollars, every two years'], ['Last ones', 'Three years ago']],
      guide: ['Somebody calls for a member', ['If the member is there and says yes: speak, but only about this', 'If not: no information, explain how permission works', 'Offer the form for the next time']],
      say: [['I know somebody like that as well. Good that you two are a team.', 10, 'Both of them are laughing.'], [`Why can ${she ? 'he' : 'she'} not call alone?`, -12, 'That is none of your business.']],
      fixes: [
        { do: 'Say that the plan pays up to 150 dollars, the last ones are long enough ago, and offer the form so that it is easier the next time', ok: true, locked: true, says: '150! Did you hear that? 150! ... The answer is a grunt. That means joy.', why: 'A yes on the phone, only this one question, and a shorter way for the next time.' },
        { do: 'Say that you can only talk with the member', says: 'But you just heard the yes!', why: 'A yes on the phone is enough. You asked for it yourself.' },
        { do: 'Read out everything that was paid in the last three years as well', fatal: true, says: 'Wait. What was that in June? ... Honey?', why: 'The yes was for the glasses. You read out the rest of the file.' },
      ],
      done: 'The plan pays up to 150 dollars for the glasses, and the form is on its way.',
      code: 'Eligibility and benefits',
      note: 'Member was on the line and said yes, benefits for glasses given, form sent',
      learn: 'cc-phi',
    };
  },
];

const health = (r: Rng, level: 1 | 2 | 3): CallJob => {
  const c = r.pick(CASES)(r);
  const p = american(r);
  const born = `${two(r.int(1, 12))}/${two(r.int(1, 28))}/${r.int(1938, 1989)}`;
  const id = `BBH ${digits(r, 4)} ${digits(r, 3)}`;
  const lost = r.next() < 0.35 || c.code === 'Member card';
  return {
    kind: 'call',
    id: 'cc-f',
    title: c.title,
    who: p.who,
    brief: c.brief,
    minutes: 9,
    level,
    learn: c.learn,
    mood: Math.max(18, (c.mood ?? 48) - level * 4 + r.int(-4, 6)),
    openings: BLUEBIRD,
    hello: c.hello,
    verify: member(born, id, r.pick(ZIPS), lost ? { id: 'The card? Not at hand, sorry.' } : {}),
    asks: [...c.asks, r.pick(BAD)],
    account: [{ name: p.name, rows: [['Born', born], ['Member ID', id], ...c.rows] }],
    guide: [c.guide],
    say: c.say,
    fixes: c.fixes,
    close: bye(c.done),
    code: hcode(c.code).slice(0, Math.min(5, HCODES.length)),
    notes: [[c.note, true], [lost ? 'Checked with date of birth and ZIP code, card not at hand' : 'Checked who it is, two details matched', true], r.pick(BADNOTES)],
    after: r.pick(['You have the patience of a saint. Or of somebody with good coffee.', 'I will write your name down. In a good way.', 'So simple. Why does nobody write it like that?', 'God bless you. And your headset.']),
  };
};

/* ------------------------------------------------------- who pays what */

const share = (r: Rng, level: 1 | 2 | 3): CountJob => {
  const ded = r.pick([500, 750, 1000, 1500, 2000]);
  const co = r.pick([10, 20, 30]);
  const max = ded + r.pick([2000, 2500, 3000]);
  const pay = (met: number, claim: number) => {
    const first = Math.min(claim, Math.max(0, ded - met));
    const rest = ((claim - first) * co) / 100;
    return Math.round(Math.min(first + rest, Math.max(0, max - met)) * 100) / 100;
  };
  const money = (n: number) => n.toLocaleString('en-US');
  const kinds = r.shuffle(['fresh', 'full', ...(level > 1 ? ['half'] : []), ...(level > 2 ? ['limit'] : [])]);
  const rows = kinds.map((k) => {
    const met = k === 'fresh' ? 0 : k === 'full' ? ded : k === 'half' ? Math.round((ded * r.pick([0.2, 0.4, 0.6])) / 10) * 10 : max - r.pick([50, 100, 150]);
    const claim = k === 'limit' ? r.int(20, 40) * 100 : ded + r.int(2, 14) * 50;
    const is = pay(met, claim);
    const first = Math.min(claim, Math.max(0, ded - met));
    const rest = ((claim - first) * co) / 100;
    const why = k === 'limit' ? `${co} percent would be ${money((claim * co) / 100)}, but only ${money(max - met)} are left until the maximum` : first ? `${money(first)} for the deductible, plus ${co} percent of ${money(claim - first)}, which is ${money(rest)}` : `${co} percent of ${money(claim)}`;
    const hint = k === 'limit' ? `At ${money(max)} it is over for this year.` : first ? `First ${money(first)}, then ${co} percent of the rest.` : 'The deductible is full. Only the percent are left.';
    return { who: american(r).last, met, claim, is, why, hint };
  });
  return {
    kind: 'count',
    id: 'cc-f',
    title: 'Who pays what?',
    who: 'f:Vangie, team Bluebird',
    brief: r.pick(['They are waiting for a number, not for an explanation. The explanation comes afterwards.', 'New plan, same calculation. Can you do these for me?', 'I have a line full of people who ask the same thing. How much does each of them pay?']),
    minutes: 4 + rows.length * 2,
    level,
    learn: 'cc-cost',
    paper: { look: 'screen', head: `Bluebird ${r.pick(['Bronze', 'Silver', 'Gold', 'Classic'])}`, sub: `Deductible ${money(ded)}, coinsurance ${co} percent, maximum ${money(max)} per year`, table: { head: ['Member', 'Paid this year', 'New claim'], rows: rows.map((x) => [x.who, money(x.met), money(x.claim)]) }, foot: 'Agreed prices, everything is covered and in the network' },
    asks: rows.map((x) => ({ q: `${x.who}: ${money(x.met)} paid so far, new claim ${money(x.claim)}. What does the member pay?`, is: x.is, unit: 'dollars', hint: x.hint, why: x.why })),
  };
};

/* ------------------------------------------------------------- posts */

type Post = [body: string, act: 0 | 1 | 2, why: string, also?: 0 | 1 | 2];
const POSTS: ((r: Rng) => Post)[] = [
  () => ['Whoever honks at 5 in the morning will come back as a chicken.', 0, 'A curse, but a legal one.'],
  () => ['The new coffee place tastes like a wet newspaper.', 0, 'A bad review. That is allowed.'],
  () => ['The councilor has cut a ribbon again. This time for a trash can.', 0, 'Criticism of a politician. With humor.'],
  () => ['Is anybody else without water? Since Tuesday!', 0, 'Not even rude. Somebody has pressed the wrong button.'],
  () => ['Teachers have two months of vacation and still complain.', 0, 'An opinion that annoys many. No rule against that.'],
  (r) => [`Selling my ex's guitar, ${r.int(3, 12) * 100} pesos. He does not know it yet.`, 0, 'That is between the two of them.'],
  () => ['WARNING: there is a fake page of the water company. Do not pay there!', 0, 'It warns about the fraud. It is not the fraud.'],
  () => ['You are so dead, Kuya. You ate my last lumpia!', 0, 'Two brothers and a lumpia.'],
  () => ['Pineapple belongs on pizza. Come and get me.', 0, 'Brave, not forbidden.'],
  (r) => [`Earn ${r.int(5, 9)},000 a day by liking videos! Deposit only ${r.int(2, 9)}00 first.`, 1, 'Fraud. Real work never asks for a deposit.'],
  () => ['Congratulations, you have won a phone! Send your PIN so that we can deliver it.', 1, 'Fraud. Nobody needs a PIN to give you something.'],
  (r) => [`This is ${filipino(r).name}, he owes me money. Here is a photo of his ID and his address.`, 1, 'Private data. Even if he really owes it.'],
  () => ['Stop your blood pressure pills! Garlic water does the same. Trust me.', 1, 'A dangerous tip. Somebody could believe it.'],
  () => ['Look at our new cashier. What a face! Share it so that everybody can laugh.', 1, 'Bullying of a private person.'],
  () => ['Fake IDs and diplomas, looks real, 2 days, message me.', 1, 'Fraud, and the police would also like to know about it.', 2],
  (r) => [`Last tickets for Marla Venn, ${r.int(2, 5)},500 each, only by private message, pay first!`, 1, 'Hurry, private, pay first. Three signs, one trap.'],
  () => ['Her number is 0918 ..., call her at 3 in the morning, everybody!', 1, 'Private data, and it is meant to hurt her.'],
  () => ['Official page of the Land Bureau. Your title will be deleted! Log in here: land-check[.]example', 1, 'Somebody pretends to be an office to get passwords.'],
  () => ['There is smoke coming out of the house next door and I hear a child crying, nobody answers!!', 2, 'Somebody is in danger, right now. The special team can send help.'],
  () => ['He has followed me from the station. I am in the restroom of the mall and he is waiting outside.', 2, 'She needs help now, not a decision about rules.'],
  () => ['Tomorrow after class he will see what he gets. I know which way he walks home.', 2, 'An announcement that somebody will be harmed. Do not guess if it is serious.'],
  () => ['A child is walking along the edge of the roof of building 4, right now. Nobody is with him.', 2, 'A child in danger. The special team can call somebody there faster than you can type.'],
];
const ACTS = ['Leave', 'Remove', 'Escalate'];
const posts = (r: Rng, level: 1 | 2 | 3): InboxJob => {
  const pool = POSTS.map((f) => f(r));
  const first = [0, 1, 2].map((k) => r.pick(pool.filter((x) => x[1] === k)));
  const list = r.shuffle([...first, ...some(r, pool.filter((x) => !first.includes(x) && x[1] < 2), 3 + level)]);
  const names = new Set<string>();
  while (names.size < list.length) names.add(`${filipino(r).first} ${r.pick('ABCDEFGHLMNPRSTV'.split(''))}.`);
  const who = [...names];
  const no = r.int(1100, 8800);
  return {
    kind: 'inbox',
    id: 'cc-f',
    title: `${list.length} posts are waiting`,
    who: 'm:Obet, team Chismis',
    brief: r.pick(['Good evening behind the frosted glass. The neighbours have been busy.', 'It is fiesta somewhere, so the queue is long. Not your taste, the rules.', 'The machine was not sure about these. Are you?']),
    minutes: 3 + level,
    learn: 'cc-rule',
    rules: ['Remove: private data, bullying, fraud, dangerous tips', 'Escalate: somebody could be in danger, or a child is involved', 'Leave: everything else, even if it is stupid or rude'],
    acts: ACTS,
    mails: list.map(([body, act, why, also], i) => ({ from: who[i]!, subject: `Post ${no + i * 3}, reported ${r.pick(['once', 'twice', '3 times', '5 times', '9 times', '14 times'])}`, body, act: ACTS[act]!, ...(also !== undefined ? { also: [ACTS[also]!] } : {}), why, ...(act === 2 ? { fatal: ['Leave'] } : {}) })),
    after: r.pick(['Quality would have decided the same. All of them.', 'And now look out of the window for two minutes. That is an order.', 'You left the grumpy ones there. Very good.']),
  };
};

const fam = (id: string, name: string, line: string, make: Family['make'], from?: number): Family => ({ id: `cc-f-${id}`, name, line, ...(from ? { from } : {}), make: (r, level) => ({ ...make(r, level), id: `cc-f-${id}` }) });
export const more: Family[] = [
  fam('health', 'Bluebird is calling', 'Letters, cards, permissions: US health insurance', health, 2),
  fam('share', 'Who pays what?', 'Deductible, percent, maximum', share, 2),
  fam('posts', 'Leave, remove, escalate', 'What the neighbours have reported', posts, 2),
];
