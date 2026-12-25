import type { CodeJob } from './types';

/** Builds the sealed little browser in which the code of the player runs. */
export type Files = Record<string, string>;
export interface Report {
  kind: 'ready' | 'error' | 'log' | 'path' | 'result';
  text?: string;
  ok?: boolean;
}

const esc = (s: string) => JSON.stringify(s).replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

/** Helpers that the checks use. They live in the frame, next to the page. */
const TOOLS = `
const say = (m) => parent.postMessage({ from: 'page', key: KEY, ...m }, '*');
const logs = [];
const print = (v) => typeof v === 'string' ? v : v instanceof Error ? v.message : (() => { try { return JSON.stringify(v) } catch { return String(v) } })();
for (const k of ['log', 'info', 'warn', 'error']) { const old = console[k]; console[k] = (...a) => { const t = a.length > 1 && typeof a[0] === 'string' && a[0].includes('%s') ? a.slice(1).reduce((s, x) => s.replace('%s', print(x)), a[0]) : a.map(print).join(' '); if (k !== 'error') logs.push(t); say({ kind: k === 'error' ? 'error' : 'log', text: t }); old.apply(console, a); }; }
let failed = '';
addEventListener('error', (e) => { failed = e.message; say({ kind: 'error', text: e.message.replace(/^Uncaught /, '') + (e.lineno > 1 && FLAVOR === 'page' ? '' : '') }); });
addEventListener('unhandledrejection', (e) => { failed = String(e.reason?.message ?? e.reason); say({ kind: 'error', text: failed }); });
const $ = (s) => typeof s === 'string' ? document.querySelector(s) : s;
const $$ = (s) => [...document.querySelectorAll(s)];
const text = (s) => ($(s)?.textContent ?? '').trim().replace(/\\s+/g, ' ');
const css = (s, p) => { const el = $(s); return el ? getComputedStyle(el)[p] : ''; };
const box = (s) => $(s)?.getBoundingClientRect() ?? { width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0 };
const tick = (ms = 40) => new Promise((r) => setTimeout(r, ms));
// A fresh frame needs a moment until it knows how wide it is. Before that every box measures nothing.
const settled = async () => { let last = ''; for (let i = 0; i < 60; i++) { const w = document.documentElement.getBoundingClientRect().width; const now = innerWidth + ' ' + w; if (w > 0 && Math.abs(w - innerWidth) < 40 && now === last) return; last = now; await tick(20); } };
const tap = async (s) => { const el = $(s); if (!el) throw new Error('Nothing to tap: ' + s); el.click(); await tick(); };
const fill = async (s, v) => { const el = $(s); if (!el) throw new Error('No field: ' + s); const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value'); d.set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); await tick(); };
const send = async (s) => { const f = $(s); if (!f) throw new Error('No form: ' + s); f.requestSubmit ? f.requestSubmit() : f.submit(); await tick(80); };
const code = (name) => (SOURCE[name] ?? '').replace(/\\/\\*[^]*?\\*\\//g, '').replace(/<!--[^]*?-->/g, '').replace(/(^|[^:])\\/\\/[^\\n]*/g, '$1');
`;

