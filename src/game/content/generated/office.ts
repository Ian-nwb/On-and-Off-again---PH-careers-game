import type { Ctx } from '../../engine/def';
import type { PersonId } from '../../engine/types';
import { DC1, DC2, account, act, lease, setRow } from '../../engine/world';
import { PEOPLE } from '../people';
import type { Family } from './kit';

/** Everyone with a desk in the tower. */
export const TOWER: PersonId[] = ['victoria', 'arturo', 'priya', 'theo', 'bea', 'cora', 'ramon', 'nina', 'dennis', 'jaz', 'marco', 'fe', 'dong'];
export const LAPTOPS: PersonId[] = ['victoria', 'arturo', 'priya', 'bea', 'jaz', 'marco', 'nina'];

const online = (c: Ctx) => {
  const who = c.w.dev.owner;
  Object.assign(c.w.dev.nic, { link: true, ...lease(c.w.dev.vlan, who) });
  c.w.dev.reach = 'remote';
  c.w.dev.reachNote = '';
};
const offline = 'The PC is offline, so you talk and they type.';

export const net: Family = {
  id: 'net',
  name: 'No internet',
  who: TOWER,
  openings: [
    { channel: 'phone', subject: 'No internet', body: 'Hi, {first} here. Nothing opens on my computer. No Hub, no websites, nothing. The person next to me is fine and is telling me so.' },
    { channel: 'phone', subject: 'Offline', body: "It's {first}. I am offline. Not in a peaceful way. I have a call in half an hour and nothing loads." },
    { channel: 'portal', subject: 'My PC has no connection', body: 'Nothing loads on my PC since this morning. Sent from my phone. My neighbour has internet. {name}.' },
  ],
  triage: [3, 1],
  triageWhy: 'One person who cannot work. Low impact, high urgency: P3.',
  skills: ['network'],
  kb: ['ipconfig', 'dns', 'rogue', 'vpn'],
  questions: [
    { id: 'icon', say: 'What does the network icon look like?' },
    { id: 'lights', say: 'Is there a light where the network cable goes in?' },
    { id: 'browser', say: 'What does the browser say, exactly?' },
    { id: 'change', say: 'Did anything change since it last worked?' },
    {
      id: 'reseat',
      say: 'Pull the network cable out and push it back in until it clicks. Then the same at the wall.',
      text: (w) => (w.dev.nic.name === 'Wi-Fi' ? 'What cable? I am on the Wi-Fi. I am a free person.' : 'Click. And click. It looks tidier now. Nothing else changed.'),
    },
    {
      id: 'plane',
      say: 'Look for a key with a little plane on it, and press it once.',
      text: 'Now there is a plane on my screen. I pressed it again and it left. Nothing else changed.',
    },
  ],
  joke: { say: 'Have you tried a book?', replies: ['I have tried coffee. That is as far as I go.', 'Is the book connected to the Hub?'], mood: -4 },
  days: [
    { title: 'The internet is down', line: 'It is not. But somebody will say so.' },
    { title: 'Is it plugged in?', line: 'Nobody likes the question. Ask it nicely.' },
    { title: 'Layer by layer', line: 'Cable, address, name, browser. In that order.' },
  ],
  works: ['It loads! All of it! Even the things I did not miss.', 'I am back. I have 40 messages. Can you turn it off again?'],
  broken: ['Still nothing.', 'No. The little circle goes round and round.'],
  vague: { text: 'No internet on one PC. Fixed.', why: 'Five different things look exactly like this. Which one was it?' },
  firstHint: 'Do not guess. ipconfig tells you which half of the problem you are in: no link, no address, or an address but no names.',
  interview: {
    q: 'A user says "the internet is down". Walk me through it.',
    hits: [
      'Scope: one user, one area or everyone',
      'Link: lights, cable, Wi-Fi, airplane mode',
      'Address: ipconfig. 169.254 means no DHCP',
      'Names: ping an IP address, then a name. IP works and name fails means DNS',
      'Browser only: look at the proxy',
    ],
  },
  causes: [
    {
      id: 'lease',
      setup(w) {
        Object.assign(w.dev.nic, { apipa: true, ip: '169.254.18.201', mask: '255.255.0.0', gw: null, dhcpServer: null, dns: [] });
        w.dev.reach = 'voice';
        w.dev.reachNote = offline;
      },
      replies: {
        icon: { text: 'A globe with a little "no" sign.', clue: 'Windows says there is no internet access' },
        lights: { text: 'Yes. Green, blinking, very busy.', clue: 'Link lights are on' },
        browser: { text: '"No internet". And a dinosaur.', clue: 'Browser says there is no internet' },
        change: { text: 'No. I switched it on and this is what I got.', clue: 'It has been like this since start-up' },
      },
      on: {
        'cmd:ipconfig': (c) => {
          if (c.w.dev.nic.apipa) c.clue('Address is 169.254.18.201, so no DHCP server answered');
        },
        'cmd:ipconfig /renew': (c) => {
          c.w.dev.reach = 'remote';
          c.w.dev.reachNote = '';
        },
      },
      then: {
        restarted(c) {
          online(c);
          c.sys('Back up, with a proper address this time.');
        },
      },
      fixed: (w) => !w.dev.nic.apipa && !!w.dev.nic.ip?.startsWith('10.20.'),
      note: 'One PC offline. Link lights on, ipconfig showed 169.254.18.201, so no DHCP lease. ipconfig /renew gave it a 10.20 address. {first} confirmed.',
      hint: '169.254 means nobody answered when it asked for an address. Ask again: ipconfig /renew.',
      debrief: { title: 'Link yes, lease no', body: 'Lights on and a 169.254 address: the cable is fine, the DHCP lease is missing. Renew it. If it comes back tomorrow, look at the switch port or the DHCP server.' },
      par: 9,
    },
    {
      id: 'cable',
      setup(w) {
        Object.assign(w.dev.nic, { name: 'Ethernet', desc: 'Gigabit Ethernet', link: false, ip: null, gw: null, dhcpServer: null, dns: [] });
        w.dev.reach = 'voice';
        w.dev.reachNote = offline;
      },
      replies: {
        icon: { text: 'A globe with a little "no" sign.', clue: 'Windows says there is no internet access' },
        lights: { text: 'There are two tiny windows. Both dark.', clue: 'No link lights on the network port' },
        browser: { text: '"No internet". And a dinosaur.', clue: 'Browser says there is no internet' },
        change: { text: 'The cleaners were here last night. My desk has never looked this good.', clue: 'The desk was cleaned last night' },
        reseat: { text: 'Click. And... click. Oh! Now there are lights.', clue: 'The cable was loose at the wall', mood: 5, do: online },
      },
      on: {
        'cmd:ipconfig': (c) => {
          if (!c.w.dev.nic.link) c.clue('ipconfig says: Media disconnected');
        },
      },
      then: { restarted: (c) => c.sys('Back up. Still no lights on the network port.') },
      fixed: (w) => w.dev.nic.link && !!w.dev.nic.ip,
      note: 'One PC offline. No link lights, ipconfig showed "Media disconnected". Network cable was loose at the wall after the desk was cleaned. Reseated both ends, link is back, {first} confirmed.',
      hint: '"Media disconnected" is the cable. Have them reseat it at both ends.',
      debrief: { title: 'Start at the bottom', body: '"Media disconnected" means there is no link at all, so no command will help. Have them pull the cable out and plug it back in until it clicks. It fixes the loose ones, and nobody has to admit anything.' },
      par: 8,
    },
    {
      id: 'dns',
      setup(w) {
        w.dev.nic.dnsManual = true;
        w.dev.nic.dns = ['10.20.0.99'];
        setRow(w, 'network', 'dns', { value: 'Manual: 10.20.0.99', tone: 'warn', actions: [act('auto', 'Set to automatic', 1)] });
      },
      replies: {
        icon: { text: 'It looks normal. That is the insulting part.', clue: 'Windows thinks it is connected' },
        lights: { text: 'Lights, yes. Very cheerful.', clue: 'Link lights are on' },
        browser: { text: '"This site can\'t be reached." For every site.', clue: 'The browser cannot find any site by name' },
        change: { text: 'My cousin helped me with a "network thing" last weekend. He is very good with televisions.', clue: 'Somebody changed the network settings by hand' },
      },
      on: {
        'cmd:ipconfig /all': (c) => {
          if (c.w.dev.nic.dnsManual) c.clue('DNS server is 10.20.0.99. Ours are 10.20.0.10 and 10.20.0.11');
        },
        'cmd:nslookup': (c) => {
          if (c.w.dev.nic.dnsManual) c.clue('nslookup gets no answer from its DNS server');
        },
        'cmd:ping 8.8.8.8': (c) => c.clue('Addresses answer, so the connection itself works'),
        'app:network/dns/auto': (c) => {
          c.w.dev.nic.dnsManual = false;
          c.w.dev.nic.dns = [DC1, DC2];
          setRow(c.w, 'network', 'dns', { value: 'Automatic (DHCP)', tone: 'ok', actions: [] });
          c.sys(`DNS is automatic again: ${DC1}, ${DC2}.`);
        },
      },
      fixed: (w) => w.dev.nic.dns.includes(DC1),
      note: 'One PC could not open any site by name. Ping to IP addresses worked, nslookup timed out. DNS was set by hand to 10.20.0.99, which no longer exists. Set back to automatic, {first} confirmed.',
      hint: 'It has an address, so test names: ping 8.8.8.8 and then nslookup. Then look at which DNS server it asks.',
      debrief: { title: 'Names, not network', body: 'Ping an address, then ping a name. If only the name fails, the network is fine and the DNS setting is not. DNS typed in by hand survives every restart, so somebody has to take it out again.' },
      par: 10,
    },
    {
      id: 'proxy',
      setup(w) {
        setRow(w, 'network', 'proxy', { value: 'On: 127.0.0.1:8899', tone: 'warn', actions: [act('off', 'Turn the proxy off', 1)] });
        w.flags.proxy = true;
      },
      replies: {
        icon: { text: 'It looks normal. That is the insulting part.', clue: 'Windows thinks it is connected' },
        lights: { text: 'Lights, yes. Very cheerful.', clue: 'Link lights are on' },
        browser: { text: '"There is something wrong with the proxy server, or the address is incorrect."', clue: 'Browser error mentions a proxy server' },
        change: { text: 'I removed a free VPN app yesterday. It kept showing me ads for a different VPN app.', clue: 'A free VPN app was removed yesterday' },
      },
      on: {
        'app:network/proxy/off': (c) => {
          c.flag('proxy', false);
          setRow(c.w, 'network', 'proxy', { value: 'Off', tone: 'ok', actions: [] });
          c.sys('Proxy is off. Pages are loading again.');
        },
        'cmd:ping': (c) => c.clue('Ping works, so only the browser is affected'),
        'cmd:nslookup': (c) => c.clue('Names resolve normally, so it is not DNS'),
      },
      fixed: (w) => w.flags.proxy === false,
      note: 'Browsers on one PC failed with a proxy error, while ping and nslookup worked. A removed VPN app had left a proxy at 127.0.0.1:8899 behind. Turned the proxy off, sites open, {first} confirmed.',
      hint: 'Ping works, names work, only browsers fail. Read the browser error again and look at the network settings.',
      debrief: { title: 'When only the browser is broken', body: 'Ping and nslookup go straight out, browsers go through the proxy if one is set. Bad VPN and ad-block apps leave a dead one behind. If everything works except web pages, look there.' },
      par: 10,
    },
    {
      id: 'plane',
      who: LAPTOPS,
      setup(w) {
        Object.assign(w.dev.nic, { name: 'Wi-Fi', desc: 'Wi-Fi 6E AX211 160MHz', link: false, ip: null, gw: null, dhcpServer: null, dns: [] });
        w.dev.reach = 'voice';
        w.dev.reachNote = offline;
      },
      replies: {
        icon: { text: 'A tiny plane. I thought that was a decoration.', clue: 'The icon is a plane: airplane mode' },
        lights: { text: 'There is no cable. It is a laptop. It is free.', clue: 'The laptop uses Wi-Fi, not a cable' },
        browser: { text: '"No internet". And a dinosaur.', clue: 'Browser says there is no internet' },
        change: { text: 'I cleaned the keyboard this morning. Quite thoroughly.', clue: 'The keyboard was wiped this morning' },
        plane: { text: 'Oh. The plane is gone and the Wi-Fi is back. I would like to never speak of this.', clue: 'Airplane mode was on', mood: 5, do: online },
      },
      on: {
        'cmd:ipconfig': (c) => {
          if (!c.w.dev.nic.link) c.clue('Wi-Fi adapter says: Media disconnected');
        },
      },
      then: { restarted: (c) => c.sys('Back up. The Wi-Fi is still off.') },
      fixed: (w) => w.dev.nic.link && !!w.dev.nic.ip,
      note: 'Laptop offline. Wi-Fi adapter showed "Media disconnected" and there was a plane icon: airplane mode was on, probably from wiping the keyboard. Turned it off, Wi-Fi reconnected, {first} confirmed.',
      hint: 'A laptop on Wi-Fi with "Media disconnected". What does the icon look like? There is a key for that.',
      debrief: { title: 'The key nobody pressed', body: 'Airplane mode is one careless wipe away on most laptops. "Media disconnected" on a Wi-Fi adapter means the radio is off or out of range, so ask about the icon before you touch any settings.' },
      par: 8,
    },
  ],
};

