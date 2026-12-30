/**
 * Uyghur tanbur (弹布尔): the longest Uyghur lute, five steel strings in three courses.
 * The northern form carries extra frets glued to the board; the southern one is
 * shorter and has two sound holes. Sources: ./culture.md
 *
 * Meters, Y up, strings face +Z. Inside createAsset y = 0 is the foot of the bowl and
 * everything is laid out at the northern length; the southern form is scaled at the end.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, bowlShell, box, chipBorder, combine, defineParams, extrudeShape, loft, plate, resolveParams, rod, shapeFrom, tPeg,
  type AssetMeta, type BowlRing, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-tanbur', version: '0.4.0', category: 'instruments', ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族弹布尔', en: 'Uyghur tanbur' },
  summary: {
    zh: '维吾尔族乐器里最长的一种，立起来快到成年人的下巴。五根钢丝弦分成三组，两边成对，中间单独一根：外侧一对弹旋律，其余的跟着共鸣。它是木卡姆乐队里的主要乐器，也常用来独奏。',
    en: 'The longest of the Uyghur instruments, standing nearly chin-high beside an adult. Its five steel strings form three courses, a pair on each side and a single string between them: one outer pair plays the melody while the others ring along. It is a leading voice in the muqam ensemble and is often played solo.',
  },
  tags: ['新疆', '伊犁', '喀什', '弹拨', '木卡姆', '钢丝弦', 'Xinjiang', 'Ili', 'Kashgar', 'plucked', 'muqam', 'long-necked lute'],
  dimensions: [0.17, 1.47, 0.161], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', default: 'northern', options: ['northern', 'southern'], affects: 'geometry',
    optionLabels: { northern: { zh: '北疆式', en: 'Northern' }, southern: { zh: '南疆式', en: 'Southern' } },
    label: { zh: '地方形制', en: 'Regional form' },
    describe: {
      zh: '北疆式长约 147 厘米，琴颈上缠 18 个品，面板上还粘着一排竹品。南疆式长约 130 厘米，16 个品，面板上部开两个水滴形音孔。',
      en: 'The northern form is about 147 cm long, with 18 tied frets and a row of bamboo frets glued to the board. The southern one is about 130 cm long, with 16 frets and two teardrop sound holes.',
    },
  },
  inlay: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '骨饰', en: 'Bone inlay' },
    describe: { zh: '面板四周黑白相间的镶边，琴颈上的菱形和长尖叶。', en: 'A black and white border round the board, with diamonds and long leaf points on the neck.' },
  },
  woodColor: { type: 'color', default: '#6b3a26', label: { zh: '琴箱与琴颈', en: 'Bowl and neck' }, describe: { zh: '桑木或核桃木。', en: 'Mulberry or walnut.' } },
  faceColor: { type: 'color', default: '#cda766', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '桐木薄板。', en: 'Thin paulownia board.' } },
  boneColor: { type: 'color', default: '#ece3cb', label: { zh: '骨饰与品', en: 'Bone and frets' }, describe: { zh: '骨片镶嵌、品和弦枕。', en: 'Bone inlay, frets and nut.' } },
});

export type UyghurTanburParams = ParamValues<typeof params>;
export const presets = {
  northern: {},
  southern: { form: 'southern', inlay: false, woodColor: '#8a5530', faceColor: '#d6b279' },
  walnut: { woodColor: '#4a2c20', faceColor: '#b98a52' },
} satisfies Record<string, Partial<UyghurTanburParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  northern: { zh: '北疆式', en: 'Northern' }, southern: { zh: '南疆式素面', en: 'Southern, plain' }, walnut: { zh: '深色核桃木', en: 'Dark walnut' },
};

const BOWL: readonly BowlRing[] = [
  [0, .022, .03], [.014, .045, .066], [.042, .068, .102], [.08, .081, .122], [.125, .085, .127], [.19, .078, .116],
  [.26, .062, .093], [.33, .045, .068], [.4, .034, .05], [.47, .0265, .039], [.525, .0225, .034],
];
const JOIN = .525, NUT = 1.35, TOP = 1.47;
// The neck barely narrows on its way up to the head.
const half = (y: number) => .0225 - .005 * (y - JOIN) / (TOP - JOIN);

export function createAsset(input: Partial<UyghurTanburParams> = {}) {
  const p = resolveParams(params, input), north = p.form === 'northern';
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('face', p.faceColor).zone('bone', p.boneColor)
    .zone('dark', '#35201a').zone('string', '#cfc9b8');
  const BOARD = .003, F = .003; // the board's front is z = 0 and the neck stands 3 mm proud
  const flip = (q: Point2[]) => q.map(([x, y]): Point2 => [-x, y]).reverse();
  const mirror = (q: Point2[]) => [...q, ...flip(q.filter(([x]) => x > 0))];
  const rings = north ? BOWL : BOWL.map(([y, w, d], i): BowlRing => i === BOWL.length - 1 ? [y, w, d] : [y, w * .9, d * .86]);
  const edge = (y: number) => {
    const i = Math.max(1, rings.findIndex(r => r[0] >= y)), [u, v] = [rings[i - 1]!, rings[i]!];
    return u[1] + (v[1] - u[1]) * (y - u[0]) / (v[0] - u[0]);
  };
  const right = rings.map(([y, w]): Point2 => [w, y]);

  if (north) {
    b.add('resonator', bowlShell(rings).translate(0, 0, -BOARD), 'wood');
    b.add('soundboard', plate(mirror(right), -BOARD, BOARD), 'face');
    // Dark plates on the board: one under the high frets, one where the right wrist rests.
    // The first stops short on the left and slants down to the right edge.
    b.add('shoulder', plate([
      ...[.285, .335, .4, .47].map((y): Point2 => [edge(y) - .006, y]), [.017, JOIN], [-.017, JOIN], [.006 - edge(.47), .47], [.006 - edge(.45), .45],
      [-.0185, .425], [-.0172, .364], [-.012, .346], [.004, .328], [.024, .306],
    ], -.0004, .0016), 'dark');
    const rest = (g: number): Point2[] => flip([[edge(.012) - .007, .012], ...[.03, .06, .095, .13, .165].map((y): Point2 => [edge(y) - .0065, y]), [.063 - g, .152], [.047 - g, .12], [.04 - g, .085], [.038 - g, .05], [.034 - g, .016]]);
    b.add('wrist_plate', plate(rest(0), 0, .0012), 'dark');
    if (p.inlay) b.add('wrist_plate_edge', plate(rest(.0022), -.0004, .001), 'bone');
  } else {
    // Hollowed bowl under a thin board with two open teardrops.
    b.add('resonator', bowlShell(rings, 8, { open: true }).translate(0, 0, -BOARD), 'wood');
    b.add('resonator_hollow', bowlShell(rings.slice(2, 9).map(([y, w, d]): BowlRing => [y, w - .008, d - .012]), 8, { open: true, inward: true }).translate(0, 0, -BOARD), 'wood', { shade: .5 });
    const drop: Point2[] = [[.024, .262], [.029, .266], [.031, .273], [.029, .282], [.024, .302], [.019, .282], [.017, .273], [.019, .266]];
    b.add('soundboard', extrudeShape(shapeFrom(mirror(right), [drop, flip(drop)]), BOARD).translate(0, 0, -BOARD / 2), 'face');
  }

  b.add('neck', bowlShell([[JOIN - .012, half(JOIN), .036], [JOIN + .06, half(JOIN + .06), .029], [NUT, half(NUT), .023], [TOP, half(TOP), .022]], 6).translate(0, 0, F), 'wood');

  // The first tied fret is a semitone above the nut, the second a tone further, then semitones.
  const BR = .135, scale = NUT - BR, at = (semitone: number) => BR + scale * 2 ** (-semitone / 12);
  const tied = north ? 18 : 16;
  b.add('frets', combine(Array.from({ length: tied }, (_, i) => at(i ? i + 2 : 1)).map(y => box([half(y) * 2 + .0006, .0022, .0012], [0, y, F + .0003]))), 'bone');
  if (north) b.add('board_frets', combine(Array.from({ length: 9 }, (_, i) => box([.031 - i * .0008, .0026, .0022], [.0015, at(20 + i), .0019]))), 'bone');

  if (p.inlay) {
    const { band, chips } = chipBorder(right, .006, 37);
    b.add('border', band, 'dark');
    b.add('border_chips', chips, 'bone');
    b.add('neck_edge', combine([-1, 1].map(k => {
      const [lo, hi] = [JOIN - .012, TOP], q: Point2[] = [[half(lo) - .0025, lo], [half(lo) + .0003, lo], [half(hi) + .0003, hi], [half(hi) - .0025, hi]];
      return plate(k > 0 ? q : flip(q), F - .0004, .0008);
    })), 'bone');
    const leaf = (y: number, w: number, up: number, down: number): Point2[] => [[0, y - down], [w, y], [w * .35, y + up * .35], [0, y + up], [-w * .35, y + up * .35], [-w, y]];
    b.add('inlay', combine([leaf(.66, .009, .09, .028), leaf(.86, .008, .06, .02), leaf(1.03, .0075, .05, .018), leaf(1.2, .007, .05, .016)].map(q => plate(q, F - .0003, .0007))), 'bone');
    b.add('joint_block', plate([[-.019, .572], [.019, .572], [.0187, .608], [-.0187, .608]], F - .0003, .0005), 'bone');
    b.add('joint_diamond', plate([[0, .576], [.013, .59], [0, .604], [-.013, .59]], F, .0005), 'dark');
  }

  b.add('nut', box([half(NUT) * 2, .004, .0036], [0, NUT, F + .0014]), 'bone');

  // Two T-shaped pegs on the left side of the flat-topped head and three through its front,
  // all with stout round crosspieces. The topmost one lies across the head.
  const side = [1.388, 1.43], front: Point2[] = [[0, 1.374], [0, 1.412], [0, 1.45]];
  b.add('tuning_pegs', combine([
    ...side.map(y => tPeg(.026, .0026, .027, .0068).rotateZ(Math.PI).translate(-half(y) + .006, y, F - .009)),
    ...front.map(([x, y], i) => tPeg(.026, .0021, .027, .0068).rotateX(i < 2 ? 0 : Math.PI / 2).rotateY(-Math.PI / 2).translate(x, y, F - .006)),
  ]), 'dark');

  const CROWN = .0145, r = .0006, over = F + .0032 + r * .5;
  b.add('bridge', loft([{ at: [0, BR, -.0004], rx: .024, ry: .0034 }, { at: [0, BR, CROWN], rx: .019, ry: .0013 }], { rect: true }), 'wood', { shade: 1.3 });
  b.add('tailpiece', box([.036, .006, .014], [0, -.0012, -.0068]), 'bone');
  const strings = ([[-.0155, -.012], [-.0125, -.0092], [0, 0], [.0125, .0092], [.0155, .012]] as const).map(([x, n], i): Vector3Tuple[] => {
    const start: Vector3Tuple[] = [[x * .8, .0004, .0005], [x, BR, CROWN + r * .5], [n, NUT, over]];
    if (i > 1) { const [fx, fy] = front[i - 2]!; return [...start, [fx, fy, F + .002]]; }
    const y = side[i]!, e = -half(y) + .0042;
    return [...start, [e, y, F + .0004], [e, y, F - .009]];
  });
  strings.forEach((q, i) => b.add(`string_${i + 1}`, combine(q.slice(1).map((v, j) => rod(q[j]!, v, r, 3))), 'string'));

  b.scale((north ? 1.47 : 1.3) / (TOP + .0042)); // the tailpiece reaches 4.2 mm below the bowl
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p, courseLayout: { outer: 'double', middle: 'single', count: 3, totalStrings: 5 } });
}

export default createAsset;
