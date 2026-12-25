import type { Progress } from '../game/progress';

/**
 * What the national certificate Computer Systems Servicing NC II asks for, in plain words,
 * and where it can be practised in here. This is not a course of TESDA.
 */
export interface Skill {
  text: string;
  /** What a person with a list would watch out for. */
  look: string;
  lessons: string[];
  jobs?: string[];
  /** "guided", "alone", or a broken PC. */
  builds?: string[];
  missions?: string[];
  games?: string[];
}
export interface Unit {
  name: string;
  line: string;
  skills: Skill[];
}

export const UNITS: Unit[] = [
  {
    name: 'Install and configure computer systems',
    line: 'One PC, from the parts to the signature',
    skills: [
      { text: 'Put a PC together', look: 'Wrist strap, right tools, nothing forced, cables tidy', lessons: ['hw-open', 'hw-parts'], builds: ['guided', 'alone'] },
      { text: 'Prepare the installer', look: 'BIOS or UEFI set, stick made from a checked image', lessons: ['set-uefi', 'set-stick'], jobs: ['it-stick', 'it-boot', 'it-eleven'] },
      { text: 'Install the system and the drivers', look: 'Right disk, right edition, no yellow triangle left', lessons: ['set-windows', 'set-drivers'], jobs: ['it-install', 'it-photos', 'it-vendors', 'it-drivers'] },
      { text: 'Install programs', look: 'With a license, updated, started once', lessons: ['set-apps', 'win-update'] },
      { text: 'Test it and write it down', look: 'Load test, a report that somebody can read', lessons: ['set-test', 'care-report'], jobs: ['it-stress', 'it-report'] },
    ],
  },
  {
    name: 'Set up computer networks',
    line: 'From the cabinet to the last corner',
    skills: [
      { text: 'Lay and connect cables', look: 'Plan, raceway, T568B, tested, labeled', lessons: ['net-cables', 'net-route'], jobs: ['it-cables', 'it-bag'], games: ['crimp'] },
      { text: 'Give the PCs their addresses', look: 'Address, mask, gateway, DNS, and shared folders', lessons: ['net-address', 'net-dhcp', 'net-share'], missions: ['address', 'lonely'] },
      { text: 'Set up router, access point and Wi-Fi', look: 'New passwords, WPA2 or WPA3, no gaps', lessons: ['net-router', 'net-ap', 'net-wifi'], jobs: ['it-router', 'it-guests', 'it-point'] },
      { text: 'Test the network', look: 'Step by step, from the cable to the name', lessons: ['net-boxes', 'net-all'], missions: ['halves', 'phonebook'] },
    ],
  },
  {
    name: 'Set up computer servers',
    line: 'One login, one address book, one queue',
    skills: [
      { text: 'Set up users and rights', look: 'OU, user, group, and the right door for each of them', lessons: ['srv-domain', 'srv-share', 'acc-groups'], jobs: ['it-srv2', 'it-srv4'] },
      { text: 'Configure the services', look: 'Fixed address, DHCP, printing, remote access', lessons: ['srv-first', 'srv-dhcp', 'srv-print', 'srv-remote'], jobs: ['it-srv1', 'it-srv3', 'it-srv5', 'it-srv6'] },
      { text: 'Test, document, hand over', look: 'As a normal user, with a restart and a backup', lessons: ['srv-ready', 'ops-servers'] },
    ],
  },
  {
    name: 'Maintain and repair systems and networks',
    line: 'Before it breaks, and when it is broken anyway',
    skills: [
      { text: 'Plan it and get ready', look: 'A plan, 5S, protection, the right tools', lessons: ['care-plan', 'care-5s'], jobs: ['it-plan', 'it-shop'] },
      { text: 'Look after it', look: 'Updates, cleaning, lists that are true', lessons: ['hw-life', 'win-task'], jobs: ['it-sheet'] },
      { text: 'Find the fault', look: 'Asking, testing, one thing at a time', lessons: ['care-find', 'cause-six', 'cause-one'], builds: ['case:dead', 'case:black', 'case:port'] },
      { text: 'Repair it', look: 'The right part, without breaking a second one', lessons: ['win-rescue', 'hw-power'], builds: ['case:hot', 'case:nodisk', 'case:clock', 'case:button', 'case:loud'] },
      { text: 'Prove that it works', look: 'A test, a report, a tidy place', lessons: ['care-exam'], jobs: ['it-day'] },
    ],
  },
];

export interface Part {
  kind: 'lesson' | 'job' | 'build' | 'mission' | 'game';
  id: string;
  done: boolean;
}
export function partsOf(s: Skill, p: Progress): Part[] {
  const built = (id: string) => (id === 'guided' ? p.builds.guided > 0 : id === 'alone' ? p.builds.alone > 0 : p.builds.cases.includes(id.slice(5)));
  return [
    ...s.lessons.map((id): Part => ({ kind: 'lesson', id, done: !!p.lessons[id] })),
    ...(s.builds ?? []).map((id): Part => ({ kind: 'build', id, done: built(id) })),
    ...(s.jobs ?? []).map((id): Part => ({ kind: 'job', id, done: (p.jobs[id]?.stars ?? 0) >= 3 })),
    ...(s.missions ?? []).map((id): Part => ({ kind: 'mission', id, done: !!p.missions[id] })),
    ...(s.games ?? []).map((id): Part => ({ kind: 'game', id, done: !!p.games[id] })),
  ];
}
/** From 0 to 1. */
export const shareOf = (parts: Part[]) => (parts.length ? parts.filter((x) => x.done).length / parts.length : 1);
