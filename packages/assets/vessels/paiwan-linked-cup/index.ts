import { Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, lerp, loft, quadMesh, resolveParams, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'paiwan-linked-cup', version: '0.1.0', category: 'vessels', ethnicGroups: ['gaoshan'],
  name: { zh: '排湾族连杯', en: 'Paiwan linked cup' },
  summary: {
    zh: '一整块木头刻出两只杯子，中间连着一道短梁。两个人并肩站，各握一端，得同时举起、同时倾杯，酒才喝得进嘴。排湾人用它待客和过节，百步蛇纹从前只有贵族家才能刻。',
    en: 'Two cups and the bar between them come from one piece of wood. Two people stand shoulder to shoulder, each holding an end, and must lift and tip together to drink at all. The Paiwan bring it out for guests and festivals. Its hundred-pacer snake pattern was once reserved for noble families.',
  },
  tags: ['台湾', '屏东', '台东', '高山族', '百步蛇', '木雕', '共饮', 'Taiwan', 'Pingtung', 'Taitung', 'wood carving', 'cup', 'hundred-pacer'],
  dimensions: [0.57, 0.06, 0.09], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  cup: {
    type: 'choice', options: ['hexagon', 'diamond'], default: 'hexagon', affects: 'geometry',
    label: { zh: '杯形', en: 'Cup shape' },
    optionLabels: { hexagon: { zh: '六角杯', en: 'Hexagonal' }, diamond: { zh: '菱形杯', en: 'Diamond' } },
    describe: { zh: '杯口形状为示意，馆藏记录未给出。', en: 'An illustrative choice. The museum records do not give it.' },
  },
  length: {
    type: 'range', default: 0.57, min: 0.57, max: 0.64, step: 0.005, unit: 'm', affects: 'geometry',
    label: { zh: '全长', en: 'Length' },
    describe: { zh: '馆藏连杯长 57 至 64 厘米。', en: 'Museum examples are 57 to 64 cm long.' },
  },
  carving: {
    type: 'choice', options: ['snake', 'plain'], default: 'snake', affects: 'geometry',
    label: { zh: '雕刻', en: 'Carving' },
    optionLabels: { snake: { zh: '百步蛇纹', en: 'Snake' }, plain: { zh: '素面', en: 'Plain' } },
    describe: { zh: '贵族家的百步蛇纹，或素面。', en: 'Snake pattern of noble houses, or plain.' },
  },
  woodColor: { type: 'color', default: '#7b4527', label: { zh: '木色', en: 'Wood' }, describe: { zh: '杯身和握柄。', en: 'Cups and handles.' } },
  darkColor: { type: 'color', default: '#2c1c14', label: { zh: '刻纹', en: 'Carved pattern' }, describe: { zh: '三角蛇纹的深色。', en: 'Dark triangles of the snake.' } },
});

export type PaiwanLinkedCupParams = ParamValues<typeof params>;
export const presets = {
  snake: {},
  diamond: { cup: 'diamond', length: .625, woodColor: '#96592f' },
  plain: { carving: 'plain', length: .64, woodColor: '#5d3a26' },
} satisfies Record<string, Partial<PaiwanLinkedCupParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  snake: { zh: '百步蛇连杯', en: 'Snake pattern' },
  diamond: { zh: '菱形杯', en: 'Diamond cups' },
  plain: { zh: '素面连杯', en: 'Plain' },
};

