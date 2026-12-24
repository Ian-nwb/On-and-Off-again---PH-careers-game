import type { CasesJob, ChainJob, ChartJob, CountJob, HuntJob, InboxJob, SheetJob, SqlJob, StoryJob, WriteJob } from '../../work/types';
import { isFormula, near, textAt } from '../../work/sheet';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

/* ------------------------------------------------------------ Monday */

const hello: SqlJob = {
  kind: 'sql',
  id: 'da-hello',
  title: 'Shake hands with the data',
  who: 'kat',
  brief: 'Welcome! Before anybody asks you anything, look at what we have. Twelve stores, half a year. Never calculate with a table that you have not looked in the eyes.',
  minutes: 10,
  learn: 'da-dirt',
  db: 'suki',
  goals: [
    { text: 'How many lines does the table sales have? One number', answer: 'SELECT COUNT(*) FROM sales', hint: 'SELECT COUNT(*) FROM sales' },
    { text: 'From which day to which day? Two numbers in one row: the first and the last day', answer: 'SELECT MIN(day), MAX(day) FROM sales', hint: 'MIN and MAX work with dates as well', why: 'January to June 2026' },
    { text: 'How many lines have no customer?', answer: 'SELECT COUNT(*) FROM sales WHERE customer_id IS NULL', hint: 'WHERE customer_id IS NULL', why: 'More than half are without a card. We know nothing about these people' },
    { text: 'Region, and how many stores there are in each', answer: 'SELECT region, COUNT(*) FROM stores GROUP BY region', hint: 'GROUP BY region' },
  ],
  after: 'Four questions, and you already know more about this table than the last intern after a week.',
};

const question: StoryJob = {
  kind: 'story',
  id: 'da-question',
  title: 'How are the stores doing?',
  who: 'kat',
  brief: 'Ruben comes in every Monday with this question. If you answer it directly, you will calculate until Friday. Try something else.',
  minutes: 5,
  learn: 'da-question',
  start: 'a',
  nodes: {
    a: {
      clock: 'Monday, 9:10',
      text: 'Ruben stands at your desk, jacket still on: "So, how are the stores doing?"',
      options: [
        { say: '"Good question. What would you like to decide this week?"', to: 'b', good: 1, why: 'Now he has to think. And you will find out what he needs.' },
        { say: '"Good!"', to: 'c', good: 0.1, why: 'All twelve? He will repeat that somewhere.' },
        { say: '"I will send you a report with everything"', to: 'c', good: 0.1, why: 'Forty pages, and he will still ask.' },
      ],
    },
    b: {
      text: '"Hm. I have money for one renovation this year. New shelves, new light. I do not know which store."',
      options: [
        { say: '"So: in which store would a renovation bring the most? How many people come there, and how much could be sold more?"', to: 'd', good: 1, why: 'You have turned a wish into something that can be calculated.' },
        { say: '"The one with the lowest sales, of course"', to: 'd', good: 0.2, why: 'Baguio, where no road leads to. New light for nobody.' },
        { say: '"That is not a data question"', to: 'd', good: 0.1, why: 'It is a wonderful one.' },
      ],
    },
    c: {
      clock: 'Tuesday, 14:00',
      text: 'He has your forty pages in front of him. "Very nice. But which store do I renovate now?"',
      options: [
        { say: '"I should have asked you that yesterday. Tell me what the renovation is supposed to achieve"', to: 'd', good: 0.8, why: 'One day lost, but now you are on the right way.' },
        { say: '"Page 23"', to: 'd', good: 0.1, why: 'It says nothing about renovations on page 23.' },
      ],
    },
    d: {
      text: '"Exactly. Until when can I have it?" You need the visitors per store, and Cubao sends its numbers only on Wednesdays.',
      options: [
        { say: '"Thursday noon. One page: three stores, what it costs, what it could bring. Is that enough for you?"', good: 1, why: 'A date with some air, a form, and a question back.' },
        { say: '"As soon as possible"', good: 0.2, why: 'He will ask tomorrow. And in the evening.' },
        { say: '"Tomorrow morning"', good: 0.2, why: 'Without Cubao? The biggest one?' },
      ],
    },
  },
  after: 'You did not calculate a single number, and it was the best work of the day.',
};

const middle: CountJob = {
  kind: 'count',
  id: 'da-mean',
  title: 'What does a normal customer spend?',
  who: 'faye',
  brief: 'For my campaign I need to know how much a normal customer spends. I have seven receipts here. Just the average, okay? How hard can it be?',
  minutes: 7,
  learn: 'da-mean',
  paper: { look: 'note', head: 'Seven receipts from Cubao', rows: [['1', '120'], ['2', '210'], ['3', '150'], ['4', '3,800 (a restaurant)'], ['5', '180'], ['6', '240'], ['7', '200']], foot: 'All of them on Saturday' },
  asks: [
    { q: 'What is the average, the mean, of the seven?', is: 700, unit: 'pesos', hint: 'Add up all of them: 4,900. Divide by 7.', why: '4,900 / 7 = 700. Nobody in this list has spent 700' },
    { q: 'And the median?', is: 200, unit: 'pesos', hint: 'Sort them: 120, 150, 180, 200, 210, 240, 3,800. Take the fourth.', why: 'Half spend less, half spend more: 200' },
    { q: 'What is the average without the restaurant? Two decimals.', is: 183.33, off: 0.01, unit: 'pesos', hint: '1,100 divided by 6.', why: '1,100 / 6 = 183.33. Close to the median' },
    { q: 'A discount from 500 pesos on: how many of the seven would get it?', is: 1, hint: 'Who has spent more than 500?', why: 'Only the restaurant. With the mean of 700 in mind, she would have thought: everybody' },
  ],
  after: 'So if I had taken the 700 ... the only one who gets my flyer discount is a restaurant. Okay. How hard can it be. I take it back.',
};

