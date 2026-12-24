import type { BlankJob, ChartJob, CountJob, SheetJob, SqlJob, StoryJob } from '../../work/types';
import { isFormula, near } from '../../work/sheet';

export const pandas: BlankJob = {
  kind: 'blank',
  id: 'da-pandas',
  title: 'Twelve files, every Monday',
  who: 'kat',
  brief: 'You have done this by hand for four Mondays in a row. Open twelve files, copy, paste, add up. Now teach it to a program. Most of it is here already.',
  minutes: 10,
  level: 3,
  learn: 'da-python',
  lang: 'Python',
  file: 'monday.py',
  code: "import pandas as pd\nfrom pathlib import Path\n\nparts = [pd.{{1}}(f) for f in Path('week').glob('*.csv')]\nsales = pd.concat(parts)\n\n# clean\nsales = sales.{{2}}()\nsales = sales[sales['qty'] {{3}} 0]\n\n# one line per store, the best on top\nresult = (sales.{{4}}('store')['amount']\n               .sum()\n               .sort_values(ascending={{5}}))\n\nprint(result.head(3))\nresult.to_csv('monday.csv')",
  gaps: [
    { hint: 'It reads a file with commas in it', options: [['read_csv', 1, 'Reads one file into a table'], ['open', 0, 'pandas has no open. That is plain Python, and gives you only text'], ['to_csv', 0, 'That one writes a file. At the end you need it']] },
    { hint: 'The file from Colon always comes twice', options: [['drop_duplicates', 1, 'Rows that are exactly the same stay only once'], ['dropna', 0, 'That throws out empty fields, not doubles'], ['delete', 0, 'There is no such thing here']] },
    { hint: 'Only rows with at least one piece', options: [['>', 1, 'More than zero'], ['<', 0, 'Then only the mistakes are left'], ['==', 0, 'Only the rows with nothing in them']] },
    { hint: 'Like GROUP BY in SQL, written as one word', accept: ['groupby'], why: 'Makes piles, one for each store' },
    { hint: 'We want the biggest on top. Is that ascending?', options: [['False', 1, 'Not ascending means: from big to small'], ['True', 0, 'Then the weakest store stands on top'], ["'desc'", 0, 'That is SQL. Here it wants True or False']] },
  ],
  runs: [
    { ask: 'python monday.py', out: 'store\nGenSan     4647.0\nDavao      3312.5\nColon      2791.5', gaps: [1, 2, 3, 4, 5], bad: 'Something is not right yet. Read the hint of the gap that you were unsure about.' },
    { ask: 'With the double file from Colon', out: 'Colon      2791.5   (counted once)', gaps: [2], bad: 'Colon      5583.0   (counted twice)' },
  ],
  after: 'Eight seconds. For four weeks you have been a human copy machine, and now you are the one who builds them.',
};

export const stacked: ChartJob = {
  kind: 'chart',
  id: 'da-stack',
  title: 'What are the months made of?',
  who: 'faye',
  brief: 'I want to see two things at once: how the whole thing develops, and what it consists of. Rice, snacks, drinks. In one picture. Is that possible, or am I dreaming again?',
  minutes: 5,
  learn: 'da-which',
  ask: 'She wants the total per month, and in it the parts of the three categories.',
  x: ['Jan', 'Feb', 'Mar', 'Apr'],
  series: [
    { name: 'Rice', values: [8, 5, 7, 6] },
    { name: 'Snacks', values: [5, 4, 4, 5] },
    { name: 'Drinks', values: [2, 2, 3, 4] },
  ],
  unit: 'thousand pesos',
  right: ['stack'],
  not: { pie: 'Four pies next to each other? Nobody can compare them.', line: 'Three lines show each part. The total is nowhere to be seen.', scatter: 'Nothing here depends on something else.', bar: 'Twelve single bars. You see the parts, but not the whole.' },
  says: [
    ['Rice goes up and down, drinks grow every month', 1, 'What moves, and what keeps growing.'],
    ['Sales by category and month', 0.3, 'Yes. And what do you see?'],
    ['Drinks sell the most', 0, 'Rice is the biggest part in every month.'],
  ],
  after: 'Possible! And drinks grow. In April it gets hot. I will put a fridge next to the cash desk.',
};

