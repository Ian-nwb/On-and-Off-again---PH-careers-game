import { emptyRepo, given, head, online, save } from '../../work/git';
import type { ChainJob, CountJob, HuntJob, InboxJob, StoryJob, WriteJob } from '../../work/types';
import { launch } from './react';

/* Everything a developer does when no code is being written. More than one thinks. */

export const brief: StoryJob = {
  kind: 'story',
  id: 'web-brief',
  title: '"Make it more modern"',
  who: 'enzo',
  brief: 'New ticket! From the client! It says: "The page has to be more modern." I have told them: no problem, by Friday. Was that okay?',
  minutes: 6,
  learn: 'web-ticket',
  start: 'a',
  nodes: {
    a: {
      text: 'The whole ticket is one sentence: "The page has to be more modern." What do you do with it?',
      options: [
        { say: '"What is bothering them about it right now? Can I talk to them for ten minutes?"', to: 'b', good: 1, why: 'Behind every "modern" there is something concrete.' },
        { say: 'Begin at once: big pictures, a dark background, everything moves', to: 'c', good: 0.1, why: 'You are building what you think is modern. For whom?' },
        { say: '"That is not a ticket", and close it', to: 'b', good: 0.3, why: 'You are right. And Enzo has promised Friday.' },
      ],
    },
    b: {
      clock: 'On the phone with the shop',
      text: '"Modern? Well, my niece says that you cannot read anything on her phone. And the competition has a button for ordering." What do you write down?',
      options: [
        { say: 'Two tickets: "Readable on phones" and "Order button on the start page", each with: done when ...', to: 'd', good: 1, why: 'Now everybody knows what is meant, and when it is finished.' },
        { say: '"Modern design for phones, with a button and so on"', to: 'd', good: 0.4, why: '"And so on" will take you three weeks.' },
        { say: 'Nothing, you can remember it', to: 'd', good: 0.1, why: 'Until lunch.' },
      ],
    },
    c: {
      clock: 'Friday, 15:00',
      text: 'The client looks at your work: "Very artistic. But my niece still cannot read anything. And where is the button?"',
      options: [
        { say: '"I should have asked what modern means for you. Let us make a list, right now"', to: 'b', good: 0.8, why: 'Four days lost. But now you ask.' },
        { say: '"This IS modern"', to: 'b', good: 0, why: 'In a museum, yes.' },
      ],
    },
    d: {
      text: 'Enzo: "And can we do that by Friday?" You think: the phone version two days, the button half a day, plus testing.',
      options: [
        { say: '"Both by Friday, if nothing else comes in. If something comes in, the button first"', good: 1, why: 'An honest date, a condition, and an order.' },
        { say: '"Sure, easy"', good: 0.3, why: 'You have just lost all your air.' },
        { say: '"Never"', good: 0.2, why: 'It is possible. He only has to know what may not happen.' },
      ],
    },
  },
  after: 'Two tickets with a "done when". Do you know how long I have been waiting for that? Enzo, look at this. Enzo. Put the phone down.',
};

export const logo: StoryJob = {
  kind: 'story',
  id: 'web-logo',
  title: 'The logo. Bigger',
  who: 'f:Lola Ising',
  brief: 'Child, the logo is too small. My sister says so as well. Can you make it bigger? And bluer?',
  minutes: 6,
  learn: 'web-client',
  start: 'a',
  nodes: {
    a: {
      text: 'The logo is already as wide as her thumb. If you make it bigger, on the phone you only see logo. What do you say?',
      options: [
        { say: '"I can do that. Tell me: what should people notice first when they open the page?"', to: 'b', good: 1, why: 'She wants to be noticed. The logo is only her first idea.' },
        { say: '"No, that does not look good"', to: 'c', good: 0.1, why: 'To you. It is her name on it.' },
        { say: 'Make it three times as big', to: 'c', good: 0.2, why: 'Now you can see the logo. Nothing else.' },
      ],
    },
    b: {
      text: '"That it is ME. That it is the suman from Quezon, not from the supermarket. My sister ordered from the wrong page!" What do you suggest?',
      options: [
        { say: '"Then your photo and the sentence: Lola Ising, suman from Quezon since 1961. At the very top. I will show you both"', to: 'd', good: 1, why: 'That solves what really happened to her sister.' },
        { say: '"Then the logo is bigger AND blinks"', to: 'd', good: 0, why: 'Please think of the people.' },
        { say: '"Your sister should look more closely"', to: 'd', good: 0, why: 'Her sister is 85, and listening.' },
      ],
    },
    c: {
      clock: 'Thursday',
      text: 'She calls again: "Now my niece says that you cannot find the phone number any more." What now?',
      options: [
        { say: '"Then we did not solve the right thing. What did your sister not see, exactly?"', to: 'b', good: 0.8, why: 'One call later than possible, but the right question.' },
        { say: '"You wanted it like that"', to: 'b', good: 0, why: 'True, and good for nothing.' },
      ],
    },
    d: {
      text: 'You send her two pictures: A with a huge logo, B with her photo and the sentence. She looks for a long time.',
      options: [
        { say: 'Wait. Say nothing', good: 1, why: 'She is deciding. Do not talk into it.' },
        { say: '"B is better, technically"', good: 0.4, why: 'Now it is your decision, and she will call again next week.' },
        { say: '"Take your time, we close at five"', good: 0.2, why: 'She has all the time in the world. She is 82.' },
      ],
    },
  },
  after: 'B. My photo is nice. I look like 70 on it. You can leave the logo, child.',
};