/** Next.js in very small: folders are addresses, layouts wrap pages, and the server is just another room. */
const NEXT = `
const PAGES = Object.keys(MODS).filter((f) => /^(src\\/)?app\\/(.*\\/)?page\\.(jsx|tsx|js)$/.test(f));
const dirOf = (f) => f.replace(/^src\\//, '').replace(/^app\\/?/, '').replace(/\\/?[^/]+$/, '');
const parts = (d) => d.split('/').filter((x) => x && !/^\\(.*\\)$/.test(x));
function fits(dir, path) {
  const [a, b] = [parts(dir), path.split('/').filter(Boolean)];
  const params = {};
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const all = /^\\[\\.\\.\\.(\\w+)\\]$/.exec(a[i] ?? '');
    if (all) { params[all[1]] = b.slice(i); return params; }
    const one = /^\\[(\\w+)\\]$/.exec(a[i] ?? '');
    if (one && b[i] !== undefined) params[one[1]] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}
const special = (dir, name) => { for (const p of ['', 'src/']) for (const x of ['jsx', 'tsx', 'js']) { const f = p + ['app', dir, name + '.' + x].filter(Boolean).join('/'); if (MODS[f]) return f; } return null; };
let at = '/', query = '', params = {}, root = null, stale = false;
const watchers = new Set();
class NotFound extends Error {}
class Redirect extends Error { constructor(to) { super('redirect'); this.to = to; } }
function navigate(to) { const u = new URL(to, 'http://localhost:3000'); at = u.pathname; query = u.search; say({ kind: 'path', text: at + query }); return draw(); }
const useNav = () => React.useSyncExternalStore((f) => (watchers.add(f), () => watchers.delete(f)), () => at + query);
const Link = ({ href, children, prefetch, replace, scroll, ...p }) => React.createElement('a', { ...p, href, onClick: (e) => { e.preventDefault(); p.onClick?.(e); navigate(href); } }, children);
Link.$$client = true;
const Image = ({ src, alt, width, height, priority, fill: _f, ...p }) => React.createElement('img', { ...p, src: typeof src === 'string' ? src : src?.src, alt, width, height });
Object.assign(LIBS, {
  'next/link': { __esModule: true, default: Link },
  'next/image': { __esModule: true, default: Image },
  'next/navigation': { useRouter: () => ({ push: navigate, replace: navigate, refresh: () => draw(), back: () => {} }), usePathname: () => useNav().split('?')[0], useSearchParams: () => new URLSearchParams(useNav().split('?')[1] ?? ''), useParams: () => (useNav(), params), notFound: () => { throw new NotFound('NEXT_NOT_FOUND'); }, redirect: (to) => { throw new Redirect(to); } },
  'next/cache': { revalidatePath: () => { stale = true; }, revalidateTag: () => { stale = true; }, unstable_cache: (f) => f },
  'next/server': { NextResponse: { json: (b, i) => Response.json(b, i), redirect: (u) => Response.redirect(u) } },
  'next/headers': { cookies: async () => ({ get: () => undefined, set: () => {} }), headers: async () => new Headers() },
});
const realFetch = window.fetch;
window.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === 'string' ? input : input.url, 'http://localhost:3000');
  if (url.hostname !== 'localhost') throw new TypeError('fetch failed: this phone is offline. Use an address of this app, like /api/lunches');
  for (const f of Object.keys(MODS)) {
    if (!/\\/route\\.(js|ts|jsx|tsx)$/.test(f)) continue;
    const p = fits(dirOf(f), url.pathname);
    if (!p) continue;
    const m = (init.method ?? 'GET').toUpperCase();
    const h = need(f)[m];
    if (!h) return new Response(null, { status: 405 });
    return h(new Request(url, init), { params: Promise.resolve(p) });
  }
  return new Response('Not found', { status: 404 });
};
/** What the server does: calls components until only plain elements and client components are left. */
async function settle(node) {
  if (node === null || node === undefined || typeof node === 'boolean' || typeof node !== 'object') return node;
  if (typeof node.then === 'function') return settle(await node);
  if (Array.isArray(node)) return Promise.all(node.map(async (x, i) => { const y = await settle(x); return React.isValidElement(y) && y.key === null ? React.cloneElement(y, { key: 'k' + i }) : y; }));
  if (!React.isValidElement(node)) return node;
  const { type, props } = node;
  if (typeof type === 'function' && !type.$$client) {
    const out = type(props);
    const done = await settle(out);
    return node.key !== null && React.isValidElement(done) ? React.cloneElement(done, { key: node.key }) : done;
  }
  const next = {};
  for (const [k, v] of Object.entries(props)) {
    if (typeof v === 'function') {
      if (/["']use server["']/.test(Function.prototype.toString.call(v)) || v.$$server) { next[k] = async (...a) => { stale = false; await v(...a); if (stale) draw(); }; continue; }
      throw new Error('Event handlers cannot be passed to Client Component props. <' + (typeof type === 'string' ? type : type.name) + ' ' + k + '={function}> If you need interactivity, consider converting part of this to a Client Component.');
    }
    if (k !== 'children') next[k] = v;
  }
  if ('children' in props) next.children = await settle(props.children);
  if (props.children && Array.isArray(next.children) && !Array.isArray(props.children)) next.children = next.children;
  return React.createElement(type, { ...next, key: node.key ?? undefined }, ...(Array.isArray(next.children) && Array.isArray(props.children) ? next.children : 'children' in next ? [next.children] : []));
}
let turn = 0;
async function draw() {
  const mine = ++turn;
  watchers.forEach((f) => f());
  let hit = null;
  for (const f of PAGES) { const p = fits(dirOf(f), at); if (p && (!hit || Object.keys(p).length < Object.keys(hit.p).length)) hit = { f, p }; }
  try {
    params = hit?.p ?? {};
    const dir = hit ? dirOf(hit.f) : '';
    const wait = hit && [dir, ''].map((d) => special(d, 'loading')).find(Boolean);
    if (wait && root) root.render(React.createElement(need(wait).default));
    let page;
    try {
      if (!hit) throw new NotFound();
      const m = need(hit.f);
      if (typeof m.default !== 'function') throw new Error('The default export is not a React Component in page: "' + at + '"');
      if (m.metadata?.title) document.title = m.metadata.title;
      page = React.createElement(m.default, { params: Promise.resolve(params), searchParams: Promise.resolve(Object.fromEntries(new URLSearchParams(query))) });
      page = await settle(page);
    } catch (e) {
      if (e instanceof Redirect) return navigate(e.to);
      if (!(e instanceof NotFound)) throw e;
      const nf = [dir, ''].map((d) => special(d, 'not-found')).find(Boolean);
      page = nf ? await settle(React.createElement(need(nf).default)) : React.createElement('div', { id: 'not-found' }, React.createElement('h1', null, '404'), React.createElement('p', null, 'This page could not be found.'));
    }
    const chain = dir.split('/').filter(Boolean);
    for (let i = chain.length; i >= 0; i--) {
      const f = special(chain.slice(0, i).join('/'), 'layout');
      if (!f) continue;
      const m = need(f);
      if (m.metadata?.title && !document.title) document.title = m.metadata.title;
      page = await settle(React.createElement(m.default, { children: page, params: Promise.resolve(params) }));
    }
    // A real layout brings its own html and body. In here those are already there.
    const strip = (n) => React.isValidElement(n) && (n.type === 'html' || n.type === 'body') ? React.createElement(React.Fragment, null, ...React.Children.toArray(n.props.children).filter((c) => !(React.isValidElement(c) && c.type === 'head')).map(strip)) : n;
    if (mine !== turn) return;
    root ??= createRoot(document.getElementById('root'));
    root.render(strip(page));
    await tick(30);
  } catch (e) {
    failed = e.message;
    say({ kind: 'error', text: e.message });
    root ??= createRoot(document.getElementById('root'));
    root.render(React.createElement('pre', { id: 'crash' }, e.message));
  }
}
const go = async (path) => { await navigate(path); await tick(60); };
const path = () => at + query;
`;