const lineChart: ChartJob = {
  kind: 'chart',
  id: 'da-line',
  title: 'Half a year on one picture',
  who: 'ruben',
  brief: 'I have two minutes before I talk to the bank. How has the year been so far? One picture. No tables, I am begging you.',
  minutes: 5,
  learn: 'da-which',
  ask: 'He wants to see how the sales of all stores have developed from January to June.',
  x: MONTHS,
  series: [{ name: 'Sales, all stores', values: [20620, 13705, 18121, 16999, 22925, 22172] }],
  unit: 'pesos',
  right: ['line', 'bar'],
  not: { pie: 'A pie shows parts of a whole. Six months are not slices, they follow each other.', scatter: 'Dots show how two numbers belong together. Here there is time and one number.', stack: 'There is nothing to stack, only one row of numbers.' },
  says: [
    ['After a weak February, sales have recovered: May and June are the best months of the year', 1, 'What, when, and it is true.'],
    ['Sales by month', 0.4, 'That stands on the axis. What does it say?'],
    ['Sales are rising all the time', 0.1, 'February and April do not agree.'],
  ],
  after: 'The bank lady said: "Finally somebody who shows me ONE chart." We got the loan.',
};

const mail: WriteJob = {
  kind: 'write',
  id: 'da-mail',
  title: 'Three sentences for Ruben',
  who: 'kat',
  brief: 'Your result: Cubao has the most customers and old shelves. A renovation costs 180,000 and could bring 25,000 more a month. Davao would cost the same and bring 12,000. The number of visitors in Cubao is an estimate, the counter at the door was broken in May. Write to him.',
  minutes: 6,
  learn: 'da-story',
  medium: 'mail',
  to: 'Ruben',
  subject: 'Renovation: my suggestion is Cubao',
  slots: [
    { ask: 'The first sentence', options: [['I would renovate Cubao: it could bring about 25,000 more a month, twice as much as Davao.', 1, 'The answer, in one line. He could stop reading now'], ['As discussed, I have looked at the data of all twelve stores from January to June.', 0.2, 'And? He is still waiting'], ['Please find the analysis attached.', 0.1, 'He opens attachments on Sundays. Never']] },
    { ask: 'The reason', options: [['Cubao has the most customers, and the 180,000 would be back after a bit more than seven months.', 1, 'Why, and when it pays off'], ['The regression shows a significant potential.', 0, 'He once had a potential, too. It went away'], ['Because the shelves there are ugly.', 0.3, 'True. Not a reason for 180,000']] },
    { ask: 'What is not certain', options: [['One thing is not exact: the visitor counter was broken in May, so I have estimated that month.', 1, 'He hears it from you, not from somebody else'], ['(Say nothing about it)', 0, 'And in October somebody finds out'], ['The data is terrible, it could all be wrong.', 0.2, 'Then why does he pay you?']] },
    { ask: 'What now', options: [['If you say yes by Friday, the shop fitter can begin in August. Shall I ask him for an offer?', 1, 'One decision, one date, one word is enough'], ['Let me know what you think.', 0.4, 'About what exactly?'], ['It is up to you.', 0.3, 'He knows that']] },
  ],
  after: 'Yes. And he can begin in August? Good. I like mails that end.',
};

/* ----------------------------------------------------------- Tuesday */

const february: SqlJob = {
  kind: 'sql',
  id: 'da-feb',
  title: 'February is too beautiful',
  who: 'kat',
  brief: 'Somebody has made a chart directly from the raw table. February: 151,705 pesos, seven times as much as any other month. Marketing has already bought a cake. Find out what happened before they eat it.',
  minutes: 12,
  learn: 'da-outlier',
  db: 'suki',
  goals: [
    { text: 'Sales per month: the month like 2026-02 and the sum of the amounts', answer: 'SELECT SUBSTR(day, 1, 7), SUM(amount) FROM sales GROUP BY SUBSTR(day, 1, 7)', hint: 'SUBSTR(day, 1, 7), SUM(amount), and GROUP BY the same thing' },
    { text: 'All columns of the 3 biggest sales in February, the biggest on top', answer: "SELECT * FROM sales WHERE day >= '2026-02-01' AND day < '2026-03-01' ORDER BY amount DESC LIMIT 3", hint: "WHERE day >= '2026-02-01' AND day < '2026-03-01', then sort by amount, down", ordered: true, why: 'Number 1100: 138,000 pesos in one line' },
    { text: 'What is it? Name of the product, qty and amount for sale number 1100', answer: 'SELECT p.name, s.qty, s.amount FROM sales s JOIN products p ON p.id = s.product_id WHERE s.id = 1100', hint: 'JOIN products p ON p.id = s.product_id WHERE s.id = 1100', why: '100 sacks of 25 kilos. Two and a half tons, on a Sunday evening' },
    { text: 'How much is the normal amount of February, without number 1100? One number', answer: "SELECT SUM(amount) FROM sales WHERE day >= '2026-02-01' AND day < '2026-03-01' AND id <> 1100", hint: 'The same period, AND id <> 1100', why: '13,705. The weakest month of all, not the best' },
  ],
  after: 'I called Colon. "Ah, that! I leaned on the zero key while I was sneezing." One sack. The cake was good anyway.',
};

const twins: SqlJob = {
  kind: 'sql',
  id: 'da-twins',
  title: 'The evening that happened twice',
  who: 'kat',
  brief: 'And if we are at it: on 30 May somebody clicked on "Upload" two times, the log says. Show me what is in there twice, and what it does to the month.',
  minutes: 12,
  level: 2,
  learn: 'da-double',
  db: 'suki',
  goals: [
    { text: 'How many sales are there on 2026-05-30?', answer: "SELECT COUNT(*) FROM sales WHERE day = '2026-05-30'", hint: "WHERE day = '2026-05-30'" },
    { text: 'For this day: store_id, product_id, qty and how often each combination is there', answer: "SELECT store_id, product_id, qty, COUNT(*) FROM sales WHERE day = '2026-05-30' GROUP BY store_id, product_id, qty", hint: 'GROUP BY all three columns, and COUNT(*)', why: 'Five combinations, each of them two times' },
    { text: 'All days with more than 5 sales: day and number', answer: 'SELECT day, COUNT(*) FROM sales GROUP BY day HAVING COUNT(*) > 5', hint: 'GROUP BY day HAVING COUNT(*) > 5', why: 'Only this one day. So it did not happen anywhere else' },
    { text: 'How much was really sold on this day? Half of the sum. One number', answer: "SELECT SUM(amount) / 2 FROM sales WHERE day = '2026-05-30'", hint: 'SUM(amount) / 2 for this day', why: '653 instead of 1,306. May was 653 pesos worse than in the report' },
  ],
  after: '653 pesos. Not much. But if one evening can be in there twice, a whole month can be as well. I will have the button changed.',
};

