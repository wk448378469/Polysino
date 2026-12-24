import type { BufferGeometry } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeShape, loft, pipe, pipeWithHoles, resolveParams, shapeFrom,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'qiang-flute', version: '0.2.0', category: 'instruments', ethnicGroups: ['qiang'],
  name: { zh: '羌笛', en: 'Qiang double flute' },
  summary: {
    zh: '岷江上游的羌族人把两支细竹管削成方形，并排用线缠紧，管头各插一枚竹簧。双簧一齐震动，声音又高又颤。吹奏时鼓起腮换气，一支曲子一口气吹到底。东汉马融就写过“近世双笛从羌起”。',
    en: 'The Qiang of the upper Min River shave two slim bamboo pipes square, bind them side by side and fit each with a bamboo reed. The twin reeds beat together in a high, quavering voice. Players breathe through the cheeks so a tune never breaks. A Han-dynasty writer already traced the double flute to the Qiang.',
  },
  tags: ['四川', '茂县', '阿坝', '箭竹', '双管', '竹簧', '鼓腮换气', 'Sichuan', 'Maoxian', 'flute', 'reed', 'bamboo', 'wind'],
  dimensions: [0.29, 0.013, 0.045], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range', default: 0.17, min: 0.15, max: 0.2, step: 0.005, unit: 'm', affects: 'geometry',
    label: { zh: '管长', en: 'Pipe length' },
    describe: { zh: '不含吹嘴，常见 15 至 20 厘米，民间多用 17 和 19 厘米两种。', en: 'Without the reeds, usually 15 to 20 cm. Lengths of 17 and 19 cm are common.' },
  },
  holes: {
    type: 'choice', options: ['six', 'five'], default: 'six', affects: 'geometry',
    label: { zh: '音孔', en: 'Finger holes' },
    optionLabels: { six: { zh: '六孔', en: 'Six' }, five: { zh: '五孔', en: 'Five' } },
    describe: { zh: '古时五孔，近代六孔。', en: 'Five in antiquity, six in recent times.' },
  },
  tassel: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '线穗', en: 'Tassel' }, describe: { zh: '系在管尾的红绳和线穗。', en: 'A cord and tassel tied to the foot.' } },
  bambooColor: { type: 'color', default: '#96602f', label: { zh: '竹管', en: 'Bamboo' }, describe: { zh: '熏干上漆的箭竹。', en: 'Smoked and varnished arrow bamboo.' } },
  threadColor: { type: 'color', default: '#b3302b', label: { zh: '缠线', en: 'Binding' }, describe: { zh: '捆住双管的丝线。', en: 'Thread that binds the pipes.' } },
});

export type QiangFluteParams = ParamValues<typeof params>;
export const presets = {
  six: {},
  five: { holes: 'five', threadColor: '#2b2622', bambooColor: '#6f4526', tassel: false },
  pale: { bambooColor: '#dcc27a', threadColor: '#2f6b8f' },
} satisfies Record<string, Partial<QiangFluteParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  six: { zh: '六孔羌笛', en: 'Six holes' },
  five: { zh: '五孔羌笛', en: 'Five holes' },
  pale: { zh: '新竹', en: 'Fresh bamboo' },
};

// Half the width of a shaved pipe, its wall, and half the width of a finger hole.
const R = .005, WALL = .0018, HOLE = .0021;

/** Press an eight-sided pipe about the X axis into a square one, with narrower holes in its flat top. */
function square(g: BufferGeometry): BufferGeometry {
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), z = pos.getZ(i), far = Math.max(Math.abs(y), Math.abs(z)), near = Math.min(Math.abs(y), Math.abs(z));
    // The size of the octagon this point lies on becomes the size of its square.
    const size = far + near * Math.tan(Math.PI / 8), k = size / far;
    const inHole = y > 0 && Math.abs(z) > 1e-6 && Math.abs(z) < y * .95;
    // Ease the long edges, which leaves a groove where the two pipes meet.
    const edge = far - near < 1e-6 ? .86 : 1;
    pos.setXYZ(i, pos.getX(i), y * k, inHole ? z * k / size / .74 * HOLE : z * k * edge);
  }
  return g;
}

