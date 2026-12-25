import { type Item, type Reply, type Rig, type RigId, type Values, goodSecret, inNet, isIp, last } from './rig';
import { bnrs, store, tracker } from './rigs2';

const text = (t: string, mood?: 'ok' | 'warn' | 'bad'): Item => ({ t: 'text', text: t, mood });
const info = (label: string, value: string): Item => ({ t: 'info', label, value });
const button = (id: string, label: string, look?: 'go' | 'bad'): Item => ({ t: 'do', id, label, look });
const toggle = (key: string, label: string, note?: string): Item => ({ t: 'toggle', key, label, note });
const field = (key: string, label: string, hint?: string): Item => ({ t: 'field', key, label, hint });
const pick = (key: string, label: string, options: [string, string][], note?: string): Item => ({ t: 'pick', key, label, options, note });
const has = (v: Values, key: string) => String(v[key] ?? '') !== '';

/* ----------------------------------------------------------------- UEFI */

const BOOT = { ssd: 'Windows Boot Manager (SSD)', usb: 'USB stick, 16 GB', net: 'Network (PXE)' };
const bios: Rig = {
  id: 'bios',
  look: 'bios',
  nav: 'tabs',
  name: () => 'UEFI setup, version 1.22',
  start: { date: '2026-03-14', time: '08:14', order: 'ssd,usb,net', secure: true, tpm: true, csm: false, virt: false, sata: 'ahci', fan: 'standard', fast: true, password: '', temp: 38, rpm: 1180, saved: false },
  pages: (v) => [
    { id: 'main', title: 'Main', items: [info('Processor', '6 cores, 3.4 GHz'), info('Memory', '16 GB, 2 x 8 GB'), info('SSD', '512 GB, healthy'), info('Processor temperature', `${v.temp} °C`), info('Fan', v.rpm ? `${v.rpm} per minute` : '0 per minute'), field('date', 'Date', 'Year, month, day: 2026-03-14'), field('time', 'Time', '24 hours: 08:14')] },
    { id: 'boot', title: 'Boot', items: [{ t: 'order', key: 'order', label: 'Start from, one after the other', names: BOOT }, toggle('secure', 'Secure Boot', 'Only starts systems with a valid signature'), toggle('csm', 'CSM', 'Also starts very old systems'), toggle('fast', 'Fast boot', 'Skips some of the tests')] },
    { id: 'adv', title: 'Advanced', items: [toggle('virt', 'Virtualization', 'For virtual machines and sandboxes'), pick('sata', 'Drives', [['ahci', 'AHCI, the normal way'], ['raid', 'RAID, several drives as one']]), pick('fan', 'Fan', [['silent', 'Silent'], ['standard', 'Standard'], ['full', 'Full speed']])] },
    { id: 'sec', title: 'Security', items: [toggle('tpm', 'TPM 2.0', 'The security chip. Keeps keys, for BitLocker for example'), field('password', 'Password for this setup', 'Empty: everybody can come in here')] },
    { id: 'exit', title: 'Exit', items: [text(v.saved ? 'Saved.' : 'Nothing counts until you save it.', v.saved ? 'ok' : undefined), button('save', 'Save and restart', 'go'), button('discard', 'Leave without saving'), button('defaults', 'Back to the factory settings')] },
  ],
  act: (id, v): Reply => {
    if (id === 'save') {
      if (v.csm && v.secure) return { say: 'Secure Boot and CSM do not work together. One of them has to be off.', bad: true };
      if (!/^\d{4}-\d\d-\d\d$/.test(String(v.date)) || !/^\d\d:\d\d$/.test(String(v.time))) return { say: 'I cannot read the date or the time.', bad: true };
      return { set: { saved: true }, say: String(v.order).startsWith('usb') ? 'Saved. Restart ... it is starting from the USB stick.' : 'Saved. Restart ... Windows is starting.' };
    }
    if (id === 'defaults') return { set: { order: 'ssd,usb,net', secure: true, tpm: true, csm: false, virt: false, sata: 'ahci', fan: 'standard', fast: true, saved: false }, say: 'Factory settings loaded. Not saved yet.' };
    return { say: 'Left without saving. Nothing has changed, and you are back at the start.', bad: true, set: { saved: false } };
  },
};

/* ---------------------------------------------------- the stick to start from */

