/**
 * Uyghur qalun (卡龙琴): a plucked zither on a shallow box with one curved side.
 * Seen from above it is half a trapezoid: a long front edge, a short back edge, a
 * straight right end and an S-curved left side that carries the pegs. Sources: ./culture.md
 *
 * Meters, Y up. The long edge faces +Z; the strings run along X.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeShape, loft, plate, resolveParams, shapeFrom,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-qalun', version: '0.2.0', category: 'instruments', ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族卡龙琴', en: 'Uyghur qalun' },
  summary: {
    zh: '维吾尔族乐器里弦最多的一种，三十多根，两根一组。琴箱平放，右边是直的，左边弯成一道弧，弦也就从长到短排开。右手用拨片弹，左手拿一个小铁件在弦上按压、滑动，让声音打弯。它是刀郎木卡姆的主要乐器。',
    en: 'The Uyghur instrument with the most strings, over thirty of them in pairs. The box lies flat, straight at the right and curved at the left, so the strings grade from long to short. The right hand plucks with a pick while the left presses and slides a small piece of iron along the strings to bend the sound. It is a leading instrument of the Dolan muqam.',
  },
  tags: ['新疆', '喀什', '和田', '麦盖提', '弹拨', '木卡姆', '刀郎', 'Xinjiang', 'Kashgar', 'Hotan', 'plucked', 'muqam', 'Dolan', 'zither'],
  dimensions: [0.775, 0.17, 0.516], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  courses: {
    type: 'choice', default: 'sixteen', options: ['sixteen', 'eighteen'], affects: 'geometry',
    optionLabels: { sixteen: { zh: '十六组', en: 'Sixteen' }, eighteen: { zh: '十八组', en: 'Eighteen' } },
    label: { zh: '弦组', en: 'String pairs' },
    describe: { zh: '常见十六组或十八组，每组两根弦同音。', en: 'Usually sixteen or eighteen pairs, the two strings of each tuned alike.' },
  },
  carving: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '前板花纹', en: 'Front ornament' },
    describe: { zh: '琴箱前板常有花纹，也有素面的。', en: 'The front panel is often decorated, though plain ones exist too.' },
  },
  bodyColor: { type: 'color', default: '#6b3622', label: { zh: '琴箱', en: 'Box' }, describe: { zh: '桑木或核桃木琴框。', en: 'Mulberry or walnut frame.' } },
  topColor: { type: 'color', default: '#c98f4c', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '松木面板。', en: 'Pine board.' } },
  boneColor: { type: 'color', default: '#eadfc4', label: { zh: '花纹与琴码', en: 'Ornament and bridges' }, describe: { zh: '前板花纹和小琴码。', en: 'Front ornament and the small bridges.' } },
  stringColor: { type: 'color', default: '#d6d2c4', label: { zh: '弦', en: 'Strings' }, describe: { zh: '钢丝弦或铜丝弦。', en: 'Steel or brass strings.' } },
});

export type UyghurQalunParams = ParamValues<typeof params>;
export const presets = {
  dolan: {},
  old: { carving: false, bodyColor: '#33231d', topColor: '#54392c', stringColor: '#b9a77f' },
  eighteen: { courses: 'eighteen', bodyColor: '#8a4a2a', topColor: '#d8a85e' },
} satisfies Record<string, Partial<UyghurQalunParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  dolan: { zh: '花纹前板', en: 'Decorated' }, old: { zh: '素面老琴', en: 'Old and plain' }, eighteen: { zh: '十八组弦', en: 'Eighteen pairs' },
};

const FRONT = .25, RIGHT = .36, TOP = .13, WALL = .012;
/** The curved left side from front to back: x, z. */
const CURVE: readonly Point2[] = [[-.36, .25], [-.356, .19], [-.336, .12], [-.286, .045], [-.202, -.03], [-.122, -.1], [-.078, -.175], [-.06, -.25]];
const edge = (z: number) => {
  const i = Math.min(CURVE.length - 1, Math.max(1, CURVE.findIndex(q => q[1] <= z))), u = CURVE[i - 1]!, v = CURVE[i]!;
  return u[0] + (v[0] - u[0]) * (z - u[1]) / (v[1] - u[1]);
};
/** Unit vector pointing out of the box through the curved side. */
const outward = (z: number): Point2 => {
  const s = (edge(z - .025) - edge(z + .025)) / .05, l = Math.hypot(1, s);
  return [-1 / l, -s / l];
};

