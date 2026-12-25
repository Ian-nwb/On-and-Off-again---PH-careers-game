import { hash } from '../game/engine/rng';

/**
 * A network small enough for a phone and honest enough for an exam: switches with VLANs,
 * trunks and spanning tree, routers with static routes, OSPF, DHCP, access lists and NAT.
 * Packets really take the way that the configuration allows.
 */
export interface Port {
  name: string;
  up: boolean;
  desc?: string;
  mode: 'access' | 'trunk' | 'auto';
  vlan: number;
  native: number;
  allowed: number[] | 'all';
  ip?: string;
  mask?: number;
  tag?: number;
  helper?: string;
  aclIn?: string;
  aclOut?: string;
  nat?: 'inside' | 'outside';
  /** Switched itself off because of a rule. */
  err?: boolean;
  fast?: boolean;
  guard?: boolean;
  misc: string[];
}
export interface Rule {
  ok: boolean;
  proto: string;
  src: [string, number];
  dst: [string, number];
  port?: number;
  text: string;
}
export interface Device {
  id: string;
  kind: 'switch' | 'router' | 'pc' | 'server' | 'cloud';
  name: string;
  ports: Record<string, Port>;
  vlans: Record<number, string>;
  routes: { net: string; mask: number; via: string }[];
  ospf: { id: number; nets: { net: string; wild: number; area: number }[]; passive: string[]; share: boolean; router?: string } | null;
  pools: { name: string; net?: string; mask?: number; router?: string; dns?: string }[];
  excluded: [string, string][];
  leases: Record<string, string>;
  acls: Record<string, { ext: boolean; rules: Rule[] }>;
  natRule?: { list: string; port: string };
  natFixed: [string, string][];
  gateway?: string;
  dns?: string;
  dhcp?: boolean;
  priority: number;
  global: string[];
  lines: Record<string, string[]>;
  saved: string | null;
  /** Ports that answer on a server. */
  open: number[];
}
export interface Net {
  devices: Record<string, Device>;
  links: { a: [string, string]; b: [string, string]; dead?: boolean }[];
  mode: Record<string, Mode>;
}
export interface Mode {
  at: 'user' | 'exec' | 'config' | 'if' | 'vlan' | 'router' | 'line' | 'dhcp' | 'acl';
  on?: string[];
}
/** How an exercise describes its network. */
export interface NetLab {
  devices: { id: string; kind: Device['kind']; name?: string; ports?: string[]; x: number; y: number; ip?: string; gw?: string; dhcp?: boolean; open?: number[]; run?: string[]; /** Ports with a bad cable. */ noisy?: string[] }[];
  links: [a: string, b: string, dead?: 'dead'][];
}

/* ------------------------------------------------------------ addresses */

