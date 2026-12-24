/** A small database that understands the SELECT statements people use every day. */

export type Cell = string | number | null;
export interface Table {
  cols: string[];
  rows: Cell[][];
}
export type Db = Record<string, Table>;
export interface Answer {
  cols: string[];
  rows: Cell[][];
  error?: string;
}

class SqlError extends Error {}
const fail = (text: string): never => {
  throw new SqlError(text);
};

type Tok = { t: 'id' | 'num' | 'str' | 'op' | 'key'; v: string; raw: string };
const KEYS = new Set('SELECT DISTINCT FROM WHERE GROUP BY HAVING ORDER ASC DESC LIMIT OFFSET JOIN INNER LEFT OUTER ON AS AND OR NOT IN LIKE BETWEEN IS NULL CASE WHEN THEN ELSE END UNION ALL EXISTS WITH'.split(' '));

function lex(sql: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < sql.length) {
    const rest = sql.slice(i);
    let m: RegExpExecArray | null;
    if ((m = /^(\s+|--[^\n]*)/.exec(rest))) i += m[0].length;
    else if ((m = /^[\u2018\u2019']((?:[^'\u2018\u2019]|'')*)[\u2018\u2019']/.exec(rest))) out.push({ t: 'str', v: m[1]!.replace(/''/g, "'"), raw: m[0] }), (i += m[0].length);
    else if ((m = /^["\u201c]([^"\u201c\u201d]*)["\u201d]/.exec(rest)) || (m = /^`([^`]*)`/.exec(rest))) out.push({ t: 'id', v: m[1]!, raw: m[0] }), (i += m[0].length);
    else if ((m = /^\d+(\.\d+)?/.exec(rest))) out.push({ t: 'num', v: m[0], raw: m[0] }), (i += m[0].length);
    else if ((m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest))) {
      const up = m[0].toUpperCase();
      out.push({ t: KEYS.has(up) ? 'key' : 'id', v: KEYS.has(up) ? up : m[0], raw: m[0] });
      i += m[0].length;
    } else if ((m = /^(<>|!=|<=|>=|\|\||[-+*/%=<>(),.;])/.exec(rest))) out.push({ t: 'op', v: m[0], raw: m[0] }), (i += m[0].length);
    else fail(`unrecognized token: "${rest[0]}"`);
  }
  return out;
}

type Expr =
  | { k: 'lit'; v: Cell; real?: boolean }
  | { k: 'col'; table?: string; name: string }
  | { k: 'star'; table?: string }
  | { k: 'bin'; op: string; a: Expr; b: Expr }
  | { k: 'not'; a: Expr }
  | { k: 'neg'; a: Expr }
  | { k: 'null'; a: Expr; not: boolean }
  | { k: 'in'; a: Expr; list: Expr[] | Query; not: boolean }
  | { k: 'between'; a: Expr; lo: Expr; hi: Expr; not: boolean }
  | { k: 'like'; a: Expr; b: Expr; not: boolean }
  | { k: 'fn'; name: string; args: Expr[]; distinct: boolean; star: boolean }
  | { k: 'case'; on?: Expr; when: [Expr, Expr][]; or?: Expr }
  | { k: 'sub'; q: Query }
  | { k: 'exists'; q: Query };
interface Source0 {
  table: string;
  as: string;
  /** A question in brackets instead of a table. */
  sub?: Query;
}
interface Query {
  /** Little tables that only live as long as this question. */
  with?: [name: string, q: Query][];
  distinct: boolean;
  items: { e: Expr; as?: string; text: string }[];
  from?: Source0;
  joins: (Source0 & { kind: 'inner' | 'left'; on?: Expr })[];
  where?: Expr;
  group: Expr[];
  having?: Expr;
  order: { e: Expr; desc: boolean }[];
  limit?: number;
  offset?: number;
}

const AGG = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'TOTAL']);