const dirt: HuntJob = {
  kind: 'hunt',
  id: 'da-dirt',
  title: 'What cannot be true?',
  who: 'kat',
  brief: 'A file from the new store in Zamboanga, typed by hand, because the cash register was not there yet. Prices: water 18, rice 5 kg 285, soap 32, chips 35. Look at it before it gets into the database.',
  minutes: 7,
  learn: 'da-dirt',
  ask: 'Five cells cannot be right. Tap them.',
  table: {
    head: ['Day', 'Product', 'Qty', 'Amount'],
    rows: [['2026-05-15', 'Bottled water', '6', '108.00'], ['2026-05-15', 'Rice 5 kg', '2', '57.00'], ['2026-05-32', 'Laundry soap', '3', '96.00'], ['2026-05-16', 'Banana chips', '-4', '140.00'], ['2026-05-16', 'Bottled water', 'twelve', '216.00'], ['2026-05-17', 'Laundry soap', '1', '32.00'], ['2025-05-17', 'Banana chips', '2', '70.00']],
  },
  wrong: [
    { at: [1, 3], why: '2 x 285 is 570. A zero is missing.' },
    { at: [2, 0], why: 'May has 31 days, also in Zamboanga.' },
    { at: [3, 2], why: 'Minus 4 bags, but 140 pesos in plus. One of the two is wrong. Ask if it was a return.' },
    { at: [4, 2], why: 'A word instead of a number. No program can add that up.' },
    { at: [6, 0], why: '2025. The store has only been open since 2026.' },
  ],
  after: 'The last one is the sneaky one. It would have landed in last year, and nobody would ever have found it.',
};

const survey: SheetJob = {
  kind: 'sheet',
  id: 'da-sheet',
  title: 'Six store managers, one table',
  who: 'faye',
  brief: 'I asked the managers how many visitors they had last week. Now I have six answers in six spellings. Can you make a table out of it that I can sort? And I need the conversion: how many of the visitors have bought?',
  minutes: 14,
  learn: 'da-tidy',
  name: 'Visitors, last week',
  cols: ['Store', 'Visitors', 'Receipts', 'Clean name', 'Conversion', 'Look at it?'],
  rows: [
    ['cubao', 1200, 780],
    [' DAVAO', 1000, 720],
    ['Colon ', 900, 540],
    ['quiapo', 1100, 495],
    ['gensan', 500, 410],
    ['LEGAZPI ', 400, 180],
  ],
  tools: ['fill', 'sort'],
  goals: [
    { text: 'In D2: the name, clean and with a capital at the front', hint: '=PROPER(TRIM(A2))', done: (s) => textAt(s, 'D2') !== '' && isFormula(s, 'D2', /TRIM|PROPER/i) && /^[A-Z][a-z]+$/.test(textAt(s, 'D2')), solve: [['set', 'D2', '=PROPER(TRIM(A2))']] },
    { text: 'In E2: the conversion, receipts divided by visitors', hint: '=C2/B2', done: (s) => isFormula(s, 'E2') && [0.65, 0.72, 0.6, 0.45, 0.82].some((n) => near(s, 'E2', n)), solve: [['set', 'E2', '=C2/B2']] },
    { text: 'Both for all six stores', hint: 'Copy D2 down to D7, then E2 down to E7.', done: (s) => [2, 3, 4, 5, 6, 7].every((r) => /^[A-Z][a-z]+$/.test(textAt(s, `D${r}`)) && isFormula(s, `E${r}`)), solve: [['fill', 'D2', 'D7'], ['fill', 'E2', 'E7']] },
    { text: 'Column F: "yes" if the conversion is below 0.5, otherwise "no"', hint: '=IF(E2<0.5,"yes","no"), then copy it down.', done: (s) => [2, 3, 4, 5, 6, 7].filter((r) => textAt(s, `F${r}`).toLowerCase() === 'yes').length === 2 && [2, 3, 4, 5, 6, 7].every((r) => /^(yes|no)$/i.test(textAt(s, `F${r}`))) && isFormula(s, 'F2', /IF/i), solve: [['set', 'F2', '=IF(E2<0.5,"yes","no")'], ['fill', 'F2', 'F7']] },
    { text: 'Sort it: the best conversion on top', hint: 'Tap a cell in column E, then Tools, Sort, big to small.', done: (s) => textAt(s, 'D2') === 'Gensan' && textAt(s, 'D3') === 'Davao', solve: [['sort', 'E', 'za']] },
  ],
  after: 'Gensan, 82 percent! The small one! And in Quiapo more than half walk out again with empty hands. I am taking the bus to Quiapo tomorrow.',
};

const fixIt: WriteJob = {
  kind: 'write',
  id: 'da-fix',
  title: 'Last month I sent you a wrong number',
  who: 'kat',
  brief: 'The report of last month said: May, 23,577 pesos. The right number is 22,924, because of the double upload. Eight people got it. Write to them. It is unpleasant for a minute, and then it is over.',
  minutes: 5,
  learn: 'da-honest',
  medium: 'mail',
  to: 'Everybody who got the May report',
  subject: 'Correction: sales in May were 22,924, not 23,577',
  slots: [
    { ask: 'First sentence', options: [['The number for May in my last report was wrong. Right is 22,924 pesos, not 23,577.', 1, 'Said. Both numbers, no fog'], ['There have been some small updates to the figures.', 0.1, 'Which ones? Now they do not trust any of them'], ['Due to a technical problem beyond our control, there may be deviations.', 0, 'May? Are there or are there not?']] },
    { ask: 'How it happened', options: [['The sales of 30 May had been uploaded twice.', 1, 'One sentence. Everybody understands it'], ['Somebody in Cebu did not pay attention.', 0, 'You sent the report'], ['I will spare you the details.', 0.3, 'One detail would be nice']] },
    { ask: 'What it changes', options: [['It does not change our conclusion: May is still the best month so far.', 1, 'That is what they really want to know'], ['Please check all your decisions again.', 0.1, 'Because of 653 pesos?'], ['It is not so bad.', 0.3, 'Says who, why?']] },
    { ask: 'What you do', options: [['From now on the report checks by itself for double days. The corrected version is attached.', 1, 'It cannot happen again, and here is the right one'], ['I will be more careful.', 0.3, 'Everybody always wants to be more careful'], ['Please delete this mail after reading.', 0, 'Now it gets interesting for everybody']] },
  ],
  after: 'Three of them wrote back: "Thank you for saying it." Do you know how often that happens? You have just become somebody whose numbers people believe.',
};

