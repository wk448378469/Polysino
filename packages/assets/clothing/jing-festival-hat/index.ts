/**
 * Jing formal hat (京族礼帽): a wide ring of folded cloth, open at the crown,
 * worn tilted back so that its embroidered underside frames the face.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The embroidered face looks toward +Z.
 */
import { CatmullRomCurve3, Vector3, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, quadMesh, resolveParams, spiral, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'jing-festival-hat', version: '0.1.0', category: 'clothing', ethnicGroups: ['jing'],
  name: { zh: '京族礼帽', en: 'Jing formal hat' },
  summary: {
    zh: '广西东兴的京族过哈节时，女子穿长衫，戴这种宽宽的圆帽。帽子用布一层层折成，中间空着，露出头顶。往后斜着戴，绣花的一面正好像一轮光环围在脸旁。',
    en: 'At the Ha Festival in Dongxing, Guangxi, Jing women wear this broad round hat with a long tunic. It is folded from cloth, layer on layer, and left open at the crown. Tilted back, its embroidered side frames the face like a halo.',
  },
  tags: ['广西', '东兴', '京族三岛', '哈节', '头饰', '刺绣', 'Guangxi', 'Dongxing', 'Ha Festival', 'headwear', 'embroidery'],
  dimensions: [0.31, 0.27, 0.21], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  tilt: {
    type: 'range', default: 55, min: 30, max: 75, step: 5, unit: '°', affects: 'geometry',
    label: { zh: '后仰', en: 'Tilt' },
    describe: { zh: '帽子往后仰的角度。越大，绣花的一面越正对前方。', en: 'How far the hat leans back. At larger angles the embroidered side faces forward.' },
  },
  embroidery: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '绣花', en: 'Embroidery' },
    describe: { zh: '金线绣的卷草和放射细线。收起后能看清一圈圈的布褶。', en: 'Scrolls and fine rays in gold thread. Hide them to see the rings of folded cloth.' },
  },
  clothColor: { type: 'color', default: '#a5cccb', label: { zh: '帽身', en: 'Cloth' }, describe: { zh: '折成帽子的布，照片里和长衫同色。', en: 'The folded cloth, the same color as the tunic in the photograph.' } },
  threadColor: { type: 'color', default: '#b98d3e', label: { zh: '绣线', en: 'Thread' }, describe: { zh: '金色绣线。', en: 'Gold embroidery thread.' } },
  liningColor: { type: 'color', default: '#e4d6ae', label: { zh: '帽里', en: 'Lining' }, describe: { zh: '贴着头的内圈。', en: 'The inner band against the head.' } },
});

export type JingFestivalHatParams = ParamValues<typeof params>;
export const presets = {
  paleBlue: {}, red: { clothColor: '#b3263a', threadColor: '#e0b654' }, plain: { embroidery: false },
} satisfies Record<string, Partial<JingFestivalHatParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  paleBlue: { zh: '浅青', en: 'Pale blue' }, red: { zh: '红色', en: 'Red' }, plain: { zh: '素面', en: 'Without embroidery' },
};

const R = .155, SEG = 36, PLEATS = 6, FOLD = .0014, BAND = .025;
const deg = Math.PI / 180;
/** The face is a shallow dish: its middle stands forward of the rim. */
const dish = (x: number, y: number) => -.022 * (x * x + y * y) / (R * R);
/** The opening sits low in the ring. Two folds of cloth meet in a peak over the brow. */
const inner = (a: number): [number, number] => {
  const k = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
  const brow = .011 * Math.max(0, 1 - k / .36) - .006 * Math.max(0, 1 - Math.abs(k - .7) / .4);
  return [.0825 * Math.sin(a), -.041 + .084 * Math.cos(a) + brow];
};

