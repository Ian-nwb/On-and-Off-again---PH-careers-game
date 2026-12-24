import { DOMAIN, PEOPLE } from '../content/people';
import type {
  Account,
  AppId,
  AppView,
  Device,
  FloorId,
  ManagedDevice,
  PersonId,
  Row,
  RowAction,
  StatusRow,
  World,
} from './types';

export const DC1 = '10.20.0.10';
export const DC2 = '10.20.0.11';
export const FILES = '10.20.0.20';
export const PRINT = '10.20.0.30';
export const HUB = '10.20.0.40';
export const GERALD = '10.20.3.50';
export const VPN_GW = '203.0.113.10';

const VLAN: Record<FloorId, number> = { b1: 9, f1: 1, f2: 2, f3: 3, f4: 4, f5: 5, remote: 50 };

/** Stable per-person numbers so hostnames and addresses look consistent across tickets. */
const seat = (id: PersonId) => Number(PEOPLE[id].employeeNo) % 200;

const LAPTOPS: PersonId[] = ['victoria', 'arturo', 'priya', 'bea', 'jaz', 'marco', 'hana', 'owen', 'nina'];

export function hostOf(id: PersonId): string {
  const n = String(VLAN[PEOPLE[id].floor] * 100 + (seat(id) % 100)).padStart(4, '0');
  return `MF-${LAPTOPS.includes(id) ? 'LT' : 'DT'}-${n}`;
}

const macOf = (id: PersonId) => {
  const n = seat(id);
  const hex = (v: number) => (v % 256).toString(16).padStart(2, '0').toUpperCase();
  return `3C-52-82-${hex(n * 7 + 19)}-${hex(n * 13 + 5)}-${hex(n * 29 + 77)}`;
};

export function lease(vlan: number, who: PersonId) {
  return {
    apipa: false,
    ip: `10.20.${vlan}.${50 + (seat(who) % 150)}`,
    mask: '255.255.255.0',
    gw: `10.20.${vlan}.1`,
    dhcpServer: DC1,
    dns: [DC1, DC2],
  };
}

export function defaultDevice(who: PersonId): Device {
  const person = PEOPLE[who];
  const laptop = LAPTOPS.includes(who);
  const vlan = VLAN[person.floor];
  const wifi = laptop && person.floor !== 'f3';
  return {
    host: hostOf(who),
    model: laptop ? '14-inch laptop, 16 GB RAM' : 'Small tower PC, 16 GB RAM',
    owner: who,
    vlan,
    reach: 'remote',
    reachNote: '',
    nic: {
      name: wifi ? 'Wi-Fi' : 'Ethernet',
      desc: wifi ? 'Wi-Fi 6E AX211 160MHz' : 'Gigabit Ethernet',
      mac: macOf(who),
      link: true,
      dnsManual: false,
      ...lease(vlan, who),
    },
    bootedAt: 'Today, 07:52',
    uptime: '0:00:24:11',
    wrongClock: null,
    spooler: 'Running',
    user: null,
    procs: [
      { name: 'msedge.exe', cpu: 3, mem: '912 MB' },
      { name: 'OUTLOOK.EXE', cpu: 1, mem: '388 MB' },
      { name: 'ms-teams.exe', cpu: 2, mem: '641 MB' },
      { name: 'EXCEL.EXE', cpu: 0, mem: '204 MB' },
      { name: 'explorer.exe', cpu: 1, mem: '143 MB' },
    ],
  };
}

export function defaultAccount(who: PersonId): Account {
  const person = PEOPLE[who];
  const host = hostOf(who);
  const device: ManagedDevice = {
    host,
    model: LAPTOPS.includes(who) ? 'Laptop' : 'Desktop',
    seen: 'Today, 07:58',
    encrypted: true,
    keys: [],
    state: 'ok',
  };
  return {
    who,
    enabled: true,
    locked: false,
    badPwd: 0,
    pwdSet: '41 days ago',
    mustChange: false,
    deleted: false,
    groups: ['Domain Users', `SG-${person.dept.replace(/\s/g, '')}-Share`],
    mfa: [{ id: 'app', label: `Authenticator app (${person.first}'s phone)`, added: 'March 2025' }],
    sessions: 2,
    devices: [device],
    signins: [{ time: 'Today, 07:58', place: 'Office network', app: 'Windows sign-in', ok: true }],
    lockouts: [],
    rules: [],
  };
}