export const boxmath: CountJob = {
  kind: 'count',
  id: 'web-boxmath',
  title: 'Why does it not fit?',
  who: 'aya',
  brief: 'My design is 360 pixels wide. Two cards next to each other. But the second one always falls down into the next row. I have calculated it three times. Calculate it a fourth time, please.',
  minutes: 7,
  learn: 'web-box',
  paper: { look: 'note', head: 'Aya\'s cards', rows: [['Page', '360 px'], ['Padding of the page', '16 px left, 16 px right'], ['Between the two cards', '12 px'], ['width of a card', '158 px'], ['padding of a card', '10 px on every side'], ['border of a card', '2 px on every side'], ['box-sizing', 'not set']] },
  asks: [
    { q: 'How much room is there for the two cards, inside of the padding and without the gap?', is: 316, unit: 'px', hint: '360 minus 32 minus 12.', why: '360 - 16 - 16 - 12 = 316' },
    { q: 'How wide is one card really?', is: 182, unit: 'px', hint: 'Without border-box, padding and border come on top: 158 + 20 + 4.', why: '158 + 10 + 10 + 2 + 2 = 182' },
    { q: 'And both of them together?', is: 364, unit: 'px', hint: 'Two times 182.', why: '364, and there are only 316. That is why the second one falls down' },
    { q: 'With box-sizing: border-box, how wide may each card be at most, so that it fits?', is: 158, unit: 'px', hint: '316 divided by 2.', why: '316 / 2 = 158. So Aya was right all the time. Only one line was missing' },
  ],
  after: 'I WAS RIGHT! It was the browser! Box-sizing. I will write it on my arm.',
};

export const barriers: HuntJob = {
  kind: 'hunt',
  id: 'web-barriers',
  title: 'Who cannot get in?',
  who: 'migs',
  brief: 'This page looks great. But a blind customer has written that he cannot order. Read the code and find out where people are standing in front of a closed door.',
  minutes: 7,
  learn: 'web-everyone',
  ask: 'Five lines shut somebody out. Find them.',
  lines: ['<html lang="en">', '<img src="suman.jpg" alt="Six suman on a leaf">', '<img src="order-now.png">', '<h1>Lola Ising</h1>', '<h4>Order here</h4>', '<label for="name">Name</label> <input id="name">', '<input placeholder="Mobile">', '<div onclick="send()">Send</div>', '<a href="/menu">See the menu</a>', '<style> :focus { outline: none } </style>', '<button type="button">Add one more</button>'],
  wrong: [
    { at: 2, why: 'A picture with text on it and no alt. A screen reader reads the file name, or nothing.' },
    { at: 4, why: 'From h1 to h4. Somebody who jumps from heading to heading thinks that something is missing.' },
    { at: 6, why: 'Only a placeholder, no label. It disappears while you type, and many screen readers do not say it.' },
    { at: 7, why: 'A div with a click: it cannot be reached with the keyboard. It has to be a button.' },
    { at: 9, why: 'Without the frame nobody with a keyboard knows where they are.' },
  ],
  after: 'He has ordered. 24 pieces. And he wrote: "Finally a page that talks to me." I had something in my eye.',
};