const LOADER = `
const cache = {};
const LIBS = { react: window.React, 'react-dom': window.ReactDOM, 'react-dom/client': { createRoot: window.createRoot } };
const HOOKS = ['useState', 'useEffect', 'useReducer', 'useRef', 'useContext', 'useLayoutEffect', 'useSyncExternalStore', 'useTransition', 'useOptimistic', 'useActionState'];
function serverReact() {
  const r = { ...window.React };
  for (const h of HOOKS) if (r[h]) r[h] = () => { throw new Error("You're importing a module that depends on " + h + ' into a React Server Component module. This API is only available in Client Components. To fix, mark the file (or its parent) with the "use client" directive.'); };
  r.default = r;
  return r;
}
function find(name, from) {
  let p = name;
  if (p.startsWith('@/')) p = p.slice(2);
  else if (p.startsWith('.')) { const base = from.split('/').slice(0, -1); for (const x of p.split('/')) { if (x === '..') base.pop(); else if (x !== '.') base.push(x); } p = base.join('/'); }
  for (const pre of ['', 'src/']) for (const x of ['', '.jsx', '.js', '.tsx', '.ts', '/index.jsx', '/index.js']) if (MODS[pre + p + x]) return pre + p + x;
  return null;
}
function need(file) {
  if (cache[file]) return cache[file].exports;
  const module = (cache[file] = { exports: {} });
  const client = FLAVOR !== 'next' || CLIENT.includes(file);
  MODS[file]((name) => {
    if (name.endsWith('.css')) return {};
    if (LIBS[name]) return name === 'react' && !client ? serverReact() : LIBS[name];
    const f = find(name, file);
    if (!f) throw new Error("Module not found: Can't resolve '" + name + "' in " + file);
    // Whatever a client file imports belongs to the client as well.
    if (client && FLAVOR === 'next' && !CLIENT.includes(f)) CLIENT.push(f);
    return need(f);
  }, module, module.exports);
  if (FLAVOR === 'next') for (const v of Object.values(module.exports)) if (typeof v === 'function') { if (client) v.$$client = true; if (SERVER.includes(file)) v.$$server = true; }
  return module.exports;
}
`;

