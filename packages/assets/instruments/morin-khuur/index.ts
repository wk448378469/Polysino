/**
 * Morin khuur (马头琴), the two-string horse-head fiddle of the Mongols.
 * Cultural notes and sources: ./culture.md
 *
 * Layout: meters, Y up, origin at bottom-center (the end pin touches y = 0),
 * soundboard and horse head face +Z.
 */
import type { Mesh, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  extrudeShape,
  extrudeSide,
  lathe,
  lerp,
  loft,
  quadMesh,
  resolveParams,
  rod,
  shapeFrom,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'morin-khuur',
  version: '0.4.0',
  category: 'instruments',
  ethnicGroups: ['mongol'],
  name: { zh: '马头琴', en: 'Morin khuur (horse-head fiddle)' },
  nativeName: 'ᠮᠣᠷᠢᠨ ᠬᠤᠭᠤᠷ',
  summary: {
    zh: '蒙古族两弦拉弦乐器，梯形琴箱，琴头雕成马头。',
    en: 'Two-string bowed instrument of the Mongols with a trapezoidal soundbox and a carved horse head.',
  },
  tags: ['instrument', 'bowed', 'string', 'horse', 'steppe', 'music', 'unesco-ich'],
  dimensions: [0.26, 1.15, 0.133],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 1.15,
    min: 1.0,
    max: 1.25,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '全长', en: 'Overall length' },
    describe: {
      zh: '从琴脚到马耳尖的总长度，成人用琴约 1.1–1.2 米。',
      en: 'Height from end pin to ear tip; full-size instruments are about 1.1–1.2 m.',
    },
  },
  taper: {
    type: 'range',
    default: 0.78,
    min: 0.62,
    max: 1.0,
    step: 0.01,
    affects: 'geometry',
    label: { zh: '琴箱收分', en: 'Soundbox taper' },
    describe: {
      zh: '琴箱上宽与下宽之比，1 为长方形，越小越接近梯形。',
      en: 'Ratio of soundbox top width to bottom width; 1 is rectangular, lower is more trapezoidal.',
    },
  },
  headStyle: {
    type: 'choice',
    default: 'carved',
    options: ['carved', 'abstract'],
    optionLabels: {
      carved: { zh: '写实雕刻', en: 'Carved' },
      abstract: { zh: '简约几何', en: 'Abstract' },
    },
    affects: 'geometry',
    label: { zh: '马头样式', en: 'Horse head style' },
    describe: {
      zh: '写实雕刻带鬃毛、眼睛和鼻孔；简约几何只保留弯颈、马脸和双耳的轮廓。',
      en: 'Carved has a mane, eyes and nostrils; abstract keeps only the arched neck, face and ears.',
    },
  },
  soundboard: {
    type: 'choice',
    default: 'wood',
    options: ['wood', 'scroll', 'skin', 'painted'],
    optionLabels: {
      wood: { zh: '木面板', en: 'Wooden face' },
      scroll: { zh: '卷草木面板', en: 'Wood with scrolls' },
      skin: { zh: '蒙皮', en: 'Skin face' },
      painted: { zh: '蒙皮彩绘', en: 'Painted skin' },
    },
    affects: 'geometry',
    label: { zh: '面板', en: 'Soundboard' },
    describe: {
      zh: '传统琴箱蒙皮；现代改良琴多用木面板并开音孔，内蒙古的琴常把音孔开成卷草，四角也嵌卷草。蒙皮彩绘照民族文化宫的一把做，琴箱更宽，弦直接拉到箱底。',
      en: 'Older instruments use a stretched skin; modern reformed ones use a wooden face with sound holes, which on Inner Mongolian fiddles are often cut as scrolls, with more scrolls in the corners. The painted skin follows a fiddle in the Cultural Palace of Nationalities, with a wider box and strings that run straight down to its lower edge.',
    },
  },
  ornament: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '装饰', en: 'Ornament' },
    describe: {
      zh: '琴头下的饰环和面板边框。',
      en: 'Collar under the horse head and a trim frame around the soundboard.',
    },
  },
  bow: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '琴弓', en: 'Bow' },
    describe: {
      zh: '在琴前地面上放一把马尾弓。',
      en: 'Adds a horsehair bow lying on the ground in front of the instrument.',
    },
  },
  woodColor: {
    type: 'color',
    default: '#7a4a2a',
    label: { zh: '琴身木色', en: 'Body wood' },
    describe: { zh: '琴箱侧板、琴杆、弦轴的颜色。', en: 'Color of the soundbox sides, neck and pegs.' },
  },
  soundboardColor: {
    type: 'color',
    default: '#b98552',
    label: { zh: '面板颜色', en: 'Soundboard' },
    describe: { zh: '琴箱正面（木板或蒙皮）的颜色。', en: 'Color of the soundbox face (wood or skin).' },
  },
  headColor: {
    type: 'color',
    default: '#5a3820',
    label: { zh: '马头颜色', en: 'Horse head' },
    describe: { zh: '马头雕刻的颜色。', en: 'Color of the carved horse head.' },
  },
  accentColor: {
    type: 'color',
    default: '#c9a227',
    label: { zh: '装饰颜色', en: 'Accent' },
    describe: { zh: '饰环、边框和弦码的颜色。', en: 'Color of the collar, trim and bridge.' },
  },
  stringColor: {
    type: 'color',
    default: '#e9dfc6',
    label: { zh: '琴弦颜色', en: 'Strings' },
    describe: { zh: '马尾琴弦和弓毛的颜色。', en: 'Color of the horsehair strings and bow hair.' },
  },
});

