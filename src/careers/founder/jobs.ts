import { isFormula, near } from '../../work/sheet';
import type { BoardJob, CallJob, CasesJob, ChainJob, CountJob, EncodeJob, HuntJob, PlanJob, SetupJob, SheetJob, ShopJob, StoryJob, WriteJob } from '../../work/types';

/* ------------------------------- Monday: a cart with one good wheel */

const ideas: BoardJob = {
  kind: 'board',
  id: 'biz-ideas',
  title: 'Ten ideas before breakfast',
  who: 'buboy',
  brief: 'Alex! I did not sleep! I had ten ideas! Nanay says that you have to sort them before I am allowed to talk again. The good ones to the left, please. All of them are good!',
  minutes: 7,
  learn: 'biz-fit',
  rules: ['Try it: costs less than 500 pesos, and can happen this Saturday', 'Too early: could work, but needs money or customers that you do not have yet', 'Hands off: against the law, or a trap'],
  cols: [{ id: 'new', name: 'Buboy\'s list' }, { id: 'try', name: 'Try it on Saturday' }, { id: 'later', name: 'Too early' }, { id: 'no', name: 'Hands off' }],
  cards: [
    { id: 'turon', text: 'Hot turon at the gate, at three o\'clock', tag: '360 pesos', col: 'new', why: 'Cheap, quick to test, and forty hungry people walk past.' },
    { id: 'tea', text: 'A milk tea franchise', tag: '250,000 pesos', col: 'new', why: 'It could work. With a loan of a quarter of a million before the first cup.' },
    { id: 'invest', text: '30 percent every month, you only have to bring two friends', tag: '10,000 pesos', col: 'new', why: 'If the money comes from new members, it is a pyramid.' },
    { id: 'peanut', text: 'Boiled peanuts for the night shift', tag: '280 pesos', col: 'new', why: 'Small, warm, and easy to find out by Sunday.' },
    { id: 'cat', text: 'T-shirts with a famous cat from Japan', tag: '3,000 pesos', col: 'new', why: 'The cat belongs to somebody, and he has lawyers.' },
    { id: 'app', text: 'An app that shows where every cart in Manila is', tag: '400,000 pesos', col: 'new', why: 'Perhaps one day. At the moment there is one cart, and it stands at the gate.' },
    { id: 'stars', text: 'Selling five-star reviews, 20 pesos each', tag: '0 pesos', col: 'new', why: 'Made-up reviews are fraud, with stars on it.' },
    { id: 'umbrella', text: 'Lending umbrellas in the lobby when it rains', tag: '450 pesos', col: 'new', why: 'Ten old umbrellas and one rainy Saturday, and you know if it works.' },
    { id: 'harbour', text: 'A second cart at the harbour', tag: '15,000 pesos', col: 'new', why: 'First the first one.' },
    { id: 'parrot', text: 'A parrot that calls out what we sell', tag: '1,200 pesos', col: 'new', why: 'First there has to be something that it can call out.' },
  ],
  is: { turon: 'try', tea: 'later', invest: 'no', peanut: 'try', cat: 'no', app: 'later', stars: 'no', umbrella: 'try', harbour: 'later', parrot: 'later' },
  after: 'Only three? Out of ten? ... Nanay says that three out of ten is a very good night. Then I will go to bed now.',
};

const listen: CasesJob = {
  kind: 'cases',
  id: 'biz-listen',
  title: 'What did they really say?',
  who: 'charing',
  brief: 'You have been standing in front of the elevator with your notebook for an hour, very good. Ten sentences. Throw away the polite ones. Keep the four that you can build on.',
  minutes: 5,
  learn: 'biz-ask',
  rule: 'You want to know four things: when does the hunger come, what do they pay today, what annoys them about it, and does somebody really put money on the table?',
  need: { when: 'When, and how many', pays: 'What they pay today', pain: 'What annoys them', money: 'Somebody really buys' },
  options: [
    ['The guard: "At three o\'clock about forty people come out here. I count them, I am bored."', 'when'],
    ['Faye: "Yesterday I bought two bags of chips from the machine. 70 pesos."', 'pays'],
    ['Marge: "The sari-sari is eight minutes away, and by the time I am back, it is cold."', 'pain'],
    ['Odette: "Here are 60 pesos. Three for tomorrow, please."', 'money'],
    ['Jepoy: "Turon? Super idea!"', ''],
    ['Boyet: "I would pay 100 pesos for a good one. Really."', ''],
    ['Enzo: "My aunt would love that."', ''],
    ['Sir Badong: "Healthy food is very important today."', ''],
    ['Mika: "You will be rich!"', ''],
  ],
  max: 4,
  why: 'Three of them told you something that has really happened, and one of them paid. All the others were only nice to you.',
  noun: ['sentence', 'sentences'],
  after: 'Odette has already paid! In 1979 my first one was a policeman. He wanted to write me a ticket, and stayed for a second glass.',
};

const turon: CountJob = {
  kind: 'count',
  id: 'biz-turon',
  title: 'What does one turon cost?',
  who: 'charing',
  brief: 'Now the pencil. This is what you brought from the market, and out of it you made 60 pieces. Six of them burst in the pan. That happens to me as well, but do not tell anybody.',
  minutes: 7,
  learn: 'biz-cost',
  paper: { look: 'receipt', head: 'From the market', sub: 'For 60 turon', rows: [['30 saba bananas', '126'], ['60 wrappers', '72'], ['Brown sugar', '54'], ['Langka', '54'], ['Oil', '72'], ['Gas', '54'], ['60 paper bags', '54']], hand: ['6 burst'] },
  asks: [
    { q: 'What did all of it cost together?', is: 486, unit: 'pesos', hint: 'Seven numbers. Also the paper bags.', why: '126 + 72 + 54 + 54 + 72 + 54 + 54 = 486' },
    { q: 'How many can you sell?', is: 54, unit: 'pieces', hint: '60 made, 6 burst.', why: '60 - 6 = 54. The burst ones you and Buboy eat' },
    { q: 'What does each one of them cost you?', is: 9, off: 0.05, unit: 'pesos', hint: 'All costs, divided by the ones that you can sell.', why: '486 / 54 = 9. Learn it by heart' },
    { q: 'You sell it for 20. What is left on each one?', is: 11, off: 0.05, unit: 'pesos', hint: 'Price minus cost.', why: '20 - 9 = 11. With that you pay the place first, and then yourself' },
  ],
  after: 'Nine. What is it? Nine! Good. If I call you tonight at two, I want to hear "nine".',
};

const firstday: ShopJob = {
  kind: 'shop',
  id: 'biz-firstday',
  title: '500 pesos, three days',
  who: 'charing',
  brief: 'Here are 500 pesos. This is your test. The oil is warm, the wheel squeaks, that belongs to it. In the morning you decide: how many do you make, and what do you ask for one? Read the news before you do it. It says more than it says.',
  minutes: 12,
  learn: 'biz-test',
  goods: ['turon', 'turon'],
  cost: 9,
  fixed: 60,
  cash: 500,
  price: [12, 32, 1],
  make: [80, 5],
  crowd: 34,
  usual: 20,
  care: 1.6,
  days: [
    { name: 'Thursday', news: 'An ordinary Thursday. The guard has told everybody on his shift about you.', rush: 1 },
    { name: 'Friday', news: 'The rain drums on the roof since six. The weather man says: until the evening.', rush: 0.5 },
    { name: 'Saturday', news: 'The church next door celebrates its feast. Families everywhere, and children with coins.', rush: 1.7 },
  ],
  after: 'I have watched you through the window. When it rained, you made fewer. I needed three summers to learn that.',
};

