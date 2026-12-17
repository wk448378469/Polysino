/**
 * Bai tie-dye cloth (白族扎染布): an indigo textile with resist-dyed white
 * motifs, shown hanging from a simple drying bar.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, patterned face points +Z.
 */
import { BufferAttribute, BufferGeometry } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'bai-tie-dye-cloth',
  version: '0.1.0',
  category: 'household',
  ethnicGroups: ['bai'],
  name: { zh: '白族扎染布', en: 'Bai tie-dye cloth' },
  summary: {
    zh: '大理周城一带白族扎染以棉布或棉麻为底，用画、扎、浸、染、蒸、晒、拆线等工序留下深浅不一的靛蓝和白色纹样。模型把布匹挂在晾架上，显示布面褶皱与扎染常见的几何小纹样。',
    en: 'Around Zhoucheng in Dali, Bai makers work cotton or cotton-linen cloth through drawing, tying, soaking, dyeing, steaming, drying and untying. The resist leaves indigo and white patterns. This model hangs a length of cloth on a drying bar, with shallow folds and small geometric motifs.',
  },
  tags: ['textile', 'tie-dye', 'indigo', 'dali', 'pattern', 'ich'],
  dimensions: [0.86, 1.44, 0.12],
  triangleBudget: 2200,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  pattern: {
    type: 'choice', default: 'rosettes', options: ['rosettes', 'diamonds', 'waves'],
    optionLabels: {
      rosettes: { zh: '团花', en: 'Rosettes' }, diamonds: { zh: '菱格', en: 'Diamonds' }, waves: { zh: '波纹', en: 'Waves' },
    },
    affects: 'geometry', label: { zh: '纹样', en: 'Pattern' },
    describe: { zh: '模型以凸起的白色纹样提示扎染后的留白，不复刻某一幅布样。', en: 'Raised white motifs suggest resist-dyed areas without copying a single cloth design.' },
  },
  folds: {
    type: 'range', default: 4, min: 2, max: 6, step: 1, affects: 'geometry',
    label: { zh: '布面褶皱', en: 'Folds' }, describe: { zh: '布面由轻微的波折表现晾晒时的垂坠。', en: 'Subtle waves suggest cloth hanging during drying.' },
  },
  fringe: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '流苏', en: 'Fringe' },
    describe: { zh: '下摆的短线头。', en: 'Short threads along the lower edge.' },
  },
  indigoColor: {
    type: 'color', default: '#243f59', label: { zh: '靛蓝', en: 'Indigo' },
    describe: { zh: '发酵靛蓝染液留下的主色。', en: 'The deep blue of fermented indigo dye.' },
  },
  whiteColor: {
    type: 'color', default: '#efe6cf', label: { zh: '留白', en: 'Resist white' },
    describe: { zh: '扎结处不着色形成的浅色纹样。', en: 'Light areas protected from the dye by tying.' },
  },
  woodColor: {
    type: 'color', default: '#6b452c', label: { zh: '晾架', en: 'Drying bar' },
    describe: { zh: '挂布木杆和小夹子的颜色。', en: 'Wooden bar and cloth pegs.' },
  },
});

export type BaiTieDyeClothParams = ParamValues<typeof params>;

export const presets = {
  rosettes: {},
  diamonds: { pattern: 'diamonds', indigoColor: '#20395e' },
  waves: { pattern: 'waves', folds: 5 },
  plain: { pattern: 'diamonds', fringe: false, whiteColor: '#d8d3be' },
} satisfies Record<string, Partial<BaiTieDyeClothParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  rosettes: { zh: '团花靛蓝', en: 'Indigo rosettes' },
  diamonds: { zh: '菱格', en: 'Diamond grid' },
  waves: { zh: '波纹', en: 'Waves' },
  plain: { zh: '简纹', en: 'Simple' },
};

function clothMesh(width: number, height: number, folds: number): BufferGeometry {
  const cols = 12;
  const rows = 18;
  const positions: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const y = 0.16 + (height * j) / rows;
    for (let i = 0; i <= cols; i++) {
      const x = -width / 2 + (width * i) / cols;
      const wave = Math.sin((i / cols) * Math.PI * folds + 0.3) * 0.018;
      const hem = Math.sin((i / cols) * Math.PI * 2) * 0.012 * (1 - j / rows);
      positions.push(x, y, wave + hem);
    }
  }
  const idx: number[] = [];
  const stride = cols + 1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * stride + i; const b = a + 1; const c = a + stride; const d = c + 1;
    idx.push(a, c, b, b, c, d, b, d, c, a, b, c);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function motifDiamond(size: number, y: number, x: number, z: number): BufferGeometry {
  const g = box([size, size, 0.012], [0, 0, 0]);
  g.rotateZ(Math.PI / 4);
  g.translate(x, y, z);
  return g;
}

export function createAsset(input: Partial<BaiTieDyeClothParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('indigo', p.indigoColor).zone('white', p.whiteColor).zone('wood', p.woodColor).zone('shadow', '#172330');
  const width = 0.78;
  const height = 1.1;
  b.add('cloth', clothMesh(width, height, p.folds), 'indigo');

  const motifs: BufferGeometry[] = [];
  if (p.pattern === 'rosettes') {
    for (const y of [0.38, 0.7, 1.02]) for (const x of [-0.24, 0, 0.24]) {
      motifs.push(motifDiamond(0.08, y, x, 0.032));
      motifs.push(box([0.028, 0.028, 0.014], [x, y, 0.04]));
    }
  } else if (p.pattern === 'diamonds') {
    for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
      const x = -0.3 + col * 0.2 + (row % 2) * 0.1;
      motifs.push(motifDiamond(0.07, 0.34 + row * 0.22, x, 0.032));
    }
  } else {
    for (let row = 0; row < 4; row++) for (let col = 0; col < 5; col++) {
      const x = -0.32 + col * 0.16;
      const y = 0.33 + row * 0.22 + Math.sin(col * 1.4) * 0.025;
      motifs.push(box([0.09, 0.025, 0.012], [x, y, 0.033]));
    }
  }
  b.add('resist_motifs', combine(motifs), 'white', { shade: 1.08 });
  b.add('top_bar', rod([-0.52, 1.34, 0.02], [0.52, 1.34, 0.02], 0.025, 7), 'wood');
  b.add('left_loop', rod([-0.34, 1.28, 0.02], [-0.34, 1.36, 0.02], 0.009, 5), 'wood');
  b.add('right_loop', rod([0.34, 1.28, 0.02], [0.34, 1.36, 0.02], 0.009, 5), 'wood');
  if (p.fringe) {
    const fringe: BufferGeometry[] = [];
    for (let i = 0; i < 17; i++) {
      const x = -0.39 + i * 0.048;
      fringe.push(rod([x, 0.16, 0.02], [x + Math.sin(i) * 0.004, 0.08 - (i % 3) * 0.012, 0.02], 0.003, 4));
    }
    b.add('fringe', combine(fringe), 'white');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