/* --------------------------------------------------------- Wednesday */

const baguio: SqlJob = {
  kind: 'sql',
  id: 'da-baguio',
  title: 'What is wrong with Baguio?',
  who: 'ruben',
  brief: 'The rent in Baguio goes up in September. I have a bad feeling about that store, but I do not trust my feelings before noon. What do the numbers say?',
  minutes: 14,
  level: 2,
  learn: 'da-why',
  db: 'suki',
  goals: [
    { text: 'Baguio is store 3. Its sales per month: month and sum', answer: 'SELECT SUBSTR(day, 1, 7), SUM(amount) FROM sales WHERE store_id = 3 GROUP BY SUBSTR(day, 1, 7)', hint: 'WHERE store_id = 3, then group by month', why: '1,958 in January. June is not even in the list' },
    { text: 'On which day was the last sale in Baguio?', answer: 'SELECT MAX(day) FROM sales WHERE store_id = 3', hint: 'MAX(day)' },
    { text: 'Is it only Baguio? Name of each store in Luzon and its sales since 2026-04-01', answer: "SELECT st.name, SUM(s.amount) FROM sales s JOIN stores st ON st.id = s.store_id WHERE st.region = 'Luzon' AND s.day >= '2026-04-01' GROUP BY st.name", hint: "JOIN stores st, WHERE st.region = 'Luzon' AND s.day >= '2026-04-01'", why: 'The other three are fine. It is not Luzon, it is Baguio' },
    { text: 'Which target did Baguio have in June? One number from the table targets', answer: "SELECT target FROM targets WHERE store_id = 3 AND month = '2026-06'", hint: "The table targets has store_id, month and target", why: '1,440 was the plan. The result was zero' },
  ],
  after: 'Zero. Not little. ZERO. Why did nobody tell me? Because it was not on the list, yes, I understand. Find out why. Please.',
};

const targets: SheetJob = {
  kind: 'sheet',
  id: 'da-target',
  title: 'Who has reached the target?',
  who: 'ruben',
  brief: 'June, seven stores, plan and result. Show me in percent who made it. And I want to see at once whom I have to call.',
  minutes: 12,
  learn: 'da-percent',
  name: 'June, target and result',
  cols: ['Store', 'Target', 'Result', 'Reached', 'Call?'],
  rows: [
    ['Davao', 1800, 3312.5],
    ['GenSan', 1260, 4647],
    ['Cubao', 1800, 1618],
    ['Colon', 1710, 2791.5],
    ['Mandaue', 1440, 827],
    ['Legazpi', 1260, 409],
    ['Tacloban', 1260, 945],
  ],
  money: 'BC',
  tools: ['fill', 'sort'],
  goals: [
    { text: 'In D2: result divided by target', hint: '=C2/B2', done: (s) => isFormula(s, 'D2') && [3312.5 / 1800, 4647 / 1260].some((n) => near(s, 'D2', n, 0.001)), solve: [['set', 'D2', '=C2/B2']] },
    { text: 'The same for all seven', hint: 'Copy D2 down to D8.', done: (s) => [2, 3, 4, 5, 6, 7, 8].every((r) => isFormula(s, `D${r}`)), solve: [['fill', 'D2', 'D8']] },
    { text: 'Column E: "call" if less than 0.8 was reached, otherwise "ok"', hint: '=IF(D2<0.8,"call","ok"), then copy it down.', done: (s) => [2, 3, 4, 5, 6, 7, 8].filter((r) => textAt(s, `E${r}`).toLowerCase() === 'call').length === 3 && isFormula(s, 'E2', /IF/i), solve: [['set', 'E2', '=IF(D2<0.8,"call","ok")'], ['fill', 'E2', 'E8']] },
    { text: 'In D10: all results together, divided by all targets together', hint: '=SUM(C2:C8)/SUM(B2:B8). Not the average of the percentages!', done: (s) => near(s, 'D10', 14550 / 10530, 0.001) && isFormula(s, 'D10', /SUM/i), solve: [['set', 'D10', '=SUM(C2:C8)/SUM(B2:B8)']] },
  ],
  after: 'Mandaue, Legazpi, Tacloban. And altogether 138 percent. So it is not the summer, as Legazpi has told me. Give me the phone.',
};

const why: StoryJob = {
  kind: 'story',
  id: 'da-why',
  title: 'The road to Baguio',
  who: 'kat',
  brief: 'The data says where and since when. It does not say why. Now you have to leave the database.',
  minutes: 6,
  learn: 'da-why',
  start: 'a',
  nodes: {
    a: {
      text: 'Sales in Baguio: fine until March, 72 pesos in April, 346 in May, nothing in June. Everybody in the office has a theory. What do you do first?',
      show: { k: 'chart', kind: 'line', x: MONTHS, series: [{ name: 'Baguio', values: [1958, 884.5, 1105, 72, 346, 0] }], unit: 'pesos' },
      options: [
        { say: 'Call the store', to: 'b', good: 1, why: 'Ana has been standing there for six months. She knows it.' },
        { say: 'Build a model with weather, tourists and prices', to: 'c', good: 0.2, why: 'Two weeks of work, and Ana would have told you in two minutes.' },
        { say: 'Take the theory of the boss', to: 'c', good: 0, why: 'He thinks that it is because of the new logo.' },
      ],
    },
    b: {
      clock: '10:20',
      text: 'Ana: "Finally somebody calls! A piece of the road has slid down the hill on 2 April. Only motorbikes get through. We sit here and play cards."',
      options: [
        { say: 'Check it: do the sales fall from exactly that day on, and what about the stores that you reach without this road?', to: 'd', good: 1, why: 'Her story predicts something. You look if it is true.' },
        { say: 'Write into the report: it is the road', to: 'd', good: 0.5, why: 'It probably is. But you can check it in two minutes, so do it.' },
        { say: 'Ask her why she did not report it', to: 'd', good: 0.2, why: 'She did. Three times. To an address that nobody reads.' },
      ],
    },
    c: {
      clock: 'A week later',
      text: 'Kat looks at your work. "Beautiful. Has anybody talked to Baguio?"',
      options: [
        { say: 'No. I will do that right now', to: 'b', good: 0.8, why: 'The most expensive phone call is the one that you make too late.' },
        { say: 'The model says that it is the logo with 61 percent', to: 'd', good: 0, why: 'The hill does not know our logo.' },
      ],
    },
    d: {
      text: 'It fits exactly: the last normal day was 1 April. The city says that the road opens "probably in July". What do you tell Ruben?',
      options: [
        { say: '"The store is not bad, it cannot be reached. If the road opens by the end of July, keep it. If not, give notice before the rent goes up. Until then Ana could sell online"', good: 1, why: 'Reason, two ways, a date, and even an idea.' },
        { say: '"Close Baguio, it sells nothing"', good: 0.2, why: 'Until March it did. And in July perhaps again.' },
        { say: '"It is because of the road"', good: 0.4, why: 'Right. And what should he do with it?' },
      ],
    },
  },
  after: 'Two minutes on the phone. I have seen people calculate for a month so that they did not have to call anybody.',
};

