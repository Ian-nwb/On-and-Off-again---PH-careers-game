/** A small spreadsheet that really calculates. Row 1 holds the names of the columns. */

export type Value = string | number | boolean | Err;
export class Err {
  constructor(readonly code: '#DIV/0!' | '#VALUE!' | '#REF!' | '#NAME?' | '#N/A' | '#CIRC!') {}
  toString() {
    return this.code;
  }
}
export interface Sheet {
  /** What was typed, by address: "B2" -> "=C2*2". */
  cells: Record<string, string>;
  cols: number;
  rows: number;
}
export type SheetAct = ['set', string, string] | ['fill', string, string] | ['sort', string, 'az' | 'za'] | ['dupes', string] | ['replace', string, string, string];

export const letter = (c: number): string => (c >= 26 ? String.fromCharCode(64 + Math.floor(c / 26)) : '') + String.fromCharCode(65 + (c % 26));
export const colOf = (name: string): number => [...name.toUpperCase()].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
export const at = (c: number, r: number) => `${letter(c)}${r + 1}`;
export function where(address: string): [col: number, row: number] {
  const m = /^\$?([A-Za-z]{1,2})\$?(\d+)$/.exec(address)!;
  return [colOf(m[1]!), Number(m[2]) - 1];
}

export function newSheet(cols: string[], rows: (string | number)[][], spare = 4): Sheet {
  const cells: Record<string, string> = {};
  cols.forEach((name, c) => (cells[at(c, 0)] = name));
  rows.forEach((row, r) => row.forEach((v, c) => v !== '' && (cells[at(c, r + 1)] = String(v))));
  return { cells, cols: Math.max(cols.length, ...rows.map((r) => r.length)), rows: rows.length + 1 + spare };
}

/* -------------------------------------------------------------- reading */

type Token = { t: 'num' | 'str' | 'ref' | 'name' | 'op'; v: string };
function tokens(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const rest = src.slice(i);
    let m: RegExpExecArray | null;
    if ((m = /^\s+/.exec(rest))) i += m[0].length;
    else if ((m = /^"((?:[^"]|"")*)"/.exec(rest))) out.push({ t: 'str', v: m[1]!.replace(/""/g, '"') }), (i += m[0].length);
    else if ((m = /^(\d+\.?\d*|\.\d+)/.exec(rest))) out.push({ t: 'num', v: m[0] }), (i += m[0].length);
    else if ((m = /^\$?[A-Za-z]{1,2}\$?\d+(?![A-Za-z(])/.exec(rest))) out.push({ t: 'ref', v: m[0].toUpperCase() }), (i += m[0].length);
    else if ((m = /^\$?[A-Za-z]{1,2}(?=:\$?[A-Za-z]{1,2}(?![A-Za-z0-9(]))/.exec(rest)) || (out.at(-1)?.v === ':' && (m = /^\$?[A-Za-z]{1,2}(?![A-Za-z0-9(])/.exec(rest)))) out.push({ t: 'ref', v: m[0].toUpperCase() }), (i += m[0].length);
    else if ((m = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(rest))) out.push({ t: 'name', v: m[0].toUpperCase() }), (i += m[0].length);
    else if ((m = /^(<=|>=|<>|[-+*/^&=<>(),:%;])/.exec(rest))) out.push({ t: 'op', v: m[0] === ';' ? ',' : m[0] }), (i += m[0].length);
    else throw new Err('#NAME?');
  }
  return out;
}

const num = (v: Value): number => {
  if (v instanceof Err) throw v;
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v === '') return 0;
  const n = Number(v.replace(/[,\s]/g, '').replace(/%$/, ''));
  if (!Number.isFinite(n)) throw new Err('#VALUE!');
  return /%$/.test(v) ? n / 100 : n;
};
const str = (v: Value): string => {
  if (v instanceof Err) throw v;
  return typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v);
};
const truth = (v: Value): boolean => {
  if (v instanceof Err) throw v;
  return typeof v === 'string' ? v.toUpperCase() === 'TRUE' : !!v;
};
/** What a typed value means: 1,250 is a number and "Cebu" is a text. */
export function plain(text: string): Value {
  const s = text.trim();
  if (s === '') return '';
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$|^-?\d+(\.\d+)?$|^-?\.\d+$/.test(s) && !/^0\d/.test(s)) return Number(s.replace(/,/g, ''));
  if (/^-?\d+(\.\d+)?%$/.test(s)) return Number(s.slice(0, -1)) / 100;
  if (/^(true|false)$/i.test(s)) return s.toLowerCase() === 'true';
  return text;
}
const compare = (a: Value, b: Value): number => {
  if (a instanceof Err) throw a;
  if (b instanceof Err) throw b;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a === '' && typeof b === 'number') return -b;
  if (b === '' && typeof a === 'number') return a;
  if (typeof a === 'number') return -1;
  if (typeof b === 'number') return 1;
  return str(a).toLowerCase().localeCompare(str(b).toLowerCase());
};
/** ">=100", "<>Cebu", "Ce*" or simply a value. */
export function fits(v: Value, rule: Value): boolean {
  if (v instanceof Err) return false;
  const m = /^(<=|>=|<>|=|<|>)(.*)$/.exec(str(rule));
  const op = m?.[1] ?? '=';
  const want = m ? plain(m[2]!) : rule;
  if (op === '=' || op === '<>') {
    let same: boolean;
    if (typeof want === 'string' && /[*?]/.test(want)) same = new RegExp(`^${want.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`, 'i').test(str(v));
    else same = compare(v, want) === 0 && (v !== '' || want === '');
    return op === '=' ? same : !same;
  }
  if (typeof v !== typeof want) return false;
  const k = compare(v, want);
  return op === '<' ? k < 0 : op === '>' ? k > 0 : op === '<=' ? k <= 0 : k >= 0;
}

