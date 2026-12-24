import type { BlankJob, CountJob, EncodeJob, HuntJob, InboxJob, SheetJob, StoryJob, WriteJob } from '../../work/types';
import { isFormula, near, textAt } from '../../work/sheet';

export const ocr: HuntJob = {
  kind: 'hunt',
  id: 'of-ocr',
  title: 'The scanner can read. Sort of',
  who: 'luz',
  brief: 'Our new scanner reads the text by itself. Very modern. It has read this invoice. On top you see what really stands on the paper. Where was it wrong?',
  minutes: 6,
  learn: 'of-scan',
  ask: 'The scanner made four mistakes. Tap them.',
  source: { look: 'invoice', head: 'Sugbo Paper', sub: 'Invoice 8812, 5 March 2026', rows: [['Paper A4, 40 reams', '8,600.00'], ['Folders, 60', '1,080.00'], ['Glue, 15', '615.00']], total: [['Total', '10,295.00']], foot: 'Mobile 0917 555 0163' },
  lines: ['Sugbo Paper', 'Invoice 8B12, 5 March 2026', 'Paper A4, 40 reams 8,600.00', 'Folders, 60 1,O8O.OO', 'Glue, 15 615.00', 'Total 70,295.00', 'Mobile 0917 555 0163', 'Pay within 3O days'],
  wrong: [
    { at: 1, why: '8812. The scanner has read an 8 as a B.' },
    { at: 3, why: 'Letters O instead of zeros. A computer cannot add that up.' },
    { at: 5, why: '10,295, not 70,295. This one would have been expensive.' },
    { at: 7, why: '3O with a letter. It has a thing for the letter O.' },
  ],
  after: 'Seventy thousand for paper. I think I will keep you AND the scanner.',
};

export const proof: HuntJob = {
  kind: 'hunt',
  id: 'of-proof',
  title: 'Before the boss signs it',
  who: 'ernesto',
  brief: 'My letter to all customers. The computer says: no mistakes. My wife says: look again. The calendar and the price list are on top.',
  minutes: 7,
  learn: 'of-proof',
  ask: 'Five lines have a mistake. Read slowly.',
  source: { look: 'note', head: 'What is right', rows: [['1 April 2026', 'is a Wednesday'], ['Green pail PL-106', '82 pesos'], ['From 500 pieces', '5 percent off'], ['Phone', '0917 555 0110'], ['Name', 'Tabo & Timba Trading']] },
  lines: ['Dear customers,', 'from Monday, 1 April 2026, you can get our new green pail.', 'It is stronger then the old one and holds 12 liters.', 'The price is 82 pesos for each peace.', 'From 50 pieces you get 5 percent off.', 'Please call us at 0917 555 0101 or write an email.', 'We are looking forward to your order.', 'Sincerely, Ernesto Timbol, Tabo & Timba Trading'],
  wrong: [
    { at: 1, why: '1 April is a Wednesday.' },
    { at: 2, why: 'Stronger THAN the old one. Both words exist, so the computer says nothing.' },
    { at: 3, why: 'Piece, not peace. Although 82 pesos for peace would be a bargain.' },
    { at: 4, why: 'From 500 pieces, not 50. That would have become expensive.' },
    { at: 5, why: '0110, not 0101. Somebody else would have got all the calls.' },
  ],
  after: 'Five! My wife says that she has known it all along. She wants to meet you.',
};

