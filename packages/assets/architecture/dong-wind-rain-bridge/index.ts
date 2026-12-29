/**
 * Dong wind-and-rain bridge (侗族风雨桥): a roofed timber corridor on stone
 * piers, carried on stacked cantilevered logs, with a tiered pavilion over
 * every pier.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The bridge runs along X; the river
 * flows along Z.
 */
import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeSide,
  lathe,
  lerp,
  loft,
  polygonEave,
  polygonWall,
  quadMesh,
  resolveParams,
  triMesh,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'dong-wind-rain-bridge',
  version: '0.3.0',
  category: 'architecture',
  ethnicGroups: ['dong'],
  name: { zh: '侗族风雨桥', en: 'Dong wind-and-rain bridge' },
  summary: {
    zh: '侗族的廊桥，因能遮风避雨得名，又叫花桥。青石砌船形桥墩，墩上用杉木圆木层层挑出，托起桥身；桥面盖长廊，两侧设长凳，墩上各建一座多重檐的桥亭。全用榫卯，不用钉子。',
    en: 'The roofed bridges of the Dong, named for the shelter they give from wind and rain, and also called flower bridges. Boat-shaped piers of dressed stone carry layers of fir logs that reach out to hold the deck. A long gallery with benches on both sides covers the deck, and a pavilion of several tiers stands over every pier. Like a drum tower it is joined with mortise and tenon, without nails.',
  },
  tags: ['architecture', 'bridge', 'wood', 'stone', 'village', 'guangxi', 'guizhou', 'ich'],
  dimensions: [64.075, 14.75, 8.64],
  triangleBudget: 5000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  spans: {
    type: 'choice',
    default: 'four',
    options: ['one', 'two', 'three', 'four'],
    optionLabels: {
      one: { zh: '一孔', en: 'One span' },
      two: { zh: '两孔', en: 'Two spans' },
      three: { zh: '三孔', en: 'Three spans' },
      four: { zh: '四孔', en: 'Four spans' },
    },
    affects: 'geometry',
    label: { zh: '桥孔', en: 'Spans' },
    describe: { zh: '桥孔数；两端桥台和每个桥墩上各有一座桥亭。', en: 'Number of spans; a pavilion stands on each abutment and pier.' },
  },
  span: {
    type: 'range',
    default: 14,
    min: 9,
    max: 18,
    step: 0.5,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '孔跨', en: 'Span' },
    describe: { zh: '相邻桥墩中心的距离。', en: 'Distance between the centers of neighboring piers.' },
  },
  tiers: {
    type: 'range',
    default: 3,
    min: 2,
    max: 4,
    step: 1,
    affects: 'geometry',
    label: { zh: '桥亭檐层', en: 'Pavilion tiers' },
    describe: { zh: '桥亭的重檐层数；居中的桥亭多一层，做六角。', en: 'Tiers of eaves on the pavilions; the middle one has one more and six corners.' },
  },
  skirt: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '桥身披檐', en: 'Skirt roof' },
    describe: { zh: '栏杆外侧向下的一道披檐，护住下面的木梁。', en: 'A narrow roof below the railings that keeps rain off the timber beams.' },
  },
  whiteTops: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '白色亭顶', en: 'White pavilion tops' },
    describe: { zh: '中间几座桥亭的尖顶刷白，程阳桥就是这样；关闭后和其他瓦面同色。', en: 'The pointed tops of the middle pavilions are whitened, as on the Chengyang bridge. Turn off for plain tiles.' },
  },
  woodColor: {
    type: 'color',
    default: '#4e3426',
    label: { zh: '木色', en: 'Wood' },
    describe: { zh: '杉木的颜色。', en: 'Color of the fir timber.' },
  },
  roofColor: {
    type: 'color',
    default: '#4d5052',
    label: { zh: '瓦色', en: 'Roof tiles' },
    describe: { zh: '青瓦的颜色。', en: 'Color of the grey tiles.' },
  },
  trimColor: {
    type: 'color',
    default: '#e8e3d5',
    label: { zh: '白檐', en: 'White trim' },
    describe: { zh: '涂白的封檐板、屋脊和翘角。', en: 'The whitened eave boards, ridges and upturned corners.' },
  },
  stoneColor: {
    type: 'color',
    default: '#8a877d',
    label: { zh: '桥墩', en: 'Piers' },
    describe: { zh: '青石桥墩的颜色。', en: 'Color of the stone piers.' },
  },
});

export type DongWindRainBridgeParams = ParamValues<typeof params>;

