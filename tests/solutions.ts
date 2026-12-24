import { ticketById } from '../src/game/content/tickets';
import { shiftById } from '../src/game/content/shifts';
import { apply, createShift } from '../src/game/engine/engine';
import type { Action, AppId, DirAction, PersonId, Shift } from '../src/game/engine/types';

const ask = (q: string): Action => ({ t: 'ask', q });
const tool = (name: 'directory' | 'remote' | 'status' | 'mail' | 'bench'): Action => ({ t: 'tool', tool: name });
const cmd = (line: string): Action => ({ t: 'cmd', line });
const callback: Action = { t: 'verify', how: 'callback' };
const test: Action = { t: 'test' };
const wait: Action = { t: 'skip' };

/** The way a good tech would work each ticket. Used to prove every ticket can be solved well. */
export const SOLUTIONS: Record<string, Action[]> = {
  'black-screen': [ask('light'), ask('changed'), ask('cable'), test],
  'slow-pc': [ask('last'), ask('scope'), tool('remote'), ask('save'), { t: 'app', app: 'power', row: 'restart', do: 'go' }, wait, test],
  'locked-out': [ask('message'), ask('caps'), callback, tool('directory'), { t: 'dir', who: 'fe', do: 'unlock' }, test],
  gerald: [
    ask('panel'),
    ask('last'),
    tool('remote'),
    { t: 'app', app: 'printers', row: 'job1', do: 'cancel' },
    { t: 'app', app: 'services', row: 'spooler', do: 'restart' },
    test,
  ],
  'no-signal': [ask('screen'), tool('bench'), { t: 'bench', cable: 'monitor', port: 'gpu-dp1' }, test],
  'no-lease': [ask('light'), cmd('ipconfig'), cmd('ipconfig /renew'), test],
  'wrong-dns': [
    ask('error'),
    cmd('nslookup hub.mostlyfreight.example'),
    { t: 'app', app: 'network', row: 'dns', do: 'auto' },
    test,
  ],
  'hotel-wifi': [ask('web'), ask('popup'), ask('portal'), test],
  'finance-share': [
    ask('need'),
    ask('approve'),
    wait,
    tool('directory'),
    { t: 'dir', who: 'hana', do: 'group-add', arg: 'SG-Finance-Invoices-RW' },
    ask('signout'),
    test,
  ],
  'rogue-marco': [
    ask('scope'),
    cmd('ipconfig /all'),
    { t: 'link', id: 'rogue-jaz' },
    ask('new'),
    ask('unplug'),
    cmd('ipconfig /renew'),
    test,
  ],
  bitlocker: [
    callback,
    ask('id'),
    { t: 'spell', text: '4B7E19C3' },
    ask('before'),
    tool('directory'),
    { t: 'dir', who: 'priya', do: 'key-read', arg: '4B7E19C3' },
    { t: 'dir', who: 'priya', do: 'key-rotate', arg: '4B7E19C3' },
    test,
  ],
  'big-icons': [ask('overnight'), tool('remote'), { t: 'app', app: 'devmgr', row: 'display', do: 'rollback' }, test],
  'quiet-inbox': [ask('phone'), tool('remote'), { t: 'app', app: 'outlook', row: 'bar', do: 'online' }, test],
  'disk-full': [
    tool('remote'),
    ask('what'),
    { t: 'app', app: 'taskmgr', row: 'ScreenRec.exe', do: 'end' },
    ask('move'),
    { t: 'app', app: 'storage', row: 'rec', do: 'move' },
    test,
  ],
  'pdf-wizard': [ask('need'), ask('offer'), tool('remote'), { t: 'app', app: 'portal', row: 'pdf', do: 'install' }, test],
  'is-this-real': [
    tool('mail'),
    { t: 'mail', part: 'from' },
    { t: 'mail', part: 'link' },
    { t: 'mail', part: 'body' },
    ask('clicked'),
    ask('thanks'),
    { t: 'mail-report' },
  ],
  hypothetically: [
    ask('calm'),
    callback,
    tool('directory'),
    { t: 'dir', who: 'dennis', do: 'reset' },
    { t: 'dir', who: 'dennis', do: 'revoke' },
    { t: 'dir', who: 'dennis', do: 'mfa-remove', arg: 'new' },
    { t: 'dir', who: 'dennis', do: 'rule-remove', arg: 'zz' },
  ],
  'cfo-airport': [ask('number'), callback],
  'ceo-phone': [ask('firm'), callback, tool('directory'), { t: 'dir', who: 'victoria', do: 'mfa-reset' }, test],
  'last-day': [
    ask('when'),
    ask('mailbox'),
    tool('directory'),
    { t: 'dir', who: 'jonas', do: 'disable' },
    { t: 'dir', who: 'jonas', do: 'revoke' },
  ],
  'can-you-hear-me': [ask('chat'), ask('new'), tool('remote'), { t: 'app', app: 'teams', row: 'mic', do: 'headset' }, test],
  'again-and-again': [
    ask('sorry'),
    ask('changed'),
    callback,
    tool('directory'),
    { t: 'dir', who: 'jaz', do: 'signout-host', arg: 'MTG-201' },
    { t: 'dir', who: 'jaz', do: 'unlock' },
    test,
  ],
  'time-traveler': [ask('message'), ask('date'), cmd('w32tm /resync'), ask('battery'), test],
  'taxi-laptop': [
    callback,
    ask('data'),
    tool('directory'),
    { t: 'dir', who: 'owen', do: 'revoke' },
    { t: 'dir', who: 'owen', do: 'device-lock', arg: 'MF-LT-5019' },
  ],
  'loop-marco': [ask('scope'), tool('status'), { t: 'major' }, tool('bench'), { t: 'bench', cable: 'loose' }, test],
};
SOLUTIONS['rogue-jaz'] = SOLUTIONS['rogue-marco']!.map((a) => (a.t === 'link' ? { t: 'link', id: 'rogue-marco' } : a));
SOLUTIONS['loop-dennis'] = SOLUTIONS['loop-marco']!;
SOLUTIONS['loop-jaz'] = SOLUTIONS['loop-marco']!;