type Range = { grid: Value[][] };
type Arg = Value | Range;
const isRange = (a: Arg): a is Range => typeof a === 'object' && !(a instanceof Err);

class Calc {
  private readonly busy = new Set<string>();
  private readonly known = new Map<string, Value>();
  constructor(private readonly s: Sheet) {}

  cell(address: string): Value {
    const done = this.known.get(address);
    if (done !== undefined) return done;
    const text = this.s.cells[address] ?? '';
    if (!text.startsWith('=') || text.length < 2) {
      const v = plain(text);
      this.known.set(address, v);
      return v;
    }
    if (this.busy.has(address)) return new Err('#CIRC!');
    this.busy.add(address);
    let v: Value;
    try {
      const got = new Parser(tokens(text.slice(1)), this).all();
      v = isRange(got) ? (got.grid[0]?.[0] ?? '') : got;
    } catch (e) {
      v = e instanceof Err ? e : new Err('#VALUE!');
    }
    this.busy.delete(address);
    this.known.set(address, v);
    return v;
  }

  range(a: string, b: string): Range {
    const whole = /^\$?[A-Z]+$/;
    const clean = (x: string) => x.replace(/\$/g, '');
    const [c1, r1] = whole.test(a) ? [colOf(clean(a)), 0] : where(a);
    const [c2, r2] = whole.test(b) ? [colOf(clean(b)), this.s.rows - 1] : where(b);
    const grid: Value[][] = [];
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
      const row: Value[] = [];
      for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) row.push(this.cell(at(c, r)));
      grid.push(row);
    }
    return { grid };
  }
}