/** A level slab from an outline in x, z. */
const slab = (q: readonly Point2[], y: number, h: number, holes: Point2[][] = []): BufferGeometry =>
  extrudeShape(shapeFrom(q.map(([x, z]): Point2 => [x, -z]), holes.map(o => o.map(([x, z]): Point2 => [x, -z]))), h).rotateX(-Math.PI / 2).translate(0, y + h / 2, 0);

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
  b.add('soundboard', slab(outline, TOP - .006, .006, petals), 'top');

  // The raised rail along the curve, and the tall straight one at the right end.
  const RAIL = .02, r = .0006;
  b.add('curved_rail', slab([...CURVE, ...inset(.024).reverse()], TOP - .0003, RAIL + .0003), 'body', { shade: 1.12 });
  b.add('right_rail', slab([[.326, -.254], [.366, -.254], [.366, .262], [.326, .262]], TOP - .004, .044), 'body', { shade: 1.12 });

  const n = p.courses === 'eighteen' ? 18 : 16, LONG = .29, END: Point2 = [.331, TOP + .0262], low = TOP + RAIL + r;
  /** Height of a string that crosses the curved rail at x = from. */
  const line = (from: number, x: number) => low + (END[1] - low) * (x - from) / (END[0] - from);
  const pegs: BufferGeometry[] = [], strings: BufferGeometry[] = [], feet: BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const z = .232 - .464 * i / (n - 1);
    // One small movable bridge under each pair, following the curve.
    const bx = edge(z) + .062, h = line(edge(z), bx) - r * .6;
    feet.push(loft([{ at: [bx, TOP - .0003, z], rx: .0062, ry: .0085 }, { at: [bx, h, z], rx: .0014, ry: .0065 }], { rect: true, sides: 4 }));
    for (const layer of [0, 1]) {
      const zz = z + (layer ? .0036 : -.0036), x = edge(zz), [nx, nz] = outward(zz), y = layer ? TOP + .008 : TOP - .022;
      const out = (d: number, dy = 0): Vector3Tuple => [x + nx * d, y + dy, zz + nz * d];
      pegs.push(loft([{ at: out(-.01), rx: .0028, ry: .0034 }, { at: out(.05), rx: .0068, ry: .0042 }], { rect: true, side: [-nz, 0, nx] }));
      strings.push(loft(([[...out(.007, .0036)], [x, low, zz], [END[0], END[1], zz]] as Vector3Tuple[]).map(at => ({ at, rx: r, ry: r })), { sides: 3, side: [0, 0, 1] }));
    }
  }
  b.add('tuning_pegs', combine(pegs), 'dark', { shade: 1.5 });
  b.add('movable_bridges', combine(feet), 'bone');
  b.add('bridge', loft([{ at: [LONG, TOP - .0004, 0], rx: .0075, ry: .242 }, { at: [LONG, line(-.2, LONG) - r * .6, 0], rx: .0015, ry: .24 }], { rect: true }), 'dark', { shade: 1.3 });
  b.add('strings', combine(strings), 'string');

  if (p.carving) {
    const frame = (g: number): Point2[] => [[-.345 + g, .012 + g], [.345 - g, .012 + g], [.345 - g, .118 - g], [-.345 + g, .118 - g]];
    const fan = (x: number) => [-2, -1, 0, 1, 2].map(k => {
      const a = Math.PI / 2 + k * .56, d = .205, at = (q: number, l: number): Point2 => [x + Math.cos(q) * l, .029 + Math.sin(q) * l];
      return plate([at(a, .014), at(a - d, .068), at(a + d, .068)], FRONT - .0004, .0016);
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
