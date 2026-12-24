import type { CallJob, CountJob, EncodeJob, HuntJob, SheetJob, StoryJob, WriteJob } from '../../work/types';
import { isFormula, near, textAt } from '../../work/sheet';

export const fraud: StoryJob = {
  kind: 'story',
  id: 'va-fraud',
  title: 'Greg is in a hurry. Or is he?',
  who: 'rowena',
  brief: 'You have just got a mail from "Greg". Read it slowly. Slowly is the whole trick.',
  minutes: 6,
  learn: 'va-fraud',
  start: 'a',
  nodes: {
    a: {
      clock: '23:15 in Manila',
      text: 'From: Greg Hollowell, greg.hollowell.roofing@quickmail.example. "I am in a meeting, cannot talk. I need 5 gift cards, 100 dollars each, for a customer. Buy them with the card on file and send me the codes. Keep it between us. Greg"',
      options: [
        { say: 'Do nothing with it. Call Greg on the number that you know', to: 'b', good: 1, why: 'Wrong address, hurry, secrecy, gift cards. That is four out of four.' },
        { say: 'Answer: "Are you sure?"', to: 'c', good: 0.1, why: 'You just asked the thief. He is very sure.' },
        { say: 'Buy the cards, he is the boss', to: 'd', good: 0, why: 'Five hundred dollars. Nobody ever gets that back.' },
        { say: 'Delete it and go on', to: 'b', good: 0.5, why: 'Better than buying. But Greg should know that somebody uses his name.' },
      ],
    },
    b: {
      text: 'Greg is on a ladder: "Gift cards? I give people roofs, not cards. What is going on?"',
      options: [
        { say: 'Somebody writes in your name. I have reported the mail. Please warn Dana and the crew, they may get one as well', to: 'e', good: 1, why: 'They usually write to everybody whose address they found.' },
        { say: 'Never mind, all good', to: 'e', good: 0.3, why: 'And tomorrow Dana buys the cards.' },
        { say: 'You should change all your passwords this minute', to: 'e', good: 0.6, why: 'Not wrong, but his mailbox was not opened. Somebody only made up an address.' },
      ],
    },
    c: {
      text: '"Yes, hurry up, the customer is waiting!!" Now there is a phone number in it, too.',
      options: [
        { say: 'Stop writing, call Greg on the old number', to: 'b', good: 0.8, why: 'Late, but no harm done.' },
        { say: 'Call the number in the mail', to: 'd', good: 0, why: 'A friendly voice will explain to you how gift cards work.' },
      ],
    },
    d: {
      clock: '00:02',
      text: 'The codes are gone, and the money with them. Your stomach knows it before your head does. What now?',
      options: [
        { say: 'Tell Greg at once, call the card company, keep all the mails', to: 'e', good: 0.8, why: 'Every minute counts, and honesty is the only thing that you have left.' },
        { say: 'Pay it back quietly and say nothing', to: 'e', good: 0.1, why: 'Expensive, and the thief will write again.' },
      ],
    },
    e: {
      text: 'What do you agree on with Greg, so that this never works?',
      options: [
        { say: 'Money only after a call or a word that only the two of you know', good: 1, why: 'A rule for two people. It costs nothing, and it beats every trick.' },
        { say: 'You will look more carefully', good: 0.4, why: 'On a tired Friday nobody looks carefully.' },
        { say: 'No more mails, only letters', good: 0.1, why: 'By ship? Lovely.' },
      ],
    },
  },
  after: 'I once bought them. Two hundred dollars, in 2016. Since then I look at the address first.',
};

