import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  cacheDir: '.data/.vitest-cache',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    isolate: true,
    fsModuleCachePath: '.data/.vitest-fs-cache',
    exclude: ['**/node_modules/**', 'e2e/**'],
  },
});
