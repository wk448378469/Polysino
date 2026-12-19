/**
 * Dong pipa (侗族琵琶): a long-necked plucked lute with a small flat box, a
 * spade-shaped head bent slightly back, and three to five strings.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center (the instrument stands on its box),
 * the face points +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  lerp,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'dong-pipa',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['dong'],
  name: { zh: '侗族琵琶', en: 'Dong pipa' },
  summary: {
    zh: '侗族的弹拨乐器，和汉族琵琶不同：小而扁的木音箱，细长的无品琴杆，扁铲形琴头略向后仰，张三到五根弦，用竹片或牛角片弹拨。大琵琶为侗族大歌和叙事长歌伴奏，小琵琶多用于自弹自唱的琵琶歌。',
    en: 'A plucked lute of the Dong, quite unlike the Chinese pipa: a small flat wooden box, a long unfretted neck and a spade-shaped head tilted slightly back, with three to five strings plucked with a slip of bamboo or horn. Large ones accompany the Dong grand songs and long sung narratives; small ones go with the pipa songs a singer plays alone.',
  },
  tags: ['instrument', 'plucked', 'lute', 'string', 'wood', 'guizhou', 'guangxi'],
  dimensions: [0.2, 1.05, 0.09],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  size: {
    type: 'choice',
    default: 'large',
    options: ['large', 'medium', 'small'],
    optionLabels: {
      large: { zh: '大琵琶', en: 'Large' },
      medium: { zh: '中琵琶', en: 'Medium' },
      small: { zh: '小琵琶', en: 'Small' },
    },
    affects: 'geometry',
    label: { zh: '大小', en: 'Size' },
    describe: { zh: '全长约 105、75、55 厘米三种。', en: 'Three sizes, about 105, 75 and 55 cm long.' },
  },
  body: {
    type: 'choice',
    default: 'rounded',
    options: ['rounded', 'oval', 'trapezoid'],
    optionLabels: {
      rounded: { zh: '圆角方形', en: 'Rounded' },
      oval: { zh: '椭圆', en: 'Oval' },
      trapezoid: { zh: '倒梯形', en: 'Trapezoid' },
    },
    affects: 'geometry',
    label: { zh: '音箱', en: 'Box' },
    describe: { zh: '音箱形状因地因人而异。', en: 'The shape of the box varies from place to place and maker to maker.' },
  },
  strings: {
    type: 'choice',
    default: 'four',
    options: ['three', 'four', 'five'],
    optionLabels: { three: { zh: '三弦', en: 'Three' }, four: { zh: '四弦', en: 'Four' }, five: { zh: '五弦', en: 'Five' } },
    affects: 'geometry',
    label: { zh: '弦数', en: 'Strings' },
    describe: { zh: '四弦最常见，中间两根同音。', en: 'Four is most common, the middle two tuned alike.' },
  },
  ribbon: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '红绸花', en: 'Red silk' },
    describe: { zh: '琴头下系的红绸花。', en: 'A knot of red silk tied below the head.' },
  },
  woodColor: {
    type: 'color',
    default: '#6e4224',
    label: { zh: '木色', en: 'Wood' },
    describe: { zh: '琴身、琴杆和琴头的颜色。', en: 'Body, neck and head.' },
  },
  faceColor: {
    type: 'color',
    default: '#c6964f',
    label: { zh: '面板', en: 'Soundboard' },
    describe: { zh: '桐木或杉木面板的颜色。', en: 'Paulownia or fir soundboard.' },
  },
  ribbonColor: {
    type: 'color',
    default: '#c42a2c',
    label: { zh: '绸花', en: 'Silk' },
    describe: { zh: '绸花的颜色。', en: 'Color of the silk knot.' },
  },
  stringColor: {
    type: 'color',
    default: '#d6d0c0',
    label: { zh: '琴弦', en: 'Strings' },
    describe: { zh: '丝弦、钢丝弦或牛筋弦。', en: 'Silk, steel or sinew strings.' },
  },
});

export type DongPipaParams = ParamValues<typeof params>;

export const presets = {
  large: {},
  medium: { size: 'medium', body: 'trapezoid' },
  small: { size: 'small', body: 'oval', strings: 'three', woodColor: '#8a5a32' },
  plain: { ribbon: false, faceColor: '#a87a43', strings: 'five' },
} satisfies Record<string, Partial<DongPipaParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  large: { zh: '大琵琶', en: 'Large' },
  medium: { zh: '中琵琶', en: 'Medium' },
  small: { zh: '小琵琶', en: 'Small' },
  plain: { zh: '五弦素琴', en: 'Five strings, plain' },
};

const SIZES = {
  large: { L: 1.05, box: 0.25, w: 0.19, t: 0.07 },
  medium: { L: 0.76, box: 0.21, w: 0.16, t: 0.06 },
  small: { L: 0.56, box: 0.17, w: 0.13, t: 0.05 },
} as const;

/** Outline of the box, counter-clockwise, bottom at y = 0. */
function outline(kind: DongPipaParams['body'], h: number, w: number): Point2[] {
  if (kind === 'oval') {
    return Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      return [Math.cos(a) * w * 0.5, h * 0.5 + Math.sin(a) * h * 0.5] as Point2;
    });
  }
  const [top, bot] = [w / 2, kind === 'trapezoid' ? w * 0.36 : w * 0.43];
  if (kind === 'trapezoid') return [[-bot, 0], [bot, 0], [top, h], [-top, h]];
  // rounded: each corner cut by a short arc
  const r = w * 0.2;
  const corner = (cx: number, cy: number, a0: number): Point2[] =>
    [0, 0.5, 1].map((k) => {
      const a = a0 + k * (Math.PI / 2);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as Point2;
    });
  return [
    ...corner(bot - r, r, -Math.PI / 2),
    ...corner(top - r, h - r, 0),
    ...corner(-top + r, h - r, Math.PI / 2),
    ...corner(-bot + r, r, Math.PI),
  ];
}

