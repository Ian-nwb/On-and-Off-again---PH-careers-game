import { payout } from '../../work/rigs2';
import { isFormula, near, textAt } from '../../work/sheet';
import type { BoardJob, CalendarJob, CasesJob, ChartJob, CountJob, EncodeJob, HuntJob, InboxJob, JournalJob, MatchJob, PlanJob, SetupJob, SheetJob, StoryJob, WriteJob } from '../../work/types';

const h = (x: number) => x * 60;

/* ------------------------------------------------------- before it begins */

export const canvas: BoardJob = {
  kind: 'board',
  id: 'biz-canvas',
  title: 'The whole business on one page',
  who: 'charing',
  brief: 'Buboy has written your plan. On nine little notes. They were in his trouser pocket when it was washed. Put each of them into the right box, then you have your page.',
  minutes: 7,
  learn: 'biz-page',
  cols: [{ id: 'new', name: 'From the pocket' }, { id: 'who', name: 'For whom' }, { id: 'what', name: 'What they get' }, { id: 'way', name: 'How it gets to them' }, { id: 'in', name: 'What comes in' }, { id: 'out', name: 'What goes out' }],
  cards: [
    { id: 'jepoy', text: 'People with a break of 15 minutes', col: 'new', why: 'A person, not a thing.' },
    { id: 'warm', text: 'Something warm that you can eat with one hand', col: 'new', why: 'That is what they get from you.' },
    { id: 'gate', text: 'The cart at the gate', col: 'new', why: 'That is where they meet it.' },
    { id: 'chat', text: 'Orders by group chat', col: 'new', why: 'Also a way to them.' },
    { id: 'twenty', text: '20 pesos for each piece', col: 'new', why: 'Money that comes in.' },
    { id: 'wedding', text: 'Deposits for big orders', col: 'new', why: 'Money that comes in, and even early.' },
    { id: 'place', text: '150 pesos a day for the place', col: 'new', why: 'You pay it, whether somebody comes or not.' },
    { id: 'saba', text: 'Bananas, wrappers, gas', col: 'new', why: 'The more you make, the more goes out.' },
    { id: 'fast', text: 'Back at the desk after ten minutes', col: 'new', why: 'It sounds like time, and it is what they buy.' },
  ],
  is: { jepoy: 'who', warm: 'what', gate: 'way', chat: 'way', twenty: 'in', wedding: 'in', place: 'out', saba: 'out', fast: 'what' },
  after: 'You see? It fits on one page. My first plan was on a napkin. The napkin is hanging in the lobby now, behind glass.',
};

export const which: BoardJob = {
  kind: 'board',
  id: 'biz-which',
  title: 'Eight people, four doors',
  who: 'gigi',
  brief: 'Today is open day at the Negosyo Center, and I am helping out. Eight people are in the waiting room. Send each of them through the right door. If you send somebody wrong, they come back, and then they are grumpy.',
  minutes: 7,
  learn: 'biz-form',
  rules: ['Sole proprietor: alone, small, simple. You answer with everything you own', 'One Person Corporation: alone, but your house should stay out of it', 'Corporation: several owners with shares', 'Cooperative: at least 15 members who help each other'],
  cols: [{ id: 'new', name: 'Waiting room' }, { id: 'sole', name: 'Sole proprietor, DTI' }, { id: 'opc', name: 'One Person Corporation, SEC' }, { id: 'corp', name: 'Corporation, SEC' }, { id: 'coop', name: 'Cooperative, CDA' }],
  cards: [
    { id: 'cue', text: 'Aling Baby fries banana cue, alone, with one pan', col: 'new', why: 'Small, alone, little risk. DTI is enough.' },
    { id: 'soft', text: 'Paolo programs for banks, alone. If something breaks, it is about millions', col: 'new', why: 'Alone, but with a big risk. The company should owe it, not his house.' },
    { id: 'gym', text: 'Three friends want to open a gym with a loan', col: 'new', why: 'Several owners, shares, debts.' },
    { id: 'farm', text: '22 vegetable farmers want to buy a truck together', col: 'new', why: 'More than 15, and they help each other. That is what it was invented for.' },
    { id: 'tutor', text: 'Joy gives English lessons in her living room', col: 'new', why: 'Alone and simple.' },
    { id: 'invest', text: 'Two sisters have found somebody who puts in 2 million for a share', col: 'new', why: 'You can only give shares if there are some.' },
    { id: 'drive', text: '40 tricycle drivers want to build their own petrol station', col: 'new', why: 'Many members, one goal.' },
    { id: 'fix', text: 'Mang Tino repairs shoes at the market', col: 'new', why: 'One man, one hammer, one certificate.' },
  ],
  is: { cue: 'sole', soft: 'opc', gym: 'corp', farm: 'coop', tutor: 'sole', invest: 'corp', drive: 'coop', fix: 'sole' },
  after: 'Nobody has come back! Mang Tino has repaired my heel while he was waiting. I love this job.',
};

export const startlist: BoardJob = {
  kind: 'board',
  id: 'biz-startlist',
  title: '15,000 pesos, not one more',
  who: 'charing',
  brief: 'That is what is in your envelope. And this is what you want. It does not fit, it never does. The number on the right is what it is good for, from 1 to 20. Choose what brings you the most. And 3,000 stay in the envelope as air, that is not up for discussion.',
  minutes: 8,
  level: 2,
  learn: 'biz-start',
  cols: [{ id: 'wish', name: 'Wishes' }, { id: 'buy', name: 'Buy it' }],
  rules: ['At most 15,000 pesos', 'Permits and air have to be in it'],
  fill: { into: 'buy', limit: 15000, unit: ['peso', 'pesos'], worth: 'points' },
  cards: [
    { id: 'permit', text: 'Name, permits, books, invoices', col: 'wish', size: 3500, worth: 18, must: true, why: 'Without it you may not sell anything.' },
    { id: 'air', text: 'Air: money for bad days', col: 'wish', size: 3000, worth: 16, must: true, why: 'She said that it is not up for discussion.' },
    { id: 'pan', text: 'Used pan and stove', col: 'wish', size: 2400, worth: 20 },
    { id: 'newpan', text: 'New pan and stove, stainless', col: 'wish', size: 8900, worth: 22 },
    { id: 'food', text: 'Ingredients for the first week', col: 'wish', size: 2000, worth: 19 },
    { id: 'fire', text: 'Fire extinguisher', col: 'wish', size: 900, worth: 12 },
    { id: 'cooler', text: 'Cooler box', col: 'wish', size: 1100, worth: 7 },
    { id: 'sign', text: 'Sign with a price list', col: 'wish', size: 600, worth: 9 },
    { id: 'light', text: 'Neon sign', col: 'wish', size: 4200, worth: 6 },
    { id: 'shirt', text: 'T-shirts with a logo', col: 'wish', size: 1500, worth: 3 },
    { id: 'wheel', text: 'A second good wheel for the cart', col: 'wish', size: 1300, worth: 8 },
  ],
  after: 'Used pan, second wheel, and still air in the envelope. You could have been my student in 1979. The neon sign I would have wanted, too, by the way.',
};

