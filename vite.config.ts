import react from '@vitejs/plugin-react';
import { rolldown } from 'rolldown';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * React as one piece of text. The web developer's exercises run inside a sealed frame,
 * and nothing in there can reach the React that draws the game itself.
 */
function reactRuntime(): Plugin {
  const name = 'virtual:react-runtime';
  let text: Promise<string> | null = null;
  const build = async () => {
    const entry = 'runtime-entry';
    const bundle = await rolldown({
      input: entry,
      platform: 'browser',
      // The development version says what is wrong in whole sentences. That is the point here.
      transform: { define: { 'process.env.NODE_ENV': '"development"' } },
      plugins: [
        {
          name: 'entry',
          resolveId: (id) => (id === entry ? id : null),
          load: (id) => (id === entry ? "import * as React from 'react'; import { createRoot } from 'react-dom/client'; import * as Dom from 'react-dom'; Object.assign(window, { React, createRoot, ReactDOM: Dom });" : null),
        },
      ],
    });
    const { output } = await bundle.generate({ format: 'iife', minify: true });
    return output[0].code.replace(/<\/script/g, '<\\/script');
  };
  return {
    name: 'react-runtime',
    resolveId: (id) => (id === name ? `\0${name}` : null),
    async load(id) {
      if (id !== `\0${name}`) return null;
      text ??= build();
      return `export default ${JSON.stringify(await text)}`;
    },
  };
}

// Relative paths, because the app loads its files from inside the APK.
export default defineConfig({
  base: './',
  plugins: [react(), reactRuntime()],
  // The showcase page has a server of its own.
  server: { watch: { ignored: ['**/site/**'] } },
  build: { target: 'chrome110', chunkSizeWarningLimit: 2000 },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60_000 },
});
