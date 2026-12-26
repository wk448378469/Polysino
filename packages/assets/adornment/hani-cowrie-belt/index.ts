/**
 * Cowrie belt of the Hani (哈尼族贝壳腰带): two rows of shells sewn side by
 * side along a braided cloth strap that ends in two plaited ties.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center; the shells face up or outward and
 * the middle of the belt lies toward +Z.
 */
import { Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, loft, resolveParams, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hani-cowrie-belt', version: '0.1.0', category: 'adornment', ethnicGroups: ['hani'],
  name: { zh: '哈尼族贝壳腰带', en: 'Hani cowrie belt' },
  summary: {
    zh: '云南不靠海，贝壳要从很远的地方带进来，从前还当钱用过。这条腰带把一百多枚小贝壳一枚挨一枚地缝在布带上，排成两行，中间夹着一股布辫，两头再编成绳子系紧。腰间这一圈白，也是家底的象征。',
    en: 'Yunnan has no coast. Cowries came from far away and once served as money. Here more than a hundred small shells are sewn edge to edge along a cloth strap, in two rows with a braid between them, and the ends are plaited into ties. The band of white at the waist was also a sign of what a family owned.',
  },
  tags: ['云南', '思茅', '贝壳', '贝币', '腰带', 'Yunnan', 'Simao', 'cowrie', 'shell', 'belt'],
  dimensions: [0.5, 0.011, 0.28], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  display: {
    type: 'choice', default: 'laid', options: ['laid', 'tied'], affects: 'geometry',
    label: { zh: '陈列', en: 'Display' },
    optionLabels: { laid: { zh: '平铺', en: 'Laid flat' }, tied: { zh: '系成一圈', en: 'Tied' } },
    describe: { zh: '平铺在台面上，或像系在腰间那样围成一圈。', en: 'Spread on a table, or tied in a ring as at the waist.' },
  },
  length: {
    type: 'range', default: 0.6, min: 0.45, max: 0.7, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '贝壳段长', en: 'Shell section' },
    describe: { zh: '缝贝壳那一段的长度，按馆藏照片的比例推算约 60 厘米。', en: 'Length of the part sewn with shells, about 60 cm judging by the museum photograph.' },
  },
  shellColor: { type: 'color', default: '#efe6d2', label: { zh: '贝壳', en: 'Shells' }, describe: { zh: '白色，用久了泛黄。', en: 'White, yellowing with age.' } },
  clothColor: { type: 'color', default: '#8f7f62', label: { zh: '布带', en: 'Cloth' }, describe: { zh: '布带、布辫和系绳的颜色。', en: 'Color of the strap, the braid and the ties.' } },
});

export type HaniCowrieBeltParams = ParamValues<typeof params>;
export const presets = {
  laid: {}, tied: { display: 'tied' }, indigo: { clothColor: '#2c3550', shellColor: '#f6f1e6' },
} satisfies Record<string, Partial<HaniCowrieBeltParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  laid: { zh: '旧腰带', en: 'Well worn' }, tied: { zh: '系起', en: 'Tied' }, indigo: { zh: '青布', en: 'Indigo cloth' },
};

const HALF = 0.0195; // half the width of the strap
const PITCH = 0.0102; // one shell every centimeter
const CORD = 0.0045;

/** Points on an ellipse by arc length, measured from the front (+Z) toward +X. */
function ellipse(rx: number, rz: number) {
  const n = 720, xs: number[] = [0];
  const p = (i: number): [number, number] => [rx * Math.sin((i / n) * Math.PI * 2), rz * Math.cos((i / n) * Math.PI * 2)];
  for (let i = 1; i <= n; i++) xs.push(xs[i - 1]! + Math.hypot(p(i)[0] - p(i - 1)[0], p(i)[1] - p(i - 1)[1]));
  const total = xs[n]!;
  const at = (s: number) => {
    const q = ((s % total) + total) % total;
    const i = Math.max(1, xs.findIndex((v) => v >= q));
    const a = ((i - 1 + (q - xs[i - 1]!) / (xs[i]! - xs[i - 1]!)) / n) * Math.PI * 2;
    return { p: new Vector3(rx * Math.sin(a), 0, rz * Math.cos(a)), t: new Vector3(rx * Math.cos(a), 0, -rz * Math.sin(a)).normalize() };
  };
  return { total, at };
}

