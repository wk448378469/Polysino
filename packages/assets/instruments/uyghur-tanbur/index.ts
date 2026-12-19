/**
 * Uyghur tanbur (维吾尔族弹布尔): a long-necked plucked lute with a
 * half-pear resonator, five strings arranged as three courses, a small bridge,
 * tied frets and five tuning pegs.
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
  id: 'uyghur-tanbur',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族弹布尔', en: 'Uyghur tanbur' },
  summary: {
    zh: '维吾尔族木卡姆传统中的长颈弹拨乐器，半梨形整木共鸣箱配薄面板、双音孔、二十六至三十个琴杆品位和五根金属弦。五根弦分成三组，外侧两组为复弦，中间为单弦，分别经过琴桥、琴枕和琴头的五个弦轴，尾部固定在同一尾板。',
    en: 'The Uyghur tanbur is a long-necked plucked lute associated with muqam. It has a half-pear wooden resonator, thin soundboard, paired sound holes, twenty-six to thirty frets and five metal strings. The strings form three courses, with doubled outer courses and a single middle course, crossing the bridge and nut to five tuning pegs and terminating at a shared tailpiece.',
  },
  tags: ['instrument', 'plucked', 'lute', 'five-string', 'three-courses', 'tanbur', 'tambur', 'uyghur', 'xinjiang', 'muqam'],
  dimensions: [0.29, 1.48, 0.15],
  triangleBudget: 3200,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  frets: {
    type: 'choice', default: 'twentyEight', options: ['twentySix', 'twentyEight', 'thirty'],
    optionLabels: {
      twentySix: { zh: '二十六品', en: 'Twenty-six frets' },
      twentyEight: { zh: '二十八品', en: 'Twenty-eight frets' },
      thirty: { zh: '三十品', en: 'Thirty frets' },
    },
    affects: 'geometry', label: { zh: '品位数量', en: 'Frets' },
    describe: { zh: '资料中常见二十六至三十个琴杆品位，默认取二十八品。', en: 'Sources describe twenty-six to thirty tied frets. The default is twenty-eight.' },
  },
  body: {
    type: 'choice', default: 'halfPear', options: ['halfPear', 'gourd'],
    optionLabels: { halfPear: { zh: '半梨形', en: 'Half pear' }, gourd: { zh: '长瓢形', en: 'Long gourd' } },
    affects: 'geometry', label: { zh: '共鸣箱', en: 'Resonator' },
    describe: { zh: '弹布尔共鸣箱常呈半梨形或长瓢形，常由整块桑木挖制。', en: 'Tanbur resonators are commonly half-pear or long gourd-shaped and carved from a solid block of mulberry wood.' },
  },
  woodColor: {
    type: 'color', default: '#63351f', label: { zh: '木色', en: 'Wood' },
    describe: { zh: '共鸣箱、琴杆、琴头和弦轴的木色。', en: 'Wood color for the resonator, neck, pegbox and tuning pegs.' },
  },
  faceColor: {
    type: 'color', default: '#c48a4e', label: { zh: '面板与琴桥', en: 'Soundboard and bridge' },
    describe: { zh: '薄木面板、琴桥和尾板的颜色。', en: 'Color of the thin soundboard, bridge and tailpiece.' },
  },
  stringColor: {
    type: 'color', default: '#ded4bd', label: { zh: '金属弦与品', en: 'Metal strings and frets' },
    describe: { zh: '五根金属弦、品位和弦枕附近的颜色。', en: 'Color of the five metal strings, frets and string contact points.' },
  },
  accentColor: {
    type: 'color', default: '#d2b174', label: { zh: '骨木装饰', en: 'Bone and trim' },
    describe: { zh: '琴桥、弦枕和琴身骨饰的颜色。', en: 'Color of the bridge, nut and bone inlay.' },
  },
});

export type UyghurTanburParams = ParamValues<typeof params>;

export const presets = {
  twentySix: { frets: 'twentySix' },
  twentyEight: {},
  thirty: { frets: 'thirty' },
  halfPear: {},
  gourd: { body: 'gourd', woodColor: '#7a482a' },
} satisfies Record<string, Partial<UyghurTanburParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  twentySix: { zh: '二十六品', en: 'Twenty-six frets' },
  twentyEight: { zh: '二十八品', en: 'Twenty-eight frets' },
  thirty: { zh: '三十品', en: 'Thirty frets' },
  halfPear: { zh: '半梨形琴箱', en: 'Half pear body' },
  gourd: { zh: '长瓢形琴箱', en: 'Long gourd body' },
};

function outline(kind: UyghurTanburParams['body']): Point2[] {
  if (kind === 'gourd') return [
    [0, 0], [0.08, 0.025], [0.12, 0.09], [0.115, 0.16], [0.08, 0.22],
    [0.06, 0.29], [0.07, 0.36], [0.105, 0.43], [0.11, 0.5], [0.08, 0.56],
    [0.038, 0.6], [-0.038, 0.6], [-0.08, 0.56], [-0.11, 0.5], [-0.105, 0.43],
    [-0.07, 0.36], [-0.06, 0.29], [-0.08, 0.22], [-0.115, 0.16], [-0.12, 0.09], [-0.08, 0.025],
  ];
  return [
    [0, 0], [0.09, 0.028], [0.13, 0.1], [0.135, 0.2], [0.12, 0.31],
    [0.085, 0.41], [0.042, 0.47], [-0.042, 0.47], [-0.085, 0.41],
    [-0.12, 0.31], [-0.135, 0.2], [-0.13, 0.1], [-0.09, 0.028],
  ];
}

function teardrop(cx: number, cy: number, sx: number, sy: number): Point2[] {
  return Array.from({ length: 12 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 12) * Math.PI * 2;
    const width = 0.72 + 0.28 * Math.cos(a);
    return [cx + Math.cos(a) * sx * width, cy + Math.sin(a) * sy] as Point2;
  });
}

export function createAsset(input: Partial<UyghurTanburParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor).zone('face', p.faceColor).zone('strings', p.stringColor)
    .zone('accent', p.accentColor).zone('shadow', '#21140d');
  const body = outline(p.body);
  const bodyTop = p.body === 'gourd' ? 0.60 : 0.47;
  const neckBottom = bodyTop - 0.02;
  const neckTop = 1.20;
  const headBottom = neckTop;
  const front = 0.056;

  const resonator = extrudeFront(body, 0.105, { bevel: 0.006 });
  resonator.translate(0, 0, -0.004);
  b.add('resonator', resonator, 'wood');
  const face = extrudeFront(body.map(([x, y]) => [x * 0.95, 0.24 + (y - 0.24) * 0.95] as Point2), 0.006);
  face.translate(0, 0, front);
  b.add('soundboard', face, 'face');
  const holes = combine([
    teardrop(-0.045, bodyTop - 0.105, 0.021, 0.046),
    teardrop(0.045, bodyTop - 0.105, 0.021, 0.046),
  ].map((shape) => extrudeFront(shape, 0.001)));
  holes.translate(0, 0, front + 0.003);
  b.add('sound_holes', holes, 'shadow', { shade: 0.72 });

  const bridgeY = 0.12;
  b.add('bridge', box([0.19, 0.016, 0.018], [0, bridgeY, front + 0.009]), 'accent', { shade: 1.1 });
  b.add('tailpiece', box([0.14, 0.044, 0.018], [0, 0.032, front + 0.006]), 'wood', { shade: 0.72 });

  b.add('neck', box([0.064, neckTop - neckBottom, 0.043], [0, (neckTop + neckBottom) / 2, 0.007]), 'wood', { shade: 1.05 });
  const fretCount = p.frets === 'twentySix' ? 26 : p.frets === 'thirty' ? 30 : 28;
  const frets: BufferGeometry[] = [];
  for (let i = 0; i < fretCount; i++) {
    const y = lerp(neckBottom + 0.035, neckTop - 0.052, i / (fretCount - 1));
    frets.push(rod([-0.041, y, 0.044], [0.041, y, 0.044], 0.00145, 4));
  }
  b.add('frets', combine(frets), 'strings', { shade: 0.84 });

  const head = extrudeFront([[-0.05, 0], [0.05, 0], [0.058, 0.06], [0.054, 0.16], [0.046, 0.23], [-0.046, 0.23], [-0.054, 0.16], [-0.058, 0.06]], 0.052);
  head.translate(0, headBottom, 0.006);
  b.add('pegbox', head, 'wood', { shade: 0.92 });
  const pegPoints: Vector3Tuple[] = [];
  const pegParts: BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const y = headBottom + 0.035 + i * 0.042;
    const base: Vector3Tuple = [side * 0.041, y, 0.058];
    pegParts.push(rod(base, [side * 0.104, y, 0.058], 0.0038, 5, 0.0055));
    pegParts.push(box([0.022, 0.022, 0.012], [side * 0.111, y, 0.058]));
    pegPoints.push(base);
  }
  b.add('tuning_pegs', combine(pegParts), 'wood', { shade: 0.8 });
  b.add('nut', box([0.15, 0.012, 0.014], [0, neckTop - 0.005, 0.05]), 'accent', { shade: 1.08 });

  // Three courses: the outer two are doubled and the center course is single.
  // Each string gets its own peg route, so the course layout remains inspectable.
  const courseXs = [[-0.017, -0.008], [0], [0.008, 0.017]] as const;
  const stringParts: BufferGeometry[] = [];
  const tailPins: BufferGeometry[] = [];
  let stringIndex = 0;
  for (const course of courseXs) {
    for (const x of course) {
      const peg = pegPoints[stringIndex]!;
      const nutX = x * 0.75;
      const tail: Vector3Tuple = [x, 0.042, front + 0.024];
      const bridge: Vector3Tuple = [x, bridgeY, front + 0.032];
      const nut: Vector3Tuple = [nutX, neckTop - 0.005, 0.059];
      stringParts.push(rod(tail, bridge, 0.00155, 4), rod(bridge, nut, 0.00155, 4), rod(nut, peg, 0.00155, 4));
      tailPins.push(rod([x, 0.034, front + 0.016], [x, 0.034, front + 0.028], 0.0025, 4));
      stringIndex++;
    }
  }
  b.add('tail_pins', combine(tailPins), 'accent', { shade: 0.9 });
  b.add('strings', combine(stringParts), 'strings');

  // A narrow hand guard and geometric inlay make the instrument read as a
  // tanbur without obscuring the bridge or the five-string route.
  b.add('hand_guard', box([0.045, 0.22, 0.006], [0.085, 0.25, front + 0.006]), 'accent', { shade: 0.82 });
  const inlays: BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const y = lerp(0.08, bodyTop - 0.06, i / 4);
    inlays.push(box([0.004, 0.018, 0.003], [-0.11 + i * 0.055, y, front + 0.006]));
  }
  b.add('body_inlay', combine(inlays), 'accent', { shade: 0.86 });

  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { outer: 'double', middle: 'single', count: 3 },
  });
}

export default createAsset;
