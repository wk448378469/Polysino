/**
 * Kazakh kobyz (哈萨克族库布孜): a spoon-shaped bowed lute with a lower
 * skin sound table, two horsehair strings and a curved horsehair bow.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, skin and strings face +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  extrudeShape,
  lerp,
  resolveParams,
  rod,
  shapeFrom,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'kazakh-kobyz',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['kazakh'],
  name: { zh: '哈萨克族库布孜', en: 'Kazakh kobyz' },
  summary: {
    zh: '哈萨克族古老的拉弦乐器，琴体以整木挖制成勺形音箱，下部蒙皮，上部敞开，细长琴杆无品，张两股马尾弦，琴头设弦枕和弦轴，配马尾琴弓。库布孜流传于新疆伊犁、昌吉和巴里坤等哈萨克族聚居区。',
    en: 'The Kazakh kobyz is an old bowed lute carved in a spoon-like form. Its lower resonator is covered with skin while the upper chamber is open. It has a fretless neck, two horsehair strings, a nut, tuning pegs and a horsehair bow, and is found among Kazakh communities in Xinjiang.',
  },
  tags: ['instrument', 'bowed', 'lute', 'two-string', 'horsehair', 'qobyz', 'kobyz', 'xinjiang', 'ili', 'barkol'],
  dimensions: [0.38, 0.98, 0.2],
  triangleBudget: 2800,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', default: 'spoon', options: ['spoon', 'round'],
    optionLabels: { spoon: { zh: '勺形琴体', en: 'Spoon body' }, round: { zh: '圆腹琴体', en: 'Rounded body' } },
    affects: 'geometry', label: { zh: '琴体', en: 'Body' },
    describe: { zh: '传统库布孜的共鸣箱常呈勺形，也有圆腹和地方变体。', en: 'The traditional resonator is often spoon-shaped, with rounded regional variants.' },
  },
  pegs: {
    type: 'choice', default: 'two', options: ['two', 'three'],
    optionLabels: { two: { zh: '双弦轴', en: 'Two pegs' }, three: { zh: '三弦轴', en: 'Three pegs' } },
    affects: 'geometry', label: { zh: '弦轴', en: 'Pegs' },
    describe: { zh: '现代两弦形制常见两个弦轴，部分传统或地方形制可见三个弦轴。', en: 'Modern two-string forms commonly use two pegs, while some traditional regional forms have three.' },
  },
  skinColor: {
    type: 'color', default: '#c5a878', label: { zh: '蒙皮', en: 'Skin' },
    describe: { zh: '骆驼羔皮、羊皮或其他皮膜的颜色。', en: 'Color of the camel, sheep or other skin membrane.' },
  },
  woodColor: {
    type: 'color', default: '#4d2b1c', label: { zh: '木色', en: 'Wood' },
    describe: { zh: '整木琴体、琴杆和琴头的颜色。', en: 'Wood of the carved body, neck and head.' },
  },
  stringColor: {
    type: 'color', default: '#d9d0b7', label: { zh: '马尾弦', en: 'Horsehair strings' },
    describe: { zh: '马尾或筋弦的颜色。', en: 'Color of the horsehair or sinew strings.' },
  },
  accentColor: {
    type: 'color', default: '#e7d6af', label: { zh: '琴马与饰件', en: 'Bridge and trim' },
    describe: { zh: '琴马、弦枕和琴体边缘饰件的颜色。', en: 'Color of the bridge, nut and body trim.' },
  },
});

export type KazakhKobyzParams = ParamValues<typeof params>;

export const presets = {
  spoon: {},
  round: { body: 'round', woodColor: '#6d4328' },
  twoPeg: {},
  threePeg: { pegs: 'three' },
} satisfies Record<string, Partial<KazakhKobyzParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  spoon: { zh: '勺形琴体', en: 'Spoon body' },
  round: { zh: '圆腹琴体', en: 'Rounded body' },
  twoPeg: { zh: '两弦轴', en: 'Two pegs' },
  threePeg: { zh: '三弦轴', en: 'Three pegs' },
};

const bodyOutline = (kind: KazakhKobyzParams['body']): Point2[] => kind === 'round'
  ? Array.from({ length: 20 }, (_, i) => {
      const a = -Math.PI / 2 + i / 20 * Math.PI * 2;
      return [Math.cos(a) * 0.14, 0.25 + Math.sin(a) * 0.23] as Point2;
    })
  : [[0, 0.03], [0.09, 0.06], [0.13, 0.14], [0.14, 0.25], [0.125, 0.37], [0.095, 0.48], [0.065, 0.54], [-0.065, 0.54], [-0.095, 0.48], [-0.125, 0.37], [-0.14, 0.25], [-0.13, 0.14], [-0.09, 0.06]];

export function createAsset(input: Partial<KazakhKobyzParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor).zone('skin', p.skinColor).zone('strings', p.stringColor)
    .zone('accent', p.accentColor).zone('shadow', '#1a120e');
  const body = bodyOutline(p.body);
  const bodyTop = 0.54;
  const neckBottom = 0.47;
  const neckTop = 0.86;
  const headBottom = 0.86;
  const headTop = 0.98;
  const front = 0.05;

  const shell = extrudeFront(body, 0.09, { bevel: 0.005 });
  shell.translate(0, 0, -0.004);
  b.add('resonator', shell, 'wood');

  // The lower chamber is covered by skin. The dark upper opening and its rim
  // keep the spoon-like open body readable at gallery scale.
  const skinOutline: Point2[] = Array.from({ length: 18 }, (_, i) => {
    const a = -Math.PI / 2 + i / 18 * Math.PI * 2;
    return [Math.cos(a) * 0.115, 0.24 + Math.sin(a) * 0.18] as Point2;
  });
  const skin = extrudeFront(skinOutline, 0.006);
  skin.translate(0, 0, front);
  b.add('skin', skin, 'skin');
  const openingOuter: Point2[] = [[-0.065, 0.36], [-0.08, 0.43], [-0.055, 0.52], [0, 0.55], [0.055, 0.52], [0.08, 0.43], [0.065, 0.36]];
  const openingInner: Point2[] = openingOuter.map(([x, y]) => [x * 0.72, 0.37 + (y - 0.37) * 0.78] as Point2);
  b.add('opening', extrudeFront(openingInner, 0.002), 'shadow', { shade: 0.7 });
  const rim = extrudeShape(shapeFrom(openingOuter, [openingInner.slice().reverse()]), 0.006);
  rim.translate(0, 0, front + 0.002);
  b.add('opening_rim', rim, 'accent', { shade: 0.86 });

  b.add('bridge', box([0.09, 0.014, 0.018], [0, 0.22, front + 0.008]), 'accent', { shade: 1.04 });
  b.add('tailpiece', box([0.07, 0.032, 0.016], [0, 0.055, front + 0.006]), 'wood', { shade: 0.72 });

  // The neck rises to the same front plane as the skin and bridge. This keeps
  // the strings seated on the playing surface through the open upper chamber.
  const neckZ = 0.03;
  b.add('neck', box([0.042, neckTop - neckBottom, 0.035], [0, (neckBottom + neckTop) / 2, neckZ]), 'wood', { shade: 1.06 });
  b.add('nut', box([0.052, 0.01, 0.012], [0, neckTop - 0.005, 0.043]), 'accent', { shade: 1.08 });

  const head = extrudeFront([[-0.038, 0], [0.038, 0], [0.05, 0.05], [0.06, 0.1], [0.045, 0.12], [-0.045, 0.12], [-0.06, 0.1], [-0.05, 0.05]], 0.045);
  head.translate(0, headBottom, 0.026);
  b.add('pegbox', head, 'wood', { shade: 0.92 });
  const pegPositions: Vector3Tuple[] = p.pegs === 'two'
    ? [[-0.022, 0.91, 0.042], [0.022, 0.95, 0.042]]
    : [[-0.022, 0.9, 0.042], [0.022, 0.93, 0.042], [-0.022, 0.96, 0.042]];
  const pegParts: BufferGeometry[] = [];
  for (const [x, y, z] of pegPositions) {
    const side = x < 0 ? -1 : 1;
    pegParts.push(rod([x, y, z], [x + side * 0.065, y, z], 0.004, 5, 0.006));
    pegParts.push(box([0.022, 0.024, 0.012], [x + side * 0.072, y, z]));
  }
  b.add('tuning_pegs', combine(pegParts), 'wood', { shade: 0.8 });

  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? -1 : 1;
    const x = side * 0.009;
    const tail: Vector3Tuple = [x, 0.06, front + 0.018];
    const bridge: Vector3Tuple = [x, 0.22, front + 0.022];
    const nut: Vector3Tuple = [side * 0.008, neckTop - 0.005, 0.043];
    const peg = pegPositions[Math.min(i, pegPositions.length - 1)]!;
    const stringName = `string_${i + 1}`;
    b.add(`${stringName}_tail`, rod(tail, bridge, 0.002, 4), 'strings');
    b.add(`${stringName}_neck`, rod(bridge, nut, 0.002, 4), 'strings');
    b.add(`${stringName}_peg`, rod(nut, peg, 0.002, 4), 'strings');
  }

  // A separate arched bow sits in front of the instrument, close enough to
  // read as an intentional playing accessory without intersecting the strings.
  const bowA: Vector3Tuple = [-0.16, 0.08, 0.16];
  const bowB: Vector3Tuple = [0.15, 0.7, 0.16];
  const bowMid: Vector3Tuple = [-0.02, 0.4, 0.19];
  b.add('bow_stick', combine([rod(bowA, bowMid, 0.004, 5), rod(bowMid, bowB, 0.004, 5)]), 'wood', { shade: 0.78 });
  b.add('bow_hair', rod([-0.145, 0.09, 0.15], [0.135, 0.69, 0.15], 0.0014, 4), 'strings');

  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses: 2, stringsPerCourse: 1, totalStrings: 2, material: 'horsehair' },
  });
}

export default createAsset;
