/**
 * Kazakh kobyz (库布孜): a bowed lute carved from one block, shaped like a ladle.
 * The round upper bowl stays open; skin covers the narrow lower half. Size and
 * layout follow a kobyz in the Oriental Musical Instruments Museum, Shanghai.
 * Sources: ./culture.md
 *
 * Meters, Y up, strings face +Z. Inside createAsset y = 0 is the foot of the body.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, bowlShell, box, combine, defineParams, extrudeShape, loft, plate, resolveParams, rod, shapeFrom,
  type AssetMeta, type BowlRing, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'kazakh-kobyz', version: '0.2.0', category: 'instruments', ethnicGroups: ['kazakh'],
  name: { zh: '哈萨克族库布孜', en: 'Kazakh kobyz' },
  summary: {
    zh: '一整块木头挖成的琴，样子像把大勺子。上半截圆圆地敞着口，下半截蒙皮，弦和弓毛都用马尾。拉的时候坐着，用双膝夹住琴身，手指不把弦按到琴杆上，只从侧面轻轻抵住。',
    en: 'Carved from a single block, it looks like a great ladle. The round upper half is left open and skin covers the lower half, while strings and bow are both horsehair. The seated player grips it between the knees and touches the strings from the side, never pressing them to the neck.',
  },
  tags: ['新疆', '伊犁', '拉弦', '马尾弦', '整木', 'Xinjiang', 'Ili', 'bowed', 'horsehair', 'carved'],
  dimensions: [0.541, 0.72, 0.163], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  inlay: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '琴头贝饰', en: 'Shell inlay' },
    describe: { zh: '琴头正面镶的贝片花。', en: 'A shell flower set into the front of the head.' },
  },
  bow: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '琴弓', en: 'Bow' },
    describe: { zh: '弯木弓，张马尾，在弦外拉。', en: 'A curved wooden bow strung with horsehair, played across the outside of the strings.' },
  },
  woodColor: { type: 'color', default: '#a86a32', label: { zh: '木色', en: 'Wood' }, describe: { zh: '整木挖成的琴身。', en: 'The body, carved from one block.' } },
  skinColor: { type: 'color', default: '#c9ae78', label: { zh: '蒙皮', en: 'Skin' }, describe: { zh: '骆驼羔皮或羊皮。', en: 'Camel-calf skin or sheepskin.' } },
  hairColor: { type: 'color', default: '#2a2421', label: { zh: '马尾', en: 'Horsehair' }, describe: { zh: '琴弦和弓毛，黑马尾或白马尾。', en: 'Strings and bow hair, from a black or white horse.' } },
});

export type KazakhKobyzParams = ParamValues<typeof params>;
export const presets = {
  honey: {},
  dark: { woodColor: '#5b3722', skinColor: '#b79a6a', hairColor: '#d9d0bd' },
  plain: { inlay: false, woodColor: '#8a5a34' },
} satisfies Record<string, Partial<KazakhKobyzParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  honey: { zh: '蜜色木', en: 'Honey wood' }, dark: { zh: '深木白马尾', en: 'Dark wood, white hair' }, plain: { zh: '素面', en: 'Plain' },
};

const BODY: readonly BowlRing[] = [
  [0, .027, .05], [.1, .038, .058], [.2, .05, .068], [.222, .066, .072], [.25, .083, .076], [.29, .0925, .077],
  [.325, .083, .07], [.35, .055, .052], [.366, .024, .034], [.374, .0135, .026],
];
const HOLLOW: readonly BowlRing[] = [[.2, .036, .05], [.222, .056, .06], [.25, .0725, .064], [.29, .0825, .066], [.325, .0725, .058], [.345, .046, .04]];
/** Edge of the open bowl, right side from the lower corner up to the notch, and the skin tongue between the lobes. */
const LOBE: Point2[] = [[.03, .219], [.042, .226], [.06, .242], [.0725, .265], [.077, .29], [.071, .313], [.054, .332], [.03, .339], [.012, .335], [0, .326]];
const TONGUE: Point2[] = [[0, .262], [.006, .25], [.012, .238], [.022, .226]];
/** A symmetric outline from its right half, listed bottom to top and ending on the axis. */
const whole = (q: Point2[]) => [...q, ...q.filter(([x]) => x > 0).map(([x, y]): Point2 => [-x, y]).reverse()];