class Parser {
  private i = 0;
  constructor(private readonly list: Tok[]) {}
  private get now(): Tok | undefined {
    return this.list[this.i];
  }
  private is(...v: string[]) {
    const t = this.now;
    return !!t && (t.t === 'key' || t.t === 'op') && v.includes(t.v);
  }
  private take(v: string): boolean {
    if (!this.is(v)) return false;
    this.i++;
    return true;
  }
  private need(v: string) {
    if (!this.take(v)) this.odd();
  }
  private odd(): never {
    return fail(this.now ? `near "${this.now.raw}": syntax error` : 'incomplete input');
  }
  private name(): string {
    const t = this.now;
    if (t?.t !== 'id') return this.odd();
    this.i++;
    return t.v;
  }

  all(): Query {
    const first = this.now;
    if (!first) fail('incomplete input');
    if (first!.t === 'id' && /^(insert|update|delete|drop|create|alter|truncate)$/i.test(first!.v)) fail('attempt to write a readonly database');
    const q = this.query();
    this.take(';');
    if (this.now) this.odd();
    return q;
  }

  private query(): Query {
    if (this.take('WITH')) {
      const made: [string, Query][] = [];
      do {
        const name = this.name();
        this.need('AS');
        this.need('(');
        made.push([name, this.query()]);
        this.need(')');
      } while (this.take(','));
      return { ...this.query(), with: made };
    }
    this.need('SELECT');
    const distinct = this.take('DISTINCT');
    const items: Query['items'] = [];
    do {
      const from = this.i;
      const e = this.is('*') ? (this.i++, { k: 'star' } as Expr) : this.or();
      const text = this.list.slice(from, this.i).map((t) => t.raw).join('').replace(/,/g, ', ');
      let as: string | undefined;
      if (this.take('AS')) as = this.now?.t === 'str' ? (this.i++, this.list[this.i - 1]!.v) : this.name();
      else if (this.now?.t === 'id') as = this.name();
      items.push({ e, as, text });
    } while (this.take(','));
    const q: Query = { distinct, items, joins: [], group: [], order: [] };
    if (this.take('FROM')) {
      q.from = this.source();
      for (;;) {
        let kind: 'inner' | 'left' = 'inner';
        if (this.take(',')) {
          q.joins.push({ kind, ...this.source() });
          continue;
        }
        if (this.take('LEFT')) {
          this.take('OUTER');
          kind = 'left';
          this.need('JOIN');
        } else if (this.take('INNER')) this.need('JOIN');
        else if (!this.take('JOIN')) break;
        const s = this.source();
        const on = this.take('ON') ? this.or() : undefined;
        q.joins.push({ kind, ...s, on });
      }
    }
    if (this.take('WHERE')) q.where = this.or();
    if (this.take('GROUP')) {
      this.need('BY');
      do q.group.push(this.or());
      while (this.take(','));
    }
    if (this.take('HAVING')) q.having = this.or();
    if (this.take('ORDER')) {
      this.need('BY');
      do {
        const e = this.or();
        const desc = this.take('DESC');
        if (!desc) this.take('ASC');
        q.order.push({ e, desc });
      } while (this.take(','));
    }
    if (this.take('LIMIT')) {
      q.limit = Number(this.number());
      if (this.take('OFFSET')) q.offset = Number(this.number());
    }
    return q;
  }
  private number() {
    const t = this.now;
    if (t?.t !== 'num') return this.odd();
    this.i++;
    return t.v;
  }
  private source(): Source0 {
    if (this.take('(')) {
      const sub = this.query();
      this.need(')');
      this.take('AS');
      const as = this.now?.t === 'id' ? this.name() : 'sub';
      return { table: as, as, sub };
    }
    const table = this.name();
    this.take('AS');
    const as = this.now?.t === 'id' ? this.name() : table;
    return { table, as };
  }

