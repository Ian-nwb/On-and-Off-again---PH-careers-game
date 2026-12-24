import type { CallJob, CountJob, EncodeJob, HuntJob, MatchJob, StoryJob, WriteJob } from '../../work/types';
import { bye, code, proof } from './jobs';

export const moving: CallJob = {
  kind: 'call',
  id: 'cc-moving',
  title: 'Boxes everywhere',
  who: 'f:Jolene Marsh',
  brief: 'She moves on Saturday. Do it right today, and nobody ever has to call about it again.',
  minutes: 8,
  learn: 'cc-truck',
  mood: 58,
  hello: 'Hi, I am moving on Saturday, and I am standing between forty boxes. What do I have to do so that my internet comes along?',
  verify: proof('5270', '43235', '2091'),
  asks: [
    { q: 'What is the new address, and from which day do you need it there?', a: '71 Orchard Way, Dublin. The keys are mine from Saturday.', need: true },
    { q: 'Until which day do you need it at the old place?', a: 'Sunday. My roommate cleans on Sunday, and he needs music.', need: true, mood: 5 },
    { q: 'Why are you moving?', a: 'Uh. Love?', mood: 0, no: 'Sweet, but it does not help with the order.' },
  ],
  account: [
    { name: 'Jolene Marsh', rows: [['Plan', 'Glow 100, 49 dollars'], ['Box', 'White, model L2, can move with her']] },
    { name: '71 Orchard Way', rows: [['Line in the house', 'Yes, was active until January'], ['Technician needed', 'No, plug in the box']] },
  ],
  guide: [['Moving', ['Set an end date for the old address, always', 'If the house has a line, the box can be plugged in without a technician', 'No line: book a technician']]],
  say: [['Forty boxes and no internet would be cruel. Let us do it now, it takes five minutes.', 10, 'She breathes out.'], ['You should have called a month ago.', -14, 'She calls four days before. Most call four days after.']],
  fixes: [
    { do: 'Start at the new address on Saturday, end the old one on Sunday. She takes the box along and plugs it in', ok: true, locked: true, says: 'So I just take the white box with me? That is all? I love you.', why: 'Two dates, no technician. Remember Mr. Brandt: without an end date the order gets stuck.' },
    { do: 'Start at the new address on Saturday and leave the old one open, to be safe', locked: true, says: 'Okay! ... Wait, do I pay for both?', why: 'Yes, she would. And the second order would block the first one.' },
    { do: 'Book a technician for Saturday', locked: true, says: 'Do I have to be there the whole day? With forty boxes?', why: 'The house has a line already. She only has to plug it in.' },
    { do: 'Cancel it and let her sign a new contract', locked: true, says: 'And pay for the installation again?', why: 'It costs her money and brings nobody anything.' },
  ],
  close: bye('Orchard Way starts on Saturday, the old one ends on Sunday, and the white box comes with you. Label it.'),
  code: code('Change of data', 'Technician visit', 'Billing question', 'Cancellation risk'),
  notes: [
    ['New address 71 Orchard Way from Saturday, takes her box along', true],
    ['Old address ends on Sunday', true],
    ['Moves in with her boyfriend', false],
    ['No technician needed, line is there', true],
  ],
  after: 'I wrote INTERNET on the box in red letters.',
};

