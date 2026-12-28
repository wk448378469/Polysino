/**
 * Butter-tea churn (酥油茶桶): a tall, narrow stave barrel bound with metal
 * hoops, and a plunger whose round board has four holes.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeShape,
  lathe,
  lerp,
  loft,
  resolveParams,
  ring,
  triMesh,
  rod,
  shapeFrom,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tibetan-tea-churn',
  version: '0.3.0',
  category: 'household',
  ethnicGroups: ['tibetan'],
  name: { zh: '酥油茶桶', en: 'Butter-tea churn' },
  nativeName: 'མདོང་མོ',
  summary: {
    zh: '藏族家庭打酥油茶的细长木桶。桶身用木板围成，箍着几道起棱的铜皮，上下两端包铜，铜边剪成云头；搅拌器是一根长木柄，下端装一块凿有四个孔的圆板。把茶汁、酥油和盐倒进桶里，上下抽打，就成了酥油茶。',
    en: 'The tall, slender churn in which Tibetan households make butter tea. Staves are bound with ribbed bands of brass, with a scalloped brass collar at each end; the plunger is a long stick ending in a round board with four holes. Tea, butter and salt are poured in and worked up and down until they blend.',
  },
  tags: ['household', 'tea', 'wood', 'brass', 'kitchen'],
  dimensions: [0.165, 0.89, 0.138],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  height: {
    type: 'range',
    default: 0.68,
    min: 0.32,
    max: 1,
    step: 0.02,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '桶高', en: 'Barrel height' },
    describe: { zh: '家用的高 60 厘米到 1 米左右，外出携带的只有 30 多厘米。', en: 'Household churns stand about 60 cm to 1 m; travel ones only a little over 30 cm.' },
  },
  diameter: {
    type: 'range',
    default: 13,
    min: 10,
    max: 20,
    step: 1,
    unit: 'cm',
    affects: 'geometry',
    label: { zh: '桶径', en: 'Diameter' },
    describe: { zh: '桶身直径，家用的 13–16 厘米。', en: 'Diameter of the barrel, 13 to 16 cm for household use.' },
  },
  material: {
    type: 'choice',
    default: 'staves',
    options: ['staves', 'bamboo'],
    optionLabels: {
      staves: { zh: '木板拼桶', en: 'Wooden staves' },
      bamboo: { zh: '竹筒', en: 'Bamboo' },
    },
    affects: 'geometry',
    label: { zh: '桶身', en: 'Barrel' },
    describe: { zh: '多用红松、红桦木板围成；墨脱等地直接锯一节粗竹做桶。', en: 'Usually staves of pine or birch; in Medog and nearby a length of thick bamboo serves instead.' },
  },
  plunger: {
    type: 'choice',
    default: 'down',
    options: ['down', 'raised', 'beside'],
    optionLabels: {
      down: { zh: '压下', en: 'Pushed down' },
      raised: { zh: '提起', en: 'Raised' },
      beside: { zh: '取出放在旁边', en: 'Taken out' },
    },
    affects: 'geometry',
    label: { zh: '搅拌器', en: 'Plunger' },
    describe: { zh: '取出时可以看到下端带四个孔的圆板。', en: 'Taken out, it shows the round board with its four holes.' },
  },
  hoops: {
    type: 'range',
    default: 3,
    min: 1,
    max: 5,
    step: 1,
    affects: 'geometry',
    label: { zh: '箍数', en: 'Hoops' },
    describe: { zh: '两端铜边之间的箍的道数。', en: 'Number of hoops between the two end collars.' },
  },
  strap: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '皮带', en: 'Strap' },
    describe: { zh: '桶侧的皮背带，便于提拿和固定。', en: 'A leather strap down the side for carrying and steadying the churn.' },
  },
  woodColor: {
    type: 'color',
    default: '#7a3c24',
    label: { zh: '桶身', en: 'Barrel' },
    describe: { zh: '木板或竹筒的颜色。', en: 'Color of the staves or bamboo.' },
  },
  metalColor: {
    type: 'color',
    default: '#c39a4a',
    label: { zh: '铜箍', en: 'Metal' },
    describe: { zh: '箍和两端铜边。', en: 'Hoops and end collars.' },
  },
  plungerColor: {
    type: 'color',
    default: '#9a6238',
    label: { zh: '搅拌器', en: 'Plunger' },
    describe: { zh: '木柄、圆板和桶盖。', en: 'Stick, board and lid.' },
  },
  strapColor: {
    type: 'color',
    default: '#3a2a22',
    label: { zh: '皮带', en: 'Strap' },
    describe: { zh: '皮背带的颜色。', en: 'Color of the leather strap.' },
  },
});

export type TibetanTeaChurnParams = ParamValues<typeof params>;

export const presets = {
  household: {},
  broad: { height: 0.62, diameter: 16, woodColor: '#6b2f1e' },
  tall: { height: 0.96, hoops: 5, woodColor: '#8a4a2a' },
  travel: { height: 0.34, diameter: 10, hoops: 1, woodColor: '#5a2e20' },
  bamboo: { material: 'bamboo', woodColor: '#b08a48', metalColor: '#8f8a80', height: 0.7, hoops: 2 },
} satisfies Record<string, Partial<TibetanTeaChurnParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  household: { zh: '家用', en: 'Household' },
  broad: { zh: '粗桶', en: 'Broad' },
  tall: { zh: '高桶', en: 'Tall' },
  travel: { zh: '外出小桶', en: 'Travel' },
  bamboo: { zh: '竹筒', en: 'Bamboo' },
};

export function createAsset(input: Partial<TibetanTeaChurnParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('metal', p.metalColor)
    .zone('plunger', p.plungerColor)
    .zone('strap', p.strapColor)
    .zone('shadow', '#1c130d');

  const H = p.height;
  const R = p.diameter / 200;
  const wall = R * 0.13;
  const N = 16;
  const rAt = (y: number) => R * lerp(1, 0.9, y / H); // slightly narrower at the top
  const beside = p.plunger === 'beside';

  if (p.material === 'staves') {
    // Alternate staves are tinted so that the joints read without extra faces.
    const step = (Math.PI * 2) / N;
    const staves = (odd: number) =>
      combine(
        Array.from({ length: N / 2 }, (_, i) => {
          const a0 = (i * 2 + odd) * step;
          const mid = a0 + step / 2;
          const c = Math.cos(step / 2);
          const t = 0.004;
          const w = (y: number) => Math.sin(step / 2) * rAt(y);
          const sec = (y: number) => ({ at: [Math.sin(mid) * (rAt(y) * c - t), y, Math.cos(mid) * (rAt(y) * c - t)] as Vector3Tuple, rx: w(y), ry: t });
          return loft([sec(0.004), sec(H - 0.002)], { side: [Math.cos(mid), 0, -Math.sin(mid)], rect: true });
        }),
      );
    b.add('staves_a', staves(0), 'wood');
    b.add('staves_b', staves(1), 'wood', { shade: 0.86 });
  } else {
    const prof: Point2[] = [[0, 0.002], [rAt(0) * 0.97, 0.002]];
    // Nodes sit midway between hoops so that the metal does not hide them.
    const gaps = p.hoops + 1;
    const gapMid = (i: number) => lerp(0.11, 0.89, (i + 0.5) / gaps) * H;
    const nodes = gaps < 4 ? [0, gaps - 1] : [1, gaps - 2];
    for (const y of nodes.map(gapMid)) {
      prof.push([rAt(y) * 0.96, y - 0.012], [rAt(y) * 1.04, y - 0.004], [rAt(y) * 1.04, y + 0.003], [rAt(y) * 0.94, y + 0.009]);
    }
    prof.push([rAt(H) * 0.97, H - 0.002]);
    b.add('bamboo_tube', lathe(prof, N), 'wood');
  }
  b.add('barrel_floor', ring(0, rAt(0) * 0.97, 0.001, 0.008, N), 'wood', { shade: 0.7 });
  // Inside wall, seen when the lid is off.
  const ri = rAt(H) - wall;
  b.add('barrel_inside', lathe([[rAt(H) * 0.96, H - 0.001], [ri, H - 0.001], [ri, H * 0.45], [0, H * 0.45]], N), 'shadow');

  // Brass sheet pressed into ribs: `ribs` ridges over a height of h, starting at y.
  const ribbed = (y: number, h: number, ribs: number): Point2[] =>
    Array.from({ length: ribs * 2 + 1 }, (_, i) => {
      const at = y + (h * i) / (ribs * 2);
      return [rAt(at) + (i % 2 ? 0.0042 : 0.002), at] as Point2;
    });
  const wrap = (prof: Point2[]) => {
    const [first, last] = [prof[0]!, prof.at(-1)!];
    return lathe([[first[0] - 0.005, first[1]], ...prof, [last[0] - 0.005, last[1]]], N);
  };
  const collar = Math.min(0.075, H * 0.11);
  b.add('collar_bottom', wrap([...ribbed(0, collar * 0.42, 2), [rAt(collar * 0.7) + 0.002, collar * 0.7]]), 'metal');
  b.add('collar_top', wrap([[rAt(H - collar * 0.7) + 0.002, H - collar * 0.7], ...ribbed(H - collar * 0.42, collar * 0.42, 2)]), 'metal');
  // The edge toward the barrel is cut into shallow cloud heads, each across two facets, with a pair of curls chased above it.
  const lobes: Vector3Tuple[][] = [], curls: Vector3Tuple[][] = [];
  for (const [y, d] of [[collar * 0.69, 1], [H - collar * 0.69, -1]] as const) {
    const h = collar * 0.24;
    for (let i = 0; i < N; i++) {
      // k runs across the facet, from the joint between two heads to the middle of one.
      const m = i % 2 ? -1 : 1;
      const point = (k: number, up: number, lift = 0): Vector3Tuple => {
        const at = y + d * h * up, a = ((i + 0.5) / N) * Math.PI * 2, r = rAt(at) + 0.002, out = r * Math.cos(Math.PI / N) + lift, w = m * k * r * Math.sin(Math.PI / N);
        return [Math.sin(a) * out + Math.cos(a) * w, at, Math.cos(a) * out - Math.sin(a) * w];
      };
      const face = (out: Vector3Tuple[][], t: Vector3Tuple[]) => out.push(d * m > 0 ? t : t.reverse());
      const q = [point(-1, 0), point(1, 0), point(1, 1), point(0.45, 0.62), point(-0.35, 0.72), point(-1, 0.12)];
      for (const [e, n] of [[2, 3], [3, 4], [4, 5]] as const) face(lobes, [q[0]!, q[e]!, q[n]!]);
      face(lobes, [q[0]!, q[1]!, q[2]!]);
      const [low, back, high, hollow] = [point(0.5, -1.05, 0.0006), point(-0.6, -0.4, 0.0006), point(0.4, 0.4, 0.0006), point(-0.12, -0.38, 0.0006)];
      face(curls, [high, back, hollow]);
      face(curls, [back, low, hollow]);
    }
  }
  b.add('collar_lobes', triMesh(lobes), 'metal', { shade: 1.06 });
  b.add('collar_curls', triMesh(curls), 'shadow');
  const band = Math.min(0.034, H * 0.05);
  b.add(
    'hoops',
    combine(Array.from({ length: p.hoops }, (_, i) => wrap(ribbed(lerp(collar, H - collar, (i + 1) / (p.hoops + 1)) - band / 2, band, p.hoops > 3 ? 1 : 2)))),
    'metal',
    { shade: 0.95 },
  );

  // Plunger: a stick longer than the barrel, a holed board at its foot.
  const extra = Math.max(0.1, H * 0.28);
  const L = H + extra;
  const rs = R * 0.14;
  const rb = ri * 0.9;
  if (beside) {
    // Lying on the ground beside the churn, board toward +Z.
    const x = R + rb + 0.06;
    const y = rb;
    const z1 = R * 1.1;
    const holes: Point2[][] = [0, 1, 2, 3].map((i) => {
      const a = (i + 0.5) * (Math.PI / 2);
      return Array.from({ length: 5 }, (_, k) => {
        const t = -(k / 5) * Math.PI * 2;
        return [Math.cos(a) * rb * 0.56 + Math.cos(t) * rb * 0.24, Math.sin(a) * rb * 0.56 + Math.sin(t) * rb * 0.24] as Point2;
      });
    });
    const disc = Array.from({ length: 12 }, (_, k) => [Math.cos((k / 12) * Math.PI * 2 - Math.PI / 2) * rb, Math.sin((k / 12) * Math.PI * 2 - Math.PI / 2) * rb] as Point2);
    const g = extrudeShape(shapeFrom(disc, holes), 0.014);
    g.translate(x, y, z1);
    b.add('plunger_board', g, 'plunger');
    const far: Vector3Tuple = [x, rs, z1 - L];
    b.add('plunger_stick', rod([x, y, z1 + 0.012], far, rs, 6), 'plunger');
    const at = (d: number): Vector3Tuple => [x, lerp(y, rs, d / L), z1 - d];
    b.add('plunger_ferrule', combine([rod(at(L - extra * 0.6), at(L), rs * 1.15, 6), rod(at(L - 0.001), at(L + rs * 2.2), rs * 1.15, 6, rs * 0.15)]), 'metal');
  } else {
    const lift = p.plunger === 'raised' ? H * 0.42 : 0;
    const top = L + lift;
    b.add('lid', lathe([[ri, H - 0.006], [rAt(H) * 0.99, H - 0.002], [rAt(H) * 0.97, H + 0.004], [rs * 1.9, H + 0.008], [rs * 0.9, H + 0.008]], N), 'plunger', { shade: 0.82 });
    b.add('plunger_stick', rod([0, H * 0.5, 0], [0, top, 0], rs, 6), 'plunger');
    b.add('plunger_ferrule', combine([rod([0, top - extra * 0.6, 0], [0, top, 0], rs * 1.15, 6), rod([0, top - 0.001, 0], [0, top + rs * 2.2, 0], rs * 1.15, 6, rs * 0.15)]), 'metal');
  }

  if (p.strap) {
    const x = (y: number, out: number): Vector3Tuple => [-(rAt(y) + out), y, 0];
    const [ya, yb] = [H - collar * 0.55, collar * 0.55];
    const pts = [x(ya, 0.004), x(lerp(ya, yb, 0.08), 0.016), x(lerp(ya, yb, 0.93), 0.03), x(yb, 0.004)];
    b.add('strap', loft(pts.map((at) => ({ at, rx: 0.011, ry: 0.0018 })), { side: [0, 0, 1], rect: true }), 'strap');
    b.add('strap_staples', combine([ya, yb].map((y) => box([0.008, 0.012, 0.032], x(y, 0.004)))), 'metal', { shade: 0.7 });
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
