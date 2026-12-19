/**
 * Kashgar rawap (喀什热瓦普): a small skin-faced bowl, a very long fretted neck
 * with two curved horns at its root, one melody string and several resonators.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center (the instrument stands on its bowl),
 * the face points +Z.
 */
import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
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
  id: 'rawap',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['uyghur'],
  name: { zh: '热瓦普', en: 'Rawap (Uyghur lute)' },
  nativeName: 'راۋاپ',
  summary: {
    zh: '维吾尔族的长颈弹拨琴，这里做的是喀什热瓦普：半球形小音箱蒙羊皮，琴杆细长、缠丝弦品位，根部两侧各有一只弯角，琴杆和弯角上镶骨片、贝壳。一根主奏弦弹旋律，其余四到六根是共鸣弦。',
    en: 'The long-necked plucked lute of the Uyghurs, here in its Kashgar form: a small half-round bowl faced with skin, a slender neck with tied frets, and a pair of curved horns at its root, inlaid with bone and shell. One string carries the melody; the other four to six ring in sympathy.',
  },
  tags: ['instrument', 'plucked', 'lute', 'string', 'inlay', 'kashgar'],
  dimensions: [0.2, 1.24, 0.2],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 1.3,
    min: 0.9,
    max: 1.4,
    step: 0.02,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '全长', en: 'Overall length' },
    describe: { zh: '含弦槽的总长，喀什热瓦普约 130 厘米。', en: 'Total length including the peg box; about 130 cm for the Kashgar form.' },
  },
  resonators: {
    type: 'choice',
    default: 'four',
    options: ['four', 'six'],
    optionLabels: { four: { zh: '四根', en: 'Four' }, six: { zh: '六根', en: 'Six' } },
    affects: 'geometry',
    label: { zh: '共鸣弦', en: 'Resonating strings' },
    describe: { zh: '主奏弦之外的共鸣弦数，四到六根。', en: 'Strings beside the melody string, four to six.' },
  },
  pegbox: {
    type: 'choice',
    default: 'bent',
    options: ['bent', 'straight'],
    optionLabels: { bent: { zh: '向后弯', en: 'Bent back' }, straight: { zh: '平直', en: 'Straight' } },
    affects: 'geometry',
    label: { zh: '弦槽', en: 'Peg box' },
    describe: { zh: '文献说弦槽向后呈直角弯曲；也有平直的实物。', en: 'Written descriptions have it bent back at a right angle; straight ones are seen too.' },
  },
  inlay: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '骨贝镶嵌', en: 'Inlay' },
    describe: { zh: '琴杆、弯角上的骨片和贝壳装饰。', en: 'Bone and shell set into the neck and horns.' },
  },
  woodColor: {
    type: 'color',
    default: '#7a4526',
    label: { zh: '木色', en: 'Wood' },
    describe: { zh: '桑木或杏木的琴身。', en: 'Body of mulberry or apricot wood.' },
  },
  skinColor: {
    type: 'color',
    default: '#d9c8a0',
    label: { zh: '皮面', en: 'Skin' },
    describe: { zh: '羊皮或驴皮的颜色。', en: 'Color of the goat or donkey skin.' },
  },
  inlayColor: {
    type: 'color',
    default: '#efe6d0',
    label: { zh: '镶嵌', en: 'Inlay' },
    describe: { zh: '骨片、贝壳和琴马的颜色。', en: 'Color of the bone, shell and bridge.' },
  },
  stringColor: {
    type: 'color',
    default: '#c9c6bb',
    label: { zh: '琴弦', en: 'Strings' },
    describe: { zh: '钢丝弦的颜色。', en: 'Color of the steel strings.' },
  },
});

export type RawapParams = ParamValues<typeof params>;

export const presets = {
  kashgar: {},
  dark: { woodColor: '#33211a', resonators: 'six' },
  plain: { inlay: false, pegbox: 'straight', length: 1, woodColor: '#95643a' },
} satisfies Record<string, Partial<RawapParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  kashgar: { zh: '喀什式', en: 'Kashgar' },
  dark: { zh: '深色六共鸣弦', en: 'Dark, six resonators' },
  plain: { zh: '素面', en: 'Plain' },
};

/** Right half of the face, bottom to top: a disc drawn up into the neck. */
const HALF: Point2[] = [
  [0, 0], [0.045, 0.009], [0.08, 0.037], [0.098, 0.078], [0.093, 0.122], [0.066, 0.158], [0.036, 0.185], [0.021, 0.215],
];

