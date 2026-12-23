/**
 * Uyghur satar (萨塔尔): a tall bowed long-necked lute. One string is bowed and
 * twelve more ring beneath it. Size and layout follow a satar of about 1920 in
 * the Oriental Musical Instruments Museum, Shanghai. Sources: ./culture.md
 *
 * Meters, Y up, strings face +Z. Inside createAsset y = 0 is the foot of the bowl.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, bowlShell, box, combine, defineParams, extrudeShape, loft, resolveParams, rod, shapeFrom, tPeg,
  type AssetMeta, type BowlRing, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-satar', version: '0.2.0', category: 'instruments', ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族萨塔尔', en: 'Uyghur satar' },
  summary: {
    zh: '唱十二木卡姆的人，往往自己拉着它。琴有一米四高，弓只拉最边上那根铜弦，旁边十二根钢弦跟着嗡嗡作响。琴码是斜的，一头翘起来，正好把那根主弦托高。',
    en: 'Singers of the Twelve Muqam often play it for themselves. It stands 1.4 metres tall. The bow touches only the brass string at the edge, and twelve steel strings hum along beside it. The bridge sits at a slant, one end raised to lift that string clear.',
  },
  tags: ['新疆', '喀什', '拉弦', '十二木卡姆', '共鸣弦', 'Xinjiang', 'Kashgar', 'bowed', 'Twelve Muqam', 'long-necked lute', 'sympathetic strings'],
  dimensions: [0.66, 1.404, 0.19], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  inlay: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '骨饰', en: 'Bone inlay' },
    describe: { zh: '琴杆正面镶的长尖叶和菱形。', en: 'Long leaf points and a diamond set into the front of the neck.' },
  },
  bow: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '琴弓', en: 'Bow' },
    describe: { zh: '只拉右边那根主弦。', en: 'It plays only the main string at the right.' },
  },
  woodColor: { type: 'color', default: '#6d3320', label: { zh: '琴杆与琴箱', en: 'Neck and bowl' }, describe: { zh: '深色桑木。', en: 'Dark mulberry wood.' } },
  faceColor: { type: 'color', default: '#d9a55c', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '浅色薄木面板。', en: 'Pale thin wooden board.' } },
  boneColor: { type: 'color', default: '#e6d9b8', label: { zh: '镶边与品', en: 'Edging and frets' }, describe: { zh: '骨质镶边、嵌饰和琴品。', en: 'Bone edging, inlay and frets.' } },
});

export type UyghurSatarParams = ParamValues<typeof params>;
export const presets = {
  mulberry: {},
  dark: { woodColor: '#3b2620', faceColor: '#a8713c' },
  plain: { inlay: false, woodColor: '#8a5530' },
} satisfies Record<string, Partial<UyghurSatarParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  mulberry: { zh: '桑木红褐', en: 'Red-brown mulberry' }, dark: { zh: '深褐', en: 'Dark brown' }, plain: { zh: '素面', en: 'Plain' },
};

const BOWL: readonly BowlRing[] = [
  [0, .026, .034], [.014, .052, .072], [.042, .078, .112], [.08, .094, .138], [.12, .1, .147], [.18, .096, .14],
  [.25, .079, .115], [.32, .056, .086], [.38, .037, .061], [.43, .026, .045], [.47, .02, .034],
];
const JOIN = .47, NUT = 1.3, TOP = 1.4;
/** Half-width of the bowl's front, and of the neck. */
const edge = (y: number) => {
  const i = Math.max(1, BOWL.findIndex(r => r[0] >= y)), [a, b] = [BOWL[i - 1]!, BOWL[i]!];
  return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
};
const half = (y: number) => .02 - .009 * (y - JOIN) / (TOP - JOIN);

