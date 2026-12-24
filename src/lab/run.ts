import { classic, writeFile } from './cmd';
import { COMPANY, type Machine, nodeAt, prompt, resolve } from './machine';
import { CMDLETS, chain, runPs } from './ps';

export interface Result {
  machine: Machine;
  out: string[];
  /** The screen is wiped before the output. */
  clear: boolean;
}

/** Splits off "> file" at the end. */
function redirect(line: string): { line: string; to: string | null; append: boolean } {
  const m = /^((?:[^"'>{}]|"[^"]*"|'[^']*'|\{[^}]*\})*?)(>{1,2})\s*("[^"]+"|\S+)\s*$/.exec(line);
  return m ? { line: m[1]!.trim(), to: m[3]!.replace(/^"|"$/g, ''), append: m[2] === '>>' } : { line, to: null, append: false };
}

/** Types one line into the machine. The old machine stays as it was. */
export function run(before: Machine, typed: string): Result {
  const machine = structuredClone(before);
  const text = typed.trim();
  if (!text) return { machine, out: [], clear: false };
  const { line, to, append } = redirect(text);
  const clear = /^(cls|clear|clear-host)$/i.test(line);
  let out: string[] = [];
  if (machine.ps) out = runPs(machine, line);
  else {
    let input: string[] | null = null;
    for (const part of chain(line)) {
      const next: string[] | null = part ? classic(machine, part, input) : ['The syntax of the command is incorrect.'];
      if (!next) {
        const word = part.split(/\s/)[0]!;
        const twin = Object.keys(CMDLETS).some((k) => k.toLowerCase() === word.toLowerCase());
        input = [`'${word}' is not recognized as an internal or external command,`, 'operable program or batch file.', ...(twin ? ['That one lives in PowerShell. Type powershell first.'] : [])];
        break;
      }
      input = next;
    }
    out = input ?? [];
  }
  if (to) out = writeFile(machine, to, out, append);
  return { machine, out: clear ? [] : out, clear };
}

const CMD_FIRST = ['dir', 'cd', 'type', 'ipconfig', 'ping', 'nslookup', 'tracert', 'tasklist', 'taskkill', 'net', 'netstat', 'findstr', 'copy', 'move', 'ren', 'del', 'mkdir', 'sfc', 'DISM', 'chkdsk', 'gpupdate', 'gpresult', 'whoami', 'hostname', 'systeminfo', 'shutdown', 'powershell', 'cls', 'help'];
const PS_FIRST = ['Get-Service', 'Get-Process', 'Test-NetConnection', 'Get-ADUser', 'Search-ADAccount', 'Unlock-ADAccount', 'Restart-Service', 'Stop-Process', 'Get-ChildItem', 'Get-Content', 'Select-String', 'Resolve-DnsName', 'Get-WinEvent', 'Remove-Item', 'Get-NetIPConfiguration', 'Get-Command', 'Get-Help', 'exit'];
const HOSTS = ['10.20.3.1', '8.8.8.8', 'example.com', ...Object.keys(COMPANY)];

const quoted = (name: string) => (/\s/.test(name) ? `"${name}"` : name);
/** Names in the folder that fit what was typed so far. */
function paths(m: Machine, typed: string, dirsOnly: boolean): string[] {
  const raw = typed.replace(/^"/, '');
  const cut = Math.max(raw.lastIndexOf('\\'), raw.lastIndexOf('/')) + 1;
  const base = raw.slice(0, cut);
  const start = raw.slice(cut).toLowerCase();
  const at = resolve(m, base || '.');
  const node = at && nodeAt(m, at);
  if (node?.kind !== 'dir' || node.secret) return [];
  return Object.entries(node.items)
    .filter(([k, x]) => k.toLowerCase().startsWith(start) && (!dirsOnly || x.kind === 'dir'))
    .map(([k]) => quoted(base + k));
}

/**
 * What could come next, as whole lines. Tapping one replaces the line,
 * so nobody has to hunt for a backslash on a phone.
 */
export function suggest(m: Machine, line: string): { label: string; line: string }[] {
  const pipeAt = line.lastIndexOf('|');
  const lead = pipeAt >= 0 ? `${line.slice(0, pipeAt + 1)} ` : '';
  const part = line.slice(pipeAt + 1).trimStart();
  const space = part.lastIndexOf(' ');
  const word = part.slice(space + 1);
  const before = part.slice(0, space + 1);
  const first = part.split(/\s+/)[0]!.toLowerCase();
  const make = (list: string[]) =>
    [...new Set(list)]
      .filter((x) => x.toLowerCase().startsWith(word.toLowerCase()) && x.toLowerCase() !== word.toLowerCase())
      .slice(0, 12)
      .map((x) => ({ label: x, line: `${lead}${before}${x}` }));
  if (space < 0) {
    if (lead) return make(m.ps ? ['Where-Object', 'Sort-Object', 'Select-Object', 'Measure-Object', 'ForEach-Object', 'Restart-Service', 'Stop-Process', 'Unlock-ADAccount', 'Export-Csv'] : ['findstr', 'find', 'more', 'sort']);
    return make(m.ps ? [...PS_FIRST, ...Object.keys(CMDLETS)] : CMD_FIRST);
  }
  if (m.ps) {
    switch (first) {
      case 'get-service':
      case 'restart-service':
      case 'stop-service':
      case 'start-service':
        return make([...Object.keys(m.services), '-WhatIf']);
      case 'get-process':
      case 'stop-process':
        return make(['-Name', '-Id', '-Force', ...m.procs.map((p) => p.name.replace(/\.exe$/i, ''))]);
      case 'test-netconnection':
      case 'tnc':
        return make(['hub', 'files01', '-Port', '443', '445', '3389', '9100', ...HOSTS]);
      case 'resolve-dnsname':
        return make(HOSTS.slice(2));
      case 'get-aduser':
      case 'unlock-adaccount':
      case 'disable-adaccount':
      case 'enable-adaccount':
      case 'set-adaccountpassword':
        return make([...Object.keys(m.accounts), ...(first === 'get-aduser' ? ['-Filter *'] : []), ...(first === 'set-adaccountpassword' ? ['-Reset'] : [])]);
      case 'search-adaccount':
        return make(['-LockedOut', '-AccountDisabled']);
      case 'get-adgroupmember':
      case 'add-adgroupmember':
      case 'remove-adgroupmember':
        return make([...new Set(Object.values(m.accounts).flatMap((a) => a.groups)), ...(first === 'get-adgroupmember' ? [] : ['-Members', ...Object.keys(m.accounts)])]);
      case 'where-object':
        return make(['Status', 'Name', 'CPU', 'Enabled', '-eq', '-like', '-gt', 'Stopped', 'Running']);
      case 'sort-object':
        return make(['CPU', 'WorkingSet', 'Name', 'Length', '-Descending']);
      case 'select-object':
        return make(['-First', '3', '5', 'Name', 'Id', 'CPU', 'SamAccountName']);
      case 'get-winevent':
        return make(['-LogName', 'System', '-MaxEvents', '5']);
      case 'get-help':
        return make(PS_FIRST);
      default:
        return make([...paths(m, word, first === 'set-location' || first === 'cd'), '-Recurse', '-WhatIf', ...(first === 'get-content' ? ['-Tail'] : [])]);
    }
  }
  switch (first) {
    case 'ipconfig':
      return make(['/all', '/release', '/renew', '/flushdns', '/displaydns']);
    case 'ping':
    case 'tracert':
    case 'nslookup':
      return make(HOSTS);
    case 'net':
      return make(/^net\s+\S+\s/i.test(part) ? (/^net\s+(stop|start)/i.test(part) ? ['spooler', 'wuauserv', 'w32time'] : /^net\s+user/i.test(part) ? [...Object.keys(m.accounts), '/domain'] : /^net\s+localgroup/i.test(part) ? ['administrators', '/delete', '/add', ...m.admins.map((a) => a.split('\\').at(-1)!)] : ['F:', 'S:', '\\\\files01\\sales', '/delete']) : ['stop', 'start', 'user', 'use', 'localgroup', 'view']);
    case 'sc':
      return make(['query', 'stop', 'start', 'spooler']);
    case 'taskkill':
      return make(['/im', '/pid', '/f', ...m.procs.filter((p) => p.pid !== 4).map((p) => p.name)]);
    case 'tasklist':
      return make(['/fi']);
    case 'sfc':
      return make(['/scannow']);
    case 'dism':
      return make(['/Online', '/Cleanup-Image', '/RestoreHealth', '/ScanHealth']);
    case 'chkdsk':
      return make(['C:', '/f']);
    case 'gpupdate':
      return make(['/force']);
    case 'gpresult':
      return make(['/r']);
    case 'shutdown':
      return make(['/r', '/t', '0']);
    case 'netstat':
      return make(['-ano']);
    case 'findstr':
      return make(['ERROR', '/i', '/v', ...paths(m, word, false)]);
    case 'dir':
      return make([...paths(m, word, true), '/s', '/a']);
    case 'cd':
      return make(['..', ...paths(m, word, true)]);
    default:
      return make(paths(m, word, false));
  }
}

export { prompt };