export const signin: Family = {
  id: 'signin',
  name: "Can't sign in",
  who: TOWER,
  openings: [
    { channel: 'phone', subject: "Can't sign in", body: "Good morning, this is {first}. I can't sign in. I typed it slowly. I typed it angrily. It does not want me." },
    { channel: 'phone', subject: 'Computer will not let me in', body: "Hi, {first}, {role}. My computer won't let me in and it worked fine the last time. I'm standing here with a coffee and no purpose." },
    { channel: 'portal', subject: 'Cannot get into my computer', body: 'I cannot sign in to Windows. Sent from my phone. Please help, I have work to do. {name}.' },
  ],
  triage: [3, 1],
  triageWhy: 'One person who cannot work at all. Low impact, high urgency: P3.',
  skills: ['accounts'],
  kb: ['unlock', 'verify', 'clock', 'lockouts'],
  questions: [
    { id: 'message', say: 'Can you read me the exact message?' },
    { id: 'change', say: 'Did you change your password lately?' },
    { id: 'away', say: 'When did you last sign in without trouble?' },
    {
      id: 'hr',
      say: 'I will ask HR if this account should be active right now.',
      text: 'HR? What did I do?',
      mood: -4,
      do: (c) => c.other('Nina Osei, HR', `${PEOPLE[c.w.dev.owner].first} works here, yes. Is this a quiz?`),
    },
  ],
  joke: { say: 'Are you sure you work here?', replies: ['On a day like this? Not entirely.', 'I have a mug with my name on it.'], mood: -5 },
  days: [
    { title: 'Passwords and other sorrows', line: 'Locked, expired, disabled. Three words, three buttons.' },
    { title: 'Who goes there', line: 'Read the exact message. Then check who is calling.' },
  ],
  works: ['I am in! It even said welcome.', 'That did it. Thank you. My coffee is still warm.'],
  broken: ['No. Same message.', 'It still does not want me.'],
  vague: { text: 'Sign-in problem. Solved.', why: 'Locked, expired, disabled and a wrong clock all look like this. Which one was it, and did you check who called?' },
  firstHint: 'The exact message names the problem: locked, expired, disabled or time. Get them to read it out, word for word.',
  interview: {
    q: "A user can't log in. What do you ask, and what do you check?",
    hits: [
      'The exact error message, word for word',
      'Verify who they are before changing anything',
      'In the directory: locked, disabled, expired, last password change',
      'Fix only what is wrong. A reset is not the answer to everything',
    ],
  },
  causes: [
    {
      id: 'locked',
      setup(w, who) {
        const a = account(w, who);
        a.locked = true;
        a.badPwd = 5;
        a.pwdSet = 'Yesterday, 16:40';
        a.lockouts = [{ time: 'Today, 07:58', caller: w.dev.host }];
        w.dev.reach = 'none';
        w.dev.reachNote = 'Nobody is signed in on that PC.';
      },
      replies: {
        message: { text: '"The referenced account is currently locked out and may not be logged on to."', clue: 'Message says: locked out' },
        change: { text: 'Yesterday afternoon. I am rather proud of the new one.', clue: 'New password since yesterday' },
        away: { text: 'Yesterday. Before I got creative with my password.', clue: 'It worked until yesterday' },
      },
      on: {
        'dir:reset': (c) => {
          c.say('But I know my password! I just typed the old one a few times.', -8);
          c.miss('reset');
        },
      },
      fixed: (w) => !w.people[0]!.locked,
      note: 'Account locked after 5 wrong attempts, the old password was typed after a change yesterday. Caller verified, account unlocked, no reset needed. {first} signed in.',
      hint: 'Locked out means they know the password but tried the wrong one too often. Verify, then unlock.',
      debrief: { title: 'Fingers remember the old one', body: 'The day after a password change is lockout day. Verify, unlock, and remind them about the phone and any other PC that still has the old password.' },
      par: 9,
    },
    {
      id: 'expired',
      setup(w, who) {
        const a = account(w, who);
        a.pwdSet = '91 days ago, expired';
        w.dev.reach = 'none';
        w.dev.reachNote = 'Nobody is signed in on that PC.';
      },
      replies: {
        message: { text: '"Your password has expired and must be changed." I change it, and then it says it cannot update it.', clue: 'Message says: password expired, and the change fails' },
        change: { text: 'It has been asking me to. For a while. I kept pressing Later.', clue: 'Ignored the reminders to change it' },
        away: { text: 'Friday. It worked on Friday.', clue: 'It worked until Friday' },
      },
      fixed: (w) => w.people[0]!.pwdSet === 'Just now',
      note: 'Password had expired after 90 days and the change at the sign-in screen failed. Caller verified, temporary password set, must change at next sign-in. {first} chose a new one and is in.',
      hint: 'Not locked, expired. Here a reset is the right tool, after you have verified the caller.',
      debrief: { title: 'This one needs the reset', body: 'Expired is the case where Reset password is right: verify, set a temporary password, tick "must change at next sign-in", and never send it by email. Unlocking an account that is not locked does nothing.' },
      par: 9,
    },
    {
      id: 'disabled',
      who: TOWER.filter((x) => x !== 'nina' && x !== 'victoria'),
      setup(w, who) {
        const a = account(w, who);
        a.enabled = false;
        a.sessions = 0;
        a.signins = [{ time: '3 months ago', place: 'Office network', app: 'Windows sign-in', ok: true }];
        a.pwdSet = '94 days ago';
        w.dev.reach = 'none';
        w.dev.reachNote = 'Nobody is signed in on that PC.';
      },
      replies: {
        message: { text: '"Your account has been disabled. Please see your system administrator." Is that you?', clue: 'Message says: account disabled' },
        change: { text: 'No. I have not even thought about it in three months.', clue: 'No password change' },
        away: { text: 'Three months ago. I was on leave, today is my first day back. I missed the coffee.', clue: 'Back today after three months of leave' },
        hr: { text: 'Of course. Say hello to Nina.', do: (c) => c.wait(6, 'Waiting for HR to confirm', 'hr') },
      },
      then: {
        hr(c) {
          c.flag('approved');
          c.other('Nina Osei, HR', `Yes, ${PEOPLE[c.w.dev.owner].first} is back as of today. Please switch it on again.`);
          c.clue('HR confirmed the return from leave');
        },
      },
      on: {
        'dir:enable': (c) => {
          if (!c.w.flags.approved) c.strike('Enabled an account that was disabled on purpose, without asking HR.');
        },
        'dir:reset': (c) => {
          c.say('That changed nothing. Same message.', -5);
          c.miss('reset');
        },
      },
      fixed: (w) => w.people[0]!.enabled,
      note: 'Account was disabled during three months of leave. Caller verified, HR (Nina Osei) confirmed the return today, account enabled. {first} signed in.',
      hint: 'Disabled is not an accident. Somebody switched it off for a reason, so ask HR before you switch it on.',
      debrief: { title: 'Disabled means on purpose', body: 'Accounts get disabled for leave, for leavers and for investigations. From the desk you cannot tell which, and the caller may not tell you. One question to HR protects you and the company.' },
      par: 10,
    },
    {
      id: 'clock',
      setup(w) {
        w.dev.wrongClock = 'Mon 03/09/2026 04:12';
        w.dev.reach = 'voice';
        w.dev.reachNote = 'The remote tool refuses the connection, something about certificate dates.';
      },
      replies: {
        message: { text: '"There is a time and/or date difference between the client and server." Very philosophical.', clue: 'Message says: time difference between client and server' },
        change: { text: 'No. Same one, still good.', clue: 'No password change' },
        away: { text: 'Before the weekend. They switched off the power on our side of the floor.', clue: 'The power was off over the weekend' },
      },
      on: {
        'cmd:date': (c) => {
          if (c.w.dev.wrongClock) c.clue('The PC thinks it is 9 March');
        },
        'cmd:w32tm /resync': (c) => {
          c.w.dev.reach = 'remote';
          c.w.dev.reachNote = '';
          c.say('The clock jumped! Now it knows what day it is. That makes one of us.', 4);
        },
      },
      fixed: (w) => w.dev.wrongClock === null,
      note: 'Sign-in failed with "time difference between the client and server". PC clock was wrong after a power cut. Resynced with w32tm /resync, sign-in works, {first} confirmed. Will check the CMOS battery if it happens again.',
      hint: 'The account is fine. The message is about time, so ask the PC for the date and resync it.',
      debrief: { title: 'Not a password problem', body: 'Kerberos refuses to sign anyone in when the clocks differ by more than five minutes. The account looks perfect in the Directory because it is. Fix the time, not the user.' },
      par: 8,
    },
  ],
};

