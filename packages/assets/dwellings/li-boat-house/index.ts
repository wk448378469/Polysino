import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, hash2, quadMesh, resolveParams, rock, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'li-boat-house', version: '0.2.0', category: 'dwellings', ethnicGroups: ['li'],
  name: { zh: '黎族船型屋', en: 'Li boat-shaped house' },
  summary: {
    zh: '海南东方的白查村里，八十多间茅草屋像倒扣的船伏在山谷中。拱形骨架用红藤、白藤扎牢，茅草一层压一层，低低地垂下来。红泥拌草筑墙，门开在两端。屋里三根高柱、六根矮柱一起撑着屋顶，三块石头支起一口灶。船型屋有落地的，也有用短柱架高的。',
    en: 'More than eighty thatched houses lie in Baicha village, western Hainan, like boats turned upside down. Rattan ties an arched frame together and grass hangs low in layers. The walls are mud mixed with straw, with doors at both ends. Inside, three tall posts and six short ones hold the roof, and three stones make the hearth. Some houses sit on the earth and others on short posts.',
  },
  tags: ['海南', '东方', '白查村', '茅草屋', '藤条', '泥墙', 'Hainan', 'Dongfang', 'Baicha', 'thatch', 'barrel vault'],
  dimensions: [5.963, 3.04, 10.198], triangleBudget: 5000, license: 'CC-BY-4.0',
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
  openRoof: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '揭开屋顶', en: 'Open roof' },
    describe: { zh: '揭开茅草，看拱形骨架、九根柱子和屋里的三石灶。', en: 'Take the grass off to see the arched frame, the nine posts and the three-stone hearth.' },
  },
  yard: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '门前物件', en: 'Things by the door' },
    describe: { zh: '檐下的陶缸和柴堆。', en: 'A clay jar and stacked firewood under the eaves.' },
  },
  thatchColor: { type: 'color', default: '#a08a57', label: { zh: '茅草', en: 'Thatch' }, describe: { zh: '新草偏黄，旧草偏灰。', en: 'Yellow when fresh, grey with age.' } },
  mudColor: { type: 'color', default: '#b79a72', label: { zh: '泥墙', en: 'Mud wall' }, describe: { zh: '泥拌草根筑的墙，干后发黄。', en: 'Mud mixed with grass roots, dry and yellowish.' } },
  woodColor: { type: 'color', default: '#6a4d35', label: { zh: '木竹骨架', en: 'Frame' }, describe: { zh: '柱、门和拱架的颜色。', en: 'Posts, door and arched frame.' } },
});

export type BoatHouseParams = ParamValues<typeof params>;
export const presets = {
  ground: {}, raised: { floor: 'raised' }, old: { thatchColor: '#847c6a', mudColor: '#9a8468', yard: false }, frame: { openRoof: true },
} satisfies Record<string, Partial<BoatHouseParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  ground: { zh: '落地式', en: 'On the ground' }, raised: { zh: '高架式', en: 'Raised' }, old: { zh: '旧草屋', en: 'Weathered thatch' }, frame: { zh: '屋架', en: 'Frame' },
};

