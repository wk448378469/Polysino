/**
 * Finish the built site: a page and a link-preview picture for every object in
 * English and Chinese, the sitemap, and the files for programs (llms.txt and
 * the standalone modules with their params).
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Manifest } from 'vite';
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

// The code of each object has to stay in a file of its own, or every visitor downloads all of them.
const manifest = JSON.parse(await readFile(join(site, '.vite/manifest.json'), 'utf8')) as Manifest;
const source = (meta: typeof assets[number]['meta']) => `../assets/${meta.category}/${meta.id}/index.ts`;
const chunks = new Map(assets.map(({ meta }) => {
  const chunk = manifest[source(meta)];
  if (!chunk?.isDynamicEntry) throw new Error(`the viewer no longer loads ${meta.id} on demand`);
  return [meta.id, chunk.file];
}));
const startup = new Set<string>();
const visit = (key: string) => {
  if (startup.has(key)) return;
  startup.add(key);
  manifest[key]!.imports?.forEach(visit);
};
visit('index.html');
const eager = assets.filter(({ meta }) => startup.has(source(meta)));
if (eager.length) throw new Error(`the viewer loads these objects at startup: ${eager.map((a) => a.meta.id).join(', ')}`);
await rm(join(site, '.vite'), { recursive: true });

const template = await readFile(join(site, 'index.html'), 'utf8');
await Promise.all([undefined, ...assets].flatMap((asset) => (['en', 'zh'] as const).map(async (lang) => {
  const folder = join(site, pagePath(asset, lang));
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, 'index.html'), objectPage(template, asset, lang, cards, chunks));
})));
await writeFile(join(site, 'sitemap.xml'), sitemap());
await writeFile(join(site, 'llms.txt'), llmsText());
console.log(`${assets.length * 2 + 2} pages${cards ? ` and ${assets.length} preview pictures` : ''} in ${site}`);
process.argv.push('--out', join(site, 'modules'));
await import('./build-mjs.ts');
