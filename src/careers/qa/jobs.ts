import type { BugsJob, CasesJob, CountJob, HuntJob, InboxJob, LogRow, LogsJob, MatchJob, SqlJob, StoryJob, WriteJob } from '../../work/types';

/* ------------------------------------------------------------ Monday */

const hello: BugsJob = {
  kind: 'bugs',
  id: 'qa-hello',
  title: 'Nico has finished something',
  who: 'vangie',
  brief: 'Good morning! Nico says that the new sign-up form is finished. Nico always says that. Read what it should do, then try it out. Press on everything. You are allowed to.',
  minutes: 9,
  learn: 'qa-what',
  app: 'signup',
  bugs: ['welcome', 'terms'],
  after: 'Two bugs before the first coffee. Nico says "ah". That is his way of saying thank you.',
};

const spec: HuntJob = {
  kind: 'hunt',
  id: 'qa-spec',
  title: 'What does "fast" mean?',
  who: 'carla',
  brief: 'I have described the new wallet. On Thursday Nico will build it. Vangie says that you find the holes before he falls into them. Five sentences are no good. But which ones?',
  minutes: 7,
  learn: 'qa-spec',
  ask: 'Which five sentences can nobody test, because everybody understands them differently?',
  lines: [
    'You can send at most 5,000 pesos at once.',
    'Sending money should be fast.',
    'The number has 11 digits and starts with 09.',
    'If the money is not enough, a suitable message appears.',
    'After sending, the new balance is shown within 2 seconds.',
    'The page looks modern.',
    'Every transfer appears at the top of the list.',
    'Transfers that are too big are handled as usual.',
    'You can take a transfer back within 10 minutes, if possible.',
    'Without a connection the button "Send" is gray.',
  ],
  wrong: [
    { at: 1, why: 'How fast? On which phone? "Within 2 seconds" would be something.' },
    { at: 3, why: 'Suitable for whom? Write down the message, word by word.' },
    { at: 5, why: 'Ask three people what modern is, and you will get four answers.' },
    { at: 7, why: 'Which usual? The old wallet simply crashed.' },
    { at: 8, why: 'If possible: so when is it not possible? And what does the customer see then?' },
  ],
  after: 'Oh. When I wrote it, it sounded so clear. Now there are five questions here, and I know the answer to two of them.',
};

const report: WriteJob = {
  kind: 'write',
  id: 'qa-report',
  title: '"The cart is broken"',
  who: 'vangie',
  brief: 'Support has written: "The cart is broken!!!" I have looked: if you use the voucher and then remove a lunch, the discount stays as high as before. Now write it down so that Nico can find it with his eyes closed.',
  minutes: 8,
  learn: 'qa-report',
  medium: 'report',
  to: 'Bug tracker, project Baon',
  slots: [
    {
      ask: 'Title',
      options: [
        ['Cart: discount does not get smaller when a lunch is removed', 1, 'Where, what, when. Nico knows at once which file he has to open.'],
        ['Cart is broken', 0.1, 'That is what support wrote. We wanted to be better.'],
        ['Discount bug', 0.3, 'Which one? By Friday there will be four of them.'],
        ['URGENT: customers steal money!', 0, 'Nobody is stealing. We are giving it away.'],
      ],
    },
    {
      ask: 'Steps',
      options: [
        ['1. Put 3 adobo into the cart (285)\n2. Type BAON10, tap "Use"\n3. Remove 2 adobo', 1, 'Three steps, exact values. A robot could do it.'],
        ['Play around with the voucher for a while', 0, 'He will play until Christmas.'],
        ['1. Open the app\n2. Log in\n3. Look at the menu\n4. Look at the adobo\n5. Put 3 into the cart\n6. ...', 0.4, 'The first four steps say nothing. Shorter.'],
        ['Use the voucher and remove something', 0.4, 'Which voucher, how many of what? Nearly.'],
      ],
    },
    {
      ask: 'Expected',
      options: [
        ['The discount is 9.50, that is 10 percent of 95', 1, 'A number that one can check.'],
        ['It works', 0.1, 'What would that look like?'],
        ['The discount should be right', 0.3, 'And what is right? Calculate it for him.'],
      ],
    },
    {
      ask: 'Actual',
      options: [
        ['The discount stays at 28.50, although there is only 1 adobo in the cart', 1, 'You can see the difference: 9.50 and 28.50.'],
        ['It does not work', 0, 'That is why there is a report.'],
        ['Probably the function forgets to calculate again', 0.2, 'A guess. May be right. But what do you see?'],
      ],
    },
    {
      ask: 'How severe?',
      options: [
        ['High: wrong amounts, and it happens with every voucher', 1, 'Money is wrong, and it is easy to repeat.'],
        ['Critical: stop everything', 0.5, 'It is about 19 pesos. Not good, but the house is not on fire.'],
        ['Low: only a few pesos', 0.1, 'Times ten thousand orders. And bookkeeping has feelings too.'],
      ],
    },
  ],
  after: 'Nico has read it, nodded, repaired it. Eleven minutes. He did not ask a single question. Do you know how rare that is?',
};

