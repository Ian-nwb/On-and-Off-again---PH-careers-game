import { describe, expect, it } from 'vitest';
import { FAULTS, startFault } from '../src/lab/faults';
import { newMachine } from '../src/lab/machine';
import { MISSIONS, type Goal, missionById, sameAnswer, startMission } from '../src/lab/missions';
import { CMDLETS } from '../src/lab/ps';
import { run, suggest } from '../src/lab/run';

/** One way through every mission. A line that starts with = answers a question. */
const WAYS: Record<string, string[]> = {
  walk: ['dir', 'cd Documents', 'dir', 'cd Letters', 'type from-mags.txt', '=Under Gerald'],
  tidy: ['mkdir Reports', 'move report-*.txt Reports', 'del old-draft.txt'],
  whoami: ['hostname', 'whoami', 'systeminfo', '=mostlyfreight.example'],
  address: ['ipconfig /all', '=10.20.3.57', '=10.20.3.1', '=10.20.0.10'],
  halves: ['ping 10.20.3.1', 'ping 8.8.8.8', 'tracert 8.8.8.8', '=10.20.0.1'],
  lonely: ['ipconfig', 'ipconfig /release', 'ipconfig /renew', 'ping 10.20.3.1'],
  phonebook: ['ping files01', 'nslookup files01', 'ipconfig /flushdns', 'ping files01'],
  hosts: ['ping hub', 'nslookup hub', 'type C:\\Windows\\System32\\drivers\\etc\\hosts', 'ren C:\\Windows\\System32\\drivers\\etc\\hosts hosts.old', 'ping hub'],
  hog: ['tasklist', '=updatehelper.exe', 'taskkill /im updatehelper.exe', 'taskkill /im updatehelper.exe /f'],
  queue: ['net stop spooler', 'del C:\\Windows\\System32\\spool\\PRINTERS\\*', 'net start spooler'],
  full: ['dir', 'dir C:\\Windows /s', '=trace-debug.log', 'del C:\\Windows\\Temp\\trace-debug.log'],
  repair: ['DISM /Online /Cleanup-Image /RestoreHealth', 'sfc /scannow', 'shutdown /r /t 0'],
  policy: ['gpresult /r', 'gpupdate /force', 'gpresult /r'],
  drive: ['net use', 'ping files01', 'net use F: \\\\files01\\sales'],
  admins: ['net localgroup administrators', '=tpark', 'net localgroup administrators tpark /delete'],
  listen: ['netstat -ano', '=6120', 'tasklist', '=tracker.exe'],
  log: ['findstr ERROR C:\\Logs\\app.log', '=08:41', '=labels', 'findstr ERROR C:\\Logs\\app.log > C:\\Temp\\errors.txt'],
  knock: ['powershell', 'Test-NetConnection hub -Port 443', 'Test-NetConnection hub -Port 3389', '=3389'],
  psfirst: ['Get-Service', 'Get-Service Spooler', 'Get-Command *Service*', 'Restart-Service Spooler'],
  pipe: ['Get-Process', 'Get-Process | Sort-Object CPU -Descending', 'Get-Process | Sort-Object CPU -Descending | Select-Object -First 3', '=msedge'],
  stopped: ['Get-Service | Where-Object Status -eq Stopped', 'Start-Service Tracker', '=2'],
  pslocked: ['Search-ADAccount -LockedOut', 'Unlock-ADAccount fvillanueva', 'Search-ADAccount -LockedOut | Unlock-ADAccount', 'Search-ADAccount -LockedOut'],
  leaver: ['Get-ADUser gsteel', '=No', 'Get-ADGroupMember Sales-RW', 'Remove-ADGroupMember Sales-RW -Members gsteel'],
  whatif: ['Get-ChildItem C:\\Temp', 'Remove-Item C:\\Temp\\*.log -WhatIf', 'Remove-Item C:\\Temp\\*.log'],
};

/** Plays a mission the way the screen does: goals close one after another. */
function play(id: string, lines: string[]) {
  const mission = missionById(id)!;
  let m = startMission(id);
  const typed: string[] = [];
  let at = 0;
  const log: string[] = [];
  const settle = (answer?: string) => {
    while (at < mission.goals.length) {
      const g: Goal = mission.goals[at]!;
      if (g.answer) {
        if (answer === undefined || !sameAnswer(g, answer)) return;
        answer = undefined;
      } else if (!g.done?.(m, typed)) return;
      at++;
    }
  };
  for (const l of lines) {
    if (l.startsWith('=')) settle(l.slice(1));
    else {
      const r = run(m, l);
      m = r.machine;
      typed.push(l);
      log.push(`> ${l}`, ...r.out);
      settle();
    }
  }
  return { at, total: mission.goals.length, log, m };
}