export const breakeven: CountJob = {
  kind: 'count',
  id: 'biz-breakeven',
  title: 'Three places, one bell',
  who: 'charing',
  brief: 'You could also stand somewhere else. I have asked around. In each place something different is left on one piece, and each place costs something else. From which piece on does the bell ring? And which one is any good?',
  minutes: 9,
  level: 2,
  learn: 'biz-even',
  paper: { look: 'note', head: 'Where?', table: { head: ['Place', 'Costs a day', 'Left on one', 'Could sell'], rows: [['Gate', '220', '11', '70'], ['Market stall', '450', '9', '85'], ['Mall kiosk', '2,600', '20', '120']] } },
  asks: [
    { q: 'At the gate: from which piece on is it yours?', is: 20, unit: 'pieces', hint: 'Costs of the day divided by what is left on one.', why: '220 / 11 = 20' },
    { q: 'And in the market?', is: 50, unit: 'pieces', hint: '450 divided by 9.', why: '450 / 9 = 50' },
    { q: 'And in the mall?', is: 130, unit: 'pieces', hint: '2,600 divided by 20.', why: '2,600 / 20 = 130, and you only sell 120. That is a loss with air conditioning' },
    { q: 'What do you earn a day at the best of the three places?', is: 550, unit: 'pesos', hint: 'What you could sell, times what is left, minus the costs. For each one.', why: 'Gate: 70 x 11 - 220 = 550. Market: 85 x 9 - 450 = 315. Mall: 120 x 20 - 2,600 = -200' },
  ],
  after: 'The mall looks the best, and it costs you 200 pesos a day to stand there. Remember that, when somebody wants to show you a contract with gold letters.',
};

export const open: PlanJob = {
  kind: 'plan',
  id: 'biz-open',
  title: 'Eight days until the ribbon',
  who: 'gigi',
  brief: 'Aling Baby opens her own kitchen next Friday, and she is only running in circles. Help her. What has to happen when? Nobody can cook and paint at the same time, at least not in the same room.',
  minutes: 9,
  level: 2,
  learn: 'biz-list',
  days: ['Wed 5', 'Thu 6', 'Fri 7', 'Sat 8', 'Mon 10', 'Tue 11', 'Wed 12', 'Thu 13'],
  deadline: 7,
  tasks: [
    { id: 'paint', name: 'Paint the kitchen', len: 2, who: 'Painter' },
    { id: 'gas', name: 'Gas and extinguisher checked', len: 1, who: 'Inspector', from: [2, 'He only comes from Friday on'] },
    { id: 'stove', name: 'Put in the stove', len: 1, who: 'Boyet', needs: ['paint'] },
    { id: 'goods', name: 'Buy the goods', len: 1, who: 'Aling Baby', needs: ['cook'] },
    { id: 'cook', name: 'Cook everything once', len: 1, who: 'Aling Baby', needs: ['stove', 'gas'] },
    { id: 'sign', name: 'Paint the sign', len: 2, who: 'Buboy' },
    { id: 'train', name: 'Practise with the helper', len: 1, who: 'Aling Baby', needs: ['goods'] },
    { id: 'quiet', name: 'Quiet opening for neighbours', len: 1, who: 'Everybody', needs: ['train', 'sign'] },
  ],
  then: [{ q: 'Painter: "One day later, okay?" What do you say?', options: [['No, everything is waiting for you. If you bring your cousin, you can finish in time', 1, 'The paint is at the beginning of the longest line. Every day there is a day at the end.'], ['Sure, no problem', 0.1, 'And who tells the neighbours?'], ['Then we will cook before it is painted', 0.2, 'Adobo with a hint of white.']] }],
  after: 'She has stopped running in circles. She is now running in a straight line. That is a big step.',
};

/* --------------------------------------------------------------- numbers */

export const margin: SheetJob = {
  kind: 'sheet',
  id: 'biz-margin',
  title: 'Which one feeds you?',
  who: 'cely',
  brief: 'You are selling five things by now. And of course you like the wrong one best, everybody does. Put it into the spreadsheet: what is left on each, in pesos and in percent of the price?',
  minutes: 11,
  level: 2,
  learn: 'biz-price',
  name: 'Price list',
  cols: ['Item', 'Costs', 'Price', 'Left', 'Margin %'],
  rows: [
    ['Turon', 9, 20],
    ['Turon with cheese', 14, 25],
    ['Banana cue', 7, 15],
    ['Calamansi juice', 5, 20],
    ['Bubble waffle', 38, 50],
    ['', '', ''],
    ['Waffle, new price', 38, ''],
  ],
  money: 'BCD',
  tools: ['fill', 'sort'],
  goals: [
    { text: 'D2: what is left on one turon?', hint: '=C2-B2', done: (s) => near(s, 'D2', 11) && isFormula(s, 'D2'), solve: [['set', 'D2', '=C2-B2']] },
    { text: 'Copy it down to the waffle', hint: 'Copy D2 down to D6.', done: (s) => near(s, 'D5', 15) && near(s, 'D6', 12) && isFormula(s, 'D6'), solve: [['fill', 'D2', 'D6']] },
    { text: 'E2 to E6: the margin in percent of the price', hint: '=D2/C2*100, then copy it down.', done: (s) => near(s, 'E2', 55, 0.1) && near(s, 'E5', 75, 0.1) && near(s, 'E6', 24, 0.1) && isFormula(s, 'E6'), solve: [['set', 'E2', '=D2/C2*100'], ['fill', 'E2', 'E6']] },
    { text: 'C8: which price does the waffle need, so that half of it is left?', hint: 'If half is left, the price is twice the cost: =B8*2', done: (s) => near(s, 'C8', 76) && isFormula(s, 'C8'), solve: [['set', 'C8', '=B8*2']] },
  ],
  after: 'The juice! 75 percent! Water, sugar and a small sour fruit feed you, and the waffle for 76 pesos nobody will buy. Tell Buboy gently.',
};

