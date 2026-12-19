/**
 * Kazakh syrmak felt carpet (哈萨克族花毡 / сырмақ): a flat wool carpet
 * assembled from contrasting felt pieces, with a strong perimeter border,
 * mirrored central motifs, and stitched edge cords. Cultural notes and
 * sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The patterned face points +Y.
 */
import type { BufferGeometry } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'kazakh-syrmak-felt',
  version: '0.1.0',
  category: 'household',
  ethnicGroups: ['kazakh'],
  name: { zh: '哈萨克族花毡', en: 'Kazakh syrmak felt carpet' },
  nativeName: 'сырмақ',
  summary: {
    zh: '哈萨克族花毡以羊毛毡为底，用两种对比色毡片剪裁、嵌合并沿边缝合，形成四边突出、左右对称的羊角纹、植物纹或几何纹样，可铺地、铺炕或作坐垫。',
    en: 'Kazakh syrmak is made from wool felt. Contrasting sheets are cut, joined, and stitched along the cut edge to form mirrored horn, floral, or geometric motifs for floors, platforms, and seating pads.',
  },
  tags: ['felt', 'carpet', 'syrmak', 'wool', 'mosaic', 'kazakh'],
  dimensions: [1.5, 0.06, 0.95],
  triangleBudget: 2200,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  pattern: {
    type: 'choice',
    default: 'horn',
    options: ['horn', 'floral', 'diamond'],
    optionLabels: { horn: { zh: '羊角纹', en: 'Horn scroll' }, floral: { zh: '植物纹', en: 'Floral' }, diamond: { zh: '几何菱纹', en: 'Geometric' } },
    affects: 'geometry',
    label: { zh: '中心纹样', en: 'Central motif' },
    describe: { zh: '哈萨克毡绣常见的羊角、植物和几何纹样。', en: 'Horn, floral, and geometric families found in Kazakh felt decoration.' },
  },
  border: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '四边边框', en: 'Perimeter border' },
    describe: { zh: '花毡通常强调四边和中心构图。', en: 'The carpet emphasizes a framed perimeter and a central composition.' },
  },
  fringe: {
    type: 'toggle', default: false, affects: 'geometry', label: { zh: '穗边', en: 'Fringe' },
    describe: { zh: '部分毡毯有软边或短穗，这里作为可选展示变体。', en: 'Some felt carpets have soft or fringed edges, shown as an optional variant.' },
  },
  baseColor: { type: 'color', default: '#b7463e', label: { zh: '底毡', en: 'Ground felt' }, describe: { zh: '底层羊毛毡的暖红色。', en: 'Warm red ground felt.' } },
  contrastColor: { type: 'color', default: '#e2c267', label: { zh: '嵌花色', en: 'Inlay felt' }, describe: { zh: '与底毡形成对比的嵌花片。', en: 'Contrasting felt used for the inlaid motifs.' } },
  borderColor: { type: 'color', default: '#273b4f', label: { zh: '边框色', en: 'Border colour' }, describe: { zh: '外圈深色边框。', en: 'Dark perimeter border.' } },
  cordColor: { type: 'color', default: '#d4a34c', label: { zh: '缝边绳', en: 'Edge cord' }, describe: { zh: '沿剪裁边缘缝合的装饰绳。', en: 'Decorative cord stitched along the cut edges.' } },
});

export type KazakhSyrmakParams = ParamValues<typeof params>;

export const presets = {
  horn: {},
  floral: { pattern: 'floral', baseColor: '#2d5f67', contrastColor: '#d2ad58', borderColor: '#9a3e38' },
  diamond: { pattern: 'diamond', baseColor: '#263d5d', contrastColor: '#d7b357', borderColor: '#b74c42' },
  plain: { pattern: 'diamond', border: false, fringe: true, baseColor: '#9b754f' },
} satisfies Record<string, Partial<KazakhSyrmakParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  horn: { zh: '羊角纹', en: 'Horn scroll' }, floral: { zh: '植物纹', en: 'Floral' }, diamond: { zh: '几何菱纹', en: 'Geometric' }, plain: { zh: '素底穗边', en: 'Plain with fringe' },
};

function motif(points: readonly Point2[], y: number, z: number, depth = 0.012): BufferGeometry {
  const g = extrudeFront(points, depth);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, z);
  return g;
}
const diamond = (s: number): Point2[] => [[0, s], [s, 0], [0, -s], [-s, 0]];
const flower = (s: number): Point2[] => [[0, s], [s * .32, s * .32], [s, 0], [s * .32, -s * .32], [0, -s], [-s * .32, -s * .32], [-s, 0], [-s * .32, s * .32]];
const horn = (s: number): Point2[] => [[-s, 0], [-s * .45, s * .62], [0, s], [s * .45, s * .62], [s, 0], [s * .55, -s * .26], [s * .18, -s * .18], [0, -s * .58], [-s * .18, -s * .18], [-s * .55, -s * .26]];

export function createAsset(input: Partial<KazakhSyrmakParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('felt', p.baseColor).zone('inlay', p.contrastColor).zone('border', p.borderColor).zone('cord', p.cordColor).zone('fringe', p.borderColor);
  const w = 1.42; const d = 0.88;
  b.add('felt_ground', box([w, 0.045, d], [0, 0.025, 0]), 'felt');
  if (p.border) {
    b.add('border_front', box([w, 0.018, 0.07], [0, 0.058, -d / 2 + 0.035]), 'border');
    b.add('border_back', box([w, 0.018, 0.07], [0, 0.058, d / 2 - 0.035]), 'border');
    b.add('border_left', box([0.07, 0.018, d - 0.14], [-w / 2 + 0.035, 0.058, 0]), 'border');
    b.add('border_right', box([0.07, 0.018, d - 0.14], [w / 2 - 0.035, 0.058, 0]), 'border');
  }
  const shape = p.pattern === 'horn' ? horn(.22) : p.pattern === 'floral' ? flower(.2) : diamond(.2);
  const main: BufferGeometry[] = []; const side: BufferGeometry[] = [];
  main.push(motif(shape, 0.064, 0));
  for (const x of [-0.42, 0.42]) for (const z of [-0.22, 0.22]) side.push(motif(p.pattern === 'floral' ? diamond(.08) : flower(.07), 0.07, z).translate(x, 0, 0));
  b.add('central_inlay', combine(main), 'inlay');
  b.add('corner_inlays', combine(side), 'inlay');
  const cord: BufferGeometry[] = [];
  cord.push(rod([-0.42, 0.07, 0], [0.42, 0.07, 0], 0.004, 4));
  cord.push(rod([0, 0.07, -0.28], [0, 0.07, 0.28], 0.004, 4));
  b.add('stitched_cords', combine(cord), 'cord');
  if (p.fringe) {
    const tufts: BufferGeometry[] = [];
    for (let i = 0; i < 17; i++) { const x = -w / 2 + .03 + i * ((w - .06) / 16); tufts.push(rod([x, .035, -d / 2 - .03], [x, .006, -d / 2 - .09 - (i % 2) * .01], .0035, 4)); tufts.push(rod([x, .035, d / 2 + .03], [x, .006, d / 2 + .09 + (i % 2) * .01], .0035, 4)); }
    b.add('fringe', combine(tufts), 'fringe');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}
export default createAsset;