export const late: WriteJob = {
  kind: 'write',
  id: 'web-late',
  title: 'It will be Tuesday',
  who: 'enzo',
  brief: 'The booking page for Kanto Barbers was promised for Friday. You have found out today, on Wednesday, that two people can book the same minute. That has to be repaired first. It will be Tuesday. Can you write it to Benjo? He believes you more than me.',
  minutes: 6,
  learn: 'web-guess',
  medium: 'mail',
  to: 'Benjo, Kanto Barbers',
  subject: 'Booking page: Tuesday instead of Friday',
  slots: [
    { ask: 'First sentence', options: [['Hi Benjo, the booking page will be ready on Tuesday, not on Friday.', 1, 'He knows it after one line, and it is still Wednesday'], ['Hi Benjo, I hope you are having a wonderful week full of great haircuts!', 0.2, 'He smells it already: something is wrong'], ['Hi Benjo, there are some technical challenges.', 0.1, 'What does that mean? Is it burning?']] },
    { ask: 'Why?', options: [['While testing I saw that two customers can book the same minute. Then both are standing in front of you, and I do not want that.', 1, 'He can see it in front of him: Ramon and Tess, one chair'], ['There is a race condition in the transaction handling.', 0.1, 'He is a barber'], ['Migs has made a mistake.', 0, 'And you point at him. Nobody likes to read that']] },
    { ask: 'What does he get on Friday?', options: [['On Friday you can already try everything on a test page. If you find something, tell me, then it is in there on Tuesday.', 1, 'He is not empty-handed, and he is helping'], ['On Friday there is nothing.', 0.2, 'It is true. But there is something'], ['On Friday maybe, if we are lucky.', 0, 'Now you have two dates, and none of them counts']] },
    { ask: 'The end', options: [['Tuesday at noon it is live. If that is a problem for you, call me, then we will find something.', 1, 'A time, and an open door'], ['Sorry, sorry, sorry!', 0.3, 'Once is enough'], ['Thank you for your understanding.', 0.4, 'He has not said yet that he understands']] },
  ],
  after: 'He has answered: "OK. Tuesday. Good that you tested it." That is all! And I have not slept for two nights because of it.',
};

export const scope: InboxJob = {
  kind: 'inbox',
  id: 'web-scope',
  title: 'Only a small thing',
  who: 'enzo',
  brief: 'Seven mails from clients, and all of them begin with "Only a small thing". What is in the contract, what is new, what is broken? I always say yes to everything. Migs says that this has to stop.',
  minutes: 7,
  learn: 'web-guess',
  rules: ['Broken: something does not work as agreed. We repair it for free', 'Included: small texts and pictures, up to 30 minutes a month', 'New offer: it was never agreed on', 'Ask back: nobody can understand what is meant'],
  acts: ['Broken, repair it', 'Included, do it', 'New offer', 'Ask back'],
  mails: [
    { from: 'Lola Ising', subject: 'Only a small thing', body: 'From June on we are open until 6, not until 5. Can you change that, child?', act: 'Included, do it', why: 'One number on one page. Two minutes.' },
    { from: 'Benjo, Kanto Barbers', subject: 'small thing, bro', body: 'The bookings from my page do not arrive any more since yesterday. Before that it worked.', act: 'Broken, repair it', why: 'It was agreed, it worked, and now it does not. And do it today.', fatal: ['New offer'] },
    { from: 'Pulo Pulo Tours', subject: 'Only a VERY small thing', body: 'Could people also pay online? With e-wallet and card? You only have to put in a button, right?', act: 'New offer', why: 'The button takes five minutes. What is behind it takes two weeks, with contracts and tests.' },
    { from: 'Tita Baby Flowers', subject: 'Small', body: 'It looks different somehow. Can you make it like before?', act: 'Ask back', why: 'What looks different, on which page, since when? A screenshot helps.' },
    { from: 'Pulo Pulo Tours', subject: 'Tiny little thing', body: 'Here is a new photo of the boat. The old one sank.', act: 'Included, do it', why: 'A new picture. And condolences for the boat.' },
    { from: 'Benjo, Kanto Barbers', subject: 'Another small thing', body: 'My cousin has a salon in Cebu. Can the page also be in Cebuano, for him, with his prices?', act: 'New offer', why: 'A second language and a second shop. That is a new project. A nice one!' },
    { from: 'Lola Ising', subject: 'Child', body: 'On my new tablet the page is empty. White. On the old one it was there.', act: 'Broken, repair it', why: 'A page that stays white is broken, whatever the reason is.', also: ['Ask back'] },
  ],
  after: 'Two offers! I have written two offers today, instead of saying "sure, no problem". They have both said yes. I need to sit down.',
};

