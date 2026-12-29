/**
 * Maonan wooden masks (毛南族木面): two goddesses of birth from the vow-fulfilling
 * rite, carved from half a log and painted.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center; the face looks toward +Z and the
 * hollowed back lies at the rear.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, extrudeFront, flip, quadMesh, resolveParams, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'maonan-wood-mask', version: '0.1.0', category: 'ritual', ethnicGroups: ['maonan'], sacred: true,
  name: { zh: '毛南族木面', en: 'Maonan wooden mask' },
  summary: {
    zh: '广西环江的毛南族向神灵还愿时，师公戴上木雕面具起舞，请到哪位神，就戴哪位神的面具。全套有三十六神。这里的两张都与生育有关：万岁娘娘住在花山，把花送给人间，花就是孩子；花林仙官是她的助手，替她种花护花。',
    en: 'When the Maonan of Huanjiang, Guangxi, fulfill a vow to the gods, ritual masters dance in carved wooden masks, putting on the face of each god they call. A full set has thirty-six gods. These two watch over birth. The Lady of Long Life lives on Flower Mountain and sends flowers to the human world, and each flower is a child. The Flower Grove Fairy is her helper, who plants and guards the flowers.',
  },
  tags: ['广西', '环江', '肥套', '还愿', '傩面具', '面具', '师公', '木雕', 'Guangxi', 'Huanjiang', 'mask', 'nuo', 'wood carving', 'goddess'],
  dimensions: [0.153, 0.292, 0.077], triangleBudget: 2000, license: 'CC-BY-4.0',
  etiquette: {
    zh: '木面在还愿仪式里代表神灵。请不要做成恐怖怪物、敌人或搞笑道具，也不要设计成可以打碎的物件。',
    en: 'In the rite each mask stands for a god. Please do not use the masks as horror monsters, enemies or joke props, or make them breakable.',
  },
};

export const params = defineParams({
  role: {
    type: 'choice', options: ['lady', 'fairy'], default: 'lady', affects: 'geometry',
    label: { zh: '神灵', en: 'God' },
    optionLabels: { lady: { zh: '万岁娘娘', en: 'Lady of Long Life' }, fairy: { zh: '花林仙官', en: 'Flower Grove Fairy' } },
    describe: {
      zh: '万岁娘娘是满脸皱纹的红脸老妇，花林仙官是眉心点红的年轻女子。用同名预设，颜色会一起换。',
      en: 'The Lady is an old woman with a wrinkled red face, the Fairy a young one with a red dot between her brows. The presets of the same names change the colors too.',
    },
  },
  size: {
    type: 'range', default: 1, min: .8, max: 1.2, step: .05, affects: 'geometry',
    label: { zh: '大小', en: 'Size' },
    describe: { zh: '1 为记录里的实际大小。', en: '1 is the recorded size.' },
  },
  faceColor: { type: 'color', default: '#a94a2c', label: { zh: '脸色', en: 'Face' }, describe: { zh: '万岁娘娘红褐，花林仙官白里透黄。', en: 'Red-brown for the Lady, pale yellow for the Fairy.' } },
  redColor: { type: 'color', default: '#a32c2e', label: { zh: '红色', en: 'Red' }, describe: { zh: '冠上的红边、红格和嘴唇。', en: 'Edges and panels of the crown, and the lips.' } },
  greenColor: { type: 'color', default: '#24564a', label: { zh: '绿色', en: 'Green' }, describe: { zh: '冠上的绿格和叶子。', en: 'Panels and leaves on the crown.' } },
  goldColor: { type: 'color', default: '#dcb45c', label: { zh: '黄色', en: 'Yellow' }, describe: { zh: '笑脸娃娃、梳子和描线。', en: 'The smiling children, the comb and the painted lines.' } },
});

export type WoodMaskParams = ParamValues<typeof params>;
export const presets = {
  lady: {}, fairy: { role: 'fairy', faceColor: '#e3bd84', greenColor: '#1f4f52' },
} satisfies Record<string, Partial<WoodMaskParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  lady: { zh: '万岁娘娘', en: 'Lady of Long Life' }, fairy: { zh: '花林仙官', en: 'Flower Grove Fairy' },
};

/** All lengths below are millimeters. A row is height, half width, depth. */
type Row = readonly [number, number, number];
type On = (a: number, y: number, lift: number) => Vector3Tuple;
type Stroke = readonly (readonly [number, number, number])[];
const COLS = 16;
const FACE: Row[] = [[0, 24, 0], [0, 24, 32], [8, 40, 48], [18, 50, 56], [27, 55, 59], [36, 58, 60], [46, 61, 60], [56, 63, 60], [68, 64, 60], [80, 65, 59], [90, 65, 59], [100, 65, 60], [110, 65, 62], [126, 65, 63]];
const BUMPS = [[0, 12, 18, 8, 5], [36, 58, 15, 15, 6], [27, 91, 17, 8, -6], [28, 107, 20, 6, 3], [0, 30, 26, 10, 3]] as const;

