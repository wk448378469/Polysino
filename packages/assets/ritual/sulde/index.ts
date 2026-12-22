/**
 * Sülde (苏力德), the Mongolian spirit banner: a metal spearhead over a
 * round cap from which a dense fall of horsehair hangs, on a tall pole.
 * Cultural notes and sources: ./culture.md
 *
 * SACRED: do not design it as a destructible or comic prop, a weapon to pick
 * up, or an enemy trophy. Meters, Y up, origin at bottom-center, faces +Z.
 */
import {
  AssetBuilder,
  combine,
  defineParams,
  extrudeFront,
  hash2,
  lathe,
  lerp,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
  type SurfacePoint,
} from '@polysino/core';
import type { Vector3Tuple } from 'three';

export const meta: AssetMeta = {
  id: 'sulde',
  version: '0.2.0',
  category: 'ritual',
  ethnicGroups: ['mongol'],
  name: { zh: '苏力德', en: 'Sülde (spirit banner)' },
  nativeName: 'ᠰᠦᠯᠳᠡ',
  summary: {
    zh: '蒙古族的神圣旗徽：长杆顶端是金属矛头，矛下的金属圆盖垂着一圈浓密的公马鬃。黑苏力德象征战争与守护，白苏力德象征和平。',
    en: 'Sacred Mongolian standard: a metal spearhead on a tall pole, above a round cap hung with a thick fall of stallion’s mane. The black sülde stands for war and protection, the white one for peace.',
  },
  tags: ['ritual', 'sacred', 'banner', 'standard', 'horsehair'],
  dimensions: [0.416, 3.6, 0.411],
  triangleBudget: 2000,
  sacred: true,
  etiquette: {
    zh: '神圣之物：不可作为可拾取的武器、战利品或可破坏的道具；祭祀时人们向它敬献哈达和奶食。',
    en: 'Sacred: never a weapon to pick up, a trophy or a breakable prop; at ceremonies people offer it ceremonial scarves and dairy foods.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  height: {
    type: 'range',
    default: 3.6,
    min: 2.4,
    max: 4.5,
    step: 0.1,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '高度', en: 'Height' },
    describe: { zh: '从地面到矛尖的总高度。', en: 'Total height from the ground to the spear tip.' },
  },
  tip: {
    type: 'choice',
    default: 'single',
    options: ['single', 'trident'],
    optionLabels: {
      trident: { zh: '火焰三叉', en: 'Flame trident' },
      single: { zh: '单矛', en: 'Single spear' },
    },
    affects: 'geometry',
    label: { zh: '矛头', en: 'Spearhead' },
    describe: { zh: '黑苏力德多为单矛，矛尖细长；白苏力德常用三叉，叉尖做成火焰形。', en: 'The black sülde usually carries a slim single spear; the white one often has three prongs tipped with flames.' },
  },
  base: {
    type: 'choice',
    default: 'pier',
    options: ['pier', 'platform', 'none'],
    optionLabels: {
      pier: { zh: '石墩', en: 'Stone pier' },
      platform: { zh: '两级石台', en: 'Stepped platform' },
      none: { zh: '无', en: 'None' },
    },
    affects: 'geometry',
    label: { zh: '底座', en: 'Base' },
    describe: { zh: '旗杆插在石墩里，或立在两级八角石台上。', en: 'The pole stands in a stone pier, or on a two-step octagonal platform.' },
  },
  straps: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '皮条', en: 'Straps' },
    describe: { zh: '圆盖下的皮条，把马鬃束住。', en: 'Hide straps below the cap that hold the horsehair in place.' },
  },
  khadag: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '哈达', en: 'Silk scarf' },
    describe: { zh: '杆上系一条哈达。', en: 'A ceremonial silk scarf tied to the pole.' },
  },
  tasselColor: {
    type: 'color',
    default: '#1c1918',
    label: { zh: '缨子颜色', en: 'Horsehair' },
    describe: {
      zh: '马鬃缨子的颜色：黑苏力德用黑马鬃，白苏力德用白马鬃。',
      en: 'Horsehair color: black hair for the black sülde, white for the white sülde.',
    },
  },
  metalColor: {
    type: 'color',
    default: '#c3c7cd',
    label: { zh: '金属颜色', en: 'Metal' },
    describe: { zh: '矛头和圆盖的颜色。', en: 'Color of the spearhead and cap.' },
  },
  trimColor: {
    type: 'color',
    default: '#c39a45',
    label: { zh: '鎏金颜色', en: 'Gilding' },
    describe: { zh: '圆盖边饰和火焰叉尖的颜色。', en: 'Color of the ornament on the cap and the flames of the trident.' },
  },
  strapColor: {
    type: 'color',
    default: '#2f5796',
    label: { zh: '皮条颜色', en: 'Straps' },
    describe: { zh: '束马鬃的皮条颜色。', en: 'Color of the straps over the horsehair.' },
  },
  poleColor: {
    type: 'color',
    default: '#4a3626',
    label: { zh: '旗杆颜色', en: 'Pole' },
    describe: { zh: '木杆的颜色。', en: 'Color of the wooden pole.' },
  },
  stoneColor: {
    type: 'color',
    default: '#9c968b',
    label: { zh: '石座颜色', en: 'Base' },
    describe: { zh: '石墩或石台的颜色。', en: 'Color of the stone base.' },
  },
  khadagColor: {
    type: 'color',
    default: '#3d7fd1',
    label: { zh: '哈达颜色', en: 'Scarf color' },
    describe: { zh: '哈达的颜色，常用蓝色。', en: 'Scarf color, usually blue.' },
  },
});

