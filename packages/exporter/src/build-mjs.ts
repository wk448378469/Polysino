/**
 * Bundle each asset into a standalone ES module (`three` stays external) plus
 * its `{id}-params.json`. The viewer's build publishes them next to the site,
 * so a page can import a model without installing anything:
 *
 *   pnpm build:mjs [--out dist/modules]
 *
 *   dist/modules/morin-khuur.mjs
 *   dist/modules/morin-khuur-params.json
 *   dist/modules/catalog.json
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { build } from 'esbuild';
import { schemaToJSON } from '@polysino/core';
import { assets } from '@polysino/assets';
import { entry, root } from './paths.ts';

const { values: opts } = parseArgs({ options: { out: { type: 'string', default: 'dist/modules' } } });
const outDir = resolve(root, opts.out!);
await mkdir(outDir, { recursive: true });

await build({
  entryPoints: Object.fromEntries(assets.map((a) => [a.meta.id, entry(a.meta)])),
  outdir: outDir,
  outExtension: { '.js': '.mjs' },
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  external: ['three', 'three/*'],
  legalComments: 'none',
  banner: { js: '// Polysino · code MIT, generated models CC BY 4.0 · https://github.com/wk448378469/Polysino' },
});
const catalog = await Promise.all(assets.map(async (asset) => {
  const { id } = asset.meta;
  await writeFile(join(outDir, `${id}-params.json`), JSON.stringify(schemaToJSON(asset.params), null, 2));
  return { ...asset.meta, presets: Object.keys(asset.presets), presetLabels: asset.presetLabels, module: `${id}.mjs`, params: `${id}-params.json` };
}));
await writeFile(join(outDir, 'catalog.json'), JSON.stringify(catalog, null, 2));
console.log(`${assets.length} modules in ${outDir}`);
