/**
 * Uyghur atlas silk (艾德莱斯绸): a hanging silk panel with bright ikat-like
 * bands, soft vertical drape, a wooden display bar, and a finished lower edge.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The patterned face points +Z.
 */
import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-atlas-silk',
  version: '0.1.0',
  category: 'household',
  ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族艾德莱斯绸', en: 'Uyghur atlas silk' },
  nativeName: 'ئەتلەس',
  summary: {
    zh: '新疆南部维吾尔族传统丝绸，以捆扎、染色、拼图和手工织造形成绚丽的条带与晕染边缘。模型把艾德莱斯绸做成挂在木杆上的展示卷，保留柔软波折和几何色带。',
    en: 'A traditional silk of southern Xinjiang, made through resist tying, dyeing, pattern joining, and hand weaving. This display panel keeps the soft drape, blurred transitions, and bright geometric bands visible on a wooden bar.',
  },
  tags: ['textile', 'silk', 'ikat', 'atlas', 'weaving', 'xinjiang'],
  dimensions: [0.86, 1.32, 0.1],
  triangleBudget: 2600,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  pattern: {
    type: 'choice',
    default: 'flame',
    options: ['flame', 'almond', 'wave'],
    optionLabels: {
      flame: { zh: '火焰色带', en: 'Flame bands' },
      almond: { zh: '巴旦木纹', en: 'Almond motifs' },
      wave: { zh: '流动波纹', en: 'Flowing waves' },
    },
    affects: 'geometry',
    label: { zh: '纹样家族', en: 'Pattern family' },
    describe: {
      zh: '艾德莱斯图案可取样于植物、乐器、羊角和宝石等物品。这里用三种抽象色带表现纹样家族。',
      en: 'Atlas motifs may draw on plants, instruments, horns, and gems. These three abstract bands are display families rather than copies of one cloth.',
    },
  },
  length: {
    type: 'range',
    default: 1.18,
    min: 0.9,
    max: 1.42,
    step: 0.04,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '展示长度', en: 'Display length' },
    describe: {
      zh: '从木杆到下摆的展示长度。实际布匹会按服装、头巾或披肩用途裁剪。',
      en: 'Length from the display bar to the finished edge. Actual lengths are cut for dresses, scarves, or shawls.',
    },
  },
  folds: {
    type: 'range',
    default: 4,
    min: 2,
    max: 6,
    step: 1,
    affects: 'geometry',
    label: { zh: '垂坠褶皱', en: 'Drape folds' },
    describe: {
      zh: '布面纵向波折的数量，越大表示悬挂时的波纹越密。',
      en: 'Number of vertical waves in the hanging cloth. Higher values make the drape more closely folded.',
    },
  },
  fringe: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '下摆流苏', en: 'Lower fringe' },
    describe: {
      zh: '展示卷下方的短穗边。不是所有成衣或布匹都保留流苏。',
      en: 'Short tufts on the displayed lower edge. Finished garments do not always retain a fringe.',
    },
  },
  silkColor: {
    type: 'color',
    default: '#d8c45f',
    label: { zh: '丝绸底色', en: 'Silk ground' },
    describe: { zh: '未被色带覆盖的丝绸底色。', en: 'Ground colour between the brighter bands.' },
  },
  colorA: {
    type: 'color',
    default: '#d34b40',
    label: { zh: '色带一', en: 'Band one' },
    describe: { zh: '艾德莱斯常见的暖红色。', en: 'A warm red often used in atlas palettes.' },
  },
  colorB: {
    type: 'color',
    default: '#3f777c',
    label: { zh: '色带二', en: 'Band two' },
    describe: { zh: '与暖色形成对比的青绿色。', en: 'A teal contrast to the warm band.' },
  },
  colorC: {
    type: 'color',
    default: '#293a62',
    label: { zh: '色带三', en: 'Band three' },
    describe: { zh: '深蓝色边带和晕染阴影。', en: 'Deep blue bands and blurred shadow colour.' },
  },
  woodColor: {
    type: 'color',
    default: '#805a38',
    label: { zh: '木杆', en: 'Wood bar' },
    describe: { zh: '悬挂布匹的木制横杆和支架。', en: 'Wooden bar and supports holding the textile.' },
  },
});

export type UyghurAtlasSilkParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  sunset: { pattern: 'flame', colorA: '#c74637', colorB: '#e18b3d', colorC: '#71384a', silkColor: '#ead16a' },
  garden: { pattern: 'almond', colorA: '#d35a43', colorB: '#4d8c7a', colorC: '#2e4e69', silkColor: '#d6bd67' },
  cool: { pattern: 'wave', colorA: '#b64e54', colorB: '#6f9ca0', colorC: '#263a5b', silkColor: '#c5b978', folds: 5 },
  plain: { pattern: 'wave', fringe: false, colorA: '#9f4b43', colorB: '#b99c58', colorC: '#4f4b54' },
} satisfies Record<string, Partial<UyghurAtlasSilkParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典色带', en: 'Classic bands' },
  sunset: { zh: '日落暖色', en: 'Sunset warm' },
  garden: { zh: '绿地花纹', en: 'Garden colours' },
  cool: { zh: '冷色波纹', en: 'Cool waves' },
  plain: { zh: '简化展示', en: 'Simplified display' },
};

