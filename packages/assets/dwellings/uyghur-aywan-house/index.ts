/**
 * Uyghur aywan courtyard house (维吾尔族阿依旺赛来民居): an earthen-walled
 * courtyard with an open aywan veranda, a raised supa platform, timber columns,
 * and an optional grape trellis for shade. Cultural notes and sources:
 * ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The entrance and aywan face +Z.
 */
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-aywan-house',
  version: '0.1.0',
  category: 'dwellings',
  ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族阿依旺赛来民居', en: 'Uyghur aywan courtyard house' },
  summary: {
    zh: '南疆传统院落民居以土墙围合院子，面向院内设有带廊架的阿依旺，院中可见供坐卧、待客和纳凉的高台。葡萄架、木柱和深檐帮助适应干旱炎热的气候。',
    en: 'A southern Xinjiang courtyard dwelling encloses an open yard with earthen walls. An aywan veranda faces inward, with a raised supa for sitting and hospitality. Grape trellises, timber posts, and deep shade respond to the hot, dry climate.',
  },
  tags: ['dwelling', 'courtyard', 'aywan', 'supa', 'grape trellis', 'earthen', 'xinjiang'],
  dimensions: [4.8, 3.25, 4.5],
  triangleBudget: 2800,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  courtyard: {
    type: 'range',
    default: 2.45,
    min: 2.1,
    max: 2.9,
    step: 0.1,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '院落深度', en: 'Courtyard depth' },
    describe: {
      zh: '围墙之间的内院深度。不同地块和家庭规模会改变院落比例。',
      en: 'Depth of the inner court. The proportion changes with plot size and household needs.',
    },
  },
  aywan: {
    type: 'choice',
    default: 'veranda',
    options: ['veranda', 'deep'],
    optionLabels: { veranda: { zh: '浅廊', en: 'Veranda' }, deep: { zh: '深廊', en: 'Deep aywan' } },
    affects: 'geometry',
    label: { zh: '阿依旺廊深', en: 'Aywan depth' },
    describe: {
      zh: '面向院子的开敞廊架，深廊可以提供更多遮阴和起居空间。',
      en: 'The open veranda facing the court. A deeper aywan provides more shade and living space.',
    },
  },
  supa: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '高台', en: 'Supa platform' },
    describe: {
      zh: '院中或阿依旺下的抬高土台，用于坐卧、待客和夏季纳凉。',
      en: 'A raised earthen platform for sitting, hospitality, and cooling off in summer.',
    },
  },
  grapeTrellis: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '葡萄架', en: 'Grape trellis' },
    describe: {
      zh: '院落上方的木格架，提供季节性遮阴。这里不模拟葡萄果实，只保留架面结构。',
      en: 'A timber lattice above the court for seasonal shade. The model keeps the structure without simulating bunches of grapes.',
    },
  },
  wallColor: {
    type: 'color',
    default: '#b98657',
    label: { zh: '土墙', en: 'Earthen walls' },
    describe: { zh: '土坯或夯土墙的暖色。', en: 'Warm earthen walls.' },
  },
  woodColor: {
    type: 'color',
    default: '#69452f',
    label: { zh: '木构', en: 'Timber' },
    describe: { zh: '阿依旺立柱、梁和葡萄架。', en: 'Aywan columns, beams, and trellis.' },
  },
  supaColor: {
    type: 'color',
    default: '#c99a61',
    label: { zh: '高台', en: 'Supa' },
    describe: { zh: '院中抬高土台和边缘垫面的颜色。', en: 'Colour of the raised earthen platform and its edge.' },
  },
  shadeColor: {
    type: 'color',
    default: '#4b755c',
    label: { zh: '遮阴网格', en: 'Shade lattice' },
    describe: { zh: '葡萄架和廊顶的深色木格。', en: 'Dark timber lattice above the court and veranda.' },
  },
});

export type UyghurAywanHouseParams = ParamValues<typeof params>;

export const presets = {
  courtyard: {},
  deepShade: { aywan: 'deep', grapeTrellis: true },
  openCourt: { aywan: 'veranda', grapeTrellis: false, supa: false },
  summer: { aywan: 'deep', grapeTrellis: true, wallColor: '#c7925b', supaColor: '#d7ae6d' },
} satisfies Record<string, Partial<UyghurAywanHouseParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  courtyard: { zh: '标准院落', en: 'Courtyard' },
  deepShade: { zh: '深廊遮阴', en: 'Deep shade' },
  openCourt: { zh: '开敞院落', en: 'Open court' },
  summer: { zh: '夏季纳凉', en: 'Summer shade' },
};

