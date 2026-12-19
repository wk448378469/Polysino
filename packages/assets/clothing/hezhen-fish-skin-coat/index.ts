/**
 * Hezhen fish-skin coat (鱼皮衣 / 乌提库): a long, flared fish-skin garment
 * assembled from panels, with a diagonal front fastening, cuffs, a belt, and
 * appliquéd leather or dyed fish-skin motifs. Cultural notes and sources:
 * ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The coat faces +Z.
 */
import {
  AssetBuilder,
  box,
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
  id: 'hezhen-fish-skin-coat',
  version: '0.1.0',
  category: 'clothing',
  ethnicGroups: ['hezhen'],
  name: { zh: '赫哲族鱼皮衣', en: 'Hezhen fish-skin coat' },
  nativeName: '乌提库',
  summary: {
    zh: '由多张熟制鱼皮拼缝成的赫哲族长衣，身长过膝、腰身略窄、下摆展开，斜襟和袖口用鱼皮线收边，并以彩色鱼皮或鹿皮剪贴卷草、鱼纹。',
    en: 'A Hezhen long coat assembled from softened fish-skin panels. It falls below the knee, narrows at the waist, flares at the hem, and uses fish-skin thread, diagonal fastening, and dyed appliqué motifs for its finish.',
  },
  tags: ['clothing', 'fish skin', 'robe', 'applique', 'fishing', 'northeast'],
  dimensions: [1.08, 0.94, 0.14],
  triangleBudget: 3000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  coatLength: {
    type: 'range',
    default: 0.84,
    min: 0.72,
    max: 0.96,
    step: 0.02,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '衣长', en: 'Coat length' },
    describe: {
      zh: '从肩线到下摆的长度。传统长衣通常过膝，博物馆复制品会因身高和用途略有差异。',
      en: 'Length from shoulder to hem. Traditional long coats fall below the knee, with museum replicas varying by wearer and use.',
    },
  },
  hemWidth: {
    type: 'range',
    default: 0.30,
    min: 0.26,
    max: 0.36,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '下摆宽度', en: 'Hem width' },
    describe: {
      zh: '衣身下摆一侧到中线的宽度，表现鱼皮衣下宽上窄的扇形轮廓。',
      en: 'Half-width of the hem, preserving the coat’s characteristic narrow waist and fan-shaped lower body.',
    },
  },
  applique: {
    type: 'choice',
    default: 'scroll',
    options: ['plain', 'scroll', 'fish'],
    optionLabels: {
      plain: { zh: '素面', en: 'Plain' },
      scroll: { zh: '卷草纹', en: 'Scroll pattern' },
      fish: { zh: '鱼纹', en: 'Fish pattern' },
    },
    affects: 'geometry',
    label: { zh: '贴花纹样', en: 'Appliqué pattern' },
    describe: {
      zh: '衣襟和下摆的剪贴纹样。卷草纹在博物馆藏品中常见，鱼纹用于强调渔猎语境。',
      en: 'Cut and appliquéd motifs on the placket and lower panels. Scrolls are common in museum examples, while fish motifs make the fishing context legible.',
    },
  },
  belt: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '腰带', en: 'Belt' },
    describe: {
      zh: '腰间的鱼皮带或布带，用来收住略窄的腰身。',
      en: 'A fish-skin or cloth belt that gathers the slightly narrowed waist.',
    },
  },
  skinColor: {
    type: 'color',
    default: '#c69b68',
    label: { zh: '鱼皮', en: 'Fish skin' },
    describe: { zh: '熟制鱼皮的浅黄褐色。', en: 'The warm tan of softened fish skin.' },
  },
  edgeColor: {
    type: 'color',
    default: '#6c4a32',
    label: { zh: '缝线与滚边', en: 'Stitching and edging' },
    describe: { zh: '鱼皮线、兽筋线和袖口滚边。', en: 'Fish-skin or sinew thread and the finished cuffs.' },
  },
  appliqueColor: {
    type: 'color',
    default: '#a93d35',
    label: { zh: '贴花', en: 'Appliqué' },
    describe: { zh: '染色鱼皮或鹿皮剪出的装饰片。', en: 'Dyed fish skin or leather used for the decorative patches.' },
  },
  beltColor: {
    type: 'color',
    default: '#3d5060',
    label: { zh: '腰带', en: 'Belt' },
    describe: { zh: '腰带和小扣的颜色。', en: 'Color of the belt and its small buckle.' },
  },
});

export type HezhenFishSkinCoatParams = ParamValues<typeof params>;

export const presets = {
  museum: {},
  plain: { applique: 'plain', belt: false, skinColor: '#d3ad78' },
  festival: { applique: 'fish', belt: true, appliqueColor: '#2e6f73', edgeColor: '#8b302d' },
} satisfies Record<string, Partial<HezhenFishSkinCoatParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  museum: { zh: '博物馆常见形制', en: 'Museum form' },
  plain: { zh: '素面工作衣', en: 'Plain work coat' },
  festival: { zh: '节庆贴花', en: 'Festival appliqué' },
};

const mirror = (points: readonly Point2[], side: 1 | -1): Point2[] => points.map(([x, y]) => [x * side, y]);

const translateZ = (points: readonly Point2[], z: number) => {
  const g = extrudeFront(points, 0.014);
  g.translate(0, 0, z);
  return g;
};