export const lateChat: WriteJob = {
  kind: 'write',
  id: 'cc-nochat',
  title: 'A no in writing',
  who: 'f:Bea Winslow',
  brief: 'Mail from Ms. Winslow: "I want the spring offer from the flyer, 39 dollars. I have only been a customer since last week. Why do I not get it?" The offer is for new customers, it ended on Sunday, and she signed on Monday.',
  minutes: 6,
  learn: 'cc-no',
  medium: 'mail',
  to: 'Ms. Winslow',
  subject: 'Your question about the spring offer',
  slots: [
    { ask: 'Begin', options: [['One day. That is really annoying, and I understand why you ask.', 1, 'You say what she thinks'], ['Thank you for your interest in our products.', 0.1, 'She is a customer. She already bought it'], ['Unfortunately, we have to inform you', 0.2, 'She stops reading here']] },
    { ask: 'The no', options: [['The offer ended on Sunday, so I cannot book it for you any more.', 1, 'Clear, with the reason, and it is out'], ['I will see what I can do.', 0.1, 'You know already. Now she waits'], ['As the flyer clearly says, it ended on Sunday.', 0.2, '"Clearly" is a slap']] },
    { ask: 'What is possible', options: [['What I can do: 5 dollars off for six months, starting with this bill.', 1, 'Something real, with numbers'], ['Perhaps there will be another offer.', 0.3, 'Perhaps. And perhaps not'], ['You could cancel and come back in spring.', 0, 'Please do not say that out loud']] },
    { ask: 'The end', options: [['Shall I book it for you? A short yes is enough. Alex', 1, 'One word, and it is done'], ['If you are interested, please contact our customer service.', 0, 'That is you'], ['Best regards', 0.4, 'And how does she get the 5 dollars?']] },
  ],
  after: 'Yes, please! And thank you for not being a robot.',
};

export const goodNotes: HuntJob = {
  kind: 'hunt',
  id: 'cc-badnotes',
  title: 'What must not stand there',
  who: 'odette',
  brief: 'Customers may read their files. A lawyer is reading this one tomorrow. Mark what should never have been written.',
  minutes: 5,
  learn: 'cc-end',
  ask: 'Mark the four notes that do not belong into a file.',
  lines: [
    '2 March, 09:10: internet slow in the evening, line test 298, box is in a cupboard',
    '2 March, 09:25: cust is a bit slow in the head lol',
    '5 March: paid 59 dollars by card 5500 1234 9876 4417 exp 08/29',
    '9 March: box moved out of the cupboard, now 240 in the living room',
    '9 March: PIN is 3348, told her not to forget it again',
    '14 March: asked for a credit, gave 4 dollars for 2 days of outage',
    '14 March: probably cheating on her husband, two men on the phone',
    '20 March: happy, no open points',
  ],
  wrong: [
    { at: 1, why: 'An insult, in writing, with your name next to it.' },
    { at: 2, why: 'A full card number. The last four digits would be enough.' },
    { at: 4, why: 'A PIN in the notes is a key under the doormat.' },
    { at: 6, why: 'A guess about somebody\'s private life.' },
  ],
  after: 'The lawyer will be bored. That is how I like them.',
};

/* ------------------------------------------------------------ exercises */

export const slowSenior: CallJob = {
  kind: 'call',
  id: 'cc-senior',
  title: 'One step at a time',
  who: 'm:Mr. Halvorsen',
  brief: 'He is 84, and he is afraid of breaking something. You have all the time in the world. Here, nobody counts.',
  minutes: 12,
  learn: 'cc-types',
  mood: 50,
  hello: 'Good day. I am not good with these things. There is a red eye on the box, and it looks at me.',
  asks: [
    { q: 'Since when is the light red?', a: 'Since the thunder last night. My wife went under the blanket.', need: true },
    { q: 'Are you calling from a mobile phone or from the phone on the box?', a: 'This is the mobile that my daughter gave me. The big one.', need: true, mood: 4 },
    { q: 'Is there maybe somebody younger at home?', a: 'No. There is only me. I should not have called.', mood: -24, no: 'That hurt.' },
  ],
  account: [{ name: 'Mr. Halvorsen', rows: [['Outages', 'Short one last night, over since 2 AM'], ['Signal to the box', 'Lost since 1:12']] }],
  guide: [['Restart the box', ['Mobile number first', 'Plug out, count to 30, plug in', '3 minutes until the lights are steady']]],
  say: [['Take your time, I am right here. You cannot break anything.', 18, 'That was the sentence he needed.'], ['This is really easy.', -10, 'If it does not work, he is the only one in the world.']],
  fixes: [
    { do: 'Go through it slowly: find the plug, pull it out, count to thirty together, put it back in, and wait for the lights', ok: true, says: 'Twenty-nine, thirty. In it goes. ... It blinks. It blinks! Now the eye is green. Ha! I did that!', why: 'After the storm the box had lost the signal. A restart, at his speed.' },
    { do: 'Tell him: "Power cycle the gateway and check the DNS"', says: 'I am sorry. I do not know what that is.', why: 'He heard three foreign words.' },
    { do: 'Send a technician', says: 'Oh, for an old man like me? That is too much trouble.', why: 'He can do it himself, if somebody stays with him.' },
  ],
  close: bye('You restarted it all by yourself, and the light is green. If the red eye comes back, you know what to do.'),
  code: code('Technical, equipment'),
  notes: [['Red light after the storm, restart helped, green now', true], ['Slow and steady instructions work well for him', true], ['Too old for the internet', false]],
  after: 'I am going to show my wife. She can come out now.',
};

