/**
 * Hand prayer wheel (手持转经筒): a metal drum holding a printed prayer scroll,
 * turning on a pin set in the handle, with a small weight on a chain.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The mantra of real wheels is left out
 * on purpose: the raised panels are blank rather than carrying imitation script.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  lathe,
  lerp,
  quadMesh,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tibetan-prayer-wheel',
  version: '0.3.0',
  category: 'ritual',
  ethnicGroups: ['tibetan'],
  name: { zh: '手持转经筒', en: 'Hand prayer wheel' },
  nativeName: 'མ་ནི་ཆོས་འཁོར',
  summary: {
    zh: '藏传佛教信众随身携带的法器。金属圆筒里装着印满经文的纸卷，套在手柄的轴上；筒侧用短链系一个小坠子，手腕轻轻一转，坠子便带着经筒顺时针转动。转一圈，等于把筒里的经文念一遍。',
    en: 'A devotional object carried by followers of Tibetan Buddhism. A metal drum holding a scroll of printed prayers turns on a pin in the handle; a small weight on a short chain keeps it spinning clockwise with a slight motion of the wrist. Each turn counts as reciting the prayers inside once.',
  },
  tags: ['ritual', 'sacred', 'buddhism', 'metal', 'handheld'],
  dimensions: [0.154, 0.306, 0.096],
  triangleBudget: 2000,
  sacred: true,
  etiquette: {
    zh: '神圣之物：藏传佛教信众按顺时针方向转动；不要从上面跨过，也不要做成玩具、武器或可破坏的道具。',
    en: 'Sacred: followers of Tibetan Buddhism turn it clockwise. Never step over it, and do not make it a toy, a weapon or a breakable prop.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice',
    default: 'flared',
    options: ['flared', 'flat', 'discs'],
    affects: 'geometry',
    label: { zh: '筒式', en: 'Drum form' },
    optionLabels: {
      flared: { zh: '宽檐伞盖', en: 'Flared lid' },
      flat: { zh: '平盖双层', en: 'Flat lid, two rows' },
      discs: { zh: '双盘素筒', en: 'Plain, between two discs' },
    },
    describe: {
      zh: '宽檐的盖子像伞一样隆起；平盖的筒身直上直下，中间一道箍把字板分成上下两圈；双盘素筒没有花纹，夹在两片宽而薄的圆盘中间，盖像瓜棱小穹顶。',
      en: 'A flared lid rises like a parasol. The flat-lidded drum has straight sides, with a middle band parting two rows of panels. The plain drum sits between two broad thin discs, under a small ribbed dome.',
    },
  },
  length: {
    type: 'range',
    default: 0.3,
    min: 0.2,
    max: 0.4,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '全长', en: 'Length' },
    describe: { zh: '从手柄末端到筒顶尖饰，常见 20–30 厘米。', en: 'From the end of the handle to the finial, commonly 20–30 cm.' },
  },
  drumDiameter: {
    type: 'range',
    default: 8,
    min: 5,
    max: 11,
    step: 0.5,
    unit: 'cm',
    affects: 'geometry',
    label: { zh: '经筒直径', en: 'Drum diameter' },
    describe: { zh: '装经卷的圆筒的直径。', en: 'Diameter of the drum that holds the scroll.' },
  },
  turning: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '转动中', en: 'Turning' },
    describe: { zh: '转动时坠子被甩开，静止时垂在筒边。', en: 'While turning, the weight flies outward; at rest it hangs beside the drum.' },
  },
  inlay: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '镶嵌', en: 'Inlay' },
    describe: { zh: '伞盖上镶的珊瑚和绿松石；另两种筒式不镶。', en: 'Coral and turquoise set in the flared lid; the other two forms have none.' },
  },
  stand: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '木座', en: 'Stand' },
    describe: { zh: '展示用的木座，不属于经筒本身。', en: 'A wooden display stand; not part of the wheel itself.' },
  },
  drumColor: {
    type: 'color',
    default: '#a8663c',
    label: { zh: '经筒', en: 'Drum' },
    describe: { zh: '铜或银的筒身。', en: 'The copper or silver drum.' },
  },
  trimColor: {
    type: 'color',
    default: '#c9b274',
    label: { zh: '饰边与链', en: 'Trim and chain' },
    describe: { zh: '凸带、珠边、坠子和尖饰。', en: 'Raised bands, beading, weight and finial.' },
  },
  handleColor: {
    type: 'color',
    default: '#4a2a1c',
    label: { zh: '手柄', en: 'Handle' },
    describe: { zh: '木制手柄和木座。', en: 'Wooden handle and stand.' },
  },
  coralColor: {
    type: 'color',
    default: '#b8322a',
    label: { zh: '珊瑚', en: 'Coral' },
    describe: { zh: '红色镶嵌。', en: 'The red stones.' },
  },
  turquoiseColor: {
    type: 'color',
    default: '#3f9a94',
    label: { zh: '绿松石', en: 'Turquoise' },
    describe: { zh: '蓝绿色镶嵌。', en: 'The blue-green stones.' },
  },
});

export type TibetanPrayerWheelParams = ParamValues<typeof params>;

export const presets = {
  copper: {},
  silver: { form: 'flat', length: 0.33, drumDiameter: 9, inlay: false, drumColor: '#a9aaa6', trimColor: '#d3d2c8', handleColor: '#3a2620' },
  discs: { form: 'discs', length: 0.27, drumDiameter: 5.5, turning: false, drumColor: '#6b5442', trimColor: '#8a7454', handleColor: '#2e1a18' },
  plain: { drumDiameter: 7, inlay: false, drumColor: '#7c5236', trimColor: '#a58a56', turning: false },
} satisfies Record<string, Partial<TibetanPrayerWheelParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  copper: { zh: '红铜', en: 'Copper' },
  silver: { zh: '银饰', en: 'Silver' },
  discs: { zh: '双盘素筒', en: 'Two discs' },
  plain: { zh: '素面静置', en: 'Plain, at rest' },
};

export function createAsset(input: Partial<TibetanPrayerWheelParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('drum', p.drumColor)
    .zone('trim', p.trimColor)
    .zone('handle', p.handleColor)
    .zone('coral', p.coralColor)
    .zone('turquoise', p.turquoiseColor)
    .zone('shell', '#e8dfcd');

  const R = p.drumDiameter / 200;
  const base = p.stand ? 0.012 : 0;
  const flat = p.form === 'flat';
  const discs = p.form === 'discs';
  const drumH = Math.min(R * (flat ? 1.85 : discs ? 1.55 : 1.75), p.length * 0.3);
  // The tall cap of the third form is held back on short, wide wheels so the handle stays long enough to grip.
  const cap = Math.min(R, p.length * 0.16);
  const lidH = discs ? cap * 0.8 : R * (flat ? 0.07 : 0.45);
  const tipH = discs ? cap * 1.45 : R * (flat ? 0.55 : 0.95);
  const grip = p.length - drumH - lidH - tipH - 0.018; // handle length
  const at = (g: BufferGeometry, y: number) => g.translate(0, y, 0);

  if (p.stand) {
    const s = Math.max(0.045, R * 1.15);
    // The flaring foot of the third form stands in a shallower socket.
    b.add('stand', lathe([[0, 0], [s, 0], [s, 0.008], [s * 0.82, 0.014], ...(discs ? [[0.022, 0.016], [0.021, 0.02], [0.012, 0.02]] : [[0.019, 0.016], [0.0165, 0.034], [0.012, 0.034]]) as [number, number][]], 12), 'handle', { shade: 0.8 });
  }
  // Handle: metal butt, turned wood, metal ferrule, then the shell bearing.
  if (discs) b.add('handle_butt', at(lathe([[0, 0], [0.0185, 0], [0.0185, 0.002], [0.0145, 0.009], [0.0125, grip * 0.2], [0, grip * 0.2]], 12), base), 'trim');
  else b.add('handle_butt', at(lathe([[0, 0], [0.0135, 0], [0.0145, 0.006], [0.0115, grip * 0.14], [0, grip * 0.14]], 10), base), 'trim');
  b.add('handle', at(lathe([[0.0105, grip * 0.12], [0.0122, grip * 0.35], [0.0108, grip * 0.7], [0.0118, grip * 0.88], [0.0105, grip * 0.9]], 10), base), 'handle');
  b.add('ferrule', at(lathe([[0.0118, grip * 0.87], [0.0142, grip * 0.9], [0.0118, grip * 0.94], [0.0075, grip], [0, grip]], 10), base), 'trim');
  const bear = base + grip;
  b.add('bearing', at(lathe([[0, 0], [0.012, 0], [0.012, 0.005], [0, 0.005]], 10), bear), 'shell');
  b.add('pin', rod([0, bear, 0], [0, bear + 0.02, 0], 0.003, 6), 'trim', { shade: 0.75 });

  // Drum, with flared rims and blank raised panels.
  const y0 = bear + 0.012;
  const y1 = y0 + drumH;
  const N = 16;
  if (flat) {
    // Straight drum: rolled rims, a middle band and two rows of blank panels.
    b.add('drum_base', at(lathe([[0, 0], [R * 1.05, 0], [R * 1.05, drumH * 0.07], [R, drumH * 0.09]], N), y0), 'trim', { shade: 0.9 });
    b.add('drum', at(lathe([[R, drumH * 0.08], [R, drumH]], N), y0), 'drum');
    const hoop = (a: number, c: number, r: number): BufferGeometry =>
      at(lathe([[R * 0.995, drumH * a], [R * r, drumH * (a + 0.02)], [R * r, drumH * (c - 0.02)], [R * 0.995, drumH * c]], N), y0);
    b.add('drum_bands', combine([hoop(0.45, 0.56, 1.06), hoop(0.91, 1, 1.05)]), 'trim');
    const panels: BufferGeometry[] = [];
    for (let i = 0; i < 8; i++) {
      for (const c of [0.27, 0.735]) {
        const g = box([R * 0.6, drumH * 0.27, R * 0.07], [0, y0 + drumH * c, R * 0.965]);
        g.rotateY(((i + 0.5) / 8) * Math.PI * 2);
        panels.push(g);
      }
    }
    b.add('drum_panels', combine(panels), 'drum', { shade: 1.18 });

    // Flat lid with a low lotus in relief under a bud-shaped knob.
    b.add('lid', at(lathe([[R, -0.0005], [R * 1.05, 0], [R * 1.05, lidH * 0.7], [R, lidH], [0, lidH]], N), y1), 'drum', { shade: 0.92 });
    const petals: BufferGeometry[] = [];
    for (let i = 0; i < 10; i++) {
      const g = lathe([[1, 0], [0.7, 0.55], [0, 0.8]], 6);
      g.scale(R * 0.13, R * 0.07, R * 0.27);
      g.translate(0, y1 + lidH - 0.0002, R * 0.42);
      g.rotateY((i / 10) * Math.PI * 2);
      petals.push(g);
    }
    b.add('lid_petals', combine(petals), 'trim', { shade: 0.95 });
    b.add('finial', at(lathe([[R * 0.2, -0.0005], [R * 0.13, tipH * 0.16], [R * 0.21, tipH * 0.42], [R * 0.19, tipH * 0.6], [R * 0.07, tipH * 0.86], [0, tipH]], 8), y1 + lidH), 'trim');
  } else if (discs) {
    // A plain drum between two broad thin discs, with three fine rings round its middle.
    const disc = (y: number) => at(lathe([[0, 0], [R * 0.7, 0], [R * 1.44, R * 0.05], [R * 1.48, R * 0.09], [R * 1.44, R * 0.13], [R * 0.7, R * 0.1], [0, R * 0.1]], 18), y);
    b.add('drum_base', disc(y0), 'trim', { shade: 0.9 });
    b.add('drum', at(lathe([[R, R * 0.09], [R, drumH + R * 0.01]], N), y0), 'drum');
    const ring = (a: number, r: number) => at(lathe([[R * 0.995, a - R * 0.07], [R * r, a], [R * 0.995, a + R * 0.07]], N), y0);
    b.add('drum_bands', combine([ring(drumH * 0.42, 1.06), ring(drumH * 0.52, 1.09), ring(drumH * 0.62, 1.06)]), 'trim');
    b.add('lid', disc(y1), 'trim');
    // The ribbed dome: the radius swells between twelve grooves.
    const [d0, dh] = [y1 + R * 0.08, lidH - R * 0.08], rows = [[0.76, 0], [0.7, 0.4], [0.5, 0.76], [0.18, 1]].map(([r, h]) =>
      Array.from({ length: 24 }, (_, i): Vector3Tuple => { const a = i / 24 * Math.PI * 2, q = R * r! * (i % 2 ? 0.88 : 1); return [Math.sin(a) * q, d0 + dh * h!, Math.cos(a) * q]; }));
    b.add('lid_dome', quadMesh(rows.slice(1).flatMap((hi, k) => hi.map((_, i) => { const j = (i + 1) % 24, lo = rows[k]!; return [lo[i]!, lo[j]!, hi[j]!, hi[i]!]; }))), 'drum');
    const f = tipH;
    b.add('finial', at(lathe([[R * 0.24, -R * 0.03], [R * 0.13, f * 0.08], [R * 0.13, f * 0.24], [cap * 0.36, f * 0.4], [cap * 0.4, f * 0.52], [cap * 0.27, f * 0.7], [cap * 0.08, f * 0.84], [0, f]], 10), y1 + lidH), 'trim');
  } else {
    b.add('drum_base', at(lathe([[0, 0], [R * 0.5, 0], [R * 1.14, drumH * 0.08], [R * 1.14, drumH * 0.13], [R, drumH * 0.16]], N), y0), 'trim', { shade: 0.9 });
    b.add('drum', at(lathe([[R, drumH * 0.14], [R, drumH]], N), y0), 'drum');
    const band = (a: number, c: number, r: number): BufferGeometry =>
      at(lathe([[R, drumH * a], [R * r, drumH * (a + 0.015)], [R * r, drumH * (c - 0.015)], [R, drumH * c]], N), y0);
    b.add('drum_bands', combine([band(0.2, 0.27, 1.035), band(0.86, 0.93, 1.035)]), 'trim');
    const panels: BufferGeometry[] = [];
    for (let i = 0; i < 8; i++) {
      const g = box([R * 0.55, drumH * 0.4, R * 0.07], [0, y0 + drumH * 0.565, R * 0.975]);
      g.rotateY(((i + 0.5) / 8) * Math.PI * 2);
      panels.push(g);
    }
    b.add('drum_panels', combine(panels), 'drum', { shade: 1.18 });

    // Lid, petals and finial.
    b.add('lid', at(lathe([[R, -0.001], [R * 1.17, 0], [R * 1.17, R * 0.06], [R * 0.72, lidH * 0.5], [R * 0.42, lidH], [0, lidH]], N), y1), 'drum', { shade: 0.92 });
    b.add('lid_rim', at(lathe([[R * 1.15, -0.0005], [R * 1.2, R * 0.03], [R * 1.15, R * 0.075]], N), y1), 'trim');
    const petals: BufferGeometry[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const d: [number, number] = [Math.sin(a), Math.cos(a)];
      petals.push(rod([d[0] * R * 0.3, y1 + lidH * 1.02, d[1] * R * 0.3], [d[0] * R * 0.62, y1 + lidH * 0.66, d[1] * R * 0.62], R * 0.1, 5, R * 0.07));
    }
    b.add('lid_petals', combine(petals), 'trim', { shade: 0.95 });
    const f = tipH;
    b.add('finial', at(lathe([[R * 0.3, -0.001], [R * 0.16, f * 0.14], [R * 0.14, f * 0.24], [R * 0.3, f * 0.42], [R * 0.27, f * 0.52], [R * 0.1, f * 0.82], [0, f]], 8), y1 + lidH), 'trim');

    if (p.inlay) {
      const stones = [0, 1].map((k) =>
        combine(
          [0, 1, 2].map((i) => {
            const a = ((i * 2 + k + 0.5) / 6) * Math.PI * 2;
            const g = lathe([[R * 0.13, 0], [R * 0.1, R * 0.07], [0, R * 0.1]], 6);
            g.rotateZ(-0.42);
            g.translate(R * 0.88, y1 + lidH * 0.3, 0);
            g.rotateY(a);
            return g;
          }),
        ),
      );
      b.add('inlay_coral', stones[0]!, 'coral');
      b.add('inlay_turquoise', stones[1]!, 'turquoise');
    }
  }

  // Chain from an eye on the drum's side to the weight. Seen from above the drum
  // turns clockwise (angle grows from +X to +Z), so the weight trails behind.
  const eyeY = y0 + drumH * (flat ? 0.505 : discs ? 0.52 : 0.55);
  const a0 = 0.5;
  const len = R * (flat ? 1.7 : 1.5); // about as long as the drum on museum pieces
  const steps = 5;
  const pt = (t: number): Vector3Tuple => {
    // At rest the chain drapes over the edge of the lower disc.
    if (!p.turning && discs) { const r = R * (1.1 + 0.55 * Math.min(1, t * len / (eyeY - y0 - R * 0.25))); return [Math.cos(a0) * r, eyeY - len * t, Math.sin(a0) * r]; }
    if (!p.turning) return [Math.cos(a0) * (R * 1.1 + R * 0.14 * Math.min(1, t * 3)), eyeY - len * t, Math.sin(a0) * (R * 1.1 + R * 0.14 * Math.min(1, t * 3))];
    const a = a0 - 0.3 * t;
    const r = R * 1.08 + len * 0.96 * t;
    return [Math.cos(a) * r, eyeY - len * 0.16 * t * t, Math.sin(a) * r];
  };
  const links: BufferGeometry[] = [rod([Math.cos(a0) * R * 0.96, eyeY, Math.sin(a0) * R * 0.96], pt(0), 0.0026, 5)];
  for (let i = 0; i < steps; i++) links.push(rod(pt(i / steps), pt((i + 1.04) / steps), i % 2 ? 0.0014 : 0.0021, 4));
  b.add('chain', combine(links), 'trim', { shade: 0.8 });
  const w = lerp(0.006, 0.0085, (p.drumDiameter - 5) / 6);
  const ball = lathe([[0, -w], [w * 0.8, -w * 0.6], [w, 0], [w * 0.8, w * 0.6], [0, w]], 8);
  const end = pt(1);
  ball.translate(end[0], end[1], end[2]);
  b.add('weight', ball, 'trim');

  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
