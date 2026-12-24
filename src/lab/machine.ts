/**
 * A Windows PC that only exists as data. Everything the commands show comes from here,
 * and everything they change ends up here, so it can be broken and repaired like a real one.
 */
export interface FileNode {
  kind: 'file';
  text: string;
  size: number;
  date: string;
  /** In use or protected, so it cannot be deleted right now. */
  held?: string;
}
export interface DirNode {
  kind: 'dir';
  items: Record<string, Node>;
  date: string;
  /** Only administrators may look inside. */
  secret?: boolean;
}
export type Node = FileNode | DirNode;

export interface Service {
  label: string;
  running: boolean;
}
export interface Proc {
  name: string;
  pid: number;
  /** Kilobytes. */
  mem: number;
  /** Seconds of processor time. */
  cpu: number;
  port?: number;
  hangs?: boolean;
}
export interface Account {
  name: string;
  title: string;
  locked: boolean;
  enabled: boolean;
  groups: string[];
}
export interface LogEntry {
  time: string;
  level: 'Error' | 'Warning' | 'Information' | 'Critical';
  id: number;
  source: string;
  text: string;
}

export interface Machine {
  host: string;
  user: string;
  /** Typing into PowerShell instead of the classic prompt. */
  ps: boolean;
  cwd: string[];
  disk: DirNode;
  nic: { link: boolean; ip: string | null; mask: string; gw: string | null; dns: string[]; dhcp: boolean; apipa: boolean; mac: string };
  /** What the DHCP server would give out, or null when nobody answers. */
  lease: { ip: string; gw: string; dns: string[] } | null;
  /** Names this PC remembers, right or wrong. */
  cache: Record<string, string>;
  /** Addresses that do not answer, and why. */
  silent: Record<string, 'down' | 'firewall'>;
  /** Open doors, as "ip:port". */
  doors: string[];
  /** The way to the internet ends after this many hops, or null when it is fine. */
  cut: number | null;
  services: Record<string, Service>;
  procs: Proc[];
  accounts: Record<string, Account>;
  admins: string[];
  policies: { have: string[]; waiting: string[] };
  drives: Record<string, string>;
  /** store: component store and files are damaged. files: only the files. */
  damage: 'none' | 'files' | 'store';
  events: LogEntry[];
  free: number;
  /** Set by commands that end the session. */
  restarted: boolean;
}

export const DNS1 = '10.20.0.10';
export const DNS2 = '10.20.0.11';
export const DOMAIN = 'mostlyfreight.example';

/** What the company's DNS server knows. */
export const COMPANY: Record<string, string> = { dc01: DNS1, dc02: DNS2, files01: '10.20.0.30', print01: '10.20.0.31', hub: '10.20.0.40', gerald: '10.20.1.50' };
/** What every DNS server knows. */
export const WORLD: Record<string, string> = { 'example.com': '192.0.2.80', 'www.example.com': '192.0.2.80', 'example.net': '192.0.2.90', 'dns.google': '8.8.8.8' };

const DAY = '24/12/2026';
export const file = (text: string, size = Math.max(1, text.length), date = `${DAY}  08:01`): FileNode => ({ kind: 'file', text, size, date });
export const dir = (items: Record<string, Node> = {}, date = `${DAY}  08:01`): DirNode => ({ kind: 'dir', items, date });

const appLog = [
  '08:00:02 INFO  tracker started, version 4.2',
  '08:00:05 INFO  connected to hub.mostlyfreight.example',
  '08:14:31 WARN  slow answer from hub (2100 ms)',
  '08:20:10 INFO  142 parcels synced',
  '08:41:09 ERROR label printer: queue "labels" not found',
  '08:41:12 INFO  retry in 30 seconds',
  '08:41:42 ERROR label printer: queue "labels" not found',
  '08:55:00 INFO  88 parcels synced',
  '09:02:17 WARN  slow answer from hub (1800 ms)',
  '09:10:44 INFO  user you signed in',
].join('\n');

