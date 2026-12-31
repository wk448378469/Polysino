/**
 * Batch-export every asset (default params + each preset) to GLB.
 *
 *   pnpm export:glb [--out dir] [--zones] [--merge] [--only id] [--quiet]
 *
 * --zones  one named material per color zone (for Unity/Unreal; no COLOR_0)
 * --merge  collapse parts into a single mesh (one draw call)
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { countTriangles } from '@polysino/core';
import { assets } from '@polysino/assets';
import { toGlb } from './glb.ts';

const { values: opts } = parseArgs({
  options: {
    out: { type: 'string', default: 'dist/glb' },
    zones: { type: 'boolean', default: false },
    merge: { type: 'boolean', default: false },
    only: { type: 'string' },
    quiet: { type: 'boolean', default: false },
  },
});

const outDir = resolve(opts.out!);
await mkdir(outDir, { recursive: true });
let files = 0;

for (const asset of assets) {
  if (opts.only && asset.meta.id !== opts.only) continue;
  const variants: [string, object][] = [['', {}], ...Object.entries(asset.presets).filter(([, p]) => Object.keys(p).length).map(([k, p]) => [`-${k}`, p] as [string, object])];
  for (const [suffix, preset] of variants) {
    const group = asset.createAsset(preset);
    const glb = await toGlb(group, opts.zones ? 'zones' : opts.merge ? 'merged' : 'vertex-color');
    const file = join(outDir, `${asset.meta.id}${suffix}${opts.zones ? '.zones' : ''}.glb`);
    await writeFile(file, glb);
    files++;
    if (!opts.quiet) console.log(`${file}  ${countTriangles(group)} tris  ${(glb.byteLength / 1024).toFixed(1)} KiB`);
  }
}
console.log(`${files} files in ${outDir}`);