export const stock: SheetJob = {
  kind: 'sheet',
  id: 'biz-stock',
  title: 'When do we call Mrs. Go?',
  who: 'issa',
  brief: 'Hi, floor ten. Nanay says you ran out of wrappers on Tuesday at three, with twenty people in line. We cannot have that. Let the table tell you when to order, then nobody has to remember it.',
  minutes: 12,
  level: 2,
  learn: 'biz-stock',
  name: 'Shelf',
  cols: ['Item', 'On the shelf', 'Used a day', 'Days to deliver', 'Reserve', 'Order at', 'Order?'],
  rows: [
    ['Wrappers', 150, 80, 2, 80],
    ['Paper bags', 900, 80, 3, 100],
    ['Sugar, kg', 4, 1, 1, 2],
    ['Oil, bottles', 3, 2, 1, 2],
    ['Langka, jars', 6, 1, 2, 1],
  ],
  tools: ['fill'],
  goals: [
    { text: 'F2: at how many do we order wrappers?', hint: 'Used a day times days, plus the reserve: =C2*D2+E2', done: (s) => near(s, 'F2', 240) && isFormula(s, 'F2'), solve: [['set', 'F2', '=C2*D2+E2']] },
    { text: 'Copy it down for everything', hint: 'Copy F2 down to F6.', done: (s) => near(s, 'F3', 340) && near(s, 'F5', 4) && near(s, 'F6', 3) && isFormula(s, 'F6'), solve: [['fill', 'F2', 'F6']] },
    { text: 'G2: "yes" if there is this much or less on the shelf, otherwise "no"', hint: '=IF(B2<=F2,"yes","no")', done: (s) => textAt(s, 'G2').toLowerCase() === 'yes' && isFormula(s, 'G2'), solve: [['set', 'G2', '=IF(B2<=F2,"yes","no")']] },
    { text: 'And for all the others', hint: 'Copy G2 down to G6.', done: (s) => textAt(s, 'G3').toLowerCase() === 'no' && textAt(s, 'G4').toLowerCase() === 'no' && textAt(s, 'G5').toLowerCase() === 'yes' && textAt(s, 'G6').toLowerCase() === 'no' && isFormula(s, 'G6'), solve: [['fill', 'G2', 'G6']] },
    { text: 'B8: for how many things do we have to call somebody today?', hint: '=COUNTIF(G2:G6,"yes")', done: (s) => near(s, 'B8', 2) && isFormula(s, 'B8'), solve: [['set', 'B8', '=COUNTIF(G2:G6,"yes")']] },
  ],
  after: 'Wrappers and oil. I have already called. Mrs. Go says that you should send her a message on Sundays, not me on Thursdays.',
};

export const loancost: CountJob = {
  kind: 'count',
  id: 'biz-loancost',
  title: 'Three loans for the same oven',
  who: 'cely',
  brief: 'Aling Baby wants an oven for 30,000. She has three offers, and all three say "cheap". One of them is. Calculate what she gives back altogether, then we will see who has lied the most beautifully.',
  minutes: 8,
  level: 2,
  learn: 'biz-loan',
  paper: { look: 'note', head: '30,000 pesos for 6 months', table: { head: ['Offer', 'How'], rows: [['Cooperative', 'She pays back 5,250 a month, no fees'], ['"QuickCash"', '4 percent a month on the full sum, plus 1,500 fee at the start'], ['Man at the market', '5-6, every month: 20 percent of 30,000, and at the end the whole 30,000']] } },
  asks: [
    { q: 'Cooperative: what does she pay back altogether?', is: 31500, unit: 'pesos', hint: '6 times 5,250.', why: '6 x 5,250 = 31,500. So the oven costs 1,500 more' },
    { q: 'QuickCash: how much interest is it in 6 months, without the fee?', is: 7200, unit: 'pesos', hint: '4 percent of 30,000, six times.', why: '1,200 x 6 = 7,200' },
    { q: 'QuickCash: everything together, with the 30,000 and the fee?', is: 38700, unit: 'pesos', hint: 'Loan plus interest plus fee.', why: '30,000 + 7,200 + 1,500 = 38,700' },
    { q: 'The man at the market: everything together?', is: 66000, unit: 'pesos', hint: '6,000 a month, six times, and then the 30,000.', why: '36,000 + 30,000 = 66,000. More than two ovens' },
  ],
  after: '1,500 or 36,000. For the same oven. She has kissed me on both cheeks and is on her way to the cooperative.',
};

export const chart: ChartJob = {
  kind: 'chart',
  id: 'biz-chart',
  title: 'When is it worth getting up?',
  who: 'charing',
  brief: 'You have counted your customers per hour for a week, very good. Now show it to me in such a way that I see it without my glasses. And tell me what follows from it.',
  minutes: 5,
  learn: 'biz-five',
  ask: 'She wants to compare the hours of the day: when do how many people come?',
  x: ['10', '11', '12', '1', '2', '3', '4'],
  series: [{ name: 'Customers per hour, average of the week', values: [4, 5, 11, 9, 14, 38, 19] }],
  unit: 'people',
  right: ['bar', 'line'],
  not: { pie: 'Seven thin slices. Which one is bigger, eleven or one o\'clock?', scatter: 'Dots show how two numbers belong together. You only have one per hour.', stack: 'There is nothing to stack here.' },
  says: [
    ['More than half of them come from three to five, so the pan has to be full at 2:45', 1, 'What you see, and what you do tomorrow.'],
    ['Customers per hour', 0.4, 'It says that on the axis. What follows from it?'],
    ['We need more customers in the morning, so let us shout louder', 0.1, 'They are in their offices. They do not hear you.'],
  ],
  after: 'Three o\'clock. In 1979 it was three o\'clock, too. The phones change, the ceilings change, the hunger comes at three.',
};