class Parser {
  private i = 0;
  constructor(
    private readonly list: Token[],
    private readonly calc: Calc,
  ) {}
  private get now() {
    return this.list[this.i];
  }
  private eat(v?: string): Token {
    const t = this.list[this.i];
    if (!t || (v !== undefined && t.v !== v)) throw new Err('#VALUE!');
    this.i++;
    return t;
  }
  all(): Arg {
    const v = this.comparison();
    if (this.now) throw new Err('#VALUE!');
    return v;
  }
  private one(a: Arg): Value {
    if (!isRange(a)) return a;
    if (a.grid.length === 1 && a.grid[0]!.length === 1) return a.grid[0]![0]!;
    throw new Err('#VALUE!');
  }
  private comparison(): Arg {
    let left = this.join();
    while (this.now?.t === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(this.now.v)) {
      const op = this.eat().v;
      const k = compare(this.one(left), this.one(this.join()));
      left = op === '=' ? k === 0 : op === '<>' ? k !== 0 : op === '<' ? k < 0 : op === '>' ? k > 0 : op === '<=' ? k <= 0 : k >= 0;
    }
    return left;
  }
  private join(): Arg {
    let left = this.sum();
    while (this.now?.v === '&' && this.now.t === 'op') {
      this.eat();
      left = str(this.one(left)) + str(this.one(this.sum()));
    }
    return left;
  }
  private sum(): Arg {
    let left = this.product();
    while (this.now?.t === 'op' && (this.now.v === '+' || this.now.v === '-')) {
      const op = this.eat().v;
      const [a, b] = [num(this.one(left)), num(this.one(this.product()))];
      left = op === '+' ? a + b : a - b;
    }
    return left;
  }
  private product(): Arg {
    let left = this.power();
    while (this.now?.t === 'op' && (this.now.v === '*' || this.now.v === '/')) {
      const op = this.eat().v;
      const [a, b] = [num(this.one(left)), num(this.one(this.power()))];
      if (op === '/' && b === 0) throw new Err('#DIV/0!');
      left = op === '*' ? a * b : a / b;
    }
    return left;
  }
  private power(): Arg {
    const left = this.unary();
    if (this.now?.t === 'op' && this.now.v === '^') {
      this.eat();
      return num(this.one(left)) ** num(this.one(this.power()));
    }
    return left;
  }
  private unary(): Arg {
    if (this.now?.t === 'op' && (this.now.v === '-' || this.now.v === '+')) {
      const op = this.eat().v;
      const v = num(this.one(this.unary()));
      return op === '-' ? -v : v;
    }
    let v = this.atom();
    while (this.now?.t === 'op' && this.now.v === '%') {
      this.eat();
      v = num(this.one(v)) / 100;
    }
    return v;
  }
  private atom(): Arg {
    const t = this.eat();
    if (t.t === 'num') return Number(t.v);
    if (t.t === 'str') return t.v;
    if (t.t === 'op' && t.v === '(') {
      const v = this.comparison();
      this.eat(')');
      return v;
    }
    if (t.t === 'ref') {
      if (this.now?.t === 'op' && this.now.v === ':') {
        this.eat();
        const b = this.eat();
        if (b.t !== 'ref') throw new Err('#REF!');
        return this.calc.range(t.v, b.v);
      }
      if (!/\d/.test(t.v)) throw new Err('#NAME?');
      return this.calc.cell(t.v.replace(/\$/g, ''));
    }
    if (t.t === 'name') {
      if (t.v === 'TRUE' || t.v === 'FALSE') return t.v === 'TRUE';
      if (this.now?.v !== '(') throw new Err('#NAME?');
      return this.call(t.v);
    }
    throw new Err('#VALUE!');
  }

  private call(name: string): Arg {
    this.eat('(');
    // IF and IFERROR must not fail because of the side that is not used.
    const args: (Arg | Err)[] = [];
    if (this.now?.v !== ')') {
      for (;;) {
        const from = this.i;
        try {
          args.push(this.now?.v === ',' || this.now?.v === ')' ? '' : this.comparison());
        } catch (e) {
          if (!(e instanceof Err)) throw e;
          args.push(e);
          this.i = from;
          this.skip();
        }
        if (this.now?.v !== ',') break;
        this.eat(',');
      }
    }
    this.eat(')');
    return run(name, args);
  }
  private skip() {
    let depth = 0;
    for (; this.now; this.i++) {
      if (this.now.v === '(' && this.now.t === 'op') depth++;
      if (this.now.t === 'op' && (this.now.v === ')' || this.now.v === ',') && depth === 0) return;
      if (this.now.v === ')' && this.now.t === 'op') depth--;
    }
  }
}

