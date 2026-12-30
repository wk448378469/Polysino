/**
 * Pumi striped sash (普米族彩条腰带): a wide woven wool band wound round the waist,
 * its colored stripes standing upright, the fringe of the free end hanging at one side.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The wearer faces +Z.
 */
import { BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, quadMesh, resolveParams, rod,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'pumi-striped-sash', version: '0.1.0', category: 'adornment', ethnicGroups: ['pumi'],
  name: { zh: '普米族彩条腰带', en: 'Pumi striped sash' },
  summary: {
    zh: '云南宁蒗、永胜一带的普米族妇女，用一条宽宽的羊毛带子束腰。带子上织着红、黄、绿、蓝的条纹，一圈圈缠紧以后，条纹都竖了起来。带头留着线穗，垂在身侧。',
    en: 'Pumi women of Ninglang and Yongsheng in Yunnan bind the waist with a wide woolen sash. It is woven with red, yellow, green and blue stripes, which stand upright once the band is wound on. A fringe at the free end hangs at the side.',
  },
  tags: ['云南', '宁蒗', '永胜', '兰坪', '氆氇', '羊毛', '麻布', '腰饰', 'Yunnan', 'Ninglang', 'wool', 'weaving', 'belt'],
  dimensions: [0.32, 0.27, 0.23], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  cloth: {
    type: 'choice', default: 'striped', options: ['striped', 'plain'], affects: 'geometry',
    optionLabels: { striped: { zh: '彩条羊毛', en: 'Striped wool' }, plain: { zh: '本色粗布', en: 'Undyed cloth' } },
    label: { zh: '料子', en: 'Cloth' },
    describe: { zh: '彩条羊毛带平整地缠在腰上；本色粗布带较软，缠出一道道横褶。', en: 'The striped wool lies flat round the waist. The undyed cloth is softer and winds into creases.' },
  },
  width: {
    type: 'range', default: .18, min: .14, max: .22, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '带宽', en: 'Width' },
    describe: { zh: '带子的宽度，也就是缠好后的高度。', en: 'Width of the band, which is its height once wound on.' },
  },
  fringe: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '线穗', en: 'Fringe' },
    describe: { zh: '带头的线穗垂在身侧，也可以掖进去。', en: 'The fringe of the free end hangs at the side, or is tucked away.' },
  },
  redColor: { type: 'color', default: '#6b2632', label: { zh: '底色条', en: 'Red stripes' }, describe: { zh: '最多的暗红色条。', en: 'Dark red, the most frequent stripe.' } },
  blueColor: { type: 'color', default: '#3f8d9b', label: { zh: '蓝条', en: 'Blue stripes' }, describe: { zh: '夹在暖色中间的蓝色窄条。', en: 'Narrow blue stripes between the warm colors.' } },
  yellowColor: { type: 'color', default: '#cc7a2d', label: { zh: '黄条', en: 'Yellow stripes' }, describe: { zh: '橙黄色宽条，中间有深色细线。', en: 'Broad orange-yellow stripes with thin dark lines.' } },
  greenColor: { type: 'color', default: '#7c7d30', label: { zh: '绿条', en: 'Green stripes' }, describe: { zh: '黄绿色条。', en: 'Olive green stripes.' } },
  purpleColor: { type: 'color', default: '#9a68b4', label: { zh: '紫条', en: 'Purple stripes' }, describe: { zh: '点缀用的淡紫色窄条。', en: 'A few narrow stripes of light purple.' } },
  plainColor: { type: 'color', default: '#c9bda8', label: { zh: '本色布', en: 'Undyed cloth' }, describe: { zh: '本色粗布款的颜色，也是线穗的颜色。', en: 'Color of the undyed sash and of the fringe.' } },
});

