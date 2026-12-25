import type { BlankJob, CallJob, ChainJob, CountJob, EncodeJob, HuntJob, InboxJob, LogRow, LogsJob, MatchJob, StoryJob, WriteJob } from '../../work/types';
import { wing } from './labs';

/* ------------------------------------------------------------ Monday */

const cable: HuntJob = {
  kind: 'hunt',
  id: 'nw-cable',
  title: 'Eight cables, freshly made',
  who: 'lito',
  brief: 'I made these on the roof, in the rain. The tester says which wire comes out where. All of them should be T568B at both ends, one to one. Which ones do I have to do again? Be honest. I can take it.',
  minutes: 5,
  learn: 'nw-copper',
  ask: 'Three of the eight cables are wrong. Tap them.',
  source: { look: 'note', head: 'How to read it', text: ['1-1 means: wire 1 at this end comes out at 1 at the other end.', 'A dash without a number means: nothing arrives.'] },
  lines: ['Desk 1:   1-1 2-2 3-3 4-4 5-5 6-6 7-7 8-8', 'Desk 2:   1-1 2-2 3-6 4-4 5-5 6-3 7-7 8-8', 'Desk 3:   1-1 2-2 3-3 4-4 5-5 6-6 7-7 8-8', 'Printer:  1-1 2-2 3-3 4-4 5-5 6-6 7-  8-8', 'Camera:   1-1 2-2 3-3 4-4 5-5 6-6 7-7 8-8', 'Phone 1:  1-1 2-2 3-3 4-4 5-5 6-6 7-7 8-8', 'Phone 2:  1-2 2-1 3-3 4-4 5-5 6-6 7-7 8-8', 'Door:     1-1 2-2 3-3 4-4 5-5 6-6 7-7 8-8'],
  wrong: [
    { at: 1, why: 'Desk 2: green is swapped, 3 and 6. The most popular mistake in the world.' },
    { at: 3, why: 'Printer: wire 7 does not arrive. It was probably not all the way in the plug.' },
    { at: 6, why: 'Phone 2: 1 and 2 are swapped, white-orange and orange.' },
  ],
  after: 'Three of eight. In the rain! That is not so bad. Okay, it is. Hand me the pliers.',
};

const label: EncodeJob = {
  kind: 'encode',
  id: 'nw-label',
  title: 'What is written on the closet door',
  who: 'lito',
  brief: 'On the inside of the door somebody has written down everything with a pencil. For eleven years. I have taken photos. Can you type it into the list? Then we can paint the door at last.',
  minutes: 9,
  learn: 'nw-paper',
  form: [
    { id: 'room', label: 'Room' },
    { id: 'panel', label: 'Panel, like P1-07' },
    { id: 'port', label: 'Switch port, 1 to 48', type: 'number' },
    { id: 'vlan', label: 'VLAN', type: 'pick', options: ['10 clinic', '20 phones', '50 cameras', '99 management'] },
  ],
  records: [
    { paper: { look: 'note', head: 'Pencil, 2015', hand: ['Reception', 'panel P1-03', 'port 3', 'VLAN 10'] }, is: { room: 'Reception', panel: 'P1-03', port: '3', vlan: '10 clinic' } },
    { paper: { look: 'note', head: 'Pencil, 2018', hand: ['X-ray', 'P1-11, was P1-10', 'port 11', '10'] }, is: { room: 'X-ray', panel: 'P1-11', port: '11', vlan: '10 clinic' } },
    { paper: { look: 'note', head: 'Pen, 2021', hand: ['Camera yard', 'P2-05', 'port 29', 'cameras'] }, is: { room: 'Camera yard', panel: 'P2-05', port: '29', vlan: '50 cameras' } },
    { paper: { look: 'note', head: 'Pencil, 2023', hand: ['Kitchen phone', 'P2-0 (coffee stain)', 'port 31', '20'] }, is: { room: 'Kitchen phone', panel: '?', port: '31', vlan: '20 phones' } },
  ],
  rules: ['If something is crossed out or "was", the newer one counts', 'Not readable: mark it. Lito walks there and looks', 'Panel always with two digits: P1-07'],
  after: 'The kitchen is P2-06. I have followed the cable with my finger, from the ceiling to the closet. And now: white paint! Goodbye, 2015.',
};