export function createAsset(input: Partial<UyghurAywanHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wall', p.wallColor)
    .zone('wood', p.woodColor)
    .zone('supa', p.supaColor)
    .zone('shade', p.shadeColor)
    .zone('dark', '#43352d');

  const outerW = 4.4;
  const outerD = 3.7;
  const wallH = 2.65;
  const wallT = 0.18;
  const courtW = outerW - wallT * 2;
  const courtD = p.courtyard;
  const backD = outerD - courtD - wallT * 2;
  const wallParts = [
    box([outerW, wallH, wallT], [0, wallH / 2, -outerD / 2 + wallT / 2]),
    box([wallT, wallH, outerD], [-outerW / 2 + wallT / 2, wallH / 2, 0]),
    box([wallT, wallH, outerD], [outerW / 2 - wallT / 2, wallH / 2, 0]),
    box([outerW, wallH, backD], [0, wallH / 2, outerD / 2 - backD / 2 - wallT / 2]),
  ];
  b.add('courtyard_walls', combine(wallParts), 'wall');

  // The +Z side stays open. A low gateway and lintel establish the entrance
  // without closing the courtyard into a generic solid house.
  b.add('entrance_piers', combine([
    box([0.24, 2.1, 0.24], [-1.45, 1.05, outerD / 2 - 0.12]),
    box([0.24, 2.1, 0.24], [1.45, 1.05, outerD / 2 - 0.12]),
    box([3.14, 0.22, 0.24], [0, 2.12, outerD / 2 - 0.12]),
  ]), 'wood');

  const aywanDepth = p.aywan === 'deep' ? 0.72 : 0.48;
  const aywanZ = outerD / 2 - wallT - aywanDepth / 2;
  const columns: ReturnType<typeof rod>[] = [];
  for (const x of [-1.7, -0.85, 0, 0.85, 1.7]) {
    columns.push(rod([x, 0, outerD / 2 - wallT - aywanDepth], [x, wallH, outerD / 2 - wallT - aywanDepth], 0.065, 6));
  }
  b.add('aywan_columns', combine(columns), 'wood');
  b.add('aywan_beam', rod([-1.88, wallH, outerD / 2 - wallT - aywanDepth], [1.88, wallH, outerD / 2 - wallT - aywanDepth], 0.085, 6), 'wood');
  const rafters: ReturnType<typeof rod>[] = [];
  for (let i = 0; i < 9; i++) {
    const x = -1.8 + i * 0.45;
    rafters.push(rod([x, wallH + 0.02, outerD / 2 - wallT], [x, wallH + 0.02, outerD / 2 - wallT - aywanDepth], 0.035, 5));
  }
  b.add('aywan_rafters', combine(rafters), 'shade');

  if (p.supa) {
    b.add('supa_platform', box([courtW - 0.3, 0.22, Math.min(courtD * 0.68, 1.48)], [0, 0.11, outerD / 2 - wallT - Math.min(courtD * 0.68, 1.48) / 2 - 0.12]), 'supa');
    b.add('supa_edge', box([courtW - 0.2, 0.08, 0.08], [0, 0.27, outerD / 2 - wallT - Math.min(courtD * 0.68, 1.48) - 0.08]), 'wood');
  }

  if (p.grapeTrellis) {
    const trellis: ReturnType<typeof rod>[] = [];
    const z = 0.12;
    for (const x of [-1.55, 0, 1.55]) trellis.push(rod([x, 0, z], [x, 2.55, z], 0.045, 5));
    trellis.push(rod([-1.72, 2.55, z], [1.72, 2.55, z], 0.055, 5));
    for (const x of [-1.55, -0.78, 0, 0.78, 1.55]) trellis.push(rod([x, 2.55, -courtD * 0.42], [x, 2.55, courtD * 0.42], 0.022, 4));
    for (let i = 0; i < 5; i++) {
      const zz = -courtD * 0.42 + i * (courtD * 0.21);
      trellis.push(rod([-1.55, 2.55, zz], [1.55, 2.55, zz], 0.022, 4));
    }
    b.add('grape_trellis', combine(trellis), 'shade');
  }

  // A shallow roof cap keeps the wall mass readable while leaving the court
  // and its shade devices visible from the default camera.
  b.add('roof_cap', box([outerW + 0.12, 0.16, outerD + 0.12], [0, wallH + 0.08, 0]), 'wall', { shade: 0.88 });
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
