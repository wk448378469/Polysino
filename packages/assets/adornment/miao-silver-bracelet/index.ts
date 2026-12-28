import type { BufferGeometry, Vector3Tuple } from 'three';
import { AssetBuilder, combine, defineParams, loft, quadMesh, resolveParams, rod, triMesh, type AssetMeta, type Localized, type ParamValues } from '@polysino/core';
import { band, section } from '../silverwork.ts';

export const meta: AssetMeta = {
  id: 'miao-silver-bracelet', version: '0.2.0', category: 'adornment', ethnicGroups: ['miao'],
  name: { zh: '苗族银手镯', en: 'Miao silver bracelet' },
  summary: {
    zh: '贵州台江施洞的苗族盛装里，手镯有素面的，也有用细银丝编出的。中国民族博物馆收藏的一对编丝银手镯，宽处的纹路斜斜相接，收细处换成一圈圈缠丝，最后露出一小段光亮的镯身。这里单独展示一只，用起伏的折面表现编丝的走向。另有一种开口的龙头镯，两只龙头张着嘴遥遥相对。',
    en: 'Among the bracelets worn with Miao festive dress in Shidong, Guizhou, some are smooth and others woven from fine silver wire. In a pair at the Chinese Museum of Ethnology, diagonal ridges narrow into coils on either side of a smooth segment. This study shows one bracelet, using faceted relief to suggest the weave. Another form is open, with two dragon heads facing each other across the gap, their mouths wide.',
  },
  tags: ['银饰', '银镯', '手圈', '台江', '施洞', '贵州', '龙头镯', 'dragon', 'bangle', 'silverwork', 'Shidong', 'Guizhou'],
  dimensions: [0.081, 0.014, 0.08], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: .055, min: .05, max: .07, step: .001, unit: 'm', affects: 'geometry',
    label: { zh: '内径', en: 'Inside diameter' },
    describe: { zh: '按镯身最宽处的内径等比缩放，尺寸为展示估值。', en: 'Scale from the opening at the widest part of the band. Dimensions are illustrative.' },
  },
  weave: {
    type: 'choice', default: 'fine', options: ['fine', 'broad', 'plain', 'dragon'], affects: 'geometry',
    label: { zh: '镯式', en: 'Style' },
    optionLabels: {
      fine: { zh: '细编', en: 'Fine weave' }, broad: { zh: '宽编', en: 'Broad weave' }, plain: { zh: '素面', en: 'Smooth' }, dragon: { zh: '龙头', en: 'Dragon heads' },
    },
    describe: { zh: '编纹有疏有密，也可以换成光素的镯面，或两端作龙头的开口镯。', en: 'A fine or broad weave, a smooth band, or an open bracelet ending in dragon heads.' },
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
  dragon: { weave: 'dragon', diameter: .069, silverColor: '#c9c6bd', recessColor: '#96928a' },
} satisfies Record<string, Partial<BraceletParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  fine: { zh: '细编银丝', en: 'Fine weave' }, broad: { zh: '宽纹冷银', en: 'Broad weave' }, plain: { zh: '光素银镯', en: 'Smooth silver' },
  dragon: { zh: '龙头镯', en: 'Dragon heads' },
};

