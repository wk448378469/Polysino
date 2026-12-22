import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, lathe, loft, quadMesh, resolveParams, ring, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'derung-blanket', version: '0.1.0', category: 'household', ethnicGroups: ['derung'],
  name: { zh: '独龙族独龙毯', en: 'Derung striped blanket' },
  summary: {
    zh: '独龙江边的妇女把经线一头挂上木桩，一头系在腰间，席地坐着织出五彩条纹。一条毯子宽约一米，长两米多，白天斜披在身上，夜里就当被子。织布的木刀、竹筒不过九件，装进竹箩便能带去邻居家接着织。',
    en: 'By the Dulong River, women hook one end of the warp to a stake and tie the other round the waist, then sit on the ground to weave bright stripes. The blanket is about a metre wide and two metres long. It is a cloak by day and bedding by night. The nine tools fit in a basket, so weaving can move to a neighbour’s porch.',
  },
  tags: ['云南', '贡山', '独龙江', '腰织机', '麻', '彩虹条纹', 'Yunnan', 'Gongshan', 'Dulong River', 'weaving', 'backstrap loom', 'hemp', 'stripes'],
  dimensions: [1.36, 1.314, 0.887], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range', default: 2.0, min: 1.8, max: 2.3, step: 0.05, unit: 'm', affects: 'geometry',
    label: { zh: '毯长', en: 'Length' },
    describe: { zh: '一般长两米多，宽约一米。', en: 'Usually a little over 2 m long and about 1 m wide.' },
  },
  tools: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '织具', en: 'Weaving tools' }, describe: { zh: '竹箩、纬刀、分经棍和卷布轴。', en: 'Basket, beater, warp rods and cloth beam.' } },
  fringe: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '流苏', en: 'Fringe' }, describe: { zh: '两端留出的经线头。', en: 'Warp ends left at both edges.' } },
  firstColor: { type: 'color', default: '#c8352f', label: { zh: '红条', en: 'Red stripes' }, describe: { zh: '主要的彩条。', en: 'The main stripes.' } },
  secondColor: { type: 'color', default: '#2f7f5b', label: { zh: '绿条', en: 'Green stripes' }, describe: { zh: '第二种彩条。', en: 'The second stripe colour.' } },
  thirdColor: { type: 'color', default: '#e2b23c', label: { zh: '黄条', en: 'Yellow stripes' }, describe: { zh: '第三种彩条。', en: 'The third stripe colour.' } },
  groundColor: { type: 'color', default: '#ece3cf', label: { zh: '麻白', en: 'Undyed hemp' }, describe: { zh: '本色麻线。', en: 'Natural hemp thread.' } },
});

export type DerungBlanketParams = ParamValues<typeof params>;
export const presets = {
  rainbow: {},
  hemp: { firstColor: '#7a3b2c', secondColor: '#3b3a38', thirdColor: '#b59152', tools: true },
  blue: { firstColor: '#7a3f92', secondColor: '#2f66a8', thirdColor: '#e07b39', tools: false },
} satisfies Record<string, Partial<DerungBlanketParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  rainbow: { zh: '彩虹条纹', en: 'Rainbow stripes' },
  hemp: { zh: '旧式麻毯', en: 'Older hemp' },
  blue: { zh: '蓝紫条纹', en: 'Blue and violet' },
};

