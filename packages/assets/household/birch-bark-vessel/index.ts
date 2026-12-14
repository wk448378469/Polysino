/**
 * Birch-bark vessels (桦皮器) of the Oroqen: buckets, lidded boxes, folded
 * square bowls and baskets of steamed birch bark, sewn with horsehair or
 * sinew and decorated with pressed (bone-punched) and cut-out patterns.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center.
 */
import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  defineParams,
  lathe,
  resolveParams,
  ring,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'birch-bark-vessel',
  version: '0.1.0',
  category: 'household',
  ethnicGroups: ['oroqen'],
  name: { zh: '桦皮器', en: 'Birch-bark vessel' },
  summary: {
    zh: '鄂伦春族用桦树皮做的桶、盒、碗、篓：桦皮蒸软后卷合或折角成型，用马尾、兽筋线缝合，口沿夹木圈加固，表面用骨锥压出云卷纹、回纹等花纹。鄂伦春人不做陶器，桦皮器就是日常的盛器。',
    en: 'Oroqen buckets, boxes, bowls and baskets of birch bark: steamed bark rolled or folded into shape, sewn with horsehair or sinew, rims stiffened with a thin wooden hoop, and decorated with cloud scrolls and key patterns punched in with a bone tool. The Oroqen made no pottery; birch bark was their everyday ware.',
  },
  tags: ['household', 'vessel', 'container', 'birch-bark', 'pattern', 'ich'],
  dimensions: [0.2, 0.36, 0.2],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice',
    default: 'bucket',
    options: ['bucket', 'box', 'bowl', 'basket'],
    optionLabels: {
      bucket: { zh: '桦皮桶', en: 'Bucket' },
      box: { zh: '桦皮盒', en: 'Lidded box' },
      bowl: { zh: '桦皮碗', en: 'Square bowl' },
      basket: { zh: '桦皮篓', en: 'Basket' },
    },
    affects: 'geometry',
    label: { zh: '器型', en: 'Form' },
    describe: {
      zh: '桶：卷成圆筒，打水、采果，带木提梁。盒：椭圆形带套盖，盛针线、首饰。碗：一整块桦皮折起四角，方口。篓：方底圆口的深腹篓，采集背负用。',
      en: 'Bucket: rolled into a cylinder, for water or berries, with a wooden bail. Box: oval, with a fitted lid, for sewing kit or jewelry. Bowl: one sheet of bark with the corners folded up, square at the mouth. Basket: deep, with a square base and round mouth, for gathering and carrying.',
    },
  },
  size: {
    type: 'range',
    default: 1,
    min: 0.6,
    max: 1.6,
    step: 0.05,
    affects: 'geometry',
    label: { zh: '大小', en: 'Size' },
    describe: {
      zh: '整体缩放。默认尺寸：桶高约 35 厘米，盒长约 20 厘米，碗长约 12 厘米，篓高约 40 厘米。',
      en: 'Overall scale. Defaults: bucket about 35 cm high, box about 20 cm long, bowl about 12 cm, basket about 40 cm high.',
    },
  },
  pattern: {
    type: 'choice',
    default: 'rich',
    options: ['none', 'bands', 'rich'],
    optionLabels: {
      none: { zh: '素面', en: 'Plain' },
      bands: { zh: '口沿底边饰带', en: 'Border bands' },
      rich: { zh: '饰带加主纹', en: 'Bands and main frieze' },
    },
    affects: 'geometry',
    label: { zh: '纹样', en: 'Pattern' },
    describe: {
      zh: '口沿、底边常压一圈连续的几何饰带（回纹、水波纹、点刺纹），器身中部是主纹饰带，盒盖中央是团花。模型用凸起的饰带和纹样块简化表现。',
      en: 'Rims and bases usually carry a continuous geometric border (key, wave or dotted patterns); the body carries a main frieze and box lids a central rosette. The model suggests them with raised bands and motif blocks.',
    },
  },
  barkColor: {
    type: 'color',
    default: '#c38f57',
    label: { zh: '桦皮', en: 'Birch bark' },
    describe: { zh: '刮去白皮后的桦树皮颜色（浅黄到橙褐，用久了变深褐）。', en: 'Scraped birch bark: light yellow to orange-brown, darkening with use.' },
  },
  patternColor: {
    type: 'color',
    default: '#5b3620',
    label: { zh: '纹样', en: 'Pattern' },
    describe: {
      zh: '压花凹槽和饰带的颜色。传统多填红、黄、黑三色；红为姑娘之喜，黄为男子之喜，蓝、白与丧事有关，喜庆器物不用。',
      en: 'Color of the pressed lines and bands. Traditionally red, yellow and black: red for a girl’s joy, yellow for a man’s; blue and white are tied to mourning and are not used on festive pieces.',
    },
  },
  rimColor: {
    type: 'color',
    default: '#8a6a44',
    label: { zh: '口圈、提梁', en: 'Rim and bail' },
    describe: { zh: '口沿木圈、提梁和皮襻的颜色。', en: 'Color of the wooden rim hoop, bail and leather tab.' },
  },
});