export function newMachine(): Machine {
  return {
    host: 'LAB-PC-01',
    user: 'you',
    ps: false,
    cwd: ['Users', 'you'],
    disk: dir({
      Users: dir({
        you: dir({
          Desktop: dir({ 'todo.txt': file('1. Coffee\n2. Look around in here\n3. Find the note from Mags\n') }),
          Documents: dir({
            'budget.xlsx': file('(this is a spreadsheet, not a text file)', 48_213, '22/12/2026  16:20'),
            Letters: dir({ 'from-mags.txt': file('Well done, you found it.\nThe spare key is under Gerald.\n  Mags\n') }),
          }),
          Downloads: dir({ 'setup.exe': file('MZ...', 8_120_332, '20/12/2026  11:02'), 'manual.pdf': file('%PDF-1.7 ...', 2_400_112, '20/12/2026  11:05') }),
          'notes.txt': file('Printer on 1F is called Gerald.\nAsk before you restart a server.\nCoffee machine: hit it on the left side.\n', undefined, '23/12/2026  17:44'),
        }),
        cora: { ...dir(), secret: true },
        Public: dir(),
      }),
      Windows: dir({
        System32: dir({
          drivers: dir({ etc: dir({ hosts: file('# Names in here win against every DNS server.\n127.0.0.1  localhost\n') }) }),
          spool: dir({ PRINTERS: dir() }),
        }),
        Temp: dir(),
      }),
      'Program Files': dir({ Tracker: dir({ 'tracker.exe': file('MZ...', 14_220_001), 'readme.txt': file('Tracker 4.2. Logs are in C:\\Logs.\n') }) }),
      Logs: dir({ 'app.log': file(appLog, undefined, `${DAY}  09:10`) }),
      Temp: dir({ 'setup.log': file('Setup finished without errors.\n') }),
    }),
    nic: { link: true, ip: '10.20.3.57', mask: '255.255.255.0', gw: '10.20.3.1', dns: [DNS1, DNS2], dhcp: true, apipa: false, mac: '00-1A-2B-3C-4D-5E' },
    lease: { ip: '10.20.3.57', gw: '10.20.3.1', dns: [DNS1, DNS2] },
    cache: {},
    silent: {},
    doors: ['10.20.0.40:443', '10.20.0.30:445', '10.20.0.10:53', '10.20.0.10:389', '10.20.0.31:445', '10.20.1.50:9100', '192.0.2.80:443', '192.0.2.80:80', '8.8.8.8:53', '8.8.8.8:443'],
    cut: null,
    services: {
      Dhcp: { label: 'DHCP Client', running: true },
      Dnscache: { label: 'DNS Client', running: true },
      EventLog: { label: 'Windows Event Log', running: true },
      Spooler: { label: 'Print Spooler', running: true },
      Themes: { label: 'Themes', running: true },
      wuauserv: { label: 'Windows Update', running: false },
      W32Time: { label: 'Windows Time', running: true },
      WSearch: { label: 'Windows Search', running: true },
      Tracker: { label: 'Tracker Sync Service', running: true },
    },
    procs: [
      { name: 'System', pid: 4, mem: 148, cpu: 95 },
      { name: 'svchost.exe', pid: 1012, mem: 31_204, cpu: 22 },
      { name: 'spoolsv.exe', pid: 2188, mem: 14_816, cpu: 3 },
      { name: 'explorer.exe', pid: 5120, mem: 142_880, cpu: 41 },
      { name: 'OUTLOOK.EXE', pid: 7716, mem: 310_204, cpu: 88 },
      { name: 'msedge.exe', pid: 8340, mem: 512_660, cpu: 130 },
      { name: 'ms-teams.exe', pid: 8812, mem: 455_032, cpu: 104 },
      { name: 'tracker.exe', pid: 6120, mem: 96_400, cpu: 17, port: 8080 },
    ],
    accounts: {
      cdizon: { name: 'Cora Dizon', title: 'Accounts Payable', locked: false, enabled: true, groups: ['Domain Users', 'Finance-RW'] },
      rcruz: { name: 'Ramon Cruz', title: 'Payroll Officer', locked: false, enabled: true, groups: ['Domain Users', 'Finance-RW', 'Payroll-RW'] },
      bsantos: { name: 'Bea Santos', title: 'Marketing Lead', locked: false, enabled: true, groups: ['Domain Users', 'Marketing-RW'] },
      tpark: { name: 'Theo Park', title: 'Designer', locked: false, enabled: true, groups: ['Domain Users', 'Marketing-RW'] },
      jmendoza: { name: 'Jaz Mendoza', title: 'Sales Coordinator', locked: false, enabled: true, groups: ['Domain Users', 'Sales-RW'] },
      fvillanueva: { name: 'Fe Villanueva', title: 'Receptionist', locked: false, enabled: true, groups: ['Domain Users'] },
      gsteel: { name: 'Greg Steel', title: 'Left in June', locked: false, enabled: false, groups: ['Domain Users', 'Sales-RW'] },
    },
    admins: ['Administrator', 'MOSTLY\\Domain Admins', 'MOSTLY\\helpdesk'],
    policies: { have: ['Default Domain Policy', 'Screen lock 10 min', 'Printers 1F'], waiting: [] },
    drives: { S: '\\\\files01\\shared' },
    damage: 'none',
    events: [
      { time: `${DAY} 09:10:44`, level: 'Information', id: 7001, source: 'Winlogon', text: 'User sign-in notification.' },
      { time: `${DAY} 08:41:42`, level: 'Error', id: 100, source: 'Tracker', text: 'Label printer: queue "labels" not found.' },
      { time: `${DAY} 08:41:09`, level: 'Error', id: 100, source: 'Tracker', text: 'Label printer: queue "labels" not found.' },
      { time: `${DAY} 07:58:12`, level: 'Information', id: 6005, source: 'EventLog', text: 'The Event log service was started.' },
      { time: `23/12/2026 17:50:01`, level: 'Warning', id: 1014, source: 'DNS Client Events', text: 'Name resolution for the name wpad timed out.' },
    ],
    free: 61_203_890_176,
    restarted: false,
  };
}

