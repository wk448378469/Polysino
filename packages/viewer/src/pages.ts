import { ethnicGroups } from '@polysino/assets/groups.ts';
import type { Listing } from '@polysino/assets/search.ts';
import type { Localized } from '@polysino/core';

/** Title of an object's page. It names the people wherever the object's name does not. */
export function pageTitle({ meta }: Listing, lang: keyof Localized) {
  const name = meta.name[lang];
  const peoples = meta.ethnicGroups.map(g => ethnicGroups[g]![lang]);
  const named = peoples.some(p => name.includes(p));
  return lang === 'zh' ? `${name}${named ? ' ' : `（${peoples.join('、')}）`}3D 模型 · Polysino`
    : `${name}${named ? '' : ', ' + peoples.join(', ')} · 3D model · Polysino`;
}