const client: CallJob = {
  kind: 'call',
  id: 'nw-client',
  title: 'The reception is offline',
  who: 'f:Tess Marquez',
  channel: 'phone',
  brief: 'I have two lines at the same time. Take the clinic, please. Tess at the reception. In the monitoring the switch is green, so it cannot be everything.',
  minutes: 8,
  learn: 'nw-method',
  mood: 44,
  hello: 'The internet is broken! I have eleven people here, and one of them is bleeding!',
  openings: [
    ['Halo-Halo Networks, this is Alex. That sounds stressful, I will help you right now. Is it only your computer, or others as well?', 1, 'Name, one sentence for her, and the first question right away.'],
    ['Have you restarted it?', 0.3, 'Perhaps later. First you want to know what is broken.'],
    ['The internet cannot be broken, it is very big.', 0, 'And the man goes on bleeding.'],
  ],
  verify: [
    ['Which company are you calling from?', 'Klinika Mabuti!', 'Klinika Mabuti'],
    ['And your customer number, please?', 'It is 4471.', '4471'],
  ],
  asks: [
    { q: 'Do the computers in the other rooms work?', a: 'Dr. Cruz is working. Only the two of us here at the reception are not.', need: true, mood: 4 },
    { q: 'What was different this morning?', a: 'Nothing! Well. The painters were here and moved the desk.', need: true },
    { q: 'What do the small lights at the network plug of your computer do?', a: 'Wait, I am crawling. There is nothing on. Nothing at all.', need: true },
    { q: 'Which version of Windows do you have?', a: 'The blue one?', no: 'Two computers go dark at the same time. It is not Windows.' },
  ],
  account: [{ name: 'Klinika Mabuti', rows: [['Switch SW-CLINIC-1', 'Online, 214 days'], ['Port 1, Reception', 'notconnect since 7:52'], ['Port 2, Dr. Cruz', 'connected'], ['Port 3, Reception 2', 'notconnect since 7:52'], ['Internet line', 'Online']] }],
  guide: [
    ['How big is the hole?', ['One device: cable, port, device', 'One room: a small switch or the sockets there', 'Everybody: router, line, DNS']],
    ['No light at the plug', ['Is the cable in, at the wall and at the PC?', 'Try another cable or another socket', 'Look at the port: notconnect means there is nothing at the other end']],
  ],
  say: [
    ['Eleven people, and somebody is bleeding. I will be quick, you tell me what you see.', 16, 'You have understood what her morning looks like.'],
    ['Please calm down first.', -18, 'Nobody in the history of the world has ever calmed down because of that.'],
    ['With us everything is green.', -10, 'Then it is her fault? That is what it sounds like.'],
  ],
  fixes: [
    { do: 'Let her follow the two cables from the desk to the wall: are they still in the socket?', ok: true, says: 'They are ... oh! Both are lying behind the desk. The painters! Wait. Click. Click. There are lights! It is loading!', why: 'Two ports dark since 7:52, painters at the desk. The cables had to be there.' },
    { do: 'Send Lito, he will be there in two hours', says: 'Two HOURS?', why: 'For two cables that she can plug in herself in ten seconds.' },
    { do: 'Restart the switch in the closet', says: 'Now Dr. Cruz is shouting as well.', why: 'It was working for everybody else. Until now.' },
    { do: 'Call the internet provider', says: 'And they will come to my desk?', why: 'The line is online. The problem is between the desk and the wall.' },
  ],
  close: [
    ['Both are green here as well. I will make a note that the cables get a holder, so that this cannot happen again. All the best to the man who is bleeding!', 1, 'Checked from your side, and one step further.'],
    ['Okay, next time look at the cable first.', 0, 'She found it. With you. Do not spoil it.'],
    ['Bye.', 0.3, 'Does it still work in five minutes? You could at least have looked.'],
  ],
  code: ['Cable or socket', 'Switch', 'Internet line', 'Wi-Fi'],
  notes: [
    ['Port 1 and 3 dark since 7:52, painters had moved the desk', true],
    ['Both cables were out of the wall, now connected, both ports up', true],
    ['Customer was hysterical', false],
    ['Internet was broken', false],
  ],
  after: 'He only needed a plaster, by the way. The bleeding one. And Tess has told everybody that you can see her desk from your office.',
};

/* ------------------------------------------------------------ Tuesday */

const subnet: CountJob = {
  kind: 'count',
  id: 'nw-subnet',
  title: 'Badong asks at the coffee machine',
  who: 'badong',
  brief: 'I always do this with new people. No computer, no app, only your head and a napkin. Look at this address, and tell me everything about it. If you can do that, you can do half of this job.',
  minutes: 8,
  learn: 'nw-find',
  paper: { look: 'note', head: 'On the napkin', rows: [['Address', '192.168.10.77'], ['Mask', '/27'], ['A little help', '/24 = 256 addresses, /25 = 128, /26 = 64, /27 = 32']] },
  asks: [
    { q: 'How many addresses does a /27 have?', is: 32, hint: 'It stands on the napkin.', why: '32. So the networks begin at 0, 32, 64, 96 ...' },
    { q: 'How many of them can devices use?', is: 30, hint: 'Minus the first and the last.', why: '32 - 2 = 30' },
    { q: 'In which network is .77? Only the last number: 192.168.10.?', is: 64, hint: 'The biggest multiple of 32 that is not bigger than 77.', why: '64 is the last one before 77. The network is 192.168.10.64' },
    { q: 'What is the last number of the broadcast address?', is: 95, hint: 'The next network begins at 96.', why: '96 - 1 = 95' },
    { q: 'And the first address that a device can have? Only the last number', is: 65, hint: 'One after the network.', why: '64 is the name, 65 the first house' },
  ],
  after: 'Without a calculator! Good. The next one gets a /23. Hehe. Drink your coffee.',
};

const poe: CountJob = {
  kind: 'count',
  id: 'nw-poe',
  title: 'The last camera stays dark',
  who: 'lito',
  brief: 'I have connected everything to the new switch, as it stands in the plan. Everything is on, only the last two cameras stay dark. I have changed the cables, twice. Is the switch broken?',
  minutes: 7,
  learn: 'nw-copper',
  paper: { look: 'note', head: 'Power over the cable', rows: [['Switch: budget altogether', '185 W'], ['Phones', '12, 7 W each'], ['Access points', '3, 25 W each'], ['Cameras', '4, 13 W each']] },
  asks: [
    { q: 'How many watts do the phones need together?', is: 84, unit: 'W', hint: '12 x 7.', why: '12 x 7 = 84 W' },
    { q: 'And the access points?', is: 75, unit: 'W', hint: '3 x 25.', why: '3 x 25 = 75 W' },
    { q: 'How much is left for the cameras?', is: 26, unit: 'W', hint: '185 minus 84 minus 75.', why: '185 - 84 - 75 = 26 W' },
    { q: 'How many cameras can run with that?', is: 2, unit: 'cameras', hint: '26 divided by 13.', why: '26 / 13 = 2. The other two stay dark. The switch is fine, it is only hungry' },
    { q: 'How many watts does the switch need at least so that all of them run?', is: 211, unit: 'W', hint: 'All together: 84 + 75 + 4 x 13.', why: '84 + 75 + 52 = 211 W. Take one with 370, then there is room for next year' },
  ],
  after: 'So it was not my cable! TWO times I climbed up there. I want that in writing. "It was not Lito."',
};

/* ------------------------------------------------------------ Wednesday */

