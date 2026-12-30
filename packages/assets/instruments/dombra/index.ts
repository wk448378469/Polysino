/**
 * Kazakh dombra (冬不拉): a two-string lute in its two named shapes, the pear-shaped
 * Jambyl with a rounded staved back and the flat Abai with round shoulders and a
 * straight foot. Sources: ./culture.md
 *
 * Meters, Y up, strings face +Z. Inside createAsset y = 0 is the foot of the body.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, bowlShell, box, combine, defineParams, extrudeShape, loft, plate, resolveParams, rod, shapeFrom,
  type AssetMeta, type BowlRing, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'dombra', version: '0.3.0', category: 'instruments', ethnicGroups: ['kazakh'],
  name: { zh: '哈萨克族冬不拉', en: 'Kazakh dombra' },
  summary: {
    zh: '两根弦、一根细长的琴杆，轻得可以挂在马背上带走。民间歌手抱着它即兴对唱，也用它独奏讲故事的乐曲。常见两种琴身，都用哈萨克族名人的名字称呼：梨形的叫「江布尔」，圆肩平底的叫「阿拜」。',
    en: 'Two strings and a slender neck, light enough to carry on horseback. Folk singers trade improvised verses over it, and players use it for solo pieces that tell a story. Its two familiar bodies are named after famous Kazakhs: the pear-shaped one after the singer Jambyl, the round-shouldered, flat-footed one after the poet Abai.',
  },
  tags: ['新疆', '伊犁', '阿勒泰', '弹拨', '阿肯弹唱', '两弦', 'Xinjiang', 'Ili', 'Altay', 'plucked', 'two strings', 'long-necked lute'],
  dimensions: [0.243, 1.03, 0.116], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', default: 'jambyl', options: ['jambyl', 'abai', 'leaf'], affects: 'geometry',
    optionLabels: { jambyl: { zh: '江布尔式', en: 'Jambyl' }, abai: { zh: '阿拜式', en: 'Abai' }, leaf: { zh: '窄身老琴', en: 'Narrow old form' } },
    label: { zh: '琴身', en: 'Body' },
    describe: { zh: '江布尔式是梨形，背面圆鼓。阿拜式圆肩，往下收窄，底边平直，琴身扁平。窄身老琴的肩部从琴杆慢慢放宽，像一片长叶，开三个小音孔。', en: 'The Jambyl body is pear-shaped with a rounded back. The Abai body is flat, with round shoulders that narrow to a straight foot. The narrow old form widens slowly from the neck like a long leaf, with three small sound holes.' },
  },
  frets: {
    type: 'choice', default: 'thirteen', options: ['nine', 'thirteen'], affects: 'geometry',
    optionLabels: { nine: { zh: '九品', en: 'Nine' }, thirteen: { zh: '十三品', en: 'Thirteen' } },
    label: { zh: '品', en: 'Frets' },
    describe: { zh: '老琴多为八到十一个品，用羊肠线缠成；后来的琴品数更多。', en: 'Old instruments have some eight to eleven frets of tied gut. Later ones have more.' },
  },
  inlay: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '羊角纹', en: 'Horn pattern' },
    describe: { zh: '面板上部的深色贴片，镶浅色羊角纹。', en: 'A dark plate on the upper board, set with pale ram\'s horn scrolls.' },
  },
  woodColor: { type: 'color', default: '#8a5230', label: { zh: '琴身与琴杆', en: 'Body and neck' }, describe: { zh: '松木、桦木或桑木。', en: 'Pine, birch or mulberry.' } },
  faceColor: { type: 'color', default: '#d9a868', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '较软的松木薄板。', en: 'A thin board of softer pine.' } },
  accentColor: { type: 'color', default: '#3d2018', label: { zh: '贴片', en: 'Dark plate' }, describe: { zh: '面板贴片和琴头包边。', en: 'The plate on the board and the edge of the head.' } },
});

export type DombraParams = ParamValues<typeof params>;
export const presets = {
  jambyl: {},
  abai: { body: 'abai', woodColor: '#6a4229', faceColor: '#b98552' },
  old: { body: 'leaf', frets: 'nine', inlay: false, woodColor: '#5c3a26', faceColor: '#94673f' },
} satisfies Record<string, Partial<DombraParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  jambyl: { zh: '江布尔式', en: 'Jambyl' }, abai: { zh: '阿拜式', en: 'Abai' }, old: { zh: '素面老琴', en: 'Old and plain' },
};

const PEAR: readonly BowlRing[] = [
  [0, .024, .03], [.012, .054, .058], [.036, .087, .083], [.072, .112, .099], [.115, .1225, .104], [.165, .118, .1],
  [.225, .099, .086], [.285, .073, .067], [.345, .046, .047], [.39, .028, .034], [.42, .0195, .028],
];
/** Right half of the flat body, foot to neck. */
const FLAT: readonly Point2[] = [[.077, 0], [.08, .07], [.089, .14], [.1, .2], [.103, .25], [.095, .295], [.075, .335], [.048, .362], [.0195, .376]];
/** Half of the narrow body, measured from a photographed instrument of the late 19th century. */
const LEAF: readonly Point2[] = [[.042, 0], [.057, .018], [.0665, .048], [.0805, .102], [.0865, .156], [.0865, .21], [.082, .264], [.069, .318], [.057, .345], [.043, .372], [.034, .399], [.024, .437], [.019, .475]];
const NUT = .938, TOP = 1.03;

