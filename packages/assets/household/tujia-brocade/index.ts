import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, loft, quadMesh, resolveParams, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tujia-brocade', version: '0.3.0', category: 'household', ethnicGroups: ['tujia'],
  name: { zh: '土家族织锦（西兰卡普）', en: 'Tujia brocade' },
  summary: {
    zh: '湘西酉水两岸的土家族妇女坐在斜织机前，从布的背面挑织花纹。经线贯通，彩色纬线只在自己的色块里来回，这叫「通经断纬」。西兰卡普原是铺盖的面子，一床被面常用三幅窄布拼缝。菱形套着菱形，边上生出一圈弯钩，织纹讲究对称和反复。',
    en: 'Along the You River in western Hunan, Tujia women weave at inclined looms and pick the pattern from the back. The warp runs through while each coloured weft turns back within its own block. The cloth once covered quilts, often sewn from three narrow widths. Diamonds sit inside diamonds and sprout rings of hooks in strict symmetry.',
  },
  tags: ['湖南', '湘西', '龙山', '永顺', '恩施', '织锦', '勾纹', '铺盖', 'Hunan', 'Xiangxi', 'weaving', 'textile', 'hooked diamond'],
  dimensions: [0.69, 1.414, 0.032], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', options: ['hanging', 'cover'], default: 'hanging', affects: 'geometry',
    label: { zh: '样式', en: 'Form' },
    optionLabels: { hanging: { zh: '挂饰', en: 'Hanging' }, cover: { zh: '被面', en: 'Bed cover' } },
    describe: { zh: '整幅织成的挂饰，或三幅窄布拼缝的被面。被面用六边团花，不分勾纹和菱纹。', en: 'A hanging woven in one piece, or a bed cover sewn from three narrow panels. The cover has six-sided medallions, whichever pattern is set.' },
  },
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
  black: {}, cover: { form: 'cover', fringe: false, drape: .3, groundColor: '#1d2740', mainColor: '#8a6a45', hookColor: '#c9ad7c', accentColor: '#7c2c34' }, red: { groundColor: '#a32632', mainColor: '#1f2a52', hookColor: '#efe0b6', accentColor: '#e0a53a' }, diamonds: { pattern: 'diamonds' },
} satisfies Record<string, Partial<BrocadeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  black: { zh: '黑地勾纹', en: 'Dark ground' }, cover: { zh: '三幅被面', en: 'Bed cover' }, red: { zh: '红地勾纹', en: 'Red ground' }, diamonds: { zh: '层层菱纹', en: 'Nested diamonds' },
};

const COLS = 28, ROWS = 57, CELL = .0225, BORDER = 5, BAND = 20;
/** The bed cover: three loom widths of 31 cm sewn side by side, each with a column of medallions. */
const PANEL = 12, COVER_CELL = .026, MEDALLIONS = 4, PITCH = .205, HEM = .13;
type Yarn = 'ground' | 'main' | 'hook' | 'accent';