export type MorinKhuurParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  innerMongolian: { soundboard: 'scroll', soundboardColor: '#cfa251', woodColor: '#74281a', headColor: '#5c2016', accentColor: '#e0cda0' },
  ebony: {
    woodColor: '#2b1d16',
    soundboardColor: '#6b4428',
    headColor: '#1f1510',
    accentColor: '#d4b25a',
  },
  skinFace: {
    soundboard: 'skin',
    soundboardColor: '#d8c6a0',
    woodColor: '#6a4024',
    headColor: '#6a4024',
    accentColor: '#2f6db5',
  },
  painted: {
    length: 1.12,
    soundboard: 'painted',
    soundboardColor: '#3a2620',
    woodColor: '#96391f',
    headColor: '#2b2220',
    accentColor: '#c8a75c',
    stringColor: '#2a2624',
  },
  blueSky: {
    woodColor: '#5b3a24',
    soundboardColor: '#c79a63',
    headColor: '#2f5fa8',
    accentColor: '#2f5fa8',
  },
  withBow: { bow: true },
} satisfies Record<string, Partial<MorinKhuurParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  innerMongolian: { zh: '内蒙古式', en: 'Inner Mongolian style' },
  ebony: { zh: '乌木', en: 'Ebony' },
  skinFace: { zh: '皮面', en: 'Skin face' },
  painted: { zh: '蒙皮彩绘', en: 'Painted skin' },
  blueSky: { zh: '天蓝', en: 'Sky blue' },
  withBow: { zh: '带琴弓', en: 'With bow' },
};

/** Centers of the arched neck, from the pegbox to the poll, as (forward, up, half width, half depth). */
const NECK = [
  [0.005, 0.935, 0.018, 0.021], [-0.008, 0.974, 0.0165, 0.022], [-0.018, 1.019, 0.0155, 0.022],
  [-0.016, 1.062, 0.0145, 0.022], [0, 1.095, 0.013, 0.02], [0.016, 1.11, 0.011, 0.014],
] as const;
/** The face hangs from the poll: brow, cheek, nose, muzzle. */
const FACE = [
  [0.004, 1.112, 0.012, 0.013], [0.02, 1.096, 0.018, 0.0225], [0.036, 1.071, 0.0175, 0.022],
  [0.052, 1.04, 0.0115, 0.0135], [0.062, 1.016, 0.0125, 0.0135], [0.067, 1.005, 0.009, 0.009],
] as const;
/** Center line of the right-hand sound hole as (outward, up, half width). */
const F_HOLE = [
  [0.001, 0.046, 0.0023], [-0.005, 0.054, 0.0034], [-0.0115, 0.049, 0.0039], [-0.0095, 0.034, 0.0042], [-0.002, 0, 0.0060],
  [0.0045, -0.034, 0.0042], [0.0105, -0.05, 0.0039], [0.018, -0.053, 0.0034], [0.022, -0.044, 0.0023],
] as const;

