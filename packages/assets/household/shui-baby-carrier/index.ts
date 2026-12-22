import { ShapeGeometry, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, loft, quadMesh, rack, resolveParams, shapeFrom,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'shui-baby-carrier', version: '0.1.0', category: 'household', ethnicGroups: ['shui'],
  name: { zh: '水族马尾绣背带', en: 'Shui horsetail-embroidered baby carrier' },
  summary: {
    zh: '贵州三都的水族妇女挑出白马尾，缠上白丝线，做成又硬又亮的绣线。她们用它盘出蝴蝶、石榴的轮廓，再拿彩线把里头填满。外婆送来的背带要绣上一年半载，娃娃就在这只大蝴蝶后头长大。',
    en: 'Shui women in Sandu, Guizhou, wrap strands of white horsetail in silk to make a cord that is stiff and bright. They couch it down to outline butterflies and pomegranates, then fill the shapes with coloured thread. A carrier can take many months to sew, and a child grows up behind its great butterfly.',
  },
  tags: ['贵州', '三都', '马尾绣', '蝴蝶', '石榴', '背儿带', '育婴', 'Guizhou', 'Sandu', 'embroidery', 'horsehair', 'butterfly', 'baby carrier'],
  dimensions: [1.1, 1.167, 0.34], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  pattern: {
    type: 'choice', options: ['butterfly', 'sun'], default: 'butterfly', affects: 'geometry',
    label: { zh: '主纹', en: 'Main motif' },
    optionLabels: { butterfly: { zh: '蝴蝶', en: 'Butterfly' }, sun: { zh: '太阳花', en: 'Sunflower' } },
    describe: { zh: '蝴蝶或太阳花。', en: 'A butterfly or a sunflower.' },
  },
  tail: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '背带尾', en: 'Tail panel' }, describe: { zh: '下半截的绣片，垫住孩子的腿。', en: 'The lower embroidered panel that supports the child’s legs.' } },
  clothColor: { type: 'color', default: '#1e2130', label: { zh: '底布', en: 'Ground cloth' }, describe: { zh: '深青或黑色土布。', en: 'Dark indigo or black cloth.' } },
  cordColor: { type: 'color', default: '#efe9da', label: { zh: '马尾线', en: 'Horsetail cord' }, describe: { zh: '缠了白丝的马尾。', en: 'Horsetail wrapped in white silk.' } },
  mainColor: { type: 'color', default: '#c13a45', label: { zh: '红绣', en: 'Red silk' }, describe: { zh: '主要的彩线。', en: 'The main coloured silk.' } },
  secondColor: { type: 'color', default: '#3c8a78', label: { zh: '绿绣', en: 'Green silk' }, describe: { zh: '衬托的彩线。', en: 'The supporting colour.' } },
});

export type ShuiBabyCarrierParams = ParamValues<typeof params>;
export const presets = {
  butterfly: {},
  sun: { pattern: 'sun', mainColor: '#d4662f', secondColor: '#4a6fb0' },
  short: { tail: false, clothColor: '#2a2024', mainColor: '#b8457e', secondColor: '#6a9a4a' },
} satisfies Record<string, Partial<ShuiBabyCarrierParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  butterfly: { zh: '蝴蝶背带', en: 'Butterfly' },
  sun: { zh: '太阳花背带', en: 'Sunflower' },
  short: { zh: '无尾背带', en: 'Without a tail' },
};

/** A flat patch facing +Z. */
function shapeMesh(points: readonly Point2[], z: number): BufferGeometry {
  return new ShapeGeometry(shapeFrom(points)).translate(0, 0, z);
}

