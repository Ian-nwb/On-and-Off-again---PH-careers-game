import { PEOPLE, TEAM_NAMES } from '../content/people';
import type { Ctx, TicketDef, VerifyOverride } from './def';
import { hash, makeRng } from './rng';
import { MATRIX, SLA } from './rules';
import { scoreTicket } from './score';
import { runCommand } from './terminal';
import { account, defaultWorld, setRow } from './world';
import type { Action, DirAction, Fx, Priority, Shift, Ticket, TwistId, VerifyHow } from './types';

export const ENGINE_VERSION = 1;

/** Overtime allowed before the night shift takes the queue. */
const LATE_LIMIT = 90;

const MANAGER = '__manager';
const RESTARTED = '__restarted';

export interface ShiftDef {
  id: string;
  startsAt: number;
  endsAt: number;
  twist?: TwistId;
  /** Week number in career mode. */
  level?: number;
  arrivals: { id: string; at: number }[];
}

/** Finds a ticket definition by id, written by hand or generated. */
export type Catalog = (id: string) => TicketDef;

export function truePriority(def: TicketDef): Priority {
  return MATRIX[def.triage[0]][def.triage[1]];
}

export function createShift(def: ShiftDef, catalog: Catalog): Shift {
  const s: Shift = {
    v: ENGINE_VERSION,
    shift: def.id,
    seed: hash(def.id),
    twist: def.twist ?? null,
    level: def.level ?? 1,
    clock: def.startsAt,
    startsAt: def.startsAt,
    endsAt: def.endsAt,
    upcoming: [...def.arrivals].sort((a, b) => a.at - b.at),
    tickets: [],
    active: null,
    over: null,
    fx: [],
  };
  arrivals(s, catalog);
  return s;
}

/* ------------------------------------------------------------- lifecycle */

function makeTicket(s: Shift, def: TicketDef, at: number): Ticket {
  const rng = makeRng(hash(`${s.seed}:${def.id}`));
  const extra = [...(def.people ?? []), ...(def.target ? [def.target] : [])];
  const world = defaultWorld(def.who, extra);
  def.setup?.(world, rng);
  return {
    id: def.id,
    no: 40000 + (hash(def.id) % 9000) + s.tickets.length,
    arrivedAt: at,
    status: 'new',
    triage: null,
    touchedAt: null,
    waiting: null,
    waitedMinutes: 0,
    minutes: 0,
    mood: (def.mood ?? 72) - (s.twist === 'grumpy' ? 14 : 0) - Math.min(10, (s.level - 1) * 2),
    verified: def.channel === 'walkup' ? 'strong' : 'none',
    asked: [],
    clues: [],
    opened: [],
    read: [],
    hints: 0,
    misses: [],
    harms: [],
    strikes: [],
    tested: 'no',
    linked: [],
    parent: null,
    major: false,
    noteOrder: rng.shuffle(def.notes.map((_, i) => i)),
    log: [{ who: 'user', text: def.body, at }],
    world,
    result: null,
  };
}

function arrivals(s: Shift, catalog: Catalog) {
  while (s.upcoming.length && s.upcoming[0]!.at <= s.clock) {
    const next = s.upcoming.shift()!;
    const def = catalog(next.id);
    const t = makeTicket(s, def, s.clock);
    s.tickets.push(t);
    s.fx.push({ k: 'arrive', id: t.id });
    const parent = def.problem && s.tickets.find((x) => x.major && x.status !== 'closed' && catalog(x.id).problem === def.problem);
    if (parent) attach(parent, t);
  }
}

/** Fold `child` into `parent`: it closes together with it. */
function attach(parent: Ticket, child: Ticket) {
  child.parent = parent.id;
  child.waiting = null;
  child.status = 'waiting';
  parent.linked.push(child.id);
}

const open = (t: Ticket) => t.status !== 'closed';

