/**
 * Uyghur aijieke / gijak (维吾尔族艾捷克): a bowed lute with a rounded
 * resonator, skin sound table, main strings and a bank of sympathetic strings.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, sound table and strings face +Z.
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
  id: 'uyghur-aijieke',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族艾捷克', en: 'Uyghur aijieke (gijak)' },
  summary: {
    zh: '维吾尔族木卡姆传统中的弓弦乐器，球形或半球形木制共鸣箱蒙皮，面板开U形音孔，琴杆无指板。模型采用两根主奏弦和八根共鸣弦，主弦由马尾弓夹在两弦之间擦奏，共鸣弦沿琴杆两侧连接到独立弦轴，全部弦线经过琴桥、琴枕并固定于尾板。',
    en: 'The Uyghur aijieke, or gijak, is a bowed lute associated with muqam. Its rounded wooden resonator carries a skin sound table and a U-shaped sound hole, while the neck is fretless. The default model has two bowed melody strings and eight sympathetic strings. The bow runs between the melody strings, and every string has an explicit bridge, nut, peg and tail-anchor route.',
  },
  tags: ['instrument', 'bowed', 'lute', 'gijak', 'aijieke', 'two-main-strings', 'sympathetic-strings', 'uyghur', 'xinjiang', 'muqam'],
  dimensions: [0.28, 1.05, 0.18],
  triangleBudget: 3000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  mainStrings: {
    type: 'choice', default: 'two', options: ['one', 'two', 'three'],
    optionLabels: {
      one: { zh: '一根主弦', en: 'One melody string' },
      two: { zh: '两根主弦', en: 'Two melody strings' },
      three: { zh: '三根主弦', en: 'Three melody strings' },
    },
    affects: 'geometry', label: { zh: '主奏弦', en: 'Melody strings' },
    describe: { zh: '艾捷克有一至三根主奏弦，刀郎形制常见两根，改良形制也可见三根。', en: 'Aijieke forms have one to three melody strings. Two is common in Dolan forms, while improved forms may use three.' },
  },
  sympatheticStrings: {
    type: 'choice', default: 'eight', options: ['six', 'eight', 'ten', 'twelve'],
    optionLabels: {
      six: { zh: '六根共鸣弦', en: 'Six sympathetic strings' },
      eight: { zh: '八根共鸣弦', en: 'Eight sympathetic strings' },
      ten: { zh: '十根共鸣弦', en: 'Ten sympathetic strings' },
      twelve: { zh: '十二根共鸣弦', en: 'Twelve sympathetic strings' },
    },
    affects: 'geometry', label: { zh: '共鸣弦', en: 'Sympathetic strings' },
    describe: { zh: '不同地方形制可见六至十二根共鸣弦，默认取刀郎艾捷克常见的八根。', en: 'Regional forms use six to twelve sympathetic strings. The default is eight, common for Dolan gijak.' },
  },
  body: {
    type: 'choice', default: 'round', options: ['round', 'halfRound'],
    optionLabels: { round: { zh: '球形', en: 'Round' }, halfRound: { zh: '半球形', en: 'Half round' } },
    affects: 'geometry', label: { zh: '共鸣箱', en: 'Resonator' },
    describe: { zh: '共鸣箱可见球形、半球形和地区化的圆筒形变体。', en: 'Resonators range from round and half-round bodies to regional cylindrical variants.' },
  },
  woodColor: {
    type: 'color', default: '#633922', label: { zh: '木色', en: 'Wood' },
    describe: { zh: '共鸣箱、琴杆、琴头和弦轴的木色。', en: 'Wood color for the resonator, neck, pegbox and pegs.' },
  },
  skinColor: {
    type: 'color', default: '#d4bd8d', label: { zh: '蒙皮', en: 'Skin' },
    describe: { zh: '羊皮、驴皮或蟒皮琴面的颜色。', en: 'Color of the goat, donkey or reptile-skin sound table.' },
  },
  stringColor: {
    type: 'color', default: '#e3d7bd', label: { zh: '琴弦与弓毛', en: 'Strings and bow hair' },
    describe: { zh: '主奏弦、共鸣弦、弦枕和马尾弓毛的颜色。', en: 'Color of the melody strings, sympathetic strings, nut and horsehair bow.' },
  },
  accentColor: {
    type: 'color', default: '#d1a66d', label: { zh: '琴桥与饰件', en: 'Bridge and trim' },
    describe: { zh: '琴桥、尾部固定点和琴身装饰的颜色。', en: 'Color of the bridge, tail anchors and body trim.' },
  },
});

export type UyghurAijiekeParams = ParamValues<typeof params>;

export const presets = {
  dolan: {},
  hamidouble: { mainStrings: 'two', sympatheticStrings: 'twelve' },
  oneMain: { mainStrings: 'one', sympatheticStrings: 'eight' },
  threeMain: { mainStrings: 'three', sympatheticStrings: 'ten' },
  halfRound: { body: 'halfRound' },
} satisfies Record<string, Partial<UyghurAijiekeParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  dolan: { zh: '刀郎两主弦', en: 'Dolan, two melody strings' },
  hamidouble: { zh: '哈密共鸣弦', en: 'Hami sympathetic set' },
  oneMain: { zh: '一主弦', en: 'One melody string' },
  threeMain: { zh: '三主弦', en: 'Three melody strings' },
  halfRound: { zh: '半球琴箱', en: 'Half-round body' },
};

function outline(kind: UyghurAijiekeParams['body']): Point2[] {
  const rx = kind === 'halfRound' ? 0.125 : 0.14;
  const ry = kind === 'halfRound' ? 0.16 : 0.18;
  return Array.from({ length: 20 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 20) * Math.PI * 2;
    return [Math.cos(a) * rx, 0.17 + Math.sin(a) * ry] as Point2;
  });
}

function uHole(cx: number, cy: number): Point2[] {
  const points: Point2[] = [];
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (0.15 + (i / 8) * 0.7);
    points.push([cx + Math.cos(a) * 0.027, cy + Math.sin(a) * 0.04]);
  }
  for (let i = 8; i >= 0; i--) {
    const a = Math.PI * (0.15 + (i / 8) * 0.7);
    points.push([cx + Math.cos(a) * 0.013, cy + Math.sin(a) * 0.025]);
  }
  return points;
}

export function createAsset(input: Partial<UyghurAijiekeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor).zone('skin', p.skinColor).zone('strings', p.stringColor)
    .zone('accent', p.accentColor).zone('shadow', '#21150e');
  const body = outline(p.body);
  const bodyTop = 0.34;
  const neckBottom = bodyTop - 0.025;
  const neckTop = 0.86;
  const headBottom = neckTop;
  const front = 0.058;

  const resonator = extrudeFront(body, 0.115, { bevel: 0.006 });
  resonator.translate(0, 0, -0.006);
  b.add('resonator', resonator, 'wood');
  const skin = extrudeFront(body.map(([x, y]) => [x * 0.94, 0.17 + (y - 0.17) * 0.94] as Point2), 0.006);
  skin.translate(0, 0, front);
  b.add('skin', skin, 'skin');

  const soundHoles = combine([uHole(-0.046, 0.20), uHole(0.046, 0.20)].map((shape) => extrudeFront(shape, 0.001)));
  soundHoles.translate(0, 0, front + 0.003);
  b.add('sound_holes', soundHoles, 'shadow', { shade: 0.72 });
  const rearHole = extrudeFront(Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return [Math.cos(a) * 0.026, 0.17 + Math.sin(a) * 0.026] as Point2;
  }), 0.001);
  rearHole.translate(0, 0, -0.064);
  b.add('rear_sound_hole', rearHole, 'shadow', { shade: 0.66 });

  const bridgeY = 0.19;
  const sympatheticBridgeY = 0.14;
  b.add('bridge', box([0.12, 0.014, 0.018], [0, bridgeY, front + 0.009]), 'accent', { shade: 1.1 });
  b.add('sympathetic_bridge', box([0.18, 0.012, 0.014], [0, sympatheticBridgeY, front + 0.007]), 'accent', { shade: 0.9 });
  b.add('tailpiece', box([0.16, 0.042, 0.018], [0, 0.035, front + 0.006]), 'wood', { shade: 0.72 });

  b.add('neck', box([0.062, neckTop - neckBottom, 0.042], [0, (neckTop + neckBottom) / 2, 0.007]), 'wood', { shade: 1.05 });
  b.add('neck_heel', box([0.12, 0.05, 0.06], [0, neckBottom + 0.012, 0.001]), 'wood', { shade: 0.86 });
  const head = extrudeFront([[-0.046, 0], [0.046, 0], [0.054, 0.055], [0.05, 0.14], [0.042, 0.19], [-0.042, 0.19], [-0.05, 0.14], [-0.054, 0.055]], 0.05);
  head.translate(0, headBottom, 0.006);
  b.add('pegbox', head, 'wood', { shade: 0.92 });
  b.add('nut', box([0.14, 0.012, 0.014], [0, neckTop - 0.005, 0.05]), 'accent', { shade: 1.08 });

  const mainCount = p.mainStrings === 'one' ? 1 : p.mainStrings === 'three' ? 3 : 2;
  const sympathyCount = p.sympatheticStrings === 'six' ? 6 : p.sympatheticStrings === 'ten' ? 10 : p.sympatheticStrings === 'twelve' ? 12 : 8;
  const mainPegPoints: Vector3Tuple[] = [];
  const sympatheticPegPoints: Vector3Tuple[] = [];
  const pegs: BufferGeometry[] = [];
  const symPegs: BufferGeometry[] = [];
  for (let i = 0; i < mainCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const y = headBottom + 0.04 + Math.floor(i / 2) * 0.07;
    const base: Vector3Tuple = [side * 0.038, y, 0.058];
    mainPegPoints.push(base);
    pegs.push(rod(base, [side * 0.095, y, 0.058], 0.004, 5, 0.0058));
    pegs.push(box([0.022, 0.024, 0.012], [side * 0.103, y, 0.058]));
  }
  for (let i = 0; i < sympathyCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const y = neckBottom + 0.045 + i * (0.24 / Math.max(1, sympathyCount - 1));
    const base: Vector3Tuple = [side * 0.044, y, 0.045];
    sympatheticPegPoints.push(base);
    symPegs.push(rod(base, [side * 0.088, y, 0.045], 0.0028, 5, 0.0046));
    symPegs.push(box([0.018, 0.018, 0.009], [side * 0.095, y, 0.045]));
  }
  b.add('tuning_pegs', combine(pegs), 'wood', { shade: 0.8 });
  b.add('sympathetic_pegs', combine(symPegs), 'wood', { shade: 0.74 });

  const mainLines: BufferGeometry[] = [];
  const mainSpacing = mainCount === 1 ? 0 : 0.012;
  for (let i = 0; i < mainCount; i++) {
    const x = (i - (mainCount - 1) / 2) * mainSpacing;
    const peg = mainPegPoints[i]!;
    const tail: Vector3Tuple = [x, 0.043, front + 0.027];
    const bridge: Vector3Tuple = [x, bridgeY, front + 0.034];
    const nut: Vector3Tuple = [x * 0.8, neckTop - 0.005, 0.06];
    mainLines.push(rod(tail, bridge, 0.0018, 4), rod(bridge, nut, 0.0018, 4), rod(nut, peg, 0.0018, 4));
  }
  b.add('main_strings', combine(mainLines), 'strings');

  const sympathyLines: BufferGeometry[] = [];
  const tailAnchors: BufferGeometry[] = [];
  for (let i = 0; i < sympathyCount; i++) {
    const x = (i - (sympathyCount - 1) / 2) * 0.009;
    const peg = sympatheticPegPoints[i]!;
    const tail: Vector3Tuple = [x, 0.043, front + 0.021];
    const bridge: Vector3Tuple = [x, sympatheticBridgeY, front + 0.026];
    const nut: Vector3Tuple = [x * 1.35, neckTop - 0.005, 0.056];
    sympathyLines.push(rod(tail, bridge, 0.00115, 4), rod(bridge, nut, 0.00115, 4), rod(nut, peg, 0.00115, 4));
    tailAnchors.push(rod([x, 0.034, front + 0.016], [x, 0.034, front + 0.028], 0.0024, 4));
  }
  b.add('sympathetic_strings', combine(sympathyLines), 'strings');
  b.add('tail_anchor', combine(tailAnchors), 'accent', { shade: 0.9 });

  // The horsehair bow passes between the melody strings, as described for
  // Dolan and Hami aijieke forms, rather than sitting outside the instrument.
  const bowA: Vector3Tuple = [0, 0.08, 0.095];
  const bowB: Vector3Tuple = [0, 0.77, 0.095];
  b.add('bow_stick', rod([-0.035, 0.08, 0.14], [0.035, 0.77, 0.14], 0.0036, 5), 'wood', { shade: 0.78 });
  b.add('bow_hair', rod(bowA, bowB, 0.0014, 4), 'strings');

  b.add('sound_post', rod([0, 0.17, -0.045], [0, 0.17, front + 0.004], 0.004, 5), 'wood', { shade: 0.74 });
  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: {
      courses: mainCount + sympathyCount,
      stringsPerCourse: 1,
      totalStrings: mainCount + sympathyCount,
      melodyStrings: mainCount,
      sympatheticStrings: sympathyCount,
    },
  });
}

export default createAsset;
