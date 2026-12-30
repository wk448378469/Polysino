/**
 * Horsetail-embroidered baby carrier of the Shui (水族马尾绣背儿带): a T-shaped
 * cloth edged in red brocade, a butterfly on the upper part and a sun on the
 * tail, with two shoulder straps; or two medallions above a plain black tail.
 * Sources: ./culture.md
 */
import { ShapeGeometry, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, loft, quadMesh, rack, resolveParams, shapeFrom,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'shui-baby-carrier', version: '0.2.1', category: 'household', ethnicGroups: ['shui'],
  name: { zh: '水族马尾绣背带', en: 'Shui horsetail-embroidered baby carrier' },
  summary: {
    zh: '贵州三都的水族妇女挑出白马尾，缠上白丝线，做成又硬又亮的绣线。她们用它盘出蝴蝶、石榴的轮廓，再拿彩线把里头填满。相传有只大蝴蝶展翅替田埂上的娃娃挡过毒日头，所以背带中央总绣着它。头一个孩子出生，外婆便送来这样一条。',
    en: 'Shui women in Sandu, Guizhou, wrap strands of white horsetail in silk to make a cord that is stiff and bright. They couch it down in outlines and fill the shapes with coloured thread. In a local story a great butterfly once spread its wings to shade a baby from the fierce sun, so it is sewn at the heart of the carrier. A grandmother gives one when the first child is born.',
  },
  tags: ['贵州', '三都', '马尾绣', '蝴蝶', '石榴', '背儿带', '育婴', 'Guizhou', 'Sandu', 'embroidery', 'horsehair', 'butterfly', 'baby carrier'],
  dimensions: [0.96, 1.212, 0.34], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', default: 'butterfly', options: ['butterfly', 'medallion'], affects: 'geometry',
    label: { zh: '款式', en: 'Form' },
    optionLabels: { butterfly: { zh: '蝴蝶与太阳', en: 'Butterfly and sun' }, medallion: { zh: '团花回纹', en: 'Medallion and fret' } },
    describe: { zh: '上有蝴蝶、下有太阳的一种，或上下两块团花、尾布素黑的一种。', en: 'One with a butterfly above a sun, or one with two medallions and a plain black tail.' },
  },
  tail: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '背带尾', en: 'Tail panel' }, describe: { zh: '下半截的长片。蝴蝶款绣着太阳，团花款是素黑布。', en: 'The long lower panel: a sun on the butterfly form, plain black cloth on the medallion form.' } },
  coins: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '小铜片', en: 'Copper discs' }, describe: { zh: '钉在绣面上的「金钱」，寓意富贵，也说能辟邪。', en: 'Tiny discs called “money”, sewn on for wealth and to ward off harm.' } },
  clothColor: { type: 'color', default: '#86253f', label: { zh: '织锦边', en: 'Brocade' }, describe: { zh: '滚边和底布的红色织锦。', en: 'Red brocade of the backing and borders.' } },
  groundColor: { type: 'color', default: '#1d2b2b', label: { zh: '绣片底', en: 'Panel ground' }, describe: { zh: '绣片的深色底子。', en: 'Dark ground of the embroidered panels.' } },
  cordColor: { type: 'color', default: '#efe9da', label: { zh: '马尾线', en: 'Horsetail cord' }, describe: { zh: '缠了白丝的马尾。', en: 'Horsetail wrapped in white silk.' } },
  mainColor: { type: 'color', default: '#cf5636', label: { zh: '彩绣', en: 'Silk' }, describe: { zh: '填在轮廓里的橙红丝线。', en: 'Orange-red silk that fills the outlines.' } },
});

