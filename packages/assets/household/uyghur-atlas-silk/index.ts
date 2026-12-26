/**
 * Uyghur atlas silk (艾德莱斯绸): a narrow bolt of warp ikat hung over a rail.
 * The warp is tied and dyed before weaving, so every colour runs along the
 * cloth and ends in ragged tips. The model paints it the same way, warp band by
 * warp band. Sources: ./culture.md
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, extrudeSide, hash2, quadMesh, rack, resolveParams, rod,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-atlas-silk', version: '0.3.0', category: 'household', ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族艾德莱斯绸', en: 'Uyghur atlas silk' },
  nativeName: 'ئەتلەس',
  summary: {
    zh: '和田、喀什的织工先把经线一段段扎起来染色，再上机织。染液顺着丝线洇开，花纹的边便像羽毛一样参差。一匹绸只有四十厘米宽，梳子、巴旦木和热瓦普琴，都拉成了长长的样子。',
    en: 'Weavers in Hotan and Kashgar tie and dye the warp section by section before it goes on the loom. The dye creeps along the threads, so every pattern ends in feathery edges. The cloth is only forty centimetres wide, and its combs, almonds and lutes are drawn out long and slender.',
  },
  tags: ['新疆', '和田', '喀什', '丝绸', '扎经染色', '织物', 'Xinjiang', 'Hotan', 'Kashgar', 'silk', 'ikat', 'weaving'],
  dimensions: [0.68, 1.584, 0.3], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  pattern: {
    type: 'choice', default: 'almond', options: ['almond', 'comb', 'lute', 'lattice'], affects: 'geometry',
    label: { zh: '纹样', en: 'Pattern' },
    optionLabels: { almond: { zh: '巴旦木', en: 'Almonds' }, comb: { zh: '木梳', en: 'Combs' }, lute: { zh: '热瓦普琴', en: 'Lutes' }, lattice: { zh: '方格菱花', en: 'Squares and diamonds' } },
    describe: { zh: '取自果实、梳子或乐器的传统题材，或方格与菱形交替的几何纹。', en: 'Traditional subjects taken from fruit, combs or instruments, or rows of squares and diamonds.' },
  },
  width: {
    type: 'range', default: .4, min: .3, max: .42, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '幅宽', en: 'Loom width' },
    describe: { zh: '多为 40 厘米左右；19 世纪一匹和田绸只有 30.5 厘米。', en: 'Usually about 40 cm; one nineteenth-century Hotan length is only 30.5 cm.' },
  },
  length: {
    type: 'range', default: 1.45, min: 1, max: 1.7, step: .05, unit: 'm', affects: 'geometry',
    label: { zh: '垂下的长度', en: 'Hanging length' },
    describe: { zh: '从横杆垂到下摆的长度。', en: 'Length from the rail to the lower edge.' },
  },
  folds: {
    type: 'range', default: 2, min: 0, max: 4, step: 1, affects: 'geometry',
    label: { zh: '褶皱', en: 'Folds' },
    describe: { zh: '下摆起伏的褶数，零就是平展的。', en: 'Number of soft folds towards the lower edge. Zero hangs flat.' },
  },
  fringe: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '经线头', en: 'Warp ends' },
    describe: { zh: '下机后留在布边的经线。', en: 'Loose warp threads left at the end of the cloth.' },
  },
  silkColor: { type: 'color', default: '#e3b233', label: { zh: '底色', en: 'Ground' }, describe: { zh: '花纹之间的底色。', en: 'Colour between the patterns.' } },
  colorA: { type: 'color', default: '#b8283a', label: { zh: '主色', en: 'Main colour' }, describe: { zh: '主要花纹和布边的颜色。', en: 'Main pattern and selvedges.' } },
  colorB: { type: 'color', default: '#2f7d4f', label: { zh: '配色', en: 'Second colour' }, describe: { zh: '花纹的外圈和间条。', en: 'Outer rings and side stripes.' } },
  colorC: { type: 'color', default: '#f0e9da', label: { zh: '花心', en: 'Core' }, describe: { zh: '花纹中心的颜色。', en: 'Centre of each motif.' } },
  woodColor: { type: 'color', default: '#805a38', label: { zh: '木架', en: 'Stand' }, describe: { zh: '陈列用的木架。', en: 'Wooden stand for display.' } },
});

export type UyghurAtlasSilkParams = ParamValues<typeof params>;
export const presets = {
  yellow: {},
  black: { pattern: 'lute', silkColor: '#efe8d8', colorA: '#1d1b20', colorB: '#4a4550', colorC: '#a5303a' },
  red: { pattern: 'comb', silkColor: '#b3243a', colorA: '#f1e6cf', colorB: '#d9a02f', colorC: '#25603f' },
  lattice: { pattern: 'lattice', width: .3, silkColor: '#efe8d6', colorA: '#7a1f35', colorB: '#2c4a86', colorC: '#dcae2c' },
  blue: { silkColor: '#27408b', colorA: '#d77f9b', colorB: '#efe6da', colorC: '#7c2038' },
} satisfies Record<string, Partial<UyghurAtlasSilkParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  yellow: { zh: '黄艾德莱斯', en: 'Yellow' }, black: { zh: '黑艾德莱斯', en: 'Black' }, red: { zh: '红艾德莱斯', en: 'Red' }, lattice: { zh: '和田方格', en: 'Hotan squares' }, blue: { zh: '蓝底', en: 'Blue ground' },
};

type Zone = 'silk' | 'main' | 'second' | 'core';
/** A dyed stretch of one warp band, as fractions of the repeat. */
type Stretch = readonly [from: number, to: number, zone: Zone];

