import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, loft, quadMesh, resolveParams, rod,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tujia-brocade', version: '0.1.0', category: 'household', ethnicGroups: ['tujia'],
  name: { zh: '土家族织锦（西兰卡普）', en: 'Tujia brocade' },
  summary: {
    zh: '湘西酉水两岸的土家族妇女坐在斜织机前，从布的背面挑织花纹。经线贯通，彩色纬线只在自己的色块里来回，这叫「通经断纬」。西兰卡普原是铺盖的面子，菱形套着菱形，边上生出一圈弯钩，织纹讲究对称和反复。',
    en: 'Along the You River in western Hunan, Tujia women weave at inclined looms and pick the pattern from the back. The warp runs through while each coloured weft turns back within its own block. The cloth once covered quilts. Diamonds sit inside diamonds and sprout rings of hooks in strict symmetry.',
  },
  tags: ['湖南', '湘西', '龙山', '永顺', '恩施', '织锦', '勾纹', '铺盖', 'Hunan', 'Xiangxi', 'weaving', 'textile', 'hooked diamond'],
  dimensions: [0.69, 1.346, 0.032], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  pattern: {
    type: 'choice', options: ['hooks', 'diamonds'], default: 'hooks', affects: 'geometry',
    label: { zh: '纹样', en: 'Pattern' },
    optionLabels: { hooks: { zh: '勾纹', en: 'Hooked diamonds' }, diamonds: { zh: '菱纹', en: 'Plain diamonds' } },
    describe: { zh: '菱形外缘带弯钩，或只留层层菱形。', en: 'Diamonds edged with hooks, or nested diamonds alone.' },
  },
  drape: {
    type: 'range', default: .5, min: 0, max: 1, step: .05, affects: 'geometry',
    label: { zh: '垂褶', en: 'Drape' },
    describe: { zh: '从平展到略有起伏。', en: 'From flat to gently folded.' },
  },
  fringe: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '经线穗', en: 'Warp fringe' },
    describe: { zh: '下缘留出的经线穗。', en: 'Loose warp ends along the lower edge.' },
  },
  groundColor: { type: 'color', default: '#231f33', label: { zh: '地色', en: 'Ground' }, describe: { zh: '织锦的底色，多用黑、深蓝或红。', en: 'Ground colour, often black, deep blue or red.' } },
  mainColor: { type: 'color', default: '#b92b34', label: { zh: '主花', en: 'Main weft' }, describe: { zh: '大菱形和边饰的颜色。', en: 'Large diamonds and borders.' } },
  hookColor: { type: 'color', default: '#e3b34a', label: { zh: '勾边', en: 'Hooks' }, describe: { zh: '弯钩与细边的颜色。', en: 'Hooks and narrow outlines.' } },
  accentColor: { type: 'color', default: '#2f8a7c', label: { zh: '配色', en: 'Accent' }, describe: { zh: '花心和间色。', en: 'Centres and secondary bands.' } },
});

export type BrocadeParams = ParamValues<typeof params>;
export const presets = {
  black: {}, red: { groundColor: '#a32632', mainColor: '#1f2a52', hookColor: '#efe0b6', accentColor: '#e0a53a' }, diamonds: { pattern: 'diamonds' },
} satisfies Record<string, Partial<BrocadeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  black: { zh: '黑地勾纹', en: 'Dark ground' }, red: { zh: '红地勾纹', en: 'Red ground' }, diamonds: { zh: '层层菱纹', en: 'Nested diamonds' },
};

const COLS = 28, ROWS = 54, CELL = .0225, BORDER = 5, BAND = 17;
type Yarn = 'ground' | 'main' | 'hook' | 'accent';

