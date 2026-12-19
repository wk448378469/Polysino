/**
 * Uyghur khushtar (维吾尔族胡西塔尔): a short-necked bowed lute with a
 * half-pear resonator, four melody strings, sympathetic strings, violin-style
 * bow and a small Y-shaped leg support.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, soundboard and strings face +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-khushtar',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族胡西塔尔', en: 'Uyghur khushtar' },
  summary: {
    zh: '维吾尔族改良弓弦乐器，半梨形共鸣箱配拱形薄面板、对称巴尔丹形音孔、短琴颈和百灵鸟琴头。模型默认四根主奏弦与七根共鸣弦，分别经过主琴桥和共鸣弦导向琴桥，在琴枕处分流到琴头弦轴与琴颈侧弦轴，并在琴底系弦板固定，配提琴弓和人字形支架。',
    en: 'The Uyghur khushtar is a modernized bowed lute with a half-pear resonator, arched thin soundboard, paired baldan-shaped sound holes, short neck and skylark head. The default model has four melody strings and seven sympathetic strings, routed over separate bridge supports through a nut to peg banks on the head and neck, then anchored at the tailpiece. A violin bow and Y-shaped leg support are included.',
  },
  tags: ['instrument', 'bowed', 'lute', 'khushtar', 'husital', 'four-main-strings', 'sympathetic-strings', 'uyghur', 'xinjiang', 'muqam'],
  dimensions: [0.32, 0.98, 0.22],
  triangleBudget: 3800,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  mainStrings: {
    type: 'choice', default: 'four', options: ['two', 'four'],
    optionLabels: { two: { zh: '两根主弦', en: 'Two melody strings' }, four: { zh: '四根主弦', en: 'Four melody strings' } },
    affects: 'geometry', label: { zh: '主奏弦', en: 'Melody strings' },
    describe: { zh: '传统和改良形制资料中可见两根或四根主奏弦，现代胡西塔尔常用四根。', en: 'Sources describe two or four melody strings. Modern khushtar commonly uses four.' },
  },
  sympatheticStrings: {
    type: 'choice', default: 'seven', options: ['none', 'seven', 'eleven'],
    optionLabels: { none: { zh: '无共鸣弦', en: 'No sympathetic strings' }, seven: { zh: '七根共鸣弦', en: 'Seven sympathetic strings' }, eleven: { zh: '十一根共鸣弦', en: 'Eleven sympathetic strings' } },
    affects: 'geometry', label: { zh: '共鸣弦', en: 'Sympathetic strings' },
    describe: { zh: '早期胡西塔尔可见更多共鸣弦，现代形制常见七根，也有取消共鸣弦的改良琴。', en: 'Early khushtar forms used more sympathetic strings. Seven is common, while improved forms may omit them.' },
  },
  body: {
    type: 'choice', default: 'halfPear', options: ['halfPear', 'gourd'],
    optionLabels: { halfPear: { zh: '半梨形', en: 'Half pear' }, gourd: { zh: '瓢形', en: 'Gourd' } },
    affects: 'geometry', label: { zh: '共鸣箱', en: 'Resonator' },
    describe: { zh: '琴箱可见半梨形或瓢形，桑木或杏木背板由木板条拼粘。', en: 'The resonator may be half-pear or gourd-shaped, with mulberry or apricot ribs.' },
  },
  woodColor: {
    type: 'color', default: '#633921', label: { zh: '木色', en: 'Wood' },
    describe: { zh: '琴箱、琴杆、琴头、弦轴和支架的木色。', en: 'Wood color for the body, neck, head, pegs and support.' },
  },
  topColor: {
    type: 'color', default: '#c99354', label: { zh: '面板与琴桥', en: 'Soundboard and bridges' },
    describe: { zh: '鱼鳞松或薄木面板、琴桥和系弦板颜色。', en: 'Color of the spruce or thin-wood top, bridges and tailpiece.' },
  },
  stringColor: {
    type: 'color', default: '#e5d8bd', label: { zh: '琴弦与弓毛', en: 'Strings and bow hair' },
    describe: { zh: '主奏弦、共鸣弦、弦枕和马尾弓毛的颜色。', en: 'Color of the melody strings, sympathetic strings, nut and horsehair.' },
  },
  accentColor: {
    type: 'color', default: '#d5ae76', label: { zh: '饰件', en: 'Trim' },
    describe: { zh: '琴桥、尾部固定件、百灵鸟琴头和装饰的颜色。', en: 'Color of bridges, tail anchors, skylark head and trim.' },
  },
});

export type UyghurKhushtarParams = ParamValues<typeof params>;

export const presets = {
  modern: {},
  twoMain: { mainStrings: 'two', sympatheticStrings: 'seven' },
  earlyEleven: { mainStrings: 'four', sympatheticStrings: 'eleven' },
  modernNoSympathy: { mainStrings: 'four', sympatheticStrings: 'none' },
  gourd: { body: 'gourd', woodColor: '#7d4a2b' },
} satisfies Record<string, Partial<UyghurKhushtarParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  modern: { zh: '现代四主弦七共鸣弦', en: 'Modern four plus seven' },
  twoMain: { zh: '两主弦', en: 'Two melody strings' },
  earlyEleven: { zh: '十一根共鸣弦', en: 'Eleven sympathetic strings' },
  modernNoSympathy: { zh: '无共鸣弦改良型', en: 'Modern without sympathetic strings' },
  gourd: { zh: '瓢形琴箱', en: 'Gourd body' },
};

function outline(kind: UyghurKhushtarParams['body']): Point2[] {
  if (kind === 'gourd') return [
    [0, 0], [0.075, 0.025], [0.12, 0.09], [0.115, 0.17], [0.08, 0.23],
    [0.06, 0.30], [0.07, 0.37], [0.105, 0.44], [0.11, 0.51], [0.075, 0.57],
    [0.035, 0.60], [-0.035, 0.60], [-0.075, 0.57], [-0.11, 0.51], [-0.105, 0.44],
    [-0.07, 0.37], [-0.06, 0.30], [-0.08, 0.23], [-0.115, 0.17], [-0.12, 0.09], [-0.075, 0.025],
  ];
  return [
    [0, 0], [0.09, 0.03], [0.135, 0.11], [0.14, 0.22], [0.12, 0.34],
    [0.08, 0.45], [0.04, 0.50], [-0.04, 0.50], [-0.08, 0.45],
    [-0.12, 0.34], [-0.14, 0.22], [-0.135, 0.11], [-0.09, 0.03],
  ];
}

function baldanHole(cx: number, cy: number): Point2[] {
  return [
    [cx - 0.008, cy - 0.047], [cx + 0.016, cy - 0.027], [cx + 0.025, cy],
    [cx + 0.015, cy + 0.03], [cx - 0.006, cy + 0.048], [cx - 0.018, cy + 0.023],
    [cx - 0.008, cy], [cx - 0.018, cy - 0.023],
  ];
}

export function createAsset(input: Partial<UyghurKhushtarParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor).zone('top', p.topColor).zone('strings', p.stringColor)
    .zone('accent', p.accentColor).zone('shadow', '#21140d');
  const body = outline(p.body);
  const bodyTop = p.body === 'gourd' ? 0.60 : 0.50;
  const neckBottom = bodyTop - 0.02;
  const neckTop = 0.78;
  const headBottom = neckTop;
  const front = 0.06;

  const resonator = extrudeFront(body, 0.12, { bevel: 0.006 });
  resonator.translate(0, 0, -0.008);
  b.add('resonator', resonator, 'wood');
  const soundboard = extrudeFront(body.map(([x, y]) => [x * 0.95, 0.25 + (y - 0.25) * 0.95] as Point2), 0.007);
  soundboard.translate(0, 0, front);
  b.add('soundboard', soundboard, 'top');
  const holes = combine([baldanHole(-0.052, bodyTop - 0.14), baldanHole(0.052, bodyTop - 0.14)].map((shape) => extrudeFront(shape, 0.001)));
  holes.translate(0, 0, front + 0.004);
  b.add('sound_holes', holes, 'shadow', { shade: 0.7 });

  const bridgeY = 0.19;
  const sympatheticBridgeY = 0.135;
  b.add('bridge', box([0.14, 0.016, 0.018], [0, bridgeY, front + 0.009]), 'accent', { shade: 1.1 });
  b.add('sympathetic_bridge', box([0.18, 0.012, 0.014], [0, sympatheticBridgeY, front + 0.007]), 'accent', { shade: 0.9 });
  b.add('tailpiece', box([0.16, 0.046, 0.018], [0, 0.035, front + 0.006]), 'top', { shade: 0.8 });

  b.add('neck', box([0.068, neckTop - neckBottom, 0.042], [0, (neckTop + neckBottom) / 2, 0.007]), 'wood', { shade: 1.05 });
  b.add('fingerboard', box([0.058, neckTop - neckBottom - 0.015, 0.009], [0, (neckTop + neckBottom) / 2, 0.033]), 'accent', { shade: 0.78 });
  b.add('nut', box([0.15, 0.012, 0.014], [0, neckTop - 0.005, 0.052]), 'accent', { shade: 1.08 });

  const mainCount = p.mainStrings === 'two' ? 2 : 4;
  const sympathyCount = p.sympatheticStrings === 'none' ? 0 : p.sympatheticStrings === 'eleven' ? 11 : 7;
  const mainPegPoints: Vector3Tuple[] = [];
  const sympathyPegPoints: Vector3Tuple[] = [];
  const pegParts: BufferGeometry[] = [];
  const sympathyPegParts: BufferGeometry[] = [];
  for (let i = 0; i < mainCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const y = headBottom + 0.035 + Math.floor(i / 2) * 0.055;
    const base: Vector3Tuple = [side * 0.038, y, 0.058];
    mainPegPoints.push(base);
    pegParts.push(rod(base, [side * 0.092, y, 0.058], 0.0038, 5, 0.0055));
    pegParts.push(box([0.022, 0.022, 0.012], [side * 0.1, y, 0.058]));
  }
  for (let i = 0; i < sympathyCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const y = neckBottom + 0.035 + i * 0.022;
    const base: Vector3Tuple = [side * 0.045, y, 0.045];
    sympathyPegPoints.push(base);
    sympathyPegParts.push(rod(base, [side * 0.087, y, 0.045], 0.0028, 4, 0.0044));
    sympathyPegParts.push(box([0.018, 0.016, 0.009], [side * 0.094, y, 0.045]));
  }
  b.add('tuning_pegs', combine(pegParts), 'wood', { shade: 0.8 });
  if (sympathyCount) b.add('sympathetic_pegs', combine(sympathyPegParts), 'wood', { shade: 0.74 });

  const mainLines: BufferGeometry[] = [];
  for (let i = 0; i < mainCount; i++) {
    const x = (i - (mainCount - 1) / 2) * 0.012;
    const peg = mainPegPoints[i]!;
    const tail: Vector3Tuple = [x, 0.043, front + 0.027];
    const bridge: Vector3Tuple = [x, bridgeY, front + 0.035];
    const nut: Vector3Tuple = [x * 0.8, neckTop - 0.005, 0.062];
    mainLines.push(rod(tail, bridge, 0.0017, 4), rod(bridge, nut, 0.0017, 4), rod(nut, peg, 0.0017, 4));
  }
  b.add('main_strings', combine(mainLines), 'strings');

  if (sympathyCount) {
    const sympathyLines: BufferGeometry[] = [];
    const anchors: BufferGeometry[] = [];
    for (let i = 0; i < sympathyCount; i++) {
      const x = (i - (sympathyCount - 1) / 2) * 0.009;
      const peg = sympathyPegPoints[i]!;
      const tail: Vector3Tuple = [x, 0.043, front + 0.022];
      const guide: Vector3Tuple = [x, sympatheticBridgeY, front + 0.027];
      const nut: Vector3Tuple = [x * 1.25, neckTop - 0.005, 0.057];
      sympathyLines.push(rod(tail, guide, 0.00115, 4), rod(guide, nut, 0.00115, 4), rod(nut, peg, 0.00115, 4));
      anchors.push(rod([x, 0.034, front + 0.016], [x, 0.034, front + 0.029], 0.0025, 4));
    }
    b.add('sympathetic_strings', combine(sympathyLines), 'strings');
    b.add('tail_anchor', combine(anchors), 'accent', { shade: 0.88 });
  }

  // A violin-style bow sits outside the string plane, spanning the playable
  // neck and body range without being mistaken for another string.
  b.add('bow_stick', combine([rod([-0.19, 0.06, 0.18], [-0.025, 0.48, 0.205], 0.0038, 5), rod([-0.025, 0.48, 0.205], [0.17, 0.78, 0.18], 0.0038, 5)]), 'wood', { shade: 0.78 });
  b.add('bow_hair', rod([-0.17, 0.08, 0.16], [0.15, 0.76, 0.16], 0.0014, 4), 'strings');

  // A small Y-shaped support rests on the left thigh when the instrument is
  // played upright, which distinguishes khushtar from a bare lute body.
  b.add('leg_support', combine([
    rod([0, 0.02, -0.005], [-0.065, -0.035, -0.055], 0.008, 5),
    rod([0, 0.02, -0.005], [0.065, -0.035, -0.055], 0.008, 5),
    rod([-0.065, -0.035, -0.055], [0.065, -0.035, -0.055], 0.006, 5),
  ]), 'wood', { shade: 0.72 });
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
