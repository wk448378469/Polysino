/**
 * Tovshuur (托布秀尔), the two-string plucked lute of the Oirat (Western
 * Mongols), used to accompany songs, dances and epics such as Jangar.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center (the instrument stands on its body),
 * the face points +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  extrudeShape,
  extrudeSide,
  lathe,
  loft,
  resolveParams,
  rod,
  shapeFrom,
  spiral,
  surfaceRibbon,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
  type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tovshuur',
  version: '0.4.0',
  category: 'instruments',
  ethnicGroups: ['mongol'],
  name: { zh: '托布秀尔', en: 'Tovshuur' },
  nativeName: 'ᠲᠣᠪᠰᠢᠭᠤᠷ',
  summary: {
    zh: '卫拉特蒙古（西部蒙古）的两弦弹拨乐器，琴杆细长无品。新疆博尔塔拉的琴箱肩窄底宽，形似酸奶壶。用来为民歌、舞蹈和史诗《江格尔》伴奏。',
    en: 'Two-string plucked lute of the Oirat (Western Mongols), with a slender fretless neck. In Bortala, Xinjiang, the body narrows at the shoulder and spreads at the base like a yogurt jar. It accompanies songs, dances and the Jangar epic.',
  },
  tags: ['instrument', 'plucked', 'lute', 'string', 'oirat', 'epic'],
  dimensions: [0.248, 0.9, 0.091],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 0.9,
    min: 0.78,
    max: 1.15,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '全长', en: 'Overall length' },
    describe: { zh: '从琴箱底到琴头顶的长度。', en: 'Length from the bottom of the body to the top of the head.' },
  },
  body: {
    type: 'choice',
    default: 'jar',
    options: ['jar', 'oval', 'pear', 'trapezoid', 'waisted'],
    optionLabels: {
      jar: { zh: '酸奶壶形', en: 'Yogurt jar' },
      oval: { zh: '椭圆', en: 'Oval' },
      pear: { zh: '梨形', en: 'Pear' },
      trapezoid: { zh: '梯形', en: 'Trapezoid' },
      waisted: { zh: '收腰尖肩', en: 'Waisted' },
    },
    affects: 'geometry',
    label: { zh: '琴箱形状', en: 'Body shape' },
    describe: {
      zh: '托布秀尔的琴箱形状各地、各制作者不同，新疆博尔塔拉一带肩窄底宽，形似酸奶壶，也有椭圆、梨形和梯形；乌兰巴托一把 2008 年制的琴是圆底、收腰、尖肩。',
      en: 'Body shapes vary by region and maker; in Bortala it resembles a yogurt jar, and ovals, pears and trapezoids also occur. One made in Ulaanbaatar in 2008 has a round base, a waist and pointed shoulders.',
    },
  },
  head: {
    type: 'choice',
    default: 'flared',
    options: ['flared', 'swan', 'scroll', 'horse'],
    optionLabels: {
      flared: { zh: '展翼形', en: 'Flared' },
      swan: { zh: '天鹅头', en: 'Swan head' },
      scroll: { zh: '卷头', en: 'Scroll' },
      horse: { zh: '马头', en: 'Horse head' },
    },
    affects: 'geometry',
    label: { zh: '琴头', en: 'Head' },
    describe: {
      zh: '样式很多：简单外展的琴头、天鹅头、马头、卷头，也有羊头、骆驼头和狼头。',
      en: 'Many forms occur: a plain flared head, swan, horse or scroll, and also sheep, camel and wolf heads.',
    },
  },
  soundboard: {
    type: 'choice',
    default: 'wood',
    options: ['wood', 'skin'],
    optionLabels: {
      skin: { zh: '蒙皮', en: 'Skin' },
      wood: { zh: '木面板', en: 'Wood' },
    },
    affects: 'geometry',
    label: { zh: '面板', en: 'Soundboard' },
    describe: {
      zh: '木面板在正面开音孔；蒙山羊皮的琴，音孔开在底板上，共四个。',
      en: 'A wooden face has its sound hole in front; a goatskin face leaves the four sound holes to the back of the body.',
    },
  },
  ornament: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '面板花纹', en: 'Face ornament' },
    describe: { zh: '平底琴箱下角的卷草纹，或圆底琴箱四周的边线。', en: 'Scrolls in the lower corners of a flat-based body, or a line around a round one.' },
  },
  woodColor: {
    type: 'color',
    default: '#8a5530',
    label: { zh: '木色', en: 'Wood' },
    describe: { zh: '琴箱、琴杆和琴头的颜色。', en: 'Color of the body, neck and head.' },
  },
  soundboardColor: {
    type: 'color',
    default: '#dcbf8a',
    label: { zh: '面板颜色', en: 'Soundboard' },
    describe: { zh: '蒙皮或木面板的颜色。', en: 'Color of the skin or wooden face.' },
  },
  accentColor: {
    type: 'color',
    default: '#4f2a1a',
    label: { zh: '装饰颜色', en: 'Accent' },
    describe: { zh: '花纹、指板和琴马的颜色。', en: 'Color of the ornament, fingerboard and bridge.' },
  },
  stringColor: {
    type: 'color',
    default: '#e9dfc6',
    label: { zh: '琴弦颜色', en: 'Strings' },
    describe: { zh: '两根琴弦（肠弦或马尾）的颜色。', en: 'Color of the two strings (gut or horsehair).' },
  },
});

export type TovshuurParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  goatskin: { body: 'oval', head: 'swan', soundboard: 'skin', soundboardColor: '#d8c6a0', accentColor: '#b8402c' },
  darkWood: { body: 'pear', head: 'horse', woodColor: '#4a2c1a', soundboardColor: '#cdb78f', accentColor: '#c9a227' },
  waisted: { body: 'waisted', head: 'horse', ornament: false, woodColor: '#4a2a1a', soundboardColor: '#6b4a30', accentColor: '#97502c' },
  painted: { body: 'trapezoid', head: 'scroll', woodColor: '#9a3a26', accentColor: '#2f5fa8', soundboardColor: '#e2d3b0' },
} satisfies Record<string, Partial<TovshuurParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '博尔塔拉式', en: 'Bortala style' },
  goatskin: { zh: '蒙皮天鹅头', en: 'Goatskin and swan' },
  darkWood: { zh: '深色木', en: 'Dark wood' },
  waisted: { zh: '收腰尖肩', en: 'Waisted, dark' },
  painted: { zh: '彩漆', en: 'Painted' },
};

/** Half-widths and heights from the base to the neck joint, as shares of the body height. */
const PROFILES: Record<TovshuurParams['body'], readonly Point2[]> = {
  jar: [[0.31, 0], [0.281, 0.12], [0.252, 0.3], [0.236, 0.5], [0.232, 0.67], [0.206, 0.78], [0.146, 0.87], [0.082, 0.935], [0.046, 1]],
  oval: [[0.07, 0], [0.18, 0.05], [0.262, 0.17], [0.3, 0.33], [0.3, 0.52], [0.264, 0.7], [0.186, 0.86], [0.1, 0.95], [0.046, 1]],
  pear: [[0.07, 0], [0.2, 0.04], [0.292, 0.15], [0.322, 0.3], [0.292, 0.46], [0.222, 0.62], [0.145, 0.77], [0.082, 0.9], [0.046, 1]],
  // A round base drawn in to a waist, with a pair of pointed shoulders below the neck.
  waisted: [[0.07, 0], [0.22, 0.04], [0.325, 0.15], [0.36, 0.32], [0.325, 0.5], [0.25, 0.66], [0.213, 0.76], [0.226, 0.865], [0.12, 0.93], [0.075, 0.97], [0.046, 1]],
  trapezoid: [[0.27, 0], [0.295, 0.035], [0.215, 0.85], [0.07, 0.985], [0.046, 1]],
};
const mirrored = (half: readonly Point2[]): Point2[] => [...half, ...half.map(([x, y]) => [-x, y] as Point2).reverse()];
const circle = (x: number, y: number, r: number, n: number): Point2[] =>
  Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * Math.PI * 2), y + r * Math.sin((i / n) * Math.PI * 2)]);