const cake: MatchJob = {
  kind: 'match',
  id: 'nw-cake',
  title: 'A cake for the new school',
  who: 'badong',
  brief: 'A small school gets 10.20.0.0/24, not more. Everybody wants a piece. I have cut it already, but the names have fallen off. Which piece belongs to whom? As small as possible, but it has to be enough.',
  minutes: 9,
  level: 2,
  learn: 'nw-plan',
  left: {
    title: 'Who needs how much',
    rows: [
      ['lab', 'Computer room', '90 PCs'],
      ['staff', 'Teachers', '40 laptops'],
      ['cam', 'Cameras', '22'],
      ['srv', 'Servers', '9'],
      ['link', 'Between two routers', '2'],
    ],
  },
  right: {
    title: 'The pieces',
    rows: [
      ['p25', '10.20.0.0/25', '126 places'],
      ['p26', '10.20.0.128/26', '62 places'],
      ['p27', '10.20.0.192/27', '30 places'],
      ['p28', '10.20.0.224/28', '14 places'],
      ['p30', '10.20.0.240/30', '2 places'],
      ['q30', '10.20.0.244/30', '2 places'],
    ],
  },
  pairs: [['lab', 'p25'], ['staff', 'p26'], ['cam', 'p27'], ['srv', 'p28'], ['link', 'p30']],
  reasons: ['Stays free for later', 'Is too small', 'Overlaps with another one'],
  rest: { q30: 'Stays free for later' },
  end: { q: 'Which last number does the broadcast address of the teachers have? 10.20.0.?', is: 191, hint: 'Their network begins at 128 and has 64 addresses.', why: '128 + 64 - 1 = 191' },
  after: 'Nothing left over, nothing overlaps. And a small piece in the fridge. My wife cuts cake like that as well. I always get the /30.',
};

const boyet: StoryJob = {
  kind: 'story',
  id: 'nw-boyet',
  title: 'Somebody has brought his own router',
  who: 'marge',
  brief: 'At Baon half of the office is offline since ten, the other half works. And it is a different half every hour. The PCs have addresses that I have never seen: 192.168.0.something. We use 10.6. I am getting a headache.',
  minutes: 8,
  level: 2,
  learn: 'nw-lease',
  start: 'a',
  nodes: {
    a: {
      text: 'Addresses beginning with 192.168.0 in a network that uses 10.6. What do you think?',
      options: [
        { say: '"Somebody has connected a second box that also hands out addresses. Whoever hears it first gets a wrong one"', to: 'b', good: 1, why: 'A second DHCP server. That also explains why it is always different people.' },
        { say: '"Our DHCP server is broken"', to: 'b', good: 0.3, why: 'Half of the office still gets the right ones from it.' },
        { say: '"A virus"', to: 'b', good: 0.1, why: 'It is always a virus, until somebody looks.' },
      ],
    },
    b: {
      clock: '10:40',
      text: 'On a PC with a wrong address you type "ipconfig /all": gateway 192.168.0.1. And "arp -a" shows the MAC address of this gateway. How do you find the box?',
      options: [
        { say: 'On the switch: show mac address-table, and look for this MAC address. It says: port 17', to: 'c', good: 1, why: 'The switch knows behind which door everybody sits.' },
        { say: 'Walk through the office and look under all desks', to: 'c', good: 0.4, why: 'It works. With 60 desks you will also find three umbrellas and a sandwich from March.' },
        { say: 'Restart all switches', to: 'c', good: 0, why: 'And after that the box still hands out addresses.' },
      ],
    },
    c: {
      clock: '10:45',
      text: 'Port 17 is the warehouse. Boyet\'s corner. What do you do first?',
      options: [
        { say: 'Switch port 17 off, tell Marge, and then call Boyet', to: 'd', good: 1, why: 'First stop the damage, then talk. 30 people can work again.' },
        { say: 'Call Boyet and ask if he might have an idea', to: 'd', good: 0.5, why: 'Friendly. But he is at lunch, and it goes on until one.' },
        { say: 'Write a mail to everybody: "Private devices are forbidden!!!"', to: 'd', good: 0.1, why: 'Half of the people do not get mails at the moment.' },
      ],
    },
    d: {
      text: 'Boyet: "That is my old router from home! The WiFi in the warehouse is so bad, and I wanted to listen to music. It has only been standing here since ten." He is quite embarrassed.',
      options: [
        { say: '"Thank you for telling me. Then the warehouse needs a proper access point. I will write that down. And please take the box home"', good: 1, why: 'He had a real problem. If you solve it, he will not solve it himself again.' },
        { say: '"That will have consequences!"', good: 0.1, why: 'The next one will hide his box better.' },
        { say: '"No problem, leave it there, we will turn the port on again"', good: 0, why: 'And in ten minutes the headache comes back.' },
      ],
    },
  },
  after: 'An access point for the warehouse is ordered. And please switch on DHCP snooping, so that only OUR server may hand out addresses. It is one of those lines that you type once and never regret.',
};

/* ------------------------------------------------------------ Thursday */