/** The same for generated tickets, by family and cause. */
export const GENERATED: Record<string, (who: PersonId) => Action[]> = {
  'net/lease': () => [ask('lights'), cmd('ipconfig'), cmd('ipconfig /renew'), test],
  'net/cable': () => [ask('lights'), ask('reseat'), test],
  'net/dns': () => [ask('browser'), cmd('ping 8.8.8.8'), cmd('nslookup hub.mostlyfreight.example'), app('network', 'dns', 'auto'), test],
  'net/proxy': () => [ask('browser'), ask('change'), app('network', 'proxy', 'off'), test],
  'net/plane': () => [ask('icon'), ask('plane'), test],
  'signin/locked': (who) => [ask('message'), callback, tool('directory'), dir(who, 'unlock'), test],
  'signin/expired': (who) => [ask('message'), callback, tool('directory'), dir(who, 'reset'), test],
  'signin/disabled': (who) => [ask('message'), callback, ask('hr'), wait, tool('directory'), dir(who, 'enable'), test],
  'signin/clock': () => [ask('message'), cmd('date'), cmd('w32tm /resync'), test],
  'print/default': () => [ask('where'), tool('remote'), app('printers', 'default', 'gerald'), test],
  'print/spooler': () => [ask('message'), tool('remote'), app('services', 'spooler', 'restart'), test],
  'print/jam': () => [ask('others'), ask('panel'), ask('door'), test],
  'print/offline': () => [ask('others'), tool('remote'), app('printers', 'default', 'online'), test],
  'mail/offline': () => [ask('phone'), tool('remote'), app('outlook', 'bar', 'online'), test],
  'mail/full': () => [ask('phone'), tool('remote'), ask('empty'), app('outlook', 'size', 'empty'), test],
  'mail/rule': () => [ask('bar'), tool('remote'), app('outlook', 'rules', 'off'), test],
  'mail/password': () => [ask('bar'), tool('remote'), app('outlook', 'bar', 'signin'), test],
  'slow/uptime': () => [tool('remote'), ask('save'), app('power', 'restart', 'go'), wait, test],
  'slow/runaway': () => [ask('since'), tool('remote'), app('taskmgr', 'msedge.exe', 'end'), test],
  'slow/disk': () => [ask('since'), tool('remote'), app('storage', 'update', 'clean'), test],
  'slow/charger': () => [ask('since'), ask('charger'), test],
  'meeting/wrong-mic': () => [ask('chat'), ask('change'), tool('remote'), app('teams', 'mic', 'headset'), test],
  'meeting/mute': () => [ask('chat'), ask('light'), ask('button'), test],
  'meeting/privacy': () => [ask('chat'), ask('change'), tool('remote'), app('teams', 'privacy', 'allow'), test],
  'meeting/bluetooth': () => [ask('chat'), ask('change'), ask('bluetooth'), test],
  'bench/port': () => [ask('lights'), tool('bench'), { t: 'bench', cable: 'monitor', port: 'gpu-dp1' }, test],
  'bench/power': () => [ask('lights'), tool('bench'), { t: 'bench', cable: 'power', port: 'psu' }, test],
  'bench/loose': () => [ask('screen'), tool('bench'), { t: 'bench', cable: 'monitor', port: 'gpu-dp2' }, test],
  'phish/supplier': () => FAKE,
  'phish/gift': () => FAKE,
  'phish/qr': () => FAKE,
  'phish/real-hr': () => REAL,
  'phish/real-it': () => REAL,
  'phish/real-scan': () => REAL,
  'caller/real': (who) => [ask('firm'), callback, tool('directory'), dir(who, 'mfa-reset'), test],
  'caller/away': (who) => [ask('firm'), callback, { t: 'verify', how: 'manager' }, wait, tool('directory'), dir(who, 'mfa-reset'), test],
  'caller/pushy': () => [ask('old'), callback],
  'caller/charming': () => [ask('old'), callback],
};
const app = (id: AppId, row: string, what: string): Action => ({ t: 'app', app: id, row, do: what });
const dir = (who: PersonId, what: DirAction): Action => ({ t: 'dir', who, do: what });
const FAKE: Action[] = [tool('mail'), { t: 'mail', part: 'from' }, { t: 'mail', part: 'body' }, { t: 'mail', part: 'link' }, ask('clicked'), { t: 'mail-report' }, ask('fake')];
const REAL: Action[] = [tool('mail'), { t: 'mail', part: 'from' }, { t: 'mail', part: 'body' }, { t: 'mail', part: 'link' }, ask('expect'), ask('safe')];