const FLARED: Point2[] = [
  [-0.0155, 0], [0.0155, 0], [0.018, 0.022], [0.031, 0.044], [0.026, 0.052], [0.012, 0.05], [0, 0.058],
  [-0.012, 0.05], [-0.026, 0.052], [-0.031, 0.044], [-0.018, 0.022],
];
const SCROLL: Point2[] = [
  [-0.015, 0], [0.015, 0], [0.019, 0.028], [0.03, 0.048], [0.026, 0.064], [0.011, 0.072],
  [-0.006, 0.066], [-0.011, 0.05], [0.003, 0.043], [0.005, 0.032], [-0.013, 0.022],
];
const SWAN: Point2[] = [
  [-0.015, 0], [0.013, 0], [0.012, 0.03], [0.002, 0.055], [-0.004, 0.075], [0.0, 0.092],
  [0.012, 0.098], [0.05, 0.101], [0.02, 0.11], [0.008, 0.118], [-0.008, 0.112],
  [-0.016, 0.095], [-0.02, 0.07], [-0.012, 0.045], [-0.015, 0.02],
];
// The head nods: a long muzzle points down toward the pegs, clear of the peg box.
const HORSE: Point2[] = [
  [-0.016, 0], [0.013, 0], [0.013, 0.03], [0.024, 0.046], [0.034, 0.036], [0.043, 0.008], [0.058, 0.008], [0.063, 0.02],
  [0.05, 0.058], [0.036, 0.078], [0.04, 0.098], [0.022, 0.088], [0, 0.084], [-0.02, 0.06], [-0.021, 0.025],
];

