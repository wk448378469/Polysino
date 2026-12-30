/**
 * Uyghur dutar (都塔尔): a very long two-string lute with a deep staved bowl.
 * Size and layout follow a dutar of about 1965 in the Oriental Musical
 * Instruments Museum, Shanghai. Sources: ./culture.md
 *
 * Meters, Y up, strings face +Z. Inside createAsset y = 0 is the foot of the bowl.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, bowlShell, box, chipBorder, combine, defineParams, loft, plate, resolveParams, rod,
  type AssetMeta, type BowlRing, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-dutar', version: '0.3.0', category: 'instruments', ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族都塔尔', en: 'Uyghur dutar' },
  summary: {
    zh: '名字就是「两根弦」。琴箱深得像半个瓜，用薄木条一片片拼成；琴颈又细又长，立起来能到成年人胸口。在家里、婚礼上，边弹边唱都用它，声音低而柔。',
    en: 'Its name simply means "two strings". The bowl is as deep as half a melon and built from thin wooden staves, and the slender neck brings it up to an adult\'s chest. People play it softly at home and at weddings while they sing.',
  },
  tags: ['新疆', '喀什', '弹拨', '木卡姆', '婚礼', 'Xinjiang', 'Kashgar', 'plucked', 'muqam', 'long-necked lute', 'two strings'],
  dimensions: [0.269, 1.4, 0.275], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', options: ['slender', 'broad'], default: 'slender', affects: 'geometry', label: { zh: '琴腹', en: 'Body' },
    optionLabels: { slender: { zh: '细长', en: 'Slender' }, broad: { zh: '宽大', en: 'Broad' } },
    describe: { zh: '细长的一种照馆藏大琴，琴腹约占全长三分之一；宽大的一种照实物照片，琴腹占到全长四成多，也更宽。', en: 'The slender body follows a large museum dutar and takes up about a third of the length. The broad one follows a photograph: it is wider and takes up well over two fifths.' },
  },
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
  broad: { body: 'broad', length: 1.2, woodColor: '#6b2f24', faceColor: '#b8956a' },
  small: { length: .8, woodColor: '#75402a', faceColor: '#c08a4e' },
} satisfies Record<string, Partial<UyghurDutarParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  inlaid: { zh: '骨饰大琴', en: 'Large, inlaid' }, plain: { zh: '素面', en: 'Plain' }, broad: { zh: '大琴腹', en: 'Broad body' }, small: { zh: '小琴', en: 'Small' },
};

const BOWL: readonly BowlRing[] = [
  [0, .022, .05], [.012, .056, .11], [.036, .092, .17], [.072, .12, .213], [.12, .135, .237], [.18, .128, .228],
  [.25, .104, .188], [.32, .072, .132], [.385, .045, .083], [.44, .027, .052], [.48, .019, .036],
];
/** Read from the front view in refs/01; the depth keeps the ratio of the museum piece. */
const BROAD: readonly BowlRing[] = ([
  [0, .03], [.02, .072], [.06, .121], [.12, .152], [.2, .163], [.28, .158], [.36, .138], [.44, .104], [.515, .064], [.57, .036], [.61, .019],
] as const).map(([y, w]): BowlRing => [y, w, w === .019 ? .036 : w * 1.77]);
const NUT = 1.25, TOP = 1.4;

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
  const broad = p.body === 'broad', bowl = broad ? BROAD : BOWL, JOIN = bowl[bowl.length - 1]![0];
  const half = (y: number) => .019 - .008 * (y - JOIN) / (TOP - JOIN), deep = (y: number) => .029 - .007 * (y - JOIN) / (TOP - JOIN);
  /** Ornament on the neck keeps its place between the joint and the head. */
  const along = (y: number) => JOIN + (y - .48) * (TOP - JOIN) / (TOP - .48);
  const right = bowl.map(([y, w]): Point2 => [w, y]);
  b.add('resonator', bowlShell(bowl, 10).translate(0, 0, -BOARD), 'wood');
  b.add('soundboard', plate([...right, ...right.map(([x, y]): Point2 => [-x, y]).reverse()], -BOARD, BOARD), 'face');
  b.add('neck', bowlShell([[JOIN - .012, half(JOIN), .034], [JOIN + .04, half(JOIN + .04), deep(JOIN + .04)], [TOP, half(TOP), deep(TOP)]], 6).translate(0, 0, F), 'wood');

  if (p.inlay) {
    // Bone chips set into a dark border along the edge of the board.
    const { band, chips } = chipBorder(right, broad ? .003 : .0065, 41);
    b.add('border', band, broad ? 'bone' : 'dark');
    if (!broad) b.add('border_chips', chips, 'bone');
    const leaf = (y: number, w: number, up: number, down: number): Point2[] => [[0, y - down], [w, y], [w * .3, y + up * .35], [0, y + up], [-w * .3, y + up * .35], [-w, y]];
    b.add('inlay', combine([leaf(along(.565), .0085, broad ? .085 : .1, .03 - (broad ? .006 : 0)), leaf(along(.77), .008, .06, .02), leaf(along(.93), .0075, .055, .018), leaf(along(1.09), .007, .05, .016), leaf(along(1.295), .006, .03, .012)].map(q => plate(q, F - .0003, .0007))), 'bone');
    b.add('joint_block', plate([[-.0165, .474], [.0165, .474], [.016, .522], [-.016, .522]], F - .0003, .0006).translate(0, JOIN - .48, 0), 'bone');
    b.add('joint_panel', plate([[-.0125, .479], [.0125, .479], [.012, .517], [-.012, .517]], F, .0006).translate(0, JOIN - .48, 0), 'dark');
    b.add('joint_diamond', plate([[0, .482], [.0085, .498], [0, .514], [-.0085, .498]], F + .0003, .0006).translate(0, JOIN - .48, 0), 'bone');
  }

  // Tied frets a semitone apart, wrapped right round the neck: sixteen, or as many as clear the broad body.
  const BR = broad ? .13 : .092, scale = NUT - BR;
  b.add('frets', combine(Array.from({ length: broad ? 12 : 16 }, (_, i) => {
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
