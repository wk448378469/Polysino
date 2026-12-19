/**
 * Tibetan six-string lute (扎木聂 / 扎念琴): a small waisted body, a long
 * fretless neck and a head that curves back in a half arc with six side pegs.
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
  lerp,
  loft,
  resolveParams,
  rod,
  shapeFrom,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tibetan-lute',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['tibetan'],
  name: { zh: '扎木聂（扎念琴）', en: 'Tibetan six-string lute' },
  nativeName: 'སྒྲ་སྙན',
  summary: {
    zh: '藏族的弹拨琴，又叫六弦琴。音箱像半个葫芦，上小下大，蒙羊皮；琴杆细长无品，琴头向后弯成半弧，六个弦轴分列两侧，顶端常雕龙头。六根弦两根一组，共三组。弹唱、跳舞时常把琴挎在肩上，边弹边跳。',
    en: 'The plucked lute of the Tibetans. The body is shaped like half a gourd, small above and large below, and faced with skin; the long neck has no frets, and the head curves back in a half arc with three pegs on each side, often ending in a carved dragon. Its six strings run in three pairs. Players sling it from the shoulder and dance as they play.',
  },
  tags: ['instrument', 'plucked', 'lute', 'string', 'dance', 'ich'],
  dimensions: [0.18, 1.08, 0.2],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 1.08,
    min: 1,
    max: 1.3,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '全长', en: 'Overall length' },
    describe: { zh: '从琴箱底到琴头顶，传统琴约 108 厘米。', en: 'From the bottom of the body to the top of the head; about 108 cm for the traditional form.' },
  },
  soundbox: {
    type: 'range',
    default: 0.29,
    min: 0.26,
    max: 0.48,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '音箱长', en: 'Body length' },
    describe: { zh: '传统琴约 29 厘米；改良的低音琴约 48 厘米。', en: 'About 29 cm on the traditional lute and 48 cm on the modern bass.' },
  },
  skin: {
    type: 'choice',
    default: 'goat',
    options: ['goat', 'python'],
    optionLabels: {
      goat: { zh: '羊皮', en: 'Goatskin' },
      python: { zh: '蟒皮（改良琴）', en: 'Python (modern)' },
    },
    affects: 'geometry',
    label: { zh: '蒙皮', en: 'Skin' },
    describe: { zh: '传统蒙山羊皮或獐子皮；20 世纪 60 年代起的改良琴蒙蟒皮，这里只做出花纹。', en: 'Goat or deer skin by tradition; modern lutes since the 1960s use python, of which only the pattern is shown here.' },
  },
  head: {
    type: 'choice',
    default: 'dragon',
    options: ['dragon', 'plain'],
    optionLabels: {
      dragon: { zh: '龙头', en: 'Dragon' },
      plain: { zh: '无饰', en: 'Plain' },
    },
    affects: 'geometry',
    label: { zh: '琴头', en: 'Head' },
    describe: { zh: '弯弧顶端雕成龙头，或不加装饰。', en: 'The end of the arc is carved as a dragon head or left plain.' },
  },
  ornament: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '彩绘饰边', en: 'Painted trim' },
    describe: { zh: '音箱上部的花形音孔边和皮面四周的饰边。', en: 'The rosette around the sound hole and the trim around the skin.' },
  },
  woodColor: {
    type: 'color',
    default: '#7c3f26',
    label: { zh: '木色', en: 'Wood' },
    describe: { zh: '红木、核桃木或檀香木的琴身。', en: 'Body of rosewood, walnut or sandalwood.' },
  },
  skinColor: {
    type: 'color',
    default: '#dccba4',
    label: { zh: '皮面', en: 'Skin' },
    describe: { zh: '蒙皮的颜色。', en: 'Color of the skin.' },
  },
  accentColor: {
    type: 'color',
    default: '#2f7a68',
    label: { zh: '装饰', en: 'Accent' },
    describe: { zh: '饰边和龙鬃的颜色。', en: 'Color of the trim and the dragon mane.' },
  },
  stringColor: {
    type: 'color',
    default: '#efe6cf',
    label: { zh: '琴弦与骨饰', en: 'Strings and bone' },
    describe: { zh: '琴弦、琴马和弦轴头。', en: 'Strings, bridge and peg tips.' },
  },
});

export type TibetanLuteParams = ParamValues<typeof params>;

export const presets = {
  traditional: {},
  plain: { head: 'plain', ornament: false, woodColor: '#5a3424' },
  painted: { woodColor: '#9c3524', accentColor: '#d0a23c' },
  bass: { length: 1.26, soundbox: 0.48, skin: 'python', woodColor: '#6a3020', skinColor: '#b9ab86' },
} satisfies Record<string, Partial<TibetanLuteParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  traditional: { zh: '传统', en: 'Traditional' },
  plain: { zh: '素面', en: 'Plain' },
  painted: { zh: '彩漆', en: 'Painted' },
  bass: { zh: '改良低音', en: 'Modern bass' },
};

/** Right half of the body outline as fractions of the body length, bottom to top. */
const HALF: Point2[] = [
  [0, 0], [0.13, 0.025], [0.23, 0.1], [0.285, 0.21], [0.285, 0.33], [0.235, 0.44],
  [0.15, 0.515], [0.145, 0.555], [0.215, 0.63], [0.205, 0.7], [0.12, 0.82], [0.065, 1],
];

