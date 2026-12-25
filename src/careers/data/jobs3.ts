import { script } from '../../work/google';
import type { BlankJob, CodeJob, HuntJob, InboxJob, LogRow, LogsJob, StoryJob } from '../../work/types';

/** Power Query, Power BI and Apps Script: the reports that make themselves. */

const tools: InboxJob = {
  kind: 'inbox',
  id: 'da-tools',
  title: 'Who gets a robot?',
  who: 'kat',
  brief: 'I have collected what we do by hand every week. Nine things! Not everything needs a robot, and not every robot is the same one. Which tool for which job?',
  minutes: 6,
  learn: 'da-auto',
  rules: ['Power Query: get files, clean them, put them together. Always the same steps', 'Power BI: numbers that many people look at and want to click through', 'Apps Script: something happens by itself in Google Sheets, mails, forms', 'By hand: once only, or somebody has to think'],
  acts: ['Power Query', 'Power BI', 'Apps Script', 'By hand'],
  mails: [
    { from: 'List', subject: 'Twelve files on Monday', body: 'Every store sends an Excel file. Delete the empty rows, fix the dates, put everything into one table.', act: 'Power Query', why: 'The same steps every week. Record them once, then press "Refresh".' },
    { from: 'List', subject: 'Twelve store managers', body: 'All of them ask for sales, compared with last year, only for their own store. Every day.', act: 'Power BI', why: 'One report, twelve views, and everybody clicks for himself.' },
    { from: 'List', subject: 'Reminder for open invoices', body: 'The list is a Google Sheet. If something has been open for more than 7 days, Ruben wants a mail.', act: 'Apps Script', why: 'A small program inside of the sheet, that starts every Monday.' },
    { from: 'List', subject: 'Why did Baguio lose customers?', body: 'Once. For the board.', act: 'By hand', why: 'Nobody can automate a question that you ask for the first time.' },
    { from: 'List', subject: 'The form for damaged goods', body: 'Somebody fills in a Google form, and the warehouse should get a mail with the photo at once.', act: 'Apps Script', why: 'Something comes in, something goes out. A trigger does that.' },
    { from: 'List', subject: 'Price lists of 30 suppliers', body: 'Every month, thirty times the same columns, only the name is different.', act: 'Power Query', why: 'A folder with files is exactly what it was made for.' },
    { from: 'List', subject: 'Stock, at one glance', body: 'The buyers want to see which goods run out within 5 days. By store, by category, on the phone as well.', act: 'Power BI', why: 'Filters, drill down, phone view, and always fresh.' },
    { from: 'List', subject: 'Letter to a supplier who is angry', body: 'He wants to know why we have changed the order.', act: 'By hand', why: 'Automatic letters are the reason why people are angry.' },
    { from: 'List', subject: 'Date next to "sent"', body: 'In our shared Google Sheet somebody types "sent", and then the date next to it. Everybody forgets the date.', act: 'Apps Script', why: 'onEdit: as soon as somebody types "sent", the date writes itself.' },
  ],
  after: 'Two are left for people. That feels right.',
};