export const itinerary: WriteJob = {
  kind: 'write',
  id: 'va-itinerary',
  title: 'One page for the pocket',
  who: 'greg',
  brief: 'Put my trip on one page. I read it at the gate, with one hand. Flight 7:40, lands 9:20 in Denver, their clock. Hotel Bluebird, booking BB-4471, check in from 15:00. Tuesday 9:00 at 14 Quarry Road, ask for Walt. G.',
  minutes: 6,
  learn: 'va-travel',
  medium: 'note',
  to: 'Greg, for the phone',
  subject: 'Denver, 9 to 13 March',
  slots: [
    { ask: 'Monday morning', options: [['Mon 9 March: flight 07:40 from Chicago, lands 09:20 Denver time (one hour behind you)', 1, 'The day, both times, and whose clock it is'], ['Monday: flight in the morning', 0.1, 'Which one? He is standing at the gate'], ['Flight 07:40 to 09:20, takes 1 hour 40', 0.2, 'Wrong. It takes 2:40. The clocks are different']] },
    { ask: 'The gap', options: [['You land at 09:20, the room is free from 15:00. The hotel keeps your bag, I asked them', 1, 'You thought of the six hours. Nobody else did'], ['Go to the hotel after landing', 0.3, 'And sit in the lobby until three?'], ['Hotel: see the attachment', 0.1, 'With one hand?']] },
    { ask: 'The hotel', options: [['Bluebird Inn, booking BB-4471, parking behind the house, paid until Friday', 1, 'Name, number, and where the van goes'], ['Bluebird Inn', 0.4, 'They will ask for a number'], ['A nice hotel near the job', 0, 'That narrows it down']] },
    { ask: 'The job', options: [['Tue 10 March, 9:00: 14 Quarry Road, ask for Walt, 303 555 0117', 1, 'Day, time, place, person, number'], ['Tuesday: Quarry Road', 0.3, 'It is two miles long'], ['Good luck at the job!', 0.1, 'Kind. But where is it?']] },
    { ask: 'If something goes wrong', options: [['Any trouble: call me, +63 917 555 0140, day or night until you are back', 1, 'One number, and it is yours'], ['If you have problems, contact the airline', 0.3, 'He has 40 minutes of music on hold for that'], ['Nothing will go wrong', 0, 'Now it will']] },
  ],
  after: 'Read it in the line at the coffee. All there. G.',
};

export const products: EncodeJob = {
  kind: 'encode',
  id: 'va-products',
  title: 'Three new things in the shop',
  who: 'f:Sheree',
  brief: 'New stuff for the online shop! I wrote it down for you. My handwriting has got sand in it, sorry.',
  minutes: 9,
  learn: 'va-list',
  form: [
    { id: 'title', label: 'Title' },
    { id: 'sku', label: 'SKU' },
    { id: 'price', label: 'Price', type: 'number' },
    { id: 'stock', label: 'Stock', type: 'number' },
    { id: 'kind', label: 'Category', type: 'pick', options: ['Boards', 'Clothes', 'Care'] },
  ],
  records: [
    { paper: { look: 'note', head: 'Leash for boards', rows: [['No.', 'LE-08-BLK'], ['Price', '34.50'], ['Here', '25 pieces']], hand: ['goes with the boards'] }, is: { title: 'Leash for boards', sku: 'LE-08-BLK', price: '34.50', stock: '25', kind: 'Boards' } },
    { paper: { look: 'note', head: 'Rash shirt, long sleeves', rows: [['No.', 'RS-M-BLUE'], ['Price', '49.00'], ['Here', '12 pieces']] }, is: { title: 'Rash shirt, long sleeves', sku: 'RS-M-BLUE', price: '49', stock: '12', kind: 'Clothes' } },
    { paper: { look: 'note', head: 'Board wax, coconut', rows: [['No.', 'WX-COCO'], ['Price', '#.50 (sand!)'], ['Here', '80 pieces']], hand: ['smells amazing'] }, is: { title: 'Board wax, coconut', sku: 'WX-COCO', price: '?', stock: '80', kind: 'Care' } },
  ],
  after: 'It is 6.50 for the wax. Good that you asked, last year it was online for 50 cents and I sold out in an hour.',
};