const flat = (args: Arg[]): Value[] => args.flatMap((a) => (isRange(a) ? a.grid.flat() : [a]));
/** Functions like SUM ignore texts in a range, but not a text that is typed as an argument. */
const numbers = (args: Arg[]): number[] => args.flatMap((a) => (isRange(a) ? a.grid.flat().flatMap((v) => (v instanceof Err ? num(v) : typeof v === 'number' ? [v] : [])) : a === '' ? [] : [num(a)]));
const list = (a: Arg | undefined): Value[] => (a === undefined ? [] : isRange(a) ? a.grid.flat() : [a]);
const single = (a: Arg | undefined, or?: Value): Value => {
  if (a === undefined || a === '') {
    if (or !== undefined) return or;
    if (a === undefined) throw new Err('#VALUE!');
  }
  if (isRange(a)) return a.grid[0]?.[0] ?? '';
  if (a instanceof Err) throw a;
  return a;
};
const round = (x: number, d: number, how: (n: number) => number) => {
  const k = 10 ** d;
  return how(Number((x * k).toPrecision(14))) / k;
};
/** Halves go away from zero, as in every spreadsheet. */
const half = (n: number) => Math.sign(n) * Math.round(Math.abs(n));

export const FUNCTIONS = ['SUM', 'AVERAGE', 'COUNT', 'COUNTA', 'COUNTBLANK', 'MIN', 'MAX', 'MEDIAN', 'ROUND', 'ROUNDUP', 'ROUNDDOWN', 'INT', 'ABS', 'MOD', 'IF', 'IFERROR', 'AND', 'OR', 'NOT', 'SUMIF', 'SUMIFS', 'COUNTIF', 'COUNTIFS', 'AVERAGEIF', 'VLOOKUP', 'XLOOKUP', 'INDEX', 'MATCH', 'LEFT', 'RIGHT', 'MID', 'LEN', 'TRIM', 'UPPER', 'LOWER', 'PROPER', 'CONCAT', 'CONCATENATE', 'TEXTJOIN', 'SUBSTITUTE', 'VALUE', 'STDEV', 'LARGE', 'SMALL', 'RANK'] as const;