export const toInt = (ip: string): number => ip.split('.').reduce((n, x) => n * 256 + Number(x), 0);
export const toIp = (n: number): string => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
export const isIp = (s: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(s) && s.split('.').every((x) => Number(x) < 256);
const size = (bits: number) => 2 ** (32 - bits);
export const netOf = (ip: string, bits: number) => toIp(Math.floor(toInt(ip) / size(bits)) * size(bits));
export const maskOf = (bits: number) => toIp(2 ** 32 - size(bits));
export const bitsOf = (mask: string): number => {
  const n = toInt(mask);
  for (let b = 0; b <= 32; b++) if (2 ** 32 - size(b) === n) return b;
  return -1;
};
const wildBits = (w: string): number => {
  for (let b = 0; b <= 32; b++) if (size(b) - 1 === toInt(w)) return b;
  return -1;
};
const inside = (ip: string, net: string, bits: number) => netOf(ip, bits) === netOf(net, bits);
export const macOf = (key: string) => {
  const h = hash(key).toString(16).padStart(8, '0');
  return `00${h.slice(0, 2)}.${h.slice(2, 6)}.${h.slice(6, 8)}${hash(`${key}!`).toString(16).slice(0, 2).padStart(2, '0')}`;
};

/* --------------------------------------------------------------- set up */

const LONG: [RegExp, string, string][] = [
  [/^g[a-z]*$/i, 'GigabitEthernet', 'Gi'],
  [/^f[a-z]*$/i, 'FastEthernet', 'Fa'],
  [/^t[a-z]*$/i, 'TenGigabitEthernet', 'Te'],
  [/^e[a-z]*$/i, 'Ethernet', 'Et'],
  [/^v[a-z]*$/i, 'Vlan', 'Vl'],
  [/^s[a-z]*$/i, 'Serial', 'Se'],
  [/^l[a-z]*$/i, 'Loopback', 'Lo'],
];
/** "gi0/1" is GigabitEthernet0/1. */
export function longName(s: string): string | null {
  const m = /^([A-Za-z]+)\s*(\d+(?:\/\d+)*(?:\.\d+)?)$/.exec(s.trim());
  const hit = m && LONG.find(([re, full]) => re.test(m[1]!) && full.toLowerCase().startsWith(m[1]!.toLowerCase()));
  return hit ? `${hit[1]}${m[2]}` : null;
}
export const shortName = (s: string): string => {
  const hit = LONG.find(([, full]) => s.startsWith(full));
  return hit ? `${hit[2]}${s.slice(hit[1].length)}` : s;
};
/** A bad cable. Stands in the port, but not in the configuration. */
const NOISE = '! errors';
const port = (name: string, up: boolean): Port => ({ name, up, mode: 'auto', vlan: 1, native: 1, allowed: 'all', misc: [] });

export function buildNet(lab: NetLab): Net {
  const devices: Net['devices'] = {};
  for (const d of lab.devices) {
    const end = d.kind === 'pc' || d.kind === 'server';
    const names = d.ports ?? (end ? ['Eth0'] : []);
    const ports = Object.fromEntries(names.map((n) => longName(n) ?? n).map((n) => [n, port(n, d.kind !== 'router')]));
    devices[d.id] = { id: d.id, kind: d.kind, name: d.name ?? d.id, ports, vlans: { 1: 'default' }, routes: [], ospf: null, pools: [], excluded: [], leases: {}, acls: {}, natFixed: [], priority: 32768, global: [], lines: {}, saved: null, open: d.open ?? (d.kind === 'server' ? [80, 443] : []), dhcp: d.dhcp };
    if (end && d.ip) {
      const [ip, bits] = d.ip.split('/');
      Object.assign(Object.values(ports)[0]!, { ip, mask: Number(bits) });
      devices[d.id]!.gateway = d.gw;
    }
  }
  const end = (s: string): [string, string] => {
    const [id, p] = s.split(':');
    return [id!, p ? (longName(p) ?? p) : Object.keys(devices[id!]!.ports)[0]!];
  };
  let net: Net = { devices, links: lab.links.map(([a, b, dead]) => ({ a: end(a), b: end(b), dead: !!dead })), mode: Object.fromEntries(lab.devices.map((d) => [d.id, { at: 'user' } as Mode])) };
  for (const d of lab.devices) {
    if (!d.run) continue;
    for (const line of ['enable', 'configure terminal', ...d.run, 'end']) {
      const r = cli(net, d.id, line);
      if (r.out.some((x) => x.startsWith('%'))) throw new Error(`${d.id}: ${line}: ${r.out.join(' ')}`);
      net = r.net;
    }
    net = { ...net, devices: { ...net.devices, [d.id]: { ...net.devices[d.id]!, saved: runningConfig(net.devices[d.id]!).join('\n') } }, mode: { ...net.mode, [d.id]: { at: 'user' } } };
  }
  for (const d of lab.devices) if (d.dhcp) net = renew(net, d.id).net;
  for (const d of lab.devices) for (const x of d.noisy ?? []) net.devices[d.id]!.ports[longName(x)!]!.misc.push(NOISE);
  return net;
}

/* ---------------------------------------------------------------- wires */

export function peerOf(n: Net, dev: string, name: string): { dev: string; port: string; dead: boolean } | null {
  const phys = name.split('.')[0]!;
  for (const l of n.links) {
    if (l.a[0] === dev && l.a[1] === phys) return { dev: l.b[0], port: l.b[1], dead: !!l.dead };
    if (l.b[0] === dev && l.b[1] === phys) return { dev: l.a[0], port: l.a[1], dead: !!l.dead };
  }
  return null;
}
/** Is there a light on this port? */
export function linkUp(n: Net, dev: string, name: string): boolean {
  const d = n.devices[dev]!;
  if (/^(Vlan|Loopback)/.test(name)) {
    if (name.startsWith('Loopback')) return d.ports[name]!.up;
    const v = Number(name.slice(4));
    return d.ports[name]!.up && !!d.vlans[v] && Object.values(d.ports).some((p) => !/^(Vlan|Loopback)/.test(p.name) && linkUp(n, dev, p.name) && (isTrunk(n, dev, p) ? carries(p, v) : p.vlan === v));
  }
  const phys = d.ports[name.split('.')[0]!];
  if (!phys?.up || phys.err || (name.includes('.') && !d.ports[name]!.up)) return false;
  const peer = peerOf(n, dev, name);
  if (!peer || peer.dead) return false;
  const other = n.devices[peer.dev]!.ports[peer.port];
  return !!other?.up && !other.err;
}
export function isTrunk(n: Net, dev: string, p: Port): boolean {
  if (p.mode === 'trunk') return true;
  if (p.mode === 'access') return false;
  const peer = peerOf(n, dev, p.name);
  return !!peer && n.devices[peer.dev]!.kind === 'switch' && n.devices[peer.dev]!.ports[peer.port]?.mode === 'trunk';
}
const carries = (p: Port, v: number) => p.allowed === 'all' || p.allowed.includes(v);

/** Spanning tree, one for all VLANs: which ports have to keep quiet. */
export function tree(n: Net): { root: string | null; blocked: Set<string>; rootPort: Record<string, string>; cost: Record<string, number> } {
  const sw = Object.values(n.devices).filter((d) => d.kind === 'switch');
  const rank = (d: Device) => `${String(d.priority).padStart(6, '0')}${macOf(d.id)}`;
  const root = [...sw].sort((a, b) => (rank(a) < rank(b) ? -1 : 1))[0];
  const blocked = new Set<string>();
  const rootPort: Record<string, string> = {};
  if (!root) return { root: null, blocked, rootPort, cost: {} };
  // One tree per island: a switch without a way to the root is its own root.
  const cost: Record<string, number> = {};
  for (const start of [...sw].sort((a, b) => (rank(a) < rank(b) ? -1 : 1))) {
    if (cost[start.id] !== undefined) continue;
    cost[start.id] = 0;
    const todo = [start.id];
    while (todo.length) {
      todo.sort((a, b) => cost[a]! - cost[b]! || (rank(n.devices[a]!) < rank(n.devices[b]!) ? -1 : 1));
      const id = todo.shift()!;
      for (const p of Object.values(n.devices[id]!.ports)) {
        const peer = /^(Vlan|Loop)/.test(p.name) || !linkUp(n, id, p.name) ? null : peerOf(n, id, p.name);
        if (!peer || n.devices[peer.dev]!.kind !== 'switch' || cost[peer.dev] !== undefined) continue;
        cost[peer.dev] = cost[id]! + 4;
        rootPort[peer.dev] = peer.port;
        todo.push(peer.dev);
      }
    }
  }
  for (const l of n.links) {
    const [a, b] = [n.devices[l.a[0]]!, n.devices[l.b[0]]!];
    if (a.kind !== 'switch' || b.kind !== 'switch' || !linkUp(n, a.id, l.a[1])) continue;
    if (rootPort[a.id] === l.a[1] || rootPort[b.id] === l.b[1]) continue;
    const better = cost[a.id]! !== cost[b.id]! ? cost[a.id]! < cost[b.id]! : rank(a) < rank(b);
    blocked.add(better ? `${b.id}:${l.b[1]}` : `${a.id}:${l.a[1]}`);
  }
  return { root: root.id, blocked, rootPort, cost };
}

interface End {
  dev: string;
  port: string;
  ip?: string;
  mask?: number;
}
/** Everybody who hears a shout from this interface. */
function neighbours(n: Net, dev: string, name: string): End[] {
  const out: End[] = [];
  const d = n.devices[dev]!;
  const seen = new Set<string>();
  const quiet = tree(n).blocked;
  const land = (id: string, p: Port) => out.push({ dev: id, port: p.name, ip: p.ip, mask: p.mask });
  const arrive = (id: string, at: string, tag: number | null) => {
    const x = n.devices[id]!;
    const p = x.ports[at];
    if (!p) return;
    if (x.kind !== 'switch') {
      if (tag === null) land(id, p);
      for (const sub of Object.values(x.ports)) if (sub.name.startsWith(`${at}.`) && sub.up && sub.tag === tag && tag !== null) land(id, sub);
      return;
    }
    if (quiet.has(`${id}:${at}`)) return;
    const trunk = isTrunk(n, id, p);
    const v = trunk ? (tag ?? p.native) : tag === null ? p.vlan : -1;
    if (v < 0 || !x.vlans[v] || (trunk && !carries(p, v))) return;
    flood(id, v, at);
  };
  const flood = (id: string, v: number, from: string | null) => {
    if (seen.has(`${id}/${v}`)) return;
    seen.add(`${id}/${v}`);
    const x = n.devices[id]!;
    const svi = x.ports[`Vlan${v}`];
    if (svi && svi.up && from !== `Vlan${v}`) land(id, svi);
    for (const p of Object.values(x.ports)) {
      if (/^(Vlan|Loop)/.test(p.name) || !linkUp(n, id, p.name) || quiet.has(`${id}:${p.name}`)) continue;
      const trunk = isTrunk(n, id, p);
      if (trunk ? !carries(p, v) : p.vlan !== v) continue;
      const peer = peerOf(n, id, p.name)!;
      if (p.name !== from) arrive(peer.dev, peer.port, trunk && p.native !== v ? v : null);
    }
  };
  if (!linkUp(n, dev, name)) return out;
  if (name.startsWith('Vlan')) flood(dev, Number(name.slice(4)), name);
  else if (!name.startsWith('Loopback')) {
    const peer = peerOf(n, dev, name)!;
    arrive(peer.dev, peer.port, name.includes('.') ? (d.ports[name]!.tag ?? null) : null);
  }
  return out;
}

/* --------------------------------------------------------------- routes */

export interface Route {
  code: 'C' | 'S' | 'O' | 'L' | 'S*' | 'O*E2';
  net: string;
  mask: number;
  via?: string;
  port?: string;
}
const connected = (n: Net, d: Device): Route[] => Object.values(d.ports).flatMap((p) => (p.ip && linkUp(n, d.id, p.name) ? [{ code: 'C' as const, net: netOf(p.ip, p.mask!), mask: p.mask!, port: p.name }] : []));

/** Who sees whom in OSPF: same wire, same subnet, both switched on for it, nobody passive. */
export function ospfPeers(n: Net, id: string): { dev: string; ip: string; port: string; area: number }[] {
  const d = n.devices[id]!;
  const area = (x: Device, p: Port) => (p.ip && x.ospf ? x.ospf.nets.find((k) => inside(p.ip!, k.net, k.wild))?.area : undefined);
  return Object.values(d.ports).flatMap((p) => {
    const mine = area(d, p);
    if (mine === undefined || d.ospf!.passive.includes(p.name)) return [];
    return neighbours(n, id, p.name).flatMap((e) => {
      const x = n.devices[e.dev]!;
      const q = x.ports[e.port]!;
      return area(x, q) === mine && !x.ospf!.passive.includes(q.name) && q.mask === p.mask && inside(q.ip!, p.ip!, p.mask!) ? [{ dev: x.id, ip: q.ip!, port: p.name, area: mine }] : [];
    });
  });
}
export function routesOf(n: Net, id: string): Route[] {
  const d = n.devices[id]!;
  const own = connected(n, d);
  const out: Route[] = [...own];
  for (const r of d.routes) if (own.some((c) => inside(r.via, c.net, c.mask))) out.push({ code: r.mask === 0 ? 'S*' : 'S', ...r });
  if (d.ospf) {
    const first: Record<string, { ip: string; port: string }> = {};
    const seen = new Set([id]);
    let ring = [id];
    while (ring.length) {
      const next: string[] = [];
      for (const at of ring) for (const p of ospfPeers(n, at)) {
        if (seen.has(p.dev)) continue;
        seen.add(p.dev);
        first[p.dev] = at === id ? { ip: p.ip, port: p.port } : first[at]!;
        next.push(p.dev);
        const x = n.devices[p.dev]!;
        for (const c of connected(n, x)) {
          if (!x.ospf!.nets.some((k) => inside(x.ports[c.port!]!.ip!, k.net, k.wild)) || out.some((o) => o.net === c.net && o.mask === c.mask)) continue;
          out.push({ code: 'O', net: c.net, mask: c.mask, via: first[p.dev]!.ip, port: first[p.dev]!.port });
        }
        if (x.ospf!.share && x.routes.some((r) => r.mask === 0) && !out.some((o) => o.mask === 0)) out.push({ code: 'O*E2', net: '0.0.0.0', mask: 0, via: first[p.dev]!.ip, port: first[p.dev]!.port });
      }
      ring = next;
    }
  }
  if (d.gateway && !out.some((r) => r.mask === 0)) out.push({ code: 'S*', net: '0.0.0.0', mask: 0, via: d.gateway });
  return out;
}

/* -------------------------------------------------------------- packets */

export interface Packet {
  src: string;
  dst: string;
  proto: 'icmp' | 'tcp' | 'udp';
  port?: number;
  /** The answer to something: extended lists can tell. */
  back?: boolean;
}
export function allowed(d: Device, list: string | undefined, p: Packet): boolean {
  const acl = list ? d.acls[list] : undefined;
  if (!acl || !acl.rules.length) return true;
  for (const r of acl.rules) {
    if (r.proto !== 'ip' && r.proto !== p.proto) continue;
    if (!inside(p.src, ...r.src) || (acl.ext && !inside(p.dst, ...r.dst))) continue;
    if (r.port !== undefined && (p.back || r.port !== p.port)) continue;
    return r.ok;
  }
  return false;
}
export interface Trip {
  ok: boolean;
  hops: string[];
  why?: string;
}
function carry(n: Net, from: string, p: Packet, inPort: string | null, hops: string[], natted: { ip: string } | null): Trip {
  const d = n.devices[from]!;
  if (hops.length > 12) return { ok: false, hops, why: 'loop' };
  const router = d.kind === 'router' || d.kind === 'switch' || d.kind === 'cloud';
  if (inPort && !allowed(d, d.ports[inPort]!.aclIn, p)) return { ok: false, hops, why: 'filtered' };
  // What comes back to the public address belongs to somebody inside.
  let pkt = p;
  if (inPort && d.ports[inPort]!.nat === 'outside') {
    const fixed = d.natFixed.find(([, pub]) => pub === p.dst);
    if (fixed) pkt = { ...p, dst: fixed[0] };
    else if (natted && p.back && p.dst === d.ports[d.natRule?.port ?? '']?.ip) pkt = { ...p, dst: natted.ip };
  }
  if (Object.values(d.ports).some((x) => x.ip === pkt.dst && (x.name.startsWith('Vlan') || x.up))) return { ok: true, hops };
  if (inPort && !router) return { ok: false, hops, why: 'not mine' };
  const route = routesOf(n, from)
    .filter((r) => inside(pkt.dst, r.net, r.mask))
    .sort((a, b) => b.mask - a.mask || (a.code === 'C' ? -1 : 1))[0];
  if (!route) return { ok: false, hops, why: 'no route' };
  const out = route.port ?? connected(n, d).find((c) => inside(route.via!, c.net, c.mask))?.port;
  if (!out) return { ok: false, hops, why: 'no way' };
  const target = route.via ?? pkt.dst;
  const e = neighbours(n, from, out).find((x) => x.ip === target);
  const o = d.ports[out]!;
  if (inPort && !allowed(d, o.aclOut, pkt)) return { ok: false, hops, why: 'filtered' };
  if (!e) return { ok: false, hops, why: route.via ? 'gateway silent' : 'nobody there' };
  if (inPort && o.nat === 'outside' && d.ports[inPort]!.nat === 'inside') {
    const fixed = d.natFixed.find(([priv]) => priv === pkt.src);
    if (fixed) pkt = { ...pkt, src: fixed[1] };
    else if (d.natRule && allowed(d, d.natRule.list, { ...pkt, dst: '0.0.0.0' }) && d.acls[d.natRule.list]) pkt = { ...pkt, src: d.ports[d.natRule.port]?.ip ?? pkt.src };
  }
  p.src = pkt.src;
  return carry(n, e.dev, { ...pkt }, e.port, [...hops, e.ip!], natted);
}
const ownIp = (n: Net, id: string, dst: string): string | null => {
  const d = n.devices[id]!;
  const route = routesOf(n, id)
    .filter((r) => inside(dst, r.net, r.mask))
    .sort((a, b) => b.mask - a.mask)[0];
  const name = route?.port ?? (route ? connected(n, d).find((c) => inside(route.via!, c.net, c.mask))?.port : undefined);
  return (name && d.ports[name]?.ip) || Object.values(d.ports).find((p) => p.ip)?.ip || null;
};
const holder = (n: Net, ip: string): string | null => Object.values(n.devices).find((d) => Object.values(d.ports).some((p) => p.ip === ip) || d.natFixed.some(([, pub]) => pub === ip))?.id ?? null;

/** There and back again, because one direction is not a connection. */
export function reach(n: Net, from: string, dst: string, proto: Packet['proto'] = 'icmp', tcp?: number): Trip {
  const src = ownIp(n, from, dst);
  if (!src) return { ok: false, hops: [], why: 'no address' };
  if (Object.values(n.devices[from]!.ports).some((p) => p.ip === dst)) return { ok: true, hops: [] };
  const last = { src, dst, proto, port: tcp };
  const seen = { ...last };
  // The source may be rewritten on the way, and the answer goes to the rewritten one.
  let final = src;
  const go = carryTrack(n, from, seen, (s) => (final = s));
  if (!go.ok) return go;
  const at = holder(n, dst);
  const end = n.devices[go.end ?? at ?? '']!;
  if (tcp && !end.open.includes(tcp)) return { ok: false, hops: go.hops, why: 'refused' };
  const back = carry(n, end.id, { src: Object.values(end.ports).find((p) => p.ip)?.ip ?? dst, dst: final, proto, port: tcp, back: true }, null, [], final !== src ? { ip: src } : null);
  return back.ok ? { ok: true, hops: go.hops } : { ok: false, hops: go.hops, why: back.why === 'filtered' ? 'answer filtered' : 'no way back' };
}
function carryTrack(n: Net, from: string, p: Packet, seen: (src: string) => void): Trip & { end?: string } {
  const trip = carry(n, from, p, null, [], null);
  // Find out which address arrives, by asking the last router that changes addresses.
  let src = p.src;
  let end: string | undefined;
  for (const d of Object.values(n.devices)) {
    const pub = d.natRule ? d.ports[d.natRule.port]?.ip : undefined;
    const out = Object.values(d.ports).find((x) => x.nat === 'outside');
    if (!out || !trip.hops.some((h) => Object.values(d.ports).some((x) => x.ip === h && x.nat === 'inside'))) continue;
    const fixed = d.natFixed.find(([priv]) => priv === p.src);
    if (fixed) src = fixed[1];
    else if (pub && d.acls[d.natRule!.list] && allowed(d, d.natRule!.list, { ...p, dst: '0.0.0.0' })) src = pub;
  }
  const lastHop = trip.hops.at(-1);
  if (lastHop) end = Object.values(n.devices).find((d) => Object.values(d.ports).some((x) => x.ip === lastHop))?.id;
  seen(src);
  return { ...trip, end };
}

/* ----------------------------------------------------------------- DHCP */

const change = (n: Net, id: string, patch: Partial<Device>): Net => ({ ...n, devices: { ...n.devices, [id]: { ...n.devices[id]!, ...patch } } });
export function renew(n: Net, id: string): { net: Net; ok: boolean } {
  const d = n.devices[id]!;
  const name = Object.keys(d.ports)[0]!;
  const free: Net = change(n, id, { ports: { ...d.ports, [name]: { ...d.ports[name]!, ip: undefined, mask: undefined } }, gateway: undefined, dns: undefined });
  for (const e of neighbours(free, id, name)) {
    const x = free.devices[e.dev]!;
    if (!e.ip) continue;
    const helper = x.ports[e.port]!.helper;
    const server = helper ? free.devices[holder(free, helper) ?? ''] : x;
    if (!server || (helper && !reach(free, x.id, helper).ok)) continue;
    const pool = server.pools.find((p) => p.net && p.mask && inside(e.ip!, p.net, p.mask));
    if (!pool) continue;
    const taken = new Set(Object.values(free.devices).flatMap((k) => Object.values(k.ports).flatMap((p) => (p.ip ? [p.ip] : []))));
    const start = toInt(netOf(pool.net!, pool.mask!));
    for (let i = 1; i < size(pool.mask!) - 1; i++) {
      const ip = toIp(start + i);
      if (taken.has(ip) || server.excluded.some(([a, b]) => start + i >= toInt(a) && start + i <= toInt(b))) continue;
      const withIp = change(free, id, { ports: { ...d.ports, [name]: { ...d.ports[name]!, ip, mask: pool.mask } }, gateway: pool.router, dns: pool.dns });
      return { net: change(withIp, server.id, { leases: { ...server.leases, [ip]: id } }), ok: true };
    }
  }
  const own = `169.254.${1 + (hash(id) % 250)}.${1 + (hash(`${id}x`) % 250)}`;
  return { net: change(free, id, { ports: { ...d.ports, [name]: { ...d.ports[name]!, ip: own, mask: 16 } } }), ok: false };
}

/* ------------------------------------------------------- reading configs */

const range = (list: number[]): string => {
  const out: string[] = [];
  const s = [...new Set(list)].sort((a, b) => a - b);
  for (let i = 0; i < s.length; ) {
    let j = i;
    while (s[j + 1] === s[j]! + 1) j++;
    out.push(j > i ? `${s[i]}-${s[j]}` : `${s[i]}`);
    i = j + 1;
  }
  return out.join(',');
};
const numbers = (text: string): number[] | null => {
  const out: number[] = [];
  for (const part of text.split(',')) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part);
    if (!m) return null;
    for (let i = Number(m[1]); i <= Number(m[2] ?? m[1]); i++) out.push(i);
  }
  return out.every((x) => x > 0 && x < 4095) ? out : null;
};

