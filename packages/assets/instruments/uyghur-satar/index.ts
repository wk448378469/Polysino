/**
 * Uyghur satar (维吾尔族萨塔尔): a long-necked bowed lute with one
 * melodic string, a bank of sympathetic strings, a pear-shaped resonator,
 * two sound holes, a main bridge, a sympathetic-string guide bridge and a
 * violin-style bow.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, soundboard faces +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  lerp,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-satar',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族萨塔尔', en: 'Uyghur satar' },
  summary: {
    zh: '维吾尔族木卡姆传统中的长颈拉弦乐器，梨形琴体配薄面板、双月牙音孔和十八个琴杆品位。模型明确区分一根主奏弦与九至十二根共鸣弦，分别经过主琴桥和共鸣弦导向琴桥，在琴枕处分列后连接琴头上的弦轴，尾部共同固定于尾板。',
    en: 'The Uyghur satar is a long-necked bowed instrument associated with muqam. It has a pear-shaped body, thin soundboard, paired crescent sound holes and eighteen frets. The model separates one melodic string from nine to twelve sympathetic strings, routing them over a main bridge and a dedicated sympathetic guide bridge, through the nut to the pegbox, and into a shared tailpiece.',
  },
  tags: ['instrument', 'bowed', 'lute', 'one-melodic-string', 'sympathetic-strings', 'satar', 'sada', 'seltar', 'uyghur', 'xinjiang', 'muqam'],
  dimensions: [0.28, 1.45, 0.18],
  triangleBudget: 3400,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  sympatheticStrings: {
    type: 'choice', default: 'twelve', options: ['twelve', 'nine'],
    optionLabels: { twelve: { zh: '十二根共鸣弦', en: 'Twelve sympathetic strings' }, nine: { zh: '九根共鸣弦', en: 'Nine sympathetic strings' } },
    affects: 'geometry', label: { zh: '共鸣弦数量', en: 'Sympathetic strings' },
    describe: { zh: '资料中可见九至十三根共鸣弦，默认采用一根主奏弦加十二根共鸣弦。', en: 'Sources describe nine to thirteen sympathetic strings. The default is one melodic string plus twelve sympathetic strings.' },
  },
  body: {
    type: 'choice', default: 'pear', options: ['pear', 'gourd'],
    optionLabels: { pear: { zh: '梨形', en: 'Pear' }, gourd: { zh: '长瓢形', en: 'Long gourd' } },
    affects: 'geometry', label: { zh: '共鸣箱', en: 'Resonator' },
    describe: { zh: '萨塔尔琴体常呈长颈梨形或葫芦形轮廓，不同制作者的肩部和底部比例会变化。', en: 'Satar bodies use long-necked pear or gourd-like outlines with regional variation in the shoulders and base.' },
  },
  woodColor: {
    type: 'color', default: '#63361f', label: { zh: '木色', en: 'Wood' },
    describe: { zh: '共鸣箱、琴杆、琴头和弦轴的木色。', en: 'Wood color for the resonator, neck, pegbox and pegs.' },
  },
  faceColor: {
    type: 'color', default: '#c58a4a', label: { zh: '面板与琴桥', en: 'Soundboard and bridges' },
    describe: { zh: '薄木面板、主琴桥和共鸣弦导向琴桥的颜色。', en: 'Color of the thin soundboard, main bridge and sympathetic guide bridge.' },
  },
  stringColor: {
    type: 'color', default: '#e5d8ba', label: { zh: '琴弦与弓毛', en: 'Strings and bow hair' },
    describe: { zh: '主弦、共鸣弦、品位和弓毛的颜色。', en: 'Color of the melodic string, sympathetic strings, frets and bow hair.' },
  },
  accentColor: {
    type: 'color', default: '#d3b078', label: { zh: '骨木饰件', en: 'Bone and trim' },
    describe: { zh: '弦枕、尾部固定件和琴体边缘饰件的颜色。', en: 'Color of the nut, tail anchors and body trim.' },
  },
});

export type UyghurSatarParams = ParamValues<typeof params>;

export const presets = {
  twelve: {},
  nine: { sympatheticStrings: 'nine' },
  pear: {},
  gourd: { body: 'gourd', woodColor: '#7a4828' },
} satisfies Record<string, Partial<UyghurSatarParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  twelve: { zh: '十二根共鸣弦', en: 'Twelve resonant strings' },
  nine: { zh: '九根共鸣弦', en: 'Nine resonant strings' },
  pear: { zh: '梨形琴体', en: 'Pear body' },
  gourd: { zh: '长瓢形琴体', en: 'Long gourd body' },
};

function outline(kind: UyghurSatarParams['body']): Point2[] {
  if (kind === 'gourd') return [
    [0, 0], [0.085, 0.025], [0.125, 0.09], [0.12, 0.17], [0.085, 0.23],
    [0.065, 0.29], [0.075, 0.38], [0.115, 0.46], [0.12, 0.53], [0.09, 0.59],
    [0.04, 0.63], [-0.04, 0.63], [-0.09, 0.59], [-0.12, 0.53], [-0.115, 0.46],
    [-0.075, 0.38], [-0.065, 0.29], [-0.085, 0.23], [-0.12, 0.17], [-0.125, 0.09], [-0.085, 0.025],
  ];
  return [
    [0, 0], [0.095, 0.03], [0.135, 0.11], [0.14, 0.22], [0.125, 0.34],
    [0.09, 0.46], [0.045, 0.52], [-0.045, 0.52], [-0.09, 0.46],
    [-0.125, 0.34], [-0.14, 0.22], [-0.135, 0.11], [-0.095, 0.03],
  ];
}

function crescent(cx: number, cy: number, sx: number, sy: number): Point2[] {
  const points: Point2[] = [];
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI * 0.75 + (i / 8) * Math.PI * 1.5;
    points.push([cx + Math.cos(a) * sx, cy + Math.sin(a) * sy]);
  }
  for (let i = 8; i >= 0; i--) {
    const a = -Math.PI * 0.62 + (i / 8) * Math.PI * 1.24;
    points.push([cx + Math.cos(a) * sx * 0.54, cy + Math.sin(a) * sy * 0.54]);
  }
  return points;
}

export function createAsset(input: Partial<UyghurSatarParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor).zone('face', p.faceColor).zone('strings', p.stringColor)
    .zone('accent', p.accentColor).zone('shadow', '#21140e');
  const body = outline(p.body);
  const bodyTop = p.body === 'gourd' ? 0.63 : 0.52;
  const neckBottom = bodyTop - 0.02;
  const neckTop = 1.18;
  const headBottom = neckTop;
  const front = 0.058;

  const resonator = extrudeFront(body, 0.11, { bevel: 0.006 });
  resonator.translate(0, 0, -0.004);
  b.add('resonator', resonator, 'wood');
  const face = extrudeFront(body.map(([x, y]) => [x * 0.95, 0.27 + (y - 0.27) * 0.95] as Point2), 0.006);
  face.translate(0, 0, front);
  b.add('soundboard', face, 'face');

  const holes = combine([crescent(-0.048, bodyTop - 0.12, 0.024, 0.055), crescent(0.048, bodyTop - 0.12, 0.024, 0.055)].map((shape) => extrudeFront(shape, 0.001)));
  holes.translate(0, 0, front + 0.003);
  b.add('sound_holes', holes, 'shadow', { shade: 0.72 });

  const mainBridgeY = 0.17;
  const sympatheticBridgeY = 0.115;
  b.add('bridge', box([0.14, 0.016, 0.018], [0, mainBridgeY, front + 0.009]), 'face', { shade: 1.1 });
  b.add('sympathetic_bridge', box([0.18, 0.012, 0.014], [0, sympatheticBridgeY, front + 0.007]), 'face', { shade: 0.95 });
  b.add('tailpiece', box([0.17, 0.045, 0.018], [0, 0.035, front + 0.006]), 'wood', { shade: 0.72 });

  b.add('neck', box([0.07, neckTop - neckBottom, 0.044], [0, (neckBottom + neckTop) / 2, 0.008]), 'wood', { shade: 1.05 });
  const frets: BufferGeometry[] = [];
  for (let i = 0; i < 18; i++) {
    const y = lerp(neckBottom + 0.04, neckTop - 0.055, i / 17);
    frets.push(rod([-0.043, y, 0.045], [0.043, y, 0.045], 0.0016, 4));
  }
  b.add('frets', combine(frets), 'strings', { shade: 0.84 });

  const head = extrudeFront([[-0.052, 0], [0.052, 0], [0.061, 0.055], [0.057, 0.13], [0.045, 0.24], [-0.045, 0.24], [-0.057, 0.13], [-0.061, 0.055]], 0.055);
  head.translate(0, headBottom, 0.006);
  b.add('pegbox', head, 'wood', { shade: 0.92 });

  const sympatheticCount = p.sympatheticStrings === 'twelve' ? 12 : 9;
  const pegPoints: Vector3Tuple[] = [];
  const pegParts: BufferGeometry[] = [];
  const pegStart = headBottom + 0.027;
  const pegStep = sympatheticCount === 12 ? 0.0142 : 0.019;
  for (let i = 0; i < sympatheticCount + 1; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const y = pegStart + i * pegStep;
    const base: Vector3Tuple = [side * 0.044, y, 0.061];
    const tip: Vector3Tuple = [side * 0.105, y, 0.061];
    pegParts.push(rod(base, tip, 0.0038, 5, 0.0055));
    pegParts.push(box([0.022, 0.019, 0.012], [side * 0.113, y, 0.061]));
    pegPoints.push(base);
  }
  b.add('tuning_pegs', combine(pegParts), 'wood', { shade: 0.8 });
  b.add('nut', box([0.17, 0.012, 0.014], [0, neckTop - 0.005, 0.052]), 'accent', { shade: 1.08 });

  const mainPeg = pegPoints[0]!;
  const mainString: BufferGeometry[] = [
    rod([0, 0.04, front + 0.027], [0, mainBridgeY, front + 0.034], 0.0019, 4),
    rod([0, mainBridgeY, front + 0.034], [0, neckTop - 0.005, 0.062], 0.0019, 4),
    rod([0, neckTop - 0.005, 0.062], mainPeg, 0.0019, 4),
  ];
  b.add('main_string', combine(mainString), 'strings');

  const sympatheticLines: BufferGeometry[] = [];
  const tailAnchors: BufferGeometry[] = [];
  const spacing = sympatheticCount === 12 ? 0.0105 : 0.013;
  for (let i = 0; i < sympatheticCount; i++) {
    const centered = i - (sympatheticCount - 1) / 2;
    const x = centered * spacing;
    const nutX = centered * 0.0108;
    const peg = pegPoints[i + 1]!;
    const tail: Vector3Tuple = [x, 0.043, front + 0.022];
    const guide: Vector3Tuple = [x, sympatheticBridgeY, front + 0.026];
    const nut: Vector3Tuple = [nutX, neckTop - 0.005, 0.061];
    sympatheticLines.push(rod(tail, guide, 0.00125, 4), rod(guide, nut, 0.00125, 4), rod(nut, peg, 0.00125, 4));
    tailAnchors.push(rod([x, 0.036, front + 0.017], [x, 0.036, front + 0.029], 0.0027, 4));
  }
  b.add('sympathetic_strings', combine(sympatheticLines), 'strings');
  b.add('tail_anchor', combine(tailAnchors), 'accent', { shade: 0.9 });

  // A violin-style bow sits in front of the instrument and remains visually
  // separate from the strings, while spanning their playable y range.
  const bowA: Vector3Tuple = [-0.19, 0.08, 0.19];
  const bowB: Vector3Tuple = [0.18, 0.94, 0.19];
  const bowMid: Vector3Tuple = [-0.025, 0.52, 0.215];
  b.add('bow_stick', combine([rod(bowA, bowMid, 0.0037, 5), rod(bowMid, bowB, 0.0037, 5)]), 'wood', { shade: 0.78 });
  b.add('bow_hair', rod([-0.17, 0.1, 0.17], [0.16, 0.91, 0.17], 0.0013, 4), 'strings');

  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: {
      courses: sympatheticCount + 1,
      stringsPerCourse: 1,
      totalStrings: sympatheticCount + 1,
      melodyStrings: 1,
      sympatheticStrings: sympatheticCount,
    },
  });
}

export default createAsset;
