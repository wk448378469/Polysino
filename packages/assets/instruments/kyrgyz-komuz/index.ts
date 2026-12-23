/**
 * Kyrgyz komuz (库姆孜): a slim fretless three-string lute carved from one block.
 * Size and layout follow a komuz in the Oriental Musical Instruments Museum,
 * Shanghai. Sources: ./culture.md
 *
 * Meters, Y up, strings face +Z. Inside createAsset y = 0 is the foot of the body.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeShape, loft, plate, resolveParams, rod, shapeFrom,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'kyrgyz-komuz', version: '0.1.0', category: 'instruments', ethnicGroups: ['kyrgyz'],
  name: { zh: '柯尔克孜族库姆孜', en: 'Kyrgyz komuz' },
  summary: {
    zh: '一整块木头挖成的三弦琴，琴身薄得只有三厘米，琴杆上一个品也没有。三个弦轴全排在琴头的同一侧。柯尔克孜族有句老话：伴着你生与死的，是一把库姆孜琴。',
    en: 'A three-string lute hollowed from one block of wood, its body barely three centimetres thick and its neck without a single fret. All three pegs sit on the same side of the head. A Kyrgyz saying has it that the komuz is with you from birth to death.',
  },
  tags: ['新疆', '克孜勒苏', '弹拨', '三弦', '无品', '整木', 'Xinjiang', 'Kizilsu', 'plucked', 'fretless', 'three strings', 'carved'],
  dimensions: [0.219, 0.86, 0.039], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range', default: .86, min: .8, max: 1, step: .02, unit: 'm', affects: 'geometry', label: { zh: '全长', en: 'Length' },
    describe: { zh: '馆藏的一件长 86 厘米，资料里也有 90 厘米和一米左右的。', en: 'The museum piece is 86 cm long. Others are recorded at 90 cm and about a metre.' },
  },
  neck: {
    type: 'choice', default: 'red', options: ['red', 'natural'], affects: 'geometry',
    optionLabels: { red: { zh: '另漆指板', en: 'Painted fingerboard' }, natural: { zh: '原木', en: 'Bare wood' } },
    label: { zh: '琴杆正面', en: 'Neck front' },
    describe: { zh: '琴杆正面可以贴一条上了漆的指板，也可以就是原来的木头。', en: 'The front of the neck may carry a painted fingerboard or be left as bare wood.' },
  },
  woodColor: { type: 'color', default: '#8b4a2a', label: { zh: '琴身', en: 'Body' }, describe: { zh: '整块杏木或柳木。', en: 'One block of apricot or willow.' } },
  faceColor: { type: 'color', default: '#dfc48c', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '松木薄板。', en: 'A thin pine board.' } },
  neckColor: { type: 'color', default: '#a8301f', label: { zh: '指板与琴头', en: 'Fingerboard and head' }, describe: { zh: '指板、琴头和弦轴的漆色。', en: 'Paint of the fingerboard, head and pegs.' } },
});

export type KyrgyzKomuzParams = ParamValues<typeof params>;
export const presets = {
  red: {},
  natural: { neck: 'natural', woodColor: '#a9713f', neckColor: '#8a5530' },
  long: { length: 1, woodColor: '#6a3b25', faceColor: '#c9a064', neckColor: '#3b231a' },
} satisfies Record<string, Partial<KyrgyzKomuzParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  red: { zh: '红漆指板', en: 'Red fingerboard' }, natural: { zh: '原木', en: 'Bare wood' }, long: { zh: '一米长琴', en: 'One metre long' },
};

/** Right half of the body, foot to shoulder. */
const RIGHT: readonly Point2[] = [
  [.022, 0], [.055, .012], [.088, .04], [.107, .078], [.11, .115], [.102, .155], [.083, .196], [.063, .235], [.049, .275], [.04, .32], [.0335, .375], [.028, .392], [.018, .4],
];
const JOIN = .4, NUT = .73, TOP = .86, T = .027;
const flip = (q: readonly Point2[]) => q.map(([x, y]): Point2 => [-x, y]).reverse();
const mirror = (q: readonly Point2[]) => [...q, ...flip(q)];
const half = (y: number) => .018 - .0055 * (y - JOIN) / (TOP - JOIN);

