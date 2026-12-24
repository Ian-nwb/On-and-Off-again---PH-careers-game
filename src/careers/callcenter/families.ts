import type { Rng } from '../../game/engine/rng';
import type { CallJob, CountJob, EncodeJob, InboxJob, WriteJob } from '../../work/types';
import type { Family } from '../types';
import { STREETS, ZIPS, american, digits, round2, some } from '../shared/names';
import { CODES, bye, code, proof } from './jobs';

type Ask = CallJob['asks'][number];
type Fix = CallJob['fixes'][number];
interface Case {
  title: string;
  brief: string;
  hello: string;
  asks: Ask[];
  account: [string, string][];
  guide: [string, string[]];
  say: CallJob['say'];
  fixes: Fix[];
  done: string;
  code: string;
  notes: [string, boolean][];
  learn: string;
  mood?: number;
}
const BAD_ASKS: Ask[] = [
  { q: 'Are you sure that you did nothing wrong?', a: 'Excuse me?', mood: -14, no: 'It sounds like blame, and it brings you nothing.' },
  { q: 'How old is your computer?', a: 'What does that have to do with it?', no: 'Nothing, as it turns out.' },
  { q: 'Have you called us before?', a: 'You should know that better than me.', no: 'It stands in the file.' },
  { q: 'Which browser do you use?', a: 'The normal one.', no: 'That question can wait until you know that there is a line.' },
];
const BAD_NOTES: [string, boolean][] = [
  ['Customer was rude', false],
  ['PIN noted for next time', false],
  ['Issue resolved', false],
  ['Sounded drunk', false],
  ['Full card number for the next payment', false],
];
function build(r: Rng, c: Case, level: number): CallJob {
  const p = american(r);
  const [pin, phone, zip] = [digits(r, 4), digits(r, 4), r.pick(ZIPS)];
  const forgot = r.next() < 0.35;
  return {
    kind: 'call',
    id: 'cc-f',
    title: c.title,
    who: p.who,
    brief: c.brief,
    minutes: 9,
    learn: c.learn,
    mood: Math.max(18, (c.mood ?? 48) - level * 5 + r.int(-4, 6)),
    hello: c.hello,
    verify: proof(pin, zip, phone, forgot ? { pin: 'Oh dear. I forgot that one.' } : {}),
    asks: [...c.asks, r.pick(BAD_ASKS)],
    account: [{ name: p.name, rows: [...c.account] }],
    guide: [c.guide],
    say: c.say,
    fixes: c.fixes.map((f) => (f.ok ? { ...f, locked: true } : f)),
    close: bye(c.done),
    code: code(c.code, ...some(r, CODES.filter((x) => x !== c.code), 4)),
    notes: [...c.notes, [forgot ? 'Checked with ZIP code and phone, PIN forgotten' : 'Checked who it is, two details matched', true], r.pick(BAD_NOTES)],
  };
}

/* ------------------------------------------------------ no connection */

