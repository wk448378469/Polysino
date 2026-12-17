/** Miao silver collar, modeled as interlaced wire hoops with a hinged clasp. */
import type { BufferGeometry } from 'three';
import { AssetBuilder, combine, defineParams, lathe, resolveParams, ring, rod, type AssetMeta, type Localized, type ParamValues } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'miao-silver-collar', version: '0.1.0', category: 'adornment', ethnicGroups: ['miao'],
  name: { zh: '苗族银项圈', en: 'Miao silver collar' },
  summary: {
    zh: '苗族盛装中的颈饰。银线绕成多道圈，前后两半通过活扣连接；有的项圈还会和压领、银链、银锁一起佩戴。这里专门表现项圈本身，不把它做成一套服装。',
    en: 'A neck ornament worn with Miao full dress. Silver wire forms several interlaced hoops, joined by a clasp at the back. Collars may be worn with chest pieces, chains and locks, while this model keeps the collar itself in view.',
  },
  tags: ['adornment', 'silver', 'neck', 'full dress', 'guizhou', 'yunnan'],
  dimensions: [0.30, 0.15, 0.30], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  innerCircumference: {
    type: 'range', default: 0.68, min: 0.58, max: 0.82, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '内周长', en: 'Inner circumference' },
    describe: { zh: '内圈周长；馆藏例约 68 厘米，实际佩戴因地区和层数而异。', en: 'Inner circumference; one museum example is about 68 cm, while wear varies by region and layers.' },
  },
  coils: {
    type: 'range', default: 3, min: 1, max: 5, step: 1, affects: 'geometry',
    label: { zh: '银线股数', en: 'Wire strands' },
    describe: { zh: '前半部交错的银线股数；更多股数会形成更密的圈。', en: 'Interlaced wire strands in the front half; more strands make a denser collar.' },
  },
  pendant: {
    type: 'choice', default: 'plain', options: ['plain', 'bell'], affects: 'geometry',
    optionLabels: { plain: { zh: '素面活扣', en: 'Plain clasp' }, bell: { zh: '带小铃', en: 'With small bell' } },
    label: { zh: '连接处', en: 'Clasp' },
    describe: { zh: '后方的活扣保持素面，或加一枚小铃，铃饰不是所有地区的固定形式。', en: 'Keep the rear clasp plain or add a small bell. Bells vary by region.' },
  },
  silverColor: {
    type: 'color', default: '#d7dde0', label: { zh: '银色', en: 'Silver' },
    describe: { zh: '银线和活扣的颜色。', en: 'Color of the wire and clasp.' },
  },
  shadowColor: {
    type: 'color', default: '#78848a', label: { zh: '暗部', en: 'Shaded silver' },
    describe: { zh: '交错银线内侧的较暗颜色。', en: 'A darker shade between the interlaced strands.' },
  },
  bellColor: {
    type: 'color', default: '#bf974e', label: { zh: '铃色', en: 'Bell' },
    describe: { zh: '小铃的暖色金属色。', en: 'Warm metal for the small bell.' },
  },
});

export type MiaoSilverCollarParams = ParamValues<typeof params>;

export const presets = {
  three: {},
  five: { coils: 5, innerCircumference: 0.74 },
  bell: { pendant: 'bell', silverColor: '#c4ccd0' },
} satisfies Record<string, Partial<MiaoSilverCollarParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  three: { zh: '三股', en: 'Three strands' },
  five: { zh: '五股', en: 'Five strands' },
  bell: { zh: '小铃', en: 'Bell clasp' },
};

export function createAsset(input: Partial<MiaoSilverCollarParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('silver', p.silverColor).zone('shadow', p.shadowColor).zone('bell', p.bellColor);
  const R = p.innerCircumference / (Math.PI * 2);
  const wire = Math.max(0.0045, R * 0.035);
  const hoops: BufferGeometry[] = [];
  for (let i = 0; i < p.coils; i++) {
    const offset = (i - (p.coils - 1) / 2) * wire * 1.45;
    const ringGeometry = ring(R - wire, R + wire, offset + 0.09, offset + 0.09 + wire * 2.1, 16);
    ringGeometry.rotateX(Math.PI / 2);
    ringGeometry.rotateZ(i % 2 ? 0.07 : -0.07);
    hoops.push(ringGeometry);
  }
  b.add('interlaced_hoops', combine(hoops), 'silver');
  const clasp = combine([
    ring(R * 0.03, R * 0.075, -wire * 2, wire * 2, 8),
    rod([-R * 0.04, 0, 0], [R * 0.04, 0, 0], wire * 0.75, 5),
  ]);
  clasp.rotateX(Math.PI / 2).translate(0, 0, -R);
  b.add('rear_clasp', clasp, 'shadow');
  if (p.pendant === 'bell') {
    b.add('bell', lathe([[0, -R * 0.34], [R * 0.09, -R * 0.27], [R * 0.12, -R * 0.18], [R * 0.065, -R * 0.09], [0, -R * 0.08]], 8), 'bell');
    b.add('bell_loop', ring(R * 0.02, R * 0.045, -R * 0.1, -R * 0.06, 8), 'bell');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
