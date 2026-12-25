import type { CareerId, MentorId } from './meta';

export type Hair = 'bob' | 'short' | 'bun' | 'long' | 'curly' | 'bald' | 'spiky' | 'tail' | 'cap' | 'side';
export type Extra = 'glasses' | 'headset' | 'tie' | 'beard' | 'scarf' | 'pearls' | 'lanyard';
export interface Look {
  skin: string;
  hair: string;
  style: Hair;
  top: string;
  extra?: Extra[];
}

/** Somebody who works on one of the floors of the Halo-Halo Center. */
export interface Colleague {
  id: string;
  first: string;
  name: string;
  role: string;
  career: CareerId;
  /** Pitch of the voice in hertz. */
  voice: number;
  look: Look;
}
export type ColleagueId = Exclude<MentorId, 'mags'> | 'issa' | 'paeng' | 'gigi' | 'buboy' | 'jepoy' | 'odette' | 'greg' | 'imogen' | 'aya' | 'enzo' | 'lito' | 'marge' | 'pia' | 'berto' | 'mika' | 'sol' | 'boyet' | 'ernesto' | 'ruben' | 'faye' | 'nico' | 'carla';

const c = (id: ColleagueId, first: string, name: string, role: string, career: CareerId, voice: number, look: Look): [ColleagueId, Colleague] => [id, { id, first, name, role, career, voice, look }];

