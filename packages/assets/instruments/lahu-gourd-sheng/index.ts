import {
  AssetBuilder, combine, defineParams, lathe, loft, pipeWithHoles, resolveParams, flip,
  type AssetMeta, type Localized, type ParamValues, type LoftSection,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'lahu-gourd-sheng', version: '0.2.0', category: 'instruments', ethnicGroups: ['lahu'],
  name: { zh: '拉祜族葫芦笙', en: 'Lahu gourd mouth organ' },
  summary: {
    zh: '拉祜族把葫芦看作祖先诞生的母体。云南澜沧的拉祜人在葫芦上插五根竹管，做成葫芦笙。尝新节和春节的夜晚，男子吹着笙围成圈起舞，女子牵手在外圈相伴，舞步的套路有一百多种。',
    en: 'The Lahu say their ancestors were born from a gourd. In Lancang, Yunnan, they set five bamboo pipes into one to make this mouth organ. At the new-rice festival and the Spring Festival, men play and dance in a circle while women join hands around them. The dance has more than a hundred set patterns.',
  },
  tags: ['云南', '澜沧', '芦笙舞', '葫芦', '竹管', '簧片', 'Yunnan', 'Lancang', 'gourd', 'free reed', 'wind'],
  dimensions: [0.214, 0.43, 0.074], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  height: {
    type: 'range', default: .43, min: .3, max: .92, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '全高', en: 'Height' },
    describe: { zh: '高音笙较小，低音笙较大，澜沧的低音笙最长一管有 90 厘米。', en: 'High-pitched instruments are small and low-pitched ones large. The longest pipe of a Lancang bass reaches 90 cm.' },
  },
  tassel: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '彩穗', en: 'Tassel' },
    describe: { zh: '系在葫芦细颈上的穗子。', en: 'A tassel tied to the slender neck of the gourd.' },
  },
  gourdColor: { type: 'color', default: '#d98a24', label: { zh: '葫芦', en: 'Gourd' }, describe: { zh: '笙斗的颜色。', en: 'Colour of the wind chamber.' } },
  bambooColor: { type: 'color', default: '#c9b283', label: { zh: '竹管', en: 'Bamboo' }, describe: { zh: '五根笙管的颜色。', en: 'Colour of the five pipes.' } },
  tasselColor: { type: 'color', default: '#c22f3a', label: { zh: '穗色', en: 'Tassel colour' }, describe: { zh: '穗子和系绳的颜色。', en: 'Colour of the tassel and its cord.' } },
});

export type GourdShengParams = ParamValues<typeof params>;
export const presets = {
  natural: {}, dark: { gourdColor: '#6d3b1f', bambooColor: '#a57a3c' }, bass: { height: .92 }, festive: { tassel: true },
} satisfies Record<string, Partial<GourdShengParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  natural: { zh: '本色', en: 'Natural' }, dark: { zh: '深色', en: 'Dark' }, bass: { zh: '低音笙', en: 'Low-pitched' }, festive: { zh: '系彩穗', en: 'With tassel' },
};

export function createAsset(input: Partial<GourdShengParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('gourd', p.gourdColor).zone('bamboo', p.bambooColor).zone('tassel', p.tasselColor)
    .zone('wax', '#3a2a1c').zone('shadow', '#1c140e');
  // Millimetres. The bulb is the wind chamber, and its neck runs out level to the mouthpiece.
  const path = [[-37, 42, 4], [-32, 41, 20], [-18, 40, 33], [0, 40, 37], [18, 41, 33.5], [36, 45, 25.5], [55, 50, 19], [78, 54.5, 15.5], [104, 57, 14], [132, 57.5, 12.2], [156, 55.5, 10], [175, 53, 8]];
  const sections = path.map(([x, y, r]): LoftSection => ({ at: [x!, y!, 0], rx: r!, ry: r! }));
  const neck = sections.slice(-5).map(s => ({ ...s, rx: s.rx - 3.5, ry: s.ry - 3.5 }));
  const open = { sides: 12, side: [0, 0, 1] as [number, number, number], capEnd: false };
  b.add('gourd', loft(sections, open), 'gourd');
  b.add('mouth_hole', flip(loft(neck, { ...open, capStart: false })), 'shadow');
  b.add('mouth_rim', lathe([[8, 0], [4.5, 0]], 12).rotateZ(Math.atan2(-2.5, 19) - Math.PI / 2).translate(175, 53, 0), 'gourd');
  // Five smooth pipes in a ring. They pass right through the gourd and show below it.
  const tops = [430, 397, 340, 215, 287], ring = 17;
  const pipes = [], holes = [], seals = [], stubs = [];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + .3, x = -2 + ring * Math.sin(a), z = ring * Math.cos(a), top = tops[i]!;
    const at = (y: number, r: number) => ({ at: [x, y, z] as [number, number, number], rx: r, ry: r });
    const pierced = pipeWithHoles([at(0, 6.9), at(135, 6.6), at(141, 6.6), at(top, 5.9)], 1.6, [1], { sides: 8, side: [Math.sin(a), 0, Math.cos(a)] });
    pipes.push(pierced.tube);
    holes.push(pierced.holes);
    seals.push(lathe([[6.2, 66], [9.2, 68], [8.4, 74], [6.2, 77]], 8).translate(x, 0, z));
    stubs.push(lathe([[6.2, 4], [8.2, 5.5], [9, 11], [6.2, 13]], 8).translate(x, 0, z));
  }
  b.add('bamboo_pipes', combine(pipes), 'bamboo');
  b.add('finger_holes', combine(holes), 'shadow');
  b.add('wax_seals', combine(seals), 'wax');
  b.add('lower_seals', combine(stubs), 'wax');
  if (p.tassel) {
    b.add('neck_cord', lathe([[13.4, -5], [16.5, -3], [16.5, 3], [13.4, 5]], 10).rotateZ(-Math.PI / 2 + .06).translate(100, 56.7, 0), 'tassel');
    b.add('tassel', loft([[100, 42, 1.8], [101, 33, 1.8], [101, 30, 5], [101, 25, 3.5], [102, 2, 8]].map(([x, y, r]) => ({ at: [x!, y!, 0], rx: r!, ry: r! })), { sides: 7 }), 'tassel', { shade: .92 });
  }
  b.scale(p.height / 430);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
