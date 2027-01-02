import type { AssetCategory, AssetMeta, Localized } from '@polysino/core';
import { ethnicGroups } from './groups.ts';

/** What lists and searches need to know of an object. The viewer holds only this until an object is opened. */
export interface Listing {
  meta: Pick<AssetMeta, 'id' | 'name' | 'nativeName' | 'category' | 'ethnicGroups' | 'tags'>;
}

/** Display names of the categories in `meta.category`. */
export const categories: Readonly<Record<AssetCategory, Localized>> = {
  instruments: { zh: '乐器', en: 'Music' }, architecture: { zh: '建筑', en: 'Architecture' },
  dwellings: { zh: '居所', en: 'Homes' }, vehicles: { zh: '交通', en: 'Transport' },
  vessels: { zh: '饮食器具', en: 'Food and drink' }, ritual: { zh: '礼俗', en: 'Ritual' },
  tools: { zh: '工具', en: 'Tools' }, household: { zh: '生活器具', en: 'Household' },
  adornment: { zh: '饰品', en: 'Adornment' }, games: { zh: '游艺', en: 'Games' },
  clothing: { zh: '服饰', en: 'Clothing' },
};

const names = (label: Localized) => [label.zh, label.en];
const normalize = (s: string) => s.toLowerCase().replace(/[’'\s-]/g, '');
// Exact names such as "Li" and "She" also occur inside unrelated words.
const people = new Map(Object.entries(ethnicGroups).flatMap(([id, label]) =>
  names(label).map(name => [normalize(name), id] as const)));
people.set('mongolian', 'mongol');
const index = new Map<string, string>();
function words({ meta }: Listing) {
  let text = index.get(meta.id);
  if (text === undefined) {
    text = normalize([
      ...names(meta.name), meta.nativeName, ...meta.tags, meta.id, ...names(categories[meta.category]),
      ...meta.ethnicGroups.flatMap(g => names(ethnicGroups[g]!)),
    ].join(' '));
    index.set(meta.id, text);
  }
  return text;
}

/** Whether an asset belongs to a people and a category and contains every word of a query ('' matches all). */
export function matches(asset: Listing, query: string, group: string, category: string) {
  const { meta } = asset;
  return (!group || meta.ethnicGroups.includes(group)) && (!category || meta.category === category)
    && query.trim().split(/\s+/).every(word => {
      const term = normalize(word);
      const groupId = people.get(term);
      return groupId ? meta.ethnicGroups.includes(groupId) : words(asset).includes(term);
    });
}

/** The id of a people given as an id or as its Chinese or English name. */
export const groupId = (name: string) => Object.hasOwn(ethnicGroups, name) ? name : people.get(normalize(name));
