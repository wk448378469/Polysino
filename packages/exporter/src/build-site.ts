/**
 * Finish the built site: a page and a link-preview picture for every object in
 * English and Chinese, the sitemap, and the files for programs (llms.txt and
 * the standalone modules with their params).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { assets } from '@polysino/assets';
import { drawCards } from './cards.ts';
import { llmsText } from './llms.ts';
import { objectPage, pagePath, sitemap } from './object-pages.ts';
import { root } from './paths.ts';

const site = join(root, 'packages/viewer/dist');
let cards = true;
try {
  await drawCards(join(site, 'cards'));
} catch (error) {
  // Links then show the picture of the whole collection. That should not stop a release of the site.
  cards = false;
  console.warn(`${process.env.GITHUB_ACTIONS ? '::warning::' : ''}No preview pictures of single objects: ${(error as Error).message}`);
}
const template = await readFile(join(site, 'index.html'), 'utf8');
await Promise.all([undefined, ...assets].flatMap((asset) => (['en', 'zh'] as const).map(async (lang) => {
  const folder = join(site, pagePath(asset, lang));
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, 'index.html'), objectPage(template, asset, lang, cards));
})));
await writeFile(join(site, 'sitemap.xml'), sitemap());
await writeFile(join(site, 'llms.txt'), llmsText());
console.log(`${assets.length * 2 + 2} pages${cards ? ` and ${assets.length} preview pictures` : ''} in ${site}`);
process.argv.push('--out', join(site, 'modules'));
await import('./build-mjs.ts');
