import { classic, kill, makeDir, msOf, readFile, removeFiles, serviceOf, setService, transfer, writeFile } from './cmd';
import { type Machine, askDns, echo, glob, keyOf, lookup, nodeAt, resolve, show, spelled, split } from './machine';

type Value = string | number | boolean;
export type Row = Record<string, Value>;
/** What travels through the pipe: objects while it can, text when it must. */
export interface Stream {
  rows?: Row[];
  /** Columns to show. Without it, all of them. */
  cols?: string[];
  list?: boolean;
  lines?: string[];
}

const ALIAS: Record<string, string> = {
  ls: 'get-childitem', dir: 'get-childitem', gci: 'get-childitem', cd: 'set-location', sl: 'set-location', chdir: 'set-location', pwd: 'get-location', gl: 'get-location',
  cat: 'get-content', type: 'get-content', gc: 'get-content', rm: 'remove-item', del: 'remove-item', ri: 'remove-item', rmdir: 'remove-item', erase: 'remove-item',
  cp: 'copy-item', copy: 'copy-item', mv: 'move-item', move: 'move-item', ren: 'rename-item', md: 'mkdir', ni: 'new-item',
  gsv: 'get-service', sasv: 'start-service', spsv: 'stop-service', ps: 'get-process', gps: 'get-process', kill: 'stop-process', spps: 'stop-process',
  where: 'where-object', '?': 'where-object', sort: 'sort-object', select: 'select-object', measure: 'measure-object', foreach: 'foreach-object', '%': 'foreach-object', group: 'group-object',
  ft: 'format-table', fl: 'format-list', sls: 'select-string', tnc: 'test-netconnection', help: 'get-help', man: 'get-help', gcm: 'get-command', cls: 'clear-host', clear: 'clear-host', echo: 'write-output', write: 'write-output', gcim: 'get-ciminstance',
};

/** What each one does, for Get-Help and Get-Command. */
export const CMDLETS: Record<string, string> = {
  'Get-Service': 'Shows services. Get-Service Spooler',
  'Start-Service': 'Starts a service. Start-Service Spooler',
  'Stop-Service': 'Stops a service. Stop-Service Spooler',
  'Restart-Service': 'Stops and starts a service. Restart-Service Spooler',
  'Get-Process': 'Shows running programs. Get-Process | Sort-Object CPU -Descending',
  'Stop-Process': 'Ends a program. Stop-Process -Name OUTLOOK -Force',
  'Get-ChildItem': 'Shows what is in a folder. Get-ChildItem C:\\Logs -Recurse',
  'Set-Location': 'Goes into a folder. Set-Location C:\\Logs',
  'Get-Location': 'Where am I?',
  'Get-Content': 'Shows a text file. Get-Content C:\\Logs\\app.log -Tail 5',
  'Set-Content': 'Writes a text file. Set-Content C:\\Temp\\a.txt "Hello"',
  'Select-String': 'Finds words in files. Select-String error C:\\Logs\\app.log',
  'New-Item': 'Makes a file or a folder. New-Item C:\\Temp\\New -ItemType Directory',
  'Remove-Item': 'Deletes. Try -WhatIf first. Remove-Item C:\\Temp\\*.log -WhatIf',
  'Copy-Item': 'Copies. Copy-Item notes.txt C:\\Temp',
  'Move-Item': 'Moves. Move-Item notes.txt C:\\Temp',
  'Rename-Item': 'Renames. Rename-Item notes.txt old.txt',
  'Test-Path': 'Is it there? Test-Path C:\\Logs',
  'Test-NetConnection': 'Ping, and can test a port. Test-NetConnection hub -Port 443',
  'Resolve-DnsName': 'Asks DNS. Resolve-DnsName files01',
  'Clear-DnsClientCache': 'Forgets remembered names',
  'Get-NetIPConfiguration': 'Address, gateway and DNS server',
  'Get-NetAdapter': 'Network cards and their state',
  'Get-ADUser': 'Finds people in Active Directory. Get-ADUser cdizon',
  'Search-ADAccount': 'Finds accounts by state. Search-ADAccount -LockedOut',
  'Unlock-ADAccount': 'Opens a locked account. Unlock-ADAccount rcruz',
  'Enable-ADAccount': 'Switches an account on',
  'Disable-ADAccount': 'Switches an account off',
  'Set-ADAccountPassword': 'Sets a new password. Set-ADAccountPassword rcruz -Reset',
  'Get-ADGroupMember': 'Who is in a group. Get-ADGroupMember Finance-RW',
  'Add-ADGroupMember': 'Puts somebody into a group. Add-ADGroupMember Sales-RW -Members tpark',
  'Remove-ADGroupMember': 'Takes somebody out of a group. Remove-ADGroupMember Sales-RW -Members gsteel',
  'Get-WinEvent': 'Reads the event log. Get-WinEvent -LogName System -MaxEvents 5',
  'Get-ComputerInfo': 'About this PC',
  'Get-CimInstance': 'Asks Windows for details. Get-CimInstance Win32_OperatingSystem',
  'Get-Volume': 'Disks and free space',
  'Get-Date': 'What time is it?',
  'Restart-Computer': 'Restarts this PC',
  'Where-Object': 'Keeps what fits. ... | Where-Object Status -eq Stopped',
  'Sort-Object': 'Puts in order. ... | Sort-Object CPU -Descending',
  'Select-Object': 'Some columns or the first few. ... | Select-Object -First 3 Name, CPU',
  'Measure-Object': 'Counts. ... | Measure-Object',
  'Group-Object': 'Counts by value. ... | Group-Object Status',
  'ForEach-Object': 'Does something for each one. ... | ForEach-Object { $_.Name }',
  'Format-List': 'Shows everything, one per line',
  'Format-Table': 'Shows a table',
  'Export-Csv': 'Saves as a table for Excel. ... | Export-Csv C:\\Temp\\list.csv',
  'Out-File': 'Saves as text. ... | Out-File C:\\Temp\\list.txt',
  'Write-Output': 'Says something',
  'Get-Command': 'Finds commands. Get-Command *Service*',
  'Get-Help': 'Explains a command. Get-Help Get-Service',
};
const PROPER = new Map(Object.keys(CMDLETS).map((k) => [k.toLowerCase(), k]));

