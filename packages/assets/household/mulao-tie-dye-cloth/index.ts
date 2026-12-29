/**
 * Mulao tie-dye cloth (仫佬族扎染布) from Luocheng: two widths of homespun joined
 * down the middle, stitched into a net of lozenges around a ring, then dyed.
 * Sources: ./culture.md
 *
 * Meters, Y up, front +Z. The pattern is laid out on a unit square centred on 0.
 */
import { Color } from 'three';
import {
  AssetBuilder, box, combine, defineParams, peggedCloth, rack, resolveParams,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'mulao-tie-dye-cloth', version: '0.1.0', category: 'household', ethnicGroups: ['mulao'],
  name: { zh: '仫佬族扎染布', en: 'Mulao tie-dye cloth' },
  summary: {
    zh: '广西罗城的仫佬族把自纺自织的土布画上图样，沿着线条对折，在折痕边再折起一道小边，用棉线缝紧，然后放进蓝靛缸里染。拆线以后，每道缝都变成两排白点夹着一条深线。这块布用这样的缝排成菱形网，中央围一个圆，格子里满是扎出来的小花。',
    en: 'The Mulao of Luocheng, Guangxi, draw a pattern on homespun cloth, fold it along each line, turn up a narrow edge and sew it tight with cotton thread. Then it goes into the indigo vat. When the thread comes out, every seam has become two rows of pale dots with a dark line between. On this cloth the seams make a net of lozenges around a ring, and small tied flowers fill the spaces.',
  },
  tags: ['广西', '罗城', '扎染', '缝扎', '蓝靛', '土布', 'Guangxi', 'Luocheng', 'tie-dye', 'stitch resist', 'indigo', 'homespun'],
  dimensions: [1.05, 0.879, 0.3], triangleBudget: 3000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  size: {
    type: 'range', default: .75, min: .5, max: 1.1, step: .05, unit: 'm', affects: 'geometry', label: { zh: '边长', en: 'Side' },
    describe: { zh: '实物没有记录尺寸，0.75 米按两幅窄土布相拼估计。', en: 'No size is recorded. 0.75 m is an estimate for two narrow widths of homespun side by side.' },
  },
  folds: {
    type: 'range', default: 2, min: 0, max: 2, step: 1, affects: 'geometry', label: { zh: '布面褶皱', en: 'Folds' },
    describe: { zh: '晾挂时布面的起伏，选 0 就是平展的。', en: 'Waves in the hanging cloth. Zero leaves it flat.' },
  },
  dyeColor: { type: 'color', default: '#363a48', label: { zh: '蓝靛', en: 'Indigo' }, describe: { zh: '照片上的旧布已近灰黑，新染的更蓝。', en: 'The old cloth in the photograph has turned nearly black. Fresh dye is bluer.' } },
  clothColor: { type: 'color', default: '#dcc6a0', label: { zh: '土布', en: 'Homespun' }, describe: { zh: '缝扎处没有染上的布色。', en: 'Bare cloth where the stitches kept the dye out.' } },
  woodColor: { type: 'color', default: '#7a5a3a', label: { zh: '晾架', en: 'Drying rack' }, describe: { zh: '晾架和夹子，只作展示。', en: 'Rack and pegs, for display only.' } },
});

export type MulaoTieDyeClothParams = ParamValues<typeof params>;
export const presets = {
  aged: {}, fresh: { dyeColor: '#22386a', clothColor: '#e8e6da' },
} satisfies Record<string, Partial<MulaoTieDyeClothParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  aged: { zh: '旧布', en: 'Aged cloth' }, fresh: { zh: '新染', en: 'Freshly dyed' },
};

const RING = .135, NET = .4;
const polar = (r: number, a: number, [x, y]: Point2 = [0, 0]): Point2 => [x + Math.cos(a) * r, y + Math.sin(a) * r];