export function createAsset(input: Partial<ShuiBabyCarrierParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('cloth', p.clothColor).zone('cord', p.cordColor).zone('main', p.mainColor)
    .zone('second', p.secondColor).zone('gold', '#e0b04a').zone('wood', '#80603f');
  const low = p.tail ? .08 : .1, tailH = p.tail ? .32 : 0, bodyH = .42, yokeH = .27, y1 = low + tailH, y2 = y1 + bodyH, y3 = y2 + yokeH, bar = y3 + .045, F = .008;
  const panels = [box([.66, yokeH, F * 2], [0, y2 + yokeH / 2, 0]), box([.5, bodyH, F * 2], [0, y1 + bodyH / 2, 0])];
  if (p.tail) panels.push(box([.42, tailH, F * 2], [0, low + tailH / 2, 0]));
  b.add('panels', combine(panels), 'cloth');
  const fill: Record<'main' | 'second' | 'gold', BufferGeometry[]> = { main: [], second: [], gold: [] }, cords: BufferGeometry[] = [];
  // Filled silk shape, edged with raised horsetail cord.
  const motif = (pts: Point2[], zone: keyof typeof fill, level = 0, w = .0042) => {
    fill[zone].push(shapeMesh(pts, F + .0012 + level * .0014));
    const c: Vector3Tuple[][] = [], z = F + .0026 + level * .0014;
    pts.forEach((q, i) => { const r = pts[(i + 1) % pts.length]!, d = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, nx = (r[1] - q[1]) / d * w / 2, ny = -(r[0] - q[0]) / d * w / 2;
      c.push([[q[0] - nx, q[1] - ny, z], [q[0] + nx, q[1] + ny, z], [r[0] + nx, r[1] + ny, z], [r[0] - nx, r[1] - ny, z]]); });
    cords.push(quadMesh(c));
  };
  const poly = (x: number, y: number, r: number, n: number, star = 1, a0 = 0): Point2[] => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2, q = i % 2 ? r * star : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  const rect = (x: number, y: number, w: number, h: number): Point2[] => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
  const cy = y1 + bodyH * .5;
  const mirror = (pts: Point2[], k: number): Point2[] => k > 0 ? pts : [...pts].reverse().map(([x, y]) => [-x, y]);
  motif(rect(0, cy, .46, .38), 'second');
  fill.gold.push(shapeMesh(rect(0, cy, .4, .32), F + .0024)); fill.main.push(shapeMesh(rect(0, cy, .385, .305), F + .0032));
  if (p.pattern === 'butterfly') {
    for (const k of [-1, 1]) {
      motif(mirror([[.012, cy - .01], [.09, cy + .015], [.165, cy + .06], [.172, cy + .11], [.12, cy + .13], [.05, cy + .085], [.012, cy + .035]], k), 'second', 2);
      motif(mirror([[.012, cy - .02], [.045, cy - .11], [.095, cy - .13], [.14, cy - .09], [.12, cy - .035], [.06, cy - .008]], k), 'gold', 2);
      motif(poly(k * .115, cy + .08, .024, 8), 'main', 3, .003); motif(poly(k * .09, cy - .075, .018, 8), 'second', 3, .003);
    }
    motif([[0, cy - .12], [.014, cy - .04], [.013, cy + .05], [0, cy + .075], [-.013, cy + .05], [-.014, cy - .04]], 'gold', 3, .003);
  } else {
    motif(poly(0, cy, .135, 20, .74), 'gold', 2); motif(poly(0, cy, .08, 12), 'second', 3); motif(poly(0, cy, .048, 12, .6), 'main', 4, .003);
  }
  // Pomegranates in the corners of the yoke, flowers between them.
  const yy = y2 + yokeH / 2;
  motif(rect(0, yy, .2, .19), 'main'); motif(poly(0, yy, .07, 16, .62), 'gold', 1); motif(poly(0, yy, .028, 8), 'second', 2, .003);
  for (const k of [-1, 1]) {
    motif(rect(k * .21, yy, .17, .19), 'second');
    motif(mirror([[.21, yy - .07], [.253, yy - .048], [.265, yy], [.24, yy + .035], [.235, yy + .07], [.21, yy + .052], [.185, yy + .07], [.18, yy + .035], [.155, yy], [.167, yy - .048]], k), 'main', 1);
    motif(poly(k * .21, yy - .012, .02, 6), 'gold', 2, .003);
  }
  if (p.tail) for (const [r, y] of [low + tailH * .73, low + tailH * .29].entries()) for (const i of [-1, 0, 1]) {
    const odd = (i + r) % 2 !== 0; motif(rect(i * .13, y, .115, .12), odd ? 'main' : 'second'); motif(poly(i * .13, y, .042, 8, .5, Math.PI / 4), 'gold', 1, .003);
  }
  b.add('silk_red', combine(fill.main), 'main'); b.add('silk_green', combine(fill.second), 'second'); b.add('silk_gold', combine(fill.gold), 'gold');
  b.add('horsetail_cords', combine(cords), 'cord');
  // Long shoulder straps leave the yoke, pass over the rail and fall in front.
  b.add('straps', combine([-1, 1].map(k => loft(([[k * .3, y3 - .06, -.006], [k * .36, y3 - .01, -.017], [k * .4, bar + .008, -.0125], [k * .405, bar + .0155, 0], [k * .41, bar + .006, .0145], [k * .41, bar - .1, .017], [k * .41, bar - .56, .017]] as Vector3Tuple[]).map(at => ({ at, rx: .045, ry: .003 })), { rect: true, side: [1, 0, 0] }))), 'cloth', { shade: 1.35 });
  b.add('hanging_loops', combine([-1, 1].map(k => box([.03, .09, .002], [k * .17, bar - .018, .0135])).concat([-1, 1].map(k => box([.03, .06, .002], [k * .17, bar - .02, -.0135])), [-1, 1].map(k => box([.03, .003, .029], [k * .17, bar + .0135, 0])), [-1, 1].map(k => box([.03, .012, .029], [k * .17, y3 - .004, 0])))), 'cloth', { shade: 1.35 });
  b.add('stand', rack(1, bar, .34), 'wood');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