const border: CountJob = {
  kind: 'count',
  id: 'qa-border',
  title: 'Exactly at the border',
  who: 'nico',
  brief: 'The rules for the cart are ready. Vangie says that before I write one line, you should calculate the borders. Because I always do ">" where it should be ">=". That is slander. Mostly.',
  minutes: 8,
  learn: 'qa-border',
  paper: { look: 'note', head: 'Rules for the cart', rows: [['Chicken adobo', '95 pesos'], ['Delivery', '39 pesos'], ['Free delivery', 'food for 500 pesos or more'], ['Voucher BAON10', '10 percent off the food'], ['For the 500', 'the price BEFORE the voucher counts'], ['Most per lunch', '10 pieces']] },
  asks: [
    { q: 'What is the smallest number of adobo with free delivery?', is: 6, unit: 'pieces', hint: '5 x 95 = 475. That is not enough yet.', why: '6 x 95 = 570. So the border lies between 5 and 6' },
    { q: 'What does the customer pay for 5 adobo, without a voucher?', is: 514, unit: 'pesos', hint: '475 plus the delivery.', why: '475 + 39 = 514' },
    { q: 'And for 6 adobo?', is: 570, unit: 'pesos', hint: 'The delivery is free now.', why: '570, no delivery. The sixth adobo costs only 56 pesos more. Some people will notice that' },
    { q: 'What do 6 adobo cost with BAON10?', is: 513, unit: 'pesos', hint: '570 minus 10 percent. And the delivery stays free, because 570 counts.', why: '570 - 57 = 513, delivery free' },
    { q: 'Which number of pieces has to be refused, although it is as close as possible to an allowed one?', is: 11, unit: 'pieces', hint: 'At most 10. The first one that is not allowed.', why: '10 yes, 11 no. You test both' },
  ],
  after: 'So: 5, 6, 10, 11. I have stuck the numbers to my screen. And yes, I had written ">". Do not tell Vangie.',
};

const nico: StoryJob = {
  kind: 'story',
  id: 'qa-nico',
  title: 'Three bugs, closed by Nico',
  who: 'nico',
  brief: 'Hey, I have tidied up the list. I have closed three of your bugs. Is that okay?',
  minutes: 7,
  learn: 'qa-dev',
  start: 'a',
  nodes: {
    a: {
      text: 'Number 1: "The search finds nothing if I type ADOBO." Closed, reason: "Cannot reproduce." You try it again: still happens, on your phone. What do you do?',
      options: [
        { say: 'Open it again: "Still happens in build 318, Android 13. Video attached. Could you try it with capital letters?"', to: 'b', good: 1, why: 'He had probably typed it in small letters.' },
        { say: 'Open it again: "YES YOU CAN"', to: 'b', good: 0.2, why: 'In capital letters. It has a certain humour. But it does not help him.' },
        { say: 'Leave it closed. He will have his reasons', to: 'b', good: 0, why: 'His reason was small letters. And phones like to begin with a big one.' },
      ],
    },
    b: {
      clock: 'Number 2',
      text: '"Pick-up on Sunday is not possible." Closed: "Not a bug." You look into the spec: "Closed on Sundays." Oh.',
      options: [
        { say: '"You are right, it stands in the spec. My mistake. Thanks for looking"', to: 'c', good: 1, why: 'One sentence. And next time he believes you more.' },
        { say: '"But customers want it"', to: 'c', good: 0.4, why: 'Possible. Then it is a wish for Carla, not a bug for Nico.' },
        { say: 'Open it again. On principle', to: 'c', good: 0, why: 'Which principle would that be?' },
      ],
    },
    c: {
      clock: 'Number 3',
      text: '"Two quick taps send the money twice." Closed: "Nobody taps that fast."',
      options: [
        { say: 'Go over to him, take his phone, tap twice, and point at the balance. Say nothing', to: 'd', good: 1, why: 'Some bugs explain themselves best.' },
        { say: 'Open it again and write to the boss that Nico does not take money seriously', to: 'd', good: 0.1, why: 'He would have understood it in ten seconds. Now you have an enemy.' },
        { say: 'Accept it', to: 'd', good: 0, why: 'My grandmother double-clicks on everything. Also on doorbells.' },
      ],
    },
    d: {
      text: 'Nico looks at his phone. He has sent 300 pesos to his ex, twice. "Okay. Okay! What do we do so that this does not happen again, with the closing?"',
      options: [
        { say: '"Before you close one of mine, ask me quickly. And I will always write the version and add a video"', good: 1, why: 'Both of you do something. That is an agreement.' },
        { say: '"You may not close anything any more"', good: 0.3, why: 'He is an adult. Mostly.' },
        { say: '"I hope that this was a lesson for you"', good: 0, why: 'You are not his teacher. Even if it feels like it.' },
      ],
    },
  },
  after: 'One was right, two were wrong. And my ex has sent the money back. With an emoji. I do not know what the emoji means.',
};

