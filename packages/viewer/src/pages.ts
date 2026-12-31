import { ethnicGroups } from '@polysino/assets';
import type { AssetModule, Localized } from '@polysino/core';
import { introduction } from './labels.ts';

/** Title of an object's page. It names the people wherever the object's name does not. */
export function pageTitle({ meta }: AssetModule, lang: keyof Localized) {
  const name = meta.name[lang];
  const peoples = meta.ethnicGroups.map(g => ethnicGroups[g]![lang]);
  const named = peoples.some(p => name.includes(p));
  return lang === 'zh' ? `${name}${named ? ' ' : `（${peoples.join('、')}）`}3D 模型 · Polysino`
    : `${name}${named ? '' : ', ' + peoples.join(', ')} · 3D model · Polysino`;
}

/** Short text under the title in search results and link previews. */
export const pageDescription = (asset: AssetModule, lang: keyof Localized) => introduction(asset, lang)
  + (lang === 'zh' ? '可以在线旋转、调整样式，下载 GLB 模型。' : ' Turn it, reshape it and download it as a GLB file.');