export function createAsset(input: Partial<DongPipaParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('face', p.faceColor)
    .zone('ribbon', p.ribbonColor)
    .zone('strings', p.stringColor)
    .zone('shadow', '#1b130d');

  const s = SIZES[p.size];
  const k = s.L / 1.05;
  const n = p.strings === 'three' ? 3 : p.strings === 'four' ? 4 : 5;

  // Box: a wooden back with the soundboard glued on its front
  const shape = outline(p.body, s.box, s.w);
  const back = extrudeFront(shape, s.t);
  back.translate(0, 0, -s.t / 2);
  b.add('box', back, 'wood');
  const face = extrudeFront(shape.map(([x, y]) => [x * 0.985, s.box / 2 + (y - s.box / 2) * 0.985] as Point2), 0.004);
  face.translate(0, 0, 0.002);
  b.add('soundboard', face, 'face');
  // Three small sound holes set like the character 品
  const holes: BufferGeometry[] = [];
  const hr = 0.008 * k + 0.002;
  for (const [x, y] of [[0, 0.7], [-0.2, 0.55], [0.2, 0.55]] as const) {
    const g = extrudeFront(Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * Math.PI * 2) * hr, Math.sin((i / 6) * Math.PI * 2) * hr] as Point2), 0.001);
    g.translate(x * s.w, y * s.box, 0.0045);
    holes.push(g);
  }
  b.add('sound_holes', combine(holes), 'shadow');

  // Neck: long, narrow and without frets, with a few small metal markers
  const headL = 0.2 * k;
  const yTop = s.L - headL;
  const y0 = s.box - 0.02;
  const nz = 0.012;
  const nd = 0.026 * k + 0.006;
  const halfW = (y: number) => lerp(0.018, 0.013, (y - y0) / (yTop - y0)) * (0.6 + 0.4 * k);
  b.add('neck', loft([{ at: [0, y0, nz - nd / 2], rx: halfW(y0), ry: nd / 2 }, { at: [0, yTop + 0.01, nz - nd / 2], rx: halfW(yTop), ry: nd / 2 }], { rect: true }), 'wood', { shade: 1.06 });
  const marks: BufferGeometry[] = [];
  for (const t of [0.3, 0.45, 0.58, 0.7]) {
    const y = lerp(yTop, y0, t);
    marks.push(box([halfW(y) * 1.4, 0.003, 0.002], [0, y, nz + 0.001]));
  }
  b.add('markers', combine(marks), 'strings', { shade: 0.85 });

  // Head: a flat spade tilted back, with an open string slot and side pegs
  const tilt = -0.2;
  const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
  const hz = nz - 0.012;
  const H = (x: number, v: number, z: number): Vector3Tuple => [x, yTop + v * ct - z * st, hz + v * st + z * ct];
  const toHead = (g: BufferGeometry) => g.rotateX(tilt).translate(0, yTop, hz);
  const hw = 0.028 * (0.5 + 0.5 * k);
  const head = extrudeFront([[-hw * 0.5, 0], [hw * 0.5, 0], [hw * 0.95, headL * 0.32], [hw, headL * 0.75], [hw * 0.4, headL], [-hw * 0.85, headL * 0.88], [-hw, headL * 0.32]], 0.02);
  b.add('head', toHead(head), 'wood', { shade: 0.92 });
  b.add('string_slot', toHead(box([hw * 0.7, headL * 0.5, 0.004], [0, headL * 0.33, 0.0095])), 'shadow');
  const pegV = (i: number) => lerp(0.06, 0.5, i / (n - 1)) * headL;
  const pegs: BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? -1 : 1;
    pegs.push(rod(H(-side * hw * 0.6, pegV(i), 0), H(side * (hw + 0.05 * k + 0.015), pegV(i), 0), 0.0045, 5, 0.0065));
  }
  b.add('pegs', combine(pegs), 'wood', { shade: 0.7 });

  // Bridge, tailpiece, nut and strings
  const by = s.box * 0.3;
  const bz = 0.012;
  b.add('bridge', box([s.w * 0.4, 0.006, 0.014], [0, by, 0.004 + bz / 2 + 0.001]), 'wood', { shade: 1.25 });
  b.add('tailpiece', box([s.w * 0.25, 0.018, 0.008], [0, 0.03, 0.008]), 'wood', { shade: 0.65 });
  b.add('nut', box([halfW(yTop) * 2 + 0.002, 0.005, 0.006], [0, yTop - 0.002, nz + 0.003]), 'face', { shade: 1.2 });
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) - 0.5;
    const pegSide = i % 2 ? -1 : 1;
    const a: Vector3Tuple = [u * s.w * 0.18, 0.035, 0.0125];
    const c: Vector3Tuple = [u * s.w * 0.3, by + 0.003, 0.0135 + bz / 2];
    const d: Vector3Tuple = [u * halfW(yTop) * 1.4, yTop - 0.002, nz + 0.0065];
    const peg: Vector3Tuple = H(pegSide * (hw + 0.05 * k + 0.015), pegV(i), 0.004);
    const stringName = `string_${i + 1}`;
    b.add(`${stringName}_tail`, rod(a, c, 0.0007, 3), 'strings');
    b.add(`${stringName}_neck`, rod(c, d, 0.0007, 3), 'strings');
    b.add(`${stringName}_peg`, rod(d, peg, 0.0007, 3), 'strings');
  }

  if (p.ribbon) {
    const c: Vector3Tuple = [0, yTop - 0.035 * k, nz + 0.004];
    const silk: BufferGeometry[] = [];
    const R = 0.05 * (0.5 + 0.5 * k);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const tip: Vector3Tuple = [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R, c[2] + 0.012];
      const mid: Vector3Tuple = [c[0] + Math.cos(a) * R * 0.5, c[1] + Math.sin(a) * R * 0.5, c[2] + 0.02];
      silk.push(loft([{ at: c, rx: 0.006, ry: 0.004 }, { at: mid, rx: R * 0.42, ry: 0.006 }, { at: tip, rx: R * 0.18, ry: 0.004 }], { sides: 4, side: [-Math.sin(a), Math.cos(a), 0] }));
    }
    for (const sd of [-1, 1]) {
      silk.push(loft([
        { at: [c[0] + sd * 0.006, c[1], c[2]], rx: 0.009, ry: 0.0015 },
        { at: [c[0] + sd * 0.025, c[1] - 0.08 * k, c[2] + 0.012], rx: 0.011, ry: 0.0015 },
        { at: [c[0] + sd * 0.03, c[1] - 0.16 * k, c[2] + 0.01], rx: 0.012, ry: 0.0015 },
      ], { rect: true, side: [1, 0, 0] }));
    }
    b.add('silk_knot', combine(silk), 'ribbon');
  }

  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses: n, stringsPerCourse: 1, totalStrings: n },
  });
}

export default createAsset;
