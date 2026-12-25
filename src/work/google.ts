/**
 * The part of Google Apps Script that somebody needs in the first weeks: sheets, mail, triggers.
 * It runs next to the code of the player, and it complains in the same words as the real one.
 */
const GOOGLE = `
const did = { reads: 0, writes: 0 };
const mails = [];
const triggers = [];
const colNo = (x) => [...x.toUpperCase()].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
const colName = (n) => (n > 26 ? colName(Math.floor((n - 1) / 26)) : '') + String.fromCharCode(65 + ((n - 1) % 26));
class Cells {
  constructor(sheet, r, c, nr, nc) { Object.assign(this, { sheet, r, c, nr, nc }); }
  getValues() { did.reads++; return Array.from({ length: this.nr }, (_, i) => Array.from({ length: this.nc }, (_, j) => this.sheet.rows[this.r - 1 + i]?.[this.c - 1 + j] ?? '')); }
  getValue() { return this.getValues()[0][0]; }
  setValues(v) {
    if (!Array.isArray(v) || !Array.isArray(v[0])) throw new Error("The parameters (number[]) don't match the method signature for SpreadsheetApp.Range.setValues.");
    if (v.length !== this.nr) throw new Error('The number of rows in the data does not match the number of rows in the range. The data has ' + v.length + ' but the range has ' + this.nr + '.');
    if (v[0].length !== this.nc) throw new Error('The number of columns in the data does not match the number of columns in the range. The data has ' + v[0].length + ' but the range has ' + this.nc + '.');
    did.writes++;
    v.forEach((row, i) => row.forEach((x, j) => this.sheet.put(this.r + i, this.c + j, x)));
    draw();
    return this;
  }
  setValue(x) { return this.setValues(Array.from({ length: this.nr }, () => Array(this.nc).fill(x))); }
  clearContent() { return this.setValue(''); }
  clear() { return this.clearContent(); }
  getRow() { return this.r; }
  getColumn() { return this.c; }
  getLastRow() { return this.r + this.nr - 1; }
  getSheet() { return this.sheet; }
  getA1Notation() { return colName(this.c) + this.r; }
  setFontWeight() { return this; }
  setBackground() { return this; }
  setNumberFormat() { return this; }
}
class Sheet {
  constructor(name, rows) { this.name = name; this.rows = rows.map((r) => [...r]); }
  put(r, c, x) { while (this.rows.length < r) this.rows.push([]); const row = this.rows[r - 1]; while (row.length < c) row.push(''); row[c - 1] = x; }
  getName() { return this.name; }
  getLastRow() { let n = this.rows.length; while (n && this.rows[n - 1].every((x) => x === '')) n--; return n; }
  getLastColumn() { return Math.max(1, ...this.rows.map((r) => r.length)); }
  getDataRange() { return new Cells(this, 1, 1, Math.max(1, this.getLastRow()), this.getLastColumn()); }
  getRange(a, b, nr = 1, nc = 1) {
    if (typeof a === 'string') {
      const m = /^([A-Za-z]+)(\\d+)(?::([A-Za-z]+)(\\d+)?)?$/.exec(a);
      if (!m) throw new Error('Range not found');
      const [r, c] = [Number(m[2]), colNo(m[1])];
      return new Cells(this, r, c, m[3] ? (m[4] ? Number(m[4]) : this.getLastRow()) - r + 1 : 1, m[3] ? colNo(m[3]) - c + 1 : 1);
    }
    if (!(a > 0) || !(b > 0)) throw new Error('The starting row of the range is too small.');
    return new Cells(this, a, b, nr, nc);
  }
  appendRow(row) { if (!Array.isArray(row)) throw new Error("The parameters don't match the method signature for SpreadsheetApp.Sheet.appendRow."); did.writes++; this.rows.length = this.getLastRow(); this.rows.push([...row]); draw(); return this; }
  clear() { this.rows = []; draw(); return this; }
  clearContents() { return this.clear(); }
}
const BOOK = {
  sheets: Object.entries(DATA).map(([name, rows]) => new Sheet(name, rows)),
  getSheetByName(name) { return this.sheets.find((s) => s.name === name) ?? null; },
  getSheets() { return this.sheets; },
  getActiveSheet() { return this.sheets[0]; },
  insertSheet(name) { const s = new Sheet(name, []); this.sheets.push(s); draw(); return s; },
  toast(text) { console.log(text); },
};
const SpreadsheetApp = { getActive: () => BOOK, getActiveSpreadsheet: () => BOOK, getActiveSheet: () => BOOK.getActiveSheet(), flush() {}, getUi: () => ({ alert: (t) => console.log(t) }) };
const post = (a, subject, body) => {
  const m = typeof a === 'object' && a ? { to: a.to, subject: a.subject, body: a.body ?? a.htmlBody } : { to: a, subject, body };
  if (!m.to) throw new Error('Failed to send email: no recipient');
  mails.push({ to: String(m.to), subject: String(m.subject ?? ''), body: String(m.body ?? '') });
  draw();
};
const MailApp = { sendEmail: post, getRemainingDailyQuota: () => 100 - mails.length };
const GmailApp = { sendEmail: post };
const Logger = { log: (...a) => console.log(...a) };
const Session = { getScriptTimeZone: () => 'Asia/Manila', getActiveUser: () => ({ getEmail: () => 'alex@suki.example' }) };
const Utilities = { formatDate: (d) => d.toISOString().slice(0, 10), sleep() {} };
const ScriptApp = {
  WeekDay: Object.fromEntries(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((x) => [x, x])),
  newTrigger(fn) {
    const t = { fn };
    const b = { timeBased: () => b, everyDays: (n) => ((t.days = n), b), everyWeeks: (n) => ((t.weeks = n), b), everyHours: (n) => ((t.hours = n), b), onWeekDay: (d) => ((t.day = d), b), atHour: (h) => ((t.hour = h), b), nearMinute: () => b, create: () => { triggers.push(t); draw(); return t; } };
    return b;
  },
  getProjectTriggers: () => triggers,
  deleteTrigger: (t) => void triggers.splice(triggers.indexOf(t), 1),
};
const show = (x) => (x instanceof Date ? x.toISOString().slice(0, 10) : typeof x === 'number' ? x.toLocaleString('en-US') : String(x));
const el = (tag, content, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...[content].flat().filter((x) => x !== null)); return e; };
function draw() {
  const box = document.getElementById('book');
  if (!box) return;
  box.replaceChildren(
    ...BOOK.sheets.map((s) => {
      const n = s.getLastColumn();
      const head = el('tr', [el('th', ''), ...Array.from({ length: n }, (_, i) => el('th', colName(i + 1)))]);
      const rows = s.rows.map((r, i) => el('tr', [el('th', String(i + 1)), ...Array.from({ length: n }, (_, j) => el('td', show(r[j] ?? ''), typeof r[j] === 'number' ? 'n' : ''))]));
      return el('section', [el('h3', s.name), el('div', el('table', [head, ...rows]), 'grid')]);
    }),
    ...mails.map((m) => el('section', [el('h3', 'Mail to ' + m.to), el('b', m.subject), el('pre', m.body)], 'mail')),
    ...triggers.map((t) => el('p', 'Trigger: ' + t.fn + (t.day ? ', every ' + t.day.toLowerCase() : t.days ? ', every ' + (t.days > 1 ? t.days + ' days' : 'day') : t.hours ? ', every ' + t.hours + ' hours' : '') + ('hour' in t ? ', around ' + t.hour + ':00' : ''), 'trigger')),
  );
}
/* What the buttons and the checks use. */
const fnOf = (name) => { let f; try { f = (0, eval)(name); } catch { f = null; } if (typeof f !== 'function') throw new Error('Script function not found: ' + name); return f; };
const run = (name) => fnOf(name)();
const start = (name) => { try { run(name); console.log('Execution completed: ' + name); } catch (e) { console.error(e.name === 'Error' ? 'Exception: ' + e.message : e.name + ': ' + e.message); } };
const cell = (sheet, a) => { const r = BOOK.getSheetByName(sheet).getRange(a); return r.sheet.rows[r.r - 1]?.[r.c - 1] ?? ''; };
const put = (sheet, rows) => { BOOK.getSheetByName(sheet).rows = rows.map((r) => [...r]); draw(); };
const edit = (sheet, a, value) => { const range = BOOK.getSheetByName(sheet).getRange(a); const oldValue = cell(sheet, a); range.setValue(value); fnOf('onEdit')({ range, value, oldValue, source: BOOK }); };
const typeIn = (sheet, a, value) => { try { edit(sheet, a, value); } catch (e) { console.error(e.name + ': ' + e.message); } };
draw();
`;