/** Stretches of the warp band `d` places from the middle of a motif, later ones on top. */
const MOTIFS: Record<'almond' | 'comb' | 'lute' | 'lattice', (d: number) => Stretch[]> = {
  almond: d => {
    const ring = (half: number[], zone: Zone): Stretch[] => half[d] ? [[.5 - half[d]!, .5 + half[d]!, zone]] : [];
    return [...ring([.45, .43, .38, .29, .14], 'second'), ...ring([.36, .33, .26, .15], 'main'), ...ring([.17, .12], 'core'),
      ...(d === 5 ? [[-.16, .16, 'main'], [-.06, .06, 'core']] as Stretch[] : [])];
  },
  comb: d => [
    ...(d < 5 ? [[.2, .36, 'main'], [.36, d % 2 ? .44 : .74 - d * .02, 'main']] as Stretch[] : []),
    ...(d < 4 ? [[.25, .31, 'core']] as Stretch[] : []),
    ...(d < 3 ? [[.88 - (3 - d) * .035, .88 + (3 - d) * .035, 'second']] as Stretch[] : []),
    ...(d === 5 ? [[.12, .8, 'second']] as Stretch[] : []),
  ],
  // Squares with a diamond at the heart, between rows of larger diamonds that straddle the columns.
  lattice: d => {
    const heart = [.13, .08][d], big = [0, 0, 0, .09, .15, .2][d]!;
    return [d < 5 ? [.05, .49, 'main'] : [.07, .47, 'core'], ...(heart ? [[.27 - heart, .27 + heart, 'core']] as Stretch[] : []),
      ...(d === 0 ? [[.27 - .05, .27 + .05, 'second']] as Stretch[] : []),
      ...(big ? [[.77 - big, .77 + big, 'second']] as Stretch[] : []), ...(d === 5 ? [[.77 - .06, .77 + .06, 'main']] as Stretch[] : [])];
  },
  lute: d => {
    const h = [.15, .14, .11, .05][d];
    return [...(d === 0 ? [[.3, .86, 'main']] as Stretch[] : []), ...(d === 1 ? [[.42, .5, 'main'], [.78, .9, 'main']] as Stretch[] : []),
      ...(h ? [[.24 - h, .24 + h, 'main']] as Stretch[] : []), ...(d < 2 ? [[.24 - .07 + d * .02, .24 + .07 - d * .02, 'core']] as Stretch[] : []),
      ...(d === 5 ? [[.1, .62, 'second']] as Stretch[] : []), ...(d === 4 ? [[.68, .92, 'second']] as Stretch[] : [])];
  },
};