  private or(): Expr {
    let a = this.and();
    while (this.take('OR')) a = { k: 'bin', op: 'OR', a, b: this.and() };
    return a;
  }
  private and(): Expr {
    let a = this.not();
    while (this.take('AND')) a = { k: 'bin', op: 'AND', a, b: this.not() };
    return a;
  }
  private not(): Expr {
    if (this.take('NOT')) return { k: 'not', a: this.not() };
    return this.test();
  }
  private test(): Expr {
    let a = this.sum();
    for (;;) {
      if (this.is('=', '<>', '!=', '<', '>', '<=', '>=')) {
        const op = this.list[this.i++]!.v;
        a = { k: 'bin', op: op === '!=' ? '<>' : op, a, b: this.sum() };
        continue;
      }
      if (this.take('IS')) {
        const not = this.take('NOT');
        this.need('NULL');
        a = { k: 'null', a, not };
        continue;
      }
      const back = this.i;
      const not = this.take('NOT');
      if (this.take('LIKE')) a = { k: 'like', a, b: this.sum(), not };
      else if (this.take('BETWEEN')) {
        const lo = this.sum();
        this.need('AND');
        a = { k: 'between', a, lo, hi: this.sum(), not };
      } else if (this.take('IN')) {
        this.need('(');
        if (this.is('SELECT')) a = { k: 'in', a, list: this.query(), not };
        else {
          const list: Expr[] = [];
          do list.push(this.or());
          while (this.take(','));
          a = { k: 'in', a, list, not };
        }
        this.need(')');
      } else {
        this.i = back;
        return a;
      }
    }
  }
  private sum(): Expr {
    let a = this.product();
    while (this.is('+', '-', '||')) a = { k: 'bin', op: this.list[this.i++]!.v, a, b: this.product() };
    return a;
  }
  private product(): Expr {
    let a = this.unary();
    while (this.is('*', '/', '%')) a = { k: 'bin', op: this.list[this.i++]!.v, a, b: this.unary() };
    return a;
  }
  private unary(): Expr {
    if (this.take('-')) return { k: 'neg', a: this.unary() };
    this.take('+');
    return this.atom();
  }
  private atom(): Expr {
    const t = this.now;
    if (!t) return fail('incomplete input');
    if (t.t === 'num') return this.i++, { k: 'lit', v: Number(t.v), real: t.v.includes('.') };
    if (t.t === 'str') return this.i++, { k: 'lit', v: t.v };
    if (this.take('NULL')) return { k: 'lit', v: null };
    if (this.take('EXISTS')) {
      this.need('(');
      const q = this.query();
      this.need(')');
      return { k: 'exists', q };
    }
    if (this.take('(')) {
      const e: Expr = this.is('SELECT') ? { k: 'sub', q: this.query() } : this.or();
      this.need(')');
      return e;
    }
    if (this.take('CASE')) {
      const on = this.is('WHEN') ? undefined : this.or();
      const when: [Expr, Expr][] = [];
      while (this.take('WHEN')) {
        const c = this.or();
        this.need('THEN');
        when.push([c, this.or()]);
      }
      const or = this.take('ELSE') ? this.or() : undefined;
      this.need('END');
      return { k: 'case', on, when, or };
    }
    if (t.t === 'id') {
      const name = this.name();
      if (this.take('(')) {
        const fn: Expr = { k: 'fn', name: name.toUpperCase(), args: [], distinct: false, star: false };
        if (this.take('*')) fn.star = true;
        else if (!this.is(')')) {
          fn.distinct = this.take('DISTINCT');
          do fn.args.push(this.or());
          while (this.take(','));
        }
        this.need(')');
        return fn;
      }
      if (this.take('.')) {
        if (this.take('*')) return { k: 'star', table: name };
        return { k: 'col', table: name, name: this.name() };
      }
      return { k: 'col', name };
    }
    return this.odd();
  }
}

/* ------------------------------------------------------------ answering */

interface Source {
  as: string;
  table: Table;
}
type Row = (Cell[] | null)[];
interface Ctx {
  db: Db;
  from: Source[];
  row: Row;
  /** All rows of the group, for SUM and friends. */
  group?: Row[];
  /** Names given in the SELECT list. */
  names?: Map<string, Expr>;
  outer?: Ctx;
}
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

