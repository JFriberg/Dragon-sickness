import { createServer, defineConfig, type Plugin } from 'vite';

/**
 * The page of numbers, at `info/`: written out of the game's own (`src/info.ts`), by the dev server when it is asked
 * for, and into the build. It is there as `info.html` as well, for a site that looks for a page by that name.
 */
function info(): Plugin {
  const write = async (load: (url: string) => Promise<Record<string, unknown>>, home?: string): Promise<string> => ((await load('/src/info.ts')).infoPage as (home?: string) => string)(home);
  return {
    name: 'info-page',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!/^\/info(\/|\.html)?(\?|$)/.test(req.url ?? '')) return next();
        write((u) => server.ssrLoadModule(u)).then((html) => {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(html);
        }, next);
      });
    },
    async generateBundle() {
      const server = await createServer({ configFile: false, logLevel: 'error', appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } });
      try {

        this.emitFile({ type: 'asset', fileName: 'info/index.html', source: await write((u) => server.ssrLoadModule(u)) });
        this.emitFile({ type: 'asset', fileName: 'info.html', source: await write((u) => server.ssrLoadModule(u), './') });
      } finally {
        await server.close();
      }
    },
  };
}

export default defineConfig({
  // Every address in the built page is relative to the page itself, so one build runs at the root of a site and in
  // any folder of one (https://example.org/dragon-sickness/).
  base: './',
  plugins: [info()],
  server: { port: 5184, strictPort: true, host: 'localhost' },
  preview: { port: 5184, strictPort: true, host: 'localhost' },
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
  worker: { format: 'es' },
});