export const hours: SheetJob = {
  kind: 'sheet',
  id: 'va-hours',
  title: 'Where did the month go?',
  who: 'rowena',
  brief: 'You wrote down your hours, good. Now let the sheet tell you the truth: who pays best for one real hour? It is hardly ever the one you think.',
  minutes: 14,
  level: 2,
  learn: 'va-value',
  name: 'March, my clients',
  cols: ['Client', 'Pays, dollars', 'Agreed hours', 'Real hours', 'Per real hour', 'Over?'],
  rows: [
    ['Greg', 400, 50, 50],
    ['Imogen', 300, 30, 48],
    ['Sheree', 160, 16, 16],
    ['The podcast man', 90, 10, 18],
  ],
  money: 'BE',
  tools: ['fill', 'sort'],
  goals: [
    { text: 'In E2: what Greg pays for one real hour', hint: 'Money divided by real hours: =B2/D2', done: (s) => near(s, 'E2', 8) && isFormula(s, 'E2'), solve: [['set', 'E2', '=B2/D2']] },
    { text: 'The same for the other three', hint: 'Copy E2 down to E5.', done: (s) => [8, 6.25, 10, 5].every((n, i) => near(s, `E${i + 2}`, n)), solve: [['fill', 'E2', 'E5']] },
    { text: 'In F2 to F5: "talk" if the real hours are more than agreed, otherwise "ok"', hint: '=IF(D2>C2,"talk","ok"), then copy it down.', done: (s) => ['ok', 'talk', 'ok', 'talk'].every((t, i) => textAt(s, `F${i + 2}`).toLowerCase() === t) && isFormula(s, 'F2', /IF/i), solve: [['set', 'F2', '=IF(D2>C2,"talk","ok")'], ['fill', 'F2', 'F5']] },
    { text: 'In B7: how much did the month bring altogether?', hint: '=SUM(B2:B5)', done: (s) => near(s, 'B7', 950) && isFormula(s, 'B7'), solve: [['set', 'B7', '=SUM(B2:B5)']] },
    { text: 'In E7: and per real hour, over all clients?', hint: 'All the money divided by all the real hours: =B7/SUM(D2:D5)', done: (s) => near(s, 'E7', 950 / 132, 0.01) && isFormula(s, 'E7'), solve: [['set', 'E7', '=B7/SUM(D2:D5)']] },
  ],
  after: 'Two talks, then. Bring the numbers, not the feelings. And be nice to Imogen, she does not know it.',
};

export const password: StoryJob = {
  kind: 'story',
  id: 'va-password',
  title: 'The keys to the shop',
  who: 'imogen',
  brief: 'Oh, before I forget it: you need to get into the shop and the bank and all that. I will just write you the passwords, yes? They are all the same anyway.',
  minutes: 5,
  learn: 'va-trust',
  start: 'a',
  nodes: {
    a: {
      text: 'She is typing. In three seconds the password of everything will stand in the chat.',
      options: [
        { say: 'Wait, please do not send it here! Add me as a user in the shop, with my own access. I will show you, it takes two minutes', to: 'b', good: 1, why: 'Your own name, your own key. And she can take it back with one click.' },
        { say: 'Great, thank you!', to: 'c', good: 0, why: 'Now it stands in a chat forever, on two phones and a laptop.' },
        { say: 'Passwords are not my problem', to: 'b', good: 0.1, why: 'They are, as soon as something goes missing.' },
      ],
    },
    b: {
      text: '"Oh, that was easy! And for the bank? You have to pay the flour every week."',
      options: [
        { say: 'I prepare the payments, and you release them on your phone. Then nobody can ever ask who it was', to: 'd', good: 1, why: 'Two people for money. It protects her, and even more it protects you.' },
        { say: 'Give me your card and the PIN', to: 'd', good: 0, why: 'If a pound is missing one day, everybody looks at you.' },
        { say: 'I do not touch money', to: 'd', good: 0.5, why: 'A fair line. But there is a way that works for both.' },
      ],
    },
    c: {
      text: 'It reads: Sunflower1. For the shop, the mail, the bank and the alarm system.',
      options: [
        { say: 'Imogen, please delete that. We change it today, a different one for each, in a password manager', to: 'b', good: 0.8, why: 'A bit late, but now it gets done properly.' },
        { say: 'Save it in a note on the phone', to: 'b', good: 0, why: 'Next to the shopping list.' },
      ],
    },
    d: {
      text: 'Half a year later you stop working for a client. What do you do with your accesses?',
      options: [
        { say: 'Send a list of all accesses and ask to have them removed', good: 1, why: 'Clean end. If something happens later, it was not you.' },
        { say: 'Keep them, maybe they need me again', good: 0.1, why: 'If they get hacked next year, your name is still on the list.' },
        { say: 'Log out', good: 0.4, why: 'You could log in again. They have to close it.' },
      ],
    },
  },
  after: 'Sunflower1 has retired. I am a bit sad, it was with me since 2009.',
};