const DEVICES: Record<string, string> = { e: 'E: USB stick, 16 GB', f: 'F: HANA_BACKUP, 2 TB', s: 'G: Card reader' };
const stick: Rig = {
  id: 'stick',
  look: 'window',
  nav: 'steps',
  name: () => 'Stick Maker',
  start: { image: '', device: '', scheme: 'mbr', sum: false, done: '' },
  pages: (v) => [
    {
      id: 'main',
      title: 'Make a stick',
      items: [
        pick('image', 'What goes on it?', [['', 'Choose an image'], ['win', 'Windows11.iso, 7.2 GB'], ['lin', 'linux-mint.iso, 2.9 GB'], ['zip', 'wallpapers.zip, 120 MB']]),
        button('sum', 'Compare the checksum'),
        pick('device', 'Onto which device?', [['', 'Choose a device'], ...Object.entries(DEVICES)] as [string, string][]),
        pick('scheme', 'For which kind of PC?', [['mbr', 'MBR: old PCs with a BIOS'], ['gpt', 'GPT: PCs with UEFI']]),
        ...(v.done ? [text(`Ready: ${v.done}`, 'ok')] : []),
        button('start', 'Start', 'go'),
      ],
    },
    { id: 'sure', title: 'Are you sure?', items: [text(`Everything on "${DEVICES[String(v.device)] ?? ''}" will be deleted. Forever.`, 'warn'), button('yes', 'Yes, delete it', 'bad'), button('no', 'Stop, let me look again')] },
  ],
  act: (id, v): Reply => {
    if (id === 'sum') return v.image === 'win' || v.image === 'lin' ? { set: { sum: true }, say: 'The checksum is the same as on the website of the maker. Nobody has changed the file.' } : { say: 'There is no checksum for that.', bad: true };
    if (id === 'start') {
      if (!v.image) return { say: 'First choose what goes on it.', bad: true };
      if (v.image === 'zip') return { say: 'That is a folder with pictures. No PC starts from a sunset.', bad: true };
      if (!v.device) return { say: 'First choose a device.', bad: true };
      if (v.device === 's') return { say: 'There is no card in the card reader.', bad: true };
      return { go: 'sure' };
    }
    if (id === 'no') return { go: 'main' };
    if (v.device === 'f') return { fatal: 'That was not the stick. That was the external drive of Hana, with the bookkeeping of seven years. The name stood there: HANA_BACKUP.' };
    return { set: { done: `${v.image === 'win' ? 'Windows 11' : 'Linux Mint'}, ${v.scheme === 'gpt' ? 'GPT for UEFI' : 'MBR for BIOS'}` }, go: 'main', say: '100 percent. You can pull it out now. Safely.' };
  },
};

/* ----------------------------------------------------- installing Windows */