export function runningConfig(d: Device): string[] {
  const out = [`hostname ${d.name}`, ...d.global];
  if (d.priority !== 32768) out.push(`spanning-tree vlan 1-4094 priority ${d.priority}`);
  for (const [a, b] of d.excluded) out.push(`ip dhcp excluded-address ${a}${a === b ? '' : ` ${b}`}`);
  for (const p of d.pools) out.push('!', `ip dhcp pool ${p.name}`, ...(p.net ? [` network ${p.net} ${maskOf(p.mask!)}`] : []), ...(p.router ? [` default-router ${p.router}`] : []), ...(p.dns ? [` dns-server ${p.dns}`] : []));
  for (const [v, name] of Object.entries(d.vlans)) if (v !== '1') out.push('!', `vlan ${v}`, ` name ${name}`);
  for (const p of Object.values(d.ports)) {
    out.push('!', `interface ${p.name}`);
    if (p.desc) out.push(` description ${p.desc}`);
    if (p.tag) out.push(` encapsulation dot1Q ${p.tag}`);
    if (d.kind === 'switch' && !p.name.startsWith('Vlan')) {
      if (p.vlan !== 1) out.push(` switchport access vlan ${p.vlan}`);
      if (p.native !== 1) out.push(` switchport trunk native vlan ${p.native}`);
      if (p.allowed !== 'all') out.push(` switchport trunk allowed vlan ${p.allowed.length ? range(p.allowed) : 'none'}`);
      if (p.mode !== 'auto') out.push(` switchport mode ${p.mode}`);
      if (p.fast) out.push(' spanning-tree portfast');
      if (p.guard) out.push(' spanning-tree bpduguard enable');
    } else out.push(p.ip ? ` ip address ${p.ip} ${maskOf(p.mask!)}` : ' no ip address');
    if (p.helper) out.push(` ip helper-address ${p.helper}`);
    if (p.aclIn) out.push(` ip access-group ${p.aclIn} in`);
    if (p.aclOut) out.push(` ip access-group ${p.aclOut} out`);
    if (p.nat) out.push(` ip nat ${p.nat}`);
    out.push(...p.misc.filter((x) => x !== NOISE).map((x) => ` ${x}`));
    if (!p.up) out.push(' shutdown');
  }
  if (d.ospf) out.push('!', `router ospf ${d.ospf.id}`, ...(d.ospf.router ? [` router-id ${d.ospf.router}`] : []), ...d.ospf.passive.map((p) => ` passive-interface ${p}`), ...d.ospf.nets.map((k) => ` network ${k.net} ${toIp(size(k.wild) - 1)} area ${k.area}`), ...(d.ospf.share ? [' default-information originate'] : []));
  if (d.gateway) out.push(`ip default-gateway ${d.gateway}`);
  for (const [a, b] of d.natFixed) out.push(`ip nat inside source static ${a} ${b}`);
  if (d.natRule) out.push(`ip nat inside source list ${d.natRule.list} interface ${d.natRule.port} overload`);
  if (d.routes.length) out.push('!');
  for (const r of d.routes) out.push(`ip route ${r.net} ${maskOf(r.mask)} ${r.via}`);
  for (const [name, acl] of Object.entries(d.acls)) {
    if (/^\d+$/.test(name)) out.push(...acl.rules.map((r) => `access-list ${name} ${r.text}`));
    else out.push(`ip access-list ${acl.ext ? 'extended' : 'standard'} ${name}`, ...acl.rules.map((r) => ` ${r.text}`));
  }
  for (const [name, list] of Object.entries(d.lines)) out.push('!', `line ${name}`, ...list.map((x) => ` ${x}`));
  return [...out, '!', 'end'];
}

const pad = (s: string, n: number) => (s.length >= n ? `${s} ` : s.padEnd(n));
/** A table like on the real thing, but its columns are only as wide as they have to be. Phones are narrow. */
const table = (head: string[], rows: string[][], gap = 2): string[] => {
  const width = head.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i]?.length ?? 0)) + gap);
  return [head, ...rows].map((r) => r.map((x, i) => pad(x, width[i]!)).join('').trimEnd());
};

/* ------------------------------------------------------ the command line */

export interface CliRun {
  net: Net;
  out: string[];
  clear?: boolean;
}
type Args = string[];
interface Cmd {
  in: Mode['at'][];
  /** Words, and holes: <ip> <mask> <num> <word> <text> <if> <vlans>. A word in brackets may be missing. */
  say: string;
  help?: string;
  run: (c: Ctx, a: Args) => string[] | void;
}
interface Ctx {
  n: Net;
  id: string;
  d: Device;
  mode: Mode;
  set(patch: Partial<Device>): void;
  go(mode: Mode): void;
  /** Changes every interface that is open right now. */
  ports(how: (p: Port) => Partial<Port>): void;
}

const EXEC: Mode['at'][] = ['user', 'exec'];
const CONF: Mode['at'][] = ['config', 'if', 'vlan', 'router', 'line', 'dhcp', 'acl'];
const SWITCH = 'switch only';

const rule = (ok: boolean, words: string[], ext: boolean): Rule | string => {
  const w = [...words];
  const text = `${ok ? 'permit' : 'deny'} ${words.join(' ')}`;
  const proto = ext ? w.shift() : 'ip';
  if (!proto || !['ip', 'tcp', 'udp', 'icmp'].includes(proto)) return "% Invalid input detected at '^' marker.";
  const side = (): [string, number] | null => {
    const x = w.shift();
    if (x === 'any') return ['0.0.0.0', 0];
    if (x === 'host') return isIp(w[0] ?? '') ? [w.shift()!, 32] : null;
    if (!x || !isIp(x)) return null;
    if (w[0] && isIp(w[0])) {
      const b = wildBits(w.shift()!);
      return b < 0 ? null : [x, b];
    }
    return ext ? null : [x, 32];
  };
  const src = side();
  const dst = ext ? side() : (['0.0.0.0', 0] as [string, number]);
  if (!src || !dst) return '% Incomplete command.';
  let p: number | undefined;
  if (w[0] === 'eq') {
    const named: Record<string, number> = { www: 80, telnet: 23, domain: 53, smtp: 25, ftp: 21, ssh: 22 };
    p = named[w[1] ?? ''] ?? Number(w[1]);
    if (!Number.isInteger(p)) return '% Incomplete command.';
    w.splice(0, 2);
  }
  if (w[0] === 'log') w.shift();
  if (w.length) return "% Invalid input detected at '^' marker.";
  return { ok, proto, src, dst, port: p, text };
};
const addRule = (c: Ctx, name: string, ok: boolean, words: string[], ext: boolean): string[] | void => {
  const r = rule(ok, words, ext);
  if (typeof r === 'string') return [r];
  const old = c.d.acls[name] ?? { ext, rules: [] };
  c.set({ acls: { ...c.d.acls, [name]: { ext, rules: [...old.rules, r] } } });
};
const isExt = (name: string) => Number(name) >= 100;
const without = <T,>(o: Record<string, T>, key: string): Record<string, T> => Object.fromEntries(Object.entries(o).filter(([k]) => k !== key));
const once = (list: string[], line: string, same = (x: string) => x === line) => [...list.filter((x) => !same(x)), line];
const starts = (word: string) => (x: string) => x.startsWith(word);