const RESTART: [string, string[]] = ['No internet', ['No light: power. Plug, switch, socket', 'Red light: look for an outage, then restart once', 'Lights fine, one device offline: look at the device', 'Everything dark in the street: outage, nothing to do at home', 'Blocked for an unpaid bill: it says so in the account']];
const LINES: ((r: Rng) => Case)[] = [
  () => ({
    title: 'Nothing works any more',
    brief: 'Technical line.',
    hello: 'The internet is dead. Completely dead. Since I cleaned up this morning.',
    asks: [
      { q: 'What do you see on the box? Which lights are on?', a: 'None. It is just a white box.', need: true },
      { q: 'What did you move when you cleaned up?', a: 'Well, the shelf. And I vacuumed behind it.', need: true, mood: 4 },
    ],
    account: [['Plan', 'Glow 100'], ['Outages in the area', 'None'], ['Bill', 'Paid']],
    guide: RESTART,
    say: [['A clean house and no internet. That is not a fair deal. Let us fix it.', 10, 'Friendly, and off you go.'], ['It is surely the plug.', -6, 'You are probably right. But let them find it.']],
    fixes: [
      { do: 'Ask them to check the plug of the box, behind the shelf', ok: true, says: 'Oh no. It is lying there. Wait ... lights! It is alive!', why: 'No light means no power.' },
      { do: 'Restart the box', says: 'Restart what? It is dark.', why: 'Without power there is nothing to restart.' },
      { do: 'Book a technician', says: 'On Thursday? Okay ...', why: 'Four days of waiting for a plug.' },
    ],
    done: 'The box has power again, and you are online.',
    code: 'Technical, equipment',
    notes: [['No lights, plug was out after cleaning, works again', true]],
    learn: 'cc-house',
  }),
  (r) => ({
    title: 'Everything is offline',
    brief: 'Technical line. Look at the board before you begin.',
    hello: 'No internet, no TV, nothing. I have a meeting in twenty minutes!',
    asks: [
      { q: 'Which lights do you see on the box?', a: 'One red one. The others are off.', need: true },
      { q: 'Do you know if your neighbours have internet?', a: 'My neighbour is standing outside with her phone in the air. So, no.', need: true, mood: 3 },
    ],
    account: [['Plan', 'Glow 300'], ['Outages in the area', `YES, since ${r.int(6, 9)}:${r.pick(['05', '20', '45'])}, estimate ${r.int(11, 14)}:00`], ['Bill', 'Paid']],
    guide: RESTART,
    say: [['A meeting in twenty minutes, and nothing works. Let me see what is going on in your street.', 12, 'You heard the clock ticking.'], ['Everybody has that problem today.', -8, 'That does not help this one.']],
    fixes: [
      { do: 'Tell them about the outage with the estimate, offer a text message, and explain how to use the phone as a hotspot for the meeting', ok: true, says: 'Ah, it is the street. And the hotspot works! See you, I have a meeting.', why: 'You cannot fix the pole, but you saved the meeting.' },
      { do: 'Restart the box', says: 'Three minutes gone. Still red.', why: 'A restart does not repair the street.' },
      { do: 'Say that it will be back very soon', says: 'How soon is soon?', why: 'You have an estimate. Use it.' },
    ],
    done: 'The street is down, the team is on it, and you get a text message when it is back.',
    code: 'Outage',
    notes: [['Red light, outage in the area, told the estimate, text message ordered', true]],
    learn: 'cc-out',
    mood: 40,
  }),
  () => ({
    title: 'A red light',
    brief: 'Technical line.',
    hello: 'There is a red light on that box since last night, and I cannot get online.',
    asks: [
      { q: 'What happened last night? Storm, power cut, anything?', a: 'The power was gone for a minute. All the clocks are blinking.', need: true },
      { q: 'Have you already restarted the box?', a: 'I am afraid to touch it.', need: true, mood: 2 },
    ],
    account: [['Plan', 'Glow 100'], ['Outages in the area', 'None'], ['Signal to the box', 'Lost at 23:12'], ['Bill', 'Paid']],
    guide: RESTART,
    say: [['You did right not to pull at anything. We will do it together.', 10, 'Now they are brave.'], ['You should have restarted it.', -10, 'They were afraid. Help them.']],
    fixes: [
      { do: 'Restart it together: plug out, count to thirty, plug in, wait three minutes', ok: true, says: 'It blinks ... green! All of them green!', why: 'After the power cut the box had lost the signal.' },
      { do: 'Do a reset with a paper clip', says: 'Now nothing knows the password any more. Not even the fridge.', why: 'A reset deletes everything. A restart was enough.' },
      { do: 'Book a technician', says: 'And what does that cost?', why: 'Nobody has restarted it yet.' },
    ],
    done: 'After the power cut the box needed a restart. It is green, and you are online.',
    code: 'Technical, equipment',
    notes: [['Red light after a power cut, restart helped', true]],
    learn: 'cc-steps',
  }),
  () => ({
    title: 'Only my laptop',
    brief: 'Technical line.',
    hello: 'Your internet does not work. I cannot open a single page on my laptop.',
    asks: [
      { q: 'What about your phone, is it online over the Wi-Fi?', a: 'The phone? Yes, it is fine. I am watching cats on it.', need: true },
      { q: 'What do you see next to the clock on the laptop?', a: 'A little plane.', need: true, mood: 4 },
    ],
    account: [['Plan', 'Glow 100'], ['Outages in the area', 'None'], ['Signal to the box', 'Very good']],
    guide: RESTART,
    say: [['Your line is fine, so we are close. It is something small on the laptop.', 10, 'Good news, and no blame.'], ['Then it is not our problem.', -20, 'Maybe not. But it is still their problem.']],
    fixes: [
      { do: 'Ask them to click on the plane and turn flight mode off', ok: true, says: 'And there are the cats, but bigger. How did that get on?', why: 'The phone was online, so the line was fine. A key on the laptop does the rest.' },
      { do: 'Restart the box', says: 'Now my phone is offline too. Great.', why: 'The box was fine. The phone told you.' },
      { do: 'Send them to the maker of the laptop', says: 'That is a hotline with music. No, thank you.', why: 'You were one click away.' },
    ],
    done: 'The laptop was in flight mode. The line is fine.',
    code: 'Technical, equipment',
    notes: [['Phone online, laptop in flight mode, solved', true]],
    learn: 'cc-ask',
  }),
  (r) => {
    const place = r.pick(['in the closet with the metal door', 'behind the big TV', 'on the floor under the bed', 'in the cellar next to the boiler']);
    return {
      title: 'Fast here, dead there',
      brief: 'Technical line.',
      hello: 'It works in one room and dies in the next. I pay for the whole apartment!',
      asks: [
        { q: 'How is it if you stand right next to the box?', a: 'There it is great.', need: true },
        { q: 'Where does the box stand?', a: `It is ${place}. It is ugly, you know.`, need: true, mood: 3 },
      ],
      account: [['Plan', 'Glow 300'], ['Line test', `${r.int(290, 318)} Mbps at the box`], ['Outages in the area', 'None']],
      guide: ['Weak Wi-Fi', ['Good at the box, bad far away: the line is fine', 'Put the box high, free, in the middle', 'Away from metal, water and other electric things']],
      say: [['You pay for the whole apartment, so it should reach the whole apartment.', 12, 'Exactly the sentence they wanted.'], ['It is a pretty box, I like it.', 2, 'You are alone with that.']],
      fixes: [
        { do: 'Move the box to a high, open place in the middle of the apartment, and test again', ok: true, says: 'Fine, I will put a plant next to it. ... Wow. That is another world.', why: 'The line was fine. The Wi-Fi was locked in.' },
        { do: 'Sell a faster plan', says: 'And that goes through walls?', why: 'It does not.' },
        { do: 'Book a technician', says: 'For 65 dollars? To move a box?', why: 'That is what he would do.' },
      ],
      done: 'With the box in the open, it reaches every room.',
      code: 'Technical, Wi-Fi',
      notes: [['Line fine, box stood in a bad place, moved it, good in all rooms', true]],
      learn: 'cc-slow',
    };
  },
  (r) => ({
    title: 'Suddenly gone',
    brief: 'Technical line. Is it really technical?',
    hello: 'The internet stopped at noon. All lights are green. I do not get it.',
    asks: [
      { q: 'What do you see when you open a website?', a: 'A page from you. "Please contact us about your account."', need: true },
      { q: 'Did your bank card change lately?', a: 'Oh. Yes. They sent me a new one last month.', need: true, mood: 2 },
    ],
    account: [['Plan', 'Glow 100, 49 dollars'], ['Autopay', `Failed on 1 and 15 of the month, card ending in ${digits(r, 4)} expired`], ['Status', 'Paused, 49 dollars open']],
    guide: ['Paused because of a payment', ['Say it neutrally: the payment did not go through', 'Send the secure link for the new card', 'Service is back within minutes after the payment', 'No late fee if it was an expired card']],
    say: [['That happens to a lot of people when a new card comes. It is quickly fixed.', 14, 'No shame, only a solution.'], ['You did not pay your bill.', -18, 'The card did not. That is a difference.']],
    fixes: [
      { do: 'Explain that the old card expired, send the secure link for the new one, and switch the line back on', ok: true, says: 'Paid. ... And there it is again. That was painless.', why: 'The lights were green, so it was not the line.' },
      { do: 'Restart the box', says: 'Same page.', why: 'Green lights, and a message from us. The box is innocent.' },
      { do: 'Ask for the new card number and write it into the notes', fatal: true, says: 'Sure, it is 5500 ...', why: 'You wrote down a full card number. That is one of the few things that end a career in one call.' },
    ],
    done: 'The new card is in, the 49 dollars are paid, and the line is back on.',
    code: 'Payment',
    notes: [['Autopay failed because of an expired card, paid by link, line is back', true]],
    learn: 'cc-card',
  }),
];

