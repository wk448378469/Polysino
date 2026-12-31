/**
 * Build the npm package into dist/npm:
 *
 *   import { createAsset } from 'polysino/morin-khuur';   // one model
 *   import { assets, mergeAsset } from 'polysino';        // the collection and helpers
 *   npx -y polysino                                       // the MCP server
 *
 * One ES module per model over shared chunks (`three` stays external), with
 * type declarations written from the param schemas. Publish with
 * `cd dist/npm && npm publish`.
 */
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';
import ts from 'typescript';
import type { AssetModule, ParamDef } from '@polysino/core';
import { assets } from '@polysino/assets';
import { entry, root } from './paths.ts';

const out = join(root, 'dist/npm');
const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8')) as { version: string };
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const { metafile } = await build({
  metafile: true,
  absWorkingDir: root,
  entryPoints: {
    index: join(root, 'packages/exporter/src/npm-index.ts'),
    mcp: join(root, 'packages/mcp/src/cli.ts'),
    ...Object.fromEntries(assets.map((a) => ['assets/' + a.meta.id, entry(a.meta)])),
  },
  outdir: out,
  chunkNames: 'chunks/[name]-[hash]',
  bundle: true,
  splitting: true,
  format: 'esm',
  // Only the MCP server uses Node's own modules; the rest runs anywhere.
  platform: 'node',
  target: 'es2022',
  external: ['three', 'three/*'],
  legalComments: 'none',
  define: { POLYSINO_VERSION: JSON.stringify(version) },
});

// The MCP server carries its libraries along; their licenses ask to come too.
const bundled = new Set(Object.keys(metafile.inputs).flatMap((p) => p.match(/^.*node_modules\/(?:@[^/]+\/)?[^/]+(?=\/)/)?.[0] ?? []));
const notices = await Promise.all([...bundled].sort().map(async (dir) => {
  const { name, version: v, license } = JSON.parse(await readFile(join(root, dir, 'package.json'), 'utf8'));
  const file = (await readdir(join(root, dir))).find((f) => /^licen[sc]e/i.test(f));
  return `${name}@${v} (${license})\n\n${file ? (await readFile(join(root, dir, file), 'utf8')).trim() : 'No license file in the package.'}\n`;
}));
await writeFile(join(out, 'THIRD-PARTY-NOTICES.txt'), `mcp.js contains code from these packages.\n\n${notices.join('\n' + '-'.repeat(72) + '\n\n')}`);

// Declarations of the public helpers come from their sources. The geometry
// helpers stay out: they are not exported, and their types need a recent three.
const coreDir = join(root, 'packages/core/src');
const program = ts.createProgram(['types.ts', 'params.ts', 'share.ts', 'merge.ts'].map((f) => join(coreDir, f)), {
  declaration: true, emitDeclarationOnly: true, outDir: join(out, 'types'), rootDir: coreDir, strict: true, skipLibCheck: true, types: [],
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'],
});
if (program.emit().emitSkipped) throw new Error('no declarations written');
for (const name of await readdir(join(out, 'types'))) {
  const file = join(out, 'types', name);
  await writeFile(file, (await readFile(file, 'utf8')).replace(/(from '\.\/[\w-]+)\.ts'/g, "$1.js'"));
}

const type = (d: ParamDef) => d.type === 'choice' ? d.options.map((o) => `'${o}'`).join(' | ')
  : d.type === 'toggle' ? 'boolean' : d.type === 'range' ? 'number' : 'string';
const note = (d: ParamDef) => `${d.label.en}. ${d.describe.en} Default ${JSON.stringify(d.default)}`
  + (d.type === 'range' ? `, from ${d.min} to ${d.max}${d.unit ? ' ' + d.unit : ''}.` : '.');
const declaration = ({ meta, params, presets }: AssetModule) => `import type { Group } from 'three';
import type { AssetMeta, Localized, ParamSchema } from '../types/types.js';

/** Settings of ${meta.name.en}. */
export interface Params {
${Object.entries(params).map(([key, d]) => `  /** ${note(d).replaceAll('*/', '')} */\n  ${key}?: ${type(d)};`).join('\n')}
}
type Preset = ${Object.keys(presets).map((p) => `'${p}'`).join(' | ')};
export declare const meta: AssetMeta;
export declare const params: ParamSchema;
export declare const presets: Readonly<Record<Preset, Params>>;
export declare const presetLabels: Readonly<Record<Preset, Localized>>;
/** ${meta.summary.en.replaceAll('*/', '')} */
export declare function createAsset(params?: Params): Group;
export default createAsset;
`;
await Promise.all(assets.map((a) => writeFile(join(out, 'assets', a.meta.id + '.d.ts'), declaration(a))));
await writeFile(join(out, 'index.d.ts'), `import type { AssetModule, Localized } from './types/types.js';

export type * from './types/types.js';
export { countTriangles, mergeAsset, toZoneMaterials } from './types/merge.js';
export { resolveParams } from './types/params.js';
export { decodeLink, decodeParams, encodeLink, encodeParams, VIEWER_URL } from './types/share.js';
/** Every model in the collection. */
export declare const assets: readonly AssetModule[];
/** Display names of the ids used in \`meta.ethnicGroups\`. */
export declare const ethnicGroups: Readonly<Record<string, Localized>>;
export declare function getAsset(id: string): AssetModule | undefined;
`);

await writeFile(join(out, 'package.json'), JSON.stringify({
  name: 'polysino',
  version,
  description: `${assets.length} parametric low-poly 3D models of objects and buildings of China's ethnic groups, as three.js modules. Includes an MCP server.`,
  keywords: ['three', 'threejs', '3d', 'low-poly', 'procedural', 'parametric', '3d-models', 'glb', 'gamedev', 'cultural-heritage', 'china', 'mcp'],
  homepage: 'https://wk448378469.github.io/Polysino/',
  repository: { type: 'git', url: 'git+https://github.com/wk448378469/Polysino.git' },
  bugs: 'https://github.com/wk448378469/Polysino/issues',
  license: 'MIT',
  type: 'module',
  sideEffects: false,
  exports: {
    '.': { types: './index.d.ts', default: './index.js' },
    './package.json': './package.json',
    './*': { types: './assets/*.d.ts', default: './assets/*.js' },
  },
  bin: { 'polysino-mcp': 'mcp.js' },
  engines: { node: '>=20' },
  peerDependencies: { three: '>=0.160.0' },
}, null, 2) + '\n');
await copyFile(join(root, 'packages/exporter/npm/README.md'), join(out, 'README.md'));
await copyFile(join(root, 'LICENSE'), join(out, 'LICENSE'));
await copyFile(join(root, 'NOTICE.md'), join(out, 'NOTICE.md'));
console.log(`polysino@${version}: ${assets.length} models in ${out}`);