export const simpson: CountJob = {
  kind: 'count',
  id: 'da-simpson',
  title: 'Both are better, and still worse?',
  who: 'kat',
  brief: 'This one has made professors sweat. Two cashiers, Jun and Mia. Who is better at selling the Suki card? Calculate it slowly. And then look very closely.',
  minutes: 9,
  level: 3,
  learn: 'da-corr',
  paper: { look: 'form', head: 'Cards sold in June', table: { head: ['', 'Asked', 'Said yes'], rows: [['Jun, regulars', '100', '60'], ['Jun, tourists', '900', '90'], ['Mia, regulars', '900', '450'], ['Mia, tourists', '100', '5']] }, foot: 'Jun works at the harbor, Mia in the old town' },
  asks: [
    { q: 'Regulars: how many percent said yes to Jun?', is: 60, unit: 'percent', hint: '60 of 100.', why: '60 of 100. And Mia: 450 of 900, 50 percent' },
    { q: 'Tourists: how many percent said yes to Jun?', is: 10, unit: 'percent', hint: '90 of 900.', why: '90 of 900. And Mia: 5 of 100, 5 percent. So Jun is better with both' },
    { q: 'All together: how many percent said yes to Jun? He asked 1,000 people', is: 15, unit: 'percent', hint: '60 + 90, divided by 1,000.', why: '150 of 1,000' },
    { q: 'And to Mia, all together? She asked 1,000 as well', is: 45.5, unit: 'percent', hint: '450 + 5, divided by 1,000.', why: '455 of 1,000. In total Mia looks three times better, only because she meets more regulars' },
  ],
  after: 'Jun is better with regulars AND with tourists, and in the total he looks terrible. It is called Simpson\'s paradox. If somebody shows you one total, ask what is inside.',
};

export const cohort: SheetJob = {
  kind: 'sheet',
  id: 'da-cohort',
  title: 'The pail with the hole',
  who: 'faye',
  brief: 'We win new customers every month, and still there are not more. Kat said: "Look at the cohorts." I nodded. What are cohorts?',
  minutes: 13,
  level: 2,
  learn: 'da-cohort',
  name: 'Who comes back?',
  cols: ['First purchase', 'New', 'Again after 1 month', 'Again after 2 months', 'After 1 month, share', 'After 2 months, share'],
  rows: [
    ['January', 200, 84, 70],
    ['February', 240, 96, 72],
    ['March', 500, 110, 75],
    ['April', 460, 92, 60],
  ],
  tools: ['fill'],
  goals: [
    { text: 'In E2: which share of the people from January came back after one month?', hint: '=C2/B2', done: (s) => near(s, 'E2', 0.42) && isFormula(s, 'E2'), solve: [['set', 'E2', '=C2/B2']] },
    { text: 'In F2: and after two months? Also as a share of the new ones', hint: 'Divide by B2 again, not by C2: =D2/B2', done: (s) => near(s, 'F2', 0.35) && isFormula(s, 'F2'), solve: [['set', 'F2', '=D2/B2']] },
    { text: 'Both for all four months', hint: 'Copy E2 down to E5, then F2 down to F5.', done: (s) => [0.42, 0.4, 0.22, 0.2].every((n, i) => near(s, `E${i + 2}`, n)) && [0.35, 0.3, 0.15, 60 / 460].every((n, i) => near(s, `F${i + 2}`, n, 0.001)), solve: [['fill', 'E2', 'E5'], ['fill', 'F2', 'F5']] },
    { text: 'In B7: how many people would have come back in March if it had been as good as in January?', hint: 'The new ones of March times the share of January: =B4*E2', done: (s) => near(s, 'B7', 210) && isFormula(s, 'B7'), solve: [['set', 'B7', '=B4*E2']] },
  ],
  after: '210 instead of 110. In March we had that huge discount, and all of them came only for that. The hole is my discount. I need a coffee.',
};

