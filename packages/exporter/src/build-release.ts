/**
 * Pack the files attached to a GitHub release into dist/release:
 *
 *   polysino-<version>-glb.zip                every model and preset, vertex colors
 *   polysino-<version>-glb-unity-unreal.zip   the same with one named material per color zone
 *
 * Run by .github/workflows/release.yml. Needs the `zip` command.
 */
import { execFile } from 'node:child_process';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { assets, ethnicGroups } from '@polysino/assets';
import { root } from './paths.ts';

const run = promisify(execFile);
const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8')) as { version: string };
const out = join(root, 'dist/release');
await rm(out, { recursive: true, force: true });

const cell = (s: string) => `"${s.replaceAll('"', '""')}"`;
const list = ['file,name_en,name_zh,peoples_en,peoples_zh,category,sacred,etiquette_en,etiquette_zh', ...assets.map(({ meta }) => [
  meta.id, meta.name.en, meta.name.zh, meta.ethnicGroups.map((g) => ethnicGroups[g]!.en).join('; '), meta.ethnicGroups.map((g) => ethnicGroups[g]!.zh).join('；'),
  meta.category, meta.sacred ? 'yes' : '', meta.etiquette?.en ?? '', meta.etiquette?.zh ?? '',
].map(cell).join(','))].join('\n');

await Promise.all([
  { name: `polysino-${version}-glb`, flags: [], note: 'One vertex-color material per model, for three.js and other programs that show vertex colors. If a model looks plain white, use the unity-unreal archive.' },
  { name: `polysino-${version}-glb-unity-unreal`, flags: ['--zones'], note: 'One named material per color, for Unity, Unreal and other programs that ignore vertex colors.' },
].map(async ({ name, flags, note }) => {
  const dir = join(out, name);
  await mkdir(dir, { recursive: true });
  await run(process.execPath, ['--import', 'tsx', 'packages/exporter/src/export-glb.ts', '--quiet', '--out', join(dir, 'models'), ...flags], { cwd: root });
  await copyFile(join(root, 'NOTICE.md'), join(dir, 'NOTICE.md'));
  // Spreadsheet programs need the byte order mark to read Chinese correctly.
  await writeFile(join(dir, 'models.csv'), '\ufeff' + list + '\n');
  await writeFile(join(dir, 'README.txt'), `Polysino ${version}
${assets.length} low-poly models of objects and buildings of China's ethnic groups.
https://github.com/wk448378469/Polysino

${note}
models/<id>.glb is the default form, models/<id>-<preset>.glb the other forms.
models.csv lists names, peoples and etiquette in English and Chinese.
Units are meters, Y is up, the origin is at the bottom center, the front faces +Z.

License: CC BY 4.0. Credit "Polysino" with a link (see NOTICE.md).
Models marked sacred in models.csv: please never make them destructible, loot, or a joke.
`);
  await run('zip', ['-qr9', `${name}.zip`, name], { cwd: out });
  await rm(dir, { recursive: true });
  console.log(join(out, name + '.zip'));
}));