function pingText(c: Ctx, ip: string): string[] {
  const t = reach(c.n, c.id, ip);
  const mark = t.ok ? '!!!!!' : t.why === 'filtered' || t.why === 'no route' ? 'U.U.U' : '.....';
  return ['Type escape sequence to abort.', `Sending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:`, mark, `Success rate is ${t.ok ? '100 percent (5/5), round-trip min/avg/max = 1/2/4 ms' : '0 percent (0/5)'}`];
}
const webIp = (n: Net) => Object.values(Object.values(n.devices).find((x) => x.kind === 'server')?.ports ?? {})[0]?.ip ?? '198.51.100.10';
const vlanExists = (d: Device, v: number) => !!d.vlans[v];

const CMDS: Cmd[] = [
  { in: ['user'], say: 'enable', help: 'Turn on privileged commands', run: (c) => c.go({ at: 'exec' }) },
  { in: ['exec'], say: 'disable', help: 'Turn off privileged commands', run: (c) => c.go({ at: 'user' }) },
  { in: ['exec'], say: 'configure terminal', help: 'Enter configuration mode', run: (c) => (c.go({ at: 'config' }), ['Enter configuration commands, one per line.  End with CNTL/Z.']) },
  { in: [...EXEC, ...CONF], say: 'exit', help: 'One level up', run: (c) => c.go({ at: c.mode.at === 'config' ? 'exec' : CONF.includes(c.mode.at) ? 'config' : 'user' }) },
  { in: CONF, say: 'end', help: 'Back to privileged mode', run: (c) => c.go({ at: 'exec' }) },
  { in: EXEC, say: 'ping <ip>', help: 'Is anybody there?', run: (c, [ip]) => pingText(c, ip!) },
  {
    in: EXEC,
    say: 'traceroute <ip>',
    help: 'Which way do they take?',
    run: (c, [ip]) => {
      const t = reach(c.n, c.id, ip!);
      return ['Type escape sequence to abort.', `Tracing the route to ${ip}`, ...t.hops.map((h, i) => ` ${i + 1}  ${h}  1 msec 1 msec 2 msec`), ...(t.ok ? [] : [` ${t.hops.length + 1}  *  *  *`])];
    },
  },
  {
    in: ['exec'],
    say: 'copy running-config startup-config',
    help: 'Save, so that it survives a restart',
    run: (c) => (c.set({ saved: runningConfig(c.d).join('\n') }), ['Destination filename [startup-config]? ', 'Building configuration...', '[OK]']),
  },
  { in: ['exec'], say: 'write [memory]', help: 'The short way to save', run: (c) => (c.set({ saved: runningConfig(c.d).join('\n') }), ['Building configuration...', '[OK]']) },
  { in: ['exec'], say: 'clear mac address-table dynamic', run: () => {} },
  { in: ['exec'], say: 'clear counters', run: () => ['Clear "show interface" counters on all interfaces [confirm]'] },
  { in: ['exec'], say: 'reload', help: 'Restart', run: () => ['Not in the middle of the day. Ask Badong first.'] },

  /* Looking */
  { in: ['exec'], say: 'show running-config', help: 'The configuration that is working now', run: (c) => ['Building configuration...', '', 'Current configuration:', '!', ...runningConfig(c.d)] },
  { in: ['exec'], say: 'show startup-config', help: 'The configuration after a restart', run: (c) => (c.d.saved ? c.d.saved.split('\n') : ['startup-config is not present']) },
  {
    in: EXEC,
    say: 'show ip interface brief',
    help: 'All interfaces in one table',
    run: (c) =>
      table(
        ['Interface', 'IP-Address', 'OK?', 'Method', 'Status', 'Protocol'],
        Object.values(c.d.ports).map((p) => [shortName(p.name), p.ip ?? 'unassigned', 'YES', p.ip ? 'manual' : 'unset', p.err ? 'down' : p.up ? (linkUp(c.n, c.id, p.name) ? 'up' : 'down') : 'administratively down', linkUp(c.n, c.id, p.name) ? 'up' : 'down']),
        1,
      ),
  },
  {
    in: EXEC,
    say: 'show interfaces status',
    help: 'Ports, VLANs and who has a link',
    run: (c) =>
      table(
        ['Port', 'Name', 'Status', 'Vlan', 'Duplex', 'Speed', 'Type'],
        Object.values(c.d.ports)
          .filter((p) => !/^(Vlan|Loop)/.test(p.name))
          .map((p) => [shortName(p.name), (p.desc ?? '').slice(0, 18), p.err ? 'err-disabled' : !p.up ? 'disabled' : linkUp(c.n, c.id, p.name) ? 'connected' : 'notconnect', isTrunk(c.n, c.id, p) ? 'trunk' : c.d.kind === 'switch' ? String(p.vlan) : 'routed', p.misc.includes(NOISE) ? 'a-half' : 'a-full', p.misc.includes(NOISE) ? 'a-100' : 'a-1000', '10/100/1000BaseTX']),
        1,
      ),
  },
  {
    in: EXEC,
    say: 'show interfaces trunk',
    help: 'Which lines carry many VLANs',
    run: (c) => {
      const list = Object.values(c.d.ports).filter((p) => !/^(Vlan|Loop)/.test(p.name) && isTrunk(c.n, c.id, p) && linkUp(c.n, c.id, p.name));
      if (!list.length) return [''];
      const have = Object.keys(c.d.vlans).map(Number);
      return [
        ...table(['Port', 'Mode', 'Encapsulation', 'Status', 'Native vlan'], list.map((p) => [shortName(p.name), p.mode === 'trunk' ? 'on' : 'auto', '802.1q', 'trunking', String(p.native)]), 1),
        '',
        ...table(['Port', 'Vlans allowed on trunk'], list.map((p) => [shortName(p.name), p.allowed === 'all' ? '1-4094' : range(p.allowed) || 'none'])),
        '',
        ...table(['Port', 'Vlans allowed and active in management domain'], list.map((p) => [shortName(p.name), range(have.filter((v) => carries(p, v))) || 'none']), 1),
      ];
    },
  },
  {
    in: EXEC,
    say: 'show interfaces <if>',
    help: 'Everything about one port',
    run: (c, [name]) => {
      const p = c.d.ports[name!];
      if (!p) return ["% Invalid input detected at '^' marker."];
      const up = linkUp(c.n, c.id, p.name);
      return [
        `${p.name} is ${p.err ? 'down' : p.up ? (up ? 'up' : 'down') : 'administratively down'}, line protocol is ${up ? 'up (connected)' : `down (${p.err ? 'err-disabled' : p.up ? 'notconnect' : 'disabled'})`}`,
        `  Hardware is Gigabit Ethernet, address is ${macOf(`${c.id}${p.name}`)}`,
        ...(p.desc ? [`  Description: ${p.desc}`] : []),
        ...(p.ip ? [`  Internet address is ${p.ip}/${p.mask}`] : []),
        '  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec',
        `  ${p.misc.includes(NOISE) ? 'Half-duplex, 100Mb/s' : 'Full-duplex, 1000Mb/s'}, media type is 10/100/1000BaseTX`,
        `     ${p.misc.includes(NOISE) ? '18423 input errors, 18423 CRC, 0 frame' : '0 input errors, 0 CRC, 0 frame'}, 0 overrun, 0 ignored`,
      ];
    },
  },
  {
    in: EXEC,
    say: 'show vlan [brief]',
    help: 'VLANs and their ports',
    run: (c) =>
      c.d.kind !== 'switch'
        ? ["% Invalid input detected at '^' marker."]
        : (() => {
            const rows = Object.entries(c.d.vlans).flatMap(([v, name]) => {
              const list = Object.values(c.d.ports).filter((p) => !/^(Vlan|Loop)/.test(p.name) && !isTrunk(c.n, c.id, p) && p.vlan === Number(v)).map((p) => shortName(p.name));
              const parts: string[] = [];
              for (let i = 0; i < Math.max(1, list.length); i += 2) parts.push(list.slice(i, i + 2).join(', '));
              return parts.map((r, i) => (i ? ['', '', '', r] : [v, name, 'active', r]));
            });
            const wide = Math.max(8, ...rows.map((r) => r[1]!.length));
            const [head, ...body] = table(['VLAN', 'Name'.padEnd(wide), 'Status   ', 'Ports'], rows, 1);
            return [head!, `---- ${'-'.repeat(wide)} --------- ----------------`, ...body];
          })(),
  },
  {
    in: EXEC,
    say: 'show mac address-table',
    help: 'Who sits behind which port',
    run: (c) => {
      const quiet = tree(c.n).blocked;
      const rows = Object.values(c.d.ports).flatMap((p) => {
        if (/^(Vlan|Loop)/.test(p.name) || !linkUp(c.n, c.id, p.name) || quiet.has(`${c.id}:${p.name}`)) return [];
        const vlans = isTrunk(c.n, c.id, p) ? Object.keys(c.d.vlans).map(Number).filter((v) => carries(p, v)) : [p.vlan];
        return vlans.flatMap((v) => behind(c.n, c.id, p.name, v).map((e) => ` ${pad(String(v), 7)}${macOf(`${e.dev}${e.port.split('.')[0]}`)}    DYNAMIC     ${shortName(p.name)}`));
      });
      return ['          Mac Address Table', '-------------------------------------------', '', 'Vlan    Mac Address       Type        Ports', '----    -----------       --------    -----', ...rows, `Total Mac Addresses for this criterion: ${rows.length}`];
    },
  },
  {
    in: EXEC,
    say: 'show ip route',
    help: 'Where packets go from here',
    run: (c) => {
      const list = routesOf(c.n, c.id);
      const def = list.find((r) => r.mask === 0);
      return [
        'Codes: L - local, C - connected, S - static, O - OSPF, * - candidate default',
        '',
        `Gateway of last resort is ${def ? `${def.via} to network 0.0.0.0` : 'not set'}`,
        '',
        ...list.flatMap((r) => (r.code === 'C' ? [`C        ${r.net}/${r.mask} is directly connected, ${r.port}`, `L        ${c.d.ports[r.port!]!.ip}/32 is directly connected, ${r.port}`] : [`${pad(r.code, 9)}${r.net}/${r.mask} [${r.code.startsWith('S') ? '1/0' : '110/2'}] via ${r.via}`])),
      ];
    },
  },
  {
    in: EXEC,
    say: 'show ip ospf neighbor',
    help: 'Routers that talk to each other',
    run: (c) => (c.d.ospf ? table(['Neighbor ID', 'Pri', 'State', 'Dead Time', 'Address', 'Interface'], ospfPeers(c.n, c.id).map((p) => [c.n.devices[p.dev]!.ospf!.router ?? p.ip, '  1', 'FULL/DR', `00:00:3${(p.ip.length * 3) % 10}`, p.ip, p.port]), 1) : []),
  },
  {
    in: EXEC,
    say: 'show cdp neighbors [detail]',
    help: 'What is plugged in at the other end',
    run: (c) =>
      table(
        ['Device ID', 'Local Intrfce', 'Holdtme', 'Capability', 'Platform', 'Port ID'],
        Object.values(c.d.ports).flatMap((p) => {
          const peer = linkUp(c.n, c.id, p.name) ? peerOf(c.n, c.id, p.name) : null;
          const x = peer && c.n.devices[peer.dev]!;
          return x && (x.kind === 'switch' || x.kind === 'router') && !p.name.includes('.') ? [[x.name, shortName(p.name), '150', x.kind === 'switch' ? 'S I' : 'R', x.kind === 'switch' ? 'C9200L' : 'C8200L', shortName(peer!.port)]] : [];
        }),
        1,
      ),
  },
  {
    in: EXEC,
    say: 'show arp',
    help: 'Addresses next door',
    run: (c) =>
      table(
        ['Protocol', 'Address', 'Age (min)', 'Hardware Addr', 'Type', 'Interface'],
        Object.values(c.d.ports).flatMap((p) =>
          p.ip
            ? [
                ['Internet', p.ip, '        -', macOf(`${c.id}${p.name.split('.')[0]}`), 'ARPA', shortName(p.name)],
                ...neighbours(c.n, c.id, p.name)
                  .filter((e) => e.ip && inside(e.ip, p.ip!, p.mask!))
                  .map((e) => ['Internet', e.ip!, '        4', macOf(`${e.dev}${e.port.split('.')[0]}`), 'ARPA', shortName(p.name)]),
              ]
            : [],
        ),
        1,
      ),
  },
  { in: ['exec'], say: 'show ip dhcp binding', help: 'Addresses that were handed out', run: (c) => table(['IP address', 'Client-ID', 'Lease expiration', 'Type'], Object.entries(c.d.leases).map(([ip, id]) => [ip, macOf(`${id}Eth0`), 'Jan 12 2027 08:00 AM', 'Automatic']), 1) },
  { in: ['exec'], say: 'show access-lists', help: 'Who may pass', run: (c) => Object.entries(c.d.acls).flatMap(([name, a]) => [`${a.ext ? 'Extended' : 'Standard'} IP access list ${name}`, ...a.rules.map((r, i) => `    ${(i + 1) * 10} ${r.text}`)]) },
  {
    in: EXEC,
    say: 'show spanning-tree',
    help: 'Who is the root, and who keeps quiet',
    run: (c) => {
      const t = tree(c.n);
      const mine = t.cost[c.id] === 0;
      const root = mine ? c.d : c.n.devices[t.root ?? c.id]!;
      return [
        'VLAN0001',
        '  Spanning tree enabled protocol rstp',
        `  Root ID    Priority    ${root.priority + 1}`,
        `             Address     ${macOf(root.id)}`,
        mine ? '             This bridge is the root' : `             Cost        ${t.cost[c.id]}`,
        ...(mine ? [] : [`             Port        ${t.rootPort[c.id]}`]),
        `  Bridge ID  Priority    ${c.d.priority + 1}`,
        `             Address     ${macOf(c.id)}`,
        '',
        'Interface   Role Sts Cost      Prio.Nbr Type',
        '----------- ---- --- --------- -------- ----',
        ...Object.values(c.d.ports)
          .filter((p) => !/^(Vlan|Loop)/.test(p.name) && linkUp(c.n, c.id, p.name))
          .map((p) => {
            const quiet = t.blocked.has(`${c.id}:${p.name}`);
            return `${pad(shortName(p.name), 12)}${quiet ? 'Altn BLK' : t.rootPort[c.id] === p.name ? 'Root FWD' : 'Desg FWD'} 4         128.1    P2p${p.fast ? ' Edge' : ''}`;
          }),
      ];
    },
  },
  { in: EXEC, say: 'show version', help: 'Model, software and uptime', run: (c) => [`${c.d.kind === 'switch' ? 'Switch' : 'Router'} software, Version 17.12, RELEASE SOFTWARE`, `${c.d.name} uptime is 41 weeks, 2 days, 3 hours`, 'Last reload reason: PowerOn'] },
  {
    in: ['exec'],
    say: 'show ip nat translations',
    help: 'Private and public addresses',
    run: (c) => {
      const rule = c.d.natRule && c.d.acls[c.d.natRule.list] ? c.d.natRule : null;
      const inner = rule ? Object.values(c.n.devices).filter((x) => x.kind === 'pc' && allowed(c.d, rule.list, { src: Object.values(x.ports)[0]!.ip ?? '0.0.0.0', dst: '0.0.0.0', proto: 'tcp' })) : [];
      const web = `${webIp(c.n)}:443`;
      return table(
        ['Pro', 'Inside global', 'Inside local', 'Outside local', 'Outside global'],
        [...c.d.natFixed.map(([a, b]) => ['---', b, a, '---', '---']), ...inner.map((x, i) => ['tcp', `${c.d.ports[rule!.port]?.ip}:${5010 + i}`, `${Object.values(x.ports)[0]!.ip}:${5010 + i}`, web, web])],
        1,
      );
    },
  },

  /* Changing: everywhere */
  { in: ['config'], say: 'hostname <word>', help: 'Give it a name', run: (c, [x]) => c.set({ name: x! }) },
  { in: ['config'], say: 'enable secret <text>', help: 'Password for enable, stored as a hash', run: (c) => c.set({ global: once(c.d.global, 'enable secret 9 $9$kR2v...', starts('enable ')) }) },
  { in: ['config'], say: 'enable password <text>', run: (c, [x]) => c.set({ global: once(c.d.global, `enable password ${x}`, starts('enable password')) }) },
  { in: ['config'], say: 'service password-encryption', run: (c) => c.set({ global: once(c.d.global, 'service password-encryption') }) },
  { in: ['config'], say: 'banner motd <text>', run: (c, [x]) => c.set({ global: once(c.d.global, `banner motd ${x}`, starts('banner motd')) }) },
  { in: ['config'], say: 'username <word> secret <text>', help: 'An account of your own', run: (c, [x]) => c.set({ global: once(c.d.global, `username ${x} secret 9 $9$Wq8t...`, starts(`username ${x} `)) }) },
  { in: ['config'], say: 'username <word> privilege <num> secret <text>', run: (c, [x, p]) => c.set({ global: once(c.d.global, `username ${x} privilege ${p} secret 9 $9$Wq8t...`, starts(`username ${x} `)) }) },
  { in: ['config'], say: 'ip domain-name <word>', run: (c, [x]) => c.set({ global: once(c.d.global, `ip domain-name ${x}`, starts('ip domain-name')) }) },
  { in: ['config'], say: 'no ip domain-lookup', run: (c) => c.set({ global: once(c.d.global, 'no ip domain-lookup') }) },
  { in: ['config'], say: 'crypto key generate rsa', help: 'Keys, so that SSH can start', run: (c) => (c.d.global.some(starts('ip domain-name')) ? (c.set({ global: once(c.d.global, 'crypto key rsa 2048') }), ['The name for the keys will be: ' + c.d.name, '% Generating 2048 bit RSA keys, keys will be non-exportable...', '[OK]'].filter((x) => !x.startsWith('%')) ) : ['% Please define a domain-name first.']) },
  { in: ['config'], say: 'crypto key generate rsa modulus <num>', run: (c, [x]) => (c.d.global.some(starts('ip domain-name')) ? c.set({ global: once(c.d.global, `crypto key rsa ${x}`, starts('crypto key')) }) : ['% Please define a domain-name first.']) },
  { in: ['config'], say: 'ip ssh version <num>', run: (c, [x]) => c.set({ global: once(c.d.global, `ip ssh version ${x}`, starts('ip ssh version')) }) },
  { in: ['config'], say: 'ntp server <ip>', run: (c, [x]) => c.set({ global: once(c.d.global, `ntp server ${x}`) }) },
  { in: ['config'], say: 'logging host <ip>', run: (c, [x]) => c.set({ global: once(c.d.global, `logging host ${x}`) }) },
  { in: ['config'], say: 'logging <ip>', run: (c, [x]) => c.set({ global: once(c.d.global, `logging host ${x}`) }) },
  { in: ['config'], say: 'snmp-server community <word> <word>', run: (c, [x, y]) => c.set({ global: once(c.d.global, `snmp-server community ${x} ${y}`) }) },
  { in: ['config'], say: 'no snmp-server community <word>', run: (c, [x]) => c.set({ global: c.d.global.filter((g) => !g.startsWith(`snmp-server community ${x}`)) }) },
  { in: ['config'], say: 'ip routing', run: (c) => c.set({ global: once(c.d.global, 'ip routing') }) },
  { in: ['config'], say: 'ip default-gateway <ip>', help: 'How the switch itself gets out', run: (c, [x]) => c.set({ gateway: x }) },
  { in: ['config', 'vlan'], say: 'vlan <vlans>', help: 'Make a VLAN', run: (c, [x]) => (c.d.kind === 'switch' ? (c.set({ vlans: Object.fromEntries([...Object.entries(c.d.vlans), ...numbers(x!)!.filter((v) => !c.d.vlans[v]).map((v) => [v, `VLAN${String(v).padStart(4, '0')}`] as const)].sort((a, b) => Number(a[0]) - Number(b[0]))) }), c.go({ at: 'vlan', on: numbers(x!)!.map(String) })) : [SWITCH]) },
  { in: ['config'], say: 'no vlan <num>', run: (c, [x]) => (Number(x) === 1 ? ['%Default VLAN 1 may not be deleted.'] : c.set({ vlans: without(c.d.vlans as Record<string, string>, x!) })) },
  { in: ['vlan'], say: 'name <word>', help: 'What the VLAN is for', run: (c, [x]) => c.set({ vlans: { ...c.d.vlans, ...Object.fromEntries(c.mode.on!.map((v) => [v, x!])) } }) },
  { in: ['config'], say: 'spanning-tree vlan <vlans> priority <num>', help: 'Lower wins the election', run: (c, [, p]) => (Number(p) % 4096 ? ['% Bridge Priority must be in increments of 4096.'] : c.set({ priority: Number(p) })) },
  { in: ['config'], say: 'spanning-tree vlan <vlans> root primary', run: (c) => c.set({ priority: 24576 }) },
  { in: ['config'], say: 'spanning-tree mode <word>', run: (c, [x]) => c.set({ global: once(c.d.global, `spanning-tree mode ${x}`, starts('spanning-tree mode')) }) },

  /* Interfaces */
  {
    in: ['config', 'if', 'vlan', 'router', 'line', 'dhcp', 'acl'],
    say: 'interface <if>',
    help: 'Open a port',
    run: (c, [name]) => {
      if (!c.d.ports[name!]) {
        const sub = /^(.+)\.(\d+)$/.exec(name!);
        if (!(sub && c.d.kind === 'router' && c.d.ports[sub[1]!]) && !/^(Vlan|Loopback)\d+$/.test(name!)) return ["% Invalid input detected at '^' marker."];
        if (name!.startsWith('Vlan') && c.d.kind !== 'switch') return ["% Invalid input detected at '^' marker."];
        c.set({ ports: { ...c.d.ports, [name!]: port(name!, true) } });
      }
      c.go({ at: 'if', on: [name!] });
    },
  },
  {
    in: ['config', 'if'],
    say: 'interface range <range>',
    help: 'Open several ports at once',
    run: (c, [text]) => {
      const list: string[] = [];
      for (const part of text!.split(',')) {
        const m = /^\s*([A-Za-z]+)\s*((?:\d+\/)*)(\d+)(?:\s*-\s*(\d+))?\s*$/.exec(part);
        if (!m) return ["% Invalid input detected at '^' marker."];
        for (let i = Number(m[3]); i <= Number(m[4] ?? m[3]); i++) {
          const name = longName(`${m[1]}${m[2]}${i}`);
          if (!name || !c.d.ports[name]) return ["% Invalid input detected at '^' marker."];
          list.push(name);
        }
      }
      c.go({ at: 'if', on: list });
    },
  },
  { in: ['if'], say: 'description <text>', help: 'A note for the next person', run: (c, [x]) => c.ports(() => ({ desc: x })) },
  { in: ['if'], say: 'shutdown', help: 'Switch the port off', run: (c) => c.ports(() => ({ up: false, err: false })) },
  { in: ['if'], say: 'no shutdown', help: 'Switch the port on', run: (c) => c.ports(() => ({ up: true, err: false })) },
  {
    in: ['if'],
    say: 'ip address <ip> <mask>',
    help: 'Give it an address',
    run: (c, [ip, mask]) => {
      const b = bitsOf(mask!);
      const p = c.d.ports[c.mode.on![0]!]!;
      if (b < 1) return [`Bad mask ${mask} for address ${ip}`];
      if (c.d.kind === 'switch' && !p.name.startsWith('Vlan')) return ["% Invalid input detected at '^' marker."];
      if (p.name.includes('.') && !p.tag) return ['% Configuring IP routing on a LAN subinterface is only allowed if that subinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q, or ISL vLAN.'];
      if (b < 31 && (netOf(ip!, b) === ip || toInt(ip!) === toInt(netOf(ip!, b)) + size(b) - 1)) return [`Bad mask /${b} for address ${ip}`];
      const clash = Object.values(c.d.ports).find((x) => x !== p && x.ip && (inside(x.ip, ip!, b) || inside(ip!, x.ip, x.mask!)));
      if (clash) return [`% ${netOf(ip!, b)} overlaps with ${clash.name}`];
      c.ports(() => ({ ip, mask: b }));
    },
  },
  { in: ['if'], say: 'no ip address', run: (c) => c.ports(() => ({ ip: undefined, mask: undefined })) },
  { in: ['if'], say: 'switchport mode access', help: 'For one device', run: (c) => c.ports(() => ({ mode: 'access' })) },
  { in: ['if'], say: 'switchport mode trunk', help: 'For many VLANs', run: (c) => c.ports(() => ({ mode: 'trunk' })) },
  { in: ['if'], say: 'switchport mode dynamic <word>', run: (c) => c.ports(() => ({ mode: 'auto' })) },
  { in: ['if'], say: 'no switchport mode', run: (c) => c.ports(() => ({ mode: 'auto' })) },
  {
    in: ['if'],
    say: 'switchport access vlan <num>',
    help: 'Which VLAN this device lives in',
    run: (c, [v]) => {
      const made = !vlanExists(c.d, Number(v));
      if (made) c.set({ vlans: { ...c.d.vlans, [Number(v)]: `VLAN${v!.padStart(4, '0')}` } });
      c.ports(() => ({ vlan: Number(v) }));
      return made ? [`% Access VLAN does not exist. Creating vlan ${v}`].map((x) => x.slice(2)) : undefined;
    },
  },
  { in: ['if'], say: 'no switchport access vlan', run: (c) => c.ports(() => ({ vlan: 1 })) },
  { in: ['if'], say: 'switchport trunk allowed vlan <vlans>', help: 'Which VLANs may pass', run: (c, [x]) => c.ports(() => ({ allowed: numbers(x!)! })) },
  { in: ['if'], say: 'switchport trunk allowed vlan add <vlans>', run: (c, [x]) => c.ports((p) => ({ allowed: p.allowed === 'all' ? 'all' : [...new Set([...p.allowed, ...numbers(x!)!])] })) },
  { in: ['if'], say: 'switchport trunk allowed vlan remove <vlans>', run: (c, [x]) => c.ports((p) => ({ allowed: (p.allowed === 'all' ? Array.from({ length: 4094 }, (_, i) => i + 1) : p.allowed).filter((v) => !numbers(x!)!.includes(v)) })) },
  { in: ['if'], say: 'switchport trunk allowed vlan all', run: (c) => c.ports(() => ({ allowed: 'all' })) },
  { in: ['if'], say: 'no switchport trunk allowed vlan', run: (c) => c.ports(() => ({ allowed: 'all' })) },
  { in: ['if'], say: 'switchport trunk native vlan <num>', run: (c, [x]) => c.ports(() => ({ native: Number(x) })) },
  { in: ['if'], say: 'no switchport trunk native vlan', run: (c) => c.ports(() => ({ native: 1 })) },
  { in: ['if'], say: 'switchport trunk encapsulation dot1q', run: () => {} },
  { in: ['if'], say: 'switchport nonegotiate', run: (c) => c.ports((p) => ({ misc: once(p.misc, 'switchport nonegotiate') })) },
  { in: ['if'], say: 'switchport voice vlan <num>', run: (c, [x]) => c.ports((p) => ({ misc: once(p.misc, `switchport voice vlan ${x}`, starts('switchport voice')) })) },
  { in: ['if'], say: 'switchport port-security', help: 'Limit who may plug in', run: (c) => c.ports((p) => ({ misc: once(p.misc, 'switchport port-security') })) },
  { in: ['if'], say: 'switchport port-security maximum <num>', run: (c, [x]) => c.ports((p) => ({ misc: once(p.misc, `switchport port-security maximum ${x}`, starts('switchport port-security maximum')) })) },
  { in: ['if'], say: 'switchport port-security violation <word>', run: (c, [x]) => c.ports((p) => ({ misc: once(p.misc, `switchport port-security violation ${x}`, starts('switchport port-security violation')) })) },
  { in: ['if'], say: 'switchport port-security mac-address sticky', run: (c) => c.ports((p) => ({ misc: once(p.misc, 'switchport port-security mac-address sticky') })) },
  { in: ['if'], say: 'channel-group <num> mode <word>', run: (c, [x, m]) => c.ports((p) => ({ misc: once(p.misc, `channel-group ${x} mode ${m}`, starts('channel-group')) })) },
  { in: ['if'], say: 'spanning-tree portfast', help: 'For ports with one computer', run: (c) => (c.ports(() => ({ fast: true })), ['Warning: portfast should only be enabled on ports connected to a single host.']) },
  { in: ['if'], say: 'no spanning-tree portfast', run: (c) => c.ports(() => ({ fast: false })) },
  { in: ['if'], say: 'spanning-tree bpduguard enable', help: 'Shut the port if a switch shows up', run: (c) => c.ports(() => ({ guard: true })) },
  { in: ['if'], say: 'speed <word>', run: (c, [x]) => c.ports((p) => ({ misc: once(p.misc, `speed ${x}`, starts('speed')) })) },
  { in: ['if'], say: 'duplex <word>', run: (c, [x]) => c.ports((p) => ({ misc: once(p.misc, `duplex ${x}`, starts('duplex')) })) },
  { in: ['if'], say: 'encapsulation dot1q <num>', help: 'Which VLAN this subinterface speaks', run: (c, [x]) => (c.mode.on![0]!.includes('.') ? c.ports(() => ({ tag: Number(x) })) : ["% Invalid input detected at '^' marker."]) },
  { in: ['if'], say: 'ip helper-address <ip>', help: 'Pass DHCP questions on to this server', run: (c, [x]) => c.ports(() => ({ helper: x })) },
  { in: ['if'], say: 'no ip helper-address', run: (c) => c.ports(() => ({ helper: undefined })) },
  { in: ['if'], say: 'ip access-group <word> in', help: 'Check what comes in here', run: (c, [x]) => c.ports(() => ({ aclIn: x })) },
  { in: ['if'], say: 'ip access-group <word> out', run: (c, [x]) => c.ports(() => ({ aclOut: x })) },
  { in: ['if'], say: 'no ip access-group <word> in', run: (c) => c.ports(() => ({ aclIn: undefined })) },
  { in: ['if'], say: 'no ip access-group <word> out', run: (c) => c.ports(() => ({ aclOut: undefined })) },
  { in: ['if'], say: 'ip nat inside', run: (c) => c.ports(() => ({ nat: 'inside' })) },
  { in: ['if'], say: 'ip nat outside', run: (c) => c.ports(() => ({ nat: 'outside' })) },

  /* Routing */
  {
    in: ['config'],
    say: 'ip route <ip> <mask> <ip>',
    help: 'Tell it the way by hand',
    run: (c, [net, mask, via]) => {
      const b = bitsOf(mask!);
      if (b < 0 || netOf(net!, b) !== net) return ['%Inconsistent address and mask'];
      c.set({ routes: [...c.d.routes.filter((r) => !(r.net === net && r.mask === b && r.via === via)), { net: net!, mask: b, via: via! }] });
    },
  },
  { in: ['config'], say: 'no ip route <ip> <mask> <ip>', run: (c, [net, mask, via]) => (c.d.routes.some((r) => r.net === net && r.mask === bitsOf(mask!) && r.via === via) ? c.set({ routes: c.d.routes.filter((r) => !(r.net === net && r.mask === bitsOf(mask!) && r.via === via)) }) : ['%No matching route to delete']) },
  { in: ['config'], say: 'router ospf <num>', help: 'Let routers tell each other', run: (c, [x]) => (c.d.ospf ? undefined : c.set({ ospf: { id: Number(x), nets: [], passive: [], share: false } }), c.go({ at: 'router' })) },
  { in: ['config'], say: 'no router ospf <num>', run: (c) => c.set({ ospf: null }) },
  { in: ['router'], say: 'network <ip> <ip> area <num>', help: 'Which interfaces take part', run: (c, [net, w, a]) => (wildBits(w!) < 0 ? ['%Invalid wildcard mask'] : c.set({ ospf: { ...c.d.ospf!, nets: [...c.d.ospf!.nets.filter((k) => k.net !== net), { net: net!, wild: wildBits(w!), area: Number(a) }] } })) },
  { in: ['router'], say: 'no network <ip> <ip> area <num>', run: (c, [net]) => c.set({ ospf: { ...c.d.ospf!, nets: c.d.ospf!.nets.filter((k) => k.net !== net) } }) },
  { in: ['router'], say: 'passive-interface <if>', help: 'Announce it, but do not talk there', run: (c, [x]) => c.set({ ospf: { ...c.d.ospf!, passive: once(c.d.ospf!.passive, x!) } }) },
  { in: ['router'], say: 'no passive-interface <if>', run: (c, [x]) => c.set({ ospf: { ...c.d.ospf!, passive: c.d.ospf!.passive.filter((p) => p !== x) } }) },
  { in: ['router'], say: 'router-id <ip>', run: (c, [x]) => c.set({ ospf: { ...c.d.ospf!, router: x } }) },
  { in: ['router'], say: 'default-information originate', help: 'Share the way to the internet', run: (c) => c.set({ ospf: { ...c.d.ospf!, share: true } }) },

  /* DHCP, lists, NAT */
  { in: ['config'], say: 'ip dhcp excluded-address <ip> <ip>', help: 'Addresses it must not hand out', run: (c, [a, b]) => c.set({ excluded: [...c.d.excluded, [a!, b!]] }) },
  { in: ['config'], say: 'ip dhcp excluded-address <ip>', run: (c, [a]) => c.set({ excluded: [...c.d.excluded, [a!, a!]] }) },
  { in: ['config', 'dhcp'], say: 'ip dhcp pool <word>', help: 'Hand out addresses', run: (c, [x]) => (c.d.pools.some((p) => p.name === x) ? undefined : c.set({ pools: [...c.d.pools, { name: x! }] }), c.go({ at: 'dhcp', on: [x!] })) },
  { in: ['config'], say: 'no ip dhcp pool <word>', run: (c, [x]) => c.set({ pools: c.d.pools.filter((p) => p.name !== x) }) },
  { in: ['dhcp'], say: 'network <ip> <mask>', run: (c, [net, mask]) => (bitsOf(mask!) < 0 ? ['% Invalid mask'] : c.set({ pools: c.d.pools.map((p) => (p.name === c.mode.on![0] ? { ...p, net: netOf(net!, bitsOf(mask!)), mask: bitsOf(mask!) } : p)) })) },
  { in: ['dhcp'], say: 'default-router <ip>', run: (c, [x]) => c.set({ pools: c.d.pools.map((p) => (p.name === c.mode.on![0] ? { ...p, router: x } : p)) }) },
  { in: ['dhcp'], say: 'dns-server <ip>', run: (c, [x]) => c.set({ pools: c.d.pools.map((p) => (p.name === c.mode.on![0] ? { ...p, dns: x } : p)) }) },
  { in: ['dhcp'], say: 'lease <text>', run: () => {} },
  { in: ['config'], say: 'access-list <num> permit <text>', help: 'Let somebody pass', run: (c, [x, t]) => addRule(c, x!, true, t!.split(/\s+/), isExt(x!)) },
  { in: ['config'], say: 'access-list <num> deny <text>', help: 'Stop somebody', run: (c, [x, t]) => addRule(c, x!, false, t!.split(/\s+/), isExt(x!)) },
  { in: ['config'], say: 'no access-list <num>', run: (c, [x]) => c.set({ acls: without(c.d.acls, x!) }) },
  { in: ['config', 'acl'], say: 'ip access-list standard <word>', run: (c, [x]) => (c.d.acls[x!] ? undefined : c.set({ acls: { ...c.d.acls, [x!]: { ext: false, rules: [] } } }), c.go({ at: 'acl', on: [x!] })) },
  { in: ['config', 'acl'], say: 'ip access-list extended <word>', help: 'A list with a name', run: (c, [x]) => (c.d.acls[x!] ? undefined : c.set({ acls: { ...c.d.acls, [x!]: { ext: true, rules: [] } } }), c.go({ at: 'acl', on: [x!] })) },
  { in: ['config'], say: 'no ip access-list extended <word>', run: (c, [x]) => c.set({ acls: without(c.d.acls, x!) }) },
  { in: ['config'], say: 'no ip access-list standard <word>', run: (c, [x]) => c.set({ acls: without(c.d.acls, x!) }) },
  { in: ['acl'], say: 'permit <text>', run: (c, [t]) => addRule(c, c.mode.on![0]!, true, t!.split(/\s+/), c.d.acls[c.mode.on![0]!]!.ext) },
  { in: ['acl'], say: 'deny <text>', run: (c, [t]) => addRule(c, c.mode.on![0]!, false, t!.split(/\s+/), c.d.acls[c.mode.on![0]!]!.ext) },
  { in: ['config'], say: 'ip nat inside source list <word> interface <if> overload', help: 'Many private addresses behind one public one', run: (c, [l, p]) => c.set({ natRule: { list: l!, port: p! } }) },
  { in: ['config'], say: 'ip nat inside source static <ip> <ip>', run: (c, [a, b]) => c.set({ natFixed: [...c.d.natFixed, [a!, b!]] }) },

  /* Lines */
  { in: ['config', 'line'], say: 'line console <num>', run: (c, [x]) => c.go({ at: 'line', on: [`con ${x}`] }) },
  { in: ['config', 'line'], say: 'line vty <num> <num>', help: 'The way in over the network', run: (c, [a, b]) => c.go({ at: 'line', on: [`vty ${a} ${b}`] }) },
  ...['password <text>', 'login', 'login local', 'exec-timeout <num> <num>', 'logging synchronous'].map(
    (say): Cmd => ({
      in: ['line'],
      say,
      run: (c, a) => {
        const word = say.split(' <')[0]!;
        const text = [word, ...a].join(' ');
        const key = c.mode.on![0]!;
        c.set({ lines: { ...c.d.lines, [key]: once(c.d.lines[key] ?? [], text, (x) => (word.startsWith('login') ? x.startsWith('login') : x.startsWith(word))) } });
      },
    }),
  ),
  { in: ['line'], say: 'transport input <word>', help: 'ssh, telnet, all or none', run: (c, [x]) => c.set({ lines: { ...c.d.lines, [c.mode.on![0]!]: once(c.d.lines[c.mode.on![0]!] ?? [], `transport input ${x}`, starts('transport input')) } }) },
];