const slide: HuntJob = {
  kind: 'hunt',
  id: 'da-slide',
  title: "Faye's favourite slide",
  who: 'faye',
  brief: 'My slide for the board! I have worked on it all night. It is purple. The numbers are on top. Kat says that you should "have a look at it". Why does she say it like that?',
  minutes: 6,
  learn: 'da-lie',
  ask: 'Four things on this slide mislead people. Find them.',
  source: { look: 'note', head: 'The numbers', rows: [['Visitors of the app, April', '9,700'], ['Visitors of the app, May', '10,000'], ['Purchases, April', '291'], ['Purchases, May', '300'], ['The campaign ran', '1 to 31 May']] },
  lines: ['Title: Our app is EXPLODING', 'Chart: two bars, the axis begins at 9,600', 'Source: app statistics, April and May', 'Text: 300 visitors more than in April', 'Text: The conversion has risen thanks to purple', 'Unit: visitors per month', 'Text: At this speed we will have 40,000 next year', 'Small below: the campaign ran from 1 to 31 May'],
  wrong: [
    { at: 0, why: 'From 9,700 to 10,000 are 3 percent. That is not an explosion, that is a hiccup.' },
    { at: 1, why: 'Cut off at 9,600, the second bar looks four times as high. Bars begin at zero.' },
    { at: 4, why: '291 of 9,700 and 300 of 10,000: both exactly 3 percent. Purple did nothing.' },
    { at: 6, why: '300 more a month are 13,600 after a year, not 40,000.' },
  ],
  after: 'Oh. Three percent and three percent. I have been in love with a colour. Okay. We make a test, a real one. Will you help me?',
};

const bars: ChartJob = {
  kind: 'chart',
  id: 'da-bars',
  title: 'Seven stores for the notice board',
  who: 'ruben',
  brief: 'I want to hang up something in every store: how did all of them do in June? Everybody should find their own store in one second. And they should want to be further up.',
  minutes: 5,
  learn: 'da-draw',
  ask: 'He wants to compare the stores with each other.',
  x: ['GenSan', 'Davao', 'Colon', 'Quiapo', 'CDO', 'Cubao', 'Iloilo'],
  series: [{ name: 'Sales in June', values: [4647, 3312.5, 2791.5, 2649, 2414, 1618, 1053.5] }],
  unit: 'pesos',
  right: ['bar'],
  not: { line: 'A line connects things that follow each other. Between Davao and Colon there is only water.', pie: 'Seven slices. Quickly: which one is bigger, Colon or Quiapo?', scatter: 'There is only one number for each store.', stack: 'Nothing to stack here.' },
  says: [
    ['GenSan leads in June, with nearly three times as much as Cubao', 1, 'A winner, a comparison. In GenSan they will frame it.'],
    ['Ranking', 0.3, 'Of what, when?'],
    ['Iloilo is the worst', 0.1, 'True for these seven. And how does that feel when it hangs in Iloilo?'],
  ],
  after: 'GenSan has called: they want it bigger. And Cubao has called: they want to know who measured that.',
};

/* ---------------------------------------------------------- Thursday */

const abtest: CountJob = {
  kind: 'count',
  id: 'da-abtest',
  title: 'Purple against blue',
  who: 'faye',
  brief: 'We have done it properly! Half of the visitors saw blue, half saw purple, chosen by chance, for two weeks. Purple has won, right? RIGHT?',
  minutes: 9,
  learn: 'da-ab',
  paper: { look: 'screen', head: 'Test of the banner, 1 to 14 June', table: { head: ['Version', 'Visitors', 'Bought'], rows: [['A, blue', '4,800', '168'], ['B, purple', '5,000', '170']] }, foot: 'One purchase brings 60 pesos on average' },
  asks: [
    { q: 'Conversion of blue, in percent?', is: 3.5, off: 0.01, unit: 'percent', hint: '168 / 4,800.', why: '168 / 4,800 = 3.5 percent' },
    { q: 'Conversion of purple, in percent?', is: 3.4, off: 0.01, unit: 'percent', hint: '170 / 5,000.', why: '170 / 5,000 = 3.4 percent. More purchases, but also more visitors' },
    { q: 'If all 9,800 had seen blue: how many purchases would you expect?', is: 343, off: 0.5, hint: '3.5 percent of 9,800.', why: '9,800 x 0.035 = 343' },
    { q: 'And with purple for everybody? Round it.', is: 333, off: 0.5, hint: '3.4 percent of 9,800 are 333.2.', why: '333. Ten purchases less, probably just luck' },
  ],
  after: 'So purple has more purchases, and is still not better. And the difference is so small that it could be luck. I will change the text instead. In blue.',
};