export const status: InboxJob = {
  kind: 'inbox',
  id: 'web-status',
  title: 'What does the server answer?',
  who: 'migs',
  brief: 'You are the server today. Eight requests come in, and you answer with a number. Only with a number. It is a very quiet job.',
  minutes: 6,
  learn: 'web-http',
  rules: ['Orders can only be seen by logged-in people, and only their own', 'Places on the boat: 10. Today 10 are booked', 'Menu: everybody may see it'],
  acts: ['200', '201', '400', '401', '403', '404', '409', '500'],
  mails: [
    { from: 'A visitor', subject: 'GET /menu', body: 'No login.', act: '200', why: 'Everybody may see the menu.' },
    { from: 'Tess, logged in', subject: 'POST /orders', body: '{ "cake": "ibos", "pieces": 12 }', act: '201', why: 'Something new has been created. Not just 200.' },
    { from: 'A visitor', subject: 'GET /orders', body: 'No login, no token.', act: '401', why: 'I do not know who you are.', fatal: ['200'] },
    { from: 'Tess, logged in', subject: 'POST /orders, once more', body: '{ "cake": "ibos", "pieces": "many" }', act: '400', why: '"many" is not a number. The request makes no sense.' },
    { from: 'Ramon, logged in', subject: 'DELETE /admin/users/7', body: 'Ramon is a customer, not an admin.', act: '403', why: 'I know who you are. And no.', fatal: ['200'] },
    { from: 'Tess, logged in', subject: 'GET /menu/pizza', body: 'There is no pizza.', act: '404', why: 'It does not exist. Sadly.' },
    { from: 'Ramon, logged in', subject: 'POST /boats/3/bookings', body: '{ "people": 1 }', act: '409', why: 'The request is fine, but it collides with the full boat.', also: ['400'] },
    { from: 'Tess, logged in', subject: 'GET /orders/12', body: 'The database does not answer, the program falls over.', act: '500', why: 'My fault. Not hers.' },
  ],
  after: 'You have said eight numbers, and everybody knew what was going on. If only people talked like that.',
};

export const layer: InboxJob = {
  kind: 'inbox',
  id: 'web-layer',
  title: 'Who is cooking here?',
  who: 'migs',
  brief: 'I have inherited a back end. One file, 2,300 lines, everything in it. Tell me for each piece where it belongs. Waiter, cook, storekeeper. You know what I mean.',
  minutes: 6,
  learn: 'web-layers',
  rules: ['Controller: reads the request, chooses the status code', 'Service: the rules of the business', 'Repository: talks to the database'],
  acts: ['Controller', 'Service', 'Repository'],
  mails: [
    { from: 'Line 12', subject: 'Discount', body: 'From 24 pieces on, 10 percent less.', act: 'Service', why: 'A rule of the business. Lola would understand it.' },
    { from: 'Line 88', subject: 'SQL', body: 'SELECT * FROM orders WHERE day = @day ORDER BY time', act: 'Repository', why: 'Only the storekeeper knows SQL.' },
    { from: 'Line 140', subject: 'Not found', body: 'If there is no such order: answer with 404.', act: 'Controller', why: 'Status codes are the language of the waiter.' },
    { from: 'Line 310', subject: 'Full boat', body: 'Nobody can book if there are fewer places left than people.', act: 'Service', why: 'A rule. It would also apply if somebody books by phone.' },
    { from: 'Line 512', subject: 'Id', body: 'Read the id from the address /orders/88.', act: 'Controller', why: 'Taking apart the request.' },
    { from: 'Line 701', subject: 'Save', body: 'Write the new order into the table and give back its id.', act: 'Repository', why: 'Into the storeroom.' },
    { from: 'Line 1,204', subject: 'Cancel', body: 'You can cancel until the evening before, after that it costs half.', act: 'Service', why: 'A rule, and one that will be changed one day.' },
    { from: 'Line 2,299', subject: 'Answer', body: 'Send the new order back as JSON, with 201.', act: 'Controller', why: 'The plate goes out.' },
  ],
  after: 'Three files with 200 lines instead of one with 2,300. The other 1,700 were comments: "do not touch".',
};