export function createAsset(input: Partial<DerungBlanketParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('first', p.firstColor).zone('second', p.secondColor).zone('third', p.thirdColor).zone('ground', p.groundColor)
    .zone('dark', '#2a2830').zone('bamboo', '#b98f4c').zone('wood', '#7b5536');
  const W = 1, bar = 1.22, r = .022, fl = p.fringe ? .06 : 0, half = p.length / 2;
  // Stripes run the full length of the warp. Two loom widths are sewn together.
  const run = ['ground', 'first', 'third', 'first', 'ground', 'second', 'dark', 'third', 'second', 'ground', 'first', 'dark'] as const;
  const parts = [1.3, 1, .45, 1, .5, 1.1, .4, .5, 1.1, .5, 1.2, .5];
  const total = parts.reduce((a, c) => a + c, 0) * 2, lots: Record<string, Vector3Tuple[][]> = {}, ends: Record<string, Vector3Tuple[][]> = {};
  // Path of the cloth: up the front, over the pole, down the back.
  const front = half * 1.04, rear = half * .96;
  const path = [-front, -front * .66, -front * .33, -.05, 0, .05, rear * .33, rear * .66, rear];
  const at = (x: number, s: number, o: number): Vector3Tuple => {
    const d = Math.max(0, Math.abs(s) - .05), k = Math.min(1, d / .5), fold = Math.sin(x * 21 + .6) * .017 * k + Math.sin(x * 9) * .012 * k, side = s < 0 ? 1 : -1;
    if (s === 0) return [x, bar + r + o, 0];
    return [x * (1 - .025 * k), bar - d, side * (r + .002 + o + .025 * k) + fold];
  };
  const T = .0045;
  let x0 = -W / 2;
  for (let q = 0; q < 24; q++) {
    const i = q % 12, zone = run[i]!, w = W * parts[i]! / total, n = w > .045 ? 2 : 1;
    const list = lots[zone] ??= [], cut = ends[zone] ??= [];
    for (let c = 0; c < n; c++) {
      const [a, e] = [x0 + w * c / n, x0 + w * (c + 1) / n];
      for (let j = 0; j < path.length - 1; j++) {
        const [s, t] = [path[j]!, path[j + 1]!];
        list.push([at(a, s, T), at(e, s, T), at(e, t, T), at(a, t, T)]);
        if (j < 3 || j > 4) list.push([at(e, s, 0), at(a, s, 0), at(a, t, 0), at(e, t, 0)]);
      }
      const [s, t] = [path[0]!, path[path.length - 1]!];
      list.push([at(a, s, 0), at(e, s, 0), at(e, s, T), at(a, s, T)], [at(e, t, 0), at(a, t, 0), at(a, t, T), at(e, t, T)]);
      if (fl) for (const v of [s, t]) { const m = (a + e) / 2, g = (e - a) * .3, [l0, r0, tip] = [at(m - g, v, T / 2), at(m + g, v, T / 2), at(m, v, T / 2)]; tip[1] -= fl; cut.push([l0, tip, r0], [r0, tip, l0]); }
    }
    x0 += w;
  }
  const names: Record<string, string> = { ground: 'hemp_stripes', first: 'red_stripes', second: 'green_stripes', third: 'yellow_stripes', dark: 'dark_stripes' };
  for (const zone of Object.keys(lots)) {
    b.add(names[zone]!, quadMesh(lots[zone]!), zone);
    if (fl) b.add(names[zone]! + '_fringe', triMesh(ends[zone]!), zone, { shade: .9 });
  }
  b.add('rail', combine([rod([-.68, bar, 0], [.68, bar, 0], r, 8), ...[-.62, 0.62].flatMap(x => [rod([x, .004, .26], [x, bar + .09, -.03], .017, 6), rod([x, .004, -.26], [x, bar + .09, .03], .017, 6)])]), 'bamboo');
  if (p.tools) {
    // Tools lie in and beside an open basket in front of the cloth.
    const bx = .46, bz = .47;
    b.add('basket', lathe([[.09, .0], [.11, .02], [.135, .16], [.14, .165], [.128, .165], [.104, .024], [0, .02]], 12).translate(bx, 0, bz), 'bamboo', { shade: 1.12 });
    b.add('basket_bands', combine([.05, .11].map(y => ring(.1 + y * .16, .122 + y * .17, y, y + .012, 12).translate(bx, 0, bz))), 'wood');
    b.add('weaving_rods', combine([[-.05, .02, -.1], [.03, .05, .06], [.06, -.03, .13]].map(([x, z, d]) => rod([bx + x! * .8, .022, bz + z!], [bx + x! + d!, .42, bz + z!], .008, 6))), 'bamboo');
    b.add('beater', loft([[-.5, .012, .006], [-.44, .03, .009], [.12, .03, .009], [.2, .006, .005]].map(([x, w, h]) => ({ at: [x!, .0079, .5] as Vector3Tuple, rx: w!, ry: h! })), { sides: 6, side: [0, 0, 1] }), 'wood');
    b.add('cloth_beam', combine([rod([-.5, .02, .4], [.16, .02, .4], .017, 8), box([.04, .046, .046], [-.5, .023, .4]), box([.04, .046, .046], [.16, .023, .4])]), 'wood', { shade: 1.2 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