export const presets = {
  grand: {},
  village: { spans: 'two', span: 11, tiers: 2 },
  single: { spans: 'one', span: 12, tiers: 2, skirt: false },
  pale: { spans: 'three', whiteTops: false, woodColor: '#6b4a33', roofColor: '#5c5f60' },
} satisfies Record<string, Partial<DongWindRainBridgeParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  grand: { zh: '四孔五亭', en: 'Four spans, five pavilions' },
  village: { zh: '两孔寨桥', en: 'Two-span village bridge' },
  single: { zh: '单孔小桥', en: 'Single span' },
  pale: { zh: '三孔浅木', en: 'Three spans, pale wood' },
};

const SPANS = { one: 1, two: 2, three: 3, four: 4 } as const;

/** A boat-shaped stone pier: pointed both up- and downstream (along Z), slightly battered. */
function pier(x: number, y1: number, hw: number, hl: number): BufferGeometry[] {
  const plan = (s: number): [number, number][] => [[0, hl * s], [hw * s, (hl - 1.3) * s], [hw * s, -(hl - 1.3) * s], [0, -hl * s], [-hw * s, -(hl - 1.3) * s], [-hw * s, (hl - 1.3) * s]];
  const courses = [0, 0.4, 0.75, 1];
  const out: BufferGeometry[] = [];
  for (let c = 0; c < courses.length - 1; c++) {
    const [t0, t1] = [courses[c]!, courses[c + 1]!];
    const [a, b] = [plan(lerp(1.08, 1, t0)), plan(lerp(1.08, 1, t1))];
    const list: Vector3Tuple[][] = [];
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      list.push([[x + a[i]![0], y1 * t0, a[i]![1]], [x + a[j]![0], y1 * t0, a[j]![1]], [x + b[j]![0], y1 * t1, b[j]![1]], [x + b[i]![0], y1 * t1, b[i]![1]]]);
    }
    // Close the two ends of the masonry, sharing the six course corners.
    if (c === 0 || c === courses.length - 2) {
      const top = c !== 0;
      const cap = (top ? b : a).map(([dx, z]): Vector3Tuple => [x + dx, top ? y1 : 0, z]);
      if (!top) cap.reverse();
      list.push([cap[0]!, cap[1]!, cap[2]!, cap[3]!], [cap[0]!, cap[3]!, cap[4]!, cap[5]!]);
    }
    out.push(quadMesh(list));
  }
  return out;
}

/** A thin sloping roof sheet along X with an underside. */
function sheet(x0: number, x1: number, a: [number, number], c: [number, number]): BufferGeometry {
  // a = (z, y) of the upper edge, c = (z, y) of the lower edge
  const top: Vector3Tuple[] = [[x0, a[1], a[0]], [x1, a[1], a[0]], [x1, c[1], c[0]], [x0, c[1], c[0]]];
  const up = (c[0] - a[0]) > 0;
  const q = up ? [top[3]!, top[2]!, top[1]!, top[0]!] : top;
  const under = q.map(([x, y, z]) => [x, y - 0.08, z] as Vector3Tuple).reverse();
  return quadMesh([q, under]);
}