export type SuldeParams = ParamValues<typeof params>;

export const presets = {
  black: {},
  white: { tip: 'trident', strapColor: '#e9e2d2', tasselColor: '#d9ccb0', poleColor: '#d9d2c4', khadagColor: '#f4f2ea' },
} satisfies Record<string, Partial<SuldeParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  black: { zh: '黑苏力德', en: 'Black sülde' },
  white: { zh: '白苏力德', en: 'White sülde' },
};

/** A flame-shaped leaf, 11 cm tall, its stem at the origin. */
const FLAME: Point2[] = [[0.008, 0], [0.03, 0.02], [0.034, 0.045], [0.022, 0.06], [0.02, 0.082], [0, 0.112], [-0.02, 0.082], [-0.022, 0.06], [-0.034, 0.045], [-0.03, 0.02], [-0.008, 0]];

export function createAsset(input: Partial<SuldeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('tassel', p.tasselColor)
    .zone('metal', p.metalColor)
    .zone('trim', p.trimColor)
    .zone('strap', p.strapColor)
    .zone('pole', p.poleColor)
    .zone('stone', p.stoneColor)
    .zone('khadag', p.khadagColor);

  let foot = 0;
  if (p.base === 'pier') {
    b.add('base', lathe([[0, 0], [0.21, 0], [0.21, 0.04], [0.185, 0.06], [0.178, 0.2], [0.155, 0.27], [0.1, 0.31], [0.05, 0.33], [0, 0.33]], 11), 'stone');
    foot = 0.3;
  } else if (p.base === 'platform') {
    b.add('base', lathe([[0, 0], [0.7, 0], [0.7, 0.2], [0.44, 0.2], [0.44, 0.4], [0.06, 0.4], [0.05, 0.43], [0, 0.43]], 8, Math.PI / 8), 'stone');
    foot = 0.4;
  }

  const tipLen = p.tip === 'single' ? 0.39 : 0.32;
  const tipY = p.height - tipLen;
  const capTop = tipY - 0.15;
  const R = 0.13;
  const rim = capTop - 0.1; // lower edge of the cap; the hair hangs from here
  b.add('pole', rod([0, foot, 0], [0, capTop - 0.05, 0], 0.027, 8, 0.022), 'pole');

  // Domed metal cap with a gilded band, open below.
  b.add('disc', lathe([[0, rim + 0.014], [R - 0.012, rim + 0.012], [R - 0.012, rim], [R, rim], [R, capTop - 0.035], [R * 0.86, capTop - 0.02], [R * 0.3, capTop - 0.002], [0, capTop]], 14), 'metal');
  b.add('disc_band', combine([
    lathe([[R, rim + 0.012], [R + 0.004, rim + 0.016], [R + 0.004, rim + 0.05], [R, rim + 0.054]], 14),
    ...Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2;
      return lathe([[0.017, 0], [0, 0.009]], 5).scale(1, 1, 0.8).rotateX(Math.PI / 2).translate(0, 0, R + 0.0015).rotateY(a).translate(0, rim + 0.033, 0);
    }),
  ]), 'trim');

  // Horsehair: two rings of tapering locks of uneven length over a dark core.
  const hair = 0.54;
  const lock = (a: number, r: number, len: number, w: number, k: number) => {
    const swing = (hash2(k, 3, 5) - 0.5) * 0.12, out = (hash2(k, 7, 5) - 0.4) * 0.03;
    const at = (t: number): Vector3Tuple => {
      const q = a + swing * t, rr = r + 0.012 * Math.sin(Math.PI * Math.min(1, t * 1.6)) + out * t * t;
      return [Math.sin(q) * rr, rim + 0.018 - len * t, Math.cos(q) * rr];
    };
    return loft([
      { at: at(0), rx: w * 0.8, ry: 0.007 }, { at: at(0.35), rx: w, ry: 0.011 }, { at: at(0.75), rx: w * 0.75, ry: 0.009 }, { at: at(1), rx: 0.002, ry: 0.002 },
    ], { sides: 4, side: [Math.cos(a), 0, -Math.sin(a)] });
  };
  const nOut = 14, nIn = 9;
  b.add('horsehair', combine([
    lathe([[0, rim - hair * 0.72], [0.05, rim - hair * 0.74], [R - 0.034, rim - hair * 0.6], [R - 0.022, rim + 0.015]], 10),
    ...Array.from({ length: nOut }, (_, i) => lock((i / nOut) * Math.PI * 2, R - 0.022, hair * (0.84 + 0.16 * hash2(i, 1, 5)), 0.033, i)),
  ]), 'tassel');
  b.add('horsehair_inner', combine(Array.from({ length: nIn }, (_, i) => lock(((i + 0.5) / nIn) * Math.PI * 2, R - 0.055, hair * (1 + 0.12 * hash2(i, 2, 5)), 0.038, i + 40))), 'tassel', { shade: 0.78 });

  if (p.straps) {
    // Hide straps hang from the cap and are tied by a level one.
    const surface: SurfacePoint = (a, d) => {
      const rr = R - 0.003 + 0.004 * Math.min(1, Math.max(0, d) / 0.1);
      return [Math.sin(a) * rr, rim + 0.004 - d, Math.cos(a) * rr];
    };
    const n = 7;
    b.add('straps', combine([
      lathe([[R - 0.014, rim - 0.105], [R + 0.009, rim - 0.1], [R + 0.009, rim - 0.082], [R - 0.014, rim - 0.077]], 16),
      ...Array.from({ length: n }, (_, i) => {
        const a = ((i + 0.5) / n) * Math.PI * 2;
        const at = (d: number): Vector3Tuple => surface(a, d) as Vector3Tuple;
        return loft([{ at: at(-0.006), rx: 0.011, ry: 0.005 }, { at: at(0.09), rx: 0.011, ry: 0.006 }, { at: at(0.25), rx: 0.011, ry: 0.004 }], { rect: true, side: [Math.cos(a), 0, -Math.sin(a)] });
      }),
    ]), 'strap');
  }

  // Beaded stem, then the spear.
  b.add('knob', lathe([[0, capTop - 0.004], [0.036, capTop - 0.003], [0.018, capTop + 0.02], [0.018, capTop + 0.04], [0.032, capTop + 0.058], [0.018, capTop + 0.076], [0.029, capTop + 0.094], [0.014, capTop + 0.112], [0.012, tipY + 0.004], [0, tipY + 0.004]], 8), 'metal', { shade: 0.92 });
  if (p.tip === 'single') {
    // 39 cm long and 3.9 cm wide, with a raised midrib.
    b.add('blade', loft(([[0, 0.009, 0.008], [0.05, 0.009, 0.008], [0.09, 0.0195, 0.007], [0.2, 0.0165, 0.006], [0.32, 0.011, 0.0045], [0.39, 0.0008, 0.0008]] as const).map(([y, w, d]) => ({
      at: [0, tipY + y, 0] as Vector3Tuple, rx: w, ry: d,
    })), { sides: 4 }), 'metal');
  } else {
    const yU = tipY + 0.19; // where the flames are fixed
    b.add('blade', combine([
      rod([0, tipY - 0.004, 0], [0, yU + 0.012, 0], 0.011, 5),
      loft(([[-0.1, yU + 0.004, 0], [-0.1, tipY + 0.09, 0], [-0.075, tipY + 0.045, 0], [0, tipY + 0.028, 0], [0.075, tipY + 0.045, 0], [0.1, tipY + 0.09, 0], [0.1, yU + 0.004, 0]] as Vector3Tuple[]).map((at) => ({ at, rx: 0.0105, ry: 0.0105 })), { sides: 5, side: [0, 0, 1] }),
    ]), 'metal');
    b.add('flames', combine([-0.1, 0, 0.1].map((x, i) => {
      const k = i === 1 ? 1.16 : 1;
      return extrudeFront(FLAME.map(([u, v]) => [u * k, v * k] as Point2), 0.01).translate(x, yU - 0.002, 0);
    })), 'trim');
  }

  if (p.khadag) {
    // A scarf knotted round the pole below the hair, its two ends hanging free.
    const ky = rim - hair - 0.22;
    const long = Math.min(0.66, ky - foot - 0.1); // never touches the base
    b.add('khadag_knot', combine([
      lathe([[0.02, ky - 0.045], [0.04, ky - 0.03], [0.044, ky + 0.02], [0.02, ky + 0.04]], 8),
      loft([{ at: [-0.022, ky, 0.042], rx: 0.018, ry: 0.012 }, { at: [0.022, ky - 0.006, 0.044], rx: 0.018, ry: 0.012 }], { sides: 5 }),
    ]), 'khadag');
    const end = (s: number, len: number) => loft(([[0, 0.016], [0.25, 0.036], [0.6, 0.044], [1, 0.048]] as const).map(([t, w]) => ({
      at: [s * (0.012 + 0.05 * t), ky - 0.004 - len * t, 0.046 + 0.014 * Math.sin(t * 5 + s)] as Vector3Tuple, rx: w, ry: lerp(0.006, 0.0025, t),
    })), { rect: true });
    b.add('khadag_tail', combine([end(-1, long * 0.76), end(1, long)]), 'khadag', { shade: 1.04 });
  }

  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