export function createAsset(input: Partial<BoatHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('thatch', p.thatchColor).zone('mud', p.mudColor).zone('wood', p.woodColor)
    .zone('rattan', '#c09a5b').zone('clay', '#7c4a36').zone('shadow', '#241b15').zone('stone', '#77716a');
  const raised = p.floor === 'raised', G = raised ? .7 : .1, h = p.length / 2, OVER = .75, zw = h - OVER;
  // Half of the roof's cross-section, eave to ridge: a low, wide arch with a soft point.
  const arc: Point2[] = [[2.72, .8], [2.3, 1.4], [1.8, 1.92], [1.2, 2.36], [.6, 2.64], [0, 2.78]];
  const under = (x: number) => {
    const u = Math.abs(x);
    for (let i = 1; i < arc.length; i++) { const [x0, y0] = arc[i - 1]!, [x1, y1] = arc[i]!; if (u >= x1) return G + y0 + (y1 - y0) * (x0 - u) / (x0 - x1); }
    return G + arc[5]![1];
  };
  if (!p.openRoof) {
    const outer: Vector3Tuple[][] = [], alternate: Vector3Tuple[][] = [], inside: Vector3Tuple[][] = [], ends: Vector3Tuple[][] = [], fringe: Vector3Tuple[][] = [];
    // Offsets follow the bisector at every joint, so the courses meet without gaps.
    const normals = arc.map((_, i): Point2 => {
      if (i === arc.length - 1) return [0, 1];
      const [x0, y0] = arc[Math.max(0, i - 1)]!, [x1, y1] = arc[i + 1]!, l = Math.hypot(x1 - x0, y1 - y0);
      return [(y1 - y0) / l, (x0 - x1) / l];
    });
    const N = 5, tuft = Math.round(2 * h / .36);
    for (const side of [1, -1]) {
      const push = (list: Vector3Tuple[][], q: Vector3Tuple[]) => list.push(side > 0 ? q : [...q].reverse());
      for (let i = 0; i < N; i++) {
        const [xa, ya] = arc[i]!, [xb, yb] = arc[i + 1]!, l = Math.hypot(xb - xa, yb - ya);
        // Each course is thicker at its lower edge, so it laps over the one below.
        const lo = .24, hi = i === N - 1 ? .16 : .13;
        const dx = (xa - xb) / l, dy = (ya - yb) / l;
        const P = (j: number, k: number, z: number, along = 0): Vector3Tuple => [side * (arc[j]![0] + normals[j]![0] * k + dx * along), G + arc[j]![1] + normals[j]![1] * k + dy * along, z];
        const flare = (y: number) => h + .1 * (y - .8) / 2;
        const za = flare(ya), zb = flare(yb);
        for (let n = 0; n < 5; n++) {
          const t0 = 1 - 2 * n / 5, t1 = 1 - 2 * (n + 1) / 5;
          push((i + n) % 2 ? alternate : outer, [P(i, lo, za * t0), P(i, lo, za * t1), P(i + 1, hi, zb * t1), P(i + 1, hi, zb * t0)]);
        }
        push(inside, [P(i, 0, -za), P(i, 0, za), P(i + 1, 0, zb), P(i + 1, 0, -zb)]);
        for (const k of [1, -1]) {
          const q = [P(i, 0, k * za), P(i, lo, k * za), P(i + 1, hi, k * zb), P(i + 1, 0, k * zb)];
          push(ends, k > 0 ? q : [...q].reverse());
        }
        if (i) push(inside, [P(i, .1, -za), P(i, lo, -za), P(i, lo, za), P(i, .1, za)]);
        // Ragged grass tips along the lower edge of every course.
        for (let n = 0; n < tuft; n++) {
          const z0 = za * (1 - 2 * n / tuft), z1 = za * (1 - 2 * (n + 1) / tuft), d = (i ? .1 : .2) + .09 * hash2(n, i, side);
          const tip = P(i, i ? lo - .02 : lo * .5, (z0 + z1) / 2 + .05 * (hash2(i, n, side) - .5), d);
          push(fringe, [P(i, lo, z0), tip, P(i, lo, z1)]);
          push(fringe, [P(i, i ? .12 : 0, z1), tip, P(i, i ? .12 : 0, z0)]);
        }
      }
    }
    b.add('thatch_courses', quadMesh(outer), 'thatch');
    b.add('thatch_courses_alternate', quadMesh(alternate), 'thatch', { shade: .93 });
    b.add('thatch_fringe', triMesh(fringe), 'thatch', { shade: .8 });
    b.add('thatch_ends', quadMesh(ends), 'thatch', { shade: .72 });
    b.add('vault_inside', quadMesh(inside), 'thatch', { shade: .5 });
  }

  // Arched ribs with battens across them, tied under the grass.
  const ribZ = Array.from({ length: 7 }, (_, i) => -h + .12 + (2 * h - .24) * i / 6), drop = .05;
  const full = [...arc, ...arc.slice(0, -1).reverse().map(([x, y]): Point2 => [-x, y])];
  b.add('arched_ribs', combine(ribZ.flatMap(z => full.slice(1).map(([x, y], i) => { const [u, v] = full[i]!; return rod([u, G + v - drop, z], [x, G + y - drop, z], .035, 5); }))), 'wood');
  b.add('battens', combine(full.map(([x, y]) => rod([x, G + y - .02, -h + .02], [x, G + y - .02, h - .02], .026, 5))), 'rattan');

  // Three tall posts stand under the ridge and three short ones along each side.
  const zs = [-zw + .25, 0, zw - .25], low = 1.85, beamY = under(low) - .16;
  b.add('tall_posts', combine(zs.map(z => rod([0, G, z], [0, G + 2.6, z], .085, 7))), 'wood');
  b.add('short_posts', combine([-low, low].flatMap(x => zs.map(z => rod([x, G, z], [x, beamY, z], .075, 6)))), 'wood');
  b.add('roof_beams', combine([rod([0, G + 2.64, -h + .1], [0, G + 2.64, h - .1], .065, 6), ...[-low, low].map(x => rod([x, beamY, -h + .1], [x, beamY, h - .1], .06, 6))]), 'wood', { shade: .9 });

  // Mud walls: low along the sides, rising to the roof at each end around the door.
  const T = .14, W = 2.2, sideTop = under(W) - .12;
  b.add('side_walls', combine([-1, 1].map(k => box([T, sideTop - G, 2 * zw], [k * W, (sideTop + G) / 2, 0]))), 'mud');
  const D = { l: .35, r: 1.17, top: G + 1.68 }, edge = [-W - T / 2, -1.8, -1.2, -.6, 0, D.l], right = [D.r, 1.2, 1.8, W + T / 2];
  const top = (x: number) => under(x) - .09;
  const gable = [
    extrudeFront([[edge[0]!, G], [D.l, G], ...[...edge].reverse().map((x): Point2 => [x, top(x)])], T),
    extrudeFront([[D.r, G], [right[3]!, G], ...[...right].reverse().map((x): Point2 => [x, top(x)])], T),
    extrudeFront([[D.l, D.top], [D.r, D.top], [D.r, top(D.r)], [.6, top(.6)], [D.l, top(D.l)]], T),
  ];
  b.add('gable_walls', combine([1, -1].flatMap(k => gable.map(g => g.clone().translate(0, 0, k * zw)))), 'mud', { shade: 1.04 });
  const cx = (D.l + D.r) / 2, dw = D.r - D.l;
  b.add('door_frames', combine([1, -1].flatMap(k => [D.l + .035, D.r - .035].map(x => box([.07, D.top - G, T + .06], [x, (D.top + G) / 2, k * zw])).concat(box([dw + .2, .08, T + .08], [cx, D.top, k * zw])))), 'wood');
  const boards = Array.from({ length: 4 }, (_, i) => box([.165, 1.58, .03], [.1 + i * .17, 0, 0])), cleats = [-.5, .5].map(y => box([.66, .08, .035], [.355, y, -.032]));
  b.add('door_leaf', combine([...boards, ...cleats]).rotateY(1.85).translate(D.l + .06, G + .84, zw - .09), 'wood', { shade: 1.2 });
  b.add('window_opening', box([.42, .34, .02], [-.85, G + 1.4, zw + T / 2 + .002]), 'shadow');
  b.add('window_bars', combine([-.12, 0, .12].map(x => box([.045, .36, .03], [-.85 + x, G + 1.4, zw + T / 2 + .012]))), 'mud', { shade: .85 });

  // Three stones hold the pot over the fire.
  const hearth = [0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3 + .5; return rock(.13, i + 3).translate(-.95 + .23 * Math.sin(a), G + .06, -.7 + .23 * Math.cos(a)); });
  b.add('hearth_stones', combine(hearth), 'stone');
  if (raised) {
    b.add('floor', box([2 * W + .1, .12, 2 * h - .3], [0, G - .06, 0]), 'rattan', { shade: .8 });
    const zf = Array.from({ length: 5 }, (_, i) => -h + .5 + (2 * h - 1) * i / 4);
    b.add('floor_posts', combine(zf.flatMap((z) => [-1.95, 0, 1.95].map((x) => rod([x, 0, z], [x, G - .11, z], .1, 6)))), 'wood');
    b.add('floor_beams', combine([-1.95, 0, 1.95].map((x) => box([.14, .14, 2 * h - .4], [x, G - .17, 0]))), 'wood', { shade: .85 });
    b.add('steps', combine([0, 1, 2].map((i) => box([1.1, .07, .26], [cx, G * (3 - i) / 4 - .035, h - .02 + i * .25]))), 'wood', { shade: 1.2 });
    b.add('step_rails', combine([cx - .5, cx + .5].map((x) => rod([x, G - .08, h - .2], [x, .04, h + .72], .045, 5))), 'wood');
  } else b.add('floor', box([2 * W + .3, G, 2 * h - .7], [0, G / 2, 0]), 'mud', { shade: .82 });
  if (p.yard) {
    const jar = [[0, .14], [.12, .23], [.34, .24], [.46, .14], [.5, .17]] as const;
    b.add('water_jar', quadMesh(jar.slice(1).flatMap(([y1, r1], i) => Array.from({ length: 10 }, (_, j): Vector3Tuple[] => {
      const [y0, r0] = jar[i]!, c = [-1.45, h - .42] as const, q = (r: number, y: number, k: number): Vector3Tuple => { const a = k / 10 * Math.PI * 2; return [c[0] + r * Math.sin(a), G + y, c[1] + r * Math.cos(a)]; };
      return [q(r0, y0, j), q(r0, y0, j + 1), q(r1, y1, j + 1), q(r1, y1, j)];
    }))), 'clay');
    b.add('water_jar_lid', combine([rod([-1.45, G + .47, h - .42], [-1.45, G + .53, h - .42], .2, 10)]), 'wood');
    b.add('firewood', combine([[-1.62, .07], [-1.46, .07], [-1.3, .07], [-1.54, .167], [-1.38, .167]].map(([x, y]) => rod([x! + 3.2, G + y!, h - .66], [x! + 3.2, G + y!, h - .38], .072, 6))), 'wood', { shade: 1.35 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