export function createAsset(input: Partial<DongWindRainBridgeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('roof', p.roofColor)
    .zone('trim', p.trimColor)
    .zone('stone', p.stoneColor)
    .zone('gourd', '#c98a35')
    .zone('shadow', '#1d1612');

  const spans = SPANS[p.spans];
  const L = p.span;
  const D = 6.2; // deck
  const pierTop = D - 1.45;
  const hz = 1.9; // half width of the gallery (post lines)
  const xs = Array.from({ length: spans + 1 }, (_, k) => (k - spans / 2) * L);
  const ends: [number, number] = [xs[0]! - 2.2, xs[spans]! + 2.2];
  const mid = spans % 2 === 0 ? spans / 2 : -1;

  // Piers in the river, solid abutments at both ends
  const stones: BufferGeometry[][] = [[], [], []];
  for (let k = 1; k < spans; k++) pier(xs[k]!, pierTop, 1.25, 4).forEach((g, c) => stones[c]!.push(g));
  for (const [k, s] of [[0, -1], [spans, 1]] as const) {
    stones[0]!.push(box([4.4, pierTop * 0.5, 7.6], [xs[k]! + s * 0.4, pierTop * 0.25, 0]));
    stones[1]!.push(box([4.2, pierTop * 0.5, 7.2], [xs[k]! + s * 0.4, pierTop * 0.75, 0]));
  }
  b.add('piers_low', combine(stones[0]!), 'stone', { shade: 0.82 });
  b.add('piers_mid', combine(stones[1]!), 'stone', { shade: 0.95 });
  if (stones[2]!.length) b.add('piers_top', combine(stones[2]!), 'stone', { shade: 1.05 });

  // Cantilevered log layers on every support, long beams across the spans
  const logs: BufferGeometry[] = [];
  const zs = [-1.5, -0.5, 0.5, 1.5];
  // Derive the three courses from the available depth. Flat bearing
  // faces meet at each level, even on the shortest span.
  const deckThickness = .22;
  const rise = (D - deckThickness - pierTop) / 3;
  const r = rise / 2;
  const log = (x0: number, x1: number, layer: number, z: number) =>
    extrudeSide([[-r * 1.15, 0], [-r * .58, -r], [r * .58, -r],
      [r * 1.15, 0], [r * .58, r], [-r * .58, r]], x1 - x0)
      .translate((x0 + x1) / 2, pierTop + (layer + .5) * rise, z);
  for (let k = 0; k <= spans; k++) {
    for (const [layer, reach] of [2.4, 4].entries()) {
      const left = k === 0 ? .6 : reach, right = k === spans ? .6 : reach;
      for (const z of zs) logs.push(log(xs[k]! - left, xs[k]! + right, layer, z));
    }
  }
  b.add('cantilever_logs', combine(logs), 'wood', { shade: .78 });
  // Adjacent long beams meet end to end over the supports. Build their
  // continuous silhouette without hidden faces at these joints.
  b.add('span_beams', combine(zs.map(z => log(xs[0]! - 1, xs[spans]! + 1, 2, z))), 'wood', { shade: .89 });

  // Deck, posts, railings and benches
  const len = ends[1] - ends[0];
  b.add('deck', box([len, deckThickness, hz * 2 + 0.7], [0, D - deckThickness / 2, 0]), 'wood', { shade: 0.7 });
  const posts: BufferGeometry[] = [];
  const nb = Math.round(len / 3);
  for (let i = 0; i <= nb; i++) {
    const x = lerp(ends[0] + 0.15, ends[1] - 0.15, i / nb);
    for (const s of [-1, 1]) posts.push(loft([{ at: [x, D, s * hz], rx: 0.11, ry: 0.11 }, { at: [x, D + 2.7, s * hz], rx: 0.11, ry: 0.11 }], { rect: true, capStart: false, capEnd: false }));
  }
  b.add('posts', combine(posts), 'wood', { shade: 0.85 });
  const rails: BufferGeometry[] = [];
  const benches: BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    rails.push(box([len, .78, .06], [0, D + .39, s * (hz + 0.12)]), box([len, 0.08, 0.2], [0, D + 0.82, s * (hz + 0.12)]));
    benches.push(box([len - 0.4, 0.06, 0.4], [0, D + 0.45, s * (hz - 0.25)]), box([len - 0.4, .42, .05], [0, D + .21, s * (hz - 0.43)]));
  }
  b.add('railings', combine(rails), 'wood', { shade: 1.05 });
  b.add('benches', combine(benches), 'wood', { shade: 1.18 });

  // Gallery roof: a gable along the whole bridge, white eave boards and ridge
  const ye = D + 2.75;
  const yr = D + 3.85;
  const ze = hz + 1.0;
  const beamTop = yr + (ye - yr) * hz / ze - .08;
  b.add('gallery_beams', combine([-1, 1].map(s =>
    box([len, beamTop - (D + 2.7), .22], [0, (beamTop + D + 2.7) / 2, s * hz]))), 'wood');
  // The roof stops inside the end pavilions, whose lowest eaves take over.
  const roofEnds = [xs[0]! - 1.2, xs[spans]! + 1.2] as const;
  b.add('gallery_roof', combine([sheet(roofEnds[0], roofEnds[1], [0, yr], [ze, ye]), sheet(roofEnds[0], roofEnds[1], [0, yr], [-ze, ye])]), 'roof');
  b.add('gallery_trim', combine([
    box([roofEnds[1] - roofEnds[0], 0.12, 0.08], [0, ye - 0.06, ze]),
    box([roofEnds[1] - roofEnds[0], 0.12, 0.08], [0, ye - 0.06, -ze]),
    box([roofEnds[1] - roofEnds[0], 0.16, 0.16], [0, yr + 0.02, 0]),
  ]), 'trim');
  b.add('gallery_ceiling', quadMesh([[[ends[0], D + 2.7, -hz], [ends[1], D + 2.7, -hz], [ends[1], D + 2.7, hz], [ends[0], D + 2.7, hz]]]), 'shadow', { shade: 1.5 });
  const gable = (x: number, s: number) => {
    const g = new BufferGeometry();
    const pts = [[x, ye, -ze], [x, ye, ze], [x, yr, 0]];
    g.setAttribute('position', new BufferAttribute(new Float32Array((s < 0 ? pts : [pts[1]!, pts[0]!, pts[2]!]).flat()), 3));
    return g;
  };
  b.add('gallery_gables', combine([gable(roofEnds[0], -1), gable(roofEnds[1], 1)]), 'wood', { shade: 0.8 });
  if (p.skirt) {
    b.add('skirt_roof', combine([sheet(ends[0], ends[1], [hz + 0.2, D + 0.15], [hz + 0.95, D - 0.5]), sheet(ends[0], ends[1], [-hz - 0.2, D + 0.15], [-hz - 0.95, D - 0.5])]), 'roof', { shade: 0.95 });
    b.add('skirt_trim', combine([-1, 1].map((s) => box([len, 0.12, 0.06], [0, D - 0.56, s * (hz + 0.97)]))), 'trim', { shade: 0.95 });
  }

  // A pavilion on every support; the middle one has six corners and one tier more
  const tiles: BufferGeometry[] = [];
  const boards: BufferGeometry[] = [];
  const soffits: BufferGeometry[] = [];
  const ridges: BufferGeometry[] = [];
  const walls: BufferGeometry[] = [];
  const finials: BufferGeometry[] = [];
  const gourds: BufferGeometry[] = [];
  const tops: BufferGeometry[] = [];
  const gableWalls: BufferGeometry[] = [];
  // The eaves take up about half of the space between piers.
  const reach = Math.max(2.85, Math.min(3.7, L * .26));
  for (let k = 0; k <= spans; k++) {
    const big = k === mid;
    const n = big ? 6 : 4;
    const tiers = p.tiers + (big ? 1 : 0);
    const shift = (g: BufferGeometry) => g.translate(xs[k]!, 0, 0);
    let y = D + 2.95;
    let a = reach + (big ? .1 : 0);
    for (let t = 0; t < tiers; t++) {
      const inner = a - 0.75;
      const e = polygonEave({ sides: n, outer: a, inner, y0: y, y1: y + 0.55, lift: 0.22, board: 0.12, ridge: 0.05 });
      tiles.push(shift(e.tiles));
      boards.push(shift(e.board!));
      soffits.push(shift(e.soffit));
      ridges.push(...e.ridges.map(shift));
      const next = y + 0.95;
      if (t < tiers - 1) walls.push(shift(polygonWall(n, inner, inner, y + 0.5, next + 0.165)));
      a = inner + 0.35;
      y = next;
    }
    const yt = y - 0.95 + 0.55;
    if (k === 0 || k === spans) {
      // The pavilions at both ends finish in a gable that faces the way in.
      const g = a - .35, rise = 1.15, x1 = g + .3;
      tiles.push(shift(combine([1, -1].map((s) => sheet(-x1, x1, [0, yt + rise], [s * (g + .05), yt - .02])))));
      for (const s of [-1, 1]) {
        const tri: Vector3Tuple[] = [[s * (g - .04), yt - .02, s * g], [s * (g - .04), yt - .02, -s * g], [s * (g - .04), yt + rise - .06, 0]];
        gableWalls.push(shift(triMesh([tri])));
        for (const q of [-1, 1]) ridges.push(shift(loft([
          { at: [s * x1, yt + rise - .05, 0], rx: .05, ry: .1 }, { at: [s * x1, yt - .06, q * (g + .05)], rx: .05, ry: .1 },
        ], { rect: true, side: [1, 0, 0] })));
      }
      ridges.push(shift(box([x1 * 2 + .1, .2, .14], [0, yt + rise + .03, 0])));
      continue;
    }
    // pointed top
    const top = polygonEave({ sides: n, outer: a - 0.35, inner: 0.03, y0: yt, y1: yt + 1.2, board: 0 });
    (p.whiteTops ? tops : tiles).push(shift(top.tiles));
    gourds.push(shift(lathe([[0, yt + 1.12], [0.14, yt + 1.2], [0.15, yt + 1.34], [0.07, yt + 1.44], [0.11, yt + 1.54], [0.03, yt + 1.68], [0, yt + 1.7]], 6)));
    finials.push(shift(loft([{ at: [0, yt + 1.66, 0], rx: 0.025, ry: 0.025 }, { at: [0, yt + 2.2, 0], rx: 0.003, ry: 0.003 }], { sides: 4, capStart: false })));
  }
  b.add('pavilion_tiles', combine(tiles), 'roof', { shade: 1.06 });
  b.add('pavilion_boards', combine(boards), 'trim');
  b.add('pavilion_soffits', combine(soffits), 'wood', { shade: 0.62 });
  b.add('pavilion_ridges', combine(ridges), 'trim', { shade: 1.05 });
  if (walls.length) b.add('pavilion_walls', combine(walls), 'wood', { shade: 0.78 });
  if (tops.length) b.add('pavilion_tops', combine(tops), 'trim', { shade: 0.94 });
  b.add('pavilion_gables', combine(gableWalls), 'wood', { shade: 0.8 });
  if (gourds.length) {
    b.add('pavilion_gourds', combine(gourds), 'gourd');
    b.add('pavilion_finials', combine(finials), 'trim', { shade: 0.8 });
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