/** Security groups offered in the directory's "Add to group" list. */
export const GROUPS = [
  'SG-Finance-Invoices-RO',
  'SG-Finance-Invoices-RW',
  'SG-Finance-Payroll-RW',
  'SG-HRIS-Users',
  'SG-VPN-Users',
  'Workstation-Local-Admins',
];

export const act = (id: string, label: string, cost: number, danger = false): RowAction => ({
  do: id,
  label,
  cost,
  danger,
});

const row = (id: string, label: string, value?: string, tone?: Row['tone'], actions?: RowAction[]): Row => ({
  id,
  label,
  value,
  tone,
  actions,
});

export { row };

function defaultApps(dev: Device): Record<AppId, AppView> {
  const app = (id: AppId, name: string, rows: Row[], note?: string): AppView => ({ id, name, rows, note });
  return {
    taskmgr: app('taskmgr', 'Task Manager', [
      row('cpu', 'CPU', '11%', 'ok'),
      row('mem', 'Memory', '7.9 of 16 GB (49%)', 'ok'),
      row('disk', 'Disk', '2%', 'ok'),
      row('uptime', 'Up time', dev.uptime, 'mute'),
      ...dev.procs.map((x) =>
        row(x.name, x.name, `${x.cpu}% CPU, ${x.mem}`, 'mute', [act('end', 'End task', 1, true)]),
      ),
    ]),
    services: app('services', 'Services', [
      row('spooler', 'Print Spooler', 'Running', 'ok', [act('restart', 'Restart', 1)]),
      row('dhcp', 'DHCP Client', 'Running', 'ok', [act('restart', 'Restart', 1)]),
      row('dnscache', 'DNS Client', 'Running', 'ok'),
      row('audio', 'Windows Audio', 'Running', 'ok', [act('restart', 'Restart', 1)]),
      row('wuauserv', 'Windows Update', 'Running', 'ok'),
    ]),
    devmgr: app('devmgr', 'Device Manager', [
      row('display', 'Display adapters', 'Graphics card, driver 32.0.15', 'ok', [act('rollback', 'Roll back driver', 3)]),
      row('net', 'Network adapters', dev.nic.desc, 'ok', [act('disable', 'Disable', 1, true)]),
      row('audio', 'Audio inputs and outputs', 'Working properly', 'ok'),
      row('usb', 'USB controllers', 'Working properly', 'ok'),
    ]),
    network: app('network', 'Network settings', [
      row('status', dev.nic.name, 'Connected', 'ok'),
      row('ip', 'IP assignment', 'Automatic (DHCP)', 'ok'),
      row('dns', 'DNS assignment', 'Automatic (DHCP)', 'ok'),
      row('proxy', 'Proxy', 'Off', 'ok'),
    ]),
    storage: app('storage', 'Storage', [
      row('c', 'Local Disk (C:)', '142 GB free of 237 GB', 'ok'),
      row('temp', 'Temporary files', '1.2 GB', 'mute', [act('clean', 'Clean up', 2)]),
      row('bin', 'Recycle Bin', '0.3 GB', 'mute', [act('empty', 'Empty', 1, true)]),
    ]),
    printers: app('printers', 'Printers', [
      row('default', 'Default printer', 'MF-PRN-03 "Gerald"', 'ok'),
      row('queue', 'Print queue', 'Empty', 'ok'),
    ]),
    outlook: app('outlook', 'Outlook', [
      row('bar', 'Status bar', 'Connected to: Microsoft Exchange', 'ok'),
      row('sync', 'Last updated', 'Just now', 'ok'),
      row('profile', 'Mail profile', 'Default', 'mute', [act('rebuild', 'Create new profile', 20, true)]),
    ]),
    teams: app('teams', 'Teams devices', [
      row('mic', 'Microphone', 'Laptop microphone', 'ok'),
      row('spk', 'Speaker', 'Laptop speakers', 'ok'),
      row('cam', 'Camera', 'Laptop camera', 'ok'),
    ]),
    updates: app('updates', 'Windows Update', [
      row('state', 'Status', 'You are up to date', 'ok'),
      row('last', 'Last installed', 'Cumulative Update, 9 days ago', 'mute'),
    ]),
    portal: app('portal', 'Company Portal', [
      row('pdf', 'PDF Editor', 'Approved, licensed', 'ok', [act('install', 'Install', 2)]),
      row('zip', 'Archive tool', 'Approved', 'ok', [act('install', 'Install', 2)]),
      row('shot', 'Screen capture tool', 'Approved', 'ok', [act('install', 'Install', 2)]),
    ]),
    power: app(
      'power',
      'Power',
      [
        row('restart', 'Restart', 'Closes everything that is open', 'mute', [act('go', 'Restart now', 1)]),
        row('signout', 'Sign out', 'Closes the session', 'mute', [act('go', 'Sign out', 1)]),
      ],
    ),
  };
}