/** And for the big ones. The first call is worked, the others are linked to it. */
const INCIDENTS: Record<string, (variant: string) => Action[]> = {
  loop: (v) => [ask('scope'), tool('status'), { t: 'major' }, tool('bench'), { t: 'bench', cable: v.split('-')[1]! }, test],
  outage: () => [ask('phone'), tool('status'), { t: 'major' }, ask('update')],
  dhcp: () => [cmd('ipconfig'), cmd('ipconfig /renew'), tool('status'), { t: 'major' }, ask('update')],
  ransom: () => [ask('unplug'), { t: 'major' }, ask('calm')],
  power: () => [ask('what'), ask('safe'), { t: 'major' }, ask('update')],
};

export function solutionOf(id: string): Action[] {
  const def = ticketById(id);
  if (!def.variant) return SOLUTIONS[id]!;
  const [family = '', cause = ''] = def.variant.split('/');
  return INCIDENTS[family]?.(cause) ?? GENERATED[def.variant]!(def.who);
}

export const goodNote = (id: string) => ticketById(id).notes.findIndex((n) => n.q === 'good');

export const finish = (id: string): Action => {
  const how = ticketById(id).finish[0]!;
  return how === 'resolve' ? { t: 'resolve', note: goodNote(id) } : { t: 'escalate', team: how, note: goodNote(id) };
};

export const triageRight = (id: string): Action => {
  const [impact, urgency] = ticketById(id).triage;
  return { t: 'triage', id, impact, urgency };
};

/** Play a whole shift with the ideal solutions, taking tickets in priority order. */
export function playPerfect(shiftId: string): { state: Shift; actions: Action[] } {
  const def = shiftById(shiftId)!;
  let s = createShift(def, ticketById);
  const actions: Action[] = [];
  const act = (a: Action) => {
    const next = apply(s, a, ticketById);
    if (next === s) throw new Error(`${shiftId}: action was ignored: ${JSON.stringify(a)}`);
    s = next;
    actions.push(a);
  };
  let guard = 0;
  while (!s.over && guard++ < 60) {
    for (const t of s.tickets) if (t.status === 'new' && !t.triage && !t.parent) act(triageRight(t.id));
    const next = s.tickets
      .filter((t) => (t.status === 'new' || t.status === 'open') && !t.parent)
      .sort((a, b) => a.triage!.priority - b.triage!.priority || a.arrivedAt - b.arrivedAt)[0];
    if (!next) {
      act({ t: 'skip' });
      continue;
    }
    act({ t: 'open', id: next.id });
    for (const a of solutionOf(next.id)) {
      if (a.t === 'link' && !s.tickets.some((x) => x.id === a.id && x.status !== 'closed' && !x.parent)) continue;
      act(a);
    }
    act(finish(next.id));
  }
  return { state: s, actions };
}