/** Convex, counter-clockwise polygons on a half-dyed ground: bare cloth, and the dark dye that gathers around the ties. */
function dyed() {
  const bare: Point2[][] = [], dark: Point2[][] = [];
  /** One sewn fold: a dark crease with a row of dots on each side. */
  const seam = ([x0, y0]: Point2, [x1, y1]: Point2) => {
    const l = Math.hypot(x1 - x0, y1 - y0), n = Math.round(l / .049), ux = (x1 - x0) / l, uy = (y1 - y0) / l;
    const at = (t: number, k: number): Point2 => [x0 + ux * t * l + uy * k, y0 + uy * t * l - ux * k];
    const cuts = Math.ceil(l / .2);
    for (let i = 0; i < cuts; i++) dark.push([at((i + 1) / cuts, -.0045), at((i + 1) / cuts, .0045), at(i / cuts, .0045), at(i / cuts, -.0045)].reverse() as Point2[]);
    for (let i = 0; i < n; i++) for (const m of [-1, 1]) {
      const [a, c] = [(i + .08) / n, (i + .92) / n], q = [at(a, m * .0022), at(c, m * .0022), at(c, m * .0165), at(a, m * .0165)];
      bare.push(m > 0 ? q.reverse() : q);
    }
  };
  /** A pinch of cloth bound round: petals of bare cloth in a dark, uneven patch. */
  const flower = (x: number, y: number, r: number, turn: number) => {
    const c: Point2 = [x, y];
    dark.push(Array.from({ length: 5 }, (_, i) => polar(r * (i % 2 ? 1.15 : 1.5), turn + i * Math.PI * .4, c)));
    for (let i = 0; i < 6; i++) {
      const a = turn + (i + [0, .18, -.1, .12, -.16, .06][i]!) / 6 * Math.PI * 2, k = [1.3, .92, 1.15, 1, 1.35, .88][i]!;
      bare.push([polar(r * .28, a, c), polar(r * .78, a - .36, c), polar(r * k, a, c), polar(r * .78, a + .36, c)]);
    }
  };

  // The ring in the middle, sewn the same way, with a dark heart.
  const N = 26;
  // The heart is cut into upright strips, so that it can follow the folds.
  const W = 9, R = RING + .003, edge = (i: number): Point2 => polar(R, Math.PI * (1 - i / W));
  for (let i = 0; i < W; i++) {
    const [[x0, y0], [x1, y1]] = [edge(i), edge(i + 1)];
    dark.push([[x0, -y0], [x1, -y1], [x1, y1], [x0, y0]]);
  }
  for (let i = 0; i < N; i++) {
    const [a, c] = [(i + .08) / N * Math.PI * 2, (i + .92) / N * Math.PI * 2];
    for (const [r0, r1] of [[RING - .0165, RING - .0022], [RING + .0022, RING + .0165]] as const) bare.push([polar(r0, a), polar(r1, a), polar(r1, c), polar(r0, c)]);
  }
  for (let q = 0; q < 4; q++) {
    const turn = q * Math.PI / 2, [co, si] = [Math.round(Math.cos(turn)), Math.round(Math.sin(turn))];
    const at = (x: number, y: number): Point2 => [x * co - y * si, x * si + y * co];
    // From the ring to the corner, broken where the long seams cross it.
    const d = (r: number): Point2 => at(r * Math.SQRT1_2, r * Math.SQRT1_2), cross = NET / Math.SQRT2;
    seam(d(RING + .022), d(cross - .018)); seam(d(cross + .018), d(.69));
    // One long seam to each side, running past its neighbors to the edge of the cloth.
    seam(at(.49, NET - .49), at(NET - .49, .49));
    // Flowers: three in each quarter of the lozenge, three on either side of each corner, one at the middle of each side.
    const f = (x: number, y: number, r: number, i: number) => flower(...at(x, y), r, turn + i * .7);
    f(0, .305, .041, 0); f(-.075, .212, .037, 1); f(.075, .212, .037, 2);
    f(0, .462, .03, 3);
    for (const m of [-1, 1] as const) {
      const g = (x: number, y: number, r: number, i: number) => m > 0 ? f(x, y, r, i) : f(y, x, r, i + 4);
      g(.168, .318, .036, 1); g(.185, .435, .042, 2); g(.302, .425, .043, 3);
    }
  }
  return { bare, dark };
}

export function createAsset(input: Partial<MulaoTieDyeClothParams> = {}) {
  const p = resolveParams(params, input), S = p.size, r = .011, THICK = .0014, BAR = S + .11;
  const half = new Color(p.dyeColor).lerp(new Color(p.clothColor), .4);
  const b = new AssetBuilder(meta.id).zone('indigo', p.dyeColor).zone('bare', p.clothColor).zone('haze', '#' + half.getHexString()).zone('wood', p.woodColor);
  const { cloth, print } = peggedCloth(S, BAR, r + THICK / 2, p.folds, .013, THICK);
  b.add('cloth', cloth, 'haze');
  const { bare, dark } = dyed();
  b.add('dye', print(dark, .0012), 'indigo');
  b.add('resist', print(bare, .003), 'bare');
  // The join between the two widths, sewn with undyed thread.
  b.add('join', print(Array.from({ length: 6 }, (_, i): Point2[] => {
    const [y0, y1] = [-.495 + i * .165, -.495 + (i + 1) * .165 - .006];
    return [[-.0016, y0], [.0016, y0], [.0016, y1], [-.0016, y1]];
  }), .0038), 'bare', { shade: 1.08 });
  b.add('drying_rack', rack(S + .2, BAR, .3, r), 'wood');
  b.add('pegs', combine([-.46, -.16, .16, .46].map(u => box([.014, .05, .034], [u * S, BAR - .006, .002]))), 'wood', { shade: 1.3 });
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
