import type { FloorId, Person, PersonId } from '../engine/types';

const p = (
  id: PersonId,
  name: string,
  role: string,
  dept: string,
  floor: FloorId,
  manager: PersonId | null,
  phone: string,
  employeeNo: string,
  voice: number,
): Person => ({
  id,
  name,
  first: name.split(' ')[0]!,
  role,
  dept,
  floor,
  manager,
  phone,
  employeeNo,
  voice,
  sam: (name[0]! + name.split(' ').slice(1).join('')).toLowerCase(),
});

export { COMPANY } from '../../careers/meta';
export const DOMAIN = 'halohalo.example';
export const NETBIOS = 'HALOHALO';

export const PEOPLE: Record<PersonId, Person> = {
  victoria: p('victoria', 'Victoria Lim', 'Chief Executive', 'Executive', 'f5', null, 'ext. 5101', '00001', 210),
  arturo: p('arturo', 'Arturo Vance', 'Chief Financial Officer', 'Executive', 'f5', 'victoria', 'ext. 5102', '00017', 118),
  priya: p('priya', 'Priya Nair', 'Executive Assistant', 'Executive', 'f5', 'victoria', 'ext. 5118', '00212', 236),
  theo: p('theo', 'Theo Park', 'Designer', 'Marketing', 'f4', 'bea', 'ext. 4144', '00340', 150),
  bea: p('bea', 'Bea Santos', 'Marketing Lead', 'Marketing', 'f4', 'victoria', 'ext. 4141', '00287', 260),
  cora: p('cora', 'Cora Dizon', 'Accounts Payable', 'Finance', 'f3', 'arturo', 'ext. 3131', '00098', 205),
  ramon: p('ramon', 'Ramon Cruz', 'Payroll Officer', 'Finance', 'f3', 'arturo', 'ext. 3132', '00104', 126),
  nina: p('nina', 'Nina Osei', 'HR Manager', 'People', 'f3', 'victoria', 'ext. 3133', '00151', 190),
  dennis: p('dennis', 'Dennis Kowalski', 'Account Executive', 'Sales', 'f2', 'marco', 'ext. 2121', '00301', 140),
  jaz: p('jaz', 'Jaz Mendoza', 'Sales Coordinator', 'Sales', 'f2', 'marco', 'ext. 2122', '00356', 245),
  marco: p('marco', 'Marco Bell', 'Sales Manager', 'Sales', 'f2', 'victoria', 'ext. 2120', '00175', 132),
  fe: p('fe', 'Fe Villanueva', 'Receptionist', 'Front desk', 'f1', 'nina', 'ext. 1111', '00003', 220),
  dong: p('dong', 'Dong Abad', 'Dispatch Lead', 'Dispatch', 'f1', 'victoria', 'ext. 1112', '00066', 112),
  hana: p('hana', 'Hana Sato', 'Bookkeeper', 'Finance', 'remote', 'arturo', 'mobile ending 61', '00328', 228),
  owen: p('owen', 'Owen Clarke', 'Field Sales', 'Sales', 'remote', 'marco', 'mobile ending 62', '00319', 144),
  jonas: p('jonas', 'Jonas Weber', 'Warehouse Supervisor', 'Dispatch', 'f1', 'dong', 'ext. 1119', '00244', 124),
};

export const FLOORS: { id: FloorId; label: string; sign: string }[] = [
  { id: 'f5', label: '5F Executive', sign: '5' },
  { id: 'f4', label: '4F Marketing', sign: '4' },
  { id: 'f3', label: '3F Finance and People', sign: '3' },
  { id: 'f2', label: '2F Sales', sign: '2' },
  { id: 'f1', label: '1F Front desk and Dispatch', sign: '1' },
  { id: 'b1', label: 'Basement, IT', sign: 'B' },
  { id: 'remote', label: 'Working remotely', sign: 'R' },
];

export const floorLabel = (id: FloorId) => FLOORS.find((f) => f.id === id)!.label;

export const TEAM_NAMES = {
  network: 'Network',
  security: 'Security',
  systems: 'Systems',
  facilities: 'Facilities',
} as const;