const PARTS: Record<string, [string, string, string]> = {
  efi: ['Disk 0, partition 1', '100 MB', 'System'],
  msr: ['Disk 0, partition 2', '16 MB', 'Reserved'],
  win: ['Disk 0, partition 3', '475.9 GB', 'Old Windows'],
  rec: ['Disk 0, partition 4', '0.9 GB', 'Recovery'],
  photos: ['Disk 1, partition 1', '931.5 GB', 'PHOTOS'],
};
const partsOf = (v: Values, disk: string) => String(v[disk] ?? '').split(',').filter(Boolean);
const setup: Rig = {
  id: 'setup',
  look: 'window',
  nav: 'steps',
  name: () => 'Windows setup',
  start: { lang: '', keys: 'us', edition: '', terms: false, kind: '', d0: '', d1: '', row: '', installed: false, stickIn: true, region: '', pcname: '', account: '', ads: true, diag: true, place: true, ready: false },
  pages: (v) => {
    const d0 = partsOf(v, 'd0');
    const d1 = partsOf(v, 'd1');
    const rows: [string, ...string[]][] = [
      ...d0.map((p): [string, ...string[]] => [p, ...PARTS[p]!]),
      ...(d0.length < 4 ? [['free', 'Disk 0, unallocated space', d0.length ? 'the rest' : '476.9 GB', ''] as [string, ...string[]]] : []),
      ...d1.map((p): [string, ...string[]] => [p, ...PARTS[p]!]),
    ];
    return [
      { id: 'lang', title: 'Language', items: [pick('lang', 'Language, time and currency', [['', 'Choose'], ['ph', 'English, Philippines'], ['us', 'English, United States'], ['fi', 'Suomi']]), pick('keys', 'Keyboard', [['us', 'US'], ['uk', 'United Kingdom'], ['fi', 'Finnish']]), button('next', 'Next', 'go')] },
      { id: 'edition', title: 'Edition', items: [text('No key at hand? "I do not have a product key" also works. It activates itself later.'), pick('edition', 'Which Windows?', [['', 'Choose'], ['home', 'Windows 11 Home'], ['pro', 'Windows 11 Pro'], ['edu', 'Windows 11 Education']]), button('next', 'Next', 'go')] },
      { id: 'terms', title: 'License terms', items: [text('Sixteen pages. Nobody has ever reached page four.'), toggle('terms', 'I accept the license terms'), button('next', 'Next', 'go')] },
      { id: 'kind', title: 'Which kind of installation?', items: [button('upgrade', 'Upgrade: keep files, settings and apps'), button('custom', 'Custom: install Windows only', 'go')] },
      { id: 'disk', title: 'Where do you want to install Windows?', items: [{ t: 'rows', key: 'row', head: ['Name', 'Size', 'What'], rows }, button('del', 'Delete', 'bad'), button('format', 'Format'), button('fresh', 'New'), button('next', 'Next', 'go')] },
      { id: 'copy', title: 'Installing Windows', items: [text('Copying files: 100%'), text('Installing features: 100%'), text('The PC wants to restart now.', 'warn'), button('pull', 'Pull out the stick, then restart', 'go'), button('keep', 'Restart, the stick stays in')] },
      { id: 'region', title: 'Is this the right country?', items: [pick('region', 'Country or region', [['', 'Choose'], ['ph', 'Philippines'], ['pt', 'Portugal'], ['pk', 'Pakistan']]), button('next', 'Yes', 'go')] },
      { id: 'pc', title: 'Give your device a name', items: [field('pcname', 'Name', 'No spaces, up to 15 characters'), button('next', 'Next', 'go')] },
      { id: 'user', title: 'Who does this device belong to?', items: [button('private', 'Set up for personal use'), button('work', 'Set up for work or school', 'go')] },
      { id: 'privacy', title: 'Privacy', items: [toggle('place', 'Find my device'), toggle('diag', 'Send optional diagnostic data'), toggle('ads', 'Advertising ID for apps'), button('next', 'Accept', 'go')] },
      { id: 'desk', title: 'The desktop', items: [text('Wallpaper, taskbar, recycle bin. Everything is quiet.', 'ok'), info('Name', String(v.pcname)), info('Windows', v.edition === 'pro' ? '11 Pro' : '11')] },
    ];
  },
  act: (id, v): Reply => {
    const at = String(v.page ?? '');
    const go = (page: string, set: Values = {}, say?: string): Reply => ({ go: page, set: { ...set, page }, say });
    if (id === 'upgrade') return { say: 'You have started from the stick. An upgrade only works out of a running Windows.', bad: true };
    if (id === 'custom') return go('disk', { kind: 'custom' });
    if (id === 'private') return { say: 'That is a PC of the company. With a personal account nobody can manage it.', bad: true };
    if (id === 'work') return go('privacy', { account: 'work' });
    if (id === 'keep') return { say: 'The PC starts from the stick again, and the setup begins from the beginning. Classic.', bad: true };
    if (id === 'pull') return go('region', { stickIn: false });
    const row = String(v.row);
    if (id === 'del') {
      if (!row || row === 'free') return { say: 'Choose a partition first.', bad: true };
      if (row === 'photos') return { fatal: 'You deleted the partition PHOTOS. That was the wedding, the baptism, and grandfather.' };
      return { set: { d0: partsOf(v, 'd0').filter((p) => p !== row).join(','), row: '' }, say: `${PARTS[row]![0]} is gone.` };
    }
    if (id === 'format') {
      if (row === 'photos') return { fatal: 'You formatted the partition PHOTOS. That was the wedding, the baptism, and grandfather.' };
      return { say: row === 'win' ? 'It is empty now, but the old small partitions are still there. For a clean start delete all of disk 0.' : 'There is nothing to format.', bad: true };
    }
    if (id === 'fresh') return { say: 'You do not have to. If you choose the empty space and press Next, the setup makes all partitions that it needs.' };
    if (id !== 'next') return {};
    switch (at || 'lang') {
      case 'lang':
        return v.lang ? go('edition') : { say: 'Choose a language first.', bad: true };
      case 'edition':
        return v.edition ? go('terms') : { say: 'Choose an edition first.', bad: true };
      case 'terms':
        return v.terms ? go('kind') : { say: 'Without the tick it does not go on.', bad: true };
      case 'disk':
        if (row === 'photos') return { say: 'Windows on the disk with the photos? Look at the name again.', bad: true };
        if (row !== 'free') return { say: row ? 'There is still something on it. Then the old Windows stays there as a folder called Windows.old.' : 'Choose a place first.', bad: true };
        if (partsOf(v, 'd0').length) return { say: 'There are still old partitions on disk 0. Delete them first, then it becomes one empty space.', bad: true };
        return go('copy', { installed: true });
      case 'region':
        return v.region ? go('pc') : { say: 'Choose a country first.', bad: true };
      case 'pc':
        return /^[A-Za-z0-9-]{1,15}$/.test(String(v.pcname)) ? go('user') : { say: 'Letters, digits and hyphens, up to 15. No spaces.', bad: true };
      case 'privacy':
        return go('desk', { ready: true }, 'This might take a few minutes. Hi. We are getting everything ready for you ...');
      default:
        return {};
    }
  },
};

/* -------------------------------------------------------- device manager */