export const estimate: CountJob = {
  kind: 'count',
  id: 'web-estimate',
  title: 'What does a booking page cost?',
  who: 'enzo',
  brief: 'Kanto Barbers ask what it costs. I would have said "20,000", because it is a nice number. Migs says that there is a method. Really?',
  minutes: 8,
  learn: 'web-guess',
  paper: { look: 'note', head: 'Booking page, in hours', table: { head: ['Piece', 'Hours'], rows: [['Talking, design, questions', '8'], ['Pages and form', '14'], ['Back end and database', '18'], ['Sending an SMS', '6'], ['Testing on phones', '6'], ['Putting it online', '4']] }, foot: 'One hour costs 650 pesos. Buffer: 25 percent' },
  asks: [
    { q: 'How many hours are all pieces together?', is: 56, unit: 'hours', hint: 'Add up all six.', why: '8 + 14 + 18 + 6 + 6 + 4 = 56' },
    { q: 'And with the buffer of 25 percent?', is: 70, unit: 'hours', hint: '56 times 1.25.', why: '56 x 1.25 = 70' },
    { q: 'What does that cost?', is: 45500, unit: 'pesos', hint: '70 times 650.', why: '70 x 650 = 45,500. More than twice as much as "a nice number"' },
    { q: 'Without the SMS (6 hours, plus buffer) it gets cheaper. What does it cost then?', is: 40625, unit: 'pesos', hint: '50 hours, plus 25 percent, times 650.', why: '50 x 1.25 = 62.5 hours, times 650 = 40,625. Two prices: now he can choose' },
  ],
  after: '45,500. And I would have said 20,000. How many times have I done that? No. Do not calculate it. DO NOT calculate it.',
};

export const review: HuntJob = {
  kind: 'hunt',
  id: 'web-review',
  title: 'Please have a look at this',
  who: 'migs',
  brief: 'A pull request from our intern. He is good, and he was in a hurry. Read it before it goes live. Do not look for spaces, look for what hurts.',
  minutes: 8,
  level: 2,
  learn: 'web-review',
  ask: 'Four lines would cause real trouble. Which ones?',
  lines: ["const API_KEY = 'pk_live_91fa77c0';", "const form = document.querySelector('#order');", 'async function send(order) {', "  const res = await fetch('/api/orders', {", "    method: 'POST',", '    body: JSON.stringify(order),', '  });', '  const saved = await res.json();', '  box.innerHTML = `Thank you, ${order.name}!`;', '  return saved;', '}', 'if (order.total = 0) return;', 'const first = items[0].name;', "if (items.length === 0) say('Your cart is empty');"],
  wrong: [
    { at: 0, why: 'A live key in the code. Everybody can read it in the browser, and it stays in Git. Out with it, and get a new one.' },
    { at: 8, why: 'The name comes from a stranger and goes into innerHTML. That is an open door for XSS. textContent.' },
    { at: 11, why: 'One equals sign. It sets the total to 0 instead of comparing.' },
    { at: 12, why: 'If the cart is empty, it crashes here. The check comes one line too late.' },
  ],
  after: 'He has said thank you. Four times. And then he asked how you saw the equals sign. I told him: with pain, over many years.',
};

export const down: StoryJob = {
  kind: 'story',
  id: 'web-down',
  title: 'Everything is white',
  who: 'migs',
  brief: 'Saturday, 9:14. Lola Ising is on TV right now. And her page is white. I am at the dentist. You can do this.',
  minutes: 8,
  level: 2,
  learn: 'web-ship',
  start: 'a',
  nodes: {
    a: {
      clock: 'Saturday, 9:14',
      text: 'The page is white, also on your phone. On Friday at 5:40 PM somebody has put a small change live. What do you do first?',
      options: [
        { say: 'Go back to the version from before Friday evening', to: 'b', good: 1, why: 'First it has to work again. The reason has time.' },
        { say: 'Look for the bug in the new code', to: 'c', good: 0.3, why: 'In the meantime thousands of people see white.' },
        { say: 'Restart the server three times', to: 'c', good: 0.1, why: 'The server is fine. The new version is not.' },
      ],
    },
    b: {
      clock: '9:17',
      text: 'It is back. Enzo writes: "Lola is calling! What do I tell her?"',
      options: [
        { say: '"The page was away for a few minutes, it is back now. We will look for the reason and tell her on Monday"', to: 'd', good: 1, why: 'Short, true, and she can go back to being on TV.' },
        { say: '"Tell her it is because of the TV"', to: 'd', good: 0, why: 'It was not. And she will tell everybody.' },
        { say: '"Do not pick up"', to: 'd', good: 0.1, why: 'She will call again. She has time.' },
      ],
    },
    c: {
      clock: '9:40',
      text: 'You are still searching. The show is nearly over. 4,000 people have seen a white page.',
      options: [
        { say: 'Stop. Go back to the old version now', to: 'b', good: 0.8, why: 'Late, but right. Next time first.' },
        { say: 'Only five more minutes, I nearly have it', to: 'b', good: 0, why: 'The most expensive five minutes of the year.' },
      ],
    },
    d: {
      clock: 'Monday, 9:00',
      text: 'You have found it: one missing setting on the server, in the code it was called differently. How do you make sure that it does not happen again?',
      options: [
        { say: 'The build checks all settings and stops if one is missing. And nothing goes live on Friday after 3', good: 1, why: 'One thing that a machine checks, and one rule that everybody understands.' },
        { say: 'Everybody has to be more careful', good: 0.2, why: 'They were careful.' },
        { say: 'Find out who it was', good: 0.1, why: 'Then next time nobody will say anything.' },
      ],
    },
  },
  after: 'Three minutes white. I was at the dentist for an hour. Guess who had the better Saturday.',
};

