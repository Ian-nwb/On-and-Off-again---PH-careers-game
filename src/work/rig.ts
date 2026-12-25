/** Machines with switches: a BIOS, a setup, a router, a server. Whatever they know stands in one flat record. */
export type Value = string | number | boolean;
export type Values = Record<string, Value>;

export type Item =
  | { t: 'text'; text: string; mood?: 'ok' | 'warn' | 'bad' }
  | { t: 'info'; label: string; value: string }
  | { t: 'toggle'; key: string; label: string; note?: string }
  | { t: 'pick'; key: string; label: string; options: [value: string, label: string][]; note?: string }
  | { t: 'field'; key: string; label: string; hint?: string; number?: boolean }
  /** Things in an order, "a,b,c". You can move them up. */
  | { t: 'order'; key: string; label: string; names: Record<string, string> }
  /** A list in which one line can be chosen. */
  | { t: 'rows'; key: string; head: string[]; rows: [id: string, ...cells: string[]][]; marks?: Record<string, 'ok' | 'warn' | 'bad'> }
  | { t: 'do'; id: string; label: string; look?: 'go' | 'bad' };

export interface RigPage {
  id: string;
  title: string;
  items: Item[];
}
export interface Reply {
  set?: Values;
  say?: string;
  /** The page that opens afterwards. */
  go?: string;
  /** It did not work, or it was not a good idea. */
  bad?: boolean;
  /** This cannot be undone. */
  fatal?: string;
}
export type RigId = 'bios' | 'stick' | 'setup' | 'devices' | 'router' | 'server' | 'tracker' | 'bnrs' | 'store';
export interface Rig {
  id: RigId;
  look: 'bios' | 'window' | 'web' | 'server';
  /** Pages as tabs, or one after the other. */
  nav: 'tabs' | 'steps';
  name: (v: Values) => string;
  start: Values;
  pages: (v: Values) => RigPage[];
  act: (id: string, v: Values) => Reply;
  /** Changes only count after "Save", like on every router in the world. */
  saves?: boolean;
}
export interface RigState {
  /** What stands on the screen. */
  v: Values;
  /** What the machine really does. The same, unless something has to be saved first. */
  kept: Values;
  page: string;
  say: string | null;
  bad: boolean;
  fatal: string | null;
  /** How often something did not work. */
  slips: number;
}

export const newRig = (rig: Rig, start: Values = {}): RigState => {
  const v = { ...rig.start, ...start };
  return { v, kept: v, page: typeof start.page === 'string' ? start.page : rig.pages(v)[0]!.id, say: null, bad: false, fatal: null, slips: 0 };
};
export const pageOf = (rig: Rig, s: RigState): RigPage => {
  const all = rig.pages(s.v);
  return all.find((p) => p.id === s.page) ?? all[0]!;
};

/** What can be done on the page that is open. */
export function can(rig: Rig, s: RigState, action: string): boolean {
  const [what, rest = ''] = split(action);
  if (what === 'page') return rig.nav === 'tabs' && rig.pages(s.v).some((p) => p.id === rest);
  const items = pageOf(rig, s).items;
  if (what === 'do') return items.some((i) => i.t === 'do' && i.id === rest);
  if (what === 'up') {
    const [key, id] = rest.split(':');
    return items.some((i) => i.t === 'order' && i.key === key && id! in i.names);
  }
  const [key, value] = pair(rest);
  return items.some((i) => (i.t === 'toggle' && i.key === key && (value === 'true' || value === 'false')) || (i.t === 'field' && i.key === key) || (i.t === 'pick' && i.key === key && i.options.some((o) => o[0] === value)) || (i.t === 'rows' && i.key === key && i.rows.some((r) => r[0] === value)));
}
const split = (a: string): [string, string] => [a.slice(0, a.indexOf(':')), a.slice(a.indexOf(':') + 1)];
const pair = (a: string): [string, string] => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)];

/** "page:boot", "set:ssid=Suki", "up:order:usb", "do:save" */
export function press(rig: Rig, s: RigState, action: string): RigState {
  if (s.fatal) return s;
  const [what, rest] = split(action);
  const quiet = { ...s, say: null, bad: false };
  if (what === 'page') return s.v.dirty ? { ...s, say: 'You have changed something, but not saved it yet.', bad: true } : { ...quiet, page: rest };
  if (what === 'up') {
    const [key, id] = rest.split(':') as [string, string];
    const list = String(s.v[key]).split(',');
    const i = list.indexOf(id);
    if (i > 0) [list[i - 1], list[i]] = [list[i]!, list[i - 1]!];
    const v = { ...s.v, [key]: list.join(',') };
    return { ...quiet, v, kept: v };
  }
  if (what === 'set') {
    const [key, raw] = pair(rest);
    const old = s.v[key];
    const value: Value = typeof old === 'boolean' ? raw === 'true' : raw;
    // Choosing a line is not a change.
    const touches = rig.saves && value !== old && !pageOf(rig, s).items.some((i) => i.t === 'rows' && i.key === key) && s.v.in !== false;
    const v = { ...s.v, [key]: value, ...(touches ? { dirty: true } : {}) };
    return { ...quiet, v, kept: v.dirty ? s.kept : v };
  }
  const r = rig.act(rest, s.v);
  const v = { ...s.v, ...r.set };
  return { v, kept: v.dirty ? { ...s.kept, ...r.set } : v, page: r.go ?? s.page, say: r.say ?? null, bad: !!r.bad || !!r.fatal, fatal: r.fatal ?? null, slips: s.slips + (r.bad ? 1 : 0) };
}

/* ------------------------------------------------- numbers of a network */

export const isIp = (x: Value | undefined) => /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(String(x));
export const last = (ip: Value | undefined) => Number(String(ip).split('.')[3] ?? NaN);
export const inNet = (ip: Value | undefined, net: string) => isIp(ip) && String(ip).startsWith(`${net}.`);
/** Long enough, and not one of those that everybody tries first. */
export const goodSecret = (x: Value | undefined, min = 12) => String(x).length >= min && !/^(password|admin|welcome|qwerty|12345|manila)/i.test(String(x));