/** Right-hand scroll sound hole, cut as four separate strokes; millimeters, as (outward, up, half width). */
const SCROLL_HOLE = [
  [[-31, 28, 1], [-26, 36, 2.5], [-15, 39, 3], [-5, 35, 2.7], [-1, 26, 2.5], [-7, 19, 2.3], [-14, 21, 1]],
  [[-26, 19, 0.8], [-20, 10, 2.4], [-13, 1, 1.2]],
  [[-4, 5, 1], [3, 5, 2.5], [9, -1, 2.5], [9, -8, 1.2]],
  [[-8, -10, 1.2], [-1, -17, 3.4], [1, -31, 3.8], [7, -46, 3.4], [19, -58, 3.4], [30, -61, 2.8], [35, -55, 1]],
] as const;

/** Outline of a stroke of changing width along a center line. */
function stroke(line: readonly (readonly [number, number, number])[]): Point2[] {
  const edges = line.map(([x, y, w], i) => {
    const a = line[Math.max(0, i - 1)]!, c = line[Math.min(line.length - 1, i + 1)]!;
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const nx = (-(c[1] - a[1]) / l) * w, ny = ((c[0] - a[0]) / l) * w;
    return [[x + nx, y + ny], [x - nx, y - ny]] as [Point2, Point2];
  });
  return [...edges.map(e => e[0]), ...edges.map(e => e[1]).reverse()];
}

const trapezoid = (bottom: number, top: number, h: number, inset = 0): Point2[] => [
  [-bottom / 2 + inset, inset],
  [bottom / 2 - inset, inset],
  [top / 2 - inset, h - inset],
  [-top / 2 + inset, h - inset],
];

/** Flat painted line of constant half width, facing +Z. */
function painted(line: readonly Point2[], w: number): Vector3Tuple[][] {
  const edge = line.map(([x, y], i) => {
    const a = line[Math.max(0, i - 1)]!, c = line[Math.min(line.length - 1, i + 1)]!;
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const nx = (-(c[1] - a[1]) / l) * w, ny = ((c[0] - a[0]) / l) * w;
    return [[x + nx, y + ny, 0], [x - nx, y - ny, 0]] as [Vector3Tuple, Vector3Tuple];
  });
  return edge.slice(1).map((e, i) => [edge[i]![0], edge[i]![1], e[1], e[0]]);
}

/** The round longevity roundel on the painted face, as strokes on a unit radius. */
const ROUNDEL: readonly Point2[][] = [
  Array.from({ length: 17 }, (_, i): Point2 => [Math.cos((i / 8) * Math.PI), Math.sin((i / 8) * Math.PI)]),
  [[-0.94, 0.11], [0.94, 0.11]], [[-0.94, -0.11], [0.94, -0.11]],
  ...[-1, 1].flatMap(v => [
    [[0, v * 0.94], [0, v * 0.11]] as Point2[],
    ...[-1, 1].flatMap(h => [
      [[h * 0.24, v * 0.86], [h * 0.24, v * 0.36], [h * 0.84, v * 0.36]] as Point2[],
      [[h * 0.48, v * 0.76], [h * 0.48, v * 0.6], [h * 0.7, v * 0.6]] as Point2[],
    ]),
  ]),
];
/** Scrolling vine of a corner, for the lower left; millimeters from the inner corner. */
const VINE: readonly Point2[][] = [
  [[14, 14], [22, 24], [20, 38], [10, 46], [8, 58], [14, 68], [10, 80]],
  [[14, 14], [24, 22], [38, 20], [46, 10], [58, 8], [68, 14], [80, 10]],
  [[20, 38], [30, 42], [36, 36], [31, 30]], [[38, 20], [42, 30], [36, 36]],
  [[10, 46], [18, 52], [24, 60]], [[46, 10], [52, 18], [60, 24]],
];