const dots: ChartJob = {
  kind: 'chart',
  id: 'da-dots',
  title: 'Halo-halo weather',
  who: 'ruben',
  brief: 'My mother says: when it is hot, order more halo-halo kits. My warehouse says: that is superstition. I have the temperature and the sales of nine weeks. Who is right?',
  minutes: 5,
  learn: 'da-corr',
  ask: 'He wants to see if hotter weeks go together with more halo-halo.',
  x: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
  series: [
    { name: 'Degrees', values: [26, 27, 28, 29, 30, 31, 32, 34, 35] },
    { name: 'Halo-halo kits', values: [4, 3, 6, 7, 9, 9, 13, 16, 19] },
  ],
  right: ['scatter'],
  not: { line: 'Two lines with two different units. You see that both rise, but not how they belong together.', bar: 'Degrees and kits next to each other, as if they were the same thing.', pie: 'Which whole would that be a part of?', stack: 'Degrees on top of halo-halo? That melts.' },
  says: [
    ['The hotter the week, the more halo-halo: from 30 degrees on it doubles', 1, 'What goes together, and from when on it matters.'],
    ['Heat makes people buy halo-halo', 0.6, 'Very likely. The chart only shows that both rise together. Say it carefully.'],
    ['Temperature and halo-halo', 0.3, 'Yes, and? His mother is waiting.'],
  ],
  after: 'My mother has asked me to print it. It hangs above the fridge now. The warehouse has got a copy.',
};

const surveyStory: StoryJob = {
  kind: 'story',
  id: 'da-survey',
  title: '96 percent love us',
  who: 'faye',
  brief: '500 people answered! 96 percent are happy! I want to print it on all the bags: "96 percent love Suki". You only have to check the number, it is 480 out of 500.',
  minutes: 5,
  learn: 'da-sample',
  start: 'a',
  nodes: {
    a: {
      text: '480 of 500 are 96 percent, that is right. What do you want to know before it goes on two hundred thousand bags?',
      options: [
        { say: '"Whom did you ask, and how did you ask them?"', to: 'b', good: 1, why: 'The number is fine. The question is what is behind it.' },
        { say: '"The number is right, print it"', to: 'c', good: 0.1, why: 'She asked if the division is right. She meant: is it true?' },
        { say: '"500 are not enough"', to: 'b', good: 0.3, why: '500 would be plenty, if they were chosen well.' },
      ],
    },
    b: {
      text: '"In our fan club on social media. The question was: How much do you love our friendly stores? A lot, very much, or endlessly?"',
      options: [
        { say: '"Those are fans, and nobody could say no. Let us ask every 20th customer at the exit, in four stores, with an honest question"', to: 'd', good: 1, why: 'Other people, chance, another question. And a way that she can start with tomorrow.' },
        { say: '"That is worthless"', to: 'd', good: 0.3, why: 'It is. But now she does not listen any more.' },
        { say: '"Could we take 90 percent, to be careful?"', to: 'c', good: 0, why: 'You cannot repair a crooked number by making it smaller.' },
      ],
    },
    c: {
      clock: 'Three weeks later',
      text: 'A newspaper writes: "Suki asked its own fans." There is a photo of the bag. Faye is sitting there with her head in her hands. What do you say?',
      options: [
        { say: '"I should have asked more. Let us do it properly now, and publish what comes out, whatever it is"', to: 'd', good: 0.8, why: 'You share the blame, and you know what to do.' },
        { say: '"I only checked the division"', to: 'd', good: 0, why: 'That is true, and it is exactly the problem.' },
      ],
    },
    d: {
      text: 'The new survey: 402 people, chosen by chance, 71 percent satisfied. Many complain about the queue. What goes on the bag?',
      options: [
        { say: 'Nothing. But the queue goes to Ruben, with a chart: waiting time against satisfied customers', good: 1, why: 'The survey was not for the bag. It was for the people in the queue.' },
        { say: '"71 percent are satisfied"', good: 0.5, why: 'Honest. Not many would print it.' },
        { say: '"More than 70 percent love us"', good: 0.2, why: 'Satisfied is not in love. Ask my cousin.' },
      ],
    },
  },
  after: 'We have opened a second cash register in every store. In three months I will ask again. The same question, to other people. See? I am learning.',
};

const best: SqlJob = {
  kind: 'sql',
  id: 'da-best',
  title: 'What should be on the flyer?',
  who: 'faye',
  brief: 'Eight pages of flyer! I want the products that bring us the most. Not the ones that are the loudest. And who are our best customers? I want to send them a mango. Without number 1100, I know that story.',
  minutes: 15,
  level: 3,
  learn: 'sql-join',
  db: 'suki',
  goals: [
    { text: 'For each product: name, and what one piece earns us (price minus cost). The best on top', answer: 'SELECT name, price - cost AS profit FROM products ORDER BY profit DESC', hint: 'price - cost AS profit, then ORDER BY profit DESC', ordered: true, why: 'A big sack of rice earns 190 pesos, a bottle of water 11' },
    { text: 'Now for real: name and the total profit of the 3 best products. Total = qty x (price - cost), without sale 1100', answer: 'SELECT p.name, SUM(s.qty * (p.price - p.cost)) AS total FROM sales s JOIN products p ON p.id = s.product_id WHERE s.id <> 1100 GROUP BY p.name ORDER BY total DESC LIMIT 3', hint: 'SUM(s.qty * (p.price - p.cost)), JOIN products, WHERE s.id <> 1100, GROUP BY p.name', ordered: true, why: 'Halo-halo, rice, and pan de sal. The bread was on no flyer ever' },
    { text: 'Name and total amount of the 5 best customers, the best on top', answer: 'SELECT c.name, SUM(s.amount) AS total FROM sales s JOIN customers c ON c.id = s.customer_id GROUP BY c.name ORDER BY total DESC LIMIT 5', hint: 'JOIN customers c ON c.id = s.customer_id, GROUP BY c.name', ordered: true, why: 'Paolo Flores. He gets the biggest mango' },
  ],
  after: 'Pan de sal! On page one! And Paolo has written back that he shares the mango with his grandmother. I am crying. It is a professional crying.',
};