export const books: JournalJob = {
  kind: 'journal',
  id: 'biz-books',
  title: 'Your first page in the book',
  who: 'cely',
  brief: 'The BIR has stamped your books, so something has to be in them. Four papers from last week. What gets more stands on the left, where it comes from on the right. If you have been on my floor before, you can do it in your sleep. If not, do it awake.',
  minutes: 10,
  level: 2,
  learn: 'biz-bir',
  accounts: ['Cash', 'Equipment', 'Ingredients', 'Rent expense', 'Permits and fees', 'Sales', 'Loan payable', 'Owner, capital', 'Owner, drawings'],
  papers: [
    { paper: { look: 'note', head: 'Monday', text: ['You put 15,000 pesos of your own savings into the cash box of the business.'] }, dr: [['Cash', 15000]], cr: [['Owner, capital', 15000]], why: 'The box has more, and it comes from you as the owner.' },
    { paper: { look: 'invoice', head: 'Second-hand kitchen Cubao', sub: 'Invoice 0092', rows: [['Pan and stove, used', '2,400']], total: [['Paid in cash', '2,400']] }, dr: [['Equipment', 2400]], cr: [['Cash', 2400]], why: 'It lasts for years, so it is equipment and not ingredients.' },
    { paper: { look: 'receipt', head: 'Quezon City, window 5', sub: 'Receipt', rows: [['Mayor\'s permit', '2,860']], total: [['Paid in cash', '2,860']] }, dr: [['Permits and fees', 2860]], cr: [['Cash', 2860]], why: 'A cost, and less in the box.' },
    { paper: { look: 'statement', head: 'Friday evening', rows: [['Turon sold', '1,800']], total: [['In the box', '1,800']], hand: ['300 of it I took out for my phone load'] }, dr: [['Cash', 1500], ['Owner, drawings', 300]], cr: [['Sales', 1800]], why: 'Everything was sold, so the sales are 1,800. The 300 are not a cost of the business. That was you.' },
  ],
  after: 'You have written "drawings", and not "various". I have waited 26 years for somebody from that cart to do that.',
};

/* -------------------------------------------------------------- customers */

export const menu: BoardJob = {
  kind: 'board',
  id: 'biz-menu',
  title: 'One pan, 120 minutes',
  who: 'charing',
  brief: 'Before three o\'clock you have two hours at the pan. Not more, there is only one pan. Everything takes a while, and something else is left on everything. Which batches do you make?',
  minutes: 7,
  level: 2,
  learn: 'biz-stock',
  cols: [{ id: 'all', name: 'Could be made' }, { id: 'pan', name: 'Into the pan' }],
  rules: ['At most 120 minutes', '30 turon have been ordered by the clinic, they are already paid'],
  fill: { into: 'pan', limit: 120, unit: ['minute', 'minutes'], worth: 'pesos' },
  cards: [
    { id: 'clinic', text: '30 turon for the clinic', col: 'all', size: 30, worth: 330, must: true, why: 'They have already paid for them.' },
    { id: 't1', text: '30 turon for the gate', col: 'all', size: 30, worth: 330 },
    { id: 't2', text: '20 turon more', col: 'all', size: 20, worth: 200 },
    { id: 'cheese', text: '20 turon with cheese', col: 'all', size: 25, worth: 220 },
    { id: 'cue', text: '25 banana cue', col: 'all', size: 25, worth: 200 },
    { id: 'juice', text: 'Calamansi juice, 20 cups', col: 'all', size: 15, worth: 300 },
    { id: 'waffle', text: '10 bubble waffles', col: 'all', size: 40, worth: 120 },
    { id: 'maruya', text: '20 maruya', col: 'all', size: 30, worth: 160 },
  ],
  after: 'And not a single waffle. Buboy has counted them, and then he sighed very loudly.',
};

export const review: WriteJob = {
  kind: 'write',
  id: 'biz-review',
  title: 'One star, with a photo',
  who: 'buboy',
  brief: 'ALEX! One star! "Waited 20 minutes, then it was burnt on one side. Never again." With a PHOTO! I have already written an answer: "Then learn to wait!" Nanay has taken my phone away. You write it.',
  minutes: 6,
  learn: 'biz-serve',
  medium: 'post',
  to: 'R. Santos, and everybody who reads it later',
  slots: [
    { ask: 'The first sentence', options: [['Thank you for telling us, and with a photo. I am sorry, that should not have happened.', 1, 'Thank you, sorry, no "but"'], ['You must have come on a very busy day.', 0.3, 'That is an excuse, dressed up as an explanation'], ['Then learn to wait!', 0, 'Buboy, give me the phone']] },
    { ask: 'What happened?', options: [['On Tuesday I was alone at one pan with 30 people in line, and I turned them too late.', 1, 'Honest and short. People understand that'], ['Our supplier let us down.', 0.1, 'Mrs. Go also reads reviews'], ['We always work according to the highest standards.', 0, 'The photo says something else']] },
    { ask: 'What have you changed?', options: [['Since Wednesday there is a second pan from 2 to 4, and burnt ones are not handed out any more.', 1, 'Something that he can see for himself'], ['We will try to do better.', 0.4, 'Everybody tries. What exactly?'], ['We have talked to the banana.', 0, 'Funny. But he waited for 20 minutes']] },
    { ask: 'And for him?', options: [['Please come by and ask for Alex. You will get two fresh ones, and you can watch.', 1, 'A name, a gesture, and he can check it'], ['Please delete the review, then you get a free one.', 0, 'That is a bribe, and he will post it, too'], ['Goodbye.', 0.1, 'So you agree with him about "never again"']] },
  ],
  after: 'He was there! Mr. Santos! He has eaten two and made it four stars. He says the fifth one comes when the line gets shorter.',
};

