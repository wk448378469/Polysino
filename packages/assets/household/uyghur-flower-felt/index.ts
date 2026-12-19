/**
 * Uyghur flower felt (维吾尔族花毡 / 克格孜): a wool felt floor or wall
 * covering built from a dark ground, a coloured border, and pressed or
 * appliquéd geometric and floral motifs. Cultural notes and sources:
 * ./culture.md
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
  id: 'uyghur-flower-felt',
  version: '0.1.0',
  category: 'household',
  ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族花毡', en: 'Uyghur flower felt' },
  nativeName: '克格孜',
  summary: {
    zh: '新疆维吾尔族传统花毡以羊毛毡为底，通过染色毛絮拼贴、压花或贴绣形成深色边框和鲜艳的几何、花卉纹样，可用于铺地、铺炕或装饰墙面。',
    en: 'Uyghur flower felt uses a wool ground with a dark border and bright geometric or floral motifs made by coloured wool, pressed patterns, or appliqué. It can cover a floor, kang platform, or wall.',
  },
  tags: ['felt', 'textile', 'rug', 'wool', 'applique', 'xinjiang'],
  dimensions: [1.36, 0.055, 0.96],
  triangleBudget: 2200,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  pattern: {
    type: 'choice',
    default: 'rosette',
    options: ['rosette', 'diamond', 'panel'],
    optionLabels: {
      rosette: { zh: '花卉团纹', en: 'Floral rosette' },
      diamond: { zh: '几何菱纹', en: 'Geometric diamonds' },
      panel: { zh: '分区纹样', en: 'Panel pattern' },
    },
    affects: 'geometry',
    label: { zh: '中心纹样', en: 'Main pattern' },
    describe: {
      zh: '公开资料中常见的几何和花卉纹样家族。这里用低多边形浮雕表达纹样关系。',
      en: 'A display choice from the geometric and floral families described in public sources, simplified as low-poly raised shapes.',
    },
  },
  border: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '深色边框', en: 'Dark border' },
    describe: {
      zh: '花毡常用深色边框衬托内部的彩色纹样。',
      en: 'A dark border commonly frames the brighter inner pattern.',
    },
  },
  fringe: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '穗边', en: 'Fringe' },
    describe: {
      zh: '边缘短穗，表示挂毡或铺毡的软边。并非所有花毡都有穗边。',
      en: 'Short edge tufts for a hanging or floor textile. Some flower felts have no fringe.',
    },
  },
  baseColor: {
    type: 'color',
    default: '#27323d',
    label: { zh: '底毡', en: 'Felt ground' },
    describe: { zh: '羊毛毡底层的深色。', en: 'Dark wool felt used as the ground.' },
  },
  borderColor: {
    type: 'color',
    default: '#9b3e35',
    label: { zh: '边框', en: 'Border' },
    describe: { zh: '外圈深红色装饰边。', en: 'The deep red decorative frame.' },
  },
  motifColor: {
    type: 'color',
    default: '#d3a342',
    label: { zh: '主纹样', en: 'Main motif' },
    describe: { zh: '中心纹样的金黄色。', en: 'Golden yellow for the main motif.' },
  },
  accentColor: {
    type: 'color',
    default: '#4e8d83',
    label: { zh: '辅色', en: 'Accent motif' },
    describe: { zh: '花卉或分区纹样中的青绿色。', en: 'Teal used in flowers or panel divisions.' },
  },
  fringeColor: {
    type: 'color',
    default: '#c2a574',
    label: { zh: '穗边颜色', en: 'Fringe colour' },
    describe: { zh: '边缘羊毛穗的浅色。', en: 'Light wool for the edge tufts.' },
  },
});

export type UyghurFlowerFeltParams = ParamValues<typeof params>;

export const presets = {
  rosette: {},
  diamond: { pattern: 'diamond', motifColor: '#bd4a3c', accentColor: '#d9b45a' },
  panels: { pattern: 'panel', borderColor: '#315c72', motifColor: '#c85b3c', accentColor: '#d2a646' },
  plain: { border: false, fringe: false, pattern: 'diamond', baseColor: '#8e6d4f' },
} satisfies Record<string, Partial<UyghurFlowerFeltParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  rosette: { zh: '花卉团纹', en: 'Floral rosette' },
  diamond: { zh: '几何菱纹', en: 'Geometric diamonds' },
  panels: { zh: '分区纹样', en: 'Panel pattern' },
  plain: { zh: '素底展示', en: 'Plain ground' },
};

function horizontalMotif(points: readonly Point2[], y: number, z: number, height = 0.012): BufferGeometry {
  const g = extrudeFront(points, height);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, z);
  return g;
}

const diamond = (size: number): Point2[] => [[0, size], [size, 0], [0, -size], [-size, 0]];
const flower = (size: number): Point2[] => [
  [0, size], [size * 0.35, size * 0.35], [size, 0], [size * 0.35, -size * 0.35],
  [0, -size], [-size * 0.35, -size * 0.35], [-size, 0], [-size * 0.35, size * 0.35],
];

export function createAsset(input: Partial<UyghurFlowerFeltParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('felt', p.baseColor)
    .zone('border', p.borderColor)
    .zone('motif', p.motifColor)
    .zone('accent', p.accentColor)
    .zone('fringe', p.fringeColor);

  const width = 1.3;
  const depth = 0.9;
  b.add('felt_base', box([width, 0.045, depth], [0, 0.028, 0]), 'felt');

  if (p.border) {
    b.add('border_front', box([width, 0.018, 0.055], [0, 0.063, -depth / 2 + 0.03]), 'border');
    b.add('border_back', box([width, 0.018, 0.055], [0, 0.063, depth / 2 - 0.03]), 'border');
    b.add('border_left', box([0.055, 0.018, depth - 0.1], [-width / 2 + 0.03, 0.063, 0]), 'border');
    b.add('border_right', box([0.055, 0.018, depth - 0.1], [width / 2 - 0.03, 0.063, 0]), 'border');
  }

  const shape = p.pattern === 'rosette' ? flower(0.19) : diamond(0.19);
  const motifs: BufferGeometry[] = [];
  const accents: BufferGeometry[] = [];
  if (p.pattern === 'panel') {
    for (const x of [-0.43, 0, 0.43]) {
      motifs.push(horizontalMotif(diamond(0.15), 0.066, x, 0.014));
      accents.push(horizontalMotif(flower(0.07), 0.073, x, 0.01));
    }
  } else {
    motifs.push(horizontalMotif(shape, 0.066, 0, 0.014));
    for (const x of [-0.42, 0.42]) for (const z of [-0.25, 0.25]) {
      accents.push(horizontalMotif(p.pattern === 'rosette' ? diamond(0.075) : flower(0.065), 0.072, x, z));
    }
  }
  b.add('central_motif', combine(motifs), 'motif');
  b.add('corner_motifs', combine(accents), 'accent');

  if (p.fringe) {
    const tufts: BufferGeometry[] = [];
    for (let i = 0; i < 17; i++) {
      const x = -width / 2 + 0.04 + i * ((width - 0.08) / 16);
      tufts.push(rod([x, 0.035, -depth / 2 - 0.026], [x, 0.006, -depth / 2 - 0.09 - (i % 2) * 0.012], 0.004, 4));
      tufts.push(rod([x, 0.035, depth / 2 + 0.026], [x, 0.006, depth / 2 + 0.09 + (i % 2) * 0.012], 0.004, 4));
    }
    b.add('fringe_front_back', combine(tufts), 'fringe');
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