/** The weave as a chart: which yarn shows at column x, row y. */
function chart(x: number, y: number, hooks: boolean): Yarn {
  const edge = Math.min(y, ROWS - 1 - y);
  const ax = Math.abs(x - (COLS - 1) / 2) - .5;
  if (edge < BORDER) {
    if (edge === 0 || edge === 4) return 'main';
    if (edge === 1 || edge === 3) return 'hook';
    return (ax + edge) % 4 < 2 ? 'accent' : 'ground';
  }
  // The lower end is woven as three cross bands, the field above as diamonds.
  if (y < BAND) {
    const r = (y - BORDER) % 6;
    return r === 5 ? 'hook' : r === 4 ? 'main' : (ax + Math.abs(r - 1.5) + .5) % 5 < 2 ? 'accent' : (ax + Math.abs(r - 1.5) + .5) % 5 < 3 ? 'hook' : 'main';
  }
  if (ax > 12) return 'main';
  if (ax > 11) return 'hook';
  const period = (ROWS - BORDER - BAND) / 2;
  const ay = Math.abs(((y - BAND) % period) - (period - 1) / 2) - .5;
  const d = ax + ay, e = ((ax - ay) % 4 + 4) % 4;
  if (d < 2) return 'hook';
  if (d < 4) return 'accent';
  if (d < 5) return 'ground';
  if (d < 8) return 'main';
  if (d < 9) return 'hook';
  if (!hooks) return d < 11 ? 'ground' : d < 13 ? 'accent' : d < 14 ? 'hook' : d < 17 ? 'main' : d < 19 ? 'ground' : 'accent';
  // A stem steps out of the diamond, then its tip turns along the edge.
  if (d < 11) return e < 1 || e === 1 ? 'hook' : 'ground';
  if (d < 12) return e === 3 ? 'ground' : 'hook';
  if (d < 14) return 'ground';
  if (d < 15) return e === 0 || e === 1 || e === 2 ? 'accent' : 'ground';
  if (d < 17) return e < 2 ? 'accent' : 'ground';
  if (d < 18) return 'accent';
  return d < 21 ? 'main' : d < 22 ? 'hook' : 'accent';
}

export function createAsset(input: Partial<BrocadeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('ground', p.groundColor).zone('main', p.mainColor).zone('hook', p.hookColor)
    .zone('accent', p.accentColor).zone('bamboo', '#b0894f');
  const W = COLS * CELL, y0 = .11, H = ROWS * CELL;
  const at = (i: number, y: number, back = 0): Vector3Tuple => {
    const x = i * CELL - W / 2;
    // Folds deepen towards the hem and vanish at the pole.
    const fall = 1 - (y - y0) / H;
    return [x, y, .026 * p.drape * fall * Math.sin(x * 21) - back];
  };
  const yarns: Record<Yarn, Vector3Tuple[][]> = { ground: [], main: [], hook: [], accent: [] };
  const back: Vector3Tuple[][] = [], selvedge: Vector3Tuple[][] = [];
  for (let i = 0; i < COLS; i++) {
    for (let r = 0; r < ROWS;) {
      const yarn = chart(i, r, p.pattern === 'hooks');
      let end = r + 1;
      while (end < ROWS && chart(i, end, p.pattern === 'hooks') === yarn) end++;
      const [lo, hi] = [y0 + r * CELL, y0 + end * CELL];
      yarns[yarn].push([at(i, lo), at(i + 1, lo), at(i + 1, hi), at(i, hi)]);
      r = end;
    }
    const top = y0 + H;
    back.push([at(i + 1, y0, .004), at(i, y0, .004), at(i, top, .004), at(i + 1, top, .004)]);
    selvedge.push([at(i, y0, .004), at(i + 1, y0, .004), at(i + 1, y0), at(i, y0)]);
  }
  for (const [name, quads] of Object.entries(yarns)) b.add('weft_' + name, quadMesh(quads), name);
  b.add('reverse', quadMesh(back), 'ground', { shade: .8 });
  const top = y0 + H;
  selvedge.push([at(0, y0, .004), at(0, y0), at(0, top), at(0, top, .004)], [at(COLS, y0), at(COLS, y0, .004), at(COLS, top, .004), at(COLS, top)]);
  b.add('selvedges', quadMesh(selvedge), 'main', { shade: .8 });
  b.add('pole', rod([-W / 2 - .03, top + .006, -.004], [W / 2 + .03, top + .006, -.004], .0125, 8), 'bamboo');
  b.add('pole_loops', combine([-.25, 0, .25].map((x) => box([.02, .03, .03], [x, top + .006, -.004]))), 'main');
  if (p.fringe) b.add('fringe', combine(Array.from({ length: 16 }, (_, i) => {
    const c = (i + .5) * COLS / 16, k = Math.floor(c);
    const [x, y, z] = at(k, y0, .002), [x1, , z1] = at(k + 1, y0, .002), t = c - k;
    const px = x + (x1 - x) * t, pz = z + (z1 - z) * t;
    return loft([{ at: [px, y + .004, pz], rx: .004, ry: .002 }, { at: [px + (i % 3 - 1) * .004, 0, pz], rx: .01, ry: .003 }], { sides: 3, capStart: false, capEnd: false });
  })), 'hook', { shade: .9 });
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