export type BirchBarkVesselParams = ParamValues<typeof params>;

export const presets = {
  natural: {},
  redDyed: { patternColor: '#a2382a' },
  aged: { barkColor: '#8e5d36', patternColor: '#2f1d12', rimColor: '#5e452c' },
} satisfies Record<string, Partial<BirchBarkVesselParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  natural: { zh: '本色', en: 'Natural' },
  redDyed: { zh: '红色纹样', en: 'Red pattern' },
  aged: { zh: '旧器', en: 'Aged' },
};

/** Band joining a lower and an upper ring of equal point counts (outward-facing). */
function band(lower: Vector3Tuple[], upper: Vector3Tuple[], close = true): BufferGeometry {
  const n = lower.length;
  const pos = [...lower, ...upper].flat();
  const idx: number[] = [];
  const m = close ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % n;
    idx.push(i, j, n + j, i, n + j, n + i);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  return g;
}

/** Points around a superellipse-ish outline: k = 0 circle, k = 1 square. */
function outline(n: number, rx: number, rz: number, y: number, k: number): Vector3Tuple[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + Math.PI / 4;
    const c = Math.sin(a);
    const s = Math.cos(a);
    const sq = 1 / Math.max(Math.abs(c), Math.abs(s)); // stretch a circle to a square
    const f = 1 + (sq - 1) * k;
    return [rx * c * f, y, rz * s * f] as Vector3Tuple;
  });
}

