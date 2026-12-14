/**
 * Sülde (苏力德), the Mongolian spirit banner: a metal spearhead over a disc
 * hung with horsehair, on a tall pole.
 * Cultural notes and sources: ./culture.md
 *
 * SACRED: do not design it as a destructible or comic prop, a weapon to pick
 * up, or an enemy trophy. Meters, Y up, origin at bottom-center, faces +Z.
 */
import {
  AssetBuilder,
  box,
  defineParams,
  extrudeFront,
  jitter,
  lathe,
  resolveParams,
  ring,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'sulde',
  version: '0.1.0',
  category: 'ritual',
  ethnicGroups: ['mongol'],
  name: { zh: '苏力德', en: 'Sülde (spirit banner)' },
  nativeName: 'ᠰᠦᠯᠳᠡ',
  summary: {
    zh: '蒙古族的神圣旗徽：长杆顶端是金属矛头，下面是挂满马鬃缨子的圆盘。黑苏力德象征战争与守护，白苏力德象征和平。',
    en: 'Sacred Mongolian standard: a metal spearhead over a disc hung with horsehair on a tall pole. The black sülde stands for war and protection, the white one for peace.',
  },
  tags: ['ritual', 'sacred', 'banner', 'standard', 'horsehair'],
  dimensions: [1.8, 3.4, 1.8],
  triangleBudget: 2000,
  sacred: true,
  etiquette: {
    zh: '神圣之物：不可作为可拾取的武器、战利品或可破坏的道具；祭祀时人们向它敬献哈达和奶食。',
    en: 'Sacred: never a weapon to pick up, a trophy or a breakable prop; at ceremonies people offer it ceremonial scarves and dairy foods.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  height: {
    type: 'range',
    default: 3.2,
    min: 2.4,
    max: 4.5,
    step: 0.1,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '高度', en: 'Height' },
    describe: { zh: '从地面到矛尖的总高度。', en: 'Total height from the ground to the spear tip.' },
  },
  tip: {
    type: 'choice',
    default: 'trident',
    options: ['trident', 'single'],
    optionLabels: {
      trident: { zh: '三叉', en: 'Trident' },
      single: { zh: '单矛', en: 'Single blade' },
    },
    affects: 'geometry',
    label: { zh: '矛头', en: 'Spearhead' },
    describe: { zh: '三叉形或单刃矛头。', en: 'Three-pronged or single-bladed spearhead.' },
  },
  base: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '石座', en: 'Stone base' },
    describe: { zh: '立在两级八角石台上。', en: 'Stands on a two-step octagonal stone platform.' },
  },
  khadag: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '哈达', en: 'Silk scarf' },
    describe: { zh: '杆上系一条哈达。', en: 'A ceremonial silk scarf tied to the pole.' },
  },
  tasselColor: {
    type: 'color',
    default: '#1c1918',
    label: { zh: '缨子颜色', en: 'Horsehair' },
    describe: {
      zh: '马鬃缨子的颜色：黑苏力德用黑马鬃，白苏力德用白马鬃。',
      en: 'Horsehair color: black hair for the black sülde, white for the white sülde.',
    },
  },
  metalColor: {
    type: 'color',
    default: '#c3c7cd',
    label: { zh: '金属颜色', en: 'Metal' },
    describe: { zh: '矛头和圆盘的颜色。', en: 'Color of the spearhead and disc.' },
  },
  poleColor: {
    type: 'color',
    default: '#4a3626',
    label: { zh: '旗杆颜色', en: 'Pole' },
    describe: { zh: '木杆的颜色。', en: 'Color of the wooden pole.' },
  },
  stoneColor: {
    type: 'color',
    default: '#9c968b',
    label: { zh: '石座颜色', en: 'Base' },
    describe: { zh: '石台的颜色。', en: 'Color of the stone platform.' },
  },
  khadagColor: {
    type: 'color',
    default: '#3d7fd1',
    label: { zh: '哈达颜色', en: 'Scarf color' },
    describe: { zh: '哈达的颜色，常用蓝色。', en: 'Scarf color, usually blue.' },
  },
});