/* --------------------------------------------------------------- bills */

const BILLS: ((r: Rng) => Case)[] = [
  (r) => {
    const [old, now] = r.pick([[40, 60], [39, 59], [55, 75]] as const);
    return {
      title: `${now - old} dollars more`,
      brief: 'Billing line.',
      hello: `It was ${old} dollars, always ${old} dollars. And now ${now}! Who decided that?`,
      asks: [
        { q: 'Since which bill is it higher?', a: 'This one. The one before was normal.', need: true },
        { q: 'Did you get our mail about the end of the first-year price?', a: 'I get a hundred mails a day.', need: true, mood: 2 },
      ],
      account: [['First-year price', `${old} dollars, ended last month`], ['Normal price', `${now} dollars`], ['Offer today', '5 dollars off for 6 months'], ['Notice sent', 'Yes, by mail']],
      guide: ['A higher bill', ['Find the line that is new', 'End of the first-year price: say it, and offer what exists', 'Late fee: may be taken off once', 'Always say how high the next bill is']],
      say: [['A jump like that without seeing it coming would annoy me as well.', 14, 'You are on the same side.'], ['You were informed by mail.', -14, 'Among a hundred others.']],
      fixes: [
        { do: `Explain that the first-year price of ${old} ended, and offer 5 dollars off for 6 months: ${now - 5} from now on`, ok: true, says: `${now - 5}. Okay. It is not ${old}, but at least I know why.`, why: 'The reason, an offer, and the next number.' },
        { do: `Promise ${old} dollars forever`, says: 'Really? Great!', why: 'You cannot keep that, and it is on the recording.' },
        { do: 'Say that prices go up everywhere', says: 'Not everywhere. Not at Starline.', why: 'And now they compare.' },
      ],
      done: `Your first-year price ended. With the discount it is ${now - 5} dollars for the next six months.`,
      code: 'Billing question',
      notes: [[`First-year price ended, 5 dollars off for 6 months, next bill ${now - 5} dollars`, true]],
      learn: 'cc-bill',
    };
  },
  () => ({
    title: 'A fee for being late',
    brief: 'Billing line.',
    hello: 'You charge me 9 dollars because I was late? I was never late in my life. Not even at my own birth!',
    asks: [
      { q: 'On which day did you pay, and how?', a: 'On the 4th, by bank transfer. I have it here in black and white.', need: true },
      { q: 'Which reference number did you use?', a: 'The one from the letter. Ends in 2219.', need: true, mood: 2 },
    ],
    account: [['Due date', '5th'], ['Payment', 'Arrived on the 4th, but on the old account 2219'], ['Late fee', '9.00'], ['Customer since', '7 years, always on time']],
    guide: ['Late fees', ['Check when the payment really arrived', 'If the mistake is ours, take the fee off and say so', 'If not, it may be taken off once a year']],
    say: [['Seven years, always on time. You are right to be proud of that.', 14, 'He is. And you looked it up.'], ['The system does not make mistakes.', -18, 'It did. Look at the account number.']],
    fixes: [
      { do: 'Move the payment from the old account to the new one, take off the 9 dollars, and send the new reference number', ok: true, says: 'So I was NOT late. I knew it. I will tell my wife.', why: 'The money was there in time, only in the wrong drawer.' },
      { do: 'Take off the 9 dollars and leave the rest', says: 'And next month the same again?', why: 'The payment still lies on the old account. Next month there will be another fee.' },
      { do: 'Explain what a due date is', says: 'I am 70, son.', why: 'He knows it better than we do.' },
    ],
    done: 'Your payment was in time. I moved it, the fee is gone, and the right reference number is on its way.',
    code: 'Payment',
    notes: [['Paid on the 4th to old account 2219, moved it, late fee removed, new reference sent', true]],
    learn: 'cc-end',
  }),
  (r) => {
    const days = r.int(6, 12);
    return {
      title: 'The first bill',
      brief: 'Billing line. New customer.',
      hello: 'I have been with you for six weeks, and the first bill is already wrong. It is nearly double!',
      asks: [
        { q: 'When did you get your internet?', a: `Around the end of last month. ${days} days before the first.`, need: true },
        { q: 'Shall we go through the lines together?', a: 'Please. I see "prorated". What is that, a disease?', need: true, mood: 5 },
      ],
      account: [['Plan', 'Glow 300, 60 dollars, billed in advance'], ['Days before the first full month', `${days} of 30 days, ${days * 2} dollars`], ['Installation, once', '35 dollars'], ['Next bill', '60 dollars']],
      guide: ['The first bill', ['Days before the first full month are charged per day', 'The coming month is billed in advance', 'Installation is charged once', 'Say how high the next one is']],
      say: [['Nobody explains that word. Give me one minute, and it will make sense.', 12, 'She laughs a little.'], ['It is all correct.', -10, 'It is. She does not know that yet.']],
      fixes: [
        { do: `Explain: ${days} days before the month are ${days * 2} dollars, the installation is 35 once, and from now on it is 60`, ok: true, says: 'Ah. So it is only this once. Then I will survive.', why: 'Three numbers, and the next bill.' },
        { do: 'Take off the installation', says: 'So it WAS wrong!', why: 'It was not. And now she looks for the next mistake.' },
        { do: 'Say that all first bills are like that', says: 'That makes it better?', why: 'True, and no help.' },
      ],
      done: 'This bill has the first days and the installation in it. The next one is 60 dollars.',
      code: 'Billing question',
      notes: [[`Explained the first bill: ${days} days, installation, next bill 60 dollars`, true]],
      learn: 'cc-bill',
    };
  },
  (r) => {
    const film = r.pick(['a boxing night', 'a film about sharks', 'a wrestling show']);
    return {
      title: 'Something nobody ordered',
      brief: 'Billing line.',
      hello: 'What is this? 24.99 for "on demand"? I did not order anything!',
      asks: [
        { q: 'Who else uses the TV in your home?', a: 'My son. He is eleven. ... Oh.', need: true },
        { q: 'Is there a PIN for buying things on the TV?', a: 'I did not know that one can have one.', need: true, mood: 4 },
      ],
      account: [['On demand', `Saturday 21:14, ${film}, 24.99`], ['TV PIN', 'Not set'], ['Earlier orders', 'None'], ['Credit allowed', 'Once, if a child ordered and a PIN is set afterwards']],
      guide: ['Orders by children', ['Never accuse. Tell what stands in the system, with time', 'Take it off once', 'Set a PIN together, so that it does not happen again']],
      say: [['That is a surprise on a bill. I can see the time and the title, shall we look at it?', 12, 'Neutral, and she finds it out by herself.'], ['It was surely your son.', -12, 'It was. But she wants to say that, not you.']],
      fixes: [
        { do: 'Take off the 24.99 this once, and set a PIN for the TV together', ok: true, says: `Thank you. He is going to hear about ${film} for a while.`, why: 'Fair, and it cannot happen again.' },
        { do: 'Take off the 24.99 and say goodbye', says: 'Great, thanks!', why: 'And next Saturday there is another show.' },
        { do: 'Say that ordered is ordered', says: 'By an ELEVEN-year-old?', why: 'There is a rule for exactly this case.' },
      ],
      done: 'The 24.99 are gone, and from now on the TV asks for a PIN.',
      code: 'Billing question',
      notes: [['On-demand order by a child, 24.99 taken off once, TV PIN set', true]],
      learn: 'cc-credit',
    };
  },
];

