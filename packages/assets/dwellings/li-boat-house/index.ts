import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, quadMesh, resolveParams, rod,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'li-boat-house', version: '0.1.0', category: 'dwellings', ethnicGroups: ['li'],
  name: { zh: '黎族船型屋', en: 'Li boat-shaped house' },
  summary: {
    zh: '海南东方的白查村里，八十多间茅草屋像倒扣的船伏在山谷中。拱形骨架用红藤、白藤扎牢，茅草一层压一层，几乎垂到地面。稻草和泥糊成山墙，门开在两端。船型屋有落地的，也有用短柱架高的。',
    en: 'More than eighty thatched houses lie in Baicha village, western Hainan, like boats turned upside down. Rattan ties an arched frame together and grass hangs in layers almost to the ground. Mud and straw close the ends, where the doors open. Some houses sit on the earth and others on short posts.',
  },
  tags: ['海南', '东方', '白查村', '茅草屋', '藤条', '泥墙', 'Hainan', 'Dongfang', 'Baicha', 'thatch', 'barrel vault'],
  dimensions: [5.2, 3.484, 10], triangleBudget: 5000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  floor: {
    type: 'choice', options: ['ground', 'raised'], default: 'ground', affects: 'geometry',
    label: { zh: '屋型', en: 'Type' },
    optionLabels: { ground: { zh: '落地式', en: 'On the ground' }, raised: { zh: '高架式', en: 'Raised' } },
    describe: { zh: '直接落地，或用短柱架起楼板。', en: 'Resting on the earth, or lifted on short posts.' },
  },
  length: {
    type: 'range', default: 10, min: 7, max: 14, step: .5, unit: 'm', affects: 'geometry',
    label: { zh: '屋长', en: 'Length' },
    describe: { zh: '拱顶从前到后的长度。', en: 'Length of the vault from front to back.' },
  },
  yard: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '门前物件', en: 'Things by the door' },
    describe: { zh: '门廊下的陶缸和柴堆。', en: 'A clay jar and stacked firewood under the porch.' },
  },
  thatchColor: { type: 'color', default: '#a08a57', label: { zh: '茅草', en: 'Thatch' }, describe: { zh: '新草偏黄，旧草偏灰。', en: 'Yellow when fresh, grey with age.' } },
  mudColor: { type: 'color', default: '#a5694a', label: { zh: '泥墙', en: 'Mud wall' }, describe: { zh: '红泥拌草的山墙。', en: 'Red mud mixed with straw.' } },
  woodColor: { type: 'color', default: '#6a4d35', label: { zh: '木竹骨架', en: 'Frame' }, describe: { zh: '柱、门和拱架的颜色。', en: 'Posts, door and arched frame.' } },
});

export type BoatHouseParams = ParamValues<typeof params>;
export const presets = {
  ground: {}, raised: { floor: 'raised' }, old: { thatchColor: '#847c6a', mudColor: '#8f6b52', yard: false },
} satisfies Record<string, Partial<BoatHouseParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  ground: { zh: '落地式', en: 'On the ground' }, raised: { zh: '高架式', en: 'Raised' }, old: { zh: '旧草屋', en: 'Weathered thatch' },
};