/* --------------------------------------- Tuesday: Gigi knows the way */

const name: SetupJob = {
  kind: 'setup',
  id: 'biz-bnrs',
  title: 'Tala Turon gets a certificate',
  who: 'gigi',
  brief: 'Good morning. Gigi. I hear that you sell things without a name. We will change that before lunch. This is a practice page, it looks nearly like the real one. Take the note, and do not skip any line.',
  minutes: 9,
  learn: 'biz-name',
  rig: 'bnrs',
  paper: { look: 'note', head: 'For the name', rows: [['Owner', 'Alex Reyes, Filipino'], ['Counts in', 'the whole city. Not only in the barangay, you want to deliver'], ['Name', 'Tala Turon'], ['What you do', 'you sell food at a stand'], ['Address', '1 Halo-Halo Street, San Roque, Quezon City'], ['Mobile', '0917 555 0148']], hand: ['Only pay on the page!'] },
  goals: [
    { text: 'Owner and citizenship', hint: 'Step 1. First and last name, as on the ID.', done: (v) => /alex\s+reyes/i.test(String(v.owner)) && v.nat === 'ph' },
    { text: 'The name is protected in the whole city', hint: 'Step 2. Not the barangay, not the region.', done: (v) => v.scope === 'city' },
    { text: 'The name "Tala Turon Food Stand" is still free', hint: 'Step 3. Your own part, then what you do, then ask if it is free.', done: (v) => !!v.free && /^tala turon food stand$/i.test(String(v.full)) },
    { text: 'Address and mobile number', hint: 'Step 4. With barangay and city.', done: (v) => String(v.addr).trim().length >= 12 && String(v.tel).replace(/\D/g, '').length >= 10 },
    { text: 'Paid on the page, certificate is there', hint: 'Step 5. The office has no private number.', done: (v) => !!v.done },
  ],
  solution: ['set:owner=Alex Reyes', 'set:nat=ph', 'do:next1', 'set:scope=city', 'do:next2', 'set:main=Tala Turon', 'set:desc=Food Stand', 'do:check', 'do:next3', 'set:addr=1 Halo-Halo Street, San Roque, Quezon City', 'set:tel=0917 555 0148', 'do:next4', 'set:truth=true', 'set:pay=wallet', 'do:submit'],
  after: '530 pesos, with the stamp. Valid for five years. And now do not hang it up and lean back. It is a name, not a permit!',
};

const way: PlanJob = {
  kind: 'plan',
  id: 'biz-way',
  title: 'Six windows, two weeks',
  who: 'gigi',
  brief: 'This is my map. Each window wants a paper from another window. If you know the order, you are finished in two weeks. If not, you will be standing there with your grandchildren. On Monday the 20th you want to open. Put it on the line.',
  minutes: 11,
  level: 2,
  learn: 'biz-city',
  days: ['Mon 6', 'Tue 7', 'Wed 8', 'Thu 9', 'Fri 10', 'Mon 13', 'Tue 14', 'Wed 15', 'Thu 16', 'Fri 17'],
  deadline: 9,
  tasks: [
    { id: 'name', name: 'Name at the DTI', len: 1, who: 'You', at: 0 },
    { id: 'place', name: 'Paper that the place is yours', len: 1, who: 'Landlord' },
    { id: 'brgy', name: 'Barangay clearance', len: 1, who: 'You', needs: ['name', 'place'], from: [2, 'The captain signs on Wednesdays, not before'] },
    { id: 'health', name: 'Health certificate', len: 2, who: 'Clinic' },
    { id: 'fire', name: 'Fire inspection', len: 1, who: 'Inspector', needs: ['brgy'] },
    { id: 'hall', name: 'Mayor\'s permit', len: 3, who: 'City hall', needs: ['brgy', 'health', 'fire'] },
    { id: 'bir', name: 'Register with the BIR', len: 1, who: 'You', needs: ['hall'] },
    { id: 'inv', name: 'Have the invoices printed', len: 2, who: 'Print shop', needs: ['bir'] },
  ],
  then: [
    { q: 'What can you do while you are waiting for the barangay?', options: [['The health certificate, it needs nobody else', 1, 'It is not on the long line. So do it while something else is waiting.'], ['Nothing, one after the other', 0.1, 'Then you are finished in August.'], ['Already sell a little bit', 0, 'Without a permit? Gigi has very good hearing.']] },
    { q: 'The city hall needs one day longer. What does that mean?', options: [['The opening moves by a day, or somebody prints faster', 1, 'The permit is on the longest line. There is no air in it.'], ['Nothing, there is still air', 0, 'Have a look: between permit, BIR and print shop nothing is free.'], ['I open without invoices', 0.2, 'Every sale needs one. From the first day on.']] },
  ],
  after: 'You see it now, don\'t you? It is not a maze. It is a jeepney route. You only have to know where to change.',
};

const form: EncodeJob = {
  kind: 'encode',
  id: 'biz-form1901',
  title: 'Three people, three forms',
  who: 'gigi',
  brief: 'These two were standing in line behind me, and I cannot say no. So with you it makes three. Type in what the tax office wants to know. If something is missing, mark it. Never invent a TIN!',
  minutes: 10,
  learn: 'biz-bir',
  form: [
    { id: 'form', label: 'Form', type: 'pick', options: ['1901', '1902', '1903'] },
    { id: 'name', label: 'Name of the business' },
    { id: 'tin', label: 'TIN' },
    { id: 'start', label: 'Start of business' },
    { id: 'tax', label: 'Income tax', type: 'pick', options: ['8 percent', 'Normal rates', 'Corporation'] },
  ],
  records: [
    { paper: { look: 'note', head: 'Alex Reyes', rows: [['Business', 'Tala Turon Food Stand'], ['Kind', 'alone, sole proprietor'], ['TIN', '412-555-018-000, from the old job'], ['Begins', '20 July 2026']], hand: ['Many costs, little profit: normal rates'] }, is: { form: '1901', name: 'Tala Turon Food Stand', tin: '412-555-018-000', start: '20 July 2026', tax: 'Normal rates' } },
    { paper: { look: 'letter', head: 'Bituin Bags Inc.', text: ['We are a corporation with three founders, registered with the SEC on 2 July.', 'We begin on 3 August 2026.', 'We do not have a TIN yet, that is why we are here.'] }, is: { form: '1903', name: 'Bituin Bags Inc.', tin: '?', start: '3 August 2026', tax: 'Corporation' } },
    { paper: { look: 'note', head: 'Joy, the tutor', rows: [['Business', 'Joy Learning Corner'], ['Kind', 'alone, in her living room'], ['TIN', '398-555-204-000'], ['Begins', 'soon, she says']], hand: ['Hardly any costs: 8 percent'] }, is: { form: '1901', name: 'Joy Learning Corner', tin: '398-555-204-000', start: '?', tax: '8 percent' } },
  ],
  rules: ['1901: one person who has a business. 1902: employees. 1903: corporations', 'No date, no number: mark it, and we ask'],
  after: 'Two question marks, exactly where they belong. "Soon" is not a date. I have asked her, she looked at me as if I had asked for her weight.',
};