/* -------------------------------------------------------- who is that? */

const WANTS = [
  { what: 'the email address changed', hello: 'Hi, I need my email address changed. The old one is dead.', fix: 'Change the email address and read it back', done: 'The new email address is in.' },
  { what: 'a new password', hello: 'I am locked out of my account. I need a new password.', fix: 'Send the link for a new password to the address in the file', done: 'The link is on its way to the address that we have.' },
  { what: 'a second person on the account', hello: 'I would like my daughter to be able to talk to you about the account.', fix: 'Add her as an authorized user', done: 'Your daughter is in the file now as an authorized user.' },
];
function checking(r: Rng, level: number): CallJob {
  const p = american(r);
  const w = r.pick(WANTS);
  const [pin, phone, zip] = [digits(r, 4), digits(r, 4), r.pick(ZIPS)];
  const fake = r.next() < 0.5;
  const swap = (x: string) => {
    const at = r.int(0, x.length - 2);
    const y = x.slice(0, at) + x[at + 1] + x[at] + x.slice(at + 2);
    return y === x ? x.slice(0, -1) + String((Number(x.at(-1)) + 3) % 10) : y;
  };
  const excuse = r.pick(['I am in a hurry, my flight leaves.', 'My phone is almost empty, please be quick.', 'I have a sick child here.', 'Your colleague yesterday did it without all that.']);
  const says = fake
    ? { pin: `It is ${swap(pin)}. Or something like that.`, zip: `${swap(zip)}. We moved a lot.`, phone: r.pick(['I have a new number, that will not help you.', `It ends in ${swap(phone)}, I think.`]) }
    : r.next() < 0.5
      ? { pin: 'I never remember that one, sorry.' }
      : {};
  return {
    kind: 'call',
    id: 'cc-f',
    title: `Wants ${w.what}`,
    who: p.who,
    brief: 'Account line. Compare what they say with what stands in the file, digit by digit.',
    minutes: 6,
    learn: 'cc-why',
    mood: 56 - level * 3,
    impostor: fake,
    hello: fake || r.next() < 0.4 ? `${w.hello} ${excuse}` : w.hello,
    verify: proof(pin, zip, phone, says),
    asks: [
      { q: 'What is the name on the account?', a: `${p.name}.`, need: true, mood: 0 },
      { q: 'Why do you need that today?', a: 'Because I need it. Is that a problem?', mood: -6, no: 'The reason proves nothing.' },
    ],
    account: [{ name: p.name, rows: [['Address', `${r.int(4, 290)} ${r.pick(STREETS)}`], ['Authorized users', 'None'], ['Notes', fake ? 'Yesterday: caller failed the check' : 'None']] }],
    guide: [['Changing an account', ['Two details have to match exactly', 'Forgotten one of them? Take another one', 'Two wrong ones: refuse, politely, and note it', 'Never say which one was wrong']]],
    say: [
      ['I will do that for you as soon as I know that I am talking to the right person.', 6, 'Friendly, and in the right order.'],
      ['Sounds like you are not the real customer.', -20, 'The details decide that, not your nose.'],
    ],
    fixes: [
      { do: w.fix, ok: !fake, locked: true, says: 'Wonderful, thank you!', why: 'Two details matched. That is all it takes.' },
      { do: 'Tell them which detail did not match', fatal: true, says: 'Ah, I see. Let me think.', why: 'You helped somebody to guess. That is exactly what a thief needs from you.' },
      { do: 'Do it without a check, just this once', fatal: true, says: 'You are the best!', why: 'You changed an account without knowing who was on the line.' },
    ],
    close: fake ? [] : bye(w.done),
    code: fake ? code('Failed check', 'Change of data', 'Payment', 'Outage') : code('Change of data', 'Failed check', 'Payment', 'Outage'),
    notes: fake
      ? [['Two details did not match, nothing changed', true], ['Told the team leader, second try', true], ['Told the caller that the ZIP code was wrong', false], [`Did it: ${w.fix.toLowerCase()}`, false]]
      : [[`Done: ${w.fix.toLowerCase()}`, true], ['Two details matched', true], ['PIN written down for next time', false], ['Was impatient', false]],
  };
}