const alarms: InboxJob = {
  kind: 'inbox',
  id: 'nw-alarms',
  title: 'Night shift: nine alarms',
  who: 'marge',
  brief: 'You are taking my night. Thank you! The machine shouts a lot. Not everything is worth getting somebody out of bed. But if you let the wrong one lie, I will read about it in the newspaper.',
  minutes: 8,
  learn: 'nw-eyes',
  rules: ['Wake somebody up: a site is offline, or it will be soon, or people depend on it at night', 'Ticket for the morning: it is broken, but nobody notices before eight', 'Keep an eye on it: it is odd. Look again in 15 minutes', 'Close it: planned, normal, harmless'],
  acts: ['Wake somebody up', 'Ticket for the morning', 'Keep an eye on it', 'Close it'],
  mails: [
    { from: 'Monitoring', subject: 'R-HOSPITAL does not answer', body: '01:12. Router of the Santa Rosa hospital, all lines down. The emergency room is open around the clock.', act: 'Wake somebody up', why: 'People there cannot wait until eight.' },
    { from: 'Monitoring', subject: 'SW-SCHOOL-2 port 14 down', body: '01:20. Port 14, description: "Teacher room, PC".', act: 'Close it', why: 'Somebody or something has switched off a PC. At night. In a school.' },
    { from: 'Monitoring', subject: 'R-SUKI-BAGUIO power supply 2 failed', body: '01:44. Power supply 1 is still running. The store opens at nine.', act: 'Ticket for the morning', also: ['Wake somebody up'], why: 'It still stands, on one leg. Somebody has to go there today, but not at two at night.' },
    { from: 'Monitoring', subject: 'Line at KUMUSTA at 97 percent', body: '02:05. Call center, 400 people on the phone with Ohio. The line has been nearly full for 20 minutes.', act: 'Wake somebody up', also: ['Keep an eye on it'], why: 'For them it is the middle of the day. If the line is full, 400 calls sound like robots.' },
    { from: 'Monitoring', subject: 'SW-CORE CPU 71 percent', body: '02:10. Usually 20 percent. For 3 minutes now.', act: 'Keep an eye on it', why: 'Odd. Perhaps the backup, perhaps the beginning of a loop. Look again in a few minutes.' },
    { from: 'Monitoring', subject: 'R-TIMBA-CEBU restarted', body: '02:30. Planned: change 2291, new software, 02:00 to 04:00. Badong is on it.', act: 'Close it', why: 'Planned, in its window, with Badong. Do not wake him, he is awake.' },
    { from: 'Monitoring', subject: 'AP-BAON-3 offline', body: '03:02. Access point in the meeting room of Baon. Nobody has been there since 19:00.', act: 'Ticket for the morning', why: 'Broken, but an empty meeting room can wait.' },
    { from: 'Monitoring', subject: 'Temperature in the closet of the clinic: 46 degrees', body: '03:25. An hour ago it was 31. The air conditioning does not report any more.', act: 'Wake somebody up', why: 'From 31 to 46 in an hour. In another hour everything in there switches itself off. Or worse.' },
    { from: 'Monitoring', subject: 'Clock on SW-EGGS is 4 minutes wrong', body: '04:10. The switch cannot reach the time server.', act: 'Ticket for the morning', also: ['Keep an eye on it'], why: 'Nobody notices it at night. But the logs are wrong, so somebody should look at it.' },
  ],
  after: 'Three calls, and all three were right. The air conditioning at the clinic had a gecko in it. A gecko! I have put it into the report. Under "cause".',
};

const L = (time: string, device: string, tag: string, port: string, msg: string): LogRow => ({ time, device, tag, port, msg });
const dig: LogsJob = {
  kind: 'logs',
  id: 'nw-dig',
  title: 'What happened at 9:14?',
  who: 'marge',
  brief: 'At a quarter past nine everything went dark at the clinic, and then came back in a strange way. The provider says: "Nothing happened with us." Here is what our devices wrote down. Find out the truth, politely.',
  minutes: 9,
  learn: 'nw-dark',
  fields: ['device', 'tag', 'port', 'msg'],
  rows: [
    L('08:41:10', 'SW-CLINIC-1', 'LINK-3-UPDOWN', 'Gi1/0/2', 'changed state to up'),
    L('09:02:33', 'SW-CLINIC-1', 'LINK-3-UPDOWN', 'Gi1/0/14', 'changed state to down'),
    L('09:02:41', 'SW-CLINIC-1', 'LINK-3-UPDOWN', 'Gi1/0/14', 'changed state to up'),
    L('09:14:07', 'R-CLINIC', 'LINK-3-UPDOWN', 'Gi0/1', 'changed state to down'),
    L('09:14:07', 'R-CLINIC', 'LINEPROTO-5-UPDOWN', 'Gi0/1', 'line protocol down'),
    L('09:14:08', 'R-CLINIC', 'TRACK-6-STATE', 'Gi0/1', 'main line lost, default route removed'),
    L('09:14:38', 'R-CLINIC', 'DIALER-6-BIND', 'Cell0/1', 'mobile backup is up'),
    L('09:14:39', 'R-CLINIC', 'TRACK-6-STATE', 'Cell0/1', 'default route over mobile'),
    L('09:31:55', 'SW-CLINIC-1', 'SYS-5-CONFIG_I', '-', 'configured by marge'),
    L('10:20:02', 'R-CLINIC', 'LINK-3-UPDOWN', 'Gi0/1', 'changed state to up'),
    L('10:20:09', 'R-CLINIC', 'LINK-3-UPDOWN', 'Gi0/1', 'changed state to down'),
    L('13:10:44', 'R-CLINIC', 'LINK-3-UPDOWN', 'Gi0/1', 'changed state to up'),
    L('13:10:45', 'R-CLINIC', 'LINEPROTO-5-UPDOWN', 'Gi0/1', 'line protocol up'),
    L('13:15:45', 'R-CLINIC', 'TRACK-6-STATE', 'Gi0/1', 'main line stable, default route back'),
    L('13:20:12', 'SW-CLINIC-1', 'LINK-3-UPDOWN', 'Gi1/0/2', 'changed state to down'),
  ],
  goals: [
    { text: 'Which port of the router leads to the provider? It went down at 9:14', is: ['Gi0/1', 'GigabitEthernet0/1', 'gi 0/1'], hint: 'device=R-CLINIC, the line at 09:14:07.', why: 'Gi0/1. The light on the line went out. That is not our side' },
    { text: 'How many seconds were they completely without internet, until the mobile line took over? From 09:14:07 to 09:14:39', is: ['32', '32 seconds'], hint: 'Count from "down" to "default route over mobile".', why: '32 seconds. The spare wheel has worked' },
    { text: 'At 10:20 the line came back for a moment. How many seconds?', is: ['7', '7 seconds'], hint: 'port=Gi0/1, the two lines at 10:20.', why: 'Seven seconds. Somebody was working on it. So much for "nothing happened with us"' },
    { text: 'When was the main line really back? Like 09:14', is: ['13:10', '13:10:44', '1:10 PM'], hint: 'The last "up" of Gi0/1.', why: '13:10. Together nearly four hours' },
    { text: 'And why did the router wait until 13:15 before it used the line again?', is: ['stable', 'main line stable', 'it was not stable', 'because it was not stable', 'to be sure', 'until it was stable', 'until it is stable'], hint: 'One word in the message at 13:15:45: main line ...', why: 'Five minutes of patience. Otherwise it would have jumped back and forth at 10:20' },
  ],
  after: 'I have sent them the seven seconds. After two minutes the answer came: "Our technician was on site, an excavator had ..." There it is. An excavator. It is always an excavator.',
};