export const minutesHunt: HuntJob = {
  kind: 'hunt',
  id: 'va-minutes',
  title: 'Who does what until when?',
  who: 'rowena',
  brief: 'You typed the notes during the call. Here is what was really said. Compare it before you send it to four people.',
  minutes: 7,
  learn: 'va-meet',
  ask: 'Three lines in the notes are wrong. Which ones?',
  source: { look: 'note', head: 'What was said', text: ['Karen: "Black shingles, I have decided."', 'Greg: "Then we start on the 6th. I order today."', 'Joe: "40 boxes, 1,180, delivery on Friday the 3rd."', 'Greg: "Alex sends you the permit, Karen, today."', 'Karen: "And I pay the first half before you start."', 'Greg: "Miguel looks at the chimney on the first day."'] },
  lines: ['Karen has decided: black shingles', 'Greg orders today, start is on 6 April', 'Joe delivers 14 boxes on Friday, 3 April, for 1,180', 'Greg sends the permit to Karen today', 'Karen pays the first half before the start', 'Somebody looks at the chimney on the first day'],
  wrong: [
    { at: 2, why: '40 boxes, not 14. On the phone they sound the same. Say it as "four, zero".' },
    { at: 3, why: 'You send the permit. If it stands there wrong, nobody does it.' },
    { at: 5, why: 'Miguel. "Somebody" never looks at chimneys.' },
  ],
  after: 'Fourteen boxes! He would have had half a roof.',
};

export const firstMail: WriteJob = {
  kind: 'write',
  id: 'va-pitch',
  title: 'Somebody is looking for you',
  who: 'rowena',
  brief: 'There is an ad: "Dog trainer in Oregon needs help. Inbox, bookings, a bit of Instagram. 10 hours a week. Please tell me how you would sort my inbox." You know how to do all of that. Write to her.',
  minutes: 7,
  learn: 'boss-find',
  medium: 'mail',
  to: 'Nora, dog trainer',
  subject: 'Your inbox, sorted, with a little plan',
  slots: [
    { ask: 'Begin', options: [['Hi Nora, 10 hours a week for inbox, bookings and Instagram: that is exactly what I do.', 1, 'You read it, and she sees that'], ['Dear Sir or Madam, I am writing to apply for the position.', 0.1, 'She is called Nora, and she has a dog on her lap'], ['Hi, I am hardworking, honest and a fast learner.', 0.2, 'So are the other 140']] },
    { ask: 'Answer her question', options: [['Your inbox: bookings first, then questions, receipts into a folder, the rest away. You would only see three mails a day.', 1, 'She asked how. Only one in ten really answers it'], ['I have a lot of experience with inboxes.', 0.2, 'How would you sort it?'], ['We can talk about that later.', 0.1, 'She asked now']] },
    { ask: 'Show something', options: [['For a surf school I sort about 60 requests a week by clear rules. Here is a sample, without names.', 1, 'Something that she can look at'], ['My resume is attached (4 pages).', 0.3, 'She has ten minutes and a puppy'], ['I can send references if needed.', 0.4, 'Then send them now']] },
    { ask: 'The money', options: [['10 hours a week at 8 dollars, that is 320 for four weeks. Shall we try two weeks first?', 1, 'A number, and a small step that is easy to take'], ['My rate is negotiable.', 0.3, 'Then it will be negotiated. Down'], ['I work for whatever you want to pay.', 0, 'Please do not']] },
    { ask: 'The end', options: [['I am free on Tuesday or Wednesday, 9 AM your time. Best, Alex', 1, 'Two dates, in her time zone'], ['I look forward to hearing from you soon.', 0.4, 'So does everybody'], ['Please hire me, I really need this.', 0, 'True or not, it scares people away']] },
  ],
  after: 'She wrote back within an hour. "You are the only one who answered my question."',
};