const DRAGON: Point2[] = [
  [-0.014, 0], [0.014, 0], [0.03, 0.006], [0.062, 0.004], [0.066, 0.012], [0.036, 0.018],
  [0.034, 0.022], [0.07, 0.028], [0.074, 0.042], [0.06, 0.044], [0.042, 0.042], [0.026, 0.056],
  [0.008, 0.054], [-0.014, 0.036],
];

export function createAsset(input: Partial<TibetanLuteParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('skin', p.skinColor)
    .zone('accent', p.accentColor)
    .zone('strings', p.stringColor)
    .zone('shadow', '#1c130d');

  const S = p.soundbox;
  const bev = 0.007;
  const pts: Point2[] = [...HALF, ...HALF.slice(1).reverse().map(([x, y]) => [-x, y] as Point2)].map(([x, y]) => [x * S, y * S + bev]);
  const D = S * 0.27;
  const front = D / 2;
  const body = extrudeFront(pts, D, { bevel: bev });
  b.add('body', body, 'wood');

  // Skin over the lower chamber, below the waist.
  const cy = bev + 0.26 * S;
  const oval = (k: number, n = 18): Point2[] =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return [Math.cos(a) * 0.262 * S * k, cy + Math.sin(a) * 0.222 * S * k] as Point2;
    });
  const skin = extrudeFront(oval(1), 0.004);
  skin.translate(0, 0, front + 0.001);
  b.add('skin', skin, 'skin');
  const zs = front + 0.003;
  if (p.skin === 'python') {
    const scales: BufferGeometry[] = [];
    const [w, h] = [0.05 * S, 0.034 * S];
    for (let r = -3; r <= 3; r++) {
      for (let c = -3; c <= 3; c++) {
        const x = (c + (r % 2 ? 0.5 : 0)) * 0.115 * S;
        const y = r * 0.058 * S;
        if ((x / (0.235 * S)) ** 2 + (y / (0.195 * S)) ** 2 > 0.8) continue;
        const g = lathe([[1, 0], [0, 0.0012]], 4);
        g.rotateX(Math.PI / 2);
        g.scale(w, h, 1);
        g.translate(x, cy + y, zs + 0.0002);
        scales.push(g);
      }
    }
    b.add('python_scales', combine(scales), 'skin', { shade: 0.5 });
  }
  if (p.ornament) {
    const trim = extrudeShape(shapeFrom(oval(1.05), [oval(0.95).reverse()]), 0.003);
    trim.translate(0, 0, front + 0.0025);
    b.add('skin_trim', trim, 'accent');
  }
  // Rosette-shaped sound hole in the wooden upper chamber.
  const hy = bev + 0.66 * S;
  const dot = (x: number, y: number, r: number, z: number) => {
    const g = lathe([[r, 0], [0, 0.0006]], 8);
    g.rotateX(Math.PI / 2);
    g.translate(x, y, z);
    return g;
  };
  if (p.ornament) {
    b.add('rosette', combine(Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      return dot(Math.cos(a) * 0.06 * S, hy + Math.sin(a) * 0.06 * S, 0.034 * S, front + 0.0008);
    })), 'accent');
  }
  b.add('sound_hole', dot(0, hy, 0.045 * S, front + 0.0016), 'shadow');

  // Neck: from the top of the body to the nut, its face level with the body's.
  const dragon = p.head === 'dragon';
  const arcR = 0.062;
  const headH = dragon ? 0.056 : 0.02;
  const nutY = p.length - headH - arcR * 2;
  const nz = front - 0.013;
  const w0 = 0.065 * S + 0.004;
  b.add('neck', loft([
    { at: [0, bev + S * 0.9, nz], rx: w0, ry: 0.0145 },
    { at: [0, bev + S * 1.08, nz], rx: 0.0185, ry: 0.0145 },
    { at: [0, nutY, nz], rx: 0.0145, ry: 0.0125 },
  ], { side: [1, 0, 0], rect: true }), 'wood', { shade: 1.06 });

  // Head: a half arc bowing backward, returning above the neck.
  const arc = (t: number): Vector3Tuple => {
    const a = lerp(-Math.PI / 2, Math.PI / 2, t);
    return [0, nutY + arcR + Math.sin(a) * arcR, nz - Math.cos(a) * arcR * 0.95];
  };
  b.add('head_arc', loft(Array.from({ length: 8 }, (_, i) => ({ at: arc(i / 7), rx: lerp(0.0145, 0.0125, i / 7), ry: 0.0115 })), { side: [1, 0, 0], rect: true }), 'wood');
  const tip = arc(1);
  if (dragon) {
    const g = extrudeSide(DRAGON, 0.022, { bevel: 0.002 });
    g.translate(0, tip[1] - 0.006, tip[2]);
    b.add('dragon_head', g, 'wood', { shade: 1.12 });
    b.add('dragon_horns', combine([-1, 1].map((s) => rod([s * 0.007, tip[1] + 0.042, tip[2] + 0.006], [s * 0.015, tip[1] + 0.05, tip[2] - 0.032], 0.0035, 4, 0.0012))), 'strings');
    b.add('dragon_mane', combine([0, 1, 2].map((i) => {
      const y = tip[1] + 0.034 - i * 0.013;
      const z = tip[2] - 0.006 - i * 0.004;
      return rod([0, y, z], [0, y + 0.004, z - 0.026], 0.006, 4, 0.001);
    })), 'accent');
    b.add('dragon_eyes', combine([-1, 1].map((s) => box([0.004, 0.006, 0.007], [s * 0.0115, tip[1] + 0.036, tip[2] + 0.026]))), 'shadow');
  } else {
    const g = extrudeSide([[-0.014, 0], [0.016, 0], [0.024, 0.01], [0.016, 0.02], [-0.008, 0.02]], 0.026);
    g.translate(0, tip[1], tip[2]);
    b.add('head_tip', g, 'wood', { shade: 1.08 });
  }

  // Three pegs a side, set along the arc.
  const pegs: BufferGeometry[] = [];
  const tips: BufferGeometry[] = [];
  const pegT = Array.from({ length: 6 }, (_, i) => 0.2 + i * 0.115);
  pegT.forEach((t, i) => {
    const s = i % 2 ? 1 : -1;
    const [, y, z] = arc(t);
    pegs.push(rod([s * 0.011, y, z], [s * 0.058, y, z], 0.0042, 5, 0.0075));
    tips.push(rod([s * 0.058, y, z], [s * 0.064, y, z], 0.006, 5, 0.003));
  });
  b.add('pegs', combine(pegs), 'wood', { shade: 0.75 });
  b.add('peg_tips', combine(tips), 'strings');

  // Bridge on the skin, tailpiece at the foot, nut, and three pairs of strings.
  const by = cy - 0.07 * S;
  b.add('bridge', box([0.062, 0.007, 0.013], [0, by, zs + 0.0065]), 'strings', { shade: 0.85 });
  b.add('tailpiece', box([0.044, 0.014, 0.01], [0, bev + 0.032 * S + 0.006, front + 0.008]), 'wood', { shade: 0.75 });
  const fz = nz + 0.0125;
  b.add('nut', box([0.029, 0.006, 0.007], [0, nutY, fz + 0.002]), 'strings');
  const strings: BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const k = Math.floor(i / 2) - 1 + (i % 2 ? 0.13 : -0.13);
    const r = lerp(0.0011, 0.0007, i / 5);
    const tail: Vector3Tuple = [k * 0.014, bev + 0.032 * S + 0.01, front + 0.013];
    const top: Vector3Tuple = [k * 0.022, by, zs + 0.0135];
    const nut: Vector3Tuple = [k * 0.0095, nutY, fz + 0.006];
    const [, py, pz] = arc(pegT[i]!);
    const pegSide = i % 2 ? 1 : -1;
    strings.push(rod(tail, top, r, 3), rod(top, nut, r, 3), rod(nut, [pegSide * 0.061, py, pz], r, 3));
  }
  b.add('strings', combine(strings), 'strings');

  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses: 3, stringsPerCourse: 2, totalStrings: 6 },
  });
}

export default createAsset;
