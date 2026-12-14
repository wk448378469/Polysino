/**
 * Copper milk-tea pot (铜奶茶壶): the tall lidded jug used to serve milk tea,
 * or the round kettle with a bail handle.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the spout points +Z.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder,
  defineParams,
  lathe,
  lerp,
  loft,
  resolveParams,
  ring,
  type AssetMeta,
  type Localized,
  type LoftSection,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'milk-tea-pot',
  version: '0.1.0',
  category: 'vessels',
  ethnicGroups: ['mongol'],
  name: { zh: '铜奶茶壶', en: 'Copper milk-tea pot' },
  nativeName: 'ᠳᠣᠮᠪᠣ',
  summary: {
    zh: '盛放和斟倒奶茶的铜壶：高身带箍的东布壶（有带嘴和无嘴两类），或矮圆身的提梁壶（蒙古语里是另一种器物）。',
    en: 'Copper vessels for serving milk tea: the tall banded jug (with or without a spout), or the low round kettle with a bail handle, which is a separate vessel type.',
  },
  tags: ['vessel', 'copper', 'tea', 'milk-tea', 'hospitality', 'household'],
  dimensions: [0.2, 0.36, 0.3],
  triangleBudget: 2000,
  etiquette: {
    zh: '待客时先敬奶茶：主人用双手或右手（左手托右肘）递上；客人也用双手或右手接。',
    en: 'Guests are first offered milk tea, handed over with both hands or the right hand (left hand supporting the right elbow), and received the same way.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  shape: {
    type: 'choice',
    default: 'dombo',
    options: ['dombo', 'kettle'],
    optionLabels: {
      dombo: { zh: '东布壶（高身）', en: 'Tall jug' },
      kettle: { zh: '提梁壶（矮圆身）', en: 'Round kettle' },
    },
    affects: 'geometry',
    label: { zh: '壶形', en: 'Shape' },
    describe: {
      zh: '东布壶高身、近直筒或略收分，侧把带盖；提梁壶矮圆身，顶上有提梁。两者在蒙古语里是不同的器物。',
      en: 'The tall jug is cylindrical or slightly tapered with a side handle and lid; the round kettle is low with a bail handle on top. Mongolian names them as different vessels.',
    },
  },
  size: {
    type: 'range',
    default: 1,
    min: 0.75,
    max: 1.3,
    step: 0.05,
    affects: 'geometry',
    label: { zh: '大小', en: 'Size' },
    describe: { zh: '整体缩放，1 约为家用尺寸（东布壶高约 36 厘米）。', en: 'Overall scale; 1 is household size (the tall jug is about 36 cm).' },
  },
  bands: {
    type: 'range',
    default: 3,
    min: 0,
    max: 4,
    step: 1,
    affects: 'geometry',
    label: { zh: '饰带数', en: 'Bands' },
    describe: { zh: '箍在壶身上的金属饰带条数。', en: 'Number of metal bands around the body.' },
  },
  spout: {
    type: 'choice',
    default: 'curved',
    options: ['curved', 'straight', 'none'],
    optionLabels: {
      curved: { zh: '弯嘴', en: 'Curved' },
      straight: { zh: '直嘴', en: 'Straight' },
      none: { zh: '无嘴', en: 'No spout' },
    },
    affects: 'geometry',
    label: { zh: '壶嘴', en: 'Spout' },
    describe: {
      zh: '带嘴的东布壶多见于喀尔喀和内蒙古；卫拉特、布里亚特一带的传统东布壶多无嘴，直接从壶口倒。',
      en: 'Spouted jugs are common in Khalkha and Inner Mongolia; traditional Oirat and Buryat jugs are often spoutless and poured from the mouth.',
    },
  },
  bodyColor: {
    type: 'color',
    default: '#b8733a',
    label: { zh: '壶身颜色', en: 'Body' },
    describe: { zh: '铜壶本体的颜色。', en: 'Color of the copper body.' },
  },
  bandColor: {
    type: 'color',
    default: '#d9c27a',
    label: { zh: '饰带颜色', en: 'Bands' },
    describe: { zh: '饰带、壶盖钮等装饰件的颜色（黄铜或银）。', en: 'Color of the bands, lid knob and fittings (brass or silver).' },
  },
});

export type MilkTeaPotParams = ParamValues<typeof params>;

export const presets = {
  copper: {},
  brass: { bodyColor: '#c9a24a', bandColor: '#e6dcc0' },
  silverBands: { bandColor: '#cfd2d6' },
  patina: { bodyColor: '#7a4a2c', bandColor: '#b89a5a' },
} satisfies Record<string, Partial<MilkTeaPotParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  copper: { zh: '红铜', en: 'Copper' },
  brass: { zh: '黄铜', en: 'Brass' },
  silverBands: { zh: '银饰带', en: 'Silver bands' },
  patina: { zh: '旧铜', en: 'Patina' },
};

export function createAsset(input: Partial<MilkTeaPotParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('copper', p.bodyColor).zone('fitting', p.bandColor).zone('shadow', '#2a1a10');
  const S = 14;
  const nBands = Math.round(p.bands);
  const spout = (sections: LoftSection[]) => {
    if (p.spout !== 'none') b.add('spout', loft(sections, { sides: 6 }), 'copper', { shade: 0.95 });
  };

  if (p.shape === 'dombo') {
    const H = 0.36;
    const top = H * 0.82;
    const rAt = (y: number) => lerp(0.074, 0.066, (y - 0.02) / (top - 0.02));
    const body: Point2[] = [
      [0.001, 0], [0.08, 0], [0.081, 0.012], [0.074, 0.02], [0.066, top],
      [0.072, top + 0.004], [0.072, H * 0.86],
    ];
    b.add('body', lathe(body, S), 'copper');
    b.add('mouth', ring(0.058, 0.073, H * 0.86 - 0.001, H * 0.865, S), 'shadow');
    b.add('lid', lathe([[0.074, H * 0.86], [0.06, H * 0.9], [0.03, H * 0.945], [0.001, H * 0.955]], S), 'copper', { shade: 1.05 });
    b.add('lid_knob', lathe([[0.001, H * 0.95], [0.016, H * 0.955], [0.012, H * 0.985], [0.001, H]], 8), 'fitting');
    b.add('foot_band', ring(0.079, 0.084, 0.002, 0.014, S), 'fitting');
    b.add('rim_band', ring(0.072, 0.077, H * 0.835, H * 0.858, S), 'fitting');
    for (let i = 0; i < nBands; i++) {
      const y = lerp(0.07, top - 0.04, nBands === 1 ? 0.5 : i / (nBands - 1));
      const r = rAt(y);
      b.add(`band_${i}`, ring(r - 0.001, r + 0.005, y - 0.007, y + 0.007, S), 'fitting');
    }
    // Spout from the lower front, handle on the back
    const r0 = rAt(H * 0.28);
    spout(
      p.spout === 'curved'
        ? [
            { at: [0, H * 0.26, r0 - 0.01], rx: 0.017, ry: 0.017 },
            { at: [0, H * 0.4, r0 + 0.035], rx: 0.014, ry: 0.014 },
            { at: [0, H * 0.6, r0 + 0.07], rx: 0.011, ry: 0.011 },
            { at: [0, H * 0.78, r0 + 0.095], rx: 0.009, ry: 0.009 },
            { at: [0, H * 0.83, r0 + 0.115], rx: 0.011, ry: 0.011 },
          ]
        : [
            { at: [0, H * 0.32, r0 - 0.01], rx: 0.017, ry: 0.017 },
            { at: [0, H * 0.78, r0 + 0.11], rx: 0.009, ry: 0.009 },
            { at: [0, H * 0.8, r0 + 0.118], rx: 0.011, ry: 0.011 },
          ],
    );
    const rb = rAt(H * 0.7);
    const handle: Vector3Tuple[] = [
      [0, H * 0.76, -rb + 0.006],
      [0, H * 0.78, -rb - 0.045],
      [0, H * 0.66, -rb - 0.07],
      [0, H * 0.45, -rb - 0.068],
      [0, H * 0.27, -rb - 0.035],
      [0, H * 0.22, -rAt(H * 0.22) + 0.006],
    ];
    b.add('handle', loft(handle.map((at) => ({ at, rx: 0.008, ry: 0.012 })), { rect: true }), 'copper', { shade: 0.9 });
  } else {
    const body: Point2[] = [
      [0.001, 0], [0.09, 0], [0.112, 0.03], [0.125, 0.08], [0.12, 0.13], [0.09, 0.17], [0.056, 0.19], [0.056, 0.2],
    ];
    b.add('body', lathe(body, S), 'copper');
    b.add('mouth', ring(0.044, 0.058, 0.199, 0.202, S), 'shadow');
    b.add('lid', lathe([[0.058, 0.2], [0.042, 0.222], [0.001, 0.232]], S), 'copper', { shade: 1.05 });
    b.add('lid_knob', lathe([[0.001, 0.228], [0.014, 0.232], [0.011, 0.255], [0.001, 0.26]], 8), 'fitting');
    b.add('foot_band', ring(0.089, 0.094, 0.002, 0.012, S), 'fitting');
    const beltYs = nBands === 0 ? [] : nBands === 1 ? [0.105] : [0.07, 0.13];
    beltYs.forEach((y, i) => b.add(`band_${i}`, ring(0.122, 0.129, y - 0.007, y + 0.007, S), 'fitting'));
    spout(
      p.spout === 'curved'
        ? [
            { at: [0, 0.06, 0.11], rx: 0.018, ry: 0.018 },
            { at: [0, 0.11, 0.16], rx: 0.013, ry: 0.013 },
            { at: [0, 0.17, 0.195], rx: 0.01, ry: 0.01 },
            { at: [0, 0.2, 0.215], rx: 0.012, ry: 0.012 },
          ]
        : [
            { at: [0, 0.07, 0.11], rx: 0.018, ry: 0.018 },
            { at: [0, 0.19, 0.21], rx: 0.01, ry: 0.01 },
            { at: [0, 0.2, 0.218], rx: 0.012, ry: 0.012 },
          ],
    );
    // Bail handle arching over the lid along X, with two lugs
    const arc: LoftSection[] = [];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (i / 8);
      arc.push({ at: [-0.07 * Math.cos(a), 0.19 + 0.13 * Math.sin(a), 0], rx: 0.006, ry: 0.006 });
    }
    b.add('bail', loft(arc, { sides: 5, side: [0, 0, 1] }), 'fitting');
    for (const side of [-1, 1] as const) {
      b.add(side < 0 ? 'lug_l' : 'lug_r', ring(0.0, 0.016, 0.175, 0.2, 6).translate(side * 0.07, 0, 0), 'fitting', { shade: 0.85 });
    }
  }

  b.scale(p.size);
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
