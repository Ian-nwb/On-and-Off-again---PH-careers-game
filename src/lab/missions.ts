import { type Machine, dir, file, newMachine, nodeAt } from './machine';

export interface Goal {
  text: string;
  /** Done when the machine or the history says so. */
  done?: (m: Machine, typed: string[]) => boolean;
  /** Or when the player answers this. */
  answer?: string[];
  hint: string;
}
export interface Mission {
  id: string;
  title: string;
  /** Who asks, and what for. */
  story: string;
  level: 1 | 2 | 3;
  setup?: (m: Machine) => void;
  goals: Goal[];
  /** What to take away. */
  after: string;
}

const typed = (re: RegExp) => (_: Machine, t: string[]) => t.some((x) => re.test(x));
const at = (m: Machine, ...path: string[]) => nodeAt(m, path);
const has = (m: Machine, ...path: string[]) => at(m, ...path) !== undefined;
const folder = (m: Machine, ...path: string[]) => {
  const n = at(m, ...path);
  return n?.kind === 'dir' ? n : dir();
};

export const MISSIONS: Mission[] = [
  {
    id: 'walk',
    title: 'Look around',
    level: 1,
    story: 'Your first time in here. Nothing can break, and if it does, one button puts it all back. Mags hid a note for you somewhere in your documents.',
    goals: [
      { text: 'List what is in the folder you are in', done: typed(/^(dir|ls|get-childitem)\b/i), hint: 'dir' },
      { text: 'Go into Documents', done: (m, t) => m.cwd.map((x) => x.toLowerCase()).includes('documents') || t.some((x) => /^cd\s+.*documents/i.test(x)), hint: 'cd Documents' },
      { text: 'Read the note from Mags', done: typed(/^(type|more|cat|get-content)\s.*from-mags/i), hint: 'It is in the folder Letters. cd Letters, and then type from-mags.txt' },
      { text: 'Where is the spare key?', answer: ['gerald', 'under gerald', 'the key is under gerald', 'under the printer', 'printer'], hint: 'It is in the note. You have met him.' },
    ],
    after: 'dir to look, cd to walk, type to read. With these three you can find your way around on any Windows PC in the world, even through a slow line.',
  },
  {
    id: 'tidy',
    title: 'Tidy up',
    level: 1,
    story: 'Reports are lying around everywhere. Put them where they belong before the auditor comes.',
    setup: (m) => {
      const d = folder(m, 'Users', 'you');
      d.items['report-oct.txt'] = file('October: 412 tickets\n');
      d.items['report-nov.txt'] = file('November: 388 tickets\n');
      d.items['report-dec.txt'] = file('December: still counting\n');
      d.items['old-draft.txt'] = file('nobody needs this\n');
    },
    goals: [
      { text: 'Make a folder called Reports', done: (m) => at(m, 'Users', 'you', 'Reports')?.kind === 'dir', hint: 'mkdir Reports' },
      { text: 'Move all three reports into it, in one go if you can', done: (m) => ['oct', 'nov', 'dec'].every((x) => has(m, 'Users', 'you', 'Reports', `report-${x}.txt`) && !has(m, 'Users', 'you', `report-${x}.txt`)), hint: 'The star stands for anything: move report-*.txt Reports' },
      { text: 'Delete old-draft.txt', done: (m) => !has(m, 'Users', 'you', 'old-draft.txt'), hint: 'del old-draft.txt' },
    ],
    after: 'The star is called a wildcard. It is wonderful with move and dangerous with del, because there is no recycle bin in here. Look with dir report-* first, and then delete.',
  },
  {
    id: 'whoami',
    title: 'Who and where am I?',
    level: 1,
    story: 'You are connected to a PC far away, and before you change anything, you want to be sure that it is the right one.',
    goals: [
      { text: 'Show the name of this PC', done: typed(/^(hostname|systeminfo|get-computerinfo|set\b)/i), hint: 'hostname' },
      { text: 'Show who you are signed in as', done: typed(/^whoami/i), hint: 'whoami, in one word' },
      { text: 'When was it started? Look at the system information', done: typed(/^systeminfo/i), hint: 'systeminfo, and look for System Boot Time' },
      { text: 'Which domain is it in?', answer: ['mostlyfreight.example', 'mostlyfreight'], hint: 'It is in the output of systeminfo, in the line Domain.' },
    ],
    after: 'hostname first, always. It takes one second, and it is the difference between restarting the right PC and restarting the one of the CEO.',
  },
  {
    id: 'address',
    title: 'What is my address?',
    level: 1,
    story: 'The network team asks four questions about this PC before they do anything. Have the answers ready.',
    goals: [
      { text: 'Show all network settings', done: typed(/^(ipconfig\s+\/all|get-netipconfiguration)/i), hint: 'ipconfig /all' },
      { text: 'What is the IPv4 address?', answer: ['10.20.3.57'], hint: 'The line IPv4 Address.' },
      { text: 'What is the default gateway?', answer: ['10.20.3.1'], hint: 'The line Default Gateway. It often ends in .1' },
      { text: 'What is the first DNS server?', answer: ['10.20.0.10'], hint: 'The line DNS Servers. The first number.' },
    ],
    after: 'Address, gateway, DNS. If a ticket has these three in it, the network team will like you for the rest of your life.',
  },
  {
    id: 'halves',
    title: 'Cut it in half',
    level: 1,
    story: 'Jaz: "The internet is gone!" The PC has an address. Find out where the wall is, and start in the middle.',
    setup: (m) => void (m.cut = 2),
    goals: [
      { text: 'Ping the gateway, 10.20.3.1', done: typed(/^(ping|test-netconnection|tnc)\s+10\.20\.3\.1\b/i), hint: 'ping 10.20.3.1' },
      { text: 'Ping something on the internet by number, 8.8.8.8', done: typed(/^(ping|test-netconnection|tnc)\s+8\.8\.8\.8/i), hint: 'ping 8.8.8.8' },
      { text: 'Show the way to 8.8.8.8, router by router', done: typed(/^tracert\s+8\.8\.8\.8/i), hint: 'tracert 8.8.8.8' },
      { text: 'Which address is the last one that still answers?', answer: ['10.20.0.1'], hint: 'Look at the last line in tracert that has times in it.' },
    ],
    after: 'Gateway fine, internet not, and it ends at 10.20.0.1, the edge of the company. Nothing on this PC will fix that. A ticket with these lines goes straight to the network team.',
  },
  {
    id: 'lonely',
    title: 'The lonely address',
    level: 1,
    story: 'Somebody restarted the DHCP server this morning, exactly when this PC asked for an address. It has been lonely ever since.',
    setup: (m) => void Object.assign(m.nic, { ip: '169.254.88.12', mask: '255.255.0.0', gw: null, apipa: true }),
    goals: [
      { text: 'Look at the address', done: typed(/^(ipconfig|get-netip)/i), hint: 'ipconfig' },
      { text: 'Give it back and ask for a new one', done: (m) => !!m.nic.ip && !m.nic.apipa, hint: 'ipconfig /release, and then ipconfig /renew' },
      { text: 'Prove that it works: ping the gateway', done: (m, t) => !!m.nic.gw && t.some((x) => /^(ping|test-netconnection|tnc)\s+10\.20\.3\.1\b/i.test(x)), hint: 'ping 10.20.3.1' },
    ],
    after: '169.254 means: I asked and nobody answered. One PC: release and renew. A whole floor: call somebody, and do not do this forty times.',
  },
  {
    id: 'phonebook',
    title: 'The old phone book',
    level: 2,
    story: 'files01 moved to a new address during the night. Everybody can reach it, only this PC cannot.',
    setup: (m) => {
      m.cache.files01 = '10.20.0.99';
      m.silent['10.20.0.99'] = 'down';
    },
    goals: [
      { text: 'Ping files01 and look at the number in brackets', done: typed(/^(ping|test-netconnection|tnc)\s+files01/i), hint: 'ping files01' },
      { text: 'Ask DNS directly what the right number is', done: typed(/^(nslookup|resolve-dnsname)\s+files01/i), hint: 'nslookup files01' },
      { text: 'Make this PC forget the old one', done: (m) => m.cache.files01 !== '10.20.0.99', hint: 'ipconfig /flushdns' },
      { text: 'Test again', done: (m, t) => m.cache.files01 === '10.20.0.30' && /files01/i.test(t.at(-1) ?? ''), hint: 'ping files01 once more' },
    ],
    after: 'ping uses the memory of the PC, nslookup asks the server. If the two disagree, the memory is old. That comparison is the whole trick.',
  },
  {
    id: 'hosts',
    title: 'Somebody was here before you',
    level: 3,
    story: 'hub opens on every PC except this one. You have flushed the DNS cache twice. Something in here is stronger than DNS.',
    setup: (m) => {
      const etc = folder(m, 'Windows', 'System32', 'drivers', 'etc');
      etc.items.hosts = file('# Names in here win against every DNS server.\n127.0.0.1  localhost\n10.20.9.9  hub   # test for Dennis, remove on Friday\n');
      m.silent['10.20.9.9'] = 'down';
    },
    goals: [
      { text: 'Compare: which number does ping use, and which one does nslookup give?', done: (_, t) => t.some((x) => /^ping\s+hub/i.test(x)) && t.some((x) => /^(nslookup|resolve-dnsname)\s+hub/i.test(x)), hint: 'ping hub, and then nslookup hub' },
      { text: 'Look into the hosts file', done: typed(/(type|more|cat|get-content|findstr)\s.*etc\\hosts/i), hint: 'type C:\\Windows\\System32\\drivers\\etc\\hosts' },
      { text: 'Put the file out of the way: rename it to hosts.old', done: (m) => !has(m, 'Windows', 'System32', 'drivers', 'etc', 'hosts') && has(m, 'Windows', 'System32', 'drivers', 'etc', 'hosts.old'), hint: 'ren C:\\Windows\\System32\\drivers\\etc\\hosts hosts.old' },
      { text: 'Test hub again', done: (m, t) => !has(m, 'Windows', 'System32', 'drivers', 'etc', 'hosts') && /hub/i.test(t.at(-1) ?? '') && /^(ping|tnc|test-net)/i.test(t.at(-1) ?? ''), hint: 'ping hub' },
    ],
    after: 'The hosts file wins against DNS. Developers use it for tests and forget it. Malware uses it too. And you renamed it instead of deleting it, so there is a way back.',
  },
  {
    id: 'hog',
    title: 'The hungry one',
    level: 1,
    story: 'The fan is screaming, the PC crawls. Something in here eats everything.',
    setup: (m) => void m.procs.push({ name: 'updatehelper.exe', pid: 9044, mem: 6_140_112, cpu: 4120, hangs: true }),
    goals: [
      { text: 'List the running processes', done: typed(/^(tasklist|get-process|ps\b|gps)/i), hint: 'tasklist' },
      { text: 'Which one uses the most memory?', answer: ['updatehelper.exe', 'updatehelper'], hint: 'Look at the last column. One number has a digit more than the others.' },
      { text: 'End it. Ask nicely first, and then with force', done: (m) => !m.procs.some((p) => p.name === 'updatehelper.exe'), hint: 'taskkill /im updatehelper.exe /f' },
    ],
    after: 'On a real PC there is a step in between: find out what it is. Where is the file, who made it? An update that is still working should not be shot.',
  },
  {
    id: 'queue',
    title: 'The queue that would not die',
    level: 2,
    story: 'Nobody can print. Job number one is broken, and it cannot be deleted from the window. You know what to do. Service off, files away, service on.',
    setup: (m) => {
      const q = folder(m, 'Windows', 'System32', 'spool', 'PRINTERS');
      for (const x of ['00012.SHD', '00012.SPL', '00013.SHD', '00013.SPL']) q.items[x] = { ...file('...', x.endsWith('SPL') ? 48_211_003 : 4_212), held: 'Spooler' };
    },
    goals: [
      { text: 'Stop the print spooler', done: (m, t) => !m.services.Spooler!.running || t.some((x) => /(net|sc)\s+stop\s+"?(spooler|print spooler)|stop-service\s+.*spooler/i.test(x)), hint: 'net stop spooler' },
      { text: 'Empty the folder C:\\Windows\\System32\\spool\\PRINTERS', done: (m) => Object.keys(folder(m, 'Windows', 'System32', 'spool', 'PRINTERS').items).length === 0, hint: 'del C:\\Windows\\System32\\spool\\PRINTERS\\*' },
      { text: 'Start the spooler again', done: (m) => m.services.Spooler!.running && Object.keys(folder(m, 'Windows', 'System32', 'spool', 'PRINTERS').items).length === 0, hint: 'net start spooler' },
    ],
    after: 'The most famous three lines in support. If you forget the last one, all printers seem to be gone, and the phone rings again.',
  },
  {
    id: 'full',
    title: 'No space left',
    level: 2,
    story: 'Windows Update fails, the disk is full. Somewhere in here is a log file that nobody ever looked at.',
    setup: (m) => {
      m.free = 1_204_224;
      const t = folder(m, 'Windows', 'Temp');
      t.items['trace-debug.log'] = file('(ninety gigabytes of nothing)', 96_636_764_160, '14/12/2026  03:12');
      t.items['small.tmp'] = file('x', 812);
    },
    goals: [
      { text: 'How much is free? Look at the last line of dir', done: typed(/^(dir|get-volume|get-psdrive)/i), hint: 'dir, and look at "bytes free"' },
      { text: 'Look through C:\\Windows with all folders below it', done: typed(/^(dir\s+(.*windows.*\/s|\/s.*windows)|get-childitem\s.*windows.*-rec)/i), hint: 'dir C:\\Windows /s' },
      { text: 'What is the big file called?', answer: ['trace-debug.log', 'trace-debug'], hint: 'It is in C:\\Windows\\Temp, and it has eleven digits.' },
      { text: 'Delete it', done: (m) => !has(m, 'Windows', 'Temp', 'trace-debug.log'), hint: 'del C:\\Windows\\Temp\\trace-debug.log' },
    ],
    after: 'Space is back. But a log of ninety gigabytes did not write itself: some program runs in debug mode, and next month it is full again. Find out which one, or you have only found a workaround.',
  },
  {
    id: 'repair',
    title: 'Repair Windows',
    level: 2,
    story: 'The Start menu does not open, two apps crash. Windows itself has holes. The order matters, you remember.',
    setup: (m) => void (m.damage = 'store'),
    goals: [
      { text: 'Fill the storeroom with clean parts first', done: (m) => m.damage !== 'store', hint: 'DISM /Online /Cleanup-Image /RestoreHealth' },
      { text: 'Now repair the system files', done: (m) => m.damage === 'none', hint: 'sfc /scannow' },
      { text: 'Restart, so that everything uses the new files', done: (m) => m.restarted, hint: 'shutdown /r /t 0' },
    ],
    after: 'If you run sfc first, it says "unable to fix some of them". That is not the end, that is the sign that the storeroom is damaged too.',
  },
  {
    id: 'policy',
    title: 'The rule that did not arrive',
    level: 1,
    story: 'Since this morning, a policy should connect the new printer on 3F. On this PC, nothing has happened.',
    setup: (m) => void (m.policies.waiting = ['Printers 3F']),
    goals: [
      { text: 'Which policies does this PC have?', done: typed(/^gpresult\s+\/r/i), hint: 'gpresult /r' },
      { text: 'Get the new ones right now', done: typed(/^gpupdate/i), hint: 'gpupdate /force' },
      { text: 'Check if "Printers 3F" is there now', done: (m, t) => m.policies.have.includes('Printers 3F') && /^gpresult/i.test(t.at(-1) ?? ''), hint: 'gpresult /r once more' },
    ],
    after: 'If it is still not in the list after gpupdate, the PC is in the wrong OU or the policy does not apply to it. That is one for the person who made it, and you can tell them exactly what you saw.',
  },
  {
    id: 'drive',
    title: 'Where is my F drive?',
    level: 2,
    story: 'Jaz: "My F drive is gone, the one with the sales files!" It is the folder \\\\files01\\sales.',
    goals: [
      { text: 'Which network drives are there right now?', done: typed(/^net\s+use\s*$/i), hint: 'net use' },
      { text: 'Is files01 alive?', done: typed(/^(ping|tnc|test-netconnection)\s+files01/i), hint: 'ping files01' },
      { text: 'Connect \\\\files01\\sales as F:', done: (m) => /files01\\sales/i.test(m.drives.F ?? ''), hint: 'net use F: \\\\files01\\sales' },
    ],
    after: 'In a company, a policy or a script does that at sign-in. So if it is missing every morning, do not map it every morning. Find out why the script does not run.',
  },
  {
    id: 'admins',
    title: 'Too many kings',
    level: 2,
    story: 'Security asks: who is an administrator on this PC? The answer should be: Administrator, the domain admins and the help desk.',
    setup: (m) => void m.admins.push('MOSTLY\\tpark'),
    goals: [
      { text: 'List the members of the local administrators', done: typed(/^net\s+localgroup\s+administrators/i), hint: 'net localgroup administrators' },
      { text: 'Who does not belong there?', answer: ['tpark', 'mostly\\tpark', 'theo', 'theo park'], hint: 'One of them is a designer on the fourth floor.' },
      { text: 'Take him out', done: (m) => !m.admins.some((a) => /tpark/i.test(a)), hint: 'net localgroup administrators tpark /delete' },
    ],
    after: 'He is not in trouble. Somebody gave him rights "for five minutes", three years ago. Ask him what he needs them for, or he will be back tomorrow.',
  },
  {
    id: 'listen',
    title: 'Who is behind that door?',
    level: 3,
    story: 'A new program says: "Port 8080 is already in use." By whom?',
    goals: [
      { text: 'Show all connections, with process numbers', done: typed(/^netstat\s+-?\/?a?n?o/i), hint: 'netstat -ano' },
      { text: 'Which PID is listening on port 8080?', answer: ['6120'], hint: 'The last column in the line with :8080' },
      { text: 'Which program is that?', answer: ['tracker.exe', 'tracker'], hint: 'tasklist, and look for the number' },
    ],
    after: 'netstat gives you the number, tasklist gives you the name. Works the same way when something talks to the internet that should not.',
  },
  {
    id: 'log',
    title: 'Log detective',
    level: 2,
    story: 'The label printer in the warehouse is silent. The app writes a log, C:\\Logs\\app.log. Do not read all of it.',
    goals: [
      { text: 'Show only the lines with ERROR', done: typed(/(findstr|find|select-string|sls)\s.*error/i), hint: 'findstr ERROR C:\\Logs\\app.log' },
      { text: 'At what time was the first error? (hh:mm)', answer: ['08:41', '8:41', '08:41:09'], hint: 'The beginning of the first line.' },
      { text: 'Which queue is it looking for?', answer: ['labels', '"labels"'], hint: 'It is in quotation marks.' },
      { text: 'Save the errors to C:\\Temp\\errors.txt, for the ticket', done: (m) => { const f = at(m, 'Temp', 'errors.txt'); return f?.kind === 'file' && /ERROR/.test(f.text) && !/INFO/.test(f.text); }, hint: 'The arrow sends output to a file: findstr ERROR C:\\Logs\\app.log > C:\\Temp\\errors.txt' },
    ],
    after: 'Ten thousand lines, two of them matter. Filter, note the time, attach only what counts. Somebody renamed that queue at 08:41, and now you can ask who.',
  },
  {
    id: 'knock',
    title: 'Knock, knock',
    level: 2,
    story: 'The web page on hub opens, Remote Desktop to hub does not. The network team says: "The server is up." Show them more than that.',
    goals: [
      { text: 'Change to PowerShell', done: (m, t) => m.ps || t.some((x) => /^(powershell|pwsh)/i.test(x)), hint: 'powershell' },
      { text: 'Test port 443 on hub', done: typed(/^(test-netconnection|tnc)\s+.*hub.*443/i), hint: 'Test-NetConnection hub -Port 443' },
      { text: 'Test port 3389 on hub', done: typed(/^(test-netconnection|tnc)\s+.*hub.*3389/i), hint: 'Test-NetConnection hub -Port 3389' },
      { text: 'Which of the two is closed?', answer: ['3389', 'port 3389', 'rdp'], hint: 'TcpTestSucceeded : False' },
    ],
    after: 'The server lives, the web door is open, the RDP door is closed: service off, or a firewall. With these two results the discussion is over before it starts.',
  },
  {
    id: 'psfirst',
    title: 'Hello, PowerShell',
    level: 1,
    story: 'Get to know the other shell. Verb, dash, noun.',
    setup: (m) => void (m.ps = true),
    goals: [
      { text: 'List all services', done: typed(/^(get-service|gsv)\s*($|\|)/i), hint: 'Get-Service' },
      { text: 'Look at the print spooler only', done: typed(/^(get-service|gsv)\s+(-name\s+)?spooler/i), hint: 'Get-Service Spooler' },
      { text: 'Which commands have something to do with services? Ask for them', done: typed(/^(get-command|gcm)\s.*service/i), hint: 'Get-Command *Service*' },
      { text: 'Restart the spooler', done: typed(/^restart-service\s+(-name\s+)?spooler/i), hint: 'Restart-Service Spooler' },
    ],
    after: 'You did not learn four commands. You learned how they are built, so you can guess the next forty.',
  },
  {
    id: 'pipe',
    title: 'Three tools, one line',
    level: 2,
    story: 'Which three programs have used the most processor time? Let PowerShell do the sorting.',
    setup: (m) => void (m.ps = true),
    goals: [
      { text: 'Show all processes', done: typed(/^(get-process|gps|ps)\b/i), hint: 'Get-Process' },
      { text: 'Sort them by CPU, highest first', done: typed(/\|\s*(sort-object|sort)\s+(-property\s+)?cpu\s+-desc/i), hint: 'Get-Process | Sort-Object CPU -Descending' },
      { text: 'And only the first three', done: typed(/\|\s*(sort-object|sort).*\|\s*(select-object|select)\s+.*-first\s+3/i), hint: 'Get-Process | Sort-Object CPU -Descending | Select-Object -First 3' },
      { text: 'Who is number one?', answer: ['msedge', 'msedge.exe', 'edge'], hint: 'The first line. It is a browser, of course.' },
    ],
    after: 'Get, sort, select. Replace the first word, and the same line finds the biggest files, the oldest accounts or the fullest disks.',
  },
  {
    id: 'stopped',
    title: 'Who is asleep?',
    level: 2,
    story: 'After last night, a few services did not come back. Find them, and wake up the right one.',
    setup: (m) => {
      m.ps = true;
      m.services.Tracker!.running = false;
      m.services.WSearch!.running = false;
    },
    goals: [
      { text: 'Show only services that are stopped', done: typed(/(get-service|gsv).*\|\s*(where-object|where|\?).*stopped/i), hint: 'Get-Service | Where-Object Status -eq Stopped' },
      { text: 'Start the one that the warehouse needs, Tracker', done: (m) => m.services.Tracker!.running, hint: 'Start-Service Tracker' },
      { text: 'How many are still stopped?', answer: ['2', 'two'], hint: 'Run the filter again and count, or add | Measure-Object' },
    ],
    after: 'Not everything that is stopped is broken. Windows Update sleeps most of the day. You start what somebody misses, not everything you find.',
  },
  {
    id: 'pslocked',
    title: 'Monday morning',
    level: 2,
    story: 'An old server hammered wrong passwords all night. Now several people are locked out, and you have one hand on the phone.',
    setup: (m) => {
      m.ps = true;
      for (const x of ['rcruz', 'bsantos', 'fvillanueva']) m.accounts[x]!.locked = true;
    },
    goals: [
      { text: 'Find everybody who is locked out', done: typed(/^search-adaccount\s+-lock/i), hint: 'Search-ADAccount -LockedOut' },
      { text: 'Unlock Fe first, she is the one on the phone', done: (m) => !m.accounts.fvillanueva!.locked, hint: 'Unlock-ADAccount fvillanueva' },
      { text: 'Now all the others, in one line', done: (m) => !Object.values(m.accounts).some((a) => a.locked), hint: 'Search-ADAccount -LockedOut | Unlock-ADAccount' },
      { text: 'Prove that nobody is left', done: (m, t) => !Object.values(m.accounts).some((a) => a.locked) && /^search-adaccount/i.test(t.at(-1) ?? ''), hint: 'Search-ADAccount -LockedOut once more. No output is good news.' },
    ],
    after: 'You may do that because you know why they were locked: one server, not forty forgotten passwords. Find that server today, or you will be typing this line again tomorrow.',
  },
  {
    id: 'leaver',
    title: 'The one who left',
    level: 3,
    story: 'Greg left in June. HR asks if his account is really closed, and if he can still get to anything.',
    setup: (m) => void (m.ps = true),
    goals: [
      { text: 'Look at his account, gsteel', done: typed(/^get-aduser\s+(-identity\s+)?gsteel/i), hint: 'Get-ADUser gsteel' },
      { text: 'Is it enabled? (yes or no)', answer: ['no', 'false', 'n', 'disabled'], hint: 'Enabled : False' },
      { text: 'Who is in the group Sales-RW?', done: typed(/^get-adgroupmember\s+(-identity\s+)?"?sales-rw/i), hint: 'Get-ADGroupMember Sales-RW' },
      { text: 'Take him out of it', done: (m) => !m.accounts.gsteel!.groups.includes('Sales-RW'), hint: 'Remove-ADGroupMember Sales-RW -Members gsteel' },
    ],
    after: 'A disabled account cannot sign in. But if somebody switches it on again by mistake, all his old rights would be back. So groups go, too.',
  },
  {
    id: 'whatif',
    title: 'What if?',
    level: 2,
    story: 'C:\\Temp is full of old logs. One of the files in there is important. PowerShell can tell you what it would do before it does it.',
    setup: (m) => {
      m.ps = true;
      const t = folder(m, 'Temp');
      for (const x of ['install-01.log', 'install-02.log', 'install-03.log']) t.items[x] = file('done\n', 91_220);
      t.items['licence-key.txt'] = file('MF-4411-GERALD\n');
    },
    goals: [
      { text: 'Look at what is in C:\\Temp', done: typed(/^(get-childitem|dir|ls|gci)\s+.*temp/i), hint: 'Get-ChildItem C:\\Temp' },
      { text: 'Ask what would happen if you removed all .log files', done: typed(/^(remove-item|del|rm)\s+.*\*?\.log.*-whatif/i), hint: 'Remove-Item C:\\Temp\\*.log -WhatIf' },
      { text: 'Now do it, and keep licence-key.txt', done: (m) => !Object.keys(folder(m, 'Temp').items).some((k) => k.endsWith('.log')) && has(m, 'Temp', 'licence-key.txt'), hint: 'Remove-Item C:\\Temp\\*.log' },
    ],
    after: '-WhatIf costs two seconds. The people who do not use it have the best stories, and the worst weekends.',
  },
];

export const missionById = (id: string | null): Mission | undefined => MISSIONS.find((m) => m.id === id);
export function startMission(id: string): Machine {
  const m = newMachine();
  missionById(id)?.setup?.(m);
  return m;
}
/** Case, spaces and a full stop do not make an answer wrong. */
export const sameAnswer = (goal: Goal, text: string) => {
  const clean = (x: string) => x.trim().toLowerCase().replace(/[.!]$/, '').replace(/\s+/g, ' ');
  return !!goal.answer?.some((a) => clean(a) === clean(text));
};
