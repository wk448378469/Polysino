import { Vector3, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, loft, quadMesh, resolveParams, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'dai-bamboo-house', version: '0.1.1', category: 'dwellings', ethnicGroups: ['dai'],
  name: { zh: '傣族竹楼', en: 'Dai stilt house' },
  summary: {
    zh: '西双版纳湿热多雨，傣族的竹楼用木柱把楼板托离地面。楼下堆放农具、拴养牲畜，楼上隔出堂屋和卧室。沿梯走上前廊，外侧还有一方露天的晒台，可以洗衣晾谷。屋顶又高又陡，深檐把雨水远远甩开。',
    en: 'In humid Xishuangbanna, Dai houses stand on rows of posts. Tools and animals shelter below while the family lives above, with a hall and bedrooms behind woven walls. Stairs lead to a covered porch and an open deck for washing and drying grain. The high, steep roof throws the rain well clear of the walls.',
  },
  tags: ['云南', '西双版纳', '干栏', '前廊', '晒台', '茅草', '缅瓦', 'Yunnan', 'Xishuangbanna', 'stilt house', 'bamboo', 'thatch'],
  dimensions: [14.34, 8.472, 10.701], triangleBudget: 5000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  roof: {
    type: 'choice', options: ['thatch', 'tile'], default: 'thatch', affects: 'geometry',
    label: { zh: '屋面', en: 'Roof' },
    optionLabels: { thatch: { zh: '茅草', en: 'Thatch' }, tile: { zh: '缅瓦', en: 'Flat tiles' } },
    describe: { zh: '厚茅草，或旧时只有头人家能用的薄平瓦。瓦顶的柱脚垫石础。', en: 'Thick thatch, or thin flat tiles once reserved for headmen. Tiled houses stand on stone plinths.' },
  },
  stilts: {
    type: 'range', default: 2, min: 1.6, max: 2.6, step: .1, unit: 'm', affects: 'geometry',
    label: { zh: '架空高度', en: 'Floor height' },
    describe: { zh: '楼板离地的高度，楼梯级数随之变化。', en: 'Height of the living floor. The stairs follow it.' },
  },
  deck: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '晒台', en: 'Drying deck' },
    describe: { zh: '前廊外侧的露天竹台。', en: 'The open bamboo platform beyond the porch.' },
  },
  roofColor: { type: 'color', default: '#8f7747', label: { zh: '屋顶', en: 'Roof colour' }, describe: { zh: '茅草或瓦的颜色。', en: 'Colour of the thatch or tiles.' } },
  wallColor: { type: 'color', default: '#c3a062', label: { zh: '竹墙', en: 'Walls' }, describe: { zh: '竹片斜拼的墙面。', en: 'Walls of split bamboo laid on the slant.' } },
  woodColor: { type: 'color', default: '#6b4a31', label: { zh: '木构', en: 'Timber' }, describe: { zh: '柱、梁、楼梯的颜色。', en: 'Posts, beams and stairs.' } },
});

export type DaiHouseParams = ParamValues<typeof params>;
export const presets = {
  thatch: {}, tile: { roof: 'tile', roofColor: '#7d4b3b', wallColor: '#8d6443', woodColor: '#56382a' }, noDeck: { deck: false },
} satisfies Record<string, Partial<DaiHouseParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  thatch: { zh: '茅草顶', en: 'Thatched' }, tile: { zh: '缅瓦木楼', en: 'Tiled timber house' }, noDeck: { zh: '不带晒台', en: 'Without deck' },
};