const fixer: StoryJob = {
  kind: 'story',
  id: 'biz-fixer',
  title: 'The man with the nice shirt',
  who: 'gigi',
  brief: 'I have to go to window 9 quickly. You stay here in the line and hold the number. And if somebody with a nice shirt talks to you, think of me.',
  minutes: 8,
  learn: 'biz-fix',
  start: 'a',
  nodes: {
    a: {
      clock: 'City hall, 9:40 AM',
      text: 'Number 112. They are at 58. A man in a very nice shirt sits down next to you. "First permit? I can do that by noon. 5,000, and you do not even have to get up."',
      options: [
        { say: 'No, thank you. I am waiting. Which window are you from?', to: 'b', good: 1, why: 'Friendly, and with one question you find out that he has no window.' },
        { say: '5,000? Can you do it for 3,000?', to: 'c', good: 0.1, why: 'You are already negotiating about a crime.' },
        { say: 'Take my papers, I will pay at noon', to: 'c', good: 0, why: 'Your ID, your certificate, your signature. In the bag of somebody without a name.' },
      ],
    },
    c: {
      text: 'He is already reaching for your folder. "Very clever. Cash only, no receipt, then it goes faster." Behind him you see Gigi coming back. She is walking very slowly.',
      options: [
        { say: 'Take the folder back. "Without a receipt I do not pay anything"', to: 'b', good: 0.9, why: 'Late, but in time.' },
        { say: 'Give it to him quickly, before Gigi is here', to: 'd', good: 0, why: 'If you want to hide it from Gigi, you know already that it is wrong.' },
        { say: 'Ask him to come back in five minutes', to: 'd', good: 0.2, why: 'He will. They always come back.' },
      ],
    },
    b: {
      text: 'He shrugs. "As you like. Number 112 will be called at four, and then they will send you home, because the sketch is missing." The sketch of the place! It is really missing.',
      options: [
        { say: 'Look at the list on the wall, draw the sketch now, and ask at the information desk', to: 'd', good: 1, why: 'The list with all papers and fees has to hang there. A sketch is four lines and an arrow.' },
        { say: 'He is right. Go after him', to: 'd', good: 0, why: 'He knows what is missing because the same thing is always missing.' },
        { say: 'Go home and come back tomorrow', to: 'd', good: 0.3, why: 'Then you have number 140 tomorrow. You have a pen, don\'t you?' },
      ],
    },
    d: {
      clock: '2:15 PM',
      text: 'Number 112. The woman at the window counts your papers. "All here. 2,860, you pay at window 5." Then she says quietly: "Did somebody talk to you out there? We are collecting descriptions."',
      options: [
        { say: 'Describe him, and pay at window 5, with a receipt', good: 1, why: 'Fixers are against the law, and the ones who help them too. Somebody has to say it.' },
        { say: 'No, nobody', good: 0.2, why: 'Tomorrow he sits next to somebody who has no Gigi.' },
        { say: 'Leave 200 pesos on the counter for her help', good: 0, why: 'Now YOU are the man with the nice shirt.' },
      ],
    },
  },
  after: 'A nice shirt, a folder, no window. I have known him for eleven years. His cousin once sold a permit with the wrong mayor on it.',
};

const taxpick: CountJob = {
  kind: 'count',
  id: 'biz-taxpick',
  title: 'Which door?',
  who: 'gigi',
  brief: 'On the form you ticked "normal rates". Now show me that it was not luck. Here is your plan for a whole year. Calculate both doors.',
  minutes: 9,
  level: 2,
  learn: 'biz-tax',
  paper: { look: 'note', head: 'A year of Tala Turon', rows: [['Sold', '24,000 pieces at 20 pesos'], ['Costs of the pieces', '216,000'], ['Place, phone, permits', '66,000']], table: { head: ['Door', 'How'], rows: [['8 percent', 'of the sales above 250,000'], ['Normal', '0 on the first 250,000 of PROFIT, plus 3 percent of all sales']] } },
  asks: [
    { q: 'What are the sales of the year?', is: 480000, unit: 'pesos', hint: 'Pieces times price.', why: '24,000 x 20 = 480,000' },
    { q: 'Door one: 8 percent. How much tax?', is: 18400, off: 1, unit: 'pesos', hint: 'First take away 250,000, then 8 percent.', why: '230,000 x 8 percent = 18,400' },
    { q: 'And what is the profit?', is: 198000, unit: 'pesos', hint: 'Sales minus both kinds of costs.', why: '480,000 - 216,000 - 66,000 = 198,000. That is below 250,000, so no income tax' },
    { q: 'Door two: how much is it altogether?', is: 14400, off: 1, unit: 'pesos', hint: 'No income tax. Only 3 percent of all sales.', why: '480,000 x 3 percent = 14,400' },
    { q: 'How much does the right door save you?', is: 4000, off: 2, unit: 'pesos', hint: 'The difference between both.', why: '18,400 - 14,400 = 4,000. That is a new pan' },
  ],
  after: '4,000 pesos for ten minutes of pencil. And with a BMBE certificate it could become even less. Ask me about that, I am not finished with you.',
};

/* -------------------------------------------------- Wednesday: open! */

const tag: HuntJob = {
  kind: 'hunt',
  id: 'biz-tag',
  title: 'The sign that Buboy has painted',
  who: 'gigi',
  brief: 'Buboy got up at five and painted your sign. It is beautiful. It is also illegal, in four places. Tap them before somebody from the DTI walks past.',
  minutes: 5,
  learn: 'biz-food',
  ask: 'Four lines have to go. Tap them.',
  lines: [
    'TALA TURON, hot from the pan',
    'Turon with langka 20',
    'Special of the day: ask us for the price',
    'Tourists 40',
    'We take cash and e-wallets',
    'No return, no exchange',
    'Contains wheat. Fried in vegetable oil',
    'Heals high blood pressure and broken hearts',
    'Open from 10 to 5, except Sundays',
  ],
  wrong: [
    { at: 2, why: 'Every price has to be visible. "Ask us" is not a price.' },
    { at: 3, why: 'The same price for everybody. Also for people with a big camera.' },
    { at: 5, why: 'Whoever gets something bad has a right to a new one or to his money. No sign can take that away.' },
    { at: 7, why: 'If it heals, it is medicine, and then it needs the FDA. And hearts are not even proven.' },
  ],
  after: 'Buboy is a little sad about the broken hearts. I have told him that he may put it on his T-shirt.',
};