/* ------------------------------------------------------------ Tuesday */

const cart: BugsJob = {
  kind: 'bugs',
  id: 'qa-cart',
  title: 'The new cart',
  who: 'carla',
  brief: 'The cart is our heart. If it miscalculates, people either pay too much and are angry, or too little and we are broke. Please look at every border: ten pieces, 500 pesos, the voucher.',
  minutes: 12,
  learn: 'qa-border',
  app: 'cart',
  bugs: ['eleven', 'voucher', 'stay'],
  after: 'The voucher works as often as you like? I have just calculated: after 40 times an adobo costs one peso and forty centavos. Thank you for telling me. And nobody else.',
};

const classes: CasesJob = {
  kind: 'cases',
  id: 'qa-classes',
  title: 'Four digits',
  who: 'vangie',
  brief: 'A new field: the ZIP code. In this country it has four digits. You could try out ten thousand of them. Or you think for two minutes and take five.',
  minutes: 5,
  learn: 'qa-class',
  rule: 'The field "ZIP code" takes exactly four digits. Everything else is refused with a message.',
  need: { ok: 'Exactly four digits', short: 'Too few', long: 'Too many', other: 'Something that is not a digit', none: 'Nothing at all' },
  options: [
    ['1605', 'ok'],
    ['160', 'short'],
    ['16051', 'long'],
    ['16O5, with the letter O', 'other'],
    ['(empty)', 'none'],
    ['1000', 'ok'],
    ['8000', 'ok'],
    ['16', 'short'],
    ['160512345', 'long'],
  ],
  max: 5,
  why: 'Five drawers, one test out of each.',
  after: 'Five tests instead of ten thousand. That is the whole art. The rest is typing.',
};