/** Pieces of a command: words, "quoted text" and { blocks }. */
function pieces(text: string): string[] {
  const out: string[] = [];
  let at = 0;
  while (at < text.length) {
    const c = text[at]!;
    if (/[\s,]/.test(c)) at++;
    else if (c === '"' || c === "'") {
      const end = text.indexOf(c, at + 1);
      out.push(text.slice(at + 1, end < 0 ? undefined : end));
      at = end < 0 ? text.length : end + 1;
    } else if (c === '{') {
      let depth = 0;
      let end = at;
      for (; end < text.length; end++) {
        if (text[end] === '{') depth++;
        if (text[end] === '}' && --depth === 0) break;
      }
      out.push(text.slice(at, end + 1));
      at = end + 1;
    } else {
      const m = /^[^\s,"'{]+/.exec(text.slice(at));
      const word = m?.[0] ?? c;
      out.push(word);
      at += word.length;
    }
  }
  return out;
}

const SWITCHES = new Set(['recurse', 'force', 'whatif', 'verbose', 'confirm', 'descending', 'lockedout', 'accountdisabled', 'reset', 'passthru', 'notypeinformation', 'examples', 'full', 'online', 'unique', 'sum', 'average', 'maximum', 'minimum', 'directory', 'file', 'autosize', 'wrap', 'append']);
const isParam = (x: string) => /^-[a-z?]/i.test(x);

interface Args {
  plain: string[];
  opt: Record<string, string[]>;
  has: (name: string) => boolean;
  get: (...names: string[]) => string | undefined;
}
function parse(list: string[]): Args {
  const plain: string[] = [];
  const opt: Record<string, string[]> = {};
  for (let i = 0; i < list.length; i++) {
    const x = list[i]!;
    if (!isParam(x)) {
      plain.push(x);
      continue;
    }
    const name = x.slice(1).toLowerCase().replace(/:.*$/, '');
    opt[name] = [];
    if (SWITCHES.has(name)) continue;
    while (i + 1 < list.length && !isParam(list[i + 1]!)) {
      opt[name].push(list[++i]!);
      if (!['properties', 'property', 'members', 'name'].includes(name)) break;
    }
  }
  // PowerShell lets you shorten names as long as they stay unique: -Desc, -Prop.
  const find = (name: string) => Object.keys(opt).find((k) => k === name || (k.length >= 3 && name.startsWith(k)));
  return { plain, opt, has: (n) => find(n) !== undefined, get: (...names) => names.map((n) => find(n)).flatMap((k) => (k ? opt[k]! : []))[0] };
}

const fail = (cmd: string, text: string): Stream => ({ lines: [`${cmd} : ${text}`] });
const NOBODY = (id: string) => `Cannot find an object with identity: '${id}' under: 'DC=mostlyfreight,DC=example'.`;

/* ------------------------------------------------------------ comparing */

const valueOf = (r: Row, prop: string): Value | undefined => {
  const k = Object.keys(r).find((x) => x.toLowerCase() === prop.toLowerCase());
  return k ? r[k] : undefined;
};
function compare(a: Value | undefined, op: string, raw: string): boolean {
  const b = raw.replace(/^\$(true|false)$/i, '$1');
  const unit = /^([\d.]+)(kb|mb|gb)?$/i.exec(b);
  const num = unit ? Number(unit[1]) * { '': 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3 }[(unit[2] ?? '').toLowerCase()]! : Number.NaN;
  const same = typeof a === 'number' ? a === num : String(a ?? '').toLowerCase() === b.toLowerCase();
  switch (op.toLowerCase()) {
    case '-eq':
      return same;
    case '-ne':
      return !same;
    case '-gt':
      return Number(a) > num;
    case '-ge':
      return Number(a) >= num;
    case '-lt':
      return Number(a) < num;
    case '-le':
      return Number(a) <= num;
    case '-like':
      return glob(b).test(String(a ?? ''));
    case '-notlike':
      return !glob(b).test(String(a ?? ''));
    case '-match':
      return String(a ?? '').toLowerCase().includes(b.toLowerCase());
    default:
      return false;
  }
}
function filter(rows: Row[], raw: string[]): Row[] {
  const block = raw[0]?.startsWith('{');
  const list = block ? pieces(raw[0]!.replace(/^\{|\}$/g, '')) : raw;
  // [prop, op, value] joined by -and / -or, read from left to right.
  const tests: { glue: string; prop: string; op: string; value: string }[] = [];
  let glue = '-and';
  for (let i = 0; i < list.length; ) {
    if (/^-(and|or)$/i.test(list[i]!)) glue = list[i++]!.toLowerCase();
    const prop = (list[i] ?? '').replace(/^\(|\)$/g, '').replace(/^\$_\./, '');
    const op = list[i + 1];
    if (op && /^-(eq|ne|gt|ge|lt|le|like|notlike|match)$/i.test(op)) {
      tests.push({ glue, prop, op, value: (list[i + 2] ?? '').replace(/\)$/, '') });
      i += 3;
    } else {
      // Only a name: true means keep.
      tests.push({ glue, prop, op: '-eq', value: 'true' });
      i++;
    }
  }
  return rows.filter((r) => tests.reduce((ok, t, i) => (i === 0 ? compare(valueOf(r, t.prop), t.op, t.value) : t.glue === '-or' ? ok || compare(valueOf(r, t.prop), t.op, t.value) : ok && compare(valueOf(r, t.prop), t.op, t.value)), false));
}

