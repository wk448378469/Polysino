/**
 * Bundle each asset into a standalone ES module (`three` stays external) plus
 * a Polyfork-shaped `{id}-params.json`, ready for a CDN:
 *
 *   dist/modules/morin-khuur.mjs
 *   dist/modules/morin-khuur-params.json
 *   dist/modules/catalog.json
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { schemaToJSON } from '@polysino/core';
import { assets } from '@polysino/assets';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const outDir = join(root, 'dist/modules');
await mkdir(outDir, { recursive: true });

const catalog = [];
for (const asset of assets) {
  const { id, category } = asset.meta;
  await build({
    entryPoints: [join(root, 'packages/assets', category, id, 'index.ts')],
    outfile: join(outDir, `${id}.mjs`),
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    target: 'es2022',
    external: ['three', 'three/*'],
    legalComments: 'none',
    banner: { js: `// Polysino · ${id} · code MIT, generated models CC BY 4.0 · https://github.com/wk448378469/Polysino` },
  });
  await writeFile(join(outDir, `${id}-params.json`), JSON.stringify(schemaToJSON(asset.params), null, 2));
  catalog.push({ ...asset.meta, presets: Object.keys(asset.presets), presetLabels: asset.presetLabels, module: `${id}.mjs`, params: `${id}-params.json` });
  console.log(`dist/modules/${id}.mjs`);
}
await writeFile(join(outDir, 'catalog.json'), JSON.stringify(catalog, null, 2));