function find(ctx: Ctx, table: string | undefined, name: string): Cell {
  let hit: Cell | undefined;
  let hits = 0;
  ctx.from.forEach((s, i) => {
    if (table && !same(s.as, table)) return;
    const c = s.table.cols.findIndex((x) => same(x, name));
    if (c < 0) return;
    hits++;
    hit = ctx.row[i] ? ctx.row[i]![c]! : null;
  });
  if (hits === 1) return hit!;
  if (hits > 1) return fail(`ambiguous column name: ${name}`);
  if (!table && ctx.names) for (const [as, e] of ctx.names) if (same(as, name)) return value({ ...ctx, names: undefined }, e);
  if (ctx.outer) return find(ctx.outer, table, name);
  return fail(`no such column: ${table ? `${table}.` : ''}${name}`);
}

/** Is this a number with decimals? A column is one as soon as one of its values has them. */
const reals = new WeakMap<Table, Map<number, boolean>>();
function real(ctx: Ctx, e: Expr): boolean {
  switch (e.k) {
    case 'lit':
      return !!e.real;
    case 'col': {
      for (const s of ctx.from) {
        if (e.table && !same(s.as, e.table)) continue;
        const c = s.table.cols.findIndex((x) => same(x, e.name));
        if (c < 0) continue;
        const known = reals.get(s.table) ?? new Map<number, boolean>();
        reals.set(s.table, known);
        if (!known.has(c)) known.set(c, s.table.rows.some((r) => typeof r[c] === 'number' && !Number.isInteger(r[c])));
        return known.get(c)!;
      }
      const named = ctx.names?.get(e.name);
      return named ? real({ ...ctx, names: undefined }, named) : false;
    }
    case 'neg':
      return real(ctx, e.a);
    case 'bin':
      return real(ctx, e.a) || real(ctx, e.b);
    case 'fn':
      return e.name === 'AVG' || e.name === 'ROUND' || e.args.some((x) => real(ctx, x));
    case 'case':
      return e.when.some(([, v]) => real(ctx, v)) || (!!e.or && real(ctx, e.or));
    case 'sub':
      return true;
    default:
      return false;
  }
}

const yes = (v: Cell): boolean => v !== null && v !== 0 && v !== '';
const number = (v: Cell): number => (typeof v === 'number' ? v : v === null ? 0 : parseFloat(v) || 0);
const order = (a: Cell, b: Cell): number => {
  if (a === null || b === null) return a === b ? 0 : a === null ? -1 : 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'number') return -1;
  if (typeof b === 'number') return 1;
  return a < b ? -1 : a > b ? 1 : 0;
};
const pattern = (s: string) => new RegExp(`^${s.replace(/[.+^${}()|[\]\\*?]/g, '\\$&').replace(/%/g, '[^]*').replace(/_/g, '.')}$`, 'i');
const clean = (n: number) => Number(n.toPrecision(13));