const query: BlankJob = {
  kind: 'blank',
  id: 'da-pquery',
  title: 'Record it once, press it forever',
  who: 'kat',
  brief: 'Twelve files, every Monday, always the same steps. In Power Query you usually click them. But behind every click there is one line of text, and one day you will have to repair one. So read it once, slowly.',
  minutes: 9,
  level: 2,
  learn: 'da-pq',
  lang: 'Power Query',
  file: 'monday.pq',
  code: 'let\n    Files    = Folder.{{1}}("S:\\Stores\\March"),\n    Tables   = List.Transform(Files[Content], each Csv.Document(_)),\n    Together = Table.{{2}}(Tables),\n    Heads    = Table.{{3}}(Together),\n\n    // the file from Colon always comes twice\n    Once     = Table.Distinct(Heads),\n\n    // only real sales\n    Real     = Table.SelectRows(Once, each [qty] {{4}} 0),\n\n    // Jan, Feb, Mar stand side by side. They should stand below each other\n    Long     = Table.{{5}}(Real, {"store", "product"}, "month", "amount")\nin\n    Long',
  gaps: [
    { hint: 'All files of a folder', accept: ['files'], why: 'Folder.Files gives you a list of everything that lies in there. Tomorrow also the new ones' },
    { hint: 'Put tables below each other. In the menu it is called "Append"', options: [['Combine', 1, 'Twelve tables become one long one'], ['Join', 0, 'That puts them next to each other, with a key'], ['AddColumn', 0, 'Another column. You want more rows']] },
    { hint: 'The first row contains the names of the columns', options: [['PromoteHeaders', 1, 'The first row becomes the heading'], ['RemoveFirstN', 0, 'Then the names are gone'], ['Sort', 0, 'Then the heading stands somewhere in the middle']] },
    { hint: 'More than nothing was sold', options: [['>', 1, 'Minus and zero fly out'], ['<', 0, 'Then only the mistakes are left'], ['=', 0, 'Only the rows without a sale']] },
    { hint: 'Columns become rows, all except for store and product', options: [['UnpivotOtherColumns', 1, 'And next month there is an April, and it still works'], ['Pivot', 0, 'That is the other direction: rows become columns'], ['Transpose', 0, 'That turns the whole table around, and nobody finds anything any more']] },
  ],
  runs: [
    { ask: 'Close and load', out: 'store    product   month  amount\nColon    Rice 5kg  Jan     41,200\nColon    Rice 5kg  Feb     38,900\nColon    Rice 5kg  Mar     44,010\n... 8,640 rows', gaps: [1, 2, 3, 5], bad: 'Expression.Error: a step does not get what it expects. Look at the gap that is marked.' },
    { ask: 'Smallest quantity?', out: '1', gaps: [4], bad: '-60. The mistakes are still in there.' },
  ],
  after: 'Monday, 9:01. "Refresh". Monday, 9:02: finished. And what do we do now until noon? Think. I have heard it is nice.',
};

const measures: BlankJob = {
  kind: 'blank',
  id: 'da-measures',
  title: 'Six numbers for every morning',
  who: 'kat',
  brief: 'The model in Power BI is ready: sales in the middle, stores, products and dates around it. Now the measures. Careful with "last year", and with dividing by zero. New stores have no last year.',
  minutes: 9,
  level: 2,
  learn: 'da-dax',
  lang: 'DAX',
  file: 'measures.dax',
  code: 'Sales = SUM ( sales[amount] )\n\nReceipts = {{1}} ( sales[receipt_id] )\n\nBasket = {{2}} ( [Sales], [Receipts] )\n\nSales Davao =\nCALCULATE (\n    [Sales],\n    {{3}}\n)\n\nSales last year =\nCALCULATE (\n    [Sales],\n    {{4}} ( dates[day] )\n)\n\nGrowth =\nDIVIDE ( [Sales] - [Sales last year], {{5}} )',
  gaps: [
    { hint: 'One receipt has many rows. Count every receipt only once', options: [['DISTINCTCOUNT', 1, 'Counts every number only once'], ['COUNT', 0, 'That counts rows. A receipt with 9 things would be 9 receipts'], ['SUM', 0, 'Adding up receipt numbers. A very big and very useless number']] },
    { hint: 'Divides, and stays calm if there is a zero below', accept: ['divide'], why: 'DIVIDE gives you an empty field instead of an error' },
    { hint: 'Only the store in Davao', options: [['stores[name] = "Davao"', 1, 'CALCULATE changes the filter, and calculates again'], ['sales = Davao', 0, 'sales is a table. And text needs quotation marks'], ['WHERE name = Davao', 0, 'That is SQL. Here the filter simply stands behind the comma']] },
    { hint: 'The same days, one year earlier', options: [['SAMEPERIODLASTYEAR', 1, 'It moves whatever is selected by one year'], ['TODAY', 0, 'That is one single day'], ['LASTDATE', 0, 'Only the last day. Then you compare a month with a Tuesday']] },
    { hint: 'Growth compared with what?', options: [['[Sales last year]', 1, 'The old value stands below'], ['[Sales]', 0, 'That would be the share of today. A popular mistake'], ['100', 0, 'Then it depends on how big the store is']] },
  ],
  runs: [
    { ask: 'March, all stores', out: 'Sales             4,812,300\nReceipts             21,870\nBasket               220.04\nSales Davao         611,900\nSales last year   4,415,000\nGrowth                 9.0%', gaps: [1, 2, 3, 4, 5], bad: 'One of the numbers cannot be right. Read the hint of the marked gap.' },
    { ask: 'GenSan, opened in January', out: 'Sales               288,400\nSales last year     (empty)\nGrowth              (empty)', gaps: [2, 4], bad: 'Growth: infinity. Ruben has already ordered champagne.' },
  ],
  after: 'Ruben has it on his phone now. He has looked at it eleven times since breakfast. I have created a monster.',
};