export type PumiStripedSashParams = ParamValues<typeof params>;
export const presets = {
  striped: {}, plain: { cloth: 'plain' }, tucked: { fringe: false },
} satisfies Record<string, Partial<PumiStripedSashParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  striped: { zh: '彩条', en: 'Striped' }, plain: { zh: '本色粗布', en: 'Undyed' }, tucked: { zh: '线穗掖起', en: 'Fringe tucked in' },
};

type Zone = 'red' | 'blue' | 'yellow' | 'green' | 'purple' | 'plain';
/** One run of stripes in the order seen on the museum sash: color and relative width. */
const RUN: readonly (readonly [Zone, number])[] = [
  ['red', 25], ['blue', 22], ['yellow', 42], ['blue', 18], ['red', 55], ['blue', 10], ['yellow', 25], ['blue', 16], ['green', 26],
  ['red', 32], ['green', 14], ['purple', 20], ['blue', 24], ['yellow', 42], ['red', 14], ['purple', 20], ['blue', 14],
];
const RX = .148, RZ = .104, THICK = .003, PEEK = .008;

/** Angle on the waist ellipse at a share of its girth, measured from the front toward +X. */
const angles = (() => {
  const n = 720, sum = [0];
  for (let i = 1; i <= n; i++) {
    const a = ((i - .5) / n) * 2 * Math.PI;
    sum.push(sum[i - 1]! + Math.hypot(RX * Math.cos(a), RZ * Math.sin(a)));
  }
  return (share: number) => {
    const s = (((share % 1) + 1) % 1) * sum[n]!;
    let i = 1;
    while (sum[i]! < s) i++;
    return ((i - 1 + (s - sum[i - 1]!) / (sum[i]! - sum[i - 1]!)) / n + Math.floor(share)) * 2 * Math.PI;
  };
})();