export const deadBox: CallJob = {
  kind: 'call',
  id: 'cc-technician',
  title: 'This one needs a visit',
  who: 'f:Marisol Vega',
  brief: 'Everything has been tried. Or has it?',
  minutes: 9,
  learn: 'cc-truck',
  mood: 46,
  hello: 'Red light since Sunday. I unplugged it, I plugged it in, I sang to it. Nothing.',
  verify: proof('8126', '43119', '6650'),
  asks: [
    { q: 'How often did you restart it, and how long was it off?', a: 'Three times. Half a minute each time, like it says on the website.', need: true },
    { q: 'Did anything happen outside on Sunday? Storm, construction, a ladder?', a: 'My neighbour cut his tree. Now that you say it: there is a black cable hanging down.', need: true, mood: 6 },
    { q: 'What did you sing?', a: '(laughs) Something sad.', mood: 6 },
  ],
  account: [{ name: 'Marisol Vega', rows: [['Outages', 'None'], ['Signal to the box', 'None since Sunday 14:20'], ['Next free technician', 'Tomorrow, 1 PM to 5 PM']] }],
  guide: [['Book a technician', ['Restarted twice, no outage: book', 'Free if the fault is outside, 65 dollars if it is inside', 'Somebody over 18 has to be at home', 'Cable on the ground: nobody touches it']]],
  say: [['You did everything right. From here on, it is our job.', 14, 'She does not have to prove anything.'], ['Please restart it once more.', -14, 'Number four. She sang to it!']],
  fixes: [
    { do: 'Book the technician for tomorrow, 1 to 5 PM, tell her that it is free because the fault is outside, and ask her not to touch the cable', ok: true, locked: true, says: 'I will not touch it. And I am at home tomorrow. What a relief.', why: 'Cable down outside: free, tomorrow, and safe.' },
    { do: 'Ask her to push the cable back up with a broom', fatal: true, says: 'Okay, let me get the ladder.', why: 'You sent a customer to a loose cable with a ladder. It could be a power line.' },
    { do: 'Send her a new box by mail', locked: true, says: 'When does it come? Friday?', why: 'The box is fine. The cable is on the ground.' },
  ],
  close: bye('Tomorrow, 1 to 5 PM, free of charge. Somebody has to be at home, and please keep everybody away from that cable.'),
  code: code('Technician visit', 'Technical, equipment', 'Outage', 'Technical, Wi-Fi'),
  notes: [
    ['No signal since Sunday, restarted three times, no outage', true],
    ['Cable outside is down since the neighbour cut his tree, told her not to touch it', true],
    ['Technician tomorrow 1 to 5 PM, no charge', true],
    ['Neighbour is an idiot', false],
  ],
  after: 'He fixed it in ten minutes. I sang again.',
};

