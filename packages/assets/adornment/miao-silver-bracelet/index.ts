import type { BufferGeometry } from 'three';
import { AssetBuilder, combine, defineParams, resolveParams, type AssetMeta, type Localized, type ParamValues } from '@polysino/core';
import { band, section } from '../silverwork.ts';

export const meta: AssetMeta = {
  id: 'miao-silver-bracelet', version: '0.1.0', category: 'adornment', ethnicGroups: ['miao'],
  name: { zh: '苗族编丝银手镯', en: 'Miao woven silver bracelet' },
  summary: {
    zh: '贵州台江施洞的苗族盛装里，手镯有素面的，也有用细银丝编出的。中国民族博物馆收藏的一对编丝银手镯，宽处的纹路斜斜相接，收细处换成一圈圈缠丝，最后露出一小段光亮的镯身。这里单独展示一只，用起伏的折面表现编丝的走向。',
    en: 'Among the bracelets worn with Miao festive dress in Shidong, Guizhou, some are smooth and others woven from fine silver wire. In a pair at the Chinese Museum of Ethnology, diagonal ridges narrow into coils on either side of a smooth segment. This study shows one bracelet, using faceted relief to suggest the weave.',
  },
  tags: ['银饰', '银镯', '手圈', '台江', '施洞', '贵州', 'bangle', 'silverwork', 'Shidong', 'Guizhou'],
  dimensions: [.085, .015, .08], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: .055, min: .05, max: .07, step: .001, unit: 'm', affects: 'geometry',
    label: { zh: '内径', en: 'Inside diameter' },
    describe: { zh: '按镯身最宽处的内径等比缩放，尺寸为展示估值。', en: 'Scale from the opening at the widest part of the band. Dimensions are illustrative.' },
  },
  weave: {
    type: 'choice', default: 'fine', options: ['fine', 'broad', 'plain'], affects: 'geometry',
    label: { zh: '镯面', en: 'Surface' },
    optionLabels: {
      fine: { zh: '细编', en: 'Fine weave' }, broad: { zh: '宽编', en: 'Broad weave' }, plain: { zh: '素面', en: 'Smooth' },
    },
    describe: { zh: '调整编纹疏密，或切换到光素镯面比较轮廓。', en: 'Change the spacing of the weave or compare a smooth band.' },
  },
  silverColor: {
    type: 'color', default: '#eae7df', label: { zh: '银面', en: 'Silver' },
    describe: { zh: '编纹凸起与光面银段的色泽。', en: 'The crests of the weave and the polished section.' },
  },
  recessColor: {
    type: 'color', default: '#787575', label: { zh: '凹纹', en: 'Recesses' },
    describe: { zh: '相邻银丝之间的暗色。', en: 'Shadows between adjacent turns of wire.' },
  },
});

export type BraceletParams = ParamValues<typeof params>;
export const presets = {
  fine: {}, broad: { weave: 'broad', silverColor: '#edeff0', recessColor: '#818b95' }, plain: { weave: 'plain' },
} satisfies Record<string, Partial<BraceletParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  fine: { zh: '细编银丝', en: 'Fine weave' }, broad: { zh: '宽纹冷银', en: 'Broad weave' }, plain: { zh: '光素银镯', en: 'Smooth silver' },
};

export function createAsset(input: Partial<BraceletParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('polished_silver', p.silverColor).zone('recess', p.recessColor);
  const row = (a: number, r: number) => section(35, a, r, 10);
  if (p.weave === 'plain') {
    b.add('smooth_band', band(...Array.from({ length: 49 }, (_, i) => row(i * Math.PI / 24, 7.5))), 'polished_silver');
  } else {
    // Both ends of the chevrons flatten into circular binding wire.
    const steps = p.weave === 'fine' ? 64 : 40;
    const rows = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      const relief = Math.min(1, i / 4, (steps - i) / 4);
      const r = 4.8 + 2.7 * Math.sin(t * Math.PI) - (i % 2) * 1.15 * relief;
      return section(35, -2 + t * 4, r, 10, j =>
        relief * (1.25 - Math.abs(j % 5 - 2)) * .065);
    });
    const crests: BufferGeometry[] = [], valleys: BufferGeometry[] = [];
    for (let i = 0; i < steps; i++) (i % 2 ? valleys : crests).push(band(rows[i]!, rows[i + 1]!));
    b.add('woven_crests', combine(crests), 'polished_silver');
    b.add('woven_folds', combine(valleys), 'recess');
    for (const side of [-1, 1]) {
      const wraps = Array.from({ length: 13 }, (_, i) => row(side * (2 + .85 * i / 12),
        i === 12 ? 3 : 4.8 - i * .075 + (i % 2) * .75));
      b.add(side === 1 ? 'right_binding' : 'left_binding', band(...(side === 1 ? wraps : wraps.reverse())), 'polished_silver');
    }
    b.add('smooth_bridge', band(...Array.from({ length: 7 }, (_, i) => row(2.85 + (Math.PI - 2.85) * i / 3, 3))), 'polished_silver');
  }
  b.scale(p.diameter / 55);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