function behind(n: Net, id: string, name: string, v: number): End[] {
  // Ask with a copy of the network in which the switch only has this one port in this VLAN.
  const d = n.devices[id]!;
  const ports = Object.fromEntries(Object.entries(d.ports).filter(([k]) => k === name || k === `Vlan${v}`));
  const probe: Net = change(n, id, { ports: { ...ports, [`Vlan${v}`]: { ...port(`Vlan${v}`, true) } } });
  return neighbours(probe, id, `Vlan${v}`).filter((e) => e.dev !== id);
}

const HOLES: Record<string, (w: string[]) => [string, number] | null> = {
  ip: ([x]) => (x && isIp(x) ? [x, 1] : null),
  mask: ([x]) => (x && isIp(x) ? [x, 1] : null),
  num: ([x]) => (x && /^\d+$/.test(x) ? [x, 1] : null),
  word: ([x]) => (x ? [x, 1] : null),
  vlans: ([x]) => (x && numbers(x) ? [x, 1] : null),
  text: (w) => (w.length ? [w.join(' '), w.length] : null),
  range: (w) => (w.length ? [w.join(' '), w.length] : null),
  if: ([x, y]) => {
    const one = x && longName(x);
    if (one) return [one, 1];
    const two = x && y && longName(`${x}${y}`);
    return two ? [two, 2] : null;
  },
};