export function createAsset(input: Partial<RawapParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('skin', p.skinColor)
    .zone('inlay', p.inlayColor)
    .zone('strings', p.stringColor)
    .zone('shadow', '#1c130d');

  const depth = 0.105;
  const face: Point2[] = [...HALF, ...HALF.slice(1).reverse().map(([x, y]) => [-x, y] as Point2)];
  const n = face.length;
  // Bowl: the face outline shrinking toward the back along a quarter circle.
  const levels = [0, 0.35, 0.68, 0.9, 1];
  const pos: number[] = [];
  for (const t of levels) {
    const s = Math.sqrt(1 - t * t);
    for (const [x, y] of face) pos.push(x * s, 0.095 + (y - 0.095) * s, -depth * t);
  }
  const idx: number[] = [];
  for (let l = 0; l < levels.length - 1; l++) {
    for (let i = 0; i < n; i++) {
      const [a, c] = [l * n + i, l * n + ((i + 1) % n)];
      idx.push(a, a + n, c);
      if (l < levels.length - 2) idx.push(c, a + n, c + n);
    }
  }
  const bowl = new BufferGeometry();
  bowl.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  bowl.setIndex(idx);
  b.add('bowl', bowl, 'wood');
  const skin = extrudeFront(face, 0.006);
  skin.translate(0, 0, 0.003);
  b.add('skin', skin, 'skin');

  // Neck
  const boxL = 0.14;
  const bent = p.pegbox === 'bent';
  const top = p.length - boxL;
  const nf = 0.012; // the neck's front plane
  const nd = 0.024;
  const y0 = 0.195;
  const w = (y: number) => lerp(0.02, 0.0135, (y - y0) / (top - y0));
  b.add('neck', loft([{ at: [0, y0, nf - nd / 2], rx: w(y0), ry: nd / 2 }, { at: [0, top, nf - nd / 2], rx: w(top), ry: nd / 2 }], { rect: true }), 'wood', { shade: 1.08 });
  b.add('neck_heel', loft([{ at: [0, 0.15, -0.035], rx: 0.026, ry: 0.03 }, { at: [0, 0.215, -0.018], rx: 0.02, ry: 0.016 }, { at: [0, 0.27, -0.01], rx: 0.015, ry: 0.004 }], { sides: 6 }), 'wood');

  // Horns: out from the root of the neck, then curling down beside the bowl.
  const horn = (s: number): { at: Vector3Tuple; rx: number; ry: number }[] => [
    { at: [s * 0.014, 0.236, -0.002], rx: 0.014, ry: 0.009 },
    { at: [s * 0.05, 0.243, -0.002], rx: 0.0135, ry: 0.009 },
    { at: [s * 0.08, 0.23, -0.002], rx: 0.0125, ry: 0.0085 },
    { at: [s * 0.094, 0.203, -0.002], rx: 0.0105, ry: 0.0075 },
    { at: [s * 0.092, 0.178, -0.002], rx: 0.0075, ry: 0.006 },
    { at: [s * 0.083, 0.16, -0.002], rx: 0.003, ry: 0.003 },
  ];
  b.add('horns', combine([-1, 1].map((s) => loft(horn(s), { sides: 6, side: [0, 1, 0] }))), 'wood', { shade: 0.9 });

  // 28 tied frets, closer together toward the bowl
  const yF = 0.275;
  const frets: BufferGeometry[] = [];
  const fretY = (i: number) => lerp(top - 0.02, yF, (1 - 2 ** (-(i + 1) / 16)) / (1 - 2 ** (-28 / 16)));
  for (let i = 0; i < 28; i++) {
    const y = fretY(i);
    const g = extrudeFront([[-w(y) - 0.0008, y], [w(y) + 0.0008, y], [w(y) + 0.0008, y + 0.0022], [-w(y) - 0.0008, y + 0.0022]], 0.0024);
    g.translate(0, 0, nf);
    frets.push(g);
  }
  b.add('frets', combine(frets), 'shadow', { shade: 1.6 });

  if (p.inlay) {
    const gems: BufferGeometry[] = [];
    for (const i of [2, 4, 6, 9, 11, 14, 18, 23]) {
      const y = (fretY(i) + fretY(i + 1)) / 2 + 0.001;
      const r = Math.min(0.006, (fretY(i) - fretY(i + 1)) * 0.36);
      const g = extrudeFront([[0, y - r], [r, y], [0, y + r], [-r, y]], 0.0016);
      g.translate(0, 0, nf);
      gems.push(g);
    }
    b.add('neck_inlay', combine(gems), 'inlay');
    const bands: BufferGeometry[] = [];
    for (const s of [-1, 1]) {
      const h = horn(s);
      for (let i = 0; i < 4; i++) {
        const [p0, p1] = [h[i]!, h[i + 1]!];
        const at = (t: number) => ({
          at: p0.at.map((v, k) => lerp(v, p1.at[k]!, t)) as Vector3Tuple,
          rx: lerp(p0.rx, p1.rx, t) + 0.0012,
          ry: lerp(p0.ry, p1.ry, t) + 0.0012,
        });
        bands.push(loft([at(0.5), at(0.72)], { sides: 6, side: [0, 1, 0], capStart: false, capEnd: false }));
      }
    }
    b.add('horn_inlay', combine(bands), 'inlay');
    b.add('neck_collar', box([w(yF) * 2 + 0.003, 0.012, nd + 0.003], [0, yF - 0.014, nf - nd / 2]), 'inlay');
  }

  // Open peg box: two cheeks, with the pegs passing through them.
  const root: Vector3Tuple = [0, top, nf - nd / 2];
  const along = (d: number, off = 0): Vector3Tuple => (bent ? [0, root[1] + 0.004 + off, root[2] - 0.006 - d] : [0, root[1] + d, root[2] + off]);
  const cheek = (s: number) => {
    const at = (d: number): Vector3Tuple => {
      const [, y, z] = along(d);
      return [s * 0.0115, y, z];
    };
    return loft([{ at: at(-0.006), rx: 0.004, ry: 0.0125 }, { at: at(boxL * 0.85), rx: 0.004, ry: 0.0115 }, { at: at(boxL), rx: 0.0035, ry: 0.006 }], { rect: true });
  };
  b.add('peg_box', combine([cheek(-1), cheek(1)]), 'wood', { shade: 0.72 });
  b.add('peg_box_floor', loft([{ at: along(-0.006, -0.009), rx: 0.0085, ry: 0.003 }, { at: along(boxL * 0.9, -0.009), rx: 0.0085, ry: 0.003 }], { rect: true }), 'wood', { shade: 0.6 });
  b.add('peg_box_end', loft([{ at: along(boxL - 0.012), rx: 0.0085, ry: 0.008 }, { at: along(boxL), rx: 0.0085, ry: 0.006 }], { rect: true }), 'wood', { shade: 0.72 });
  const strings = p.resonators === 'four' ? 5 : 7;
  const pegD = (i: number) => lerp(0.022, boxL - 0.03, i / (strings - 1));
  const pegs: BufferGeometry[] = [];
  for (let i = 0; i < strings; i++) {
    const s = i % 2 ? -1 : 1;
    const [, y, z] = along(pegD(i));
    pegs.push(rod([-s * 0.016, y, z], [s * 0.034, y, z], 0.0032, 5), rod([s * 0.034, y, z], [s * 0.054, y, z], 0.004, 5, 0.0075));
  }
  b.add('pegs', combine(pegs), p.inlay ? 'inlay' : 'wood', { shade: 0.9 });

  // Bridge on the skin, nut, strings
  const by = 0.066;
  b.add('bridge', box([0.05, 0.005, 0.014], [0, by, 0.013]), 'inlay', { shade: 0.92 });
  b.add('string_holder', box([0.022, 0.016, 0.01], [0, 0.007, 0.004]), 'wood', { shade: 0.7 });
  b.add('nut', box([0.027, 0.005, 0.008], [0, top - 0.003, nf + 0.002]), 'inlay');
  const mainLines: BufferGeometry[] = [];
  const resonatorLines: BufferGeometry[] = [];
  for (let i = 0; i < strings; i++) {
    const k = i / (strings - 1) - 0.5;
    const r = i === 0 ? 0.0009 : 0.0006;
    const a: Vector3Tuple = [k * 0.016, 0.012, 0.0095];
    const c: Vector3Tuple = [k * 0.04, by, 0.0205];
    const d: Vector3Tuple = [k * 0.021, top - 0.003, nf + 0.0065];
    const [, y, z] = along(pegD(i), 0.003);
    const route = [rod(a, c, r, 3), rod(c, d, r, 3)] as BufferGeometry[];
    const pegSide = i % 2 ? -1 : 1;
    if (bent) {
      const over: Vector3Tuple = [k * 0.015, top + 0.015, root[2] - 0.002];
      route.push(rod(d, over, r, 3), rod(over, [pegSide * 0.054, y, z], r, 3));
    } else route.push(rod(d, [pegSide * 0.054, y, z], r, 3));
    (i === 0 ? mainLines : resonatorLines).push(...route);
  }
  b.add('main_string', combine(mainLines), 'strings');
  b.add('sympathetic_strings', combine(resonatorLines), 'strings');

  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: {
      courses: strings,
      stringsPerCourse: 1,
      totalStrings: strings,
      melodyStrings: 1,
      sympatheticStrings: strings - 1,
    },
  });
}

export default createAsset;