interface Dev {
  name: string;
  /** What Windows calls it as long as nobody has told it better. */
  raw: string;
  hw: string;
  folder: string;
}
const DEVS: Record<string, Dev> = {
  lan: { name: 'Intel Ethernet Connection', raw: 'Ethernet Controller', hw: 'PCI\\VEN_8086&DEV_15FB', folder: 'lan' },
  chip: { name: 'Intel SMBus Controller', raw: 'SM Bus Controller', hw: 'PCI\\VEN_8086&DEV_A0A3', folder: 'chip' },
  audio: { name: 'Realtek Audio', raw: 'Multimedia Audio Controller', hw: 'PCI\\VEN_10EC&DEV_0897', folder: 'audio' },
  gpu: { name: 'NVIDIA graphics card', raw: 'Basic Display Adapter', hw: 'PCI\\VEN_10DE&DEV_1F82', folder: 'gpu' },
};
const devices: Rig = {
  id: 'devices',
  look: 'window',
  nav: 'steps',
  name: () => 'Device Manager',
  start: { lan: false, chip: false, audio: false, gpu: false, dev: '', from: '', folder: '', updated: false, restarted: false },
  pages: (v) => {
    const d = DEVS[String(v.dev)];
    return [
      {
        id: 'main',
        title: 'Devices',
        items: [
          { t: 'rows', key: 'dev', head: ['Device', 'Status'], rows: Object.entries(DEVS).map(([id, x]): [string, ...string[]] => [id, v[id] ? x.name : x.raw, v[id] ? 'works' : 'no driver']), marks: Object.fromEntries(Object.keys(DEVS).map((id) => [id, v[id] ? 'ok' : 'warn'])) },
          ...(d
            ? [
                info('Hardware ID', d.hw),
                pick('from', 'Look for a driver', [['', 'Choose'], ['auto', 'Automatically, over Windows Update'], ['stick', 'On the stick, E:\\Drivers'], ['web', 'free-drivers-4u.example']]),
                ...(v.from === 'stick' ? [pick('folder', 'Folder on the stick', [['', 'Choose'], ['audio', 'VEN_10EC audio'], ['gpu', 'VEN_10DE graphics'], ['lan', 'VEN_8086 DEV_15FB network'], ['chip', 'VEN_8086 DEV_A0A3 chipset']])] : []),
                button('install', 'Install the driver', 'go'),
              ]
            : [text('Tap a device to see more.')]),
          info('Internet', v.lan ? 'connected' : 'none: the network card has no driver'),
          button('update', 'Look for Windows updates'),
          button('restart', 'Restart'),
        ],
      },
    ];
  },
  act: (id, v): Reply => {
    const dev = String(v.dev);
    if (id === 'update') return v.lan ? { set: { updated: true, restarted: false }, say: '14 updates installed. A restart is necessary.' } : { say: 'No internet. The network card comes first.', bad: true };
    if (id === 'restart') return { set: { restarted: !!v.updated }, say: 'Back again. 38 seconds.' };
    if (!v.from) return { say: 'Choose where to look.', bad: true };
    if (v.from === 'web') return { say: 'The page has installed three toolbars and a "PC cleaner". No driver. Never again from there.', bad: true };
    if (v.from === 'auto') return v.lan ? { set: { [dev]: true }, say: `${DEVS[dev]!.name}: the best driver has been installed.` } : { say: 'Windows Update needs the internet, and the internet needs the network card. So take that one from the stick first.', bad: true };
    if (v.folder !== DEVS[dev]!.folder) return { say: v.folder ? 'This driver does not fit. Compare VEN and DEV with the hardware ID.' : 'Choose a folder.', bad: true };
    return { set: { [dev]: true }, say: `${DEVS[dev]!.name}: works properly.` };
  },
};

/* ---------------------------------------------------------------- router */

