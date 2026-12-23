import { type Vector3Tuple } from 'three';
import { AssetBuilder, defineParams, lathe, quadMesh, resolveParams, type AssetMeta, type Localized, type ParamValues, type Point2 } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tibetan-wooden-bowl', version: '0.2.0', category: 'vessels', ethnicGroups: ['tibetan'],
  name: { zh: '藏族瘿木碗', en: 'Tibetan burl bowl' },
  summary: {
    zh: '木碗既是藏族日常食器，也有用珍贵树瘤制成的品种。这件模型参考台北故宫博物院的清代札古札雅木碗。碗口向外舒展，碗腹低而圆，底下藏着浅浅的凹足。转到上方，能看见树瘤细密的纹理。讲究的人家还会给碗包银，有的只包碗沿，有的连里子和碗足一起包，碗心再嵌一枚鎏金小钮。',
    en: 'Wooden bowls are part of Tibetan daily life. Some special examples use the richly figured burl of a walnut tree. This study follows the proportions of a Qing Tsaku-tsaya bowl in the National Palace Museum, Taipei. Look across the shallow well to see the flared lip, or turn it over to see the recessed foot. Better-off owners had their bowls dressed in silver: a strip along the lip, or a full lining and foot ring with a small gilt boss in the well.',
  },
  tags: ['西藏', '木碗', '札古札雅', '树瘤', '核桃木', '茶碗', 'walnut', 'wooden bowl', 'tsaku-tsaya', 'tea'],
  dimensions: [0.144, 0.043, 0.144], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: .144, min: .12, max: .18, step: .001, unit: 'm', affects: 'geometry',
    label: { zh: '口径', en: 'Rim diameter' },
    describe: { zh: '默认口径 14.4 厘米，随口径等比缩放碗高和足径。', en: 'Scale the bowl and its foot from the recorded 14.4 cm rim diameter.' },
  },
  silver: {
    type: 'choice', default: 'none', options: ['none', 'rim', 'lined'], affects: 'geometry',
    optionLabels: { none: { zh: '不包银', en: 'None' }, rim: { zh: '镶银边', en: 'Silver edging' }, lined: { zh: '包银里和银足', en: 'Silver lining and foot' } },
    label: { zh: '包银', en: 'Silver' },
    describe: { zh: '包银里的是一种更深的茶碗，口径 14 厘米时高 5.5 厘米。', en: 'The lined bowl is a deeper tea bowl, 5.5 cm high at 14 cm across.' },
  },
  grain: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '瘿木纹理', en: 'Burl figure' },
    describe: { zh: '显示简化的木纹色带，关闭后可观察碗腹曲线。', en: 'Show stylised grain bands or hide them to study the profile.' },
  },
  woodColor: {
    type: 'color', default: '#b98350', label: { zh: '木色', en: 'Wood' },
    describe: { zh: '碗身与浅圈足的木色。', en: 'Wood of the body and foot.' },
  },
  grainColor: {
    type: 'color', default: '#9a6539', label: { zh: '深纹', en: 'Dark grain' },
    describe: { zh: '树瘤的细纹，比木色略深。', en: 'Fine burl figure, a little darker than the wood.' },
  },
  silverColor: {
    type: 'color', default: '#c6c8c9', label: { zh: '银色', en: 'Silver' },
    describe: { zh: '碗沿、碗里和碗足的银皮颜色。', en: 'Silver of the edging, lining and foot.' },
  },
});

export type WoodenBowlParams = ParamValues<typeof params>;
export const presets = {
  walnut: {}, edged: { silver: 'rim', woodColor: '#9a5a36', grainColor: '#7b4327' }, lined: { silver: 'lined', diameter: .14, woodColor: '#a85a30', grainColor: '#7d3d20' }, plain: { grain: false },
} satisfies Record<string, Partial<WoodenBowlParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  walnut: { zh: '瘿木本色', en: 'Walnut burl' }, edged: { zh: '镶银碗口', en: 'Silver edge' }, lined: { zh: '银里茶碗', en: 'Silver-lined tea bowl' }, plain: { zh: '素木轮廓', en: 'Plain profile' },
};