const privacy: StoryJob = {
  kind: 'story',
  id: 'da-privacy',
  title: 'Just the phone numbers',
  who: 'kat',
  brief: 'You will get requests like this one from nice people. Being nice is not a reason. Think of the forty people behind the rows.',
  minutes: 5,
  learn: 'da-honest',
  start: 'a',
  nodes: {
    a: {
      text: 'An agency writes: "Hi! Faye said you can send us the customer list, with name, mobile number and what they buy. For the campaign. We need it today." Faye is in a meeting.',
      options: [
        { say: 'Ask Faye what exactly is planned, and answer the agency that it will not be today', to: 'b', good: 1, why: 'A stranger, a big wish, and hurry. First talk to somebody you know.' },
        { say: 'Send it, Faye has allowed it', to: 'c', good: 0, why: 'Says the agency. And even if: it is not hers to give away.' },
        { say: 'Send only half of it', to: 'c', good: 0.1, why: 'Half of the people are people as well.' },
      ],
    },
    b: {
      text: 'Faye: "I only told them that you know the data. They want to send an SMS to people who buy a lot of diapers." What do you suggest?',
      options: [
        { say: '"We send it ourselves, only to those who agreed to get ads. The agency writes the text and never sees a name"', to: 'd', good: 1, why: 'She gets her campaign, and no list leaves the house.' },
        { say: '"Impossible, forget it"', to: 'd', good: 0.3, why: 'It is possible. Just not like that.' },
        { say: '"Okay, but please be careful with it"', to: 'd', good: 0, why: 'Careful is not a contract.' },
      ],
    },
    c: {
      clock: 'Two months later',
      text: 'A customer calls: "How does a debt collector know that I buy diapers? I have not even told my mother yet." What do you do?',
      options: [
        { say: 'Tell Kat and Dax from security at once, with everything that was sent, when and to whom', to: 'd', good: 0.8, why: 'It is bad. Every hour of silence makes it worse, and the law has deadlines.' },
        { say: 'Tell the customer that it must be a coincidence', to: 'd', good: 0, why: 'It is not, and you know it.' },
      ],
    },
    d: {
      text: 'Ruben asks: "Can we see which customers are pregnant? Then we could be the first with an offer." What do you say?',
      options: [
        { say: '"We probably could. But I would not. People would feel watched, and they would be right"', good: 1, why: 'Being able to do something is not a reason. A supermarket abroad has tried it, and it was in all the newspapers.' },
        { say: '"Sure, I will write the query"', good: 0, why: 'Imagine the first letter arriving at the wrong moment.' },
        { say: '"That is not allowed, I think"', good: 0.5, why: 'Think, or know? Health data is specially protected. Ask Dax, and say no until then.' },
      ],
    },
  },
  after: 'I have hired people because of their SQL and let them go because of things like that. Never the other way round.',
};

/* ------------------------------------------------------------ Friday */

const requests: InboxJob = {
  kind: 'inbox',
  id: 'da-requests',
  title: 'Everybody wants a number',
  who: 'kat',
  brief: 'Friday. At three the board meets, and everybody has suddenly remembered that you exist. What first, what later, what never?',
  minutes: 7,
  learn: 'da-desk',
  rules: ['Now: something is broken, or somebody decides today', 'Queue: useful, but it has time', 'Ask back: nobody can understand what is meant', 'Page: it is on the dashboard already, send the link', 'No: not allowed'],
  acts: ['Now', 'Into the queue', 'Ask back', 'Send the link', 'No'],
  mails: [
    { from: 'Colon, cash desk', subject: 'No sales since 8:40?', body: 'The dashboard shows zero for us, but there is a queue up to the door!', act: 'Now', why: 'Something is broken in the pipe, and it gets worse every minute.', fatal: ['Into the queue'] },
    { from: 'Ruben', subject: 'Board, 3 PM', body: 'I need sales by region, one picture. Can I have it by 2?', act: 'Now', why: 'He decides something with it today.' },
    { from: 'Purchasing', subject: 'Data', body: 'Hi, I need the data. Thanks!', act: 'Ask back', why: 'All of them? For what?' },
    { from: 'Suki Davao', subject: 'Our sales yesterday', body: 'Where can I see how much we sold yesterday?', act: 'Send the link', why: 'It is on the page, every morning at six.' },
    { from: 'Faye', subject: 'Idea!', body: 'Could we find out some time if people with a card buy more bread?', act: 'Into the queue', why: 'A nice question. Not today.' },
    { from: 'A cousin of the manager in Cubao', subject: 'Quick favour', body: 'Could you look up if my ex-wife still shops at Cubao, and when?', act: 'No', why: 'Never. Not for anybody. And tell Dax about it.', fatal: ['Now', 'Into the queue', 'Send the link'] },
    { from: 'Accounting', subject: 'May', body: 'Our May does not agree with yours. We have 22,924. You have 23,577.', act: 'Send the link', also: ['Now'], why: 'You sent a correction on Tuesday. They have the right one: send them the new report.' },
  ],
  after: 'You have said no once, sent a link twice, and saved Colon. That is a good Friday so far.',
};

const forecast: CountJob = {
  kind: 'count',
  id: 'da-forecast',
  title: 'How many kits for December?',
  who: 'ruben',
  brief: 'I have to order the gift boxes for December now, in China. Not too many, last time we had them until Easter. How many do we need?',
  minutes: 9,
  learn: 'da-forecast',
  paper: { look: 'note', head: 'Gift boxes sold', table: { head: ['', '2024', '2025'], rows: [['October', '100', '110'], ['November', '200', '220'], ['December', '800', '880']] }, foot: 'This year: October 126, November 252. A box costs 90, sells for 150. What is left over can only be thrown away' },
  asks: [
    { q: 'By how many percent did December grow from 2024 to 2025?', is: 10, off: 0.05, unit: 'percent', hint: '80 more, on 800.', why: '880 / 800 = 1.10' },
    { q: 'And this year: November against November of last year, in percent?', is: 14.5, off: 0.1, unit: 'percent', hint: '32 more, divided by 220. One decimal.', why: '252 / 220 = 1.145' },
    { q: 'What do you expect for December, if it grows by the same 14.5 percent? Round it.', is: 1008, off: 1, hint: '880 x 1.145.', why: '880 x 1.145 = 1,008' },
    { q: 'He orders 1,100 to be safe. If you are right with 1,008: how much money goes into the bin?', is: 8280, off: 90, unit: 'pesos', hint: '92 boxes too many, 90 pesos each.', why: '92 x 90 = 8,280. And 92 too few would cost 92 x 60 = 5,520. So rather a bit less than too much' },
  ],
  after: 'I will order 1,000. If they are gone on the 23rd, people will come earlier next year. My mother calls that marketing.',
};