export function createAsset(input: Partial<UyghurAtlasSilkParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('silk', p.silkColor).zone('main', p.colorA).zone('second', p.colorB).zone('core', p.colorC).zone('wood', p.woodColor);
  // Two motifs of 11 warp bands and a narrow selvedge on each side.
  const WIDTH = p.width, EDGE = .008, BANDS = 22, H = p.length, BAR = H + .12, r = .0125, THICK = .0012, REPEATS = p.pattern === 'lattice' ? 4 : 3;
  const xs = [-WIDTH / 2, ...Array.from({ length: BANDS + 1 }, (_, i) => -WIDTH / 2 + EDGE + i * (WIDTH - EDGE * 2) / BANDS), WIDTH / 2];
  const bottom = BAR - H;
  // Folds open out in straight lines from the rail, so each band stays a flat strip.
  const at = (x: number, y: number, back = false): Vector3Tuple =>
    [x, y, r + (p.folds ? Math.sin((x / WIDTH + .5) * Math.PI * 2 * p.folds) * .02 * (BAR - y) / H : 0) + (back ? 0 : THICK)];

  const quads: Record<Zone, Vector3Tuple[][]> = { silk: [], main: [], second: [], core: [] };
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = xs[i]!, x1 = xs[i + 1]!, dyed: Stretch[] = [[0, REPEATS, 'silk']];
    if (i === 0 || i === xs.length - 2) dyed.push([0, REPEATS, 'main']);
    else {
      const d = Math.abs((i - 1) % 11 - 5);
      for (let n = -1; n <= REPEATS; n++) MOTIFS[p.pattern](d).forEach(([f, t, z], k) => {
        // Dye creeps unevenly: neighbouring bands end at different heights. Both motifs match.
        const ragged = (s: number) => (d % 2 ? .022 : -.018) + (hash2(d * 7 + k, s, 39) - .5) * .03;
        dyed.push([n + f - ragged(1), n + t + ragged(2), z]);
      });
    }
    const cuts = [...new Set(dyed.flatMap(([f, t]) => [f, t]).filter(v => v === 0 || v === REPEATS || (v > .05 && v < REPEATS - .05)))].sort((u, v) => u - v);
    // Every cut in a band slants the same way, so neighbours interlock like teeth and never cross.
    // The lute needs a clear outline, so its teeth are shorter.
    const place = (i - 1) % 11 - 5, selvedge = i === 0 || i === xs.length - 2;
    const slant = selvedge ? 0 : Math.sign(place) * (place % 2 ? -1 : 1) * (p.pattern === 'lute' ? .012 : .035);
    const cutAt = (v: number, side: number) => bottom + (v <= 0 || v >= REPEATS ? v : Math.min(REPEATS, Math.max(0, v + slant * side))) / REPEATS * H;
    let start = 0, zone: Zone | undefined;
    const paint = (to: number) => {
      if (!zone || to - start < 1e-6) return;
      const a0 = cutAt(start, -1), a1 = cutAt(start, 1), c0 = cutAt(to, -1), c1 = cutAt(to, 1);
      quads[zone].push([at(x0, a0), at(x1, a1), at(x1, c1), at(x0, c0)], [at(x1, a1, true), at(x0, a0, true), at(x0, c0, true), at(x1, c1, true)]);
    };
    for (let c = 0; c < cuts.length - 1; c++) {
      const m = (cuts[c]! + cuts[c + 1]!) / 2;
      const next = dyed.filter(([f, t]) => m > f && m < t).at(-1)![2];
      if (next !== zone) { paint(cuts[c]!); start = cuts[c]!; zone = next; }
    }
    paint(REPEATS);
    quads.silk.push([at(x0, bottom, true), at(x1, bottom, true), at(x1, bottom), at(x0, bottom)]);
  }
  for (const k of [-1, 1]) {
    const x = k * WIDTH / 2, q = [at(x, bottom), at(x, bottom, true), at(x, BAR, true), at(x, BAR)];
    quads.main.push(k > 0 ? q : q.reverse());
  }
  b.add('silk_ground', quadMesh(quads.silk), 'silk');
  b.add('dyed_main', quadMesh(quads.main), 'main');
  b.add('dyed_second', quadMesh(quads.second), 'second');
  b.add('dyed_core', quadMesh(quads.core), 'core');

  // The cloth passes over the rail and a short end hangs behind.
  const arc = (q: number): Point2[] => Array.from({ length: 7 }, (_, i) => [Math.cos(i / 6 * Math.PI) * q, BAR + Math.sin(i / 6 * Math.PI) * q]);
  const tail = BAR - .3;
  b.add('silk_over_rail', extrudeSide([...arc(r + THICK), [-r - THICK, tail], [-r, tail], ...arc(r).reverse()], WIDTH), 'silk');
  b.add('stand', rack(.58, BAR, .3), 'wood');
  if (p.fringe) b.add('warp_ends', combine(Array.from({ length: 20 }, (_, i) => {
    const x = -WIDTH / 2 + .012 + i * (WIDTH - .024) / 19, [, y, z] = at(x, bottom);
    return rod([x, y + .001, z - THICK / 2], [x + (hash2(i, 3, 39) - .5) * .008, y - .035 - hash2(i, 5, 39) * .015, z - THICK / 2], .0014, 3);
  })), 'main');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
