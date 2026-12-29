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
  id: 'tibetan-lute',
  version: '0.3.0',
  category: 'instruments',
  ethnicGroups: ['tibetan'],
  name: { zh: '扎木聂（扎念琴）', en: 'Tibetan six-string lute' },
  nativeName: 'སྒྲ་སྙན',
  summary: {
    zh: '藏族的弹拨琴，又叫六弦琴。音箱像半个葫芦，上小下大，下腔蒙羊皮；琴杆从音箱处渐渐收细，没有品。琴头向后弯再卷回来，六个弦轴分列两侧，末端常雕龙头。六根弦两根一组，共三组。弹唱、跳舞时常把琴挎在肩上，边弹边跳。',
    en: 'The plucked lute of the Tibetans. The body is shaped like half a gourd, small above and large below, and faced with skin; the long neck flares into the body and has no frets. The head bows back and curls forward again, with three pegs on each side, often ending in a carved dragon. Its six strings run in three pairs. Players sling it from the shoulder and dance as they play.',
  },
  tags: ['instrument', 'plucked', 'lute', 'string', 'dance', 'ich'],
  dimensions: [0.229, 1.078, 0.166],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 1.08,
    min: 0.86,
    max: 1.3,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '全长', en: 'Overall length' },
    describe: { zh: '从琴箱底到琴头顶，传统琴约 108 厘米，也有 86 厘米左右的短琴。', en: 'From the bottom of the body to the top of the head; about 108 cm for the traditional form, though some are as short as 86 cm.' },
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
    describe: { zh: '上腔的蓝色面板、云头音孔的描边、琴杆上的宝珠和花瓣，以及皮面四周的饰边。', en: 'The blue upper panel, the outlined cloud sound hole, the jewels and petals up the neck, and the trim around the skin.' },
  },
  strap: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '背带', en: 'Strap' },
    describe: { zh: '系在琴杆和音箱下侧的织带，边弹边跳时挎在肩上。', en: 'A woven band tied to the neck and the lower side of the body, worn over the shoulder for playing and dancing.' },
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
  panelColor: {
    type: 'color',
    default: '#2f4f8f',
    label: { zh: '上腔彩绘', en: 'Upper panel' },
    describe: { zh: '音箱上腔面板和琴杆彩绘里的蓝色。', en: 'The blue of the upper chamber and of the painting on the neck.' },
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
  plain: { head: 'plain', ornament: false, strap: false, woodColor: '#5a3424' },
  painted: { woodColor: '#9c3524', skinColor: '#48613f' },
  bass: { length: 1.26, soundbox: 0.48, skin: 'python', woodColor: '#6a3020', skinColor: '#b9ab86' },
} satisfies Record<string, Partial<TibetanLuteParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  traditional: { zh: '传统', en: 'Traditional' },
  plain: { zh: '素面', en: 'Plain' },
  painted: { zh: '彩绘绿面', en: 'Painted, green skin' },
  bass: { zh: '改良低音', en: 'Modern bass' },
};

