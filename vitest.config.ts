import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    // Root tests import workspace packages by name; point them at the sources.
    alias: {
      '@polysino/core': here('./packages/core/src/index.ts'),
      '@polysino/assets/kits': here('./packages/assets/kits/index.ts'),
      '@polysino/assets': here('./packages/assets/index.ts'),
    },
  },
  test: { include: ['tests/**/*.test.ts'] },
});
