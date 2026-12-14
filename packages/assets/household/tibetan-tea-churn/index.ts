/**
 * Butter-tea churn (酥油茶桶): a tall, narrow stave barrel bound with metal
 * hoops, and a plunger whose round board has four holes.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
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
  rod,
  shapeFrom,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tibetan-tea-churn',
  version: '0.1.0',
  category: 'household',
  ethnicGroups: ['tibetan'],
  name: { zh: '酥油茶桶', en: 'Butter-tea churn' },
  nativeName: 'མདོང་མོ',
  summary: {
    zh: '藏族家庭打酥油茶的细长木桶。桶身用木板围成，箍着几道铜皮，上下两端包錾花铜边；搅拌器是一根长木柄，下端装一块凿有四个孔的圆板。把茶汁、酥油和盐倒进桶里，上下抽打，就成了酥油茶。',
    en: 'The tall, slender churn in which Tibetan households make butter tea. Staves are bound with bands of brass, with chased brass collars at both ends; the plunger is a long stick ending in a round board with four holes. Tea, butter and salt are poured in and worked up and down until they blend.',
  },
  tags: ['household', 'tea', 'wood', 'brass', 'kitchen'],
  dimensions: [0.2, 0.8, 0.2],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  height: {
    type: 'range',
    default: 0.62,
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
    default: 16,
    min: 10,
    max: 20,
    step: 1,
    unit: 'cm',
    affects: 'geometry',
    label: { zh: '桶径', en: 'Diameter' },
    describe: { zh: '桶身直径，家用的约 16 厘米。', en: 'Diameter of the barrel, about 16 cm for household use.' },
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
  tall: { height: 0.96, hoops: 5, woodColor: '#8a4a2a' },
  travel: { height: 0.34, diameter: 10, hoops: 1, woodColor: '#5a2e20' },
  bamboo: { material: 'bamboo', woodColor: '#b08a48', metalColor: '#8f8a80', height: 0.7, hoops: 2 },
} satisfies Record<string, Partial<TibetanTeaChurnParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  household: { zh: '家用', en: 'Household' },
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

  // Chased collars at both ends and plain hoops between.
  const hoop = (y: number, h: number, t = 0.0022) => {
    const [r0, r1] = [rAt(y - h / 2) + t, rAt(y + h / 2) + t];
    return lathe([[r0 - t * 2, y - h / 2], [r0, y - h / 2], [r1, y + h / 2], [r1 - t * 2, y + h / 2]], N);
  };
  const collar = Math.min(0.07, H * 0.11);
  b.add('collar_bottom', hoop(collar / 2, collar), 'metal');
  b.add('collar_top', hoop(H - collar / 2, collar), 'metal');
  b.add(
    'collar_edges',
    combine([0.005, collar - 0.004, H - collar + 0.004, H - 0.003].map((y) => hoop(y, 0.007, 0.0048))),
    'metal',
    { shade: 0.82 },
  );
  const bosses: BufferGeometry[] = [];
  for (const y of [collar / 2, H - collar / 2]) {
    for (let i = 0; i < N; i++) {
      const a = ((i + 0.5) / N) * Math.PI * 2;
      const g = lathe([[collar * 0.15, 0], [0, 0.004]], 4);
      g.rotateX(Math.PI / 2);
      g.translate(0, y, rAt(y) * Math.cos(Math.PI / N) + 0.0022);
      g.rotateY(a);
      bosses.push(g);
    }
  }
  b.add('collar_bosses', combine(bosses), 'metal', { shade: 1.15 });
  b.add(
    'hoops',
    combine(Array.from({ length: p.hoops }, (_, i) => hoop(lerp(collar, H - collar, (i + 1) / (p.hoops + 1)), 0.02))),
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
      return Array.from({ length: 6 }, (_, k) => {
        const t = -(k / 6) * Math.PI * 2;
        return [Math.cos(a) * rb * 0.56 + Math.cos(t) * rb * 0.24, Math.sin(a) * rb * 0.56 + Math.sin(t) * rb * 0.24] as Point2;
      });
    });
    const disc = Array.from({ length: 14 }, (_, k) => [Math.cos((k / 14) * Math.PI * 2 - Math.PI / 2) * rb, Math.sin((k / 14) * Math.PI * 2 - Math.PI / 2) * rb] as Point2);
    const g = extrudeShape(shapeFrom(disc, holes), 0.014);
    g.translate(x, y, z1);
    b.add('plunger_board', g, 'plunger');
    const far: Vector3Tuple = [x, rs, z1 - L];
    b.add('plunger_stick', rod([x, y, z1 + 0.012], far, rs, 7), 'plunger');
    const k0 = 0.9;
    b.add('plunger_ferrule', rod([x, lerp(y, rs, k0), lerp(z1, z1 - L, k0)], [x, lerp(y, rs, 0.97), lerp(z1, z1 - L, 0.97)], rs * 1.15, 7), 'metal');
  } else {
    const lift = p.plunger === 'raised' ? H * 0.42 : 0;
    const top = L + lift;
    b.add('lid', lathe([[ri * 1.02, H - 0.012], [ri * 1.02, H - 0.004], [rs * 1.9, H + 0.004], [rs * 1.3, H + 0.004], [rs, H - 0.004]], N), 'plunger', { shade: 0.82 });
    b.add('plunger_stick', rod([0, H * 0.5, 0], [0, top, 0], rs, 7), 'plunger');
    b.add('plunger_ferrule', rod([0, top - L * 0.1, 0], [0, top - L * 0.03, 0], rs * 1.15, 7), 'metal');
  }

  if (p.strap) {
    const x = (y: number, out: number): Vector3Tuple => [-(rAt(y) + out), y, 0];
    const [ya, yb] = [H - collar * 1.25, collar * 1.6];
    const pts = [x(ya, 0.004), x(lerp(ya, yb, 0.12), 0.02), x(lerp(ya, yb, 0.5), 0.03), x(lerp(ya, yb, 0.88), 0.02), x(yb, 0.004)];
    b.add('strap', loft(pts.map((at) => ({ at, rx: 0.011, ry: 0.0018 })), { side: [0, 0, 1], rect: true }), 'strap');
    b.add('strap_staples', combine([ya, yb].map((y) => box([0.008, 0.012, 0.032], x(y, 0.004)))), 'metal', { shade: 0.7 });
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