export function createAsset(input: Partial<BoatHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('thatch', p.thatchColor).zone('mud', p.mudColor).zone('wood', p.woodColor)
    .zone('rattan', '#c09a5b').zone('clay', '#7c4a36').zone('shadow', '#241b15');
  const raised = p.floor === 'raised', G = raised ? .95 : .14, h = p.length / 2, W = 2.3, H = 2.85, porch = 1.15;
  // The arch rises steeply from the eave and rounds over, like an upturned hull.
  const arch = (a: number, k = 0): [number, number] => {
    const c = Math.cos(a), s = Math.sin(a);
    return [(W + k) * Math.sign(c) * Math.abs(c) ** .8, G + .12 + (H + k) * s ** .92];
  };
  const COURSES = 6, tops: Vector3Tuple[][][] = [[], []], lips: Vector3Tuple[][] = [], ends: Vector3Tuple[][] = [], inside: Vector3Tuple[][] = [];
  const thick = .2, over = .1;
  for (const side of [1, -1]) {
    const push = (list: Vector3Tuple[][], q: Vector3Tuple[]) => list.push(side > 0 ? q : [...q].reverse());
    const at = (a: number, k: number, z: number): Vector3Tuple => { const [x, y] = arch(a, k); return [x * side, y, z]; };
    for (let i = 0; i < COURSES; i++) {
      // Two facets per course follow the curve; each course laps the one below.
      const a0 = i / COURSES * Math.PI / 2, a1 = (i + 1) / COURSES * Math.PI / 2, am = (a0 + a1) / 2;
      const zf = h;
      for (const [s, e, ks, ke] of [[a0, am, thick + over, thick + over * .5], [am, a1, thick + over * .5, thick]] as const) {
        for (let n = 0; n < 5; n++) {
          const z0 = zf - 2 * zf * n / 5, z1 = zf - 2 * zf * (n + 1) / 5;
          push(tops[(i + n) % 2]!, [at(s, ks, z0), at(s, ks, z1), at(e, ke, z1), at(e, ke, z0)]);
        }
        push(ends, [at(s, 0, zf), at(s, ks, zf), at(e, ke, zf), at(e, 0, zf)]);
        push(ends, [at(s, ks, -zf), at(s, 0, -zf), at(e, 0, -zf), at(e, ke, -zf)]);
        push(inside, [at(s, 0, -h), at(s, 0, h), at(e, 0, h), at(e, 0, -h)]);
      }
      push(lips, [at(a0, i ? thick - .02 : 0, -zf), at(a0, thick + over, -zf), at(a0, thick + over, zf), at(a0, i ? thick - .02 : 0, zf)]);
    }
  }
  b.add('thatch_courses', quadMesh(tops[0]!), 'thatch');
  b.add('thatch_courses_alternate', quadMesh(tops[1]!), 'thatch', { shade: .92 });
  b.add('thatch_edges', quadMesh(lips), 'thatch', { shade: .66 });
  b.add('thatch_ends', quadMesh(ends), 'thatch', { shade: .78 });
  b.add('vault_inside', quadMesh(inside), 'thatch', { shade: .42 });
  const crest = arch(Math.PI / 2, thick)[1];
  b.add('ridge_cap', combine([-1, 1].map((k) => box([.62, .1, 2 * h - .1], [0, 0, 0]).rotateZ(-k * .2).translate(k * .28, crest + .02, 0))), 'thatch', { shade: .82 });
  b.add('ridge_poles', combine([-.42, 0, .42].map((x) => rod([x, crest + (x ? .03 : .1), -h + .1], [x, crest + (x ? .03 : .1), h - .1], .035, 5))), 'rattan');
  b.add('ridge_ties', combine(Array.from({ length: 7 }, (_, i) => { const z = -h + .5 + (2 * h - 1) * i / 6; return [rod([-.55, crest - .02, z], [0, crest + .15, z], .025, 4), rod([0, crest + .15, z], [.55, crest - .02, z], .025, 4)]; }).flat()), 'rattan', { shade: .8 });

  // Gable walls sit back from the edge of the roof, leaving a sheltered porch.
  const wall: Point2[] = Array.from({ length: 13 }, (_, i) => arch(i / 12 * Math.PI, -.02));
  const floorY = G;
  b.add('gable_walls', combine([h - porch, -h + porch * .7].map((z) => extrudeFront([[wall[12]![0], floorY], [wall[0]![0], floorY], ...wall], .16).translate(0, 0, z))), 'mud');
  const zw = h - porch + .08;
  b.add('door_opening', box([.92, 1.78, .06], [-.25, floorY + .9, zw + .01]), 'shadow');
  b.add('door_frame', combine([box([.1, 1.86, .14], [-.76, floorY + .93, zw + .04]), box([.1, 1.86, .14], [.26, floorY + .93, zw + .04]), box([1.3, .1, .16], [-.25, floorY + 1.87, zw + .04]), box([1.2, .1, .2], [-.25, floorY + .05, zw + .05])]), 'wood');
  const boards = Array.from({ length: 4 }, (_, i) => box([.2, 1.72, .035], [.1 + i * .215, 0, 0]));
  const cleats = [-.56, .56].map(y => box([.81, .085, .04], [.42, y, -.035]));
  b.add('door_leaf', combine([...boards, ...cleats]).rotateY(-.95).translate(.26, floorY + .93, zw + .1), 'wood', { shade: 1.25 });
  b.add('wall_studs', combine([-1.45, .95, 1.6].map((x) => box([.06, 1.2, .05], [x, floorY + .62, zw + .02]))), 'wood', { shade: .85 });
  const zp = h - .22;
  const ribs = [zp, -zp].flatMap((z) => Array.from({ length: 12 }, (_, i) => { const [x0, y0] = arch(i / 12 * Math.PI, -.05), [x1, y1] = arch((i + 1) / 12 * Math.PI, -.05); return rod([x0, y0, z], [x1, y1, z], .045, 5); }));
  b.add('arched_ribs', combine(ribs), 'wood');
  b.add('porch_posts', combine([-1.75, 1.75].flatMap((x) => [zp, -zp].map((z) => rod([x, G - .05, z], [x, G + 1.95, z], .075, 6)))), 'wood');
  b.add('porch_tie_beam', combine([zp, -zp].map((z) => rod([-1.95, G + 1.8, z], [1.95, G + 1.8, z], .06, 6))), 'wood', { shade: .9 });
  if (raised) {
    b.add('floor', box([4.5, .14, 2 * h - .1], [0, G - .07, 0]), 'rattan', { shade: .8 });
    const zs = Array.from({ length: 5 }, (_, i) => -h + .5 + (2 * h - 1) * i / 4);
    b.add('floor_posts', combine(zs.flatMap((z) => [-1.95, 0, 1.95].map((x) => rod([x, 0, z], [x, G - .13, z], .1, 6)))), 'wood');
    b.add('floor_beams', combine([-1.95, 0, 1.95].map((x) => box([.14, .14, 2 * h - .2], [x, G - .19, 0]))), 'wood', { shade: .85 });
    b.add('steps', combine([0, 1, 2].map((i) => box([1.2, .08, .26], [-.25, G * (3 - i) / 4 - .04, h + .1 + i * .25]))), 'wood', { shade: 1.2 });
    b.add('step_rails', combine([-.8, .3].map((x) => rod([x, G - .08, h - .08], [x, .04, h + .86], .05, 5))), 'wood');
  } else b.add('floor', box([4.7, .14, 2 * h - .2], [0, .07, 0]), 'mud', { shade: .85 });
  if (p.yard) {
    const jar = [[0, .14], [.12, .23], [.34, .24], [.46, .14], [.5, .17]] as const;
    b.add('water_jar', quadMesh(jar.slice(1).flatMap(([y1, r1], i) => Array.from({ length: 10 }, (_, j): Vector3Tuple[] => {
      const [y0, r0] = jar[i]!, c = [1.35, h - .72] as const, q = (r: number, y: number, k: number): Vector3Tuple => { const a = k / 10 * Math.PI * 2; return [c[0] + r * Math.sin(a), G + y, c[1] + r * Math.cos(a)]; };
      return [q(r0, y0, j), q(r0, y0, j + 1), q(r1, y1, j + 1), q(r1, y1, j)];
    }))), 'clay');
    b.add('water_jar_lid', combine([rod([1.35, G + .47, h - .72], [1.35, G + .53, h - .72], .2, 10)]), 'wood');
    b.add('firewood', combine([[-1.62, .07], [-1.46, .07], [-1.3, .07], [-1.54, .167], [-1.38, .167]].map(([x, y]) => rod([x!, G + y!, h - .95], [x!, G + y!, h - .4], .072, 6))), 'wood', { shade: 1.35 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