function value(ctx: Ctx, e: Expr): Cell {
  switch (e.k) {
    case 'lit':
      return e.v;
    case 'col':
      return find(ctx, e.table, e.name);
    case 'star':
      return fail('near "*": syntax error');
    case 'neg': {
      const v = value(ctx, e.a);
      return v === null ? null : -number(v);
    }
    case 'not': {
      const v = value(ctx, e.a);
      return v === null ? null : yes(v) ? 0 : 1;
    }
    case 'null':
      return (value(ctx, e.a) === null) !== e.not ? 1 : 0;
    case 'bin': {
      if (e.op === 'AND') return yes(value(ctx, e.a)) && yes(value(ctx, e.b)) ? 1 : 0;
      if (e.op === 'OR') return yes(value(ctx, e.a)) || yes(value(ctx, e.b)) ? 1 : 0;
      const [a, b] = [value(ctx, e.a), value(ctx, e.b)];
      if (a === null || b === null) return null;
      switch (e.op) {
        case '+':
          return clean(number(a) + number(b));
        case '-':
          return clean(number(a) - number(b));
        case '*':
          return clean(number(a) * number(b));
        case '/':
          // Like SQLite and Postgres: whole numbers stay whole.
          return number(b) === 0 ? null : real(ctx, e.a) || real(ctx, e.b) ? clean(number(a) / number(b)) : Math.trunc(number(a) / number(b));
        case '%':
          return number(b) === 0 ? null : number(a) % number(b);
        case '||':
          return `${a}${b}`;
      }
      const k = order(a, b);
      return (e.op === '=' ? k === 0 : e.op === '<>' ? k !== 0 : e.op === '<' ? k < 0 : e.op === '>' ? k > 0 : e.op === '<=' ? k <= 0 : k >= 0) ? 1 : 0;
    }
    case 'like': {
      const [a, b] = [value(ctx, e.a), value(ctx, e.b)];
      return a === null || b === null ? null : pattern(String(b)).test(String(a)) !== e.not ? 1 : 0;
    }
    case 'between': {
      const v = value(ctx, e.a);
      return v === null ? null : (order(v, value(ctx, e.lo)) >= 0 && order(v, value(ctx, e.hi)) <= 0) !== e.not ? 1 : 0;
    }
    case 'in': {
      const v = value(ctx, e.a);
      if (v === null) return null;
      const list = Array.isArray(e.list) ? e.list.map((x) => value(ctx, x)) : select(ctx.db, e.list, ctx).rows.map((r) => r[0]!);
      return list.some((x) => x !== null && order(x, v) === 0) !== e.not ? 1 : 0;
    }
    case 'exists':
      return select(ctx.db, e.q, ctx).rows.length ? 1 : 0;
    case 'sub':
      return select(ctx.db, e.q, ctx).rows[0]?.[0] ?? null;
    case 'case': {
      const on = e.on ? value(ctx, e.on) : undefined;
      for (const [c, v] of e.when) if (on === undefined ? yes(value(ctx, c)) : on !== null && order(on, value(ctx, c)) === 0) return value(ctx, v);
      return e.or ? value(ctx, e.or) : null;
    }
    case 'fn':
      return AGG.has(e.name) && !(e.args.length > 1) ? sum(ctx, e) : call(ctx, e);
  }
}

function sum(ctx: Ctx, e: Extract<Expr, { k: 'fn' }>): Cell {
  if (!ctx.group) return fail(`misuse of aggregate: ${e.name}()`);
  if (e.star) return ctx.group.length;
  if (!e.args[0]) return fail(`wrong number of arguments to function ${e.name}()`);
  let list = ctx.group.map((row) => value({ ...ctx, row, group: undefined }, e.args[0]!)).filter((v): v is string | number => v !== null);
  if (e.distinct) list = [...new Set(list)];
  if (e.name === 'COUNT') return list.length;
  if (!list.length) return e.name === 'TOTAL' ? 0 : null;
  if (e.name === 'MIN') return list.reduce((m, v) => (order(v, m) < 0 ? v : m));
  if (e.name === 'MAX') return list.reduce((m, v) => (order(v, m) > 0 ? v : m));
  const total = list.reduce<number>((s, v) => s + number(v), 0);
  return clean(e.name === 'AVG' ? total / list.length : total);
}