export type Compile = (code: string, file: string) => string;

/** The whole page as text. `test` is one check, or nothing for the page that the player looks at. */
export function pageOf(job: CodeJob, files: Files, key: string, test: string | null, tools?: { runtime: string; compile: Compile }): string {
  const flavor = job.flavor ?? 'page';
  const head = `<script>const KEY=${esc(key)}, FLAVOR=${esc(flavor)}, SOURCE=${esc(JSON.stringify(files)).replace(/^/, 'JSON.parse(')});${TOOLS}</script>`;
  const check = test === null ? `say({ kind: 'ready' });` : `await tick(30); await settled(); let ok = false, why = ''; try { ok = !!(await (async () => (${test}))()); } catch (e) { why = e.message; } say({ kind: 'result', ok, text: failed || why });`;
  const base = '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>:root{color-scheme:light}body{font-family:system-ui,sans-serif}#crash{color:#a5183a;white-space:pre-wrap;font:14px/1.4 ui-monospace,monospace;padding:12px}</style>';
  if (flavor === 'page') {
    let html = files['index.html'] ?? Object.values(files)[0] ?? '';
    // Files that the page asks for are put in where it asks for them.
    html = html.replace(/<link\b[^>]*href=["']([^"']+\.css)["'][^>]*>/gi, (all, name: string) => (files[name] === undefined ? all : `<style>${files[name]}</style>`));
    html = html.replace(/<script\b([^>]*)src=["']([^"']+\.(?:js|gs))["']([^>]*)><\/script>/gi, (all, a: string, name: string, b: string) => {
      if (files[name] === undefined) return all;
      const late = /\b(defer|module)\b/.test(a + b);
      return late ? `<script>addEventListener('DOMContentLoaded', () => { (0, eval)(${esc(files[name]!)}) })</script>` : `<script>${files[name]!.replace(/<\/script/gi, '<\\/script')}</script>`;
    });
    const run = `<script>addEventListener('load', async () => { ${check} });</script>`;
    // The doctype has to stay in front, everything else may follow.
    const doc = /^\s*<!doctype html>/i.exec(html);
    return `${doc ? doc[0] : ''}${base}${head}${doc ? html.slice(doc[0].length) : html}${run}`;
  }
  const mods: string[] = [];
  const client: string[] = [];
  const server: string[] = [];
  let broken = '';
  const styles: string[] = [];
  for (const [name, text] of Object.entries(files)) {
    if (name.endsWith('.css')) {
      styles.push(text);
      continue;
    }
    if (!/\.(jsx?|tsx?)$/.test(name)) continue;
    const first = /^\s*(?:\/\/[^\n]*\n|\/\*[^]*?\*\/|\s)*(["'])use (client|server)\1/.exec(text);
    if (first?.[2] === 'client') client.push(name);
    if (first?.[2] === 'server') server.push(name);
    try {
      mods.push(`${esc(name)}: function (require, module, exports) {${tools!.compile(text, name)}\n}`);
    } catch (e) {
      broken ||= `${name}: ${(e as Error).message.replace(/^Error transforming [^:]+: /, '')}`;
    }
  }
  const boot =
    flavor === 'react'
      ? `try { const App = need(find('App', 'x') ?? find('src/App', 'x')).default; if (!App) throw new Error('App.jsx has no default export.'); createRoot(document.getElementById('root'), { onUncaughtError: (e) => { failed = e.message; say({ kind: 'error', text: e.message }); document.getElementById('root').innerHTML = ''; const p = document.createElement('pre'); p.id = 'crash'; p.textContent = e.message; document.body.append(p); } }).render(React.createElement(App)); } catch (e) { failed = e.message; say({ kind: 'error', text: e.message }); }`
      : 'await draw();';
  const main = broken
    ? `(async () => { failed = ${esc(broken)}; say({ kind: 'error', text: failed }); document.getElementById('root').innerHTML = '<pre id="crash"></pre>'; document.getElementById('crash').textContent = failed; ${check} })();`
    : `(async () => { ${boot} await tick(40); ${check} })();`;
  return `<!doctype html>${base}<style>${styles.join('\n')}</style>${head}<body><div id="root"></div><script>${tools!.runtime}</script><script>const CLIENT=${JSON.stringify(client)}, SERVER=${JSON.stringify(server)}, MODS={${broken ? '' : mods.join(',\n').replace(/<\/script/gi, '<\\/script')}};${LOADER}${flavor === 'next' ? NEXT : ''}${main}</script></body>`;
}
