/**
 * Shared types for the simulation. Everything stored in `Shift` is plain JSON:
 * the same reducer runs in the browser and on the server (which replays the
 * action list to score a shift), so no functions or class instances live here.
 */

export type Level = 1 | 2 | 3; // 1 = high, 3 = low
export type Priority = 1 | 2 | 3 | 4 | 5;
export type Channel = 'phone' | 'chat' | 'email' | 'portal' | 'walkup';
export type TeamId = 'network' | 'security' | 'systems' | 'facilities';
export type SkillId =
  | 'accounts'
  | 'network'
  | 'windows'
  | 'm365'
  | 'hardware'
  | 'security'
  | 'tickets'
  | 'people';

export type PersonId =
  | 'victoria'
  | 'arturo'
  | 'priya'
  | 'theo'
  | 'bea'
  | 'cora'
  | 'ramon'
  | 'nina'
  | 'dennis'
  | 'jaz'
  | 'marco'
  | 'fe'
  | 'dong'
  | 'hana'
  | 'owen'
  | 'jonas';

export type FloorId = 'b1' | 'f1' | 'f2' | 'f3' | 'f4' | 'f5' | 'remote';

export interface Person {
  id: PersonId;
  name: string;
  first: string;
  role: string;
  dept: string;
  floor: FloorId;
  sam: string;
  phone: string;
  manager: PersonId | null;
  employeeNo: string;
  /** Base pitch in Hz for the voice blips. */
  voice: number;
}

/* ---------------------------------------------------------------- devices */

export interface Nic {
  name: 'Ethernet' | 'Wi-Fi';
  desc: string;
  mac: string;
  link: boolean;
  /** True when Windows gave itself a 169.254 address. */
  apipa: boolean;
  ip: string | null;
  mask: string;
  gw: string | null;
  dhcpServer: string | null;
  dns: string[];
  dnsManual: boolean;
}

export interface Device {
  host: string;
  model: string;
  owner: PersonId;
  vlan: number;
  /** remote: the remote tool connects. voice: the user types for you. none: neither. */
  reach: 'remote' | 'voice' | 'none';
  reachNote: string;
  nic: Nic;
  bootedAt: string;
  uptime: string;
  /** Local date/time if the PC clock is wrong. */
  wrongClock: string | null;
  spooler: 'Running' | 'Stopped';
  procs: { name: string; cpu: number; mem: string }[];
  /** What `whoami` prints when it is not the owner. */
  user: string | null;
}

/** Something the caller reads out badly, one character at a time. */
export interface Spelling {
  label: string;
  answer: string;
  lines: string[];
  done: boolean;
}

export type Tone = 'ok' | 'warn' | 'bad' | 'mute';

export interface RowAction {
  do: string;
  label: string;
  cost: number;
  danger?: boolean;
}

export interface Row {
  id: string;
  label: string;
  value?: string;
  tone?: Tone;
  actions?: RowAction[];
}

export type AppId =
  | 'taskmgr'
  | 'services'
  | 'devmgr'
  | 'network'
  | 'storage'
  | 'printers'
  | 'outlook'
  | 'teams'
  | 'updates'
  | 'portal'
  | 'power';

export interface AppView {
  id: AppId;
  name: string;
  note?: string;
  rows: Row[];
}

/* -------------------------------------------------------------- directory */

export interface BitlockerKey {
  id: string;
  key: string;
  saved: string;
}

export interface ManagedDevice {
  host: string;
  model: string;
  seen: string;
  encrypted: boolean;
  keys: BitlockerKey[];
  state: 'ok' | 'locked' | 'wiped';
}

export interface Account {
  who: PersonId;
  enabled: boolean;
  locked: boolean;
  badPwd: number;
  pwdSet: string;
  mustChange: boolean;
  deleted: boolean;
  groups: string[];
  mfa: { id: string; label: string; added: string }[];
  sessions: number;
  devices: ManagedDevice[];
  signins: { time: string; place: string; app: string; ok: boolean; note?: string }[];
  lockouts: { time: string; caller: string }[];
  rules: { id: string; label: string }[];
}

export type DirAction =
  | 'unlock'
  | 'reset'
  | 'disable'
  | 'enable'
  | 'delete'
  | 'revoke'
  | 'mfa-reset'
  | 'mfa-remove'
  | 'rule-remove'
  | 'group-add'
  | 'group-remove'
  | 'key-read'
  | 'key-rotate'
  | 'device-lock'
  | 'device-wipe'
  | 'signout-host';

/* --------------------------------------------------------------- hardware */

export interface PcBench {
  kind: 'pc';
  /** cable id -> port id */
  cables: Record<string, string>;
}

export interface WallBench {
  kind: 'wall';
  /** Name on the door. */
  room?: string;
  /** cable id -> the two things it connects; both starting with "jack" is a loop */
  cables: Record<string, { a: string; b: string; pulled: boolean }>;
}

export type Bench = PcBench | WallBench;

/* ------------------------------------------------------------------- mail */