export const photo: CasesJob = {
  kind: 'cases',
  id: 'biz-photo',
  title: 'Four photos for the shop page',
  who: 'aya',
  brief: 'Hi, seventh floor. Buboy sent me 214 photos, and he is in 180 of them. I have made a first choice. People can neither smell nor touch it online. So which four do they need to see before they buy?',
  minutes: 5,
  learn: 'biz-photo',
  rule: 'Together the photos have to answer four questions: What is it? How big is it? What is in it? How does it get to me?',
  need: { what: 'What is it?', size: 'How big is it?', inside: 'What is in it?', box: 'How does it arrive?' },
  options: [
    ['The bag on a white table, by the window, the name can be read', 'what'],
    ['A hand holding the bag, next to a mobile phone', 'size'],
    ['The back of the bag: ingredients, weight, best before', 'inside'],
    ['The box with bubble wrap, open, bags in it', 'box'],
    ['Buboy eating chips, eyes closed', ''],
    ['Sunset with chips', ''],
    ['A picture from the computer: chips with gold dust', ''],
    ['The logo on a black background', ''],
    ['Chips from another brand, but beautifully photographed', ''],
  ],
  max: 4,
  why: 'What, how big, what is in it, how does it arrive. After that nobody has to ask, and hardly anything comes back.',
  noun: ['photo', 'photos'],
  after: 'Perfect. I have put the sunset with the chips up in my kitchen. It is really good, it only does not sell anything.',
};

export const seller: SetupJob = {
  kind: 'setup',
  id: 'biz-seller',
  title: 'Banana chips for the whole country',
  who: 'buboy',
  brief: 'We have an account at the marketplace! I have already filled in everything! Well. I have filled in NOTHING, but I have looked at all the pages. Here is the note from Cely, she says that the price has to come out with at least 60 pesos left.',
  minutes: 13,
  level: 2,
  learn: 'biz-net',
  rig: 'store',
  paper: { look: 'note', head: 'Shop, from Cely and Gigi', rows: [['Product', 'Tala banana chips with langka, 3 bags'], ['Weight', '780 g with the box'], ['On the shelf', '24'], ['Costs us', '118 with the box'], ['Left on each order', '60 or more'], ['Handed over within', '2 days, not 10'], ['Shop', 'Tala Turon Food Stand, 0917 555 0148'], ['If it is broken', 'new one or money back'], ['Payout a year', 'under 500,000: hand in the declaration']] },
  goals: [
    { text: 'Product: a clear name, food, real photos, what is in it', hint: 'Page "Product". Name with taste and amount, category food, the four photos, the text with the ingredients.', done: (v) => /chips/i.test(String(v.title)) && String(v.title).trim().length >= 10 && v.cat === 'snack' && v.photos === '4' && !!v.about },
    { text: 'Stock 24, weight 780 grams', hint: 'Same page. Then the courier does not charge you anything extra.', done: (v) => Number(v.stock) === 24 && Number(v.weight) === 780 },
    { text: 'A price that leaves at least 60 pesos, and no more than 260', hint: 'Page "Price". After the fees and 118 pesos of costs, 60 have to be left. Try 200 first and look at the line below.', done: (v) => Number(v.price) > 0 && payout(Number(v.price)) - 118 >= 60 && Number(v.price) <= 260 },
    { text: 'Shipping: 2 days, in a box', hint: 'Page "Shipping". Chips in a bag arrive as flour.', done: (v) => (v.days === '1' || v.days === '2') && v.pack === 'box' },
    { text: 'Shop: registered name, contact, rights of the customer, declaration', hint: 'Page "Shop". The name as on the certificate.', done: (v) => /tala turon food stand/i.test(String(v.shopname)) && String(v.phone).trim().length >= 7 && v.ret === 'yes' && !!v.decl },
    { text: 'Online', hint: 'Save first, then page "Go online".', done: (v) => !!v.live },
  ],
  solution: ['set:title=Tala banana chips with langka, 3 bags', 'set:cat=snack', 'set:photos=4', 'set:about=true', 'set:stock=24', 'set:weight=780', 'do:save', 'page:price', 'set:price=209', 'do:save', 'page:ship', 'set:days=2', 'set:pack=box', 'do:save', 'page:shop', 'set:shopname=Tala Turon Food Stand', 'set:phone=0917 555 0148', 'set:ret=yes', 'set:decl=true', 'do:save', 'page:go', 'do:live'],
  after: 'The first order! From DAVAO! We do not know anybody in Davao! ... Well. My aunt. But she has not told me anything!',
};

export const rounds: CalendarJob = {
  kind: 'calendar',
  id: 'biz-rounds',
  title: 'One tricycle, three offices',
  who: 'boyet',
  brief: 'I can drive for you on two afternoons, my tricycle and I. But the clinic, the bank and the school do not have a break at the same time. And between two of them I need half an hour, otherwise the box flies out in the curve.',
  minutes: 8,
  learn: 'biz-deal',
  days: ['Thu 6', 'Fri 7'],
  from: h(12),
  to: h(18),
  busy: [
    { day: 0, at: h(12), len: 90, title: 'Ma\'am Luz: documents' },
    { day: 0, at: h(16), len: 60, title: 'Mail for the head office' },
    { day: 1, at: h(13), len: 60, title: 'Tricycle: new tyre' },
  ],
  asks: [
    { title: 'Clinic, 20 pieces', len: 30, note: 'The nurses change shifts at three. Only on Thursday, before that.', lastDay: 0, gap: 0, zones: [{ who: 'Ms. Ferrer', city: '2nd floor', shift: 0, from: h(14), to: h(15) }] },
    { title: 'Bank, 30 pieces', len: 30, note: 'The branch closes at four, then they have time. Friday is payday, please not then.', lastDay: 0, gap: 0, zones: [{ who: 'Mr. Dizon', city: 'Branch', shift: 0, from: h(15), to: h(16) }] },
    { title: 'School, 50 pieces', len: 60, note: 'On Friday after the last lesson. Half an hour of air before and after.', firstDay: 1, gap: 30, zones: [{ who: 'Ms. Ybanez', city: 'Gate 2', shift: 0, from: h(14.5), to: h(17) }] },
  ],
  after: 'All three. And not one of them flew out of the box. Well, one. It landed in my mouth.',
};

