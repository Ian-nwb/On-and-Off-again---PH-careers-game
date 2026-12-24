import type { Rng } from '../../game/engine/rng';

/** Invented people for generated jobs. */
const US_SHE = ['Carol', 'Denise', 'Paula', 'Heather', 'Yolanda', 'Brenda', 'Tracy', 'Megan', 'Rosa', 'Ingrid', 'Wendy', 'Gail'];
const US_HE = ['Dennis', 'Craig', 'Tony', 'Marcus', 'Walt', 'Leon', 'Gary', 'Scott', 'Raymond', 'Hector', 'Vince', 'Ned'];
const US_LAST = ['Hollis', 'Mercer', 'Dunn', 'Whitaker', 'Ramos', 'Pruitt', 'Lang', 'Beasley', 'Novak', 'Castle', 'Tran', 'Odom', 'Fisk', 'Barlow', 'Kemp', 'Sutter'];
const PH_SHE = ['Maria', 'Liza', 'Rowena', 'Jocelyn', 'Marites', 'Grace', 'Aileen', 'Cristina', 'Lorna', 'Mylene', 'Sheila', 'Teresita'];
const PH_HE = ['Jun', 'Rodel', 'Arnel', 'Danilo', 'Edgar', 'Mark', 'Rey', 'Allan', 'Noel', 'Ramon', 'Jericho', 'Ferdie'];
const PH_LAST = ['Santos', 'Reyes', 'Cruz', 'Bautista', 'Ocampo', 'Garcia', 'Mendoza', 'Torres', 'Villanueva', 'Ramos', 'Aquino', 'Castillo', 'Navarro', 'Salazar', 'Mercado', 'Dizon'];
export const SHOPS = ['Aling Nena Eatery', 'Panaderya Lola Ising', 'Berto Hardware', 'Tres Marias Laundry', 'Bukid Fresh Eggs', 'Kape Kanto', 'Triple J Vulcanizing', 'Salon ni Shiela', 'Bahay Kubo Furniture', 'Isla Dive Shop', 'Mabuhay Printing', 'Tita Baby Catering'];
export const CITIES = ['Quezon City', 'Cebu City', 'Davao', 'Iloilo', 'Baguio', 'Makati', 'Pasig', 'Bacolod', 'Cagayan de Oro', 'General Santos'];
export const STREETS = ['Maple Street', 'Harbor Road', 'Birch Lane', 'Mill Road', 'Cedar Court', 'Lakeview Drive', 'Orchard Way', 'Station Street', 'Foxglove Lane', 'Quarry Road'];
export const ZIPS = ['43016', '43026', '43054', '43065', '43081', '43110', '43123', '43201', '43214', '43230'];

export interface Person {
  /** With the mark that says how they sound. */
  who: string;
  first: string;
  last: string;
  name: string;
  she: boolean;
}
const person = (r: Rng, she: string[], he: string[], last: string[]): Person => {
  const s = r.next() < 0.5;
  const first = r.pick(s ? she : he);
  const l = r.pick(last);
  return { who: `${s ? 'f' : 'm'}:${first} ${l}`, first, last: l, name: `${first} ${l}`, she: s };
};
export const american = (r: Rng) => person(r, US_SHE, US_HE, US_LAST);
export const filipino = (r: Rng) => person(r, PH_SHE, PH_HE, PH_LAST);
export const digits = (r: Rng, n: number) => Array.from({ length: n }, (_, i) => r.int(i ? 0 : 1, 9)).join('');
/** Two decimals, with commas: 12,345.60 */
export const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
/** Several different ones out of a list. */
export const some = <T>(r: Rng, list: readonly T[], n: number): T[] => r.shuffle(list).slice(0, n);
