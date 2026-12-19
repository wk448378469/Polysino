/**
 * Uyghur dutar (维吾尔族都塔尔): a pear-shaped long-necked lute with two
 * strings, tied frets, a small bridge and paired side tuning pegs.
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
  id: 'uyghur-dutar',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族都塔尔', en: 'Uyghur dutar' },
  summary: {
    zh: '维吾尔族常见的两弦弹拨乐器，桑木或杏木制成，长颈连接瓢形或梨形共鸣箱，面板开花朵状小音孔，琴杆缠丝弦品，琴头两侧设角状弦轴。都塔尔可独奏，也常为歌舞和木卡姆伴奏。',
    en: 'The Uyghur dutar is a two-stringed plucked lute made from mulberry or apricot wood. Its long neck joins a pear-shaped resonator with flower-like sound holes, tied frets and paired side tuning pegs. It is used for solo playing and to accompany songs, dances and muqam.',
  },
  tags: ['instrument', 'plucked', 'lute', 'two-string', 'dutar', 'uyghur', 'xinjiang', 'kashgar', 'muqam'],
  dimensions: [0.28, 1.3, 0.13],
  triangleBudget: 2800,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', default: 'pear', options: ['pear', 'gourd'],
    optionLabels: { pear: { zh: '梨形', en: 'Pear' }, gourd: { zh: '瓢形', en: 'Gourd' } },
    affects: 'geometry', label: { zh: '共鸣箱', en: 'Resonator' },
    describe: { zh: '都塔尔共鸣箱常见梨形或瓢形，地区和制作者会有差异。', en: 'Dutar resonators commonly have pear or gourd-like outlines.' },
  },
  frets: {
    type: 'choice', default: 'sixteen', options: ['sixteen', 'eighteen'],
    optionLabels: { sixteen: { zh: '十六品', en: 'Sixteen frets' }, eighteen: { zh: '十八品', en: 'Eighteen frets' } },
    affects: 'geometry', label: { zh: '丝弦品', en: 'Frets' },
    describe: { zh: '新疆都塔尔常见十五至十八个丝弦品，本模型提供十六和十八品。', en: 'Xinjiang dutars commonly have fifteen to eighteen tied frets.' },
  },
  woodColor: {
    type: 'color', default: '#6c3c22', label: { zh: '木色', en: 'Wood' },
    describe: { zh: '共鸣箱、琴杆和琴头的木色。', en: 'Wood of the resonator, neck and head.' },
  },
  faceColor: {
    type: 'color', default: '#c58d4d', label: { zh: '面板', en: 'Soundboard' },
    describe: { zh: '桐木面板和琴桥的颜色。', en: 'Paulownia soundboard and bridge.' },
  },
  stringColor: {
    type: 'color', default: '#e2d6b9', label: { zh: '琴弦与品', en: 'Strings and frets' },
    describe: { zh: '肠衣弦或尼龙弦，以及丝弦品的颜色。', en: 'Color of gut or nylon strings and tied frets.' },
  },
  inlayColor: {
    type: 'color', default: '#efe1bc', label: { zh: '骨贝装饰', en: 'Inlay' },
    describe: { zh: '琴身周围黑白相间的骨片、贝壳或木质装饰。', en: 'Bone, shell or wood inlay around the body.' },
  },
});

export type UyghurDutarParams = ParamValues<typeof params>;

export const presets = {
  pear: {},
  gourd: { body: 'gourd', woodColor: '#8b5830' },
  sixteen: {},
  eighteen: { frets: 'eighteen', inlayColor: '#d6c28f' },
} satisfies Record<string, Partial<UyghurDutarParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  pear: { zh: '梨形琴箱', en: 'Pear body' },
  gourd: { zh: '瓢形琴箱', en: 'Gourd body' },
  sixteen: { zh: '十六品', en: 'Sixteen frets' },
  eighteen: { zh: '十八品', en: 'Eighteen frets' },
};

function outline(kind: UyghurDutarParams['body']): Point2[] {
  if (kind === 'gourd') return [
    [0, 0], [0.08, 0.025], [0.13, 0.09], [0.12, 0.16], [0.09, 0.22],
    [0.065, 0.27], [0.075, 0.33], [0.12, 0.39], [0.13, 0.47],
    [0.105, 0.55], [0.05, 0.6], [-0.05, 0.6], [-0.105, 0.55],
    [-0.13, 0.47], [-0.12, 0.39], [-0.075, 0.33], [-0.065, 0.27],
    [-0.09, 0.22], [-0.12, 0.16], [-0.13, 0.09], [-0.08, 0.025],
  ];
  return [
    [0, 0], [0.09, 0.03], [0.14, 0.11], [0.15, 0.22], [0.135, 0.34],
    [0.09, 0.45], [0.045, 0.49], [-0.045, 0.49], [-0.09, 0.45],
    [-0.135, 0.34], [-0.15, 0.22], [-0.14, 0.11], [-0.09, 0.03],
  ];
}

export function createAsset(input: Partial<UyghurDutarParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor).zone('face', p.faceColor).zone('strings', p.stringColor)
    .zone('inlay', p.inlayColor).zone('shadow', '#21150f');
  const body = outline(p.body);
  const bodyTop = p.body === 'gourd' ? 0.6 : 0.49;
  const neckBottom = bodyTop - 0.015;
  const neckTop = 1.08;
  const headBottom = neckTop;
  const front = 0.055;

  const back = extrudeFront(body, 0.095, { bevel: 0.006 });
  back.translate(0, 0, -0.004);
  b.add('resonator', back, 'wood');
  const face = extrudeFront(body.map(([x, y]) => [x * 0.95, 0.25 + (y - 0.25) * 0.95] as Point2), 0.006);
  face.translate(0, 0, front - 0.003);
  b.add('soundboard', face, 'face');

  const holes: BufferGeometry[] = [];
  for (const [x, y, r] of [[0, 0.39, 0.012], [-0.035, 0.34, 0.009], [0.035, 0.34, 0.009], [-0.026, 0.43, 0.008], [0.026, 0.43, 0.008]] as const) {
    holes.push(extrudeFront(Array.from({ length: 8 }, (_, i) => {
      const a = i / 8 * Math.PI * 2;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r] as Point2;
    }), 0.001));
  }
  b.add('sound_holes', combine(holes), 'shadow', { shade: 0.72 });
  b.add('bridge', box([0.09, 0.014, 0.016], [0, 0.13, front + 0.009]), 'face', { shade: 1.12 });
  b.add('tailpiece', box([0.09, 0.04, 0.016], [0, 0.022, front + 0.006]), 'wood', { shade: 0.7 });

  b.add('neck', box([0.052, neckTop - neckBottom, 0.04], [0, (neckBottom + neckTop) / 2, 0.007]), 'wood', { shade: 1.06 });
  const n = p.frets === 'sixteen' ? 16 : 18;
  const frets: BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const y = lerp(neckBottom + 0.055, neckTop - 0.05, i / (n - 1));
    frets.push(rod([-0.028, y, 0.035], [0.028, y, 0.035], 0.0018, 4));
  }
  b.add('frets', combine(frets), 'strings', { shade: 0.85 });

  const head = extrudeFront([[-0.048, 0], [0.048, 0], [0.052, 0.07], [0.045, 0.13], [-0.045, 0.13], [-0.052, 0.07]], 0.05);
  head.translate(0, headBottom, 0.005);
  b.add('pegbox', head, 'wood', { shade: 0.92 });
  const pegPositions: Vector3Tuple[] = [[-0.026, headBottom + 0.045, 0.044], [0.026, headBottom + 0.09, 0.044]];
  const pegs: BufferGeometry[] = [];
  for (const [x, y, z] of pegPositions) {
    const side = x < 0 ? -1 : 1;
    pegs.push(rod([x, y, z], [x + side * 0.07, y, z], 0.0042, 5, 0.006));
    pegs.push(box([0.024, 0.028, 0.012], [x + side * 0.077, y, z]));
  }
  b.add('tuning_pegs', combine(pegs), 'wood', { shade: 0.78 });
  b.add('nut', box([0.068, 0.012, 0.012], [0, neckTop - 0.005, 0.036]), 'inlay', { shade: 1.08 });

  for (const side of [-1, 1] as const) {
    const x = side * 0.009;
    const tail: Vector3Tuple = [x, 0.042, front + 0.018];
    const bridge: Vector3Tuple = [x, 0.13, front + 0.026];
    const nut: Vector3Tuple = [side * 0.008, neckTop - 0.005, 0.05];
    const peg = side < 0 ? pegPositions[0]! : pegPositions[1]!;
    const stringName = side < 0 ? 'string_low' : 'string_high';
    b.add(`${stringName}_tail`, rod(tail, bridge, 0.0018, 4), 'strings');
    b.add(`${stringName}_neck`, rod(bridge, nut, 0.0018, 4), 'strings');
    b.add(`${stringName}_peg`, rod(nut, peg, 0.0018, 4), 'strings');
  }

  const inlays: BufferGeometry[] = [];
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 5; i++) {
      const y = lerp(0.08, bodyTop - 0.05, i / 4);
      inlays.push(box([0.004, 0.018, 0.003], [side * (0.11 - i * 0.012), y, front + 0.006]));
    }
  }
  b.add('body_inlay', combine(inlays), 'inlay', { shade: 0.9 });
  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses: 2, stringsPerCourse: 1, totalStrings: 2 },
  });
}

export default createAsset;
