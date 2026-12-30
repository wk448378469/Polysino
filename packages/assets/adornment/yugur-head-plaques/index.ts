/**
 * Yugur braid plaques (裕固族头面): two long beaded bands hung from the braids in front,
 * each a broad chest plaque followed by narrower pieces linked with metal clasps.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The beaded faces look toward +Z.
 */
import { BufferGeometry, ShapeUtils, Vector2, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, loft, rack, resolveParams, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yugur-head-plaques', version: '0.1.0', category: 'adornment', ethnicGroups: ['yugur'],
  name: { zh: '裕固族头面', en: 'Yugur braid plaques' },
  summary: {
    zh: '甘肃肃南的裕固族妇女出嫁后，把头发梳成三条辫子，每条辫子上系一条长长的“头面”。红珊瑚珠铺满底子，嵌着银牌、白贝和绿松石色的珠子，一节节用金属环扣接起来，从耳边一直垂到袍脚。这里是胸前的两条。',
    en: 'After marriage a Yugur woman of Sunan, Gansu, wears her hair in three braids and ties a long beaded band to each. Coral beads cover the ground, set with silver plaques, white shell and green beads. Metal clasps link the pieces, which hang from the ears to the hem of the robe. These are the two worn in front.',
  },
  tags: ['甘肃', '肃南', '头饰', '珊瑚', '银牌', '贝壳', '婚礼', 'Gansu', 'Sunan', 'coral', 'silver', 'shell', 'beadwork', 'wedding'],
  dimensions: [0.6, 1.56, 0.3], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range', default: 1.38, min: 1.2, max: 1.5, step: .02, unit: 'm', affects: 'geometry',
    label: { zh: '长度', en: 'Length' },
    describe: { zh: '从顶上的扣子到绿穗末端。头面照戴的人身高来做。', en: 'From the top button to the end of the green tassel. The bands are made to suit the wearer’s height.' },
  },
  tassels: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '红穗', en: 'Red tassels' },
    describe: { zh: '胸牌下沿的三束红线穗。', en: 'Three red tassels along the foot of the chest plaque.' },
  },
  coralColor: { type: 'color', default: '#bd5128', label: { zh: '珊瑚珠', en: 'Coral beads' }, describe: { zh: '铺满底子的红珊瑚珠。', en: 'Coral beads that cover the ground.' } },
  shellColor: { type: 'color', default: '#ece7da', label: { zh: '白贝白珠', en: 'White shell' }, describe: { zh: '白色的贝壳扣和勾边的小珠。', en: 'Shell buttons and the small white beads of the outlines.' } },
  borderColor: { type: 'color', default: '#ab2436', label: { zh: '红边', en: 'Red border' }, describe: { zh: '珠面四周的红布边，也用在红穗上。', en: 'Red cloth round the beadwork, also used for the red tassels.' } },
  silverColor: { type: 'color', default: '#8b8a7c', label: { zh: '银牌', en: 'Silver' }, describe: { zh: '旧银的灰色，用在银牌和环扣上。', en: 'Gray of old silver, on the plaques and clasps.' } },
  tasselColor: { type: 'color', default: '#4f7350', label: { zh: '绿穗', en: 'Green tassel' }, describe: { zh: '最下端的绿色长穗。', en: 'The long green tassel at the foot.' } },
});

export type YugurHeadPlaquesParams = ParamValues<typeof params>;
export const presets = {
  coral: {}, bright: { coralColor: '#cf3f24', silverColor: '#c3c5c2', tasselColor: '#2f7a5a' }, plain: { tassels: false },
} satisfies Record<string, Partial<YugurHeadPlaquesParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  coral: { zh: '旧珊瑚', en: 'Old coral' }, bright: { zh: '新做', en: 'Newly made' }, plain: { zh: '不挂红穗', en: 'No red tassels' },
};