/** Advance the clock one minute at a time so that arrivals, waits and SLAs land in order. */
function spend(s: Shift, catalog: Catalog, minutes: number) {
  for (let i = 0; i < minutes && !s.over; i++) {
    s.clock++;
    arrivals(s, catalog);
    for (const t of s.tickets) {
      if (!open(t) || t.parent) continue;
      const def = catalog(t.id);
      const active = s.active === t.id;
      if (t.waiting) {
        t.waitedMinutes++;
        if (s.clock >= t.waiting.until) resume(s, t, def);
        continue;
      }
      if (t.touchedAt === null) {
        if (s.clock - t.arrivedAt > 4) t.mood -= def.channel === 'phone' || def.channel === 'walkup' ? 0.5 : 0.2;
      } else if (active) {
        t.minutes++;
        const live = def.channel === 'phone' || def.channel === 'walkup';
        if (t.minutes > 6) t.mood -= live ? 0.7 : def.channel === 'chat' ? 0.45 : 0.15;
      } else {
        t.mood -= 0.25;
      }
      const sla = SLA[truePriority(def)];
      const age = s.clock - t.arrivedAt - t.waitedMinutes;
      if (t.touchedAt === null && age === sla.respond + 1) {
        t.mood -= 8;
        s.fx.push({ k: 'sla', id: t.id, which: 'response' });
      }
      if (age === sla.resolve + 1) {
        t.mood -= 12;
        s.fx.push({ k: 'sla', id: t.id, which: 'resolve' });
      }
      t.mood = Math.max(0, Math.min(100, t.mood));
    }
    if (s.clock >= s.endsAt + LATE_LIMIT) finishLate(s, catalog);
  }
}

/** Whatever the ticket was waiting for has happened. */
function resume(s: Shift, t: Ticket, def: TicketDef) {
  const key = t.waiting!.then;
  t.waiting = null;
  t.status = 'open';
  s.fx.push({ k: 'back', id: t.id });
  if (key === MANAGER) return managerAnswer(s, t, def);
  const c = ctx(s, t, '');
  if (key === RESTARTED) {
    t.world.dev.uptime = '0:00:01:12';
    t.world.dev.bootedAt = 'Just now';
    setRow(t.world, 'taskmgr', 'uptime', { value: '0:00:01:12', tone: 'mute' });
    if (def.then?.restarted) def.then.restarted(c);
    else c.sys(`${t.world.dev.host} is back up. The problem is still there.`);
    return;
  }
  def.then?.[key]?.(c);
}

function finishLate(s: Shift, catalog: Catalog) {
  s.over = 'late';
  s.active = null;
  for (const t of s.tickets) {
    if (open(t)) close(s, t, catalog, { outcome: 'handover', noteIndex: null });
  }
  s.fx.push({ k: 'over' });
}

function close(s: Shift, t: Ticket, catalog: Catalog, how: Parameters<typeof scoreTicket>[3]) {
  t.result = scoreTicket(s, t, catalog(t.id), how);
  t.status = 'closed';
  t.waiting = null;
  if (s.active === t.id) s.active = null;
  s.fx.push({ k: 'closed', id: t.id });
}

/* ------------------------------------------------------- handler context */

function ctx(s: Shift, t: Ticket, arg: string): Ctx {
  const fx = (f: Fx) => s.fx.push(f);
  const c: Ctx = {
    s,
    t,
    w: t.world,
    arg,
    say(text, mood = 0) {
      t.log.push({ who: 'user', text, at: s.clock });
      fx({ k: 'say', id: t.id, text, tone: mood > 0 ? 'up' : mood < 0 ? 'down' : 'flat' });
      if (mood) c.mood(mood);
    },
    other(name, text) {
      t.log.push({ who: 'other', name, text, at: s.clock });
    },
    sys(text) {
      t.log.push({ who: 'sys', text, at: s.clock });
    },
    mood(delta) {
      t.mood = Math.max(0, Math.min(100, t.mood + delta));
      fx({ k: 'mood', id: t.id, delta });
    },
    clue(text) {
      if (t.clues.includes(text)) return;
      t.clues.push(text);
      fx({ k: 'clue', id: t.id, text });
    },
    flag(key, value = true) {
      t.world.flags[key] = value;
    },
    wait(minutes, note, key) {
      t.waiting = { until: s.clock + minutes, note, then: key };
      t.status = 'waiting';
    },
    miss(id) {
      if (t.misses.includes(id)) return;
      t.misses.push(id);
      fx({ k: 'miss', id: t.id });
    },
    harm(text) {
      if (t.harms.includes(text)) return;
      t.harms.push(text);
      fx({ k: 'miss', id: t.id });
    },
    strike(text) {
      if (t.strikes.includes(text)) return;
      t.strikes.push(text);
      fx({ k: 'strike', id: t.id, text });
    },
    restart() {
      if (t.world.flags.unsaved) loseWork(c);
      c.sys(`Restarting ${t.world.dev.host}.`);
      c.wait(5, 'PC is restarting', RESTARTED);
    },
    breach(text) {
      t.strikes.push(text);
      s.over = 'breach';
      fx({ k: 'breach', id: t.id });
    },
  };
  return c;
}