interface Hit {
  cmd: Cmd;
  args: string[];
  exact: number;
  whole: boolean;
  /** What could come next. */
  next?: string;
  /** How many words fitted. */
  depth: number;
}
function fit(cmd: Cmd, words: string[]): Hit {
  const args: string[] = [];
  let exact = 0;
  let i = 0;
  const want = cmd.say.split(' ');
  for (let k = 0; k < want.length; k++) {
    const token = want[k]!;
    const maybe = /^\[(.+)\]$/.exec(token);
    const word = maybe?.[1] ?? token;
    if (i >= words.length) return { cmd, args, exact, whole: want.slice(k).every((x) => x.startsWith('[')), next: word, depth: i };
    const hole = /^<(\w+)>$/.exec(word);
    if (hole) {
      const got = HOLES[hole[1]!]!(words.slice(i));
      if (!got) return { cmd, args, exact, whole: false, depth: i };
      args.push(got[0]);
      i += got[1];
    } else if (word.startsWith(words[i]!.toLowerCase())) {
      if (word === words[i]!.toLowerCase()) exact++;
      i++;
    } else if (!maybe) return { cmd, args, exact, whole: false, depth: i };
  }
  return { cmd, args, exact, whole: i === words.length, depth: i };
}

export function prompt(n: Net, id: string): string {
  const d = n.devices[id]!;
  if (d.kind === 'pc' || d.kind === 'server') return 'C:\\>';
  const m = n.mode[id]!;
  const tail: Record<Mode['at'], string> = { user: '>', exec: '#', config: '(config)#', if: (m.on?.length ?? 0) > 1 ? '(config-if-range)#' : m.on?.[0]?.includes('.') ? '(config-subif)#' : '(config-if)#', vlan: '(config-vlan)#', router: '(config-router)#', line: '(config-line)#', dhcp: '(dhcp-config)#', acl: d.acls[m.on?.[0] ?? '']?.ext ? '(config-ext-nacl)#' : '(config-std-nacl)#' };
  return `${d.name}${tail[m.at]}`;
}