export function createAsset(input: Partial<BirchBarkVesselParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('bark', p.barkColor)
    .zone('pattern', p.patternColor)
    .zone('rim', p.rimColor)
    .zone('inside', '#4a3020');

  const segs = 14;
  const motifs = (n: number, at: (i: number) => [Vector3Tuple, number], sz: number) => {
    for (let i = 0; i < n; i++) {
      const [pos, ang] = at(i);
      const g = box([sz, sz, 0.004], [0, 0, 0]);
      g.rotateZ(Math.PI / 4); // diamond
      g.rotateY(ang);
      g.translate(...pos);
      b.add(`motif_${i + 1}`, g, 'pattern', { shade: i % 2 ? 0.85 : 1 });
    }
  };

  if (p.form === 'bucket' || p.form === 'box') {
    const box_ = p.form === 'box';
    const H = box_ ? 0.1 : 0.34;
    const rB = box_ ? 0.1 : 0.095; // wider at the bottom, so berries do not spill
    const rT = box_ ? 0.1 : 0.085;
    const kz = box_ ? 0.68 : 1;
    const body = lathe([[0, 0], [rB, 0], [rT, H], [rT - 0.004, H]], segs);
    body.scale(1, 1, kz);
    b.add('body', body, 'bark');
    const inside = lathe([[rT - 0.004, H], [rB - 0.006, 0.006], [0, 0.006]], segs);
    inside.scale(1, 1, kz);
    b.add('inside', inside, 'inside');
    const hoop = ring(rT - 0.006, rT + 0.006, H - 0.022, H, segs);
    hoop.scale(1, 1, kz);
    b.add('rim_hoop', hoop, 'rim');

    if (p.pattern !== 'none') {
      const r0 = ring(rB, rB + 0.004, 0.008, 0.024, segs);
      r0.scale(1, 1, kz);
      b.add('border_bottom', r0, 'pattern');
      const yb = H - 0.04;
      const rr = rB + (rT - rB) * (yb / H);
      const r1 = ring(rr, rr + 0.004, yb - 0.014, yb, segs);
      r1.scale(1, 1, kz);
      b.add('border_top', r1, 'pattern');
    }
    if (p.pattern === 'rich') {
      // A frieze of two staggered rows (one row on the low box).
      const n = box_ ? 12 : 14;
      const rows = box_ ? [0.45] : [0.44, 0.54];
      motifs(n * rows.length, (i) => {
        const row = Math.floor(i / n);
        const y = H * rows[row]!;
        const rr = rB + (rT - rB) * (y / H) + 0.003;
        const a = ((i % n) + row * 0.5) / n * Math.PI * 2;
        return [[Math.sin(a) * rr, y, Math.cos(a) * rr * kz], a];
      }, box_ ? 0.018 : 0.022);
    }

    if (box_) {
      // Fitted lid: a hoop wall with a decorated top and a leather tab.
      const lidR = rT + 0.008;
      const lid = lathe([[lidR, H - 0.03], [lidR, H + 0.012], [lidR - 0.004, H + 0.014], [0, H + 0.014]], segs);
      lid.scale(1, 1, kz);
      b.add('lid', lid, 'bark', { shade: 1.05 });
      if (p.pattern !== 'none') {
        const rosette = lathe([[0.05, H + 0.0152], [0, H + 0.019]], 8);
        rosette.scale(1, 1, kz);
        b.add('lid_rosette', rosette, 'pattern');
        const edge = ring(lidR - 0.02, lidR - 0.012, H + 0.014, H + 0.016, segs);
        edge.scale(1, 1, kz);
        b.add('lid_border', edge, 'pattern');
      }
      b.add('lid_tab', rod([-0.03, H + 0.016, 0], [0.03, H + 0.016, 0], 0.006, 4), 'rim');
    } else {
      // Arched wooden bail tied to two bark ears.
      const pts: Vector3Tuple[] = [0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = Math.PI * (i / 6);
        return [-Math.cos(a) * (rT + 0.01), H + Math.sin(a) * 0.09, 0];
      });
      pts.slice(0, -1).forEach((a, i) => b.add(`bail_${i + 1}`, rod(a, pts[i + 1]!, 0.006, 4), 'rim'));
      for (const s of [-1, 1] as const) {
        b.add(`ear_${s < 0 ? 'l' : 'r'}`, box([0.012, 0.04, 0.03], [s * (rT + 0.006), H - 0.015, 0]), 'bark', { shade: 0.85 });
      }
    }
  } else if (p.form === 'bowl') {
    // One sheet folded up at the corners: a square tray, flaring out.
    const H = 0.06;
    const bottom = outline(4, 0.07, 0.07, 0, 0);
    const top = outline(4, 0.092, 0.092, H, 0);
    b.add('body', band(bottom, top), 'bark');
    const inside = band(outline(4, 0.088, 0.088, H, 0), outline(4, 0.066, 0.066, 0.004, 0));
    b.add('inside', inside, 'inside');
    b.add('floor', lathe([[0.066, 0.004], [0, 0.0041]], 4, Math.PI / 4), 'inside', { shade: 1.2 });
    b.add('base', lathe([[0, 0], [0.07, 0.0001]], 4, Math.PI / 4), 'bark', { shade: 0.8 });
    // The folded corners are sewn down along each edge.
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const lo: Vector3Tuple = [Math.sin(a) * 0.071, 0.004, Math.cos(a) * 0.071];
      const hi: Vector3Tuple = [Math.sin(a) * 0.093, H - 0.004, Math.cos(a) * 0.093];
      b.add(`corner_seam_${i + 1}`, rod(lo, hi, 0.003, 4), 'rim');
    }
    const rimTop = band(outline(4, 0.095, 0.095, H + 0.004, 0), outline(4, 0.095, 0.095, H - 0.008, 0));
    b.add('rim_hoop', rimTop, 'rim');
    if (p.pattern !== 'none') {
      const g = band(outline(4, 0.078, 0.078, 0.012, 0), outline(4, 0.084, 0.084, 0.022, 0));
      b.add('border_bottom', g, 'pattern');
    }
    if (p.pattern === 'rich') {
      motifs(4, (i) => {
        const a = (i * Math.PI) / 2;
        const r = 0.081 * Math.SQRT1_2 + 0.003; // middle of a side face at mid height
        return [[Math.sin(a) * r, H * 0.5, Math.cos(a) * r], a];
      }, 0.026);
    }
  } else {
    // Basket: square base rising to a round mouth.
    const H = 0.4;
    const n = 16;
    // Section at height fraction t: square at the base, round at the mouth.
    const at = (t: number, pad = 0, m = n) => outline(m, 0.1 + 0.03 * t + pad, 0.075 + 0.055 * t + pad, H * t, 1 - t);
    const rings: Vector3Tuple[][] = [0, 0.33, 0.66, 1].map((t) => at(t));
    rings.slice(0, -1).forEach((r, i) => b.add(`body_${i + 1}`, band(r, rings[i + 1]!), 'bark', { shade: 1 - 0.03 * i }));
    b.add('base', lathe([[0, 0], [0.1 * Math.SQRT2, 0.0001]], 4, Math.PI / 4).scale(1, 1, 0.75), 'bark', { shade: 0.8 });
    const mouth = outline(n, 0.126, 0.126, H, 0);
    b.add('inside', band(mouth, outline(n, 0.095, 0.07, 0.01, 0.9)), 'inside');
    const hoop = ring(0.124, 0.136, H - 0.02, H + 0.004, n);
    b.add('rim_hoop', hoop, 'rim');
    if (p.pattern !== 'none') {
      b.add('border_top', band(at(0.84, 0.004), at(0.89, 0.004)), 'pattern');
      b.add('border_bottom', band(at(0.05, 0.004), at(0.1, 0.004)), 'pattern');
    }
    if (p.pattern === 'rich') {
      const spots = at(0.5, 0.006, 8);
      motifs(8, (i) => [spots[i]!, (i / 8) * Math.PI * 2 + Math.PI / 4], 0.036);
    }
    // Carrying strap tied to the rim on two sides.
    for (const s of [-1, 1] as const) {
      b.add(`strap_${s < 0 ? 'l' : 'r'}`, rod([s * 0.13, H - 0.01, 0], [s * 0.1, H + 0.12, -0.04], 0.006, 4), 'rim');
    }
    b.add('strap_top', rod([-0.1, H + 0.12, -0.04], [0.1, H + 0.12, -0.04], 0.006, 4), 'rim');
  }

  if (p.size !== 1) b.scale(p.size);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
