/**
 * Liangshan Yi painted wooden dish. See ./culture.md for the two silhouettes.
 * The profiles use millimetres and run continuously from the underside of
 * the hollow foot, around the lip and back to the centre of the dish.
 */
import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  polygonCap,
  quadMesh,
  polygonSide,
  polygonWall,
  resolveParams,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yi-lacquer-dish',
  version: '0.1.0',
  category: 'vessels',
  ethnicGroups: ['yi'],
  name: { zh: '彝族彩绘漆盘', en: 'Yi lacquer dish' },
  summary: {
    zh: '四川凉山喜德的漆器匠人把木料制成器胎，打磨后髹上黑漆，再用红、黄两色描绘纹样。这只盘子的口沿向外舒展，底下的圈足先收细，再向外撇开。换到矮足款，盘腹也随之变浅。两种轮廓参考中国民族博物馆的藏品，纹带为简化设计。',
    en: 'In Xide, Liangshan, artisans shape and polish wood, apply a black lacquer ground and paint it in red and yellow. A narrow stem flares into a hollow foot below the dish. The low-foot version has a shallower bowl. Both profiles draw on the Chinese Museum of Ethnology collection, with simplified painted bands.',
  },
  tags: ['lacquerware', 'liangshan', 'xide', 'dish', 'wood', 'tableware', '凉山', '喜德', '漆器', '高足盘', '矮足盘'],
  dimensions: [.28, .15, .28],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  foot: {
    type: 'choice', options: ['high', 'low'], default: 'high', affects: 'geometry',
    label: { zh: '器形', en: 'Profile' },
    optionLabels: { high: { zh: '高足敞口', en: 'Tall foot' }, low: { zh: '矮足浅腹', en: 'Low foot' } },
    describe: { zh: '高足款口沿外撇，矮足款盘身较浅、下腹更圆。', en: 'The tall dish flares at the lip. The low dish has a shallower bowl with a rounder belly.' },
  },
  diameter: {
    type: 'range', default: .28, min: .2, max: .36, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '盘口直径', en: 'Diameter' },
    describe: { zh: '按盘口直径等比缩放，尺寸为展示估值。', en: 'Scale the entire dish by its rim diameter. Dimensions are illustrative.' },
  },
  painted: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '彩绘纹带', en: 'Painted bands' },
    describe: { zh: '关闭彩绘，单看木胎髹黑后的轮廓和盘内深度。', en: 'Hide the colours to examine the black ground and depth of the bowl.' },
  },
  groundColor: {
    type: 'color', default: '#37302e', label: { zh: '底漆', en: 'Ground' },
    describe: { zh: '盘身和圈足的底色。', en: 'Base lacquer on the bowl and foot.' },
  },
  redColor: {
    type: 'color', default: '#d54128', label: { zh: '朱红', en: 'Vermilion' },
    describe: { zh: '口沿、外壁与盘心的红色。', en: 'Red paint at the rim, wall and centre.' },
  },
  yellowColor: {
    type: 'color', default: '#ffba3c', label: { zh: '石黄', en: 'Yellow' },
    describe: { zh: '在黑漆上勾出细线和折纹。', en: 'Narrow lines and angular motifs on the dark ground.' },
  },
});

export type YiLacquerDishParams = ParamValues<typeof params>;
export const presets = {
  tall: {},
  shallow: { foot: 'low' },
  ground: { painted: false },
} satisfies Record<string, Partial<YiLacquerDishParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  tall: { zh: '高足漆盘', en: 'Tall dish' },
  shallow: { zh: '矮足漆盘', en: 'Low dish' },
  ground: { zh: '黑漆素胎', en: 'Black ground' },
};

const sides = 32;
const triangles = (points: Vector3Tuple[]) =>
  new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(points.flat()), 3));

const profile = (...path: Point2[]) => combine(path.slice(1).map(([r, y], i) =>
  polygonWall(sides, path[i]![0], r, path[i]![1], y)));

// The coloured triangles replace the wall over this interval. A diamond
// spans two facets, with its widest point exactly on their common edge.
function paintedWall(b: AssetBuilder, lower: Point2, upper: Point2) {
  const black: Vector3Tuple[] = [], red: Vector3Tuple[] = [], yellow: Vector3Tuple[] = [];
  for (let i = 0; i < sides; i++) {
    // Reflect every other half and reverse its winding. Interpolate
    // directly on each flat face to keep neighbouring paint bands flush.
    const mirror = i % 2 === 1;
    const at = (u: number, v: number) => polygonSide(sides, i, mirror ? 1 - u : u,
      lower[0] + (upper[0] - lower[0]) * v, lower[1] + (upper[1] - lower[1]) * v);
    const tri = (zone: Vector3Tuple[], a: Vector3Tuple, c: Vector3Tuple, d: Vector3Tuple) =>
      zone.push(a, mirror ? d : c, mirror ? c : d);
    const tip = at(0, .5), inner = at(.38, .5);
    const bottom = at(1, .21), top = at(1, .79);
    tri(black, at(0, 0), at(1, 0), tip);
    tri(black, tip, at(1, 1), at(0, 1));
    tri(red, tip, at(1, 0), bottom);
    tri(red, tip, top, at(1, 1));
    tri(red, inner, bottom, top);
    tri(yellow, tip, bottom, inner);
    tri(yellow, tip, inner, top);
  }
  for (const [zone, points] of [['black', black], ['red', red], ['yellow', yellow]] as const) {
    b.add('wall_' + zone, triangles(points), zone);
  }
}