const possible = (d: Device, mode: Mode): Cmd[] => CMDS.filter((c) => c.in.includes(mode.at) && !(d.kind !== 'switch' && /switchport|spanning|^vlan|channel/.test(c.say)) && !(d.kind === 'switch' && /nat |^router|dot1q <num>/.test(c.say)));

export function cli(n: Net, id: string, line: string): CliRun {
  const d0 = n.devices[id]!;
  if (d0.kind === 'pc' || d0.kind === 'server') return shell(n, id, line);
  let text = line.trim();
  if (!text || text.startsWith('!')) return { net: n, out: [] };
  if (/^(cls|clear)$/i.test(text)) return { net: n, out: [], clear: true };
  let mode = n.mode[id]!;
  // "do show ..." works everywhere.
  const aside = CONF.includes(mode.at) && /^do\s+/i.test(text);
  if (aside) {
    text = text.replace(/^do\s+/i, '');
    mode = { at: 'exec' };
  }
  const help = /\?$/.test(text);
  if (help) return { net: n, out: ask(d0, mode, text.slice(0, -1)) };
  const words = text.split(/\s+/);
  let hits = possible(d0, mode).map((c) => fit(c, words));
  let full = hits.filter((h) => h.whole);
  // From inside an interface you can jump straight to another global command.
  if (!full.length && CONF.includes(mode.at) && mode.at !== 'config') {
    const up = possible(d0, { at: 'config' }).map((c) => fit(c, words));
    if (up.some((h) => h.whole)) {
      hits = up;
      full = up.filter((h) => h.whole);
      mode = { at: 'config' };
    }
  }
  if (!full.length) {
    if (hits.some((h) => h.next && h.depth === words.length)) return { net: n, out: ['% Incomplete command.'] };
    const depth = Math.max(0, ...hits.map((h) => h.depth));
    const col = prompt(n, id).length + words.slice(0, depth).join(' ').length + (depth ? 1 : 0);
    if (mode.at === 'user' && depth === 0 && possible(d0, { at: 'exec' }).some((c) => fit(c, words).depth > 0)) return { net: n, out: [`${' '.repeat(col)}^`, "% Invalid input detected at '^' marker."] };
    return { net: n, out: [`${' '.repeat(col)}^`, "% Invalid input detected at '^' marker."] };
  }
  const best = Math.max(...full.map((h) => h.exact));
  const top = full.filter((h) => h.exact === best);
  const fixed = (h: Hit) => h.cmd.say.split(' ').filter((x) => !x.startsWith('<')).length;
  const most = Math.max(...top.map(fixed));
  const finals = top.filter((h) => fixed(h) === most);
  if (finals.length > 1 && best < words.length && new Set(finals.map((h) => h.cmd.say.split(' ')[0])).size > 1) return { net: n, out: [`% Ambiguous command:  "${text}"`] };
  const hit = finals[0]!;
  let net: Net = aside || mode !== n.mode[id] ? n : n;
  const c: Ctx = {
    n: net,
    id,
    d: d0,
    mode,
    set(patch) {
      net = change(net, id, patch);
      c.n = net;
      c.d = net.devices[id]!;
    },
    go(next) {
      if (!aside) net = { ...net, mode: { ...net.mode, [id]: next } };
      c.n = net;
    },
    ports(how) {
      const ports = { ...c.d.ports };
      for (const name of mode.on ?? []) ports[name] = { ...ports[name]!, ...how(ports[name]!) };
      c.set({ ports });
    },
  };
  if (!aside && mode !== n.mode[id] && hit.cmd.in.includes('config')) c.go({ at: 'config' });
  const out = hit.cmd.run(c, hit.args) ?? [];
  return { net: guard(net), out: out === undefined ? [] : out };
}