export function createAsset(input: Partial<TovshuurParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('soundboard', p.soundboardColor)
    .zone('accent', p.accentColor)
    .zone('strings', p.stringColor);

  const L = p.length;
  const k = L / 0.9;
  const BH = 0.4 * k; // the maker's figures: 40 cm of body in a 90 cm lute
  const depth = 0.075 * k;
  const ft = 0.004;
  const F = depth / 2; // front of the face
  const half = PROFILES[p.body].map(([x, y]) => [x * BH, y * BH] as Point2);
  const pts = mirrored(half);
  const wall = 0.008;
  const inner = mirrored(half.map(([x, y]) => [x - wall, Math.min(BH - 0.014, Math.max(wall, y))] as Point2));
  const wood = p.soundboard === 'wood';
  const flatBase = p.body === 'jar' || p.body === 'trapezoid';

  // Hollow body. A wooden face is pierced in front, a goatskin body through its back.
  const holeY = BH * (p.body === 'jar' ? 0.7 : 0.55);
  const holeR = 0.013 * k;
  // The waisted lute has a small round hole with four curved slots about it.
  const cluster = p.body === 'waisted';
  if (cluster) b.zone('bone', '#dccaa0').zone('shadow', '#1c130d');
  const slot4 = (i: number): Point2[] => {
    const a = (i * Math.PI) / 2, at = (r: number, q: number): Point2 => [Math.cos(a + q) * r * k, holeY + Math.sin(a + q) * r * k];
    return [at(0.0135, -0.32), at(0.0185, -0.5), at(0.0225, 0), at(0.0185, 0.5), at(0.0135, 0.32)];
  };
  const faceHoles = !wood ? [] : cluster ? [circle(0, holeY, 0.0062 * k, 8), ...[0, 1, 2, 3].map(slot4)] : [circle(0, holeY, holeR, 10)];
  const backHoles = wood ? [] : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => circle(x! * 0.034 * k, BH * 0.45 + y! * 0.034 * k, 0.011 * k, 7));
  b.add('body', combine([
    extrudeShape(shapeFrom(pts, [inner]), depth - 2 * ft),
    extrudeShape(shapeFrom(pts, backHoles), ft).translate(0, 0, -F + ft / 2),
  ]), 'wood');
  b.add('soundboard', extrudeShape(shapeFrom(pts, faceHoles), ft).translate(0, 0, F - ft / 2), 'soundboard');
  // The slots are small, so the inside behind them is kept dark.
  if (wood && cluster) b.add('inside', extrudeShape(shapeFrom(circle(0, holeY, 0.05 * k, 10)), 0.001).translate(0, 0, -F + ft + 0.0003), 'shadow');
  if (!wood) {
    // The hide is drawn over the rim.
    const lap = mirrored(half.map(([x, y], i) => [x + 0.0014, i === 0 ? 0 : y] as Point2));
    b.add('skin_edge', extrudeShape(shapeFrom(lap, [inner]), 0.016 * k).translate(0, 0, F - 0.0085 * k), 'soundboard', { shade: 0.9 });
  }

  const face: SurfacePoint = (x, y) => [x, y, F];
  if (wood && !cluster) {
    // A wheel is drawn around the open sound hole.
    const R = (p.body === 'jar' ? 0.05 : 0.04) * k;
    const ringLine = (r: number) => surfaceRibbon(face, [...circle(0, holeY, r, 16), [r, holeY] as Point2], 0.0028 * k, 0.0006);
    b.add('sound_hole_wheel', combine([
      ringLine(holeR * 1.12), ringLine(R * 0.76), ringLine(R),
      ...Array.from({ length: 8 }, (_, i) => {
        const a = ((i + 0.5) / 8) * Math.PI * 2;
        return surfaceRibbon(face, [[Math.cos(a) * holeR * 1.2, holeY + Math.sin(a) * holeR * 1.2], [Math.cos(a) * R * 0.76, holeY + Math.sin(a) * R * 0.76]], 0.0026 * k, 0.0006);
      }),
    ]), 'accent');
  }
  if (p.ornament) {
    if (flatBase) {
      const cx = half[1]![0] - 0.032 * k, cy = 0.03 * k;
      b.add('trim', combine([1, -1].flatMap((s) => {
        const line = (path: readonly (readonly [number, number])[]) => surfaceRibbon(face, path.map(([x, y]) => [s * x, y] as const), 0.003 * k, 0.0006);
        return [
          line(spiral(cx + 0.006 * k, cy, 0.013 * k, 0.003 * k, -Math.PI / 2, 1.4, 12)),
          line(spiral(cx - 0.028 * k, cy - 0.006 * k, 0.009 * k, 0.003 * k, 0, 1.1, 8)),
          line(spiral(cx + 0.004 * k, cy + 0.034 * k, 0.009 * k, 0.003 * k, -Math.PI / 2, -1.1, 8)),
          line([[cx - 0.02 * k, cy - 0.016 * k], [cx + 0.006 * k, cy - 0.013 * k], [cx + 0.018 * k, cy], [cx + 0.012 * k, cy + 0.028 * k]]),
        ];
      })), 'accent');
    } else {
      const line = half.slice(0, -2).map(([x, y]) => [x * 0.9, BH * 0.45 + (y - BH * 0.45) * 0.92] as Point2);
      b.add('trim', surfaceRibbon(face, [...[...line].reverse().map(([x, y]) => [-x, y] as Point2), ...line], 0.0035 * k, 0.0006), 'accent');
    }
  }

  // Neck and dark fingerboard, open-fronted peg box with a peg through each side, head.
  const headShape = { flared: FLARED, swan: SWAN, scroll: SCROLL, horse: HORSE }[p.head];
  const pegTop = L - Math.max(...headShape.map(([, y]) => y)) - (p.head === 'flared' ? 0 : 0.003);
  const neckTop = pegTop - 0.074;
  const neckFront = F - ft;
  const neckBack = neckFront - 0.024;
  const zN = (neckFront + neckBack) / 2;
  const w0 = 0.046 * BH, w1 = 0.0125;
  b.add('neck', loft([
    { at: [0, BH - 0.012, zN], rx: w0, ry: 0.012 },
    { at: [0, neckTop + 0.001, zN], rx: w1, ry: 0.012 },
  ], { rect: true }), 'wood');
  const board = 0.0075; // stands a little proud of the face
  const boardFront = neckFront + board;
  b.add('fingerboard', loft([
    { at: [0, BH, neckFront + board / 2 - 0.0003], rx: w0, ry: board / 2 + 0.0003 },
    { at: [0, neckTop, neckFront + board / 2 - 0.0003], rx: w1, ry: board / 2 + 0.0003 },
  ], { rect: true }), 'accent', { shade: 0.9 });

  const boxH = pegTop - neckTop;
  const cheek = 0.0155, slot = 0.0085;
  const rect = (x: number, y0: number, y1: number): Point2[] => [[-x, y0], [x, y0], [x, y1], [-x, y1]];
  const boxFront = boardFront, boxBack = neckBack;
  const boxDepth = boxFront - boxBack;
  b.add('peg_box', combine([
    extrudeShape(shapeFrom(rect(cheek, 0, boxH), [rect(slot, 0.0015, boxH - 0.008)]), boxDepth).translate(0, neckTop, (boxFront + boxBack) / 2),
    box([slot * 2 + 0.002, boxH - 0.011, 0.005], [0, neckTop + boxH / 2 - 0.0015, boxBack + 0.003]),
  ]), 'wood', { shade: 0.93 });
  const pegZ = (boxFront + boxBack) / 2;
  const pegY = { l: neckTop + 0.022, r: neckTop + 0.05 };
  for (const [side, s] of [[-1, 'l'], [1, 'r']] as const) {
    const peg = lathe([[0, -0.0185], [0.004, -0.0185], [0.0048, 0.024], [0.0085, 0.026], [0.0075, 0.032], [0.007, 0.045], [0.0115, 0.074], [0.009, 0.079], [0, 0.08]], 7);
    peg.rotateZ((-side * Math.PI) / 2).translate(0, pegY[s], pegZ);
    b.add(`peg_${s}`, peg, 'wood', { shade: 0.75 });
  }
  const head = p.head === 'flared' ? extrudeFront(headShape, 0.016, { bevel: 0.002 }) : extrudeSide(headShape, p.head === 'swan' ? 0.02 : 0.026, { bevel: 0.003 });
  head.translate(0, pegTop - (p.head === 'flared' ? 0.002 : 0), pegZ);
  b.add('head', head, 'wood', { shade: 1.08 });

  // Two-footed bridge low on the face, string holder on the bottom edge, nut at the top of the neck.
  const bridgeY = BH * 0.23;
  const bridgeH = 0.015;
  const bridge = extrudeFront([[-0.024, 0], [-0.013, 0], [-0.009, 0.005], [0.009, 0.005], [0.013, 0], [0.024, 0], [0.018, bridgeH], [-0.018, bridgeH]], 0.006);
  bridge.rotateX(Math.PI / 2).translate(0, bridgeY, F - 0.0004);
  if (cluster) b.add('bridge', bridge, 'bone');
  else b.add('bridge', bridge, 'accent', { shade: 0.8 });
  b.add('tailpiece', box([0.03, 0.012, 0.009], [0, 0.0062, F + 0.0035]), 'accent', { shade: 0.8 });
  const nutH = 0.004;
  b.add('nut', box([w1 * 2, 0.005, nutH + 0.001], [0, neckTop - 0.002, boardFront + nutH / 2 - 0.0005]), 'soundboard', { shade: 1.1 });

  for (const [side, r] of [[-1, 0.0011], [1, 0.0009]] as const) {
    const name = side < 0 ? 'string_low' : 'string_high';
    const run: Vector3Tuple[] = [
      [side * 0.007, 0.009, F + 0.0078],
      [side * 0.0095, bridgeY, F - 0.0004 + bridgeH + r * 0.6],
      [side * 0.0055, neckTop - 0.002, boardFront + nutH + r * 0.6],
      [side * 0.0045, side < 0 ? pegY.l : pegY.r, pegZ + 0.0045],
    ];
    const [tail, over, mid, peg] = run as [Vector3Tuple, Vector3Tuple, Vector3Tuple, Vector3Tuple];
    const add = (part: string, g: BufferGeometry) => b.add(part, g, 'strings');
    add(`${name}_lower`, rod(tail, over, r, 3));
    add(name, rod(over, mid, r, 3));
    add(`${name}_peg`, rod(mid, peg, r, 3));
  }

  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses: 2, stringsPerCourse: 1, totalStrings: 2 },
  });
}

export default createAsset;
