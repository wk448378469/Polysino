/**
 * Bai tie-dye cloth (白族扎染布) from Zhoucheng, Dali: a square table cover, pegged
 * up to dry. Dye soaks through, so the pattern shows on both faces.
 * Sources: ./culture.md
 *
 * Meters, Y up, front +Z. Patterns are laid out on a unit square centred on 0.
 */
import { Color, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, quadMesh, rack, resolveParams, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'bai-tie-dye-cloth', version: '0.3.0', category: 'household', ethnicGroups: ['bai'],
  name: { zh: '白族扎染布', en: 'Bai tie-dye cloth' },
  summary: {
    zh: '大理周城的蓝白方巾，可以铺桌，也可以挂作门帘。先用针线把布一处处缝紧、扎牢，再下靛蓝染缸，扎住的地方染不透，拆线后就是白花。老手艺最早只有三种扎法：小蝴蝶、毛虫花和蜘蛛花。',
    en: 'A blue and white square from Zhoucheng in Dali, used as a table cover or a door curtain. Cloth is stitched and bound tight before it goes into the indigo vat. The dye cannot reach the bound parts, so they open out as white flowers. The oldest ties are said to be just three: the little butterfly, the caterpillar and the spider.',
  },
  tags: ['云南', '大理', '周城', '扎染', '靛蓝', '桌布', '蝴蝶', 'Yunnan', 'Dali', 'Zhoucheng', 'tie-dye', 'indigo', 'table cover'],
  dimensions: [1.45, 1.273, 0.3], triangleBudget: 3000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  pattern: {
    type: 'choice', default: 'medallion', options: ['medallion', 'rings', 'butterflies', 'spiders'], affects: 'geometry',
    optionLabels: { medallion: { zh: '团花', en: 'Medallion' }, rings: { zh: '连环格', en: 'Interlocking rings' }, butterflies: { zh: '小蝴蝶', en: 'Little butterflies' }, spiders: { zh: '蜘蛛花', en: 'Spider flowers' } },
    label: { zh: '花样', en: 'Pattern' },
    describe: { zh: '团花从中心一圈圈往外排；连环格是一片片叶形交错成环，外面围着枝叶，四角各有一只蝴蝶；小蝴蝶和蜘蛛花是老扎法，一朵朵铺满布面。', en: 'The medallion spreads outward in rings. Interlocking rings are made of leaf shapes, with sprays round the edge and a butterfly at each corner. Butterflies and spider flowers are old ties, repeated all over the cloth.' },
  },
  size: {
    type: 'range', default: 1.15, min: .9, max: 1.6, step: .05, unit: 'm', affects: 'geometry', label: { zh: '边长', en: 'Side' },
    describe: { zh: '常见方桌巾边长 1.15 米。', en: 'A common square table cover is 1.15 m on each side.' },
  },
  folds: {
    type: 'range', default: 2, min: 0, max: 3, step: 1, affects: 'geometry', label: { zh: '布面褶皱', en: 'Folds' },
    describe: { zh: '晾挂时布面的起伏，选 0 就是平展的。', en: 'Waves in the hanging cloth. Zero leaves it flat.' },
  },
  indigoColor: { type: 'color', default: '#1f3560', label: { zh: '靛蓝', en: 'Indigo' }, describe: { zh: '反复浸染出的深蓝底色。', en: 'The deep blue ground of repeated dips.' } },
  whiteColor: { type: 'color', default: '#e9eff0', label: { zh: '留白', en: 'Resist white' }, describe: { zh: '扎紧处没有染上的白色。', en: 'White left where the cloth was bound.' } },
  woodColor: { type: 'color', default: '#6b452c', label: { zh: '晾架', en: 'Drying rack' }, describe: { zh: '晾架和夹子，只作展示。', en: 'Rack and pegs, for display only.' } },
});