export const merge: BlankJob = {
  kind: 'blank',
  id: 'of-merge',
  title: 'One letter, two hundred names',
  who: 'ernesto',
  brief: 'Two hundred customers, each one with the right name and the right price. Put the fields into the letter. The list has these columns: Title, LastName, Company, City, Price, Discount.',
  minutes: 8,
  learn: 'of-merge',
  lang: 'Letter',
  file: 'Prices from April',
  code: '{{1}}\n{{2}}\n\nDear {{3}} {{4}},\n\nfrom 1 April our green pail costs\n{{5}} pesos for you. From 500 pieces\nwe take off another {{6}} percent.\n\nSincerely, Ernesto Timbol',
  gaps: [
    { hint: 'First line of the address: the company', options: [['<<Company>>', 1, 'The company goes on top'], ['<<Title>>', 0, 'The envelope would say "Mrs."'], ['<<Price>>', 0, 'To 82 pesos, Cebu City?']] },
    { hint: 'Second line of the address: the city', options: [['<<City>>', 1, 'Then the mail knows where to go'], ['<<Town>>', 0, 'There is no column with this name. The line would stay empty'], ['City', 0, 'Then every letter goes to a place called City']] },
    { hint: 'After "Dear": Mr. or Ms.', options: [['<<Title>>', 1, 'It comes from the list'], ['Mr.', 0, 'Mrs. Tan will be delighted'], ['<<Discount>>', 0, 'Dear 5 Tan?']] },
    { hint: 'And then the last name. Type the field exactly like the column is called', accept: ['<<LastName>>'], why: 'Exactly like in the list, without a space' },
    { hint: 'The price that this customer pays', options: [['<<Price>>', 1, 'Everybody gets the own price'], ['82', 0, 'Not for everybody. Sugbo Paper pays 79'], ['<<Company>>', 0, 'Our pail costs Uy Trading pesos']] },
    { hint: 'How much we take off from 500 pieces', options: [['<<Discount>>', 1, 'From the list'], ['<<Price>>', 0, '82 percent off? He would faint'], ['some', 0, 'Some is not a number']] },
  ],
  runs: [
    { ask: 'Letter 1', out: 'Sugbo Paper, Cebu City\nDear Ms. Tan,\n79 pesos, 5 percent', gaps: [1, 2, 3, 4], bad: 'Something is empty or in the wrong place.' },
    { ask: 'Letter 87', out: 'Uy Trading, Davao\nDear Mr. Uy,\n82 pesos, 3 percent', gaps: [3, 4, 5, 6], bad: 'Mr. Uy would call us about this one.' },
  ],
  after: 'Two hundred letters in the time of one coffee! In 2004 it took my wife and me the whole Holy Week.',
};

export const permit: StoryJob = {
  kind: 'story',
  id: 'of-permit',
  title: 'Number 214',
  who: 'luz',
  brief: 'Today you go to the city hall for the permit. Take a pen, water, and patience. And two copies of everything.',
  minutes: 6,
  learn: 'of-gov',
  start: 'a',
  nodes: {
    a: {
      clock: '7:40',
      text: 'There are already sixty people waiting. A friendly man comes up to you: "Permit? For 500 pesos you have it in an hour. I know somebody inside."',
      options: [
        { say: '"No, thank you, I will wait for my number"', to: 'b', good: 1, why: 'A fixer. Illegal, and often his stamps are home-made.' },
        { say: 'Ask if it is also possible for 300', to: 'c', good: 0, why: 'You are now negotiating about a crime.' },
        { say: 'Pay, time is money', to: 'c', good: 0, why: 'And the name of the company is on it.' },
      ],
    },
    b: {
      clock: '10:15',
      text: 'Number 214, counter 6. "The barangay clearance is from last year", says the lady. "I need a new one."',
      options: [
        { say: '"May I hand in everything else today, and bring the clearance by Friday? And is there anything else that is missing?"', to: 'd', good: 1, why: 'Two questions, and the second one saves you the third trip.' },
        { say: '"But nobody told me that!"', to: 'd', good: 0.2, why: 'It stands on the wall behind you. She has said it forty times today.' },
        { say: 'Go home and come back with the clearance', to: 'd', good: 0.4, why: 'And then the next thing is missing.' },
      ],
    },
    c: {
      clock: '11:30',
      text: 'The man is gone, and so are the 500 pesos. What do you do?',
      options: [
        { say: 'Call Ma\'am Luz, tell her the truth, and take a number', to: 'b', good: 0.8, why: 'Expensive lesson. But an honest one.' },
        { say: 'Say that the fees have gone up', to: 'b', good: 0, why: 'She has been doing this for twenty years. She knows the fees.' },
      ],
    },
    d: {
      text: 'The lady stamps your papers. What do you take home with you?',
      options: [
        { say: 'A receipt with a number, her name, and a note about what is missing until when', good: 1, why: 'If somebody says "we have nothing", you hold it up.' },
        { say: 'A good feeling', good: 0.2, why: 'That does not have a stamp on it.' },
        { say: 'Her pen', good: 0, why: 'It was on a chain, for good reasons.' },
      ],
    },
  },
  after: 'One trip and a half. My record is one. But that was in 2011, and the lady was my cousin.',
};

