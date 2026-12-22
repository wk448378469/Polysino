/**
 * Copper milk-tea pot (铜奶茶壶): the tall lidded jug used to serve milk tea,
 * or the round kettle with a bail handle.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the spout points +Z.
 */
import { CatmullRomCurve3, TubeGeometry, Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  lathe,
  lerp,
  loft,
  pipe,
  quadMesh,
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
  version: '0.2.0',
  category: 'vessels',
  ethnicGroups: ['mongol'],
  name: { zh: '铜奶茶壶', en: 'Copper milk-tea pot' },
  nativeName: 'ᠳᠣᠮᠪᠣ',
  summary: {
    zh: '盛放和斟倒奶茶的铜壶：高身带箍的东布壶，壶口像僧帽一样朝前翘起，也有加扁盖、不带嘴的。另有矮圆身的提梁壶，在蒙古语里是另一种器物。',
    en: 'Copper vessels for serving milk tea: the tall banded jug, whose collar sweeps up toward the front like a monk’s cap, or a plainer one with a flat lid and no spout. The low round kettle with a bail handle is a separate vessel type.',
  },
  tags: ['vessel', 'copper', 'tea', 'milk-tea', 'hospitality', 'household'],
  dimensions: [0.12, 0.418, 0.25],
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
  mouth: {
    type: 'choice',
    default: 'crest',
    options: ['crest', 'lid'],
    optionLabels: {
      crest: { zh: '僧帽口', en: 'Raised collar' },
      lid: { zh: '扁圆盖', en: 'Flat lid' },
    },
    affects: 'geometry',
    label: { zh: '壶口', en: 'Mouth' },
    describe: {
      zh: '只对东布壶有效。僧帽口朝前高高翘起，壶身近直筒；加扁盖的壶身上细下粗。',
      en: 'For the tall jug only. The raised collar sweeps up over a straight body. The lidded jug tapers upward.',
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
    describe: { zh: '整体缩放，1 约为家用尺寸（东布壶高约 40 厘米，为估计值）。', en: 'Overall scale; 1 is household size (the tall jug is about 40 cm, an estimate).' },
  },
  bands: {
    type: 'range',
    default: 2,
    min: 0,
    max: 4,
    step: 1,
    affects: 'geometry',
    label: { zh: '饰带数', en: 'Bands' },
    describe: { zh: '壶身中段的金属箍条数，不算底箍和口箍。', en: 'Metal bands round the middle, besides those at the foot and rim.' },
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
  lidded: { mouth: 'lid', spout: 'none', bands: 3, bodyColor: '#8a4f33', bandColor: '#a98a58' },
} satisfies Record<string, Partial<MilkTeaPotParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  copper: { zh: '红铜', en: 'Copper' },
  brass: { zh: '黄铜', en: 'Brass' },
  silverBands: { zh: '银饰带', en: 'Silver bands' },
  patina: { zh: '旧铜', en: 'Patina' },
  lidded: { zh: '扁盖无嘴壶', en: 'Lidded, no spout' },
};

export function createAsset(input: Partial<MilkTeaPotParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('copper', p.bodyColor).zone('fitting', p.bandColor).zone('shadow', '#2a1a10');
  const S = 14;
  const nBands = Math.round(p.bands);
  // The spout is a real tube, open at the lip.
  const spout = (sections: LoftSection[]) => {
    if (p.spout !== 'none') b.add('spout', pipe(sections, 0.0028, { sides: 7, side: [1, 0, 0] }), 'copper', { shade: 0.95 });
  };

  if (p.shape === 'dombo') {
    const N = 18, wall = 0.003, crest = p.mouth === 'crest', top = 0.295;
    const rAt = (y: number) => crest ? 0.056 : lerp(0.075, 0.052, y / top);
    // Rolled hoops with a groove between two ridges.
    const hoop = (y: number, h = 0.009) => { const r = rAt(y); return lathe([[r - 0.002, y - h], [r + 0.0035, y - h], [r + 0.005, y - h / 2], [r + 0.0025, y], [r + 0.005, y + h / 2], [r + 0.0035, y + h], [r - 0.002, y + h]], N); };
    b.add('body', lathe([[0, 0], [rAt(0), 0], [rAt(top), top]], N), 'copper');
    const ri = rAt(top) - wall;
    b.add('inside', lathe([[ri, top], [rAt(0) - wall, 0.012], [0, 0.012]], N), 'copper', { shade: 0.6 });
    b.add('foot_band', hoop(0.0095), 'fitting');
    b.add('rim_band', hoop(top - 0.008), 'fitting');
    for (let i = 0; i < nBands; i++) b.add(`band_${i}`, hoop(lerp(0, top - 0.004, (i + 1) / (nBands + 1)), 0.0075), 'fitting');
    if (crest) {
      // The collar is lowest over the handle and sweeps up to a peak in front.
      const h = (a: number) => 0.012 + 0.1 * ((1 + Math.cos(a)) / 2) ** 0.6 + 0.008 * Math.max(0, Math.cos(a)) ** 12;
      const at = (i: number, r: number, y: number): Vector3Tuple => { const a = i / N * Math.PI * 2; return [r * Math.sin(a), y, r * Math.cos(a)]; };
      const r = rAt(top), q: Vector3Tuple[][] = [], inner: Vector3Tuple[][] = [];
      for (let i = 0; i < N; i++) {
        const [y0, y1] = [i, i + 1].map(k => top + h(k / N * Math.PI * 2)) as [number, number];
        q.push([at(i, r, top), at(i + 1, r, top), at(i + 1, r, y1), at(i, r, y0)]);
        inner.push([at(i + 1, ri, top), at(i, ri, top), at(i, ri, y0), at(i + 1, ri, y1)], [at(i, r, y0), at(i + 1, r, y1), at(i + 1, ri, y1), at(i, ri, y0)]);
      }
      b.add('collar', quadMesh(q), 'copper', { shade: 1.06 });
      b.add('collar_inside', quadMesh(inner), 'copper', { shade: 0.72 });
      const edge = Array.from({ length: N }, (_, i) => new Vector3(...at(i, r - wall / 2, top + h(i / N * Math.PI * 2))));
      b.add('collar_edge', new TubeGeometry(new CatmullRomCurve3(edge, true), 24, 0.0032, 4, true), 'fitting');
    } else {
      const r = rAt(top);
      b.add('lid', lathe([[0, top + 0.0005], [r + 0.007, top + 0.0005], [r + 0.008, top + 0.006], [r * 0.8, top + 0.015], [0, top + 0.02]], N), 'copper', { shade: 1.08 });
      b.add('lid_loop', ring(0.006, 0.0105, -0.002, 0.002, 8).rotateX(Math.PI / 2).translate(0, top + 0.026, 0), 'fitting');
    }
    const z0 = rAt(0.17);
    spout(p.spout === 'curved'
      ? [[0.165, z0 - 0.0055, 0.0145], [0.172, z0 + 0.02, 0.0125], [0.195, z0 + 0.04, 0.0105], [0.235, z0 + 0.05, 0.009], [0.275, z0 + 0.06, 0.008], [0.298, z0 + 0.08, 0.0078]].map(([y, z, w]) => ({ at: [0, y!, z!] as Vector3Tuple, rx: w!, ry: w! }))
      : [[0.17, z0 - 0.0065, 0.015], [0.285, z0 + 0.075, 0.008], [0.292, z0 + 0.086, 0.0092]].map(([y, z, w]) => ({ at: [0, y!, z!] as Vector3Tuple, rx: w!, ry: w! })));
    // A strap handle hangs from two riveted lugs behind.
    const [hi, lo] = [0.262, 0.125], bh = -rAt(hi), bl = -rAt(lo);
    const handle: [number, number][] = [[hi, bh - 0.008], [hi + 0.012, bh - 0.028], [hi - 0.006, bh - 0.05], [0.2, bl - 0.05], [0.15, bl - 0.036], [lo, bl - 0.008]];
    b.add('handle', loft(handle.map(([y, z]) => ({ at: [0, y, z], rx: 0.0095, ry: 0.0022 })), { rect: true, side: [1, 0, 0] }), 'fitting', { shade: 0.9 });
    const lugs: BufferGeometry[] = [[hi, bh], [lo, bl]].map(([y, z]) => box([0.024, 0.02, 0.014], [0, y!, z! - 0.0035]));
    b.add('handle_lugs', combine(lugs), 'fitting', { shade: 0.8 });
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
