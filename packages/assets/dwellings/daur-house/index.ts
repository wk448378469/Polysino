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
  extrudeSide,
  lathe,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'daur-house',
  version: '0.1.0',
  category: 'dwellings',
  ethnicGroups: ['daur'],
  name: { zh: '达斡尔族民居', en: 'Daur farmhouse' },
  summary: {
    zh: '达斡尔族的「介」字形草房：松木或桦木房架，土坯墙里外抹黄泥，厚厚的苫草顶用木条压住。窗户多是它最鲜明的特点，连山墙也开窗；烟囱不在屋顶上，而是立在山墙外，下宽上窄。',
    en: 'The thatched farmhouse of the Daur: a pine or birch frame, adobe walls plastered with yellow mud inside and out, and a thick thatch held down with wooden battens. Its most striking feature is its many windows, even in the gables; the chimneys do not pierce the roof but stand outside the gables, broad at the base and narrow at the top.',
  },
  tags: ['dwelling', 'house', 'thatch', 'adobe', 'farmhouse', 'ich'],
  dimensions: [15.8, 5.3, 9.2],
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
    default: 'bars',
    options: ['bars', 'grid', 'diamond'],
    optionLabels: {
      bars: { zh: '直棂', en: 'Upright bars' },
      grid: { zh: '方格', en: 'Square grid' },
      diamond: { zh: '菱形', en: 'Diamond' },
    },
    affects: 'geometry',
    label: { zh: '窗棂', en: 'Window lattice' },
    describe: { zh: '窗棂有直棂、方格、菱形几种。', en: 'Windows have upright bars, a square grid or a diamond lattice.' },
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

/** Bars of a window lattice in a w x h field centered on the origin, facing +Z. */
function latticeBars(kind: DaurHouseParams['lattice'], w: number, h: number): BufferGeometry {
  const t = 0.03;
  const bars: BufferGeometry[] = [];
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

  // Walls and gables in one solid. Points are (z, y), counter-clockwise.
  b.add('walls', extrudeSide([[-hd, 0], [hd, 0], [hd, WALL], [0, WALL + RISE], [-hd, WALL]], W), 'wall');

  // Roof: boarding under a thick thatch, both overhanging the walls.
  const ez = hd + EAVE;
  const under = (z: number) => WALL + RISE - slope * Math.abs(z);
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
  const nr = Math.round(W / 0.95);
  for (let i = 0; i <= nr; i++) {
    const x = -hw + 0.2 + ((W - 0.4) * i) / nr;
    for (const s of [-1, 1]) {
      rafters.push(rod([x, under(hd - 0.1) - 0.07, s * (hd - 0.1)], [x, under(ez - 0.06) - 0.07, s * (ez - 0.06)], 0.06, 5));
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
  type Wall = 'south' | 'west' | 'east';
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
  const window = (name: string, wall: Wall, u: number, w = 0.95, h = 1.35, y = 1.42) => {
    const f = 0.08;
    b.add(`${name}_paper`, put(box([w - f, h - f, 0.04]), wall, u, y), 'paper');
    const frame = combine([
      box([w, f, 0.14], [0, h / 2 - f / 2, 0]),
      box([w, f, 0.14], [0, -h / 2 + f / 2, 0]),
      box([f, h, 0.14], [-w / 2 + f / 2, 0, 0]),
      box([f, h, 0.14], [w / 2 - f / 2, 0, 0]),
      box([w - 2 * f, 0.06, 0.11], [0, 0, 0]), // upper and lower sash
    ]);
    b.add(`${name}_frame`, put(frame, wall, u, y), 'wood');
    b.add(`${name}_lattice`, put(latticeBars(p.lattice, w - 2 * f, h - 2 * f), wall, u, y, 0.03), 'wood', { shade: 1.12 });
  };

  // Kitchen: a door with a window on each side; living rooms: three windows.
  const doorX = three ? 0 : 2.2;
  const doorW = 1;
  const doorH = 1.85;
  b.add('door', put(box([doorW, doorH, 0.08], [0, doorH / 2, 0]), 'south', doorX, 0), 'wood', { shade: 0.9 });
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
    ),
    'wood',
  );
  b.add(
    'door_frame',
    put(
      combine([
        box([0.12, 2.25, 0.18], [-doorW / 2 - 0.06, 1.125, 0]),
        box([0.12, 2.25, 0.18], [doorW / 2 + 0.06, 1.125, 0]),
        box([doorW, 0.08, 0.18], [0, 1.89, 0]),
        box([doorW, 0.06, 0.18], [0, 2.22, 0]),
      ]),
      'south',
      doorX,
      0,
    ),
    'wood',
    { shade: 0.8 },
  );
  b.add('transom_paper', put(box([doorW, 0.28, 0.04]), 'south', doorX, 2.06), 'paper');
  b.add('transom_bars', put(combine([-0.22, 0.22].map((x) => box([0.04, 0.28, 0.06], [x, 0, 0]))), 'south', doorX, 2.06), 'wood');
  const side = doorW / 2 + 0.12 + 0.425;
  window('window_door_w', 'south', doorX - side, 0.85);
  window('window_door_e', 'south', doorX + side, 0.85);
  const westRoom = three ? -3.75 : -1.85;
  for (const k of [-1, 0, 1]) window(`window_west_room_${k + 2}`, 'south', westRoom + k);
  if (three && p.eastRoom === 'south') for (const k of [-1, 0, 1]) window(`window_east_room_${k + 2}`, 'south', 3.75 + k);
  if (three && p.eastRoom === 'gable') {
    for (const k of [0, 1]) window(`window_east_room_${k + 1}`, 'south', 3.25 + k);
    for (const k of [0, 1]) window(`window_east_gable_${k + 1}`, 'east', k ? 1.9 : 0.5);
  }
  for (const k of [0, 1]) window(`window_west_gable_${k + 1}`, 'west', k ? 1.9 : 0.5);

  // Chimneys outside the gables, joined to the heated beds by a low flue.
  for (const [name, s] of (three ? [['w', -1], ['e', 1]] : [['w', -1]]) as [string, 1 | -1][]) {
    const cx = s * (hw + 1.5);
    const cz = -1.4;
    const body = lathe([[0, 0], [0.7, 0], [0.62, 0.7], [0.34, 3.7], [0.38, 3.8], [0.2, 3.8], [0.2, 3.65], [0, 3.65]], 8, Math.PI / 8);
    body.translate(cx, 0, cz);
    b.add(`chimney_${name}`, body, 'wall', { shade: 0.9 });
    b.add(`chimney_mouth_${name}`, lathe([[0, 3.67], [0.19, 3.67], [0, 3.69]], 8, Math.PI / 8).translate(cx, 0, cz), 'shadow');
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
      for (let i = 0; i <= n; i++) posts.push(rod([s * (gate + (span * i) / n), 0, z], [s * (gate + (span * i) / n), i === 0 ? 2 : H + 0.15, z], i === 0 ? 0.09 : 0.05, 5));
      const pitch = 0.25;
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