export const reorder: SheetJob = {
  kind: 'sheet',
  id: 'of-reorder',
  title: 'A list that calls out by itself',
  who: 'luz',
  brief: 'I do not want to count any more. I want a list that tells me: order this, leave that. How much we use in a week and how long the delivery takes stands in there.',
  minutes: 13,
  level: 2,
  learn: 'of-stock',
  name: 'Supplies',
  cols: ['What', 'Here', 'A week', 'Weeks to deliver', 'Order at', 'Order?'],
  rows: [
    ['Paper A4', 11, 4, 2],
    ['Toner', 3, 0.5, 3],
    ['Folders', 60, 6, 2],
    ['Pens', 14, 7, 1],
    ['Batteries', 9, 2, 2],
  ],
  tools: ['fill', 'sort'],
  goals: [
    { text: 'In E2: what we use until it arrives, plus one week for safety', hint: 'A week times (weeks + 1): =C2*(D2+1)', done: (s) => near(s, 'E2', 12) && isFormula(s, 'E2'), solve: [['set', 'E2', '=C2*(D2+1)']] },
    { text: 'The same for all of them', hint: 'Copy E2 down to E6.', done: (s) => [12, 2, 18, 14, 6].every((n, i) => near(s, `E${i + 2}`, n)), solve: [['fill', 'E2', 'E6']] },
    { text: 'In F2 to F6: "order" if there is as much as in E or less, otherwise "fine"', hint: '=IF(B2<=E2,"order","fine"), then copy it down.', done: (s) => ['order', 'fine', 'fine', 'order', 'fine'].every((t, i) => textAt(s, `F${i + 2}`).toLowerCase() === t) && isFormula(s, 'F2', /IF/i), solve: [['set', 'F2', '=IF(B2<=E2,"order","fine")'], ['fill', 'F2', 'F6']] },
    { text: 'In F8: how many things do we have to order?', hint: '=COUNTIF(F2:F6,"order")', done: (s) => near(s, 'F8', 2) && isFormula(s, 'F8'), solve: [['set', 'F8', '=COUNTIF(F2:F6,"order")']] },
  ],
  after: 'It says "order" by itself! I will show that to my sister. She works at the ministry, they still count.',
};

export const route: CountJob = {
  kind: 'count',
  id: 'of-route',
  title: "Boyet's afternoon",
  who: 'boyet',
  brief: 'Boss, four stops, and the bank closes at 3. Is that possible? And if I am back at 4, can I pick up my daughter from school?',
  minutes: 7,
  learn: 'of-courier',
  paper: { look: 'note', head: 'Tour, start 13:15', table: { head: ['Way', 'Minutes'], rows: [['Office to the bank', '55'], ['At the bank', '20'], ['Bank to Sugbo Paper', '15'], ['At Sugbo Paper', '10'], ['To the city hall', '25'], ['At the city hall', '15'], ['Back to the office', '20']] } },
  asks: [
    { q: 'What time does he arrive at the bank? Write 14:10 as 1410.', is: 1410, hint: '13:15 plus 55 minutes.', why: '13:15 + 0:55 = 14:10. The bank is open until 3, so it works' },
    { q: 'How many minutes is he on the road altogether, with all stops?', is: 160, unit: 'minutes', hint: 'Add up all seven lines.', why: '55 + 20 + 15 + 10 + 25 + 15 + 20 = 160' },
    { q: 'When is he back? Write it like 1410.', is: 1555, hint: '160 minutes are 2 hours and 40 minutes.', why: '13:15 + 2:40 = 15:55' },
    { q: 'The school is 20 minutes from the office, and ends at 16:30. How many minutes of air does he have?', is: 15, unit: 'minutes', hint: '15:55 plus 20 is 16:15.', why: '16:30 - 16:15 = 15' },
  ],
  after: 'She was so happy! She has told everybody that her father comes by truck.',
};

export const badForm: InboxJob = {
  kind: 'inbox',
  id: 'of-form',
  title: 'The form that nobody understands',
  who: 'ernesto',
  brief: 'My order form. I made it myself in 1998! But people always fill it in wrong. Which fields should be a list, which ones a number, which ones do we not need at all?',
  minutes: 6,
  learn: 'of-form',
  rules: ['A list if there are only a few answers', 'A number if we calculate with it', 'A date with a pattern, like 2026-03-14', 'Free text only if everybody writes something else', 'Out with it, if we do not need it'],
  acts: ['List to choose from', 'Number', 'Date', 'Free text', 'Out with it'],
  mails: [
    { from: 'Field 1', subject: 'Which colour would you like?', body: 'Answers so far: blue, Blue, BLUE, bleu, light blue, "like last time".', act: 'List to choose from', why: 'We have four colours. So four boxes to tick.' },
    { from: 'Field 2', subject: 'How many?', body: 'Answers so far: 200, two hundred, 2 boxes, "a lot".', act: 'Number', why: 'We add it up, and a lot is hard to add up.' },
    { from: 'Field 3', subject: 'When do you need it?', body: 'Answers so far: Friday, 3/4, soon, before fiesta.', act: 'Date', why: 'Which Friday? Whose fiesta?' },
    { from: 'Field 4', subject: 'Are you married?', body: 'Answers so far: yes, no, "why?".', act: 'Out with it', why: 'The pail does not care. And the law says: only collect what you need.' },
    { from: 'Field 5', subject: 'Street, house number, how do we find you?', body: 'Answers so far: "the blue gate behind the chapel".', act: 'Free text', why: 'Everybody lives differently. Boyet loves the thing with the chapel.' },
    { from: 'Field 6', subject: 'Province', body: 'Answers so far: Cebu, cebu, CEB, Region 7.', act: 'List to choose from', why: 'There is a fixed list of provinces.' },
    { from: 'Field 7', subject: 'Fax number', body: 'Answers so far: none since 2009.', act: 'Out with it', why: 'Rest in peace.' },
  ],
  after: 'Seven fields, and two of them are gone. And I had been so proud of the fax number.',
};

