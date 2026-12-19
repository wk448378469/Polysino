/**
 * Mongolian deel (蒙古袍): a long, right-closing robe with a high collar,
 * wide sleeves, a sash, and finished cuffs. Cultural notes and sources:
 * ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The front faces +Z.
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
  id: 'mongolian-deel',
  version: '0.1.0',
  category: 'clothing',
  ethnicGroups: ['mongol'],
  name: { zh: '蒙古袍', en: 'Mongolian deel' },
  nativeName: 'дээл',
  summary: {
    zh: '蒙古族传统长袍以右衽、高领、长袖和宽大的衣身适应草原寒风与骑乘。腰间系绸带或布带，领口、襟边、袖口常用不同颜色的滚边装饰。模型展示一件悬挂的蒙古袍，不附着人物或特定部落的唯一式样。',
    en: 'The Mongolian deel is a long robe with a right-closing front, high collar, long sleeves, and a generous body suited to steppe wind and riding. A sash or cloth belt gathers the waist, while the collar, placket, and cuffs often carry contrasting edging. This display model is a general robe form, not one clan’s single standard.',
  },
  tags: ['clothing', 'robe', 'deel', 'steppe', 'sash', 'mongol'],
  dimensions: [1.28, 1.3, 0.18],
  triangleBudget: 2400,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  coatLength: {
    type: 'range', default: 0.92, min: 0.78, max: 1.08, step: 0.02, unit: 'm', affects: 'geometry',
    label: { zh: '袍长', en: 'Robe length' },
    describe: { zh: '从肩线到下摆的长度。长短会随地区、季节、性别和骑乘用途变化。', en: 'Length from shoulder to hem. Regional, seasonal, gendered, and riding forms vary.' },
  },
  hemWidth: {
    type: 'range', default: 0.34, min: 0.28, max: 0.42, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '下摆宽度', en: 'Hem width' },
    describe: { zh: '衣身一侧下摆到中线的宽度，表现长袍宽松、便于骑乘的轮廓。', en: 'Half-width at the hem, keeping the loose silhouette useful for riding.' },
  },
  trimStyle: {
    type: 'choice', default: 'gold', options: ['plain', 'dark', 'gold'],
    optionLabels: { plain: { zh: '素边', en: 'Plain edge' }, dark: { zh: '深色滚边', en: 'Dark trim' }, gold: { zh: '金色滚边', en: 'Gold trim' } },
    affects: 'geometry', label: { zh: '滚边样式', en: 'Trim style' },
    describe: { zh: '领口、襟边和袖口的展示配色。不同地区与场合会使用不同的滚边宽度和颜色。', en: 'Display colour for the collar, placket, and cuffs. Trim width and colour vary by region and occasion.' },
  },
  sash: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '腰带', en: 'Sash' },
    describe: { zh: '系在腰间的绸带或布带，既收束衣身，也可在骑乘时固定袍服。', en: 'A cloth or silk sash that gathers the robe and helps secure it while riding.' },
  },
  robeColor: {
    type: 'color', default: '#2e4f59', label: { zh: '袍身', en: 'Robe' },
    describe: { zh: '展示用袍身颜色，不代表某一地区或身份的固定配色。', en: 'Display colour only, not a fixed regional or status colour.' },
  },
  trimColor: {
    type: 'color', default: '#c7a04d', label: { zh: '滚边', en: 'Trim' },
    describe: { zh: '领口、襟边和袖口使用的对比色。', en: 'Contrasting colour for the collar, placket, and cuffs.' },
  },
  sashColor: {
    type: 'color', default: '#9c3d3d', label: { zh: '腰带', en: 'Sash colour' },
    describe: { zh: '绸带或布带的展示颜色。', en: 'Display colour of the silk or cloth sash.' },
  },
});

export type MongolianDeelParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  winter: { robeColor: '#4b3d4d', trimColor: '#d2b15a', sashColor: '#294d59' },
  plain: { trimStyle: 'plain', sash: false, robeColor: '#806548' },
} satisfies Record<string, Partial<MongolianDeelParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典滚边', en: 'Classic trim' },
  winter: { zh: '冬季深色', en: 'Winter colours' },
  plain: { zh: '素面日常', en: 'Plain everyday' },
};

const mirror = (points: readonly Point2[], side: 1 | -1): Point2[] => points.map(([x, y]) => [x * side, y]);

export function createAsset(input: Partial<MongolianDeelParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('robe', p.robeColor)
    .zone('trim', p.trimColor)
    .zone('sash', p.sashColor);

  const top = 1.08;
  const bottom = top - p.coatLength;
  const waist = bottom + p.coatLength * 0.52;
  const hem = p.hemWidth;
  const body: Point2[] = [
    [-hem, bottom], [-hem - 0.014, bottom + 0.07], [-0.29, waist],
    [-0.25, top - 0.08], [-0.16, top], [0.16, top],
    [0.25, top - 0.08], [0.29, waist], [hem + 0.014, bottom + 0.07], [hem, bottom],
  ];
  b.add('deel_body', extrudeFront(body, 0.11), 'robe');

  const sleeve: Point2[] = [
    [0.15, top - 0.04], [0.27, top - 0.1], [0.5, top - 0.25],
    [0.62, bottom + 0.26], [0.55, bottom + 0.2], [0.39, bottom + 0.25],
    [0.24, waist + 0.1], [0.16, top - 0.23],
  ];
  b.add('sleeve_left', extrudeFront(mirror(sleeve, -1), 0.08), 'robe');
  b.add('sleeve_right', extrudeFront(sleeve, 0.08), 'robe');

  const collar: Point2[] = [
    [-0.17, top], [-0.1, top + 0.045], [0.1, top + 0.045], [0.17, top],
    [0.12, top - 0.12], [0, top - 0.15], [-0.12, top - 0.12],
  ];
  b.add('high_collar', extrudeFront(collar, 0.016).translate(0, 0, 0.064), 'trim');

  // The right-closing front is kept as a visible overlapping lapel, rather
  // than a line drawn through the centre of the robe.
  b.add('right_lapel', rod([0.11, top - 0.035, 0.068], [0.22, waist + 0.1, 0.068], 0.009, 4), 'trim');
  b.add('left_front_edge', rod([-0.18, bottom + 0.08, 0.065], [-0.16, top - 0.06, 0.065], 0.004, 4), 'trim');
  b.add('right_front_edge', rod([0.2, bottom + 0.08, 0.065], [0.22, waist + 0.1, 0.065], 0.004, 4), 'trim');

  // Lower side lines mark the open riding slits without turning the robe into
  // two disconnected panels.
  b.add('side_slit_left', rod([-hem + 0.012, bottom + 0.02, 0.064], [-0.29, waist - 0.02, 0.064], 0.003, 4), 'trim');
  b.add('side_slit_right', rod([hem - 0.012, bottom + 0.02, 0.064], [0.29, waist - 0.02, 0.064], 0.003, 4), 'trim');

  for (const side of [-1, 1] as const) {
    const suffix = side < 0 ? 'left' : 'right';
    b.add(`cuff_${suffix}`, rod([side * 0.55, bottom + 0.21, 0.05], [side * 0.62, bottom + 0.27, 0.05], 0.01, 4), 'trim');
  }

  if (p.trimStyle !== 'plain') {
    b.add('hem_trim', rod([-hem + 0.012, bottom + 0.02, 0.064], [hem - 0.012, bottom + 0.02, 0.064], 0.005, 4), 'trim');
  }
  if (p.sash) {
    b.add('waist_sash', rod([-0.31, waist, 0.077], [0.31, waist, 0.077], 0.013, 4), 'sash');
    b.add('sash_knot', box([0.075, 0.075, 0.018], [0.31, waist - 0.012, 0.082]), 'sash');
    b.add('sash_tail', rod([0.31, waist - 0.03, 0.078], [0.28, waist - 0.22, 0.078], 0.007, 4), 'sash');
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
