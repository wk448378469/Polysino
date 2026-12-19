/**
 * Uyghur doppa (花帽 / دوپپا): a four-sided embroidered skullcap with a
 * dark velvet body, narrow edge piping, and a geometric or floral crown motif.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The front panel faces +Z.
 */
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
import type { BufferGeometry } from 'three';

export const meta: AssetMeta = {
  id: 'uyghur-doppa',
  version: '0.1.0',
  category: 'clothing',
  ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族花帽', en: 'Uyghur doppa cap' },
  nativeName: 'دوپپا',
  summary: {
    zh: '维吾尔族传统朵帕由四片或五片帽坯连缀成帽体，在深色绒面上绣几何或花卉纹样。男帽通常素雅简洁，女帽可以缀珠、亮片或银片，地方纹样各有差异。',
    en: 'A traditional Uyghur doppa is assembled from four or five cap panels. Geometric or floral embroidery sits on a dark velvet ground. Men’s caps are often restrained, while women’s versions may add beads, sequins, or silver pieces.',
  },
  tags: ['clothing', 'cap', 'doppa', 'embroidery', 'velvet', 'xinjiang'],
  dimensions: [0.2, 0.1, 0.2],
  triangleBudget: 1800,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  pattern: {
    type: 'choice',
    default: 'almond',
    options: ['almond', 'flower', 'cross'],
    optionLabels: {
      almond: { zh: '巴旦木', en: 'Almond' },
      flower: { zh: '花卉', en: 'Flower' },
      cross: { zh: '十字对称', en: 'Cross symmetry' },
    },
    affects: 'geometry',
    label: { zh: '帽面纹样', en: 'Crown pattern' },
    describe: {
      zh: '新疆花帽常见的巴旦木、花卉和十字对称纹样。模型保留几何骨架，不复刻某一件帽子。',
      en: 'Common almond, floral, and cross-symmetric families. The model keeps the geometric structure without copying one specific cap.',
    },
  },
  height: {
    type: 'range',
    default: 0.082,
    min: 0.07,
    max: 0.1,
    step: 0.004,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '帽高', en: 'Cap height' },
    describe: {
      zh: '从帽底到帽顶的高度，不同地区和用途会有高低变化。',
      en: 'Height from the lower edge to the crown. Regional and functional variants vary in height.',
    },
  },
  embroidery: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '刺绣纹样', en: 'Embroidery' },
    describe: {
      zh: '显示帽面上的立体刺绣片。关闭后只保留素色帽体和滚边。',
      en: 'Show raised embroidery pieces on the panels. Turn it off for a plain cap with only its piping.',
    },
  },
  beads: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '边缘串珠', en: 'Beaded edge' },
    describe: {
      zh: '部分女帽会在边缘缀珠或亮片，这里作为展示变体。',
      en: 'Some women’s caps add beads or sequins along the edge, shown here as a display variant.',
    },
  },
  velvetColor: {
    type: 'color',
    default: '#202c3f',
    label: { zh: '绒面', en: 'Velvet' },
    describe: { zh: '帽体的深色绒面。', en: 'The dark velvet ground of the cap.' },
  },
  embroideryColor: {
    type: 'color',
    default: '#d1a64e',
    label: { zh: '刺绣', en: 'Embroidery' },
    describe: { zh: '绣线或贴片的金黄主色。', en: 'The warm gold used for thread or appliqué pieces.' },
  },
  edgeColor: {
    type: 'color',
    default: '#a83c3a',
    label: { zh: '滚边', en: 'Piping' },
    describe: { zh: '帽底和四片帽坯连接处的彩色滚边。', en: 'Colourful piping along the lower edge and panel seams.' },
  },
  beadColor: {
    type: 'color',
    default: '#e7d8ac',
    label: { zh: '串珠', en: 'Beads' },
    describe: { zh: '边缘串珠或亮片的浅色。', en: 'Light beads or sequins along the edge.' },
  },
});

export type UyghurDoppaParams = ParamValues<typeof params>;

export const presets = {
  almond: {},
  flower: { pattern: 'flower', embroideryColor: '#c64e42', edgeColor: '#e1b54e' },
  cross: { pattern: 'cross', embroideryColor: '#e4d7a2', edgeColor: '#3b6f73' },
  women: { pattern: 'flower', beads: true, embroideryColor: '#d6b052', edgeColor: '#b74146' },
  plain: { embroidery: false, beads: false, velvetColor: '#3c3034' },
} satisfies Record<string, Partial<UyghurDoppaParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  almond: { zh: '巴旦木', en: 'Almond' },
  flower: { zh: '花卉', en: 'Flower' },
  cross: { zh: '十字对称', en: 'Cross symmetry' },
  women: { zh: '串珠女帽', en: 'Beaded women’s cap' },
  plain: { zh: '素面', en: 'Plain' },
};

const frontPanel = (width: number, y0: number, height: number, depth: number, z: number) => {
  const points: Point2[] = [
    [-width * 0.5, y0], [width * 0.5, y0], [width * 0.43, y0 + height], [-width * 0.43, y0 + height],
  ];
  const g = extrudeFront(points, depth);
  g.translate(0, 0, z);
  return g;
};

