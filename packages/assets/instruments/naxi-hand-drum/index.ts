/**
 * Hand drum of the Naxi (纳西族勒巴鼓): two sheepskins sewn together round a
 * bent hoop, a turned handle, and two pellets on thongs that strike the heads
 * when the handle is twisted. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The drum lies flat, handle toward +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, extrudeShape, lathe, loft, resolveParams, ring, rod, shapeFrom,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'naxi-hand-drum', version: '0.1.0', category: 'instruments', ethnicGroups: ['naxi'],
  name: { zh: '纳西族勒巴鼓', en: 'Naxi hand drum' },
  summary: {
    zh: '云杉木弯成鼓圈，两张羊皮沿着鼓腰用皮线缝到一起。转动手柄，两侧的鼓坠就甩起来敲响鼓面。玉龙的塔城、鲁甸、巨甸一带跳勒巴舞，舞者一手持鼓，一手挥牦牛尾。男子用的鼓常画海螺，女子用的画花朵。',
    en: 'Spruce is bent into a hoop and two sheepskins are sewn together round its waist with leather thong. A twist of the handle swings the pellets against the heads. In Tacheng, Ludian and Judian in Yulong County, dancers of the Leba carry the drum in one hand and wave a yak tail in the other. Men’s drums often bear a conch, women’s a flower.',
  },
  tags: ['云南', '丽江', '玉龙', '勒巴舞', '东巴舞', '羊皮', '海螺', 'Yunnan', 'Lijiang', 'Yulong', 'Leba dance', 'drum', 'rattle drum', 'percussion', 'dance'],
  dimensions: [0.402, 0.076, 0.41], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  painting: {
    type: 'choice', options: ['conch', 'flower', 'none'], default: 'conch', affects: 'geometry',
    label: { zh: '鼓面彩绘', en: 'Painting' },
    optionLabels: { conch: { zh: '海螺', en: 'Conch' }, flower: { zh: '花朵', en: 'Flower' }, none: { zh: '不画', en: 'None' } },
    describe: { zh: '男子用鼓常绘海螺，女子用鼓绘花朵。图案为本项目设计。', en: 'A conch for men, a flower for women. The drawings are our own design.' },
  },
  handle: {
    type: 'choice', options: ['carved', 'long'], default: 'carved', affects: 'geometry',
    label: { zh: '手柄', en: 'Handle' },
    optionLabels: { carved: { zh: '雕花短柄', en: 'Short, carved' }, long: { zh: '长柄', en: 'Long' } },
    describe: { zh: '馆藏照片里是雕花短柄，资料另记有 46 厘米的长柄。', en: 'Carved and short in the museum photo. A written source gives a 46 cm handle.' },
  },
  depth: {
    type: 'range', default: 0.075, min: 0.07, max: 0.12, step: 0.005, unit: 'm', affects: 'geometry',
    label: { zh: '鼓腔厚', en: 'Depth' },
    describe: { zh: '照片里约 7.5 厘米，资料记 12 厘米。', en: 'About 7.5 cm judging from the photo, 12 cm in a written source.' },
  },
  skinColor: { type: 'color', default: '#c9bb99', label: { zh: '羊皮', en: 'Sheepskin' }, describe: { zh: '新皮发白，用久了变成灰黄色。', en: 'Pale when new, grey-yellow with use.' } },
  handleColor: { type: 'color', default: '#3f3029', label: { zh: '手柄', en: 'Handle' }, describe: { zh: '木柄的颜色。', en: 'Color of the wood.' } },
  paintColor: { type: 'color', default: '#a83a30', label: { zh: '彩绘', en: 'Paint' }, describe: { zh: '海螺的线条或花瓣的颜色。', en: 'Lines of the conch or petals of the flower.' } },
});

export type NaxiHandDrumParams = ParamValues<typeof params>;
export const presets = {
  conch: {},
  flower: { painting: 'flower', paintColor: '#b9405a' },
  aged: { painting: 'none', skinColor: '#948a6c', handleColor: '#2b2523' },
  long: { handle: 'long', depth: 0.12, handleColor: '#7a5236' },
} satisfies Record<string, Partial<NaxiHandDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  conch: { zh: '海螺鼓', en: 'Conch' },
  flower: { zh: '花朵鼓', en: 'Flower' },
  aged: { zh: '旧鼓', en: 'Aged' },
  long: { zh: '长柄鼓', en: 'Long handle' },
};

const R = 0.1;
const SIDES = 24;
const CONCH: Point2[] = [
  [0, 0.85], [-0.1, 0.66], [-0.08, 0.62], [-0.24, 0.46], [-0.2, 0.41], [-0.42, 0.2], [-0.44, -0.02], [-0.34, -0.28], [-0.16, -0.52], [-0.06, -0.84],
  [0.06, -0.8], [0.2, -0.5], [0.4, -0.26], [0.46, 0.04], [0.4, 0.22], [0.2, 0.4], [0.25, 0.47], [0.09, 0.62], [0.1, 0.67],
];

export function createAsset(input: Partial<NaxiHandDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('skin', p.skinColor).zone('handle', p.handleColor).zone('paint', p.paintColor)
    .zone('leather', '#3a2b22').zone('white', '#f1ead8').zone('inlay', '#a98a5a').zone('leaf', '#3f7a58');
  const D = p.depth, mid = D / 2;

  // Two skins drawn over the hoop meet in a sewn seam round the waist.
  b.add('drum', lathe([[0, 0], [R * 0.965, 0], [R, 0.006], [R * 1.012, mid - 0.004], [R * 0.985, mid], [R * 1.012, mid + 0.004], [R, D - 0.006], [R * 0.965, D], [0, D]], SIDES), 'skin');
  const stitches: BufferGeometry[] = [];
  const N = 24;
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * Math.PI * 2; // 0 is +Z, where the handle goes in
    if (Math.min(a, Math.PI * 2 - a) < 0.27) continue;
    const at = (t: number, y: number): Vector3Tuple => [Math.sin(t) * (R * 1.012 + 0.0002), y, Math.cos(t) * (R * 1.012 + 0.0002)];
    stitches.push(rod(at(a - 0.05, mid - 0.0055), at(a + 0.05, mid + 0.0055), 0.0011, 3));
  }
  b.add('seam_thong', combine(stitches), 'leather');

  // Handle: pushed into the hoop at the seam.
  const along = (g: BufferGeometry) => g.rotateX(Math.PI / 2).translate(0, mid, 0);
  const z0 = R - 0.012;
  if (p.handle === 'carved') {
    const prof: Point2[] = [[0, 0], [0.0185, 0], [0.0175, 0.03], [0.02, 0.034], [0.0195, 0.04], [0.0225, 0.058], [0.0205, 0.078], [0.0165, 0.082], [0.022, 0.092], [0.0205, 0.112], [0.0155, 0.118], [0.0225, 0.13], [0.0235, 0.142], [0.015, 0.163], [0, 0.172]];
    b.add('handle', along(lathe(prof, 10).translate(0, z0, 0)), 'handle');
    b.add('handle_rings', along(combine([ring(0.017, 0.0212, 0.0335, 0.036, 10), ring(0.017, 0.0216, 0.0765, 0.079, 10)]).translate(0, z0, 0)), 'inlay');
    // The end is a lotus bud, its petals marked by light ribs.
    b.add('bud_ribs', along(combine(Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * Math.PI * 2, q = (r: number, y: number): Vector3Tuple => [Math.sin(a) * r, y + z0, Math.cos(a) * r];
      return loft([{ at: q(0.0225, 0.13), rx: 0.0012, ry: 0.0012 }, { at: q(0.0235, 0.142), rx: 0.0014, ry: 0.0012 }, { at: q(0.0148, 0.1635), rx: 0.0009, ry: 0.001 }], { sides: 4, side: [Math.cos(a), 0, -Math.sin(a)] });
    }))), 'inlay');
  } else {
    b.add('handle', along(lathe([[0, 0], [0.0125, 0], [0.0115, 0.2], [0.0125, 0.44], [0.0145, 0.448], [0.0145, 0.464], [0, 0.472]], 10).translate(0, z0, 0)), 'handle');
  }
  const collar = p.handle === 'carved' ? 0.0183 : 0.0124;
  b.add('handle_collar', along(ring(collar - 0.002, collar + 0.004, R - 0.004, R + 0.004, 10)), 'skin', { shade: 0.75 });

  // Thongs run from the waist down to the ground, a rolled-leather pellet at each end.
  const thongs: BufferGeometry[] = [], pellets: BufferGeometry[] = [], knots: BufferGeometry[] = [];
  const pr = 0.011;
  for (const [k, reach, fwd] of [[-1, 0.075, 0.075], [1, 0.08, 0.03]] as const) {
    const x0 = R * 0.985;
    const pts: Vector3Tuple[] = [[k * x0, mid, 0], [k * (x0 + 0.012), mid - 0.003, fwd * 0.05], [k * (x0 + 0.024), mid * 0.45, fwd * 0.22], [k * (x0 + reach * 0.55), 0.004, fwd * 0.5], [k * (x0 + reach), pr, fwd]];
    thongs.push(loft(pts.map((at, i) => ({ at, rx: i === 0 ? 0.002 : 0.0036, ry: 0.0012 })), { rect: true, side: [0, 0, 1] }));
    const len = Math.hypot(reach * 0.45, fwd * 0.5), ux = (k * reach * 0.45) / len, uz = (fwd * 0.5) / len;
    const end = pts[4]!;
    const pellet = rod([end[0] - ux * 0.002, pr, end[2] - uz * 0.002], [end[0] + ux * 0.024, pr, end[2] + uz * 0.024], pr, 8);
    pellet.computeBoundingBox();
    pellets.push(pellet.translate(0, -pellet.boundingBox!.min.y, 0));
    knots.push(lathe([[0, -0.005], [0.005, -0.002], [0.005, 0.002], [0, 0.005]], 6).translate(k * (R * 1.012 + 0.002), mid, 0));
  }
  b.add('thongs', combine(thongs), 'leather');
  b.add('pellets', combine(pellets), 'leather', { shade: 1.7 });
  b.add('thong_knots', combine(knots), 'leather', { shade: 1.25 });

  // A cord to hang the drum by, opposite the handle.
  b.add('hanging_loop', loft(Array.from({ length: 9 }, (_, i) => {
    const t = (i / 8) * Math.PI, s = Math.sin(t);
    return { at: [Math.cos(t) * (0.016 + 0.012 * s), mid + 0.004 - s * (mid * 0.75), -R * 0.98 - s * 0.05] as Vector3Tuple, rx: 0.0016, ry: 0.0016 };
  }), { sides: 4, side: [0, 1, 0] }), 'leather');

  if (p.painting !== 'none') {
    const flat = (pts: Point2[], s: number, y0: number, y1: number, holes: Point2[][] = []) =>
      extrudeShape(shapeFrom(pts.map(([x, y]) => [x * s, y * s] as Point2), holes), y1 - y0).rotateX(-Math.PI / 2).translate(0, D + (y0 + y1) / 2, 0);
    const disc = (r: number, n: number): Point2[] => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 2 * Math.PI) * r, Math.sin((i / n) * 2 * Math.PI) * r] as Point2);
    b.add('painted_border', flat(disc(0.089, SIDES), 1, -0.0004, 0.0004, [disc(0.083, SIDES)]), 'paint');
    const S = 0.082;
    if (p.painting === 'conch') {
      const grow = CONCH.map(([x, y]): Point2 => { const r = Math.hypot(x, y); return [x * (1 + 0.05 / r), y * (1 + 0.05 / r)]; });
      b.add('conch_outline', flat(grow, S, -0.0004, 0.0004), 'paint');
      b.add('conch', flat(CONCH, S, -0.0002, 0.0008), 'white');
      const stripe = (a: Point2, m: Point2, c: Point2, w: number): Point2[] => [a, [m[0], m[1] - w], c, [m[0], m[1] + w]];
      b.add('conch_whorls', combine([
        stripe([-0.085, 0.62], [0, 0.585], [0.09, 0.62], 0.016), stripe([-0.2, 0.41], [0, 0.345], [0.2, 0.4], 0.024), stripe([-0.42, 0.2], [-0.12, 0.1], [0.14, 0.16], 0.024),
        [[0, -0.74], [0.15, -0.46], [0.33, -0.24], [0.36, 0], [0.24, 0.1], [0.08, -0.1], [0.01, -0.4]] as Point2[],
      ].map((q) => flat(q, S, 0, 0.0012))), 'paint', { shade: 0.85 });
    } else {
      const turn = (pts: Point2[], a: number): Point2[] => pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
      const eighth = Math.PI / 4;
      b.add('leaves', combine(Array.from({ length: 8 }, (_, i) => flat(turn([[0, 0.3], [0.09, 0.62], [0, 0.88], [-0.09, 0.62]], (i + 0.5) * eighth), S, -0.0004, 0.0004))), 'leaf');
      b.add('petals', combine(Array.from({ length: 8 }, (_, i) => flat(turn([[0, 0.1], [0.14, 0.36], [0.14, 0.58], [0, 0.72], [-0.14, 0.58], [-0.14, 0.36]], i * eighth), S, -0.0002, 0.0008))), 'paint');
      b.add('flower_center', flat(disc(0.21, 10), S, 0, 0.0013), 'white');
    }
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