/** Right half of the body outline as fractions of the body length: a round lower chamber, a waist, a short upper one. */
const HALF: Point2[] = [
  [0, 0], [0.13, 0.027], [0.24, 0.1], [0.31, 0.21], [0.335, 0.335], [0.31, 0.46],
  [0.245, 0.565], [0.18, 0.625], [0.206, 0.69], [0.222, 0.79], [0.205, 0.89], [0.16, 0.96], [0.15, 1],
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
    .zone('panel', p.panelColor)
    .zone('jewel', '#d9954f')
    .zone('strap', '#a83a34')
    .zone('shadow', '#1c130d');

  const S = p.soundbox;
  const bev = 0.007;
  const pts: Point2[] = [...HALF, ...HALF.slice(1).reverse().map(([x, y]) => [-x, y] as Point2)].map(([x, y]) => [x * S, y * S + bev]);
  const D = S * 0.27;
  const front = D / 2;
  const body = extrudeFront(pts, D, { bevel: bev });
  b.add('body', body, 'wood');

  // Skin over the lower chamber, below the waist, reaching almost to its edge.
  const cy = bev + 0.32 * S;
  const oval = (k: number, n = 18): Point2[] =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return [Math.cos(a) * 0.318 * S * k, cy + Math.sin(a) * 0.298 * S * k] as Point2;
    });
  const skin = extrudeFront(oval(1), 0.004);
  skin.translate(0, 0, front + 0.001);
  b.add('skin', skin, 'skin');
  const zs = front + 0.003;
  if (p.skin === 'python') {
    const scales: BufferGeometry[] = [];
    const [w, h] = [0.05 * S, 0.034 * S];
    for (let r = -4; r <= 4; r++) {
      for (let c = -3; c <= 3; c++) {
        const x = (c + (r % 2 ? 0.5 : 0)) * 0.115 * S;
        const y = r * 0.058 * S;
        if ((x / (0.25 * S)) ** 2 + (y / (0.24 * S)) ** 2 > 0.9) continue;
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
    const trim = extrudeShape(shapeFrom(oval(1.03), [oval(0.965).reverse()]), 0.003);
    trim.translate(0, 0, front + 0.0025);
    b.add('skin_trim', trim, 'accent');
  }
  // The wooden upper chamber, with its sound hole cut as a cloud: an arch curling into two scrolls.
  const hy = bev + 0.77 * S;
  const dot = (x: number, y: number, r: number, z: number) => {
    const g = lathe([[r, 0], [0, 0.0006]], 8);
    g.rotateX(Math.PI / 2);
    g.translate(x, y, z);
    return g;
  };
  if (p.ornament) {
    const half = HALF.slice(7, 12).map(([x, y]) => [x * 0.95, y] as Point2);
    const panel = [...half, ...half.slice().reverse().map(([x, y]) => [-x, y] as Point2)].map(([x, y]) => [x * S, y * S + bev] as Point2);
    const g = extrudeFront(panel, 0.0016);
    g.translate(0, 0, front + 0.0004);
    b.add('upper_panel', g, 'panel');
  }
  const cloud = (k: number, z: number) => {
    const [r0, r1] = [0.085 * S - k, 0.115 * S + k], n = 8;
    const at = (i: number, r: number): Vector3Tuple => { const a = (i / n) * Math.PI; return [Math.cos(a) * r, hy + Math.sin(a) * r * 0.9, z + 0.0006]; };
    const arch = quadMesh(Array.from({ length: n }, (_, i) => [at(i, r0), at(i, r1), at(i + 1, r1), at(i + 1, r0)]));
    return combine([arch, ...[-1, 1].map((s) => dot(s * 0.078 * S, hy - 0.012 * S, 0.036 * S + k, z))]);
  };
  const hz = front + (p.ornament ? 0.0014 : 0.0004);
  if (p.ornament) b.add('sound_hole_trim', cloud(0.0025, hz), 'jewel');
  b.add('sound_hole', cloud(0, hz + 0.0005), 'shadow');

  // Neck: from the top of the body to the nut, its face level with the body's.
  const dragon = p.head === 'dragon';
  const arcR = 0.062;
  const headH = 0.0125;
  const nutY = p.length - headH - arcR * 2;
  const nz = front - 0.0125;
  // A long flare carries the width of the body up into the slim neck. Its face stays in one plane.
  const rise = Math.min(S * 1.35, nutY - bev - S - 0.12);
  const flare: [number, number, number][] = [[S * 0.93, S * 0.15, 0.028], [S, S * 0.158, 0.028], [S + rise * 0.16, S * 0.118, 0.023], [S + rise * 0.52, S * 0.088, 0.018], [S + rise, 0.0205, 0.0145]];
  b.add('neck', loft([
    ...flare.map(([y, rx, ry]) => ({ at: [0, bev + y, front - ry] as Vector3Tuple, rx, ry })),
    { at: [0, nutY, nz], rx: 0.017, ry: 0.0125 },
  ], { side: [1, 0, 0], rect: true }), 'wood', { shade: 1.06 });
  const widthAt = (y: number) => {
    const i = Math.max(1, flare.findIndex(([q]) => q >= y)), [a, c] = [flare[i - 1]!, flare[i]!];
    return lerp(a[1], c[1], (y - a[0]) / (c[0] - a[0]));
  };
  if (p.ornament) {
    // Painted jewels climb the flare between pairs of petals, below a few bands of color.
    const paint: Record<'jewel' | 'panel' | 'accent', BufferGeometry[]> = { jewel: [], panel: [], accent: [] };
    for (let i = 0; i < 6; i++) {
      const y = S + rise * (0.08 + i * 0.145), w = widthAt(y);
      if (y > S + rise - 0.052) break; // leave the color bands clear on a short neck
      const drop = dot(0, 0, 1, 0);
      drop.scale(w * 0.3, Math.min(S * 0.055, rise * 0.06), 1);
      drop.translate(0, bev + y, front + 0.0006);
      paint.jewel.push(drop);
      for (const side of [-1, 1]) {
        const petal = lathe([[1, 0], [0, 0.0006]], 6);
        petal.rotateX(Math.PI / 2);
        petal.scale(w * 0.26, Math.min(S * 0.034, rise * 0.045), 1);
        petal.translate(side * w * 0.66, bev + y - rise * 0.015, front + 0.0005);
        paint[i % 2 ? 'panel' : 'accent'].push(petal);
      }
    }
    (['accent', 'jewel', 'panel', 'accent'] as const).forEach((zone, i) => {
      paint[zone].push(box([0.0425, 0.008, 0.0305], [0, bev + S + rise + (i - 3) * 0.0135, front - 0.0145]));
    });
    paint.panel.push(box([0.0365, 0.034, 0.0265], [0, nutY - 0.024, nz]));
    b.add('neck_jewels', combine(paint.jewel), 'jewel');
    b.add('neck_petals_blue', combine(paint.panel), 'panel');
    b.add('neck_petals_green', combine(paint.accent), 'accent');
  }

  if (p.strap) {
    // A two-colored woven band, looped round the neck above the painted bands and hung from a stud low on the side.
    const ky = S + rise + 0.015, kw = 0.0205, kd = 0.0145;
    const half = 0.0055, foot: Vector3Tuple = [-(0.24 * S + 0.012), bev + 0.1 * S, 0];
    const path: Vector3Tuple[] = [
      [-(kw + 0.004), bev + ky, front - kd],
      [-(Math.max(kw, 0.17 * S) + 0.03), bev + lerp(S, ky, 0.35), front - kd - 0.004],
      [-(0.222 * S + 0.036), bev + 0.8 * S, 0],
      [-(0.335 * S + 0.026), bev + 0.36 * S, 0],
      [-(0.31 * S + 0.024), bev + 0.15 * S, 0],
      foot,
    ];
    const strip = (dz: number) => loft(path.map(([x, y, z]) => ({ at: [x, y, z + dz] as Vector3Tuple, rx: half, ry: 0.0012 })), { side: [0, 0, 1], rect: true });
    b.add('strap_red', combine([strip(half), box([kw * 2 + 0.01, 0.013, kd * 2 + 0.005], [0, bev + ky, front - kd])]), 'strap');
    b.add('strap_green', strip(-half), 'accent');
    b.add('strap_stud', rod([-0.21 * S, bev + 0.13 * S, 0], [foot[0] - 0.005, foot[1] - 0.004, 0], 0.005, 6), 'strings', { shade: 0.85 });
  }

  // Head: an arc bowing backward, then curling over the top and down in front.
  const arc = (t: number): Vector3Tuple => {
    const a = lerp(-Math.PI / 2, Math.PI / 2, t);
    return [0, nutY + arcR + Math.sin(a) * arcR, nz - Math.cos(a) * arcR * 0.95];
  };
  const curl = dragon ? 1.32 : 1.1;
  b.add('head_arc', loft(Array.from({ length: 11 }, (_, i) => ({ at: arc((i / 10) * curl), rx: lerp(0.0165, 0.0125, i / 10), ry: 0.0115 })), { side: [1, 0, 0], rect: true }), 'wood');
  const tip = arc(curl);
  if (dragon) {
    // Modeled looking forward, then turned to hang from the end of the curl.
    const hang = (g: BufferGeometry) => g.translate(0, -0.02, 0).rotateX(1.25).translate(0, tip[1], tip[2]);
    b.add('dragon_head', hang(extrudeSide(DRAGON, 0.022, { bevel: 0.002 })), 'wood', { shade: 1.12 });
    b.add('dragon_horns', hang(combine([-1, 1].map((s) => rod([s * 0.007, 0.048, 0.006], [s * 0.015, 0.058, -0.028], 0.0035, 4, 0.0012)))), 'strings');
    b.add('dragon_mane', hang(combine([-1, 1].flatMap((s) => [0, 1].map((i) => rod([s * 0.009, 0.036 - i * 0.014, 0], [s * 0.02, 0.042 - i * 0.014, -0.022], 0.005, 4, 0.001))))), 'accent');
    b.add('dragon_eyes', hang(combine([-1, 1].map((s) => box([0.004, 0.006, 0.007], [s * 0.0115, 0.042, 0.026])))), 'shadow');
  } else {
    const g = extrudeSide([[-0.014, 0], [0.016, 0], [0.024, 0.01], [0.016, 0.02], [-0.008, 0.02]], 0.026);
    g.translate(0, -0.01, 0);
    g.rotateX(0.3);
    g.translate(0, tip[1], tip[2]);
    b.add('head_tip', g, 'wood', { shade: 1.08 });
  }

  // Three pegs a side, set along the arc.
  const pegs: BufferGeometry[] = [];
  const tips: BufferGeometry[] = [];
  const pegT = Array.from({ length: 6 }, (_, i) => 0.26 + i * 0.105);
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
    // Fan each half out to its own side. The outermost strings take the
    // lowest shafts, leaving a clear path around the solid curved head.
    const side = i < 3 ? -1 : 1, row = i < 3 ? i : 5 - i;
    const [, py, pz] = arc(pegT[row * 2 + (side > 0 ? 1 : 0)]!);
    const peg: Vector3Tuple = [side * (0.042 - row * 0.006), py, pz + 0.0035];
    strings.push(rod(tail, top, r, 3), rod(top, nut, r, 3), rod(nut, peg, r, 3));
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
