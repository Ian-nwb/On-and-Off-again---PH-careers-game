import { z } from 'zod';
import { MAX_ACTIONS } from '../../game/engine/replay';
import type { Action } from '../../game/engine/types';
import { HttpError } from '../lib/errors';

const key = z.string().min(1).max(80);
const level = z.union([z.literal(1), z.literal(2), z.literal(3)]);
const note = z.number().int().min(0).max(9);

/** One entry per thing a player can do. Unknown fields and unknown actions are refused. */
const action = z.discriminatedUnion('t', [
  z.strictObject({ t: z.literal('triage'), id: key, impact: level, urgency: level }),
  z.strictObject({ t: z.literal('open'), id: key }),
  z.strictObject({ t: z.literal('leave') }),
  z.strictObject({ t: z.literal('ask'), q: key }),
  z.strictObject({ t: z.literal('verify'), how: z.enum(['callback', 'push', 'manager', 'facts']) }),
  z.strictObject({ t: z.literal('tool'), tool: z.enum(['directory', 'remote', 'status', 'mail', 'bench']) }),
  z.strictObject({ t: z.literal('cmd'), line: z.string().max(200) }),
  z.strictObject({ t: z.literal('dir'), who: key, do: key, arg: key.optional() }),
  z.strictObject({ t: z.literal('app'), app: key, row: key, do: key }),
  z.strictObject({ t: z.literal('mail'), part: key }),
  z.strictObject({ t: z.literal('mail-report') }),
  z.strictObject({ t: z.literal('bench'), cable: key, port: key.optional() }),
  z.strictObject({ t: z.literal('spell'), text: z.string().max(40) }),
  z.strictObject({ t: z.literal('kb'), id: key }),
  z.strictObject({ t: z.literal('hint') }),
  z.strictObject({ t: z.literal('test') }),
  z.strictObject({ t: z.literal('link'), id: key }),
  z.strictObject({ t: z.literal('major') }),
  z.strictObject({ t: z.literal('resolve'), note }),
  z.strictObject({ t: z.literal('escalate'), team: z.enum(['network', 'security', 'systems', 'facilities']), note }),
  z.strictObject({ t: z.literal('skip') }),
]);

const submission = z.strictObject({
  player: z.uuid(),
  initials: z.string().regex(/^[A-Z]{3}$/),
  shift: z.string().min(3).max(40),
  engine: z.number().int(),
  actions: z.array(action).min(1).max(MAX_ACTIONS),
});

export interface Submission {
  player: string;
  initials: string;
  shift: string;
  engine: number;
  actions: Action[];
}

/** Three letters can do a surprising amount of damage. */
const RUDE = new Set(
  'ASS CUM COK COC DIK DIC FAG FAP FCK FUC FUK FUQ JAP JIZ KKK KIK KYS NGA NGR NIG NIP PIS PNS POO PUS RAP SEX SHT SLT STD SUK TIT TWT VAG WOP XXX BCH HOR HRN NZI NAZ PKI'.split(' '),
);

export function parseSubmission(input: unknown): Submission {
  const result = submission.safeParse(input);
  if (!result.success) throw new HttpError(400, 'invalid', 'That was not a shift.');
  if (RUDE.has(result.data.initials)) throw new HttpError(400, 'initials', 'Not those three letters. Pick some others.');
  return result.data as Submission;
}

/** The id of the phone that asks, so the board can point at its own row. Optional. */
export const parsePlayer = (value: string | null) => (z.uuid().safeParse(value).success ? value : null);
