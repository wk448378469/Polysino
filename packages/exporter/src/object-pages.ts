import { encodeLink, VIEWER_URL, type AssetModule, type Localized } from '@polysino/core';
import { assets, ethnicGroups } from '@polysino/assets';
import { categories } from '@polysino/assets/search.ts';
import { arrange, shortName } from '../../viewer/src/catalog.ts';
import { introduction } from '../../viewer/src/labels.ts';
import { pageTitle } from '../../viewer/src/pages.ts';
import { UI } from '../../viewer/src/ui.ts';

type Lang = keyof Localized;
const LANGS: readonly Lang[] = ['en', 'zh'];
const HOME: Record<Lang, { title: string; description: string }> = {
  en: {
    title: `Polysino: objects of ${Object.keys(ethnicGroups).length} ethnic groups of China, built as code`,
    description: 'Turn, reshape and download low-poly 3D models of instruments, homes, clothing and crafts from China’s many ethnic groups. Open source.',
  },
  zh: {
    title: 'Polysino · 中国各民族器物的低多边形 3D 模型',
    description: `在线旋转、调整和下载 ${assets.length} 件低多边形 3D 模型：中国 ${Object.keys(ethnicGroups).length} 个民族的乐器、民居、服饰和器具。开源，附文化说明。`,
  },
};

/** Short text under the title in search results and link previews. */
const pageDescription = (asset: AssetModule, lang: keyof Localized) => introduction(asset, lang)
  + (lang === 'zh' ? '可以在线旋转、调整样式，下载 GLB 模型。' : ' Turn it, reshape it and download it as a GLB file.');

export const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** Folder of a page below the site's root: `''`, `zh/`, `ger/` or `zh/ger/`. */
export const pagePath = (asset: AssetModule | undefined, lang: Lang) =>
  asset ? encodeLink(asset.meta.id, asset.params, {}, lang) : lang === 'zh' ? 'zh/' : '';

/** Replace exactly one place in the page, so that a changed template cannot go unnoticed. */
function put(html: string, pattern: RegExp, text: string) {
  if ([...html.matchAll(new RegExp(pattern, 'g'))].length !== 1) throw new Error(`the page template needs exactly one ${pattern}`);
  return html.replace(pattern, (_all, before: string, after: string) => before + text + after);
}

/**
 * The built viewer as the page of one object (or the home page) in one
 * language. Its title, description and preview picture are the object's own,
 * and its text is in place before the script runs. `chunks` names the built file
 * of each object, so that the browser fetches the one it shows without waiting for the script.
 */
export function objectPage(template: string, asset: AssetModule | undefined, lang: Lang, card: boolean, chunks?: ReadonlyMap<string, string>): string {
  const shown = asset ?? arrange(assets)[0]!;
  const { meta } = shown;
  const other = lang === 'zh' ? 'en' : 'zh';
  const { title, description } = asset ? { title: pageTitle(asset, lang), description: pageDescription(asset, lang) } : HOME[lang];
  const path = pagePath(asset, lang);
  const url = VIEWER_URL + path;

  let html = put(template, /(<html lang=")[^"]*(")/, lang);
  html = put(html, /(<title>)[^<]*(<\/title>)/, escapeHtml(title));
  for (const [key, value] of [['name="description"', description], ['property="og:title"', title], ['property="og:description"', description], ['property="og:url"', url]] as const) {
    html = put(html, new RegExp(`(<meta ${key} content=")[^"]*(")`), escapeHtml(value));
  }
  if (asset && card) {
    for (const [key, value] of [['og:image', `${VIEWER_URL}cards/${meta.id}.jpg`], ['og:image:width', '1200'], ['og:image:height', '630'], ['og:image:alt', meta.name[lang]]] as const) {
      html = put(html, new RegExp(`(<meta property="${key}" content=")[^"]*(")`), escapeHtml(value));
    }
  }
  const alternates = [...LANGS.map((l) => [l === 'zh' ? 'zh-Hans' : l, l] as const), ['x-default', 'en'] as const]
    .map(([code, l]) => `\n    <link rel="alternate" hreflang="${code}" href="${VIEWER_URL + pagePath(asset, l)}" />`).join('');
  html = put(html, /(<link rel="canonical" href=")[^"]*(" \/>)/, url).replace(/<link rel="canonical"[^>]*>/, (link) => link + alternates);

  if (chunks) html = put(html, /()(<\/head>)/, `  <link rel="modulepreload" crossorigin href="./${chunks.get(meta.id)!}" />\n  `);

  // The caption and the story, as main.ts writes them.
  const name = shortName(meta.name[lang]);
  const text = (id: string, value: string) => { html = put(html, new RegExp(`(<[a-z0-9]+ id="${id}"[^>]*>)(</)`), escapeHtml(value)); };
  text('people', meta.ethnicGroups.map((g) => ethnicGroups[g]![lang]).join(lang === 'zh' ? '、' : ', '));
  text('category', categories[meta.category][lang]);
  text('translation', meta.name[other]);
  html = put(html, /(<p id="translation")(>)/, ` lang="${other}"`);
  text('intro', introduction(shown, lang));
  text('story-title', meta.name[lang]);
  text('summary', meta.summary[lang]);
  text('etiquette', meta.etiquette?.[lang] ?? '');
  html = put(html, /(<h1)(><\/h1>)/, `${name.length > (lang === 'zh' ? 5 : 15) ? ' class="long"' : ''} style="--title-chars: ${name.length}"`);
  html = put(html, /(<h1[^>]*>)(<\/h1>)/, escapeHtml(name));
  html = html.replace(/(data-i18n="(\w+)">)(<\/)/g, (_all, open: string, key: string, close: string) => open + escapeHtml(UI[key]![lang]) + close);

  // Files are named from the root of the site.
  return html.replace(/(src|href)="\.\//g, `$1="${'../'.repeat(path.split('/').length - 1) || './'}`);
}

/** Every page with its other language, for search engines. */
export function sitemap(): string {
  const entries = [undefined, ...assets].flatMap((asset) => LANGS.map((lang) => `  <url>
    <loc>${VIEWER_URL + pagePath(asset, lang)}</loc>
${LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l === 'zh' ? 'zh-Hans' : l}" href="${VIEWER_URL + pagePath(asset, l)}" />`).join('\n')}
  </url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
}
