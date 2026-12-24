import { type Machine, file, lookup, newMachine, nodeAt } from './machine';

/** Something is broken, and all you get is what the caller says. */
export interface Fault {
  id: string;
  who: string;
  says: string;
  setup: (m: Machine) => void;
  fixed: (m: Machine) => boolean;
  /** From "where to look" to "what to type". */
  hints: string[];
  after: string;
}

const items = (m: Machine, ...path: string[]) => {
  const d = nodeAt(m, path);
  return d?.kind === 'dir' ? d.items : {};
};
const QUEUE = ['Windows', 'System32', 'spool', 'PRINTERS'];

export const FAULTS: Fault[] = [
  {
    id: 'spooler',
    who: 'Fe',
    says: 'I press print, and nothing comes out. Now all my printers are gone from the list, too.',
    setup: (m) => void (m.services.Spooler!.running = false),
    fixed: (m) => m.services.Spooler!.running,
    hints: ['Every printer at once? Then it is not the printer. What does all the printing on a PC?', 'Look at the service: sc query spooler', 'net start spooler'],
    after: 'The print spooler was not running. Without it, Windows does not even show printers.',
  },
  {
    id: 'address',
    who: 'Jaz',
    says: 'Nothing works since the coffee break. No mail, no web, no shared drive.',
    setup: (m) => void Object.assign(m.nic, { ip: '169.254.88.12', mask: '255.255.0.0', gw: null, apipa: true }),
    fixed: (m) => !m.nic.apipa && !!m.nic.ip && !!m.nic.gw,
    hints: ['No network at all. What is the first thing you look at?', 'ipconfig. What does an address with 169.254 mean?', 'ipconfig /renew'],
    after: 'The PC had given itself an address with 169.254, because DHCP did not answer when it asked. A new try was enough.',
  },
  {
    id: 'oldname',
    who: 'Cora',
    says: 'The finance folder on files01 does not open. My colleague next to me is in there right now.',
    setup: (m) => {
      m.cache.files01 = '10.20.0.99';
      m.silent['10.20.0.99'] = 'down';
    },
    fixed: (m) => m.cache.files01 !== '10.20.0.99',
    hints: ['One name, and only on this PC. Compare what this PC thinks with what DNS says.', 'ping files01, and then nslookup files01', 'ipconfig /flushdns'],
    after: 'This PC still had the old address of files01 in its memory. The DNS server knew the new one all the time.',
  },
  {
    id: 'hostsfile',
    who: 'Theo',
    says: 'hub does not open. Only for me. I did some testing for the new website last week, but I put everything back. I think.',
    setup: (m) => {
      const etc = items(m, 'Windows', 'System32', 'drivers', 'etc');
      etc.hosts = file('# Names in here win against every DNS server.\n127.0.0.1  localhost\n10.20.9.9  hub   # just for today!\n');
      m.silent['10.20.9.9'] = 'down';
    },
    fixed: (m) => lookup(m, 'hub') === '10.20.0.40',
    hints: ['He said it himself: he tested something. What beats DNS on a single PC?', 'Look into C:\\Windows\\System32\\drivers\\etc\\hosts', 'Rename that file: ren C:\\Windows\\System32\\drivers\\etc\\hosts hosts.old'],
    after: '"I put everything back" means: I put back what I remember. His entry was still in the hosts file.',
  },
  {
    id: 'stuck',
    who: 'Fe',
    says: 'There is a document in the queue, it says "deleting" since yesterday. Everything behind it waits.',
    setup: (m) => {
      const q = items(m, ...QUEUE);
      for (const x of ['00031.SHD', '00031.SPL']) q[x] = { ...file('...', 61_002_118), held: 'Spooler' };
    },
    fixed: (m) => m.services.Spooler!.running && Object.keys(items(m, ...QUEUE)).length === 0,
    hints: ['The spooler holds on to the file. It has to let go first.', 'Three steps: service off, folder empty, service on.', 'net stop spooler, then del C:\\Windows\\System32\\spool\\PRINTERS\\*, then net start spooler'],
    after: 'Service off, files away, service on. And in the ticket: the name of the document, in case it does it again.',
  },
  {
    id: 'hot',
    who: 'Marco',
    says: 'My laptop sounds like a plane, and it takes a minute to open an email.',
    setup: (m) => void m.procs.push({ name: 'freecoupons.exe', pid: 7331, mem: 5_812_040, cpu: 9120, hangs: true }),
    fixed: (m) => !m.procs.some((p) => p.name === 'freecoupons.exe'),
    hints: ['Hot, loud and slow: something is working very hard.', 'tasklist, and look at the last column', 'taskkill /im freecoupons.exe /f'],
    after: 'freecoupons.exe. Nobody installs that for work. Ending it is the first aid, and then security has to see this laptop.',
  },
  {
    id: 'nospace',
    who: 'Dennis',
    says: 'Windows tells me there is no space left. I only have three documents on this thing!',
    setup: (m) => {
      m.free = 402_112;
      items(m, 'Users', 'you', 'Downloads')['offsite-video-RAW.mov'] = file('(three hours of people in canoes)', 118_111_600_640, '18/12/2026  19:20');
    },
    fixed: (m) => !Object.keys(items(m, 'Users', 'you', 'Downloads')).some((k) => k.startsWith('offsite')),
    hints: ['Somewhere is something big. Which command shows files with everything below?', 'dir C:\\Users\\you /s, and look for a very long number', 'del C:\\Users\\you\\Downloads\\offsite-video-RAW.mov, but only after asking him. He says yes.'],
    after: 'Three documents, and 110 gigabytes of canoe trip in Downloads. In real life you ask before you delete, and offer a place on the server.',
  },
  {
    id: 'holes',
    who: 'Bea',
    says: 'The Start menu does not open any more, and the calculator crashes. Since the battery died during an update.',
    setup: (m) => void (m.damage = 'store'),
    fixed: (m) => m.damage === 'none',
    hints: ['An interrupted update leaves holes in Windows. There are two tools for that.', 'First the storeroom, and then the files.', 'DISM /Online /Cleanup-Image /RestoreHealth, and then sfc /scannow'],
    after: 'DISM filled the storeroom, sfc repaired Windows from it. In the other order, sfc has nothing to repair with.',
  },
  {
    id: 'lockedout',
    who: 'Ramon',
    says: 'It says my account is locked. I typed my password maybe twice wrong. Or six times.',
    setup: (m) => void (m.accounts.rcruz!.locked = true),
    fixed: (m) => !m.accounts.rcruz!.locked,
    hints: ['Look at his account first. His user name is rcruz.', 'Type powershell, and then Get-ADUser rcruz', 'Unlock-ADAccount rcruz'],
    after: 'Unlocked. If it is locked again in ten minutes, it is not his fingers. Then an old password sits in his phone.',
  },
  {
    id: 'sales',
    who: 'Jaz',
    says: 'My F drive is gone. Where is my F drive? All sales files are in there!',
    setup: () => undefined,
    fixed: (m) => /files01\\sales/i.test(m.drives.F ?? ''),
    hints: ['Look at what is connected right now: net use', 'The files are fine, they live on \\\\files01\\sales. Only the letter is missing.', 'net use F: \\\\files01\\sales'],
    after: 'The files never went anywhere. A drive letter is only a shortcut to a folder on a server.',
  },
  {
    id: 'find',
    who: 'Priya',
    says: 'When I search for a file on my PC, it finds nothing at all. Not even files that I can see.',
    setup: (m) => void (m.services.WSearch!.running = false),
    fixed: (m) => m.services.WSearch!.running,
    hints: ['Something in the background keeps the index. Is it running?', 'In PowerShell: Get-Service | Where-Object Status -eq Stopped', 'Start-Service WSearch'],
    after: 'Windows Search is a service like any other. Two stopped services were in the list, and only one of them mattered here.',
  },
  {
    id: 'rule',
    who: 'Hana',
    says: 'Everybody on my floor got the new printer this morning, only I did not.',
    setup: (m) => void (m.policies.waiting = ['Printers 3F']),
    fixed: (m) => m.policies.have.includes('Printers 3F'),
    hints: ['New printers come with a company rule. Has it arrived on this PC?', 'gpresult /r shows what is there. "Printers 3F" is missing.', 'gpupdate /force'],
    after: 'The rule was waiting. PCs only ask for new ones every hour and a half or so, and hers had not asked yet.',
  },
];

export const faultById = (id: string) => FAULTS.find((f) => f.id === id);
export function startFault(id: string): Machine {
  const m = newMachine();
  faultById(id)?.setup(m);
  return m;
}