const sides = 28;
type Zone = 'wood' | 'polished_silver';

// Fine grain lines wander along the curved profile. The endpoints stay
// circular and neighbouring bands share actual vertices.
function wall(b: AssetBuilder, inside: boolean, grain: boolean, foot: number, rise: number, zone: Zone) {
  const rows = (grain && inside ? [0, .16, .178, .36, .38, .56, .58, .78, .797, 1] : grain ? [0, .1, .115, .22, .235, .36, .38, .5, .515, .66, .68, .82, .835, 1] : [0, .12, .26, .42, .6, .8, 1]).map(t =>
    Array.from({ length: sides }, (_, i): Vector3Tuple => {
      const a = i * Math.PI * 2 / sides;
      const figure = .52 * Math.sin(3 * a + t * 4) + .24 * Math.sin(7 * a - t * 5) + .18 * Math.cos(2 * a + t * 8);
      const u = t + (grain ? .43 * t * (1 - t) * figure : 0);
      const r = inside ? 66 - 59 * u : foot + (68 - foot) * (1 - (1 - u) ** 3);
      const y = inside ? 9 + 28 * (1 - u) ** 4 : 6 + 31 * u;
      return [r * Math.sin(a), y * rise, r * Math.cos(a)];
    }));
  const field: Vector3Tuple[][] = [], streaks: Vector3Tuple[][] = [];
  for (let i = 1; i < rows.length; i++) {
    const lower = rows[i - 1]!, upper = rows[i]!;
    const out = grain && i % 2 === 0 ? streaks : field;
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides;
      out.push([lower[j]!, lower[k]!, upper[k]!, upper[j]!]);
    }
  }
  const name = inside ? 'inner' : 'outer';
  b.add(zone === 'wood' ? name + '_wood' : 'silver_lining', quadMesh(field), zone);
  if (streaks.length) b.add(name + '_grain', quadMesh(streaks), 'grain');
}

export function createAsset(input: Partial<WoodenBowlParams> = {}) {
  const p = resolveParams(params, input), lined = p.silver === 'lined', lining: Zone = lined ? 'polished_silver' : 'wood';
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('grain', p.grainColor).zone('polished_silver', p.silverColor).zone('gilt', '#cf9f3f');
  // The tea bowl stands on a narrower foot.
  const foot = lined ? 40 : 48, k = foot / 48;
  const rise = lined ? (55 / 140) / (43 / 144) : 1;
  const spin = (q: Point2[], n = sides) => lathe(q.map(([r, y]): Point2 => [r, y * rise]), n);
  b.add('recessed_base', spin([[0, 5], [30 * k, 4], [44 * k, 2], [46 * k, 0]]), 'wood', { shade: .78 });
  b.add('foot_ring', spin([[46 * k, 0], [51 * k, 0], [51 * k, 2], [foot, 6]]), lining);
  wall(b, false, p.grain, foot, rise, 'wood');
  const silver = p.silver !== 'none';
  b.add(silver ? 'silver_rim' : 'wood_rim', spin(silver
    ? [[68, 37], [68.6, 37], [72, 42], [72, 43], [69, 43], [65.5, 37], [66, 37]]
    : [[68, 37], [72, 42], [72, 43], [70, 43], [66, 37]]), silver ? 'polished_silver' : 'wood');
  wall(b, true, p.grain && !lined, foot, rise, lining);
  b.add('well', spin([[7, 9], [0, 9]]), lining);
  if (lined) b.add('gilt_boss', spin([[0, 8.7], [11, 8.7], [11, 9.6], [9.6, 10.3], [8.4, 9.8], [6.6, 10.9], [5.2, 10.5], [3, 11.7], [0, 12]], 16), 'gilt');
  b.scale(p.diameter / 144);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
