/**
 * Dong pipa (侗族琵琶): a long-necked plucked lute with a small flat box, a
 * broad spade-shaped head bent back above an open string slot, and three to
 * five strings.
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
  quadMesh,
  resolveParams,
  rod,
  triMesh,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'dong-pipa',
  version: '0.2.0',
  category: 'instruments',
  ethnicGroups: ['dong'],
  name: { zh: '侗族琵琶', en: 'Dong pipa' },
  summary: {
    zh: '侗族的弹拨乐器，和汉族琵琶不同：小而扁的木音箱，细长的无品琴杆，扁铲形琴头略向后仰，张三到五根弦，用竹片或牛角片弹拨。大琵琶为侗族大歌和叙事长歌伴奏，小琵琶多用于自弹自唱的琵琶歌。',
    en: 'A plucked lute of the Dong, quite unlike the Chinese pipa: a small flat wooden box, a long unfretted neck and a spade-shaped head tilted slightly back, with three to five strings plucked with a slip of bamboo or horn. Large ones accompany the Dong grand songs and long sung narratives; small ones go with the pipa songs a singer plays alone.',
  },
  tags: ['instrument', 'plucked', 'lute', 'string', 'wood', 'guizhou', 'guangxi'],
  dimensions: [0.19, 1.043, 0.114],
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
    describe: { zh: '全长约 105、76、58 厘米三种。', en: 'Three sizes, about 105, 76 and 58 cm long.' },
  },
  body: {
    type: 'choice',
    default: 'rounded',
    options: ['rounded', 'oval', 'trapezoid'],
    optionLabels: {
      rounded: { zh: '倒桃形', en: 'Rounded, narrowing below' },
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
    describe: { zh: '扎在弦轴处的红绸花。', en: 'A knot of red silk tied among the pegs.' },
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
  large: { L: 1.05, box: 0.25, w: 0.19, t: 0.075 },
  medium: { L: 0.76, box: 0.21, w: 0.16, t: 0.06 },
  small: { L: 0.58, box: 0.18, w: 0.12, t: 0.045 },
} as const;

/** Outline of the box, counter-clockwise, bottom at y = 0. */
function outline(kind: DongPipaParams['body'], h: number, w: number): Point2[] {
  if (kind === 'oval') {
    return Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      return [Math.cos(a) * w * 0.5, h * 0.5 + Math.sin(a) * h * 0.5] as Point2;
    });
  }
  if (kind === 'trapezoid') return [[-w * 0.36, 0], [w * 0.36, 0], [w / 2, h], [-w / 2, h]];
  // A soft peach upside down: broad shoulders, narrower toward the tail
  const pts = Array.from({ length: 20 }, (_, i): Point2 => {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
    const c = Math.cos(a), q = Math.sin(a);
    const y = 0.5 + 0.5 * Math.sign(q) * Math.abs(q) ** 0.82;
    return [Math.sign(c) * Math.abs(c) ** 0.72 * lerp(0.74, 1, y), y * h];
  });
  const widest = Math.max(...pts.map(([x]) => x));
  return pts.map(([x, y]) => [(x / widest) * w * 0.5, y]);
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
  const ring = (z: number, inset: number) => shape.map(([x, y]): Vector3Tuple => [x * inset, s.box / 2 + (y - s.box / 2) * inset, z]);
  const rings = [ring(0, 1), ring(-s.t * 0.72, 1), ring(-s.t, 0.86)];
  const m = shape.length;
  const walls: Vector3Tuple[][] = [];
  for (let j = 0; j < 2; j++) for (let i = 0; i < m; i++) walls.push([rings[j]![i]!, rings[j + 1]![i]!, rings[j + 1]![(i + 1) % m]!, rings[j]![(i + 1) % m]!]);
  const caps: Vector3Tuple[][] = [];
  for (let i = 1; i < m - 1; i++) caps.push([rings[0]![0]!, rings[0]![i]!, rings[0]![i + 1]!], [rings[2]![0]!, rings[2]![i + 1]!, rings[2]![i]!]);
  b.add('box', combine([quadMesh(walls), triMesh(caps)]), 'wood');
  const face = extrudeFront(shape.map(([x, y]) => [x * 0.985, s.box / 2 + (y - s.box / 2) * 0.985] as Point2), 0.004);
  face.translate(0, 0, 0.002);
  b.add('soundboard', face, 'face');
  // Three small sound holes set like the character 品
  const holes: BufferGeometry[] = [];
  const hr = 0.006 * k + 0.001;
  for (const [x, y] of [[0, 0.7], [-0.2, 0.55], [0.2, 0.55]] as const) {
    const g = extrudeFront(Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * Math.PI * 2) * hr, Math.sin((i / 6) * Math.PI * 2) * hr] as Point2), 0.001);
    g.translate(x * s.w, y * s.box, 0.0045);
    holes.push(g);
  }
  b.add('sound_holes', combine(holes), 'shadow');

  // Neck: long, flat in front, half-round behind, swelling into the box
  const headL = 0.25 * k;
  const k2 = 0.5 + 0.5 * k;
  const yTop = s.L - headL;
  const y0 = s.box - 0.02;
  const nz = 0.012;
  const halfW = (y: number) => lerp(0.021, 0.017, (y - y0) / (yTop - y0)) * k2;
  const span = yTop - y0;
  const neckRings = ([[0, 1.3, s.t * 0.75], [0.07, 1.08, s.t * 0.5], [0.16, 1, 0.026 * k2], [1, 1, 0.022 * k2]] as const).map(([t, wide, deep]) => {
    const y = y0 + span * t, hw = halfW(y) * wide;
    return [0, 1, 2, 3, 4, 5].map((i): Vector3Tuple => {
      const a = (i / 5) * Math.PI;
      return [hw * Math.cos(a), y, nz - deep * Math.sin(a)];
    });
  });
  const neckSides: Vector3Tuple[][] = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
    const [q, w] = [neckRings[j]!, neckRings[j + 1]!], n1 = (i + 1) % 6;
    neckSides.push([q[i]!, w[i]!, w[n1]!, q[n1]!]);
  }
  const neckEnds: Vector3Tuple[][] = [];
  for (let i = 1; i < 5; i++) neckEnds.push([neckRings[0]![0]!, neckRings[0]![i]!, neckRings[0]![i + 1]!], [neckRings[3]![0]!, neckRings[3]![i + 1]!, neckRings[3]![i]!]);
  b.add('neck', combine([quadMesh(neckSides), triMesh(neckEnds)]), 'wood', { shade: 1.06 });
  const marks: BufferGeometry[] = [];
  for (const t of [0.3, 0.45, 0.58, 0.7]) {
    const y = lerp(yTop, y0, t);
    marks.push(box([halfW(y) * 1.4, 0.003, 0.002], [0, y, nz + 0.001]));
  }
  b.add('markers', combine(marks), 'strings', { shade: 0.85 });

  // Head: two cheeks beside a slot that runs right through, then a broad blade
  // that bends back to a pointed tip. The strings wind on the pegs in the slot.
  const tilt = -0.2;
  const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
  const th = 0.011 * k2;
  const hz = nz - th;
  const H = (x: number, v: number, z: number): Vector3Tuple => [x, yTop + v * ct - z * st, hz + v * st + z * ct];
  const slotW = 0.0095 * k2;
  const slotTop = headL * 0.58;
  const cheekW = (v: number) => lerp(0.02, 0.031, v / slotTop) * k2;
  const headParts: BufferGeometry[] = [];
  for (const sd of [-1, 1]) {
    headParts.push(loft([-0.004 * k, slotTop + 0.002].map(v => ({
      at: H(sd * (cheekW(v) + slotW) / 2, v, 0), rx: (cheekW(v) - slotW) / 2, ry: th,
    })), { rect: true, side: [1, 0, 0] }));
  }
  headParts.push(loft([-0.004 * k, 0.012 * k].map(v => ({ at: H(0, v, 0), rx: slotW + 0.001, ry: th * 0.98 })), { rect: true, side: [1, 0, 0] }));
  headParts.push(loft(([[0.58, 0.031, 0], [0.74, 0.037, -0.004], [0.88, 0.039, -0.014], [1, 0.005, -0.028]] as const)
    .map(([v, w, z]) => ({ at: H(0, v * headL, z * k), rx: w * k2, ry: th * lerp(1, 0.55, (v - 0.58) / 0.42) })), { rect: true, side: [1, 0, 0] }));
  b.add('head', combine(headParts), 'wood', { shade: 0.92 });
  const pegV = (i: number) => lerp(0.15, 0.52, i / (n - 1)) * headL;
  const pegR = 0.0048 * k2;
  const pegs: BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? -1 : 1;
    const v = pegV(i);
    pegs.push(rod(H(-side * (cheekW(v) + 0.004 * k2), v, 0), H(side * (cheekW(v) + 0.055 * k2), v, 0), pegR, 6, 0.0072 * k2));
  }
  b.add('pegs', combine(pegs), 'wood', { shade: 0.7 });

  // Bridge, tailpiece, nut and strings
  const by = s.box * 0.38;
  const bz = 0.012;
  b.add('bridge', box([s.w * 0.34, 0.006, 0.014], [0, by, 0.004 + bz / 2 + 0.001]), 'wood', { shade: 1.25 });
  b.add('tailpiece', box([s.w * 0.25, 0.018, 0.008], [0, 0.03, 0.008]), 'wood', { shade: 0.65 });
  b.add('nut', box([halfW(yTop) * 2 + 0.002, 0.005, 0.006], [0, yTop - 0.002, nz + 0.003]), 'face', { shade: 1.2 });
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) - 0.5;
    const a: Vector3Tuple = [u * s.w * 0.18, 0.035, 0.0125];
    const c: Vector3Tuple = [u * s.w * 0.22, by + 0.003, 0.0135 + bz / 2];
    const d: Vector3Tuple = [u * halfW(yTop) * 1.2, yTop - 0.002, nz + 0.0065];
    const peg: Vector3Tuple = H(u * slotW * 1.1, pegV(i), pegR + 0.0004);
    const stringName = `string_${i + 1}`;
    b.add(`${stringName}_tail`, rod(a, c, 0.0007, 3), 'strings');
    b.add(`${stringName}_neck`, rod(c, d, 0.0007, 3), 'strings');
    b.add(`${stringName}_peg`, rod(d, peg, 0.0007, 3), 'strings');
  }

  if (p.ribbon) {
    // A band goes round the head between two pegs. The loops are gathered on it.
    const at = Math.floor((n - 1) / 2);
    const v = (pegV(at) + pegV(at + 1)) / 2;
    const [bw, bh, front] = [cheekW(v) + 0.0015, 0.003 * k, th + 0.012 * k2];
    const silk: BufferGeometry[] = [
      rod(H(-bw, v, -th - 0.001), H(-bw, v, front), bh, 4), rod(H(bw, v, -th - 0.001), H(bw, v, front), bh, 4),
      rod(H(-bw, v, -th - 0.001), H(bw, v, -th - 0.001), bh, 4), rod(H(-bw, v, front), H(bw, v, front), bh, 4),
    ];
    const R = 0.052 * k2;
    const petals = 7;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2 + 0.3;
      const [ca, sa] = [Math.cos(a), Math.sin(a)];
      const len = R * (i % 2 ? 0.85 : 1.05);
      silk.push(loft([
        { at: H(0, v, front), rx: 0.005 * k2, ry: 0.004 * k2 },
        { at: H(ca * len * 0.5, v + sa * len * 0.5, front + 0.012 * k2), rx: R * 0.26, ry: 0.011 * k2 },
        { at: H(ca * len * 0.85, v + sa * len * 0.85, front + 0.01 * k2), rx: R * 0.33, ry: 0.009 * k2 },
        { at: H(ca * len, v + sa * len, front + 0.004 * k2), rx: R * 0.16, ry: 0.004 * k2 },
      ], { sides: 5, side: [-sa, ca, 0] }));
    }
    silk.push(loft([{ at: H(0, v, front), rx: 0.009 * k2, ry: 0.009 * k2 }, { at: H(0, v, front + 0.022 * k2), rx: 0.007 * k2, ry: 0.007 * k2 }], { sides: 6 }));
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