export const CAST = Object.fromEntries([
  c('tin', 'Tin', 'Kristine Alcaraz', 'Team leader', 'callcenter', 232, { skin: '#dba47c', hair: '#3a2438', style: 'tail', top: '#12a5a0', extra: ['headset', 'lanyard'] }),
  c('jepoy', 'Jepoy', 'Jeffrey Dimagiba', 'Agent, two seats away', 'callcenter', 138, { skin: '#c08a62', hair: '#1f1b28', style: 'spiky', top: '#ffd45c', extra: ['headset'] }),
  c('odette', 'Odette', 'Odette Salonga', 'Quality', 'callcenter', 212, { skin: '#eab892', hair: '#5b3a2e', style: 'bob', top: '#ff7fa3', extra: ['glasses', 'lanyard'] }),

  c('rowena', 'Ate Rowena', 'Rowena Batungbakal', 'Virtual assistant for eleven years', 'assistant', 218, { skin: '#d79c73', hair: '#2a1f2b', style: 'bun', top: '#f0568c', extra: ['headset'] }),
  c('greg', 'Greg', 'Greg Hollowell', 'Roofing company, Chicago', 'assistant', 112, { skin: '#f0c4a2', hair: '#c9a26a', style: 'short', top: '#4f6bff', extra: ['beard'] }),
  c('imogen', 'Imogen', 'Imogen Pratt', 'Bakery, Leeds', 'assistant', 240, { skin: '#f6d3bb', hair: '#c4552d', style: 'curly', top: '#7fe0c3', extra: ['scarf'] }),

  c('migs', 'Kuya Migs', 'Miguel Tuazon', 'Lead developer', 'webdev', 122, { skin: '#c99468', hair: '#241f2e', style: 'side', top: '#3b3270', extra: ['beard', 'glasses'] }),
  c('aya', 'Aya', 'Aya Lacsamana', 'Designer', 'webdev', 246, { skin: '#efc3a0', hair: '#7b5cff', style: 'bob', top: '#ffffff' }),
  c('enzo', 'Enzo', 'Enzo Marasigan', 'Talks to the clients', 'webdev', 150, { skin: '#d7a27a', hair: '#1d1a26', style: 'short', top: '#ffb24d', extra: ['tie'] }),

  c('badong', 'Sir Badong', 'Salvador Macaraeg', 'Senior network engineer', 'network', 98, { skin: '#b57e57', hair: '#d9d6e2', style: 'cap', top: '#2f6bff', extra: ['beard', 'lanyard'] }),
  c('lito', 'Lito', 'Lito Manansala', 'Field technician', 'network', 132, { skin: '#a87048', hair: '#ff8a1f', style: 'cap', top: '#ff8a1f' }),
  c('marge', 'Marge', 'Margarita Uy', 'Operations desk', 'network', 206, { skin: '#f0c9a8', hair: '#2b2238', style: 'long', top: '#7fb7ff', extra: ['headset', 'glasses'] }),

  c('cely', 'Aling Cely', 'Celia Resurreccion', 'Owner', 'books', 196, { skin: '#d5a07a', hair: '#cfcbd8', style: 'bun', top: '#2fb36b', extra: ['glasses', 'pearls'] }),
  c('pia', 'Pia', 'Pia Resurreccion', 'Daughter one of three', 'books', 238, { skin: '#dca983', hair: '#3a2a26', style: 'long', top: '#ffd45c' }),
  c('berto', 'Mang Berto', 'Alberto Quiambao', 'Berto Hardware, client since 1991', 'books', 104, { skin: '#a9764f', hair: '#8d8a99', style: 'short', top: '#ff9a4d' }),

  c('dax', 'Dax', 'Dax Villaruel', 'Shift lead', 'security', 116, { skin: '#c48d64', hair: '#15131d', style: 'bald', top: '#2a2440', extra: ['beard', 'headset'] }),
  c('mika', 'Mika', 'Mika Ongpauco', 'Analyst, second level', 'security', 228, { skin: '#eebf99', hair: '#ea3355', style: 'bob', top: '#3b3f63', extra: ['glasses'] }),
  c('sol', 'Sol', 'Soledad Ibarra', 'Customer contact', 'security', 202, { skin: '#cf9870', hair: '#33242c', style: 'curly', top: '#c58cff', extra: ['lanyard'] }),

  c('luz', "Ma'am Luz", 'Luzviminda Ocampo', 'Office manager', 'office', 198, { skin: '#dfac86', hair: '#4b2f2a', style: 'bob', top: '#a86a3d', extra: ['pearls', 'lanyard'] }),
  c('boyet', 'Boyet', 'Boyet Sarmiento', 'Messenger and driver', 'office', 142, { skin: '#ab744b', hair: '#1f1a24', style: 'cap', top: '#7fe0c3' }),
  c('ernesto', 'Sir Ernesto', 'Ernesto Timbol', 'Sells the pails', 'office', 108, { skin: '#d49d74', hair: '#a7a3b3', style: 'side', top: '#3b4170', extra: ['tie', 'glasses'] }),

  c('kat', 'Kat', 'Katrina Valdellon', 'Head of data', 'data', 222, { skin: '#d9a47d', hair: '#201c2d', style: 'long', top: '#1d9bd1', extra: ['glasses'] }),
  c('ruben', 'Ruben', 'Ruben Salvacion', 'Runs the twelve stores', 'data', 114, { skin: '#bb8259', hair: '#2c2530', style: 'short', top: '#ffffff', extra: ['tie'] }),
  c('faye', 'Faye', 'Faye Montemayor', 'Marketing', 'data', 250, { skin: '#f3ccb0', hair: '#ff8fab', style: 'tail', top: '#ffd45c' }),

  c('vangie', 'Vangie', 'Evangeline Rosario', 'QA lead', 'qa', 214, { skin: '#cd966c', hair: '#33262e', style: 'curly', top: '#ffb400', extra: ['lanyard'] }),
  c('nico', 'Nico', 'Nico Abesamis', 'Developer', 'qa', 134, { skin: '#e3b38f', hair: '#2a2533', style: 'spiky', top: '#2d2f45', extra: ['headset'] }),
  c('carla', 'Carla', 'Carla Mendiola', 'Product owner', 'qa', 226, { skin: '#dba37a', hair: '#5a3df0', style: 'side', top: '#ff7fa3', extra: ['glasses'] }),

  c('monching', 'Direk Monching', 'Simon Avelino', 'Project manager, used to plan film shoots', 'project', 118, { skin: '#c98f66', hair: '#2a2430', style: 'cap', top: '#b13fb8', extra: ['beard', 'glasses'] }),
  c('issa', 'Issa', 'Isabel Villacorta', 'Project coordinator', 'project', 234, { skin: '#e9b993', hair: '#30222c', style: 'bob', top: '#ffd45c', extra: ['glasses', 'lanyard'] }),
  c('paeng', 'Sir Paeng', 'Rafael Buencamino', 'Pays for the projects', 'project', 106, { skin: '#d8a47c', hair: '#8f8a9c', style: 'side', top: '#2d3f6b', extra: ['tie'] }),

  c('charing', 'Nanay Charing', 'Rosario Lim', 'Founder of Halo-Halo', 'founder', 188, { skin: '#cf9b74', hair: '#f1eef7', style: 'curly', top: '#ff8a1f', extra: ['scarf', 'pearls'] }),
  c('gigi', 'Gigi', 'Regina Catacutan', 'Knows every window at the city hall', 'founder', 224, { skin: '#dca57e', hair: '#4a2a3a', style: 'tail', top: '#2f6bff', extra: ['lanyard', 'glasses'] }),
  c('buboy', 'Buboy', 'Buenaventura Cortez', 'Has a new idea every morning', 'founder', 148, { skin: '#b67d55', hair: '#1f1b28', style: 'spiky', top: '#ffffff' }),
]) as Record<ColleagueId, Colleague>;

