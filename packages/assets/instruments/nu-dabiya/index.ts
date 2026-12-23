import {
  addLute, AssetBuilder, defineParams, plate, resolveParams,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'nu-dabiya', version: '0.2.0', category: 'instruments', ethnicGroups: ['nu'],
  name: { zh: '怒族达比亚', en: 'Nu fretless lute' },
  summary: {
    zh: '怒江峡谷里的怒族人说，光是定弦就有十二种，每种都能弹出一串曲子。达比亚音箱上窄下宽，琴头向后折，面板上钻着几个小圆孔。早年张三根弦，后来添到四根。舞者抱着它边弹边跳，曲子跟着脚步走。',
    en: 'The Nu of the Nujiang gorge know twelve ways to tune this lute, each with tunes of its own. Its box widens toward the base, the head bends back and small round holes pierce the board. Early ones had three strings and later ones four. Players dance as they strum.',
  },
  tags: ['云南', '福贡', '怒江', '怒族琵琶', '四弦', '达比亚舞', '十二种定弦', 'Yunnan', 'Fugong', 'Nujiang', 'lute', 'string', 'dance'],
  dimensions: [0.197, 0.697, 0.075], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', options: ['pear', 'oval', 'trapezoid'], default: 'pear', affects: 'geometry',
    label: { zh: '音箱', en: 'Body' },
    optionLabels: { pear: { zh: '平底梨形', en: 'Flat-based pear' }, oval: { zh: '椭圆形', en: 'Oval' }, trapezoid: { zh: '梯形', en: 'Trapezoid' } },
    describe: { zh: '有梨形、椭圆形和梯形等做法。椭圆形的琴配宽出琴杆一截的方琴头。', en: 'Pear, oval and trapezoid boxes are known. The oval one has a square head wider than its neck.' },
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
    describe: { zh: '四孔见于文献，十余孔见于照片里的琴。', en: 'Four in written accounts, a dozen or more on photographed lutes.' },
  },
  woodColor: { type: 'color', default: '#d3ab66', label: { zh: '木色', en: 'Wood' }, describe: { zh: '琴身、琴杆和琴头。', en: 'Body, neck and head.' } },
  faceColor: { type: 'color', default: '#a87a4e', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '松木、杉木或桐木面板。', en: 'Pine, fir or paulownia.' } },
});

export type NuDabiyaParams = ParamValues<typeof params>;
export const presets = {
  pear: {},
  oval: { body: 'oval', length: .62, woodColor: '#dcbc78', faceColor: '#e0c07c' },
  trapezoid: { body: 'trapezoid', holes: 'four', length: .65 },
  dark: { holes: 'four', woodColor: '#4f3222', faceColor: '#96683c' },
} satisfies Record<string, Partial<NuDabiyaParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  pear: { zh: '梨形琴', en: 'Pear' },
  oval: { zh: '椭圆琴', en: 'Oval' },
  trapezoid: { zh: '梯形琴', en: 'Trapezoid' },
  dark: { zh: '旧琴', en: 'Old lute' },
};

export function createAsset(input: Partial<NuDabiyaParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('face', p.faceColor)
    .zone('trim', '#e8d9a8').zone('string', '#d6d4cc').zone('peg', '#c99a55').zone('shadow', '#2c1f16');
  const H = .27, oval = p.body === 'oval';
  const half: Point2[] = p.body === 'pear'
    ? [[.058, 0], [.0635, .012], [.0675, .055], [.0655, .1], [.057, .16], [.042, .22], [.022, H]]
    : oval ? [[.05, 0], [.058, .04], [.0655, .085], [.0675, .125], [.064, .17], [.052, .215], [.034, .25], [.019, H]]
    : [[.055, 0], [.0675, .01], [.066, .03], [.043, .25], [.034, H]];
  const outline = [...half, ...[...half].reverse().map(([x, y]): Point2 => [-x, y])];
  const holes = p.holes === 'four' ? [[-.01, .15], [.01, .15], [-.01, .172], [.01, .172]]
    // A small triangle above a larger one on the oval lute, a diamond on the other.
    : (oval ? [[1, .204], [2, .192], [3, .18], [1, .158], [2, .146], [3, .134], [4, .122]] : [[1, .186], [2, .174], [3, .162], [2, .15], [3, .138], [2, .126], [1, .114]])
      .flatMap(([n, y]) => Array.from({ length: n! }, (_, i) => [(i - (n! - 1) / 2) * .013, y!]));
  const headLength = oval ? .15 : .13;
  addLute(b, {
    outline, depth: .055, shoulder: H, nut: p.length - headLength, neck: oval ? [.0185, .0155] : [.021, .016], neckDepth: .028,
    holes: holes.map(([x, y]): [number, number, number] => [x!, y!, p.holes === 'four' ? .0055 : .003]),
    // The slim head ends in a rounded lip. The square one steps out from the neck.
    head: oval ? [[-.022, 0], [.022, 0], [.022, .144], [.016, .15], [-.016, .15], [-.022, .144]]
      : [[-.016, 0], [.016, 0], [.0145, .112], [.0185, .12], [.0165, .127], [.007, .13], [-.007, .13], [-.0165, .127], [-.0185, .12], [-.0145, .112]],
    headDepth: .03, slot: oval ? [.0088, .112] : [.0078, .106], tilt: .22,
    bridge: .085, tail: .026, pegLength: .08,
    zones: { wood: 'wood', face: 'face', peg: 'peg', string: 'string', trim: 'trim' },
  });
  // Bare wood deep inside the box looks dark through the sound holes.
  b.add('cavity', plate(outline.map(([x, y]): Point2 => [x * .9, H / 2 + (y - H / 2) * .92]), -.0535, .002), 'shadow');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
