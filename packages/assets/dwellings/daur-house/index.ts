/**
 * Daur farmhouse (达斡尔族民居): a thatched, mud-plastered house with many
 * windows and free-standing cone chimneys beside the gables.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The front (+Z) is the south side, so
 * west, the honored side, is -X.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeShape,
  extrudeSide,
  lathe,
  resolveParams,
  rod,
  shapeFrom,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'daur-house',
  version: '0.2.0',
  category: 'dwellings',
  ethnicGroups: ['daur'],
  name: { zh: '达斡尔族民居', en: 'Daur farmhouse' },
  summary: {
    zh: '达斡尔族的「介」字形草房：松木或桦木房架，土坯墙里外抹黄泥，厚厚的苫草顶用木条压住。窗户多是它最鲜明的特点，连山墙也开窗；烟囱不在屋顶上，而是立在山墙外，下宽上窄。',
    en: 'The thatched farmhouse of the Daur: a pine or birch frame, adobe walls plastered with yellow mud inside and out, and a thick thatch held down with wooden battens. Its most striking feature is its many windows, even in the gables; the chimneys do not pierce the roof but stand outside the gables, broad at the base and narrow at the top.',
  },
  tags: ['dwelling', 'house', 'thatch', 'adobe', 'farmhouse', 'ich'],
  dimensions: [15.793, 5.296, 9.2],
  triangleBudget: 5000,
  etiquette: {
    zh: '房子坐北朝南；屋里以西屋为贵，西屋南炕由长辈居住，西炕供客人起居。',
    en: 'The house faces south. The west room is the honored one: its south heated bed is for the elders, its west one for guests.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  bays: {
    type: 'choice',
    default: 'three',
    options: ['two', 'three'],
    optionLabels: { two: { zh: '两间', en: 'Two rooms' }, three: { zh: '三间', en: 'Three rooms' } },
    affects: 'geometry',
    label: { zh: '间数', en: 'Rooms' },
    describe: {
      zh: '两间房西屋住人、东屋做厨房，只在西侧立烟囱；三间房中间是厨房，两边住人，东西各立一个烟囱。',
      en: 'With two rooms the west one is for living and the east one is the kitchen, with a single chimney to the west; with three the kitchen is in the middle and a chimney stands at each end.',
    },
  },
  eastRoom: {
    type: 'choice',
    default: 'gable',
    options: ['gable', 'south'],
    optionLabels: {
      gable: { zh: '南二东二（共 11 扇）', en: 'Two south, two east (11 in all)' },
      south: { zh: '南三（共 10 扇）', en: 'Three south (10 in all)' },
    },
    affects: 'geometry',
    label: { zh: '东屋开窗', en: 'East room windows' },
    describe: {
      zh: '三间房东屋的窗有两种记载：南墙、东山墙各两扇，或只在南墙开三扇。两间房的东屋是厨房，不受影响。',
      en: 'Sources give two layouts for the east room of a three-room house: two windows each in the south wall and east gable, or three in the south wall only. No effect with two rooms, where the east room is the kitchen.',
    },
  },
  thatch: {
    type: 'range',
    default: 0.35,
    min: 0.2,
    max: 0.5,
    step: 0.05,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '苫草厚度', en: 'Thatch thickness' },
    describe: { zh: '各处记载从 20 厘米到半米不等。', en: 'Sources give anything from 20 cm to half a meter.' },
  },
  battens: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '压草木条', en: 'Roof battens' },
    describe: { zh: '在草顶上用木条分块打格压实，防风雪掀草。', en: 'A grid of wooden strips pressing the thatch down against wind and snow.' },
  },
  lattice: {
    type: 'choice',
    default: 'fret',
    options: ['fret', 'bars', 'grid', 'diamond'],
    optionLabels: {
      fret: { zh: '上直棂下回纹', en: 'Bars above, fret below' },
      bars: { zh: '直棂', en: 'Upright bars' },
      grid: { zh: '方格', en: 'Square grid' },
      diamond: { zh: '菱形', en: 'Diamond' },
    },
    affects: 'geometry',
    label: { zh: '窗棂', en: 'Window lattice' },
    describe: { zh: '博物馆复原的南窗上扇是直棂、下扇是回纹；也有直棂、方格、菱形的。门两侧的窗在前两种里都是直棂。', en: 'A museum reconstruction has upright bars in the upper sash and a fret in the lower one; bars, square grids and diamonds are also known. The windows beside the door keep upright bars in the first two.' },
  },
  fence: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '柳条篱笆', en: 'Willow fence' },
    describe: { zh: '房前用红柳条编成人字纹的篱笆，中间留院门。', en: 'A fence of red willow rods woven in a herringbone pattern in front of the house, with a gateway in the middle.' },
  },
  wallColor: {
    type: 'color',
    default: '#c9a56c',
    label: { zh: '泥墙', en: 'Mud walls' },
    describe: { zh: '墙面和烟囱外抹的黄泥。', en: 'The yellow mud plaster of the walls and chimneys.' },
  },
  thatchColor: {
    type: 'color',
    default: '#8f7a57',
    label: { zh: '苫草', en: 'Thatch' },
    describe: { zh: '新草偏黄，年久变灰褐。', en: 'Yellowish when new, weathering to gray-brown.' },
  },
  woodColor: {
    type: 'color',
    default: '#8a5a36',
    label: { zh: '门窗木料', en: 'Woodwork' },
    describe: { zh: '门、窗、椽子和压草木条。', en: 'Door, windows, rafters and roof battens.' },
  },
  paperColor: {
    type: 'color',
    default: '#efe3c2',
    label: { zh: '窗纸', en: 'Window paper' },
    describe: { zh: '刷过豆油的高丽纸，透光、防水。', en: 'Tough paper brushed with soybean oil, translucent and waterproof.' },
  },
  willowColor: {
    type: 'color',
    default: '#8c4f3a',
    label: { zh: '柳条', en: 'Willow' },
    describe: { zh: '篱笆红柳条的颜色。', en: 'Color of the red willow fence.' },
  },
});

export type DaurHouseParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  courtyard: { fence: true },
  tenWindows: { eastRoom: 'south' },
  twoRooms: { bays: 'two', lattice: 'grid' },
  weathered: { thatchColor: '#77705f', wallColor: '#b3a080', woodColor: '#6b5140' },
} satisfies Record<string, Partial<DaurHouseParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  courtyard: { zh: '带篱笆', en: 'With fence' },
  tenWindows: { zh: '南面八窗', en: 'Eight south windows' },
  twoRooms: { zh: '两间房', en: 'Two rooms' },
  weathered: { zh: '老屋', en: 'Weathered' },
};

const WALL = 2.5; // wall height
const RISE = 2.1; // wall top to the apex under the thatch
const EAVE = 0.55;
const GABLE = 0.45;
const REVEAL = 0.18; // depth of the window openings in the thick mud wall
const HEAD = 2.25; // top of every opening
const SILL = 0.74;

/** Bars of a window lattice in a w x h field centered on the origin, facing +Z. */
function latticeBars(kind: DaurHouseParams['lattice'], w: number, h: number): BufferGeometry {
  const t = 0.03;
  const bars: BufferGeometry[] = [];
  if (kind === 'fret') {
    // Upper sash: four bars and two rails. Lower sash: a rectangle tied to the frame.
    const q = h / 4;
    for (let i = 1; i <= 4; i++) bars.push(box([t, h / 2, t], [-w / 2 + (w * i) / 5, q, 0]));
    for (const y of [q * 0.45, q * 1.55]) bars.push(box([w, t, t * 0.7], [0, y, 0]));
    const a = w * 0.33, c = q * 0.5, d = 0.034;
    const loop = (x: number, y: number): Point2[] => [[-x, -y], [x, -y], [x, y], [-x, y]];
    bars.push(extrudeShape(shapeFrom(loop(a, c), [loop(a - d, c - d)]), t).translate(0, -q, 0));
    for (const x of [-1, 1]) {
      bars.push(box([w / 2 - a + 0.01, t, t], [x * (w / 2 + a - 0.01) / 2, -q, 0]));
      for (const y of [-1, 1]) bars.push(box([t, q - c + 0.01, t], [x * a * 0.45, -q + (y * (q + c - 0.01)) / 2, 0]));
    }
    return combine(bars);
  }
  if (kind === 'diamond') {
    // Two families of diagonals, clipped to the field.
    const step = 0.46;
    for (const s of [1, -1]) {
      for (let c = -(w + h) / 2 + step / 2; c < (w + h) / 2; c += step) {
        const x0 = Math.max(-w / 2, c - h / 2);
        const x1 = Math.min(w / 2, c + h / 2);
        if (x1 - x0 < 0.05) continue;
        bars.push(rod([x0, s * (c - x0), 0], [x1, s * (c - x1), 0], t * 0.6, 3));
      }
    }
    return combine(bars);
  }
  const nx = kind === 'bars' ? 5 : 3;
  const ys = kind === 'bars' ? [-0.36, 0.36] : [-0.25, 0, 0.25];
  for (let i = 1; i <= nx; i++) bars.push(box([t, h, t], [-w / 2 + (w * i) / (nx + 1), 0, 0]));
  for (const y of ys) bars.push(box([w, t, t * 0.7], [0, y * h, 0]));
  return combine(bars);
}

