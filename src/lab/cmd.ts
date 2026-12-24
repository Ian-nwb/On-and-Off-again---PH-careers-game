import {
  COMPANY,
  type DirNode,
  type Machine,
  WORLD,
  askDns,
  child,
  dir,
  echo,
  file,
  glob,
  inside,
  keyOf,
  lookup,
  nodeAt,
  resolve,
  show,
  sizeOf,
  spelled,
  split,
} from './machine';

const n = (x: number) => x.toLocaleString('en-US');
const NOT_FOUND = 'The system cannot find the file specified.';
const NO_PATH = 'The system cannot find the path specified.';
const SYNTAX = 'The syntax of the command is incorrect.';
const DENIED = 'Access is denied.';

/** Words, with quotation marks kept together and taken off. */
export const words = (line: string): string[] => [...line.matchAll(/"([^"]*)"|(\S+)/g)].map((m) => m[1] ?? m[2]!);
const flags = (args: string[]) => args.filter((a) => /^[/-]/.test(a)).map((a) => a.slice(1).toLowerCase());
const plain = (args: string[]) => args.filter((a) => !/^[/-]/.test(a));

/* ---------------------------------------------------------------- files */

export function listDir(m: Machine, typed: string, opt: { all?: boolean; bare?: boolean; deep?: boolean } = {}): string[] {
  let path = resolve(m, typed || '.');
  if (!path) return [NO_PATH];
  let pattern = '*';
  let node = nodeAt(m, path);
  if (/[*?]/.test(path.at(-1) ?? '') || node?.kind === 'file') {
    pattern = path.at(-1)!;
    path = path.slice(0, -1);
    node = nodeAt(m, path);
  }
  if (!node || node.kind !== 'dir') return [node ? NO_PATH : 'File Not Found'];
  if (node.secret) return ['File Not Found', DENIED];
  const out: string[] = [];
  let total = 0;
  const one = (d: DirNode, at: string[]) => {
    const names = Object.keys(d.items).filter((k) => glob(pattern).test(k));
    if (names.length || !opt.deep) {
      if (!opt.bare) out.push(` Directory of ${show(at)}`, '');
      // Narrow, because phones are. Only very big files get more room.
      const big = names.some((k) => sizeOf(d.items[k]!) > 999_999_999 && d.items[k]!.kind === 'file');
      let files = 0;
      let size = 0;
      for (const k of names) {
        const x = d.items[k]!;
        if (x.kind === 'file') {
          files++;
          size += x.size;
        }
        out.push(opt.bare ? (opt.deep ? show([...at, k]) : k) : `${x.date} ${(x.kind === 'dir' ? '<DIR>' : n(x.size)).padStart(big ? 16 : 11)} ${k}`);
      }
      total += size;
      if (!opt.bare) out.push(`${String(files).padStart(6)} File(s) ${n(size).padStart(12)} bytes`, '');
    }
    if (opt.deep) for (const [k, x] of Object.entries(d.items)) if (x.kind === 'dir' && !x.secret) one(x, [...at, k]);
  };
  one(node, spelled(m, path));
  if (!opt.bare) out.push(opt.deep ? `  Total: ${n(total)} bytes` : `       ${n(m.free)} bytes free`);
  return out.length ? out : ['File Not Found'];
}

export function readFile(m: Machine, typed: string): string[] {
  const path = resolve(m, typed);
  const node = path && nodeAt(m, path);
  if (!node) return [NOT_FOUND];
  if (node.kind === 'dir') return [DENIED];
  return node.text.replace(/\n$/, '').split('\n');
}