export const cardChat: StoryJob = {
  kind: 'story',
  id: 'cc-cardchat',
  title: 'Too much information',
  who: 'odette',
  brief: 'You are in a chat with Carol. She wants to pay, and she is in a hurry.',
  minutes: 5,
  learn: 'cc-card',
  start: 'a',
  nodes: {
    a: {
      text: 'Carol writes: "Hi, want to pay my bill, here is my card: 5500 1234 9876 4417, 08/29, code 339. Thx!"',
      options: [
        { say: 'Carol, please do not send card details in the chat. I am removing them, and I will send you a secure payment link.', to: 'b', good: 1, why: 'Kind, clear, and the number is gone.' },
        { say: 'Thanks! One moment, I will type it in.', to: 'b', good: 0, why: 'Now it stands in the chat forever, for everybody who opens it.' },
        { say: 'You should not have done that.', to: 'b', good: 0.3, why: 'True. And the number is still there.' },
      ],
    },
    b: {
      text: '"Oh! Sorry. The link says that my payment was declined??"',
      options: [
        { say: 'The bank did not approve it. It does not tell us why. Would you like to try another card, or ask your bank?', to: 'c', good: 1, why: 'Only what you know, and two ways out.' },
        { say: 'It looks like there is no money on it.', to: 'c', good: 0, why: 'You do not know that. And how would you like to hear it?' },
        { say: 'Try again in an hour.', to: 'c', good: 0.4, why: 'Possible. But she wants to know what is going on.' },
      ],
    },
    c: {
      text: '"Worked with the other one! Can you save that card for next time?"',
      options: [
        { say: 'You can do that yourself in your account under "Payment". Then nobody has to read it but the system.', good: 1, why: 'She gets what she wants, and you never touch the number.' },
        { say: 'Sure, I will write it into your notes.', good: 0, why: 'Never. Not even the date.' },
        { say: 'No, we cannot do that.', good: 0.4, why: 'She can. You only do not.' },
      ],
    },
  },
};

export const closeNow: StoryJob = {
  kind: 'story',
  id: 'cc-break',
  title: 'Three minutes before lunch',
  who: 'jepoy',
  brief: 'Real life, not in any handbook. What would you do?',
  minutes: 5,
  learn: 'cc-day',
  start: 'a',
  nodes: {
    a: {
      clock: '01:57',
      text: 'Lunch is at 2:00. The queue shows one waiting call. Jepoy grins: "Press After Call Work. It counts as writing. Then you are free."',
      options: [
        { say: 'Take the call', to: 'b', good: 1, why: 'Somebody is waiting, and the plan pays you until 2:00. If it takes longer, there is a way for that.' },
        { say: 'Press After Call Work and wait', to: 'c', good: 0, why: 'That is call avoidance. The system sees a note without a call.' },
        { say: 'Go to lunch early', to: 'c', good: 0.1, why: 'At least you do not pretend. It is still three minutes too early.' },
      ],
    },
    b: {
      clock: '02:14',
      text: 'It was a long one, but the customer said thank you twice. Your lunch should have started 14 minutes ago.',
      options: [
        { say: 'Tell Tin that the call ran over, and take the full lunch', good: 1, why: 'Normal, happens every day, and your adherence is corrected.' },
        { say: 'Take only what is left of it', good: 0.3, why: 'You need the break. The next caller needs you to have had one.' },
        { say: 'Take a full lunch and tell nobody', good: 0.4, why: 'Right idea. But the plan says that you are 14 minutes late, and nobody knows why.' },
      ],
    },
    c: {
      clock: 'Next day',
      text: 'Tin has a graph on her screen. "Three minutes of writing without a call. What happened there?"',
      options: [
        { say: 'I avoided a call before lunch. That was wrong, and it will not happen again.', good: 0.8, why: 'Painful for ten seconds, then it is over.' },
        { say: 'The system was slow.', good: 0, why: 'She has the log of the system, too.' },
      ],
    },
  },
};