export function createAsset(input: Partial<KyrgyzKomuzParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('face', p.faceColor).zone('neck', p.neckColor)
    .zone('string', '#e6e1d2').zone('bone', '#ece4cf').zone('dark', '#251c18');

  // One block: walls, floor and neck, with the hollow under a thin pine board.
  const inner = RIGHT.slice(0, 11).map(([x, y]): Point2 => [x * .9, .008 + y * .95]);
  b.add('body', combine([
    extrudeShape(shapeFrom(mirror(RIGHT), [mirror(inner)]), T - .006).translate(0, 0, -.003 - (T - .006) / 2),
    plate(mirror(RIGHT), -T - .003, .006),
    loft([{ at: [0, JOIN - .012, -.015], rx: .018, ry: .0145 }, { at: [0, TOP, -.0115], rx: half(TOP), ry: .0115 }], { rect: true }),
  ]), 'wood');
  const eye = Array.from({ length: 8 }, (_, i): Point2 => [Math.cos(i * Math.PI / 4) * .005, .285 + Math.sin(i * Math.PI / 4) * .005]);
  b.add('soundboard', extrudeShape(shapeFrom(mirror(RIGHT), [eye]), .003).translate(0, 0, -.0015), 'face');

  const F = p.neck === 'red' ? .0025 : .0002;
  if (p.neck === 'red') b.add('fingerboard', plate([[-half(JOIN), JOIN + .0005], [half(JOIN), JOIN + .0005], [half(TOP), TOP], [-half(TOP), TOP]], -.0005, F + .0005), 'neck');
  b.add('nut', box([half(NUT) * 2 + .0008, .0045, .0055], [0, NUT, F + .0021]), 'bone');

  // Three T-shaped pegs, all on the left side of the plain head.
  const pegs = [.748, .784, .82], PZ = -.0105;
  b.add('tuning_pegs', combine(pegs.flatMap(y => [
    rod([half(y) + .004, y, PZ], [-half(y) - .02, y, PZ], .0032, 6, .0042),
    loft([[-.013, .0045], [-.006, .0062], [.006, .0062], [.013, .0045]].map(([d, w]) => ({ at: [-half(y) - .0225, y + d!, PZ] as Vector3Tuple, rx: w!, ry: .0052 })), { sides: 6 }),
  ])), 'neck', { shade: .85 });

  // Strings: leather loops at the foot, a low bridge, the nut, then each to its own peg.
  const BR = .135, CROWN = .0085, r = .0006;
  b.add('bridge', loft([{ at: [0, BR, -.0004], rx: .02, ry: .0036 }, { at: [0, BR, CROWN], rx: .0175, ry: .0016 }], { rect: true }), 'bone', { shade: .72 });
  b.add('tailpiece', combine([-1, 0, 1].map(k =>
    loft([[.024, .0014], [.001, .0014], [-.0012, -.004], [-.0012, -.018]].map(([y, z]) => ({ at: [k * .0076, y!, z!] as Vector3Tuple, rx: .0031, ry: .0014 })), { rect: true }))), 'dark');
  [-1, 0, 1].forEach((k, i) => {
    const n = k * .0085, y = pegs[i]!, e = -half(y) - .0035;
    const path: Vector3Tuple[] = [[k * .0076, .021, .0026], [k * .0125, BR, CROWN + r * .5], [n, NUT, F + .00485 + r * .5], [e, y, F + .0008], [e, y, PZ + .0035]];
    b.add(`string_${i + 1}`, combine(path.slice(1).map((v, j) => rod(path[j]!, v, r, 4))), 'string');
  });

  b.scale(p.length / (TOP + .0026)); // the leather loops reach 2.6 mm below the foot
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p, courseLayout: { courses: 3, stringsPerCourse: 1, totalStrings: 3 } });
}

export default createAsset;
