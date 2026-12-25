import type { Rng } from '../../game/engine/rng';
import type { BlankJob, Choice, LogRow, LogsJob } from '../../work/types';
import type { Family } from '../types';

type Level = 1 | 2 | 3;
const STORES = ['Quiapo', 'Tondo', 'Baguio', 'Naga', 'Colon', 'Iloilo', 'Davao', 'GenSan', 'Zamboanga', 'Bacolod'];
const n = (x: number) => x.toLocaleString('en-US');

/* ------------------------------------------------------------- measures */

interface Piece {
  title: string;
  brief: string;
  code: (g: number) => string;
  gaps: BlankJob['gaps'];
  run: (g: number[]) => BlankJob['runs'][number];
}
const DAX: ((r: Rng) => Piece)[] = [
  (r) => {
    const [name, col] = r.pick([['Customers', 'customer_id'], ['Receipts', 'receipt_id'], ['Products sold', 'product_id']] as const);
    const v = r.int(900, 9800);
    return {
      title: name,
      brief: `How many different ${name.toLowerCase()}, not how many rows`,
      code: (g) => `${name} = {{${g}}} ( sales[${col}] )`,
      gaps: [{ hint: 'Count every one of them only once', options: [['DISTINCTCOUNT', 1, 'Every value only once'], ['COUNT', 0, 'That counts rows, also the doubles'], ['SUM', 0, 'Adding up numbers of customers. Creative, but useless']] }],
      run: (g) => ({ ask: name, out: n(v), gaps: g, bad: n(v * r.int(6, 11)) }),
    };
  },
  (r) => {
    const s = r.pick(STORES);
    const v = r.int(180, 900) * 1000;
    return {
      title: `Only ${s}`,
      brief: `sales, but only for the store in ${s}`,
      code: (g) => `Sales ${s} =\n{{${g}}} ( [Sales], stores[name] = "${s}" )`,
      gaps: [{ hint: 'Calculate something, with another filter', accept: ['calculate'], why: 'First what, then under which condition' }],
      run: (g) => ({ ask: `Sales ${s}`, out: n(v), gaps: g, bad: 'The name of the function is not known.' }),
    };
  },
  (r) => {
    const a = r.int(300, 900) * 1000;
    const b = Math.round(a * r.pick([0.88, 0.94, 1.06, 1.12]));
    return {
      title: 'Last year',
      brief: 'the same period one year earlier',
      code: (g) => `Sales last year =\nCALCULATE ( [Sales], {{${g}}} ( dates[day] ) )`,
      gaps: [{ hint: 'The same days, one year earlier', options: [['SAMEPERIODLASTYEAR', 1, 'Moves whatever is selected by one year'], ['TOTALYTD', 0, 'That adds up since January'], ['LASTDATE', 0, 'That is only one single day']] }],
      run: (g) => ({ ask: 'Sales, and last year', out: `${n(a)}   ${n(b)}`, gaps: g, bad: `${n(a)}   ${n(Math.round(a / 28))}` }),
    };
  },
  (r) => {
    const v = r.int(1200, 6400) * 1000;
    return {
      title: 'Since January',
      brief: 'everything added up since January',
      code: (g) => `Sales this year =\n{{${g}}} ( [Sales], dates[day] )`,
      gaps: [{ hint: 'Year to date', options: [['TOTALYTD', 1, 'YTD: year to date'], ['SAMEPERIODLASTYEAR', 0, 'That looks back by one year'], ['AVERAGE', 0, 'An average is not a sum']] }],
      run: (g) => ({ ask: 'Sales since 1 January', out: n(v), gaps: g, bad: n(Math.round(v / 9)) }),
    };
  },
  (r) => {
    const a = r.int(120, 480);
    return {
      title: 'The average basket',
      brief: 'pesos per receipt, without an accident in a new store',
      code: (g) => `Basket = {{${g}}} ( [Sales], [Receipts] )`,
      gaps: [{ hint: 'Divides, and stays calm if there is a zero below', accept: ['divide'], why: 'Empty instead of infinity' }],
      run: (g) => ({ ask: 'Basket in a store without sales', out: `(empty), others ${a}.00`, gaps: g, bad: 'Infinity' }),
    };
  },
  (r) => {
    const p = r.int(6, 24);
    return {
      title: 'Share',
      brief: 'the share of everything, whichever store is chosen',
      code: (g) => `Share =\nDIVIDE ( [Sales], CALCULATE ( [Sales], {{${g}}} ( stores ) ) )`,
      gaps: [{ hint: 'Below stand all stores, also if only one is chosen', options: [['ALL', 1, 'Takes the filter away'], ['FILTER', 0, 'That adds one'], ['ONLY', 0, 'There is no such thing in DAX']] }],
      run: (g) => ({ ask: 'Share of one store', out: `${p}%`, gaps: g, bad: '100%, for every single store' }),
    };
  },
];
const dax = (r: Rng, level: Level): BlankJob => {
  const list = r.shuffle(DAX).slice(0, 1 + level).map((f) => f(r));
  let at = 0;
  const parts = list.map((p) => {
    const first = at + 1;
    at += p.gaps.length;
    return { ...p, text: p.code(first), at: p.gaps.map((_, i) => first + i) };
  });
  return {
    kind: 'blank',
    id: 'da-f',
    title: list.length > 2 ? `${list.length} measures before lunch` : `${list[0]!.title}, ${list[1]!.title.toLowerCase()}`.slice(0, 48),
    who: r.pick(['kat', 'm:Ruben Salvacion', 'f:Faye Montemayor']),
    brief: `${r.pick(['I need new measures for the report:', 'Can you write me these in Power BI?', 'The manager from ' + r.pick(STORES) + ' asks for this:'])} ${list.map((p) => p.brief).join('; ')}.`,
    minutes: 4 + list.length * 2,
    level,
    learn: 'da-dax',
    lang: 'DAX',
    file: 'measures.dax',
    code: `Sales = SUM ( sales[amount] )\n\n${parts.map((p) => p.text).join('\n\n')}`,
    gaps: parts.flatMap((p) => p.gaps),
    runs: parts.map((p) => p.run(p.at)),
    after: r.pick(['It turns with every click. As if by magic, but with brackets.', 'Read it aloud: it nearly sounds like a sentence.', 'Into the model with it. And give it a description, please.']),
  };
};