const week1: ShopJob = {
  kind: 'shop',
  id: 'biz-week1',
  title: 'The first real week',
  who: 'charing',
  brief: 'With a permit, with a name, with a sign. Now it counts. The place costs 150 a day, phone and papers 70 more. Five days. In the morning you may buy one thing or another that helps you, but calculate first: does it bring in more than it costs, in the days that are left?',
  minutes: 18,
  level: 2,
  learn: 'biz-even',
  goods: ['turon', 'turon'],
  cost: 9,
  fixed: 220,
  cash: 1500,
  price: [12, 34, 1],
  make: [160, 5],
  crowd: 66,
  usual: 20,
  care: 1.5,
  days: [
    { name: 'Monday', news: 'Opening day. Buboy has told everybody whom he knows. He knows everybody.', rush: 1.2 },
    { name: 'Tuesday', news: 'Nothing special. A Tuesday, as it stands in the book.', rush: 1 },
    { name: 'Wednesday', news: 'The machine with the chips on the third floor is broken. The technician comes on Friday.', rush: 1.4 },
    { name: 'Thursday', news: 'Signal number one. Half of the building works from home today.', rush: 0.55 },
    { name: 'Friday', news: 'The 31st, payday. And bananas have become more expensive at the market.', rush: 1.8, cost: 11 },
  ],
  extras: [
    { id: 'sign', name: 'A sign with a light', price: 380, lift: 0.18, why: 'People see you from the elevator.' },
    { id: 'chat', name: 'Orders by group chat', price: 90, lift: 0.1, why: 'The third floor orders together, and one of them comes down.' },
    { id: 'parrot', name: 'A parrot that says "turon"', price: 1200, lift: 0.2, why: 'Everybody loves it. But it also has to earn 1,200 pesos first.' },
  ],
  after: 'A week with a permit, and more in the box than on Monday. Take a photo of it. The box, not the parrot.',
};

const angry: CallJob = {
  kind: 'call',
  id: 'biz-angry',
  title: 'Twenty for the meeting, eighteen came',
  who: 'f:Ms. Ferrer',
  channel: 'phone',
  brief: 'Your phone is ringing, and it is Ms. Ferrer from the clinic next door. She ordered twenty for a meeting. You remember that you had counted them. Twice? Or only once?',
  minutes: 8,
  learn: 'biz-serve',
  mood: 34,
  hello: 'Is that Tala Turon? I ordered twenty! Eighteen came, half an hour late, and they were cold. The chief doctor had nothing. NOTHING. He watched the others eat.',
  openings: [
    ['Tala Turon, this is Alex. Oh no. I am sorry, Ms. Ferrer. Tell me what happened, I will put it right.', 1, 'Your name, an honest sorry, and she may talk.'],
    ['That cannot be, I counted them.', 0.1, 'Now it is about who is right. She is, by the way.'],
    ['Then somebody took two.', 0.1, 'You have just called her doctors thieves.'],
  ],
  asks: [
    { q: 'How many people have not got one?', a: 'Two. The chief doctor and the new nurse. It is her FIRST DAY.', need: true, mood: 4 },
    { q: 'Until when does the meeting last?', a: 'Until four. They have a break in twenty minutes.', need: true, mood: 6 },
    { q: 'How did you pay for them?', a: 'By e-wallet, 400 pesos. In advance!', need: true },
    { q: 'Which door did the delivery come to?', a: 'To the emergency entrance. He waited there for a quarter of an hour. We are on the second floor!', mood: 4 },
    { q: 'Do you have a photo of the box?', a: 'Of an empty box? Are you serious?', mood: -14, no: 'She does not want to prove it. She wants turon.' },
    { q: 'Could he not simply eat half of somebody else\'s?', a: 'The CHIEF doctor?', mood: -18, no: 'You did not really say that.' },
  ],
  account: [{ name: 'Order 41', rows: [['For', 'Klinika Mabuti, Ms. Ferrer'], ['What', '20 turon, warm, 2:30 PM'], ['Where', '"Clinic", more does not stand there'], ['Paid', '400 pesos, e-wallet']] }],
  say: [
    ['And on the first day of the new nurse, too. That is really unpleasant for you.', 8, 'You have listened'],
    ['We are still very new, please be patient with us.', -6, 'That is your problem, not hers'],
    ['Cold ones taste good as well.', -14, 'She has tasted them'],
  ],
  fixes: [
    { do: 'Bring five fresh ones up to the second floor in fifteen minutes, and send back the money for the two missing ones', ok: true, says: 'In fifteen minutes? To the second floor? ... All right. The chief doctor likes them with much langka.', why: 'In time for the break, warm, right door, and the money is honest. It costs you 85 pesos, and you keep a clinic.' },
    { do: 'Send back 40 pesos for the two missing ones', says: 'Forty pesos. And what do I tell him?', why: 'Correct down to the last centavo. And she never orders again.' },
    { do: 'Offer her a discount for the next order', says: 'Which next order?', why: 'She needs something for today.' },
    { do: 'Tell her that the driver is to blame', says: 'I did not order from the driver.', why: 'She only knows one name, and it is yours.' },
  ],
  close: [
    ['Five fresh ones, second floor, at 3:20, and 40 pesos come back to you now. I will call you tomorrow and ask if everything was all right.', 1, 'What, where, when. And tomorrow you really call.'],
    ['Okay, bye.', 0.2, 'She does not know what is coming now.'],
    ['Please do not write a bad review.', 0, 'She had not even thought of it.'],
  ],
  code: ['Complaint', 'New order', 'Question about the price'],
  notes: [
    ['Two pieces missing, late and cold', true],
    ['Went to the emergency entrance: always ask for the floor', true],
    ['Five new ones at 3:20, 40 pesos back', true],
    ['The nurse has a nice name', false],
    ['The chief doctor is hungry', false],
  ],
  after: 'They have just ordered forty for Friday. With floor and room number. The new nurse wrote it, with a little heart.',
};

const till: SheetJob = {
  kind: 'sheet',
  id: 'biz-till',
  title: 'Does the box agree?',
  who: 'cely',
  brief: 'Charing sends me her students since 1994. So. In the evening there has to be a certain amount in the box. If there is something else in it, somebody has made a mistake, or somebody has been hungry. Show me your week.',
  minutes: 12,
  level: 2,
  learn: 'biz-pocket',
  name: 'Cash box, week 1',
  cols: ['Day', 'In the morning', 'Cash sales', 'Paid out', 'Should be', 'Counted', 'Difference'],
  rows: [
    ['Mon', 500, 1180, 240, '', 1440],
    ['Tue', 500, 940, 0, '', 1440],
    ['Wed', 500, 1360, 310, '', 1470],
    ['Thu', 500, 520, 0, '', 1020],
    ['Fri', 500, 1800, 95, '', 2205],
  ],
  money: 'BCDEFG',
  tools: ['fill'],
  goals: [
    { text: 'E2: what should be in the box on Monday evening?', hint: 'Morning plus sales minus what you paid out: =B2+C2-D2', done: (s) => near(s, 'E2', 1440) && isFormula(s, 'E2'), solve: [['set', 'E2', '=B2+C2-D2']] },
    { text: 'Copy it down to Friday', hint: 'Copy E2 down to E6.', done: (s) => near(s, 'E4', 1550) && near(s, 'E6', 2205) && isFormula(s, 'E6'), solve: [['fill', 'E2', 'E6']] },
    { text: 'G2: counted minus should be, down to Friday', hint: '=F2-E2, then copy it down.', done: (s) => near(s, 'G4', -80) && near(s, 'G6', 0) && isFormula(s, 'G4') && isFormula(s, 'G6'), solve: [['set', 'G2', '=F2-E2'], ['fill', 'G2', 'G6']] },
    { text: 'C8: all cash sales of the week', hint: '=SUM(C2:C6)', done: (s) => near(s, 'C8', 5800) && isFormula(s, 'C8'), solve: [['set', 'C8', '=SUM(C2:C6)']] },
    { text: 'G8: how much is missing in the whole week?', hint: '=SUM(G2:G6)', done: (s) => near(s, 'G8', -80) && isFormula(s, 'G8'), solve: [['set', 'G8', '=SUM(G2:G6)']] },
  ],
  after: 'Eighty pesos on Wednesday. Think. ... The four turon for the clinic lady? No? Buboy had a "business lunch"? Write it down as an expense. A hole with a name is not a hole any more.',
};