function run(name: string, args: (Arg | Err)[]): Arg {
  const a = args as Arg[];
  if (name === 'IF') return truth(single(a[0])) ? value(a[1] ?? true) : value(a[2] ?? false);
  if (name === 'IFERROR') return a[0] instanceof Err ? value(a[1] ?? '') : isRange(a[0]!) && a[0].grid[0]?.[0] instanceof Err ? value(a[1] ?? '') : (a[0] ?? '');
  for (const x of a) if (x instanceof Err) throw x;
  switch (name) {
    case 'SUM':
      return tidy(numbers(a).reduce((s, x) => s + x, 0));
    case 'AVERAGE': {
      const n = numbers(a);
      if (!n.length) throw new Err('#DIV/0!');
      return tidy(n.reduce((s, x) => s + x, 0) / n.length);
    }
    case 'COUNT':
      return flat(a).filter((v) => typeof v === 'number').length;
    case 'COUNTA':
      return flat(a).filter((v) => v !== '').length;
    case 'COUNTBLANK':
      return flat(a).filter((v) => v === '').length;
    case 'MIN':
      return numbers(a).reduce((m, x) => Math.min(m, x), Infinity);
    case 'MAX':
      return numbers(a).reduce((m, x) => Math.max(m, x), -Infinity);
    case 'MEDIAN': {
      const n = numbers(a).sort((x, y) => x - y);
      if (!n.length) throw new Err('#N/A');
      const m = n.length >> 1;
      return n.length % 2 ? n[m]! : (n[m - 1]! + n[m]!) / 2;
    }
    case 'STDEV': {
      const n = numbers(a);
      if (n.length < 2) throw new Err('#DIV/0!');
      const mean = n.reduce((s, x) => s + x, 0) / n.length;
      return Math.sqrt(n.reduce((s, x) => s + (x - mean) ** 2, 0) / (n.length - 1));
    }
    case 'LARGE':
    case 'SMALL': {
      const n = numbers([a[0]!]).sort((x, y) => (name === 'LARGE' ? y - x : x - y));
      const v = n[num(single(a[1])) - 1];
      if (v === undefined) throw new Err('#N/A');
      return v;
    }
    case 'RANK': {
      const x = num(single(a[0]));
      const n = numbers([a[1]!]);
      return 1 + n.filter((y) => (truth(single(a[2], 0)) ? y < x : y > x)).length;
    }
    case 'ROUND':
      return round(num(single(a[0])), num(single(a[1], 0)), half);
    case 'ROUNDUP':
      return round(num(single(a[0])), num(single(a[1], 0)), (n) => Math.sign(n) * Math.ceil(Math.abs(n)));
    case 'ROUNDDOWN':
      return round(num(single(a[0])), num(single(a[1], 0)), Math.trunc);
    case 'INT':
      return Math.floor(num(single(a[0])));
    case 'ABS':
      return Math.abs(num(single(a[0])));
    case 'MOD': {
      const [x, y] = [num(single(a[0])), num(single(a[1]))];
      if (!y) throw new Err('#DIV/0!');
      return x - y * Math.floor(x / y);
    }
    case 'AND':
      return flat(a).every(truth);
    case 'OR':
      return flat(a).some(truth);
    case 'NOT':
      return !truth(single(a[0]));
    case 'COUNTIF':
      return list(a[0]).filter((v) => fits(v, single(a[1]))).length;
    case 'SUMIF':
    case 'AVERAGEIF': {
      const test = list(a[0]);
      const what = a[2] === undefined ? test : list(a[2]);
      const hits = test.flatMap((v, i) => (fits(v, single(a[1])) && typeof what[i] === 'number' ? [what[i] as number] : []));
      const total = hits.reduce((s, x) => s + x, 0);
      if (name === 'SUMIF') return tidy(total);
      if (!hits.length) throw new Err('#DIV/0!');
      return tidy(total / hits.length);
    }
    case 'COUNTIFS':
    case 'SUMIFS': {
      const sums = name === 'SUMIFS' ? list(a[0]) : null;
      const rules = a.slice(sums ? 1 : 0);
      const n = list(rules[0]).length;
      let total = 0;
      for (let i = 0; i < n; i++) {
        let ok = true;
        for (let k = 0; k + 1 < rules.length; k += 2) if (!fits(list(rules[k])[i] ?? '', single(rules[k + 1]))) ok = false;
        if (ok) total += sums ? (typeof sums[i] === 'number' ? (sums[i] as number) : 0) : 1;
      }
      return tidy(total);
    }
    case 'VLOOKUP': {
      const grid = a[1];
      if (!grid || !isRange(grid)) throw new Err('#VALUE!');
      const key = single(a[0]);
      const col = num(single(a[2])) - 1;
      if (col < 0 || col >= (grid.grid[0]?.length ?? 0)) throw new Err('#REF!');
      const near = a[3] === undefined || truth(single(a[3], false));
      let row: Value[] | undefined;
      if (near) for (const r of grid.grid) if (r[0] !== '' && compare(r[0]!, key) <= 0) row = r;
      if (!near) row = grid.grid.find((r) => compare(r[0]!, key) === 0);
      if (!row) throw new Err('#N/A');
      return row[col]!;
    }
    case 'XLOOKUP': {
      const i = list(a[1]).findIndex((v) => compare(v, single(a[0])) === 0);
      if (i < 0) {
        if (a[3] !== undefined) return single(a[3]);
        throw new Err('#N/A');
      }
      return list(a[2])[i] ?? '';
    }
    case 'MATCH': {
      const i = list(a[1]).findIndex((v) => compare(v, single(a[0])) === 0);
      if (i < 0) throw new Err('#N/A');
      return i + 1;
    }
    case 'INDEX': {
      const grid = a[0];
      if (!grid || !isRange(grid)) throw new Err('#VALUE!');
      const r = num(single(a[1], 1));
      const v = grid.grid.length === 1 && a[2] === undefined ? grid.grid[0]![r - 1] : grid.grid[r - 1]?.[num(single(a[2], 1)) - 1];
      if (v === undefined) throw new Err('#REF!');
      return v;
    }
    case 'LEFT':
      return str(single(a[0])).slice(0, num(single(a[1], 1)));
    case 'RIGHT': {
      const [s, n] = [str(single(a[0])), num(single(a[1], 1))];
      return n ? s.slice(-n) : '';
    }
    case 'MID':
      return str(single(a[0])).slice(num(single(a[1])) - 1, num(single(a[1])) - 1 + num(single(a[2])));
    case 'LEN':
      return str(single(a[0])).length;
    case 'TRIM':
      return str(single(a[0])).trim().replace(/ +/g, ' ');
    case 'UPPER':
      return str(single(a[0])).toUpperCase();
    case 'LOWER':
      return str(single(a[0])).toLowerCase();
    case 'PROPER':
      return str(single(a[0])).toLowerCase().replace(/(^|[^a-z\u00f1])([a-z\u00f1])/g, (_, b: string, ch: string) => b + ch.toUpperCase());
    case 'CONCAT':
    case 'CONCATENATE':
      return flat(a).map(str).join('');
    case 'TEXTJOIN':
      return flat(a.slice(2))
        .map(str)
        .filter((x) => !truth(single(a[1], true)) || x !== '')
        .join(str(single(a[0])));
    case 'SUBSTITUTE':
      return str(single(a[0])).split(str(single(a[1]))).join(str(single(a[2])));
    case 'VALUE':
      return num(single(a[0]));
    default:
      throw new Err('#NAME?');
  }
}
const value = (a: Arg | Err): Arg => {
  if (a instanceof Err) throw a;
  return a;
};
/** 0.1 + 0.2 should not look like 0.30000000000000004. */
const tidy = (n: number) => Number(n.toPrecision(13));