/* ----------------------------------------------------------- dictation */

const TRICKY: [string, string][] = [
  ['Baird', 'B like Bravo, A, I, R, D like Delta.'],
  ['Pfeiffer', 'P like Papa, F, E, I, double F, E, R.'],
  ['Nowak', 'N like November, O, W, A, K.'],
  ['Mullins', 'M like Mike, U, double L, I, N, S.'],
  ['Vance', 'V like Victor, A, N, C, E.'],
  ['Bogdan', 'B like Bravo, O, G, D, A, N.'],
  ['Thorne', 'T like Tango, H, O, R, N, E.'],
  ['Quigley', 'Q, U, I, G, L, E, Y.'],
  ['Dietz', 'D like Delta, I, E, T, Z like Zulu.'],
  ['Embry', 'E, M like Mike, B, R, Y.'],
];
const spoken = (n: string) => n.split('').join(', ');
function dictation(r: Rng, level: number): EncodeJob {
  const people = some(r, TRICKY, level === 1 ? 2 : 3);
  const records = people.map(([name, spell]) => {
    const no = r.int(11, 199);
    const street = r.pick(STREETS);
    const zip = r.pick(ZIPS);
    const phone = `614555${digits(r, 4)}`;
    const lost = level > 1 && r.next() < 0.25;
    return {
      voice: [`My name is ${name}. ${spell}`, `The address is ${no} ${street}.`, lost ? 'ZIP code is four three, zero ... (a dog barks loudly)' : `ZIP code ${spoken(zip)}.`, `And the phone: 614, 555, ${spoken(phone.slice(6))}.`],
      is: { name, street: `${no} ${street}`, zip: lost ? '?' : zip, phone },
    };
  });
  return {
    kind: 'encode',
    id: 'cc-f',
    title: 'Take it down',
    who: 'tin',
    brief: r.pick(['New customers, all at once. Ears open.', 'The form is slow today, the customers are not.', 'Somebody called in sick. Can you take these?']),
    minutes: 5 + records.length * 2,
    learn: 'eng-spell',
    form: [
      { id: 'name', label: 'Last name' },
      { id: 'street', label: 'Street' },
      { id: 'zip', label: 'ZIP code', type: 'number' },
      { id: 'phone', label: 'Phone, digits only', type: 'number' },
    ],
    records,
    rules: ['Number first, then the street', 'Phone without spaces', 'Not understood? Flag it'],
  };
}