export function createAsset(input: Partial<HezhenFishSkinCoatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('skin', p.skinColor)
    .zone('edge', p.edgeColor)
    .zone('applique', p.appliqueColor)
    .zone('belt', p.beltColor);

  const top = 0.92;
  const bottom = top - p.coatLength;
  const waist = bottom + p.coatLength * 0.5;
  const hem = p.hemWidth;

  // The body is a set of overlapping fish-skin panels. The hem is wider than
  // the waist, which gives the long coat its fan-shaped silhouette.
  const body: Point2[] = [
    [-hem, bottom], [-hem - 0.014, bottom + 0.065], [-0.27, waist],
    [-0.235, top - 0.07], [-0.17, top], [0.17, top], [0.235, top - 0.07],
    [0.27, waist], [hem + 0.014, bottom + 0.065], [hem, bottom],
  ];
  b.add('coat_body', extrudeFront(body, 0.09), 'skin');

  const sleevePoints: Point2[] = [
    [0.16, top - 0.035], [0.28, top - 0.095], [0.50, top - 0.24],
    [0.56, bottom + 0.22], [0.49, bottom + 0.18], [0.37, bottom + 0.22],
    [0.245, waist + 0.08], [0.17, top - 0.22],
  ];
  b.add('sleeve_l', extrudeFront(mirror(sleevePoints, -1), 0.072), 'skin');
  b.add('sleeve_r', extrudeFront(sleevePoints, 0.072), 'skin');

  // The collar and diagonal opening sit above the panel seams on the front.
  const collar: Point2[] = [
    [-0.17, top + 0.002], [-0.10, top + 0.035], [0, top + 0.05],
    [0.10, top + 0.035], [0.17, top + 0.002], [0.12, top - 0.10],
    [0, top - 0.14], [-0.12, top - 0.10],
  ];
  b.add('collar', translateZ(collar, 0.052), 'edge');
  b.add('diagonal_placket', rod([-0.17, top - 0.045, 0.058], [0.20, top - 0.34, 0.058], 0.008, 4), 'edge');
  b.add('left_front_edge', rod([-0.18, bottom + 0.08, 0.054], [-0.17, top - 0.05, 0.054], 0.004, 4), 'edge');
  b.add('right_front_edge', rod([0.18, bottom + 0.08, 0.054], [0.20, top - 0.34, 0.054], 0.004, 4), 'edge');
  b.add('hem_edge', rod([-hem + 0.012, bottom + 0.014, 0.052], [hem - 0.012, bottom + 0.014, 0.052], 0.004, 4), 'edge');

  // Panel seams and cuffs keep the garment readable at small display sizes.
  for (const side of [-1, 1] as const) {
    const suffix = side < 0 ? 'l' : 'r';
    b.add(`side_seam_${suffix}`, rod([side * 0.24, bottom + 0.08, 0.052], [side * 0.225, top - 0.08, 0.052], 0.003, 4), 'edge');
    b.add(`cuff_${suffix}`, rod([side * 0.485, bottom + 0.19, 0.044], [side * 0.555, bottom + 0.23, 0.044], 0.009, 4), 'edge');
    for (let i = 0; i < 3; i++) {
      const t = (i + 1) / 4;
      const y = bottom + 0.19 + t * 0.04;
      b.add(`cuff_stitch_${suffix}_${i + 1}`, rod([side * 0.49, y, 0.057], [side * 0.545, y + 0.006, 0.057], 0.0016, 3), 'edge');
    }
  }

  // A short row of visible stitches follows the diagonal fastening.
  for (let i = 0; i < 7; i++) {
    const t = (i + 1) / 8;
    const x = -0.17 + 0.37 * t;
    const y = top - 0.045 - 0.295 * t;
    b.add(`placket_stitch_${i + 1}`, rod([x - 0.009, y + 0.004, 0.065], [x + 0.009, y - 0.004, 0.065], 0.0017, 3), 'edge');
  }

  if (p.belt) {
    b.add('waist_belt', rod([-0.265, waist, 0.062], [0.265, waist, 0.062], 0.012, 4), 'belt');
    b.add('belt_buckle', box([0.045, 0.052, 0.012], [0, waist, 0.074]), 'edge');
  }

  if (p.applique !== 'plain') {
    const scroll: Point2[] = [[0, 0.055], [0.025, 0.034], [0.032, 0.004], [0.018, -0.022], [0, -0.043], [-0.018, -0.022], [-0.009, 0.002], [-0.032, 0.026]];
    const fish: Point2[] = [[-0.045, 0], [-0.013, 0.027], [0.03, 0.024], [0.055, 0.045], [0.048, 0], [0.055, -0.045], [0.03, -0.024], [-0.013, -0.027]];
    const motif = p.applique === 'fish' ? fish : scroll;
    for (const side of [-1, 1] as const) {
      const suffix = side < 0 ? 'l' : 'r';
      const x = side * 0.12;
      const y = bottom + 0.25;
      const patch = motif.map(([px, py]) => [x + px * side, y + py] as Point2);
      b.add(`applique_${suffix}_lower`, translateZ(patch, 0.065), 'applique');
      const upper = motif.map(([px, py]) => [x + px * side * 0.78, y + 0.16 + py * 0.78] as Point2);
      b.add(`applique_${suffix}_upper`, translateZ(upper, 0.065), 'applique');
    }
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