export type BaiTieDyeClothParams = ParamValues<typeof params>;
export const presets = {
  medallion: {},
  rings: { pattern: 'rings', indigoColor: '#17264a' },
  butterflies: { pattern: 'butterflies', indigoColor: '#24426f' },
  spiders: { pattern: 'spiders', indigoColor: '#18294d' },
} satisfies Record<string, Partial<BaiTieDyeClothParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  medallion: { zh: '团花方巾', en: 'Medallion cover' }, rings: { zh: '连环格方巾', en: 'Interlocking rings' }, butterflies: { zh: '满地蝴蝶', en: 'All-over butterflies' }, spiders: { zh: '满地蜘蛛花', en: 'All-over spider flowers' },
};

/** Convex polygons, counter-clockwise. `pale` is the half-dyed blue round a tie. */
interface Dye { white: Point2[][]; pale: Point2[][] }
const polar = (r: number, a: number, [x, y]: Point2 = [0, 0]): Point2 => [x + Math.cos(a) * r, y + Math.sin(a) * r];

/** A leaf from r0 to r1 along angle a, widest just past the middle. */
const leaf = (c: Point2, a: number, r0: number, r1: number, w: number): Point2[] => {
  const at = (t: number, k: number): Point2 => { const [x, y] = polar(r0 + (r1 - r0) * t, a, c); return [x - Math.sin(a) * w * k, y + Math.cos(a) * w * k]; };
  return [at(0, 0), at(.3, -.8), at(.65, -1), at(1, 0), at(.65, 1), at(.3, .8)];
};
const bar = ([x0, y0]: Point2, [x1, y1]: Point2, w: number): Point2[] => {
  const d = Math.hypot(x1 - x0, y1 - y0), nx = (y1 - y0) / d * w / 2, ny = -(x1 - x0) / d * w / 2;
  return [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]];
};
/** A long bar in short pieces, so it can follow the folds. */
const seam = (a: Point2, c: Point2, w: number, n: number): Point2[][] => Array.from({ length: n }, (_, i) => {
  const at = (t: number): Point2 => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];
  return bar(at(i / n), at((i + 1) / n), w);
});
/** A narrow ray: the same as a leaf, with half the faces. */
const ray = (c: Point2, a: number, r0: number, r1: number, w: number): Point2[] => {
  const q = leaf(c, a, r0, r1, w); return [q[0]!, q[2]!, q[3]!, q[4]!];
};
const disc = (c: Point2, r: number, n = 8): Point2[] => Array.from({ length: n }, (_, i) => polar(r, i / n * Math.PI * 2 + Math.PI / n, c));

/** Spider flower: a pinch of cloth bound round, so thin white rays run out from a dark eye. */
const spider = (d: Dye, c: Point2, r: number, rays = 6) => {
  d.pale.push(disc(c, r * .82, 6));
  for (let i = 0; i < rays; i++) d.white.push(ray(c, i / rays * Math.PI * 2 + .3, r * .2, r, r * .17));
};
/** Little butterfly: two folds pinched at the middle, a large and a small wing each side. */
const butterfly = (d: Dye, c: Point2, r: number, tilt: number) => {
  for (const [a, s, w] of [[.62, 1, .34], [Math.PI - .62, 1, .34], [-.75, .72, .24], [Math.PI + .75, .72, .24]] as const) d.white.push(leaf(c, a + tilt, r * .12, r * s, r * w));
  d.pale.push(bar(polar(r * .5, tilt - Math.PI / 2, c), polar(r * .55, tilt + Math.PI / 2, c), r * .13));
};
/** Caterpillar: cloth gathered along a stitched line, leaving a row of short cross marks. */
const caterpillar = (d: Dye, a: Point2, b: Point2, w: number, n: number) => {
  const dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n, l = Math.hypot(dx, dy), nx = -dy / l * w / 2, ny = dx / l * w / 2;
  d.pale.push(...seam(a, b, w * .45, Math.ceil(n / 1.6)));
  for (let i = 0; i < n; i++) {
    const x = a[0] + dx * (i + .5), y = a[1] + dy * (i + .5);
    d.white.push(bar([x - nx, y - ny], [x + nx, y + ny], l * .34));
  }
};
/** The leaf shape left where two rings of the same size cross. */
const petal = (a: Point2, c: Point2, w: number): Point2[] => {
  const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy);
  const at = (t: number, k: number): Point2 => [a[0] + dx * t + dy / l * w * k, a[1] + dy * t - dx / l * w * k];
  return [at(.04, 0), at(.28, .84), at(.72, .84), at(.96, 0), at(.72, -.84), at(.28, -.84)];
};
const circle = (r: number, w: number, n: number): Point2[][] => Array.from({ length: n }, (_, i) => {
  const [a, b] = [i / n * Math.PI * 2, (i + 1) / n * Math.PI * 2];
  return [polar(r - w / 2, a), polar(r + w / 2, a), polar(r + w / 2, b), polar(r - w / 2, b)];
});

