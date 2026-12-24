/** Little drawings for diagrams. See ui/school/Thing.tsx. */
export type ThingId =
  | 'pc'
  | 'laptop'
  | 'phone'
  | 'you'
  | 'user'
  | 'boss'
  | 'thief'
  | 'router'
  | 'switch'
  | 'ap'
  | 'modem'
  | 'cloud'
  | 'internet'
  | 'server'
  | 'dns'
  | 'dhcp'
  | 'dc'
  | 'web'
  | 'mail'
  | 'printer'
  | 'queue'
  | 'disk'
  | 'ram'
  | 'cpu'
  | 'chip'
  | 'app'
  | 'file'
  | 'folder'
  | 'lock'
  | 'key'
  | 'shield'
  | 'wall'
  | 'power'
  | 'windows'
  | 'ticket'
  | 'desk'
  | 'gear'
  | 'bug'
  | 'clock'
  | 'box';

export interface Scene {
  things: { id: string; thing: ThingId; label: string; x: number; y: number }[];
  /** Lines that are always there. */
  links: [string, string][];
  beats: { from: string; to: string; label: string; text: string; mood?: 'ok' | 'bad' }[];
}

/** Something to look at next to the words. */
export type Show =
  | { k: 'term'; lines: string[]; prompt?: string }
  | { k: 'table'; head: string[]; rows: string[][] }
  | { k: 'stack'; layers: [string, string][] }
  | { k: 'bars'; unit?: string; bars: [string, number, string][] }
  | { k: 'tacc'; name: string; dr: [string, string][]; cr: [string, string][] }
  | { k: 'code'; file: string; text: string; /** What comes out of it, as HTML, and how high it is. */ view?: string; height?: number }
  | { k: 'chart'; kind: 'line' | 'bar' | 'pie' | 'scatter' | 'stack'; x: string[]; series: { name: string; values: number[] }[]; unit?: string }
  | { k: 'page'; html: string; height: number }
  | { k: 'dialog'; title: string; text: string; buttons: string[] }
  | { k: 'note'; title: string; lines: [string, string][] }
  | { k: 'chat'; lines: [string, string][] }
  | { k: 'things'; things: [ThingId, string][] }
  | { k: 'plugs'; plugs: PlugId[] };

/** Connectors, seen from the front. See ui/school/Plug.tsx. */
export type PlugId = 'usba' | 'usbb' | 'usbc' | 'micro' | 'hdmi' | 'dp' | 'vga' | 'dvi' | 'rj45' | 'rj11' | 'jack' | 'c13' | 'barrel' | 'sata' | 'lc' | 'lightning';

export interface Turn {
  /** What the caller says before you answer. */
  they: string;
  /** What you can say, how it lands, and what comes back. The first one is the good one. */
  you: [say: string, mood: number, why: string][];
}

export type Question =
  | { t: 'pick'; q: string; show?: Show; options: { text: string; ok: boolean; why: string }[] }
  | { t: 'many'; q: string; show?: Show; yes: string[]; no: string[]; why: string }
  | { t: 'order'; q: string; items: string[]; why: string }
  | { t: 'match'; q: string; pairs: [string, string][]; why: string }
  | { t: 'sort'; q: string; bins: [string, string[]][]; why: string }
  | { t: 'type'; q: string; accept: string[]; prompt: string; hint?: string; out?: string[]; why: string }
  | { t: 'spot'; q: string; lines: string[]; at: number[]; why: string };

export type Step =
  | Question
  | { t: 'read'; title: string; text: string[]; points?: string[]; show?: Show; tip?: string }
  | { t: 'words'; title: string; words: [string, string][] }
  | { t: 'flow'; title: string; scene: Scene }
  | { t: 'parts'; title: string; text: string; parts: { text: string; name: string; about: string }[] }
  | { t: 'talk'; title: string; /** Somebody from the company, or any name. */ who: string; about: string; turns: Turn[]; end: string };

export interface Lesson {
  id: string;
  title: string;
  /** Finishes the sentence "After this you can". */
  goal: string;
  steps: Step[];
  /** `build` is "guided", "alone" or "case:" and the name of a broken PC. */
  then?: { drill?: string; mission?: string; game?: string; build?: string; job?: string };
  /** A question you may get in an interview, and what a good answer covers. */
  ask?: { q: string; hits: string[] };
}

export interface Course {
  id: string;
  stage: number;
  title: string;
  line: string;
  thing: ThingId;
  color: string;
  lessons: Lesson[];
  /** Only for one of two roads, see careers/types.ts. */
  road?: string;
}

export const STAGES = [
  { name: 'From zero', line: 'You have never opened a computer, and that is fine.' },
  { name: 'Handy', line: 'People in your family start calling you.' },
  { name: 'Connected', line: 'You know where the packet went.' },
  { name: 'Trusted', line: 'They give you admin rights. You are careful with them.' },
  { name: 'Job ready', line: 'You can sit down on Monday and take the first call.' },
  { name: 'And deeper', line: 'For the day when the others start to ask you.' },
] as const;