const post: WriteJob = {
  kind: 'write',
  id: 'biz-post',
  title: 'Four lines for the neighbourhood',
  who: 'buboy',
  brief: 'I have made a page for us! 61 followers, 40 of them are my cousins. Now we need a post for tomorrow. I had written "HISTORY WILL BE MADE". Nanay says that you should do it.',
  minutes: 6,
  learn: 'biz-photo',
  medium: 'post',
  to: 'Everybody within ten minutes',
  slots: [
    { ask: 'The photo', options: [['One turon, broken open, in your hand, steam above it, by the window', 1, 'You can nearly smell it'], ['The cart, from far away, with Buboy waving', 0.3, 'What are they selling? Buboys?'], ['A photo of turon from a cookbook that you found on the internet', 0, 'Not yours, and not what they will get']] },
    { ask: 'The first line', options: [['Hot turon with langka, 20 pesos.', 1, 'What and how much, in one breath'], ['HISTORY WILL BE MADE!!!', 0, 'By a banana?'], ['Good morning, dear friends of good taste!', 0.2, 'Nice. And what is it about?']] },
    { ask: 'Where and when', options: [['Tomorrow from 10 to 5, at the gate of the Halo-Halo Center, next to the jeepney stop.', 1, 'Somebody who has never been there will find you'], ['You know where to find us!', 0.1, 'The 40 cousins do'], ['At the gate.', 0.4, 'Which gate? This city has thousands']] },
    { ask: 'What should they do now?', options: [['For your whole team? Write us the number by 1 PM, and we bring it up at three.', 1, 'One clear step, and it brings the big orders'], ['Like, share, follow, comment, tag three friends!', 0.2, 'Five wishes. People do none of them'], ['(leave it out)', 0.3, 'Then they scroll on']] },
  ],
  after: '14 orders! And only two of them are from cousins! I take back the thing with history. No, I do not. History HAS been made!',
};

/* -------------------------------- Thursday: money comes, money goes */

const flow: CountJob = {
  kind: 'count',
  id: 'biz-flow',
  title: 'Four weeks ahead',
  who: 'cely',
  brief: 'On paper you earn money every week. Very nice. But can you also pay on every Friday? Take the notebook and walk through the next four weeks. I will wait. I have a crossword.',
  minutes: 9,
  level: 2,
  learn: 'biz-cash',
  paper: { look: 'note', head: 'The next four weeks', sub: 'In the box today: 3,200', table: { head: ['Week', 'Comes in', 'Goes out', 'Because of'], rows: [['1', '7,400', '5,900', 'bananas, place'], ['2', '7,100', '9,300', 'wrappers for three months'], ['3', '6,800', '10,500', 'permit, extinguisher, gas'], ['4', '14,900', '6,100', 'the clinic pays its bill']] } },
  asks: [
    { q: 'How much is in the box after week 1?', is: 4700, unit: 'pesos', hint: '3,200 plus what comes in minus what goes out.', why: '3,200 + 7,400 - 5,900 = 4,700' },
    { q: 'And after week 2?', is: 2500, unit: 'pesos', hint: 'Go on with your result.', why: '4,700 + 7,100 - 9,300 = 2,500' },
    { q: 'And after week 3? If it is below zero, type the minus', is: -1200, unit: 'pesos', hint: '2,500 plus 6,800 minus 10,500.', why: '2,500 + 6,800 - 10,500 = -1,200. That is the Friday on which you cannot pay' },
    { q: 'You buy wrappers for one month instead of three. That saves 2,400 in week 2. How much is there after week 3 now?', is: 1200, unit: 'pesos', hint: 'The 2,400 stay in the box.', why: '-1,200 + 2,400 = 1,200. No loan, no begging. Only a smaller parcel' },
  ],
  after: 'So. Week three would have caught you with your trousers down. Now it only gets a polite greeting. By the way: 7 letters, "money that you see coming"?',
};

const suppliers: CallJob = {
  kind: 'call',
  id: 'biz-suppliers',
  title: 'Tea with Mrs. Go',
  who: 'f:Mrs. Go',
  channel: 'desk',
  brief: 'Go and see the banana lady. She takes 4.50 a piece from you. A man with a truck wants 3.00, and you know what I think of men with trucks. See if she can do something. And take her a turon.',
  minutes: 8,
  learn: 'biz-supply',
  mood: 58,
  hello: 'Ah, the new one from Charing\'s cart. Sit down. Mind the crate. So, what is wrong with my bananas?',
  openings: [
    ['Nothing at all, Mrs. Go. Here, that is what I make out of them. I would like to talk about how we do it in the long run.', 1, 'Praise, a present, and she knows what it is about.'],
    ['They are too expensive.', 0.1, 'She has been here for 31 years. You since Monday.'],
    ['Somebody else sells them for 3 pesos.', 0.2, 'And she says: "Then go to him."'],
  ],
  asks: [
    { q: 'What would make it easier for you?', a: 'If I knew on Sunday how many you need. I drive at three in the morning, dear. If I guess, I guess expensively.', need: true, mood: 8 },
    { q: 'From which amount on does it get cheaper?', a: 'From 200 a week, for sure, every week. Then 4 pesos. Not because of your blue eyes, because of the crate.', need: true, mood: 4 },
    { q: 'What happens with the brown ones?', a: 'Three of a hundred are always brown. If it is more, you bring them back. I have a pig.', need: true, mood: 4 },
    { q: 'When do you want your money?', a: 'On Saturdays, in cash, all at once. I do not like little papers.', mood: 6 },
    { q: 'What do you earn on one banana?', a: 'And what do you earn on one turon?', mood: -12, no: 'That is nobody\'s business. Hers as little as yours.' },
    { q: 'Do you also have grapes?', a: 'Do I look like grapes?', mood: -4, no: 'She has not got any.' },
  ],
  account: [{ name: 'What you need', rows: [['Pieces a week', 'about 480 turon'], ['Bananas a week', '240, half a one for each'], ['Price now', '4.50 each']] }],
  say: [
    ['Nanay Charing told me about the boat, in 2009.', 9, 'She smiles. It was a very small boat'],
    ['I have to look at my costs, of course.', -2, 'She has, too. She waits'],
    ['You could sell a lot more if you had a website.', -10, 'She sells everything by six in the morning'],
  ],
  fixes: [
    { do: 'Every Sunday a message with the number, at least 200 for sure, paid on Saturday, for 4 pesos', ok: true, says: 'For sure? Every week? Then 4 pesos. And do not send me any emojis.', why: 'She gets certainty, you get half a peso on 240 bananas. 120 pesos a week, and she still likes you.' },
    { do: 'Buy 1,000 at once for 3.50', says: 'And where do you want to put them?', why: 'In a week you would have 700 brown bananas and a very happy pig.' },
    { do: 'Threaten to go to the man with the truck', says: 'Say hello to him. He still owes me a crate.', why: 'With a third of them bad, he is not even cheaper.' },
    { do: 'Leave everything as it is', says: 'Fine. Then drink your tea.', why: 'Also possible. But you came here for something.' },
  ],
  close: [
    ['So: a message on Sundays, 200 at least, 4 pesos, cash on Saturdays, brown ones come back. I will write it down for both of us.', 1, 'Five points, both of them have heard it, and it is on paper.'],
    ['Super, thank you, bye!', 0.3, 'Did you agree on Saturday or on Sunday?'],
    ['We will see how it goes.', 0.2, 'Then nothing has been agreed on.'],
  ],
  code: ['Agreement', 'Complaint', 'Order'],
  notes: [
    ['Number by Sunday, at least 200 a week', true],
    ['4 pesos each, paid in cash on Saturdays', true],
    ['More than 3 of 100 brown: bring them back', true],
    ['She has a pig', false],
    ['The crate wobbles', false],
  ],
  after: '4 pesos! She gave ME 4 pesos only after eleven years. It was the turon, wasn\'t it?',
};