export function createAsset(input: Partial<HaniCowrieBeltParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('shell', p.shellColor).zone('cloth', p.clothColor);
  const L = p.length, tied = p.display === 'tied', k = L / 0.6;
  // Laid out, the belt keeps the oval of the museum photograph. Tied, it closes to a waist.
  const curve = tied ? ellipse(0.136 * k, 0.1 * k) : ellipse(0.23 * k, 0.128 * k);
  const up = new Vector3(0, 1, 0);

  // s runs along the strap, w across it, d out of its face.
  const at = (s: number, w: number, d: number): Vector3Tuple => {
    const { p: c, t } = curve.at(s);
    const out = new Vector3(-t.z, 0, t.x);
    const v = tied ? c.addScaledVector(up, HALF + w).addScaledVector(out, d) : c.addScaledVector(out, w).addScaledVector(up, 0.003 + d);
    return [v.x, v.y, v.z];
  };
  // A continuous strip or cord: neighbouring segments share their whole section.
  type Section = { w?: number; d: number; rx: number; ry: number };
  const run = (from: number, to: number, n: number, sides: number, f: (i: number) => Section) => {
    const rows = Array.from({ length: n + 1 }, (_, i) => {
      const s = from + ((to - from) * i) / n, { w = 0, d, rx, ry } = f(i);
      const flat = sides === 0; // 0 means a flat rectangular band
      return Array.from({ length: flat ? 4 : sides }, (_, j) => {
        const a = flat ? 0 : ((j + 0.5) / sides) * Math.PI * 2 - Math.PI / 2;
        const [x, y] = flat ? ([[1, -1], [1, 1], [-1, 1], [-1, -1]] as const)[j]! : [Math.cos(a), Math.sin(a)];
        return at(s, w + x * rx, d + y * ry);
      });
    });
    const faces: Vector3Tuple[][] = [rows[0]!.slice().reverse(), rows[n]!];
    for (let i = 0; i < n; i++) rows[i]!.forEach((q, j) => {
      const m = (j + 1) % rows[i]!.length;
      faces.push([q, rows[i]![m]!, rows[i + 1]![m]!, rows[i + 1]![j]!]);
    });
    return outward(faces, to > from);
  };
  // Along, across and out are right-handed in the ring but left-handed on the table.
  const outward = (faces: Vector3Tuple[][], forward = true) =>
    triMesh(faces.map((q) => (tied === forward ? q : q.slice().reverse())).flatMap((q) => q.slice(2).map((v, i) => [q[0]!, q[i + 1]!, v])));

  b.add('strap', run(-L / 2, L / 2, 30, 0, () => ({ d: -0.0015, rx: HALF, ry: 0.0015 })), 'cloth', { shade: 0.72 });
  b.add('braid', run(-L / 2, L / 2, 40, 3, (i) => ({ w: i % 2 ? 0.0008 : -0.0008, d: 0.001, rx: i % 2 ? 0.0034 : 0.0024, ry: i % 2 ? 0.0032 : 0.0024 })), 'cloth', { shade: 1.12 });

  // Each cowrie is a small humped oval, set aslant so that the two rows form shallow chevrons.
  const n = Math.floor((L - 0.012) / PITCH);
  const shells: BufferGeometry[] = [];
  for (const row of [-1, 1]) for (let i = 0; i < n; i++) {
    const s = (i - (n - 1) / 2) * PITCH;
    const wob = Math.sin(i * 12.9898 + row * 78.233) * 43758.5453, h = wob - Math.floor(wob);
    const len = 0.0088 + h * 0.0009, wide = 0.0045 + h * 0.0004, tall = 0.0062 + h * 0.001;
    const spot = (u: number, v: number, d: number) => at(s + v * wide + u * 0.0022, row * (0.0109 + u * len), d);
    const rim = [spot(-1, 0, 0), spot(-0.7, 0.85, 0), spot(0.72, 0.8, 0), spot(1, 0, 0), spot(0.72, -0.8, 0), spot(-0.7, -0.85, 0)];
    const [r0, r1] = [spot(-0.5, 0, tall), spot(0.55, 0, tall * 0.85)];
    const faces: Vector3Tuple[][] = [[rim[0]!, rim[1]!, r0], [rim[1]!, rim[2]!, r1], [rim[1]!, r1, r0], [rim[2]!, rim[3]!, r1], [rim[3]!, rim[4]!, r1], [rim[4]!, rim[5]!, r0], [rim[4]!, r0, r1], [rim[5]!, rim[0]!, r0]];
    shells.push(outward(faces, row > 0));
  }
  b.add('shells', combine(shells), 'shell');

  // Plaited ties: the cross-section swells and shrinks with every turn of the plait.
  const knots = (i: number) => (i % 2 ? CORD : CORD * 0.72);
  if (tied) {
    const back = curve.total / 2;
    for (const e of [-1, 1]) b.add(e < 0 ? 'tie_left' : 'tie_right', run(e * (L / 2 - 0.006), e * back, 8, 4, (i) => ({ d: 0, rx: knots(i), ry: knots(i) })), 'cloth');
    const z = -0.1 * k;
    b.add('knot', lathe([[0, -0.011], [0.0095, -0.004], [0.0095, 0.004], [0, 0.011]], 6).translate(0, HALF, z - 0.002), 'cloth', { shade: 0.9 });
    const path: Vector3Tuple[] = [[0.004, HALF, z - 0.004], [0.016, 0.017, z - 0.017], [0.026, 0.009, z - 0.032], [0.034, CORD, z - 0.052], [0.04, CORD, z - 0.075], [0.043, CORD, z - 0.1], [0.044, CORD, z - 0.125]];
    for (const e of [-1, 1]) b.add(e < 0 ? 'tail_left' : 'tail_right', loft(path.map(([x, y, q], i) => ({ at: [e * x, y, q] as Vector3Tuple, rx: knots(i), ry: knots(i) })), { sides: 4 }), 'cloth');
  } else {
    // The ends lie side by side without meeting; the right one is folded back into a thick loop.
    const end = curve.total / 2 - 0.018;
    b.add('tie_left', run(-(L / 2 - 0.006), -end, 20, 4, (i) => ({ d: CORD - 0.003, rx: knots(i), ry: knots(i) })), 'cloth');
    b.add('tie_right', run(L / 2 - 0.006, end, 20, 4, (i) => ({ d: CORD * (i > 16 ? 1.45 : 1) - 0.003, rx: knots(i) * (i > 16 ? 1.45 : 1), ry: knots(i) * (i > 16 ? 1.45 : 1) })), 'cloth');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p, shells: n * 2 });
}

export default createAsset;