const model: HuntJob = {
  kind: 'hunt',
  id: 'da-star',
  title: 'Twice as much as the cash desk says',
  who: 'kat',
  brief: 'The new report shows 9.6 million for March. The cash desks say 4.8. Exactly half! Here is the list of everything that is connected in the model. Two lines are to blame.',
  minutes: 6,
  level: 2,
  learn: 'da-bi',
  ask: 'Which two lines make rows multiply?',
  source: { look: 'note', head: 'How it should be', text: ['Facts only connect to dimensions, never to other facts', 'In a dimension every key stands exactly once', 'Direction: from the dimension to the facts'] },
  lines: [
    'sales[store_id] to stores[store_id], many to one',
    'sales[day] to dates[day], many to one',
    'sales[day] to targets[day], many to many, both directions',
    'dates: one row for each day, 2024 to 2026',
    'stores: 13 rows for 12 stores, S07 stands in there twice',
    'products: 240 rows, every id once',
    'Sales = SUM ( sales[amount] )',
  ],
  wrong: [
    { at: 2, why: 'Two fact tables, connected directly. Every sale meets every target of the day, and is counted again and again. Both should hang on dates.' },
    { at: 4, why: 'If a key stands in a dimension twice, it is not a dimension any more. Everything from S07 is doubled.' },
  ],
  after: 'S07 is Iloilo. It has been renamed, and somebody has added the new name instead of changing the old one. I know who it was. It was me.',
};

const R = (time: string, report: string, status: string, sec: number, error = ''): LogRow => ({ time, report, status, sec: String(sec), error: error || '-' });
const refresh: LogsJob = {
  kind: 'logs',
  id: 'da-refresh',
  title: 'The report from Friday',
  who: 'm:Ruben Salvacion',
  brief: 'My numbers have not changed since Friday. Either all of our customers are on vacation, or your report is asleep. The history of the last days stands in Power BI, Kat says you can read that.',
  minutes: 6,
  learn: 'da-service',
  fields: ['report', 'status', 'sec', 'error'],
  rows: [
    R('Fri 06:00', 'Daily sales', 'ok', 41),
    R('Fri 06:00', 'Stock', 'ok', 38),
    R('Sat 06:00', 'Daily sales', 'failed', 3, 'Column "amount" not found'),
    R('Sat 06:00', 'Stock', 'ok', 40),
    R('Sun 06:00', 'Daily sales', 'failed', 3, 'Column "amount" not found'),
    R('Sun 06:00', 'Stock', 'failed', 2, 'Password of the data source has expired'),
    R('Mon 06:00', 'Daily sales', 'failed', 3, 'Column "amount" not found'),
    R('Mon 06:00', 'Stock', 'ok', 39),
  ],
  goals: [
    { text: 'Which report has failed three times in a row?', is: ['daily sales', 'sales'], hint: 'status=failed', why: 'Daily sales, since Saturday. The one that Ruben looks at' },
    { text: 'It fails after 3 seconds, always in the same way. Which column is it looking for?', is: ['amount', '"amount"'], hint: 'The column "error".', why: '"amount". Somebody has renamed it in the source. The report still asks for the old name' },
    { text: 'The other failure on Sunday had another reason. What had expired?', is: ['password', 'the password', 'password of the data source'], hint: 'report=Stock status=failed', why: 'The password of the account that reads the stock database. Kat has renewed it on Sunday evening, in pajamas' },
    { text: 'Does the report "Stock" need a repair today? yes or no', is: ['no', 'n', 'hindi'], hint: 'What happened to it on Monday?', why: 'Monday was fine again. But an account for robots should not have a password that dies on a Sunday without a warning' },
  ],
  after: 'So "amount" is called "total" now. Who renames something like that on a Friday evening? ... Oh. Hello, Faye.',
};

