import {
  AssetBuilder, combine, defineParams, lathe, loft, pipeWithHoles, resolveParams, flip,
  type AssetMeta, type Localized, type ParamValues, type LoftSection,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'lahu-gourd-sheng', version: '0.1.0', category: 'instruments', ethnicGroups: ['lahu'],
  name: { zh: '拉祜族葫芦笙', en: 'Lahu gourd mouth organ' },
  summary: {
    zh: '拉祜族把葫芦看作祖先诞生的母体。云南澜沧的拉祜人在葫芦上插五根竹管，做成葫芦笙。尝新节和春节的夜晚，男子吹着笙围成圈起舞，女子牵手在外圈相伴，舞步的套路有一百多种。',
    en: 'The Lahu say their ancestors were born from a gourd. In Lancang, Yunnan, they set five bamboo pipes into one to make this mouth organ. At the new-rice festival and the Spring Festival, men play and dance in a circle while women join hands around them. The dance has more than a hundred set patterns.',
  },
  tags: ['云南', '澜沧', '芦笙舞', '葫芦', '竹管', '簧片', 'Yunnan', 'Lancang', 'gourd', 'free reed', 'wind'],
  dimensions: [0.245, 0.56, 0.1], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  height: {
    type: 'range', default: .56, min: .4, max: .9, step: .02, unit: 'm', affects: 'geometry',
    label: { zh: '全高', en: 'Height' },
    describe: { zh: '高音笙较小，低音笙较大。', en: 'High-pitched instruments are small, low-pitched ones large.' },
  },
  tassel: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '彩穗', en: 'Tassel' },
    describe: { zh: '系在葫芦细颈上的穗子。', en: 'A tassel tied to the slender neck of the gourd.' },
  },
  gourdColor: { type: 'color', default: '#b9772f', label: { zh: '葫芦', en: 'Gourd' }, describe: { zh: '笙斗的颜色。', en: 'Colour of the wind chamber.' } },
  bambooColor: { type: 'color', default: '#cfae62', label: { zh: '竹管', en: 'Bamboo' }, describe: { zh: '五根笙管的颜色。', en: 'Colour of the five pipes.' } },
  tasselColor: { type: 'color', default: '#c22f3a', label: { zh: '穗色', en: 'Tassel colour' }, describe: { zh: '穗子和缠线的颜色。', en: 'Colour of the tassel and bindings.' } },
});

export type GourdShengParams = ParamValues<typeof params>;
export const presets = {
  natural: {}, dark: { gourdColor: '#6d3b1f', bambooColor: '#a57a3c' }, bass: { height: .86, tassel: false },
} satisfies Record<string, Partial<GourdShengParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  natural: { zh: '本色', en: 'Natural' }, dark: { zh: '深色', en: 'Dark' }, bass: { zh: '低音笙', en: 'Low-pitched' },
};

export function createAsset(input: Partial<GourdShengParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('gourd', p.gourdColor).zone('bamboo', p.bambooColor).zone('tassel', p.tasselColor)
    .zone('wax', '#3a2a1c').zone('shadow', '#1c140e');
  // Millimetres. The bulb is the wind chamber, the curved neck the mouthpiece.
  const path = [[-59, 64, 5], [-53, 62, 25], [-34, 59, 42], [-6, 58, 50], [22, 60, 45], [44, 66, 30], [64, 76, 17], [92, 92, 11.5], [126, 107, 10], [160, 115, 9.5], [184, 117, 11]];
  const sections = path.map(([x, y, r]): LoftSection => ({ at: [x!, y!, 0], rx: r!, ry: r! }));
  const neck = sections.slice(-5).map(s => ({ ...s, rx: s.rx - 4, ry: s.ry - 4 }));
  const open = { sides: 10, side: [0, 0, 1] as [number, number, number], capEnd: false };
  b.add('gourd', loft(sections, open), 'gourd');
  b.add('mouth_hole', flip(loft(neck, { ...open, capStart: false })), 'shadow');
  b.add('mouth_rim', lathe([[11, 0], [7, 0]], 10).rotateZ(Math.atan2(2, 24) - Math.PI / 2).translate(184, 117, 0), 'gourd');
  const tops = [560, 395, 470, 330, 270];
  const pipes = [], holes = [], binds = [];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + .3, x = -4 + 19 * Math.sin(a), z = 19 * Math.cos(a), top = tops[i]!;
    const at = (y: number, r: number) => ({ at: [x, y, z] as [number, number, number], rx: r, ry: r });
    const node = 150 + (top - 150) * .52;
    const pierced = pipeWithHoles([at(0, 9), at(130, 8.8), at(138, 8.8), at(node - 5, 8.4), at(node, 9.6), at(node + 5, 8.4), at(top, 8)],
      2.2, [1], { sides: 7, side: [Math.sin(a), 0, Math.cos(a)] });
    pipes.push(pierced.tube);
    holes.push(pierced.holes);
    binds.push(lathe([[8, 104], [13, 106], [10, 113], [8, 115]], 8).translate(x, 0, z));
  }
  b.add('bamboo_pipes', combine(pipes), 'bamboo');
  b.add('finger_holes', combine(holes), 'shadow');
  b.add('wax_seals', combine(binds), 'wax');
  b.add('lower_seal', lathe([[0, 4.5], [30, 7], [33, 12], [26, 17]], 12).translate(-4, 0, 0), 'wax');
  b.add('pipe_binding', lathe([[27.5, 196], [30, 198], [30, 208], [27.5, 210], [27.5, 196]], 10).translate(-4, 0, 0), 'tassel');
  if (p.tassel) {
    b.add('neck_cord', lathe([[11, -5], [14, -3], [14, 3], [11, 5]], 10).rotateZ(-Math.PI / 2 + .42).translate(100, 96, 0), 'tassel');
    b.add('tassel', loft([[101, 86, 2], [102, 66, 2], [102, 62, 6], [102, 55, 4], [103, 12, 10]].map(([x, y, r]) => ({ at: [x!, y!, 0], rx: r!, ry: r! })), { sides: 7 }), 'tassel', { shade: .92 });
  }
  b.scale(p.height / 560);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
