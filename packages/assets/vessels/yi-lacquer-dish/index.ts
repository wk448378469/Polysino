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
  lathe,
  polygonCap,
  polygonSide,
  polygonWall,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yi-lacquer-dish',
  version: '0.4.1',
  category: 'vessels',
  ethnicGroups: ['yi'],
  name: { zh: '彝族彩绘漆盘', en: 'Yi lacquer dish' },
  summary: {
    zh: '四川凉山喜德的漆器匠人把木料制成器胎，打磨后髹上黑漆，再用红、黄两色描绘纹样。高足盘用来盛饭，口沿宽宽地向外翻，平平的盘底坐在一只细腰圈足上。盘里一圈圈弧形叫指甲纹。换到矮足款，盘腹也随之变浅。',
    en: 'In Xide, Liangshan, artisans shape and polish wood, apply a black lacquer ground and paint it in red and yellow. The tall dish serves rice. Its wide rim flares outwards and its flat underside sits on a slender, hollow foot. Rings of small arcs inside are known as the fingernail pattern. The low-foot version has a shallower bowl.',
  },
  tags: ['lacquerware', 'liangshan', 'xide', 'dish', 'wood', 'tableware', '凉山', '喜德', '漆器', '高足盘', '矮足盘'],
  dimensions: [0.299, 0.139, 0.299],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  foot: {
    type: 'choice', options: ['high', 'low', 'tray', 'set'], default: 'high', affects: 'geometry',
    label: { zh: '器形', en: 'Profile' },
    optionLabels: { high: { zh: '高足敞口', en: 'Tall foot' }, low: { zh: '矮足浅腹', en: 'Low foot' }, tray: { zh: '平底托盘', en: 'Flat tray' }, set: { zh: '整套酒具', en: 'Wine set' } },
    describe: { zh: '高足款口沿外撇，矮足款盘身较浅、下腹更圆。托盘没有足，用来放酒具；整套酒具是托盘上放八只高足小杯和一把酒壶，酒壶肩上的长管是吸酒用的。', en: 'The tall dish flares at the lip. The low dish has a shallower bowl with a rounder belly. The tray has no foot and carries a wine set. The full set adds eight footed cups and a jug with a drinking tube.' },
  },
  diameter: {
    type: 'range', default: .3, min: .2, max: .36, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '盘口直径', en: 'Diameter' },
    describe: { zh: '整只盘子随口径等比缩放。喜德一件高足盘的圈足宽 16.5 厘米，照片推算口径约 30 厘米。', en: 'The whole dish scales with its rim. A tall dish from Xide has a foot 16.5 cm wide, which puts its rim near 30 cm in the photograph.' },
  },
  painted: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '彩绘纹带', en: 'Painted bands' },
    describe: { zh: '关闭彩绘，单看木胎髹黑后的轮廓和盘内深度。', en: 'Hide the colours to examine the black ground and depth of the bowl.' },
  },
  groundColor: {
    type: 'color', default: '#37302e', label: { zh: '底漆', en: 'Ground' },
    describe: { zh: '盘内和圈足的底色。', en: 'Base lacquer inside the bowl and on the foot.' },
  },
  redColor: {
    type: 'color', default: '#d54128', label: { zh: '朱红', en: 'Vermilion' },
    describe: { zh: '口沿、外壁、足边与盘心的红色。', en: 'Red paint at the rim, wall, foot edge and centre.' },
  },
  yellowColor: {
    type: 'color', default: '#ffba3c', label: { zh: '石黄', en: 'Yellow' },
    describe: { zh: '勾出指甲纹和口沿的锯齿。', en: 'Outlines the fingernail arcs and the teeth round the rim.' },
  },
});

export type YiLacquerDishParams = ParamValues<typeof params>;
export const presets = {
  tall: {},
  shallow: { foot: 'low' },
  tray: { foot: 'tray', diameter: .28, yellowColor: '#cf9d4e' },
  set: { foot: 'set', diameter: .28, yellowColor: '#cf9d4e' },
  ground: { painted: false },
} satisfies Record<string, Partial<YiLacquerDishParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  tall: { zh: '高足漆盘', en: 'Tall dish' },
  shallow: { zh: '矮足漆盘', en: 'Low dish' },
  tray: { zh: '酒具托盘', en: 'Wine tray' },
  set: { zh: '整套酒具', en: 'Wine set' },
  ground: { zh: '黑漆素胎', en: 'Black ground' },
};

const sides = 32;
const triangles = (points: Vector3Tuple[]) =>
  new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(points.flat()), 3));