/* ------------------------------------------------- code that really runs */

const reader: CodeJob = {
  kind: 'code',
  id: 'da-gsread',
  title: 'The sheet learns to add up',
  who: 'kat',
  brief: 'Your first script in Google Sheets! Extensions, Apps Script, and then you write JavaScript that can read and write cells. This one should add up everything that has been paid. It is only eight lines. And it really runs, press the button.',
  minutes: 12,
  level: 2,
  learn: 'da-script',
  place: 'Suki orders, Google Sheets',
  files: script(
    `function total() {
  const file = SpreadsheetApp.getActive();
  const orders = file.getSheetByName('Orders');

  // 1. Read everything that stands on the sheet
  const rows = [];

  // 2. Add up what has been paid.
  //    row[0] is the store, row[1] the amount, row[2] the status
  let sum = 0;

  // 3. Write the sum into the sheet "Report", cell B1

}
`,
    { Orders: [['Store', 'Amount', 'Status'], ['Quiapo', 1250, 'paid'], ['Iloilo', 980, 'paid'], ['Davao', 2140, 'open'], ['Baguio', 760, 'paid'], ['Cebu', 1890, 'paid'], ['Tondo', 430, 'open']], Report: [['Paid so far', '']] },
    [['Run total', "start('total')"]],
  ),
  goals: [
    { text: 'Read all rows of the sheet "Orders" at once', test: "run('total'), did.reads > 0", hint: 'orders.getDataRange().getValues() gives you a list of rows. Put it behind "const rows =".' },
    { text: 'Add up what is paid, and write it into "Report", cell B1', test: "run('total'), cell('Report', 'B1') === 4880", hint: "for (const row of rows) { if (row[2] === 'paid') sum += row[1]; } And then: file.getSheetByName('Report').getRange('B1').setValue(sum);" },
    { text: 'With other numbers it has to be right as well', test: "put('Orders', [['Store', 'Amount', 'Status'], ['Quiapo', 100, 'paid'], ['Davao', 50, 'open'], ['Cebu', 200, 'paid']]), run('total'), run('total'), cell('Report', 'B1') === 300", hint: 'Do not write the result by hand. And the sum begins at 0 inside of the function, every time.' },
  ],
  solution: {
    'Code.gs': `function total() {
  const file = SpreadsheetApp.getActive();
  const orders = file.getSheetByName('Orders');

  const rows = orders.getDataRange().getValues();

  let sum = 0;
  for (const row of rows) {
    if (row[2] === 'paid') sum += row[1];
  }

  file.getSheetByName('Report').getRange('B1').setValue(sum);
}
`,
  },
  after: 'It is alive! And do you see why everybody in the office is going to love you from tomorrow on? And why you must not tell them how easy it was?',
};

