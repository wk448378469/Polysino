import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, loft, quadMesh, resolveParams, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'kyrgyz-felt-hat', version: '0.3.0', category: 'clothing', ethnicGroups: ['kyrgyz'],
  name: { zh: '柯尔克孜族白毡帽', en: 'Kyrgyz white felt hat' },
  summary: {
    zh: '帕米尔和天山之间的柯尔克孜族男子常戴这种高顶白毡帽，史诗《玛纳斯》里也有它的身影。四片羊毛毡缝成方圆相间的帽顶，像一座积雪的山峰。帽檐里子镶黑布，翻起来是一圈黑边，日晒时也可以放下来遮阳。',
    en: 'Kyrgyz men between the Pamirs and the Tianshan wear this tall white hat, known from the epic of Manas. Four panels of wool felt meet in a crown that is part square, part round, like a snowy peak. The brim is faced with black cloth that shows when it is turned up, and it can be lowered against the sun.',
  },
  tags: ['新疆', '克孜勒苏', '阿图什', '玛纳斯', '羊毛毡', '毡帽', 'Xinjiang', 'Kizilsu', 'felt', 'headwear'],
  dimensions: [0.23, 0.26, 0.274], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  brim: {
    type: 'choice', options: ['up', 'down'], default: 'up', affects: 'geometry',
    label: { zh: '帽檐', en: 'Brim' },
    optionLabels: { up: { zh: '翻起', en: 'Turned up' }, down: { zh: '放下', en: 'Lowered' } },
    describe: { zh: '帽檐翻起或放下遮阳。', en: 'Wear the brim turned up, or lowered for shade.' },
  },
  facing: {
    type: 'choice', options: ['black', 'white'], default: 'black', affects: 'geometry',
    label: { zh: '檐里', en: 'Brim facing' },
    optionLabels: { black: { zh: '镶黑布', en: 'Black cloth' }, white: { zh: '白毡黑边', en: 'White, black edge' } },
    describe: { zh: '帽檐翻起后朝外的一面：整圈镶黑布，或者露着白毡，只包一道黑边。', en: 'The side that shows when the brim is up: faced with black cloth, or bare white felt with a black binding.' },
  },
  height: {
    type: 'range', default: .26, min: .2, max: .32, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '帽高', en: 'Height' },
    describe: { zh: '从帽口到帽顶的高度。', en: 'From the opening to the peak.' },
  },
  embroidery: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '绣纹', en: 'Embroidery' },
    describe: { zh: '四片帽面正中的卷草团花。', en: 'A scrolling medallion in the middle of each panel.' },
  },
  tassel: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '帽穗', en: 'Tassel' },
    describe: { zh: '从帽顶垂到一侧的丝穗，有的帽子有，有的没有。', en: 'A silk tassel that falls from the peak; some hats have one, some do not.' },
  },
  feltColor: { type: 'color', default: '#f0ebdf', label: { zh: '毡面', en: 'Felt' }, describe: { zh: '羊毛毡的颜色。', en: 'Colour of the wool felt.' } },
  trimColor: { type: 'color', default: '#211e22', label: { zh: '黑边', en: 'Trim' }, describe: { zh: '帽檐、接缝和帽穗。', en: 'Brim facing, seams and tassel.' } },
  threadColor: { type: 'color', default: '#26282f', label: { zh: '绣线', en: 'Thread' }, describe: { zh: '团花的线色。', en: 'Thread of the medallions.' } },
});

export type FeltHatParams = ParamValues<typeof params>;
export const presets = {
  black: {}, red: { threadColor: '#a92d35' }, plain: { embroidery: false }, edged: { facing: 'white', tassel: true, threadColor: '#4a5a86' }, sun: { brim: 'down' },
} satisfies Record<string, Partial<FeltHatParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  black: { zh: '翻檐黑边', en: 'Black-faced brim' }, red: { zh: '红线绣纹', en: 'Red thread' }, plain: { zh: '素面', en: 'Plain' }, edged: { zh: '白檐带穗', en: 'White brim, tassel' }, sun: { zh: '放檐遮阳', en: 'Brim lowered' },
};

// Four gores of five facets. The first and last columns flank a narrow seam.
const STEPS = [3, 24, 45, 66, 87];
const ANGLES = [0, 1, 2, 3].flatMap((q) => STEPS.map((d) => (q * 90 + d) * Math.PI / 180));
const N = ANGLES.length;
const angle = (i: number) => ANGLES[((i % N) + N) % N]! + Math.PI * 2 * Math.floor(i / N);

