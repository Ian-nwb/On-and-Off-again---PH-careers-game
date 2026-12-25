import { net } from '../../school/courses/net';
import { zero } from '../../school/courses/zero';
import { at } from '../shared/at';
import { eng } from '../shared/eng';
import { job } from '../shared/job';
import { tools } from '../shared/tools';
import type { Pack } from '../types';
import { cheats, decks, questions, ranks, twists } from './extra';
import { families } from './families';
import { HAND as H } from './jobs';
import { LABS as N } from './labs';
import { nwday, nwip } from './lessons1';
import { nwroute, nwswitch } from './lessons2';
import { nwair, nwdeep, nwops } from './lessons3';

const basics = at(net, 1);

export const pack: Pack = {
  id: 'network',
  hello: [
    'So you are the new one. Badong. "Sir" is what the others say, I did not ask for it. I have been doing this since networks were yellow and as thick as a thumb.',
    'We look after the network of this building, and of other companies: a clinic, a school, supermarkets, and an egg farm that is more modern than us. You will learn what blinks and why, how to cut addresses like a cake, how to talk to switches and routers, and how to find out where a packet got lost. Lito drives, Marge listens to the phone. Do not touch my mug.',
  ],
  stages: [
    { name: 'From zero', line: 'Computers and office basics. Skip what you know' },
    { name: 'Lights and cables', line: 'What a network is, addresses and names, the first switch' },
    { name: 'Switches and masks', line: 'Subnets, VLANs, trunks, loops' },
    { name: 'Routers and air', line: 'Routing, OSPF, DHCP, access lists, NAT, WiFi, VPN' },
    { name: 'Job ready', line: 'Monitoring, changes, outages, applying' },
    { name: 'And deeper', line: 'Automation, the internet itself, voice, cloud, CCNA' },
  ],
  courses: [zero, tools, nwday, basics, eng, nwip, nwswitch, nwroute, nwair, nwops, job, nwdeep],
  week: [
    { title: 'A closet full of lights', line: 'Look, do not touch. Well, one tiny thing you may touch.', jobs: [[0, N.hello], [14, H.cable], [22, H.label], [34, N.desk], [48, H.client]] },
    { title: 'Walls without bricks', line: 'A new switch, four cameras, and two floors that do not talk.', jobs: [[0, N.base], [16, H.subnet], [28, N.vlan], [44, H.poe], [56, N.trunk]] },
    { title: 'The way out', line: 'From one network into the next. And please, also back.', jobs: [[0, H.cake], [12, N.stick], [30, N.dhcp], [44, N.statics], [60, H.boyet]] },
    { title: 'Somebody is digging', line: 'The night was long, the street is open, and the X-ray is slow.', jobs: [[0, H.alarms], [12, H.dig], [24, H.call], [36, N.crc], [50, N.loop], [66, H.wifi]] },
    { title: 'The new wing', line: 'Tonight at eight. Badong will sit next to you and say nothing.', jobs: [[0, H.change], [12, N.acl], [28, N.nat], [44, H.notice], [54, H.move]] },
  ],
  families,
  practice: [
    { title: 'First steps on a switch', line: 'Look around, repair one port, set up a new one.', jobs: [N.hello, N.desk, N.base, N.ports] },
    { title: 'VLANs', line: 'Walls, trunks, and doors between them.', jobs: [N.vlan, N.trunk, N.stick, N.loop] },
    { title: 'Ways', line: 'Static routes, OSPF, there and back.', jobs: [N.statics, N.ospf, N.nat] },
    { title: 'Addresses', line: 'Calculate, cut, hand out.', jobs: [H.subnet, H.cake, N.dhcp, N.helper] },
    { title: 'Who may do what', line: 'Guests, sockets, and a strange configuration.', jobs: [N.acl, N.ports, H.config] },
    { title: 'Detective work', line: 'Logs, errors, and a second router.', jobs: [H.dig, N.crc, H.boyet, H.wifi] },
    { title: 'With your hands', line: 'Cables, watts, and a pencil on a door.', jobs: [H.cable, H.poe, H.label, H.lito] },
    { title: 'People', line: 'Clinics, providers, and piano music.', jobs: [H.client, H.call, H.notice, H.alarms] },
    { title: 'Bigger numbers', line: 'What an outage costs, and 400 voices.', jobs: [H.sla, H.voice] },
    { title: 'Automatic', line: 'Forty switches before the coffee is ready.', jobs: [H.script] },
  ],
  decks,
  twists,
  ranks,
  areas: [
    { id: 'base', name: 'Basics and cabling', ad: 'Structured cabling, OSI model, basic troubleshooting', courses: ['nwday', 'net'], jobs: ['nw-hello', 'nw-cable', 'nw-label', 'nw-poe', 'nw-client', 'nw-f-layer', 'nw-f-cable'], game: ['network:layer', 1200] },
    { id: 'ip', name: 'Addresses and subnets', ad: 'IPv4 and IPv6 addressing, subnetting', courses: ['nwip'], jobs: ['nw-subnet', 'nw-cake', 'nw-dhcp', 'nw-helper', 'nw-f-subnet', 'nw-f-mask'], game: ['network:mask', 1200] },
    { id: 'switch', name: 'Switching', ad: 'VLANs, trunking, STP on Cisco or similar switches', courses: ['nwswitch'], jobs: ['nw-desk', 'nw-base', 'nw-vlan', 'nw-trunk', 'nw-loop', 'nw-ports', 'nw-f-build'], game: ['network:cli', 1200] },
    { id: 'route', name: 'Routing and services', ad: 'Static routing, OSPF, NAT, access lists', courses: ['nwroute'], jobs: ['nw-stick', 'nw-static', 'nw-ospf', 'nw-acl', 'nw-nat', 'nw-f-fault'], game: ['network:port', 1200] },
    { id: 'air', name: 'WiFi, lines and VPN', ad: 'Wireless, ISP links, firewalls, site-to-site VPN', courses: ['nwair'], jobs: ['nw-wifi', 'nw-call', 'nw-sla', 'nw-f-wifi'] },
    { id: 'ops', name: 'Operations', ad: 'Monitoring, incident and change management', courses: ['nwops', 'eng'], jobs: ['nw-alarms', 'nw-dig', 'nw-crc', 'nw-change', 'nw-notice', 'nw-move', 'nw-f-logs', 'nw-f-config', 'nw-f-notice'] },
    { id: 'job', name: 'Getting the job', ad: 'What happens before the first day', courses: ['job'], jobs: [] },
  ],
  sheets: cheats,
  questions,
  topics: { tech: 'The craft', tickets: 'What if' },
  contract: {
    by: 'Salvador Macaraeg',
    role: 'Junior network engineer at Halo-Halo. Has given a hospital wing its first address.',
    rows: [
      ['Hours', '8 AM to 5 PM. Changes in the evening, with a day off for it'],
      ['Duties', 'Plan, type, test, save. And label. Above all label'],
      ['On top', 'SSS, PhilHealth, Pag-IBIG, 13th month, HMO, rubber boots'],
      ['Term', 'Six months of probation, then regular. 99.9 percent available'],
    ],
  },
  resume: (p, solved) => {
    const out: string[] = [];
    const own = [nwday, basics, nwip, nwswitch, nwroute, nwair, nwops, nwdeep];
    const lessons = own.flatMap((c) => c.lessons).filter((l) => p.lessons[l.id]).length;
    if (lessons >= 10) out.push(`Self-taught networking: ${lessons} structured lessons on cabling, subnetting, switching, routing, WiFi and operations`);
    if (solved >= 15) out.push(`Completed ${solved} simulated network tasks for small and medium companies, many of them on a command line`);
    const labs = ['nw-vlan', 'nw-trunk', 'nw-stick', 'nw-static', 'nw-ospf', 'nw-acl', 'nw-nat', 'nw-dhcp'].filter((id) => p.jobs[id]?.times).length;
    if (labs >= 3) out.push('Configured VLANs, trunks, inter-VLAN routing, static routes, DHCP and access lists in a simulated lab');
    if (nwip.lessons.filter((l) => p.lessons[l.id]).length >= 4) out.push('Solid in IPv4 subnetting and VLSM, basics of IPv6');
    if (p.signed.network) out.push('Completed a simulated five-day work week as a junior network engineer, including an evening change with a rollback plan');
    return out;
  },
  real: 'Download Cisco Packet Tracer, it is free. Build the clinic from this week again: two switches, three VLANs, one router, guests that only get to the internet. Then draw it on one page. That drawing is worth more in an interview than the sentence "I know networks".',
};