/* ------------------------------------------------------- Friday, 4 PM */

const contactRepo = () => {
  const r = online(given(emptyRepo(), 'Start page and tours', { 'app/page.jsx': 'export default function Home() {}' }));
  return save({ ...r, branch: 'contact-page', heads: { ...r.heads, 'contact-page': r.heads.main! } }, 'app/contact/page.jsx', 'export default function Contact() {}');
};

export const golive: ChainJob = {
  kind: 'chain',
  id: 'web-launch',
  title: 'At four it goes live',
  who: 'migs',
  brief: 'Pulo Pulo Tours goes live today. I know what I said about Fridays. The boat leaves tomorrow, so it has to be. Three things: put your branch in order, finish the last page, and tell the client. I will hold your hand. From over here.',
  minutes: 32,
  due: 120,
  level: 3,
  learn: 'web-nx-live',
  parts: [
    {
      kind: 'git',
      id: 'web-launch-1',
      title: 'Bring your branch home',
      who: 'migs',
      brief: 'You are on contact-page, with a new file that nobody has saved yet.',
      minutes: 8,
      repo: contactRepo,
      goals: [
        { text: 'Commit the new page on this branch', hint: 'git add . and git commit -m "Add contact page"', done: (r) => !!r.commits[r.heads['contact-page'] ?? '']?.tree['app/contact/page.jsx'] || !!head(r)?.tree['app/contact/page.jsx'] },
        { text: 'Bring it into main', hint: 'git switch main, then git merge contact-page', done: (r) => r.branch === 'main' && !!head(r)?.tree['app/contact/page.jsx'] },
        { text: 'And up to the server', hint: 'git push', done: (r) => r.origin?.main === r.heads.main && !!head(r)?.tree['app/contact/page.jsx'] },
      ],
      solution: ['git add .', 'git commit -m "Add contact page"', 'git switch main', 'git merge contact-page', 'git push'],
    },
    launch,
    {
      kind: 'write',
      id: 'web-launch-3',
      title: 'It is live!',
      who: 'enzo',
      brief: 'Can you write it to the client? If I do it, there will be eleven exclamation marks.',
      minutes: 5,
      medium: 'mail',
      to: 'Pulo Pulo Tours',
      subject: 'Your page is live',
      slots: [
        { ask: 'First sentence', options: [['Your page has been online since 4 PM: pulopulo.example', 1, 'Since when, and where. They will tap on it at once'], ['We have successfully finished the deployment to production.', 0.2, 'The what to where?'], ['Finally!', 0.2, 'That sounds as if it was their fault']] },
        { ask: 'What should they do now?', options: [['Please open it on your phone and tap once on "Call us". Your phone should ring.', 1, 'One small test that only they can do'], ['Please check everything.', 0.2, 'Everything is a lot'], ['You do not have to do anything.', 0.5, 'Nice. But who tests the phone?']] },
        { ask: 'What is not in there yet?', options: [['Paying online is not in it, as agreed. The offer for it is on your desk.', 1, 'Said before they look for it'], ['There may be a few things missing.', 0.1, 'Now they will search. And find something'], ['(Say nothing)', 0.2, 'On Monday they ask where the payment is']] },
        { ask: 'And if something is wrong?', options: [['If something is broken this weekend, call me: I have my phone with me until Sunday evening.', 1, 'That is worth more than a page without a mistake'], ['We are back on Monday.', 0.3, 'The boat leaves on Saturday'], ['Nothing will go wrong.', 0, 'Please do not say that aloud']] },
      ],
    },
  ],
  after: 'It is live. On a Friday, at four, and nothing is burning. I have a paper here. And tomorrow we all go on that boat. Can you swim?',
};
