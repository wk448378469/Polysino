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
  defineParams,
  extrudeFront,
  extrudeShape,
  extrudeSide,
  lathe,
  lerp,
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
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['mongol'],
  name: { zh: '马头琴', en: 'Morin khuur (horse-head fiddle)' },
  nativeName: 'ᠮᠣᠷᠢᠨ ᠬᠤᠭᠤᠷ',
  summary: {
    zh: '蒙古族两弦拉弦乐器，梯形琴箱，琴头雕成马头。',
    en: 'Two-string bowed instrument of the Mongols with a trapezoidal soundbox and a carved horse head.',
  },
  tags: ['instrument', 'bowed', 'string', 'horse', 'steppe', 'music', 'unesco-ich'],
  dimensions: [0.27, 1.15, 0.13],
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
      zh: '写实雕刻带耳、鬃和眼睛；简约几何只保留马头轮廓。',
      en: 'Carved has ears, mane notch and eyes; abstract keeps only the head silhouette.',
    },
  },
  soundboard: {
    type: 'choice',
    default: 'wood',
    options: ['wood', 'skin'],
    optionLabels: {
      wood: { zh: '木面板', en: 'Wooden face' },
      skin: { zh: '蒙皮', en: 'Skin face' },
    },
    affects: 'geometry',
    label: { zh: '面板', en: 'Soundboard' },
    describe: {
      zh: '传统琴箱蒙皮；现代改良琴多用木面板并开音孔。',
      en: 'Older instruments use a stretched skin; modern reformed ones use a wooden face with sound holes.',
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
  ebony: { zh: '乌木', en: 'Ebony' },
  skinFace: { zh: '皮面', en: 'Skin face' },
  blueSky: { zh: '天蓝', en: 'Sky blue' },
  withBow: { zh: '带琴弓', en: 'With bow' },
};

/** Side profile of the head as (forward, up), base centered on the neck. */
const HEAD_CARVED: readonly Point2[] = [
  [-0.025, 0], [0.02, 0], [0.03, 0.04], [0.055, 0.06], [0.095, 0.064], [0.106, 0.075],
  [0.1, 0.09], [0.06, 0.11], [0.036, 0.124], [0.031, 0.13], [0.03, 0.155], [0.016, 0.131],
  [0, 0.126], [-0.024, 0.106], [-0.029, 0.082], [-0.036, 0.05], [-0.028, 0.02],
];
const HEAD_ABSTRACT: readonly Point2[] = [
  [-0.025, 0], [0.02, 0], [0.04, 0.05], [0.1, 0.07], [0.096, 0.095], [0.035, 0.125],
  [0.03, 0.15], [0.012, 0.128], [-0.03, 0.1], [-0.03, 0.02],
];

const trapezoid = (bottom: number, top: number, h: number, inset = 0): Point2[] => [
  [-bottom / 2 + inset, inset],
  [bottom / 2 - inset, inset],
  [top / 2 - inset, h - inset],
  [-top / 2 + inset, h - inset],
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
  const boxH = 0.34;
  const wBottom = 0.26;
  const wTop = wBottom * p.taper;
  const depth = 0.09;
  const boxTop = footH + boxH;
  const front = depth / 2 - 0.002; // soundboard surface
  const neckZ = 0.005;
  const neckTop = 0.9;
  const pegTop = neckTop + 0.08;

  // End pin
  b.add('end_pin', lathe([[0, 0], [0.012, 0], [0.018, footH], [0, footH]], 6), 'wood', { shade: 0.8 });

  // Soundbox: body shell + face
  const body = extrudeFront(trapezoid(wBottom, wTop, boxH), depth - 0.008, { bevel: 0.006 });
  body.translate(0, footH, -0.004);
  b.add('soundbox', body, 'wood');

  const faceT = 0.006;
  const face = extrudeFront(trapezoid(wBottom, wTop, boxH, 0.003), faceT);
  face.translate(0, footH, front - faceT / 2);
  b.add('soundboard', face, 'soundboard');

  const bridgeY = footH + boxH * 0.42;
  if (p.soundboard === 'wood') {
    // Two slanted sound holes beside the bridge
    for (const side of [-1, 1] as const) {
      const x = side * lerp(wBottom, wTop, 0.55) * 0.3;
      const hole = extrudeFront(
        ([[-0.006, 0], [0.004, 0], [0.006, 0.09], [-0.004, 0.09]] as Point2[]).map(([hx, hy]) => [x + side * hx, hy] as Point2),
        0.002,
      );
      hole.translate(0, bridgeY + 0.02, front + 0.0005);
      b.add(side < 0 ? 'sound_hole_l' : 'sound_hole_r', hole, 'shadow');
    }
  } else {
    // Skin face: a lacing rim around the edge
    const rim = extrudeFront(trapezoid(wBottom + 0.004, wTop + 0.004, 0.012), 0.004);
    rim.translate(0, footH + boxH - 0.012, front);
    b.add('skin_rim', rim, 'wood', { shade: 0.85 });
  }

  if (p.ornament) {
    const shape = shapeFrom(trapezoid(wBottom, wTop, boxH, 0.006), [trapezoid(wBottom, wTop, boxH, 0.016)]);
    const trim = extrudeShape(shape, 0.002);
    trim.translate(0, footH, front + 0.001);
    b.add('soundboard_trim', trim, 'accent');
  }

  // Neck, slightly tapered, sunk into the soundbox
  const neck = extrudeFront(trapezoid(0.036, 0.03, neckTop - boxTop + 0.02), 0.03);
  neck.translate(0, boxTop - 0.02, neckZ);
  b.add('neck', neck, 'wood');

  // Peg box and two side pegs
  b.add('peg_box', box([0.042, pegTop - neckTop, 0.036], [0, (neckTop + pegTop) / 2, neckZ]), 'wood', {
    shade: 0.9,
  });
  for (const [side, y] of [[-1, neckTop + 0.025], [1, neckTop + 0.056]] as const) {
    const shaftEnd: Vector3Tuple = [side * 0.07, y, neckZ];
    b.add(side < 0 ? 'peg_l' : 'peg_r', rod([side * 0.02, y, neckZ], shaftEnd, 0.006, 5, 0.008), 'wood', {
      shade: 0.85,
    });
    b.add(side < 0 ? 'peg_grip_l' : 'peg_grip_r', box([0.022, 0.03, 0.01], [side * 0.08, y, neckZ]), 'wood', {
      shade: 0.85,
    });
  }

  // Horse head
  const head = extrudeSide(p.headStyle === 'carved' ? HEAD_CARVED : HEAD_ABSTRACT, 0.034, { bevel: 0.004 });
  head.translate(0, pegTop, neckZ);
  b.add('horse_head', head, 'head');
  if (p.headStyle === 'carved') {
    for (const side of [-1, 1] as const) {
      b.add(
        side < 0 ? 'eye_l' : 'eye_r',
        box([0.003, 0.008, 0.012], [side * 0.0175, pegTop + 0.1, neckZ + 0.05]),
        'shadow',
      );
    }
  }
  if (p.ornament) {
    b.add('head_collar', box([0.05, 0.012, 0.044], [0, pegTop, neckZ]), 'accent');
  }

  // Bridge (stands on the face, plane perpendicular to the strings)
  const bridgeH = 0.035;
  const bridge = extrudeFront([[-0.035, 0], [0.035, 0], [0.022, bridgeH], [-0.022, bridgeH]], 0.008);
  bridge.rotateX(Math.PI / 2);
  bridge.translate(0, bridgeY, front);
  b.add('bridge', bridge, 'accent', { shade: 0.9 });

  // Tailpiece at the bottom edge, nut at the top of the neck
  b.add('tailpiece', box([0.05, 0.014, 0.01], [0, footH + 0.012, front + 0.004]), 'wood', { shade: 0.7 });
  const nutY = neckTop - 0.005;
  const nutZ = neckZ + 0.015 + 0.006;
  b.add('nut', box([0.032, 0.008, 0.012], [0, nutY, nutZ]), 'wood', { shade: 0.7 });

  // Two horsehair strings: thick (outer, left) and thin (inner, right)
  for (const [side, r] of [[-1, 0.0022], [1, 0.0016]] as const) {
    const tail: Vector3Tuple = [side * 0.012, footH + 0.012, front + 0.01];
    const top: Vector3Tuple = [side * 0.014, bridgeY, front + bridgeH];
    const nut: Vector3Tuple = [side * 0.006, nutY, nutZ + 0.006];
    const pegY = side < 0 ? neckTop + 0.025 : neckTop + 0.056;
    const peg: Vector3Tuple = [side * 0.02, pegY, neckZ];
    const name = side < 0 ? 'string_thick' : 'string_thin';
    b.add(`${name}_lower`, rod(tail, top, r, 3), 'strings');
    b.add(name, rod(top, nut, r, 3), 'strings');
    b.add(`${name}_peg`, rod(nut, peg, r, 3), 'strings');
  }

  if (p.bow) {
    // Bow lying on the ground in front: arched stick, straight hair, frog
    const n = 5;
    const half = 0.36;
    const pts: Vector3Tuple[] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push([lerp(-half, half, t), 0.008, 0.24 + 0.06 * Math.sin(Math.PI * t)]);
    }
    pts.slice(0, -1).forEach((a, i) => b.add(`bow_stick_${i}`, rod(a, pts[i + 1]!, 0.006, 4), 'wood'));
    b.add('bow_hair', box([2 * half, 0.003, 0.008], [0, 0.004, 0.236]), 'strings');
    b.add('bow_frog', box([0.04, 0.018, 0.03], [-half + 0.04, 0.009, 0.25]), 'wood', { shade: 0.7 });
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
