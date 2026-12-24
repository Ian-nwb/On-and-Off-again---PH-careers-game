/**
 * Builds the game as plain files, without a server.
 *
 *   npm run build:app              dist/ for the Android app
 *   npm run build:app -- --single  dist/off-and-on-again.html, everything in one file
 *
 * API_BASE=https://your-site.vercel.app connects it to the scoreboard.
 */
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

const single = process.argv.includes('--single');
const api = (process.env.API_BASE ?? '').replace(/\/+$/, '');
if (api && !/^https:\/\//.test(api)) throw new Error('API_BASE has to start with https://');

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });

const result = await build({
  entryPoints: { app: 'src/shell/main.tsx' },
  bundle: true,
  minify: true,
  write: !single,
  outdir: 'dist',
  format: single ? 'iife' : 'esm',
  splitting: !single,
  target: ['chrome110', 'safari16'],
  jsx: 'automatic',
  loader: { '.woff2': single ? 'dataurl' : 'file' },
  assetNames: 'assets/[name]-[hash]',
  chunkNames: 'assets/[name]-[hash]',
  legalComments: 'none',
  define: {
    'process.env.NODE_ENV': '"production"',
    'process.env.NEXT_PUBLIC_STATIC': '"1"',
    'process.env.NEXT_PUBLIC_API_BASE': JSON.stringify(api),
  },
  logLevel: 'warning',
});

const page = (head, foot) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="theme-color" content="#ffd9c4">
<title>Off &amp; On Again</title>
${head}
</head>
<body>
<div id="root"></div>
${foot}
</body>
</html>
`;

if (single) {
  const text = (ext) => result.outputFiles.find((f) => f.path.endsWith(ext)).text;
  const js = text('.js').replaceAll('</script', '<\\/script');
  await writeFile('dist/off-and-on-again.html', page(`<style>${text('.css')}</style>`, `<script>${js}</script>`));
} else {
  await cp('public', 'dist', { recursive: true, filter: (f) => !f.endsWith('sw.js') });
  await writeFile('dist/index.html', page('<link rel="stylesheet" href="app.css">\n<link rel="icon" href="icon-192.png">', '<script type="module" src="app.js"></script>'));
}
const size = single ? (await readFile('dist/off-and-on-again.html')).byteLength : null;
console.log(single ? `dist/off-and-on-again.html, ${Math.round(size / 1024)} KB` : 'dist/ is ready', api ? `with the scoreboard at ${api}` : 'without a scoreboard');