const severity: InboxJob = {
  kind: 'inbox',
  id: 'qa-severity',
  title: 'How bad is it?',
  who: 'vangie',
  brief: 'Eight reports came in overnight, and all of them say "URGENT". Sort them: how much damage does each of them do? Not how loud is it written.',
  minutes: 8,
  learn: 'qa-sev',
  rules: ['Critical: money, data or safety, or nobody can order at all', 'High: something important does not work, and there is no way around it', 'Medium: annoying, but there is a way around it', 'Low: ugly, nobody is hurt'],
  acts: ['Critical', 'High', 'Medium', 'Low'],
  mails: [
    { from: 'Support', subject: 'URGENT: button is ugly', body: 'The button "Order" is a slightly different orange than on the website. The boss of a customer has noticed it.', act: 'Low', why: 'Two kinds of orange. Everybody survives.' },
    { from: 'Support', subject: 'URGENT: somebody else\'s lunch', body: 'A customer opens "My orders" and sees the orders of a certain Ben Uy. With his address and his phone number.', act: 'Critical', also: [], why: 'Personal data in the hands of a stranger. There is nothing worse, except perhaps fire.' },
    { from: 'Support', subject: 'URGENT: filter forgets', body: 'I set "no meat", open a dish, go back, and the filter is gone. I have to set it again every time.', act: 'Medium', also: ['Low'], why: 'Annoying, and there is a way around it: set it again.' },
    { from: 'Support', subject: 'URGENT: cannot pay by card', body: 'Since this morning every card is refused. With the wallet it works, but most of our customers have no wallet.', act: 'High', also: ['Critical'], why: 'Something important is broken. The wallet is a way around it, but not for most of them.' },
    { from: 'Support', subject: 'URGENT: spelling', body: 'On the help page it says "Contac us". My son found it. He is nine.', act: 'Low', why: 'A letter. Greetings to the son, he can start here in nine years.' },
    { from: 'Support', subject: 'URGENT: money gone', body: 'I sent 500 pesos to my sister. My balance went down by 1,000. She only got 500.', act: 'Critical', why: 'Money has disappeared. Everything else can wait.' },
    { from: 'Support', subject: 'URGENT: my name does not fit', body: 'My name is Maria Theresa Encarnacion de la Cruz-Villanueva. The form says "at most 20 letters". I cannot sign up like this.', act: 'High', also: ['Medium'], why: 'She cannot get in, and she cannot change her name. Well, she could marry.' },
    { from: 'Support', subject: 'URGENT: slow', body: 'The menu takes about six seconds to load on my phone. After that it works.', act: 'Medium', why: 'It works, but it hurts. If it gets slower, it moves up.' },
  ],
  after: 'Two critical ones. I am already on the phone with Nico. And the orange may be a little bit different. I like it.',
};

const doubles: MatchJob = {
  kind: 'match',
  id: 'qa-doubles',
  title: 'Have we had this before?',
  who: 'vangie',
  brief: 'Customers describe bugs in their own words. On the right are the ones that we know. Which belong together? And what is new, or not a bug at all?',
  minutes: 8,
  learn: 'qa-life',
  left: {
    title: 'From support',
    rows: [
      ['a', 'ADOBO is not on the menu!! But I can see it when I scroll'],
      ['b', 'I ordered, and my friend got the lunch twice, and I paid twice'],
      ['c', 'My friend with the old phone sees no button for paying'],
      ['d', 'I wanted my lunch on Sunday and the day is gray'],
      ['e', 'Since the update the app closes when I take a photo'],
      ['f', 'You wrote "Welcome, tess@mail.example" to me. That is not my name'],
    ],
  },
  right: {
    title: 'Known bugs',
    rows: [
      ['1', '#402 Search: capital letters find nothing'],
      ['2', '#409 Sign up: welcome page shows the email instead of the name'],
      ['3', '#411 Pay: two quick taps create two orders'],
      ['4', '#415 Pay: with big text the button is covered by the menu'],
      ['5', '#398 Cart: 11 pieces are possible'],
    ],
  },
  pairs: [['a', '1'], ['b', '3'], ['c', '4'], ['f', '2']],
  reasons: ['New, write a report', 'Not a bug', 'Nobody has asked about it today'],
  rest: { d: 'Not a bug', e: 'New, write a report', '5': 'Nobody has asked about it today' },
  after: 'The one with the camera is really new, and since the update. That is one for today. And to the Sunday person I will write something nice.',
};

const phones: CasesJob = {
  kind: 'cases',
  id: 'qa-phones',
  title: 'Four phones in a drawer',
  who: 'vangie',
  brief: 'We have money for four phones. Boyet from the warehouse has sent a list of what he could get. I want to sleep well before a release. Which ones?',
  minutes: 5,
  learn: 'qa-where',
  rule: 'Our customers: 71 percent new Android, 14 percent old Android, 15 percent iPhone. Many have cheap phones with a small screen. We support everything from Android 8 on.',
  need: { most: 'What most customers have', old: 'The oldest Android that we support', small: 'A small, cheap one with little memory', apple: 'An iPhone' },
  options: [
    ['Android 15, 6.6 inch, middle class, very common', 'most'],
    ['Android 8, 2017, slow', 'old'],
    ['Android 14, 5.0 inch, 2 GB memory, 3,500 pesos', 'small'],
    ['iPhone, two years old', 'apple'],
    ['Android 16, 6.8 inch, the most expensive one there is', ''],
    ['Android 15, 6.6 inch, the same one in gold', 'most'],
    ['iPhone, the newest one, 90,000 pesos', 'apple'],
    ['A phone with buttons, from 2004', ''],
  ],
  max: 4,
  noun: ['phone', 'phones'],
  why: 'Four that are as different as possible. Together they cover nearly all of our customers.',
  after: 'The one from 2004 is still on. Since 2004, on one charge. Boyet has kept it for himself.',
};