export const badges: EncodeJob = {
  kind: 'encode',
  id: 'of-badges',
  title: 'Name tags for Thursday',
  who: 'luz',
  brief: 'The five from Cebu have sent a photo of their list, written by hand. Names on tags have to be right. There is nothing that people like to read more than their own name, and nothing that they forgive less.',
  minutes: 9,
  learn: 'of-read',
  form: [
    { id: 'first', label: 'First name' },
    { id: 'last', label: 'Last name' },
    { id: 'job', label: 'Position' },
    { id: 'food', label: 'Food', type: 'pick', options: ['everything', 'no pork', 'vegetarian'] },
  ],
  records: [
    { paper: { look: 'note', head: '1', hand: ['Lina Tan', 'Owner', 'eats everything'] }, is: { first: 'Lina', last: 'Tan', job: 'Owner', food: 'everything' } },
    { paper: { look: 'note', head: '2', hand: ['Aisha Macapagal-Usman', 'Head of sales', 'no pork, please'] }, is: { first: 'Aisha', last: 'Macapagal-Usman', job: 'Head of sales', food: 'no pork' } },
    { paper: { look: 'note', head: '3', hand: ['Jon Dela Pena (without h!)', 'Storage', 'eats everything, twice'] }, is: { first: 'Jon', last: 'Dela Pena', job: 'Storage', food: 'everything' } },
    { paper: { look: 'note', head: '4', hand: ['Mr. (???) Go', 'Accounting', 'vegetarian'] }, is: { first: '?', last: 'Go', job: 'Accounting', food: 'vegetarian' } },
  ],
  after: 'Jon without h has taken a photo of his tag. He says that it is the first right one in his life.',
};

export const goodbye: WriteJob = {
  kind: 'write',
  id: 'of-reply',
  title: 'The kindergarten and the basins',
  who: 'luz',
  brief: 'The kindergarten "Little Bamboo" asks if we could give them some pails for free, for their garden. The boss says: ten pails, small ones, and they can pick them up from Monday to Friday, 9 to 4, at the gate. Write back to Teacher Joy.',
  minutes: 5,
  learn: 'of-letter',
  medium: 'mail',
  to: 'Teacher Joy, Little Bamboo',
  subject: 'Ten pails for your garden',
  slots: [
    { ask: 'Begin', options: [['Dear Teacher Joy, thank you for your letter. The drawing of the pail with legs hangs next to our coffee machine.', 1, 'She will read that out loud to the children'], ['Dear Sir or Madam, we have received your request.', 0.2, 'She is called Joy, and she has 22 children'], ['Hi! Yes.', 0.3, 'Quick. A bit too quick']] },
    { ask: 'The good news', options: [['We would like to give you ten small pails for your garden, for free.', 1, 'What, how many, what it costs: nothing'], ['Your request has been approved.', 0.3, 'Like a loan'], ['We will see what we can do.', 0.1, 'It is decided already']] },
    { ask: 'How they get them', options: [['You can pick them up at our gate, Monday to Friday, 9 AM to 4 PM. Please ask for Boyet.', 1, 'Place, time, name'], ['Come by some time.', 0.3, 'At night?'], ['Delivery is not included.', 0.2, 'What should she do then?']] },
    { ask: 'The end', options: [['If it works out, we would love to see a photo of the garden. Best wishes, Alex, Tabo and Timba', 1, 'You give something, and you get something that is much better'], ['Please confirm in writing.', 0.1, 'With 22 thumbprints?'], ['This is a one-time gesture of goodwill.', 0, 'As if somebody had asked for more']] },
  ],
  after: 'The photo came. Ten pails, twenty-two children, one very wet teacher. It hangs next to the pail with legs.',
};