const borrow: StoryJob = {
  kind: 'story',
  id: 'biz-borrow',
  title: 'He comes on a motorcycle',
  who: 'charing',
  brief: 'Your pan has a hole, I have seen it. A new one with a stove costs 5,000. And now somebody is standing at your cart who has seen it as well. He always sees it. Listen to him, but keep your hands in your pockets.',
  minutes: 8,
  level: 2,
  learn: 'biz-loan',
  start: 'a',
  nodes: {
    a: {
      clock: 'At the gate, 4 PM',
      text: '"5,000? No problem. No papers, no questions, here it is. You give me 150 a day, for 40 days. Easy, isn\'t it?" He is already counting.',
      options: [
        { say: 'Take out the calculator first: 150 times 40', to: 'b', good: 1, why: '6,000 pesos. For 5,000, for forty days. That is why it is called 5-6.' },
        { say: '150 a day, I can manage that', to: 'c', good: 0.1, why: 'That is how he sells it: a small number, every day.' },
        { say: 'Send him away without a word', to: 'b', good: 0.7, why: 'Not wrong. But the hole in the pan is still there.' },
      ],
    },
    c: {
      text: 'He puts the money on your counter. "Only sign here." There is a sheet of paper with nothing on it except a line at the bottom.',
      options: [
        { say: 'Push the money back. "I do not sign anything empty"', to: 'b', good: 0.9, why: 'Just in time.' },
        { say: 'Sign it, the pan cannot wait', to: 'd', good: 0, why: '1,000 pesos for forty days, and he may write above your name whatever he likes.' },
        { say: 'Ask if 130 a day is also possible', to: 'b', good: 0.3, why: 'For 47 days, he says. Calculate: 6,110.' },
      ],
    },
    b: {
      text: 'He shrugs and gives you his card. It has a picture of an eagle on it. The hole is still there. The box has 1,900 pesos in it. What now?',
      options: [
        { say: 'Get a used pan for 900 now, and save for the new one: 100 a day', to: 'd', good: 1, why: 'Tomorrow you are frying again, and in 50 days you buy the good one with your own money.' },
        { say: 'Ask the cooperative and SB Corp what a small loan costs', to: 'd', good: 0.9, why: 'About 1 or 2 percent a month instead of 20. It only takes longer than a motorcycle.' },
        { say: 'Stay closed until there is money for a new one', to: 'd', good: 0, why: 'With 220 pesos of costs every day, and nothing coming in.' },
      ],
    },
    d: {
      clock: 'In the evening',
      text: 'Nanay Charing sits down next to you. "In 1983 I took it. For three months I fried only for the motorcycle. What do you tell the fish ball man? He wants to borrow from him tomorrow."',
      options: [
        { say: 'Show him the calculation, and offer to go to the cooperative with him', good: 1, why: 'Nobody goes to 5-6 because he is stupid. He goes because nobody else came.' },
        { say: 'Nothing, that is his business', good: 0.2, why: 'It is. But you know something that he does not know.' },
        { say: 'Lend him 5,000 yourself, for 5,500', good: 0, why: 'Alex. You are standing there with a motorcycle helmet in your hand.' },
      ],
    },
  },
  after: 'We went together, the fish ball man, you and I. Three of us at the counter of the cooperative. The lady asked if we were a band.',
};

const bigorder: WriteJob = {
  kind: 'write',
  id: 'biz-bigorder',
  title: 'Three hundred for Saturday',
  who: 'charing',
  brief: 'A bride! 300 turon, Saturday, 3 PM, San Roque hall. She wrote: "Is that possible, and how much?" Do not shout "yes". Write her an offer in which she finds everything, and in which nobody can surprise you.',
  minutes: 8,
  level: 2,
  learn: 'biz-deal',
  medium: 'mail',
  to: 'Ms. Ramos, the bride',
  subject: 'Your order: 300 turon on Saturday, 20 June',
  slots: [
    { ask: 'The beginning', options: [['Dear Ms. Ramos, congratulations! Yes, 300 warm turon for your wedding are possible. This is my offer, valid until 10 June.', 1, 'Joy, a yes, and a date until which it is valid'], ['Dear Sir or Madam, with reference to your esteemed inquiry', 0.1, 'She is getting married. She is not suing you'], ['Yes!!! Of course!!!', 0.2, 'To what exactly?']] },
    { ask: 'What does she get?', options: [['300 turon with langka, warm, in 30 boxes of 10, on Saturday, 20 June, 3 PM, San Roque hall, side entrance.', 1, 'What, how much, how packed, when, where. Even the door'], ['300 turon on Saturday.', 0.4, 'Warm? Packed? At which time?'], ['Enough for everybody.', 0, 'For everybody she knows?']] },
    { ask: 'What does it cost?', options: [['300 x 20 pesos = 6,000, delivery 400, together 6,400 pesos.', 1, 'She can check it, and nothing is added later'], ['About 6,000, we will see.', 0, 'You will see. On Saturday, in front of the priest'], ['6,400 pesos.', 0.5, 'Right. But she does not see for what']] },
    { ask: 'How does she pay?', options: [['Half of it now, 3,200 pesos, so that I can buy the ingredients. The other half when I deliver.', 1, 'You do not pay for the wedding, and she knows why'], ['Whenever it suits you.', 0, 'After the honeymoon. Of the second child'], ['All of it in advance.', 0.4, 'Many people do not dare to do that with somebody they do not know']] },
    { ask: 'If something comes up', options: [['You can cancel free of charge until 15 June. After that I keep the deposit, because the bananas have been bought.', 1, 'Fair, clear, and with a reason'], ['Cancellation is not possible.', 0.2, 'Life happens. Even to brides'], ['(leave it out)', 0.2, 'And if she calls on Friday evening?']] },
  ],
  after: 'She has paid the deposit after four minutes. And she wrote: "Finally somebody who answers all questions before I ask them." You should have seen what the cake man wrote to her.',
};