/* ------------------------------------------------------------ the disk */

/** Windows does not care about capital letters, but it remembers them. */
export const keyOf = (d: DirNode, name: string): string | undefined => Object.keys(d.items).find((k) => k.toLowerCase() === name.toLowerCase());
export const child = (d: DirNode, name: string): Node | undefined => {
  const k = keyOf(d, name);
  return k === undefined ? undefined : d.items[k];
};

/** Turns what somebody typed into a full path. Null when it leaves C:. */
export function resolve(m: Machine, typed: string): string[] | null {
  let text = typed.trim().replace(/^"|"$/g, '').replaceAll('/', '\\');
  text = text.replace(/^~/, `C:\\Users\\${m.user}`).replace(/%userprofile%|\$home|\$env:userprofile/i, `C:\\Users\\${m.user}`).replace(/%temp%|\$env:temp/i, 'C:\\Temp').replace(/%windir%|%systemroot%|\$env:windir/i, 'C:\\Windows');
  const drive = /^([a-z]):/i.exec(text);
  if (drive) {
    if (drive[1]!.toLowerCase() !== 'c') return null;
    text = text.slice(2);
    if (!text) return [...m.cwd];
    if (!text.startsWith('\\')) text = `${m.cwd.join('\\')}\\${text}`;
  } else if (text.startsWith('\\\\')) return null;
  const from = text.startsWith('\\') || drive ? [] : [...m.cwd];
  for (const part of text.split('\\')) {
    if (!part || part === '.') continue;
    if (part === '..') from.pop();
    else from.push(part);
  }
  return from;
}

export function nodeAt(m: Machine, path: string[]): Node | undefined {
  let at: Node = m.disk;
  for (const part of path) {
    if (at.kind !== 'dir') return undefined;
    const next = child(at, part);
    if (!next) return undefined;
    at = next;
  }
  return at;
}
/** The path the way it is really written. */
export function spelled(m: Machine, path: string[]): string[] {
  let at: Node = m.disk;
  return path.map((part) => {
    const k: string = at.kind === 'dir' ? (keyOf(at, part) ?? part) : part;
    if (at.kind === 'dir' && at.items[k]) at = at.items[k];
    return k;
  });
}
export const show = (path: string[]) => `C:\\${path.join('\\')}`;
export const prompt = (m: Machine) => `${m.ps ? 'PS ' : ''}${show(m.cwd)}>${m.ps ? ' ' : ''}`;

