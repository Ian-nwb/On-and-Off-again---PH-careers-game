import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Db } from './db';

/** Postgres compiled to WebAssembly. In memory without a folder. For development and tests only. */
export async function openLocal(folder?: string): Promise<Db> {
  const { PGlite } = await import('@electric-sql/pglite');
  const pg = new PGlite(folder);
  await pg.query('create table if not exists migrations (name text primary key)');
  const { rows } = await pg.query<{ name: string }>('select name from migrations');
  const dir = join(process.cwd(), 'db', 'migrations');
  for (const name of (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()) {
    if (rows.some((r) => r.name === name)) continue;
    const text = await readFile(join(dir, name), 'utf8');
    await pg.transaction(async (tx) => {
      await tx.exec(text);
      await tx.query('insert into migrations (name) values ($1)', [name]);
    });
  }
  return { query: async <T>(text: string, params: unknown[] = []) => (await pg.query<T>(text, params)).rows };
}
