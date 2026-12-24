import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Relative paths, because the app loads its files from inside the APK.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'chrome110', chunkSizeWarningLimit: 1600 },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60_000 },
});