const call: StoryJob = {
  kind: 'story',
  id: 'nw-call',
  title: 'You are number 14 in the queue',
  who: 'marge',
  brief: 'The line at the eggs is dead. You have to call the provider. I hate it. The music alone! Take a glass of water with you.',
  minutes: 7,
  learn: 'nw-line',
  start: 'a',
  nodes: {
    a: {
      clock: 'Before you call',
      text: 'What do you have in front of you when you dial the number?',
      options: [
        { say: 'Line number, address, down since 11:06, the box has power, its light is red, restarted at 11:15', to: 'b', good: 1, why: 'Everything they will ask is on one sheet. That saves you the first ten minutes.' },
        { say: 'A strong opinion', to: 'c', good: 0.1, why: 'They have heard it before.' },
        { say: 'Nothing, they can see it themselves', to: 'c', good: 0.2, why: 'They see 80,000 lines.' },
      ],
    },
    b: {
      clock: 'After 22 minutes of piano',
      text: '"Welcome, my name is Joy. Please restart the box first."',
      options: [
        { say: '"I did that at 11:15, for a full minute. The light stays red, so there is no signal from the street. Could you measure the line, please?"', to: 'd', good: 1, why: 'Friendly, exact, and you take her a step further. She is happy too.' },
        { say: '"I am a network engineer, I do not need that!"', to: 'd', good: 0.2, why: 'She has to ask it. Everybody says that they are engineers.' },
        { say: 'Restart it again and wait', to: 'd', good: 0.4, why: 'Costs five minutes, helps nobody.' },
      ],
    },
    c: {
      clock: 'After 22 minutes of piano',
      text: '"Could you give me the line number, please?" You do not have it. "It stands on the box." You are not where the box is.',
      options: [
        { say: '"I am sorry. Can we find it by the address? Bukid Fresh Eggs, 14 Mabini Street, Lipa"', to: 'b', good: 0.8, why: 'There is a way. Next time it lies in front of you.' },
        { say: 'Hang up and look for it', to: 'b', good: 0.2, why: 'And then piano again, from the beginning.' },
      ],
    },
    d: {
      text: '"I see it now, there is no light on the fiber. I will send somebody." What do you ask before you hang up?',
      options: [
        { say: '"What is the ticket number, when will he be there, and whom do I call if nobody comes?"', to: 'e', good: 1, why: 'Three questions that turn "somebody" into something you can hold on to.' },
        { say: '"Thank you, have a nice day!"', to: 'e', good: 0.2, why: 'Nice. And tomorrow you begin again at the piano.' },
        { say: '"Will I get my money back?"', to: 'e', good: 0.5, why: 'A fair question. But first the ticket number.' },
      ],
    },
    e: {
      text: 'Ticket 88214, technician between 14 and 17 o\'clock. What do you do now?',
      options: [
        { say: 'Call the eggs: what is broken, who comes when, and until then a mobile router. I will bring it', good: 1, why: 'They cannot do anything with a ticket number. They can with a mobile router.' },
        { say: 'Write "is being worked on" into the ticket', good: 0.3, why: 'By whom? Until when? And the eggs still have no internet.' },
        { say: 'Lunch', good: 0.1, why: 'Deserved. But a call takes two minutes.' },
      ],
    },
  },
  after: 'He came at 16:55. It was a squirrel, or something like that. Something with teeth. And I have the piano in my head for the rest of the day.',
};

const wifi: HuntJob = {
  kind: 'hunt',
  id: 'nw-wifi',
  title: 'Every access point is shouting',
  who: 'lito',
  brief: 'The WiFi at the school is terrible, although there are eight access points. The last company has set them up. I have written down what I found. Something about it makes my toes curl, but I am only the one with the ladder. What is wrong?',
  minutes: 7,
  level: 2,
  learn: 'nw-wifi',
  ask: 'Four access points are set up badly. Tap their rows.',
  source: { look: 'note', head: 'How it should be', rows: [['2.4 GHz', 'only channels 1, 6, 11'], ['Neighbors', 'never on the same channel'], ['Power', 'medium, not maximum'], ['Lock', 'WPA2 or WPA3']] },
  table: {
    head: ['Where', 'Channel', 'Power', 'Lock'],
    rows: [
      ['Room 1', '1', 'medium', 'WPA2'],
      ['Room 2, next to 1', '6', 'medium', 'WPA2'],
      ['Room 3, next to 2', '6', 'medium', 'WPA2'],
      ['Room 4, next to 3', '11', 'medium', 'WPA3'],
      ['Library', '3', 'medium', 'WPA2'],
      ['Teachers', '1', 'maximum', 'WPA2'],
      ['Office', '11', 'medium', 'WEP'],
      ['Yard', '6', 'medium', 'WPA3'],
    ],
  },
  wrong: [
    { at: 2, why: 'Room 3 is next to room 2, and both are on 6. They have to share the air. 1 would be free there.' },
    { at: 4, why: 'Channel 3 lies between 1 and 6 and disturbs both of them.' },
    { at: 5, why: 'Maximum power: it shouts over all the others, and the laptops are too quiet to answer.' },
    { at: 6, why: 'WEP. That was cracked when the teachers were still pupils. And that in the office with the grades.' },
  ],
  after: 'I have changed it. The library has the best WiFi in the city now. The librarian is not happy. Suddenly everybody wants to read.',
};

/* ------------------------------------------------------------ Friday */

