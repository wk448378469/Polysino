/**
 * Kazakh syrmak felt carpet (哈萨克族花毡 / сырмақ): a flat wool carpet
 * assembled from contrasting felt pieces, with a strong perimeter border,
 * mirrored central motifs, and stitched edge cords. Cultural notes and
 * sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The patterned face points +Y.
 */
import { BufferAttribute, BufferGeometry } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  resolveParams,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';
import { diamond, feltFrame, feltGround, fringe, patch, relief, rosette, surface } from '../felt.ts';

export const meta: AssetMeta = {
  id: 'kazakh-syrmak-felt',
  version: '0.2.0',
  category: 'household',
  ethnicGroups: ['kazakh'],
  name: { zh: '哈萨克族花毡', en: 'Kazakh syrmak felt carpet' },
  nativeName: 'сырмақ',
  summary: {
    zh: '哈萨克族花毡以羊毛毡为底，用两种对比色毡片剪裁、嵌合并沿边缝合，形成四边突出、左右对称的羊角纹、植物纹或几何纹样，可铺地、铺炕或作坐垫。',
    en: 'Kazakh syrmak is made from wool felt. Contrasting sheets are cut, joined, and stitched along the cut edge to form mirrored horn, floral, or geometric motifs for floors, platforms, and seating pads.',
  },
  tags: ['felt', 'carpet', 'syrmak', 'wool', 'mosaic', 'kazakh'],
  dimensions: [1.42, 0.03, 0.884],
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

// Trace a single curled horn, then reflect its cut edge across both axes.
// The four lobes share a central throat, so each seam is one closed loop.
function horns(): Point2[] {
  const quarter: Point2[] = [
    [0, .058], [.028, .094], [.055, .196], [.106, .249], [.182, .265],
    [.254, .234], [.285, .166], [.268, .096], [.212, .061], [.155, .077],
    [.132, .121], [.15, .169], [.194, .176], [.214, .145], [.179, .139],
    [.197, .116], [.226, .125], [.236, .162], [.207, .201], [.151, .209],
    [.109, .175], [.085, .093], [.052, .038], [.088, 0],
  ];
  const top = [...quarter, ...quarter.slice(1, -1).reverse().map(([x, z]): Point2 => [x, -z])];
  return [...top, [0, -.058], ...top.slice(1).reverse().map(([x, z]): Point2 => [-x, z])];
}

// A continuous triangular welt follows the same polygon as the inlay. Its
// foot sits on the felt and its crest just clears the coloured cut edge.
function welt(points: Point2[], x: number, z: number) {
  const positions: number[] = [];
  const indices: number[] = [];
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const [u, v] = points[i]!;
    const [px, py] = points[(i + n - 1) % n]!;
    const [nx, ny] = points[(i + 1) % n]!;
    const angle = Math.atan2(ny - py, nx - px);
    const dx = .004 * Math.sin(angle), dz = .004 * Math.cos(angle);
    positions.push(x + u - dx, surface, z - v - dz, x + u, surface + relief + .003, z - v,
      x + u + dx, surface, z - v + dz);
    const a = i * 3, b = (i + 1) % n * 3;
    indices.push(a, a + 1, b, b, a + 1, b + 1, a + 1, a + 2, b + 1, b + 1, a + 2, b + 2);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  return geometry.setIndex(indices);
}

export function createAsset(input: Partial<KazakhSyrmakParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('felt', p.baseColor).zone('inlay', p.contrastColor).zone('border', p.borderColor)
    .zone('cord', p.cordColor).zone('fringe', p.borderColor);
  const width = 1.42, depth = .88;
  feltGround(b, 'felt_ground', width, depth);
  if (p.border) feltFrame(b, width, depth, .072, 'cord');

  const shape = p.pattern === 'horn' ? horns() : p.pattern === 'floral' ? rosette(.31, 8, .57) : diamond(.32);
  b.add('central_inlay', patch(shape, 0, 0), 'inlay');
  const cords = [welt(shape, 0, 0)];
  const corners: BufferGeometry[] = [];
  const centers: BufferGeometry[] = [];
  for (const x of [-.465, .465]) {
    for (const z of [-.218, .218]) {
      const corner = p.pattern === 'diamond' ? diamond(.113) : rosette(.115, 4, .48);
      corners.push(patch(corner, x, z));
      cords.push(welt(corner, x, z));
      centers.push(patch(diamond(.042), x, z, surface + relief));
    }
    const side = diamond(.089);
    corners.push(patch(side, x, 0));
    cords.push(welt(side, x, 0));
    centers.push(patch(rosette(.062, 4, .48), x, 0, surface + relief));
  }
  centers.push(patch(diamond(p.pattern === 'horn' ? .042 : .12), 0, 0, surface + relief));
  b.add('corner_inlays', combine(corners), 'inlay');
  b.add('inlay_centers', combine(centers), 'border');
  b.add('stitched_cords', combine(cords), 'cord');
  if (p.fringe) b.add('fringe', fringe(width, depth), 'fringe');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