export function createAsset(input: Partial<YiLacquerDishParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('black', p.groundColor).zone('red', p.redColor).zone('yellow', p.yellowColor);
  const high = p.foot === 'high';
  const h = high ? 68 : 41;
  const y = high ? 150 : 100;
  const neck = high ? 31 : 39;
  const base = high ? 76 : 65;
  const red = p.painted ? 'red' : 'black';
  const yellow = p.painted ? 'yellow' : 'black';

  // The recessed underside is separate from the shallow food well above it.
  b.add('foot_hollow', combine([polygonCap(sides, neck - 7, h * .7, true),
    profile([neck - 7, h * .7], [neck, h * .33], [base - 9, 0])]), 'black', { shade: .65 });
  b.add('foot_ring', profile([base - 9, 0], [base, 0], [base, 5]), 'black');
  b.add('foot_stem', profile([base, 5], [neck + 14, h * .36], [neck + 3, h * .69], [neck, h]), 'black');
  const lower: Point2 = high ? [88, h + 16] : [91, h + 12];
  const upper: Point2 = high ? [118, y - 17] : [130, y - 13];
  const bandStart: Point2 = [lower[0] - 3, lower[1] - 5];
  b.add('dish_base', profile([neck, h], [high ? 77 : 68, h], bandStart), 'black');
  b.add('base_band', profile(bandStart, [lower[0] - 1, lower[1] - 2]), red);
  b.add('base_line', profile([lower[0] - 1, lower[1] - 2], lower), yellow);
  if (p.painted) paintedWall(b, lower, upper);
  else b.add('wall_black', profile(lower, upper), 'black');
  b.add('rim_line', profile(upper, [upper[0] + 4, upper[1] + 4]), yellow);
  b.add('rim_flare', profile([upper[0] + 4, upper[1] + 4], [139, y - 5]), 'black');
  b.add('rim', profile([139, y - 5], [139, y], [132, y]), red);
  b.add('inner_lip', profile([132, y], [126, y - 3]), yellow);
  const well: Point2 = [high ? 72 : 66, h + 10];
  const shoulder: Point2 = [high ? 105 : 112, y - 18];
  const lip: Point2 = [126, y - 3], line: Point2 = [well[0] - 4, h + 10];
  const innerWall: Vector3Tuple[] = [], wellLine: Vector3Tuple[] = [];
  // Alternate narrow radial marks with dark panels on the inside.
  const fields: Vector3Tuple[][] = [], rays: Vector3Tuple[][] = [];
  for (let i = 0; i < sides; i++) {
    const at = (t: number, [r, height]: Point2) => polygonSide(sides, i, t, r, height);
    const strip = (u: number, v: number) => [at(u, shoulder), at(v, shoulder), at(v, well), at(u, well)];
    // Match the split along both adjacent rings. Each edge has exactly
    // two incident faces after welding, including at every painted seam.
    const paint = p.painted && i % 2 === 0;
    const segments = paint ? [0, .38, .62, 1] : [0, 1];
    const fan = (out: Vector3Tuple[], a: Point2, edge: Point2, reverse: boolean) => {
      const from = at(0, a), to = at(1, a);
      out.push(from, reverse ? at(1, edge) : to, reverse ? to : at(1, edge));
      for (let j = 1; j < segments.length; j++) {
        const x = at(segments[j - 1]!, edge), z = at(segments[j]!, edge);
        out.push(from, reverse ? x : z, reverse ? z : x);
      }
    };
    fan(innerWall, lip, shoulder, false);
    fan(wellLine, line, well, true);
    if (paint) {
      fields.push(strip(0, .38), strip(.62, 1));
      rays.push(strip(.38, .62));
    } else fields.push(strip(0, 1));
  }
  b.add('inner_panels', quadMesh(fields), 'black');
  if (rays.length) b.add('inner_rays', quadMesh(rays), 'red');
  b.add('inner_wall', triangles(innerWall), 'black');
  b.add('well_line', triangles(wellLine), red);
  b.add('well', profile([well[0] - 4, h + 10], [40, h + 10]), 'black');
  b.add('center_ring', profile([40, h + 10], [37, h + 10]), yellow);
  b.add('center', polygonCap(sides, 37, h + 10), 'black');
  b.scale(p.diameter * Math.cos(Math.PI / sides) / (2 * 139));
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
