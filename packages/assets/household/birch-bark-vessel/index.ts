/**
 * Birch-bark vessels (桦皮器) of the Oroqen: lidded buckets, boxes and deep
 * baskets, and bowls folded from one sheet, sewn with horsehair or sinew and
 * decorated with key frets and cloud scrolls punched in with bone tools.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  lerp,
  loft,
  quadMesh,
  resolveParams,
  spiral,
  surfaceRibbon,
  triMesh,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'birch-bark-vessel',
  version: '0.2.0',
  category: 'household',
  ethnicGroups: ['oroqen'],
  name: { zh: '桦皮器', en: 'Birch-bark vessel' },
  summary: {
    zh: '鄂伦春族用桦树皮做的桶、盒、碗、篓：桦皮蒸软后卷合或折角成型，用马尾、兽筋线缝合，口沿加衬加固，盖子用皮条系住，表面用骨锥压出云卷纹、回纹等花纹。鄂伦春人不做陶器，桦皮器就是日常的盛器。',
    en: 'Oroqen buckets, boxes, bowls and baskets of birch bark: steamed bark rolled or folded into shape, sewn with horsehair or sinew, rims stiffened with a second layer or a wooden hoop, lids tied on with thongs, and decorated with cloud scrolls and key patterns punched in with a bone tool. The Oroqen made no pottery; birch bark was their everyday ware.',
  },
  tags: ['household', 'vessel', 'container', 'birch-bark', 'pattern', 'ich'],
  dimensions: [0.186, 0.352, 0.186],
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
      bowl: { zh: '桦皮碗', en: 'Folded bowl' },
      basket: { zh: '桦皮篓', en: 'Basket' },
    },
    affects: 'geometry',
    label: { zh: '器型', en: 'Form' },
    describe: {
      zh: '桶：卷成下大上小的高筒，接缝剪成锯齿互相咬住。盒：扁长带平盖，盛针线、首饰。碗：一整块桦皮折起四角，方底，木圈把口绷圆。篓：方底圆口，前面穿一根提绳。',
      en: 'Bucket: a tall tube, wider at the foot, its seam cut into saw teeth that lock together. Box: long and low with a flat lid, for sewing kit or jewelry. Bowl: one sheet with the corners folded in, square below and drawn round by a wooden hoop. Basket: square at the foot and round at the mouth, with a carrying cord.',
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
      zh: '整体缩放。默认尺寸：桶连提手高约 35 厘米，盒长约 26 厘米，碗口径约 16 厘米，篓高约 25 厘米。',
      en: 'Overall scale. Defaults: bucket about 35 cm high with its handle, box about 26 cm long, bowl about 16 cm across, basket about 25 cm high.',
    },
  },
  pattern: {
    type: 'choice',
    default: 'rich',
    options: ['none', 'bands', 'rich'],
    optionLabels: {
      none: { zh: '素面', en: 'Plain' },
      bands: { zh: '只有边饰', en: 'Borders only' },
      rich: { zh: '满饰', en: 'Full pattern' },
    },
    affects: 'geometry',
    label: { zh: '纹样', en: 'Pattern' },
    describe: {
      zh: '口沿下压一圈回纹，底边是一排云卷纹，盖面也压花。盒身压水波纹。碗通常不压花，这一项对碗不起作用。',
      en: 'A key fret runs under the mouth, cloud scrolls rise from the foot and the lid is patterned too; boxes carry wave lines. Bowls are left plain, so this has no effect on them.',
    },
  },
  lid: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '盖子', en: 'Lid' },
    describe: { zh: '平盖比口沿略宽，用皮条系住。取下盖子可以看见内衬和里面。碗没有盖。', en: 'A flat lid a little wider than the mouth, tied on with thongs. Take it off to see the lining and the inside. Bowls have none.' },
  },
  barkColor: {
    type: 'color',
    default: '#bd8449',
    label: { zh: '桦皮', en: 'Birch bark' },
    describe: { zh: '刮去白皮后的桦树皮颜色（浅黄到橙褐，用久了变深褐）。', en: 'Scraped birch bark: light yellow to orange-brown, darkening with use.' },
  },
  patternColor: {
    type: 'color',
    default: '#33231b',
    label: { zh: '纹样', en: 'Pattern' },
    describe: {
      zh: '压花凹槽和饰带的颜色。传统多填红、黄、黑三色；红为姑娘之喜，黄为男子之喜，蓝、白与丧事有关，喜庆器物不用。',
      en: 'Color of the pressed lines and bands. Traditionally red, yellow and black: red for a girl’s joy, yellow for a man’s; blue and white are tied to mourning and are not used on festive pieces.',
    },
  },
  rimColor: {
    type: 'color',
    default: '#7a5a3a',
    label: { zh: '皮条、木圈', en: 'Thongs and hoop' },
    describe: { zh: '皮条、提绳、盖上提手和碗口木圈的颜色。', en: 'Color of the thongs, cords, lid handle and the hoop of the bowl.' },
  },
});

export type BirchBarkVesselParams = ParamValues<typeof params>;

export const presets = {
  natural: {},
  basket: { form: 'basket', barkColor: '#c9924f' },
  box: { form: 'box', barkColor: '#a9763f' },
  bowl: { form: 'bowl', barkColor: '#b9834f', rimColor: '#c99a58' },
  redDyed: { patternColor: '#a2382a' },
  aged: { barkColor: '#8e5d36', patternColor: '#2f1d12', rimColor: '#5e452c' },
} satisfies Record<string, Partial<BirchBarkVesselParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  natural: { zh: '刺花桶', en: 'Patterned bucket' },
  basket: { zh: '方底篓', en: 'Square-footed basket' },
  box: { zh: '长盒', en: 'Long box' },
  bowl: { zh: '折角碗', en: 'Folded bowl' },
  redDyed: { zh: '红色纹样', en: 'Red pattern' },
  aged: { zh: '旧器', en: 'Aged' },
};

type Outline = (u: number) => [number, number];
const TAU = Math.PI * 2;

/** Plan of a vessel (u runs once around from the front): a circle (k = 0) drawn out toward a square (k = 1). */
const rounded = (rx: number, rz: number, k = 0): Outline => (u) => {
  const [x, z] = [Math.sin(u), Math.cos(u)];
  const [ax, az] = [Math.abs(x), Math.abs(z)], e = 2 / (1 - 0.8 * k);
  const f = k === 1 ? 1 / Math.max(ax, az) : (ax ** e + az ** e) ** (-1 / e);
  return [x * rx * f, z * rz * f];
};
/** Two straight sides joined by half circles, measured evenly along the edge. */
const oblong = (half: number, r: number): Outline => (u) => {
  const total = 4 * half + TAU * r;
  let d = ((((u / TAU) % 1) + 1) % 1) * total;
  if (d < half) return [d, r];
  d -= half;
  if (d < Math.PI * r) return [half + Math.sin(d / r) * r, Math.cos(d / r) * r];
  d -= Math.PI * r;
  if (d < 2 * half) return [half - d, -r];
  d -= 2 * half;
  if (d < Math.PI * r) return [-half - Math.sin(d / r) * r, -Math.cos(d / r) * r];
  return [-half + d - Math.PI * r, r];
};
/** Move an outline outward (or inward) by about `d`. */
const grow = (o: Outline, d: number): Outline => (u) => { const [x, z] = o(u); const l = Math.hypot(x, z) || 1; return [x + (x / l) * d, z + (z / l) * d]; };

