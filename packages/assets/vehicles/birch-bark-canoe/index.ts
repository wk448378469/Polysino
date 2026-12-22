/**
 * Birch-bark canoe (桦皮船) of the Oroqen and Evenki: a light, low, open hull
 * of birch bark over a pine frame, pointed and slightly raised at both ends,
 * light enough for one person to carry. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The hull runs along X (it is the same
 * at both ends); the paddle and pole lie inside across the thwarts.
 */
import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  defineParams,
  lerp,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type LoftSection,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'birch-bark-canoe',
  version: '0.2.0',
  category: 'vehicles',
  ethnicGroups: ['oroqen', 'evenki'],
  name: { zh: '桦皮船', en: 'Birch-bark canoe' },
  summary: {
    zh: '鄂伦春族夏季渡河、捕鱼和水上狩猎用的小船：樟子松做骨架，外包桦树皮，接缝涂松脂，不用一根铁钉。船身矮而扁，两头尖、微微上翘，前后对称，一个人就能扛着走。',
    en: 'The small boat the Oroqen use in summer to cross rivers, fish and hunt on the water: a pine frame covered with birch bark, seams sealed with pine resin, without a single iron nail. The hull is low and flat, pointed and slightly raised at both ends, the same fore and aft, and light enough for one person to carry.',
  },
  tags: ['vehicle', 'boat', 'canoe', 'birch-bark', 'hunting', 'fishing', 'ich'],
  dimensions: [5.031, 0.4, 0.744],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 5,
    min: 3,
    max: 8,
    step: 0.1,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '船长', en: 'Length' },
    describe: {
      zh: '一般长 4–6 米，载两三人；小的两三米，大的七八米。',
      en: 'Usually 4–6 m, carrying two or three people; small ones are 2–3 m, large ones 7–8 m.',
    },
  },
  width: {
    type: 'range',
    default: 0.72,
    min: 0.6,
    max: 1,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '船宽', en: 'Beam' },
    describe: { zh: '最宽处一般 0.7–0.8 米，不到 1 米。', en: 'Usually 0.7–0.8 m at the widest, always under 1 m.' },
  },
  tipRise: {
    type: 'range',
    default: 0.18,
    min: 0.08,
    max: 0.35,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '两头翘起', en: 'End rise' },
    describe: {
      zh: '船身中部只有 20 厘米左右高，两头尖细、微微上翘，不像北美独木舟那样高高卷起。',
      en: 'The hull is only about 20 cm deep amidships; the ends are slender and rise only slightly, never curling up high like North American canoes.',
    },
  },
  seams: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '松脂接缝', en: 'Resin seams' },
    describe: {
      zh: '几大张桦皮拼接的地方涂松脂、用火烤化渗实，呈深色的横带。',
      en: 'Where the large sheets of bark join, the seams are painted with pine resin and melted in with fire, leaving dark bands.',
    },
  },
  paddle: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '双叶桨与撑杆', en: 'Paddle and pole' },
    describe: {
      zh: '一根中段握持、两头有桨叶的双叶桨，和一根浅滩撑船用的撑杆。',
      en: 'A double-bladed paddle held in the middle, and a pole for pushing off in shallows.',
    },
  },
  barkColor: {
    type: 'color',
    default: '#c6a774',
    label: { zh: '桦皮', en: 'Birch bark' },
    describe: { zh: '刮去白色外皮后的桦树皮颜色（米黄到浅褐）。', en: 'Birch bark with the white outer layer scraped off: cream to light brown.' },
  },
  frameColor: {
    type: 'color',
    default: '#a9824f',
    label: { zh: '木骨', en: 'Frame' },
    describe: { zh: '樟子松船帮、肋条和横撑的颜色。', en: 'Color of the pine gunwales, ribs and thwarts.' },
  },
  resinColor: {
    type: 'color',
    default: '#3b2a1d',
    label: { zh: '松脂', en: 'Resin' },
    describe: { zh: '接缝和船头处松脂的颜色。', en: 'Color of the pine resin on the seams and ends.' },
  },
});