/* --------------------------------------------------------------- actions */

const WHY_VERIFY = 'Changed sign-in details without a strong identity check.';

function verify(s: Shift, t: Ticket, def: TicketDef, how: VerifyHow, catalog: Catalog) {
  const c = ctx(s, t, how);
  const person = PEOPLE[def.who];
  const manager = person.manager ? PEOPLE[person.manager] : null;
  const custom = def.verify?.[how];
  const you: Record<VerifyHow, string> = {
    callback: `Let me call you back on the number we have on file, ${person.phone}.`,
    push: 'I just sent a prompt to your authenticator app. Can you approve it?',
    manager: manager ? `I need a quick OK from ${manager.name} that this is you.` : 'I need a second person to confirm this is you.',
    facts: 'Can you tell me your employee number and birthday?',
  };
  t.log.push({ who: 'you', text: you[how], at: s.clock });
  if (how === 'manager') {
    spend(s, catalog, 1);
    if (s.over) return;
    c.wait(7, manager ? `Waiting for ${manager.first} to confirm` : 'Waiting for a confirmation', MANAGER);
    return;
  }
  if (custom?.protest) c.say(custom.protest);
  spend(s, catalog, how === 'callback' ? 2 : 1);
  if (s.over) return;
  if (custom) return overridden(c, custom);
  if (how === 'callback') {
    c.say(`Hello again. Yes, it's still ${person.first}.`, 2);
    verdict(t, 'strong');
  } else if (how === 'push') {
    c.sys(`${person.first} approved the prompt.`);
    verdict(t, 'strong');
  } else {
    c.say(`${person.employeeNo}. And the birthday is between me and the cake.`);
    c.sys('The number matches. It is also printed on a badge anyone could photograph.');
    verdict(t, 'weak');
  }
}

/** A strong check is never downgraded, and an exposed impostor stays exposed. */
function verdict(t: Ticket, result: 'strong' | 'weak' | 'fail') {
  if (t.verified === 'strong' || t.verified === 'fail') return;
  t.verified = result;
  t.world.flags.verified = result;
}

function overridden(c: Ctx, custom: VerifyOverride) {
  if (custom.name) c.other(custom.name, custom.reply);
  else c.say(custom.reply);
  if (custom.clue) c.clue(custom.clue);
  verdict(c.t, custom.result);
  // From here on the "customer" is the real person, who is glad you called.
  if (custom.result === 'fail') c.mood(45);
}

function managerAnswer(s: Shift, t: Ticket, def: TicketDef) {
  const c = ctx(s, t, 'manager');
  const person = PEOPLE[def.who];
  const manager = person.manager ? PEOPLE[person.manager] : null;
  const custom = def.verify?.manager;
  if (custom) return overridden(c, { name: manager?.name, ...custom });
  c.other(manager?.name ?? 'Second contact', `Confirmed, that's ${person.first}.`);
  verdict(t, 'strong');
}

const DIR_COST: Record<DirAction, number> = {
  unlock: 1,
  reset: 2,
  disable: 1,
  enable: 1,
  delete: 1,
  revoke: 1,
  'mfa-reset': 2,
  'mfa-remove': 1,
  'rule-remove': 1,
  'group-add': 1,
  'group-remove': 1,
  'key-read': 3,
  'key-rotate': 1,
  'device-lock': 1,
  'device-wipe': 1,
  'signout-host': 2,
};
export const dirCost = (a: DirAction) => DIR_COST[a];

const SENSITIVE: DirAction[] = ['unlock', 'reset', 'mfa-reset', 'key-read'];

