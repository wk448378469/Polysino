import {
  addLute, AssetBuilder, defineParams, resolveParams,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'nu-dabiya', version: '0.1.0', category: 'instruments', ethnicGroups: ['nu'],
  name: { zh: '怒族达比亚', en: 'Nu fretless lute' },
  summary: {
    zh: '怒江峡谷里的怒族人说，光是定弦就有十二种，每种都能弹出一串曲子。达比亚音箱上窄下宽，琴头向后折，面板上钻着几个小圆孔。早年张三根弦，后来添到四根。舞者抱着它边弹边跳，曲子跟着脚步走。',
    en: 'The Nu of the Nujiang gorge know twelve ways to tune this lute, each with tunes of its own. Its box widens toward the base, the head bends back and small round holes pierce the board. Early ones had three strings and later ones four. Players dance as they strum.',
  },
  tags: ['云南', '福贡', '怒江', '怒族琵琶', '四弦', '达比亚舞', '十二种定弦', 'Yunnan', 'Fugong', 'Nujiang', 'lute', 'string', 'dance'],
  dimensions: [0.174, 0.694, 0.079], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', options: ['pear', 'trapezoid'], default: 'pear', affects: 'geometry',
    label: { zh: '音箱', en: 'Body' },
    optionLabels: { pear: { zh: '梨形', en: 'Pear' }, trapezoid: { zh: '梯形', en: 'Trapezoid' } },
    describe: { zh: '有梨形和梯形等做法。', en: 'Both pear-shaped and trapezoid boxes are known.' },
  },
  length: {
    type: 'range', default: 0.7, min: 0.62, max: 0.75, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '全长', en: 'Length' },
    describe: { zh: '资料记 65 或 70 厘米左右。', en: 'Sources give about 65 or 70 cm.' },
  },
  holes: {
    type: 'choice', options: ['many', 'four'], default: 'many', affects: 'geometry',
    label: { zh: '音孔', en: 'Sound holes' },
    optionLabels: { many: { zh: '多孔', en: 'Many' }, four: { zh: '四孔', en: 'Four' } },
    describe: { zh: '四孔见于文献，十余孔见于展出的琴。', en: 'Four in written accounts, a dozen or so on an exhibited lute.' },
  },
  woodColor: { type: 'color', default: '#9a6a3c', label: { zh: '木色', en: 'Wood' }, describe: { zh: '琴身、琴杆和琴头。', en: 'Body, neck and head.' } },
  faceColor: { type: 'color', default: '#d2a566', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '松木、杉木或桐木面板。', en: 'Pine, fir or paulownia.' } },
});

export type NuDabiyaParams = ParamValues<typeof params>;
export const presets = {
  pear: {},
  trapezoid: { body: 'trapezoid', holes: 'four', length: .65 },
  dark: { holes: 'four', woodColor: '#4f3222', faceColor: '#96683c' },
} satisfies Record<string, Partial<NuDabiyaParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  pear: { zh: '梨形琴', en: 'Pear' },
  trapezoid: { zh: '梯形琴', en: 'Trapezoid' },
  dark: { zh: '旧琴', en: 'Old lute' },
};

export function createAsset(input: Partial<NuDabiyaParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('face', p.faceColor)
    .zone('trim', '#e8d9a8').zone('string', '#d6d4cc').zone('peg', '#c99a55');
  const H = .27;
  const half: Point2[] = p.body === 'pear'
    ? [[.03, 0], [.056, .012], [.0675, .05], [.066, .09], [.054, .15], [.038, .21], [.021, H]]
    : [[.055, 0], [.0675, .01], [.066, .03], [.043, .25], [.034, H]];
  const outline = [...half, ...[...half].reverse().map(([x, y]): Point2 => [-x, y])];
  const holes = p.holes === 'four' ? [[-.01, .15], [.01, .15], [-.01, .172], [.01, .172]]
    : [[0, .19], [-.01, .177], [.01, .177], [-.018, .162], [0, .162], [.018, .162], [-.01, .147], [.01, .147], [-.02, .132], [0, .132], [.02, .132]];
  addLute(b, {
    outline, depth: .055, shoulder: H, nut: p.length - .13, neck: [.02, .016], neckDepth: .028,
    holes: holes.map(([x, y]): [number, number, number] => [x!, y!, p.holes === 'four' ? .0055 : .0034]),
    head: [[-.016, 0], [.016, 0], [.0145, .115], [.017, .13], [-.017, .13], [-.0145, .115]], headDepth: .03, slot: [.0078, .1], tilt: .3,
    bridge: .085, tail: .026, pegLength: .07,
    zones: { wood: 'wood', face: 'face', peg: 'peg', string: 'string', trim: 'trim' },
  });
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