/* -------------------------------------------------------------- outside */

export const valueOf = (s: Sheet, address: string): Value => new Calc(s).cell(address.toUpperCase());
export function calculate(s: Sheet): Record<string, Value> {
  const calc = new Calc(s);
  const out: Record<string, Value> = {};
  for (const key of Object.keys(s.cells)) out[key] = calc.cell(key);
  return out;
}
export const numberAt = (s: Sheet, address: string): number => {
  const v = valueOf(s, address);
  return typeof v === 'number' ? v : NaN;
};
/** Right to the centavo. */
export const near = (s: Sheet, address: string, want: number, off = 0.006) => Math.abs(numberAt(s, address) - want) <= off;
export const textAt = (s: Sheet, address: string): string => String(valueOf(s, address));
export const isFormula = (s: Sheet, address: string, uses?: RegExp): boolean => {
  const text = s.cells[address] ?? '';
  return text.startsWith('=') && text.length > 1 && (!uses || uses.test(text));
};

export function setCell(s: Sheet, address: string, text: string): Sheet {
  const [c, r] = where(address);
  const cells = { ...s.cells };
  if (text === '') delete cells[address];
  else cells[address] = text;
  return { cells, cols: Math.max(s.cols, c + 1), rows: Math.max(s.rows, r + 1) };
}