const router: Rig = {
  id: 'router',
  look: 'web',
  nav: 'tabs',
  saves: true,
  name: (v) => `http://${v.lanip}`,
  start: {
    in: false, user: '', pass: '', adminpw: 'admin', newpw: '', mode: 'router',
    wan: 'dhcp', pppuser: '', ppppass: '', online: false,
    ssid: 'Router-4F2A', wpa: 'open', wifipw: '', chan: 'auto', wps: true,
    guest: false, gssid: 'Guest', gpw: '', giso: false,
    lanip: '192.168.1.1', dhcp: true, from: '192.168.1.2', to: '192.168.1.254', resip: '', res: false,
    remote: true, fw: '1.0.3', dirty: false,
    // What the provider expects.
    ispuser: 'halohalo-malabon@koneksyon', isppass: 'Tilapia-77-Rain',
  },
  pages: (v) =>
    !v.in
      ? [{ id: 'login', title: 'Sign in', items: [text('Welcome. The first user name and password stand on the sticker below the box: admin, admin.'), field('user', 'User name'), field('pass', 'Password'), button('login', 'Sign in', 'go')] }]
      : [
          { id: 'status', title: 'Status', items: [info('Works as', v.mode === 'ap' ? 'Access point' : 'Router'), info('Internet', v.mode === 'ap' ? 'over the cable from the main router' : v.online ? 'connected' : 'not connected'), info('Wi-Fi', `${v.ssid}, ${v.wpa === 'open' ? 'open for everybody' : 'locked'}`), info('Address', String(v.lanip)), info('Firmware', String(v.fw)), pick('mode', 'This box works as', [['router', 'Router'], ['ap', 'Access point']]), button('save', 'Save', 'go')] },
          { id: 'wan', title: 'Internet', items: v.mode === 'ap' ? [text('An access point has no internet of its own. It passes on what comes over the cable.')] : [pick('wan', 'How does the provider connect you?', [['dhcp', 'By itself (DHCP)'], ['ppp', 'User name and password (PPPoE)'], ['static', 'Fixed address']]), ...(v.wan === 'ppp' ? [field('pppuser', 'User name of the provider'), field('ppppass', 'Password of the provider')] : []), button('save', 'Save', 'go')] },
          { id: 'wifi', title: 'Wi-Fi', items: [field('ssid', 'Name (SSID)'), pick('wpa', 'Security', [['open', 'None, open'], ['wep', 'WEP'], ['wpa2', 'WPA2'], ['mix', 'WPA2 and WPA3'], ['wpa3', 'WPA3 only']]), field('wifipw', 'Wi-Fi password', 'At least 8 characters, better 14'), pick('chan', 'Channel, 2.4 GHz', [['auto', 'Automatic'], ['1', '1'], ['3', '3'], ['6', '6'], ['11', '11']]), toggle('wps', 'WPS', 'Connect by button or with 8 digits'), button('save', 'Save', 'go')] },
          { id: 'guest', title: 'Guests', items: [toggle('guest', 'Guest Wi-Fi'), field('gssid', 'Name for guests'), field('gpw', 'Password for guests'), toggle('giso', 'Guests only get the internet', 'They do not see the PCs and printers here'), button('save', 'Save', 'go')] },
          { id: 'lan', title: 'Home network', items: [field('lanip', 'Address of this box'), toggle('dhcp', 'Hand out addresses (DHCP)'), field('from', 'From'), field('to', 'To'), field('resip', 'Always the same for the printer (3C-52-82-1A-7F-20)', 'Fixed by its hardware address'), button('save', 'Save', 'go')] },
          { id: 'admin', title: 'Administration', items: [field('newpw', 'New password for this page'), toggle('remote', 'Open this page from the internet as well'), info('Firmware', String(v.fw)), button('update', 'Look for a new firmware'), button('save', 'Save', 'go')] },
        ],
  act: (id, v): Reply => {
    if (id === 'login') return v.user === 'admin' && v.pass === v.adminpw ? { set: { in: true }, go: 'status', say: 'Signed in.' } : { say: 'User name or password is wrong. Did you look at the sticker?', bad: true };
    if (id === 'update') {
      if (v.dirty) return { say: 'Save first.', bad: true };
      if (!v.online && v.mode !== 'ap') return { say: 'No internet, no update. First the page "Internet".', bad: true };
      return { set: { fw: '1.2.0' }, say: 'Version 1.2.0 installed. It closes two holes. The box has restarted.' };
    }
    if (v.wpa !== 'open' && String(v.wifipw).length < 8) return { say: 'The Wi-Fi password needs at least 8 characters.', bad: true };
    if (v.guest && String(v.gpw).length < 8) return { say: 'The guests need a password with at least 8 characters.', bad: true };
    if (!isIp(v.lanip) || !isIp(v.from) || !isIp(v.to)) return { say: 'One of the addresses is not an address.', bad: true };
    if (has(v, 'resip') && !isIp(v.resip)) return { say: 'The address for the printer is not an address.', bad: true };
    if (v.dhcp && last(v.from) > last(v.to)) return { say: '"From" is higher than "to".', bad: true };
    if (v.dhcp && has(v, 'resip') && last(v.resip) >= last(v.from) && last(v.resip) <= last(v.to)) return { say: 'The printer lies in the middle of the area that is handed out to others. Take one outside of it.', bad: true };
    const online = v.mode === 'ap' ? v.online! : v.wan === 'ppp' ? v.pppuser === v.ispuser && v.ppppass === v.isppass : !!v.online && v.wan === 'dhcp';
    return { set: { dirty: false, online, res: has(v, 'resip'), ...(has(v, 'newpw') ? { adminpw: v.newpw! } : {}) }, say: v.wan === 'ppp' && v.mode === 'router' ? (online ? 'Saved. The provider has said hello: connected.' : 'Saved. But the provider says: wrong user name or password.') : 'Saved.', bad: v.wan === 'ppp' && v.mode === 'router' && !online };
  },
};

/* ---------------------------------------------------------------- server */