export function createAsset(input: Partial<JingFestivalHatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('cloth', p.clothColor).zone('thread', p.threadColor).zone('lining', p.liningColor);
  const lean = (90 - p.tilt) * deg;

  /** Angle from the top of the ring, share of the way from opening to rim, and depth behind the face. */
  const at = (a: number, t: number, back = 0): Vector3Tuple => {
    const [ix, iy] = inner(a), x = ix + (R * Math.sin(a) - ix) * t, y = iy + (R * Math.cos(a) - iy) * t;
    return [x, y, dish(x, y) - back];
  };
  type Row = (a: number) => Vector3Tuple;
  const skin = (rows: Row[]) => rows.slice(1).flatMap((next, j) => Array.from({ length: SEG }, (_, i) => {
    const a = (i / SEG) * 2 * Math.PI, c = ((i + 1) / SEG) * 2 * Math.PI, row = rows[j]!;
    return [row(a), row(c), next(c), next(a)];
  }));
  const face: Row[] = Array.from({ length: PLEATS }, (_, j) => [
    (a: number) => at(a, j / PLEATS, FOLD), (a: number) => at(a, (j + 1) / PLEATS),
  ]).flat();
  const rim: Row[] = [a => at(a, 1), a => at(a, 1.022, .007), a => at(a, 1.022, BAND - .006), a => at(a, 1, BAND)];
  const place = (g: ReturnType<typeof quadMesh>) => g.rotateX(lean);
  b.add('folded_face', place(quadMesh(skin(face))), 'cloth');
  b.add('rim', place(quadMesh(skin(rim))), 'cloth', { shade: 1.08 });
  b.add('back', place(quadMesh(skin([a => at(a, 1, BAND), a => at(a, 0, BAND + .004)]))), 'cloth', { shade: .9 });
  b.add('lining', place(quadMesh(skin([a => at(a, 0, BAND + .004), a => at(a, 0, FOLD)]))), 'lining');

  // The two folds along the brow, lapped over the pleats.
  const lap = Array.from({ length: 12 }, (_, i) => [(i - 6) * 10 * deg, (i - 5) * 10 * deg] as const);
  const wide = (a: number) => .13 * Math.min(1, (60 * deg - Math.abs(a)) / .3) + .015;
  b.add('brow_folds', place(quadMesh(lap.flatMap(([a, c]) => [
    [at(a, 0, -.001), at(c, 0, -.001), at(c, wide(c), -.001), at(a, wide(a), -.001)],
    [at(a, wide(a), -.001), at(c, wide(c), -.001), at(c, wide(c), FOLD), at(a, wide(a), FOLD)],
    [at(a, 0, FOLD), at(c, 0, FOLD), at(c, 0, -.001), at(a, 0, -.001)],
  ]))), 'cloth', { shade: 1.12 });

  if (p.embroidery) {
    const surface = (x: number, y: number): Vector3Tuple => [x, y, dish(x, y)];
    const line = (pts: readonly (readonly [number, number])[], width = .0022, steps = 0) => {
      const path = steps ? new CatmullRomCurve3(pts.map(([x, y]) => new Vector3(x, y, 0))).getPoints(steps).map(v => [v.x, v.y] as [number, number]) : pts;
      return surfaceRibbon(surface, path, width, .0005);
    };
    const mirrored = (k: number, pts: readonly (readonly [number, number])[]) => pts.map(([x, y]) => [k * x, y] as [number, number]);
    const rays: [number, number][] = [
      [2, .123], [6, .122], [10, .124], [14, .128], [18, .136],
      ...[46, 49, 52, 55, 58, 61, 64, 67, 70].map((d): [number, number] => [d, .136]), ...[75, 78, 81, 84, 87, 90, 93, 96, 99].map((d): [number, number] => [d, .1415]),
    ];
    b.add('embroidery', place(combine([
      ...[-1, 1].flatMap(k => [
        line(mirrored(k, [[.004, .07], [.028, .118], [.058, .127], [.084, .117], [.099, .092], [.089, .069], [.064, .058], [.036, .06], [.008, .072]]), .0026, 18),
        line(mirrored(k, [[.012, .078], [.026, .094], [.045, .1], [.06, .092], [.064, .078], [.055, .069], [.044, .068]]), .0024, 12),
        line(mirrored(k, spiral(.026, .077, .009, .002, Math.PI, -1.4, 10)), .002),
        line(mirrored(k, spiral(.105, .052, .016, .003, Math.PI * .6, -1.7, 14)), .0024),
        line(mirrored(k, spiral(.127, .008, .013, .003, Math.PI * .6, -1.6, 12)), .0022),
        line(mirrored(k, [[.007, .094], [.009, .108]]), .003),
        ...rays.map(([d, r]) => line([[k * r * Math.sin(d * deg), r * Math.cos(d * deg)], [k * .152 * Math.sin(d * deg), .152 * Math.cos(d * deg)]], .0014)),
      ]),
      // Scalloped top of the fan over the brow.
      line([[-.026, .112], [-.021, .118], [-.012, .118], [-.008, .114], [0, .121], [.008, .114], [.012, .118], [.021, .118], [.026, .112]], .0022),
      line([[0, .09], [0, .11]], .003),
    ])), 'thread');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