export interface MailPart {
  id: string;
  slot: 'from' | 'reply' | 'to' | 'subject' | 'greeting' | 'body' | 'link' | 'sign';
  text: string;
  /** Shown when the part is inspected. */
  reveal: string;
  bad: boolean;
}

export interface MailView {
  parts: MailPart[];
  flagged: string[];
  reported: boolean;
  /** Show facts only and leave the verdict to the player. */
  blind?: boolean;
}

export interface StatusRow {
  id: string;
  name: string;
  tone: Tone;
  text: string;
}

export interface World {
  dev: Device;
  people: Account[];
  apps: Record<AppId, AppView>;
  status: StatusRow[];
  mail: MailView | null;
  bench: Bench | null;
  spell: Spelling | null;
  flags: Record<string, boolean | number | string>;
}

/* ---------------------------------------------------------------- tickets */

export interface Line {
  who: 'user' | 'you' | 'sys' | 'other';
  name?: string;
  text: string;
  at: number;
}

export type Verified = 'none' | 'weak' | 'strong' | 'fail';
export type VerifyHow = 'callback' | 'push' | 'manager' | 'facts';
export type NoteQuality = 'good' | 'meh' | 'bad';

export type Outcome =
  | 'solved'
  | 'symptom'
  | 'unsolved'
  | 'escalated'
  | 'misrouted'
  | 'needless'
  | 'linked'
  | 'handover'
  | 'breach';

export interface ScoreLine {
  label: string;
  points: number;
  max: number;
  note?: string;
}

export interface TicketResult {
  outcome: Outcome;
  points: number;
  lines: ScoreLine[];
  stars: 1 | 2 | 3 | 4 | 5;
  responseMet: boolean;
  resolveMet: boolean;
  firstContact: boolean;
  noteQuality: NoteQuality;
  noteWhy: string;
  aftermath: string | null;
  minutes: number;
  closedAt: number;
}

export interface Ticket {
  id: string;
  no: number;
  arrivedAt: number;
  status: 'new' | 'open' | 'waiting' | 'closed';
  triage: { impact: Level; urgency: Level; priority: Priority; right: 'yes' | 'near' | 'no' } | null;
  touchedAt: number | null;
  waiting: { until: number; note: string; then: string } | null;
  waitedMinutes: number;
  minutes: number;
  mood: number;
  verified: Verified;
  asked: string[];
  clues: string[];
  opened: string[];
  read: string[];
  hints: number;
  misses: string[];
  harms: string[];
  strikes: string[];
  tested: 'no' | 'fail' | 'pass';
  linked: string[];
  parent: string | null;
  major: boolean;
  noteOrder: number[];
  log: Line[];
  world: World;
  result: TicketResult | null;
}

export type TwistId = 'grumpy' | 'no-mags' | 'rush';

export interface Shift {
  v: number;
  shift: string;
  seed: number;
  /** Daily shifts can carry a rule change. */
  twist: TwistId | null;
  level: number;
  clock: number;
  startsAt: number;
  endsAt: number;
  upcoming: { id: string; at: number }[];
  tickets: Ticket[];
  active: string | null;
  over: null | 'done' | 'breach' | 'late';
  fx: Fx[];
}

/** One-shot events produced by the last action. The UI turns these into sound and motion. */
export type Fx =
  | { k: 'arrive'; id: string }
  | { k: 'say'; id: string; text: string; tone: 'up' | 'down' | 'flat' }
  | { k: 'stamp'; id: string; priority: Priority; right: 'yes' | 'near' | 'no' }
  | { k: 'mood'; id: string; delta: number }
  | { k: 'clue'; id: string; text: string }
  | { k: 'fixed'; id: string }
  | { k: 'back'; id: string }
  | { k: 'sla'; id: string; which: 'response' | 'resolve' }
  | { k: 'strike'; id: string; text: string }
  | { k: 'miss'; id: string }
  | { k: 'closed'; id: string }
  | { k: 'major'; id: string }
  | { k: 'out'; id: string; lines: string[] }
  | { k: 'breach'; id: string }
  | { k: 'jump'; from: number; to: number }
  | { k: 'over' };

export type Action =
  | { t: 'triage'; id: string; impact: Level; urgency: Level }
  | { t: 'open'; id: string }
  | { t: 'leave' }
  | { t: 'ask'; q: string }
  | { t: 'verify'; how: VerifyHow }
  | { t: 'tool'; tool: 'directory' | 'remote' | 'status' | 'mail' | 'bench' }
  | { t: 'cmd'; line: string }
  | { t: 'dir'; who: PersonId; do: DirAction; arg?: string }
  | { t: 'app'; app: AppId; row: string; do: string }
  | { t: 'mail'; part: string }
  | { t: 'mail-report' }
  | { t: 'bench'; cable: string; port?: string }
  | { t: 'spell'; text: string }
  | { t: 'kb'; id: string }
  | { t: 'hint' }
  | { t: 'test' }
  | { t: 'link'; id: string }
  | { t: 'major' }
  | { t: 'resolve'; note: number }
  | { t: 'escalate'; team: TeamId; note: number }
  | { t: 'skip' };
