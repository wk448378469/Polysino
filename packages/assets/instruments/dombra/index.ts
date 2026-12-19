/**
 * Kazakh dombra (哈萨克族冬不拉): a long-necked pear-shaped lute with two
 * strings, tied frets, a small bridge and a pegbox with two tuning pegs.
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
  id: 'dombra',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['kazakh'],
  name: { zh: '哈萨克族冬不拉', en: 'Kazakh dombra' },
  summary: {
    zh: '哈萨克族的两弦弹拨乐器，梨形或椭圆形音箱连接长琴杆，面板上有小琴桥，琴杆上系有品位，琴头设两个弦轴。冬不拉用于独奏、冬不拉曲和弹唱，是哈萨克草原音乐的重要器物。',
    en: 'The Kazakh dombra is a two-stringed plucked lute with a pear-shaped or oval soundbox, a long neck, tied frets, a small bridge and two tuning pegs. It accompanies solo kui performance and singing and is a central instrument of Kazakh steppe music.',
  },
  tags: ['instrument', 'plucked', 'lute', 'two-string', 'dombra', 'dombyra', 'xinjiang', 'altay', 'ili'],
  dimensions: [0.34, 1.12, 0.12],
  triangleBudget: 2600,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', default: 'pear', options: ['pear', 'oval'],
    optionLabels: { pear: { zh: '梨形', en: 'Pear' }, oval: { zh: '椭圆', en: 'Oval' } },
    affects: 'geometry', label: { zh: '音箱', en: 'Soundbox' },
    describe: { zh: '冬不拉的音箱可见梨形、椭圆等地方形制。', en: 'Regional dombra bodies include pear-shaped and oval forms.' },
  },
  frets: {
    type: 'choice', default: 'tied', options: ['tied', 'raised'],
    optionLabels: { tied: { zh: '系弦品', en: 'Tied frets' }, raised: { zh: '凸起品', en: 'Raised frets' } },
    affects: 'geometry', label: { zh: '品位', en: 'Frets' },
    describe: { zh: '传统冬不拉常以细线或尼龙线系在琴杆上形成品位。', en: 'Traditional dombras often use tied cord or nylon frets.' },
  },
  woodColor: {
    type: 'color', default: '#6f3f22', label: { zh: '木色', en: 'Wood' },
    describe: { zh: '音箱、琴杆和琴头的木色。', en: 'Wood of the body, neck and pegbox.' },
  },
  faceColor: {
    type: 'color', default: '#c99350', label: { zh: '面板', en: 'Soundboard' },
    describe: { zh: '面板和琴桥的颜色。', en: 'Soundboard and bridge.' },
  },
  stringColor: {
    type: 'color', default: '#e0d7bd', label: { zh: '琴弦', en: 'Strings' },
    describe: { zh: '羊肠弦、尼龙弦或现代金属弦的颜色。', en: 'Color of gut, nylon or modern metal strings.' },
  },
  accentColor: {
    type: 'color', default: '#9b342c', label: { zh: '装饰', en: 'Accent' },
    describe: { zh: '琴箱边缘和琴头的装饰色。', en: 'Accent color for body trim and pegbox.' },
  },
});

export type DombraParams = ParamValues<typeof params>;

export const presets = {
  pear: {},
  oval: { body: 'oval', woodColor: '#8a572f' },
  tiedFrets: {},
  plainNeck: { frets: 'raised', accentColor: '#704a2b' },
} satisfies Record<string, Partial<DombraParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  pear: { zh: '梨形冬不拉', en: 'Pear body' },
  oval: { zh: '椭圆琴箱', en: 'Oval body' },
  tiedFrets: { zh: '系弦品', en: 'Tied frets' },
  plainNeck: { zh: '凸起品', en: 'Raised frets' },
};

function outline(kind: DombraParams['body']): Point2[] {
  if (kind === 'oval') return Array.from({ length: 20 }, (_, i) => {
    const a = -Math.PI / 2 + i / 20 * Math.PI * 2;
    return [Math.cos(a) * 0.17, 0.19 + Math.sin(a) * 0.2] as Point2;
  });
  return [
    [0, 0], [0.095, 0.025], [0.15, 0.09], [0.17, 0.18], [0.155, 0.28],
    [0.09, 0.36], [0.045, 0.39], [-0.045, 0.39], [-0.09, 0.36],
    [-0.155, 0.28], [-0.17, 0.18], [-0.15, 0.09], [-0.095, 0.025],
  ];
}

export function createAsset(input: Partial<DombraParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor).zone('face', p.faceColor).zone('strings', p.stringColor)
    .zone('accent', p.accentColor).zone('shadow', '#21150f');
  const bodyH = 0.39;
  const neckBottom = 0.32;
  const neckTop = 0.94;
  const pegBottom = 0.94;
  const pegTop = 1.08;
  const fretZ = 0.029;
  const neckZ = 0.027;
  const nutZ = 0.053;
  const bodyShape = outline(p.body);
  const back = extrudeFront(bodyShape, 0.09, { bevel: 0.006 });
  back.translate(0, 0, -0.004);
  b.add('soundbox', back, 'wood');
  const face = extrudeFront(bodyShape.map(([x, y]) => [x * 0.94, 0.19 + (y - 0.19) * 0.94] as Point2), 0.006);
  face.translate(0, 0, 0.044);
  b.add('soundboard', face, 'face');
  const rosette = extrudeFront(Array.from({ length: 12 }, (_, i) => {
    const a = i / 12 * Math.PI * 2;
    return [Math.cos(a) * 0.045, 0.19 + Math.sin(a) * 0.045] as Point2;
  }), 0.002);
  rosette.translate(0, 0, 0.049);
  b.add('rosette', rosette, 'shadow', { shade: 0.8 });
  b.add('bridge', box([0.17, 0.016, 0.016], [0, 0.095, 0.056]), 'face', { shade: 1.15 });
  b.add('tailpiece', box([0.11, 0.04, 0.016], [0, 0.02, 0.054]), 'wood', { shade: 0.72 });

  // Bring the fingerboard up to the soundboard plane so the strings do not
  // appear to float behind the face at the neck joint.
  b.add('neck', box([0.06, neckTop - neckBottom, 0.042], [0, (neckTop + neckBottom) / 2, neckZ]), 'wood', { shade: 1.05 });
  const fretParts: BufferGeometry[] = [];
  for (let i = 0; i < 9; i++) {
    const y = lerp(neckBottom + 0.06, neckTop - 0.045, i / 8);
    if (p.frets === 'tied') fretParts.push(rod([-0.034, y, 0.05], [0.034, y, 0.05], 0.0022, 4));
    else fretParts.push(box([0.068, 0.008, 0.006], [0, y, 0.052]));
  }
  b.add('frets', combine(fretParts), 'strings', { shade: 0.86 });

  const head = extrudeFront([[-0.05, 0], [0.05, 0], [0.06, 0.08], [0.045, 0.14], [-0.045, 0.14], [-0.06, 0.08]], 0.05);
  head.translate(0, pegBottom, 0.028);
  b.add('pegbox', head, 'accent', { shade: 0.9 });
  const pegs: BufferGeometry[] = [];
  for (const [side, y] of [[-1, 1.0], [1, 1.045]] as const) {
    pegs.push(rod([side * 0.025, y, 0.045], [side * 0.095, y, 0.045], 0.0045, 5, 0.006));
    pegs.push(box([0.025, 0.028, 0.012], [side * 0.103, y, 0.045]));
  }
  b.add('tuning_pegs', combine(pegs), 'wood', { shade: 0.82 });
  b.add('nut', box([0.078, 0.012, 0.012], [0, neckTop - 0.005, nutZ]), 'face', { shade: 1.1 });

  for (const side of [-1, 1] as const) {
    const x = side * 0.012;
    const tail: Vector3Tuple = [x, 0.04, 0.066];
    const bridge: Vector3Tuple = [x, 0.095, 0.067];
    const nut: Vector3Tuple = [side * 0.009, neckTop - 0.005, nutZ + 0.006];
    const peg: Vector3Tuple = [side * 0.025, side < 0 ? 1.0 : 1.045, 0.045];
    const stringName = side < 0 ? 'string_low' : 'string_high';
    b.add(`${stringName}_tail`, rod(tail, bridge, 0.0018, 4), 'strings');
    b.add(`${stringName}_neck`, rod(bridge, nut, 0.0018, 4), 'strings');
    b.add(`${stringName}_peg`, rod(nut, peg, 0.0018, 4), 'strings');
  }
  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses: 2, stringsPerCourse: 1, totalStrings: 2 },
  });
}

export default createAsset;