/* -------------------------------------------------------------- showing */

export function render(s: Stream): string[] {
  if (s.lines) return s.lines;
  if (!s.rows?.length) return [];
  const cols = s.cols ?? Object.keys(s.rows[0]!);
  const cell = (r: Row, c: string) => {
    const v = valueOf(r, c);
    return v === undefined ? '' : typeof v === 'boolean' ? (v ? 'True' : 'False') : String(v);
  };
  if (s.list || (!s.cols && cols.length > 4)) {
    const w = Math.max(...cols.map((c) => c.length));
    return s.rows.flatMap((r) => ['', ...cols.map((c) => `${c.padEnd(w)} : ${cell(r, c)}`)]);
  }
  const right = cols.map((c) => s.rows!.every((r) => typeof valueOf(r, c) === 'number'));
  const width = cols.map((c) => Math.max(c.length, ...s.rows!.map((r) => cell(r, c).length)));
  const row = (list: string[]) => list.map((x, i) => (right[i] ? x.padStart(width[i]!) : x.padEnd(width[i]!))).join('  ').trimEnd();
  return ['', row(cols), row(cols.map((c) => '-'.repeat(c.length))), ...s.rows.map((r) => row(cols.map((c) => cell(r, c))))];
}

/* ------------------------------------------------------------- commands */

const serviceRow = (m: Machine, id: string): Row => ({ Status: m.services[id]!.running ? 'Running' : 'Stopped', Name: id, DisplayName: m.services[id]!.label });
const userRow = (m: Machine, sam: string): Row => {
  const a = m.accounts[sam]!;
  return { Name: a.name, SamAccountName: sam, Enabled: a.enabled, LockedOut: a.locked, Title: a.title };
};
const samOf = (m: Machine, x: string | undefined) => Object.keys(m.accounts).find((k) => k.toLowerCase() === x?.toLowerCase() || m.accounts[k]!.name.toLowerCase() === x?.toLowerCase());

/** Names from the pipe, or from what was typed. */
const targets = (a: Args, input: Stream | null, keys: string[], ...params: string[]): string[] => {
  const typed = [...a.plain, ...params.flatMap((p) => a.opt[p] ?? [])];
  if (typed.length) return typed;
  if (input?.rows) return input.rows.map((r) => String(keys.map((k) => valueOf(r, k)).find((v) => v !== undefined) ?? ''));
  return input?.lines ?? [];
};

