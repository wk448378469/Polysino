/**
 * Tovshuur (托布秀尔), the two-string plucked lute of the Oirat (Western
 * Mongols), used to accompany songs, dances and epics such as Jangar.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center (the instrument stands on its body),
 * the face points +Z.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  defineParams,
  extrudeFront,
  extrudeShape,
  extrudeSide,
  lathe,
  resolveParams,
  rod,
  shapeFrom,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tovshuur',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['mongol'],
  name: { zh: '托布秀尔', en: 'Tovshuur' },
  nativeName: 'ᠲᠣᠪᠰᠢᠭᠤᠷ',
  summary: {
    zh: '卫拉特蒙古（西部蒙古）的两弦弹拨乐器，小琴箱、长琴杆、无品，用来为民歌、舞蹈和史诗《江格尔》伴奏。',
    en: 'Two-string plucked lute of the Oirat (Western Mongols), with a small body and a long fretless neck, accompanying songs, dances and the Jangar epic.',
  },
  tags: ['instrument', 'plucked', 'lute', 'string', 'oirat', 'epic'],
  dimensions: [0.22, 0.92, 0.11],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 0.92,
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
    default: 'oval',
    options: ['oval', 'pear', 'trapezoid'],
    optionLabels: {
      oval: { zh: '椭圆', en: 'Oval' },
      pear: { zh: '梨形', en: 'Pear' },
      trapezoid: { zh: '梯形', en: 'Trapezoid' },
    },
    affects: 'geometry',
    label: { zh: '琴箱形状', en: 'Body shape' },
    describe: {
      zh: '托布秀尔的琴箱形状各地、各制作者不同，常见椭圆、梨形和梯形。',
      en: 'Body shapes vary by region and maker; oval, pear and trapezoid are common.',
    },
  },
  head: {
    type: 'choice',
    default: 'swan',
    options: ['swan', 'scroll', 'horse'],
    optionLabels: {
      swan: { zh: '天鹅头', en: 'Swan head' },
      scroll: { zh: '卷头', en: 'Scroll' },
      horse: { zh: '马头', en: 'Horse head' },
    },
    affects: 'geometry',
    label: { zh: '琴头', en: 'Head' },
    describe: {
      zh: '卫拉特传统中最有代表性的是天鹅头，也有北山羊头、马头和简单卷头。',
      en: 'The swan head is the most characteristic in Oirat tradition; ibex heads, horse heads and plain scrolls also occur.',
    },
  },
  soundboard: {
    type: 'choice',
    default: 'skin',
    options: ['skin', 'wood'],
    optionLabels: {
      skin: { zh: '蒙皮', en: 'Skin' },
      wood: { zh: '木面板', en: 'Wood' },
    },
    affects: 'geometry',
    label: { zh: '面板', en: 'Soundboard' },
    describe: {
      zh: '传统琴箱蒙羊皮等兽皮；也有木面板、开音孔的。',
      en: 'Traditionally covered with goat or other hide; some have a wooden face with a sound hole.',
    },
  },
  ornament: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '镶边', en: 'Trim' },
    describe: { zh: '面板四周的彩色镶边。', en: 'A colored trim around the face.' },
  },
  woodColor: {
    type: 'color',
    default: '#8a5530',
    label: { zh: '木色', en: 'Wood' },
    describe: { zh: '琴箱、琴杆和琴头的颜色。', en: 'Color of the body, neck and head.' },
  },
  soundboardColor: {
    type: 'color',
    default: '#d8c6a0',
    label: { zh: '面板颜色', en: 'Soundboard' },
    describe: { zh: '蒙皮或木面板的颜色。', en: 'Color of the skin or wooden face.' },
  },
  accentColor: {
    type: 'color',
    default: '#b8402c',
    label: { zh: '装饰颜色', en: 'Accent' },
    describe: { zh: '镶边和琴马的颜色。', en: 'Color of the trim and bridge.' },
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
  darkWood: { woodColor: '#4a2c1a', soundboardColor: '#cdb78f', accentColor: '#c9a227' },
  painted: { woodColor: '#9a3a26', accentColor: '#2f5fa8', soundboardColor: '#e2d3b0' },
} satisfies Record<string, Partial<TovshuurParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  darkWood: { zh: '深色木', en: 'Dark wood' },
  painted: { zh: '彩漆', en: 'Painted' },
};

const BODY_H = 0.3;
const BODY_W = 0.2;

function outline(shape: TovshuurParams['body']): Point2[] {
  if (shape === 'trapezoid') {
    return [[-0.1, 0.015], [-0.085, 0], [0.085, 0], [0.1, 0.015], [0.072, 0.29], [0.06, 0.3], [-0.06, 0.3], [-0.072, 0.29]];
  }
  const n = 16;
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2; // start at the bottom
    const y = BODY_H / 2 + (BODY_H / 2) * Math.sin(a);
    const narrow = shape === 'pear' ? 1 - 0.38 * (y / BODY_H) : 1;
    return [(BODY_W / 2) * Math.cos(a) * narrow, y] as Point2;
  });
}

const inset = (pts: Point2[], k: number): Point2[] => pts.map(([x, y]) => [x * k, BODY_H / 2 + (y - BODY_H / 2) * k]);

const SCROLL: Point2[] = [
  [-0.015, 0], [0.015, 0], [0.019, 0.028], [0.03, 0.048], [0.026, 0.064], [0.011, 0.072],
  [-0.006, 0.066], [-0.011, 0.05], [0.003, 0.043], [0.005, 0.032], [-0.013, 0.022],
];
const SWAN: Point2[] = [
  [-0.015, 0], [0.013, 0], [0.012, 0.03], [0.002, 0.055], [-0.004, 0.075], [0.0, 0.092],
  [0.012, 0.098], [0.05, 0.101], [0.02, 0.11], [0.008, 0.118], [-0.008, 0.112],
  [-0.016, 0.095], [-0.02, 0.07], [-0.012, 0.045], [-0.015, 0.02],
];
const HORSE: Point2[] = [
  [-0.016, 0], [0.013, 0], [0.026, 0.032], [0.064, 0.045], [0.062, 0.062], [0.023, 0.081],
  [0.02, 0.098], [0.008, 0.083], [-0.02, 0.065], [-0.02, 0.013],
];

export function createAsset(input: Partial<TovshuurParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('soundboard', p.soundboardColor)
    .zone('accent', p.accentColor)
    .zone('strings', p.stringColor)
    .zone('shadow', '#1c130d');

  const L = p.length;
  const bevel = 0.006;
  const y0 = bevel; // keep the bevelled body above the ground
  const depth = 0.085;
  const front = depth / 2 - 0.004;
  const pts = outline(p.body);

  const bodyG = extrudeFront(pts, depth - 0.008, { bevel });
  bodyG.translate(0, y0, -0.004);
  b.add('body', bodyG, 'wood');
  const face = extrudeFront(inset(pts, 0.96), 0.004);
  face.translate(0, y0, front);
  b.add('soundboard', face, 'soundboard');
  if (p.soundboard === 'wood') {
    const hole = lathe([[0.022, 0], [0.001, 0.001]], 10);
    hole.rotateX(Math.PI / 2);
    hole.translate(0, y0 + BODY_H * 0.68, front + 0.0025);
    b.add('sound_hole', hole, 'shadow');
  }
  if (p.ornament) {
    const trim = extrudeShape(shapeFrom(inset(pts, 0.95), [inset(pts, 0.88)]), 0.002);
    trim.translate(0, y0, front + 0.003);
    b.add('trim', trim, 'accent');
  }

  // Neck, peg box, side pegs, head
  const pegTop = L - (p.head === 'swan' ? 0.12 : 0.075);
  const neckTop = pegTop - 0.075;
  // The fretless neck meets the hide or wooden face at the same playing
  // plane, so the two strings stay seated through the body-to-neck joint.
  const neckZ = 0.03;
  const neck = extrudeFront(
    [[-0.016, 0], [0.016, 0], [0.013, neckTop - (y0 + BODY_H - 0.04)], [-0.013, neckTop - (y0 + BODY_H - 0.04)]],
    0.024,
  );
  neck.translate(0, y0 + BODY_H - 0.04, neckZ);
  b.add('neck', neck, 'wood');
  b.add('peg_box', box([0.034, pegTop - neckTop, 0.03], [0, (neckTop + pegTop) / 2, neckZ]), 'wood', { shade: 0.9 });
  for (const [side, y] of [[-1, neckTop + 0.022], [1, neckTop + 0.052]] as const) {
    const s = side < 0 ? 'l' : 'r';
    b.add(`peg_${s}`, rod([side * 0.016, y, neckZ], [side * 0.058, y, neckZ], 0.005, 5, 0.007), 'wood', { shade: 0.8 });
    b.add(`peg_grip_${s}`, box([0.018, 0.024, 0.008], [side * 0.066, y, neckZ]), 'wood', { shade: 0.8 });
  }
  const headShape = { swan: SWAN, scroll: SCROLL, horse: HORSE }[p.head];
  const head = extrudeSide(headShape, p.head === 'swan' ? 0.02 : 0.026, { bevel: 0.003 });
  head.translate(0, pegTop, neckZ);
  b.add('head', head, 'wood', { shade: 1.08 });
  if (p.ornament) b.add('head_collar', box([0.038, 0.008, 0.034], [0, pegTop, neckZ]), 'accent');

  // Bridge low on the face, tailpiece at the bottom, nut at the top of the neck
  const bridgeY = y0 + BODY_H * 0.24;
  const bridge = extrudeFront([[-0.03, 0], [0.03, 0], [0.02, 0.016], [-0.02, 0.016]], 0.006);
  bridge.rotateX(Math.PI / 2);
  bridge.translate(0, bridgeY, front + 0.002);
  b.add('bridge', bridge, 'accent', { shade: 0.9 });
  b.add('tailpiece', box([0.036, 0.012, 0.008], [0, y0 + 0.018, front + 0.006]), 'wood', { shade: 0.7 });
  const nutY = neckTop - 0.004;
  const nutZ = neckZ + 0.012 + 0.004;
  b.add('nut', box([0.026, 0.006, 0.008], [0, nutY, nutZ]), 'wood', { shade: 0.7 });

  for (const [side, r] of [[-1, 0.0016], [1, 0.0013]] as const) {
    const name = side < 0 ? 'string_low' : 'string_high';
    const tail: Vector3Tuple = [side * 0.008, y0 + 0.018, front + 0.011];
    const top: Vector3Tuple = [side * 0.01, bridgeY, front + 0.02];
    const nut: Vector3Tuple = [side * 0.005, nutY, nutZ + 0.004];
    const pegY = side < 0 ? neckTop + 0.022 : neckTop + 0.052;
    const peg: Vector3Tuple = [side * 0.016, pegY, neckZ];
    b.add(`${name}_lower`, rod(tail, top, r, 3), 'strings');
    b.add(name, rod(top, nut, r, 3), 'strings');
    b.add(`${name}_peg`, rod(nut, peg, r, 3), 'strings');
  }

  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses: 2, stringsPerCourse: 1, totalStrings: 2 },
  });
}

export default createAsset;
