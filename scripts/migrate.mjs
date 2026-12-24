/**
 * Runs before `next build` on Vercel. Applies every file in db/migrations once, in order.
 * Without a database it does nothing, so the game still builds and plays without a scoreboard.
 */
import { readFile, readdir } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.log('No DATABASE_URL: skipping migrations. The scoreboard stays off until there is one.');
  process.exit(0);
}

const folder = new URL('../db/migrations/', import.meta.url);
const sql = neon(url);

/** The files hold plain statements only, so a semicolon at the end of a line ends one. */
const statements = (text) =>
  text
    .replace(/^\s*--.*$/gm, '')
    .split(/;\s*$/m)
    .map((x) => x.trim())
    .filter(Boolean);

await sql.query('create table if not exists migrations (name text primary key, applied_at timestamptz not null default now())');
const done = new Set((await sql.query('select name from migrations')).map((r) => r.name));

for (const name of (await readdir(folder)).filter((f) => f.endsWith('.sql')).sort()) {
  if (done.has(name)) continue;
  const text = await readFile(new URL(name, folder), 'utf8');
  // One transaction per file: it is applied completely or not at all.
  await sql.transaction([...statements(text).map((x) => sql.query(x)), sql.query('insert into migrations (name) values ($1)', [name])]);
  console.log(`Applied ${name}`);
}
console.log('Database is up to date.');