/** Moves the references of a formula, except the ones that are nailed down with a dollar sign. */
export function shift(formula: string, dc: number, dr: number): string {
  if (!formula.startsWith('=')) return formula;
  return formula
    .split(/("[^"]*")/)
    .map((part, i) => (i % 2 ? part : part.replace(/(\$?)([A-Za-z]{1,2})(\$?)(\d+)(?![A-Za-z0-9(])/g, (_, fixC: string, c: string, fixR: string, r: string) => `${fixC}${fixC ? c.toUpperCase() : letter(Math.max(0, colOf(c) + dc))}${fixR}${fixR ? r : Math.max(1, Number(r) + dr)}`)))
    .join('');
}

/** Copies the first cell down or across, as you do with the little square in the corner. */
export function fillTo(s: Sheet, from: string, to: string): Sheet {
  const [c1, r1] = where(from);
  const [c2, r2] = where(to);
  const text = s.cells[from] ?? '';
  let out = s;
  for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) if (c !== c1 || r !== r1) out = setCell(out, at(c, r), shift(text, c - c1, r - r1));
  return out;
}

const lastRow = (s: Sheet): number => {
  let last = 0;
  for (const key of Object.keys(s.cells)) last = Math.max(last, where(key)[1]);
  return last;
};
/** The table without its head: from row 2 to the last row that has something in the first column. */
function body(s: Sheet): { rows: string[][]; end: number } {
  const rows: string[][] = [];
  let end = 0;
  for (let r = 1; r <= lastRow(s); r++) {
    if ((s.cells[at(0, r)] ?? '') === '') break;
    rows.push(Array.from({ length: s.cols }, (_, c) => s.cells[at(c, r)] ?? ''));
    end = r;
  }
  return { rows, end };
}
function putBack(s: Sheet, rows: { from: number; row: string[] }[], end: number): Sheet {
  const cells = { ...s.cells };
  for (let r = 1; r <= end; r++) for (let c = 0; c < s.cols; c++) delete cells[at(c, r)];
  rows.forEach(({ from, row }, i) =>
    row.forEach((text, c) => {
      if (text !== '') cells[at(c, i + 1)] = shift(text, 0, i + 1 - from);
    }),
  );
  return { ...s, cells };
}
export function sortBy(s: Sheet, column: string, way: 'az' | 'za'): Sheet {
  const { rows, end } = body(s);
  const calc = new Calc(s);
  const c = colOf(column);
  const keyed = rows.map((row, i) => ({ from: i + 1, row, key: calc.cell(at(c, i + 1)) }));
  keyed.sort((x, y) => {
    const k = x.key instanceof Err || y.key instanceof Err ? 0 : compare(x.key, y.key);
    return way === 'az' ? k : -k;
  });
  return putBack(s, keyed, end);
}
/** Keeps the first of all rows that are the same in this column, or in every column. */
export function dedupe(s: Sheet, column: string): Sheet {
  const { rows, end } = body(s);
  const seen = new Set<string>();
  // What people see counts, not the formula behind it.
  const calc = new Calc(s);
  const see = (c: number, i: number) => shown(calc.cell(at(c, i + 1))).trim();
  const kept = rows.flatMap((row, i) => {
    const key = (column === '*' ? row.map((_, c) => see(c, i)).join('\u0001') : see(colOf(column), i)).toLowerCase();
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ from: i + 1, row }];
  });
  return putBack(s, kept, end);
}
export function replaceIn(s: Sheet, column: string, find: string, by: string): Sheet {
  const cells = { ...s.cells };
  const c = colOf(column);
  for (const key of Object.keys(cells)) {
    const [kc, kr] = where(key);
    if (kc === c && kr > 0) {
      const text = cells[key]!.split(find).join(by);
      if (text === '') delete cells[key];
      else cells[key] = text;
    }
  }
  return { ...s, cells };
}
export function act(s: Sheet, a: SheetAct): Sheet {
  switch (a[0]) {
    case 'set':
      return setCell(s, a[1], a[2]);
    case 'fill':
      return fillTo(s, a[1], a[2]);
    case 'sort':
      return sortBy(s, a[1], a[2]);
    case 'dupes':
      return dedupe(s, a[1]);
    case 'replace':
      return replaceIn(s, a[1], a[2], a[3]);
  }
}
/** How a value looks in its cell. */
export function shown(v: Value | undefined, money = false): string {
  if (v === undefined || v === '') return '';
  if (v instanceof Err) return v.code;
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') {
    if (money) return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(4)));
  }
  return v;
}
/** How many rows of data there are right now. */
export const rowCount = (s: Sheet) => body(s).end;
export const column = (s: Sheet, name: string): Value[] => {
  const calc = new Calc(s);
  return Array.from({ length: body(s).end }, (_, i) => calc.cell(`${name}${i + 2}`));
};