export function createAsset(input: Partial<PaiwanLinkedCupParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('dark', p.darkColor).zone('shell', '#e9e2d0');
  const H = .06, gap = .185, W = .045, n = p.cup === 'hexagon' ? 6 : 4, cx = gap / 2, rx = p.cup === 'hexagon' ? .046 : .052;
  // Cup corners point along the bar, where the wood runs on into it.
  const cup = (r: number, y: number, k: number): Vector3Tuple[] => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [k * cx + Math.cos(a) * rx * r, y, Math.sin(a) * W * r / (n === 6 ? Math.sin(Math.PI / 3) : 1)]; });
  const walls: Vector3Tuple[][] = [], inside: Vector3Tuple[][] = [], rims: Vector3Tuple[][] = [], caps: BufferGeometry[] = [];
  for (const k of [-1, 1]) {
    const rows = [cup(.52, 0, k), cup(.86, .02, k), cup(1, H, k), cup(.86, H, k), cup(.7, .026, k), cup(.4, .011, k)];
    rows.slice(1).forEach((hi, r) => { const lo = rows[r]!; for (let i = 0; i < n; i++) { const j = (i + 1) % n; (r < 2 ? walls : r === 2 ? rims : inside).push([lo[j]!, lo[i]!, hi[i]!, hi[j]!]); } });
    for (const [ring, up] of [[rows[0]!, 0], [rows[5]!, 1]] as const) caps.push(triMesh(Array.from({ length: n - 2 }, (_, i) => up ? [ring[0]!, ring[i + 2]!, ring[i + 1]!] : [ring[0]!, ring[i + 1]!, ring[i + 2]!])));
  }
  b.add('cups', quadMesh(walls), 'wood');
  b.add('cup_rims', quadMesh(rims), 'wood', { shade: 1.18 });
  b.add('cup_insides', combine([quadMesh(inside), caps[1]!, caps[3]!]), 'wood', { shade: .72 });
  b.add('cup_feet', combine([caps[0]!, caps[2]!]), 'wood', { shade: .8 });
  const t = .02, y = H - .014, end = p.length / 2, start = cx + rx * .955;
  // The bar and grips stop inside the cup walls, so nothing crosses the drink.
  b.add('bar', loft([-1, -.5, .5, 1].map(k => ({ at: [k * (cx - rx * .955), y, 0], rx: Math.abs(k) === 1 ? .012 : .019, ry: t / 2 })), { rect: true, side: [0, 0, 1] }), 'wood');
  const grip: [number, number][] = [[start, .012], [start + .02, .017], [end - .055, .0155], [end - .03, .027], [end - .008, .024], [end, .011]];
  b.add('handles', combine([-1, 1].map(k => loft(grip.map(([x, w]) => ({ at: [k * x, y, 0], rx: w, ry: t / 2 })), { rect: true, side: [0, 0, 1] }))), 'wood');
  const top = y + t / 2 + .0006;
  if (p.carving === 'snake') {
    // The hundred-pacer is read from the rows of dark triangles along its back.
    const tri: Vector3Tuple[][] = [], dots: BufferGeometry[] = [], faces: BufferGeometry[] = [];
    const row = (x0: number, x1: number, w: number, m: number) => { for (let i = 0; i < m; i++) { const [a, c] = [lerp(x0, x1, i / m), lerp(x0, x1, (i + 1) / m)], q = (a + c) / 2;
      tri.push([[a, top, w], [c, top, w], [q, top, .0015]], [[a, top, -w], [q, top, -.0015], [c, top, -w]]); } };
    row(-cx + rx + .012, cx - rx - .012, .013, 5); row(start + .012, end - .058, .0125, 6); row(-end + .058, -start - .012, .0125, 6);
    b.add('snake_pattern', triMesh(tri), 'dark');
    for (const k of [-1, 1]) {
      const hx = k * (end - .026);
      faces.push(triMesh([[[hx - .022 * k, top, .012 * k], [hx + .02 * k, top, 0], [hx - .022 * k, top, -.012 * k]]]));
      for (const z of [-.0155, .0155]) dots.push(lathe([[0, 0], [.0032, 0], [.0024, .0012], [0, .0014]], 6).translate(hx + .004 * k, top - .0006, z));
    }
    b.add('snake_heads', combine(faces), 'dark');
    b.add('snake_eyes', combine(dots), 'shell');
    const cupBand: Vector3Tuple[][] = [];
    for (const k of [-1, 1]) { const lo = cup(.915, .031, k), hi = cup(.985, .053, k); for (let i = 0; i < n; i++) { const j = (i + 1) % n, L = (u: number, v: number) => { const o = 1.012; return new Vector3(...lo[j]!).lerp(new Vector3(...lo[i]!), u).lerp(new Vector3(...hi[j]!).lerp(new Vector3(...hi[i]!), u), v).sub(new Vector3(k * cx, 0, 0)).multiply(new Vector3(o, 1, o)).add(new Vector3(k * cx, 0, 0)).toArray(); };
      for (let m = 0; m < 3; m++) cupBand.push([L(.08 + m * .28, 0), L(.08 + (m + 1) * .28, 0), L(.08 + (m + .5) * .28, 1)]); } }
    b.add('cup_triangles', triMesh(cupBand), 'dark');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
