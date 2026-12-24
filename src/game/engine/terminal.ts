import { DOMAIN, NETBIOS, PEOPLE } from '../content/people';
import { DC1, DC2, FILES, GERALD, HUB, PRINT, VPN_GW, lease } from './world';
import type { Nic, World } from './types';

/**
 * A small Windows command prompt. Output is generated from the machine state,
 * so `ipconfig` after `ipconfig /renew` shows whatever actually changed.
 */
export interface CmdResult {
  /** Normalised form used for handlers and stats, e.g. "ipconfig /renew". */
  key: string;
  out: string[];
  cost: number;
}

const HOSTS: Record<string, string> = {
  [`hub.${DOMAIN}`]: HUB,
  hub: HUB,
  [`files01.${DOMAIN}`]: FILES,
  files01: FILES,
  [`print01.${DOMAIN}`]: PRINT,
  print01: PRINT,
  [`dc01.${DOMAIN}`]: DC1,
  dc01: DC1,
  gerald: GERALD,
  'mf-prn-03': GERALD,
};
const PUBLIC: Record<string, string> = {
  'example.com': '192.0.2.80',
  'www.example.com': '192.0.2.80',
  [`vpn.${DOMAIN}`]: VPN_GW,
};
const REVERSE: Record<string, string> = { [DC1]: `dc01.${DOMAIN}`, [DC2]: `dc02.${DOMAIN}`, '8.8.8.8': 'dns.google', '8.8.4.4': 'dns.google' };

/** Somebody will type `ping constructor`. */
const own = (table: Record<string, string>, key: string) => (Object.hasOwn(table, key) ? table[key]! : null);

