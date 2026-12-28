/**
 * Kazakh syrmak felt carpet (哈萨克族花毡): a flat wool carpet
 * assembled from contrasting felt pieces, with a strong perimeter border,
 * mirrored central motifs, and stitched edge cords. Cultural notes and
 * sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The patterned face points +Y.
 */
import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  quadMesh,
  resolveParams,
  triMesh,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';
import { diamond, feltFrame, feltGround, fringe, patch, relief, rosette, surface } from '../felt.ts';

export const meta: AssetMeta = {
  id: 'kazakh-syrmak-felt',
  version: '0.3.0',
  category: 'household',
  ethnicGroups: ['kazakh'],
  name: { zh: '哈萨克族花毡', en: 'Kazakh syrmak felt carpet' },
  nativeName: 'سىرماق',
  summary: {
    zh: '哈萨克族花毡以羊毛毡为底，用两种对比色毡片剪裁、嵌合并沿边缝合，最有特色的是羊角纹：深色毡和浅色毡互相剪嵌，一块是白地黑角，旁边一块就是黑地白角。可铺地、铺炕或作坐垫。',
    en: 'Kazakh syrmak is made from wool felt. Two contrasting sheets are cut into one another and stitched along the cut. Ram’s horns that are dark on white in one panel turn white on dark in the next. The carpet covers floors, sleeping platforms and seats.',
  },
  tags: ['felt', 'carpet', 'syrmak', 'wool', 'mosaic', 'kazakh'],
  dimensions: [2.024, 0.024, 1.304],
  triangleBudget: 2200,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  pattern: {
    type: 'choice',
    default: 'mosaic',
    options: ['mosaic', 'horn', 'floral', 'diamond'],
    optionLabels: { mosaic: { zh: '双格羊角', en: 'Paired panels' }, horn: { zh: '大卷角', en: 'Horn scroll' }, floral: { zh: '植物纹', en: 'Floral' }, diamond: { zh: '几何菱纹', en: 'Geometric' } },
    affects: 'geometry',
    label: { zh: '中心纹样', en: 'Central motif' },
    describe: { zh: '双格羊角依照实物照片，两格黑白互换。另三种是概括的羊角、植物和几何纹样，尺幅较小。', en: 'The paired panels follow a photographed carpet, with dark and light exchanged. The other three are smaller, simplified horn, floral and geometric designs.' },
  },
  border: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '四边边框', en: 'Perimeter border' },
    describe: { zh: '花毡通常强调四边和中心构图。', en: 'The carpet emphasizes a framed perimeter and a central composition.' },
  },
  fringe: {
    type: 'toggle', default: false, affects: 'geometry', label: { zh: '穗边', en: 'Fringe' },
    describe: { zh: '部分毡毯有软边或短穗，这里作为可选展示变体。', en: 'Some felt carpets have soft or fringed edges, shown as an optional variant.' },
  },
  baseColor: { type: 'color', default: '#4b2e24', label: { zh: '底毡', en: 'Ground felt' }, describe: { zh: '底层羊毛毡，默认是天然深褐色。', en: 'Ground felt, natural dark brown by default.' } },
  contrastColor: { type: 'color', default: '#ece2cd', label: { zh: '嵌花色', en: 'Inlay felt' }, describe: { zh: '与底毡形成对比的嵌花片。', en: 'Contrasting felt used for the inlaid motifs.' } },
  borderColor: { type: 'color', default: '#33201b', label: { zh: '边框色', en: 'Border colour' }, describe: { zh: '外圈深色边框。', en: 'Dark perimeter border.' } },
  cordColor: { type: 'color', default: '#d4a34c', label: { zh: '缝边绳', en: 'Edge cord' }, describe: { zh: '沿剪裁边缘缝合的装饰绳。', en: 'Decorative cord stitched along the cut edges.' } },
});

export type KazakhSyrmakParams = ParamValues<typeof params>;