export type BirchBarkCanoeParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  weathered: { barkColor: '#a88d63', frameColor: '#8a6a44' },
  hunter: { length: 4, width: 0.66, tipRise: 0.14 },
  long: { length: 7.7, width: 0.72 },
} satisfies Record<string, Partial<BirchBarkCanoeParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  weathered: { zh: '旧船', en: 'Weathered' },
  hunter: { zh: '小型猎船', en: 'Small hunting canoe' },
  long: { zh: '长船', en: 'Long canoe' },
};

const ROWS = 14; // stations along the hull
const PHI = [-90, -60, -30, 0, 30, 60, 90].map((d) => (d * Math.PI) / 180); // around the section

const add = (a: Vector3Tuple, d: Vector3Tuple): Vector3Tuple => [a[0] + d[0], a[1] + d[1], a[2] + d[2]];

export function createAsset(input: Partial<BirchBarkCanoeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('bark', p.barkColor)
    .zone('frame', p.frameColor)
    .zone('resin', p.resinColor);

  const L = p.length;
  const D = 0.2; // depth amidships
  const thick = 0.012;
  const xAt = (t: number) => (t * L) / 2; // t in [-1, 1]
  // Leaf-shaped plan: widest amidships, drawn to a point at each end.
  const halfW = (t: number) => (p.width / 2) * Math.max(0, 1 - Math.pow(Math.abs(t), 1.7));
  const rim = (t: number) => D + p.tipRise * Math.pow(Math.abs(t), 3);
  // The bottom sweeps up toward each end to meet the raised tip in a point.
  const keel = (t: number) => (rim(t) - 0.05) * Math.pow(Math.abs(t), 3.2);

  /** Point on the section at station t, around-angle phi; inset > 0 moves it inside the hull. */
  const point = (t: number, phi: number, inset = 0): Vector3Tuple => {
    const w = Math.max(0, halfW(t) - inset);
    const s = Math.sign(phi) * Math.pow(Math.abs(Math.sin(phi)), 0.5);
    const lift = 1 - Math.pow(Math.cos(phi), 0.35);
    const bot = keel(t) + inset;
    return [xAt(t), bot + (rim(t) - bot) * lift, w * s];
  };
  const ts = Array.from({ length: ROWS + 1 }, (_, i) => -1 + (2 * i) / ROWS);

  // Hull skin, outside and inside (the inside wound the other way).
  const skin = (inset: number, flip: boolean) => {
    const pos: number[] = [];
    const idx: number[] = [];
    for (const t of ts) for (const phi of PHI) pos.push(...point(t, phi, inset));
    const m = PHI.length;
    for (let i = 0; i < ROWS; i++) {
      for (let j = 0; j < m - 1; j++) {
        const a = i * m + j;
        const bq = (i + 1) * m + j;
        const c = (i + 1) * m + j + 1;
        const d = i * m + j + 1;
        if (flip) idx.push(a, c, bq, a, d, c);
        else idx.push(a, bq, c, a, c, d);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setIndex(idx);
    return g;
  };
  b.add('hull', skin(0, false), 'bark');
  b.add('hull_inside', skin(thick, true), 'bark', { shade: 0.82 });

  // The faceted hull as drawn: everything fixed to the bark follows this, not the curve.
  const onHull = (t: number, phi: number, inset: number): Vector3Tuple => {
    const u = ((t + 1) / 2) * ROWS, i = Math.min(ROWS - 1, Math.floor(u));
    const v = (phi - PHI[0]!) / (PHI[1]! - PHI[0]!), j = Math.min(PHI.length - 2, Math.max(0, Math.floor(v)));
    const mix = (a: Vector3Tuple, c: Vector3Tuple, k: number) => a.map((q, n) => lerp(q, c[n]!, k)) as Vector3Tuple;
    const row = (n: number) => mix(point(ts[n]!, PHI[j]!, inset), point(ts[n]!, PHI[j + 1]!, inset), v - j);
    return mix(row(i), row(i + 1), u - i);
  };

  // Gunwales: pine boards clamping the bark edge all around.
  for (const [side, phi] of [['l', PHI[0]!], ['r', PHI[PHI.length - 1]!]] as const) {
    const secs: LoftSection[] = ts.map((t) => ({ at: add(point(t, phi, thick / 2), [0, -0.016, 0]), rx: 0.018, ry: 0.024 }));
    b.add(`gunwale_${side}`, loft(secs, { rect: true, side: [0, 0, 1] }), 'frame');
  }

  // Lengthwise floor strips on the bark, close-set ribs over them, four thwarts.
  const stripTs = ts.filter((t) => Math.abs(t) < 0.8);
  [-24, -9, 9, 24].forEach((deg, k) => {
    const phi = (deg * Math.PI) / 180;
    const secs: LoftSection[] = stripTs.filter((_, i) => i % 2 === 1 || i === 0 || i === stripTs.length - 1).map((t) => {
      // Thick enough to carry the ribs, which run level across the shallow V of the floor.
      const lift = point(t, PHI[4]!)[1] - point(t, 0)[1];
      const h = (1 - Math.abs(deg) / 30) * lift + 0.012;
      return { at: add(onHull(t, phi, thick), [0, h / 2 - 0.002, 0]), rx: 0.018, ry: h / 2 };
    });
    b.add(`floor_strip_${k + 1}`, loft(secs, { rect: true, side: [0, 0, 1] }), 'frame', { shade: 0.86 });
  });
  const ribN = Math.min(17, Math.round(L / 0.29));
  const RIB_PHI = [-90, -60, -30, 30, 60, 90].map((d) => (d * Math.PI) / 180);
  for (let k = 0; k < ribN; k++) {
    const t = -0.8 + (1.6 * k) / (ribN - 1);
    const secs: LoftSection[] = RIB_PHI.map((phi) => ({ at: onHull(t, phi, thick + 0.012), rx: 0.024, ry: 0.004 }));
    b.add(`rib_${k + 1}`, loft(secs, { side: [1, 0, 0], rect: true }), 'frame', { shade: k % 2 ? 0.92 : 0.98 });
  }
  [-0.55, -0.18, 0.18, 0.55].forEach((t, k) => {
    b.add(`thwart_${k + 1}`, box([0.05, 0.02, halfW(t) * 2 - 0.02], [xAt(t), rim(t) - 0.03, 0]), 'frame', { shade: 0.95 });
  });

  // Solid pine tips where the two gunwales meet.
  for (const [k, e] of [['a', -1], ['b', 1]] as const) {
    const secs: LoftSection[] = [0.93, 1.004].map((q) => ({ at: [xAt(q * e), rim(q) - 0.014, 0] as Vector3Tuple, rx: halfW(Math.min(1, q)) + 0.019, ry: 0.027 }));
    b.add(`tip_${k}`, loft(secs, { rect: true, side: [0, 0, 1] }), 'frame', { shade: 1.04 });
  }

  // Resin over the joins of the four bark sheets.
  if (p.seams) {
    [-0.43, 0, 0.43].forEach((t, k) => {
      const secs: LoftSection[] = PHI.map((phi) => ({ at: onHull(t, phi, -0.002), rx: 0.03, ry: 0.003 }));
      b.add(`seam_${k + 1}`, loft(secs, { side: [1, 0, 0], rect: true }), 'resin');
    });
  }

  if (p.paddle) {
    // Double-bladed paddle and a pushing pole lying on the two middle thwarts.
    const top = rim(0.18) - 0.02;
    const pl = Math.min(2.6, L * 0.52); // short enough to clear the higher outer thwarts
    const bl = pl * 0.22;
    b.add('paddle_shaft', rod([-pl / 2 + bl * 0.6, top + 0.016, 0.07], [pl / 2 - bl * 0.6, top + 0.016, 0.07], 0.017, 5), 'frame', { shade: 1.1 });
    for (const e of [-1, 1] as const) {
      const secs: LoftSection[] = ([[1, 0.018], [0.7, 0.05], [0.1, 0.055], [0, 0.035]] as const).map(([q, w]) => ({ at: [e * (pl / 2 - bl * q), top + 0.016, 0.07] as Vector3Tuple, rx: w, ry: 0.008 }));
      b.add(`paddle_blade_${e < 0 ? 'a' : 'b'}`, loft(secs, { rect: true, side: [0, 0, 1] }), 'frame', { shade: 1.1 });
    }
    b.add('push_pole', rod([-pl / 2, top + 0.013, -0.12], [pl / 2, top + 0.013, -0.15], 0.016, 5, 0.014), 'frame', { shade: 0.8 });
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