const flip = (q: readonly Point2[]) => q.map(([x, y]): Point2 => [-x, y]).reverse();
const mirror = (q: readonly Point2[]) => [...q, ...flip(q.filter(([x]) => x > 0))];

/** A flat band of tapering width along a polyline. */
const ribbon = (path: Point2[], width: number): Point2[] => {
  const side = (k: number) => path.map(([x, y], i): Point2 => {
    const u = path[Math.max(0, i - 1)]!, v = path[Math.min(path.length - 1, i + 1)]!, l = Math.hypot(v[0] - u[0], v[1] - u[1]);
    const w = k * width * (i === path.length - 1 ? .35 : .5);
    return [x + (v[1] - u[1]) / l * w, y - (v[0] - u[0]) / l * w];
  });
  return [...side(1), ...side(-1).reverse()];
};

export function createAsset(input: Partial<DombraParams> = {}) {
  const p = resolveParams(params, input), pear = p.body === 'jambyl', leaf = p.body === 'leaf';
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('face', p.faceColor).zone('accent', p.accentColor).zone('string', '#e2dac6');
  const BOARD = .003, F = .002; // the board's front is z = 0 and the neck stands 2 mm proud
  const right = pear ? PEAR.map(([y, w]): Point2 => [w, y]) : leaf ? LEAF : FLAT;
  const JOIN = right.at(-1)![1], eye = pear ? .28 : leaf ? .313 : .262;
  const half = (y: number) => .0175 - .0045 * (y - JOIN) / (NUT - JOIN);
  const hole = (x: number, y: number, r: number, n: number) => Array.from({ length: n }, (_, i): Point2 => [x + Math.cos(i * 2 * Math.PI / n) * r, y + Math.sin(i * 2 * Math.PI / n) * r]);
  /** One round hole, or three small ones in a triangle; `grow` clears them in the plate above. */
  const holes = (grow: number) => leaf ? [[0, .0105], [-.009, -.006], [.009, -.006]].map(([x, y]) => hole(x!, eye + y!, .0036 + grow, 7)) : [hole(0, eye, .0075 + grow, 10)];

  if (pear) {
    b.add('soundbox', bowlShell(PEAR, 7, { open: true }).translate(0, 0, -BOARD), 'wood');
    b.add('soundbox_hollow', bowlShell(PEAR.slice(2, 9).map(([y, w, d]): BowlRing => [y, w - .008, d - .01]), 7, { open: true, inward: true }).translate(0, 0, -BOARD), 'wood', { shade: .5 });
  } else {
    const inner = right.map(([x, y]): Point2 => [x * .92, .007 + y * .957]);
    b.add('soundbox', extrudeShape(shapeFrom(mirror(right), [mirror(inner)]), .05).translate(0, 0, -BOARD - .025), 'wood');
    b.add('back_board', plate(mirror(right), -BOARD - .055, .005), 'wood', { shade: .9 });
  }
  b.add('soundboard', extrudeShape(shapeFrom(mirror(right), holes(0)), BOARD).translate(0, 0, -BOARD / 2), 'face');

  if (p.inlay) {
    const low = eye + .034, edge = right.filter(([, y]) => y > low + .004).map(([x, y]): Point2 => [x - .003, y]);
    const at = right.findIndex(([, y]) => y >= low), [u, v] = [right[at - 1]!, right[at]!];
    const brim = u[0] + (v[0] - u[0]) * (low - u[1]) / (v[1] - u[1]) - .003;
    b.add('shoulder_plate', extrudeShape(shapeFrom(mirror([[0, eye - .02], [.011, eye - .015], [.016, eye], [brim * .42, eye + .018], [brim * .68, eye + .01], [brim, low], ...edge]), holes(.0003)), .0014).translate(0, 0, .0004), 'accent');
    // Two pairs of horns rising from a stem.
    const horn = (y: number, s: number): Point2[] => ([[0, 0], [.012, .006], [.022, .017], [.031, .013], [.033, .003], [.027, -.003], [.021, .001], [.022, .007]] as Point2[]).map(([x, v]) => [.0016 + x * s, y + v * s]);
    const horns = pear ? [[eye + .03, 1.15], [eye + .066, .68]] as const : [[eye + .024, 1.25], [eye + .06, .8]] as const;
    b.add('horn_pattern', combine([
      plate([[-.0017, eye + .018], [.0017, eye + .018], [.0017, horns[1][0] + .02], [0, horns[1][0] + .028], [-.0017, horns[1][0] + .02]], .0009, .0009),
      ...horns.flatMap(([y, s]) => { const q = ribbon(horn(y, s), .0042); return [plate(q, .0009, .0009), plate(flip(q), .0009, .0009)]; }),
    ]), 'face', { shade: 1.12 });
    b.add('foot_leaf', plate(mirror([[.014, .003], [.0165, .014], [.01, .025], [0, .038]]), -.0003, .0014), 'accent');
  }

  b.add('neck', bowlShell([[JOIN - .014, .0175, .028], [JOIN + .05, half(JOIN + .05), .022], [NUT + .004, half(NUT), .019]], 6).translate(0, 0, F), 'wood');
  const head: Point2[] = [[.0135, NUT - .002], [.0145, NUT + .01], [.0235, NUT + .026], [.0215, NUT + .042], [.013, NUT + .066], [.0165, TOP - .003], [.009, TOP]];
  b.add('head', plate(mirror(head), F - .016, .016), 'wood', { shade: 1.1 });
  if (p.inlay) b.add('head_edge', extrudeShape(shapeFrom(mirror(head.map(([x, y]): Point2 => [x + .002, y + (y > TOP - .004 ? .0018 : 0)])), [mirror(head.map(([x, y], i): Point2 => [x - .0005, y - (i > 4 ? .0006 : -.0001 * (i === 0 ? 1 : 0))]))]), .013).translate(0, 0, F - .008), 'accent');

  // Gut frets tied right round the neck.
  const BR = leaf ? .198 : .067, CROWN = .0115, scale = NUT - BR;
  const steps = p.frets === 'nine' ? [2, 3, 5, 7, 8, 10, 12, 14, 15] : Array.from({ length: 13 }, (_, i) => i + 1);
  b.add('frets', combine(steps.map(s => {
    const y = BR + scale * 2 ** (-s / 12), d = .022 - .003 * (y - JOIN - .05) / (NUT - JOIN - .05);
    return bowlShell([-.0011, .0011].map((e): BowlRing => [y + e, half(y) + .0007, Math.max(.0195, d) + .0022]), 6).translate(0, 0, F + .0009);
  })), 'string', { shade: .9 });
  b.add('nut', box([half(NUT) * 2 + .001, .004, .0042], [0, NUT, F + .0017]), 'string');

  // Both pegs are pushed in from behind: the strings wind on their front ends.
  const pegs: Point2[] = [[-.0085, NUT + .032], [.0015, NUT + .072]];
  b.add('tuning_pegs', combine(pegs.flatMap(([x, y]): BufferGeometry[] => [
    rod([x, y, F - .024], [x, y, F + .008], .0034, 6),
    loft([[-.0225, .003, .004], [-.03, .0045, .01], [-.043, .0042, .0105], [-.049, .002, .005]].map(([z, rx, ry]) => ({ at: [x, y, F + z!] as Vector3Tuple, rx: rx!, ry: ry! })), { sides: 6 }),
  ])), 'accent');

  const r = .0007;
  b.add('bridge', loft([{ at: [0, BR, -.0004], rx: .017, ry: .0032 }, { at: [0, BR, CROWN], rx: .013, ry: .0013 }], { rect: true }), 'wood', { shade: 1.25 });
  b.add('tailpiece', combine([rod([0, .002, -.012], [0, -.005, -.012], .004, 6), rod([0, -.0045, -.012], [0, -.0075, -.012], .0065, 6)]), 'accent');
  ([['low', -1], ['high', 1]] as const).forEach(([name, k], i) => {
    const [px, py] = pegs[i]!;
    const path: Vector3Tuple[] = [[k * .0042, -.0035, -.012], [k * .0048, -.0002, .0014 + r], [k * .0075, BR, CROWN + r * .5], [k * .0065, NUT, F + .0038 + r * .5], [px, py, F + .0045]];
    b.add(`string_${name}`, combine(path.slice(1).map((v, j) => rod(path[j]!, v, r, 4))), 'string');
  });

  b.scale(TOP / (TOP + .0075 + (p.inlay ? .0018 : 0)));
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p, courseLayout: { courses: 2, stringsPerCourse: 1, totalStrings: 2 } });
}

export default createAsset;