const STEPS = 24;
const loop = (o: Outline, y: number, n = STEPS): Vector3Tuple[] => Array.from({ length: n }, (_, i) => { const [x, z] = o((i / n) * TAU); return [x, y, z]; });
/** Join closed loops in order; faces look outward when the loops climb. */
const wall = (...loops: Vector3Tuple[][]) => quadMesh(loops.slice(1).flatMap((b, k) => {
  const a = loops[k]!;
  return a.map((_, i) => { const j = (i + 1) % a.length; return [a[i]!, a[j]!, b[j]!, b[i]!]; });
}));
const cap = (ringPts: Vector3Tuple[], up: boolean) => {
  const y = ringPts[0]![1];
  return triMesh(ringPts.map((q, i) => { const w = ringPts[(i + 1) % ringPts.length]!; return up ? [[0, y, 0], q, w] : [[0, y, 0], w, q]; }));
};

export function createAsset(input: Partial<BirchBarkVesselParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('bark', p.barkColor)
    .zone('pattern', p.patternColor)
    .zone('rim', p.rimColor)
    .zone('inside', '#a97a49');
  const bowl = p.form === 'bowl', box_ = p.form === 'box', bucket = p.form === 'bucket';

  // Height of the bark wall, and the plan at the foot and at the mouth.
  const [H, foot, mouth]: [number, Outline, Outline] = bowl ? [0.052, rounded(0.036, 0.036, 1), rounded(0.077, 0.077)]
    : box_ ? [0.052, oblong(0.075, 0.05), oblong(0.075, 0.049)]
      : bucket ? [0.285, rounded(0.09, 0.09), rounded(0.076, 0.076)]
        : [0.215, rounded(0.098, 0.088, 0.62), rounded(0.108, 0.094, 0.08)];
  const T = 0.003;
  const plan = (t: number, d = 0): Outline => (u) => {
    const [a, c] = [foot(u), mouth(u)];
    return grow((() => [lerp(a[0], c[0], t), lerp(a[1], c[1], t)]) as Outline, d)(u);
  };
  const side: SurfacePoint = (u, y) => { const [x, z] = plan(y / H)(u); return [x, y, z]; };

  const levels = bowl || box_ ? [0, 1] : [0, 0.5, 1];
  b.add('body', combine([wall(...levels.map((t) => loop(plan(t), H * t)), loop(plan(1, -T), H)), cap(loop(plan(0), 0), false)]), 'bark');
  const inner = levels.slice().reverse().map((t) => loop(plan(t, -T), Math.max(0.0035, H * t)));
  const top = H + (bowl ? 0 : box_ ? 0.012 : 0.026);
  b.add('inside', combine([wall(...(bowl ? inner : [loop(plan(1, -2 * T), top), loop(plan(1, -2 * T), H - 0.02), ...inner.slice(1)])), cap(inner.at(-1)!, true)]), 'inside');

  // Long running stitches: short dashes pushed through the bark.
  const stitches = (surface: SurfacePoint, y: number, n: number, slant: number) => combine(Array.from({ length: n }, (_, i) => {
    const u = ((i + 0.5) / n) * TAU, w = 0.045;
    return surfaceRibbon(surface, [[u - w, y - slant], [u + w, y + slant]], 0.0014, 0.0006);
  }));

  if (bowl) {
    // One square sheet: the base stays square, the corners fold in, and a wooden hoop draws the mouth round.
    b.add('rim_hoop', wall(loop(plan(0.82, 0.0002), H - 0.012), loop(plan(1, 0.003), H - 0.012), loop(plan(1, 0.003), H + 0.0015), loop(plan(1, -T - 0.0015), H + 0.0015), loop(plan(1, -T - 0.0015), H - 0.008), loop(plan(0.86, -T + 0.0004), H - 0.008)), 'rim');
    const hoop: SurfacePoint = (u, y) => { const [x, z] = plan(1, 0.003)(u); return [x, y, z]; };
    b.add('stitches', stitches(hoop, H - 0.005, 14, 0.0008), 'pattern');
    b.add('corner_folds', combine([0, 1, 2, 3].flatMap((i) => [-1, 1].map((s) => {
      const u = Math.PI / 4 + (i * Math.PI) / 2;
      return surfaceRibbon(side, [[u, 0.001], [u + s * 0.17, H * 0.42], [u + s * 0.3, H - 0.012]], 0.0014, 0.0005);
    }))), 'pattern');
  } else {
    // A second layer lines the mouth and stands above it, so that the lid has something to close over.
    b.add('collar', wall(loop(plan(1, -T), H - 0.001), loop(plan(1, -T), top), loop(plan(1, -2 * T), top)), 'bark', { shade: 1.2 });
    const lining: SurfacePoint = (u, y) => { const [x, z] = plan(1, -T)(u); return [x, y, z]; };
    b.add('stitches', stitches(lining, box_ ? H + 0.004 : H + 0.013, 16, box_ ? 0.0012 : 0.003), 'pattern');
    b.add('foot_strip', wall(loop(plan(0, 0.0002), 0.0002), loop(plan(0, 0.0028), 0.0004), loop(plan(0, 0.0024), box_ ? 0.007 : 0.011), loop(plan(0, -0.0012), box_ ? 0.008 : 0.012)), 'bark', { shade: 0.82 });

    // Where the sheet closes: saw teeth locked into each other on the bucket, a plain lap on the rest.
    const seam = bucket ? -0.8 : -0.95;
    const teeth = bucket ? 13 : 2;
    b.add('seam', surfaceRibbon(side, Array.from({ length: teeth }, (_, i) => [seam + (bucket ? (i % 2 ? 0.14 : -0.14) : 0), lerp(0.013, H - 0.001, i / (teeth - 1))] as [number, number]), 0.0018, 0.0008), 'pattern', { shade: 0.8 });

    if (p.pattern !== 'none' && !box_) {
      // Key fret under the mouth: pale raised lines on a darkened band.
      const [y0, y1] = [H - 0.045, H - 0.014], n = 9;
      b.add('fret_band', wall(loop(plan(y0 / H, 0.0002), y0), loop(plan(y0 / H, 0.0009), y0 + 0.0003), loop(plan(y1 / H, 0.0009), y1 - 0.0003), loop(plan(y1 / H, 0.0002), y1)), 'pattern');
      const face: SurfacePoint = (u, y) => { const [x, z] = plan(y / H, 0.0009)(u); return [x, y, z]; };
      const [lo, hi, w] = [y0 + 0.007, y1 - 0.007, TAU / n];
      b.add('fret_lines', combine([
        ...Array.from({ length: n }, (_, i) => {
          const u = seam + i * w;
          return surfaceRibbon(face, [[u + w * 0.06, lo], [u + w * 0.42, lo], [u + w * 0.62, hi], [u + w * 0.98, hi]], 0.0034, 0.0006);
        }),
        ...[y0 + 0.0018, y1 - 0.0018].map((y) => wall(loop(plan(y / H, 0.0014), y - 0.0011), loop(plan(y / H, 0.0014), y + 0.0011))),
      ]), 'bark', { shade: 1.3 });
    }
    if (p.pattern === 'rich' && !box_) {
      // Cloud heads rising from a dark ground along the foot, one to each fifth of the wall.
      const n = 5, w = TAU / n, base = 0.014, m = 40;
      const crest = (u: number) => base + 0.014 + 0.007 * Math.cos((u - seam) * n);
      const g = Array.from({ length: m }, (_, i): Vector3Tuple[] => {
        const at = (k: number, y: (u: number) => number): Vector3Tuple => { const u = (k / m) * TAU, h = y(u), [x, z] = plan(h / H, 0.0011)(u); return [x, h, z]; };
        return [at(i, () => base), at(i + 1, () => base), at(i + 1, crest), at(i, crest)];
      });
      b.add('cloud_ground', quadMesh(g), 'pattern');
      const k = H * (bucket ? 0.2 : 0.23);
      const clouds = Array.from({ length: n }, (_, i) => seam + (i + 0.5) * w).flatMap((u) => [-1, 1].map((s) => surfaceRibbon(side, ([
        [0.02, 0.0], [0.2, 0.06], [0.36, 0.24], [0.4, 0.5], [0.3, 0.72], [0.17, 0.66], [0.16, 0.48], [0.26, 0.42],
      ] as const).map(([du, dy]) => [u + s * du * w, base + 0.012 + dy * k] as [number, number]), 0.0052, 0.0015)));
      const crowns = Array.from({ length: n }, (_, i) => seam + (i + 0.5) * w).map((u) => surfaceRibbon(side, ([
        [-0.27, 0.76], [-0.16, 0.98], [-0.05, 0.86], [0, 1.02], [0.05, 0.86], [0.16, 0.98], [0.27, 0.76],
      ] as const).map(([du, dy]) => [u + du * w, base + 0.012 + dy * k] as [number, number]), 0.0046, 0.0015));
      b.add('clouds', combine([...clouds, ...crowns]), 'pattern');
    }
    if (p.pattern !== 'none' && box_) {
      const wave = (y: number, amp: number, n: number) => surfaceRibbon(side, Array.from({ length: n * 4 + 1 }, (_, i) => [seam + (i / (n * 4)) * TAU, y + Math.sin((i * Math.PI) / 2) * amp] as [number, number]), 0.0022, 0.0009);
      b.add('wave_lines', combine([wave(0.021, 0.0036, 13), ...(p.pattern === 'rich' ? [wave(0.034, 0.0036, 13)] : [])]), 'pattern');
    }

    // Flat lid, wider than the mouth, tied on with thongs.
    const edge = plan(1, box_ ? 0.004 : 0.007);
    const lidTop = top + 0.0055;
    if (p.lid) {
      b.add('lid', combine([cap(loop(edge, top - 0.0002), false), wall(loop(edge, top - 0.0002), loop(edge, lidTop - 0.001), loop(grow(edge, -0.002), lidTop)), cap(loop(grow(edge, -0.002), lidTop), true)]), 'bark', { shade: 0.94 });
      const lidAt: SurfacePoint = (x, z) => [x, lidTop, -z];
      if (p.pattern !== 'none') b.add('lid_border', wall(loop(grow(edge, -0.0075), lidTop + 0.0006), loop(grow(edge, -0.0105), lidTop + 0.0006)), 'pattern');
      if (p.pattern === 'rich') {
        const lines: BufferGeometry[] = [];
        if (box_) {
          // Two strands crossing along the length make a chain of linked loops.
          for (const s of [-1, 1]) lines.push(surfaceRibbon(lidAt, Array.from({ length: 25 }, (_, i) => [lerp(-0.096, 0.096, i / 24), s * 0.021 * Math.sin((i / 24) * Math.PI * 5)] as [number, number]), 0.0032, 0.0007 + s * 0.0001));
        } else {
          const R = bucket ? 0.026 : 0.034;
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) lines.push(surfaceRibbon(lidAt, spiral(0, 0, R * 0.92, R * 0.18, Math.PI * 1.25, 1.75, 14).map(([x, z]) => [sx * (x + R * 1.02), sz * (z + R * 0.98)] as [number, number]), 0.0034, 0.0007));
        }
        b.add('lid_pattern', combine(lines), 'pattern');
      }
      if (bucket) {
        // An arched strap of bark to lift the lid by.
        const strap = loft(([[-0.02, -0.003], [-0.019, 0.02], [-0.011, 0.034], [0.011, 0.034], [0.019, 0.02], [0.02, -0.003]] as const).map(([x, y]) => ({ at: [x, lidTop + y, 0] as Vector3Tuple, rx: 0.008, ry: 0.0014 })), { side: [0, 0, 1], rect: true });
        b.add('lid_handle', strap, 'rim');
      }
    }
    // Thongs through the mouth at both ends; one end is left hanging.
    const thong = (pts: Vector3Tuple[], r0 = 0.0021) => loft(pts.map((at) => ({ at, rx: r0, ry: r0 })), { sides: 4, side: [0, 0, 1] });
    const x0 = plan(1)(Math.PI / 2)[0], lift = p.lid ? lidTop + 0.004 : top + 0.004;
    const hole = H - (box_ ? 0.006 : 0.008);
    b.add('ties', combine([-1, 1].map((s) => thong([
      [s * (x0 - 0.004), hole, 0], [s * (x0 + 0.01), hole + 0.004, 0], [s * (x0 + 0.0125), (hole + lift) / 2, 0], [s * (x0 + 0.004), lift, 0], [s * (x0 - 0.006), lift - 0.0075, 0],
    ]))), 'rim');
    b.add('tie_ends', combine([0, 1].map((i) => thong([
      [x0 + 0.0105, hole + 0.005, 0], [x0 + 0.014, hole - 0.012, 0.004 + i * 0.006], [x0 + 0.0125 + i * 0.003, hole - (box_ ? 0.036 : 0.07) - i * 0.006, 0.006 + i * 0.009],
    ], 0.0018))), 'rim', { shade: 0.85 });
    if (p.form === 'basket') {
      // Carrying cord: a long loop knotted through two holes in the front.
      const cord = [[-0.3, H - 0.004], [-0.31, H - 0.03], [-0.27, H - 0.09], [-0.12, H - 0.122], [0.12, H - 0.122], [0.27, H - 0.09], [0.31, H - 0.03], [0.3, H - 0.004]].map(([u, y]) => { const [x, z] = plan(y! / H, 0.0034)(u!); return [x, y!, z] as Vector3Tuple; });
      const inn = (u: number): Vector3Tuple => { const [x, z] = plan(1, -0.004)(u); return [x, H - 0.003, z]; };
      b.add('carrying_cord', thong([inn(-0.3), ...cord, inn(0.3)], 0.0026), 'rim', { shade: 0.9 });
    }
  }

  if (p.size !== 1) b.scale(p.size);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