/* ---------------------------------------------------------- Apps Script */

const gs = (r: Rng, level: Level): BlankJob => {
  const [tab, what, col, name, limit, unit] = r.pick([
    ['Stock', 'products that run out', 3, 'low', r.int(3, 9) * 5, 'pieces'],
    ['Invoices', 'invoices that are late', 3, 'late', r.int(5, 14), 'days'],
    ['Orders', 'orders that are waiting', 2, 'waiting', r.int(2, 6), 'days'],
    ['Leave', 'requests without an answer', 3, 'open', r.int(2, 7), 'days'],
    ['Repairs', 'devices that have not come back', 2, 'missing', r.int(10, 30), 'days'],
  ] as [string, string, number, string, number, string][]);
  const less = tab === 'Stock';
  const day = r.pick(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'FRIDAY']);
  const hour = r.pick([6, 7, 8]);
  const to = r.pick(['ruben', 'kat', 'faye', 'warehouse']);
  const count = r.int(2, 6);
  const wrongSign: Choice = [less ? '>' : '<', 0, 'That is exactly the other ones'];
  const letter = 'ABCDEF'[col]!;
  const gaps: BlankJob['gaps'] = [
    { hint: `The tab "${tab}", by its name`, options: [['getSheetByName', 1, 'By its name. Exactly as it is written on the tab'], ['openSheet', 0, 'There is no such thing'], ['getRange', 0, 'That is for cells, not for tabs']] },
    { hint: 'Everything that stands in the cells, as a list of rows', accept: ['getValues'], why: 'getValues, with an s. Without it you only get one cell' },
    { hint: `${less ? 'Fewer than' : 'More than'} ${limit} ${unit}`, options: [[less ? '<' : '>', 1, less ? 'Fewer than' : 'More than'], wrongSign, ['=', 0, 'One = means "put into", not "compare"']] },
  ];
  let code = `function check() {\n  const file = SpreadsheetApp.getActive();\n  const sheet = file.{{1}}('${tab}');\n  const rows = sheet.getDataRange().{{2}}().slice(1);\n\n  // column ${letter}: ${unit}\n  const ${name} = rows.filter((row) => row[${col}] {{3}} ${limit});`;
  if (level > 1) {
    gaps.push({ hint: 'Nothing found? Then nobody gets a mail', options: [['return', 1, 'Out of the function, and quiet'], ['delete', 0, 'What do you want to delete?'], ['repeat', 0, 'Then it never stops']] });
    code += `\n  if (${name}.length === 0) {{4}};`;
  }
  const k = gaps.length + 1;
  gaps.push({ hint: 'Sends a mail', options: [['sendEmail', 1, 'To, subject, text'], ['write', 0, 'That is not its name'], ['appendRow', 0, 'That writes a row into the sheet']] });
  code += `\n\n  const text = ${name}.map((row) => row[0]).join('\\n');\n  MailApp.{{${k}}}('${to}@suki.example', '${tab}: ' + ${name}.length, text);\n}`;
  if (level > 2) {
    gaps.push({ hint: `Every week, on ${day.toLowerCase()}`, options: [['onWeekDay', 1, 'And then the day'], ['everyDays', 0, 'That is every day. People will hate you'], ['atHour', 0, 'That is the time, and it already stands there']] });
    code += `\n\nfunction setUp() {\n  ScriptApp.newTrigger('check').timeBased()\n    .{{${k + 1}}}(ScriptApp.WeekDay.${day}).atHour(${hour}).create();\n}`;
  }
  const all = gaps.map((_, i) => i + 1);
  return {
    kind: 'blank',
    id: 'da-f',
    title: `The sheet "${tab}" reports for duty`,
    who: r.pick(['kat', 'f:Faye Montemayor', 'm:Ruben Salvacion']),
    brief: `${r.pick(['Our Google Sheet should send a mail by itself:', 'I am tired of looking every day. Please a script that finds', 'One mail a week is enough for me. In it:'])} ${what}, ${less ? 'fewer than' : 'more than'} ${limit} ${unit}. ${r.pick(['Most of it is written already.', 'The one before you did not finish it.', 'Only the gaps are missing.'])}`,
    minutes: 5 + level,
    level,
    learn: level > 2 ? 'da-trigger' : 'da-script',
    lang: 'Apps Script',
    file: 'Code.gs',
    code,
    gaps,
    runs: [
      { ask: 'Run check', out: `Execution completed\nMail to ${to}@suki.example: "${tab}: ${count}"`, gaps: level > 2 ? all.slice(0, -1) : all, bad: r.pick(['TypeError: file is not what you think it is. Look at the marked gap.', 'Exception: something in the marked gap does not exist.']) },
      ...(level > 2 ? [{ ask: 'Run setUp', out: `Trigger: check, every ${day.toLowerCase()}, around ${hour}:00`, gaps: [all.length], bad: 'TypeError: that is not a function of a trigger.' }] : []),
    ],
    after: r.pick(['It has written to me! At night! I felt a little bit watched.', 'One thing less that I have to think of.', 'And now show Faye how it works. Slowly.']),
  };
};