export function createAsset(input: Partial<FeltHatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('felt', p.feltColor).zone('trim', p.trimColor).zone('thread', p.threadColor);
  const lipY = p.brim === 'up' ? 1 : 0;
  const top = lipY + p.height * 1000;
  const tall = (top - 20) / 219;
  // r is the side-to-side half width; heads are longer than they are wide.
  const point = (r: number, y: number, square: number, th: number): Vector3Tuple => {
    const k = r * (1 + square * Math.cos(4 * th));
    return [k * Math.sin(th), y, k * 1.09 * Math.cos(th)];
  };
  type Row = (i: number) => Vector3Tuple;
  const row = (r: number, y: number, square = 0): Row => (i) => point(r, y, square, angle(i));
  let last: Row = row(0, top - 9);
  const strip = (name: string, next: Row, zone: string, shade = 1, seam = zone) => {
    const main: Vector3Tuple[][] = [], dark: Vector3Tuple[][] = [];
    for (let i = 0; i < N; i++) (seam !== zone && i % 5 === 4 ? dark : main).push([last(i), last(i + 1), next(i + 1), next(i)]);
    b.add(name, quadMesh(main), zone, { shade });
    if (dark.length) b.add(name + '_seams', quadMesh(dark), seam);
    last = next;
  };
  strip('lining_peak', row(55, 20 + 182 * tall, .06), 'felt', .6);
  strip('lining_wall', row(84, 20 + 60 * tall, .02), 'felt', .66);
  strip('lining_base', row(86, 20), 'felt', .72);
  if (p.brim === 'up') {
    // The brim rolls outward as it rises. A black facing is slit at the two side seams, so the edge dips there.
    const black = p.facing === 'black';
    const lip = (r: number, y: number): Row => (i) => {
      const side = black && Math.floor((((i % N) + N) % N + 1) / 5) % 2 === 1 && (i % 5 === 4 || i % 5 === 0);
      return point(side ? r - 12 : r, side ? 20 + (y - 20) * .42 : y, 0, angle(i));
    };
    const cloth = black ? 'trim' : 'felt';
    strip('opening', row(90, 1), 'felt', .85);
    strip('brim_fold', row(99, 3), cloth, 1, 'trim');
    strip('brim_roll', row(109, 22), cloth, 1, 'trim');
    strip('brim_facing', lip(119, 49), cloth, 1, 'trim');
    strip('brim_binding', lip(126, 60), 'trim');
    strip('brim_edge', lip(123, 63), black ? 'felt' : 'trim');
    strip('brim_back', row(104, 26), 'felt', .86);
    strip('brim_root', row(94, 22), 'felt', .8);
  } else {
    // Let down, the brim carries on the slope of the crown like a bell, with the seams running to the hem.
    strip('brim_underside', row(119, 0), p.facing === 'black' ? 'trim' : 'felt', .9);
    strip('brim_edge', row(123, 3), 'trim', 1.2);
    strip('brim_binding', row(118, 13), 'trim');
    strip('brim_top', row(104, 42, .01), 'felt', 1, 'trim');
  }
  const crown: [number, number, number][] = [[94, 27, 0], [93, 70, .02], [87, 125, .05], [77, 182, .08], [61, 216, .09], [33, 234, .08], [0, 239, 0]];
  crown.slice(p.brim === 'up' ? 0 : 1).forEach(([r, y, sq], i) => strip('crown_' + (i + 1), row(r, 20 + (y - 20) * tall, sq), 'felt', 1, 'trim'));

  if (p.embroidery) {
    // Interpolate on the actual facets, so thread sits on the felt everywhere.
    const panel = (q: number): SurfacePoint => (u, v) => {
      let c = STEPS.findIndex((d) => d >= u); c = Math.max(1, c < 0 ? 4 : c);
      const t = (u - STEPS[c - 1]!) / (STEPS[c]! - STEPS[c - 1]!);
      let k = crown.findIndex(([, y]) => y >= v); k = Math.max(1, k);
      const [r0, y0, s0] = crown[k - 1]!, [r1, y1, s1] = crown[k]!, w = (v - y0) / (y1 - y0);
      const mix = (a: Vector3Tuple, d: Vector3Tuple, f: number) => a.map((n, i) => n + (d[i]! - n) * f) as Vector3Tuple;
      const edge = (j: number) => { const th = (q * 90 + STEPS[j]!) * Math.PI / 180; return mix(point(r0, 20 + (y0 - 20) * tall, s0, th), point(r1, 20 + (y1 - 20) * tall, s1, th), w); };
      return mix(edge(c - 1), edge(c), t);
    };
    for (let q = 0; q < 4; q++) {
      const s = panel(q);
      const stitch = (path: readonly Point2[], width: number, lift: number) => [1, -1].map(m =>
        surfaceRibbon(s, path.map(([x, y]) => [45 + m * x / 1.62, 122 + y] as const), width, lift));
      b.add('embroidery_' + (q + 1), combine([
        // A pair of ram's horns curl out from one stem, with a bud above and below.
        ...stitch([[0, -31], [6, -23], [3, -15], [2, -5], [5, 6], [13, 13], [23, 12], [30, 4], [30, -7], [23, -14], [14, -12], [11, -4], [16, 2], [22, -1], [20, -6]], 4, 1.2),
        ...stitch([[0, 31], [6, 24], [3, 17], [5, 6]], 4, 1.4),
        ...stitch([[13, 13], [17, 20], [24, 20]], 3.2, 1.3),
        ...stitch([[14, -12], [16, -20], [23, -21]], 3.2, 1.3),
      ]), 'thread');
    }
  }
  if (p.tassel) {
    // The cord follows the felt down the middle of one panel.
    const over = (y: number, lift: number): Vector3Tuple => {
      const k = Math.max(1, crown.findIndex(([, h]) => h >= y));
      const [r0, y0, s0] = crown[k - 1]!, [r1, y1, s1] = crown[k]!, w = (y - y0) / (y1 - y0);
      return point(r0 + (r1 - r0) * w + lift, 20 + (y - 20) * tall + lift * .5, s0 + (s1 - s0) * w, .62);
    };
    const path: [Vector3Tuple, number][] = [
      [[0, top - 2, 0], 3], [[2, top + 5, 3], 3], [over(234, 4), 2.2], [over(216, 4), 2.2], [over(182, 3.5), 2.2],
      [over(166, 5), 4.5], [over(158, 6), 6], [over(150, 6), 5], [over(112, 9), 9],
    ];
    b.add('tassel', loft(path.map(([at, r]) => ({ at, rx: r, ry: r })), { sides: 6 }), 'trim');
  }
  b.scale(.001);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