/** Everybody on one floor, the mentor first. */
export const crewOf = (career: CareerId): Colleague[] => Object.values(CAST).filter((x) => x.career === career);

const hash = (s: string) => [...s].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);

const SKINS = ['#f3cdb0', '#e6b48f', '#d59d76', '#c08a62', '#a87048', '#7d4f3a', '#f6d8c2'];
const HAIRS = ['#2b2238', '#4a2f2a', '#8b5e3c', '#d98a3d', '#c9c6d6', '#1c1720', '#a4552f'];
const TOPS = ['#7b5cff', '#ff7fa3', '#ffd45c', '#7fb7ff', '#7fe0c3', '#ff9a4d', '#ffffff', '#4f6bff', '#c58cff', '#2fb36b'];
const HERS: Hair[] = ['bob', 'long', 'bun', 'curly', 'tail'];
const HIS: Hair[] = ['short', 'side', 'spiky', 'bald', 'cap', 'curly'];

/** A stranger on the phone always looks the same, as long as the name is the same. */
export function lookOf(name: string, she?: boolean): Look {
  const h = hash(name);
  const at = <T,>(list: readonly T[], shift: number): T => list[(h >>> shift) % list.length]!;
  const female = she ?? h % 2 === 0;
  const extra: Extra[] = [];
  if ((h >>> 5) % 3 === 0) extra.push('glasses');
  if (!female && (h >>> 9) % 3 === 0) extra.push('beard');
  if (female && (h >>> 9) % 4 === 0) extra.push('pearls');
  return { skin: at(SKINS, 3), hair: at(HAIRS, 7), style: at(female ? HERS : HIS, 11), top: at(TOPS, 15), extra };
}
export const voiceOf = (name: string, she?: boolean): number => {
  const h = hash(name);
  return (she ?? h % 2 === 0) ? 195 + (h % 60) : 98 + (h % 52);
};

/** Anybody who can speak: a colleague by id, or a customer by name. "Ms." and "Mrs." and "f:" say how somebody sounds. */
export function speakerOf(who: string): { id: string; first: string; name: string; role?: string; voice: number; look: Look; known: boolean } {
  const known = (CAST as Record<string, Colleague>)[who];
  if (known) return { ...known, known: true };
  if (who === 'mags') return { id: 'mags', first: 'Mags', name: 'Mags', voice: 170, look: lookOf('Mags', true), known: true };
  const mark = /^([fm]):\s*/.exec(who);
  const name = who.replace(/^[fm]:\s*/, '');
  const she = mark ? mark[1] === 'f' : /^(Ms|Mrs|Miss|Ma'am|Aling|Ate|Lola|Tita)\b/.test(name) ? true : /^(Mr|Sir|Mang|Kuya|Lolo|Tito)\b/.test(name) ? false : undefined;
  const title = /^(Mr|Mrs|Ms|Miss|Dr|Sir|Ma'am|Mang|Aling|Kuya|Ate|Lola|Lolo|Tita|Tito|Attorney|Engineer)\.?\s/.test(name);
  return { id: who, first: title ? name : name.split(' ')[0]!, name, voice: voiceOf(name, she), look: lookOf(name, she), known: false };
}
