import { type Vector3Tuple } from 'three';
import { AssetBuilder, defineParams, lathe, quadMesh, resolveParams, type AssetMeta, type Localized, type ParamValues } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tibetan-wooden-bowl', version: '0.1.0', category: 'vessels', ethnicGroups: ['tibetan'],
  name: { zh: '藏族瘿木碗', en: 'Tibetan burl bowl' },
  summary: {
    zh: '木碗既是藏族日常食器，也有用珍贵树瘤制成的品种。这件模型参考台北故宫博物院的清代札古札雅木碗。碗口向外舒展，碗腹低而圆，底下藏着浅浅的凹足。转到上方，可以看见模拟核桃树瘤纹理的深浅木色。另有镶银边的做法，可在样式中对照。',
    en: 'Wooden bowls are part of Tibetan daily life. Some special examples use the richly figured burl of a walnut tree. This study follows the proportions of a Qing Tsaku-tsaya bowl in the National Palace Museum, Taipei. Look across the shallow well to see the flared lip, or turn it over to see the recessed foot. A silver edge is an optional variation.',
  },
  tags: ['西藏', '木碗', '札古札雅', '树瘤', '核桃木', '茶碗', 'walnut', 'wooden bowl', 'tsaku-tsaya', 'tea'],
  dimensions: [.144, .043, .144], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: .144, min: .12, max: .18, step: .001, unit: 'm', affects: 'geometry',
    label: { zh: '口径', en: 'Rim diameter' },
    describe: { zh: '默认口径 14.4 厘米，随口径等比缩放碗高和足径。', en: 'Scale the bowl and its foot from the recorded 14.4 cm rim diameter.' },
  },
  silverRim: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '镶银边', en: 'Silver edging' },
    describe: { zh: '用薄银边包过碗口，内外各折下一小段。', en: 'Fold a thin silver strip over both faces of the lip.' },
  },
  grain: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '瘿木纹理', en: 'Burl figure' },
    describe: { zh: '显示简化的木纹色带，关闭后可观察碗腹曲线。', en: 'Show stylised grain bands or hide them to study the profile.' },
  },
  woodColor: {
    type: 'color', default: '#95512f', label: { zh: '木色', en: 'Wood' },
    describe: { zh: '碗身与浅圈足的木色。', en: 'Wood of the body and foot.' },
  },
  grainColor: {
    type: 'color', default: '#693620', label: { zh: '深纹', en: 'Dark grain' },
    describe: { zh: '碗腹和碗心的深色木纹。', en: 'Dark figuring inside and outside the bowl.' },
  },
  silverColor: {
    type: 'color', default: '#e7e2d9', label: { zh: '银色', en: 'Silver' },
    describe: { zh: '包住口沿的薄银片颜色。', en: 'The silver along the optional edging.' },
  },
});

export type WoodenBowlParams = ParamValues<typeof params>;
export const presets = {
  walnut: {}, edged: { silverRim: true, woodColor: '#85402a', grainColor: '#5b2c20' }, plain: { grain: false },
} satisfies Record<string, Partial<WoodenBowlParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  walnut: { zh: '瘿木本色', en: 'Walnut burl' }, edged: { zh: '镶银碗口', en: 'Silver edge' }, plain: { zh: '素木轮廓', en: 'Plain profile' },
};

const sides = 28;

// Vary the position of each grain line along the curved profile. The
// endpoints stay circular and adjacent colour bands share actual vertices.
function figuredWood(b: AssetBuilder, inside: boolean, grain: boolean) {
  const name = inside ? 'inner' : 'outer';
  const rows = [0, .12, .17, .32, .34, .55, .63, .73, .76, .94, 1].map(t =>
    Array.from({ length: sides }, (_, i): Vector3Tuple => {
      const a = i * Math.PI * 2 / sides;
      const figure = .52 * Math.sin(3 * a + t * 4) + .24 * Math.sin(7 * a - t * 5) + .18 * Math.cos(2 * a + t * 8);
      const u = t + (grain ? .43 * t * (1 - t) * figure : 0);
      const r = inside ? 66 - 59 * u : 48 + 20 * (1 - (1 - u) ** 3);
      const y = inside ? 9 + 28 * (1 - u) ** 4 : 6 + 31 * u;
      return [r * Math.sin(a), y, r * Math.cos(a)];
    }));
  const field: Vector3Tuple[][] = [], streaks: Vector3Tuple[][] = [];
  for (let i = 1; i < rows.length; i++) {
    const lower = rows[i - 1]!, upper = rows[i]!;
    const out = grain && [2, 4, 6, 8].includes(i) ? streaks : field;
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides;
      out.push([lower[j]!, lower[k]!, upper[k]!, upper[j]!]);
    }
  }
  b.add(name + '_wood', quadMesh(field), 'wood');
  if (streaks.length) b.add(name + '_grain', quadMesh(streaks), 'grain');
}

export function createAsset(input: Partial<WoodenBowlParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('grain', p.grainColor).zone('polished_silver', p.silverColor);
  b.add('recessed_base', lathe([[0, 5], [30, 4], [44, 2], [46, 0]], sides), 'wood', { shade: .78 });
  b.add('foot_ring', lathe([[46, 0], [51, 0], [51, 2], [48, 6]], sides), 'wood');
  figuredWood(b, false, p.grain);
  const edge = p.silverRim ? 'polished_silver' : 'wood';
  b.add(p.silverRim ? 'silver_rim' : 'wood_rim', lathe(p.silverRim
    ? [[68, 37], [68.6, 37], [72, 42], [72, 43], [69, 43], [65.5, 37], [66, 37]]
    : [[68, 37], [72, 42], [72, 43], [70, 43], [66, 37]], sides), edge);
  figuredWood(b, true, p.grain);
  b.add('well', lathe([[7, 9], [0, 9]], sides), 'wood');
  b.scale(p.diameter / 144);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
