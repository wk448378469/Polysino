import {
  addLute, AssetBuilder, defineParams, extrudeFront, luteStrap, resolveParams,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'blang-ding', version: '0.2.0', category: 'instruments', ethnicGroups: ['blang'],
  name: { zh: '布朗玎', en: 'Blang four-string lute' },
  summary: {
    zh: '云南勐海的布朗族小伙子串门对歌时，肩上常挂着一把玎。琴身多用整块木料挖成，盖上薄板，四根弦分两组定音。布朗族弹唱里，男子边弹边唱，女子接着应答。布朗语称它“得玎”。',
    en: 'In Menghai, Yunnan, young Blang men carry this lute on the shoulder when they go courting with songs. The body is hollowed from one block and closed with a thin board. Its four strings are tuned in two pairs. A man sings as he plays and a woman answers in verse.',
  },
  tags: ['云南', '勐海', '西定', '布朗山', '布朗族弹唱', '四弦', '情歌', 'Yunnan', 'Menghai', 'lute', 'string', 'plucked'],
  dimensions: [0.298, 0.92, 0.111], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', options: ['round', 'peach', 'melon'], default: 'round', affects: 'geometry',
    label: { zh: '琴箱', en: 'Body' },
    optionLabels: { round: { zh: '圆形', en: 'Round' }, peach: { zh: '桃形', en: 'Peach' }, melon: { zh: '束腰形', en: 'Waisted' } },
    describe: { zh: '各寨做法不同，有圆的、桃形的，也有中腰收进的。', en: 'Shapes differ from village to village.' },
  },
  length: {
    type: 'range', default: 0.92, min: 0.7, max: 0.92, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '全长', en: 'Length' },
    describe: { zh: '常见 70 至 92 厘米。', en: 'Usually 70 to 92 cm.' },
  },
  strap: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '背带', en: 'Strap' }, describe: { zh: '绸布背带，弹唱时挂在肩上。', en: 'A cloth strap for playing on the move.' } },
  woodColor: { type: 'color', default: '#8a4a2a', label: { zh: '木色', en: 'Wood' }, describe: { zh: '琴身、琴杆和琴头。', en: 'Body, neck and head.' } },
  faceColor: { type: 'color', default: '#c08a55', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '薄木面板。', en: 'The thin wooden soundboard.' } },
  strapColor: { type: 'color', default: '#2f7a4d', label: { zh: '背带色', en: 'Strap colour' }, describe: { zh: '背带的颜色。', en: 'Colour of the strap.' } },
});

export type BlangDingParams = ParamValues<typeof params>;
export const presets = {
  xiding: {},
  peach: { body: 'peach', length: .82, woodColor: '#6b3a22' },
  waisted: { body: 'melon', length: .86, woodColor: '#7a2f22', faceColor: '#a5512f', strapColor: '#b8463a' },
} satisfies Record<string, Partial<BlangDingParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  xiding: { zh: '西定圆箱', en: 'Xiding round' },
  peach: { zh: '桃形琴', en: 'Peach' },
  waisted: { zh: '束腰琴', en: 'Waisted' },
};

export function createAsset(input: Partial<BlangDingParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('face', p.faceColor).zone('strap', p.strapColor)
    .zone('trim', '#e2d3b0').zone('string', '#d6d4cc').zone('peg', '#4a2a1a');
  const L = p.length, r = .115, bh = p.body === 'round' ? .23 : .27;
  // Two lobes of nearly equal width with a waist between them.
  const half: Point2[] = [[.058, .003], [.096, .028], [.108, .068], [.102, .106], [.083, .132], [.093, .158], [.098, .2], [.087, .242], [.054, .267]];
  const outline = p.body === 'melon' ? [[0, 0] as Point2, ...half, [0, .27] as Point2, ...half.map(([x, y]): Point2 => [-x, y]).reverse()] : Array.from({ length: 20 }, (_, i): Point2 => {
    const a = i / 20 * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), t = (s + 1) / 2;
    const w = p.body === 'round' ? r : .122 * (1 - .42 * t * t);
    return [c * w, bh * t];
  });
  const nut = L - .19, y = bh * (p.body === 'melon' ? .5 : .62);
  addLute(b, {
    outline, depth: .062, shoulder: bh, nut, neck: [.021, .017], neckDepth: .03, roundNeck: true,
    holes: [[0, y, .0055], ...[0, 1, 2, 3, 4].map((i): [number, number, number] => [.017 * Math.sin(i * 1.2566), y + .017 * Math.cos(i * 1.2566), .0045])],
    head: [[-.017, 0], [.017, 0], [.019, .12], [.027, .19], [-.027, .19], [-.019, .12]], headDepth: .034, slot: [.0085, .118],
    bridge: bh * .3, tail: bh * .1, frets: [.3, .48, .62, .75].map(t => nut - (nut - bh) * (1 - t) - .02), pegLength: .055,
    zones: { wood: 'wood', face: 'face', peg: 'peg', string: 'string', trim: 'trim' },
  });
  // A carved lozenge on the flat face of the head.
  b.add('head_carving', extrudeFront([[0, nut + .13], [.012, nut + .152], [0, nut + .176], [-.012, nut + .152]], .003).translate(0, 0, .0065), 'trim', { shade: .82 });
  if (p.strap) b.add('strap', luteStrap(nut + .06, .02, .062, .17), 'strap');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
