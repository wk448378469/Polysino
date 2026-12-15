/** Gourd pipes of Lianghe. See culture.md for the shared traditions and approximations. */
import { AssetBuilder, combine, defineParams, lathe, resolveParams, ring, rod, type AssetMeta, type ParamValues } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hulusi', version: '0.1.0', category: 'instruments',
  ethnicGroups: ['dai', 'deang', 'achang'],
  name: { zh: '葫芦丝', en: 'Gourd flute' },
  summary: {
    zh: '在云南梁河，傣族、德昂族和阿昌族都有吹奏葫芦丝的传统。干葫芦做气斗，竹管带簧片的一端插进葫芦里。转到背面看，主管的第七个按音孔就藏在这里。两侧的副管不设按音孔。',
    en: 'Dai, De’ang and Achang musicians in Lianghe, Yunnan, share this reed instrument. A dried gourd holds the air that sets the reeds vibrating. Six finger holes face forward on the melody pipe. Turn it over to find the seventh. The side pipes have no finger holes.',
  },
  tags: ['music', 'bamboo', 'hulusi', 'lianghe', 'yunnan'],
  dimensions: [0.094, 0.40, 0.094], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  pipes: {
    type: 'choice', options: ['one', 'two', 'three'], default: 'three', affects: 'geometry',
    label: { zh: '竹管', en: 'Pipes' },
    optionLabels: {
      one: { zh: '仅主管', en: 'Melody pipe only' },
      two: { zh: '加长副管', en: 'With long drone' },
      three: { zh: '加长短副管', en: 'With both drones' },
    },
    describe: { zh: '保留中间的主管，改变两边的副管数量。', en: 'Add or remove drones beside the melody pipe.' },
  },
  gourdColor: {
    type: 'color', default: '#d78a35', label: { zh: '葫芦', en: 'Gourd' },
    describe: { zh: '干葫芦外壳的颜色。', en: 'The dried shell of the wind chamber.' },
  },
  bambooColor: {
    type: 'color', default: '#55322d', label: { zh: '竹色', en: 'Bamboo' },
    describe: { zh: '主管和副管的颜色。', en: 'Bamboo for the melody pipe and drones.' },
  },
  bindingColor: {
    type: 'color', default: '#bc4127', label: { zh: '缠线', en: 'Binding' },
    describe: { zh: '管端装饰线的颜色。', en: 'Color of the thread at the ends of the pipes.' },
  },
});
export const presets = {
  purple: {}, yellow: { bambooColor: '#dbab5d', bindingColor: '#23534e' },
  solo: { pipes: 'one', gourdColor: '#a35825' },
} as const;
export const presetLabels = {
  purple: { zh: '紫竹', en: 'Black bamboo' }, yellow: { zh: '黄竹', en: 'Yellow bamboo' }, solo: { zh: '单管', en: 'Single pipe' },
};

export function createAsset(input: Partial<ParamValues<typeof params>> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('gourdColor', p.gourdColor).zone('bambooColor', p.bambooColor)
    .zone('bindingColor', p.bindingColor).zone('trim', '#e9bd73').zone('shadow', '#211814');
  b.add('gourd', lathe([
    [0, .224], [.023, .226], [.037, .235], [.045, .249], [.047, .265],
    [.044, .281], [.035, .297], [.022, .31], [.018, .319], [.02, .329],
    [.024, .34], [.023, .35], [.017, .36], [.009, .366], [.008, .375], [0, .375],
  ], 16), 'gourdColor');
  b.add('mouthpiece', lathe([
    [.01, .37], [.009, .382], [.006, .396], [.007, .4], [.003, .4], [.003, .37],
  ], 10), 'bambooColor');
  b.add('collar', ring(.008, .0105, .37, .375, 10), 'trim');

  function pipe(name: string, x: number, y: number, r: number) {
    // Keep the open ends visible even when the camera is below the instrument.
    b.add(name, ring(r * .68, r, y, .244, 10).translate(x, 0, 0), 'bambooColor');
    b.add(name + '_thread', ring(r * .96, r + .0006, y + .006, y + .015, 10).translate(x, 0, 0), 'bindingColor');
    b.add(name + '_bands', combine([.003, .016].map(offset =>
      ring(r * .96, r + .0007, y + offset, y + offset + .002, 10).translate(x, 0, 0))), 'trim');
  }
  pipe('melody', 0, 0, .0105);
  if (p.pipes !== 'one') pipe('long_drone', -.021, .044, .008);
  if (p.pipes === 'three') pipe('short_drone', .021, .103, .007);
  // Recesses are indicated by dark discs, including the single thumb hole.
  for (const [i, y] of [.046, .07, .094, .128, .152, .176, .19].entries()) {
    const sign = i === 6 ? -1 : 1;
    b.add(i === 6 ? 'thumb_hole' : 'finger_hole_' + i, rod([0, y, .009 * sign], [0, y, .0106 * sign], .0038, 8), 'shadow');
  }
  return b.finish({ assetId: meta.id, params: p });
}
export default createAsset;
