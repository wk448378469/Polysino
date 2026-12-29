/**
 * Uyghur qalun (卡龙琴): a plucked zither on a shallow box with one curved side.
 * Seen from above it is half a trapezoid: a long front edge, a short back edge, a
 * straight right end and an S-curved left side that carries wooden pegs, or iron
 * pins on a broad curved block. Sources: ./culture.md
 *
 * Meters, Y up. The long edge faces +Z; the strings run along X.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeShape, lathe, loft, quadMesh, resolveParams, rod, shapeFrom, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-qalun', version: '0.4.0', category: 'instruments', ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族卡龙琴', en: 'Uyghur qalun' },
  summary: {
    zh: '维吾尔族乐器里弦最多的一种，三十多根，两根一组。琴箱平放，右边是直的，左边弯成一道弧，弦也就从长到短排开。右手用拨片弹，左手拿一个小铁件在弦上按压、滑动，让声音打弯。它是刀郎木卡姆的主要乐器。',
    en: 'The Uyghur instrument with the most strings, over thirty of them in pairs. The box lies flat, straight at the right and curved at the left, so the strings grade from long to short. The right hand plucks with a pick while the left presses and slides a small piece of iron along the strings to bend the sound. It is a leading instrument of the Dolan muqam.',
  },
  tags: ['新疆', '喀什', '和田', '麦盖提', '弹拨', '木卡姆', '刀郎', 'Xinjiang', 'Kashgar', 'Hotan', 'plucked', 'muqam', 'Dolan', 'zither'],
  dimensions: [0.775, 0.17, 0.516], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', default: 'pegs', options: ['pegs', 'pins'], affects: 'geometry',
    optionLabels: { pegs: { zh: '木轴', en: 'Wooden pegs' }, pins: { zh: '铁钉轴', en: 'Iron pins' } },
    label: { zh: '弦轴', en: 'Tuning' },
    describe: { zh: '木轴从曲边两层伸出，每组弦有一个小木码立在宽木台上，面板上另有一道弯拱形的长琴码；铁钉轴竖在宽木条上，琴码是一根架在小木墩上的弯铁条。', en: 'Wooden pegs stick out of the curved side in two layers. Each pair has a small spool-shaped bridge on the broad curved block, and a long arched bridge follows the curve on the soundboard. Iron pins stand on a broad curved block, and one bent iron strip on little turned feet serves all the strings.' },
  },
  courses: {
    type: 'choice', default: 'sixteen', options: ['sixteen', 'eighteen'], affects: 'geometry',
    optionLabels: { sixteen: { zh: '十六组', en: 'Sixteen' }, eighteen: { zh: '十八组', en: 'Eighteen' } },
    label: { zh: '弦组', en: 'String pairs' },
    describe: { zh: '常见十六组或十八组，每组两根弦同音。', en: 'Usually sixteen or eighteen pairs, the two strings of each tuned alike.' },
  },
  carving: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '琴箱花纹', en: 'Box ornament' },
    describe: { zh: '琴箱侧板常有花纹，也有素面的。铁钉轴的那种，花纹在短边和曲边上。', en: 'The side of the box is often decorated, though plain ones exist too. With iron pins the ornament is on the short edge and along the curve.' },
  },
  bodyColor: { type: 'color', default: '#6b3622', label: { zh: '琴箱', en: 'Box' }, describe: { zh: '桑木或核桃木琴框。', en: 'Mulberry or walnut frame.' } },
  topColor: { type: 'color', default: '#c98f4c', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '松木面板。', en: 'Pine board.' } },
  boneColor: { type: 'color', default: '#eadfc4', label: { zh: '花纹与琴码', en: 'Ornament and bridges' }, describe: { zh: '前板花纹和小琴码。', en: 'Front ornament and the small bridges.' } },
  stringColor: { type: 'color', default: '#d6d2c4', label: { zh: '弦', en: 'Strings' }, describe: { zh: '钢丝弦或铜丝弦。', en: 'Steel or brass strings.' } },
});

export type UyghurQalunParams = ParamValues<typeof params>;
export const presets = {
  dolan: {},
  pins: { form: 'pins', bodyColor: '#6e2c1e', topColor: '#dcc391' },
  old: { carving: false, bodyColor: '#54463b', topColor: '#b98f50', boneColor: '#c9b187', stringColor: '#8f8a80' },
  eighteen: { courses: 'eighteen', bodyColor: '#8a4a2a', topColor: '#d8a85e' },
} satisfies Record<string, Partial<UyghurQalunParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  dolan: { zh: '花纹前板', en: 'Decorated' }, pins: { zh: '铁钉轴', en: 'Iron pins' }, old: { zh: '素面老琴', en: 'Old and plain' }, eighteen: { zh: '十八组弦', en: 'Eighteen pairs' },
};

const FRONT = .25, RIGHT = .36, TOP = .13, WALL = .012;
/** The curved left side from front to back: x, z. */
const CURVE: readonly Point2[] = [[-.36, .25], [-.356, .19], [-.336, .12], [-.286, .045], [-.202, -.03], [-.122, -.1], [-.078, -.175], [-.06, -.25]];
const edge = (z: number) => {
  const k = CURVE.findIndex(q => q[1] <= z), i = k < 0 ? CURVE.length - 1 : Math.max(1, k), u = CURVE[i - 1]!, v = CURVE[i]!;
  return u[0] + (v[0] - u[0]) * (z - u[1]) / (v[1] - u[1]);
};
/** Unit vector pointing out of the box through the curved side. */
const outward = (z: number): Point2 => {
  const s = (edge(z - .025) - edge(z + .025)) / .05, l = Math.hypot(1, s);
  return [-1 / l, -s / l];
};