export type ShuiBabyCarrierParams = ParamValues<typeof params>;
export const presets = {
  red: {},
  orange: { clothColor: '#a9512c', groundColor: '#17181b', cordColor: '#e3d8c2', mainColor: '#b84a4a' },
  indigo: { clothColor: '#2b3350', groundColor: '#15181f', mainColor: '#b8457e' },
  upper: { tail: false },
  medallion: { form: 'medallion', clothColor: '#b98d5f', groundColor: '#17181b', cordColor: '#ddcfa6', mainColor: '#c5342b' },
} satisfies Record<string, Partial<ShuiBabyCarrierParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  red: { zh: '红锦背带', en: 'Red brocade' },
  orange: { zh: '橙锦背带', en: 'Orange brocade' },
  indigo: { zh: '青布背带', en: 'Indigo' },
  upper: { zh: '无尾背带', en: 'Without a tail' },
  medallion: { zh: '团花背带', en: 'Medallion carrier' },
};

/** A flat patch facing +Z. */
function shapeMesh(points: readonly Point2[], z: number): BufferGeometry {
  return new ShapeGeometry(shapeFrom(points)).translate(0, 0, z);
}

export function createAsset(input: Partial<ShuiBabyCarrierParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('cloth', p.clothColor).zone('ground', p.groundColor).zone('cord', p.cordColor)
    .zone('main', p.mainColor).zone('gold', '#d9a441').zone('copper', '#c98a4b').zone('wood', '#80603f').zone('fret', '#3f8a78').zone('plum', '#7b2f60');
  const medallion = p.form === 'medallion';
  const top = medallion ? (p.tail ? 1.23 : .76) : p.tail ? 1.14 : .56, bar = top + .045, F = .006;
  // Drawn in centimetres: x from the middle, y down from the top edge.
  const cm = (pts: readonly Point2[]): Point2[] => pts.map(([x, y]) => [x / 100, top - y / 100]);
  const side: Point2[] = medallion ? [[21.9, 0], [21.7, 36], [20.4, 40], [19, 46], [18.6, 68]] : [[28.5, 0], [28.3, 19], [24.5, 26], [22.8, 32], [21.5, 45.5]];
  const outline = (pts: readonly Point2[]) => cm([...pts, ...[...pts].reverse().map(([x, y]): Point2 => [-x, y])]);
  const panels = [extrudeFront(outline(side), F * 2)];
  if (p.tail) panels.push(extrudeFront(outline(medallion ? [[18.2, 67.5], [17.9, 115.1]] : [[21.5, 45], [20.2, 106]]), F * 2 - .001));
  b.add('panels', combine(panels), medallion ? 'ground' : 'cloth');

  type Zone = 'ground' | 'main' | 'gold' | 'cloth' | 'plum';
  const fill: Record<Zone, BufferGeometry[]> = { ground: [], main: [], gold: [], cloth: [], plum: [] };
  const cords: Vector3Tuple[][] = [], braid: Vector3Tuple[][] = [], coins: Vector3Tuple[][] = [];
  const at = (level: number) => F + .0008 + level * .0009;
  const patch = (pts: readonly Point2[], zone: Zone, level: number) => { fill[zone].push(shapeMesh(cm(pts), at(level))); };
  /** Couched line; each stretch is one flat strip. Width in centimetres. */
  const line = (pts: readonly Point2[], level: number, w = .4, closed = false, into = cords) => {
    const q = cm(pts), z = at(level) + .0005;
    for (let i = 0; i < q.length - (closed ? 0 : 1); i++) {
      const a = q[i]!, c = q[(i + 1) % q.length]!, d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
      const nx = (c[1] - a[1]) / d * w / 200, ny = -(c[0] - a[0]) / d * w / 200;
      into.push([[a[0] - nx, a[1] - ny, z], [a[0] + nx, a[1] + ny, z], [c[0] + nx, c[1] + ny, z], [c[0] - nx, c[1] - ny, z]]);
    }
  };
  const both = (pts: readonly Point2[], draw: (pts: Point2[]) => void) => { draw([...pts]); draw(pts.map(([x, y]) => [-x, y])); };
  const rect = (x: number, y: number, w: number, h: number): Point2[] => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
  const poly = (x: number, y: number, r: number, n: number, star = 1, a0 = 0): Point2[] => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2, q = i % 2 ? r * star : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  /** Running snail-shell scroll from one point to another. */
  const snails = (a: Point2, c: Point2, n: number, h: number): Point2[] => {
    const d = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / d, uy = (c[1] - a[1]) / d, s = d / n;
    return Array.from({ length: n }, (_, i) => ([[.02, 1], [.5, -1], [.95, -.35], [.62, .3]] as const).map(([u, v]): Point2 => [a[0] + ux * (i + u) * s - uy * v * h, a[1] + uy * (i + u) * s + ux * v * h])).flat();
  };

  if (medallion) {
    // Upper square: a pointed four-lobed medallion on black, framed on three sides by brocade.
    patch(rect(0, 4.2, 42, 6.8), 'cloth', 0);
    both([[14.4, 8.2], [21, 8.2], [20.8, 35.8], [14.4, 35.8]], (q) => patch(q, 'cloth', 0));
    line(snails([-20, 4.2], [20, 4.2], 7, 1.5), 0); both([[17.7, 9.4], [17.7, 34.8]], ([a, c]) => line(snails(a!, c!, 5, 1.5), 0));
    patch(rect(0, 22, 28, 27.4), 'ground', 0); line(rect(0, 22, 28, 27.4), 0, .35, true);
    const lobes = (y: number, w: number, h: number): Point2[] => Array.from({ length: 24 }, (_, i) => {
      const a = i / 24 * Math.PI * 2, q = [1, .84, .9, .95, .9, .84][i % 6]!;
      return [Math.sin(a) * w * q, y + Math.cos(a) * h * q];
    });
    patch(lobes(22, 13.2, 13), 'main', 1); line(lobes(22, 13.2, 13), 1, .3, true);
    patch(lobes(22, 10.4, 10.2), 'ground', 2); line(lobes(22, 10.4, 10.2), 2, .3, true);
    const petal = (x: number, y: number, a: number, l: number, w: number): Point2[] => ([[-l, 0], [-l * .4, -w], [l * .4, -w], [l, 0], [l * .4, w], [-l * .4, w]] as const).map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, d = a + Math.PI / 4;
      patch(petal(Math.cos(a) * 4.4, 22 + Math.sin(a) * 4.4, a, 2.2, 1.1), 'main', 3);
      patch(poly(Math.cos(d) * 6.4, 22 + Math.sin(d) * 6.4, 1.9, 10, .62, d), 'gold', 3);
      patch(poly(Math.cos(d) * 16.4, 22 + Math.sin(d) * 16, 1.7, 10, .62, d), 'gold', 1);
    }
    patch(poly(0, 22, 2, 8, .6), 'gold', 3);

    // Lower square: six petals joined in a ring on plum silk, with a key fret on all four sides.
    const Y = 52.3;
    patch(rect(0, Y, 27.6, 21.4), 'plum', 0); line(rect(0, Y, 27.6, 21.4), 0, .3, true);
    line(Array.from({ length: 24 }, (_, i): Point2 => { const a = i / 24 * Math.PI * 2, q = [.84, .95, 1, 1, 1, .95][i % 6]!; return [Math.cos(a) * 12.4 * q, Y + Math.sin(a) * 9.8 * q]; }), 0, .6, true, braid);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, at6 = (r: number, t: number): Point2 => [Math.cos(t) * r * 1.12, Y + Math.sin(t) * r];
      const [x, y] = at6(5.4, a + Math.PI / 6);
      patch(petal(x, y, a + Math.PI * 2 / 3, 2.8, 1), i % 2 ? 'gold' : 'ground', 1); line(petal(x, y, a + Math.PI * 2 / 3, 2.8, 1), 1, .3, true);
      patch(poly(...at6(6.2, a), .8, 6), 'ground', 2);
      patch(poly(...at6(8.6, a + Math.PI / 6), 1.1, 8, .6), 'gold', 1);
    }
    patch(poly(0, Y, 2.2, 10, .62), 'main', 1); line(poly(0, Y, 2.2, 10, .62), 1, .3, true);
    both([[12, Y - 8.9], [12, Y + 8.9]], (q) => { for (const [x, y] of q) patch(poly(x, y, 1.1, 8, .6), 'gold', 1); });
    const frets: Vector3Tuple[][] = [];
    const key = ([[0, 2.8], [0, 0], [3.4, 0], [3.4, 2.8], [1.6, 2.8], [1.6, 1.3]] as const);
    for (let i = 0; i < 7; i++) for (const y of [37.4, 64.2]) line(key.map(([u, v]): Point2 => [(i - 3.5) * 4.7 + .6 + u, y + v]), 0, .75, false, frets);
    for (let i = 0; i < 5; i++) both(key.map(([u, v]): Point2 => [14.9 + v, 41.9 + i * 4.3 + u]), (q) => line(q, 0, .75, false, frets));
    b.add('fret_border', quadMesh(frets), 'fret');
    if (p.tail) for (let i = 0; i < 12; i++) line([[(i - 5.5) * 3 - .8, 68.8], [(i - 5.5) * 3 + .8, 68.8]], -1, .25);
  } else {
  // A row of five squares, each edged with white, above one long strip.
  for (const i of [-2, -1, 0, 1, 2]) {
    const x = i * 11.3;
    patch(rect(x, 6.6, 8, 8.4), 'ground', 0); line(rect(x, 6.6, 7.2, 7.6), 0, .7, true);
    patch(rect(x, 6.6, 5.4, 5.8), 'main', 1); patch(poly(x, 6.6, 2.7, 8, i % 2 ? .5 : .78, Math.PI / 4), 'ground', 2);
    line(poly(x, 6.6, 1.5, 6), 2, .35, true);
  }
  patch(rect(0, 14.6, 52, 4.6), 'ground', 0); line(rect(0, 14.6, 52, 4.6), 0, .3, true);
  both([[2, 14.6], [25, 14.6]], ([a, c]) => line(snails(a!, c!, 5, 1.4), 0)); patch(poly(0, 14.6, 1.6, 8, .6), 'main', 1);
  // Side strips and corner gussets follow the narrowing waist.
  both([[16.2, 19.6], [19.4, 19.6], [18.6, 44], [15.4, 44]], (q) => { patch(q, 'ground', 0); line(q, 0, .3, true); line(snails([(q[0]![0] + q[1]![0]) / 2, 20.5], [(q[2]![0] + q[3]![0]) / 2, 43.4], 5, .95), 0); });
  both([[22, 20.2], [26, 20.2], [22, 28.5]], (q) => { patch(q, 'main', 0); line(q, 0, .35, true); });
  patch(rect(0, 42.4, 23, 3), 'ground', 0); line(snails([-11, 42.4], [11, 42.4], 6, .9), 0);

  // The great butterfly: scalloped wings and a pointed body, edged in gold braid.
  const heart: Point2[] = [[-14, 19.6], [14, 19.6], [12.4, 39.4], [-12.4, 39.4]];
  patch(heart, 'main', 0); line(heart, 0, .4, true);
  const edged = (pts: readonly Point2[], level: number) => { patch(pts, 'ground', level); line(pts, level, .6, true, braid); };
  both([[3, 25.6], [5.2, 21.6], [8.5, 20.4], [13.2, 20.6], [12.6, 23.6], [9.4, 24.4], [7.4, 27], [4, 27.6]], (q) => edged(q, 1));
  both([[3.8, 28.4], [8, 27.4], [12.6, 26.4], [11.8, 29.6], [9.6, 30.2], [8.4, 32.6], [5.6, 32.4], [3.4, 31.4]], (q) => edged(q, 1));
  edged([[0, 38.8], [-2.6, 37.8], [-5.2, 35.6], [-4.6, 33], [0, 33.6], [4.6, 33], [5.2, 35.6], [2.6, 37.8]], 1);
  edged([[0, 33.8], [-2.2, 30.8], [-3.6, 27.6], [-2.2, 24.6], [0, 23.4], [2.2, 24.6], [3.6, 27.6], [2.2, 30.8]], 2);
  both([[5, 26], [6.6, 23.6], [10.6, 21.8], [11.4, 22.8], [9.4, 23.2]], (q) => line(q, 1));
  both([[5, 30.8], [7.6, 31], [8.2, 29.2], [10.8, 27.8], [9.6, 28.8]], (q) => line(q, 1));
  both([[.3, 32], [.5, 28], [2.2, 26.6], [1.6, 25.4], [.5, 26.4]], (q) => line(q, 2));
  both([[.6, 37.4], [2.8, 36.4], [3.6, 34.8], [2.2, 35]], (q) => line(q, 1));
  both([[9.4, 36], [0, 0]], ([c]) => { patch(poly(c![0], c![1], 2.5, 10), 'ground', 1); line(poly(c![0], c![1], 2.1, 8), 1, .35, true); line(poly(c![0], c![1], 1, 6), 1, .35, true); });

  if (p.tail) {
    // On the tail a sun shelters the tree of life, among butterflies, gourds and thunder scrolls.
    const Y = 74.5, field: Point2[] = [[-16.2, 47], [16.2, 47], [15.4, 100.6], [-15.4, 100.6]];
    patch(field, 'ground', 0); line(field, 0, .35, true);
    patch(poly(0, Y, 8.4, 24, .74), 'main', 1); line(poly(0, Y, 8.4, 24, .74), 1, .35, true);
    patch(poly(0, Y, 5.7, 14), 'cloth', 2); patch(poly(0, Y, 4.7, 12), 'main', 3); line(poly(0, Y, 4.7, 12), 3, .35, true);
    line([[0, Y + 3.6], [0, Y - 2.6]], 3); both([[0, Y + 1.6], [1.8, Y + .4], [2.6, Y - 1.8], [1.4, Y - 1.2]], (q) => line(q, 3)); patch(poly(0, Y - 2.6, .9, 6), 'gold', 4);
    for (const s of [-1, 1]) {
      const v = (d: number) => Y + s * d;
      both([[.8, v(15)], [5.6, v(18)], [4.6, v(14.4)], [6.4, v(11.8)], [2.6, v(12)]], (q) => { patch(q, 'main', 1); line(q, 1, .35, true); });
      patch([[0, v(17)], [1.1, v(14.4)], [0, v(10.8)], [-1.1, v(14.4)]], 'gold', 2);
      both([[13.6, v(24)], [12, v(24.6)], [10.4, v(23.4)], [11, v(21.6)], [12.2, v(20.8)], [12.6, v(19)], [14, v(20.6)], [14.4, v(22.4)]], (q) => { patch(q, 'main', 1); line(q, 1, .35, true); });
      both([[13.6, v(17.4)], [11.6, v(16.4)], [13.8, v(14.8)], [11.6, v(13.2)], [13.6, v(11.6)]], (q) => line(q, 1, .5));
      both([[1.6, v(24.4)], [3, v(22.2)], [4.8, v(24.4)], [6.4, v(22.2)], [8.4, v(24.4)]], (q) => line(q, 1, .5));
    }
    // An eagle on either side faces the sun.
    both([[9.6, Y - 1], [11, Y - 3.4], [14.4, Y - 5.6], [13.6, Y - 1], [14.4, Y + 5], [11.4, Y + 2.6]], (q) => { patch(q, 'main', 1); line(q, 1, .35, true); });
  }
  }
  if (p.coins) {
    // Each disc lies on the layer of silk beneath it.
    const spots: [number, number, number][] = medallion ? [] : [-2, -1, 0, 1, 2].map((i) => [i * 11.3, 6.6, 2]);
    if (medallion) for (const k of [-1, 1]) spots.push([k * 2.6, 13.6, 2], [k * 2.6, 30.4, 2], [k * 8.4, 19.4, 2], [k * 8.4, 24.6, 2], [k * 9.6, 48, 0], [k * 9.6, 56.6, 0], [k * 2.4, 48.8, 0], [k * 2.4, 55.8, 0]);
    else for (const k of [-1, 1]) spots.push([k * 7.4, 22.6, 1], [k * 9.8, 25.4, 0], [k * 7, 29, 1], [k * 10.4, 28.6, 1], [k * 9.4, 36, 1], [k * 2, 36, 1]);
    if (p.tail && !medallion) for (const k of [-1, 1]) for (const [x, y] of [[2.6, 49], [8.6, 52.6], [8.2, 58.6], [9.4, 64.6], [3.6, 65], [8.8, 84.4], [3.6, 84], [8.2, 90.4], [8.6, 96.4], [2.6, 99.4]]) spots.push([k * x!, y!, 0]);
    for (const [x, y, level] of spots) coins.push(cm(poly(x, y, .55, 4)).reverse().map(([u, v]): Vector3Tuple => [u, v, at(level) + .0008]));
    b.add('copper_discs', quadMesh(coins), 'copper');
  }
  b.add('panel_grounds', combine(fill.ground), 'ground');
  b.add('silk_fill', combine(fill.main), 'main');
  if (fill.gold.length) b.add('silk_gold', combine(fill.gold), 'gold');
  if (medallion) { b.add('brocade_frame', combine(fill.cloth), 'cloth'); b.add('silk_ground', combine(fill.plum), 'plum'); }
  else if (p.tail) { b.add('sun_ring', combine(fill.cloth), 'cloth', { shade: .8 }); }
  b.add('gold_braid', quadMesh(braid), 'gold');

  // The museum photograph of the medallion form shows no straps, so it only hangs by its loops.
  if (!medallion) {
  // Straps 60 cm long leave the top corners, pass over the rail and hang in front.
  const x0 = .325, drop = bar - .46;
  b.add('straps', combine([-1, 1].map(k => loft(([[k * .272, top - .04, -.0075], [k * .31, top + .012, -.0165], [k * x0, bar + .008, -.0125], [k * x0, bar + .0155, 0], [k * x0, bar + .006, .0145], [k * x0, bar - .06, .017], [k * x0, drop, .017]] as Vector3Tuple[]).map(q => ({ at: q, rx: .025, ry: .0025 })), { rect: true, side: [1, 0, 0] }))), 'cloth', { shade: 1.12 });
  for (const k of [-1, 1]) {
    const scroll: Vector3Tuple[][] = []; line(snails([k * x0 * 100, (top - bar + .08) * 100], [k * x0 * 100, (top - drop) * 100 - 3], 8, .9), 0, .4, false, scroll);
    cords.push(...scroll.map(q => q.map(([x, y]): Vector3Tuple => [x, y, .0202])));
  }
  }
  b.add('horsetail_cords', quadMesh(cords), 'cord');
  b.add('hanging_loops', combine([-1, 1].map(k => box([.03, .09, .002], [k * .17, bar - .018, .0135])).concat([-1, 1].map(k => box([.03, .06, .002], [k * .17, bar - .02, -.0135])), [-1, 1].map(k => box([.03, .003, .029], [k * .17, bar + .0135, 0])), [-1, 1].map(k => box([.03, .012, .029], [k * .17, top - .004, 0])))), medallion ? 'ground' : 'cloth', { shade: 1.35 });
  b.add('stand', rack(medallion ? .62 : .86, bar, .34), 'wood');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