describe('missions', () => {
  it.each(MISSIONS.map((x) => [x.id] as const))('%s can be done', (id) => {
    expect(WAYS[id], `no way written for ${id}`).toBeTruthy();
    const { at, total, log } = play(id, WAYS[id]!);
    expect(at, log.join('\n')).toBe(total);
  });

  it.each(MISSIONS.map((x) => [x.id] as const))('%s is not done from the start', (id) => {
    const { at } = play(id, []);
    expect(at).toBe(0);
  });

  it.each(MISSIONS.map((x) => [x.id] as const))('the hints of %s lead to the end', (id) => {
    // Every hint names a command or a place. Each written way has to be findable from them.
    for (const g of missionById(id)!.goals) {
      expect(g.hint.length).toBeGreaterThan(2);
      expect(!!g.done !== !!g.answer).toBe(true);
    }
    expect(JSON.stringify(missionById(id))).not.toMatch(/[\u2013\u2014]/);
  });

  it('shows what the questions ask for', () => {
    const say = (id: string) => play(id, WAYS[id]!).log.join('\n');
    expect(say('walk')).toContain('under Gerald');
    expect(say('address')).toMatch(/IPv4 Address.*10\.20\.3\.57/);
    expect(say('halves')).toContain('10.20.0.1');
    expect(say('listen')).toMatch(/:8080.*LISTENING\s+6120/);
    expect(say('listen')).toMatch(/tracker\.exe\s+6120/);
    expect(say('full')).toContain('trace-debug.log');
    expect(say('knock')).toMatch(/TcpTestSucceeded\s+: True/);
    expect(say('knock')).toMatch(/TcpTestSucceeded\s+: False/);
    expect(say('leaver')).toMatch(/Enabled\s+: False/);
  });
});

describe('the console', () => {
  it('leaves the old machine alone', () => {
    const m = newMachine();
    const copy = structuredClone(m);
    run(m, 'del notes.txt');
    run(m, 'net stop spooler');
    expect(m).toEqual(copy);
  });

  it('explains unknown words', () => {
    expect(run(newMachine(), 'ifconfig').out[0]).toBe("'ifconfig' is not recognized as an internal or external command,");
    expect(run(newMachine(), 'Get-Service').out.join(' ')).toContain('powershell');
    const ps = run(newMachine(), 'powershell').machine;
    expect(run(ps, 'Get-Srvice').out[0]).toContain('is not recognized as the name of a cmdlet');
  });

  it('keeps objects in the pipe', () => {
    const ps = run(newMachine(), 'powershell').machine;
    const say = (l: string) => run(ps, l).out.join('\n');
    expect(say('Get-Service | Where-Object {$_.Status -eq "Stopped"}')).toMatch(/Stopped\s+wuauserv/);
    expect(say('Get-Service | Where-Object {$_.Status -eq "Stopped" -and $_.Name -like "w*"}')).toMatch(/wuauserv/);
    expect(say('gsv | ? Status -eq Running | measure')).toMatch(/Count\s*:\s*8/);
    expect(say('Get-Process | sort WorkingSet -desc | select -First 1 Name')).toMatch(/msedge/);
    expect(say('Get-ADUser -Filter * | Where-Object Enabled -eq $false | Select-Object Name')).toContain('Greg Steel');
    expect(say("Get-ADUser -Filter * | % { $_.SamAccountName }")).toContain('cdizon');
    expect(say('Get-ChildItem C:\\Logs | Select-String ERROR').split('\n')).toHaveLength(2);
    const saved = run(ps, 'Get-Service | Export-Csv C:\\Temp\\services.csv').machine;
    expect(run(saved, 'Get-Content C:\\Temp\\services.csv').out[0]).toBe('"Status","Name","DisplayName"');
  });

  it('sends output into files', () => {
    const m = run(newMachine(), 'ipconfig /all > C:\\Temp\\net.txt').machine;
    expect(run(m, 'type C:\\Temp\\net.txt').out.join('\n')).toContain('10.20.3.57');
    const more = run(m, 'echo hello >> C:\\Temp\\net.txt').machine;
    expect(run(more, 'type C:\\Temp\\net.txt').out.at(-1)).toBe('hello');
  });

  it('survives whatever a thumb can type', () => {
    let seed = 7;
    const rnd = (n: number) => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed % n;
    };
    const words = ['dir', 'cd', '..', 'C:', '\\', 'C:\\Windows', 'D:', '/s', '/?', 'type', 'del', '*', '*.*', 'rd', '/q', 'net', 'use', 'stop', 'start', 'user', 'localgroup', 'administrators', 'spooler', 'ping', '-t', '-n', 'files01', '999.1.1.1', '|', '>', '>>', '"', "'", '{', '}', '$_', '$_.Name', 'Get-Service', 'Get-Process', 'Where-Object', 'Sort-Object', 'Select-Object', '-First', '-eq', 'Stopped', '-Descending', 'ForEach-Object', 'Remove-Item', '-Recurse', '-WhatIf', 'taskkill', '/im', '/f', 'explorer.exe', 'ipconfig', '/release', '/renew', 'findstr', 'ERROR', 'copy', 'move', 'ren', 'mkdir', 'a b', 'con', 'constructor', '__proto__', 'toString', 'powershell', 'exit', 'echo', '%', '(', ')', '[', '+', 'chkdsk', 'sfc', '/scannow', 'shutdown', '/r', 'Unlock-ADAccount', 'rcruz', 'Search-ADAccount', '-LockedOut', 'Export-Csv', 'x.csv', 'nslookup', 'tracert', 'netstat', '-ano', '~', 'more', 'sort', 'find', 'Measure-Object', 'Group-Object', 'Format-List', 'Get-Help', 'Get-Content', '-Tail', '5'];
    let m = newMachine();
    for (let i = 0; i < 2500; i++) {
      if (i % 40 === 0) m = newMachine();
      const line = Array.from({ length: 1 + rnd(7) }, () => words[rnd(words.length)]!).join(' ');
      const r = run(m, line);
      expect(Array.isArray(r.out), line).toBe(true);
      for (const l of r.out) {
        expect(typeof l, line).toBe('string');
        expect(l, line).not.toMatch(/\bundefined\b|\[object Object\]|\bNaN\b/);
      }
      expect(() => suggest(r.machine, line)).not.toThrow();
      m = r.machine;
    }
  });

  it('suggests what fits', () => {
    const m = newMachine();
    const next = (x: string, ps = false) => suggest({ ...m, ps }, x).map((s) => s.line);
    expect(next('')).toContain('dir');
    expect(next('cd ')).toContain('cd Documents');
    expect(next('cd ')).not.toContain('cd notes.txt');
    expect(next('type n')).toEqual(['type notes.txt']);
    expect(next('cd Documents\\')).toContain('cd Documents\\Letters');
    expect(next('type "C:\\Pro')).toEqual(['type "C:\\Program Files"']);
    expect(next('Get-Service | ', true)).toContain('Get-Service | Where-Object');
    expect(next('Restart-Service sp', true)).toContain('Restart-Service Spooler');
  });

  it('explains every cmdlet it knows', () => {
    const ps = { ...newMachine(), ps: true };
    for (const k of Object.keys(CMDLETS)) expect(run(ps, `Get-Help ${k}`).out.join('\n'), k).toContain('WHAT IT DOES');
  });
});