function directory(s: Shift, t: Ticket, def: TicketDef, a: Extract<Action, { t: 'dir' }>, catalog: Catalog) {
  const c = ctx(s, t, a.arg ?? '');
  const target = def.target ?? def.who;
  const acc = account(t.world, a.who);
  const person = PEOPLE[a.who];
  spend(s, catalog, DIR_COST[a.do]);
  if (s.over) return;

  if (a.who !== target) {
    c.sys(`Changed ${person.name}'s account, which has nothing to do with this ticket.`);
    c.harm(`You changed ${person.name}'s account by mistake.`);
    return;
  }
  if (SENSITIVE.includes(a.do) && t.verified !== 'strong') c.strike(WHY_VERIFY);

  switch (a.do) {
    case 'unlock':
      c.sys(acc.locked ? `Unlocked ${person.sam}.` : `${person.sam} was not locked.`);
      acc.locked = false;
      acc.badPwd = 0;
      break;
    case 'reset':
      acc.pwdSet = 'Just now';
      acc.mustChange = true;
      c.sys('Temporary password set. They have to choose a new one at the next sign-in.');
      break;
    case 'disable':
      acc.enabled = false;
      c.sys(`${person.name}'s account is disabled.`);
      break;
    case 'enable':
      acc.enabled = true;
      c.sys(`${person.name}'s account is enabled.`);
      break;
    case 'delete':
      acc.deleted = true;
      acc.enabled = false;
      c.sys(`${person.name}'s account is deleted, mailbox and files included.`);
      c.harm('Deleted an account. The mailbox and files are on a 30-day timer now.');
      break;
    case 'revoke':
      acc.sessions = 0;
      c.sys('Every signed-in session was ended.');
      break;
    case 'mfa-reset':
      acc.mfa = [];
      c.sys('Sign-in methods cleared. They register a new phone at the next sign-in.');
      break;
    case 'mfa-remove':
      acc.mfa = acc.mfa.filter((m) => m.id !== a.arg);
      c.sys('Removed that sign-in method.');
      break;
    case 'rule-remove':
      acc.rules = acc.rules.filter((r) => r.id !== a.arg);
      c.sys('Removed the mailbox rule.');
      break;
    case 'group-add':
      if (a.arg && !acc.groups.includes(a.arg)) acc.groups.push(a.arg);
      c.sys(`Added ${person.first} to ${a.arg}.`);
      break;
    case 'group-remove':
      acc.groups = acc.groups.filter((g) => g !== a.arg);
      c.sys(`Removed ${person.first} from ${a.arg}.`);
      break;
    case 'key-read':
      c.sys('You read the 48-digit key out loud, six digits at a time.');
      break;
    case 'key-rotate':
      c.sys('New recovery key issued. The one you read out no longer works.');
      break;
    case 'device-lock':
    case 'device-wipe':
      for (const d of acc.devices) if (d.host === a.arg) d.state = a.do === 'device-lock' ? 'locked' : 'wiped';
      c.sys(a.do === 'device-lock' ? 'Lock command sent. It applies when the device is online.' : 'Wipe command sent. It runs when the device is online.');
      break;
    case 'signout-host':
      acc.lockouts = acc.lockouts.map((l) => (l.caller === a.arg ? { ...l, caller: `${l.caller} (signed out)` } : l));
      c.sys(`Signed ${person.first} out of ${a.arg}.`);
      break;
  }
  def.on?.[`dir:${a.do}:${a.arg}`]?.(c);
  def.on?.[`dir:${a.do}`]?.(c);
}

function desktop(s: Shift, t: Ticket, def: TicketDef, a: Extract<Action, { t: 'app' }>, catalog: Catalog) {
  const c = ctx(s, t, a.do);
  const w = t.world;
  const row = Object.hasOwn(w.apps, a.app) ? w.apps[a.app].rows.find((r) => r.id === a.row) : undefined;
  const button = row?.actions?.find((x) => x.do === a.do);
  if (!row || !button) return;
  spend(s, catalog, button.cost);
  if (s.over) return;

  const handler = def.on?.[`app:${a.app}/${a.row}/${a.do}`];
  if (handler) return handler(c);

  const key = `${a.app}/${a.do}`;
  if (a.app === 'power') return a.row === 'restart' ? c.restart() : c.sys('Signed out and back in. No change.');
  if (key === 'taskmgr/end') {
    w.apps.taskmgr.rows = w.apps.taskmgr.rows.filter((r) => r.id !== a.row);
    c.sys(`Ended ${a.row}.`);
    if (w.flags.unsaved && /excel|word/i.test(a.row)) loseWork(c);
    return;
  }
  if (key === 'services/restart') return c.sys(`Restarted ${row.label}. No change.`);
  if (key === 'devmgr/rollback') return c.sys('Rolled the driver back. No change.');
  if (key === 'devmgr/disable') {
    c.sys(`Disabled ${row.value}. The remote session died with it.`);
    c.miss('nic');
    w.dev.reach = 'voice';
    w.dev.reachNote = 'You switched off the network adapter you were connected through.';
    t.opened = t.opened.filter((x) => x !== 'remote');
    return;
  }
  if (key === 'storage/clean') return c.sys('Cleaned up temporary files.');
  if (key === 'storage/empty') return c.sys('Recycle Bin emptied.');
  if (key === 'outlook/rebuild') return c.sys('Created a new mail profile and downloaded the whole mailbox again.');
  if (key === 'portal/install') {
    setRow(w, 'portal', a.row, { value: 'Installed', actions: [] });
    return c.sys(`Installed ${row.label}.`);
  }
  c.sys('Done. No change.');
}