/** `*.txt` and friends. */
export const glob = (pattern: string) => new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*').replaceAll('?', '.')}$`, 'i');

/** Splits a typed path into the folder it is in and the last part, which may have wildcards. */
export function split(m: Machine, typed: string): { folder: DirNode; path: string[]; last: string } | null {
  const path = resolve(m, typed);
  if (!path || !path.length) return null;
  const last = path.pop()!;
  const folder = nodeAt(m, path);
  return folder?.kind === 'dir' ? { folder, path, last } : null;
}

export const sizeOf = (n: Node): number => (n.kind === 'file' ? n.size : Object.values(n.items).reduce((s, x) => s + sizeOf(x), 0));

/* --------------------------------------------------------- the network */

const isIp = (x: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(x) && x.split('.').every((n) => Number(n) < 256);
export const inside = (ip: string) => ip.startsWith('10.20.');

/** Asks a DNS server, without looking into the cache. */
export function askDns(m: Machine, name: string, server = m.nic.dns[0]): string | null {
  const key = name.toLowerCase().replace(/\.$/, '');
  if (!server || !m.nic.link || !m.nic.ip || m.nic.apipa || m.silent[server]) return null;
  const short = key.endsWith(`.${DOMAIN}`) ? key.slice(0, -DOMAIN.length - 1) : key;
  if (inside(server) && Object.hasOwn(COMPANY, short)) return COMPANY[short]!;
  if (m.cut !== null) return null;
  return Object.hasOwn(WORLD, key) ? WORLD[key]! : null;
}

/** Name or number to number, the way programs do it: hosts file, cache, DNS. */
export function lookup(m: Machine, name: string): string | null {
  if (isIp(name)) return name;
  const key = name.toLowerCase();
  if (key === 'localhost' || key === m.host.toLowerCase()) return '127.0.0.1';
  const hosts = nodeAt(m, ['Windows', 'System32', 'drivers', 'etc', 'hosts']);
  if (hosts?.kind === 'file') for (const l of hosts.text.split('\n')) if (!l.trim().startsWith('#') && l.trim().split(/\s+/).slice(1).some((n) => n.toLowerCase() === key)) return l.trim().split(/\s+/)[0]!;
  const short = key.endsWith(`.${DOMAIN}`) ? key.slice(0, -DOMAIN.length - 1) : key;
  if (Object.hasOwn(m.cache, short)) return m.cache[short]!;
  const ip = askDns(m, name);
  if (ip) m.cache[short] = ip;
  return ip;
}

export type Echo = 'ok' | 'timeout' | 'unreachable' | 'failure';
export function echo(m: Machine, ip: string): Echo {
  if (ip.startsWith('127.')) return 'ok';
  if (!m.nic.link || !m.nic.ip) return 'failure';
  if (m.nic.apipa) return 'unreachable';
  if (ip === m.nic.ip) return 'ok';
  if (m.silent[ip]) return m.silent[ip] === 'down' && ip.split('.').slice(0, 3).join('.') === m.nic.ip.split('.').slice(0, 3).join('.') ? 'unreachable' : 'timeout';
  const near = ip.split('.').slice(0, 3).join('.') === m.nic.ip.split('.').slice(0, 3).join('.');
  if (near) return ip === m.nic.gw || ip === '10.20.3.58' ? 'ok' : 'unreachable';
  if (!m.nic.gw) return 'failure';
  if (inside(ip)) return Object.values(COMPANY).includes(ip) || ip === '10.20.0.1' ? 'ok' : 'timeout';
  if (m.cut !== null) return 'timeout';
  return Object.values(WORLD).includes(ip) || ip === '1.1.1.1' || ip === '8.8.4.4' ? 'ok' : 'timeout';
}