const market: CountJob = {
  kind: 'count',
  id: 'biz-market',
  title: 'What is left of 250 pesos?',
  who: 'buboy',
  brief: 'We have to go on the internet! Banana chips, in bags, for the whole country! 250 pesos for three bags. 250! For EACH order! Cely says I should calculate first. Could you do it? I am too excited.',
  minutes: 8,
  learn: 'biz-fees',
  paper: { look: 'screen', head: 'Seller center, fees', sub: 'Example of a marketplace. Real fees change often', rows: [['Price', '250'], ['Commission', '10 % of the price'], ['Fixed fee', '5 for each order'], ['Three bags of chips', '100'], ['Box and tape', '18']], foot: 'Campaign "Mega Sale": 20 % off, paid by the seller' },
  asks: [
    { q: 'What does the marketplace keep of one order?', is: 30, off: 0.05, unit: 'pesos', hint: '10 percent of 250, plus the fixed fee.', why: '25 + 5 = 30' },
    { q: 'What is left for you in the end?', is: 102, off: 0.05, unit: 'pesos', hint: '250 minus fees minus chips minus box.', why: '250 - 30 - 100 - 18 = 102' },
    { q: 'Mega Sale: 20 percent off. What does the customer pay then?', is: 200, off: 0.05, unit: 'pesos', hint: '20 percent of 250 is 50.', why: '250 - 50 = 200' },
    { q: 'And what is left for you in the sale?', is: 57, off: 0.05, unit: 'pesos', hint: 'Fees of the new price, then chips and box.', why: '200 - 20 - 5 - 100 - 18 = 57' },
    { q: 'How many orders do you need in the sale for 1,020 pesos, the same as with 10 normal ones? Round up', is: 18, unit: 'orders', hint: '1,020 divided by 57.', why: '1,020 / 57 = 17.9, so 18. Nearly twice the work' },
  ],
  after: 'So a sale is only good if nearly twice as many people come? ... That stands NOWHERE on the banner!',
};

/* ------------------------------------------------ Friday: payday */

const helper: HuntJob = {
  kind: 'hunt',
  id: 'biz-helper',
  title: 'A contract for Junjun',
  who: 'gigi',
  brief: 'On Saturday you have a wedding, and only two hands. Junjun from next door helps you from now on, five days a week. Buboy has written the contract. I was brave and read it. Four lines cannot stay like that.',
  minutes: 6,
  level: 2,
  learn: 'biz-hire',
  ask: 'Four lines are against the law, or will be trouble. Tap them.',
  source: { look: 'note', head: 'Metro Manila, December 2026', rows: [['Minimum wage', '755 pesos a day'], ['A normal day', '8 hours, more is overtime'], ['From day one', 'SSS, PhilHealth, Pag-IBIG'], ['By 24 December', '13th month']] },
  lines: [
    'Junjun begins on 3 August as a helper at the stand.',
    'He works from Monday to Friday, 9 AM to 6 PM, with one hour for lunch.',
    'He gets 600 pesos a day, and as many turon as he can eat.',
    'The wage is paid every Saturday, with a slip.',
    'SSS, PhilHealth and Pag-IBIG begin after six months, if he is good.',
    'If there is much to do, he stays longer, without extra pay.',
    'In December he gets a 13th month, if the business is doing well.',
    'If one of us wants to stop, we tell each other 30 days before.',
  ],
  wrong: [
    { at: 2, why: 'Below the minimum of 755, and turon does not count as money. With a BMBE certificate you would be allowed to. Could he live on it?' },
    { at: 4, why: 'From the first day, and you have to report him within 30 days. If he burns himself on day two, it counts.' },
    { at: 5, why: 'More than eight hours a day is overtime, and it is paid with at least 25 percent on top.' },
    { at: 6, why: 'The 13th month is not a present. Whoever has worked for at least one month in the year gets his share.' },
  ],
  after: 'Junjun has read it, all of it. Then he asked if the line with the turon can stay in as an extra. It can.',
};

const payday: ShopJob = {
  kind: 'shop',
  id: 'biz-payday',
  title: 'Payday Friday',
  who: 'charing',
  brief: 'The 15th. Today they all have money, and by Tuesday it is gone again. Four days that have nothing to do with each other. If you make the same on each day, you lose. I will not help you any more. I will only sit there and look.',
  minutes: 18,
  level: 3,
  learn: 'biz-year',
  goods: ['turon', 'turon'],
  cost: 9,
  fixed: 220,
  cash: 1800,
  price: [12, 36, 1],
  make: [240, 10],
  crowd: 72,
  usual: 20,
  care: 1.35,
  days: [
    { name: 'Friday', news: 'Payday. From four o\'clock on there is a line at the bank machine, up to the corner.', rush: 2 },
    { name: 'Saturday', news: 'Basketball final in the yard. Two barangays, one ball, no other stand for miles.', rush: 2.3 },
    { name: 'Sunday', news: 'Everybody sleeps in. After church a few come by, in their good shirts.', rush: 0.7 },
    { name: 'Monday', news: 'A stand with fried chicken skin is opening across the street. First day, half price.', rush: 0.6 },
  ],
  extras: [
    { id: 'pan', name: 'Rent a second pan until Monday', price: 260, lift: 0.22, why: 'Fewer people walk away because the line is too long.' },
    { id: 'shirt', name: 'T-shirts with a star for you and Junjun', price: 900, lift: 0.06, why: 'Pretty. In four days they do not pay for themselves.' },
  ],
  after: 'So. That was a weekend. In 1979 I had 41 pesos after mine, and I thought I was the queen of Manila.',
};