export function createAsset(input: Partial<DaiHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('roof', p.roofColor).zone('wall', p.wallColor).zone('wood', p.woodColor)
    .zone('bamboo', '#b7924f').zone('stone', '#928b80').zone('shadow', '#2a211a');
  const F = p.stilts, X = 5, Z = 3.3, porch = 2.75;
  const xs = [-5, -3, -1, 1, 3, 5], zs = [-3.3, -1.1, 1.1, 3.3];
  const eave = F + 1.75, plate = F + 2.25;
  // Twenty-four posts in a six by four grid carry both floor and roof; the outer ones end in its underside.
  b.add('posts', combine(xs.flatMap((x) => zs.map((z) => rod([x, p.roof === 'tile' ? .1 : 0, z], [x, plate + (Math.abs(z) > 2 ? .275 : Math.abs(x) > 4 ? .46 : .9), z], .12, 6, .1)))), 'wood');
  // Older rules kept stone plinths, like tiled roofs, from ordinary households.
  if (p.roof === 'tile') b.add('post_stones', combine(xs.flatMap((x) => zs.map((z) => box([.42, .16, .42], [x, .08, z])))), 'stone');
  b.add('floor_beams', combine([...zs.map((z) => box([10.5, .18, .14], [0, F - .22, z])), ...xs.map((x) => box([.14, .14, 7], [x, F - .1, 0]))]), 'wood', { shade: .85 });
  b.add('floor', box([10.6, .08, 7.2], [0, F, 0]), 'bamboo');
  b.add('wall_plates', combine([...[-Z, Z].map((z) => box([10.4, .14, .14], [0, plate - .05, z])), ...[-X, X].map((x) => box([.14, .14, 6.8], [x, plate - .05, 0]))]), 'wood');

  b.add('purlins', combine([-1.1, 1.1].map((z) => box([6.4, .13, .13], [0, plate + .92, z]))), 'wood', { shade: .85 });

  // Walls lean out a little towards the eaves. Split bamboo is laid on the
  // slant, so neighbouring panels meet in diamonds. Openings go right through.
  const f = F + .04, t = plate - .1, lean = .16;
  const light: Vector3Tuple[][] = [], dark: Vector3Tuple[][] = [], inside: Vector3Tuple[][] = [];
  type At = (u: number, y: number, k: number) => Vector3Tuple;
  const tilt = (y: number, k: number) => k + lean * (y - f) / (t - f);
  const front: At = (u, y, k) => [u, y, Z + tilt(y, k)];
  const back: At = (u, y, k) => [-u, y, -Z - tilt(y, k)];
  const end: At = (u, y, k) => [-X - tilt(y, k), y, u];
  const inner: At = (u, y, k) => [porch + tilt(y, k), y, -u];
  const span = (a: number, c: number, n: number) => Array.from({ length: n }, (_, i) => a + (c - a) * i / n);
  const wall = (at: At, us: number[], ys: number[], open: number[], rows: [number, number]) => {
    for (let i = 0; i + 1 < us.length; i++) for (let j = 0; j + 1 < ys.length; j++) {
      const q = (k: number) => [at(us[i]!, ys[j]!, k), at(us[i + 1]!, ys[j]!, k), at(us[i + 1]!, ys[j + 1]!, k), at(us[i]!, ys[j + 1]!, k)];
      const [o, n] = [q(.14), q(.09)] as [Vector3Tuple[], Vector3Tuple[]];
      const hole = (a: number, c: number) => open.includes(a) && c >= rows[0] && c < rows[1];
      if (hole(i, j)) continue;
      const [a, c, d, e] = o as [Vector3Tuple, Vector3Tuple, Vector3Tuple, Vector3Tuple];
      if ((i + j) % 2) { light.push([a, c, d]); dark.push([a, d, e]); } else { light.push([a, c, e]); dark.push([c, d, e]); }
      inside.push([n[1]!, n[0]!, n[3]!, n[2]!]);
      // Close the cut edge wherever the wall stops.
      const cut = (m: number, w: number) => inside.push([o[w]!, o[m]!, n[m]!, n[w]!]);
      if (j === 0 || hole(i, j - 1)) cut(0, 1);
      if (i + 2 === us.length || hole(i + 1, j)) cut(1, 2);
      if (j + 2 === ys.length || hole(i, j + 1)) cut(2, 3);
      if (i === 0 || hole(i - 1, j)) cut(3, 0);
    }
  };
  const e = .14, y1 = f + .6, y2 = f + 1.45, head = f + 1.78, level = [f, y1, y2, t];
  const windows: [At, number, number][] = [[front, -4.3, -3], [front, -1.2, .1], [end, -1.1, 1.1]];
  wall(front, [-X - e, -4.3, -3, ...span(-2.4, -1.2, 2), -1.2, .1, ...span(.75, porch, 3), porch], level, [1, 5], [1, 2]);
  wall(back, [...span(-porch, X + e, 12), X + e], level, [], [0, 0]);
  wall(end, [...span(-Z - e, -1.1, 3), -1.1, 1.1, ...span(1.83, Z + e, 2), Z + e], level, [3], [1, 2]);
  wall(inner, [...span(-Z - e, -.87, 4), -.87, .07, ...span(.75, Z + e, 4), Z + e], [f, f + .9, head, t], [4], [0, 2]);
  b.add('woven_walls', triMesh(light), 'wall');
  b.add('woven_walls_alternate', triMesh(dark), 'wall', { shade: .84 });
  b.add('wall_inside', quadMesh(inside), 'wall', { shade: .7 });
  const batten = (y: number) => { const o = tilt(y, e + .03); return [box([porch + X + .3, .07, .06], [(porch - X) / 2, y, Z + o]), box([porch + X + .3, .07, .06], [(porch - X) / 2, y, -Z - o]), box([.06, .07, 6.9], [-X - o, y, 0])]; };
  b.add('wall_battens', combine([f + .47, f + 1.6].flatMap(batten)), 'wood');
  b.add('window_frames', combine(windows.flatMap(([at, u0, u1]) => {
    const c = [at(u0, y1, .13), at(u1, y1, .13), at(u1, y2, .13), at(u0, y2, .13)];
    return c.map((q, i) => rod(q, c[(i + 1) % 4]!, .055, 4));
  })), 'wood');
  // Window bars spread like a fan from the middle of the sill.
  b.add('window_bars', combine(windows.flatMap(([at, u0, u1]) => {
    const m = (u0 + u1) / 2, w = (u1 - u0) / 2, h = y2 - y1, n = w > 1 ? 9 : 7;
    return Array.from({ length: n }, (_, i) => {
      const a = Math.PI * (i + 1) / (n + 1), k = Math.min(w / Math.abs(Math.cos(a) || 1e-9), h / Math.sin(a));
      return rod(at(m, y1, .115), at(m + Math.cos(a) * k, y1 + Math.sin(a) * k, .115), .02, 4);
    });
  })), 'bamboo');
  b.add('house_door_frame', combine([rod(inner(-.87, f, .13), inner(-.87, head, .13), .06, 4), rod(inner(.07, f, .13), inner(.07, head, .13), .06, 4), rod(inner(-.95, head, .13), inner(.15, head, .13), .06, 4)]), 'wood');
  // Inside, bedrooms lie behind a partition and the hall keeps the hearth.
  const wide = (x0: number, x1: number, h0: number, h1: number) => box([x1 - x0, h1 - h0, .05], [(x0 + x1) / 2, (h0 + h1) / 2, -1.1]);
  b.add('partition', combine([wide(-X - .05, .4, f, t), wide(1.3, porch + .1, f, t), wide(.4, 1.3, head, t)]), 'wall', { shade: .75 });
  b.add('hearth_frame', combine([box([1.2, .18, .09], [0, f + .09, .45]), box([1.2, .18, .09], [0, f + .09, -.45]), box([.09, .18, .81], [.555, f + .09, 0]), box([.09, .18, .81], [-.555, f + .09, 0])]), 'wood', { shade: 1.2 });
  b.add('hearth_ash', box([1.02, .1, .81], [0, f + .05, 0]), 'shadow');
  b.add('hearth_pot', combine([...[0, 1, 2].map((i) => { const a = i * Math.PI * 2 / 3; return rod([Math.sin(a) * .24, f + .09, Math.cos(a) * .24], [Math.sin(a) * .15, f + .4, Math.cos(a) * .15], .016, 4); }),
    loft([[.37, .1], [.44, .19], [.55, .17], [.62, .1]].map(([y, r]) => ({ at: [0, f + y!, 0] as Vector3Tuple, rx: r!, ry: r! })), { sides: 8 })]), 'stone', { shade: .5 });

  // Hipped skirt below, steep gabled roof above, laid in overlapping courses.
  const thatch = p.roof === 'thatch', lip = thatch ? .13 : .05, rows = thatch ? 4 : 6;
  const [ax, az, bx, bz] = [X + 1.25, Z + 1.35, X - .55, 2.2], yb = eave + 1.55, yr = yb + 2.55, rx = bx + .25;
  const tops: Vector3Tuple[][][] = [[], []], under: Vector3Tuple[][] = [], edges: Vector3Tuple[][] = [];
  const slope = (A: Vector3Tuple, B: Vector3Tuple, C: Vector3Tuple, D: Vector3Tuple, n: number) => {
    const [a, c, d, g] = [A, B, C, D].map((v) => new Vector3(...v)) as [Vector3, Vector3, Vector3, Vector3];
    const normal = new Vector3().crossVectors(c.clone().sub(a), g.clone().sub(a)).normalize();
    const L = (s: number, k: number): Vector3Tuple => a.clone().lerp(g, s).addScaledVector(normal, k).toArray();
    const R = (s: number, k: number): Vector3Tuple => c.clone().lerp(d, s).addScaledVector(normal, k).toArray();
    for (let i = 0; i < n; i++) {
      const [s0, s1] = [i / n, (i + 1) / n];
      tops[i % 2]!.push([L(s0, lip), R(s0, lip), R(s1, .02), L(s1, .02)]);
      edges.push([L(s0, i ? 0 : -.05), R(s0, i ? 0 : -.05), R(s0, lip), L(s0, lip)]);
      edges.push([L(s0, -.05), L(s0, lip), L(s1, .02), L(s1, -.05)], [R(s0, lip), R(s0, -.05), R(s1, -.05), R(s1, .02)]);
    }
    under.push([R(0, -.05), L(0, -.05), L(1, -.05), R(1, -.05)]);
  };
  const E: Vector3Tuple[] = [[-ax, eave, az], [ax, eave, az], [ax, eave, -az], [-ax, eave, -az]];
  const M: Vector3Tuple[] = [[-bx, yb, bz], [bx, yb, bz], [bx, yb, -bz], [-bx, yb, -bz]];
  for (let i = 0; i < 4; i++) slope(E[i]!, E[(i + 1) % 4]!, M[(i + 1) % 4]!, M[i]!, rows - 1);
  slope([-rx, yb - .1, bz + .1], [rx, yb - .1, bz + .1], [rx, yr, 0], [-rx, yr, 0], rows);
  slope([rx, yb - .1, -bz - .1], [-rx, yb - .1, -bz - .1], [-rx, yr, 0], [rx, yr, 0], rows);
  b.add('roof_courses', quadMesh(tops[0]!), 'roof');
  b.add('roof_courses_alternate', quadMesh(tops[1]!), 'roof', { shade: .9 });
  b.add('roof_course_edges', quadMesh(edges), 'roof', { shade: .68 });
  b.add('roof_underside', quadMesh(under), 'roof', { shade: .5 });
  b.add('gable_screens', triMesh([1, -1].flatMap((k) => {
    const g: Vector3Tuple[] = [[k * (bx - .05), yb - .1, k * bz], [k * (bx - .05), yb - .1, -k * bz], [k * (bx - .05), yr - .035, 0]];
    return [g, [g[0]!, g[2]!, g[1]!]];
  })), 'wall', { shade: .8 });
  b.add('hip_ridges', combine(E.map((q, i) => { const m = M[i]!; return loft([{ at: [q[0], q[1] + .06, q[2]], rx: .11, ry: .1 }, { at: [m[0], m[1] + .06, m[2]], rx: .11, ry: .1 }], { sides: 5 }); })), 'roof', { shade: .8 });
  b.add('ridge', loft([-rx - .1, 0, rx + .1].map((x) => ({ at: [x, yr + .05, 0] as Vector3Tuple, rx: thatch ? .24 : .14, ry: thatch ? .17 : .13 })), { sides: 6, side: [0, 0, 1] }), 'roof', { shade: .76 });
  // Boards close the gable edges. On a thatched roof they cross above the ridge.
  const reach = thatch ? 1.2 : 1;
  b.add('gable_boards', combine([1, -1].flatMap((k) => [1, -1].map((s) => {
    const x = k * (rx + (s > 0 ? .035 : .105)), z0 = bz + .18, y0 = yb - .16;
    return loft([{ at: [x, y0, s * z0], rx: .035, ry: .11 }, { at: [x, y0 + (yr + .02 - y0) * reach, s * z0 * (1 - reach)], rx: .035, ry: .085 }], { rect: true, side: [1, 0, 0] });
  }))), 'bamboo', { shade: .85 });
  if (thatch) {
    // Loose straw hangs in uneven points along the eaves.
    const straw: Vector3Tuple[][] = [];
    E.forEach((a, i) => {
      const c = E[(i + 1) % 4]!, n = i % 2 ? 24 : 32, out = [[0, 1], [1, 0], [0, -1], [-1, 0]][i]!;
      for (let k = 0; k < n; k++) {
        const at = (s: number, y: number, o: number): Vector3Tuple => [a[0] + (c[0] - a[0]) * s + out[0]! * o, eave + y, a[2] + (c[2] - a[2]) * s + out[1]! * o];
        const drop = .13 + .12 * ((k * 7 + i * 3) % 5) / 4;
        const q = [at(k / n, .02, 0), at((k + .5 + .3 * (k % 3 - 1)) / n, -drop, .05), at((k + 1) / n, .02, 0)] as [Vector3Tuple, Vector3Tuple, Vector3Tuple];
        straw.push(q, [q[2], q[1], q[0]]);
      }
    });
    b.add('eave_straw', triMesh(straw), 'roof', { shade: .8 });
  }

  // The porch keeps its rail except where the stairs arrive.
  const rail = (a: Vector3Tuple, c: Vector3Tuple, base = f) => {
    const len = Math.hypot(c[0] - a[0], c[2] - a[2]), n = Math.max(1, Math.round(len / .75));
    const mix = (s: number, y: number): Vector3Tuple => [a[0] + (c[0] - a[0]) * s, y, a[2] + (c[2] - a[2]) * s];
    return [rod(mix(0, F + .85), mix(1, F + .85), .045, 5), ...[.68, .16].map((y) => rod(mix(0, F + y), mix(1, F + y), .03, 4)),
      ...Array.from({ length: n }, (_, i) => [rod(mix(i / n, F + .16), mix((i + 1) / n, F + .68), .018, 3), rod(mix(i / n, F + .68), mix((i + 1) / n, F + .16), .018, 3)]).flat(), ...Array.from({ length: n + 1 }, (_, i) => rod(mix(i / n, base), mix(i / n, F + .85), .028, 4))];
  };
  const rails = [...rail([porch + .35, 0, Z + .15], [3.15, 0, Z + .15]), ...rail([5.15, 0, -Z - .1], [porch + .3, 0, -Z - .1])];
  const D = X + 3, dz: [number, number] = [-2.6, 1.6];
  if (p.deck) {
    b.add('deck_floor', combine(Array.from({ length: 9 }, (_, i) => box([(D - X - .3) / 9 - .03, .07, dz[1] - dz[0]], [X + .32 + (D - X - .3) * (i + .5) / 9, F - .05, (dz[0] + dz[1]) / 2]))), 'bamboo');
    b.add('deck_posts', combine([X + 1.4, D - .15].flatMap((x) => [dz[0] + .2, -.5, dz[1] - .2].map((z) => rod([x, 0, z], [x, F - .18, z], .085, 6)))), 'wood');
    b.add('deck_beams', combine([dz[0] + .2, -.5, dz[1] - .2].map((z) => box([D - X, .13, .11], [(D + X) / 2, F - .14, z]))), 'wood', { shade: .85 });
    // Keep the posts inside the deck edge and land them on the lower planks.
    const deckY = F - .015, left = X + .47, right = D - .13;
    const front = dz[1] - .03, back = dz[0] + .03;
    rails.push(...rail([left, 0, front], [right, 0, front], deckY),
      ...rail([right, 0, front], [right, 0, back], deckY),
      ...rail([right, 0, back], [left, 0, back], deckY),
      ...rail([5.2, 0, Z + .1], [5.2, 0, dz[1]]));
    b.add('water_jars', combine([[D - .5, -2.1], [D - .55, -1.5]].map(([x, z]) => loft([[.0, .13], [.14, .22], [.32, .2], [.42, .12], [.47, .15]].map(([y, r]) => ({ at: [x!, F - .015 + y!, z!] as Vector3Tuple, rx: r!, ry: r! })), { sides: 9 }))), 'stone', { shade: .75 });
  } else rails.push(...rail([5.2, 0, Z + .1], [5.2, 0, -Z]));
  b.add('railings', combine(rails), 'bamboo', { shade: .9 });
  const steps = Math.round(F / .22), run = 2.3, sx = 4.1, sz = Z + .3;
  const tread = (i: number): [number, number] => [F * (1 - i / steps), sz + run * i / steps];
  b.add('stair_treads', combine(Array.from({ length: steps - 1 }, (_, i) => { const [y, z] = tread(i + 1); return box([1.25, .06, .28], [sx, y, z]); })), 'wood', { shade: 1.2 });
  b.add('stair_stringers', combine([-.65, .65].map((d) => loft([{ at: [sx + d, F - .06, sz - .08], rx: .045, ry: .13 }, { at: [sx + d, .13 * Math.cos(Math.atan2(F - .14, run + .08)), sz + run], rx: .045, ry: .13 }], { rect: true }))), 'wood');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
