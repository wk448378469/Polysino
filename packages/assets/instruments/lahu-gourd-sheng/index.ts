import {
  AssetBuilder, combine, defineParams, lathe, loft, pipeWithHoles, resolveParams, flip,
  type AssetMeta, type Localized, type ParamValues, type LoftSection,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'lahu-gourd-sheng', version: '0.4.0', category: 'instruments', ethnicGroups: ['lahu'],
  name: { zh: '拉祜族葫芦笙', en: 'Lahu gourd mouth organ' },
  summary: {
    zh: '拉祜族把葫芦看作祖先诞生的母体。云南澜沧的拉祜人在葫芦上插五根竹管，做成葫芦笙。尝新节和春节的夜晚，男子吹着笙围成圈起舞，女子牵手在外圈相伴，舞步的套路有一百多种。',
    en: 'The Lahu say their ancestors were born from a gourd. In Lancang, Yunnan, they set five bamboo pipes into one to make this mouth organ. At the new-rice festival and the Spring Festival, men play and dance in a circle while women join hands around them. The dance has more than a hundred set patterns.',
  },
  tags: ['云南', '澜沧', '芦笙舞', '葫芦', '竹管', '簧片', 'Yunnan', 'Lancang', 'gourd', 'free reed', 'wind'],
  dimensions: [0.15, 0.38, 0.089], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  gourd: {
    type: 'choice', options: ['round', 'long'], default: 'round', affects: 'geometry',
    label: { zh: '葫芦', en: 'Gourd' },
    optionLabels: { round: { zh: '圆葫芦，短嘴', en: 'Round, short neck' }, long: { zh: '长颈葫芦', en: 'Long neck' } },
    describe: {
      zh: '圆葫芦照民族文化宫收藏的三把做，是拉祜族敬献的礼品；长颈的照上海音乐学院东方乐器博物馆的一件做。',
      en: 'The round gourd follows three instruments in the Cultural Palace of Nationalities, given by Lahu people. The long neck follows one in the Museum of Oriental Musical Instruments, Shanghai.',
    },
  },
  height: {
    type: 'range', default: .38, min: .3, max: .92, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '全高', en: 'Height' },
    describe: { zh: '高音笙较小，低音笙较大，澜沧的低音笙最长一管有 90 厘米。', en: 'High-pitched instruments are small and low-pitched ones large. The longest pipe of a Lancang bass reaches 90 cm.' },
  },
  topGourd: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '管顶小葫芦', en: 'Gourd on top' },
    describe: {
      zh: '最长一根管的顶上套一只亚腰小葫芦，竹管中段箍一道篾圈，照 1935 年普洱的老照片做。高度不计入“全高”。',
      en: 'A small waisted gourd over the end of the longest pipe, and a band round the pipes, after a photograph taken in Pu’er about 1935. It adds to the height.',
    },
  },
  gourdColor: { type: 'color', default: '#8f5a37', label: { zh: '葫芦颜色', en: 'Gourd color' }, describe: { zh: '笙斗的颜色。', en: 'Color of the wind chamber.' } },
  bambooColor: { type: 'color', default: '#c4975a', label: { zh: '竹管', en: 'Bamboo' }, describe: { zh: '五根笙管的颜色。', en: 'Color of the five pipes.' } },
});

export type GourdShengParams = ParamValues<typeof params>;
export const presets = {
  natural: {}, long: { gourd: 'long', height: .43, gourdColor: '#d98a24', bambooColor: '#c9b283' }, dark: { gourdColor: '#5d351f', bambooColor: '#a57a3c' }, bass: { height: .92 },
  topped: { topGourd: true, gourdColor: '#7a4a2c' },
} satisfies Record<string, Partial<GourdShengParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  natural: { zh: '圆葫芦', en: 'Round gourd' }, long: { zh: '长颈葫芦', en: 'Long neck' }, dark: { zh: '深色', en: 'Dark' }, bass: { zh: '低音笙', en: 'Low-pitched' },
  topped: { zh: '管顶套葫芦', en: 'Gourd on top' },
};