const isIp = (x: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(x);
const internal = (ip: string) => ip.startsWith('10.20.');

const answers = (dns: string) => dns === DC1 || dns === DC2 || own(REVERSE, dns) !== null || dns.startsWith('172.');

export function resolveName(name: string, dns: string[]): string | null {
  const key = name.toLowerCase().replace(/\.$/, '');
  // A home router or a retired server answers nothing at all.
  if (!dns.some(answers)) return null;
  return (dns.includes(DC1) ? own(HOSTS, key) : null) ?? own(PUBLIC, key);
}

type Reach = 'ok' | 'timeout' | 'failure';

export function reach(ip: string, nic: Nic, w: World): Reach {
  if (!nic.link || !nic.ip || nic.apipa) return 'failure';
  if (w.flags.storm) return 'timeout';
  if (ip === nic.gw) return 'ok';
  // A home router with nothing behind it: only the router itself answers.
  if (nic.ip.startsWith('192.168.')) return 'timeout';
  if (internal(ip) && !nic.ip.startsWith('10.20.')) return 'timeout';
  if (w.flags.captive) return 'timeout';
  return 'ok';
}

const ttl = (ip: string) => (internal(ip) ? 127 : 116);
const ms = (ip: string) => (internal(ip) ? 1 : 9);

/** `IPv4 Address. . . . . : 10.20.1.57`, with leaders short enough for a phone. */
function field(label: string, value = ''): string {
  const dots = label.length % 2 ? '. ' : ' . ';
  let text = label.length < 25 ? label + dots.trimEnd() : label;
  while (text.length < 25) text += ' .';
  return ` ${text} :${value ? ` ${value}` : ''}`;
}

function adapter(nic: Nic, all: boolean): string[] {
  const title = nic.name === 'Wi-Fi' ? 'Wireless LAN adapter Wi-Fi:' : 'Ethernet adapter Ethernet:';
  if (!nic.link) return [title, '', field('Media State', 'Media disconnected'), field('Connection-specific DNS Suffix')];
  const corp = nic.ip?.startsWith('10.20.') && !nic.apipa;
  const out = [title, '', field('Connection-specific DNS Suffix', corp ? DOMAIN : '')];
  if (all) {
    out.push(field('Description', nic.desc), field('Physical Address', nic.mac), field('DHCP Enabled', 'Yes'), field('Autoconfiguration Enabled', 'Yes'));
  }
  if (nic.ip) out.push(field(nic.apipa ? 'Autoconfiguration IPv4 Address' : 'IPv4 Address', nic.ip), field('Subnet Mask', nic.mask));
  out.push(field('Default Gateway', nic.gw ?? ''));
  if (all && !nic.apipa && nic.ip) {
    if (nic.dhcpServer) out.push(field('DHCP Server', nic.dhcpServer));
    nic.dns.forEach((dns, i) => out.push(i === 0 ? field('DNS Servers', dns) : `${' '.repeat(29)}${dns}`));
  }
  return out;
}

function ipconfig(w: World, flag: string): CmdResult {
  const nic = w.dev.nic;
  const head = ['Windows IP Configuration', ''];
  if (flag === '/flushdns') {
    return { key: 'ipconfig /flushdns', cost: 1, out: [...head, 'Successfully flushed the DNS Resolver Cache.'] };
  }
  if (flag === '/release') {
    if (!nic.link) {
      return {
        key: 'ipconfig /release',
        cost: 1,
        out: [...head, `No operation can be performed on ${nic.name} while it has its media disconnected.`],
      };
    }
    Object.assign(nic, { ip: null, gw: null, dhcpServer: null, apipa: false });
    return { key: 'ipconfig /release', cost: 1, out: [...head, ...adapter(nic, false)] };
  }
  if (flag === '/renew') {
    if (!nic.link) {
      return {
        key: 'ipconfig /renew',
        cost: 1,
        out: [...head, `No operation can be performed on ${nic.name} while it has its media disconnected.`],
      };
    }
    if (w.flags.dhcpDown || w.flags.storm) {
      return {
        key: 'ipconfig /renew',
        cost: 2,
        out: [
          ...head,
          `An error occurred while renewing interface ${nic.name} : unable to contact your DHCP server. Request has timed out.`,
        ],
      };
    }
    const dns = nic.dnsManual ? nic.dns : null;
    if (w.flags.rogue) {
      Object.assign(nic, {
        apipa: false,
        ip: '192.168.0.105',
        mask: '255.255.255.0',
        gw: '192.168.0.1',
        dhcpServer: '192.168.0.1',
        dns: ['192.168.0.1'],
      });
    } else {
      Object.assign(nic, lease(w.dev.vlan, w.dev.owner));
    }
    if (dns) nic.dns = dns;
    return { key: 'ipconfig /renew', cost: 1, out: [...head, ...adapter(nic, false)] };
  }
  const all = flag === '/all';
  const intro = all
    ? [
        ...head,
        field('Host Name', w.dev.host),
        field('Primary Dns Suffix', DOMAIN),
        '',
      ]
    : head;
  return { key: all ? 'ipconfig /all' : 'ipconfig', cost: 1, out: [...intro, ...adapter(nic, all)] };
}

function ping(w: World, target: string): CmdResult {
  const nic = w.dev.nic;
  const ip = isIp(target) ? target : nic.link && nic.ip && !nic.apipa && !w.flags.storm && !w.flags.captive ? resolveName(target, nic.dns) : null;
  const key = `ping ${target.toLowerCase()}`;
  if (!ip) {
    return {
      key,
      cost: 1,
      out: [`Ping request could not find host ${target}. Please check the name and try again.`],
    };
  }
  const label = isIp(target) ? ip : `${target} [${ip}]`;
  const state = reach(ip, nic, w);
  const lines = Array.from({ length: 4 }, () => {
    if (state === 'failure') return 'PING: transmit failed. General failure.';
    if (state === 'timeout') return 'Request timed out.';
    return `Reply from ${ip}: bytes=32 time=${ms(ip)}ms TTL=${ttl(ip)}`;
  });
  const got = state === 'ok' ? 4 : 0;
  return {
    key,
    cost: 1,
    out: [
      ...(label.length > 28 ? [`Pinging ${label}`, 'with 32 bytes of data:'] : [`Pinging ${label} with 32 bytes of data:`]),
      ...lines,
      '',
      `Ping statistics for ${ip}:`,
      `  Packets: Sent = 4, Received = ${got},`,
      `  Lost = ${4 - got} (${got ? 0 : 100}% loss)`,
    ],
  };
}

function nslookup(w: World, name: string): CmdResult {
  const nic = w.dev.nic;
  const key = `nslookup ${name.toLowerCase()}`;
  const server = nic.dns[0];
  if (!nic.link || !nic.ip || nic.apipa || !server || !answers(server) || w.flags.storm || w.flags.captive) {
    return {
      key,
      cost: 1,
      out: ['DNS request timed out.', '    timeout was 2 seconds.', 'Server:  UnKnown', `Address:  ${server ?? '::1'}`, '', '*** Request to UnKnown timed-out'],
    };
  }
  const label = own(REVERSE, server) ?? 'UnKnown';
  const ip = resolveName(name, nic.dns);
  const head = [`Server:  ${label}`, `Address:  ${server}`, ''];
  if (!ip) return { key, cost: 1, out: [...head, `*** ${label} can't find ${name}: Non-existent domain`] };
  return {
    key,
    cost: 1,
    out: [...head, ...(own(PUBLIC, name.toLowerCase()) ? ['Non-authoritative answer:'] : []), `Name:    ${name}`, `Address:  ${ip}`],
  };
}

function tracert(w: World, target: string): CmdResult {
  const nic = w.dev.nic;
  const key = `tracert ${target.toLowerCase()}`;
  const ip = isIp(target) ? target : resolveName(target, nic.dns);
  if (!ip || reach(ip, nic, w) === 'failure') {
    return { key, cost: 1, out: [`Unable to resolve target system name ${target}.`] };
  }
  const ok = reach(ip, nic, w) === 'ok';
  const hop = (n: number, t: string, where: string) => ` ${n} ${t}  ${where}`;
  const out = [`Tracing route to ${ip} over a maximum of 30 hops`, ''];
  if (w.flags.storm) out.push(hop(1, '   *      *      *  ', 'Request timed out.'));
  else out.push(hop(1, ' <1 ms  <1 ms  <1 ms', nic.gw ?? '?'));
  if (!ok) {
    out.push(hop(2, '   *      *      *  ', 'Request timed out.'), hop(3, '   *      *      *  ', 'Request timed out.'));
    return { key, cost: 2, out };
  }
  if (!internal(ip)) out.push(hop(2, '  2 ms   2 ms   2 ms', '203.0.113.1'));
  out.push(hop(internal(ip) ? 2 : 3, `  ${ms(ip)} ms   ${ms(ip)} ms   ${ms(ip)} ms`, ip), '', 'Trace complete.');
  return { key, cost: 2, out };
}

const HELP = [
  'Commands that work on this machine:',
  ' ipconfig [/all /release /renew /flushdns]',
  ' ping <host>      nslookup <name>',
  ' tracert <host>   arp -a',
  ' systeminfo       tasklist',
  ' whoami           hostname',
  ' net user <name> /domain',
  ' net stop spooler, net start spooler',
  ' w32tm /resync    date',
  ' gpupdate /force  sfc /scannow',
  ' shutdown /r',
];

function netUser(w: World, sam: string): string[] {
  const acc = w.people.find((a) => PEOPLE[a.who].sam === sam.toLowerCase());
  if (!acc) return ['The user name could not be found.', '', 'More help is available by typing NET HELPMSG 2221.'];
  const person = PEOPLE[acc.who];
  return [
    `User name             ${person.sam}`,
    `Full Name             ${person.name}`,
    `Account active        ${!acc.enabled ? 'No' : acc.locked ? 'Locked' : 'Yes'}`,
    `Password last set     ${acc.pwdSet}`,
    'Global Group memberships',
    ...acc.groups.map((g) => `                      *${g}`),
    'The command completed successfully.',
  ];
}

export function runCommand(w: World, raw: string): CmdResult {
  const line = raw.trim().replace(/\s+/g, ' ');
  const lower = line.toLowerCase();
  const [cmd = '', ...args] = lower.split(' ');
  const arg = line.split(' ')[1] ?? '';
  const dev = w.dev;
  const user = dev.user ?? `${NETBIOS.toLowerCase()}\\${PEOPLE[dev.owner].sam}`;
  const one = (key: string, out: string[], cost = 1): CmdResult => ({ key, out, cost });

  switch (cmd.replace(/\.exe$/, '')) {
    case '':
      return one('', [], 0);
    case 'help':
    case '?':
      return one('help', HELP, 0);
    case 'cls':
    case 'clear':
      return one('cls', [], 0);
    case 'ipconfig':
      if (args[0] && !['/all', '/release', '/renew', '/flushdns'].includes(args[0])) {
        return one('ipconfig', ['Error: unrecognized or incomplete command line.'], 0);
      }
      return ipconfig(w, args[0] ?? '');
    case 'ping':
      if (!arg) return one('ping', ['Usage: ping <address or name>'], 0);
      return ping(w, line.split(' ').filter((x) => !/^[-/]/.test(x))[1] ?? arg);
    case 'nslookup':
      if (!arg) return one('nslookup', ['Usage: nslookup <name>'], 0);
      return nslookup(w, arg);
    case 'tracert':
      if (!arg) return one('tracert', ['Usage: tracert <address or name>'], 0);
      return tracert(w, arg);
    case 'hostname':
      return one('hostname', [dev.host]);
    case 'whoami':
      return one('whoami', [user]);
    case 'date':
    case 'time':
      return one('date', [dev.wrongClock ? `The current date is: ${dev.wrongClock}` : 'The current date and time look right.']);
    case 'systeminfo':
      return one(
        'systeminfo',
        [
          `Host Name:         ${dev.host}`,
          `OS Name:           Microsoft Windows ${dev.host.startsWith('PRINT') ? 'Server' : '11 Enterprise'}`,
          `System Boot Time:  ${dev.bootedAt}`,
          `System Model:      ${dev.model}`,
          `Domain:            ${DOMAIN}`,
          'Logon Server:      \\\\DC01',
        ],
        1,
      );
    case 'tasklist':
      return one('tasklist', [
        'Image Name                CPU   Memory',
        '========================= ===== ==========',
        ...dev.procs.map((x) => `${x.name.padEnd(25)} ${`${x.cpu}%`.padEnd(5)} ${x.mem}`),
      ]);
    case 'arp': {
      const gw = dev.nic.gw;
      if (!gw) return one('arp -a', ['No ARP Entries Found.']);
      const mac = gw.startsWith('192.168.') ? 'c0-06-c3-5a-11-08' : '00-1c-73-20-0f-01';
      return one('arp -a', [
        `Interface: ${dev.nic.ip} --- 0xb`,
        '  Internet Address      Physical Address      Type',
        `  ${gw.padEnd(21)} ${mac}     dynamic`,
      ]);
    }
    case 'gpupdate':
      return one(
        'gpupdate /force',
        ['Updating policy...', '', 'Computer Policy update has completed successfully.', 'User Policy update has completed successfully.'],
        2,
      );
    case 'sfc':
      return one(
        'sfc /scannow',
        [
          'Beginning system scan.  This process will take some time.',
          'Verification 100% complete.',
          '',
          'Windows Resource Protection did not find any integrity violations.',
        ],
        12,
      );
    case 'w32tm': {
      if (args[0] !== '/resync') return one('w32tm', ['Usage: w32tm /resync'], 0);
      if (dev.wrongClock) dev.wrongClock = null;
      return one('w32tm /resync', ['Sending resync command to local computer', 'The command completed successfully.']);
    }
    case 'net': {
      if (args[0] === 'user') return one('net user', netUser(w, args[1] ?? PEOPLE[dev.owner].sam));
      if (args[0] === 'use') {
        return one('net use', [
          'Status       Local     Remote',
          '-------------------------------------------',
          'OK           F:        \\\\FILES01\\Finance',
          'OK           S:        \\\\FILES01\\Shared',
        ]);
      }
      if ((args[0] === 'stop' || args[0] === 'start') && args[1] === 'spooler') {
        const starting = args[0] === 'start';
        dev.spooler = starting ? 'Running' : 'Stopped';
        return one(
          `net ${args[0]} spooler`,
          starting
            ? ['The Print Spooler service is starting.', 'The Print Spooler service was started successfully.']
            : ['The Print Spooler service is stopping.', 'The Print Spooler service was stopped successfully.'],
        );
      }
      return one('net', ['The syntax of this command is:', '', 'NET [ START | STOP | USE | USER ]'], 0);
    }
    case 'shutdown':
      return one(args.includes('/s') ? 'shutdown /s' : 'shutdown /r', []);
    case 'winver':
      return one('winver', ['Windows 11 Enterprise']);
    case 'sudo':
      return one('sudo', [
        'Sudo is disabled on this machine. To enable it, go to the Developer Settings page in the Settings app',
      ]);
    case 'format':
      return one('format', ['Access denied. Also, Mags just looked up from her desk.'], 0);
    case 'exit':
      return one('exit', ["Not until five o'clock."], 0);
    default:
      return one(
        'unknown',
        [`'${line.split(' ')[0]}' is not recognized as an internal or external command, operable program or batch file.`],
        0,
      );
  }
}