export function createAsset(input: Partial<QiangFluteParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('bamboo', p.bambooColor).zone('thread', p.threadColor)
    .zone('reed', '#e2cd92').zone('shadow', '#2a1a0f');
  const n = p.holes === 'six' ? 6 : 5, L = p.length, foot = .0064;
  // Sections come in pairs around each hole; the span between them is cut out.
  const xs: Point2[] = [[0, R]], spans: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = L * (.3 + .52 * i / (n - 1)), half = HOLE / .8;
    spans.push(xs.length); xs.push([x - half, R], [x + half, R]);
  }
  // The last node is left thick, which gives each pipe a small square foot.
  xs.push([L - .015, R], [L - .01, .0054], [L - .004, foot], [L, foot]);
  const outward = (x: number) => {
    const i = Math.max(1, xs.findIndex(([at]) => at >= x - 1e-9)), [x0, r0] = xs[i - 1]!, [x1, r1] = xs[i]!;
    return r0 + (r1 - r0) * (x - x0) / (x1 - x0);
  };
  const pipes: BufferGeometry[] = [], holes: BufferGeometry[] = [], reeds: BufferGeometry[] = [], slits: BufferGeometry[] = [];
  for (const k of [-1, 1]) {
    const cut = pipeWithHoles(xs.map(([x, r]) => ({ at: [x, 0, 0], rx: r, ry: r })), WALL, spans, { side: [0, 1, 0], sides: 8 });
    // Move each pipe out by its own half width, so the pair stays a hair apart even where the feet swell.
    const place = (g: BufferGeometry) => {
      const pos = square(g).getAttribute('position');
      for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + k * (outward(pos.getX(i)) + .00005));
      return g;
    };
    pipes.push(place(cut.tube)); holes.push(place(cut.holes));
    // The reed tube plugs into the bore. A tongue is cut in its upper face.
    reeds.push(pipe([[-.04, .0036], [-.001, .0042], [.001, R - WALL], [.009, R - WALL]].map(([x, r]) => ({ at: [x!, 0, k * R], rx: r!, ry: r! })), .0009, { side: [0, 1, 0], sides: 8 }));
    slits.push(box([.03, .0008, .0032], [-.021, .0039, k * R]));
  }
  b.add('pipes', combine(pipes), 'bamboo');
  b.add('finger_holes', combine(holes), 'shadow');
  b.add('reeds', combine(reeds), 'reed');
  b.add('reed_tongues', combine(slits), 'reed', { shade: .72 });
  // Each winding goes round both pipes.
  const loop = (g: number): Point2[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([z, y]) => [z! * (2 * R + g), y! * (R + g)]);
  const wrap = (x: number, w: number) => extrudeShape(shapeFrom(loop(.0009), [loop(-.0003)]), w).rotateY(Math.PI / 2).translate(x, 0, 0);
  b.add('thread_bindings', combine([[.008, .009], [L * .2, .005], [L - .022, .006]].map(([x, w]) => wrap(x!, w!))), 'thread');
  if (p.tassel) {
    const lie = (r: number) => r - foot;
    b.add('tassel_cord', loft([[L - .003, 0, 0], [L + .006, 0, .001], [L + .016, lie(.0012), .006], [L + .034, lie(.0012), .012]].map(at => ({ at: at as [number, number, number], rx: .001, ry: .001 })), { sides: 5 }), 'thread');
    b.add('tassel', loft([[L + .032, .011, .0024], [L + .037, .014, .004], [L + .041, .0155, .0032], [L + .078, .027, .0058]].map(([x, z, r]) => ({ at: [x!, lie(r!), z!] as [number, number, number], rx: r!, ry: r! })), { sides: 7 }), 'thread', { shade: 1.12 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