const mailer: CodeJob = {
  kind: 'code',
  id: 'da-gsmail',
  title: 'Every Monday at seven',
  who: 'kat',
  brief: 'Ruben forgets invoices. We do not. If something has been open for more than 7 days, he gets one mail with all of them in it. One! Not five. And if nothing is open, he hears nothing. That is the most important part.',
  minutes: 15,
  level: 3,
  learn: 'da-trigger',
  place: 'Suki invoices, Google Sheets',
  files: script(
    `function remind() {
  const sheet = SpreadsheetApp.getActive().getSheetByName('Invoices');
  const rows = sheet.getDataRange().getValues().slice(1); // without the heading

  // row[0] supplier, row[1] amount, row[2] status, row[3] days open
  const late = rows.filter((row) => true);

  // One mail to ruben@suki.example with the subject "Open invoices"
  // MailApp.sendEmail(to, subject, text)

}

// Runs once, by hand, and starts the clock
function setUp() {

}
`,
    { Invoices: [['Supplier', 'Amount', 'Status', 'Days open'], ['Sugbo Paper', 4200, 'open', 12], ['Bukid Fresh Eggs', 1850, 'paid', 30], ['Isla Fish', 7600, 'open', 3], ['Mabuhay Printing', 2300, 'open', 21], ['Kape Kanto', 950, 'paid', 8]] },
    [['Run remind', "start('remind')"], ['Run setUp', "start('setUp')"]],
  ),
  goals: [
    { text: 'Send one mail to ruben@suki.example with the subject "Open invoices"', test: "run('remind'), mails.length === 1 && mails[0].to === 'ruben@suki.example' && /open invoices/i.test(mails[0].subject)", hint: "MailApp.sendEmail('ruben@suki.example', 'Open invoices', text); The text can be anything for now." },
    { text: 'In it stand only the suppliers that are open for more than 7 days', test: "run('remind'), /Sugbo Paper/.test(mails[0].body) && /Mabuhay Printing/.test(mails[0].body) && !/Isla Fish|Kape Kanto|Bukid/.test(mails[0].body)", hint: "filter((row) => row[2] === 'open' && row[3] > 7). And for the text: late.map((row) => row[0] + ': ' + row[1]).join('\\n')" },
    { text: 'Nothing is late? Then no mail', test: "put('Invoices', [['Supplier', 'Amount', 'Status', 'Days open'], ['Isla Fish', 100, 'open', 2], ['Kape Kanto', 90, 'paid', 40]]), run('remind'), mails.length === 0", hint: 'if (late.length === 0) return; before you send anything.' },
    { text: 'setUp starts it every Monday at 7', test: "run('setUp'), triggers.length === 1 && triggers[0].fn === 'remind' && triggers[0].day === 'MONDAY' && triggers[0].hour === 7", hint: "ScriptApp.newTrigger('remind').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create();" },
  ],
  solution: {
    'Code.gs': `function remind() {
  const sheet = SpreadsheetApp.getActive().getSheetByName('Invoices');
  const rows = sheet.getDataRange().getValues().slice(1); // without the heading

  // row[0] supplier, row[1] amount, row[2] status, row[3] days open
  const late = rows.filter((row) => row[2] === 'open' && row[3] > 7);
  if (late.length === 0) return;

  const text = late.map((row) => row[0] + ': ' + row[1] + ' pesos, ' + row[3] + ' days').join('\\n');
  MailApp.sendEmail('ruben@suki.example', 'Open invoices', text);
}

// Runs once, by hand, and starts the clock
function setUp() {
  ScriptApp.newTrigger('remind').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create();
}
`,
  },
  after: 'Ruben has paid two invoices at 7:04. On a Monday. Before coffee. I have taken a screenshot.',
};

const onedit: CodeJob = {
  kind: 'code',
  id: 'da-gsedit',
  title: 'The date that writes itself',
  who: 'f:Faye Montemayor',
  brief: 'In our list somebody types "sent", and next to it there should be the date. Nobody ever does that. Can the sheet do it alone? But please, please only there. Last time somebody "helped", there were dates everywhere.',
  minutes: 14,
  level: 3,
  learn: 'da-trigger',
  place: 'Suki parcels, Google Sheets',
  files: script(
    `// Google calls this function by itself after every change.
// e.range is the cell that was changed, e.value is what stands in it now.
function onEdit(e) {
  const cell = e.range;
  const sheet = cell.getSheet();

}
`,
    { Parcels: [['Customer', 'What', 'Status', 'Sent on'], ['Cora', 'Rice 5 kg', 'new', ''], ['Owen', 'Pail, blue', 'new', ''], ['Fe', 'Mangoes', 'new', '']], Notes: [['Who', 'What', 'Status', 'Other'], ['Faye', 'Buy tape', 'new', '']] },
    [['Type "sent" into C2', "typeIn('Parcels', 'C2', 'sent')"], ['Type "new" into C2', "typeIn('Parcels', 'C2', 'new')"], ['Change B3', "typeIn('Parcels', 'B3', 'Pail, red')"]],
  ),
  goals: [
    { text: 'Somebody types "sent" into column C, and today\'s date appears in column D', test: "edit('Parcels', 'C2', 'sent'), cell('Parcels', 'D2') instanceof Date", hint: "if (e.value === 'sent') sheet.getRange(cell.getRow(), 4).setValue(new Date());" },
    { text: 'If anything else is typed in another column, nothing happens', test: "edit('Parcels', 'B3', 'sent'), cell('Parcels', 'D3') === ''", hint: 'if (cell.getColumn() !== 3) return; Column C is number 3.' },
    { text: 'If the status goes back to "new", the date disappears', test: "edit('Parcels', 'C2', 'sent'), edit('Parcels', 'C2', 'new'), cell('Parcels', 'D2') === ''", hint: 'else, and then clearContent() on the same cell in column D.' },
    { text: 'It only works on the sheet "Parcels"', test: "edit('Notes', 'C2', 'sent'), cell('Notes', 'D2') === ''", hint: "if (sheet.getName() !== 'Parcels') return; right at the beginning." },
  ],
  solution: {
    'Code.gs': `// Google calls this function by itself after every change.
// e.range is the cell that was changed, e.value is what stands in it now.
function onEdit(e) {
  const cell = e.range;
  const sheet = cell.getSheet();
  if (sheet.getName() !== 'Parcels' || cell.getColumn() !== 3) return;

  const date = sheet.getRange(cell.getRow(), 4);
  if (e.value === 'sent') date.setValue(new Date());
  else date.clearContent();
}
`,
  },
  after: 'IT WRITES BY ITSELF! I have typed "sent" twenty times, just to look at it. All of the parcels are sent now. Oh no.',
};