export function createAsset(input: Partial<MorinKhuurParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('soundboard', p.soundboardColor)
    .zone('head', p.headColor)
    .zone('accent', p.accentColor)
    .zone('strings', p.stringColor)
    .zone('shadow', '#1c130d');

  // Everything is laid out for a 1.15 m instrument, then scaled as a whole.
  const footH = 0.03;
  const boxH = 0.33;
  const isPainted = p.soundboard === 'painted';
  // The painted fiddle measures 31 cm at its widest and 112 cm in length.
  const wBottom = isPainted ? 0.308 : 0.26;
  const wTop = wBottom * p.taper;
  const depth = 0.09;
  const boxTop = footH + boxH;
  const front = depth / 2; // soundboard surface
  const faceT = 0.005;
  const neckZ = 0.005;
  const nutY = 0.8;
  const slot = [0.818, 0.915] as const; // open front of the pegbox
  const carved = p.headStyle === 'carved';

  b.add('end_pin', lathe([[0, 0], [0.012, 0], [0.018, footH], [0, footH]], 6), 'wood', { shade: 0.8 });

  // Soundbox: four walls and a back, hollow behind the face.
  const wall = 0.009;
  const walls = extrudeShape(shapeFrom(trapezoid(wBottom, wTop, boxH), [trapezoid(wBottom, wTop, boxH, wall)]), depth - faceT);
  walls.translate(0, footH, -faceT / 2);
  const back = extrudeFront(trapezoid(wBottom, wTop, boxH, wall - 0.001), 0.005);
  back.translate(0, footH, -depth / 2 + 0.004);
  b.add('soundbox', combine([walls, back]), 'wood');
  const lining = extrudeFront(trapezoid(wBottom, wTop, boxH, wall), 0.001);
  lining.translate(0, footH, -depth / 2 + 0.007);
  b.add('lining', lining, 'shadow');

  const bridgeY = footH + boxH * 0.58;
  const isScroll = p.soundboard === 'scroll';
  const holes = isScroll
    ? [-1, 1].flatMap(side => {
      const x = lerp(wBottom, wTop, 0.58) * 0.27;
      return SCROLL_HOLE.map(line => stroke(line.map(([hx, hy, w]) => [hx / 1000, hy / 1000, w / 1000] as const))
        .map(([hx, hy]) => [side * (x + hx), bridgeY - footH + hy] as Point2));
    })
    : p.soundboard === 'wood'
    ? [-1, 1].map(side => {
      const x = lerp(wBottom, wTop, 0.58) * 0.29;
      return stroke(F_HOLE).map(([hx, hy]) => [side * (x + hx), bridgeY - footH + hy] as Point2);
    })
    : [];
  const face = extrudeShape(shapeFrom(trapezoid(wBottom, wTop, boxH), holes), faceT);
  face.translate(0, footH, front - faceT / 2);
  b.add('soundboard', face, 'soundboard');
  // Scrolling vines in the four corners, shrunk where the face is narrow.
  const vines = (size: number, line: number) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([h, v]) => {
    const w = (v! < 0 ? wBottom : wTop) / 2 - 0.02, y0 = v! < 0 ? footH + 0.02 : boxTop - 0.02;
    const lean = (wBottom - wTop) / 2 / boxH, k = size === 1 ? 1 : Math.min(size, (w - 0.02) / 0.08);
    return VINE.flatMap(l => {
      const pts = l.map(([x, y]): Point2 => [h! * (w - k * x / 1000 - (v! < 0 ? 1 : -1) * lean * k * y / 1000), y0 - v! * k * y / 1000]);
      return painted(h! * v! > 0 ? pts : pts.reverse(), line);
    });
  });
  const onFace = (lines: Vector3Tuple[][]) => quadMesh(lines.map(q => q.map(([x, y]): Vector3Tuple => [x, y, front + 0.0007])));
  if (isScroll && p.ornament) b.add('corner_scrolls', onFace(vines(0.72, 0.0018)), 'shadow');
  if (isPainted) {
    // Both faces of the box stand a little proud of its sides.
    const lip = (z: number) => {
      const outer = trapezoid(wBottom + 0.01, wTop + 0.01, boxH + 0.01), inner = trapezoid(wBottom + 0.01, wTop + 0.01, boxH + 0.01, 0.0055);
      return extrudeShape(shapeFrom(outer, [inner]), 0.008).translate(0, footH - 0.005, z);
    };
    b.add('box_lips', combine([lip(front - 0.0045), lip(-depth / 2 + 0.004)]), 'wood', { shade: 0.8 });
    if (p.ornament) {
      const lines = ROUNDEL.flatMap(l => painted(l.map(([x, y]): Point2 => [x * 0.052, y * 0.052 + footH + boxH * 0.5]), 0.0019));
      lines.push(...vines(1, 0.002));
      b.add('face_painting', onFace(lines), 'accent');
      // A running scroll up each side.
      const wave = Array.from({ length: 29 }, (_, i): Point2 => [0.02 * Math.sin((i / 28) * Math.PI * 7), 0.025 + (i / 28) * (boxH - 0.05)]);
      const tilt = Math.atan2((wBottom - wTop) / 2, boxH);
      b.add('side_painting', combine([-1, 1].map(side => quadMesh(painted(wave, 0.0026)).rotateY(side * Math.PI / 2).rotateZ(side * tilt)
        .translate(side * (wBottom / 2 + 0.0008), footH, 0))), 'accent');
    }
  }
  if (p.soundboard === 'skin') {
    // The skin is drawn over the edge and held on the sides by a narrow strip.
    const strip = extrudeShape(shapeFrom(trapezoid(wBottom + 0.005, wTop + 0.005, boxH + 0.005), [trapezoid(wBottom + 0.005, wTop + 0.005, boxH + 0.005, 0.003)]), 0.009);
    strip.translate(0, footH - 0.0025, front - 0.014);
    b.add('skin_rim', strip, 'wood', { shade: 0.75 });
  }

  if (p.ornament) {
    const trim = extrudeShape(shapeFrom(trapezoid(wBottom, wTop, boxH, 0.005), [trapezoid(wBottom, wTop, boxH, isScroll ? 0.0075 : 0.013)]), 0.002);
    trim.translate(0, footH, front + (isScroll ? -0.0004 : 0.0006)); // the scroll face has a fine inlaid line instead of a frame
    b.add('soundboard_trim', trim, isScroll ? 'shadow' : 'accent');
  }

  // Neck with a heel that spreads on to the box, and a flat dark fingerboard without frets.
  const bar = (list: readonly (readonly number[])[]) => loft(list.map(([y, z, rx, ry]) => ({ at: [0, y!, z!] as Vector3Tuple, rx: rx!, ry: ry! })), { rect: true });
  b.add('neck', bar([
    [boxTop - 0.004, neckZ - 0.004, 0.03, 0.026], [boxTop + 0.012, neckZ - 0.002, 0.022, 0.02], [boxTop + 0.045, neckZ, 0.0175, 0.016],
    [nutY - 0.02, neckZ, 0.0145, 0.014], [slot[0], neckZ, 0.0185, 0.02],
  ]), isPainted ? 'head' : 'wood');
  b.add('fingerboard', bar([[boxTop + 0.001, neckZ + 0.0185, 0.0165, 0.004], [nutY + 0.002, neckZ + 0.0165, 0.0135, 0.004]]), isPainted ? 'head' : 'wood', { shade: isPainted ? 0.85 : 0.6 });

  // Pegbox: two cheeks and a back, open in front so the strings reach the pegs.
  const [s0, s1] = slot;
  const cheek = (side: number) => box([0.0085, s1 - s0 + 0.004, 0.04], [side * 0.0148, (s0 + s1) / 2, neckZ]);
  b.add('peg_box', combine([
    cheek(-1), cheek(1),
    box([0.024, s1 - s0 + 0.004, 0.008], [0, (s0 + s1) / 2, neckZ - 0.0155]),
    bar([[s1 - 0.001, neckZ, 0.019, 0.02], [s1 + 0.024, neckZ, 0.018, 0.021]]),
  ]), isPainted ? 'head' : 'wood', { shade: 0.9 });

  // Pegs as thick as a thumb, tapering through both cheeks: the left one low, the right one high.
  const pegY = { l: s0 + 0.03, r: s0 + 0.068 };
  const pegZ = neckZ + 0.006;
  for (const [name, side] of [['l', -1], ['r', 1]] as const) {
    const peg = lathe([
      [0, -0.022], [0.0045, -0.022], [0.0065, 0.036], [0.0115, 0.039], [0.0115, 0.046], [0.0085, 0.05],
      [0.0155, 0.068], [0.0165, 0.09], [0.0115, 0.115], [0.0085, 0.121], [0, 0.124],
    ], 8);
    peg.rotateZ((-side * Math.PI) / 2).translate(0, pegY[name], pegZ);
    b.add(`peg_${name}`, peg, 'wood', { shade: 0.8 });
  }

  // Horse head: an arched neck, with the face hanging down in front of it.
  const horse = (list: readonly (readonly [number, number, number, number])[]) =>
    loft(list.map(([z, y, rx, ry]) => ({ at: [0, y, z] as Vector3Tuple, rx, ry })), carved ? { sides: 8 } : { rect: true });
  const neck = carved ? NECK : NECK.filter((_, i) => i !== 1 && i !== 4);
  const skull = carved ? FACE : FACE.filter((_, i) => i !== 2 && i !== 4);
  const ears = [-1, 1].map(side => loft([
    { at: [side * 0.008, 1.108, 0.006], rx: 0.0055, ry: 0.0065 },
    { at: [side * 0.0115, 1.127, 0.002], rx: 0.0068, ry: 0.0055 },
    { at: [side * 0.0115, 1.15, 0.005], rx: 0.0006, ry: 0.0006 },
  ], { sides: carved ? 5 : 4 }));
  b.add('horse_head', combine([horse(neck), horse(skull), ...ears]), 'head');
  if (carved) {
    // Mane: a crest of locks down the back of the neck.
    const crest = NECK.map(([z, y, , ry], i) => {
      const a = NECK[Math.max(0, i - 1)]!, c = NECK[Math.min(NECK.length - 1, i + 1)]!;
      const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const n = [-(c[1] - a[1]) / l, (c[0] - a[0]) / l] as const;
      return { z: z + n[0] * ry, y: y + n[1] * ry, n };
    });
    const outer: Point2[] = [];
    crest.slice(0, -1).forEach((q, i) => {
      const r = crest[i + 1]!;
      for (const [t, h] of [[0.1, 0.0015], [0.3, 0.0115]] as const) outer.push([lerp(q.z, r.z, t) + q.n[0] * h, lerp(q.y, r.y, t) + q.n[1] * h]);
    });
    const inner = crest.map(q => [q.z - q.n[0] * 0.006, q.y - q.n[1] * 0.006] as Point2);
    const mane = extrudeSide([...outer, ...inner.reverse()], 0.01);
    b.add('mane', mane, 'head', { shade: 0.7 });
    for (const side of [-1, 1] as const) {
      const eye = lathe([[0, -0.002], [0.0042, 0], [0, 0.0022]], 6);
      eye.rotateZ((-side * Math.PI) / 2).translate(side * 0.0168, 1.0875, 0.0285);
      b.add(side < 0 ? 'eye_l' : 'eye_r', eye, 'shadow');
      const nostril = lathe([[0, -0.002], [0.0024, 0], [0, 0.001]], 5);
      nostril.rotateZ((-side * Math.PI) / 2).translate(side * 0.0117, 1.015, 0.066);
      b.add(side < 0 ? 'nostril_l' : 'nostril_r', nostril, 'shadow');
    }
  }
  if (p.ornament) b.add('head_collar', bar([[s1 + 0.017, neckZ, 0.0205, 0.0235], [s1 + 0.027, neckZ, 0.0205, 0.0235]]), 'accent');

  // Bridge on two feet, standing square to the face in its upper half.
  const bridgeH = 0.034;
  const bridge = extrudeFront([[-0.037, 0], [-0.021, 0], [-0.014, 0.011], [0.014, 0.011], [0.021, 0], [0.037, 0], [0.025, bridgeH], [-0.025, bridgeH]], 0.007);
  bridge.rotateX(Math.PI / 2);
  bridge.translate(0, bridgeY, front);
  b.add('bridge', bridge, 'accent', { shade: 0.9 });

  // A long wedge of a tailpiece, tied over the lower edge to the end pin.
  // The painted fiddle has none: its strings run on down to the edge of the box.
  const tailTop = footH + (isPainted ? 0.012 : 0.122);
  if (!isPainted) b.add('tailpiece', bar([
    [footH + 0.004, front + 0.004, 0.008, 0.003], [footH + 0.022, front + 0.005, 0.0095, 0.004], [footH + 0.045, front + 0.006, 0.0065, 0.004],
    [tailTop - 0.012, front + 0.012, 0.0165, 0.004], [tailTop, front + 0.013, 0.014, 0.003],
  ]), 'wood', { shade: 0.55 });
  b.add('tail_loop', combine([-1, 1].flatMap(side => {
    const path: Vector3Tuple[] = isPainted
      ? [[side * 0.009, tailTop - 0.006, front + 0.001], [side * 0.009, footH - 0.007, front + 0.001], [side * 0.01, footH - 0.007, 0.008]]
      : [[side * 0.005, footH + 0.006, front + 0.003], [side * 0.006, footH - 0.003, front + 0.003], [side * 0.01, footH - 0.006, 0.008]];
    return [rod(path[0]!, path[1]!, 0.0018, 4), rod(path[1]!, path[2]!, 0.0018, 4)];
  })), 'strings', { shade: 0.85 });

  const nutZ = neckZ + 0.021;
  b.add('nut', box([0.032, 0.008, 0.02], [0, nutY, nutZ]), 'accent', { shade: 0.9 });

  // Two horsehair strings: thick on the left to the lower peg, thin on the right to the upper one.
  for (const [side, r] of [[-1, 0.0022], [1, 0.0016]] as const) {
    const tail: Vector3Tuple = [side * 0.009, tailTop - 0.006, front + (isPainted ? 0.001 : 0.016)];
    const top: Vector3Tuple = [side * 0.013, bridgeY, front + bridgeH + r * 0.5];
    const nut: Vector3Tuple = [side * 0.0075, nutY, nutZ + 0.01 + r * 0.5];
    const peg: Vector3Tuple = [side * 0.005, side < 0 ? pegY.l : pegY.r, pegZ + 0.005];
    const name = side < 0 ? 'string_thick' : 'string_thin';
    b.add(`${name}_lower`, rod(tail, top, r, 4), 'strings');
    b.add(name, rod(top, nut, r, 4), 'strings');
    b.add(`${name}_peg`, rod(nut, peg, r, 4), 'strings');
  }

  if (p.bow) {
    // Bow lying on the ground in front: the stick arches away from the slack hair and turns up at the tip.
    const half = 0.408; // 79.5 cm on the 112 cm fiddle
    const stick = Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      return { at: [lerp(-half, half, t), 0.0065, 0.238 + 0.05 * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.8] as Vector3Tuple, rx: lerp(0.0065, 0.0045, t), ry: lerp(0.0065, 0.0045, t) };
    });
    b.add('bow_stick', loft(stick, { sides: 5, side: [0, 1, 0] }), 'wood');
    b.add('bow_hair', box([2 * half - 0.01, 0.007, 0.003], [0, 0.0055, 0.236]), 'strings');
    b.add('bow_frog', box([0.045, 0.012, 0.022], [-half + 0.05, 0.006, 0.247]), 'wood', { shade: 0.7 });
  }

  // Bake the overall scale into geometry so the root stays at identity.
  const scale = p.length / 1.15;
  if (scale !== 1) b.group.children.forEach((c) => (c as Mesh).geometry.scale(scale, scale, scale));
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses: 2, stringsPerCourse: 1, totalStrings: 2, material: 'horsehair' },
  });
}

export default createAsset;