export function createAsset(input: Partial<PumiStripedSashParams> = {}) {
  const p = resolveParams(params, input), plain = p.cloth === 'plain', W = p.width;
  const b = new AssetBuilder(meta.id).zone('red', p.redColor).zone('blue', p.blueColor).zone('yellow', p.yellowColor)
    .zone('green', p.greenColor).zone('purple', p.purpleColor).zone('plain', p.plainColor).zone('line', '#271a1e');

  // Woven wool lies nearly flat; the soft plain cloth creases as it is wound.
  const rows = plain ? [0, .1, .22, .36, .5, .62, .78, .9, 1] : [0, .5, 1];
  const swell = (v: number, a: number) => plain
    ? (rows.indexOf(v) % 2 ? .0035 + .003 * Math.sin(2 * a + v * 14) : .001 * Math.sin(3 * a + v * 9))
    : .003 * (2 * v - 1) ** 2;
  const at = (share: number, v: number, off: number, level?: number): Vector3Tuple => {
    const a = angles(share), r = off + swell(v, a);
    const slant = plain && v > 0 && v < 1 ? .035 * Math.sin(a + v * 11) : 0, y = level ?? (v + slant) * W;
    return [(RX + r) * Math.sin(a), y, (RZ + r) * Math.cos(a)];
  };
  /** Stripe edges between two shares of the girth, starting at a given place in the run. */
  const stripes = (from: number, to: number, shift: number) => {
    if (plain) {
      const n = Math.max(3, Math.round((to - from) * 36));
      return Array.from({ length: n }, (_, i) => ({ zone: 'plain' as Zone, a: from + (to - from) * i / n, c: from + (to - from) * (i + 1) / n }));
    }
    // Three runs go once round the waist.
    const unit = 1 / (3 * RUN.reduce((s, [, w]) => s + w, 0)), out: { zone: Zone; a: number; c: number }[] = [];
    for (let s = from, i = shift; s < to - 1e-6; i++) {
      const [zone, w] = RUN[i % RUN.length]!, c = to - s - w * unit < .003 ? to : s + w * unit;
      // Broad stripes are divided so that they follow the round of the waist.
      const n = Math.ceil((c - s) / .02);
      for (let k = 0; k < n; k++) out.push({ zone, a: s + (c - s) * k / n, c: s + (c - s) * (k + 1) / n });
      s = c;
    }
    return out;
  };
  const cells: Record<Zone, Vector3Tuple[][]> = { red: [], blue: [], yellow: [], green: [], purple: [], plain: [] };
  const lines: Vector3Tuple[][] = [];
  const skin = (list: ReturnType<typeof stripes>, off: number, inside: number) => {
    for (const { zone, a, c } of list) {
      const put = cells[zone];
      rows.slice(1).forEach((v1, i) => put.push([at(a, rows[i]!, off), at(c, rows[i]!, off), at(c, v1, off), at(a, v1, off)]));
      put.push([at(a, 1, off), at(c, 1, off), at(c, 1, inside), at(a, 1, inside)], [at(a, 0, inside), at(c, 0, inside), at(c, 0, off), at(a, 0, off)]);
      if (zone === 'yellow') {
        const m = (a + c) / 2, h = .0011;
        rows.slice(1).forEach((v1, i) => lines.push([at(m - h, rows[i]!, off + .0005), at(m + h, rows[i]!, off + .0005), at(m + h, v1, off + .0005), at(m - h, v1, off + .0005)]));
      }
    }
  };
  skin(stripes(0, 1, 0), THICK, -THICK);
  // The turn beneath shows as a narrow step along the lower edge, its stripes out of line.
  for (const { zone, a, c } of stripes(0, 1, 5)) cells[zone].push(
    [at(a, 0, 0, -PEEK), at(c, 0, 0, -PEEK), at(c, 0, 0), at(a, 0, 0)],
    [at(a, 0, -THICK, -PEEK), at(c, 0, -THICK, -PEEK), at(c, 0, 0, -PEEK), at(a, 0, 0, -PEEK)],
  );
  const inner = stripes(0, 1, 0).flatMap(({ a, c }) => [
    [at(a, 1, -THICK), at(c, 1, -THICK), at(c, 0, -THICK, -PEEK), at(a, 0, -THICK, -PEEK)] as Vector3Tuple[],
  ]);
  // The last turn ends at the wearer's right side, over the one below.
  const end = [-.36, -.17] as const, top = THICK * 2;
  skin(stripes(end[0], end[1], 9), top, THICK);
  const edge = rows.slice(1).flatMap((v1, i) => {
    const v0 = rows[i]!, q = (s: number): Vector3Tuple[] => [at(s, v0, top), at(s, v0, THICK), at(s, v1, THICK), at(s, v1, top)];
    return [q(end[1]), q(end[0]).reverse()];
  });

  const names: Record<Zone, string> = { red: 'red_stripes', blue: 'blue_stripes', yellow: 'yellow_stripes', green: 'green_stripes', purple: 'purple_stripes', plain: 'plain_sash' };
  for (const zone of Object.keys(cells) as Zone[]) if (cells[zone].length) b.add(names[zone], quadMesh(cells[zone]), zone);
  if (lines.length) b.add('dark_lines', quadMesh(lines), 'line');
  b.add('inside', quadMesh(inner), plain ? 'plain' : 'red', { shade: .72 });
  b.add('end_edge', quadMesh(edge), plain ? 'plain' : 'red', { shade: .85 });
  if (p.fringe) {
    // Loose warp threads leave the cut edge at different heights and fall together.
    const threads: BufferGeometry[] = [];
    for (let i = 0; i < 11; i++) {
      const y = W * (.05 + .085 * i), s = end[1] + .0015 + .0021 * i, out = top + .0012 + .0002 * (i % 3), low = -.075 - .012 * ((i * 7) % 5) / 4;
      const a = at(end[1] - .002, y / W, out, y), c = at(s, Math.max(0, y / W - .2), out + .002, Math.max(-PEEK, y - .036)), d = at(s + .001, 0, out + .003, low);
      threads.push(rod(a, c, .0013, 3), rod(c, d, .0013, 3, .0009));
    }
    b.add('fringe', combine(threads), 'plain');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
