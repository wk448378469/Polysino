import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        // Keep the engine cacheable when a story or an asset changes.
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core';
          if (id.endsWith('/three/build/three.module.js')) return 'three-webgl';
          if (id.includes('/packages/core/src/')) return 'geometry';
          // Keep related models cacheable together. Story Markdown and photos
          // are loaded separately when a visitor opens the reading view.
          const category = id.match(/\/packages\/assets\/([^/]+)\/.+\.ts$/)?.[1];
          if (!category) return;
          if (category === 'instruments') return 'instruments';
          if (['adornment', 'clothing'].includes(category)) return 'dress';
          if (['dwellings', 'architecture'].includes(category)) return 'buildings';
          return 'objects';
        },
      },
    },
  },
});