function dyed(pattern: BaiTieDyeClothParams['pattern']): Dye {
  const d: Dye = { white: [], pale: [] }, E = .463;
  const sides: [Point2, Point2][] = [[[-E, -E], [E, -E]], [[E, -E], [E, E]], [[E, E], [-E, E]], [[-E, E], [-E, -E]]];
  if (pattern === 'medallion') {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8;
      d.white.push(leaf([0, 0], a, .035, .112, .021)); d.pale.push(leaf([0, 0], a + Math.PI / 8, .04, .096, .011));
    }
    d.white.push(disc([0, 0], .02));
    d.white.push(...circle(.14, .005, 24));
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * Math.PI * 2;
      d.pale.push(leaf([0, 0], a, .152, .256, .02)); d.white.push(leaf([0, 0], a, .168, .24, .0115));
      d.white.push(ray([0, 0], a + Math.PI / 20, .222, .262, .009));
    }
    d.white.push(...circle(.279, .005, 32)); d.pale.push(...circle(.297, .009, 32));
    for (let q = 0; q < 4; q++) {
      const a = q * Math.PI / 2 + Math.PI / 4, out = (r: number, t: number): Point2 => { const [x, y] = polar(r, a); return [x - Math.sin(a) * t, y + Math.cos(a) * t]; };
      for (const t of [-.12, -.04, .04, .12]) spider(d, out(.36, t), .025, 4);
      caterpillar(d, out(.425, -.185), out(.425, .185), .034, 14);
      for (const t of [-.09, 0, .09]) spider(d, out(.485, t), .025, 5);
      butterfly(d, out(.567, 0), .034, a - Math.PI / 2);
    }
    for (const [a, b] of sides) d.white.push(...seam(a, b, .005, 14));
  } else if (pattern === 'rings') {
    // Ten by ten leaf shapes, turned by quarter from one to the next, so that they close into rings.
    const N = 10, c = .058, F = N * c / 2;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const [x, y] = [i * c - F, j * c - F], up = (i + j) % 2 === 0;
      const [a, z]: [Point2, Point2] = up ? [[x, y], [x + c, y + c]] : [[x, y + c], [x + c, y]];
      d.white.push(petal(a, z, c * .285));
    }
    // A half-dyed star in the middle of each ring.
    for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) if ((i + j) % 2) {
      const [x, y] = [i * c - F, j * c - F], r = c * .4;
      d.pale.push([[x + r, y], [x, y + r], [x - r, y], [x, y - r]]);
    }
    const G = F + .024;
    for (const [a, z] of [[[-G, -G], [G, -G]], [[G, -G], [G, G]], [[G, G], [-G, G]], [[-G, G], [-G, -G]]] as [Point2, Point2][]) d.pale.push(...seam(a, z, .007, 12));
    for (let q = 0; q < 4; q++) {
      const [co, si] = [Math.cos(q * Math.PI / 2), Math.sin(q * Math.PI / 2)];
      // `t` runs along the side, `s` out from the middle of the cloth.
      const at = (t: number, s: number): Point2 => [t * co + s * si, t * si - s * co], turn = q * Math.PI / 2;
      for (let i = 0; i < 6; i++) d.white.push(leaf(at(0, .402), turn + i * Math.PI / 3, .012, .042, .013));
      d.pale.push(disc(at(0, .402), .011, 6));
      for (const k of [-1, 1]) {
        const stem = (u: number): Point2 => at(k * (.05 + u * .185), .402 + Math.sin(u * Math.PI * 1.6) * .014);
        for (let i = 0; i < 4; i++) d.pale.push(bar(stem(i / 4), stem((i + 1) / 4), .005));
        const ahead = turn + (k > 0 ? 0 : Math.PI);
        for (let i = 0; i < 5; i++) for (const m of [-1, 1]) d.white.push(ray(stem(.08 + i * .2), ahead + m * .85, .005, .043, .009));
      }
      const a = q * Math.PI / 2 + Math.PI / 4, heart = polar(.578, a);
      butterfly(d, heart, .088, a + Math.PI / 2);
      for (const m of [-1, 1]) d.pale.push(bar(polar(.04, a + Math.PI + m * .08, heart), polar(.098, a + Math.PI + m * .24, heart), .005));
    }
  } else {
    const n = pattern === 'butterflies' ? 6 : 7, step = .84 / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n - j % 2; i++) {
      const c: Point2 = [(i - (n - 1 - j % 2) / 2) * step, (j - (n - 1) / 2) * step];
      if (pattern === 'butterflies') butterfly(d, c, .052, (i + j) % 2 ? .25 : -.25); else spider(d, c, .04, 5);
    }
    for (const [a, b] of sides) caterpillar(d, a, b, .026, 32);
  }
  return d;
}