const gerald = (c: Ctx, value: string, text: string) => {
  c.flag('prints');
  setRow(c.w, 'printers', 'default', { value, tone: 'ok', actions: [] });
  c.sys(text);
};

export const print: Family = {
  id: 'print',
  name: 'Nothing prints',
  who: TOWER.filter((x) => x !== 'arturo' && x !== 'victoria'),
  openings: [
    { channel: 'phone', subject: 'Nothing comes out of the printer', body: 'Hi, {first}. I print and nothing comes out. I pressed Print once. Then I pressed it eleven more times.' },
    { channel: 'portal', subject: 'Printing does not work', body: 'My document does not print. It is one page. I need it this afternoon. {name}.' },
    { casual: true, channel: 'chat', subject: 'printer??', body: "hi, my printing isn't printing. {first}" },
  ],
  triage: [3, 2],
  triageOk: [[3, 3]],
  triageWhy: 'One person, one document, other work goes on. Low impact, medium urgency: P4.',
  skills: ['hardware'],
  kb: ['printing', 'slow', 'nosignal', 'ipconfig'],
  questions: [
    { id: 'where', say: 'Does the page come out anywhere at all?' },
    { id: 'others', say: 'Can the people around you print?' },
    { id: 'panel', say: "What does the printer's own screen say?" },
    { id: 'message', say: 'Does your computer show any message?' },
    {
      id: 'door',
      say: 'Open door C on the printer, look for stuck paper, and pull it out slowly.',
      cost: 2,
      text: 'There is a door C! There is no paper in it. There is a sticker from 2011.',
    },
  ],
  joke: { say: 'Have you apologised to the printer?', replies: ['It should apologise to me.', 'Do you think that would help? I am ready to try.'], mood: 1 },
  days: [
    { title: 'Printers have opinions', line: 'Gerald has been thinking about you.' },
    { title: 'Paper is a mistake', line: 'It is the printer, or it is the PC. Find out which.' },
  ],
  works: ['It prints! Twelve copies. I may have caused that.', 'Paper! Warm paper! Thank you.'],
  broken: ['Nothing. He is just looking at me.', 'Still no paper.'],
  vague: { text: 'Printer problem, sorted.', why: 'Which printer, what was wrong, and on whose side? Printers are half your tickets, so be exact.' },
  firstHint: 'Split it: is it the printer, or is it this one PC? Ask if others can print, then look at Printers and Services.',
  interview: {
    q: "One user can't print, everyone else can. What do you check?",
    hits: [
      'Which printer is the default, and is it the right one',
      'Is the printer set to offline on that PC',
      'Is the Print Spooler service running, any stuck jobs',
      'Only then the driver, by removing and adding the printer again',
    ],
  },
  causes: [
    {
      id: 'default',
      setup(w) {
        setRow(w, 'printers', 'default', { value: 'HH-PRN-05 (fifth floor)', tone: 'warn', actions: [act('gerald', 'Set HH-PRN-03 "Gerald" as default', 1)] });
      },
      replies: {
        where: { text: 'Now that you say it. Somebody from the fifth floor called me about a recipe.', clue: 'The pages come out on the fifth floor' },
        others: { text: 'Yes. Everybody. They are not even trying.', clue: 'Everyone else can print' },
        panel: { text: '"Ready." He looks innocent, for once.', clue: 'The printer is ready' },
        message: { text: 'No message. It says it printed.', clue: 'The PC thinks the page was printed' },
      },
      on: { 'app:printers/default/gerald': (c) => gerald(c, 'HH-PRN-03 "Gerald"', 'Default printer set back to Gerald.') },
      fixed: (w) => w.flags.prints === true,
      note: 'Pages were going to HH-PRN-05 on the fifth floor because the default printer had changed. Set the default back to HH-PRN-03, test page OK, {first} confirmed.',
      hint: 'The page does come out, just not here. Which printer is the default on that PC?',
      debrief: { title: 'It printed. Somewhere', body: 'Windows can switch the default printer to the last one used. If there is no error and no paper, ask whose printer is getting it. Turn off "Let Windows manage my default printer" and it stays put.' },
      par: 8,
    },
    {
      id: 'spooler',
      setup(w) {
        w.dev.spooler = 'Stopped';
        setRow(w, 'services', 'spooler', { value: 'Stopped', tone: 'bad', actions: [act('restart', 'Start', 1)] });
      },
      replies: {
        where: { text: 'Nowhere. I looked on two floors.', clue: 'The pages do not come out anywhere' },
        others: { text: 'Yes. Everybody. They are not even trying.', clue: 'Everyone else can print' },
        panel: { text: '"Ready." He looks innocent, for once.', clue: 'The printer is ready' },
        message: { text: '"The local print spooler service is not running." I do not know what a spooler is, but I am sorry for its loss.', clue: 'Message: the print spooler service is not running' },
      },
      on: {
        'app:services/spooler/restart': (c) => {
          c.w.dev.spooler = 'Running';
          setRow(c.w, 'services', 'spooler', { value: 'Running', tone: 'ok' });
          c.sys('Print Spooler started. Twelve jobs left the PC at once.');
        },
        'cmd:net start spooler': (c) => c.sys('Twelve jobs left the PC at once.'),
      },
      then: {
        restarted(c) {
          c.w.dev.spooler = 'Running';
          setRow(c.w, 'services', 'spooler', { value: 'Running', tone: 'ok' });
          c.sys('Back up, and the Print Spooler started with it.');
        },
      },
      fixed: (w) => w.dev.spooler === 'Running',
      note: 'One PC could not print, everyone else could. Print Spooler service on that PC was stopped. Started it, waiting jobs printed, {first} confirmed.',
      hint: 'Others can print, so it is this PC. Which Windows service carries print jobs?',
      debrief: { title: 'The service behind the button', body: 'Every print job goes through the Print Spooler service on the PC. If it is stopped, nothing leaves. Start it, and if it keeps stopping, look for one broken job or driver.' },
      par: 8,
    },
    {
      id: 'jam',
      setup(w) {
        setRow(w, 'printers', 'default', { value: 'HH-PRN-03 "Gerald": paper jam, door C', tone: 'bad' });
      },
      replies: {
        where: { text: 'Nowhere. I looked on two floors.', clue: 'The pages do not come out anywhere' },
        others: { text: 'No. There is a small crowd here now. We are bonding.', clue: 'Nobody can print on this printer' },
        panel: { text: '"Paper jam. Open door C." There is a door C?', clue: "The printer's screen says: paper jam, door C" },
        message: { text: 'It says the document is waiting.', clue: 'The jobs are waiting in the queue' },
        door: {
          text: 'It fought back. I won. He is making noises. He is printing!',
          clue: 'The jammed sheet is out',
          mood: 8,
          do: (c) => gerald(c, 'HH-PRN-03 "Gerald"', 'Printer reports: ready.'),
        },
      },
      fixed: (w) => w.flags.prints === true,
      note: 'HH-PRN-03 stopped for everyone with "Paper jam, door C". Talked {first} through opening door C and removing the sheet. Printer ready, waiting jobs came out.',
      hint: 'Nobody can print there, so look at the printer, not the PC. What is on its screen?',
      debrief: { title: 'Read the printer first', body: 'If everyone at one printer is stuck, the PC is not the place to look. Its own screen usually says what it wants. Pull jammed paper slowly in the direction it travels, so it does not tear and jam again.' },
      par: 8,
    },
    {
      id: 'offline',
      setup(w) {
        setRow(w, 'printers', 'default', { value: 'HH-PRN-03 "Gerald": Use Printer Offline is on', tone: 'warn', actions: [act('online', 'Turn off Use Printer Offline', 1)] });
      },
      replies: {
        where: { text: 'Nowhere. I looked on two floors.', clue: 'The pages do not come out anywhere' },
        others: { text: 'Yes. Everybody. They are not even trying.', clue: 'Everyone else can print' },
        panel: { text: '"Ready." He looks innocent, for once.', clue: 'The printer is ready' },
        message: { text: 'The printer looks grey in the list. Greyer than usual.', clue: 'The printer is greyed out on this PC' },
      },
      on: { 'app:printers/default/online': (c) => gerald(c, 'HH-PRN-03 "Gerald"', 'The printer is online again on this PC. The waiting jobs are printing.') },
      fixed: (w) => w.flags.prints === true,
      note: 'One PC could not print, others could. "Use Printer Offline" was switched on for HH-PRN-03 on that PC. Turned it off, jobs printed, {first} confirmed.',
      hint: 'Others can print, and the printer is grey on this PC only. Look at how Windows has it set.',
      debrief: { title: 'Offline, but only for you', body: 'Windows can mark a printer as offline on one PC while it happily prints for everybody else. One tick in the queue window, and it is easy to set by accident.' },
      par: 8,
    },
  ],
};
