import { HttpError } from './errors';

/** No cookies and no accounts, so any origin may ask. The Android app needs that. */
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type, x-player',
  'access-control-max-age': '86400',
};

export const json = (data: unknown, init: { status?: number; cache?: string } = {}) =>
  Response.json(data, { status: init.status ?? 200, headers: { ...CORS, 'cache-control': init.cache ?? 'no-store' } });

export const preflight = () => new Response(null, { status: 204, headers: CORS });

/** Turns whatever a controller throws into an answer the client understands. */
export const route = (handler: (req: Request) => Promise<Response>) => async (req: Request) => {
  try {
    return await handler(req);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: { code: e.code, message: e.message } }, { status: e.status });
    console.error(e);
    return json({ error: { code: 'broken', message: 'The scoreboard has a problem. Your score is saved on this phone.' } }, { status: 500 });
  }
};

/** Reads a JSON body without trusting its size header. */
export async function body(req: Request, limit: number): Promise<unknown> {
  const tooBig = () => new HttpError(413, 'too_big', 'That is more than one shift.');
  if (Number(req.headers.get('content-length') ?? 0) > limit) throw tooBig();
  const reader = req.body?.getReader();
  if (!reader) throw new HttpError(400, 'invalid', 'There was nothing in that request.');
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw tooBig();
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'invalid', 'That was not a shift.');
  }
}

/** Vercel sets x-real-ip itself, so a client cannot choose it. */
export const addressOf = (req: Request) => req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