export function createAsset(input: Partial<DaurHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wall', p.wallColor)
    .zone('thatch', p.thatchColor)
    .zone('wood', p.woodColor)
    .zone('paper', p.paperColor)
    .zone('willow', p.willowColor)
    .zone('shadow', '#2b211a');

  const three = p.bays === 'three';
  const W = three ? 11.5 : 8;
  const D = three ? 8 : 7;
  const hw = W / 2;
  const hd = D / 2;
  const slope = RISE / hd;
  const len = Math.hypot(1, slope);

  const under = (z: number) => WALL + RISE - slope * Math.abs(z);

  // Openings: banks of windows sharing one timber frame, and the door between two windows.
  const PANE = 0.9;
  const POST = 0.1;
  const bankW = (n: number) => n * PANE + (n + 1) * POST;
  type Wall = 'south' | 'west' | 'east';
  const banks: { room: string; wall: Wall; u: number; n: number; first: number }[] = [
    { room: 'west_room', wall: 'south', u: three ? -3.75 : -1.85, n: 3, first: 1 },
    { room: 'west_gable', wall: 'west', u: 0.5, n: 1, first: 1 },
    { room: 'west_gable', wall: 'west', u: 1.9, n: 1, first: 2 },
  ];
  if (three) banks.push({ room: 'east_room', wall: 'south', u: 3.75, n: p.eastRoom === 'south' ? 3 : 2, first: 1 });
  if (three && p.eastRoom === 'gable') {
    banks.push({ room: 'east_gable', wall: 'east', u: 0.5, n: 1, first: 1 }, { room: 'east_gable', wall: 'east', u: 1.9, n: 1, first: 2 });
  }
  const doorX = three ? 0 : 2.2;
  const doorW = 1;
  const doorH = 1.85;
  const jamb = doorW / 2 + 0.12; // outer side of the door posts
  const sideW = 0.85;
  const setW = jamb + sideW + POST; // half width of the door and its two windows

  // Thick mud walls: a solid core, and outer leaves with real openings on three sides.
  b.add('walls', extrudeSide([[-hd, 0], [hd - REVEAL, 0], [hd - REVEAL, under(hd - REVEAL)], [0, WALL + RISE], [-hd, WALL]], W - 2 * REVEAL), 'wall');
  const hole = (u: number, n: number): Point2[] => {
    const w = bankW(n) / 2;
    return [[u - w, SILL], [u - w, HEAD], [u + w, HEAD], [u + w, SILL]];
  };
  const holes = (wall: Wall) => banks.filter((k) => k.wall === wall).map((k) => hole(k.u, k.n));
  const [l, m, n, o] = [doorX - setW, doorX - jamb, doorX + jamb, doorX + setW];
  b.add('wall_south', extrudeShape(shapeFrom([
    [-hw, 0], [m, 0], [m, SILL], [l, SILL], [l, HEAD], [o, HEAD], [o, SILL], [n, SILL], [n, 0], [hw, 0], [hw, WALL + 0.04], [-hw, WALL + 0.04],
  ], holes('south')), REVEAL).translate(0, 0, hd - REVEAL / 2), 'wall');
  const gable: Point2[] = [[-hd, 0], [hd - REVEAL, 0], [hd - REVEAL, under(hd - REVEAL)], [0, WALL + RISE], [-hd, WALL]];
  for (const [name, wall, e] of [['w', 'west', -1], ['e', 'east', 1]] as const) {
    b.add(`wall_gable_${name}`, extrudeShape(shapeFrom(gable, holes(wall)), REVEAL).rotateY(-Math.PI / 2).translate(e * (hw - REVEAL / 2), 0, 0), 'wall');
  }

  // Roof: boarding under a thick thatch, both overhanging the walls.
  const ez = hd + EAVE;
  const slab = (lo: number, hi: number, out: number): Point2[] => [
    [-out, under(out) + lo],
    [0, under(0) + lo],
    [out, under(out) + lo],
    [out, under(out) + hi],
    [0, under(0) + hi],
    [-out, under(out) + hi],
  ];
  const board = 0.06;
  const top = board + p.thatch * len; // vertical offset of the thatch surface
  b.add('roof_boards', extrudeSide(slab(0.005, board, ez), W + 2 * GABLE), 'wood');
  b.add('thatch', extrudeSide(slab(board, top, ez + 0.05), W + 2 * GABLE + 0.1), 'thatch');

  const rafters: BufferGeometry[] = [];
  const nr = Math.round(W / 1.15);
  for (let i = 0; i <= nr; i++) {
    const x = -hw + 0.2 + ((W - 0.4) * i) / nr;
    for (const s of [-1, 1]) {
      rafters.push(rod([x, under(hd - 0.1) - 0.07, s * (hd - 0.1)], [x, under(ez - 0.06) - 0.07, s * (ez - 0.06)], 0.065, 4));
    }
  }
  b.add('rafters', combine(rafters), 'wood', { shade: 0.85 });

  const rl = hw + GABLE;
  b.add('ridge_roll', rod([-rl, under(0) + top - 0.02, 0], [rl, under(0) + top - 0.02, 0], 0.13, 6), 'thatch', { shade: 0.85 });
  // Saddle-shaped wooden pieces straddling the ridge, holding the thatch down.
  const saddles: BufferGeometry[] = [];
  const ns = three ? 8 : 6;
  for (let i = 0; i < ns; i++) {
    const x = -rl + 0.5 + ((2 * rl - 1) * i) / (ns - 1);
    for (const s of [-1, 1]) {
      saddles.push(rod([x, under(0) + top + 0.2, -s * 0.06], [x, under(0.5) + top + 0.06, s * 0.5], 0.05, 3));
    }
  }
  b.add('ridge_saddles', combine(saddles), 'wood', { shade: 0.9 });
  if (p.battens) {
    const on = (z: number) => under(z) + top + 0.02;
    const bars: BufferGeometry[] = [];
    for (const s of [-1, 1]) {
      for (const k of [0.3, 0.62, 0.94]) bars.push(rod([-rl, on(ez * k), s * ez * k], [rl, on(ez * k), s * ez * k], 0.035, 3));
      const n = three ? 7 : 5;
      for (let i = 0; i <= n; i++) {
        const x = -rl + 0.15 + ((2 * rl - 0.3) * i) / n;
        bars.push(rod([x, on(0.1) + 0.06, s * 0.1], [x, on(ez) + 0.02, s * ez], 0.035, 3));
      }
    }
    b.add('roof_battens', combine(bars), 'wood');
  }

  // --- openings. `put` places a part built facing +Z onto a wall. ------------
  const put = (g: BufferGeometry, wall: Wall, u: number, y: number, out = 0) => {
    if (wall === 'west') {
      g.rotateY(-Math.PI / 2);
      g.translate(-hw - out, y, u);
    } else if (wall === 'east') {
      g.rotateY(Math.PI / 2);
      g.translate(hw + out, y, u);
    } else g.translate(u, y, hd + out);
    return g;
  };
  const mid = -REVEAL / 2 - 0.01; // frames stand inside the opening
  const midY = (SILL + HEAD) / 2;
  const paper = (name: string, wall: Wall, u: number, w: number) =>
    b.add(`${name}_paper`, put(box([w + 0.04, HEAD - SILL - 0.06, 0.03]), wall, u, midY, -REVEAL + 0.01), 'paper');
  const lattice = (name: string, wall: Wall, u: number, w: number, kind: DaurHouseParams['lattice']) =>
    b.add(`${name}_lattice`, put(latticeBars(kind, w + 0.01, HEAD - SILL - 0.15), wall, u, midY, -0.09), 'wood', { shade: 1.12 });
  for (const k of banks) {
    const w = bankW(k.n);
    const bars = [box([w, 0.08, 0.15], [0, HEAD - midY - 0.04, 0]), box([w, 0.08, 0.15], [0, SILL - midY + 0.04, 0]), box([w, 0.09, 0.09], [0, 0, 0])];
    for (let i = 0; i <= k.n; i++) bars.push(box([POST, HEAD - SILL, 0.155], [-w / 2 + POST / 2 + i * (PANE + POST), 0, 0]));
    b.add(`window_${k.room}_${k.first}_frame`, put(combine(bars), k.wall, k.u, midY, mid), 'wood');
    for (let i = 0; i < k.n; i++) {
      const name = `window_${k.room}_${k.first + i}`;
      const u = k.u + (-w / 2 + POST + PANE / 2 + i * (PANE + POST));
      paper(name, k.wall, u, PANE);
      lattice(name, k.wall, u, PANE, p.lattice);
    }
  }
  for (const [e, q] of [['w', -1], ['e', 1]] as const) {
    const u = doorX + q * (jamb + sideW / 2);
    b.add(`window_door_${e}_frame`, put(combine([
      box([sideW, 0.08, 0.15], [0, HEAD - midY - 0.04, 0]), box([sideW, 0.08, 0.15], [0, SILL - midY + 0.04, 0]), box([sideW, 0.09, 0.09], [0, 0, 0]),
      box([POST, HEAD - SILL, 0.155], [q * (sideW + POST) / 2, 0, 0]),
    ]), 'south', u, midY, mid), 'wood');
    paper(`window_door_${e}`, 'south', u, sideW);
    lattice(`window_door_${e}`, 'south', u, sideW, p.lattice === 'fret' ? 'bars' : p.lattice);
  }

  b.add('door', put(box([doorW, doorH, 0.08], [0, doorH / 2, 0]), 'south', doorX, 0, mid), 'wood', { shade: 0.9 });
  b.add(
    'door_rails',
    put(
      combine([
        ...[0.12, 0.75, 1.2, doorH - 0.08].map((y) => box([doorW - 0.1, 0.1, 0.06], [0, y, 0.04])),
        ...[-0.42, 0.42].map((x) => box([0.09, doorH - 0.06, 0.06], [x, doorH / 2, 0.04])),
      ]),
      'south',
      doorX,
      0,
      mid,
    ),
    'wood',
  );
  b.add(
    'door_frame',
    put(
      combine([
        box([0.12, 2.25, 0.155], [-doorW / 2 - 0.06, 1.125, 0]),
        box([0.12, 2.25, 0.155], [doorW / 2 + 0.06, 1.125, 0]),
        box([doorW, 0.08, 0.155], [0, 1.89, 0]),
        box([doorW, 0.06, 0.155], [0, 2.22, 0]),
      ]),
      'south',
      doorX,
      0,
      mid,
    ),
    'wood',
    { shade: 0.8 },
  );
  b.add('transom_paper', put(box([doorW, 0.28, 0.04]), 'south', doorX, 2.06, mid), 'paper');
  b.add('transom_bars', put(combine([-0.22, 0.22].map((x) => box([0.04, 0.28, 0.06], [x, 0, 0]))), 'south', doorX, 2.06, mid), 'wood');

  // Chimneys outside the gables, joined to the heated beds by a low flue.
  for (const [name, s] of (three ? [['w', -1], ['e', 1]] : [['w', -1]]) as [string, 1 | -1][]) {
    const cx = s * (hw + 1.5);
    const cz = -1.4;
    const body = lathe([[0, 0], [0.7, 0], [0.62, 0.7], [0.34, 3.7], [0.38, 3.8], [0.2, 3.8], [0.2, 3.62], [0, 3.62]], 8, Math.PI / 8);
    body.translate(cx, 0, cz);
    b.add(`chimney_${name}`, body, 'wall', { shade: 0.9 });
    b.add(`chimney_mouth_${name}`, lathe([[0.2, 3.655], [0, 3.655]], 8, Math.PI / 8).translate(cx, 0, cz), 'shadow');
    b.add(`flue_${name}`, box([1.2, 0.55, 0.7], [s * (hw + 0.55), 0.275, cz]), 'wall', { shade: 0.82 });
  }

  // Herringbone willow fence across the front, with a gateway.
  if (p.fence) {
    const z = hd + 4;
    const x1 = hw + 2;
    const gate = 1.1;
    const H = 1.2;
    const posts: BufferGeometry[] = [];
    const rods: BufferGeometry[] = [];
    for (const s of [-1, 1]) {
      const span = x1 - gate;
      const n = Math.round(span / 1.6);
      for (let i = 0; i <= n; i++) posts.push(rod([s * (gate + (span * i) / n), 0, z], [s * (gate + (span * i) / n), i === 0 ? 2 : H + 0.15, z], i === 0 ? 0.09 : 0.05, 4));
      const pitch = 0.345;
      const lean = 0.42;
      for (let x = gate + 0.05; x + lean < x1; x += pitch) {
        // Lower row leans one way, upper row the other: a chevron.
        rods.push(rod([s * x, 0.06, z], [s * (x + lean), H / 2, z + 0.02], 0.035, 3));
        rods.push(rod([s * (x + lean), H / 2, z + 0.02], [s * x, H, z], 0.035, 3));
      }
      for (const y of [0.1, H / 2, H - 0.04]) posts.push(rod([s * gate, y, z - 0.04], [s * x1, y, z - 0.04], 0.03, 4));
    }
    posts.push(rod([-gate - 0.25, 1.95, z], [gate + 0.25, 1.95, z], 0.07, 5));
    b.add('fence_posts', combine(posts), 'wood', { shade: 0.8 });
    b.add('fence_weave', combine(rods), 'willow');
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