const pitch: CallJob = {
  kind: 'call',
  id: 'biz-pitchjob',
  title: 'Eighteen floors up',
  who: 'f:Ms. Villamor',
  channel: 'desk',
  brief: 'Ms. Villamor from the tower next door has given you two weeks in her lobby. They are over today. 900 people work there. She has ten minutes, and she likes numbers. Take your notebook. And iron the apron!',
  minutes: 9,
  level: 2,
  learn: 'biz-pitch',
  mood: 52,
  hello: 'So, the two weeks. My people talk about nothing else, and my cleaner talks about oil. I have to decide today. Why should I leave you down there?',
  openings: [
    ['Thank you for the two weeks. I have brought you three numbers, and a suggestion for the oil. May I?', 1, 'Short, prepared, and you begin with what annoys her.'],
    ['Because everybody loves turon!', 0.2, 'She has just said that herself. She wants a reason.'],
    ['Please, I need this place!', 0.1, 'That is your problem. She is thinking about hers.'],
  ],
  asks: [
    { q: 'What was the most important thing for you in these two weeks?', a: 'That they are back at their desks after ten minutes. The mall takes forty. My boss has a stopwatch.', need: true, mood: 6 },
    { q: 'What exactly did the cleaner say?', a: 'Drops of oil next to the plant. Every day at half past four. It is a very expensive plant.', need: true, mood: 6 },
    { q: 'What would you need, so that you can say yes?', a: 'Something in writing. Permit, insurance, and who cleans. And a price for the place, I cannot give it away for free.', need: true, mood: 4 },
    { q: 'On which days are most of your people here?', a: 'Tuesday to Thursday. On Fridays you can hear the air conditioning.', mood: 4 },
    { q: 'How much does the tower earn with its lobby?', a: 'Why do you want to know that?', mood: -10, no: 'It is none of your business, and you do not need it.' },
    { q: 'Can I also have the wall for a big sign?', a: 'One thing after the other, please.', mood: -8, no: 'Too early. You do not even have the place yet.' },
  ],
  account: [{ name: 'Your notebook', rows: [['Sold in ten days', '1,140 pieces, 114 a day'], ['Came more than once', '6 of 10 customers'], ['In line, on average', '3 minutes'], ['Left on each piece', '11 pesos']] }],
  say: [
    ['114 people a day, each of them back after ten minutes instead of forty. That is up to 57 hours of work, every day.', 9, 'Your number, her problem. She writes it down'],
    ['The plant looked sick before.', -12, 'Perhaps. Do not say it'],
    ['I work really hard, you know.', -4, 'She believes you. It does not help her'],
  ],
  fixes: [
    { do: 'Tuesday to Thursday, 2 to 4 PM, for 200 pesos a day, with a mat under the cart, you clean, papers and insurance tomorrow, both sides can stop within a month', ok: true, says: 'Tuesday to Thursday. With a mat. And I can stop it if something goes wrong. ... That sounds as if you have done this before.', why: 'All of her points, a price that you can pay, and a way out for both. At 114 pieces a day the 200 pesos are earned after 19.' },
    { do: 'Every day, all day, for one peso', says: 'And what do I write to my boss?', why: 'She needs something that she can defend.' },
    { do: 'Offer her 10 free turon a day for her personally', says: 'Are you trying to bribe me with bananas?', why: 'Yes. That is what it looks like.' },
    { do: 'Sign for three years right away', says: 'Three years? You have been here for ten days.', why: 'Too big a step. For you as well.' },
  ],
  close: [
    ['Tomorrow by ten you have one page from me: days, price, mat, permit, insurance. If you agree, I will come on Tuesday at two.', 1, 'You write it, she only has to nod.'],
    ['So is that a yes?', 0.3, 'Nearly. Do not push, write.'],
    ['Cool, see you!', 0.1, 'When? With what?'],
  ],
  code: ['New customer', 'Complaint', 'Order'],
  notes: [
    ['Tuesday to Thursday, 2 to 4 PM, 200 pesos a day', true],
    ['Mat under the cart, we clean, away from the plant', true],
    ['One page by tomorrow, 10 AM: permit, insurance, price', true],
    ['Her boss has a stopwatch', false],
    ['Nice carpet', false],
  ],
  after: 'She has signed! 900 people! In 1991 I rode up in an elevator with a man from the bank, did I ever tell you? ... Oh. In lesson two. And in lesson five.',
};

const month: ChainJob = {
  kind: 'chain',
  id: 'biz-month',
  title: 'The end of the month',
  who: 'charing',
  brief: 'Turn the sign around, "Closed". Sit down. A business is not what you sell. It is what is left in the evening, and what you do with it. Three things, then I will tell you something.',
  minutes: 22,
  level: 3,
  learn: 'biz-five',
  parts: [
    {
      kind: 'count',
      id: 'biz-month-1',
      title: 'What is really left?',
      who: 'cely',
      brief: 'Your first month, from the notebook. I want to see profit, not feelings.',
      minutes: 8,
      paper: { look: 'note', head: 'July', rows: [['Sold', '2,150 pieces at 20'], ['Costs of the pieces', '19,350'], ['Place, phone, papers', '5,720'], ['Things: pan, sign, mat', '2,430'], ['Thrown away', '1,080']] },
      asks: [
        { q: 'How much came in?', is: 43000, unit: 'pesos', hint: '2,150 times 20.', why: '2,150 x 20 = 43,000' },
        { q: 'How much went out, everything together?', is: 28580, unit: 'pesos', hint: 'Four numbers.', why: '19,350 + 5,720 + 2,430 + 1,080 = 28,580' },
        { q: 'So what is left?', is: 14420, unit: 'pesos', hint: 'In minus out.', why: '43,000 - 28,580 = 14,420' },
        { q: '3 percent of the sales go into the box "Not mine". How much is that?', is: 1290, unit: 'pesos', hint: '43,000 x 3 percent.', why: '1,290 for the percentage tax. It was never yours' },
      ],
    },
    {
      kind: 'board',
      id: 'biz-month-2',
      title: 'Where does it go?',
      who: 'charing',
      brief: '13,130 are left after the tax box. Sort the wishes: what belongs to the business, what is yours, and what waits?',
      minutes: 6,
      rules: ['Business: without it you sell less next month', 'You: a fixed wage, like everybody', 'Waits: nice, but nothing happens without it'],
      cols: [{ id: 'new', name: 'Wishes' }, { id: 'biz', name: 'For the business' }, { id: 'me', name: 'For you' }, { id: 'wait', name: 'Waits' }],
      cards: [
        { id: 'air', text: 'Put 2,000 into the reserve', col: 'new', why: 'One rainy week, and you need it.' },
        { id: 'pan', text: 'New wrappers and oil for August', col: 'new', why: 'Without them there is no August.' },
        { id: 'pay', text: 'A wage for yourself, 6,000', col: 'new', why: 'If you never pay yourself, it is a hobby with a permit.' },
        { id: 'shoes', text: 'Shoes for your little brother', col: 'new', why: 'Lovely. From your wage, not out of the box.' },
        { id: 'neon', text: 'A neon sign with your name', col: 'new', why: 'It lights up, but it does not fry anything.' },
        { id: 'parrot', text: 'The parrot', col: 'new', why: 'No.' },
      ],
      is: { air: 'biz', pan: 'biz', pay: 'me', shoes: 'me', neon: 'wait', parrot: 'wait' },
    },
    {
      kind: 'write',
      id: 'biz-month-3',
      title: 'Three sentences to yourself',
      who: 'charing',
      brief: 'I have 47 of these notebooks. At the end of each month there are three sentences. Now yours.',
      minutes: 5,
      medium: 'note',
      to: 'Me, at the end of August',
      slots: [
        { ask: 'What have I learned?', options: [['When it rains I sell half as many, so I look at the weather at six and make fewer.', 1, 'One fact, one rule. You can use it tomorrow'], ['That everything is difficult.', 0.1, 'It is. And what do you do differently now?'], ['Turon is popular.', 0.3, 'You knew that before']] },
        { ask: 'What will I change?', options: [['From August on I count the customers per hour, to see if the mornings are worth it.', 1, 'One thing, and you will know if it helped'], ['Everything.', 0, 'Then you will never know what it was'], ['I will work even harder.', 0.2, 'You already work twelve hours a day']] },
        { ask: 'When do I stop?', options: [['If I cannot pay myself 6,000 a month by December, I look for something else, without shame.', 1, 'A number and a date, written while your head is clear'], ['Never!', 0.1, 'Forty-one wigs, Alex. Forty-one'], ['I do not want to think about that.', 0.2, 'Nobody does. That is why it is in the notebook']] },
      ],
    },
  ],
  after: 'So. Now I will tell you something. In August 1979 I had 38 pesos left. I wrote: "Perhaps it will work." ... I think yours will, too.',
};

export const HAND = { ideas, listen, turon, firstday, name, way, form, fixer, taxpick, tag, week1, angry, till, post, flow, suppliers, borrow, bigorder, market, helper, payday, pitch, month };