function cmdlet(m: Machine, name: string, a: Args, input: Stream | null, raw: string[]): Stream | null {
  const what = PROPER.get(name) ?? name;
  switch (name) {
    case 'get-service': {
      const ask = targets(a, null, [], 'name');
      const ids = Object.keys(m.services).filter((id) => !ask.length || ask.some((x) => glob(x).test(id) || glob(x).test(m.services[id]!.label)));
      if (!ids.length) return fail(what, `Cannot find any service with service name '${ask[0]}'.`);
      return { rows: ids.map((id) => serviceRow(m, id)) };
    }
    case 'start-service':
    case 'stop-service':
    case 'restart-service': {
      const list = targets(a, input, ['Name'], 'name', 'displayname');
      if (!list.length) return fail(what, 'Which service? Give me a name.');
      const lines: string[] = [];
      for (const x of list) {
        const id = serviceOf(m, x);
        if (!id) lines.push(`${what} : Cannot find any service with service name '${x}'.`);
        else if (a.has('whatif')) lines.push(`What if: Performing the operation "${what}" on target "${m.services[id]!.label} (${id})".`);
        else {
          if (name !== 'start-service') setService(m, id, false);
          if (name !== 'stop-service') setService(m, id, true);
          if (a.has('verbose')) lines.push(`VERBOSE: Performing the operation "${what}" on target "${m.services[id]!.label} (${id})".`);
        }
      }
      return { lines };
    }
    case 'get-process': {
      const ask = targets(a, null, [], 'name', 'id');
      const list = m.procs.filter((p) => !ask.length || ask.some((x) => glob(x.replace(/\.exe$/i, '')).test(p.name.replace(/\.exe$/i, '')) || x === String(p.pid)));
      if (!list.length) return fail(what, `Cannot find a process with the name "${ask[0]}".`);
      return { rows: list.map((p) => ({ Name: p.name.replace(/\.exe$/i, ''), Id: p.pid, CPU: p.cpu, WorkingSet: p.mem * 1024, Responding: !p.hangs })), cols: ['Id', 'CPU', 'WorkingSet', 'Name'] };
    }
    case 'stop-process': {
      const list = targets(a, input, ['Id', 'Name'], 'name', 'id');
      if (!list.length) return fail(what, 'Which one? -Name or -Id.');
      const test = (p: Machine['procs'][number]) => list.some((x) => x === String(p.pid) || glob(x.replace(/\.exe$/i, '')).test(p.name.replace(/\.exe$/i, '')));
      const hits = m.procs.filter(test);
      if (!hits.length) return fail(what, `Cannot find a process with the name "${list[0]}".`);
      if (a.has('whatif')) return { lines: hits.map((p) => `What if: Performing the operation "Stop-Process" on target "${p.name.replace(/\.exe$/i, '')} (${p.pid})".`) };
      kill(m, test);
      return { lines: [] };
    }
    case 'get-childitem': {
      const typed = a.plain[0] ?? a.get('path') ?? '.';
      let path = resolve(m, typed);
      if (!path) return fail(what, `Cannot find path '${typed}' because it does not exist.`);
      let pattern = a.get('filter', 'include') ?? '*';
      let node = nodeAt(m, path);
      if (!node && /[*?]/.test(path.at(-1) ?? '')) {
        pattern = path.at(-1)!;
        path = path.slice(0, -1);
        node = nodeAt(m, path);
      }
      if (!node) return fail(what, `Cannot find path '${show(path)}' because it does not exist.`);
      if (node.kind === 'file') return { rows: [{ LastWriteTime: node.date, Length: node.size, Name: path.at(-1)!, FullName: show(spelled(m, path)) }], cols: ['LastWriteTime', 'Length', 'Name'] };
      if (node.secret) return fail(what, `Access to the path '${show(path)}' is denied.`);
      const rows: Row[] = [];
      const walk = (d: typeof node, at: string[]) => {
        if (d.kind !== 'dir' || d.secret) return;
        for (const [k, x] of Object.entries(d.items)) {
          const wanted = (!a.has('file') || x.kind === 'file') && (!a.has('directory') || x.kind === 'dir');
          if (glob(pattern).test(k) && wanted) rows.push({ LastWriteTime: x.date, Length: x.kind === 'file' ? x.size : '', Name: k, FullName: show([...at, k]) });
          if (a.has('recurse') && x.kind === 'dir') walk(x, [...at, k]);
        }
      };
      walk(node, spelled(m, path));
      return { rows, cols: a.has('recurse') ? ['Length', 'FullName'] : ['LastWriteTime', 'Length', 'Name'] };
    }
    case 'set-location': {
      const out = classic(m, `cd ${a.plain[0] ?? `C:\\Users\\${m.user}`}`, null)!;
      return out.length ? fail(what, `Cannot find path '${a.plain[0]}' because it does not exist.`) : { lines: [] };
    }
    case 'get-location':
      return { rows: [{ Path: show(m.cwd) }] };
    case 'get-content': {
      const files = targets(a, input, ['FullName', 'Name'], 'path');
      if (!files.length) return fail(what, 'Which file?');
      let lines: string[] = [];
      for (const x of files) {
        const path = resolve(m, x);
        const node = path && nodeAt(m, path);
        if (node?.kind !== 'file') return fail(what, `Cannot find path '${path ? show(path) : x}' because it does not exist.`);
        lines.push(...readFile(m, x));
      }
      const tail = Number(a.get('tail', 'last'));
      const head = Number(a.get('totalcount', 'head', 'first'));
      if (tail) lines = lines.slice(-tail);
      if (head) lines = lines.slice(0, head);
      return { lines };
    }
    case 'set-content':
    case 'add-content': {
      const [path, ...text] = [...(a.opt.path ?? []), ...a.plain, ...(a.opt.value ?? [])];
      if (!path) return fail(what, 'Which file?');
      return { lines: writeFile(m, path, text.length ? text : input ? render(input) : [''], name === 'add-content') };
    }
    case 'out-file':
    case 'export-csv': {
      const path = a.plain[0] ?? a.get('path', 'filepath');
      if (!path) return fail(what, 'Where to? Give me a file name.');
      const lines = name === 'export-csv' && input?.rows?.length ? [Object.keys(input.rows[0]!).map((k) => `"${k}"`).join(','), ...input.rows.map((r) => Object.values(r).map((v) => `"${v}"`).join(','))] : render(input ?? { lines: [] });
      const out = writeFile(m, path, lines, a.has('append'));
      return { lines: out };
    }
    case 'select-string': {
      const [pattern, ...where] = [...(a.opt.pattern ?? []), ...a.plain, ...(a.opt.path ?? [])];
      if (!pattern) return fail(what, 'What are we looking for?');
      const hit = (l: string) => l.toLowerCase().includes(pattern.toLowerCase());
      if (input && !where.length && input.lines) return { lines: input.lines.filter(hit) };
      const files = where.length ? where : targets({ ...a, plain: [], opt: {} }, input, ['FullName']);
      const lines: string[] = [];
      for (const f of files) {
        const at = split(m, f);
        if (!at) return fail(what, `Cannot find path '${f}' because it does not exist.`);
        for (const [k, x] of Object.entries(at.folder.items)) if (x.kind === 'file' && glob(at.last).test(k)) x.text.split('\n').forEach((l, i) => hit(l) && lines.push(`${k}:${i + 1}:${l}`));
      }
      return { lines };
    }
    case 'new-item':
    case 'mkdir': {
      const typed = a.plain[0] ?? a.get('path', 'name');
      if (!typed) return fail(what, 'What should it be called?');
      const folder = name === 'mkdir' || /^dir/i.test(a.get('itemtype', 'type') ?? '');
      const path = resolve(m, typed);
      if (path && nodeAt(m, path)) return fail(what, `An item with the specified name ${show(path)} already exists.`);
      const out = folder ? makeDir(m, typed) : writeFile(m, typed, [a.get('value') ?? ''], false);
      return out.length ? fail(what, out[0]!) : { rows: [{ LastWriteTime: '24/12/2026  09:12', Length: folder ? '' : 0, Name: path?.at(-1) ?? typed }] };
    }
    case 'remove-item': {
      const list = targets(a, input, ['FullName', 'Name'], 'path');
      if (!list.length) return fail(what, 'What should go?');
      const lines: string[] = [];
      for (const x of list) {
        const at = split(m, x);
        const k = at && keyOf(at.folder, at.last);
        const node = k ? at!.folder.items[k] : undefined;
        if (a.has('whatif')) {
          const names = at ? (node ? [k!] : Object.keys(at.folder.items).filter((n) => glob(at.last).test(n))) : [];
          lines.push(...names.map((n) => `What if: Performing the operation "Remove ${at!.folder.items[n]!.kind === 'dir' ? 'Directory' : 'File'}" on target "${show([...spelled(m, at!.path), n])}".`));
        } else if (node?.kind === 'dir') lines.push(...(classic(m, `rd ${a.has('recurse') ? '/s ' : ''}"${x}"`, null) ?? []).map((l) => `${what} : ${l}`));
        else {
          const { gone, out } = removeFiles(m, x);
          if (!gone.length || out.length) lines.push(`${what} : ${out.at(-1) ?? 'Cannot find that path.'}`);
        }
      }
      return { lines };
    }
    case 'copy-item':
    case 'move-item': {
      const [from, to] = [...(a.opt.path ?? []), ...a.plain, ...(a.opt.destination ?? [])];
      if (!from || !to) return fail(what, 'From where to where?');
      const out = transfer(m, from, to, name === 'copy-item');
      return out[0]?.includes('file(s)') ? { lines: [] } : fail(what, out[0] ?? '');
    }
    case 'rename-item': {
      const [from, to] = [...(a.opt.path ?? []), ...a.plain, ...(a.opt.newname ?? [])];
      const out = from && to ? classic(m, `ren "${from}" "${to}"`, null)! : ['From what to what?'];
      return out.length ? fail(what, out[0]!) : { lines: [] };
    }
    case 'test-path': {
      const path = resolve(m, a.plain[0] ?? a.get('path') ?? '');
      return { lines: [path && nodeAt(m, path) ? 'True' : 'False'] };
    }
    case 'test-netconnection':
    case 'test-connection': {
      const target = a.plain[0] ?? a.get('computername') ?? 'example.com';
      const port = Number(a.get('port') ?? a.plain[1]);
      const ip = lookup(m, target);
      if (!ip) return { lines: [`WARNING: Name resolution of ${target} failed`, '', `ComputerName   : ${target}`, 'RemoteAddress  :', 'InterfaceAlias :', 'SourceAddress  :', 'PingSucceeded  : False'] };
      const up = echo(m, ip) === 'ok';
      const base: Row = { ComputerName: target, RemoteAddress: ip, ...(port ? { RemotePort: port } : {}), InterfaceAlias: 'Ethernet', SourceAddress: m.nic.ip ?? '' };
      if (!port) return { rows: [{ ...base, PingSucceeded: up, ...(up ? { 'PingReplyDetails (RTT)': `${msOf(ip)} ms` } : {}) }], list: true };
      const open = (up || m.silent[ip] === 'firewall') && m.doors.includes(`${ip}:${port}`);
      return { rows: [{ ...base, TcpTestSucceeded: open }], list: true };
    }
    case 'resolve-dnsname': {
      const target = a.plain[0] ?? a.get('name') ?? '';
      const via = a.get('server') ?? m.nic.dns[0];
      const ip = askDns(m, target, via ? (lookup(m, via) ?? via) : undefined);
      return ip ? { rows: [{ Name: target, Type: 'A', TTL: 1200, IPAddress: ip }] } : fail(what, `${target} : DNS name does not exist`);
    }
    case 'clear-dnsclientcache':
      m.cache = {};
      return { lines: [] };
    case 'get-netipconfiguration':
      return { rows: [{ InterfaceAlias: 'Ethernet', IPv4Address: m.nic.ip ?? '', IPv4DefaultGateway: m.nic.gw ?? '', DNSServer: m.nic.dns.join(', ') }], list: true };
    case 'get-netadapter':
      return { rows: [{ Name: 'Ethernet', Status: m.nic.link ? 'Up' : 'Disconnected', MacAddress: m.nic.mac, LinkSpeed: m.nic.link ? '1 Gbps' : '0 bps' }] };
    case 'get-aduser': {
      const sam = a.plain[0] ?? a.get('identity');
      if (a.has('filter')) return { rows: Object.keys(m.accounts).map((s) => userRow(m, s)), cols: ['Name', 'SamAccountName', 'Enabled'] };
      const id = samOf(m, sam);
      return id ? { rows: [userRow(m, id)], list: true } : fail(what, NOBODY(sam ?? ''));
    }
    case 'search-adaccount': {
      const test = a.has('lockedout') ? (s: string) => m.accounts[s]!.locked : a.has('accountdisabled') ? (s: string) => !m.accounts[s]!.enabled : null;
      if (!test) return fail(what, 'Try -LockedOut or -AccountDisabled.');
      return { rows: Object.keys(m.accounts).filter(test).map((s) => userRow(m, s)), cols: ['Name', 'SamAccountName', 'LockedOut'] };
    }
    case 'unlock-adaccount':
    case 'enable-adaccount':
    case 'disable-adaccount':
    case 'set-adaccountpassword': {
      const list = targets(a, input, ['SamAccountName', 'Name'], 'identity');
      if (!list.length) return input ? { lines: [] } : fail(what, 'Whose account?');
      const lines: string[] = [];
      for (const x of list) {
        const id = samOf(m, x);
        if (!id) lines.push(`${what} : ${NOBODY(x)}`);
        else if (a.has('whatif')) lines.push(`What if: Performing the operation "${what}" on target "CN=${m.accounts[id]!.name},OU=Staff,DC=mostlyfreight,DC=example".`);
        else if (name === 'unlock-adaccount') m.accounts[id]!.locked = false;
        else if (name === 'enable-adaccount') m.accounts[id]!.enabled = true;
        else if (name === 'disable-adaccount') m.accounts[id]!.enabled = false;
        else lines.push(`Password for ${m.accounts[id]!.name} set. It must be changed at the next sign-in.`);
      }
      return { lines };
    }
    case 'get-adgroupmember': {
      const g = a.plain[0] ?? a.get('identity') ?? '';
      const rows = Object.entries(m.accounts).filter(([, x]) => x.groups.some((y) => y.toLowerCase() === g.toLowerCase())).map(([s]) => userRow(m, s));
      return rows.length ? { rows, cols: ['Name', 'SamAccountName'] } : fail(what, NOBODY(g));
    }
    case 'add-adgroupmember':
    case 'remove-adgroupmember': {
      const [g = '', ...rest] = [...(a.opt.identity ?? []), ...a.plain];
      const who = [...rest, ...(a.opt.members ?? [])];
      const real = [...new Set(Object.values(m.accounts).flatMap((x) => x.groups))].find((x) => x.toLowerCase() === g.toLowerCase());
      if (!real) return fail(what, NOBODY(g));
      for (const x of who) {
        const id = samOf(m, x);
        if (!id) return fail(what, NOBODY(x));
        const acc = m.accounts[id]!;
        acc.groups = name === 'add-adgroupmember' ? [...new Set([...acc.groups, real])] : acc.groups.filter((y) => y !== real);
      }
      return who.length ? { lines: [] } : fail(what, 'Who? -Members');
    }
    case 'get-winevent':
    case 'get-eventlog': {
      const max = Number(a.get('maxevents', 'newest') ?? 20) || 20;
      const level = a.get('entrytype');
      const rows = m.events.filter((e) => !level || e.level.toLowerCase() === level.toLowerCase()).slice(0, max);
      return { rows: rows.map((e) => ({ TimeCreated: e.time, Id: e.id, LevelDisplayName: e.level, ProviderName: e.source, Message: e.text })), cols: ['TimeCreated', 'Id', 'LevelDisplayName', 'Message'] };
    }
    case 'get-computerinfo':
      return { rows: [{ CsName: m.host, OsName: 'Microsoft Windows 11 Enterprise', OsVersion: '10.0.26300', OSDisplayVersion: '26H2', CsDomain: 'mostlyfreight.example', CsTotalPhysicalMemory: 16_978_542_592 }], list: true };
    case 'get-ciminstance': {
      const c = (a.plain[0] ?? a.get('classname') ?? '').toLowerCase();
      if (c === 'win32_operatingsystem') return { rows: [{ SystemDirectory: 'C:\\Windows\\system32', BuildNumber: '26300', Version: '10.0.26300' }] };
      if (c === 'win32_logicaldisk') return { rows: [{ DeviceID: 'C:', FreeSpace: m.free, Size: 254_721_126_400 }] };
      if (c === 'win32_bios') return { rows: [{ Manufacturer: 'Mostly Freight Labs', SerialNumber: 'MF-LAB-0001', Name: 'UEFI 2.4' }] };
      return fail(what, 'Invalid class. Try Win32_OperatingSystem, Win32_LogicalDisk or Win32_BIOS.');
    }
    case 'get-volume':
    case 'get-psdrive':
      return { rows: [{ DriveLetter: 'C', FileSystem: 'NTFS', SizeRemaining: `${(m.free / 1024 ** 3).toFixed(2)} GB`, Size: '237.23 GB' }] };
    case 'get-date':
      return { lines: ['', 'Thursday, 24 December 2026 09:12:44'] };
    case 'restart-computer':
      return { lines: classic(m, 'shutdown /r', null)! };
    case 'write-output':
    case 'write-host':
      return { lines: [a.plain.join(' ')] };
    case 'get-command': {
      const p = a.plain[0] ?? a.get('name');
      const verb = a.get('verb');
      const noun = a.get('noun');
      const list = Object.keys(CMDLETS).filter((k) => (!p || glob(p).test(k)) && (!verb || k.toLowerCase().startsWith(`${verb.toLowerCase()}-`)) && (!noun || glob(noun).test(k.split('-')[1]!)));
      return { rows: list.map((k) => ({ CommandType: 'Cmdlet', Name: k })) };
    }
    case 'get-help': {
      const x = a.plain[0]?.toLowerCase();
      if (!x) return { lines: ['Get-Help Get-Service explains one command.', 'Get-Command *Service* finds commands.'] };
      const full = PROPER.get(ALIAS[x] ?? x);
      return full ? { lines: ['NAME', `    ${full}`, '', 'WHAT IT DOES', `    ${CMDLETS[full]!.split('. ')[0]}`, ...(CMDLETS[full]!.includes('. ') ? ['', 'EXAMPLE', `    ${CMDLETS[full]!.split('. ').slice(1).join('. ')}`] : [])] } : fail(what, `Get-Help could not find ${a.plain[0]} in this lab.`);
    }
    /* Links in a chain */
    case 'where-object':
      return { ...input, rows: filter(input?.rows ?? [], raw) };
    case 'sort-object': {
      const props = [...a.plain, ...(a.opt.property ?? [])];
      if (!input?.rows) return { lines: [...(input?.lines ?? [])].sort() };
      const sign = a.has('descending') ? -1 : 1;
      const rows = [...input.rows].sort((x, y) => {
        for (const p of props.length ? props : Object.keys(x)) {
          const [u, v] = [valueOf(x, p), valueOf(y, p)];
          const d = typeof u === 'number' && typeof v === 'number' ? u - v : String(u ?? '').localeCompare(String(v ?? ''));
          if (d) return d * sign;
        }
        return 0;
      });
      return { ...input, rows };
    }
    case 'select-object': {
      const first = Number(a.get('first'));
      const last = Number(a.get('last'));
      const props = [...a.plain, ...(a.opt.property ?? [])].filter((x) => x !== '*');
      if (!input?.rows) return { lines: first ? (input?.lines ?? []).slice(0, first) : last ? (input?.lines ?? []).slice(-last) : (input?.lines ?? []) };
      let rows = input.rows;
      if (first) rows = rows.slice(0, first);
      if (last) rows = rows.slice(-last);
      if (a.opt.expandproperty) return { lines: rows.map((r) => String(valueOf(r, a.opt.expandproperty![0]!) ?? '')) };
      if (!props.length) return { ...input, rows };
      const real = props.map((p) => Object.keys(rows[0] ?? {}).find((k) => k.toLowerCase() === p.toLowerCase()) ?? p);
      return { rows: rows.map((r) => Object.fromEntries(real.map((p) => [p, valueOf(r, p) ?? '']))), cols: real };
    }
    case 'measure-object': {
      const prop = a.plain[0] ?? a.get('property');
      const list = input?.rows ?? (input?.lines ?? []).map((l) => ({ l }) as Row);
      if (!prop) return { rows: [{ Count: list.length }], list: true };
      const nums = list.map((r) => Number(valueOf(r, prop)) || 0);
      const sum = nums.reduce((x, y) => x + y, 0);
      return { rows: [{ Count: nums.length, Sum: sum, Average: nums.length ? Math.round((sum / nums.length) * 100) / 100 : 0, Maximum: Math.max(0, ...nums), Property: prop }], list: true };
    }
    case 'group-object': {
      const prop = a.plain[0] ?? 'Name';
      const count = new Map<string, number>();
      for (const r of input?.rows ?? []) count.set(String(valueOf(r, prop) ?? ''), (count.get(String(valueOf(r, prop) ?? '')) ?? 0) + 1);
      return { rows: [...count].map(([Name, Count]) => ({ Count, Name })) };
    }
    case 'format-table':
      return input?.rows ? { ...input, list: false, cols: a.plain.length ? a.plain : (input.cols ?? Object.keys(input.rows[0] ?? {}).slice(0, 5)) } : input;
    case 'format-list':
      return input?.rows ? { rows: input.rows, list: true, cols: a.plain.length && a.plain[0] !== '*' ? a.plain : undefined } : input;
    case 'foreach-object': {
      const body = (raw.find((x) => x.startsWith('{')) ?? '{}').replace(/^\{\s*|\s*\}$/g, '');
      const each = input?.rows ?? (input?.lines ?? []).map((l) => ({ Name: l }) as Row);
      const lines: string[] = [];
      for (const r of each.slice(0, 200)) {
        const only = /^\$_\.(\w+)$/.exec(body);
        if (only) {
          lines.push(String(valueOf(r, only[1]!) ?? ''));
          continue;
        }
        const text = body.replace(/\$_\.(\w+)/g, (_, p: string) => `"${valueOf(r, p) ?? ''}"`).replace(/\$_/g, `"${valueOf(r, 'SamAccountName') ?? valueOf(r, 'Name') ?? ''}"`);
        lines.push(...runPs(m, text, 1));
      }
      return { lines };
    }
    case 'out-string':
    case 'out-host':
      return { lines: render(input ?? { lines: [] }) };
    case 'out-null':
      return { lines: [] };
    case 'clear-host':
      return { lines: [] };
    default:
      return null;
  }
}