/* ------------------------------------------------------------ Wednesday */

const orders: SqlJob = {
  kind: 'sql',
  id: 'qa-orders',
  title: 'Does the page tell the truth?',
  who: 'vangie',
  brief: 'On the page everything looks fine. Now look behind it. This is our test server with all orders of June. There are four things in there that should not exist.',
  minutes: 14,
  level: 2,
  learn: 'qa-data',
  db: 'baon',
  goals: [
    { text: 'Which orders have a wrong total? Give the id of every order where total is not qty times price', answer: 'SELECT o.id FROM orders o JOIN lunches l ON l.id = o.lunch_id WHERE o.total <> o.qty * l.price', hint: 'JOIN lunches l ON l.id = o.lunch_id, then WHERE o.total <> o.qty * l.price', why: 'Order 110: 5 times 95 is 475, not 465. Ten pesos are missing' },
    { text: 'Which orders belong to a user who does not exist? The id is enough', answer: 'SELECT o.id FROM orders o LEFT JOIN users u ON u.id = o.user_id WHERE u.id IS NULL', hint: 'LEFT JOIN users u ON u.id = o.user_id WHERE u.id IS NULL', why: 'Order 121 belongs to user 99. Nobody is called 99' },
    { text: 'Which orders have more than one payment? Give the order_id', answer: 'SELECT order_id FROM payments GROUP BY order_id HAVING COUNT(*) > 1', hint: 'GROUP BY order_id HAVING COUNT(*) > 1', why: 'Order 130 was paid twice. Two quick taps, we know that one' },
    { text: 'Which cancelled orders never got their money back? Give the id of the order. The payment is then still "ok"', answer: "SELECT o.id FROM orders o JOIN payments p ON p.order_id = o.id WHERE o.status = 'cancelled' AND p.status = 'ok'", hint: "JOIN payments p ON p.order_id = o.id WHERE o.status = 'cancelled' AND p.status = 'ok'", why: 'Order 122. Cancelled, but we have kept the money. The customer will notice it before we do' },
  ],
  after: 'Four queries, four bugs, and nothing of it could be seen on the page. I will have that printed on a T-shirt.',
};

const post: InboxJob = {
  kind: 'inbox',
  id: 'qa-post',
  title: 'Eight answers from the server',
  who: 'nico',
  brief: 'I have rebuilt the API for orders. No page yet, only questions and answers. I have sent eight of them. Tell me which answers are right. And if something is really bad, tell me loudly.',
  minutes: 9,
  level: 2,
  learn: 'qa-api',
  rules: ['201: created. 400: the question makes no sense. 401: not logged in. 403 or 404: not yours, or not there', 'Adobo is lunch 1 and costs 95 pesos. 1 to 10 pieces', 'You are logged in as Alma. She is user 1'],
  acts: ['As it should be', 'Wrong status', 'Wrong content', 'Danger, at once!'],
  mails: [
    { from: 'POST /orders', subject: 'Two adobo', body: 'Sent: { "lunch": 1, "qty": 2 }\nAnswer: 201 { "id": 149, "qty": 2, "total": 190, "status": "new" }', act: 'As it should be', why: 'Created, 2 times 95 is 190. Nice.' },
    { from: 'POST /orders', subject: 'Minus two adobo', body: 'Sent: { "lunch": 1, "qty": -2 }\nAnswer: 201 { "id": 150, "qty": -2, "total": -190, "status": "new" }', act: 'Danger, at once!', also: ['Wrong status'], why: 'It should be a 400. Now we owe somebody 190 pesos. And he can do that as often as he likes.' },
    { from: 'POST /orders', subject: 'Lunch 999', body: 'Sent: { "lunch": 999, "qty": 1 }\nAnswer: 500 { "error": "Internal Server Error" }', act: 'Wrong status', why: 'The question was wrong, not the server. 400 or 404, with a message. A 500 wakes somebody up at night.' },
    { from: 'GET /orders/149', subject: 'My own order', body: 'Answer: 200 { "id": 149, "user": 1, "qty": 2, "total": 190 }', act: 'As it should be', why: 'Alma sees the order of Alma.' },
    { from: 'GET /orders/131', subject: 'The order of somebody else', body: 'Answer: 200 { "id": 131, "user": 2, "name": "Ben Uy", "address": "12 Mabini St, Cebu", "total": 267 }', act: 'Danger, at once!', why: 'Alma sees where Ben lives. By changing one number. Stop everything.' },
    { from: 'POST /orders', subject: 'Eleven adobo', body: 'Sent: { "lunch": 1, "qty": 11 }\nAnswer: 400 { "error": "At most 10 pieces of each lunch" }', act: 'As it should be', why: 'Refused, and it says why.' },
    { from: 'GET /orders/149', subject: 'Without a login', body: 'Sent without a token.\nAnswer: 200 { "error": "Please log in" }', act: 'Wrong status', why: '200 means: all is well. It has to be a 401. Programs read the number, not the text.' },
    { from: 'POST /orders', subject: 'Three adobo', body: 'Sent: { "lunch": 1, "qty": 3 }\nAnswer: 201 { "id": 151, "qty": 3, "total": 95, "status": "new" }', act: 'Wrong content', why: 'The status is right, the total is not. 3 times 95 is 285. You have to read the letter, not only the stamp.' },
  ],
  after: 'Ben\'s address. Good that this is only the test server. I am going to be very quiet for an hour now, and then it will be repaired.',
};