export const presets = {
  mosaic: {},
  horn: { pattern: 'horn', baseColor: '#b7463e', contrastColor: '#e2c267', borderColor: '#273b4f' },
  floral: { pattern: 'floral', baseColor: '#2d5f67', contrastColor: '#d2ad58', borderColor: '#9a3e38' },
  diamond: { pattern: 'diamond', baseColor: '#263d5d', contrastColor: '#d7b357', borderColor: '#b74c42' },
  plain: { pattern: 'diamond', border: false, fringe: true, baseColor: '#9b754f', contrastColor: '#e2c267', borderColor: '#273b4f' },
} satisfies Record<string, Partial<KazakhSyrmakParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  mosaic: { zh: '双格羊角', en: 'Paired panels' }, horn: { zh: '大卷角', en: 'Horn scroll' }, floral: { zh: '植物纹', en: 'Floral' }, diamond: { zh: '几何菱纹', en: 'Geometric' }, plain: { zh: '素底穗边', en: 'Plain with fringe' },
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

/**
 * Two square panels, each quartered by its diagonals, with a pair of ram's
 * horns in every quarter. The second panel exchanges figure and ground. The
 * felts lie flush, so every piece is a flat layer a fraction above the last.
 */
function mosaic(b: AssetBuilder, border: boolean) {
  const PANEL = .72, H = PANEL / 2, LINE = .06, HORN = .17;
  const width = 2 * PANEL + 2 * LINE + (border ? 2 * (HORN + LINE) : 0), depth = PANEL + 2 * LINE + (border ? 2 * (HORN + LINE) : 0);
  feltGround(b, 'felt_ground', width, depth);
  type Place = (q: Point2) => Point2;
  const flat = (q: Point2[], layer: number, place: Place = v => v): Vector3Tuple[] => q.map(v => { const [x, y] = place(v); return [x, surface + .001 * layer, -y]; });
  /** A strip of felt along a path, with its width given at each point. */
  const stroke = (path: Point2[], half: number[], layer: number, place: Place) => {
    const sides = path.map(([x, y], i) => {
      const [px, py] = path[Math.max(0, i - 1)]!, [nx, ny] = path[Math.min(path.length - 1, i + 1)]!, l = Math.hypot(nx - px, ny - py), h = half[i]!;
      const dx = -(ny - py) / l * h, dy = (nx - px) / l * h;
      return [[x + dx, y + dy], [x - dx, y - dy]] as [Point2, Point2];
    });
    return sides.slice(1).map(([l1, r1], i) => { const [l0, r0] = sides[i]!; return flat([r0, r1, l1, l0], layer, place); });
  };
  // One quarter: center of the panel at the origin, its outer edge at y = H.
  const mirrored = (path: Point2[]) => path.map(([x, y]): Point2 => [-x, y]);
  const curl: Point2[] = [[0, .122], [.044, .124], [.084, .15], [.108, .184], [.112, .214], [.096, .234], [.07, .229], [.057, .206], [.072, .189]];
  const arm: Point2[] = [[0, .215], [.03, .256], [.07, .279], [.125, .277], [.185, .3], [.25, .324]];
  const horns = (grow: number, layer: number, place: Place) => [
    ...[curl, mirrored(curl)].flatMap(q => stroke(q, [.02, .02, .018, .017, .016, .014, .012, .011, .009].map(h => h + grow), layer, place)),
    ...[arm, mirrored(arm)].flatMap(q => stroke(q, [.02, .018, .016, .014, .012, .006].map(h => h + grow), layer, place)),
    ...stroke([[0, .1], [0, .235]], [.024 + grow, .02 + grow], layer, place),
    ...stroke([[0, .108], [0, .046]], [.007 + grow, .006 + grow], layer, place),
    ...[-1, 1].flatMap(k => stroke([[0, .092], [k * .03, .068]], [.007 + grow, .006 + grow], layer, place)),
  ];
  const light: Vector3Tuple[][] = [], dark: Vector3Tuple[][] = [], cords: Vector3Tuple[][] = [], fields: Vector3Tuple[][] = [];
  for (const side of [-1, 1]) for (let k = 0; k < 4; k++) {
    const c = [1, 0, -1, 0][k]!, s = [0, 1, 0, -1][k]!;
    const place: Place = ([x, y]) => [side * H + c * x - s * y, s * x + c * y];
    cords.push(...horns(.004, 2, place));
    if (side < 0) {
      fields.push(flat([[0, .024], [H - .034, H - .01], [-(H - .034), H - .01]], 1, place));
      dark.push(...horns(0, 3, place));
    } else {
      light.push(...horns(0, 3, place), ...stroke([[0, 0], [H - .012, H - .012]], [.007, .007], 1, place), ...stroke([[-H + .006, H - .012], [H - .006, H - .012]], [.006, .006], 1, place));
    }
  }
  b.add('light_fields', triMesh(fields), 'inlay');
  b.add('stitched_cords', quadMesh(cords), 'cord');
  b.add('dark_horns', quadMesh(dark), 'felt', { shade: .95 });
  b.add('light_horns', quadMesh(light), 'inlay');

  // Narrow dark bands dotted with small diamonds frame the field and the whole carpet.
  const bands: Vector3Tuple[][] = [], dots: Vector3Tuple[][] = [];
  const frame = (w: number, d: number, nx: number, nz: number) => {
    const X = w / 2, Y = d / 2, L = LINE;
    for (const k of [-1, 1]) {
      bands.push(flat([[-X, k * Y - L / 2 - k * L / 2], [X, k * Y - L / 2 - k * L / 2], [X, k * Y + L / 2 - k * L / 2], [-X, k * Y + L / 2 - k * L / 2]], 1));
      bands.push(flat([[k * X - L / 2 - k * L / 2, -Y + L], [k * X + L / 2 - k * L / 2, -Y + L], [k * X + L / 2 - k * L / 2, Y - L], [k * X - L / 2 - k * L / 2, Y - L]], 1));
      const dot = (x: number, y: number) => dots.push(flat([[x, y - .012], [x + .012, y], [x, y + .012], [x - .012, y]], 2));
      for (let i = 0; i <= nx; i++) dot((-1 + 2 * i / nx) * (X - L / 2), k * (Y - L / 2));
      for (let i = 1; i < nz; i++) dot(k * (X - L / 2), (-1 + 2 * i / nz) * (Y - L / 2));
    }
  };
  frame(2 * PANEL + 2 * LINE, PANEL + 2 * LINE, 10, 5);
  if (border) {
    frame(width, depth, 14, 9);
    // Between them runs a row of light crosses whose hooked arms lock with the dark felt.
    const crosses: Vector3Tuple[][] = [];
    const cross = (place: Place) => {
      const bar = (x0: number, y0: number, x1: number, y1: number) => crosses.push(flat([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 1, place));
      bar(-.011, -.066, .011, .078); bar(-.062, -.078, .062, -.058); bar(-.05, -.008, .05, .012);
      for (const k of [-1, 1]) { bar(k * .043 - .009, .012, k * .043 + .009, .034); bar(k * .055 - .007, -.058, k * .055 + .007, -.036); }
      bar(-.05, .064, .05, .078);
    };
    const mz = depth / 2 - LINE - HORN / 2, mx = width / 2 - LINE - HORN / 2;
    for (const k of [-1, 1]) {
      for (let i = 0; i < 13; i++) cross(([x, y]) => [(i - 6) * .144 - k * x, k * (mz - y)]);
      for (let i = 0; i < 6; i++) cross(([x, y]) => [k * (mx - y), (i - 2.5) * .14 + k * x]);
    }
    b.add('horn_border', quadMesh(crosses), 'inlay');
  }
  b.add('bands', quadMesh(bands), 'border');
  b.add('band_diamonds', quadMesh(dots), 'inlay');
  return [width, depth] as const;
}

export function createAsset(input: Partial<KazakhSyrmakParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('felt', p.baseColor).zone('inlay', p.contrastColor).zone('border', p.borderColor)
    .zone('cord', p.cordColor).zone('fringe', p.borderColor);
  if (p.pattern === 'mosaic') {
    const [w, d] = mosaic(b, p.border);
    if (p.fringe) b.add('fringe', fringe(w, d), 'fringe');
    b.centerOnGround();
    return b.finish({ assetId: meta.id, params: p });
  }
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