export type SuldeParams = ParamValues<typeof params>;

export const presets = {
  black: {},
  white: { tasselColor: '#f1eee6', poleColor: '#d9d2c4', khadagColor: '#f4f2ea' },
} satisfies Record<string, Partial<SuldeParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  black: { zh: '黑苏力德', en: 'Black sülde' },
  white: { zh: '白苏力德', en: 'White sülde' },
};

const BLADE: Point2[] = [[0, 0.46], [0.05, 0.22], [0.032, 0.06], [0.016, 0], [-0.016, 0], [-0.032, 0.06], [-0.05, 0.22]];
const PRONG: Point2[] = [[0.02, 0.02], [0.15, 0.07], [0.2, 0.3], [0.165, 0.27], [0.13, 0.12], [0.02, 0.075]];

export function createAsset(input: Partial<SuldeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('tassel', p.tasselColor)
    .zone('metal', p.metalColor)
    .zone('pole', p.poleColor)
    .zone('stone', p.stoneColor)
    .zone('khadag', p.khadagColor);

  const baseH = p.base ? 0.5 : 0;
  if (p.base) {
    b.add('base', lathe([[0.9, 0], [0.9, 0.25], [0.6, 0.25], [0.6, 0.5], [0.001, 0.5]], 8, Math.PI / 8), 'stone');
  }

  const H = p.height;
  const tipLen = p.tip === 'trident' ? 0.46 : 0.6;
  const tipY = H - tipLen;
  const discY = tipY - 0.12;
  b.add('pole', rod([0, baseH, 0], [0, discY, 0], 0.035, 6, 0.03), 'pole');

  // Disc and horsehair skirt
  b.add('disc', lathe([[0.001, discY - 0.02], [0.2, discY - 0.02], [0.2, discY + 0.02], [0.001, discY + 0.03]], 12), 'metal');
  const skirt = lathe(
    [
      [0.3, discY - 0.62],
      [0.2, discY - 0.02],
      [0.19, discY - 0.02],
      [0.28, discY - 0.6],
      [0.3, discY - 0.62],
    ],
    16,
  );
  b.add('horsehair', jitter(skirt, [0.02, 0.05, 0.02], 5), 'tassel');

  // Neck knob and spearhead
  b.add('knob', lathe([[0.001, discY + 0.03], [0.05, discY + 0.05], [0.04, tipY - 0.01], [0.001, tipY]], 8), 'metal');
  if (p.tip === 'trident') {
    const blade = extrudeFront(BLADE, 0.02);
    blade.translate(0, tipY, 0);
    b.add('blade', blade, 'metal');
    for (const side of [-1, 1] as const) {
      const prong = extrudeFront(PRONG.map(([x, y]) => [side * x, y] as Point2), 0.018);
      prong.translate(0, tipY, 0);
      b.add(side < 0 ? 'prong_l' : 'prong_r', prong, 'metal');
    }
    b.add('guard', box([0.1, 0.03, 0.04], [0, tipY + 0.02, 0]), 'metal', { shade: 0.85 });
  } else {
    const blade = extrudeFront(BLADE.map(([x, y]) => [x * 1.3, y * 1.3] as Point2), 0.022);
    blade.translate(0, tipY, 0);
    b.add('blade', blade, 'metal');
  }

  if (p.khadag) {
    const ky = discY - 0.85;
    b.add('khadag_knot', ring(0.034, 0.05, ky - 0.04, ky + 0.04, 6), 'khadag');
    const tail = box([0.1, 0.7, 0.006], [0, -0.35, 0]);
    tail.rotateZ(0.12);
    tail.translate(0.05, ky, 0.03);
    b.add('khadag_tail', tail, 'khadag');
  }

  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
