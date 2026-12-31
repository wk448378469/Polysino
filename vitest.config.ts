import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    // Root tests import workspace packages by name; point them at the sources.
    alias: [
      { find: /^@polysino\/core$/, replacement: here('./packages/core/src/index.ts') },
      { find: /^@polysino\/assets$/, replacement: here('./packages/assets/index.ts') },
      { find: /^@polysino\/assets\//, replacement: here('./packages/assets/') },
      { find: /^@polysino\/exporter\//, replacement: here('./packages/exporter/src/') },
    ],
  },
  test: { include: ['tests/**/*.test.ts'] },
});
