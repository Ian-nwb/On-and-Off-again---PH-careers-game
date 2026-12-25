import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Plugin, defineConfig, runnerImport } from 'vite';

const here = import.meta.dirname;
/** Files of the game and of the page, read the way Vite reads them. */
const load = async <T>(file: string) => (await runnerImport<T>(join(here, file))).module;

// Vercel says where it builds from. If the repository gets another name, the links follow.
const { VERCEL_GIT_REPO_OWNER, VERCEL_GIT_REPO_SLUG, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
const REPO = VERCEL_GIT_REPO_OWNER && VERCEL_GIT_REPO_SLUG ? `${VERCEL_GIT_REPO_OWNER}/${VERCEL_GIT_REPO_SLUG}` : 'Ian-nwb/On-and-Off-again---PH-careers-game';

/** Puts the texts and the numbers into the page, so that it can be read without a script. */
function pages(): Plugin {
  return {
    name: 'pages',
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const { version } = JSON.parse(readFileSync(join(here, '../package.json'), 'utf8')) as { version: string };
        const { card, cellar, faq, floors, panel } = await load<typeof import('./html')>('html.ts');
        const { counts } = await load<typeof import('./count')>('count.ts');
        const parts: Record<string, string> = {
          FLOORS: floors(),
          CELLAR: cellar(),
          PANEL: panel(),
          CARD: card(counts),
          FAQ: faq(),
          VERSION: version,
          APK: `https://github.com/${REPO}/releases/latest/download/off-and-on-again.apk`,
          REPO,
          ORIGIN: VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : '',
        };
        return html.replace(/%([A-Z]+)%/g, (all, key: string) => parts[key] ?? all);
      },
    },
  };
}

export default defineConfig({
  root: here,
  plugins: [pages()],
  server: { fs: { allow: ['..'] } },
  build: { outDir: 'dist', emptyOutDir: true, target: ['chrome107', 'safari16'], chunkSizeWarningLimit: 900 },
});
