import { assets, ethnicGroups } from '@polysino/assets';
import type { AssetModule, Localized } from '@polysino/core';
import { categories } from './labels.ts';

// A small cross-section first, then the rest of the registry in its original order.
const featured = ['dong-drum-tower', 'ger', 'morin-khuur', 'yi-lacquer-dish', 'jingxi-ball', 'miao-stilt-house', 'mongolian-deel',
  'russian-log-house', 'naxi-star-cape', 'manchu-octagonal-drum', 'medog-rattan-bridge', 'shui-baby-carrier', 'buyei-slab-house', 'gelao-bamboo-ball', 'derung-blanket', 'pumi-goat-lute',
  'jingpo-festival-pillars', 'maonan-flower-hat', 'tao-plank-boat', 'dai-bamboo-house', 'manchu-platform-shoes', 'qiang-watchtower', 'jino-sun-drum', 'tujia-brocade', 'kyrgyz-felt-hat',
  'she-bamboo-hat', 'li-tube-skirt', 'yengisar-pottery-jar', 'miao-silver-bracelet', 'tibetan-wooden-bowl',
  'janggu', 'lele-cart', 'hulusi', 'dong-wind-rain-bridge', 'ordos-headdress', 'tibetan-prayer-wheel',
  'dai-elephant-drum', 'zhuang-bronze-drum', 'miao-silver-collar', 'hani-mushroom-house', 'bai-tie-dye-cloth', 'yi-four-string', 'hezhen-fish-skin-coat', 'uyghur-doppa', 'uyghur-flower-felt', 'uyghur-atlas-silk', 'uyghur-aywan-house', 'kazakh-syrmak-felt', 'xianrenzhu', 'rawap', 'daur-house', 'evenki-cradle', 'hezhen-sled'];
const rank = (asset: AssetModule) => {
  const i = featured.indexOf(asset.meta.id);
  return i < 0 ? featured.length : i;
};
export const collection = [...assets].sort((a, b) => rank(a) - rank(b));
export const shortName = (name: string) => name.split(/\s*[（(]/)[0]!;

const names = (label: Localized) => [label.zh, label.en];
const normalize = (s: string) => s.toLowerCase().replace(/[’'\s-]/g, '');
// Exact names such as "Li" and "She" also occur inside unrelated words.
const people = new Map(Object.entries(ethnicGroups).flatMap(([id, label]) =>
  names(label).map(name => [normalize(name), id] as const)));
people.set('mongolian', 'mongol');
const index = new Map(collection.map(({ meta }) => [meta.id, normalize([
  ...names(meta.name), meta.nativeName, ...meta.tags, meta.id, ...names(categories[meta.category]),
  ...meta.ethnicGroups.flatMap(g => names(ethnicGroups[g]!)),
].join(' '))]));

export function matches(asset: AssetModule, query: string, group: string, category: string) {
  const { meta } = asset;
  return (!group || meta.ethnicGroups.includes(group)) && (!category || meta.category === category)
    && query.trim().split(/\s+/).every(word => {
      const term = normalize(word);
      const groupId = people.get(term);
      return groupId ? meta.ethnicGroups.includes(groupId) : index.get(meta.id)!.includes(term);
    });
}