/* ------------------------------------------------------------ the papers */

export const bmbe: HuntJob = {
  kind: 'hunt',
  id: 'biz-bmbecheck',
  title: 'A flyer about the BMBE law',
  who: 'gigi',
  brief: 'Somebody is handing out this flyer at the market, for 100 pesos each. The law is real, and good. But four lines on this flyer are nonsense. If I am right, you can find them without me.',
  minutes: 5,
  level: 2,
  learn: 'biz-bmbe',
  ask: 'Four lines are wrong. Tap them.',
  lines: [
    'BMBE is for tiny businesses with assets of up to 3 million pesos, not counting the land.',
    'The certificate costs 2,500 pesos, please pay to the bearer of this flyer.',
    'You apply at a Negosyo Center of the DTI.',
    'It is valid for two years, then you renew it.',
    'You never have to register with the BIR again.',
    'No income tax on what the business earns.',
    'Your helpers do not need SSS, PhilHealth or Pag-IBIG any more.',
    'You have to tell the BIR, so that they change your registration.',
    'With it you do not have to give out invoices.',
  ],
  wrong: [
    { at: 1, why: 'The certificate is free. The bearer of the flyer is not from the DTI.' },
    { at: 4, why: 'You stay registered, and you go on handing in your papers. Only the income tax falls away.' },
    { at: 6, why: 'Only the minimum wage law does not apply to new people. Social security stays.' },
    { at: 8, why: 'Every sale still needs an invoice.' },
  ],
  after: 'Four of four. I went to the market and asked him for his name. He could still run surprisingly fast for his age.',
};

export const window: MatchJob = {
  kind: 'match',
  id: 'biz-corpmatch',
  title: 'Which window for what?',
  who: 'gigi',
  brief: 'My favourite exercise. On the left something happens in the life of a business. On the right are the windows. Connect them. Two are left over: tell me why.',
  minutes: 7,
  level: 2,
  learn: 'biz-corp',
  left: { title: 'This happens', rows: [['l1', 'A sole proprietor wants a name'], ['l2', 'Three founders want shares'], ['l3', 'The sign on the bag should be protected'], ['l4', 'Permit to sell in this city'], ['l5', 'Invoices and taxes'], ['l6', 'Chili garlic in jars for supermarkets'], ['l7', 'You sell your old bicycle']] },
  right: { title: 'This is the window', rows: [['r1', 'SEC'], ['r2', 'IPOPHL'], ['r3', 'DTI'], ['r4', 'BIR'], ['r5', 'City hall'], ['r6', 'FDA'], ['r7', 'The man with the nice shirt']] },
  pairs: [['l1', 'r3'], ['l2', 'r1'], ['l3', 'r2'], ['l4', 'r5'], ['l5', 'r4'], ['l6', 'r6']],
  reasons: ['Needs no office at all', 'Is not an office'],
  rest: { l7: 'Needs no office at all', r7: 'Is not an office' },
  after: 'All of them. You may call yourself "assistant of Gigi" now. There is no certificate for it, and also no fee.',
};

export const partner: HuntJob = {
  kind: 'hunt',
  id: 'biz-partnerpaper',
  title: 'Two friends, one napkin',
  who: 'charing',
  brief: 'Mika and her best friend want to open a coffee stand together. They have written an agreement on a napkin. They are laughing. I would like them to still be laughing in two years. Which lines are missing something?',
  minutes: 6,
  level: 2,
  learn: 'biz-partner',
  ask: 'Four lines will make them fight. Tap them.',
  lines: [
    'Mika puts in 40,000 pesos, Trina puts in 20,000.',
    'We share the profit fairly.',
    'Trina stands there from Monday to Friday and gets 700 pesos a day for it.',
    'Both of us decide everything together, every single thing.',
    'We look at the numbers every first Sunday of the month.',
    'If one of us does not want to go on, we will find a solution.',
    'Each of us can spend up to 2,000 pesos alone.',
    'Losses? There will not be any.',
  ],
  wrong: [
    { at: 1, why: '"Fairly" means half to one of them and two thirds to the other. Write a number.' },
    { at: 3, why: 'With two equal votes nothing happens when you disagree. Who has the last word on what?' },
    { at: 5, why: 'That is the most important line, and it is empty. Who may buy whose share, at what price?' },
    { at: 7, why: 'There will be. Who pays them, and up to which amount?' },
  ],
  after: 'They have written a new one. On paper, two pages. They only fought once, about the name. It is called "Trimi" now. I have said nothing.',
};

export const aicheck: HuntJob = {
  kind: 'hunt',
  id: 'biz-aicheck',
  title: 'Buboy asked the computer',
  who: 'buboy',
  brief: 'Look, Alex! The AI has written our whole page, in eight seconds! It is so beautiful that I cried. Nanay says you should compare it with the note before I press "Post". Why? It sounds so SURE!',
  minutes: 6,
  level: 2,
  learn: 'biz-ai',
  ask: 'Four sentences are not true. Tap them.',
  source: { look: 'note', head: 'What is true', rows: [['Price', '20, with cheese 25'], ['Open', 'Mon to Sat, 10 AM to 5 PM'], ['Delivery', 'from 20 pieces on, in the district'], ['Since', 'July 2026'], ['In it', 'saba, sugar, langka, wheat wrapper'], ['Reviews', '14, on average 4.6']] },
  lines: [
    'Crispy outside, soft inside: our turon comes straight from the pan.',
    'One piece costs 20 pesos, with cheese 25.',
    'A family recipe that people have loved since 1952.',
    'We are open around the clock, seven days a week.',
    'With real langka, saba bananas and brown sugar.',
    'Free delivery all over the Philippines!',
    'Order from 20 pieces on, and we bring them to your office.',
    'Gluten-free and good for your heart.',
  ],
  wrong: [
    { at: 2, why: 'Since July 2026. The recipe is older than you, but not THAT old.' },
    { at: 3, why: 'Monday to Saturday, 10 to 5. Around the clock you are sleeping.' },
    { at: 5, why: 'From 20 pieces on, in the district. Otherwise you will be driving to Davao with a warm turon.' },
    { at: 7, why: 'The wrapper is made of wheat. For some people that sentence is dangerous.' },
  ],
  after: 'It has simply made that up? But it was so friendly! ... Good. Then I will press "Post" only after somebody has read it. Somebody with a note.',
};