export function createAsset(input: Partial<UyghurSatarParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('face', p.faceColor).zone('bone', p.boneColor)
    .zone('peg', '#40241b').zone('string', '#cfc9b8').zone('brass', '#c9a14a').zone('hair', '#ece5d4');
  const BOARD = .003, F = .003; // the soundboard is 3 mm thick; its front is z = 0 and the neck stands 3 mm proud
  const plate = (q: Point2[], from: number, thick: number) => extrudeShape(shapeFrom(q), thick).translate(0, 0, from + thick / 2);
  const mirror = (q: Point2[]) => [...q, ...q.filter(([x]) => x > 0).map(([x, y]): Point2 => [-x, y]).reverse()];

  b.add('resonator', bowlShell(BOWL).translate(0, 0, -BOARD), 'wood');
  b.add('soundboard', plate(mirror(BOWL.map(([y, w]): Point2 => [w, y])), -BOARD, BOARD), 'face');
  // Dark shoulder plate with a carved point, edged in bone.
  b.add('shoulder', plate(mirror([[0, .288], [.012, .304], [.024, .31], [.034, .322], [edge(.326) - .003, .326], [edge(.38) - .003, .38], [edge(.43) - .003, .43], [.017, JOIN]]), -.0004, .0016), 'wood');
  const rim = [.326, .38, .43, JOIN];
  b.add('shoulder_edge', combine([-1, 1].flatMap(k => rim.slice(1).map((y, i) => {
    const lo = rim[i]!, q: Point2[] = [[edge(lo) - .003, lo], [edge(lo), lo], [edge(y), y], [edge(y) - .003, y]];
    return plate(k > 0 ? q : q.map(([x, v]): Point2 => [-x, v]).reverse(), -.0004, .0016);
  }))), 'bone');

  b.add('neck', bowlShell([[JOIN - .012, half(JOIN), .036], [JOIN + .05, half(JOIN + .05), .029], [NUT, half(NUT), .023], [TOP, half(TOP), .022]], 6).translate(0, 0, F), 'wood');
  b.add('neck_edge', combine([-1, 1].map(k => {
    const [lo, hi] = [JOIN - .012, TOP], q: Point2[] = [[half(lo) - .0025, lo], [half(lo) + .0003, lo], [half(hi) + .0003, hi], [half(hi) - .0025, hi]];
    return plate(k > 0 ? q : q.map(([x, v]): Point2 => [-x, v]).reverse(), F - .0004, .0008);
  })), 'bone');

  // Nineteen tied frets on the neck, a semitone apart, and seven short ones under the main string on the shoulder.
  const BR = .134, scale = NUT - BR;
  const frets = Array.from({ length: 19 }, (_, i) => BR + scale * 2 ** (-(i + 1) / 12));
  b.add('frets', combine(frets.map(y => box([half(y) * 2 + .0006, .0022, .0012], [0, y, F + .0003]))), 'bone');
  b.add('shoulder_frets', combine(Array.from({ length: 7 }, (_, i) => box([.024, .0024, .0022], [.0085, .364 + i * .0152, .0019]))), 'bone');
  if (p.inlay) {
    const leaf = (y: number, w: number, up: number, down: number): Point2[] => [[0, y - down], [w, y], [w * .35, y + up * .35], [0, y + up], [-w * .35, y + up * .35], [-w, y]];
    b.add('inlay', combine([leaf(.56, .0085, .1, .03), leaf(.76, .008, .055, .018), leaf(.9, .0075, .05, .016), leaf(1.05, .007, .045, .015), leaf(1.21, .0065, .05, .016)].map(q => plate(q, F - .0003, .0007))), 'bone');
    b.add('joint_block', plate([[-.0165, .474], [.0165, .474], [.0162, .508], [-.0162, .508]], F - .0003, .0006), 'bone');
    b.add('joint_diamond', plate([[0, .478], [.0115, .491], [0, .504], [-.0115, .491]], F, .0007), 'wood');
  }
  b.add('nut', box([half(NUT) * 2, .004, .0036], [0, NUT, F + .0014]), 'bone');

  // Nine pegs down one side and four through the front of the head.
  const side = Array.from({ length: 9 }, (_, i) => 1.188 + i * .0225);
  const front: Point2[] = [[-.002, 1.384], [.0015, 1.366], [.005, 1.346], [.0075, 1.326]];
  b.add('tuning_pegs', combine([
    ...side.map((y, i) => tPeg(.021 + (i % 2) * .004, .0024, .017).rotateZ(Math.PI).translate(-half(y) + .006, y, F - .008)),
    ...front.map(([x, y]) => tPeg(.026, .0018, .014).rotateX(Math.PI / 2).rotateY(-Math.PI / 2).translate(x, y, F - .006)),
  ]), 'peg');

  // The slanted bridge: its right end rises to lift the main string.
  const LOW = .0115, HIGH = .0168, slope = .46, by = (x: number) => BR + (x - .0195) * slope;
  const foot = (x: number, h: number) => ({ at: [x, by(x), h / 2 - .0003] as Vector3Tuple, rx: .0016, ry: h / 2 });
  b.add('bridge', loft([foot(-.029, LOW), foot(.012, LOW), foot(.0165, HIGH), foot(.022, HIGH)], { rect: true, side: [-slope, 1, 0] }), 'peg', { shade: 1.5 });
  b.add('tailpiece', box([.05, .006, .016], [0, -.0012, -.0078]), 'bone');

  // Bass side to treble side: six strings dive through the neck to the lower pegs, seven cross the nut.
  const r = .0005, z0 = F + .0011;
  const lines = Array.from({ length: 12 }, (_, i): Vector3Tuple[] => {
    const x = -.0265 + i * .0032, start: Vector3Tuple[] = [[x * .85, .0004, .0005], [x, by(x), LOW]];
    if (i < 6) { const y = side[i]!, e = -half(y) + .0042; return [...start, [e, y, z0 + r], [e, y, F - .0065]]; }
    const nx = -.008 + (i - 6) * .0026, N: Vector3Tuple = [nx, NUT, F + .0032 + r * .5];
    if (i < 9) { const y = side[i]!, e = -half(y) + .0042; return [...start, N, [e, y, F + .0004], [e, y, F - .0065]]; }
    const [fx, fy] = front[i - 9]!;
    return [...start, N, [fx, fy, F + .002]];
  });
  b.add('sympathetic_strings', combine(lines.flatMap(q => q.slice(1).map((v, i) => rod(q[i]!, v, r, 3)))), 'string');
  const [mx, my] = front[3]!;
  const main: Vector3Tuple[] = [[.0168, .0004, .0006], [.0195, BR, HIGH], [.0082, NUT, F + .0032 + r * .5], [mx, my, F + .002]];
  b.add('main_string', combine(main.slice(1).map((v, i) => rod(main[i]!, v, .0007, 4))), 'brass');

  if (p.bow) {
    // Only the raised main string touches the hair.
    const y = .215, f = (y - BR) / (NUT - BR), h = .33;
    const at: Vector3Tuple = [.0195 + (.0082 - .0195) * f, y, HIGH + (F + .0032 - HIGH) * f + .0007];
    const place = (g: BufferGeometry) => g.rotateZ(.3).translate(...at);
    b.add('bow_hair', place(box([h * 2, .009, .0008], [0, 0, .0004])), 'hair');
    b.add('bow_stick', place(loft(([[-h - .025, .02], [-h * .4, .0155], [h * .4, .0155], [h, .02]] as Point2[]).map(([x, q]) => ({ at: [x, 0, q] as Vector3Tuple, rx: .0035, ry: .0035 })), { sides: 6, side: [0, 1, 0] })), 'wood', { shade: 1.2 });
    b.add('bow_ends', place(combine([box([.045, .011, .0185], [-h + .012, 0, .0095]), box([.014, .01, .0205], [h - .004, 0, .0105])])), 'peg');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p, courseLayout: { courses: 13, stringsPerCourse: 1, totalStrings: 13, melodyStrings: 1, sympatheticStrings: 12 } });
}

export default createAsset;