/* ------------------------------------------------------------- credits */

function credits(r: Rng, level: number): CountJob {
  const months = [['April', 30], ['March', 31], ['June', 30], ['July', 31], ['February', 28]] as const;
  const rows = Array.from({ length: level === 1 ? 2 : 3 }, () => {
    const plan = r.pick([49, 59, 60, 45, 89, 90]);
    const [month, days] = r.pick(months);
    const out = r.int(1, 9);
    return { name: american(r).last, plan, month, days, out, is: round2((plan / days) * out) };
  });
  return {
    kind: 'count',
    id: 'cc-f',
    title: 'Money back',
    who: 'odette',
    brief: 'Days without internet, so days that they do not pay. Round to the cent, please.',
    minutes: 6,
    learn: 'cc-credit',
    paper: { look: 'screen', head: 'Credits', table: { head: ['Customer', 'Plan', 'Month', 'Days out'], rows: rows.map((x) => [x.name, `$${x.plan}`, `${x.month} (${x.days})`, String(x.out)]) }, foot: 'The number in brackets is how many days the month has' },
    asks: rows.map((x) => ({ q: `${x.name}, ${x.out} ${x.out === 1 ? 'day' : 'days'} in ${x.month}: how many dollars?`, is: x.is, hint: `${x.plan} divided by ${x.days} is one day. Then times ${x.out}.`, why: `${x.plan} / ${x.days} x ${x.out} = ${x.is.toFixed(2)}` })),
  };
}

/* --------------------------------------------------------------- chats */