/** The weave as a chart: which yarn shows at column x, row y. */
function chart(x: number, y: number, hooks: boolean): Yarn {
  const edge = ROWS - 1 - y;
  const ax = Math.abs(x - (COLS - 1) / 2) - .5;
  if (edge < BORDER) {
    if (edge === 0 || edge === 4) return 'main';
    if (edge === 1 || edge === 3) return 'hook';
    return (ax + edge) % 4 < 2 ? 'accent' : 'ground';
  }
  // The lower end is woven as three cross bands, the field above as diamonds.
  if (y < BAND) {
    if (y === 0) return 'main';
    const band = Math.floor((y - 1) / 6), r = (y - 1) % 6 - 1;
    if (r < 0) return 'hook';
    // Each band is a row of stepped arrowheads between dark bars. The middle band points the other way.
    const u = band === 1 ? COLS - 1 - x : x, k = u % 7, tip = 5 - Math.abs(r - 2), odd = Math.floor(u / 7) % 2 === 1;
    if (k === 0) return 'ground';
    return k === tip ? 'hook' : (k < tip) === odd ? 'main' : 'accent';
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

type Run = { yarn: Yarn; lo: [number, number]; hi: [number, number] };
/**
 * One column of threads in a panel of the bed cover, from the hem up. Heights are
 * given at both edges of the column, so the sides of the medallions run straight.
 */
function coverRuns(i: number): Run[] {
  const runs: Run[] = [], k = i % PANEL;
  let from: [number, number] = [0, 0];
  const to = (yarn: Yarn, l: number, r: number) => {
    const hi: [number, number] = [Math.max(from[0], l), Math.max(from[1], r)], last = runs[runs.length - 1];
    if (hi[0] - from[0] < 1e-6 && hi[1] - from[1] < 1e-6) return;
    if (last?.yarn === yarn) last.hi = hi; else runs.push({ yarn, lo: from, hi });
    from = hi;
  };
  const top = HEM * 2 + MEDALLIONS * PITCH, tooth = (x: number) => (x % 2 ? .035 : .095);
  to('ground', tooth(k), tooth(k + 1)); to('hook', HEM - .012, HEM - .012); to('accent', HEM, HEM);
  // Half heights at u columns from the middle: dark frame, light outline, field and red heart.
  const h = PITCH / 2, slope = h / 3, at = [k, k + 1].map(x => Math.abs(x - PANEL / 2));
  const half = (reach: number, cap: number) => at.map(u => Math.max(0, Math.min(cap, (reach - u) * slope))) as [number, number];
  const rings: [Yarn, [number, number]][] = [['main', half(5, h)], ['ground', half(4, h - .02)], ['hook', half(3, h - .032)], ['main', half(1, .03)]];
  for (let m = 0; m < MEDALLIONS; m++) {
    const c = HEM + (m + .5) * PITCH;
    for (const [yarn, r] of rings) to(yarn, c - r[0], c - r[1]);
    to('accent', c + rings[3]![1][0], c + rings[3]![1][1]);
    for (const n of [3, 2, 1]) to(rings[n]![0], c + rings[n - 1]![1][0], c + rings[n - 1]![1][1]);
    to('main', c + h, c + h);
  }
  to('accent', top - HEM + .012, top - HEM + .012); to('hook', top - tooth(k), top - tooth(k + 1)); to('ground', top, top);
  return runs;
}

export function createAsset(input: Partial<BrocadeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('ground', p.groundColor).zone('main', p.mainColor).zone('hook', p.hookColor)
    .zone('accent', p.accentColor).zone('bamboo', '#b0894f');
  const cover = p.form === 'cover';
  const cols = cover ? PANEL * 3 : COLS, cell = cover ? COVER_CELL : CELL;
  const yarnAt = (x: number, y: number) => chart(x, y, p.pattern === 'hooks');
  const W = cols * cell, y0 = .11, H = cover ? HEM * 2 + MEDALLIONS * PITCH : ROWS * CELL;
  const at = (i: number, y: number, back = 0): Vector3Tuple => {
    const x = i * cell - W / 2;
    // Folds deepen towards the hem and vanish at the pole.
    const fall = 1 - (y - y0) / H;
    return [x, y, .026 * p.drape * fall * Math.sin(x * 21) - back];
  };
  const yarns: Record<Yarn, Vector3Tuple[][]> = { ground: [], main: [], hook: [], accent: [] };
  const slants: Record<Yarn, Vector3Tuple[][]> = { ground: [], main: [], hook: [], accent: [] };
  const back: Vector3Tuple[][] = [], selvedge: Vector3Tuple[][] = [];
  for (let i = 0; i < cols; i++) {
    if (cover) for (const { yarn, lo, hi } of coverRuns(i)) {
      const q = [at(i, y0 + lo[0]), at(i + 1, y0 + lo[1]), at(i + 1, y0 + hi[1]), at(i, y0 + hi[0])];
      if (hi[1] - lo[1] > 1e-6) slants[yarn].push([q[0]!, q[1]!, q[2]!]);
      if (hi[0] - lo[0] > 1e-6) slants[yarn].push([q[0]!, q[2]!, q[3]!]);
    }
    else for (let r = 0; r < ROWS;) {
      const yarn = yarnAt(i, r);
      let end = r + 1;
      while (end < ROWS && yarnAt(i, end) === yarn) end++;
      const [lo, hi] = [y0 + r * cell, y0 + end * cell];
      yarns[yarn].push([at(i, lo), at(i + 1, lo), at(i + 1, hi), at(i, hi)]);
      r = end;
    }
    const top = y0 + H;
    back.push([at(i + 1, y0, .004), at(i, y0, .004), at(i, top, .004), at(i + 1, top, .004)]);
    selvedge.push([at(i, y0, .004), at(i + 1, y0, .004), at(i + 1, y0), at(i, y0)]);
  }
  for (const [name, quads] of Object.entries(yarns)) b.add('weft_' + name, cover ? triMesh(slants[name as Yarn]) : quadMesh(quads), name);
  b.add('reverse', quadMesh(back), 'ground', { shade: .8 });
  const top = y0 + H;
  selvedge.push([at(0, y0, .004), at(0, y0), at(0, top), at(0, top, .004)], [at(cols, y0), at(cols, y0, .004), at(cols, top, .004), at(cols, top)]);
  b.add('selvedges', quadMesh(selvedge), 'main', { shade: .8 });
  if (cover) {
    // Twigs fork out from the red heart. Every stroke spans one column, so it stays flat on the cloth.
    const twigs: Vector3Tuple[][] = [];
    for (let panel = 0; panel < 3; panel++) for (let m = 0; m < MEDALLIONS; m++) for (const k of [-1, 1]) {
      const mid = (panel + .5) * PANEL, c = y0 + HEM + (m + .5) * PITCH;
      for (const [u, v0, v1] of [[1, 0, 0], [1, .003, .034], [1, -.003, -.034], [0, .036, .062], [0, -.036, -.062]] as const) {
        const q = [at(mid + k * u, c + v0 - .0035, -.0012), at(mid + k * (u + 1), c + v1 - .0035, -.0012), at(mid + k * (u + 1), c + v1 + .0035, -.0012), at(mid + k * u, c + v0 + .0035, -.0012)];
        twigs.push(k > 0 ? q : q.reverse());
      }
    }
    b.add('twigs', quadMesh(twigs), 'hook', { shade: 1.12 });
  }
  if (cover) b.add('seams', quadMesh([PANEL, PANEL * 2].map((k) => {
    const strip = ([dx, y]: readonly [number, number]): Vector3Tuple => { const [x, , z] = at(k, y, -.0012); return [x + dx, y, z]; };
    return ([[-.0022, y0], [.0022, y0], [.0022, top], [-.0022, top]] as const).map(strip);
  })), 'ground', { shade: .7 });
  b.add('pole', rod([-W / 2 - .03, top + .006, -.004], [W / 2 + .03, top + .006, -.004], .0125, 8), 'bamboo');
  b.add('pole_loops', combine([-W * .4, 0, W * .4].map((x) => box([.02, .03, .03], [x, top + .006, -.004]))), 'main');
  if (p.fringe) b.add('fringe', combine(Array.from({ length: 16 }, (_, i) => {
    const c = (i + .5) * cols / 16, k = Math.floor(c);
    const [x, y, z] = at(k, y0, .002), [x1, , z1] = at(k + 1, y0, .002), t = c - k;
    const px = x + (x1 - x) * t, pz = z + (z1 - z) * t;
    return loft([{ at: [px, y + .004, pz], rx: .004, ry: .002 }, { at: [px + (i % 3 - 1) * .004, 0, pz], rx: .01, ry: .003 }], { sides: 3, capStart: false, capEnd: false });
  })), 'hook', { shade: .9 });
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