/** BPDU guard: a port with a computer on it does not like switches. */
function guard(n: Net): Net {
  let out = n;
  for (const d of Object.values(n.devices)) for (const p of Object.values(d.ports)) {
    if (d.kind !== 'switch' || !p.guard || p.err || !linkUp(n, d.id, p.name)) continue;
    const peer = peerOf(n, d.id, p.name);
    if (peer && n.devices[peer.dev]!.kind === 'switch') out = change(out, d.id, { ports: { ...out.devices[d.id]!.ports, [p.name]: { ...p, err: true } } });
  }
  return out;
}

/** First words that begin many commands. */
const ABOUT: Record<string, string> = {
  show: 'Look at something',
  interface: 'Open a port',
  ip: 'Everything about addresses',
  switchport: 'VLANs and trunks of this port',
  'spanning-tree': 'Protection against loops',
  no: 'Undo a command',
  vlan: 'Make a VLAN',
  line: 'Console and remote access',
  router: 'Routing protocols',
  'access-list': 'Rules for who may pass',
  username: 'Accounts for this device',
  enable: 'Passwords for privileged mode',
  crypto: 'Keys for SSH',
  copy: 'Save the configuration',
  clear: 'Reset counters and tables',
  'snmp-server': 'Monitoring',
  logging: 'Where messages go',
};

/** What the question mark says. */
export function ask(d: Device, mode: Mode, text: string): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const partial = text.length > 0 && !/\s$/.test(text);
  const base = partial ? words.slice(0, -1) : words;
  const start = partial ? words.at(-1)!.toLowerCase() : '';
  const next = new Map<string, string>();
  for (const c of possible(d, mode)) {
    const h = fit(c, base);
    if (h.next && h.depth === base.length && !h.cmd.say.startsWith('no ') === !(base[0] === 'no')) {
      if (h.next.startsWith(start) || h.next.startsWith('<')) next.set(h.next, (base.length === 0 ? ABOUT[h.next] : undefined) ?? next.get(h.next) ?? c.help ?? '');
    }
  }
  return next.size ? [...next].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([w, about]) => `  ${pad(w, 18)}${about}`) : ['% Unrecognized command'];
}

/** The computer at the end of the cable. */
function shell(n: Net, id: string, line: string): CliRun {
  const d = n.devices[id]!;
  const p = Object.values(d.ports)[0]!;
  const words = line.trim().split(/\s+/);
  const cmd = words[0]?.toLowerCase() ?? '';
  const say = (...out: string[]): CliRun => ({ net: n, out });
  const up = linkUp(n, id, p.name);
  if (!cmd) return say();
  if (cmd === 'cls' || cmd === 'clear') return { net: n, out: [], clear: true };
  if (cmd === 'ipconfig') {
    const what = words[1]?.toLowerCase();
    if (what === '/release') return { net: change(n, id, { ports: { [p.name]: { ...p, ip: undefined, mask: undefined } }, gateway: undefined }), out: ['', 'Ethernet adapter Ethernet:', '', '   Default Gateway . . . . . . . . . :'] };
    if (what === '/renew') {
      if (!d.dhcp) return say('The operation failed as no adapter is in the state permissible for this operation.');
      const r = renew(n, id);
      return { net: r.net, out: r.ok ? shell(r.net, id, 'ipconfig').out : ['An error occurred while renewing interface Ethernet : unable to contact your DHCP server. Request has timed out.'] };
    }
    if (!up) return say('', 'Ethernet adapter Ethernet:', '', '   Media State . . . . . . . . . . . : Media disconnected');
    return say('', 'Ethernet adapter Ethernet:', '', ...(what === '/all' ? [`   Physical Address. . . . . . . . . : ${macOf(`${id}${p.name}`)}`, `   DHCP Enabled. . . . . . . . . . . : ${d.dhcp ? 'Yes' : 'No'}`] : []), `   ${p.ip?.startsWith('169.254') ? 'Autoconfiguration IPv4 Address. . ' : 'IPv4 Address. . . . . . . . . . . '}: ${p.ip ?? ''}`, `   Subnet Mask . . . . . . . . . . . : ${p.mask ? maskOf(p.mask) : ''}`, `   Default Gateway . . . . . . . . . : ${d.gateway ?? ''}`, ...(what === '/all' && d.dns ? [`   DNS Servers . . . . . . . . . . . : ${d.dns}`] : []));
  }
  if (cmd === 'ping' || cmd === 'tracert') {
    const ip = words.find((w) => isIp(w));
    if (!ip) return say(words[1] ? `Ping request could not find host ${words[1]}. Please check the name and try again.` : `Usage: ${cmd} target_name`);
    const t = reach(n, id, ip);
    if (cmd === 'tracert') return say('', `Tracing route to ${ip} over a maximum of 30 hops`, '', ...t.hops.map((h, i) => `  ${i + 1}    <1 ms    <1 ms    <1 ms  ${h}`), ...(t.ok ? ['', 'Trace complete.'] : [`  ${t.hops.length + 1}     *        *        *     Request timed out.`]));
    const text = t.ok ? `Reply from ${ip}: bytes=32 time<1ms TTL=${128 - t.hops.length + 1}` : t.why === 'nobody there' && !t.hops.length ? `Reply from ${p.ip}: Destination host unreachable.` : t.why === 'no route' && t.hops.length ? `Reply from ${t.hops.at(-1)}: Destination host unreachable.` : t.why === 'filtered' ? `Reply from ${t.hops.at(-1)}: Destination net unreachable.` : t.why === 'no route' || t.why === 'no address' ? 'PING: transmit failed. General failure.' : 'Request timed out.';
    return say('', `Pinging ${ip} with 32 bytes of data:`, text, text, text, text, '', `Ping statistics for ${ip}:`, `    Packets: Sent = 4, Received = ${t.ok ? 4 : 0}, Lost = ${t.ok ? 0 : 4} (${t.ok ? 0 : 100}% loss),`);
  }
  if (cmd === 'curl') {
    const m = /(https?):\/\/(\d+\.\d+\.\d+\.\d+)/i.exec(line);
    if (!m) return say('curl: try curl http://10.0.0.10');
    const tcp = m[1]!.toLowerCase() === 'https' ? 443 : 80;
    const t = reach(n, id, m[2]!, 'tcp', tcp);
    return say(t.ok ? 'HTTP/1.1 200 OK' : t.why === 'refused' ? `curl: (7) Failed to connect to ${m[2]} port ${tcp}: Connection refused` : `curl: (28) Failed to connect to ${m[2]} port ${tcp} after 21042 ms: Timed out`);
  }
  if (cmd === 'arp') return say('', `Interface: ${p.ip ?? ''}`, '  Internet Address      Physical Address      Type', ...neighbours(n, id, p.name).filter((e) => e.ip && p.ip && inside(e.ip, p.ip, p.mask!)).map((e) => `  ${pad(e.ip!, 22)}${pad(macOf(`${e.dev}${e.port.split('.')[0]}`), 22)}dynamic`));
  if (cmd === 'help' || cmd === '?') return say('ipconfig, ipconfig /all, ipconfig /renew', 'ping <address>', 'tracert <address>', 'curl http://<address>', 'arp -a');
  return say(`'${words[0]}' is not recognized as an internal or external command,`, 'operable program or batch file.');
}

/** Is this line somewhere in the configuration? For checking exercises. */
export const has = (n: Net, id: string, line: RegExp | string): boolean => runningConfig(n.devices[id]!).some((x) => (typeof line === 'string' ? x.trim() === line : line.test(x.trim())));
export const pings = (n: Net, from: string, to: string): boolean => {
  const ip = isIp(to) ? to : Object.values(n.devices[to]!.ports).find((p) => p.ip)?.ip;
  return !!ip && reach(n, from, ip).ok;
};
export const web = (n: Net, from: string, ip: string, tcp = 80): boolean => reach(n, from, ip, 'tcp', tcp).ok;
export const saved = (n: Net, id: string): boolean => n.devices[id]!.saved === runningConfig(n.devices[id]!).join('\n');