function call(ctx: Ctx, e: Extract<Expr, { k: 'fn' }>): Cell {
  const a = e.args.map((x) => value(ctx, x));
  const [x] = a;
  switch (e.name) {
    case 'ROUND': {
      if (x === null || x === undefined) return null;
      const k = 10 ** number(a[1] ?? 0);
      return (Math.sign(number(x)) * Math.round(Number((Math.abs(number(x)) * k).toPrecision(14)))) / k;
    }
    case 'ABS':
      return x === null ? null : Math.abs(number(x!));
    case 'UPPER':
      return x === null ? null : String(x).toUpperCase();
    case 'LOWER':
      return x === null ? null : String(x).toLowerCase();
    case 'LENGTH':
    case 'LEN':
      return x === null ? null : String(x).length;
    case 'TRIM':
      return x === null ? null : String(x).trim();
    case 'REPLACE':
      return x === null ? null : String(x).split(String(a[1])).join(String(a[2]));
    case 'SUBSTR':
    case 'SUBSTRING':
      return x === null ? null : String(x).slice(number(a[1]!) - 1, a[2] === undefined ? undefined : number(a[1]!) - 1 + number(a[2]));
    case 'COALESCE':
    case 'IFNULL':
      return a.find((v) => v !== null) ?? null;
    case 'NULLIF':
      return x !== null && order(x!, a[1]!) === 0 ? null : x!;
    case 'MIN':
      return a.reduce((m, v) => (order(v, m) < 0 ? v : m));
    case 'MAX':
      return a.reduce((m, v) => (order(v, m) > 0 ? v : m));
    case 'CONCAT':
      return a.map((v) => v ?? '').join('');
    default:
      return fail(`no such function: ${e.name}`);
  }
}

const counts = (e: Expr | undefined): boolean => {
  if (!e) return false;
  switch (e.k) {
    case 'fn':
      return (AGG.has(e.name) && e.args.length < 2) || e.args.some(counts);
    case 'bin':
    case 'like':
      return counts(e.a) || counts(e.b);
    case 'not':
    case 'neg':
    case 'null':
      return counts(e.a);
    case 'between':
      return counts(e.a) || counts(e.lo) || counts(e.hi);
    case 'in':
      return counts(e.a) || (Array.isArray(e.list) && e.list.some(counts));
    case 'case':
      return counts(e.on) || counts(e.or) || e.when.some(([c, v]) => counts(c) || counts(v));
    default:
      return false;
  }
};