const ROLES: [string, string, string][] = [
  ['r_ad', 'Directory (AD DS)', 'Users, computers, one login for everybody'],
  ['r_dns', 'DNS', 'Turns names into addresses. The directory needs it'],
  ['r_dhcp', 'DHCP', 'Hands out addresses'],
  ['r_file', 'File services', 'Shared folders'],
  ['r_print', 'Print services', 'One queue for everybody'],
];
const PRE = 'corp.kariton.example';
const server: Rig = {
  id: 'server',
  look: 'server',
  nav: 'tabs',
  name: (v) => `Server Manager, ${v.name}`,
  start: {
    lan: '192.168.10',
    name: 'WIN-8K2J4F6', newname: '', pending: '', ipmode: 'auto', ip: '', mask: '', gw: '', dns: '', net: '', zone: 'utc', updated: false, wait: false,
    r_ad: false, r_dns: false, r_dhcp: false, r_file: false, r_print: false, roles: '',
    domain: '', newdomain: '', dsrm: '', dc: false,
    routerdhcp: true, authorized: false, from: '', to: '', sgw: '', sdns: '', scope: false,
    ou: '', newou: '', uname: '', upw: '', must: false, users: '', lastuser: '', lastmust: false, gname: '', groups: '', member: '',
    folder: '', sname: '', sperm: 'eread', nperm: 'users', share: '', rights: '',
    redir: '', rlink: '', gpo: false,
    rdp: false, nla: false, rwho: 'admins', open3389: false, rsaved: false,
    pip: '', pdriver: '', pname: '', pshare: false, pdeploy: false, printer: '', tested: false,
  },
  pages: (v) => [
    {
      id: 'local',
      title: 'This server',
      items: [
        info('Name', String(v.name)),
        info('Domain', has(v, 'domain') ? String(v.domain) : 'none, workgroup'),
        info('Address', v.net ? String(v.net) : `automatic, ${v.lan}.137`),
        field('newname', 'New name', 'SRV01, for example'),
        pick('ipmode', 'Address', [['auto', 'Automatic (DHCP)'], ['static', 'Fixed']]),
        ...(v.ipmode === 'static' ? [field('ip', 'IP address'), field('mask', 'Subnet mask'), field('gw', 'Gateway'), field('dns', 'DNS server')] : []),
        pick('zone', 'Time zone', [['utc', 'UTC'], ['la', 'UTC-08:00, Los Angeles'], ['mnl', 'UTC+08:00, Manila']]),
        button('apply', 'Apply', 'go'),
        button('updates', 'Look for updates'),
        ...(v.wait ? [text('A restart is waiting.', 'warn' as const)] : []),
        button('restart', 'Restart'),
      ],
    },
    {
      id: 'roles',
      title: 'Roles',
      items: [
        text('A server is only a PC until somebody gives it a job.'),
        ...ROLES.map(([key, label, note]) => toggle(key, label, note)),
        button('addroles', 'Install the roles', 'go'),
        ...(String(v.roles).includes('r_ad') && !v.dc ? [text('One more thing: the directory is installed, but this server is not a domain controller yet.', 'warn' as const), field('newdomain', 'New domain', PRE), field('dsrm', 'Password for repairs (DSRM)', 'At least 12 characters. It goes into the safe'), button('promote', 'Make it a domain controller', 'go')] : []),
        ...(v.dc ? [text(`Domain controller of ${v.domain}.`, 'ok' as const)] : []),
      ],
    },
    {
      id: 'dhcp',
      title: 'DHCP',
      items: String(v.roles).includes('r_dhcp')
        ? [
            info('Another DHCP server in this network', v.routerdhcp ? `yes: the router, ${v.lan}.1` : 'none'),
            toggle('routerdhcp', 'DHCP on the router', 'Opens the page of the router in the background'),
            info('Allowed by the directory', v.authorized ? 'yes' : 'not yet'),
            button('authorize', 'Authorize this server'),
            field('from', 'Addresses from'),
            field('to', 'Addresses to'),
            field('sgw', 'Gateway for everybody (option 3)'),
            field('sdns', 'DNS server for everybody (option 6)'),
            button('scope', 'Create the scope and activate it', 'go'),
            ...(v.scope ? [text('Active. The first PC already has an address.', 'ok' as const)] : []),
          ]
        : [text('The role is not installed.')],
    },
    {
      id: 'users',
      title: 'Users',
      items: v.dc
        ? [
            info('Folders (OU)', v.ou ? String(v.ou) : 'none of your own'),
            field('newou', 'New folder (OU)'),
            button('mkou', 'Create the folder'),
            info('Users', v.users ? String(v.users) : 'only Administrator'),
            field('uname', 'Login name of the new user', 'First letter and last name'),
            field('upw', 'First password'),
            toggle('must', 'Has to change it at the first login'),
            button('mkuser', 'Create the user'),
            info('Groups', v.groups ? String(v.groups) : 'only the built-in ones'),
            field('gname', 'New group', 'G-Sales'),
            button('mkgroup', 'Create the group and put the user in', 'go'),
          ]
        : [text('Without a domain there is no address book.')],
    },
    {
      id: 'shares',
      title: 'Shares',
      items: String(v.roles).includes('r_file')
        ? [
            field('folder', 'Folder on the server', 'D:\\Shares\\Sales'),
            field('sname', 'Name of the share'),
            pick('sperm', 'Rights at the door (share)', [['eread', 'Everyone: read'], ['auth', 'Authenticated users: change'], ['efull', 'Everyone: full control']]),
            pick('nperm', 'Rights in the room (NTFS)', [['users', 'Users: read'], ['sales', 'G-Sales: modify'], ['every', 'Everyone: full control']]),
            button('mkshare', 'Share it', 'go'),
            ...(v.share ? [text(`Online: \\\\${v.name}\\${v.share}`, 'ok' as const)] : []),
          ]
        : [text('The role "File services" is not installed.')],
    },
    {
      id: 'policy',
      title: 'Policies',
      items: v.dc
        ? [
            text('Folder redirection: "Documents" lies on the server, although it looks as if it was on the PC.'),
            field('redir', 'Where do the documents go?', `\\\\${v.name}\\Home$`),
            pick('rlink', 'For whom?', [['', 'Choose'], ['all', 'The whole domain'], ['sales', 'OU Sales'], ['dc', 'Domain controllers']]),
            button('mkgpo', 'Create the policy and link it', 'go'),
            ...(v.gpo ? [text('Active from the next login on.', 'ok' as const)] : []),
          ]
        : [text('Policies need a domain.')],
    },
    {
      id: 'remote',
      title: 'Remote',
      items: [
        toggle('rdp', 'Allow Remote Desktop'),
        toggle('nla', 'Only with NLA', 'First the login, then the picture'),
        pick('rwho', 'Who may do it?', [['admins', 'Only administrators'], ['group', 'Administrators and the group G-Remote'], ['every', 'Everyone']]),
        toggle('open3389', 'Open port 3389 in the router', 'So that it can be reached from the whole internet'),
        button('saveremote', 'Apply', 'go'),
      ],
    },
    {
      id: 'print',
      title: 'Printers',
      items: String(v.roles).includes('r_print')
        ? [
            field('pip', 'Address of the printer'),
            pick('pdriver', 'Driver', [['', 'Choose'], ['pcl', 'Lasero 5100, PCL 6'], ['scan', 'Lasero 5100, scanner only'], ['ink', 'Inky 200']]),
            field('pname', 'Name of the share', 'Say where it stands: 2F-Sales'),
            toggle('pshare', 'Share it'),
            toggle('pdeploy', 'Give it to OU Sales by policy', 'Then it is simply there tomorrow'),
            button('mkprinter', 'Add the printer', 'go'),
            button('testpage', 'Print a test page'),
          ]
        : [text('The role "Print services" is not installed.')],
    },
  ],
  act: (id, v): Reply => {
    const no = (say: string): Reply => ({ say, bad: true });
    switch (id) {
      case 'apply': {
        if (has(v, 'newname') && !/^[A-Za-z0-9-]{1,15}$/.test(String(v.newname))) return no('A name has up to 15 letters, digits and hyphens.');
        if (v.dc && has(v, 'newname') && v.newname !== v.name) return no('You do not rename a domain controller just like that. That should have happened before.');
        if (v.ipmode === 'static') {
          if (!isIp(v.ip) || !isIp(v.mask) || !isIp(v.gw) || !isIp(v.dns)) return no('One of the four numbers is missing or wrong.');
          if (!inNet(v.ip, String(v.lan)) || !inNet(v.gw, String(v.lan))) return no(`This network is ${v.lan}. The server and the gateway have to live in it.`);
          if (v.ip === v.gw) return no('That is the address of the router. Two devices with the same address: neither of them works.');
        }
        const rename = has(v, 'newname') && v.newname !== v.name;
        return { set: { net: v.ipmode === 'static' ? v.ip! : '', wait: rename || !!v.wait, pending: rename ? v.newname! : (v.pending ?? '') }, say: rename ? 'Applied. The new name counts after a restart.' : 'Applied.' };
      }
      case 'updates':
        return { set: { updated: true, wait: true }, say: '9 updates installed. A restart is waiting.' };
      case 'restart':
        return { set: { wait: false, name: has(v, 'pending') ? v.pending! : v.name!, pending: '', newname: '' }, say: 'Two minutes of black screen, one deep breath. Back again.' };
      case 'addroles': {
        const want = ROLES.map(([k]) => k).filter((k) => v[k]);
        if (!want.length) return no('Choose a role first.');
        if (!v.net) return no('A server with a changing address? First give it a fixed one, on the page "This server".');
        if (String(v.name).startsWith('WIN-')) return no('First the name. After this it becomes difficult to change it.');
        return { set: { roles: want.join(',') }, say: `Installed: ${want.map((k) => ROLES.find((r) => r[0] === k)![1]).join(', ')}.` };
      }
      case 'promote':
        if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(String(v.newdomain))) return no(`A domain has at least one dot in it. Like ${PRE}.`);
        if (!String(v.roles).includes('r_dns')) return no('The directory cannot live without DNS. Install that role as well.');
        if (!goodSecret(v.dsrm)) return no('This password opens everything when nothing else works. At least 12 characters, and not "admin".');
        return { set: { dc: true, domain: v.newdomain!, wait: false }, say: `Restart ... and this is the first domain controller of ${v.newdomain}.` };
      case 'authorize':
        return v.dc ? { set: { authorized: true }, say: 'The directory says: this one may hand out addresses.' } : no('For that you need a domain.');
      case 'scope': {
        if (v.routerdhcp) return no('The router is still handing out addresses as well. Two of them give two different answers. Switch off one.');
        if (!v.authorized) return no('The directory has not allowed this server yet.');
        if (![v.from, v.to, v.sgw, v.sdns].every(isIp)) return no('One of the four addresses is missing or wrong.');
        if (!inNet(v.from, String(v.lan)) || !inNet(v.to, String(v.lan))) return no(`This network is ${v.lan}.`);
        if (last(v.from) >= last(v.to)) return no('"From" has to be lower than "to".');
        const own = last(v.net);
        if ((own >= last(v.from) && own <= last(v.to)) || (last(v.sgw) >= last(v.from) && last(v.sgw) <= last(v.to))) return no('The server or the router lies in the middle of the area. Then one day a laptop gets their address.');
        return { set: { scope: true }, say: 'Scope created and active.' };
      }
      case 'mkou':
        return has(v, 'newou') ? { set: { ou: [v.ou, v.newou].filter(Boolean).join(', '), newou: '' }, say: 'Folder created.' } : no('It needs a name.');
      case 'mkuser':
        if (!has(v, 'uname')) return no('A login name, please.');
        if (/\s/.test(String(v.uname))) return no('No spaces in a login name.');
        if (String(v.upw).length < 8) return no('The password does not meet the rules: at least 8 characters.');
        if (!v.ou) return no('First a folder, otherwise the new one lands in "Users", where no policy finds anybody.');
        return { set: { users: [v.users, v.uname].filter(Boolean).join(', '), lastuser: v.uname!, lastmust: v.must!, uname: '', upw: '' }, say: v.must ? 'User created. The first password is only good for one day.' : 'User created. But now two people know the password forever.' };
      case 'mkgroup':
        if (!has(v, 'gname')) return no('The group needs a name.');
        if (!v.users) return no('First somebody who can be put into it.');
        return { set: { groups: [v.groups, v.gname].filter(Boolean).join(', '), member: v.lastuser ?? '', gname: '' }, say: 'Group created, and the user is in it.' };
      case 'mkshare':
        if (!/^[D-Z]:\\/.test(String(v.folder))) return no('Not on C:, please. If the folder is full one day, Windows itself has no air to breathe. D:\\ ...');
        if (!has(v, 'sname')) return no('The share needs a name.');
        if (v.nperm === 'every') return no('Everyone with full control: also the intern, also the virus.');
        return { set: { share: v.sname!, rights: `${v.sperm}/${v.nperm}` }, say: 'The folder is online.' };
      case 'mkgpo':
        if (!/^\\\\[^\\]+\\[^\\]+/.test(String(v.redir))) return no('A path over the network begins with two backslashes: \\\\SRV01\\Home$');
        if (!v.rlink) return no('For whom should it count?');
        if (v.rlink === 'dc') return no('Those are the servers. Nobody writes letters on them.');
        return { set: { gpo: true }, say: 'Policy created and linked.' };
      case 'saveremote':
        if (v.open3389) return { ...no('Within an hour the whole world will be knocking on it. Remote Desktop only through the VPN. Close it again.'), set: { rsaved: false } };
        if (v.rwho === 'every') return no('Everyone? Also the ones who only want to print?');
        return { set: { rsaved: true }, say: 'Applied.' };
      case 'mkprinter':
        if (!inNet(v.pip, String(v.lan))) return no('Nobody answers at this address.');
        if (v.pdriver !== 'pcl') return no('With this driver only strange signs come out.');
        if (!has(v, 'pname')) return no('It needs a name. "Printer" is not a name.');
        return { set: { printer: v.pname! }, say: `${v.pname} has been added${v.pshare ? ', shared' : ''}${v.pdeploy ? ', and tomorrow everybody in Sales has it' : ''}.` };
      default:
        return v.printer ? { set: { tested: true }, say: 'Something is humming on the second floor. Page is out.' } : no('Which printer? There is none yet.');
    }
  },
};

export const RIGS: Record<RigId, Rig> = { bios, stick, setup, devices, router, server, tracker, bnrs, store };