export const codesMatch: MatchJob = {
  kind: 'match',
  id: 'cc-codes',
  title: 'Every call has a reason',
  who: 'odette',
  brief: 'If the codes are wrong, somebody buys 5,000 new boxes because of a promotion that ended. Put them together.',
  minutes: 5,
  learn: 'cc-end',
  left: {
    title: 'What the customer said',
    rows: [
      ['a', 'It was 39 and now it is 59'],
      ['b', 'I clicked twice, and it shows twice'],
      ['c', 'No lights on the box'],
      ['d', 'Fine next to the box, bad in the attic'],
      ['e', 'Nobody in our street has internet'],
      ['f', 'I got married and have a new name'],
    ],
  },
  right: {
    title: 'Reason code',
    rows: [
      ['1', 'Technical, Wi-Fi'],
      ['2', 'Billing question'],
      ['3', 'Outage'],
      ['4', 'Payment'],
      ['5', 'Change of data'],
      ['6', 'Technical, equipment'],
    ],
  },
  pairs: [['a', '2'], ['b', '4'], ['c', '6'], ['d', '1'], ['e', '3'], ['f', '5']],
  reasons: [],
  rest: {},
  after: 'Perfect. No new boxes today.',
};

export const names: EncodeJob = {
  kind: 'encode',
  id: 'cc-names',
  title: 'Three difficult names',
  who: 'tin',
  brief: 'They say it once, at normal speed. Practise until it is boring.',
  minutes: 8,
  learn: 'eng-spell',
  form: [
    { id: 'name', label: 'Last name' },
    { id: 'case', label: 'Case number' },
    { id: 'call', label: 'Call back on', type: 'number' },
  ],
  records: [
    { voice: ['Szabo. S like Sierra, Z like Zulu, A, B, O.', 'My case is LV, dash, one, one, seven, zero.', 'Call me on 614, 555, 0113.'], is: { name: 'Szabo', case: 'LV-1170', call: '6145550113' } },
    { voice: ['The name is Nguyen. N, G, U, Y, E, N.', 'Case LV, dash, four, zero, four, double nine.', 'Better take my office number: 380, 555, 0160.'], is: { name: 'Nguyen', case: 'LV-40499', call: '3805550160' } },
    { voice: ['Featherstonhaugh. Oh, never mind, write Fanshaw. F, A, N, S, H, A, W.', 'LV, dash, two, two, one, (a truck drives by).', '614, 555, 0199.'], is: { name: 'Fanshaw', case: '?', call: '6145550199' } },
  ],
  rules: ['Case numbers begin with LV and a dash', 'A truck drives by? Flag it. Never guess'],
};

export const ahtMath: CountJob = {
  kind: 'count',
  id: 'cc-aht',
  title: 'Your own numbers',
  who: 'tin',
  brief: 'Before I show you the graph, calculate it yourself. Then no graph will ever scare you again.',
  minutes: 6,
  learn: 'cc-numbers',
  paper: { look: 'screen', head: 'Alex, Tuesday', table: { head: ['Call', 'Talk', 'Hold', 'Notes', 'Solved?', 'Stars'], rows: [['1', '6', '1', '1', 'yes', '5'], ['2', '4', '0', '1', 'yes', '4'], ['3', '9', '2', '2', 'no', '2'], ['4', '5', '0', '1', 'yes', '5'], ['5', '7', '1', '0', 'yes', '4']] }, foot: 'All times in minutes' },
  asks: [
    { q: 'What is the average handle time of the five calls, in minutes?', is: 8, hint: 'Add up talk, hold and notes of all five, then divide by 5.', why: '31 talk, 4 hold, 5 notes: 40 minutes, divided by 5 calls.' },
    { q: 'How many percent were solved in the first call?', is: 80, hint: '4 of 5.', why: '4 of 5 are 80 percent. Real teams are happy with 70 to 75.' },
    { q: 'What is the average number of stars?', is: 4, hint: '5, 4, 2, 5, 4. Add them up and divide.', why: '20 stars, 5 calls.' },
  ],
};