type P2 = readonly [number, number];
type Zone = 'coral' | 'shell' | 'border' | 'silver' | 'tassel' | 'edge' | 'cream' | 'blue' | 'green';
/** Half the width of the chest plaque, its thickness, and the step between layers of beadwork. */
const HALF = .083, THICK = .006, LAYER = .0007;
const SHOULDER = -.085, FOOT = -.462, STRIP = .025, PIECE = .034;

export function createAsset(input: Partial<YugurHeadPlaquesParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('coral', p.coralColor).zone('shell', p.shellColor).zone('border', p.borderColor)
    .zone('silver', p.silverColor).zone('tassel', p.tasselColor).zone('edge', '#26312e').zone('cream', '#cbb88f')
    .zone('blue', '#3a86ab').zone('green', '#4ba58a').zone('stand', '#5b4634');
  const parts = new Map<string, { zone: Zone; list: BufferGeometry[] }>();
  const add = (name: string, zone: Zone, ...list: BufferGeometry[]) => {
    if (!parts.has(name)) parts.set(name, { zone, list: [] });
    parts.get(name)!.list.push(...list);
  };

  /** A flat patch of beadwork on one of the layers above the backing. */
  const patch = (pts: readonly P2[], layer: number) => {
    const z = THICK / 2 + layer * LAYER, v = pts.map(([x, y]) => new Vector2(x, y));
    const ccw = ShapeUtils.isClockWise(v) ? v.reverse() : v;
    return triMesh(ShapeUtils.triangulateShape(ccw, []).map(t => t.map(i => [ccw[i!]!.x, ccw[i!]!.y, z] as Vector3Tuple)));
  };
  const rect = (x: number, y0: number, y1: number, half: number, layer: number) => patch([[x - half, y0], [x + half, y0], [x + half, y1], [x - half, y1]], layer);
  const disc = (x: number, y: number, r: number, layer: number, sides = 6) =>
    patch(Array.from({ length: sides }, (_, i) => [x + r * Math.cos(i * 2 * Math.PI / sides), y + r * Math.sin(i * 2 * Math.PI / sides)] as P2), layer);
  /** A drop standing on its round end, for the outlines of the beadwork. */
  const drop = (x: number, y: number, r: number, tip: number, layer: number) => patch([
    [x, y + tip], ...[25, -15, -60, -120, -165, -205].map(d => [x + r * Math.cos(d * Math.PI / 180), y + r * Math.sin(d * Math.PI / 180)] as P2),
  ], layer);
  /** A round shell button that stands proud of the cloth. */
  const button = (x: number, y: number, r: number, z = THICK / 2, sides = 6) => {
    const at = (i: number, d: number): Vector3Tuple => [x + r * Math.cos(i * 2 * Math.PI / sides), y + r * Math.sin(i * 2 * Math.PI / sides), z + d];
    return triMesh(Array.from({ length: sides }, (_, i) => [[x, y, z + .004] as Vector3Tuple, at(i, .001), at(i + 1, .001)]));
  };
  /** The plaque outline, drawn in by m on every side. */
  const gable = (m: number): P2[] => [[0, -.004 - m * 1.4], [-HALF + m, SHOULDER - m * .4], [-HALF + m, FOOT + m], [HALF - m, FOOT + m], [HALF - m, SHOULDER - m * .4]];

  const rowY = [FOOT - .009, FOOT - .029];
  const strip = -.665 - (p.length - 1.38) * .35, piece = strip - .02, pieceEnd = piece - .145;
  const last = pieceEnd - .02, end = -p.length + .245;

  // Chest plaque: dark edge, cream and red borders, then the coral ground.
  const outline = gable(0), front = (z: number) => outline.map(([x, y]) => [x, y, z] as Vector3Tuple);
  const f = front(THICK / 2), r = front(-THICK / 2);
  add('backing', 'edge', triMesh([
    [f[0]!, f[1]!, f[4]!], [f[1]!, f[2]!, f[3]!], [f[1]!, f[3]!, f[4]!], [r[0]!, r[4]!, r[1]!], [r[1]!, r[3]!, r[2]!], [r[1]!, r[4]!, r[3]!],
    ...f.flatMap((q, i) => { const j = (i + 1) % 5; return [[q, r[i]!, r[j]!], [q, r[j]!, f[j]!]]; }),
  ]));
  add('cream_border', 'cream', patch(gable(.005), 1));
  add('red_border', 'border', patch(gable(.0095), 2));
  add('coral_ground', 'coral', rect(0, FOOT + .02, -.122, HALF - .0165, 3));
  // Gable: a pointed medallion between two leaves, outlined in white.
  add('white_outline', 'shell', patch([[0, -.02], [.014, -.043], [.032, -.06], [.03, -.079], [.02, -.093], [-.02, -.093], [-.03, -.079], [-.032, -.06], [-.014, -.043]], 3));
  add('coral_ground', 'coral', patch([[0, -.031], [.0115, -.0465], [.027, -.0615], [.026, -.077], [.017, -.089], [-.017, -.089], [-.026, -.077], [-.027, -.0615], [-.0115, -.0465]], 4));
  add('shell_buttons', 'shell', button(0, -.06, .011, THICK / 2 + 4 * LAYER, 8));
  for (const k of [-1, 1]) {
    const leaf = (m: number): P2[] => [[k * (.034 + m), -.066 - m], [k * (.046 - m * .3), -.064 - m], [k * (.069 - m * 2.4), -.088 + m * .5], [k * (.034 + m), -.092 + m]];
    add('white_outline', 'shell', patch(leaf(0), 3));
    add('coral_ground', 'coral', patch(leaf(.0035), 4));
    add('green_beads', 'green', disc(k * .044, -.079, .0042, 5), disc(k * .014, -.107, .0036, 4));
    add('shell_buttons', 'shell', button(k * .031, -.107, .0075, THICK / 2 + 2 * LAYER), button(k * (HALF - .002), SHOULDER - .004, .011, THICK / 2 - .001));
  }
  add('shell_buttons', 'shell', button(0, -.107, .004, THICK / 2 + 2 * LAYER), button(0, -.008, .011, THICK / 2 - .001));
  // Two silver plaques, the upper one with blue enamel.
  for (const [top, blue] of [[-.128, true], [-.337, false]] as const) {
    add('red_border', 'border', rect(0, top - .088, top, .035, 4));
    const plate = box([.058, .076, .004], [0, top - .042, THICK / 2 + 4 * LAYER + .0019]);
    add('silver_plaques', 'silver', plate);
    const z = 4 + .0041 / LAYER;
    add('plaque_wells', 'edge', rect(0, top - .07, top - .014, .02, z));
    if (blue) add('blue_beads', 'blue', patch([[0, top - .022], [.008, top - .042], [0, top - .062], [-.008, top - .042]], z + 1));
    else add('green_beads', 'green', disc(0, top - .042, .008, z + 1));
  }
  // Trefoil of one drop over two rounds.
  const mid = -.268;
  add('white_outline', 'shell', drop(0, mid + .018, .021, .051, 4), ...[-1, 1].map(k => disc(k * .0235, mid - .02, .0235, 4.4, 10)));
  add('coral_ground', 'coral', drop(0, mid + .02, .0125, .032, 5));
  add('green_beads', 'green', disc(0, mid + .02, .005, 6));
  for (const k of [-1, 1]) {
    add('blue_beads', 'blue', disc(k * .0235, mid - .02, .014, 5.4, 8));
    add('shell_buttons', 'shell', button(k * .0235, mid - .02, .008, THICK / 2 + 5.4 * LAYER));
  }
  add('white_outline', 'shell', ...[-1, 0, 1].map(k => rect(k * .045, FOOT + .027, FOOT + .037, .011, 4)));
  // Rows of shell buttons along the foot.
  add('button_band', 'border', box([2 * HALF, .042, THICK * .7], [0, FOOT - .019, 0]));
  const seat = THICK * .35;
  add('shell_buttons', 'shell', ...rowY.flatMap(y => Array.from({ length: 8 }, (_, i) => button(-.0735 + .021 * i, y, .0101, seat))),
    ...[-1, 0, 1].map(k => button(k * .072, FOOT + .009, .0095, THICK / 2 + 2 * LAYER)));

  if (p.tassels) for (const k of [-1, 0, 1]) {
    const top = FOOT - .04, x = k * .07;
    add('red_tassels', 'border', loft([{ at: [x, top + .004, 0], rx: .003, ry: .003 }, { at: [x, top - .016, 0], rx: .0075, ry: .007 }, { at: [x, top - .145, .001], rx: .0135, ry: .009 }], { sides: 6 }));
  }

  // Lower pieces: a strip, a short piece and a long piece, joined by clasps.
  const panel = (y1: number, y0: number, half: number, squares: number, corners: boolean) => {
    add('backing', 'edge', box([2 * half, y1 - y0, THICK], [0, (y1 + y0) / 2, 0]));
    add('red_border', 'border', rect(0, y0 + .003, y1 - .003, half - .003, 1));
    add('white_outline', 'shell', rect(0, y0 + .008, y1 - .008, half - .008, 2));
    const a = y0 + .014, h = (y1 - .014 - a) / squares;
    for (let i = 0; i < squares; i++) {
      add('coral_ground', 'coral', rect(0, a + h * i + .002, a + h * (i + 1) - .002, half - .013, 3));
      add(i % 2 ? 'green_beads' : 'white_outline', i % 2 ? 'green' : 'shell', disc(0, a + h * (i + .5), .0055, 4));
    }
    if (corners) add('shell_buttons', 'shell', ...[-1, 1].flatMap(k => [y1, y0].map(y => button(k * half, y, .0065, THICK / 2 - .001))));
  };
  const clasp = (y1: number, y0: number) => {
    add('clasps', 'silver', box([.036, (y1 - y0) * .72, .009], [0, (y1 + y0) / 2, 0]));
    add('links', 'border', box([.03, y1 - y0 + .004, .003], [0, (y1 + y0) / 2, 0]));
  };
  add('backing', 'edge', box([2 * STRIP, -.45 - strip, .004], [0, (-.45 + strip) / 2, -THICK / 2 - .0021]));
  const low = -THICK / LAYER - .15;
  add('cream_border', 'cream', rect(0, strip + .003, FOOT - .036, STRIP - .003, low + 1));
  add('blue_beads', 'blue', rect(0, strip + .006, FOOT - .036, STRIP - .007, low + 2));
  add('coral_ground', 'coral', rect(0, strip + .012, FOOT - .036, STRIP - .013, low + 3));
  clasp(strip, piece);
  panel(piece, pieceEnd, PIECE, 2, true);
  clasp(pieceEnd, last);
  panel(last, end, PIECE, 3, true);
  add('clasps', 'silver', loft([{ at: [0, end - .004, -.005], rx: .025, ry: .025 }, { at: [0, end - .004, .006], rx: .025, ry: .025 }, { at: [0, end - .004, .009], rx: .013, ry: .013 }], { sides: 10 }));
  add('green_tassels', 'tassel', loft([{ at: [0, end - .012, 0], rx: .022, ry: .004 }, { at: [0, end - .05, 0], rx: .037, ry: .011 }, { at: [0, -p.length, .002], rx: .045, ry: .014 }], { sides: 8 }));

  const BAR = p.length + .165, SPREAD = .105;
  for (const [name, { zone, list }] of parts) {
    const one = combine(list);
    b.add(name, combine([-SPREAD, SPREAD].map(x => one.clone().translate(x, BAR - .065, .02))), zone);
  }
  // Each band hangs by a cord behind its top button.
  b.add('cords', combine([-SPREAD, SPREAD].map(x => rod([x, BAR, .01], [x, BAR - .076, .019], .0025, 4))), 'edge');
  b.add('stand', rack(.5, BAR, .3), 'stand');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