const changeDay: HuntJob = {
  kind: 'hunt',
  id: 'nw-change',
  title: 'Read my plan before I do it',
  who: 'badong',
  brief: 'Tonight the new wing of the clinic gets its network. This is my plan. I have been doing this for 31 years, and I still have somebody read it. Because I have been doing it for 31 years. Find what is wrong with it.',
  minutes: 7,
  level: 2,
  learn: 'nw-change',
  ask: 'Five lines in this plan will cause trouble tonight. Which ones?',
  lines: [
    '20:00  Tell the clinic that it begins',
    '20:05  Save all configurations on my own laptop only',
    '20:15  CORE port 2: switchport trunk allowed vlan 60',
    '20:20  NEW-WING: create VLAN 60, ports 1 to 6',
    '20:30  Router: gateway 10.7.60.1/26 for VLAN 60',
    '20:35  DHCP: hand out 10.7.60.1 to 10.7.60.62',
    '20:45  Test: a PC in the new wing gets an address',
    '20:50  If it works in the new wing: everybody go home',
    '21:30  If it does not work: we will see',
    '22:00  Call the clinic, update the drawing',
  ],
  wrong: [
    { at: 1, why: 'If this laptop falls into the coffee, the way back is gone as well. Save it in two places.' },
    { at: 2, why: 'Without "add" only VLAN 60 is allowed. All the others would be dark. That is the most expensive missing word in this job.' },
    { at: 5, why: '10.7.60.1 is the gateway. If a PC gets this address, everything goes haywire.' },
    { at: 7, why: 'And the old network? Reception, phones, X-ray also have to be tested. Then you may go home.' },
    { at: 8, why: '"We will see" is not a way back. By when do we go back, and how?' },
  ],
  after: '"add". I have forgotten "add". For 31 years I have been preaching that. And that is exactly why somebody else reads it. And you are right about the laptop as well. It already smells of coffee.',
};

const notice: WriteJob = {
  kind: 'write',
  id: 'nw-notice',
  title: 'Tonight it will be dark for a moment',
  who: 'marge',
  brief: 'The clinic has to know what happens tonight. The last mail that Badong wrote about this began with "Due to the reconfiguration of the layer 2 topology". Tess has printed it out and hung it up in the toilet. You write it, please.',
  minutes: 6,
  learn: 'nw-change',
  medium: 'mail',
  to: 'Klinika Mabuti, everybody',
  subject: 'Tonight, 20:00 to 22:00: internet and phones may be gone for a short time',
  slots: [
    {
      ask: 'How do you begin?',
      options: [
        ['Hello everybody, tonight between 20:00 and 22:00 we will connect the new wing. In this time the internet and the phones may be gone twice, for about five minutes each.', 1, 'What, when, how long. Nobody has to know what a trunk is.'],
        ['Due to necessary extensions of the layer 2 topology there may be impairments.', 0.1, 'Tess is already getting the tape.'],
        ['Hi, short info: maintenance tonight.', 0.3, 'When? Of what? Does my phone work?'],
      ],
    },
    {
      ask: 'What does it mean for them?',
      options: [
        ['For emergencies please use the mobile phone at the reception, 0917 555 0110. Patient files that you need tonight: please open or print them before 20:00.', 1, 'What they have to do, and what they have if it goes dark.'],
        ['Please prepare accordingly.', 0.1, 'How does one prepare accordingly?'],
        ['There will be no impact.', 0, 'You have just said that the phones will be gone.'],
      ],
    },
    {
      ask: 'And if something is strange tomorrow?',
      options: [
        ['If something does not work tomorrow morning: call us at 555 0100, from 7:00 on. Two of us will be there only for you.', 1, 'Where, from when, and somebody is waiting for it.'],
        ['If there are problems, open a ticket in the portal.', 0.3, 'If there are problems, they cannot open the portal.'],
        ['There will not be any problems.', 0, 'Knock on wood.'],
      ],
    },
    {
      ask: 'The end',
      options: [
        ['Thank you for your patience. After that, the new wing has WiFi, phones and room for 60 devices. Alex, Halo-Halo Networks', 1, 'Why it is worth it, and a name.'],
        ['Best regards, your network operations center', 0.4, 'A center. Is there anybody in it?'],
        ['Do not reply to this mail.', 0.1, 'Friendly people work there, I have heard.'],
      ],
    },
  ],
  after: 'Tess has written back: "I understood EVERYTHING." In capital letters. You have taken away her toilet poster.',
};

const move: ChainJob = {
  kind: 'chain',
  id: 'nw-move',
  title: 'The new wing',
  who: 'badong',
  brief: 'It is 20:00. The clinic is empty, except for a cleaner who sings. First we calculate, then you type, then you tell them that they may come in. I will sit next to you and say nothing. That will be difficult for me.',
  minutes: 34,
  due: 130,
  level: 3,
  learn: 'nw-change',
  parts: [
    {
      kind: 'count',
      id: 'nw-move-1',
      title: 'First on paper',
      who: 'badong',
      brief: '45 devices, and a bit of air. The network begins at 10.7.60.0. No typing before the paper is right.',
      minutes: 6,
      paper: { look: 'note', head: 'New wing', rows: [['PCs', '24'], ['Phones', '16'], ['Printers', '5'], ['Network', '10.7.60.0'], ['Gateway', 'the first address that can be used']] },
      asks: [
        { q: 'How many devices are there altogether?', is: 45, hint: '24 + 16 + 5.', why: '45 devices' },
        { q: 'Which mask is the smallest that fits, with some air? /?', is: 26, hint: '/27 has 30 places, /26 has 62.', why: '/26: 62 places for 45 devices, the gateway, and newcomers' },
        { q: 'What is the last number of the mask 255.255.255.? for /26', is: 192, hint: '256 minus the size 64.', why: '256 - 64 = 192' },
        { q: 'And the last number of the broadcast address?', is: 63, hint: 'The next network begins at 64.', why: '10.7.60.63. The devices live between .1 and .62' },
      ],
    },
    wing,
    {
      kind: 'write',
      id: 'nw-move-3',
      title: 'They may come in',
      who: 'marge',
      brief: '21:20. It is running. A short message to Tess, she is waiting at home with her phone in her hand.',
      minutes: 4,
      medium: 'chat',
      to: 'Tess, Klinika Mabuti',
      slots: [
        {
          ask: 'What do you write?',
          options: [
            ['Done, 40 minutes earlier than planned. The new wing is online: addresses, files, phones, everything tested. The old rooms work as before.', 1, 'Finished, tested, also the old part. Now she can sleep.'],
            ['Finished :)', 0.3, 'Nice. And do the phones work?'],
            ['VLAN 60 is up, trunk and DHCP are okay.', 0.2, 'She will answer with a question mark.'],
          ],
        },
        {
          ask: 'What does she have to know for tomorrow?',
          options: [
            ['Tomorrow please switch the PCs in the new wing off and on once, then they get their new address by themselves.', 1, 'One thing that she has to do. In words that she knows.'],
            ['The clients have to renew their lease.', 0.1, 'The clients? The patients?'],
            ['Nothing.', 0.4, 'Nearly. But then the first PC that is still asleep will call you at 7:01.'],
          ],
        },
        {
          ask: 'And the end',
          options: [
            ['I will be there from 7:00 on and look at it with you. Good night!', 1, 'She will sleep like a stone.'],
            ['If anything happens: Marge is there.', 0.5, 'Marge has just raised an eyebrow.'],
            ['Bye', 0.2, 'After such an evening?'],
          ],
        },
      ],
    },
  ],
  after: 'I have said nothing. All the time. My tongue is bleeding. But there was nothing to say. The drawing is hanging in the closet, with your name on it. In thirty-one years, somebody will be thankful to you.',
};