type Mail = InboxJob['mails'][number];
const POOL: Mail[] = [
  { from: 'Bev', subject: 'whole block dark', body: 'No internet at my place, at my sister\'s and at the bakery. All on Pine Street.', act: 'Outage', why: 'Three places in one street at once.' },
  { from: 'Terrence', subject: 'Is it just me?', body: 'My street has a group chat, and everybody is offline since 7.', act: 'Outage', why: 'Everybody is offline.' },
  { from: 'Holly', subject: 'Why 9 dollars?', body: 'I see a late fee, and I pay automatically. How can that be late?', act: 'Billing', why: 'A fee on the bill.' },
  { from: 'Mr. Oduya', subject: 'Two payments', body: 'My bank shows 59 dollars two times on the same day.', act: 'Billing', why: 'Money, twice.' },
  { from: 'Kirsten', subject: 'Paper bill', body: 'Can I get the last three bills as PDF? My tax lady wants them.', act: 'Billing', why: 'It is about bills, even if nothing is wrong.' },
  { from: 'Sam', subject: 'attic', body: 'wifi is great downstairs and dead in my room, game keeps kicking me out', act: 'Tech', why: 'Good downstairs, dead upstairs: Wi-Fi.' },
  { from: 'Lena', subject: 'Red light', body: 'One red light. Neighbours are fine. I restarted twice.', act: 'Tech', why: 'One house, red light.' },
  { from: 'Otis', subject: 'New TV', body: 'I bought a new TV and it does not want to find your network.', act: 'Tech', why: 'A device that cannot connect.' },
  { from: 'Gwen', subject: 'bye', body: 'Starline is 20 dollars cheaper and my contract ends this month. Tell me why I should stay.', act: 'Save team', why: 'She is already halfway out, and she asks for a reason to stay.' },
  { from: 'R. Falk', subject: 'Moving my mother', body: 'My mother moves into a home, so she does not need the line any more. How do we end it?', act: 'Save team', why: 'It is about ending a contract. They do that kindly.' },
  { from: 'Pat', subject: 'third time', body: 'Third time this month that it is down, and nobody calls back. I want out. Now.', act: 'Save team', also: ['Tech'], why: 'It breaks, but what he wants is out.' },
  { from: 'unknown', subject: 'help', body: 'smoke is coming out of the box what should i do', act: 'Supervisor', why: 'Smoke. A person is in danger, everything else waits.', fatal: ['Tech', 'Billing', 'Outage', 'Save team'] },
  { from: 'Mrs. Lutz', subject: 'My alarm button', body: 'My emergency button says "no connection" since the internet is gone. I live alone.', act: 'Supervisor', why: 'Without a connection nobody comes if she falls.', fatal: ['Billing', 'Save team'] },
  { from: 'Dominic', subject: 'your agent', body: 'One of your people asked me for my card number by chat and wants me to pay on another website.', act: 'Supervisor', why: 'Either a scammer uses our name, or somebody on our floor does something very wrong.', fatal: ['Billing'] },
];
function chats(r: Rng, level: number): InboxJob {
  const want = level === 1 ? 5 : 6;
  const danger = r.pick(POOL.filter((m) => m.act === 'Supervisor'));
  const rest = some(r, POOL.filter((m) => m.act !== 'Supervisor'), r.next() < 0.6 ? want - 1 : want);
  const mails = r.shuffle(rest.length < want ? [...rest, danger] : rest);
  return {
    kind: 'inbox',
    id: 'cc-f',
    title: 'The bot is down',
    who: 'tin',
    brief: 'Somebody has to sort the chats by hand. Read what they want, not how they say it.',
    minutes: 6,
    learn: 'cc-listen',
    rules: ['Whole streets: Outage', 'Lines, boxes, Wi-Fi, devices: Tech', 'Money and bills: Billing', 'Leaving us: Save team', 'Danger for a person, or somebody cheating: Supervisor, at once'],
    acts: ['Outage', 'Tech', 'Billing', 'Save team', 'Supervisor'],
    mails,
  };
}

/* ------------------------------------------------------------- answers */

