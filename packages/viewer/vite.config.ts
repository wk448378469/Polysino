import { fileURLToPath } from 'node:url';
import { defineConfig, runnerImport, type Plugin } from 'vite';

/** The pages of single objects (`/ger/`) are written after the build. While developing, open them through the home page. */
const objectPages: Plugin = {
  name: 'object-pages',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const page = req.url!.match(/^\/(?!\?|$)(?:zh\/)?(?:([a-z0-9-]+)\/)?(\?.*)?$/);
      if (!page) return next();
      res.writeHead(302, { location: '/#' + (page[1] ?? '') + (page[2] ?? '') });
      res.end();
    });
  },
};

/**
 * `virtual:objects`: names, peoples and tags of every object, read from the
 * registry. The viewer starts with this list and loads the code of an object
 * only when it is shown.
 */
const objectList: Plugin = {
  name: 'object-list',
  resolveId: id => id === 'virtual:objects' ? '\0virtual:objects' : undefined,
  async load(id) {
    if (id !== '\0virtual:objects') return;
    const registry = fileURLToPath(new URL('../assets/index.ts', import.meta.url));
    const { module, dependencies } = await runnerImport<typeof import('../assets/index.ts')>(registry, { configFile: false, logLevel: 'error' });
    for (const file of [registry, ...dependencies]) this.addWatchFile(file);
    return 'export default ' + JSON.stringify(module.assets.map(({ meta: { id, name, nativeName, category, ethnicGroups, tags } }) =>
      ({ meta: { id, name, nativeName, category, ethnicGroups, tags } })));
  },
};

export default defineConfig({
  base: './',
  plugins: [objectPages, objectList],
  server: { port: 5173 },
  build: {
    // build-site.ts looks up the file of each object in it.
    manifest: true,
    rollupOptions: {
      output: {
        // Name the file of an object after it: they are all called index.ts.
        chunkFileNames: ({ facadeModuleId }) => `assets/${facadeModuleId?.match(/\/packages\/assets\/[^/]+\/([^/]+)\/index\.ts$/)?.[1] ?? '[name]'}-[hash].js`,
        // Keep the engine cacheable when a story or an asset changes.
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core';
          if (id.endsWith('/three/build/three.module.js')) return 'three-webgl';
          if (id.includes('/packages/core/src/')) return 'geometry';
        },
      },
    },
  },
});