/* ------------------------------------------------- when it gets quiet */

const sla: CountJob = {
  kind: 'count',
  id: 'nw-sla',
  title: 'What does 99.9 cost?',
  who: 'badong',
  brief: 'Suki wants a second line for its store in Davao. Ruben asks if it is worth it. He does not want to hear words. He wants to hear pesos.',
  minutes: 7,
  level: 2,
  learn: 'nw-line',
  paper: { look: 'note', head: 'Suki Davao', rows: [['Line today', '99.5 percent available'], ['Open', '365 days, 12 hours a day'], ['Without internet no card works', 'loss: 9,000 pesos per hour'], ['Second line, over mobile', '2,500 pesos a month']] },
  asks: [
    { q: 'How many hours is the store open in a year?', is: 4380, unit: 'hours', hint: '365 x 12.', why: '365 x 12 = 4,380 hours' },
    { q: '0.5 percent of that is dark. How many hours are that? One decimal', is: 21.9, off: 0.1, unit: 'hours', hint: '4,380 x 0.005.', why: '4,380 x 0.005 = 21.9 hours' },
    { q: 'What does it cost Suki in a year?', is: 197100, off: 1000, unit: 'pesos', hint: '21.9 x 9,000.', why: '21.9 x 9,000 = 197,100 pesos' },
    { q: 'What does the second line cost in a year?', is: 30000, unit: 'pesos', hint: '12 x 2,500.', why: '12 x 2,500 = 30,000 pesos' },
    { q: 'How many hours of outage does the second line have to prevent so that it has paid for itself? One decimal', is: 3.3, off: 0.05, unit: 'hours', hint: '30,000 divided by 9,000.', why: '30,000 / 9,000 = 3.3 hours. After a single bad afternoon it has paid off' },
  ],
  after: 'Ruben said "Hm". With Ruben that is a yes. If he says "Interesting", it is a no.',
};

const voice: CountJob = {
  kind: 'count',
  id: 'nw-voice',
  title: '400 calls and one line',
  who: 'marge',
  brief: 'The call center on the third floor complains: at 9 in the evening the customers sound like robots. That is when the big shift begins. They have a line with 50 Mbit/s. They say that this is a lot. Is it?',
  minutes: 7,
  level: 2,
  learn: 'nw-voice',
  paper: { look: 'note', head: 'Third floor, 21:00', rows: [['Line', '50 Mbit/s'], ['Calls at the same time', '400'], ['One call needs', '0.1 Mbit/s'], ['Screens of the agents', '400 x 0.05 Mbit/s'], ['Backup at 21:00', '15 Mbit/s']] },
  asks: [
    { q: 'How many Mbit/s do the calls need?', is: 40, unit: 'Mbit/s', hint: '400 x 0.1.', why: '400 x 0.1 = 40' },
    { q: 'And the screens?', is: 20, unit: 'Mbit/s', hint: '400 x 0.05.', why: '400 x 0.05 = 20' },
    { q: 'Everything together, with the backup?', is: 75, unit: 'Mbit/s', hint: '40 + 20 + 15.', why: '75 Mbit/s, and the line has 50. Something has to wait, and it does not ask what' },
    { q: 'If the backup moves to 5 in the morning, how much is still missing?', is: 10, unit: 'Mbit/s', hint: '60 minus 50.', why: '60 - 50 = 10. So: move the backup today, put voice first with QoS, and order 100 Mbit/s' },
  ],
  after: 'The backup has moved to 5 AM. The customers sound like people again. Some of the agents miss the robots. They were more polite.',
};

const script: BlankJob = {
  kind: 'blank',
  id: 'nw-script',
  title: 'Forty switches, one line',
  who: 'badong',
  brief: 'We have a new time server. Forty switches need the line "ntp server 10.7.0.5". My fingers are 58 years old. My nephew says that it can be done in Python. He has left holes in it, so that somebody learns something. Not me.',
  minutes: 10,
  level: 3,
  learn: 'nw-auto',
  lang: 'Python',
  file: 'ntp.py',
  code: 'from netmiko import ConnectHandler\nimport os\n\nlines = ["{{1}} server 10.7.0.5"]\n\nwith open("switches.txt") as f:\n    hosts = f.read().split()\n\n{{2}} host in hosts:\n    sw = ConnectHandler(\n        device_type="cisco_ios",\n        host=host,\n        username="marge",\n        password=os.environ["{{3}}"],\n    )\n    sw.{{4}}(lines)\n    sw.save_config()\n    print({{5}}, "ok")\n    sw.disconnect()',
  gaps: [
    { hint: 'The protocol for the right time', accept: ['ntp'], why: 'Network time protocol' },
    { hint: 'Do it for each one in the list', accept: ['for'], why: 'for host in hosts: one after the other' },
    { hint: 'Where does the password come from?', options: [['SW_PASSWORD', 1, 'From the environment of the computer. Not in the file, not on GitHub'], ['Kape-77-rain', 0, 'The real password does not belong there. And there is no variable with this name'], ['host', 0, 'That is the address of the switch']] },
    { hint: 'Send lines in configuration mode', options: [['send_config_set', 1, 'It types "configure terminal" and "end" by itself'], ['send_mail', 0, 'The switch does not read mails'], ['shout', 0, 'It would be nice']] },
    { hint: 'What should stand in front of "ok"?', options: [['host', 1, 'Then you see which one is finished, and which one is missing'], ['lines', 0, 'Forty times the same line'], ['"host"', 0, 'With quotation marks it prints the word host, forty times']] },
  ],
  runs: [
    { ask: 'python ntp.py', out: '10.7.99.11 ok\n10.7.99.12 ok\n10.7.99.13 ok\n... (37 more)', gaps: [1, 2, 3, 4, 5], bad: 'Traceback (most recent call last). Read the hint of the gap that is marked.' },
  ],
  after: 'Forty times "ok" in 94 seconds. I went to get coffee, and when I came back, it was finished. I did not even have milk yet.',
};

