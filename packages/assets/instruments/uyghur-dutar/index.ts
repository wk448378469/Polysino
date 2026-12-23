/**
 * Uyghur dutar (都塔尔): a very long two-string lute with a deep staved bowl.
 * Size and layout follow a dutar of about 1965 in the Oriental Musical
 * Instruments Museum, Shanghai. Sources: ./culture.md
 *
 * Meters, Y up, strings face +Z. Inside createAsset y = 0 is the foot of the bowl.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, bowlShell, box, combine, defineParams, loft, plate, resolveParams, rod,
  type AssetMeta, type BowlRing, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-dutar', version: '0.2.0', category: 'instruments', ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族都塔尔', en: 'Uyghur dutar' },
  summary: {
    zh: '名字就是「两根弦」。琴箱深得像半个瓜，用薄木条一片片拼成；琴颈又细又长，立起来能到成年人胸口。在家里、婚礼上，边弹边唱都用它，声音低而柔。',
    en: 'Its name simply means "two strings". The bowl is as deep as half a melon and built from thin wooden staves, and the slender neck brings it up to an adult\'s chest. People play it softly at home and at weddings while they sing.',
  },
  tags: ['新疆', '喀什', '弹拨', '木卡姆', '婚礼', 'Xinjiang', 'Kashgar', 'plucked', 'muqam', 'long-necked lute', 'two strings'],
  dimensions: [0.27, 1.406, 0.276], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range', default: 1.4, min: .8, max: 1.45, step: .05, unit: 'm', affects: 'geometry', label: { zh: '全长', en: 'Length' },
    describe: { zh: '都塔尔有大有小，民间常见的只有八十多厘米。', en: 'Dutars come in many sizes. Everyday ones may be little more than eighty centimetres long.' },
  },
  inlay: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '骨饰', en: 'Bone inlay' },
    describe: { zh: '面板四周黑白相间的镶边，琴颈上的菱形和长尖叶。', en: 'A black and white border round the board, with a diamond and long leaf points on the neck.' },
  },
  woodColor: { type: 'color', default: '#5e2c1f', label: { zh: '琴箱与琴颈', en: 'Bowl and neck' }, describe: { zh: '深色桑木或杏木。', en: 'Dark mulberry or apricot wood.' } },
  faceColor: { type: 'color', default: '#a4683a', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '薄桑木面板。', en: 'Thin mulberry board.' } },
  boneColor: { type: 'color', default: '#ece3cb', label: { zh: '骨饰', en: 'Bone' }, describe: { zh: '骨片镶嵌和琴码。', en: 'Bone inlay and bridge.' } },
});

export type UyghurDutarParams = ParamValues<typeof params>;
export const presets = {
  inlaid: {},
  plain: { inlay: false, woodColor: '#8a5530', faceColor: '#d0a066' },
  small: { length: .8, woodColor: '#75402a', faceColor: '#c08a4e' },
} satisfies Record<string, Partial<UyghurDutarParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  inlaid: { zh: '骨饰大琴', en: 'Large, inlaid' }, plain: { zh: '素面', en: 'Plain' }, small: { zh: '小琴', en: 'Small' },
};

const BOWL: readonly BowlRing[] = [
  [0, .022, .05], [.012, .056, .11], [.036, .092, .17], [.072, .12, .213], [.12, .135, .237], [.18, .128, .228],
  [.25, .104, .188], [.32, .072, .132], [.385, .045, .083], [.44, .027, .052], [.48, .019, .036],
];
const JOIN = .48, NUT = 1.25, TOP = 1.4;
const half = (y: number) => .019 - .008 * (y - JOIN) / (TOP - JOIN);
const deep = (y: number) => .029 - .007 * (y - JOIN) / (TOP - JOIN);

/** A horn-shaped peg along +x, starting at x = 0 inside the wood. */
const hornPeg = (): BufferGeometry => combine([
  rod([0, 0, 0], [.027, 0, 0], .0024, 5, .0034),
  loft([[.036, .021, .0012], [.028, .011, .0042], [.027, -.002, .0052], [.033, -.015, .0036], [.041, -.023, .001]].map(([x, y, q]) =>
    ({ at: [x!, y!, 0] as Vector3Tuple, rx: q!, ry: q! })), { sides: 5 }),
]);