/** Cuts at | outside of quotes and blocks. */
export function chain(line: string): string[] {
  const out = [''];
  let quote = '';
  let depth = 0;
  for (const c of line) {
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '{') depth++;
    else if (c === '}') depth--;
    if (c === '|' && !quote && depth <= 0) out.push('');
    else out[out.length - 1] += c;
  }
  return out.map((x) => x.trim());
}

export function runPs(m: Machine, line: string, depth = 0): string[] {
  if (depth > 2) return [];
  let stream: Stream | null = null;
  for (const part of chain(line)) {
    if (!part) return ['An empty pipe element is not allowed.'];
    const list = pieces(part);
    const typed = list[0] ?? '';
    const name = ALIAS[typed.toLowerCase()] ?? typed.toLowerCase();
    const rest = list.slice(1);
    // Get-Service -? is the short way to ask for help.
    const next: Stream | null = rest.includes('-?') ? cmdlet(m, 'get-help', parse([typed]), null, []) : cmdlet(m, name, parse(rest), stream, rest);
    if (next) {
      stream = next;
      continue;
    }
    // Old programs still work in here, they just hand over text.
    const old: string[] | null = /^[a-z]+(\.exe)?$/i.test(typed) && !['find', 'exit', 'where'].includes(typed.toLowerCase()) ? classic(m, part, stream ? render(stream) : null) : typed.toLowerCase() === 'exit' ? classic(m, 'exit', null) : null;
    if (!old) return [`${typed} : The term '${typed}' is not recognized as the name of a cmdlet, function, script file, or operable program.`, 'Check the spelling. Get-Command shows what there is.'];
    stream = { lines: old };
  }
  return render(stream ?? { lines: [] });
}