export function createAsset(input: Partial<GourdShengParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('gourd', p.gourdColor).zone('bamboo', p.bambooColor)
    .zone('wax', '#3a2a1c').zone('shadow', '#1c140e');
  // Millimeters. The bulb is the wind chamber, and its neck is the mouthpiece.
  const long = p.gourd === 'long';
  const path = long
    ? [[-37, 42, 4], [-32, 41, 20], [-18, 40, 33], [0, 40, 37], [18, 41, 33.5], [36, 45, 25.5], [55, 50, 19], [78, 54.5, 15.5], [104, 57, 14], [132, 57.5, 12.2], [156, 55.5, 10], [175, 53, 8]]
    : [[-45, 52, 6], [-40, 52, 22], [-28, 52, 36], [-9, 52, 44.7], [9, 52, 44.7], [23, 51.5, 39], [34, 50, 31], [44, 46.5, 24], [55, 42, 19.5], [69, 35.5, 16.5], [84, 26.5, 13.5], [96, 18.5, 10], [101, 15, 7.5]];
  const sections = path.map(([x, y, r]): LoftSection => ({ at: [x!, y!, 0], rx: r!, ry: r! }));
  const neck = sections.slice(-5).map(s => ({ ...s, rx: s.rx - 3.5, ry: s.ry - 3.5 }));
  const tip = path[path.length - 1]!, prev = path[path.length - 2]!;
  const open = { sides: 12, side: [0, 0, 1] as [number, number, number], capEnd: false };
  b.add('gourd', loft(sections, open), 'gourd');
  b.add('mouth_hole', flip(loft(neck, { ...open, capStart: false })), 'shadow');
  b.add('mouth_rim', lathe([[tip[2]!, 0], [tip[2]! - 3.5, 0]], 12).rotateZ(Math.atan2(tip[1]! - prev[1]!, tip[0]! - prev[0]!) - Math.PI / 2).translate(tip[0]!, tip[1]!, 0), 'gourd');
  // Five smooth pipes in a ring. They pass right through the gourd; on the round one
  // the ring sits toward the neck and the lower ends barely show.
  const tops = long ? [430, 397, 340, 215, 287] : [385, 370, 255, 205, 293];
  const ring = 17, ringX = long ? -2 : 12, hole = long ? 135 : 170;
  const pipes = [], holes = [], seals = [], stubs = [];
  let foot = Infinity;
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + .3, x = ringX + ring * Math.sin(a), z = ring * Math.cos(a), top = tops[i]!;
    // Where the pipe leaves the bulb above and below.
    const half = Math.sqrt(45 ** 2 - x * x - z * z), above = long ? 70 : 52 + half, below = long ? 9 : 52 - half;
    const end = long ? 0 : below - 4;
    foot = Math.min(foot, end);
    const at = (y: number, r: number) => ({ at: [x, y, z] as [number, number, number], rx: r, ry: r });
    const pierced = pipeWithHoles([at(end, 6.9), at(hole, 6.6), at(hole + 6, 6.6), at(top, 5.9)], 1.6, [1], { sides: 8, side: [Math.sin(a), 0, Math.cos(a)] });
    pipes.push(pierced.tube);
    holes.push(pierced.holes);
    if (long) {
      seals.push(lathe([[6.2, 66], [9.2, 68], [8.4, 74], [6.2, 77]], 8).translate(x, 0, z));
      stubs.push(lathe([[6.2, 4], [8.2, 5.5], [9, 11], [6.2, 13]], 8).translate(x, 0, z));
    } else {
      seals.push(lathe([[6.2, -12], [10.5, -8], [9.6, 0], [6.2, 4]], 8).translate(x, above, z));
      stubs.push(lathe([[6.2, -3], [9, -1.5], [10.5, 7], [6.2, 11]], 8).translate(x, below, z));
    }
  }
  b.add('bamboo_pipes', combine(pipes), 'bamboo');
  b.add('finger_holes', combine(holes), 'shadow');
  b.add('wax_seals', combine(seals), 'wax');
  b.add('lower_seals', combine(stubs), 'wax');
  if (p.topGourd) {
    const x = ringX + ring * Math.sin(.3), z = ring * Math.cos(.3);
    b.add('top_gourd', lathe([[5, -3], [17, 2], [24.5, 18], [21, 34], [7.5, 48], [17, 64], [21, 78], [16, 92], [0, 101]], 10).translate(x, tops[0]! - 5, z), 'gourd');
    // One corner of the band lies on each pipe.
    b.add('pipe_band', lathe([[22.4, 188], [25, 188], [25, 193], [22.4, 193], [22.4, 188]], 10).rotateY(.3).translate(ringX, 0, 0), 'bamboo', { shade: .75 });
  }
  b.scale(p.height / (tops[0]! - foot));
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