/** The point at height z on a line parallel to the curve, d further in. */
const along = (z: number, d: number): Point2 => [edge(z) - d / outward(z)[0], z];

/** A level slab from an outline in x, z. */
const slab = (q: readonly Point2[], y: number, h: number, holes: Point2[][] = []): BufferGeometry =>
  extrudeShape(shapeFrom(q.map(([x, z]): Point2 => [x, -z]), holes.map(o => o.map(([x, z]): Point2 => [x, -z]))), h).rotateX(-Math.PI / 2).translate(0, y + h / 2, 0);

/** A thin three-sided wire through a few points, left open at its buried ends. */
const wire = (path: readonly Vector3Tuple[], r: number): BufferGeometry => {
  const rows = path.map(([x, y, z]) => [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6].map((a): Vector3Tuple => [x, y + r * Math.sin(a), z + r * Math.cos(a)]));
  return quadMesh(rows.slice(1).flatMap((next, i) => next.map((_, j) => { const m = (j + 1) % 3; return [rows[i]![j]!, rows[i]![m]!, next[m]!, next[j]!].reverse() as Vector3Tuple[]; })));
};

export function createAsset(input: Partial<UyghurQalunParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('top', p.topColor).zone('bone', p.boneColor).zone('string', p.stringColor).zone('dark', '#2b1913');
  const outline: Point2[] = [...CURVE, [RIGHT, -FRONT], [RIGHT, FRONT]];
  const inset = (d: number): Point2[] => CURVE.map(([x, z]): Point2 => {
    const c = Math.max(-FRONT + d, Math.min(FRONT - d, z)), [nx, nz] = outward(c);
    return [edge(c) - nx * d * (Math.abs(z) < FRONT ? 1 : 1.05), Math.abs(z) < FRONT ? c - nz * d : c];
  });

  // A hollow box: side walls, a bottom and a board pierced by a flower-shaped sound hole.
  b.add('resonator', combine([
    slab(outline, .006, TOP - .012, [[...inset(WALL), [RIGHT - WALL, -FRONT + WALL], [RIGHT - WALL, FRONT - WALL]]]),
    slab(outline, 0, .006),
  ]), 'body');
  const petals = Array.from({ length: 6 }, (_, k) => {
    const a = k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
    return ([[.01, 0], [.028, -.0095], [.044, 0], [.028, .0095]] as Point2[]).map(([d, e]): Point2 => [.1 + d * c - e * s, .04 + d * s + e * c]);
  });
  const pins = p.form === 'pins';
  b.add('soundboard', slab(outline, TOP - .006, .006, pins ? [] : petals), 'top');

  // The raised rail along the curve, and the tall straight one at the right end.
  const RAIL = .02, r = .0006;
  if (!pins) {
    // A broad block, highest along its outer lip where the strings cross.
    const cross = [[0, -.0003], [0, RAIL], [.007, RAIL], [.064, .0125], [.064, -.0003]] as const;
    const rows = CURVE.map(([, z]) => cross.map(([d, y]): Vector3Tuple => { const [x] = along(z, d); return [x, TOP + y, z]; }));
    const fan = (q: Vector3Tuple[]) => [1, 2, 3].map(j => [q[0]!, q[j]!, q[j + 1]!]);
    b.add('curved_rail', combine([
      quadMesh(rows.slice(1).flatMap((next, i) => next.map((_, j) => { const m = (j + 1) % 5; return [rows[i]![j]!, next[j]!, next[m]!, rows[i]![m]!].reverse() as Vector3Tuple[]; }))),
      triMesh([...fan([...rows[0]!].reverse()), ...fan(rows[rows.length - 1]!)]),
    ]), 'body', { shade: 1.12 });
  }
  b.add('right_rail', slab([[.326, -.254], [.366, -.254], [.366, .262], [.326, .262]], TOP - .004, .044), 'body', { shade: 1.12 });

  const n = p.courses === 'eighteen' ? 18 : 16, LONG = .29, END: Point2 = [.331, TOP + .0262], low = TOP + RAIL + r;
  /** Height of a string that crosses the curved rail at x = from. */
  const line = (from: number, x: number) => low + (END[1] - low) * (x - from) / (END[0] - from);
  if (pins) {
    // A lower strip holds the pins; a raised one beside it lifts the strings clear.
    const zs = CURVE.map(q => q[1]), band = (d0: number, d1: number): Point2[] => [...zs.map(z => along(z, d0)), ...zs.map(z => along(z, d1)).reverse()];
    b.add('pin_block', slab(band(0, .046), TOP - .0003, .0143), 'body', { shade: 1.2 });
    b.add('curved_rail', slab(band(.046, .098), TOP - .0003, RAIL + .0003), 'body', { shade: 1.08 });
    const REST = TOP + .036, at = (z: number, y: number): Vector3Tuple => { const [x] = along(z, .135); return [x, y, z]; };
    const pinList: BufferGeometry[] = [], wires: BufferGeometry[] = [];
    for (let i = 0; i < n; i++) for (const layer of [0, 1]) {
      const zz = .232 - .464 * i / (n - 1) + (layer ? .0036 : -.0036), [x] = along(zz, layer ? .034 : .013);
      pinList.push(rod([x, TOP + .012, zz], [x, TOP + .034, zz], .002, 3));
      wires.push(wire([[x, TOP + .0245, zz], at(zz, REST), [END[0], END[1], zz]], r));
    }
    b.add('tuning_pegs', combine(pinList), 'dark', { shade: 2.4 });
    b.add('strings', combine(wires), 'string');
    b.add('bridge', loft(Array.from({ length: 10 }, (_, i) => ({ at: at(.24 - .48 * i / 9, REST - .0035), rx: .0032, ry: .0011 })), { rect: true, side: [0, 1, 0] }), 'dark', { shade: 1.9 });
    b.add('bridge_feet', combine(Array.from({ length: 7 }, (_, i) => {
      const [x, , z] = at(.234 - .468 * i / 6, 0);
      return lathe([[0, -.0004], [.0105, -.0004], [.0072, .012], [.0098, .021], [0, .0318]], 6).translate(x, TOP, z);
    })), 'top', { shade: .78 });
    // Small round holes drilled in rings make a star; they are drawn on the board.
    const c: Point2 = [.17, .02];
    b.add('sound_holes', quadMesh([[16, .072, .15], [8, .048, 0], [8, .03, .4], [1, 0, 0]].flatMap(([m, R, t]) => Array.from({ length: m! }, (_, k) => {
      const q = k / m! * Math.PI * 2 + t!, d = R! * (m === 16 && k % 2 ? 1.22 : 1), x = c[0] + d * Math.cos(q), z = c[1] + d * Math.sin(q), y = TOP + .0004, e = .0024;
      return [[x - e, y, z], [x, y, z + e], [x + e, y, z], [x, y, z - e]] as Vector3Tuple[];
    }))), 'dark');
  } else {
    const pegs: BufferGeometry[] = [], strings: BufferGeometry[] = [], feet: BufferGeometry[] = [];
    for (let i = 0; i < n; i++) {
      const z = .232 - .464 * i / (n - 1);
      // One small movable bridge for each pair stands on the block; the strings pass its waist.
      const [bx] = along(z, .032), foot = TOP + .0125 + .0075 * (.064 - .032) / .057;
      feet.push(loft([[-.0006, .0046], [.0044, .003], [.0122, .0046]].map(([y, w]) => ({ at: [bx, foot + y!, z] as Vector3Tuple, rx: w!, ry: w! })), { rect: true, sides: 4 }));
      for (const layer of [0, 1]) {
        const zz = z + (layer ? .0036 : -.0036), x = edge(zz), [nx, nz] = outward(zz), y = layer ? TOP + .008 : TOP - .022;
        const out = (d: number, dy = 0): Vector3Tuple => [x + nx * d, y + dy, zz + nz * d];
        pegs.push(loft([{ at: out(-.01), rx: .0038, ry: .0036 }, { at: out(.05), rx: .0046, ry: .0018 }], { rect: true, side: [-nz, 0, nx] }));
        strings.push(wire([[...out(.007, .0036)], [x, low, zz], [END[0], END[1], zz]], r));
      }
    }
    b.add('tuning_pegs', combine(pegs), 'dark', { shade: 1.5 });
    b.add('movable_bridges', combine(feet), 'bone');
    // A long bridge follows the curve on the board, cut into arches below.
    const HAND = .104, tops = Array.from({ length: 8 }, (_, i) => { const z = .242 - .484 * i / 7, [x] = along(z, HAND); return [x, line(edge(z), x) - r * .6, z] as const; });
    b.add('arched_bridge', combine([
      loft(tops.map(([x, y, z]) => ({ at: [x, y - .0045, z] as Vector3Tuple, rx: .0034, ry: .0045 })), { rect: true, side: [1, 0, 0] }),
      quadMesh(tops.flatMap(([x, y, z], i) => {
        const e = i && i < 7 ? 0 : i ? .004 : -.004, ring = (h: number, w: number) => [[-.003, w], [.003, w], [.003, -w], [-.003, -w]].map(([u, v]): Vector3Tuple => [x + u!, h, z + e + v!]);
        const lo = ring(TOP - .0003, .004), hi = ring(y - .0085, .0065);
        return lo.map((_, j) => { const m = (j + 1) % 4; return [lo[j]!, lo[m]!, hi[m]!, hi[j]!]; });
      })),
    ]), 'body', { shade: 1.3 });
    b.add('bridge', loft([{ at: [LONG, TOP - .0004, 0], rx: .0075, ry: .242 }, { at: [LONG, line(-.2, LONG) - r * .6, 0], rx: .0015, ry: .24 }], { rect: true }), 'dark', { shade: 1.3 });
    b.add('strings', combine(strings), 'string');
  }

  if (p.carving && pins) {
    // The short edge faces the listener: ribbed rails and posts frame three stars.
    const X0 = -.054, X1 = .352, Z = -FRONT - .004, xs = [0, 1 / 3, 2 / 3, 1].map(t => X0 + (X1 - X0) * t);
    b.add('end_frame', combine([
      ...[.009, .121].map(y => rod([X0 - .004, y, Z], [X1 + .004, y, Z], .0075, 6)),
      ...xs.map(x => rod([x, .01, Z], [x, .12, Z], .0068, 6)),
    ]), 'body', { shade: 1.35 });
    b.add('end_stars', triMesh(xs.slice(1).flatMap((x, i) => {
      const m = (x + xs[i]!) / 2, q = (k: number, l: number): Vector3Tuple => [m + Math.cos(k * Math.PI / 8) * l, .065 + Math.sin(k * Math.PI / 8) * l, -FRONT - .0005];
      return Array.from({ length: 8 }, (_, k): Vector3Tuple[] => [q(2 * k - .8, .02), q(2 * k, .043), q(2 * k + .8, .02)].reverse());
    })), 'bone');
    // Slanting bone inlay runs along the curved side.
    b.add('curve_inlay', quadMesh(Array.from({ length: 34 }, (_, i) => {
      const z = (k: number) => FRONT - .012 - (2 * FRONT - .024) * (i + k) / 34, q = (k: number, y: number): Vector3Tuple => { const [nx, nz] = outward(z(k)); return [edge(z(k)) + nx * .0012, y, z(k) + nz * .0012]; };
      return [q(.1, TOP - .016), q(.6, TOP - .016), q(.95, TOP - .006), q(.45, TOP - .006)].reverse();
    })), 'bone');
  } else if (p.carving) {
    const frame = (g: number): Point2[] => [[-.345 + g, .012 + g], [.345 - g, .012 + g], [.345 - g, .118 - g], [-.345 + g, .118 - g]];
    const fan = (x: number) => [-2, -1, 0, 1, 2].map(k => {
      const a = Math.PI / 2 + k * .56, d = .205, at = (q: number, l: number): Point2 => [x + Math.cos(q) * l, .029 + Math.sin(q) * l];
      return triMesh([[at(a, .014), at(a - d, .068), at(a + d, .068)].map(([u, v]): Vector3Tuple => [u, v, FRONT + .0005])]);
    });
    b.add('front_ornament', combine([
      extrudeShape(shapeFrom(frame(0), [frame(.0055)]), .0016).translate(0, 0, FRONT + .0004),
      ...[-.17, .17].flatMap(fan),
    ]), 'bone');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p, courseLayout: { courses: n, stringsPerCourse: 2, totalStrings: n * 2 } });
}

export default createAsset;
