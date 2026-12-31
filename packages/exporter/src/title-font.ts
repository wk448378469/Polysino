/**
 * Renew the bundled Chinese title font, a small cut of Noto Serif SC that holds
 * just the characters of the object names. Needed when a new name brings new
 * characters (a test tells): `pnpm build:font`.
 */
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { assets } from '@polysino/assets';
import { root } from './paths.ts';

const chars = [...new Set(assets.flatMap((a) => [...a.meta.name.zh]))].filter((c) => c > ' ').sort().join('');
const css = await fetch(`https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@600&text=${encodeURIComponent(chars)}`, {
  // The service picks the file format by browser.
  headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36' },
});
const urls = [...(await css.text()).matchAll(/url\((https:[^)]+)\) format\('woff2'\)/g)];
if (urls.length !== 1) throw new Error(`expected one font file, got ${urls.length} (HTTP ${css.status})`);
const font = Buffer.from(await (await fetch(urls[0]![1]!)).arrayBuffer());
if (font.toString('latin1', 0, 4) !== 'wOF2') throw new Error('not a woff2 file');
const fonts = join(root, 'packages/viewer/src/fonts');
await writeFile(join(fonts, 'noto-serif-sc-titles.woff2'), font);
await writeFile(join(fonts, 'noto-serif-sc-titles.txt'), chars + '\n');
console.log(`${chars.length} characters, ${(font.length / 1024).toFixed(0)} KB`);