const macro: StoryJob = {
  kind: 'story',
  id: 'da-macro',
  title: 'The button that nobody understands',
  who: 'kat',
  brief: 'In accounting there is an Excel file with a big green button. A certain Rey built it, six years ago. Rey has been in Dubai for four years. Every month-end somebody presses the button and prays. Today the prayer did not help.',
  minutes: 7,
  learn: 'da-trust',
  start: 'a',
  nodes: {
    a: {
      clock: '09:10',
      text: '"Run-time error 9: Subscript out of range." The accountant is standing next to you. "Can you repair it? We need the numbers by three." What do you do first?',
      options: [
        { say: 'Make a copy of the file, and ask what exactly comes out at the end', to: 'b', good: 1, why: 'First save it, then understand it. And the goal is the numbers, not the button.' },
        { say: 'Open the code in the original, and change something until it works', to: 'c', good: 0, why: 'If it gets worse, you have nothing to go back to. On month-end.' },
        { say: 'Tell them that macros are old and that they should buy something new', to: 'c', good: 0.1, why: 'By three o\'clock?' },
      ],
    },
    b: {
      clock: '09:40',
      text: 'The error stops at this line: Sheets("Febuary").Select. Somebody has corrected the name of the sheet yesterday. For six years it was called "Febuary".',
      options: [
        { say: 'Give the sheet its old name back in the copy, run it, and compare the result with last month', to: 'd', good: 1, why: 'The smallest step that helps today. And you have checked if the result makes sense.' },
        { say: 'Correct the spelling in all 900 lines of the code', to: 'd', good: 0.3, why: 'Right, but not today. Every changed line can break something else.' },
        { say: 'Calculate everything by hand', to: 'd', good: 0.4, why: 'It would work until three. Next month it all begins again.' },
      ],
    },
    c: {
      clock: '10:30',
      text: 'Now it says something else, and the accountant is getting pale. Luckily there is a copy from last night on the server.',
      options: [
        { say: 'Get the copy, and begin again: what should come out, and where does it stop?', to: 'b', good: 0.8, why: 'Late, but the right way.' },
        { say: 'Go on, you are nearly there', good: 0, why: 'That is what the captain said as well.' },
      ],
    },
    d: {
      clock: '13:20',
      text: 'The numbers are right, two hours before the deadline. "You are a genius! Then until next month!" The accountant is already on the way back.',
      options: [
        { say: '"One moment. Next week I need an hour with you. I want to write down what this file does, and then we build it again in Power Query, so that everybody can read it."', good: 1, why: 'Today it was repaired. Next week it stops being a secret. That is the real job.' },
        { say: '"Until next month!"', good: 0.2, why: 'And next month it is you who prays. And one day you are in Dubai, too.' },
        { say: '"From now on only I am allowed to touch it."', good: 0.1, why: 'Congratulations. You are Rey now.' },
      ],
    },
  },
  after: 'I have written to Rey, by the way. He says hello, and he says: "What, they STILL use that?"',
};

export const AUTO = { tools, query, measures, model, refresh, reader, mailer, onedit, macro };