const profile = (...path: Point2[]) => combine(path.slice(1).map(([r, y], i) =>
  polygonWall(sides, path[i]![0], r, path[i]![1], y)));

type Flat = [number, number][];
// Paint divides the facets themselves. Each arc spans two facets, so every
// other one is mirrored and its winding reversed. All splits fall inside a
// facet or on an edge shared with its mirror image, which keeps the shell closed.
function paint(from: Point2, to: Point2, pieces: Flat[], mirrored = true) {
  const out: Vector3Tuple[] = [];
  for (let i = 0; i < sides; i++) {
    const mirror = mirrored && i % 2 === 1;
    const at = ([u, v]: [number, number]) => polygonSide(sides, i, mirror ? 1 - u : u,
      from[0] + (to[0] - from[0]) * v, from[1] + (to[1] - from[1]) * v);
    for (const piece of pieces) for (const j of mirror ? [0, 2, 1] : [0, 1, 2]) out.push(at(piece[j]!));
  }
  return triangles(out);
}
// Fingernail pattern: a round-ended field with a yellow point rising on each side.
const NAIL: Flat[] = [[[0, 0], [1, 0], [.76, .8]], [[0, 0], [.76, .8], [0, .93]]];
const BETWEEN: Flat[] = [[[1, 0], [1, 1], [.76, .8]], [[.76, .8], [1, 1], [0, 1]], [[.76, .8], [0, 1], [0, .93]]];
// One tooth to a facet round the rim.
const TOOTH: Flat[] = [[[0, 0], [1, 0], [.5, .85]]];
const GAPS: Flat[] = [[[1, 0], [1, 1], [.5, .85]], [[.5, .85], [1, 1], [0, 1]], [[.5, .85], [0, 1], [0, 0]]];