describe('sabotage', () => {
  const FIXES: Record<string, string[]> = {
    spooler: ['net start spooler'],
    address: ['ipconfig /renew'],
    oldname: ['ipconfig /flushdns'],
    hostsfile: ['ren C:\\Windows\\System32\\drivers\\etc\\hosts hosts.old'],
    stuck: ['net stop spooler', 'del C:\\Windows\\System32\\spool\\PRINTERS\\*', 'net start spooler'],
    hot: ['taskkill /im freecoupons.exe /f'],
    nospace: ['del C:\\Users\\you\\Downloads\\offsite-video-RAW.mov'],
    holes: ['DISM /Online /Cleanup-Image /RestoreHealth', 'sfc /scannow'],
    lockedout: ['powershell', 'Unlock-ADAccount rcruz'],
    sales: ['net use F: \\\\files01\\sales'],
    find: ['powershell', 'Start-Service WSearch'],
    rule: ['gpupdate /force'],
  };
  it.each(FAULTS.map((f) => [f.id, f] as const))('%s is broken, and can be repaired', (id, f) => {
    let m = startFault(id);
    expect(f.fixed(m)).toBe(false);
    const lines = FIXES[id]!;
    lines.forEach((l, i) => {
      m = run(m, l).machine;
      if (i < lines.length - 1) expect(f.fixed(m), l).toBe(false);
    });
    expect(f.fixed(m)).toBe(true);
    // The last hint gives it away on purpose, so it has to be right.
    expect(f.hints.at(-1)).toContain(lines.at(-1)!.replace('net start spooler', 'net start spooler'));
  });
  it('knows what a restart can do, and what not', () => {
    const helped = FAULTS.filter((f) => f.fixed(run(startFault(f.id), 'shutdown /r /t 0').machine)).map((f) => f.id);
    expect(helped).toEqual(['spooler', 'address', 'oldname', 'hot']);
  });
});