export const parcel: CallJob = {
  kind: 'call',
  id: 'va-parcel',
  title: 'The board that is not there',
  who: 'm:Declan',
  channel: 'chat',
  brief: 'Shop chat of the surf school. Sheree is in the water. You may send something again, or give back up to 100 dollars, without asking.',
  minutes: 8,
  learn: 'va-shop',
  mood: 38,
  hello: 'Your website says that my leash was delivered on Monday. It was not. There is nothing here. Are you kidding me?',
  openings: [
    ['Hi Declan, this is Alex from the shop. "Delivered", and nothing is there: that is annoying. I will find out what happened.', 1, 'Name, understood, on it.'],
    ['Hello, according to our system it was delivered.', 0.1, 'He knows what the system says. That is why he is here.'],
    ['Did you look properly?', 0, 'That is how one-star reviews are born.'],
  ],
  asks: [
    { q: 'What is your order number?', a: 'SC-2291.', need: true },
    { q: 'Is the address still right? 8 Palm Court, Unit 3?', a: 'No, Unit 13! I live in 13.', need: true, mood: 2 },
    { q: 'Do you really live there?', a: 'What kind of question is that?', mood: -12, no: 'It sounds as if you think that he is lying.' },
  ],
  account: [
    { name: 'Order SC-2291', rows: [['Item', 'Leash, black, 34.50'], ['Address in the order', '8 Palm Court, Unit 3'], ['Typed by', 'Us, order by phone'], ['Tracking', 'Delivered on Monday, 11:20, "at the door"']] },
    { name: 'Stock', rows: [['Leash, black', '25']] },
  ],
  guide: [['Lost parcels', ['Address wrong because of us: send a new one at once, for free', 'Address wrong because of the customer: ask him to look there first', 'Never let the customer talk to the delivery company alone']]],
  say: [
    ['That is our mistake: we typed 3 instead of 13 when you called. I am sorry.', 14, 'Short, true, and it is yours.'],
    ['The delivery company is always like that.', -6, 'It was not them. It was us.'],
    ['It is only a leash.', -15, 'It is his leash.'],
  ],
  fixes: [
    { do: 'Send a new leash today with express, for free, to Unit 13, and correct the address in his account', ok: true, says: 'Oh. Okay, that is fast. I will also knock at number 3 and send you the other one back.', why: 'Our typo, our costs. And next time it arrives.' },
    { do: 'Ask him to knock at Unit 3 and to come back if it is not there', says: 'So now I have to do your work?', why: 'If it had been his mistake, yes. It was ours.' },
    { do: 'Open a case at the delivery company, takes 10 days', says: 'Ten days? I surf on Saturday.', why: 'They delivered it exactly where we told them to.' },
    { do: 'Money back, and he can order again', says: 'And then I wait another week?', why: 'Allowed, but he wants a leash and not a number.' },
  ],
  close: [
    ['It leaves today and will be there on Friday, before your Saturday. You will get the tracking number in an hour.', 1, 'You remembered Saturday.'],
    ['Done.', 0.2, 'What is done?'],
    ['Sorry again, sorry, so sorry.', 0.4, 'Once was enough. Tell him when it arrives.'],
  ],
  code: ['Shipping, our mistake', 'Return', 'Product question', 'Shipping, delivery company'],
  notes: [
    ['Address typed wrong by us (3 instead of 13), corrected', true],
    ['New leash sent for free with express', true],
    ['Customer probably has it already', false],
    ['Refund of 34.50', false],
  ],
  after: 'Got both. Kept one, brought the other one back. Good people.',
};

export const rates: CountJob = {
  kind: 'count',
  id: 'va-rates',
  title: 'What should you ask for?',
  who: 'rowena',
  brief: 'Never take a number out of the air. Begin with what you need, and with the hours that you can really sell.',
  minutes: 8,
  learn: 'boss-price',
  paper: { look: 'note', head: 'My month', rows: [['I need', '38,000 pesos'], ['Tax and SSS, PhilHealth, Pag-IBIG', '7,000 pesos'], ['Internet, power, laptop fund', '5,000 pesos'], ['Hours at the desk', '160'], ['Hours that somebody pays', 'only 125 of them'], ['One dollar', '50 pesos']] },
  asks: [
    { q: 'How many pesos have to come in, all together?', is: 50000, unit: 'pesos', hint: '38,000 + 7,000 + 5,000.', why: '38,000 + 7,000 + 5,000 = 50,000' },
    { q: 'What does one paid hour have to bring?', is: 400, unit: 'pesos', hint: 'Divide by the hours that somebody pays, not by 160.', why: '50,000 / 125 = 400' },
    { q: 'And how much is that in dollars?', is: 8, hint: 'One dollar is 50 pesos here.', why: '400 / 50 = 8 dollars' },
    { q: 'If you had divided by all 160 hours: how many pesos would be missing at the end of the month?', is: 10937.5, off: 1, unit: 'pesos', hint: '50,000 / 160 = 312.50 an hour. Times 125 paid hours. How much less than 50,000 is that?', why: '312.50 x 125 = 39,062.50, so 10,937.50 are missing' },
  ],
  after: 'Eleven thousand a month, just because of a wrong division. I did that for two years.',
};