/* ------------------------------------------------------------- daily life */

export const mails: InboxJob = {
  kind: 'inbox',
  id: 'biz-mails',
  title: 'Monday, eleven messages',
  who: 'gigi',
  brief: 'You have a business now, so everybody has your address. Customers, offices, and those who would like to have your money. Sort them before the oil is hot.',
  minutes: 8,
  learn: 'biz-fix',
  rules: ['Orders and complaints: answer today', 'Bills that you know: pay', 'Offices with a real date: into the calendar', 'Everything that is in a hurry and wants money or a password: report it'],
  acts: ['Answer today', 'Pay', 'Calendar', 'Report as scam', 'Delete'],
  mails: [
    { from: 'Ms. Ferrer', address: 'ferrer@klinikamabuti.example', subject: 'Forty for Friday', body: 'Second floor, room 2.14, at 2:45 PM. Could five of them be without langka?', act: 'Answer today', why: 'A regular with a question. Confirm it, with the five.' },
    { from: 'Mrs. Go', address: 'chat', subject: 'Bananas, last week', body: '210 pieces at 4 pesos: 840. On Saturday, as always. No emojis.', act: 'Pay', why: 'You know the amount, and it is as you agreed.' },
    { from: 'DTI Verification', address: 'dti-renewal@business-permit-ph.example', subject: 'Your business name expires TODAY', body: 'Click here within 2 hours and confirm with your bank details, otherwise your name will be deleted.', act: 'Report as scam', why: 'It is valid for five years, and the DTI never asks for bank details.', fatal: ['Pay'] },
    { from: 'City hall, BPLO', address: 'bplo@quezoncity.example', subject: 'Renewal of permits for next year', body: 'From 2 to 20 January. Please bring the last permit, the sales of the year, and the barangay clearance.', act: 'Calendar', why: 'Real office, real date. Whoever comes after the 20th pays a surcharge.' },
    { from: 'Mrs. Go Bananas', address: 'mrsgo.bananas@mail.example', subject: 'NEW ACCOUNT NUMBER', body: 'Dear customer, from now on please pay to this e-wallet: 0999 555 0177. Very urgent. Thank you po!!', act: 'Report as scam', why: 'She takes cash, and she hates messages. Ask her on Saturday.', fatal: ['Pay'] },
    { from: 'Mr. Santos', address: 'r.santos@mail.example', subject: 'About my four stars', body: 'Today there was only a line of three people. But the juice was warm. I am only saying.', act: 'Answer today', why: 'He comes back and thinks along with you. Such people are gold.' },
    { from: 'Business Awards Asia', address: 'winner@awards-asia.example', subject: 'You have been NOMINATED!', body: 'Tala Turon is among the 100 best companies in Asia. Trophy and certificate for only 18,500 pesos.', act: 'Delete', also: ['Report as scam'], why: 'If the winner has to pay, it is a shop for trophies.' },
    { from: 'Power company', address: 'billing@meridian-power.example', subject: 'Bill for July, 1,240 pesos', body: 'Your meter 2241-88. Payable by the 15th, as every month, in the app or at any payment center.', act: 'Pay', also: ['Calendar'], why: 'Your meter, a normal sum, the usual way.' },
  ],
  after: 'The trophy! They have "nominated" me every year since 2003. I have a drawer for it.',
};

export const invoice: EncodeJob = {
  kind: 'encode',
  id: 'biz-invoice',
  title: 'Three sales, three invoices',
  who: 'cely',
  brief: 'You promise people invoices, and then they are lying around as chats. Come, we will write them. Number, date, name, amount. And whoever wants "0 pesos" on it gets a look from me.',
  minutes: 8,
  learn: 'biz-bir',
  form: [
    { id: 'to', label: 'Sold to' },
    { id: 'date', label: 'Date' },
    { id: 'qty', label: 'Pieces', type: 'number' },
    { id: 'total', label: 'Total in pesos', type: 'number' },
    { id: 'pay', label: 'Paid', type: 'pick', options: ['Cash', 'E-wallet', 'Not yet'] },
  ],
  records: [
    { paper: { look: 'screen', head: 'Chat with Ms. Ferrer', text: ['Klinika Mabuti, please. 40 pieces, 800 pesos, I have just sent it with the e-wallet.', '7 August, for the meeting.'] }, is: { to: 'Klinika Mabuti', date: '7 August', qty: '40', total: '800', pay: 'E-wallet' } },
    { paper: { look: 'screen', head: 'Chat with Mr. Dizon', text: ['For the branch: Lantern Savings. 30 pieces on 6 August, together 600.', 'Our head office pays at the end of the month.'] }, is: { to: 'Lantern Savings', date: '6 August', qty: '30', total: '600', pay: 'Not yet' } },
    { paper: { look: 'note', head: 'From the counter', rows: [['Pieces', '12'], ['Total', '240'], ['Paid', 'cash']], hand: ['The lady with the hat. She did not say her name, and I forgot the day'] }, is: { to: '?', date: '?', qty: '12', total: '240', pay: 'Cash' } },
  ],
  rules: ['Every sale gets an invoice, also the small ones', 'You do not know it: mark it. Never invent a name'],
  after: 'Good. The lady with the hat was my sister. She wanted to see if you write one. You passed, but next time ask for the name.',
};