/** An open bracelet of oval section whose ends are two gaping dragon heads, the gap toward the viewer. Millimetres. */
function dragons(b: AssetBuilder) {
  const R = 41, thick = 6.25, high = 9, SIDES = 10, STEPS = 46, D = Math.PI / 180, start = 41 * D;
  const at = (deg: number, r: number, y: number, s = 1): Vector3Tuple => [s * Math.sin(deg * D) * r, y, Math.cos(deg * D) * r];
  const outer = (j: number) => j <= 2 || j >= 8;
  const rows = Array.from({ length: STEPS + 1 }, (_, i) => {
    const a = start + (2 * Math.PI - 2 * start) * i / STEPS;
    return Array.from({ length: SIDES }, (_, j): Vector3Tuple => {
      const phi = 2 * Math.PI * j / SIDES, r = R + (thick + (outer(j) && i % 2 ? .7 : 0)) * Math.cos(phi);
      return [r * Math.sin(a), high * Math.sin(phi), r * Math.cos(a)];
    });
  });
  // Scales cover the back, a corded edge runs inside them and the face against the wrist is smooth.
  const silver: Vector3Tuple[][] = [], dark: Vector3Tuple[][] = [];
  for (let i = 0; i < STEPS; i++) for (let j = 0; j < SIDES; j++) {
    const k = (j + 1) % SIDES, fromHead = Math.min(i, STEPS - 1 - i);
    const scale = (j <= 1 || j >= 8) && fromHead > 3 && (i + j) % 2 === 1;
    const cord = (j === 3 || j === 6) && (fromHead > 13 ? i % 2 === 1 : fromHead > 3 && fromHead % 4 === 0);
    (scale || cord ? dark : silver).push([rows[i]![j]!, rows[i + 1]![j]!, rows[i + 1]![k]!, rows[i]![k]!]);
  }
  b.add('dragon_body', quadMesh(silver), 'polished_silver');
  b.add('dragon_scales', quadMesh(dark), 'recess');
  const first = rows[0]!, last = rows[STEPS]!;
  b.add('mouth_backs', triMesh(Array.from({ length: SIDES - 2 }, (_, i) => [[first[0]!, first[i + 1]!, first[i + 2]!], [last[0]!, last[i + 2]!, last[i + 1]!]]).flat()), 'recess');

  const jaws: BufferGeometry[] = [], eyes: BufferGeometry[] = [], pupils: BufferGeometry[] = [], horns: BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const run = (list: readonly (readonly [number, number, number, number])[]) => loft(list.map(([deg, r, rx, ry]) => ({ at: at(deg, r, 0, s), rx, ry })), { sides: 8, side: [0, 1, 0] });
    jaws.push(run([[45, 43.6, 7.4, 3.2], [37, 44.6, 6.8, 2.9], [28, 45.8, 5, 2.1], [23, 46.4, 4.2, 1.9], [20.5, 46.2, 2.4, 1]]));
    jaws.push(run([[45, 37.9, 7.2, 2.6], [36, 35.4, 5.8, 1.8], [29, 32.6, 3.8, 1.1], [24, 30.2, 1.6, .5]]));
    for (const f of [-1, 1]) {
      const eye = (y0: number, y1: number, r: number) => rod(at(46, 40.3, f * y0, s), at(46, 40.3, f * y1, s), r, 7);
      eyes.push(eye(6, 9.3, 2.5)); pupils.push(eye(6, 9.5, 1.4));
      // A long horn lies back along each side of the neck.
      horns.push(loft([[47, 44, 7.2, .7], [58, 44.8, 7.1, 1.3], [70, 45, 6.9, 1.4], [77, 45, 6.8, .8]].map(([deg, r, y, w]) => ({ at: at(deg!, r!, f * y!, s), rx: w!, ry: w! })), { sides: 5 }));
      horns.push(loft([[50, 37.6, 7.5, .8], [56, 38, 7.7, 1.5], [64, 37.2, 7.3, .5]].map(([deg, r, y, w]) => ({ at: at(deg!, r!, f * y!, s), rx: w!, ry: w! })), { sides: 5 }));
    }
  }
  b.add('jaws', combine(jaws), 'polished_silver', { shade: 1.05 });
  b.add('eye_rims', combine(eyes), 'polished_silver', { shade: 1.12 });
  b.add('eyes', combine(pupils), 'recess', { shade: .5 });
  b.add('horns_and_whiskers', combine(horns), 'polished_silver', { shade: .92 });
}

export function createAsset(input: Partial<BraceletParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('polished_silver', p.silverColor).zone('recess', p.recessColor);
  const row = (a: number, r: number) => section(35, a, r, 10);
  if (p.weave === 'dragon') {
    dragons(b);
  } else if (p.weave === 'plain') {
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
  b.scale(p.diameter / (p.weave === 'dragon' ? 69.5 : 55));
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