function loseWork(c: Ctx) {
  c.w.flags.unsaved = false;
  c.say('That had two hours of work in it. Unsaved work.', -28);
  c.harm('Unsaved work was lost.');
}

function terminal(s: Shift, t: Ticket, def: TicketDef, raw: string, catalog: Catalog) {
  const w = t.world;
  const c = ctx(s, t, raw);
  const dev = w.dev;
  if (dev.reach === 'none') {
    s.fx.push({ k: 'out', id: t.id, lines: ['No connection to this machine, and nobody is sitting at it.'] });
    return;
  }
  if (dev.reach === 'remote' && !t.opened.includes('remote')) {
    t.opened.push('remote');
    spend(s, catalog, 2);
  }
  if (s.over) return;
  const res = runCommand(w, raw);
  spend(s, catalog, res.cost + (dev.reach === 'voice' && res.cost ? 1 : 0));
  if (s.over) return;
  s.fx.push({ k: 'out', id: t.id, lines: res.out });
  if (res.key.startsWith('shutdown')) {
    if (res.key.endsWith('/s')) {
      c.say('It turned off. All the way off.', -4);
      c.miss('shutdown');
    }
    if (def.on?.['app:power/restart/go']) return def.on['app:power/restart/go'](c);
    return c.restart();
  }
  def.on?.[`cmd:${res.key}`]?.(c);
  def.on?.[`cmd:${res.key.split(' ')[0]}`]?.(c);
}

function bench(s: Shift, t: Ticket, def: TicketDef, a: Extract<Action, { t: 'bench' }>, catalog: Catalog) {
  const b = t.world.bench;
  if (!b || !Object.hasOwn(b.cables, a.cable)) return;
  const c = ctx(s, t, a.port ?? '');
  spend(s, catalog, 1);
  if (s.over) return;
  if (b.kind === 'pc') {
    if (!a.port) return;
    b.cables[a.cable] = a.port;
    def.on?.[`bench:${a.cable}`]?.(c);
  } else {
    const cable = b.cables[a.cable]!;
    if (cable.pulled) return;
    const loop = cable.a.startsWith('jack') && cable.b.startsWith('jack');
    if (loop) cable.pulled = true;
    def.on?.[loop ? 'bench:loop' : 'bench:wrong']?.(c);
  }
}

/* --------------------------------------------------------------- reducer */

