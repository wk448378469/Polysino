import type { BufferGeometry } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeShape, loft, pipe, pipeWithHoles, resolveParams, shapeFrom,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'qiang-flute', version: '0.1.0', category: 'instruments', ethnicGroups: ['qiang'],
  name: { zh: '羌笛', en: 'Qiang double flute' },
  summary: {
    zh: '岷江上游的羌族人把两支箭竹管并在一起，用线缠紧，管头各插一枚竹簧。双簧一齐震动，声音又高又颤。吹奏时鼓起腮换气，一支曲子一口气吹到底。东汉马融就写过“近世双笛从羌起”。',
    en: 'The Qiang of the upper Min River bind two arrow-bamboo pipes side by side and fit each with a bamboo reed. The twin reeds beat together in a high, quavering voice. Players breathe through the cheeks so a tune never breaks. A Han-dynasty writer already traced the double flute to the Qiang.',
  },
  tags: ['四川', '茂县', '阿坝', '箭竹', '双管', '竹簧', '鼓腮换气', 'Sichuan', 'Maoxian', 'flute', 'reed', 'bamboo', 'wind'],
  dimensions: [0.283, 0.023, 0.08], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range', default: 0.18, min: 0.15, max: 0.2, step: 0.005, unit: 'm', affects: 'geometry',
    label: { zh: '管长', en: 'Pipe length' },
    describe: { zh: '不含吹嘴，常见 15 至 20 厘米。', en: 'Without the reeds, usually 15 to 20 cm.' },
  },
  holes: {
    type: 'choice', options: ['six', 'five'], default: 'six', affects: 'geometry',
    label: { zh: '音孔', en: 'Finger holes' },
    optionLabels: { six: { zh: '六孔', en: 'Six' }, five: { zh: '五孔', en: 'Five' } },
    describe: { zh: '古时五孔，近代六孔。', en: 'Five in antiquity, six in recent times.' },
  },
  tassel: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '线穗', en: 'Tassel' }, describe: { zh: '系在管尾的线穗。', en: 'A thread tassel tied near the foot.' } },
  bambooColor: { type: 'color', default: '#c99b4e', label: { zh: '竹管', en: 'Bamboo' }, describe: { zh: '熏干上漆的箭竹。', en: 'Smoked and varnished arrow bamboo.' } },
  threadColor: { type: 'color', default: '#b3302b', label: { zh: '缠线', en: 'Binding' }, describe: { zh: '捆住双管的丝线。', en: 'Thread that binds the pipes.' } },
});

export type QiangFluteParams = ParamValues<typeof params>;
export const presets = {
  six: {},
  five: { holes: 'five', threadColor: '#2b2622', bambooColor: '#a67b3d', tassel: false },
  pale: { bambooColor: '#dcc27a', threadColor: '#2f6b8f' },
} satisfies Record<string, Partial<QiangFluteParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  six: { zh: '六孔羌笛', en: 'Six holes' },
  five: { zh: '五孔羌笛', en: 'Five holes' },
  pale: { zh: '新竹', en: 'Fresh bamboo' },
};

export function createAsset(input: Partial<QiangFluteParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('bamboo', p.bambooColor).zone('thread', p.threadColor)
    .zone('reed', '#e2cd92').zone('shadow', '#2a1a0f');
  const n = p.holes === 'six' ? 6 : 5, L = p.length, R = .0095, y = .012, z = R * .985;
  // Sections come in pairs around each hole; the span between them is cut out.
  const xs = [0], spans: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = L * (.34 + .56 * i / (n - 1));
    spans.push(xs.length); xs.push(x - .0036, x + .0036);
  }
  xs.push(L);
  const pipes: BufferGeometry[] = [], holes: BufferGeometry[] = [], reeds: BufferGeometry[] = [], slits: BufferGeometry[] = [];
  for (const k of [-1, 1]) {
    const cut = pipeWithHoles(xs.map(x => ({ at: [x, y, k * z], rx: R, ry: R })), .0024, spans, { side: [0, 1, 0], sides: 8 });
    pipes.push(cut.tube); holes.push(cut.holes);
    // The reed tube plugs into the bore. Its upper face is shaved flat.
    reeds.push(pipe([[-.04, .0045], [-.036, .0052], [-.006, .0058], [.008, R - .0024]].map(([x, r]) => ({ at: [x!, y, k * z], rx: r!, ry: r! })), .0014, { side: [0, 1, 0], sides: 8 }));
    slits.push(box([.03, .0008, .0042], [-.02, y + .0058, k * z]));
  }
  b.add('pipes', combine(pipes), 'bamboo');
  b.add('finger_holes', combine(holes), 'shadow');
  b.add('reeds', combine(reeds), 'reed');
  b.add('reed_tongues', combine(slits), 'reed', { shade: .72 });
  // One winding goes round both pipes, so it follows a stadium outline.
  const loop = (g: number): Point2[] => Array.from({ length: 12 }, (_, i) => {
    const a = i / 12 * Math.PI * 2 - Math.PI / 2 + Math.PI / 12, c = Math.cos(a); return [c * (R + g) + Math.sign(c) * z, y + Math.sin(a) * (R + g)];
  });
  const wrap = (x: number, w: number) => extrudeShape(shapeFrom(loop(.0016), [loop(-.0006)]), w).rotateY(Math.PI / 2).translate(x, 0, 0);
  b.add('thread_bindings', combine([[.012, .014], [L * .24, .012], [L * .97, .008]].map(([x, w]) => wrap(x!, w!))), 'thread');
  if (p.tassel) {
    const x = L * .97, side = z + R;
    b.add('tassel_cord', loft([[x, y, side], [x + .012, .004, side + .012], [x + .026, .003, side + .02]].map(at => ({ at: at as [number, number, number], rx: .0012, ry: .0012 })), { sides: 5 }), 'thread');
    b.add('tassel', loft([[x + .024, .0035, side + .019, .003], [x + .03, .0045, side + .022, .0045], [x + .066, .005, side + .036, .0062]].map(([a, h, c, r]) => ({ at: [a!, h!, c!] as [number, number, number], rx: r!, ry: Math.min(r!, h!) })), { sides: 7 }), 'thread', { shade: 1.12 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
