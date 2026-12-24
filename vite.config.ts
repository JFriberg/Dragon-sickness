import { defineConfig } from 'vite';

export default defineConfig({
  // Every address in the built page is relative to the page itself, so one build runs at the root of a site and in
  // any folder of one (https://example.org/dragon-sickness/).
  base: './',
  server: { port: 5184, strictPort: true, host: 'localhost' },
  preview: { port: 5184, strictPort: true, host: 'localhost' },
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
  worker: { format: 'es' },
});