const LOOK = `body{margin:0;padding:10px;font:15px/1.4 system-ui,sans-serif;color:#1b1e3c;background:#fff}
button{margin:0 6px 8px 0;padding:10px 14px;border:0;border-radius:8px;background:#14796b;color:#fff;font:600 15px system-ui}
h3{margin:10px 0 4px;font-size:14px;color:#14594f}
.grid{overflow-x:auto}
table{border-collapse:collapse;font-size:13px}
th{padding:3px 7px;border:1px solid #d3daf1;background:#edf0fb;color:#505680;font-weight:500}
td{padding:4px 8px;border:1px solid #d3daf1;white-space:nowrap}
.n{text-align:right}
.mail{margin-top:12px;padding:2px 12px 8px;border-left:5px solid #ff8a1f;background:#fff8ee}
.mail pre{margin:6px 0 0;white-space:pre-wrap;font:14px/1.4 system-ui}
.trigger{margin:12px 0 0;padding:8px 12px;border-radius:8px;background:#e2f6ea}`;

type Cell = string | number;
/** The files of an Apps Script exercise: the code, and hidden behind it the spreadsheet. */
export const script = (code: string, data: Record<string, Cell[][]>, buttons: [label: string, js: string][]) => [
  { name: 'Code.gs', text: code },
  {
    name: 'index.html',
    hidden: true,
    lock: true,
    text: `<!doctype html><style>${LOOK}</style>${buttons.map(([label, js]) => `<button onclick="${js.replace(/"/g, '&quot;')}">${label}</button>`).join('')}<div id="book"></div><script>const DATA = ${JSON.stringify(data)};${GOOGLE}</script><script src="Code.gs"></script>`,
  },
];