export function createAsset(input: Partial<WoodMaskParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('face', p.faceColor).zone('red', p.redColor).zone('green', p.greenColor).zone('gold', p.goldColor)
    .zone('hair', '#1b1918').zone('ink', '#1d1512').zone('eye', '#e8d9a8').zone('blush', '#dc9672').zone('wood', '#a88458').zone('olive', '#83834c');
  const lady = p.role === 'lady';
  const [tall, half, brow, base] = lady ? [292, 76.5, 146, 205] : [265, 72.5, 138, 142];
  const slim = lady ? 1 : .955;

  // One continuous skin from chin to crown. The hairline drops toward the ears, and the crown of the Fairy slopes at its corners.
  const groups: { name: string; zone: string; shade?: number; rows: Row[] }[] = [
    { name: 'face', zone: 'face', rows: [...FACE, [brow, 65, 62]] },
    { name: 'hair', zone: 'hair', rows: lady ? [[brow, 65, 62], [brow + 1, 68, 66], [168, 69, 67], [188, 68, 65], [base, 65, 61]] : [[brow, 65, 62], [brow + .5, 67.5, 64.5], [base, 67.5, 64]] },
    ...(lady ? [
      { name: 'crown_cord', zone: 'red', rows: [[205, 65, 61], [209, 69, 65], [213, 67, 63], [217, 69, 65], [221, 67, 63]] as Row[] },
      { name: 'crown_band', zone: 'olive', rows: [[221, 67, 63], [223, 69, 65], [255, 69, 65], [258, 65, 61]] as Row[] },
      { name: 'crown', zone: 'gold', shade: .85, rows: [[258, 65, 61], [292, 67, 63], [292, 67, 0]] as Row[] },
    ] : [
      { name: 'crown_cord', zone: 'red', rows: [[142, 67.5, 64], [143, 70, 66.5], [151, 70, 66.5], [152, 68, 64.5]] as Row[] },
      { name: 'crown_band', zone: 'olive', rows: [[152, 68, 64.5], [197, 68, 64.5], [199, 65, 61]] as Row[] },
      { name: 'crown', zone: 'olive', shade: .92, rows: [[199, 65, 61], [265, 65, 61], [265, 65, 0]] as Row[] },
    ]),
  ];
  const point = (i: number, [y, w, d]: Row): Vector3Tuple => {
    const a = (i / COLS - .5) * Math.PI, s = Math.sin(a), c = Math.cos(a);
    const drop = Math.abs(s) ** 6, x = w * slim * s;
    let z = i % COLS ? d * c ** .72 : 0;
    if (y < 135) for (const [bx, by, sx, sy, h] of BUMPS) for (const m of bx ? [-1, 1] : [1]) {
      z += d && h * Math.exp(-(((x - m * bx) / sx) ** 2) - ((y - by) / sy) ** 2) * c;
    }
    const line = brow - 40 * drop;
    const at = y <= brow ? y * line / brow : y < base ? line + (y - brow) * (base - line) / (base - brow) : lady || y < 199 ? y : y - 22 * drop * (y - 199) / 66;
    return [x, at, z];
  };
  const skin: Vector3Tuple[][] = [];
  for (const g of groups) {
    const grid = g.rows.map(r => Array.from({ length: COLS + 1 }, (_, i) => point(i, r)));
    const quads: Vector3Tuple[][] = [];
    for (let j = 1; j < grid.length; j++) for (let i = 0; i < COLS; i++) quads.push([grid[j - 1]![i]!, grid[j - 1]![i + 1]!, grid[j]![i + 1]!, grid[j]![i]!]);
    // Drop cells that close up along the hairline or the flat back edge.
    b.add(g.name, quadMesh(quads), g.zone, { shade: g.shade ?? 1 });
    skin.push(...quads.flatMap(([q, r, s, t]) => [[q!, r!, s!], [q!, s!, t!]]));
  }

  // The back is hollowed. The inner surface has half as many columns, joined to the outer edge along a flat rim.
  const outerRows = groups.flatMap((g, k) => k ? g.rows.slice(1) : g.rows);
  const inside: Row[] = (lady ? [[9, 20, 0], [9, 20, 24], [27, 47, 48], [56, 55, 52], [90, 56, 48], [126, 57, 54], [204, 57, 53], [tall - 9, 57, 53], [tall - 9, 57, 0]]
    : [[9, 20, 0], [9, 20, 24], [27, 47, 48], [56, 55, 52], [90, 56, 48], [126, 57, 54], [198, 57, 53], [tall - 9, 57, 53], [tall - 9, 57, 0]]) as Row[];
  const hollow = inside.map(([y, w, d], j) => Array.from({ length: COLS / 2 + 1 }, (_, i): Vector3Tuple => {
    const a = (i * 2 / COLS - .5) * Math.PI, s = Math.sin(a), drop = lady || j < inside.length - 2 ? 0 : 22 * Math.abs(s) ** 6;
    return [w * slim * s, y - drop, i % (COLS / 2) ? d * Math.cos(a) ** .72 : 0];
  }));
  const lining: Vector3Tuple[][] = [];
  for (let j = 1; j < hollow.length; j++) for (let i = 0; i < COLS / 2; i++) lining.push([hollow[j - 1]![i]!, hollow[j - 1]![i + 1]!, hollow[j]![i + 1]!, hollow[j]![i]!]);
  b.add('inside', flip(quadMesh(lining)), 'wood', { shade: .8 });
  const loop = (rows: Vector3Tuple[][]) => {
    const n = rows[0]!.length - 1, top = rows.length - 1;
    return { right: rows.map(r => r[n]!), left: rows.map(r => r[0]!), low: rows[0]!, high: rows[top]! };
  };
  const outer = loop(outerRows.map(r => Array.from({ length: COLS + 1 }, (_, i) => point(i, r)))), inner = loop(hollow);
  const rim: Vector3Tuple[][] = [];
  /** Zip two edges that run the same way; `turn` flips the side they face. */
  const zip = (o: Vector3Tuple[], n: Vector3Tuple[], turn: boolean, along: 0 | 1) => {
    let i = 0, j = 0;
    while (i < o.length - 1 || j < n.length - 1) {
      const next = j === n.length - 1 || (i < o.length - 1 && o[i + 1]![along] <= n[j + 1]![along]);
      const t = next ? [o[i]!, o[++i]!, n[j]!] : [o[i]!, n[j + 1]!, n[j++]!];
      const area = Math.abs((t[1]![0] - t[0]![0]) * (t[2]![1] - t[0]![1]) - (t[2]![0] - t[0]![0]) * (t[1]![1] - t[0]![1]));
      if (area > 1e-3) rim.push(turn ? t.reverse() : t);
    }
  };
  zip(outer.right, inner.right, true, 1);
  zip(outer.left, inner.left, false, 1);
  zip(outer.low, inner.low, true, 0);
  zip(outer.high, inner.high, false, 0);
  b.add('rim', triMesh(rim), 'wood');

  /** A point of the skin seen from the front. */
  const front: On = (x, y, lift) => {
    let best = 0;
    for (const [q, r, s] of skin as [Vector3Tuple, Vector3Tuple, Vector3Tuple][]) {
      const det = (r[1] - s[1]) * (q[0] - s[0]) + (s[0] - r[0]) * (q[1] - s[1]);
      if (Math.abs(det) < 1e-9) continue;
      const u = ((r[1] - s[1]) * (x - s[0]) + (s[0] - r[0]) * (y - s[1])) / det, v = ((s[1] - q[1]) * (x - s[0]) + (q[0] - s[0]) * (y - s[1])) / det;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) best = Math.max(best, u * q[2] + v * r[2] + (1 - u - v) * s[2]);
    }
    return [x, y, best + lift];
  };
  /** A point on the crown: `a` runs around it, in degrees from the front. */
  const rows = groups.slice(2).flatMap((g, k) => k ? g.rows.slice(1) : g.rows);
  const around: On = (a, y, lift) => {
    const k = Math.max(1, rows.findIndex(r => r[0] >= y)), lo = rows[k - 1]!, hi = rows[k]!, t = (y - lo[0]) / (hi[0] - lo[0]);
    const f = (a / 180 + .5) * COLS, i = Math.min(COLS - 1, Math.floor(f)), e = f - i;
    const mix = (m: Vector3Tuple, n: Vector3Tuple, q: number) => m.map((v, d) => v + (n[d]! - v) * q) as Vector3Tuple;
    const [x, h, z] = mix(mix(point(i, lo), point(i, hi), t), mix(point(i + 1, lo), point(i + 1, hi), t), e);
    const r = a * Math.PI / 180;
    return [x + Math.sin(r) * lift, h, z + Math.cos(r) * lift];
  };
  /** A painted stroke; the third number is its half width. */
  const stroke = (on: On, path: Stroke, lift = .9, squeeze = 1) => {
    const edges = path.map(([x, y, w], i) => {
      const q = path[Math.max(0, i - 1)]!, r = path[Math.min(path.length - 1, i + 1)]!, dx = (r[0] - q[0]) * squeeze, dy = r[1] - q[1], l = Math.hypot(dx, dy);
      return [on(x - dy / l * w / squeeze, y + dx / l * w, lift), on(x + dy / l * w / squeeze, y - dx / l * w, lift)];
    });
    return quadMesh(edges.slice(1).map((e, i) => [edges[i]![1]!, e[1]!, e[0]!, edges[i]![0]!]));
  };
  /** A disc whose edge sinks into the skin and whose face stands `lift` above it. */
  const disc = (on: On, cx: number, cy: number, rx: number, ry: number, lift: number, sides = 10, raised = false, turn = 0) => {
    const ring = (k: number, l: number) => Array.from({ length: sides }, (_, i) => {
      const a = i / sides * Math.PI * 2, u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k;
      return on(cx + u * Math.cos(turn) - v * Math.sin(turn), cy + u * Math.sin(turn) + v * Math.cos(turn), l);
    });
    const edge = ring(raised ? .9 : 1, lift), foot = ring(1, -.4), mid = on(cx, cy, lift + (raised ? .6 : .2));
    return triMesh(edge.flatMap((q, i) => {
      const j = (i + 1) % sides;
      return [[q, edge[j]!, mid], ...(raised ? [[foot[i]!, foot[j]!, edge[j]!], [foot[i]!, edge[j]!, q]] : [])];
    }));
  };
  const both = (f: (m: number) => BufferGeometry | BufferGeometry[]) => combine([f(-1), f(1)].flat());
  // Strokes run left to right on both sides, so mirrored paths are turned round.
  const mirror = (m: number, path: Stroke): Stroke => m > 0 ? path : path.map(([x, y, w]) => [-x, y, w] as const).reverse();
  const lines = (list: Stroke[], lift?: number) => both(m => list.map(q => stroke(front, mirror(m, q), lift)));

  // Nose: a ridge with two wings, set into the face.
  const z = (x: number, y: number, l: number) => front(x, y, l);
  const top = z(0, 99, 0), tip: Vector3Tuple = [0, 55, front(0, 55, 0)[2] + 17], under = z(0, 47, -1);
  b.add('nose', triMesh([-1, 1].flatMap(m => {
    const side = z(m * 7, 92, -1.5), flank = z(m * 9.5, 68, -1.5), wing = z(m * 15, 52, -1.5), knob: Vector3Tuple = [m * 11, 54, front(m * 11, 54, 0)[2] + 8], ridge: Vector3Tuple = [0, 78, front(0, 78, 0)[2] + 9];
    const t = [[top, side, ridge], [side, flank, ridge], [ridge, flank, tip], [flank, knob, tip], [flank, wing, knob], [wing, under, knob], [knob, under, tip]];
    return m < 0 ? t : t.map(q => [...q].reverse());
  })), 'face', { shade: 1.05 });
  // Eyes: long and narrow under heavy lids.
  b.add('eyes', both(m => disc(front, m * 27, 91, 15, lady ? 3.4 : 3.6, .9, 10, false, m * .1)), 'eye');
  b.add('pupils', both(m => disc(front, m * 26, 90.8, 4.2, lady ? 2.9 : 3.2, 1.5, 8)), 'ink');
  b.add('lids', lines([[[10, 87.5, .6], [17, 92.6, 1.1], [28, 95.4, 1.2], [39, 94.6, 1.1], [47, 91.5, .5]]], 1.7), 'ink');
  b.add('brows', lines([lady
    ? [[11, 100, 1.2], [18, 107, 2.6], [30, 111, 2.8], [42, 109, 2], [50, 103, .8]]
    : [[11, 103, .5], [19, 109, 1], [31, 112, 1.1], [42, 109, .9], [49, 103, .4]]], lady ? 2.2 : 1.5), 'ink');
  // Mouth: closed, with the corners drawn up.
  b.add('lips', combine([
    stroke(front, [[-23, 34, .8], [-12, 33.5, 3], [-4, 35.5, 3.6], [0, 34.6, 3.2], [4, 35.5, 3.6], [12, 33.5, 3], [23, 34, .8]]),
    stroke(front, [[-20, 30.6, .8], [-10, 26.8, 3], [0, 25.6, 3.6], [10, 26.8, 3], [20, 30.6, .8]]),
  ]), 'red', { shade: lady ? .72 : 1.1 });
  b.add('mouth', stroke(front, [[-25, 36, .5], [-12, 30.6, .9], [0, 30, 1], [12, 30.6, .9], [25, 36, .5]], 1.5), 'ink');
  if (lady) b.add('wrinkles', combine([
    ...[118, 124, 130, 136].map((y, i) => stroke(front, [-40, -26, -12, 0, 12, 26, 40].map(x => [x * (1 - i * .06), y + 2.4 * Math.cos(x / 9), .55] as const))),
    lines([
      [[18, 48, .5], [28, 45, .7], [35, 35, .7], [36, 25, .4]], [[41, 56, .4], [47, 48, .6], [48, 37, .4]],
      [[36, 82, .4], [44, 81, .6], [52, 84, .4]], [[34, 77, .4], [43, 75, .6], [51, 78, .4]],
    ]),
  ]), 'face', { shade: .6 });
  else {
    b.add('blush', both(m => {
      // Three strips across the cheek, so the patch bends with it.
      const row = [[52, 6], [58, 11.5], [66, 11.5], [72, 6]].map(([y, w]) => [-1, -.33, .33, 1].map(k => front(m * 40 + k * w!, y!, 1.9)));
      return quadMesh([0, 1, 2].flatMap(j => [0, 1, 2].map(i => [row[j]![i]!, row[j]![i + 1]!, row[j + 1]![i + 1]!, row[j + 1]![i]!])));
    }), 'blush');
    b.add('brow_dot', disc(front, 0, 113, 3.4, 3.4, .9, 8), 'red');
  }

  // Ears with long straight lobes that hang free beside the jaw.
  const e = half, lobe = lady ? 6 : 3;
  const ear: Point2[] = [[e - 10, lobe], [e - 1, lobe], [e, 66], [e - 3, 72], [e, 84], [e, 112], [e - 4, 124], [e - 11, 124], [e - 15, 104], [e - 15, 72], [e - 10, 60]];
  b.add('ears', both(m => extrudeFront(m > 0 ? ear : ear.map(([x, y]): Point2 => [-x, y]).reverse(), 15).translate(0, 0, 10)), 'face', { shade: .96 });
  const hole: Point2[] = [[e - 8, 82], [e - 3.5, 88], [e - 3.5, 108], [e - 7, 115], [e - 9, 104]];
  b.add('ear_hollows', both(m => extrudeFront(m > 0 ? hole : hole.map(([x, y]): Point2 => [-x, y]).reverse(), 2).translate(0, 0, 17.2)), 'face', { shade: .5 });

  // A ring of smiling children. `a` is in degrees; a degree is about 1.15 mm around the front.
  const D = 1.15, child = lady ? 239 : 170, r = lady ? 10.5 : 14;
  const seats = lady ? [-68, -34, 0, 34, 68] : [-56, -28, 0, 28, 56];
  if (lady) b.add('medallions', combine(seats.map(a => disc(around, a, child, 16 / D, 15.5, 2.2, 10, true))), 'red');
  b.add('children', combine(seats.map(a => disc(around, a, child, r / D, r, lady ? 3.4 : 2.4, 10, !lady))), 'gold', { shade: 1.1 });
  const over = lady ? 4.2 : 3.4;
  b.add('child_faces', combine(seats.flatMap(a => [
    ...[-1, 1].map(m => stroke(around, [[a + (m * 4.4 - 2) / D, child + 1.5, .6], [a + (m * 4.4 + 2) / D, child + 1.5, .6]], over, D)),
    ...(lady ? [disc(around, a, child + r * .72, 2 / D, 1.8, over, 6)] : []),
  ])), 'ink');
  b.add('child_lips', combine(seats.map(a => stroke(around, [[a - 2.6 / D, child - 4.4, .5], [a, child - 5.4, .9], [a + 2.6 / D, child - 4.4, .5]], over, D))), 'red');

  if (lady) {
    // Painted panels around the top, each with a flower in outline.
    const panels = [-78, -52, -26, 0, 26, 52, 78];
    const panel = (a: number) => {
      const g = [260.5, 289.5].map(y => [-9.6, 0, 9.6].map(d => around(a + d, y, .8)));
      return quadMesh([0, 1].map(i => [g[0]![i]!, g[0]![i + 1]!, g[1]![i + 1]!, g[1]![i]!]));
    };
    b.add('red_panels', combine(panels.filter((_, i) => i % 2).map(panel)), 'red');
    b.add('green_panels', combine(panels.filter((_, i) => !(i % 2)).map(panel)), 'green');
    b.add('panel_flowers', combine(panels.flatMap(a => [
      stroke(around, [[a - 7, 272, .4], [a - 3, 267, .8], [a, 270, .8], [a + 3, 267, .8], [a + 7, 272, .4]], 1.6, D),
      stroke(around, [[a - .4, 270, .4], [a - 3, 277, .7], [a, 285, .4]], 1.6, D), stroke(around, [[a, 285, .4], [a + 3, 277, .7], [a + .4, 270, .4]], 1.6, D),
    ])), 'gold');
    // Ornaments in the hair: a comb, its hanging tab, two pleated fans and ribbons at the temples.
    b.add('comb', stroke(front, [[-26, 196, 6], [-13, 195.4, 7], [0, 195, 7], [13, 195.4, 7], [26, 196, 6]], 3), 'gold');
    b.add('comb_edge', stroke(front, [[-26, 189.4, .8], [-13, 187.8, .8], [0, 187.4, .8], [13, 187.8, .8], [26, 189.4, .8]], 3.4), 'gold', { shade: .7 });
    b.add('hair_tab', combine([stroke(front, [[0, 188, 7], [0, 174, 7], [0, 167, .6]], 1.8)]), 'green');
    b.add('hair_tab_stripe', stroke(front, [[0, 188, 2.4], [0, 176, 2.4], [0, 171, .4]], 2.6), 'red');
    b.add('hair_fans', both(m => [-1, 0, 1].map(k => stroke(front, [[m * 41 + k * 5.4, 203, 2.2], [m * 41 + k * 6.6, 186, 2.8], [m * 41 + k * 7, 178 - (k ? 0 : 4), .6]], 1.4))), 'green', { shade: 1.25 });
    b.add('hair_ribbons', both(m => stroke(front, [[m * 57, 203, 3.2], [m * 60, 180, 3], [m * 61, 152, 2.6]], 2)), 'red');
  } else {
    // Leaves stand between the children's heads.
    b.add('leaves', combine(seats.slice(1).flatMap((a, i) => [-1, 0, 1].map(k => {
      const c = (a + seats[i]!) / 2;
      return stroke(around, [[c + k * 2, 180, .6], [c + k * 5.4, 187.5, 3.2], [c + k * 8, 195, .4]], 1.4 + (k ? 0 : .5), D);
    }))), 'green');
    // Two notched posts frame a plain middle panel; a flower sits on either side inside a red edge.
    b.add('crown_posts', combine([-1, 1].flatMap(m => [201, 211.5, 222, 232.5, 243, 253.5].map(y => stroke(around, [[m * 27, y, 5], [m * 27, y + 8.5, 5]], 1.4, D)))), 'hair', { shade: 1.6 });
    b.add('crown_edges', combine([-1, 1].flatMap(m => [
      stroke(around, [[m * 36, 201, 2.2], [m * 36, 232, 2.2], [m * 36, 261, 2.2]], 1.4, D),
      stroke(around, [[m * 36, 261.5, 2.2], [m * 46, 261.5, 2.2], [m * 56, 261.5, 2.2], [m * 67, 261.5, 2.2], [m * 78, 260, 2.2]], 1.5, D),
    ])), 'red');
    b.add('flower_discs', combine([-1, 1].map(m => disc(around, m * 58, 230, 16 / D, 16, 2, 10, true))), 'gold', { shade: .9 });
    b.add('flowers', combine([-1, 1].flatMap(m => [0, 1, 2, 3, 4].map(i => {
      const a = i / 5 * Math.PI * 2 + Math.PI / 2;
      return disc(around, m * 58 + Math.cos(a) * 6.4 / D, 230 + Math.sin(a) * 6.4, 3.6 / D, 3.6, 3, 6);
    }))), 'red');
  }
  b.scale(p.size / 1000);
  b.centerOnGround({ x: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
