/**
 * Waist fiddle of the Lisu (傈僳族吉吱, 腰胡): a two-string fiddle hollowed from
 * one piece of wood, with a flat tapering soundboard, a rounded back and a tail
 * post that is tucked into the belt. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the soundboard facing +Z. Proportions
 * are fractions of the full length L.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeShape, lathe, loft, quadMesh, resolveParams, ring, rod, shapeFrom,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'lisu-waist-fiddle', version: '0.1.1', category: 'instruments', ethnicGroups: ['lisu'],
  name: { zh: '傈僳族吉吱', en: 'Lisu waist fiddle' },
  summary: {
    zh: '一整块香樟木或枫木挖成的两弦琴，背面圆，正面蒙一片上窄下宽的松木板。底下伸出一截尾柱，站着拉琴时插进腰带里，所以汉语也叫它「腰胡」。弓是一根弯竹拴上马尾，样子像弩弓。',
    en: 'A two-string fiddle hollowed from a single block of camphor or maple, round at the back, with a pine board that widens toward the foot. Standing players tuck the post at the bottom into the belt, which gives it its Chinese name, “waist fiddle”. The bow is a bent strip of bamboo strung with horsehair, much like a crossbow.',
  },
  tags: ['云南', '怒江', '维西', '呃吱', '腰胡', '二弦', '拉弦乐器', 'Yunnan', 'Nujiang', 'Weixi', 'fiddle', 'bowed', 'string'],
  dimensions: [0.373, 0.45, 0.084], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range', default: 0.45, min: 0.3, max: 0.6, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '全长', en: 'Length' },
    describe: { zh: '多为 45 厘米左右，小的 30，大的 60。', en: 'Usually about 45 cm, from 30 up to 60.' },
  },
  holes: {
    type: 'choice', options: ['diamond', 'triangle'], default: 'diamond', affects: 'geometry',
    label: { zh: '音孔', en: 'Sound holes' },
    optionLabels: { diamond: { zh: '菱形九孔', en: 'Diamond of nine' }, triangle: { zh: '三角七孔', en: 'Triangle of seven' } },
    describe: { zh: '馆藏的两把琴各用一种排法。', en: 'Each arrangement is seen on one of two museum fiddles.' },
  },
  bow: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '琴弓', en: 'Bow' },
    describe: { zh: '弯竹拴马尾，搭在两根弦上。', en: 'Bent bamboo and horsehair, laid across both strings.' },
  },
  woodColor: { type: 'color', default: '#33231d', label: { zh: '琴身', en: 'Body' }, describe: { zh: '琴头、琴颈、琴背和尾柱。', en: 'Head, neck, back and tail post.' } },
  faceColor: { type: 'color', default: '#b58c60', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '松木面板的颜色。', en: 'Color of the pine board.' } },
  bowColor: { type: 'color', default: '#b9944f', label: { zh: '竹弓', en: 'Bamboo bow' }, describe: { zh: '弓杆的颜色。', en: 'Color of the bow stick.' } },
});

export type LisuWaistFiddleParams = ParamValues<typeof params>;
export const presets = {
  dark: {},
  plain: { holes: 'triangle', woodColor: '#8a5a35', faceColor: '#d3ac74' },
  small: { length: 0.32, bow: false, holes: 'triangle' },
} satisfies Record<string, Partial<LisuWaistFiddleParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  dark: { zh: '黑漆琴', en: 'Dark' },
  plain: { zh: '木色琴', en: 'Bare wood' },
  small: { zh: '小琴', en: 'Small' },
};

const ARC = 6;
type Section = { y: number; w: number; d: number };
/** Flat in front (z = front), rounded behind. */
const arc = (s: Section, front: number) => Array.from({ length: ARC + 1 }, (_, j): Vector3Tuple => {
  const t = (j / ARC) * Math.PI;
  return [Math.cos(t) * s.w, s.y, front - Math.sin(t) * s.d];
});
const skin = (rows: Vector3Tuple[][], flip = false) => rows.slice(1).flatMap((hi, i) => hi.slice(1).map((_, j) => {
  const lo = rows[i]!;
  const q = [lo[j]!, lo[j + 1]!, hi[j + 1]!, hi[j]!];
  return flip ? q.reverse() : q;
}));
/** Closes the end of a rounded section; `up` faces +Y. */
const lid = (row: Vector3Tuple[], up: boolean) => [0, 1, 2].map((j) => {
  const q = [row[j]!, row[ARC - j]!, row[ARC - j - 1]!, row[j + 1]!];
  return up ? q.reverse() : q;
});