function clothMesh(width: number, height: number, folds: number): BufferGeometry {
  const cols = 16;
  const rows = 24;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const y = 0.12 + (height * j) / rows;
    for (let i = 0; i <= cols; i++) {
      const x = -width / 2 + (width * i) / cols;
      const wave = Math.sin((i / cols) * Math.PI * folds + 0.35) * 0.018;
      const taper = (1 - j / rows) * 0.006;
      positions.push(x, y, wave + taper * Math.sin(i * 1.7));
    }
  }
  const stride = cols + 1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * stride + i;
    const b = a + 1;
    const c = a + stride;
    const d = c + 1;
    indices.push(a, c, b, b, c, d);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function frontShape(points: readonly Point2[], z: number, depth = 0.006): BufferGeometry {
  const g = extrudeFront(points, depth);
  g.translate(0, 0, z);
  return g;
}

const almondShape = (size: number): Point2[] => [
  [0, size], [size * 0.65, size * 0.34], [size * 0.72, 0], [size * 0.65, -size * 0.34],
  [0, -size], [-size * 0.65, -size * 0.34], [-size * 0.72, 0], [-size * 0.65, size * 0.34],
];

export function createAsset(input: Partial<UyghurAtlasSilkParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('silk', p.silkColor)
    .zone('band_a', p.colorA)
    .zone('band_b', p.colorB)
    .zone('band_c', p.colorC)
    .zone('wood', p.woodColor)
    .zone('fringe', p.colorC);

  const width = 0.76;
  const height = p.length;
  const front = 0.034;
  b.add('silk_panel', clothMesh(width, height, p.folds), 'silk');

  const bands: BufferGeometry[] = [];
  const accents: BufferGeometry[] = [];
  const y0 = 0.2;
  if (p.pattern === 'flame') {
    for (let i = 0; i < 5; i++) {
      const y = y0 + i * height * 0.16;
      bands.push(frontShape([[-width / 2, y], [-0.13, y + 0.07], [0.02, y + 0.02], [0.16, y + 0.1], [width / 2, y + 0.04], [width / 2, y + 0.12], [0.12, y + 0.18], [-0.05, y + 0.1], [-0.22, y + 0.16], [-width / 2, y + 0.1]], front));
    }
  } else if (p.pattern === 'almond') {
    for (let i = 0; i < 4; i++) {
      const y = y0 + i * height * 0.2;
      for (const x of [-0.25, 0, 0.25]) {
        const shape = almondShape(0.095).map(([px, py]) => [px + x, py + y] as Point2);
        bands.push(frontShape(shape, front));
        accents.push(frontShape(almondShape(0.038).map(([px, py]) => [px + x, py + y] as Point2), front + 0.006, 0.004));
      }
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const y = y0 + i * height * 0.14;
      const lean = i % 2 ? 0.09 : -0.09;
      bands.push(frontShape([[-width / 2, y], [-0.14 + lean, y + 0.06], [0.12 + lean, y + 0.02], [width / 2, y + 0.1], [width / 2, y + 0.17], [0.1 + lean, y + 0.09], [-0.14 + lean, y + 0.13], [-width / 2, y + 0.21]], front));
    }
  }
  b.add('pattern_bands', combine(bands), 'band_a');
  if (accents.length) b.add('pattern_accents', combine(accents), 'band_b');
  b.add('edge_band', frontShape([[-width / 2, 0.12], [width / 2, 0.12], [width / 2, 0.17], [-width / 2, 0.17]], front + 0.004), 'band_c');

  // The textile is shown on a simple bar so the viewer can read its drape.
  b.add('display_bar', rod([-width / 2 - 0.06, height + 0.16, 0], [width / 2 + 0.06, height + 0.16, 0], 0.018, 7), 'wood');
  b.add('display_left', rod([-width / 2 - 0.06, 0, 0], [-width / 2 - 0.06, height + 0.16, 0], 0.012, 6), 'wood');
  b.add('display_right', rod([width / 2 + 0.06, 0, 0], [width / 2 + 0.06, height + 0.16, 0], 0.012, 6), 'wood');
  b.add('display_foot_left', box([0.16, 0.025, 0.12], [-width / 2 - 0.06, 0.012, 0]), 'wood');
  b.add('display_foot_right', box([0.16, 0.025, 0.12], [width / 2 + 0.06, 0.012, 0]), 'wood');

  if (p.fringe) {
    const tufts: BufferGeometry[] = [];
    for (let i = 0; i < 17; i++) {
      const x = -width / 2 + 0.02 + i * ((width - 0.04) / 16);
      const a: Vector3Tuple = [x, 0.12, front + 0.002];
      const d: Vector3Tuple = [x + (i % 2 ? 0.004 : -0.004), 0.04 - (i % 3) * 0.008, front + 0.002];
      tufts.push(rod(a, d, 0.0028, 4));
    }
    b.add('lower_fringe', combine(tufts), 'fringe');
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
