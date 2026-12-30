import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, loft, quadMesh, resolveParams, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'kyrgyz-felt-hat', version: '0.4.1', category: 'clothing', ethnicGroups: ['kyrgyz'],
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
  motif: {
    type: 'choice', options: ['medallion', 'tall'], default: 'medallion', affects: 'geometry',
    label: { zh: '绣纹样式', en: 'Embroidery pattern' },
    optionLabels: { medallion: { zh: '羊角团花', en: 'Ram’s horns' }, tall: { zh: '双涡长花', en: 'Tall double scroll' } },
    describe: { zh: '一对羊角卷涡，或上下两个涡卷连成的竖长花纹，在接缝两边对称。', en: 'A pair of ram’s horns, or a tall figure of two scrolls, mirrored on either side of the seams.' },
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
  black: {}, red: { threadColor: '#a92d35' }, plain: { embroidery: false }, edged: { facing: 'white', tassel: true, threadColor: '#4a5a86' }, sun: { brim: 'down', facing: 'white', motif: 'tall', tassel: true },
} satisfies Record<string, Partial<FeltHatParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  black: { zh: '翻檐黑边', en: 'Black-faced brim' }, red: { zh: '红线绣纹', en: 'Red thread' }, plain: { zh: '素面', en: 'Plain' }, edged: { zh: '白檐带穗', en: 'White brim, tassel' }, sun: { zh: '放檐遮阳', en: 'Brim lowered' },
};

// Four gores of five facets. The first and last columns flank a narrow seam.
const STEPS = [4.5, 24, 45, 66, 85.5];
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
    // Bare felt is turned up close to the crown; a black facing stands away from it.
    strip('brim_roll', row(black ? 109 : 107, 22), cloth, 1, 'trim');
    strip('brim_facing', lip(black ? 119 : 111, 49), cloth, 1, 'trim');
    strip('brim_binding', lip(black ? 126 : 113, 60), 'trim');
    strip('brim_edge', lip(black ? 123 : 110, 63), black ? 'felt' : 'trim');
    strip('brim_back', row(104, 26), 'felt', .86);
    strip('brim_root', row(94, 22), 'felt', .8);
  } else {
    // Let down, the brim carries on the slope of the crown like a bell, with the seams running to the hem.
    // Between them the hem lifts a little, so it hangs in a point at each seam.
    const hem = (r: number, y: number): Row => (i) => point(r, y + [0, 7, 11, 7, 0][((i % N) + N) % N % 5]!, 0, angle(i));
    strip('brim_underside', hem(119, 0), p.facing === 'black' ? 'trim' : 'felt', .9);
    strip('brim_edge', hem(123, 3), 'trim', 1.2);
    strip('brim_binding', hem(118, 13), 'trim');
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
      if (p.motif === 'tall') {
        // One half, seam side to the left; the other half is its reflection below.
        const away = q % 2 ? -1 : 1;
        const half = (path: readonly Point2[], lift: number) => [1, -1].map(m =>
          surfaceRibbon(s, path.map(([x, y]) => [45 + away * x / 1.62, 132 + m * y * .92] as const), 3.4, lift));
        b.add('embroidery_' + (q + 1), combine([
          ...half([[-3, 0], [-13, 7], [-19, 19], [-18, 32], [-11, 41], [-2, 42], [6, 36], [7, 27], [2, 20], [-5, 21], [-7, 28]], 1.2),
          ...half([[-18, 32], [-20, 44], [-14, 53], [-18, 62], [-11, 67], [-4, 59]], 1.4),
          ...half([[-14, 53], [-1, 53], [10, 45]], 1.3),
          ...half([[-3, 0], [8, 9], [14, 20], [14, 32]], 1.5),
          ...half([[0, 0], [9, 0], [16, 5], [25, 0]], 1.6),
        ]), 'thread');
        continue;
      }
      b.add('embroidery_' + (q + 1), combine([
        // A pair of broad ram's horns curl out from one stem, over a flaring foot and under a bud.
        ...stitch([[2, -3], [4, 7], [12, 14], [22, 14], [30, 6], [30.5, -6], [23, -14], [14, -12], [12.5, -4], [18, -1]], 6.6, 1.2),
        ...stitch([[2, 4], [2, -10], [2.4, -20], [2, -27], [.2, -32]], 5.6, 1.5),
        ...stitch([[2, -13], [8, -19.5], [15, -22.5], [21, -22]], 5, 1.35),
        ...stitch([[1.6, 7], [1.6, 17], [2.4, 23], [2, 29], [.2, 34]], 5, 1.5),
      ]), 'thread');
    }
  }
  if (p.tassel) {
    // The cord follows the felt down the middle of one panel.
    const over = (y: number, lift: number): Vector3Tuple => {
      const k = Math.max(1, crown.findIndex(([, h]) => h >= y));
      const [r0, y0, s0] = crown[k - 1]!, [r1, y1, s1] = crown[k]!, w = (y - y0) / (y1 - y0);
      return point(r0 + (r1 - r0) * w + lift, 20 + (y - 20) * tall + lift * .5, s0 + (s1 - s0) * w, p.motif === 'tall' ? 1.14 : .62);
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