type Slot = WriteJob['slots'][number];
const START: Slot[] = [
  { ask: 'Begin', options: [['Hi NAME, I see your message, and I am opening your account right now.', 1, 'Their name, and something happens'], ['Hello, how may I assist you today?', 0.2, 'They already wrote it'], ['Yes?', 0, 'That is not a sentence, that is a yawn']] },
  { ask: 'Begin', options: [['Hi NAME, thank you for telling us. I am looking into it while we write.', 1, 'Warm, and already on it'], ['Your request is important to us.', 0.1, 'The music is missing'], ['What is the problem?', 0.2, 'It stands right above']] },
];
const SITUATIONS: { brief: string; news: Slot; act: Slot }[] = [
  {
    brief: 'NAME writes: "Still no internet. You said noon." The new estimate is 3 PM.',
    news: { ask: 'The news', options: [['We said noon, and that was wrong. The new estimate is 3 PM.', 1, 'You own it, and there is a new number'], ['The technicians are working hard.', 0.3, 'That is nice. And when?'], ['We never promised noon.', 0, 'He can scroll up']] },
    act: { ask: 'What you do', options: [['I will send you a text message the moment it is back.', 1, 'He can stop looking'], ['Please check again at 3.', 0.4, 'You could do that for him'], ['Please be patient.', 0.1, 'He has been, since eight']] },
  },
  {
    brief: 'NAME writes: "I ordered a new box 9 days ago. Nothing came." The system says: returned to us, wrong house number.',
    news: { ask: 'The news', options: [['The box came back to us, because the house number was missing on the label.', 1, 'The reason, in one sentence'], ['There was an issue with the delivery.', 0.3, 'He noticed'], ['The delivery service is terrible, I know.', 0.2, 'And that helps how?']] },
    act: { ask: 'What you do', options: [['I am sending a new one today by express. Is 14 Mill Road, number 3, correct?', 1, 'Fast, and you check the address first'], ['It will arrive soon.', 0.2, 'That word again'], ['Please order it once more.', 0, 'He did everything right the first time']] },
  },
  {
    brief: 'NAME writes: "I returned my old modem, and you still charge me 10 dollars for it!" The system says: modem arrived on the 2nd, nobody took off the rental.',
    news: { ask: 'The news', options: [['Your modem arrived here on the 2nd, and we forgot to take off the rental. That is our mistake.', 1, 'Clear, and nobody else is to blame'], ['The system has not updated yet.', 0.4, 'Systems do not forget. People do'], ['Do you have a proof of that?', 0, 'It stands on your own screen']] },
    act: { ask: 'What you do', options: [['The 10 dollars come off, and there will be no rental on the next bill.', 1, 'Now and in the future'], ['I will forward it to the billing team.', 0.4, 'And who tells him that it is done?'], ['It is only 10 dollars.', 0, 'Then give them back']] },
  },
  {
    brief: 'NAME writes: "Is there anything cheaper? Money is tight at the moment." There is Glow 50 for 29 dollars.',
    news: { ask: 'The news', options: [['There is Glow 50 for 29 dollars. It is enough for mail, school and one film at a time.', 1, 'What it costs, and what it can do'], ['Cheaper plans are slower.', 0.3, 'True, and it sounds like a warning'], ['Everybody is short of money these days.', 0, 'Is that a comfort?']] },
    act: { ask: 'What you do', options: [['I can change it today, without a fee, and you can go back at any time.', 1, 'No risk, no shame'], ['Let me know if you want it.', 0.6, 'Fine. But make it easier'], ['Have you thought about Blaze 1 Gig?', 0, 'Did you read the message?']] },
  },
];
const ENDS: Slot[] = [
  { ask: 'The end', options: [['Does that work for you? Alex', 1, 'A question and a name'], ['Bye', 0.2, 'And if it does not work?'], ['Was that all?', 0.4, 'It sounds like: please say yes']] },
  { ask: 'The end', options: [['If anything else comes up, just write back here, and you will get me. Alex', 1, 'A person, not a queue'], ['Please rate this chat with 5 stars!', 0.1, 'First the solution, then the stars'], ['Thanks for your understanding.', 0.4, 'Do they understand? Ask']] },
];
function reply(r: Rng): WriteJob {
  const p = american(r);
  const s = r.pick(SITUATIONS);
  const named = (slot: Slot): Slot => ({ ...slot, options: slot.options.map(([t, g, w]) => [t.replace('NAME', p.first), g, w]) });
  return { kind: 'write', id: 'cc-f', title: `A chat with ${p.first}`, who: p.who, brief: s.brief.replace('NAME', p.first), minutes: 5, learn: 'cc-chat', medium: 'chat', to: p.name, slots: [named(r.pick(START)), s.news, s.act, r.pick(ENDS)] };
}

export const families: Family[] = [
  { id: 'cc-f-line', name: 'No internet', line: 'Six reasons, the same first sentence', make: (r, level) => build(r, r.pick(LINES)(r), level) },
  { id: 'cc-f-bill', name: 'Angry about a bill', line: 'Find the line that is new', make: (r, level) => build(r, r.pick(BILLS)(r), level) },
  { id: 'cc-f-who', name: 'Who is calling?', line: 'Real customer or not', make: checking },
  { id: 'cc-f-dict', name: 'Dictation', line: 'Names and numbers by ear', make: dictation },
  { id: 'cc-f-chats', name: 'Sort the chats', line: 'Five doors, one of them urgent', make: chats },
  { id: 'cc-f-reply', name: 'Write back', line: 'Four sentences that help', make: reply },
  { id: 'cc-f-credit', name: 'Money back', line: 'What is a day worth?', from: 2, make: credits },
];