const dash: CasesJob = {
  kind: 'cases',
  id: 'da-dash',
  title: 'Five numbers for seven in the morning',
  who: 'ruben',
  brief: 'I want one page on my phone. In the car, at a red light. My son has made one, with 25 numbers and an animation. I need glasses for it.',
  minutes: 6,
  learn: 'da-dash',
  rule: 'He wants to know every morning: Is everything okay? Compared with what? Where does it burn? Is it a trend or only a day? And can I trust the numbers?',
  need: { now: 'How much did we sell yesterday?', base: 'Is that good, compared with the target?', where: 'Which stores need help?', trend: 'Is it only yesterday, or for weeks?', fresh: 'From when is the data?' },
  options: [
    ['Sales yesterday, all stores', 'now'],
    ['Percent of the target, this month so far', 'base'],
    ['List: the stores below 80 percent of their target', 'where'],
    ['Line: sales of the last 90 days', 'trend'],
    ['Small below: data as of today, 6:00', 'fresh'],
    ['Sales since the foundation of the company', ''],
    ['Sales yesterday, in a second colour', 'now'],
    ['Number of visitors of the website of the competitor', ''],
    ['All 12 stores with all 16 products', ''],
    ['A 3D map that turns', ''],
  ],
  max: 5,
  noun: ['number', 'numbers'],
  why: 'Each of them answers one question, and none of them answers it twice.',
  after: 'I read it at one single red light. My son is offended. He says that the animation took him three days.',
};

const board: ChainJob = {
  kind: 'chain',
  id: 'da-board',
  title: 'The board meets at three',
  who: 'kat',
  brief: 'Three stations: the numbers, the picture, the words. Ruben goes in at three, with you. I will sit in the back and eat a biscuit. You can do this.',
  minutes: 30,
  due: 110,
  level: 3,
  learn: 'da-story',
  parts: [
    {
      kind: 'sql',
      id: 'da-board-1',
      title: 'The numbers',
      who: 'kat',
      brief: 'They want to know which region carries us. Without number 1100, of course. And they will ask about the new store.',
      minutes: 12,
      db: 'suki',
      goals: [
        { text: 'Sales for each region without sale 1100, the biggest on top', answer: 'SELECT st.region, SUM(s.amount) AS total FROM sales s JOIN stores st ON st.id = s.store_id WHERE s.id <> 1100 GROUP BY st.region ORDER BY total DESC', hint: 'JOIN stores, WHERE s.id <> 1100, GROUP BY st.region, sort down', ordered: true, why: 'Mindanao, although it has only four stores and one of them is new' },
        { text: 'Zamboanga opened on 15 May. Its sales per month: month and sum', answer: "SELECT SUBSTR(s.day, 1, 7), SUM(s.amount) FROM sales s JOIN stores st ON st.id = s.store_id WHERE st.name = 'Suki Zamboanga' GROUP BY SUBSTR(s.day, 1, 7)", hint: "WHERE st.name = 'Suki Zamboanga', or store_id = 12, grouped by month", why: '3,995 in two weeks, then 1,505. The opening offers are over' },
        { text: 'How many stores had more than 2,000 pesos of sales in June? One number', answer: "WITH t AS (SELECT store_id, SUM(amount) AS total FROM sales WHERE day >= '2026-06-01' GROUP BY store_id) SELECT COUNT(*) FROM t WHERE total > 2000", hint: 'First the sum per store for June, WITH t AS (...), then count those above 2,000', why: 'Five of twelve' },
      ],
    },
    {
      kind: 'chart',
      id: 'da-board-2',
      title: 'The picture',
      who: 'ruben',
      brief: 'One slide. Three regions. They are old and sit far away.',
      minutes: 4,
      ask: 'They want to compare the three regions, in the half year altogether.',
      x: ['Mindanao', 'Visayas', 'Luzon'],
      series: [{ name: 'Sales, January to June', values: [40212, 37568, 37413] }],
      unit: 'pesos',
      right: ['bar'],
      not: { pie: 'Three slices that are nearly the same size. Nobody can see who is ahead.', line: 'Mindanao does not turn into the Visayas over time.', scatter: 'One number for each region, nothing to relate it to.', stack: 'You want to compare them, not pile them up.' },
      says: [
        ['Mindanao leads, although it has the newest store. All three regions are close together', 1, 'What is surprising, and what is not dramatic. Honest.'],
        ['Mindanao crushes the others', 0.1, 'By 7 percent.'],
        ['Sales by region', 0.4, 'They can see that. What should they think?'],
      ],
    },
    {
      kind: 'write',
      id: 'da-board-3',
      title: 'What do you say?',
      who: 'kat',
      brief: 'You have one minute at the front. Four sentences. Then they ask.',
      minutes: 5,
      medium: 'note',
      to: 'The board',
      slots: [
        { ask: 'The answer', options: [['We are doing well: May and June were the best months of the year, and all three regions carry their part.', 1, 'They exhale. Now they listen'], ['I will begin with how the data was collected.', 0, 'Two of them look at their watches'], ['It is complicated.', 0.1, 'It always is. They know that']] },
        { ask: 'What they have to know', options: [['One store sells nothing: Baguio. The road there has been closed since April.', 1, 'The bad thing, short, with the reason'], ['There are small problems in some places.', 0.1, 'Which ones? Where?'], ['Baguio is a disaster.', 0.3, 'It is a hill on a road']] },
        { ask: 'What you suggest', options: [['If the road is not open by the end of July, we suggest to give notice before the rent rises in September.', 1, 'If, then, until when'], ['We should do something about it.', 0.1, 'Who, what, when?'], ['Close it today.', 0.3, 'And if it opens in July?']] },
        { ask: 'What is not certain', options: [['Zamboanga had a strong start, but six weeks are too short for a judgement.', 1, 'You do not promise what you cannot know. They will remember that'], ['Zamboanga will be our best store.', 0.1, 'After six weeks, with opening offers?'], ['Everything is certain.', 0, 'Nobody at this table believes in that']] },
      ],
    },
  ],
  after: 'They asked nine questions, and you said "I do not know, I will send it to you" twice. The chairwoman asked me afterwards where I found you. I have a contract in my bag. And half a biscuit.',
};

export const HAND = { hello, question, middle, lineChart, mail, february, twins, dirt, survey, fixIt, baguio, targets, why, slide, bars, abtest, dots, surveyStory, best, privacy, requests, forecast, dash, board };
