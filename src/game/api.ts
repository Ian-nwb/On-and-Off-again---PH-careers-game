import type { Action } from './engine/types';

export interface BoardRow {
  rank: number;
  initials: string;
  employee: number;
  points: number;
  you: boolean;
}

export interface Board {
  shift: string;
  players: number;
  rows: BoardRow[];
  you: BoardRow | null;
}

export interface Submitted {
  points: number;
  percent: number;
  rank: number;
  players: number;
  employee: number;
}

/** Share of players who solved a ticket, keyed by ticket id. */
export type TicketStats = Record<string, { plays: number; solved: number }>;

export class ApiError extends Error {
  constructor(
    readonly code: 'offline' | 'not_configured' | 'initials' | 'rejected' | 'busy',
    message: string,
  ) {
    super(message);
  }
}

/** Where the API lives. Empty on the website, which has its own. The Android app gets the address of the site. */
const BASE = process.env.NEXT_PUBLIC_API_BASE ?? '';

/** The app can also be built without any address. Then it is a game for one, with no scoreboard. */
export const hasServer = () => process.env.NEXT_PUBLIC_STATIC !== '1' || BASE !== '';

/** The address to put into a shared result. */
export const homepage = () => BASE || (hasServer() ? location.origin : '');

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  if (!hasServer()) throw new ApiError('offline', 'This version has no scoreboard. Your scores stay on this phone.');
  let res: Response;
  try {
    res = await fetch(`${BASE}/api${path}`, { ...init, headers: { 'content-type': 'application/json', ...init?.headers } });
  } catch {
    throw new ApiError('offline', 'No connection. Your score is saved on this phone and goes out by itself later.');
  }
  if (res.ok) return (await res.json()) as T;
  const body = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
  const message = body?.error?.message ?? 'The scoreboard did not answer. Try again in a minute.';
  if (res.status === 503) throw new ApiError('not_configured', message);
  if (res.status === 429) throw new ApiError('busy', message);
  if (res.status >= 500) throw new ApiError('offline', message);
  if (body?.error?.code === 'initials') throw new ApiError('initials', message);
  throw new ApiError('rejected', message);
}

export const submitShift = (body: { player: string; initials: string; shift: string; engine: number; actions: Action[] }) =>
  call<Submitted>('/shifts', { method: 'POST', body: JSON.stringify(body) });

export const fetchBoard = (shift: string, player: string) =>
  call<Board>(`/leaderboard?shift=${encodeURIComponent(shift)}`, { headers: { 'x-player': player } });

export const fetchStats = () => call<{ tickets: TicketStats }>('/stats');