export function createAsset(input: Partial<UyghurDutarParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('face', p.faceColor).zone('bone', p.boneColor)
    .zone('dark', '#2a1d19').zone('string', '#e2d8c0');
  const BOARD = .003, F = .003; // the neck stands 3 mm proud of the board, whose front is z = 0
  const right = BOWL.map(([y, w]): Point2 => [w, y]);
  b.add('resonator', bowlShell(BOWL, 10).translate(0, 0, -BOARD), 'wood');
  b.add('soundboard', plate([...right, ...right.map(([x, y]): Point2 => [-x, y]).reverse()], -BOARD, BOARD), 'face');
  b.add('neck', bowlShell([[JOIN - .012, half(JOIN), .034], [JOIN + .04, half(JOIN + .04), deep(JOIN + .04)], [TOP, half(TOP), deep(TOP)]], 6).translate(0, 0, F), 'wood');

  if (p.inlay) {
    // Bone chips set into a dark border along the edge of the board.
    const E = .0065, steps: Point2[] = [], N = 41;
    const len = right.slice(1).map(([x, y], i) => Math.hypot(x - right[i]![0], y - right[i]![1])), total = len.reduce((u, v) => u + v, 0);
    const walk = (s: number): Point2 => {
      let i = 0;
      while (i < len.length - 1 && s > len[i]!) s -= len[i++]!;
      const [u, v] = [right[i]!, right[i + 1]!], f = s / len[i]!;
      return [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f];
    };
    for (let i = 0; i <= N; i++) steps.push(walk(total * i / N * .985));
    const inward = (path: Point2[]) => path.map(([x, y], i): Point2 => {
      const [u, v] = [path[Math.max(0, i - 1)]!, path[Math.min(path.length - 1, i + 1)]!], l = Math.hypot(v[0] - u[0], v[1] - u[1]);
      return [x - (v[1] - u[1]) / l * E, y + (v[0] - u[0]) / l * E];
    });
    const inset = inward(steps);
    const flip = (q: Point2[]) => q.map(([x, y]): Point2 => [-x, y]).reverse();
    const both = (q: Point2[], from: number, t: number) => [plate(q, from, t), plate(flip(q), from, t)];
    b.add('border', combine(both([...right, ...inward(right).reverse()], -.0004, .0009)), 'dark');
    b.add('border_chips', combine(steps.flatMap((s, i) => i % 2 || i === N ? [] : both([s, steps[i + 1]!, inset[i + 1]!, inset[i]!], -.0002, .0012))), 'bone');
    const leaf = (y: number, w: number, up: number, down: number): Point2[] => [[0, y - down], [w, y], [w * .3, y + up * .35], [0, y + up], [-w * .3, y + up * .35], [-w, y]];
    b.add('inlay', combine([leaf(.565, .0085, .1, .03), leaf(.77, .008, .06, .02), leaf(.93, .0075, .055, .018), leaf(1.09, .007, .05, .016), leaf(1.295, .006, .03, .012)].map(q => plate(q, F - .0003, .0007))), 'bone');
    b.add('joint_block', plate([[-.0165, .474], [.0165, .474], [.016, .522], [-.016, .522]], F - .0003, .0006), 'bone');
    b.add('joint_panel', plate([[-.0125, .479], [.0125, .479], [.012, .517], [-.012, .517]], F, .0006), 'dark');
    b.add('joint_diamond', plate([[0, .482], [.0085, .498], [0, .514], [-.0085, .498]], F + .0003, .0006), 'bone');
  }

  // Sixteen tied frets, a semitone apart, wrapped right round the neck.
  const BR = .092, scale = NUT - BR;
  b.add('frets', combine(Array.from({ length: 16 }, (_, i) => {
    const y = BR + scale * 2 ** (-(i + 1) / 12);
    return bowlShell([-.0011, .0011].map((d): BowlRing => [y + d, half(y) + .0006, deep(y) + .0014]), 6).translate(0, 0, F + .0009);
  })), 'dark');
  b.add('nut', box([half(NUT) * 2 + .001, .004, .0045], [0, NUT, F + .0018]), 'bone');

  // One peg on the left side of the head and one through its front.
  const pegs = [[-half(1.346) + .003, 1.346], [.003, 1.3]] as const;
  b.add('tuning_pegs', combine([
    hornPeg().translate(-.006, 0, 0).rotateZ(Math.PI).translate(-half(1.346), 1.346, F - .009),
    hornPeg().translate(-.009, 0, 0).rotateX(Math.PI / 2).rotateY(-Math.PI / 2).translate(.003, 1.3, F),
  ]), 'dark');

  const CROWN = .0125, r = .0006, top = F + .004 + r * .6;
  b.add('bridge', loft([{ at: [0, BR, -.0004], rx: .018, ry: .0035 }, { at: [0, BR, CROWN], rx: .013, ry: .0014 }], { rect: true }), 'bone');
  b.add('tailpiece', loft([{ at: [0, .004, .0004], rx: .009, ry: .0016 }, { at: [0, -.003, -.001], rx: .009, ry: .0018 }, { at: [0, -.004, -.018], rx: .007, ry: .0018 }], { rect: true }), 'dark');
  const lines: Vector3Tuple[][] = [
    [[-.006, .002, .002], [-.0075, BR, CROWN + r * .5], [-.0055, NUT, top], [pegs[0][0], 1.346, F + .0003], [pegs[0][0], 1.346, F - .0075]],
    [[.006, .002, .002], [.0075, BR, CROWN + r * .5], [.0055, NUT, top], [.0045, 1.3, F + .003]],
  ];
  ['low', 'high'].forEach((n, k) => b.add(`string_${n}`, combine(lines[k]!.slice(1).map((v, i) => rod(lines[k]![i]!, v, r, 4))), 'string'));
  b.scale(p.length / (TOP + .0058)); // the tailpiece reaches 5.8 mm below the bowl
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p, courseLayout: { courses: 2, stringsPerCourse: 1, totalStrings: 2 } });
}

export default createAsset;