const motifShape = (pattern: UyghurDoppaParams['pattern'], size: number): Point2[] => {
  if (pattern === 'flower') return [
    [0, size], [size * 0.28, size * 0.28], [size, 0], [size * 0.28, -size * 0.28],
    [0, -size], [-size * 0.28, -size * 0.28], [-size, 0], [-size * 0.28, size * 0.28],
  ];
  if (pattern === 'cross') return [
    [-size * 0.25, size], [size * 0.25, size], [size * 0.25, size * 0.25],
    [size, size * 0.25], [size, -size * 0.25], [size * 0.25, -size * 0.25],
    [size * 0.25, -size], [-size * 0.25, -size], [-size * 0.25, -size * 0.25],
    [-size, -size * 0.25], [-size, size * 0.25], [-size * 0.25, size * 0.25],
  ];
  return [[0, size], [size * 0.72, size * 0.28], [size * 0.58, -size * 0.48], [0, -size], [-size * 0.58, -size * 0.48], [-size * 0.72, size * 0.28]];
};

export function createAsset(input: Partial<UyghurDoppaParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('velvet', p.velvetColor)
    .zone('embroidery', p.embroideryColor)
    .zone('edge', p.edgeColor)
    .zone('bead', p.beadColor);

  const width = 0.18;
  const y0 = 0.025;
  const h = p.height;
  const panelHeight = h * 0.86;
  const depth = 0.014;
  const half = width / 2;

  // Four connected panels keep the doppa visibly square rather than turning it
  // into a generic round cap. The top is inset to make the crown read as sewn.
  b.add('cap_core', box([width * 0.86, panelHeight * 0.82, width * 0.86], [0, y0 + panelHeight * 0.43, 0]), 'velvet');
  b.add('panel_front', frontPanel(width, y0, panelHeight, depth, width * 0.43), 'velvet');
  const back = frontPanel(width, y0, panelHeight, depth, -width * 0.43);
  back.rotateY(Math.PI);
  b.add('panel_back', back, 'velvet');
  const left = frontPanel(width, y0, panelHeight, depth, 0);
  left.rotateY(Math.PI / 2).translate(-width * 0.43, 0, 0);
  b.add('panel_left', left, 'velvet');
  const right = frontPanel(width, y0, panelHeight, depth, 0);
  right.rotateY(-Math.PI / 2).translate(width * 0.43, 0, 0);
  b.add('panel_right', right, 'velvet');
  b.add('crown_top', box([width * 0.78, 0.012, width * 0.78], [0, y0 + panelHeight * 0.9, 0]), 'velvet');

  // Colored piping marks the four sewn panel joins and the lower edge.
  const top = y0 + panelHeight;
  const pipe = 0.003;
  b.add('edge_front', rod([-half, y0, half + 0.004], [half, y0, half + 0.004], pipe, 4), 'edge');
  b.add('edge_back', rod([-half, y0, -half - 0.004], [half, y0, -half - 0.004], pipe, 4), 'edge');
  b.add('edge_left', rod([-half - 0.004, y0, -half], [-half - 0.004, y0, half], pipe, 4), 'edge');
  b.add('edge_right', rod([half + 0.004, y0, -half], [half + 0.004, y0, half], pipe, 4), 'edge');
  b.add('seam_front_left', rod([-half * 0.94, y0, half + 0.012], [-half * 0.82, top, half + 0.012], pipe * 0.7, 4), 'edge');
  b.add('seam_front_right', rod([half * 0.94, y0, half + 0.012], [half * 0.82, top, half + 0.012], pipe * 0.7, 4), 'edge');

  if (p.embroidery) {
    const motif = motifShape(p.pattern, width * 0.22);
    const frontMotif = extrudeFront(motif, 0.006);
    frontMotif.translate(0, y0 + panelHeight * 0.49, half + 0.018);
    b.add('embroidery_front', frontMotif, 'embroidery');
    const backMotif = extrudeFront(motif, 0.006);
    backMotif.rotateY(Math.PI).translate(0, y0 + panelHeight * 0.49, -half - 0.018);
    b.add('embroidery_back', backMotif, 'embroidery');
    const sideMotif = extrudeFront(motif, 0.006);
    sideMotif.rotateY(Math.PI / 2).translate(-half - 0.018, y0 + panelHeight * 0.49, 0);
    b.add('embroidery_left', sideMotif, 'embroidery');
    const otherMotif = extrudeFront(motif, 0.006);
    otherMotif.rotateY(-Math.PI / 2).translate(half + 0.018, y0 + panelHeight * 0.49, 0);
    b.add('embroidery_right', otherMotif, 'embroidery');
    const crownMotif = extrudeFront(motif, 0.006);
    crownMotif.rotateX(-Math.PI / 2).translate(0, top + 0.01, 0);
    b.add('embroidery_crown', crownMotif, 'embroidery');
  }

  if (p.beads) {
    const beads: BufferGeometry[] = [];
    const positions: [number, number, number][] = [];
    for (const x of [-0.052, 0, 0.052]) positions.push([x, y0 - 0.006, half + 0.014], [x, y0 - 0.006, -half - 0.014]);
    for (const z of [-0.052, 0, 0.052]) positions.push([-half - 0.014, y0 - 0.006, z], [half + 0.014, y0 - 0.006, z]);
    for (const [x, y, z] of positions) beads.push(box([0.009, 0.009, 0.009], [x, y, z]));
    b.add('edge_beads', combine(beads), 'bead');
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