export function writeFile(m: Machine, typed: string, lines: string[], append: boolean): string[] {
  const at = split(m, typed);
  if (!at || !/^[^<>:"|?*]+$/.test(at.last)) return [NO_PATH];
  if (at.folder.secret) return [DENIED];
  const old = child(at.folder, at.last);
  if (old?.kind === 'dir') return [DENIED];
  const text = `${append && old ? old.text : ''}${lines.join('\n')}\n`;
  at.folder.items[keyOf(at.folder, at.last) ?? at.last] = file(text);
  return [];
}

export function removeFiles(m: Machine, typed: string): { gone: string[]; out: string[] } {
  let at = split(m, typed);
  if (!at) return { gone: [], out: [NO_PATH] };
  const whole = child(at.folder, at.last);
  // Deleting a folder with del means: everything in it.
  if (whole?.kind === 'dir') at = { folder: whole, path: [...at.path, at.last], last: '*' };
  if (at.folder.secret) return { gone: [], out: [DENIED] };
  const hits = Object.entries(at.folder.items).filter(([k, x]) => x.kind === 'file' && glob(at.last).test(k));
  if (!hits.length) return { gone: [], out: [`Could Not Find ${show([...spelled(m, at.path), at.last])}`] };
  const gone: string[] = [];
  const out: string[] = [];
  for (const [k, x] of hits) {
    if (x.kind === 'file' && x.held && m.services[x.held]?.running) out.push(`${show([...spelled(m, at.path), k])}`, 'The process cannot access the file because it is being used by another process.');
    else {
      m.free += sizeOf(x);
      delete at.folder.items[k];
      gone.push(k);
    }
  }
  return { gone, out };
}

export function makeDir(m: Machine, typed: string): string[] {
  const path = resolve(m, typed);
  if (!path?.length) return [SYNTAX];
  let at: DirNode = m.disk;
  let made = false;
  for (const part of path) {
    const next = child(at, part);
    if (next?.kind === 'file') return [`A subdirectory or file ${typed} already exists.`];
    if (next) at = next;
    else {
      if (!/^[^<>:"|?*]+$/.test(part)) return ['The filename, directory name, or volume label syntax is incorrect.'];
      const d = dir();
      at.items[part] = d;
      at = d;
      made = true;
    }
  }
  return made ? [] : [`A subdirectory or file ${typed} already exists.`];
}

export function transfer(m: Machine, from: string, to: string, keep: boolean): string[] {
  const at = split(m, from);
  if (!at) return [NO_PATH];
  const hits = Object.entries(at.folder.items).filter(([k, x]) => glob(at.last).test(k) && (!keep || x.kind === 'file'));
  if (!hits.length) return [NOT_FOUND];
  const goal = resolve(m, to);
  if (!goal) return [NO_PATH];
  const target = nodeAt(m, goal);
  if (hits.length > 1 && target?.kind !== 'dir') return [SYNTAX];
  let count = 0;
  for (const [k, x] of hits) {
    const folder = target?.kind === 'dir' ? target : split(m, to)?.folder;
    const name = target?.kind === 'dir' ? k : goal.at(-1)!;
    if (!folder || folder.secret) return [folder ? DENIED : NO_PATH];
    // A folder inside itself would never end.
    if (x === folder || (x.kind === 'dir' && goal.join('\\').toLowerCase().startsWith([...at.path, k].join('\\').toLowerCase()))) return ['The process cannot access the file because it is being used by another process.'];
    if (!keep) delete at.folder.items[k];
    folder.items[keyOf(folder, name) ?? name] = structuredClone(x);
    count++;
  }
  return [`        ${count} file(s) ${keep ? 'copied' : 'moved'}.`];
}

function tree(m: Machine, typed: string, files: boolean): string[] {
  const path = resolve(m, typed || '.');
  const node = path && nodeAt(m, path);
  if (!path || node?.kind !== 'dir') return [NO_PATH];
  const out = ['Folder PATH listing', show(spelled(m, path))];
  const walk = (d: DirNode, lead: string) => {
    const kids = Object.entries(d.items).filter(([, x]) => x.kind === 'dir' || files);
    kids.forEach(([k, x], i) => {
      const last = i === kids.length - 1;
      out.push(`${lead}${last ? '└───' : '├───'}${k}`);
      if (x.kind === 'dir' && !x.secret) walk(x, `${lead}${last ? '    ' : '│   '}`);
    });
  };
  walk(node, '');
  return out;
}

/* -------------------------------------------------------------- network */

const field = (label: string, value = '') => {
  // The dots stand in the same columns on every line, like on the real thing.
  let dots = '';
  for (let i = label.length; i < 24; i++) dots += i % 2 ? '.' : ' ';
  return `   ${label}${dots} : ${value}`;
};

export function ipconfig(m: Machine, flag: string): string[] {
  const { nic } = m;
  const head = ['', 'Windows IP Configuration', ''];
  if (flag === 'flushdns') {
    m.cache = {};
    return [...head, 'Successfully flushed the DNS Resolver Cache.'];
  }
  if (flag === 'displaydns') {
    const list = Object.entries(m.cache);
    return [...head, ...(list.length ? list.flatMap(([k, ip]) => [`    ${k}`, `    Record Type  : 1`, `    A (Host)     : ${ip}`, '']) : ['The cache is empty.'])];
  }
  if (flag === 'release' || flag === 'renew') {
    if (!nic.link) return [...head, 'No operation can be performed on Ethernet while it has its media disconnected.'];
    if (flag === 'release') Object.assign(nic, { ip: null, gw: null, apipa: false });
    else if (!m.lease) {
      Object.assign(nic, { ip: '169.254.88.12', mask: '255.255.0.0', gw: null, apipa: true });
      return [...head, 'An error occurred while renewing interface Ethernet : unable to contact your DHCP server. Request has timed out.'];
    } else Object.assign(nic, { ip: m.lease.ip, mask: '255.255.255.0', gw: m.lease.gw, apipa: false, ...(nic.dhcp ? { dns: [...m.lease.dns] } : {}) });
  }
  const all = flag === 'all';
  const out = [...head, ...(all ? [field('Host Name', m.host), field('Primary Dns Suffix', 'mostlyfreight.example'), ''] : []), 'Ethernet adapter Ethernet:', ''];
  if (!nic.link) return [...out, field('Media State', 'Media disconnected')];
  if (all) out.push(field('Physical Address', nic.mac), field('DHCP Enabled', 'Yes'));
  if (nic.ip) out.push(field(nic.apipa ? 'Autoconfiguration IPv4' : 'IPv4 Address', nic.ip), field('Subnet Mask', nic.mask));
  out.push(field('Default Gateway', nic.gw ?? ''));
  if (all && nic.ip && !nic.apipa) {
    if (m.lease) out.push(field('DHCP Server', '10.20.0.10'));
    nic.dns.forEach((d, i) => out.push(i ? `${' '.repeat(30)}${d}` : field('DNS Servers', d)));
  }
  return out;
}

const ttlOf = (ip: string) => (ip.startsWith('127.') ? 128 : inside(ip) ? 127 : 116);
export const msOf = (ip: string) => (ip.startsWith('127.') ? 0 : inside(ip) ? 1 : 9);

function ping(m: Machine, args: string[]): string[] {
  const count = args.findIndex((a) => /^[/-]n$/i.test(a));
  const times = count >= 0 ? Math.max(1, Math.min(10, Number(args[count + 1]) || 4)) : 4;
  const target = args.filter((a, i) => !/^[/-]/.test(a) && (count < 0 || i !== count + 1))[0];
  if (!target) return ['Usage: ping [-t] [-n count] target_name'];
  const ip = lookup(m, target);
  if (!ip) return [`Ping request could not find host ${target}. Please check the name and try again.`];
  const how = echo(m, ip);
  const label = ip === target ? ip : `${target} [${ip}]`;
  const line = {
    ok: `Reply from ${ip}: bytes=32 time${msOf(ip) < 1 ? '<1' : `=${msOf(ip)}`}ms TTL=${ttlOf(ip)}`,
    timeout: 'Request timed out.',
    unreachable: `Reply from ${m.nic.ip ?? '127.0.0.1'}: Destination host unreachable.`,
    failure: 'PING: transmit failed. General failure.',
  }[how];
  const lost = how === 'ok' ? 0 : times;
  const endless = args.some((a) => /^[/-]t$/i.test(a));
  return [
    '',
    `Pinging ${label} with 32 bytes of data:`,
    ...Array.from({ length: endless ? 6 : times }, () => line),
    ...(endless ? ['^C'] : []),
    '',
    `Ping statistics for ${ip}:`,
    `    Packets: Sent = ${endless ? 6 : times}, Received = ${how === 'ok' || how === 'unreachable' ? (endless ? 6 : times) : 0}, Lost = ${how === 'unreachable' ? 0 : endless && lost ? 6 : lost} (${how === 'ok' || how === 'unreachable' ? 0 : 100}% loss)`,
  ];
}

function tracert(m: Machine, target: string): string[] {
  const ip = lookup(m, target);
  if (!ip) return [`Unable to resolve target system name ${target}.`];
  const head = ['', `Tracing route to ${ip === target ? ip : `${target} [${ip}]`}`, 'over a maximum of 30 hops:', ''];
  if (!m.nic.link || !m.nic.gw) return [...head, 'PING: transmit failed. General failure.'];
  const way = inside(ip) ? [m.nic.gw, ip] : [m.nic.gw, '10.20.0.1', '198.51.100.1', '198.51.100.9', ip];
  const out: string[] = [];
  const reached = echo(m, ip) === 'ok';
  way.forEach((hop, i) => {
    if (!inside(ip) && m.cut !== null && i >= m.cut) return;
    if (i === way.length - 1 && !reached) return;
    if (m.silent[hop]) out.push(`${String(i + 1).padStart(3)}     *        *        *     Request timed out.`);
    else out.push(`${String(i + 1).padStart(3)}  ${i < 2 ? '  <1 ms    <1 ms' : '   9 ms     9 ms'}    ${hop}`);
  });
  while (!reached && out.length < 6) out.push(`${String(out.length + 1).padStart(3)}     *        *        *     Request timed out.`);
  return [...head, ...out, '', reached ? 'Trace complete.' : '^C'];
}

function nslookup(m: Machine, args: string[]): string[] {
  const [name, server] = plain(args);
  const via = server ? (lookup(m, server) ?? server) : m.nic.dns[0];
  if (!via) return ['*** No DNS server configured.'];
  const who = Object.entries({ ...COMPANY, ...WORLD }).find(([, ip]) => ip === via)?.[0];
  const head = [`Server:  ${who ? (inside(via) ? `${who}.mostlyfreight.example` : who) : 'UnKnown'}`, `Address:  ${via}`, ''];
  if (!name) return head;
  if (echo(m, via) === 'failure' || m.silent[via] || m.nic.apipa || (!inside(via) && m.cut !== null)) return ['DNS request timed out.', '    timeout was 2 seconds.', ...head, `*** Request to ${via} timed-out`];
  const ip = askDns(m, name, via);
  if (!ip) return [...head, `*** ${who ?? 'UnKnown'} can't find ${name}: Non-existent domain`];
  const full = inside(ip) && !name.includes('.') ? `${name}.mostlyfreight.example` : name;
  return [...head, ...(inside(ip) ? [] : ['Non-authoritative answer:']), `Name:    ${full}`, `Address:  ${ip}`];
}

function netstat(m: Machine): string[] {
  const rows = m.procs.filter((p) => p.port).map((p) => `  TCP    0.0.0.0:${String(p.port).padEnd(13)}  0.0.0.0:0              LISTENING       ${p.pid}`);
  return ['', 'Active Connections', '', '  Proto  Local Address          Foreign Address        State           PID', '  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING       1012', ...rows, ...(m.nic.ip ? [`  TCP    ${`${m.nic.ip}:50211`.padEnd(21)}  10.20.0.40:443         ESTABLISHED     8812`] : [])];
}

/* ------------------------------------------------------------- services */

export const serviceOf = (m: Machine, name: string): string | undefined => Object.keys(m.services).find((k) => k.toLowerCase() === name.toLowerCase() || m.services[k]!.label.toLowerCase() === name.toLowerCase());

export function setService(m: Machine, id: string, on: boolean) {
  m.services[id]!.running = on;
  if (id !== 'Spooler') return;
  m.procs = m.procs.filter((p) => p.name !== 'spoolsv.exe');
  if (on) {
    m.procs.push({ name: 'spoolsv.exe', pid: 2190 + (m.procs.length % 7) * 4, mem: 14_816, cpu: 1 });
    // Started with an empty folder, the queue is clean again.
  }
}

function net(m: Machine, args: string[]): string[] {
  const [verb, what = '', ...rest] = args;
  switch (verb?.toLowerCase()) {
    case 'stop':
    case 'start': {
      const on = verb.toLowerCase() === 'start';
      if (!what) return on ? ['These Windows services are started:', '', ...Object.values(m.services).filter((s) => s.running).map((s) => `   ${s.label}`)] : ['The syntax of this command is: NET STOP service'];
      const id = serviceOf(m, [what, ...rest].join(' '));
      if (!id) return ['The service name is invalid.'];
      const { label, running } = m.services[id]!;
      if (on === running) return on ? ['The requested service has already been started.'] : [`The ${label} service is not started.`];
      setService(m, id, on);
      return [`The ${label} service is ${on ? 'starting' : 'stopping'}.`, `The ${label} service was ${on ? 'started' : 'stopped'} successfully.`];
    }
    case 'user': {
      const name = plain([what, ...rest])[0];
      if (!name) return Object.keys(m.accounts);
      const a = Object.entries(m.accounts).find(([k]) => k.toLowerCase() === name.toLowerCase());
      if (!a) return ['The user name could not be found.'];
      return [`User name                    ${a[0]}`, `Full Name                    ${a[1].name}`, `Account active               ${!a[1].enabled ? 'No' : a[1].locked ? 'Locked' : 'Yes'}`, 'Password last set            12/12/2026 09:14', `Global Group memberships     ${a[1].groups.map((g) => `*${g}`).join('  ')}`, 'The command completed successfully.'];
    }
    case 'localgroup': {
      if (!what) return ['Aliases for \\\\LAB-PC-01', '', '*Administrators', '*Users', '*Remote Desktop Users'];
      if (!/^administrators$/i.test(what)) return /^(users|remote desktop users)$/i.test(what) ? ['Members', '', 'MOSTLY\\Domain Users'] : ['The specified local group does not exist.'];
      const who = plain(rest)[0];
      if (!who) return ['Alias name     Administrators', '', 'Members', '', '-------------------------------', ...m.admins, 'The command completed successfully.'];
      const hit = m.admins.find((a) => a.toLowerCase() === who.toLowerCase() || a.toLowerCase().endsWith(`\\${who.toLowerCase()}`));
      if (flags(rest).includes('delete')) {
        if (!hit) return ['The specified account name is not a member of the group.'];
        m.admins = m.admins.filter((a) => a !== hit);
        return ['The command completed successfully.'];
      }
      if (flags(rest).includes('add')) {
        if (hit) return ['The specified account name is already a member of the group.'];
        m.admins.push(who);
        return ['The command completed successfully.'];
      }
      return [SYNTAX];
    }
    case 'use': {
      if (!what) {
        const rows = Object.entries(m.drives).map(([d, p]) => `OK           ${d}:        ${p}`);
        return ['Status       Local     Remote', '-------------------------------------', ...(rows.length ? rows : ['There are no entries in the list.'])];
      }
      const letter = /^([a-z]):$/i.exec(what)?.[1]?.toUpperCase();
      const path = rest.find((r) => r.startsWith('\\\\'));
      if (letter && flags(rest).some((f) => f === 'delete' || f === 'd')) {
        if (!m.drives[letter]) return ['The network connection could not be found.'];
        delete m.drives[letter];
        return [`${letter}: was deleted successfully.`];
      }
      if (letter && path) {
        if (m.drives[letter]) return ['System error 85 has occurred.', '', 'The local device name is already in use.'];
        const [, , server = '', share = ''] = path.split('\\');
        const ip = lookup(m, server);
        if (!ip || echo(m, ip) !== 'ok') return ['System error 53 has occurred.', '', 'The network path was not found.'];
        if (!/^(shared|sales|finance)$/i.test(share)) return ['System error 67 has occurred.', '', 'The network name cannot be found.'];
        if (/^finance$/i.test(share)) return ['System error 5 has occurred.', '', DENIED];
        m.drives[letter] = path;
        return ['The command completed successfully.'];
      }
      return [SYNTAX];
    }
    case 'view':
      return ['Server Name            Remark', '-------------------------------------', '\\\\FILES01', '\\\\PRINT01', 'The command completed successfully.'];
    default:
      return ['The syntax of this command is:', '', 'NET [ LOCALGROUP | START | STOP | USE | USER | VIEW ]'];
  }
}

export function kill(m: Machine, test: (p: Machine['procs'][number]) => boolean): Machine['procs'] {
  const hit = m.procs.filter((p) => test(p) && p.pid !== 4);
  m.procs = m.procs.filter((p) => !hit.includes(p));
  if (hit.some((p) => p.name === 'spoolsv.exe')) m.services.Spooler!.running = false;
  return hit;
}

function taskkill(m: Machine, args: string[]): string[] {
  const at = (f: string) => {
    const i = args.findIndex((a) => a.toLowerCase() === `/${f}` || a.toLowerCase() === `-${f}`);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const force = flags(args).includes('f');
  const [pid, im] = [at('pid'), at('im')];
  if (!pid && !im) return ['ERROR: Invalid syntax. Neither /FI nor /PID nor /IM were specified.'];
  const test = (p: Machine['procs'][number]) => (pid ? String(p.pid) === pid : glob(im!).test(p.name));
  const found = m.procs.filter(test);
  if (!found.length) return [`ERROR: The process "${pid ?? im}" not found.`];
  if (found.some((p) => p.pid === 4)) return ['ERROR: The process "System" with PID 4 could not be terminated.', 'Reason: This is critical system process. Taskkill cannot end this process.'];
  if (!force && found.some((p) => p.hangs)) return found.map((p) => `ERROR: The process "${p.name}" with PID ${p.pid} could not be terminated.\nReason: This process can only be terminated forcefully (with /F option).`).flatMap((l) => l.split('\n'));
  return kill(m, test).map((p) => (force ? `SUCCESS: The process "${p.name}" with PID ${p.pid} has been terminated.` : `SUCCESS: Sent termination signal to the process "${p.name}" with PID ${p.pid}.`));
}

function tasklist(m: Machine, args: string[]): string[] {
  const i = args.findIndex((a) => a.toLowerCase() === '/fi');
  const rule = i >= 0 ? /^(imagename|pid|status)\s+eq\s+(.+)$/i.exec(args[i + 1] ?? '') : null;
  const list = m.procs.filter((p) => !rule || (rule[1]!.toLowerCase() === 'pid' ? String(p.pid) === rule[2] : rule[1]!.toLowerCase() === 'status' ? !!p.hangs === /not responding/i.test(rule[2]!) : glob(rule[2]!).test(p.name)));
  if (!list.length) return ['INFO: No tasks are running which match the specified criteria.'];
  return ['', 'Image Name                     PID    Mem Usage', '========================= ======== ============', ...list.map((p) => `${p.name.padEnd(25)} ${String(p.pid).padStart(8)} ${`${n(p.mem)} K`.padStart(12)}`)];
}

/* --------------------------------------------------------------- repair */

function dism(m: Machine, line: string): string[] {
  const head = ['', 'Deployment Image Servicing and Management tool', ''];
  if (!/\/online/i.test(line) || !/\/cleanup-image/i.test(line)) return [...head, 'Error: 87', '', 'The option is unknown. Try: DISM /Online /Cleanup-Image /RestoreHealth'];
  if (/\/restorehealth/i.test(line)) {
    if (m.damage === 'store') m.damage = 'files';
    return [...head, '[==========================100.0%==========================]', 'The restore operation completed successfully.'];
  }
  if (/\/(scanhealth|checkhealth)/i.test(line)) return [...head, m.damage === 'store' ? 'The component store is repairable.' : 'No component store corruption detected.', 'The operation completed successfully.'];
  return [...head, 'Error: 87'];
}

function sfc(m: Machine, flag: string): string[] {
  if (flag !== 'scannow' && flag !== 'verifyonly') return ['Microsoft (R) Windows (R) Resource Checker', '', 'SFC [/SCANNOW] [/VERIFYONLY]'];
  const head = ['', 'Beginning system scan. This process will take some time.', '', 'Verification 100% complete.', ''];
  if (m.damage === 'none') return [...head, 'Windows Resource Protection did not find any integrity violations.'];
  if (flag === 'verifyonly') return [...head, 'Windows Resource Protection found integrity violations.'];
  if (m.damage === 'store') return [...head, 'Windows Resource Protection found corrupt files but was unable to fix some of them.'];
  m.damage = 'none';
  return [...head, 'Windows Resource Protection found corrupt files and successfully repaired them.'];
}

const HELP: [string, string][] = [
  ['dir', 'what is in this folder'],
  ['cd', 'go into a folder, or .. to go up'],
  ['type', 'show a text file'],
  ['copy, move, ren, del', 'work with files'],
  ['mkdir, rmdir', 'make or remove a folder'],
  ['findstr', 'search for words in files or output'],
  ['ipconfig', 'network settings'],
  ['ping, tracert', 'is it there, and which way'],
  ['nslookup', 'ask DNS'],
  ['netstat -ano', 'open connections'],
  ['tasklist, taskkill', 'running programs'],
  ['net', 'services, users, drives'],
  ['sc query', 'state of a service'],
  ['sfc, dism, chkdsk', 'repair Windows and the disk'],
  ['gpupdate, gpresult', 'company rules'],
  ['systeminfo, whoami', 'about this PC and you'],
  ['powershell', 'the other shell'],
  ['cls', 'clean the screen'],
];

/** For "help ping" and "ping /?": what it does, and lines worth copying. */
const MANUAL: Record<string, [string, ...string[]]> = {
  dir: ['Shows what is in a folder.', 'dir', 'dir C:\\Logs', 'dir *.txt', 'dir C:\\Windows /s   (with everything below)'],
  cd: ['Goes into a folder.', 'cd Documents', 'cd ..   (one up)', 'cd \\   (to the top)'],
  type: ['Shows a text file.', 'type notes.txt', 'type notes.txt | more'],
  copy: ['Copies files.', 'copy notes.txt C:\\Temp'],
  move: ['Moves files. The old place is empty afterwards.', 'move *.txt Documents'],
  ren: ['Gives a file a new name.', 'ren notes.txt old-notes.txt'],
  del: ['Deletes files. There is no recycle bin in here.', 'del old.txt', 'del C:\\Temp\\*.log'],
  mkdir: ['Makes a folder.', 'mkdir Reports'],
  rmdir: ['Removes a folder.', 'rmdir Reports', 'rmdir /s Reports   (with everything in it)'],
  findstr: ['Finds words in files, or in the output of something.', 'findstr ERROR C:\\Logs\\app.log', 'ipconfig /all | findstr DNS'],
  ipconfig: ['Shows the network settings.', 'ipconfig', 'ipconfig /all', 'ipconfig /release and /renew   (new address)', 'ipconfig /flushdns   (forget names)'],
  ping: ['Asks: are you there?', 'ping 10.20.3.1', 'ping example.com', 'ping -n 10 files01   (ten times)'],
  tracert: ['Shows every router on the way.', 'tracert 8.8.8.8'],
  nslookup: ['Asks the DNS server for a number.', 'nslookup files01', 'nslookup example.com 8.8.8.8   (asks another server)'],
  netstat: ['Shows open connections.', 'netstat -ano   (with process numbers)'],
  tasklist: ['Shows running programs.', 'tasklist', 'tasklist | findstr edge'],
  taskkill: ['Ends a program.', 'taskkill /im OUTLOOK.EXE', 'taskkill /pid 7716 /f   (with force)'],
  net: ['Services, people and network drives.', 'net stop spooler', 'net start spooler', 'net user rcruz /domain', 'net use F: \\\\files01\\sales', 'net localgroup administrators'],
  sc: ['Looks at one service.', 'sc query spooler'],
  sfc: ['Checks the files of Windows and repairs them.', 'sfc /scannow'],
  dism: ['Repairs the storeroom that sfc takes its parts from.', 'DISM /Online /Cleanup-Image /RestoreHealth'],
  chkdsk: ['Checks the disk.', 'chkdsk C:', 'chkdsk C: /f   (and repairs)'],
  gpupdate: ['Gets the company rules now.', 'gpupdate /force'],
  gpresult: ['Shows which company rules have arrived.', 'gpresult /r'],
  systeminfo: ['Tells you a lot about this PC.', 'systeminfo', 'systeminfo | findstr Boot'],
  whoami: ['Who is signed in?', 'whoami', 'whoami /groups'],
  hostname: ['The name of this PC.', 'hostname'],
  shutdown: ['Restarts or switches off.', 'shutdown /r /t 0   (restart now)'],
  powershell: ['Opens the other shell.', 'powershell', 'exit   (and back)'],
  cls: ['Cleans the screen.', 'cls'],
};
const SAME: Record<string, string> = { chdir: 'cd', md: 'mkdir', rd: 'rmdir', erase: 'del', rename: 'ren', find: 'findstr', xcopy: 'copy' };
function explain(typed: string): string[] {
  const key = typed.toLowerCase().replace(/\.exe$/, '');
  const entry = MANUAL[Object.hasOwn(SAME, key) ? SAME[key]! : key];
  if (!entry || !Object.hasOwn(MANUAL, Object.hasOwn(SAME, key) ? SAME[key]! : key)) return ['This command is not supported by the help utility.', 'Type help for a list.'];
  const [what, ...lines] = entry;
  return [what, '', 'For example:', ...lines.map((x) => `  ${x}`)];
}

/** Runs one classic command. Returns null when there is no such command. */
export function classic(m: Machine, line: string, input: string[] | null): string[] | null {
  const [head = '', ...args] = words(line);
  // cd.. and dir/a are fine without a space.
  const joined = /^(cd|chdir|dir|md|rd|cls)([\\/.].*)$/i.exec(head);
  if (joined) return classic(m, `${joined[1]} ${joined[2]} ${args.join(' ')}`, input);
  const name = head.toLowerCase().replace(/\.(exe|com|cmd|msc|cpl)$/, '');
  const f = flags(args);
  const p = plain(args);
  if (args.includes('/?') && (Object.hasOwn(MANUAL, name) || Object.hasOwn(SAME, name))) return explain(name);
  switch (name) {
    case 'help':
      if (p[0]) return explain(p[0]);
      return ['Things you can type here:', '', ...HELP.map(([a, b]) => `  ${a.padEnd(21)} ${b}`), '', 'help ping tells you more about ping.'];
    case 'dir':
      return listDir(m, p[0] ?? '', { all: f.includes('a'), bare: f.includes('b'), deep: f.includes('s') });
    case 'cd':
    case 'chdir': {
      const typed = p.join(' ');
      if (!typed) return [show(m.cwd)];
      const path = resolve(m, typed);
      const node = path && nodeAt(m, path);
      if (!path || !node) return [NO_PATH];
      if (node.kind === 'file') return ['The directory name is invalid.'];
      if (node.secret) return [DENIED];
      m.cwd = spelled(m, path);
      return [];
    }
    case 'tree':
      return tree(m, p[0] ?? '', f.includes('f'));
    case 'type':
      return p.length ? p.flatMap((x) => readFile(m, x)) : [SYNTAX];
    case 'more':
      return input ?? (p[0] ? readFile(m, p[0]) : [SYNTAX]);
    case 'echo':
      return [line.replace(/^\s*echo\.?\s?/i, '').replace(/%(\w+)%/g, (x, v: string) => ({ username: m.user, computername: m.host, userprofile: `C:\\Users\\${m.user}`, windir: 'C:\\Windows' })[v.toLowerCase()] ?? x) || 'ECHO is on.'];
    case 'copy':
    case 'xcopy':
    case 'move':
      return p.length < 1 ? [SYNTAX] : transfer(m, p[0]!, p[1] ?? '.', name !== 'move');
    case 'ren':
    case 'rename': {
      const at = p[0] ? split(m, p[0]) : null;
      const k = at && keyOf(at.folder, at.last);
      if (!at || !p[1]) return [SYNTAX];
      if (!k) return [NOT_FOUND];
      if (!/^[^<>:"|?*\\/]+$/.test(p[1])) return [SYNTAX];
      if (keyOf(at.folder, p[1])) return ['A duplicate file name exists, or the file cannot be found.'];
      at.folder.items = Object.fromEntries(Object.entries(at.folder.items).map(([a, x]) => [a === k ? p[1]! : a, x]));
      return [];
    }
    case 'del':
    case 'erase':
      return p.length ? p.flatMap((x) => removeFiles(m, x).out) : [SYNTAX];
    case 'mkdir':
    case 'md':
      return p.length ? p.flatMap((x) => makeDir(m, x)) : [SYNTAX];
    case 'rmdir':
    case 'rd': {
      const at = p[0] ? split(m, p[0]) : null;
      const x = at && child(at.folder, at.last);
      if (!at || !x) return [NOT_FOUND];
      if (x.kind === 'file') return ['The directory name is invalid.'];
      if (x.secret || ['windows', 'users', 'program files'].includes(at.last.toLowerCase()) || at.path[0]?.toLowerCase() === 'windows') return [DENIED];
      if (Object.keys(x.items).length && !f.includes('s')) return ['The directory is not empty.'];
      if (m.cwd.join('\\').toLowerCase().startsWith([...at.path, at.last].join('\\').toLowerCase())) return ['The process cannot access the file because it is being used by another process.'];
      delete at.folder.items[keyOf(at.folder, at.last)!];
      return [];
    }
    case 'find':
    case 'findstr': {
      const [what, ...where] = p;
      if (!what) return [SYNTAX];
      const lines = input ?? (where.length ? where.flatMap((x) => readFile(m, x)) : null);
      if (!lines) return [SYNTAX];
      const strict = f.includes('i') ? 'i' : '';
      // findstr takes several words as "any of these", find takes them as one text.
      const wanted = name === 'findstr' && !f.some((x) => x.startsWith('c:')) ? what.split(/\s+/) : [what];
      const hit = (l: string) => wanted.some((w) => (strict ? l.toLowerCase().includes(w.toLowerCase()) : l.includes(w)));
      const out = lines.filter((l) => (f.includes('v') ? !hit(l) : hit(l)));
      return f.includes('c') && name === 'find' ? [String(out.length)] : out;
    }
    case 'sort':
      return [...(input ?? (p[0] ? readFile(m, p[0]) : []))].sort((a, b) => a.localeCompare(b) * (f.includes('r') ? -1 : 1));
    case 'clip':
      return [];
    case 'cls':
    case 'clear':
      return [];
    case 'ver':
      return ['', 'Microsoft Windows [Version 10.0.26300.7628]'];
    case 'winver':
      return ['A small window opens: Windows 11, version 26H2.'];
    case 'hostname':
      return [m.host];
    case 'whoami':
      return f.includes('groups') ? ['GROUP INFORMATION', '-----------------', 'Everyone', 'MOSTLY\\Domain Users', 'MOSTLY\\helpdesk'] : [`mostlyfreight\\${m.user}`];
    case 'date':
      return ['The current date is: Thu 24/12/2026'];
    case 'time':
      return ['The current time is: 09:12:44'];
    case 'systeminfo':
      return ['', `Host Name:                 ${m.host}`, 'OS Name:                   Microsoft Windows 11 Enterprise', 'OS Version:                10.0.26300 Build 26300', `System Boot Time:          ${m.restarted ? '24/12/2026, 09:14:02' : '24/12/2026, 07:58:01'}`, 'System Manufacturer:       Mostly Freight Labs', 'Total Physical Memory:     16,192 MB', 'Available Physical Memory: 7,844 MB', 'Domain:                    mostlyfreight.example', 'Logon Server:              \\\\DC01'];
    case 'set':
      return [`COMPUTERNAME=${m.host}`, 'LOGONSERVER=\\\\DC01', 'TEMP=C:\\Temp', `USERNAME=${m.user}`, `USERPROFILE=C:\\Users\\${m.user}`, 'windir=C:\\Windows'];
    case 'path':
      return ['PATH=C:\\Windows\\system32;C:\\Windows;C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\'];
    case 'getmac':
      return ['', 'Physical Address    Transport Name', '=================== ==========================', `${m.nic.mac}   \\Device\\Tcpip_{4A2C91F0}`];
    case 'arp':
      return ['', `Interface: ${m.nic.ip ?? '0.0.0.0'} --- 0x7`, '  Internet Address      Physical Address      Type', ...(m.nic.gw ? [`  ${m.nic.gw.padEnd(21)} 00-50-56-c0-00-08     dynamic`] : [])];
    case 'route':
      return ['IPv4 Route Table', '===========================================', 'Network Destination   Netmask          Gateway', ...(m.nic.gw ? [`0.0.0.0               0.0.0.0          ${m.nic.gw}`] : [])];
    case 'ipconfig':
      return ipconfig(m, f[0] ?? '');
    case 'ping':
      return ping(m, args);
    case 'tracert':
      return p[0] ? tracert(m, p.filter((x) => !/^\d+$/.test(x))[0] ?? p[0]) : ['Usage: tracert [-d] target_name'];
    case 'nslookup':
      return nslookup(m, args);
    case 'netstat':
      return netstat(m);
    case 'net':
      return net(m, args);
    case 'sc': {
      const [verb = '', what = ''] = p;
      const id = serviceOf(m, what);
      if (!/^(query|start|stop)$/i.test(verb)) return ['Usage: sc [query | start | stop] service'];
      if (!id) return ['[SC] EnumQueryServicesStatus:OpenService FAILED 1060:', '', 'The specified service does not exist as an installed service.'];
      const s = m.services[id]!;
      if (/start/i.test(verb) && s.running) return ['[SC] StartService FAILED 1056:', '', 'An instance of the service is already running.'];
      if (/stop/i.test(verb) && !s.running) return ['[SC] ControlService FAILED 1062:', '', 'The service has not been started.'];
      if (!/query/i.test(verb)) setService(m, id, /start/i.test(verb));
      return ['', `SERVICE_NAME: ${id}`, '        TYPE       : 10  WIN32_OWN_PROCESS', `        STATE      : ${s.running ? '4  RUNNING' : '1  STOPPED'}`];
    }
    case 'tasklist':
      return tasklist(m, args);
    case 'taskkill':
      return taskkill(m, args);
    case 'sfc':
      return sfc(m, f[0] ?? '');
    case 'dism':
      return dism(m, line);
    case 'chkdsk':
      return f.some((x) => x === 'f' || x === 'r') ? ['The type of the file system is NTFS.', 'Cannot lock current drive.', '', 'Chkdsk cannot run because the volume is in use by another process.', 'It will be checked the next time the system restarts.'] : ['The type of the file system is NTFS.', '', 'Stage 1: Examining basic file system structure ...', 'Stage 2: Examining file name linkage ...', 'Stage 3: Examining security descriptors ...', '', 'Windows has scanned the file system and found no problems.'];
    case 'gpupdate':
      m.policies = { have: [...m.policies.have, ...m.policies.waiting], waiting: [] };
      return ['Updating policy...', '', 'Computer Policy update has completed successfully.', 'User Policy update has completed successfully.'];
    case 'gpresult':
      return f.includes('r') ? ['', `RSOP data for MOSTLY\\${m.user} on ${m.host}`, '', 'Applied Group Policy Objects', '-----------------------------', ...m.policies.have.map((x) => `    ${x}`)] : ['GPRESULT /R shows a summary.'];
    case 'shutdown':
      if (f.includes('a')) return ['Unable to abort the system shutdown because no shutdown was in progress. (1116)'];
      if (!f.includes('r') && !f.includes('s')) return ['Usage: shutdown [/s | /r | /a] [/t seconds]'];
      if (f.includes('s')) return ['You switched off the PC you were working on.', 'Somebody has to walk over and press the button. This time it was me. Mags'];
      m.restarted = true;
      m.cache = {};
      m.cwd = ['Users', m.user];
      m.ps = false;
      // What a restart really does: programs that hang are gone, services come back, and the PC asks for an address again.
      m.procs = m.procs.filter((x) => !x.hangs);
      for (const s of ['Spooler', 'Dhcp', 'Dnscache', 'Tracker', 'W32Time'] as const) if (!m.services[s]!.running) setService(m, s, true);
      if (m.nic.apipa) ipconfig(m, 'renew');
      return ['The PC restarts. It is back after a minute.'];
    case 'powercfg':
      return ['Battery life report saved to file path C:\\Users\\you\\battery-report.html.'];
    case 'cleanmgr':
      return removeFiles(m, 'C:\\Temp\\*').gone.length ? ['Disk Cleanup has removed temporary files.'] : ['Nothing left to clean.'];
    case 'where':
      return p[0] ? [`C:\\Windows\\System32\\${p[0].replace(/\.exe$/i, '')}.exe`] : [SYNTAX];
    case 'attrib':
      return p[0] ? [`A            ${show(resolve(m, p[0]) ?? [])}`] : [SYNTAX];
    case 'cmd':
      m.ps = false;
      return ['Microsoft Windows [Version 10.0.26300.7628]'];
    case 'powershell':
    case 'pwsh':
      m.ps = true;
      return ['Windows PowerShell', 'Try: Get-Service, Get-Process, Get-Help'];
    case 'exit':
      if (!m.ps) return ['This window stays open. Use the arrow at the top to leave.'];
      m.ps = false;
      return [];
    case 'wmic':
      return ["'wmic' is not recognized as an internal or external command,", 'operable program or batch file.', 'It was removed from Windows 11. PowerShell has Get-CimInstance.'];
    case 'format':
      return ['Not in my lab. Mags'];
    case 'notepad':
    case 'mspaint':
    case 'calc':
    case 'explorer':
    case 'services':
    case 'devmgmt':
    case 'eventvwr':
    case 'ncpa':
    case 'appwiz':
    case 'taskmgr':
    case 'regedit':
    case 'mstsc':
    case 'control':
    case 'start':
      return ['On a real PC a window opens now. In here, only the console is real.'];
    default:
      return null;
  }
}