const line = (time: string, level: string, req: string, user: string, part: string, msg: string): LogRow => ({ time, level, req, user, part, msg });
const logs: LogsJob = {
  kind: 'logs',
  id: 'qa-logs',
  title: 'Paid twice at noon',
  who: 'vangie',
  brief: 'Cora has written: "On Wednesday around noon I paid twice, for one single lunch." Here is what the server wrote down in these minutes. Careful: it writes in UTC. Manila is 8 hours ahead.',
  minutes: 10,
  level: 2,
  learn: 'qa-logs',
  fields: ['level', 'user', 'req', 'part', 'msg'],
  rows: [
    line('04:09:12', 'INFO', 'a101', 'alma', 'orders', 'order 160 created'),
    line('04:09:13', 'INFO', 'a101', 'alma', 'payments', 'paid 95 for order 160'),
    line('04:10:40', 'INFO', 'a102', 'ben', 'search', 'adobo, 3 results'),
    line('04:11:58', 'INFO', 'a103', 'cora', 'orders', 'order 161 created'),
    line('04:12:04', 'INFO', 'a103', 'cora', 'payments', 'pay 129 for order 161'),
    line('04:12:09', 'ERROR', 'a103', 'cora', 'payments', 'timeout after 5000 ms'),
    line('04:12:09', 'INFO', 'a103', 'cora', 'app', 'shows "Something went wrong, try again"'),
    line('04:12:11', 'INFO', 'a104', 'dan', 'orders', 'order 162 created'),
    line('04:12:12', 'INFO', 'a104', 'dan', 'payments', 'paid 89 for order 162'),
    line('04:12:15', 'INFO', 'a105', 'cora', 'payments', 'pay 129 for order 161'),
    line('04:12:16', 'INFO', 'a105', 'cora', 'payments', 'paid 129 for order 161'),
    line('04:12:21', 'WARN', 'a103', 'cora', 'payments', 'late answer from the bank: paid 129'),
    line('04:14:02', 'INFO', 'a106', 'ella', 'login', 'wrong password'),
    line('04:14:20', 'INFO', 'a107', 'ella', 'login', 'ok'),
    line('04:15:33', 'WARN', 'a108', 'fred', 'payments', 'bank is slow, 3100 ms'),
    line('04:15:34', 'INFO', 'a108', 'fred', 'payments', 'paid 190 for order 163'),
  ],
  goals: [
    { text: 'What time was it in Manila when Cora tapped "Pay" for the first time? Like 12:34', is: ['12:12', '12:12:04', '12.12'], hint: 'user=cora part=payments. The first line says 04:12:04, in UTC. Plus 8 hours.', why: '04:12 UTC is 12:12 in Manila. Around noon, as she said' },
    { text: 'Which request got a timeout? Write its number, like a101', is: ['a103'], hint: 'level=ERROR', why: 'After 5 seconds our server gave up. The bank had not' },
    { text: 'What did the app tell Cora to do? Two words', is: ['try again'], hint: 'user=cora part=app', why: '"Something went wrong, try again." So she did. We asked her to pay twice' },
    { text: 'Which request paid the second time?', is: ['a105'], hint: 'user=cora part=payments, the line with "paid" after the timeout.', why: 'a105 paid at once. And 5 seconds later the late answer for a103 came in as well' },
    { text: 'How many pesos does Cora get back?', is: ['129', '129 pesos', '₱129'], hint: 'She paid two times for order 161. One of them is right.', why: 'One payment too many. And the real repair: ask the bank first, before you say "try again"' },
  ],
  after: 'So it was not her finger, it was our sentence. "Try again." Two words, 129 pesos. I will write to her. And Nico will write something better than "something went wrong".',
};

