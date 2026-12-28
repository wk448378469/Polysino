import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, lathe, loft, quadMesh, resolveParams, ring, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'derung-blanket', version: '0.2.0', category: 'household', ethnicGroups: ['derung'],
  name: { zh: '独龙族独龙毯', en: 'Derung striped blanket' },
  summary: {
    zh: '独龙江边的妇女把经线一头挂上木桩，一头系在腰间，席地坐着织出五彩条纹。一条毯子宽约一米，长两米多，白天斜披在身上，夜里就当被子。织布的木刀、竹筒不过九件，装进竹箩便能带去邻居家接着织。',
    en: 'By the Dulong River, women hook one end of the warp to a stake and tie the other round the waist, then sit on the ground to weave bright stripes. The blanket is about a metre wide and two metres long. It is a cloak by day and bedding by night. The nine tools fit in a basket, so weaving can move to a neighbour’s porch.',
  },
  tags: ['云南', '贡山', '独龙江', '腰织机', '麻', '彩虹条纹', 'Yunnan', 'Gongshan', 'Dulong River', 'weaving', 'backstrap loom', 'hemp', 'stripes'],
  dimensions: [1.36, 1.314, 0.887], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  stripes: {
    type: 'choice', options: ['bright', 'hemp'], default: 'bright', affects: 'geometry',
    label: { zh: '条纹', en: 'Stripes' },
    optionLabels: { bright: { zh: '彩线密条', en: 'Close, bright' }, hemp: { zh: '麻白宽条', en: 'Broad, on hemp' } },
    describe: { zh: '用彩色毛线织成密排的细条，或在本色麻线间织几道宽条。', en: 'Close stripes in dyed wool, or broad ones set in natural hemp.' },
  },
  length: {
    type: 'range', default: 2.0, min: 1.8, max: 2.3, step: 0.05, unit: 'm', affects: 'geometry',
    label: { zh: '毯长', en: 'Length' },
    describe: { zh: '一般长两米多，宽约一米。', en: 'Usually a little over 2 m long and about 1 m wide.' },
  },
  tools: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '织具', en: 'Weaving tools' }, describe: { zh: '竹箩、纬刀、分经棍和卷布轴。', en: 'Basket, beater, warp rods and cloth beam.' } },
  fringe: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '流苏', en: 'Fringe' }, describe: { zh: '两端留出的经线头。', en: 'Warp ends left at both edges.' } },
  firstColor: { type: 'color', default: '#d8418f', label: { zh: '玫红条', en: 'Pink stripes' }, describe: { zh: '主要的彩条。', en: 'The main stripes.' } },
  secondColor: { type: 'color', default: '#4f9150', label: { zh: '绿条', en: 'Green stripes' }, describe: { zh: '第二种彩条。', en: 'The second stripe colour.' } },
  thirdColor: { type: 'color', default: '#e8a03a', label: { zh: '橙黄条', en: 'Orange stripes' }, describe: { zh: '第三种彩条。', en: 'The third stripe colour.' } },
  purpleColor: { type: 'color', default: '#7a3f92', label: { zh: '紫条', en: 'Purple stripes' }, describe: { zh: '只用在彩线密条里。', en: 'Used in the close, bright stripes only.' } },
  blueColor: { type: 'color', default: '#2f76b8', label: { zh: '蓝条', en: 'Blue stripes' }, describe: { zh: '只用在彩线密条里。', en: 'Used in the close, bright stripes only.' } },
  groundColor: { type: 'color', default: '#ece3cf', label: { zh: '麻白', en: 'Undyed hemp' }, describe: { zh: '本色麻线。', en: 'Natural hemp thread.' } },
});

export type DerungBlanketParams = ParamValues<typeof params>;
export const presets = {
  rainbow: {},
  red: { stripes: 'hemp', firstColor: '#c8352f', secondColor: '#2f7f5b', thirdColor: '#e2b23c' },
  hemp: { stripes: 'hemp', firstColor: '#7a3b2c', secondColor: '#3b3a38', thirdColor: '#b59152' },
} satisfies Record<string, Partial<DerungBlanketParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  rainbow: { zh: '彩虹条纹', en: 'Rainbow stripes' },
  red: { zh: '红绿宽条', en: 'Broad red and green' },
  hemp: { zh: '旧式麻毯', en: 'Older hemp' },
};

export function createAsset(input: Partial<DerungBlanketParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('first', p.firstColor).zone('second', p.secondColor).zone('third', p.thirdColor).zone('purple', p.purpleColor).zone('blue', p.blueColor).zone('ground', p.groundColor)
    .zone('dark', '#2a2830').zone('bamboo', '#b98f4c').zone('wood', '#7b5536');
  const W = 1, bar = 1.22, r = .022, fl = p.fringe ? .06 : 0, half = p.length / 2;
  // Stripes run the full length of the warp. Two loom widths are sewn together.
  const bright = p.stripes === 'bright', repeats = bright ? 4 : 2;
  const run = bright ? ['blue', 'first', 'second', 'ground', 'purple', 'dark', 'third', 'dark']
    : ['ground', 'first', 'third', 'first', 'ground', 'second', 'dark', 'third', 'second', 'ground', 'first', 'dark'];
  const parts = bright ? [1, 1.2, .9, .8, 1.1, .6, .25, .6] : [1.3, 1, .45, 1, .5, 1.1, .4, .5, 1.1, .5, 1.2, .5];
  const total = parts.reduce((a, c) => a + c, 0) * repeats, lots: Record<string, Vector3Tuple[][]> = {}, ends: Record<string, Vector3Tuple[][]> = {};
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
  for (let q = 0; q < run.length * repeats; q++) {
    const i = q % run.length, zone = run[i]!, w = W * parts[i]! / total, n = w > .045 ? 2 : 1;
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
  const names: Record<string, string> = { ground: 'hemp_stripes', first: 'main_stripes', second: 'green_stripes', third: 'thin_stripes', dark: 'dark_stripes', purple: 'purple_stripes', blue: 'blue_stripes' };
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