export function createAsset(input: Partial<LisuWaistFiddleParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('face', p.faceColor).zone('bow', p.bowColor)
    .zone('lining', '#8c2f25').zone('bridge', '#d8b67c').zone('string', '#c3c0b6').zone('hair', '#e9e2d0');
  const L = p.length;
  const y0 = 0.19 * L, y1 = 0.59 * L, nutY = 0.86 * L; // foot and top of the soundboard, nut
  const front = 0.0035; // the soundboard is 3.5 mm thick and lies on the rim at z = 0
  const wall = 0.012 * L;

  // The bowl is hollowed from the block; rim, inside and outside all close. Its sides bow outward.
  const HALF = 0.112, STEPS = [0, 0.3, 0.65, 1], TOP = STEPS.length - 1;
  const half = (t: number) => (HALF - 0.056 * t + 0.036 * t * (1 - t)) * L;
  const at = (t: number): Section => ({ y: y0 + (y1 - y0) * t, w: half(t), d: (0.066 - 0.018 * t) * L });
  const outer = STEPS.map((t) => arc(at(t), 0));
  const inner = [0.04, 0.3, 0.65, 0.94].map((t) => { const s = at(t); return arc({ y: s.y, w: s.w - wall, d: s.d - wall }, 0); });
  const edge = (r: Vector3Tuple[][], k: number) => r.map((q) => q[k ? ARC : 0]!);
  const [or, ol, ir, il] = [edge(outer, 0), edge(outer, 1), edge(inner, 0), edge(inner, 1)];
  const rim: Vector3Tuple[][] = [
    ...STEPS.slice(1).flatMap((_, i) => [[ir[i]!, or[i]!, or[i + 1]!, ir[i + 1]!], [ol[i]!, il[i]!, il[i + 1]!, ol[i + 1]!]]),
    [ol[0]!, or[0]!, ir[0]!, il[0]!], [il[TOP]!, ir[TOP]!, or[TOP]!, ol[TOP]!],
  ];
  b.add('body', quadMesh([...skin(outer), ...lid(outer[0]!, false), ...lid(outer[TOP]!, true), ...rim]), 'wood');
  b.add('body_hollow', quadMesh([...skin(inner, true), ...lid(inner[0]!, true), ...lid(inner[TOP]!, false)]), 'wood', { shade: 0.7 });

  const [hy, hs] = [0.455 * L, 0.0135 * L];
  const spots: Point2[] = p.holes === 'diamond'
    ? [[0, 2], [1, 1], [2, 0], [1, -1], [0, -2], [-1, -1], [-2, 0], [-1, 1], [0, 0]]
    : [[0, 1.8], [-1.1, 0.4], [1.1, 0.4], [0, 0], [-2.2, -1.2], [0, -1.4], [2.2, -1.2]];
  const hr = 0.0046 * L;
  b.add('soundboard', extrudeShape(shapeFrom(
    [...STEPS.map((t): Point2 => [half(t), at(t).y]), ...[...STEPS].reverse().map((t): Point2 => [-half(t), at(t).y])],
    spots.map(([x, y]) => Array.from({ length: 6 }, (_, i): Point2 => [x * hs + hr * Math.cos((i * Math.PI) / 3), hy + y * hs + hr * Math.sin((i * Math.PI) / 3)])),
  ), front).translate(0, 0, front / 2), 'face');

  // Neck: the same rounded section, sweeping in from the shoulders.
  const neck = [[0.59, 0.056, 0.048], [0.63, 0.045, 0.047], [0.68, 0.033, 0.043], [0.75, 0.0285, 0.039], [0.862, 0.027, 0.036]]
    .map(([y, w, d]) => arc({ y: y! * L, w: w! * L, d: d! * L + front }, front));
  b.add('neck', quadMesh([...skin(neck), ...lid(neck[0]!, false), ...lid(neck[4]!, true),
    ...neck.slice(1).map((hi, i) => [neck[i]![ARC]!, neck[i]![0]!, hi[0]!, hi[ARC]!])]), 'wood', { shade: 1.12 });

  // Head: a square column with a window for the strings and pegs.
  const hw = 0.036 * L, sw = 0.0165 * L, hd = 0.056 * L, back = 0.012 * L;
  const [s0, s1] = [nutY + 0.005 * L, 0.972 * L];
  b.add('head', combine([
    extrudeShape(shapeFrom(
      [[-hw, nutY], [hw, nutY], [hw * 0.92, L], [-hw * 0.92, L]], [[[-sw, s0], [sw, s0], [sw, s1], [-sw, s1]]],
    ), hd - back).translate(0, 0, front - (hd - back) / 2),
    box([hw * 1.84, L - nutY, back], [0, (L + nutY) / 2, front - hd + back / 2]),
  ]), 'wood', { shade: 1.05 });
  b.add('head_lining', box([sw * 2, s1 - s0, 0.001], [0, (s0 + s1) / 2, front - hd + back + 0.0004]), 'lining');

  // One turned peg on each side, both passing right through the head.
  const pegZ = front - 0.02 * L, pr = 0.0068 * L;
  const pegY = [0.897 * L, 0.938 * L];
  const pegs = [-1, 1].map((k, i): BufferGeometry => lathe([
    [0, -hw - 0.004 * L], [pr * 0.85, -hw - 0.004 * L], [pr, hw * 0.98], [0.009 * L, hw + 0.004 * L], [0.0145 * L, hw + 0.042 * L],
    [0.0095 * L, hw + 0.05 * L], [0.0165 * L, hw + 0.06 * L], [0.0105 * L, hw + 0.068 * L], [0.016 * L, hw + 0.078 * L], [0, hw + 0.092 * L],
  ], 8).rotateZ(k > 0 ? -Math.PI / 2 : Math.PI / 2).translate(0, pegY[i]!, pegZ));
  b.add('pegs', combine(pegs), 'wood', { shade: 0.8 });

  // Tail post, let into the foot of the body.
  const postZ = -0.026 * L, postR = 0.0145 * L;
  b.add('tail_post', loft([
    { at: [0, y0 + wall * 0.8, postZ], rx: postR, ry: postR }, { at: [0, 0.03 * L, postZ], rx: postR * 0.86, ry: postR * 0.86 },
    { at: [0, 0, postZ], rx: postR * 0.55, ry: postR * 0.55 },
  ], { sides: 8 }), 'wood', { shade: 0.9 });

  const sr = 0.00055, bridgeY = 0.31 * L, bridgeH = 0.022 * L, nutH = 0.007 * L;
  b.add('bridge', loft([
    { at: [0, bridgeY, front - 0.0003], rx: 0.031 * L, ry: 0.007 * L }, { at: [0, bridgeY, front + bridgeH], rx: 0.027 * L, ry: 0.0035 * L },
  ], { rect: true }), 'bridge');
  b.add('nut', box([0.054 * L, 0.006 * L, nutH + 0.0005], [0, nutY, front + nutH / 2 - 0.00025]), 'bridge', { shade: 0.6 });
  const tieY = y0 - 0.014 * L;
  b.add('tail_loop', ring(postR * 0.9, postR + 0.0012, tieY - 0.0012, tieY + 0.0012, 8).translate(0, 0, postZ), 'string', { shade: 0.85 });
  const lines = [-1, 1].map((k, i): Vector3Tuple[] => [
    [k * 0.003 * L, tieY, postZ + postR + 0.0006], [k * 0.006 * L, y0 - 0.0002, front + sr * 0.6], [k * 0.0105 * L, bridgeY, front + bridgeH + sr * 0.5],
    [k * 0.0095 * L, nutY, front + nutH + sr * 0.5], [k * 0.008 * L, pegY[i]!, pegZ + pr * 0.9],
  ]);
  b.add('strings', combine(lines.flatMap((q) => q.slice(1).map((v, i) => rod(q[i]!, v, sr, 4)))), 'string');

  if (p.bow) {
    // The hair lies on both strings, between the bridge and the sound holes.
    const by = 0.37 * L, f = (by - bridgeY) / (nutY - bridgeY);
    const z = front + bridgeH + (nutH - bridgeH) * f + sr + 0.0006;
    const half = 0.4 * L, lift = 0.085 * L;
    const stick = Array.from({ length: 9 }, (_, i): Vector3Tuple => {
      const t = i / 4 - 1;
      return [t * (half + 0.012 * L), by, z + lift * (1 - Math.abs(t) ** 2.4) - (Math.abs(t) === 1 ? 0.004 * L : 0)];
    });
    b.add('bow_stick', loft(stick.map((q) => ({ at: q, rx: 0.0042, ry: 0.0026 })), { rect: true, side: [0, 1, 0] }), 'bow');
    b.add('bow_hair', loft([-1, 1].map((k) => ({ at: [k * half, by, z] as Vector3Tuple, rx: 0.0032, ry: 0.0007 })), { rect: true, side: [0, 1, 0] }), 'hair');
    b.add('bow_ties', combine([-1, 1].map((k) => box([0.006, 0.0105, 0.0095], [k * half, by, z + 0.0012]))), 'hair', { shade: 0.7 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
