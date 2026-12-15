/** Long elephant-foot drum, with a flared open foot, narrow waist and laced head. */
import { AssetBuilder, combine, defineParams, lathe, resolveParams, ring, rod, type AssetMeta, type ParamValues } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'dai-elephant-drum', version: '0.1.0', category: 'instruments', ethnicGroups: ['dai'],
  name: { zh: '长象脚鼓', en: 'Long elephant-foot drum' },
  summary: {
    zh: '傣族工匠把一整段树干掏空，留下细长的鼓腰，一端蒙皮，另一端向外张开。长象脚鼓常为舞蹈伴奏。舞者肩挎长鼓，膝盖随鼓点一起一伏，脚下模仿大象缓步行走。',
    en: 'Dai makers hollow out a single log, leaving a slim waist between the skin head and a flared, open foot. Dancers carry the long drum from the shoulder. Their knees rise and fall to the beat as they imitate an elephant’s measured steps.',
  },
  tags: ['music', 'drum', 'dance', 'yunnan'], dimensions: [.4, 1.8, .4], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range', min: 1.6, max: 2, step: .05, default: 1.8, unit: 'm', affects: 'geometry',
    label: { zh: '鼓长', en: 'Drum length' },
    describe: { zh: '改变鼓腰的长度，鼓头和鼓尾保持原大。', en: 'Lengthen the waist while keeping the head and foot the same size.' },
  },
  lacquerColor: {
    type: 'color', default: '#962f20', label: { zh: '鼓身', en: 'Body' },
    describe: { zh: '鼓腔和喇叭形鼓尾的漆色。', en: 'The lacquer on the shell and flared foot.' },
  },
  waistColor: {
    type: 'color', default: '#392626', label: { zh: '鼓腰', en: 'Waist' },
    describe: { zh: '中段长筒的漆色。', en: 'The long central section.' },
  },
  bandColor: {
    type: 'color', default: '#edaf3e', label: { zh: '彩环', en: 'Bands' },
    describe: { zh: '鼓腰与鼓脚上的环形彩绘。', en: 'Painted rings around the waist and foot.' },
  },
});
export const presets = {
  red: {}, black: { lacquerColor: '#302728', waistColor: '#a63222' },
  timber: { lacquerColor: '#a46031', waistColor: '#723b23', bandColor: '#e6c38a' },
};
export const presetLabels = {
  red: { zh: '朱漆', en: 'Red lacquer' }, black: { zh: '黑漆', en: 'Black lacquer' }, timber: { zh: '木色', en: 'Wood' },
};

export function createAsset(input: Partial<ParamValues<typeof params>> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('lacquerColor', p.lacquerColor).zone('waistColor', p.waistColor)
    .zone('bandColor', p.bandColor).zone('rawhide', '#bc8956').zone('skin', '#ebcc96');
  const h = p.length;
  const y = h - .6;
  b.add('foot', lathe([
    [.17, 0], [.2, 0], [.2, .05], [.158, .094], [.09, .20], [.058, .29], [.058, .34],
    [.038, .34], [.038, .27], [.073, .18], [.17, .03], [.17, 0],
  ], 12), 'lacquerColor');
  b.add('waist', ring(.038, .051, .34, y, 12), 'waistColor');
  b.add('shell', lathe([
    [.038, y], [.069, y], [.069, y + .045], [.132, h - .21], [.158, h - .088],
    [.165, h - .015], [.14, h - .015], [.11, h - .2], [.038, y + .034], [.038, y],
  ], 12), 'lacquerColor');
  b.add('paint', combine([
    ring(.194, .201, .011, .034, 12),
    ring(.05, .063, .295, .34, 12), ring(.05, .056, .361, .376, 12),
    ring(.05, .055, y - .09, y - .075, 12), ring(.05, .061, y - .05, y, 12),
  ]), 'bandColor');
  b.add('drumhead', lathe([[0, h - .02], [.17, h - .02], [.17, h - .007], [.164, h], [0, h]], 12), 'skin');
  b.add('tension_rings', combine([
    ring(.15, .174, h - .038, h - .018, 12), ring(.065, .08, y + .036, y + .057, 12),
  ]), 'rawhide');
  const cords = [];
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    for (const direction of [-1, 1]) {
      const top = angle + direction * Math.PI / 12;
      cords.push(rod([.078 * Math.sin(angle), y + .046, .078 * Math.cos(angle)],
        [.171 * Math.sin(top), h - .028, .171 * Math.cos(top)], .004, 4));
    }
  }
  b.add('lacing', combine(cords), 'rawhide');
  return b.finish({ assetId: meta.id, params: p });
}
export default createAsset;