export function createAsset(input: Partial<YiLacquerDishParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('black', p.groundColor).zone('red', p.redColor).zone('yellow', p.yellowColor).zone('wood', '#c79a63');
  const red = p.painted ? 'red' : 'black', yellow = p.painted ? 'yellow' : 'black';
  const finish = () => {
    b.scale(p.diameter * Math.cos(Math.PI / sides) / 300);
    b.centerOnGround();
    return b.finish({ assetId: meta.id, params: p });
  };
  const teeth = (from: Point2, to: Point2) => {
    if (!p.painted) return void b.add('rim_top', profile(from, to), 'black');
    b.add('rim_teeth', paint(from, to, TOOTH, false), 'red');
    b.add('rim_gaps', paint(from, to, GAPS, false), 'yellow');
  };
  if (p.foot === 'tray' || p.foot === 'set') {
    // A flat board with a broad rim, black outside, as under a wine set in the photograph.
    // Under the full set its curves take fewer faces, to leave room for the cups.
    const full = p.foot === 'set';
    b.add('tray_base', polygonCap(sides, 100, 0, true), 'black', { shade: .65 });
    b.add('tray_wall', full ? profile([100, 0], [140, 17], [150, 33]) : profile([100, 0], [124, 8], [143, 21], [150, 30], [150, 33]), 'black');
    teeth([150, 33], [125, 31]);
    b.add('tray_inside', full ? profile([125, 31], [118, 16]) : profile([125, 31], [119, 17], [109, 16]), 'black');
    const ring = full ? 114 : 105;
    b.add('tray_line', profile([full ? 118 : 109, 16], [ring, 16]), red);
    if (p.painted) {
      b.add('tray_arcs', paint([ring, 16], [62, 16], NAIL), 'black');
      b.add('tray_points', paint([ring, 16], [62, 16], BETWEEN), 'red');
    } else b.add('tray_arcs', profile([ring, 16], [62, 16]), 'black');
    b.add('tray_center', polygonCap(sides, 62, 16), 'black');
    if (full) {
      const FLOOR = 16;
      // Eight cups stand in front of the jug, placed as in the photograph.
      const spots = [[31, 78], [86, 20], [31, -8], [76, -52]].flatMap(([x, z]) => [[x!, z!], [-x!, z!]]);
      const cups = (path: Point2[]) => combine(spots.map(([x, z]) => lathe(path, 8).translate(x!, FLOOR, z!)));
      b.add('cup_feet', cups([[0, 0], [24, 0]]), 'black', { shade: .65 });
      b.add('cup_foot_edges', cups([[24, 0], [21.5, 5]]), red);
      b.add('cup_bowls', cups([[21.5, 5], [6.5, 32], [28, 46], [30, 64]]), 'black');
      b.add('cup_rims', cups([[30, 64], [30, 76], [27, 76]]), red);
      b.add('cup_insides', cups([[27, 76], [22, 47], [0, 45]]), red, { shade: .9 });

      // A round-bellied jug with ringed neck, a drinking tube slanting from the shoulder and a bare
      // wooden knob. Such jugs are filled through a hole in the bottom, so the top does not open.
      const jug = (path: Point2[], n = 10) => lathe(path, n).translate(0, FLOOR, -80);
      b.add('jug_body', combine([jug([[0, 0], [22, 0], [13, 22], [33, 36], [43, 60]]), jug([[43, 65], [38, 84]]), jug([[34, 90], [15, 101], [14, 108]])]), 'black');
      b.add('jug_bands', combine([jug([[43, 60], [43, 65]]), jug([[38, 84], [34, 90]])]), red);
      b.add('jug_collar', jug([[14, 108], [27, 111], [27, 114], [11, 118], [17, 128]]), 'black');
      b.add('jug_neck_ring', jug([[17, 128], [16, 133]]), red);
      b.add('jug_neck_top', jug([[16, 133], [12, 140], [0, 140]]), 'black');
      b.add('jug_knob', jug([[0, 140], [14.5, 140], [9, 158], [6, 179], [0, 182]], 7), 'wood');
      b.add('jug_tube', rod([-22, FLOOR + 88, -80], [-70, FLOOR + 143, -80], 3.4, 6), red);
    }
    return finish();
  }
  // Outline in millimetres for a rim 300 mm across. The tall one follows the dish from Xide.
  const o: Record<'hollow' | 'foot' | 'stem' | 'wall' | 'inside', Point2[]> = p.foot === 'high' ? {
    hollow: [[18, 52], [24, 30], [73, 0]],
    foot: [[73, 0], [82, 0], [82, 6], [47, 21]],
    stem: [[47, 21], [27, 57], [32, 75]],
    wall: [[32, 75], [88, 75], [97, 98], [100, 102], [146, 133], [150, 140]],
    inside: [[150, 140], [133, 137], [99, 112], [95, 110], [78, 84], [38, 84], [13, 84]],
  } : {
    hollow: [[30, 30], [40, 18], [61, 0]],
    foot: [[61, 0], [70, 0], [70, 6], [54, 16]],
    stem: [[54, 16], [43, 36], [42, 44]],
    wall: [[42, 44], [74, 44], [98, 60], [102, 64], [146, 101], [150, 108]],
    inside: [[150, 108], [133, 105], [106, 81], [102, 78], [74, 54], [38, 54], [13, 54]],
  };
  const nails = (name: string, from: Point2, to: Point2, field: string) => {
    if (!p.painted) return void b.add(name + '_black', profile(from, to), 'black');
    b.add(`${name}_${field}`, paint(from, to, NAIL), field);
    b.add(name + '_yellow', paint(from, to, BETWEEN), 'yellow');
  };
  const { hollow, foot, stem, wall, inside } = o;
  // The recessed underside is separate from the shallow food well above it.
  b.add('foot_hollow', combine([polygonCap(sides, hollow[0]![0], hollow[0]![1], true), profile(...hollow)]), 'black', { shade: .65 });
  b.add('foot_ring', profile(foot[0]!, foot[1]!), 'black');
  b.add('foot_edge', profile(foot[1]!, foot[2]!), red);
  nails('foot', foot[2]!, foot[3]!, 'black');
  nails('drops', stem[0]!, stem[1]!, 'black');
  b.add('foot_stem', profile(stem[1]!, stem[2]!), yellow);
  b.add('dish_base', profile(wall[0]!, wall[1]!), yellow);
  nails('wall', wall[1]!, wall[2]!, 'red');
  b.add('wall_line', profile(wall[2]!, wall[3]!), 'black');
  b.add('rim_flare', profile(wall[3]!, wall[4]!), red);
  b.add('rim', profile(wall[4]!, wall[5]!), red);
  teeth(inside[0]!, inside[1]!);
  nails('inner_flare', inside[1]!, inside[2]!, 'black');
  b.add('inner_line', profile(inside[2]!, inside[3]!), red);
  nails('inner_wall', inside[3]!, inside[4]!, 'black');
  nails('well', inside[4]!, inside[5]!, 'black');
  b.add('center_ring', profile(inside[5]!, inside[6]!), yellow);
  b.add('center', polygonCap(sides, inside[6]![0], inside[6]![1]), red);
  return finish();
}

export default createAsset;