export function apply(prev: Shift, action: Action, catalog: Catalog): Shift {
  const s: Shift = structuredClone(prev);
  s.fx = [];
  if (s.over) return s;
  const find = (id: string) => s.tickets.find((x) => x.id === id);

  if (action.t === 'triage') {
    const t = find(action.id);
    if (!t || !open(t) || t.triage) return prev;
    const def = catalog(t.id);
    const priority = MATRIX[action.impact][action.urgency];
    const exact = [def.triage, ...(def.triageOk ?? [])].some(([i, u]) => i === action.impact && u === action.urgency);
    const right = exact ? 'yes' : Math.abs(priority - truePriority(def)) <= 1 ? 'near' : 'no';
    t.triage = { impact: action.impact, urgency: action.urgency, priority, right };
    s.fx.push({ k: 'stamp', id: t.id, priority, right });
    return s;
  }

  if (action.t === 'open') {
    const t = find(action.id);
    if (!t || !open(t) || t.parent || !t.triage) return prev;
    s.active = t.id;
    if (t.touchedAt === null) {
      t.touchedAt = s.clock;
      t.status = 'open';
      const def = catalog(t.id);
      const wait = s.clock - t.arrivedAt;
      if (def.channel === 'phone' && wait > 10) ctx(s, t, '').say('Finally. I know every note of your hold music.', -4);
    }
    return s;
  }

  if (action.t === 'leave') {
    s.active = null;
    return s;
  }

  if (action.t === 'skip') {
    const active = s.active ? find(s.active) : null;
    const from = s.clock;
    let target: number | null = null;
    if (active?.waiting) target = active.waiting.until;
    else if (!s.tickets.some((t) => open(t) && !t.parent && !t.waiting)) {
      const next = [
        ...s.upcoming.map((x) => x.at),
        ...s.tickets.filter((t) => open(t) && t.waiting).map((t) => t.waiting!.until),
      ];
      target = next.length ? Math.min(...next) : null;
    }
    if (target === null || target <= s.clock) return prev;
    spend(s, catalog, target - s.clock);
    s.fx.push({ k: 'jump', from, to: s.clock });
    settle(s, catalog);
    return s;
  }

  const t = s.active ? find(s.active) : undefined;
  if (!t || t.status !== 'open') return prev;
  const def = catalog(t.id);
  const c = ctx(s, t, '');
  const cured = () => (def.root ? def.root(t.world) : def.fixed(t.world));
  const wasFixed = def.fixed(t.world);
  const wasCured = cured();

  switch (action.t) {
    case 'ask': {
      const ask = def.asks.find((x) => x.id === action.q);
      if (!ask || t.asked.includes(ask.id) || (ask.when && !ask.when(t, t.world))) return prev;
      t.asked.push(ask.id);
      t.log.push({ who: 'you', text: ask.say, at: s.clock });
      spend(s, catalog, ask.cost ?? 1);
      if (s.over) break;
      c.say(typeof ask.reply === 'string' ? ask.reply : ask.reply(t.world, t), ask.mood ?? 0);
      if (ask.clue) c.clue(ask.clue);
      ask.do?.(c);
      break;
    }
    case 'verify':
      if (t.asked.includes(`verify:${action.how}`)) return prev;
      t.asked.push(`verify:${action.how}`);
      verify(s, t, def, action.how, catalog);
      break;
    case 'tool': {
      if (t.opened.includes(action.tool)) return prev;
      const cost = { directory: 1, remote: 2, status: 0, mail: 1, bench: 1 }[action.tool];
      spend(s, catalog, cost);
      if (s.over) break;
      if (action.tool === 'remote' && t.world.dev.reach !== 'remote') {
        c.sys(`Remote session failed. ${t.world.dev.reachNote}`);
        break;
      }
      t.opened.push(action.tool);
      if (action.tool === 'remote') c.sys(`Connected to ${t.world.dev.host}.`);
      def.on?.[`tool:${action.tool}`]?.(c);
      break;
    }
    case 'cmd':
      terminal(s, t, def, action.line, catalog);
      break;
    case 'dir':
      if (!Object.hasOwn(DIR_COST, action.do) || !t.world.people.some((p) => p.who === action.who)) return prev;
      directory(s, t, def, action, catalog);
      break;
    case 'app':
      desktop(s, t, def, action, catalog);
      break;
    case 'mail': {
      const mail = t.world.mail;
      const part = mail?.parts.find((x) => x.id === action.part);
      if (!mail || !part || mail.flagged.includes(part.id)) return prev;
      mail.flagged.push(part.id);
      if (part.bad || part.slot === 'from' || part.slot === 'link') c.clue(part.reveal);
      break;
    }
    case 'mail-report':
      if (!t.world.mail || t.world.mail.reported) return prev;
      spend(s, catalog, 1);
      if (s.over) break;
      t.world.mail.reported = true;
      c.sys('Reported as phishing. Security can now pull it from every inbox.');
      def.on?.['mail-report']?.(c);
      break;
    case 'bench':
      bench(s, t, def, action, catalog);
      break;
    case 'spell': {
      const spell = t.world.spell;
      if (!spell || spell.done) return prev;
      if (action.text.toUpperCase() !== spell.answer) {
        spend(s, catalog, 1);
        if (s.over) break;
        c.say("No, that's not what I said. I was very clear.", -3);
        break;
      }
      spell.done = true;
      c.clue(`${spell.label}: ${spell.answer}`);
      c.say("That's the one. You're good at this.", 4);
      break;
    }
    case 'kb':
      if (t.read.includes(action.id)) return prev;
      t.read.push(action.id);
      spend(s, catalog, 1);
      break;
    case 'hint': {
      if (s.twist === 'no-mags') return prev;
      const text = def.hints[Math.min(t.hints, def.hints.length - 1)]!;
      t.hints++;
      spend(s, catalog, 2);
      if (s.over) break;
      c.other('Mags', text);
      break;
    }
    case 'test': {
      if (def.noTest && !def.unseen) return prev;
      t.log.push({ who: 'you', text: 'Can you try it again for me now?', at: s.clock });
      spend(s, catalog, 1);
      if (s.over) break;
      if (def.noTest) {
        // Hiding the button would give an impostor away, so it does nothing useful instead.
        c.say(typeof def.broken === 'string' ? def.broken : def.broken(t.world), -4);
        break;
      }
      const ok = def.fixed(t.world);
      const text = ok ? def.works : typeof def.broken === 'string' ? def.broken : def.broken(t.world);
      c.say(text, ok ? (t.tested === 'pass' ? 0 : 18) : -7);
      t.tested = ok ? 'pass' : 'fail';
      break;
    }
    case 'link': {
      const child = find(action.id);
      if (!child || child.id === t.id || !open(child) || child.parent) return prev;
      spend(s, catalog, 1);
      if (s.over) break;
      const other = catalog(child.id);
      if (def.problem && other.problem === def.problem) {
        attach(t, child);
        c.sys(`Linked #${child.no} from ${PEOPLE[other.who].first}. It closes together with this one.`);
      } else {
        c.sys(`${PEOPLE[other.who].first} replied: "Why is my ticket merged with this?" Unlinked it again.`);
        c.miss(`link:${child.id}`);
        child.mood = Math.max(0, child.mood - 12);
      }
      break;
    }
    case 'major': {
      if (t.major) return prev;
      spend(s, catalog, 1);
      if (s.over) break;
      if (!def.major) {
        c.other('Mags', 'A major incident is for when a whole floor stops. This is one ticket. Breathe.');
        c.miss('major');
        break;
      }
      t.major = true;
      t.triage = { impact: 1, urgency: 1, priority: 1, right: 'yes' };
      for (const x of s.tickets) if (x.id !== t.id && open(x) && !x.parent && catalog(x.id).problem === def.problem) attach(t, x);
      s.fx.push({ k: 'major', id: t.id });
      def.on?.major?.(c);
      break;
    }
    case 'resolve':
    case 'escalate': {
      const noteIndex = action.note;
      if (!def.notes[noteIndex]) return prev;
      spend(s, catalog, 1);
      if (s.over) break;
      const how =
        action.t === 'resolve'
          ? ({ outcome: 'resolve', noteIndex } as const)
          : ({ outcome: 'escalate', team: action.team, noteIndex } as const);
      if (action.t === 'escalate') c.sys(`Passed to ${TEAM_NAMES[action.team]}.`);
      close(s, t, catalog, how);
      for (const id of t.linked) {
        const child = find(id);
        if (child && open(child)) close(s, child, catalog, { outcome: 'linked', parent: t });
      }
      break;
    }
  }

  if (!s.over && !wasFixed && def.fixed(t.world)) s.fx.push({ k: 'fixed', id: t.id });
  if (!s.over && def.problem && !wasCured && cured()) {
    // Same cause, separate tickets: fixing it here fixes it for them too.
    for (const x of s.tickets) {
      const other = catalog(x.id);
      if (x.id !== t.id && open(x) && other.problem === def.problem) other.on?.shared?.(ctx(s, x, ''));
    }
  }
  settle(s, catalog);
  return s;
}

/** End-of-shift checks. */
function settle(s: Shift, catalog: Catalog) {
  if (s.over === 'breach') {
    for (const t of s.tickets) {
      if (!open(t)) continue;
      const source = s.fx.some((f) => f.k === 'breach' && f.id === t.id);
      close(s, t, catalog, source ? { outcome: 'breach', noteIndex: null } : { outcome: 'handover', noteIndex: null });
    }
    s.active = null;
    s.fx.push({ k: 'over' });
    return;
  }
  if (!s.over && !s.upcoming.length && s.tickets.every((t) => !open(t))) {
    s.over = 'done';
    s.active = null;
    s.fx.push({ k: 'over' });
  }
}