function select(tables: Db, q: Query, outer?: Ctx): Answer {
  let db = tables;
  for (const [name, sub] of q.with ?? []) {
    const a = select(db, sub, outer);
    db = { ...db, [name]: { cols: a.cols, rows: a.rows } };
  }
  const from: Source[] = [];
  const open = (s: Source0) => {
    if (s.sub) {
      const a = select(db, s.sub, outer);
      const made: Table = { cols: a.cols, rows: a.rows };
      from.push({ as: s.as, table: made });
      return made;
    }
    const name = Object.keys(db).find((x) => same(x, s.table));
    if (!name) fail(`no such table: ${s.table}`);
    from.push({ as: s.as, table: db[name!]! });
    return db[name!]!;
  };
  let rows: Row[] = [[]];
  if (q.from) rows = open(q.from).rows.map((r) => [r]);
  for (const j of q.joins) {
    const t = open(j);
    const next: Row[] = [];
    for (const row of rows) {
      let met = false;
      for (const r of t.rows) {
        const both = [...row, r];
        if (j.on && !yes(value({ db, from, row: both, outer }, j.on))) continue;
        met = true;
        next.push(both);
      }
      if (!met && j.kind === 'left') next.push([...row, null]);
    }
    rows = next;
  }
  const names = new Map(q.items.flatMap((x) => (x.as ? [[x.as, x.e] as const] : [])));
  const base = { db, from, outer, names };
  // Even an empty table has to complain about a column that does not exist.
  if (!rows.length && q.from) {
    const nothing: Row = from.map(() => null);
    for (const x of q.items) if (x.e.k !== 'star') value({ ...base, names: undefined, row: nothing, group: [nothing] }, x.e);
  }
  if (q.where) {
    if (counts(q.where)) fail('misuse of aggregate in WHERE. Use HAVING');
    rows = rows.filter((row) => yes(value({ ...base, row }, q.where!)));
  }

  const grouped = q.group.length > 0 || q.items.some((x) => counts(x.e)) || counts(q.having);
  let list: { row: Row; group?: Row[] }[];
  if (grouped) {
    const groups = new Map<string, Row[]>();
    // GROUP BY 1 means the first thing in the list.
    const by = q.group.map((e) => (e.k === 'lit' && typeof e.v === 'number' ? (q.items[e.v - 1]?.e ?? fail(`${e.v} is not in the list`)) : e));
    for (const row of rows) {
      const key = JSON.stringify(by.map((e) => value({ ...base, row }, e)));
      const g = groups.get(key);
      if (g) g.push(row);
      else groups.set(key, [row]);
    }
    if (!q.group.length && !groups.size) groups.set('', []);
    list = [...groups.values()].map((group) => ({ row: group[0] ?? from.map(() => null), group }));
    if (q.having) list = list.filter((x) => yes(value({ ...base, ...x }, q.having!)));
  } else {
    if (q.having) fail('a GROUP BY clause is required before HAVING');
    list = rows.map((row) => ({ row }));
  }

  const cols: string[] = [];
  const heads: ((x: { row: Row; group?: Row[] }) => Cell[])[] = [];
  for (const item of q.items) {
    if (item.e.k === 'star') {
      const only = item.e.table;
      const which = from.map((s, i) => ({ s, i })).filter(({ s }) => !only || same(s.as, only));
      if (!which.length) fail(only ? `no such table: ${only}` : 'no tables specified');
      for (const { s, i } of which) {
        cols.push(...s.table.cols);
        heads.push(({ row }) => (row[i] ? [...row[i]!] : s.table.cols.map(() => null)));
      }
    } else {
      cols.push(item.as ?? (item.e.k === 'col' ? item.e.name : item.text));
      const e = item.e;
      heads.push((x) => [value({ ...base, names: undefined, ...x }, e)]);
    }
  }
  let out = list.map((x) => ({ x, cells: heads.flatMap((h) => h(x)) }));
  if (q.distinct) {
    const seen = new Set<string>();
    out = out.filter(({ cells }) => {
      const key = JSON.stringify(cells);
      return !seen.has(key) && !!seen.add(key);
    });
  }
  if (q.order.length) {
    const keyed = out.map((o) => ({
      o,
      keys: q.order.map(({ e }) => {
        if (e.k === 'lit' && typeof e.v === 'number') return o.cells[e.v - 1] ?? null;
        if (e.k === 'col' && !e.table) {
          const c = q.items.findIndex((x) => x.as && same(x.as, e.name));
          if (c >= 0 && !q.items.some((x) => x.e.k === 'star')) return o.cells[c]!;
        }
        return value({ ...base, ...o.x }, e);
      }),
    }));
    keyed.sort((a, b) => {
      for (let i = 0; i < q.order.length; i++) {
        const k = order(a.keys[i]!, b.keys[i]!);
        if (k) return q.order[i]!.desc ? -k : k;
      }
      return 0;
    });
    out = keyed.map((k) => k.o);
  }
  const start = q.offset ?? 0;
  return { cols, rows: out.slice(start, q.limit === undefined ? undefined : start + q.limit).map((o) => o.cells) };
}

export function ask(db: Db, sql: string): Answer {
  try {
    return select(db, new Parser(lex(sql)).all());
  } catch (e) {
    if (e instanceof SqlError) return { cols: [], rows: [], error: e.message };
    throw e;
  }
}

const show = (v: Cell) => (typeof v === 'number' ? String(Number(v.toFixed(2))) : v === null ? '\u0000' : v);
/** The same rows, whatever the columns are called. The order only counts when it was asked for. */
export function sameAnswer(a: Answer, b: Answer, ordered = false): boolean {
  if (a.error || b.error || a.rows.length !== b.rows.length || a.cols.length !== b.cols.length) return false;
  // Columns may stand in another order, as long as every row agrees.
  const text = (x: Answer) => {
    const lines = x.rows.map((r) => r.map(show).sort().join('\u0001'));
    return (ordered ? lines : lines.sort()).join('\u0002');
  };
  return text(a) === text(b);
}