/* -------------------------------------------------------- failed at six */

const REASONS: [error: string, word: string[], ask: string, why: string, seconds: number][] = [
  ['Column "qty" not found', ['qty', '"qty"'], 'Which column can it not find any more?', 'Somebody has renamed it in the source', 3],
  ['Column "store_id" not found', ['store_id', '"store_id"'], 'Which column can it not find any more?', 'Somebody has renamed it in the source', 3],
  ['Gateway is offline', ['gateway', 'the gateway'], 'What is offline?', 'The PC that opens the door to the database. Go and see if it is on', 60],
  ['Password of the data source has expired', ['password', 'the password'], 'What has expired?', 'Renew it, and next time use an account whose password does not expire', 2],
  ['File "week_12.xlsx" is locked for editing', ['week_12.xlsx', 'week_12', 'week 12'], 'Which file is somebody still working on?', 'Somebody has left it open overnight. Call, and then refresh', 12],
];
const failed = (r: Rng, level: Level): LogsJob => {
  const names = r.shuffle(['Daily sales', 'Stock', 'Targets', 'Staff hours', 'Online shop', 'Fresh goods']);
  const days = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon'];
  const bad = r.shuffle(REASONS).slice(0, 2);
  const since = r.int(1, 3);
  const rows: LogRow[] = [];
  const used = names.slice(0, 2 + level);
  const blip = r.int(0, 3);
  days.forEach((d, i) => {
    used.forEach((name, k) => {
      const broken = k === 0 && i >= since;
      const once = k === 1 && i === blip;
      const e = broken ? bad[0]! : once ? bad[1]! : null;
      rows.push({ time: `${d} 06:0${k}`, report: name, status: e ? 'failed' : 'ok', sec: String(e ? e[4] : r.int(24, 88)), error: e ? e[0] : '-' });
    });
  });
  const times = days.length - since;
  const goals: LogsJob['goals'] = [
    { text: 'Which report is broken again and again, and still today?', is: [used[0]!.toLowerCase(), used[0]!], hint: 'status=failed, and then count by "report".', why: `${used[0]}, ${times} times in a row` },
    { text: 'Since which day?', is: [days[since]!.toLowerCase(), { Fri: 'friday', Sat: 'saturday', Sun: 'sunday' }[days[since]!]!], hint: `report="${used[0]}", the first line with "failed".`, why: `${days[since]}. So the numbers in it are from ${days[since - 1]}` },
    { text: bad[0]![2], is: bad[0]![1], hint: 'The column "error".', why: bad[0]![3] },
  ];
  if (level > 1) goals.push({ text: `"${used[1]}" failed once as well. Does it need a repair today? yes or no`, is: ['no', 'n', 'hindi'], hint: `What is the last line for "${used[1]}"?`, why: 'It has been fine again since then. Keep an eye on it, but first the other one' });
  return {
    kind: 'logs',
    id: 'da-f',
    title: r.pick(['Old numbers', 'Six in the morning', 'Who is asleep here?', 'A report without news']),
    who: r.pick(['kat', 'm:Ruben Salvacion', 'f:Faye Montemayor']),
    brief: r.pick(['Something is wrong with my numbers, they are the same as last week. The refresh history is attached.', 'Nobody has noticed it for days. Which report is asleep, and why?', 'Five days, every morning at six. Find out what has stopped working.']),
    minutes: 4 + level,
    level,
    learn: 'da-service',
    fields: ['report', 'status', 'sec', 'error'],
    rows,
    goals,
    after: r.pick(['Repaired, refreshed, and an apology to everybody who has made decisions since then.', 'From now on the mail about failures goes to two people. And neither of them is on vacation.', 'And now put "data until" into the corner of the report. Then we notice it by ourselves.']),
  };
};

const fam = (id: string, name: string, line: string, make: Family['make'], from: number): Family => ({ id: `da-f-${id}`, name, line, from, make: (r, level) => ({ ...make(r, level), id: `da-f-${id}` }) });
export const auto: Family[] = [
  fam('dax', 'Measures for Power BI', 'DAX with holes in it', dax, 2),
  fam('gs', 'The sheet writes a mail', 'Apps Script with holes in it', gs, 2),
  fam('fresh', 'Failed at six', 'Why is the report asleep?', failed, 2),
];
