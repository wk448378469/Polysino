/** Zhuang bronze drum, a simplified hollow-waisted drum with a sun-ray face. */
import { CylinderGeometry, type BufferGeometry } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  lathe,
  resolveParams,
  ring,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'zhuang-bronze-drum',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['zhuang', 'dong', 'miao'],
  name: { zh: '壮族铜鼓', en: 'Zhuang bronze drum' },
  summary: {
    zh: '广西壮族传统铜鼓的简化模型：鼓面宽大，鼓身在中段收腰，四周有鼓耳。面上的太阳芒纹和鼓顶的立体蛙饰，是许多古代铜鼓的重要特征。',
    en: 'A simplified Guangxi bronze drum of the Zhuang tradition: a broad face, a hollow waist, and four side handles. Sun rays on the face and raised frogs on the crown are features of many ancient drums.',
  },
  tags: ['instrument', 'percussion', 'bronze', 'sun', 'frog', 'guangxi'],
  dimensions: [0.64, 0.32, 0.64],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: 0.64, min: 0.42, max: 0.9, step: 0.02, unit: 'm', affects: 'geometry',
    label: { zh: '鼓面直径', en: 'Face diameter' },
    describe: { zh: '鼓面的宽度；不同年代和地区的铜鼓大小差异很大。', en: 'Width of the face; bronze drums vary greatly by period and region.' },
  },
  profile: {
    type: 'choice', default: 'waisted', options: ['waisted', 'straight'], affects: 'geometry',
    optionLabels: { waisted: { zh: '曲腰', en: 'Waisted' }, straight: { zh: '直身', en: 'Straight-sided' } },
    label: { zh: '鼓身', en: 'Body profile' },
    describe: { zh: '曲腰鼓身在胸部外鼓、腰部收窄；直身版本更接近简化的展示器。', en: 'The waisted body swells at the chest and narrows at the waist.' },
  },
  rays: {
    type: 'range', default: 12, min: 8, max: 16, step: 2, affects: 'geometry',
    label: { zh: '太阳芒数', en: 'Sun rays' },
    describe: { zh: '鼓面中央太阳纹的放射芒数；常见类型之间并不相同。', en: 'Number of rays in the central sun motif; types vary.' },
  },
  frogs: {
    type: 'choice', default: 'four', options: ['none', 'four'], affects: 'geometry',
    optionLabels: { none: { zh: '不加蛙饰', en: 'None' }, four: { zh: '四只蛙饰', en: 'Four frogs' } },
    label: { zh: '鼓面立体饰', en: 'Raised ornaments' },
    describe: { zh: '四只小型蛙饰放在鼓面边缘，表现常见的古代铜鼓装饰。', en: 'Four small frogs around the rim, a common ancient drum motif.' },
  },
  bronzeColor: {
    type: 'color', default: '#8d7651', label: { zh: '铜色', en: 'Bronze' },
    describe: { zh: '青铜表面的深色和旧化色调。', en: 'A dark, aged bronze surface.' },
  },
  faceColor: {
    type: 'color', default: '#c5a66d', label: { zh: '鼓面', en: 'Face' },
    describe: { zh: '鼓面中央和太阳芒纹的较亮铜色。', en: 'A lighter bronze for the face and sun rays.' },
  },
  ornamentColor: {
    type: 'color', default: '#b33f2f', label: { zh: '立体饰', en: 'Ornaments' },
    describe: { zh: '蛙饰和鼓面边缘点缀色，作为展示用颜色区。', en: 'Accent color for frogs and the face rim.' },
  },
});

export type ZhuangBronzeDrumParams = ParamValues<typeof params>;

export const presets = {
  twelve: {},
  plain: { frogs: 'none', rays: 8 },
  redPatina: { bronzeColor: '#49392b', faceColor: '#b4794d', ornamentColor: '#a4362f' },
} satisfies Record<string, Partial<ZhuangBronzeDrumParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  twelve: { zh: '十二芒', en: 'Twelve rays' },
  plain: { zh: '素面', en: 'Plain face' },
  redPatina: { zh: '红锈色', en: 'Red patina' },
};

function frog(): BufferGeometry {
  return combine([
    lathe([[0, 0], [0.024, 0.008], [0.034, 0.025], [0.02, 0.043], [0, 0.05]], 6),
    rod([-0.022, 0.025, 0], [-0.045, 0.025, 0.016], 0.006, 4),
    rod([0.022, 0.025, 0], [0.045, 0.025, 0.016], 0.006, 4),
  ]);
}

export function createAsset(input: Partial<ZhuangBronzeDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('bronze', p.bronzeColor)
    .zone('face', p.faceColor)
    .zone('ornament', p.ornamentColor);
  const r = p.diameter / 2;
  const h = r * 0.82;
  const waist = p.profile === 'waisted';
  const body = [
    [0, 0], [r * 0.62, 0], [r * 0.78, h * 0.07], [r * (waist ? 0.72 : 0.79), h * 0.22],
    [r * (waist ? 0.6 : 0.79), h * 0.42], [r * (waist ? 0.72 : 0.79), h * 0.62],
    [r * 0.95, h * 0.84], [r, h * 0.92], [0, h * 0.92], [0, 0],
  ] as const;
  b.add('body', lathe(body, 14), 'bronze');
  b.add('face', new CylinderGeometry(r * 0.93, r * 0.93, r * 0.035, 14), 'face');
  const faceY = h * 0.92 + r * 0.02;
  const rays: BufferGeometry[] = [];
  for (let i = 0; i < p.rays; i++) {
    const a = (i / p.rays) * Math.PI * 2;
    rays.push(rod([Math.sin(a) * r * 0.14, faceY + r * 0.025, Math.cos(a) * r * 0.14], [Math.sin(a) * r * 0.76, faceY + r * 0.025, Math.cos(a) * r * 0.76], r * 0.014, 4));
  }
  b.add('sun_rays', combine(rays), 'face');
  b.add('face_rim', ring(r * 0.88, r * 0.96, faceY - r * 0.01, faceY + r * 0.03, 14), 'ornament');
  if (p.frogs === 'four') {
    const frogs: BufferGeometry[] = [];
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      const g = frog();
      g.scale(r / 0.32, r / 0.32, r / 0.32);
      g.translate(Math.sin(a) * r * 0.72, faceY + r * 0.04, Math.cos(a) * r * 0.72);
      g.rotateY(-a);
      frogs.push(g);
    }
    b.add('frogs', combine(frogs), 'ornament');
  }
  const ears: BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const attach = waist ? 0.58 : 0.76;
    ears.push(rod([Math.sin(a) * r * attach, h * 0.48, Math.cos(a) * r * attach], [Math.sin(a) * r * 0.9, h * 0.48, Math.cos(a) * r * 0.9], r * 0.045, 5));
  }
  b.add('ears', combine(ears), 'bronze');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
