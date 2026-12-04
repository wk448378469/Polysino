/**
 * Batch-export every asset (default params + each preset) to GLB.
 *
 *   pnpm export:glb [--out dir] [--zones] [--merge] [--only id]
 *
 * --zones  one named material per color zone (for Unity/Unreal; no COLOR_0)
 * --merge  collapse parts into a single mesh (one draw call)
 */
import './node-polyfills.ts';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { countTriangles, mergeAsset, toZoneMaterials } from '@polysino/core';
import { assets } from '@polysino/assets';

const { values: opts } = parseArgs({
  options: {
    out: { type: 'string', default: 'dist/glb' },
    zones: { type: 'boolean', default: false },
    merge: { type: 'boolean', default: false },
    only: { type: 'string' },
  },
});

const outDir = resolve(opts.out!);
await mkdir(outDir, { recursive: true });
const exporter = new GLTFExporter();

for (const asset of assets) {
  if (opts.only && asset.meta.id !== opts.only) continue;
  const variants: [string, object][] = [['', {}], ...Object.entries(asset.presets).filter(([, p]) => Object.keys(p).length).map(([k, p]) => [`-${k}`, p] as [string, object])];
  for (const [suffix, preset] of variants) {
    const group = asset.createAsset(preset);
    const root = opts.zones ? toZoneMaterials(group) : opts.merge ? mergeAsset(group) : group;
    const glb = (await exporter.parseAsync(root, { binary: true })) as ArrayBuffer;
    const file = join(outDir, `${asset.meta.id}${suffix}${opts.zones ? '.zones' : ''}.glb`);
    await writeFile(file, Buffer.from(glb));
    console.log(`${file}  ${countTriangles(group)} tris  ${(glb.byteLength / 1024).toFixed(1)} KiB`);
  }
}