export function createAsset(input: Partial<BaiTieDyeClothParams> = {}) {
  const p = resolveParams(params, input), S = p.size, r = .012, THICK = .0012, BAR = S + .1;
  const pale = new Color(p.indigoColor).lerp(new Color('#9cc4e4'), .62);
  const b = new AssetBuilder(meta.id).zone('indigo', p.indigoColor).zone('white', p.whiteColor).zone('pale', '#' + pale.getHexString()).zone('wood', p.woodColor);

  // The top edge is pegged flat to the rail; folds open out below it.
  const on = (u: number, v: number, side: 1 | -1, lift = 0): Vector3Tuple =>
    [u * S, BAR + (v - .5) * S, r + THICK / 2 + (p.folds ? Math.sin((u + .5) * Math.PI * 2 * p.folds) * .024 / (1 + p.folds * .5) * (.5 - v) : 0) + side * (THICK / 2 + lift)];
  const cols = p.folds ? 30 : 2, rows = p.folds ? 2 : 1, cloth: Vector3Tuple[][] = [];
  const U = (i: number) => i / cols - .5, W = (j: number) => j / rows - .5;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) for (const s of [1, -1] as const) {
      const q = [on(U(i), W(j), s), on(U(i + 1), W(j), s), on(U(i + 1), W(j + 1), s), on(U(i), W(j + 1), s)];
      cloth.push(s > 0 ? q : q.reverse());
    }
    cloth.push([on(U(i), -.5, -1), on(U(i + 1), -.5, -1), on(U(i + 1), -.5, 1), on(U(i), -.5, 1)], [on(U(i), .5, 1), on(U(i + 1), .5, 1), on(U(i + 1), .5, -1), on(U(i), .5, -1)]);
  }
  for (let j = 0; j < rows; j++) cloth.push([on(.5, W(j), 1), on(.5, W(j), -1), on(.5, W(j + 1), -1), on(.5, W(j + 1), 1)], [on(-.5, W(j), -1), on(-.5, W(j), 1), on(-.5, W(j + 1), 1), on(-.5, W(j + 1), -1)]);
  b.add('cloth', quadMesh(cloth), 'indigo');

  const d = dyed(p.pattern);
  const print = (list: readonly Point2[][], lift: number) => triMesh(([1, -1] as const).flatMap(s => list.flatMap(q => {
    const v = q.map(([x, y]) => on(x, y, s, lift));
    return v.slice(2).map((c, i) => s > 0 ? [v[0]!, v[i + 1]!, c] : [v[0]!, c, v[i + 1]!]);
  })));
  b.add('half_dyed', print(d.pale, .0012), 'pale');
  b.add('resist_white', print(d.white, .0025), 'white');

  b.add('drying_rack', rack(S + .2, BAR, .3, r), 'wood');
  b.add('pegs', combine([-.46, -.23, 0, .23, .46].map(u => box([.016, .062, .036], [u * S, BAR - .008, .002]))), 'wood', { shade: 1.3 });
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
