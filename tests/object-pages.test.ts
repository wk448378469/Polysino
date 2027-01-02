import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { VIEWER_URL } from '@polysino/core';
import { assets, getAsset } from '@polysino/assets';
import { escapeHtml, objectPage, sitemap } from '../packages/exporter/src/object-pages.ts';

const read = (file: string) => readFileSync(new URL('../packages/viewer/' + file, import.meta.url), 'utf8');
const template = read('index.html');
const all = [undefined, ...assets].flatMap(asset => (['en', 'zh'] as const).map(lang => ({ asset, lang, html: objectPage(template, asset, lang, true) })));
const pick = (html: string, pattern: RegExp) => html.match(pattern)![1]!;

describe('pages of single objects', () => {
  it('gives every page its own title, description and address', () => {
    for (const pattern of [/<title>([^<]+)</, /<meta name="description" content="([^"]+)"/, /<link rel="canonical" href="([^"]+)"/]) {
      expect(new Set(all.map(p => pick(p.html, pattern))).size, String(pattern)).toBe(all.length);
    }
  });

  it('shows the picture of the object, or the general one if it could not be drawn', () => {
    const ger = getAsset('ger')!;
    expect(pick(objectPage(template, ger, 'en', true), /og:image" content="([^"]+)/)).toBe(VIEWER_URL + 'cards/ger.jpg');
    expect(pick(objectPage(template, ger, 'en', false), /og:image" content="([^"]+)/)).toBe(VIEWER_URL + 'og.jpg');
    expect(pick(objectPage(template, undefined, 'zh', true), /og:image" content="([^"]+)/)).toBe(VIEWER_URL + 'og.jpg');
  });

  it('holds the text of the object in the language of the page, before any script runs', () => {
    for (const { asset, lang, html } of all) {
      expect(html).toContain(`<html lang="${lang}">`);
      expect(html).not.toMatch(/data-i18n="\w+"><\//);
      if (!asset) continue;
      expect(html).toContain(escapeHtml(asset.meta.summary[lang]) + '</p>');
      if (asset.meta.etiquette) expect(html).toContain(escapeHtml(asset.meta.etiquette[lang]) + '</p>');
    }
  });

  it('fetches the code of the object it shows right away', () => {
    const chunks = new Map(assets.map(a => [a.meta.id, `assets/${a.meta.id}.js`]));
    const preload = (id: string | undefined, lang: 'en' | 'zh') => pick(objectPage(template, id ? getAsset(id) : undefined, lang, true, chunks), /<link rel="modulepreload" crossorigin href="([^"]+)"/);
    expect([preload(undefined, 'en'), preload('ger', 'en'), preload('ger', 'zh')]).toEqual(['./assets/dong-drum-tower.js', '../assets/ger.js', '../../assets/ger.js']);
  });

  it('points to files from the depth of the page', () => {
    const icon = (id: string | undefined, lang: 'en' | 'zh') => pick(objectPage(template, id ? getAsset(id) : undefined, lang, true), /<link rel="icon" href="([^"]+)src\/mark.svg/);
    expect([icon(undefined, 'en'), icon(undefined, 'zh'), icon('ger', 'en'), icon('ger', 'zh')]).toEqual(['./', '../', '../', '../../']);
  });

  it('lists every page and its other language in the sitemap', () => {
    const map = sitemap();
    expect([...map.matchAll(/<loc>([^<]+)/g)].map(m => m[1])).toEqual(all.map(p => pick(p.html, /<link rel="canonical" href="([^"]+)"/)));
    expect(map.match(/<xhtml:link /g)).toHaveLength(all.length * 2);
  });

  it('has every character of the Chinese names in the bundled title font', () => {
    const font = new Set(read('src/fonts/noto-serif-sc-titles.txt'));
    const missing = assets.flatMap(a => [...a.meta.name.zh]).filter(c => c > ' ' && !font.has(c));
    expect(missing, 'run pnpm build:font').toEqual([]);
  });
});