const config: HuntJob = {
  kind: 'hunt',
  id: 'nw-config',
  title: 'Somebody else has set this up',
  who: 'badong',
  brief: 'We are taking over the network of an accounting office. This is the configuration of their switch. The last company called itself "experts". Read it, and tell me what I have to change before I can sleep.',
  minutes: 7,
  level: 2,
  learn: 'nw-base',
  ask: 'Five lines are dangerous. Tap them.',
  lines: [
    'hostname SW-OFFICE',
    'enable password admin123',
    'service password-encryption',
    'username admin privilege 15 secret 9 $9$x7Kq...',
    'ip domain-name office.example',
    'snmp-server community public RW',
    'ntp server 10.1.0.5',
    'interface range Gi1/0/9-24',
    ' description free, all open',
    ' no shutdown',
    'line vty 0 15',
    ' transport input telnet',
    ' login local',
    'line con 0',
    ' no login',
  ],
  wrong: [
    { at: 1, why: 'enable password, and then admin123. "enable secret", and a real password.' },
    { at: 5, why: '"public" with RW: everybody in the network can change the configuration. SNMPv3, read only.' },
    { at: 9, why: 'Sixteen free ports, all switched on. Shut them down.' },
    { at: 11, why: 'Telnet sends the password in plain text. SSH.' },
    { at: 14, why: 'Whoever stands in front of the switch with a cable is in, without a password.' },
  ],
  after: 'Experts. In 2009, perhaps. I will change it tonight. And the accountants think that they were safe, because there was a lock on the closet. The key was in it.',
};

const lito: StoryJob = {
  kind: 'story',
  id: 'nw-lito',
  title: 'Lito in a dark closet',
  who: 'lito',
  brief: 'I am in the closet in Baguio. It is dark, my flashlight is in the car, and the car is far away. There are about sixty cables here, and all of them are gray. You are my eyes now. Which one do I pull?',
  minutes: 7,
  level: 2,
  learn: 'nw-mac',
  start: 'a',
  nodes: {
    a: {
      text: 'He is supposed to replace the cable of the cash desks. In the drawing it says: port 14. How do you make sure that you both mean the same one?',
      options: [
        { say: '"Do not pull anything yet. Read me the name on the switch and what is written next to port 14"', to: 'b', good: 1, why: 'First the right switch, then the right port. In that order.' },
        { say: '"Pull 14 and see what happens"', to: 'c', good: 0.1, why: 'We will see. So will the whole supermarket.' },
        { say: '"The third gray one from the left"', to: 'c', good: 0, why: 'From whose left?' },
      ],
    },
    b: {
      text: '"It says SW-SUKI-2. Next to 14 there is nothing. Only a sticker with a cat." In your drawing the cash desks are on SW-SUKI-1.',
      options: [
        { say: '"Then you are in front of the wrong one. SUKI-1 should be right above or below it. Tell me when you have it"', to: 'd', good: 1, why: 'Ten seconds, and nobody has lost his cash desk.' },
        { say: '"It does not matter, 14 is 14"', to: 'c', good: 0, why: 'On the other switch 14 is the freezer.' },
        { say: '"What kind of cat?"', to: 'd', good: 0.4, why: 'A fair question. But first the right switch.' },
      ],
    },
    c: {
      clock: 'Three seconds later',
      text: 'On your screen the freezers go offline. 40 kilos of bangus. Lito: "Was that the right one?"',
      options: [
        { say: '"No! Put it back in, exactly where it was. Good. And now read me the name of the switch"', to: 'd', good: 0.8, why: 'First back to how it was, then on with a plan.' },
        { say: '"Try the next one"', to: 'd', good: 0, why: 'The next one is the alarm.' },
      ],
    },
    d: {
      text: 'He stands in front of SW-SUKI-1. You want to be really sure that port 14 is the one. What can you do from here?',
      options: [
        { say: '"I will switch port 14 off and on again. Tell me which light goes out"', to: 'e', good: 1, why: 'With "shutdown" you wave at him with a light. Tell the cash desk first, though.' },
        { say: '"Trust me"', to: 'e', good: 0.2, why: 'He does. That is what worries me.' },
        { say: '"Describe the cable to me"', to: 'e', good: 0.1, why: '"Gray."' },
      ],
    },
    e: {
      text: 'The light goes out, comes back on. He changes the cable, the cash desk works. Before he goes home, what do you ask him to do?',
      options: [
        { say: '"Please put a label on both ends: SW1-14 to cash desk 3. And take a photo, for the drawing"', good: 1, why: 'The next one who stands there in the dark will bless you.' },
        { say: '"Drive carefully"', good: 0.5, why: 'That too. But the label first.' },
        { say: '"Take the cat sticker with you"', good: 0.2, why: 'The cat stays.' },
      ],
    },
  },
  after: 'I have labeled eleven, because I was already there. And I have found out who the cat belongs to. It is the cat of the manager. She sits on the router. It is warm there.',
};

export const HAND = { cable, label, client, subnet, poe, cake, boyet, alarms, dig, call, wifi, change: changeDay, notice, move, sla, voice, script, config, lito };