export function defaultStatus(): StatusRow[] {
  return [
    { id: 'internet', name: 'Internet link', tone: 'ok', text: 'Up, 9 ms' },
    { id: 'dc', name: 'Sign-in, DNS and DHCP (DC01)', tone: 'ok', text: 'Healthy' },
    { id: 'files', name: 'File shares (FILES01)', tone: 'ok', text: 'Healthy' },
    { id: 'print', name: 'Print server (PRINT01)', tone: 'ok', text: 'Healthy' },
    { id: 'mail', name: 'Microsoft 365', tone: 'ok', text: 'No known issues' },
    { id: 'vpn', name: 'VPN gateway', tone: 'ok', text: '61 people connected' },
    { id: 'sw5', name: 'Switch 5F', tone: 'ok', text: 'Healthy, CPU 6%' },
    { id: 'sw4', name: 'Switch 4F', tone: 'ok', text: 'Healthy, CPU 7%' },
    { id: 'sw3', name: 'Switch 3F', tone: 'ok', text: 'Healthy, CPU 5%' },
    { id: 'sw2', name: 'Switch 2F', tone: 'ok', text: 'Healthy, CPU 6%' },
    { id: 'sw1', name: 'Switch 1F', tone: 'ok', text: 'Healthy, CPU 8%' },
  ];
}

export function defaultWorld(who: PersonId, extra: PersonId[] = []): World {
  const dev = defaultDevice(who);
  const ids = [who, ...extra.filter((x) => x !== who)];
  return {
    dev,
    people: ids.map(defaultAccount),
    apps: defaultApps(dev),
    status: defaultStatus(),
    mail: null,
    bench: null,
    spell: null,
    flags: {},
  };
}

/* --------------------------------------------------- small edit helpers */

export const account = (w: World, who: PersonId): Account => {
  const found = w.people.find((x) => x.who === who);
  if (!found) throw new Error(`no directory entry for ${who}`);
  return found;
};

export const rowOf = (w: World, app: AppId, id: string): Row => {
  const found = w.apps[app].rows.find((x) => x.id === id);
  if (!found) throw new Error(`no row ${app}/${id}`);
  return found;
};

/** Patch a row, or insert it at the top when it does not exist yet. */
export function setRow(w: World, app: AppId, id: string, patch: Partial<Row>, at: 'top' | 'end' = 'top') {
  const rows = w.apps[app].rows;
  const found = rows.find((x) => x.id === id);
  if (found) Object.assign(found, patch);
  else {
    const fresh: Row = { id, label: id, ...patch };
    if (at === 'top') rows.unshift(fresh);
    else rows.push(fresh);
  }
}

export function setStatus(w: World, id: string, patch: Partial<StatusRow>) {
  const found = w.status.find((x) => x.id === id);
  if (found) Object.assign(found, patch);
  else w.status.unshift({ id, name: id, tone: 'warn', text: '', ...patch });
}

export const fqdn = (host: string) => `${host}.${DOMAIN}`;