/* Short helpers, so that lessons read like lessons. */

type More = { points?: string[]; show?: Show; tip?: string };
export const read = (title: string, text: string | string[], more: More = {}): Step => ({ t: 'read', title, text: typeof text === 'string' ? [text] : text, ...more });
export const words = (title: string, list: Record<string, string>): Step => ({ t: 'words', title, words: Object.entries(list) });
export const parts = (title: string, text: string, list: [text: string, name: string, about: string][]): Step => ({
  t: 'parts',
  title,
  text,
  parts: list.map(([t, name, about]) => ({ text: t, name, about })),
});
export const flow = (title: string, things: [id: string, thing: ThingId, label: string, x: number, y: number][], links: string, beats: [route: string, label: string, text: string, mood?: 'ok' | 'bad'][]): Step => ({
  t: 'flow',
  title,
  scene: {
    things: things.map(([id, thing, label, x, y]) => ({ id, thing, label, x, y })),
    links: links
      .split(' ')
      .filter(Boolean)
      .map((l) => l.split('-') as [string, string]),
    beats: beats.map(([route, label, text, mood]) => {
      const [from, to] = route.split('>');
      return { from: from!, to: to ?? from!, label, text, mood };
    }),
  },
});
export const talk = (title: string, who: string, about: string, turns: Turn[], end: string): Step => ({ t: 'talk', title, who, about, turns, end });

/** The first option is the right one. The screen shuffles them. */
export const pick = (q: string, right: [string, string], wrong: [string, string][], show?: Show): Step => ({
  t: 'pick',
  q,
  show,
  options: [{ text: right[0], ok: true, why: right[1] }, ...wrong.map(([text, why]) => ({ text, ok: false, why }))],
});
export const many = (q: string, yes: string[], no: string[], why: string, show?: Show): Step => ({ t: 'many', q, yes, no, why, show });
/** Items in the right order. The screen shuffles them. */
export const order = (q: string, items: string[], why: string): Step => ({ t: 'order', q, items, why });
export const match = (q: string, pairs: Record<string, string>, why: string): Step => ({ t: 'match', q, pairs: Object.entries(pairs), why });
export const sort = (q: string, bins: Record<string, string[]>, why: string): Step => ({ t: 'sort', q, bins: Object.entries(bins), why });
export const type = (q: string, accept: string | string[], why: string, more: { out?: string[]; hint?: string; prompt?: string } = {}): Step => ({
  t: 'type',
  q,
  accept: typeof accept === 'string' ? [accept] : accept,
  prompt: more.prompt ?? 'C:\\>',
  hint: more.hint,
  out: more.out,
  why,
});
export const spot = (q: string, lines: string[], at: number | number[], why: string): Step => ({ t: 'spot', q, lines, at: typeof at === 'number' ? [at] : at, why });

export const term = (...lines: string[]): Show => ({ k: 'term', lines });
export const table = (head: string[], ...rows: string[][]): Show => ({ k: 'table', head, rows });
export const stack = (...layers: [string, string][]): Show => ({ k: 'stack', layers });
export const bars = (...list: [string, number, string][]): Show => ({ k: 'bars', bars: list });
/** An account the way bookkeepers draw it: a big T, left and right. */
export const tacc = (name: string, dr: [string, string][], cr: [string, string][]): Show => ({ k: 'tacc', name, dr, cr });
/** Code with colours. The name of the file says which language it is. */
export const code = (file: string, ...lines: string[]): Show => ({ k: 'code', file, text: lines.join('\n') });
export const plot = (kind: 'line' | 'bar' | 'pie' | 'scatter' | 'stack', x: string[], series: Record<string, number[]>, unit?: string): Show => ({ k: 'chart', kind, x, series: Object.entries(series).map(([name, values]) => ({ name, values })), unit });
/** The same, and below it what comes out. */
export const both = (file: string, height: number, view: string, ...lines: string[]): Show => ({ k: 'code', file, text: lines.join('\n'), view, height });
/** HTML and what the browser makes out of exactly these lines. */
export const live = (height: number, ...lines: string[]): Show => both('index.html', height, lines.join('\n'), ...lines);
/** CSS, on a piece of HTML that is not shown. */
export const styled = (height: number, html: string, ...lines: string[]): Show => both('style.css', height, `<style>${lines.join('\n')}</style>${html}`, ...lines);
/** What a browser makes out of it. No scripts run in there. */
export const page = (html: string, height = 150): Show => ({ k: 'page', html, height });
export const dialog = (title: string, text: string, ...buttons: string[]): Show => ({ k: 'dialog', title, text, buttons });
export const note = (title: string, lines: Record<string, string>): Show => ({ k: 'note', title, lines: Object.entries(lines) });
export const chat = (...lines: [string, string][]): Show => ({ k: 'chat', lines });
export const things = (...list: [ThingId, string][]): Show => ({ k: 'things', things: list });