export const regions: SqlJob = {
  kind: 'sql',
  id: 'da-regions',
  title: 'Three regions, seven categories',
  who: 'ruben',
  brief: 'The trucks are planned by region. I want to know what each region really eats. And then I want to know where we earn, not only where we sell.',
  minutes: 14,
  level: 3,
  learn: 'da-model',
  db: 'suki',
  goals: [
    { text: 'For the Visayas: each category and its sales, without sale 1100, the biggest on top', answer: "SELECT p.category, SUM(s.amount) AS total FROM sales s JOIN stores st ON st.id = s.store_id JOIN products p ON p.id = s.product_id WHERE st.region = 'Visayas' AND s.id <> 1100 GROUP BY p.category ORDER BY total DESC", hint: 'Two JOINs: stores for the region, products for the category', ordered: true },
    { text: 'Region and profit: SUM of qty x (price - cost) for each region, without 1100', answer: 'SELECT st.region, SUM(s.qty * (p.price - p.cost)) FROM sales s JOIN stores st ON st.id = s.store_id JOIN products p ON p.id = s.product_id WHERE s.id <> 1100 GROUP BY st.region', hint: 'SUM(s.qty * (p.price - p.cost)), grouped by st.region', why: 'Compare it with the sales: a lot of rice means a lot of sales and little profit' },
    { text: 'Name of each store and its sales per square meter, without 1100, the best on top. Round it to one decimal', answer: 'SELECT st.name, ROUND(SUM(s.amount) / st.size_sqm, 1) AS per_sqm FROM sales s JOIN stores st ON st.id = s.store_id WHERE s.id <> 1100 GROUP BY st.name, st.size_sqm ORDER BY per_sqm DESC', hint: 'ROUND(SUM(s.amount) / st.size_sqm, 1), GROUP BY st.name, st.size_sqm', ordered: true, why: 'GenSan makes the most out of every square meter' },
  ],
  after: 'GenSan again! I have hired the manager in GenSan because he laughed at my joke. Best joke of my life.',
};

export const nightFile: StoryJob = {
  kind: 'story',
  id: 'da-night',
  title: 'Eleven files instead of twelve',
  who: 'kat',
  brief: 'It is 6:10, your phone vibrates. "Load finished with warnings." In an hour Ruben looks at his page. What do you do?',
  minutes: 6,
  learn: 'da-pipe',
  start: 'a',
  nodes: {
    a: {
      clock: '6:10',
      text: 'The log says: 11 of 12 files loaded. Missing: Cubao. The dashboard shows minus 14 percent for yesterday.',
      options: [
        { say: 'First put a note on the dashboard: "Cubao is missing, in progress". Then look for the file', to: 'b', good: 1, why: 'A number that looks right and is not is worse than an empty page.' },
        { say: 'Look for the file, nobody is awake yet', to: 'b', good: 0.7, why: 'Ruben is awake. He has been calling Cubao since 6:05.' },
        { say: 'Go back to sleep, tomorrow it will be there', to: 'c', good: 0, why: 'And today he asks Cubao why they have not sold anything.' },
      ],
    },
    b: {
      text: 'The file is there, at the source. But it has a new name for a column: "Total" instead of "amount". What now?',
      options: [
        { say: 'Load it with the new name, only for Cubao, only for yesterday. Then call and ask if the others will change as well', to: 'd', good: 1, why: 'Fixed for today, and you find out what is coming tomorrow.' },
        { say: 'Rename the column by hand in the file', to: 'd', good: 0.4, why: 'Works today. And tomorrow at 6:10 your phone vibrates again.' },
        { say: 'Load everything again from the beginning', to: 'd', good: 0.1, why: 'If the pipe cannot run twice, you now have eleven stores double. Hello, 30 May.' },
      ],
    },
    c: {
      clock: '7:30',
      text: 'Ruben has called Cubao. Cubao has cried. Kat has called you. What do you say?',
      options: [
        { say: '"I saw the warning and did not do anything. I will fix it now and call Cubao myself"', to: 'b', good: 0.8, why: 'Short, true, and you clean up yourself.' },
        { say: '"The system has a problem"', to: 'b', good: 0.1, why: 'It told you about it at 6:10.' },
      ],
    },
    d: {
      text: 'All twelve are in, the numbers fit. What do you build so that the next one is easier?',
      options: [
        { say: 'A check before loading: right columns? 12 files? If not, the page says it by itself, and nothing is loaded halfway', good: 1, why: 'The page warns before anybody believes it.' },
        { say: 'A louder ring tone', good: 0.2, why: 'You would be awake faster. That is all.' },
        { say: 'A mail to all stores: never change anything!', good: 0.3, why: 'They will read it. In about six weeks.' },
      ],
    },
  },
  after: 'At 6:15 there was a yellow note on the page. Ruben has read it and went to have breakfast. That is all we want.',
};