export function createAsset(input: Partial<KazakhKobyzParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('skin', p.skinColor).zone('hair', p.hairColor)
    .zone('leather', '#6b2f22').zone('bone', '#e8dfc6').zone('shell', '#cfdcd8');
  const RIM = .005, NECK = .585, TOP = .7165; // the leather strap adds 3.5 mm at the foot

  // One carved block: outer skin, hollowed bowl, and a front rim with the open double lobe.
  b.add('body', bowlShell(BODY, 10, { open: true }).translate(0, 0, -RIM), 'wood');
  b.add('body_hollow', bowlShell(HOLLOW, 10, { open: true, inward: true }).translate(0, 0, -RIM), 'wood', { shade: .62 });
  const hole: Point2[] = [...whole(LOBE), ...TONGUE.slice(1).reverse().map(([x, y]): Point2 => [-x, y]), ...TONGUE];
  b.add('front_rim', extrudeShape(shapeFrom(whole(BODY.map(([y, w]): Point2 => [w, y])), [hole]), RIM).translate(0, 0, -RIM / 2), 'wood', { shade: 1.08 });
  b.add('skin', plate(whole([[.0272, 0], [.0382, .1], [.0502, .2], [.052, .204], [.042, .213], [.03, .2186], ...TONGUE.slice().reverse()]), -.0005, .0017), 'skin');

  b.add('neck', bowlShell([[.366, .0135, .026], [NECK + .002, .0135, .024]], 6), 'wood');

  // Five-sided head: a front board with two string holes over a frame that is open behind.
  const F = .002, head: Point2[] = [[-.039, NECK - .005], [.039, NECK - .005], [.0345, .688], [.024, .703], [0, TOP], [-.024, .703], [-.0345, .688]];
  const eye = (x: number): Point2[] => [[x - .0028, .5925], [x + .0028, .5925], [x + .0028, .6005], [x - .0028, .6005]];
  b.add('head', combine([
    extrudeShape(shapeFrom(head, [eye(-.0065), eye(.0065)]), .007).translate(0, 0, F - .0035),
    extrudeShape(shapeFrom(head, [[[-.024, .59], [.024, .59], [.021, .682], [-.021, .682]]]), .023).translate(0, 0, F - .0184),
  ]), 'wood');
  if (p.inlay) {
    const petal = (a: number, c: Point2, l: number, w: number): Point2[] => ([[0, 0], [l * .45, -w], [l, 0], [l * .45, w]] as Point2[]).map(([x, y]) => [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]);
    const c: Point2 = [0, .645], q = Math.PI / 4;
    b.add('head_inlay', combine([
      plate([[0, c[1] - .006], [.005, c[1]], [0, c[1] + .006], [-.005, c[1]]], F - .0003, .0009),
      ...[1, 3, 5, 7].map(k => plate(petal(k * q, [c[0] + Math.cos(k * q) * .006, c[1] + Math.sin(k * q) * .006], .018, .0042), F - .0003, .0009)),
      plate(petal(Math.PI / 2, [0, c[1] + .012], .017, .0035), F - .0003, .0009), plate(petal(-Math.PI / 2, [0, c[1] - .012], .017, .0035), F - .0003, .0009),
    ]), 'shell');
  }

  // Two paddle-shaped pegs pass right through the frame, the left one lower.
  const PZ = -.018, pegs = [[-1, .62], [1, .66]] as const;
  b.add('tuning_pegs', combine(pegs.flatMap(([k, y]) => [
    rod([-k * .042, y, PZ], [k * .046, y, PZ], .0042, 6),
    extrudeShape(shapeFrom((([[.044, -.006], [.053, -.011], [.09, -.011], [.099, -.004], [.099, .004], [.09, .011], [.053, .011], [.044, .006]] as Point2[])
      .map(([x, v]): Point2 => [x * k, y + v]))), .01).translate(0, 0, PZ),
  ])), 'wood', { shade: .85 });

  const BR = .123, CROWN = .0165, r = .0016;
  b.add('nut', box([.024, .004, .0062], [0, NECK - .0075, .0027]), 'bone');
  b.add('bridge', loft([{ at: [0, BR, .0006], rx: .017, ry: .0045 }, { at: [0, BR, CROWN], rx: .0115, ry: .0018 }], { rect: true }), 'wood', { shade: 1.2 });
  b.add('tailpiece', loft([[.064, .0085, .0095], [.03, .005, .0075], [-.0015, .0022, .0085], [-.002, -.012, .0085]].map(([y, z, w]) => ({ at: [0, y!, z!] as Vector3Tuple, rx: w!, ry: .0018 })), { rect: true }), 'leather');
  pegs.forEach(([k, y], i) => {
    const path: Vector3Tuple[] = [[k * .0055, .061, .0095], [k * .0065, BR, CROWN + r * .5], [k * .0065, NECK - .0075, .0058 + r * .5], [k * .0065, .5965, .003], [k * .0065, .5965, -.009], [k * .0065, y, PZ + .0045]];
    b.add(`string_${i + 1}`, combine(path.slice(1).map((v, j) => rod(path[j]!, v, r, 5))), 'hair');
  });

  if (p.bow) {
    // The hair lies on both strings, above the bridge and over the skin.
    const y = .172, slope = (.0058 - CROWN) / (NECK - .0075 - BR), z = CROWN + r * 1.5 + slope * (y - BR);
    const place = (g: BufferGeometry) => g.rotateX(-slope).rotateZ(.42).translate(0, y, z);
    b.add('bow_hair', place(box([.5, .006, .0016], [0, 0, .0006])), 'hair');
    const stick: [number, number, number][] = [[-.33, .012, .0052], [-.25, .0065, .0075], [-.17, .036, .0062], [-.02, .058, .0055], [.13, .044, .005], [.258, .001, .0042]];
    b.add('bow_stick', place(loft(stick.map(([x, d, w]) => ({ at: [x, 0, d] as Vector3Tuple, rx: w, ry: w })), { sides: 6, side: [0, 1, 0] })), 'wood', { shade: .6 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p, courseLayout: { courses: 2, stringsPerCourse: 1, totalStrings: 2, material: 'horsehair' } });
}

export default createAsset;