const wallet: BugsJob = {
  kind: 'bugs',
  id: 'qa-wallet',
  title: 'Baon wallet, before the launch',
  who: 'carla',
  brief: 'Here it is about real money for the first time. So far only you, me and Nico have it. In two days ten thousand people will have it. Please think like somebody who wants to get rich.',
  minutes: 13,
  level: 2,
  learn: 'qa-eye',
  app: 'wallet',
  bugs: ['more', 'digits', 'twice'],
  after: 'You had minus 3,000 pesos? And could go on spending? I need a glass of water.',
};

const tunnel: StoryJob = {
  kind: 'story',
  id: 'qa-tunnel',
  title: 'In the tunnel',
  who: 'vangie',
  brief: 'Take a phone and get on the bus to Makati, twice through the tunnel. Order something on the way. I mean it. The office WiFi has never found a bug.',
  minutes: 7,
  learn: 'qa-mobile',
  start: 'a',
  nodes: {
    a: {
      clock: 'In the bus, 14:10',
      text: 'You have a tapsilog in the cart. In front of you the tunnel. When do you tap "Pay"?',
      options: [
        { say: 'Right before the tunnel, so that the connection breaks in the middle', to: 'b', good: 1, why: 'That is exactly the moment that nobody tries at a desk.' },
        { say: 'After the tunnel, when it is stable again', to: 'b', good: 0.2, why: 'Then you could have stayed in the office.' },
        { say: 'Not at all, too risky', to: 'b', good: 0, why: 'It is the test server. The risk is a second tapsilog that does not exist.' },
      ],
    },
    b: {
      clock: 'In the dark',
      text: '"Paying ..." It spins. And spins. A woman next to you looks at it with sympathy. What do you try now?',
      options: [
        { say: 'Wait, count the seconds, and record the screen', to: 'c', good: 1, why: 'How long until it says something? 40 seconds. Without a message. That is a bug already.' },
        { say: 'Restart the phone', to: 'c', good: 0.3, why: 'Also a test. But first look at what the app does by itself.' },
        { say: 'Explain to the woman what a timeout is', to: 'c', good: 0.2, why: 'She works at a bank. She knows it better than you.' },
      ],
    },
    c: {
      clock: 'Light again',
      text: 'The connection is back. The app says: "Something went wrong." The cart is still full. Was it paid?',
      options: [
        { say: 'Look under "My orders" before tapping anything, then note both: what the app says, and what is true', to: 'd', good: 1, why: 'The order is there, and paid. The app is lying.' },
        { say: 'Tap "Pay" again', to: 'd', good: 0.5, why: 'That is what a customer would do. Now it is paid twice. Good find, but look first what the first one did.' },
        { say: 'Empty the cart and pretend that nothing happened', to: 'd', good: 0, why: 'That is what the app does as well.' },
      ],
    },
    d: {
      clock: 'Back at the office',
      text: 'Vangie: "And?" What do you put into the report?',
      options: [
        { say: '"If the connection breaks while paying, the order is paid, but the app says it failed. Video, 52 seconds, build 318, mobile data"', good: 1, why: 'What, when, proof. Nobody will say "works on my machine". His machine has never been in a tunnel.' },
        { say: '"Bad connection in the tunnel"', good: 0.1, why: 'That is a bug of the tunnel.' },
        { say: '"App unusable on the bus"', good: 0.3, why: 'Something is true about it. But what, exactly?' },
      ],
    },
  },
  after: 'Fifteen pesos for the bus, and you have found the most expensive bug of the month. I will put it on the expenses.',
};

export const HAND = { hello, spec, report, border, nico, cart, classes, severity, doubles, phones, orders, post, logs, wallet, tunnel };