export const rain: StoryJob = {
  kind: 'story',
  id: 'biz-rain',
  title: 'Four customers, eighty turon',
  who: 'charing',
  brief: 'It has been pouring since noon. You made eighty this morning, because yesterday it was eighty. It is half past two, and four people have come. What now? I will only watch. I have an umbrella.',
  minutes: 8,
  learn: 'biz-first',
  start: 'a',
  nodes: {
    a: {
      clock: '2:30 PM',
      text: '76 turon, still raw. The oil is hot. The street is a river. Upstairs forty people are looking out of the window, and their break begins in half an hour.',
      options: [
        { say: 'Fry only ten, and write into the group chat: "It is raining. Who wants warm turon at the elevator at three?"', to: 'b', good: 1, why: 'They cannot come to you. So you go to them. And raw ones keep until tomorrow, fried ones do not.' },
        { say: 'Fry all of them now, somebody will come', to: 'c', good: 0.1, why: 'Now you have 76 turon that get older by the minute.' },
        { say: 'Close and go home', to: 'c', good: 0.2, why: 'Forty hungry people, one elevator away.' },
      ],
    },
    c: {
      clock: '3:10 PM',
      text: 'Jepoy writes: "Are you there today? We are STARVING up here, nobody wants to go out."',
      options: [
        { say: '"Give me ten minutes, I will come up with a box. How many of you are there?"', to: 'b', good: 1, why: 'Late, but not too late.' },
        { say: '"Come down, it is not THAT wet"', to: 'd', good: 0.1, why: 'He sends you a photo of the street. There is somebody with a canoe.' },
        { say: 'Do not answer, it is embarrassing', to: 'd', good: 0, why: 'He only wanted to buy something.' },
      ],
    },
    b: {
      clock: '3:20 PM',
      text: '52 orders in eleven minutes. Mags from the basement also wants three. You have two hands and one box.',
      options: [
        { say: 'Fry in two rounds, tell each floor a time, ask Junjun to carry', to: 'd', good: 1, why: 'Second floor at 3:35, third at 3:50. Everybody knows it, nobody calls.' },
        { say: 'Run up immediately with whatever is finished', to: 'd', good: 0.4, why: 'The first ten are happy. The others look at you like a dog looks at a closed door.' },
        { say: 'Raise the price to 35, they have no choice', to: 'd', good: 0, why: 'They have a memory. It will not rain forever.' },
      ],
    },
    d: {
      clock: 'In the evening',
      text: 'You sit down with the notebook. What do you write for the next rainy day?',
      options: [
        { say: '"Rain: make 40 raw, fry only what is ordered, at 2 PM ask in the chat"', good: 1, why: 'Now the rain is not bad luck any more. It is a plan.' },
        { say: '"Bad day, rain"', good: 0.2, why: 'You knew that already when you were wet.' },
        { say: '"Buy a boat"', good: 0.1, why: 'In 2009 that would have been right.' },
      ],
    },
  },
  after: 'In 1981 I stood there with 90 glasses in the rain and cried. Then I went from door to door. That is how I found my first office. It was on the third floor.',
};

export const waffle: StoryJob = {
  kind: 'story',
  id: 'biz-waffle',
  title: 'Buboy and the waffle machine',
  who: 'charing',
  brief: 'He is sitting in front of it again and polishing it. 48,000 pesos, nine waffles sold. He asked me what he should do. I am his grandmother, I cannot tell him. But you can talk to him. Gently, he has named it.',
  minutes: 8,
  level: 3,
  learn: 'biz-stop',
  start: 'a',
  nodes: {
    a: {
      text: 'Buboy strokes the machine. "Wanda only needs a little more time. I have already put 48,000 into her. I cannot stop now, then it was all for nothing!"',
      options: [
        { say: '"The 48,000 are gone, whatever you do. If you did not have her: would you buy her today?"', to: 'b', good: 1, why: 'The only question that helps. What is gone is gone.' },
        { say: '"That was really stupid of you"', to: 'c', good: 0, why: 'He knows it. That is why he is polishing.' },
        { say: '"You will manage, simply believe in it"', to: 'c', good: 0.1, why: 'He has believed in it for eleven months.' },
      ],
    },
    c: {
      text: 'He turns away from you and polishes faster. "Nobody understands Wanda." After a while he says quietly: "She costs me 2,000 a month. For the storage."',
      options: [
        { say: 'Sit down next to him. "Shall we calculate it together? Only the next twelve months"', to: 'b', good: 1, why: 'Not against him, but next to him. With a pencil.' },
        { say: '"Then sell her to me for 1,000"', to: 'b', good: 0.1, why: 'You do not make a deal with somebody who is sad.' },
        { say: 'Leave him alone', to: 'b', good: 0.3, why: 'For today. But the storage costs money tomorrow as well.' },
      ],
    },
    b: {
      text: 'You calculate: 12 months, 24,000 for storage, about 10 waffles. And there is an offer: a resort in Bohol wants to buy Wanda for 22,000. He says: "But she cost 48,000!"',
      options: [
        { say: '"In a year you either have 22,000 more, or 24,000 less. That is a difference of 46,000"', to: 'd', good: 1, why: 'That is nearly the price of a Wanda. He has just understood it, you can see it.' },
        { say: '"Ask for 48,000, or keep her"', to: 'd', good: 0.1, why: 'The resort does not care what he once paid.' },
        { say: '"Do what your heart says"', to: 'd', good: 0.1, why: 'His heart has named her. That is why he asked you.' },
      ],
    },
    d: {
      clock: 'Three days later',
      text: 'Wanda is on a ship to Bohol. Buboy has 22,000 pesos and a new idea. "Listen! A machine for ..." He stops. He takes out a small notebook. What does he write in it?',
      options: [
        { say: '"First ten customers, then the machine. And before I begin: when do I stop?"', good: 1, why: 'For this sentence he paid 26,000 pesos. Others pay more for a course.' },
        { say: '"Never have an idea again"', good: 0.1, why: 'That would be a pity. One of a hundred is wonderful.' },
        { say: '"Next time a bigger one"', good: 0, why: 'Oh, Buboy.' },
      ],
    },
  },
  after: 'He came to me and said: "Lola, I have learned something." Then he showed me a photo of Wanda at the beach. The resort sends him one every week.',
};
