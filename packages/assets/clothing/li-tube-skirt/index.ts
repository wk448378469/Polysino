import { ShapeUtils, Vector2, type Vector3Tuple } from 'three';
import {
  AssetBuilder, defineParams, quadMesh, resolveParams,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'li-tube-skirt', version: '0.3.0', category: 'clothing', ethnicGroups: ['li'],
  name: { zh: '黎族人纹筒裙', en: 'Li tube skirt' },
  summary: {
    zh: '一圈小人藏在横纹与方格之间。海南黎族妇女将几幅织物拼接成裙，合缝后上下同宽。看这件短筒裙，裙头有成排的菱形，裙身织人纹，裙尾则由两幅格纹布接成。各地的筒裙长短有别，美孚方言区还见长及脚踝的款式，穿时在腰前叠褶。',
    en: 'Look for a row of small figures between the stripes and checks. Li women in Hainan join woven cloth into a tube of even width. On this short skirt, diamonds mark the upper section, figures cross the middle and two checked strips form the hem. Some Meifu skirts reach the ankles and fold at the front waist.',
  },
  tags: ['海南', '黎锦', '本地黎', '短筒裙', '织锦', '人形纹', 'Hainan', 'Hlai', 'brocade', 'weaving', 'textile'],
  dimensions: [0.303, 0.301, 0.14], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', options: ['short', 'run', 'long'], default: 'short', affects: 'geometry',
    label: { zh: '款式', en: 'Style' },
    optionLabels: { short: { zh: '短筒裙', en: 'Short' }, run: { zh: '润方言短筒裙', en: 'Run short skirt' }, long: { zh: '长筒裙', en: 'Long' } },
    describe: { zh: '短裙高约 30 厘米，横比竖长。润方言的一款由三幅布接成，下面一幅织大人纹。长裙高约 86 厘米，深色底上排着细横纹。', en: 'The short skirt is about 30 cm high and wider than it is tall. The Run style joins three cloths, with large figures on the lowest. The long one is about 86 cm, with fine stripes on a dark ground.' },
  },
  drape: {
    type: 'range', default: .68, min: 0, max: 1, step: .01, affects: 'geometry',
    label: { zh: '撑开程度', en: 'Opening' },
    describe: { zh: '从近乎平铺到撑开成筒，沿口周长保持不变。', en: 'Open the skirt from nearly flat to rounded while keeping its circumference.' },
  },
  figures: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '裙身人纹', en: 'Woven figures' },
    describe: { zh: '隐去人纹，单看裙头和裙尾的纹样。', en: 'Hide the figures to isolate the upper and lower patterns.' },
  },
  clothColor: {
    type: 'color', default: '#202538', label: { zh: '底布', en: 'Ground' },
    describe: { zh: '裙身和横纹间的深色底布。', en: 'Dark ground behind the figures and stripes.' },
  },
  redColor: {
    type: 'color', default: '#ad383a', label: { zh: '彩线', en: 'Coloured yarn' },
    describe: { zh: '裙头横纹和裙尾方格的主色。', en: 'Main colour of the stripes and checked panels.' },
  },
  threadColor: {
    type: 'color', default: '#f4dbac', label: { zh: '浅线', en: 'Light yarn' },
    describe: { zh: '菱形、人形和接幅细边的浅色线。', en: 'Light yarn in diamonds, figures and narrow seams.' },
  },
});

export type SkirtParams = ParamValues<typeof params>;
export const presets = {
  draped: {}, run: { form: 'run', redColor: '#b3282f', threadColor: '#e2dcc6', clothColor: '#1c2036' }, long: { form: 'long', redColor: '#9c2f45', threadColor: '#cfc3a6', clothColor: '#1d1e26' }, flat: { drape: 0 }, open: { drape: 1 }, bands: { figures: false },
} satisfies Record<string, Partial<SkirtParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  draped: { zh: '自然垂挂', en: 'Draped' }, run: { zh: '润方言人纹短裙', en: 'Run figured skirt' }, long: { zh: '长筒裙', en: 'Long skirt' }, flat: { zh: '平铺看纹', en: 'Laid flat' },
  open: { zh: '撑开成筒', en: 'Opened out' }, bands: { zh: '看分幅', en: 'Bands only' },
};

// Half of a folded skirt is 360 mm across in the display interpretation.
// Bend six equal lengths instead of stretching the fabric to fit an ellipse.
function outline(open: number) {
  const a = 7 + 68 * open, b = 1 + 44 * open ** 2, c = 15 * open ** 4 - 9 * Math.sin(open * Math.PI);
  const half = [new Vector2()];
  for (const angle of [a, b, c, -c, -b, -a]) {
    const t = angle * Math.PI / 180;
    half.push(half.at(-1)!.clone().add(new Vector2(60 * Math.cos(t), 60 * Math.sin(t))));
  }
  const middle = half.pop()!.multiplyScalar(.5);
  half.forEach(v => v.sub(middle));
  return [...half, ...half.map(v => v.clone().negate())];
}

// One woven figure on a 60 by 60 mm repeat. Triangulate the ground around
// it so the two colours share every edge, even in a merged, single-sided GLB.
const field: Point2[] = [[0, 0], [60, 0], [60, 60], [0, 60]];
const figure: Point2[] = [
  [30, 57], [38, 50], [33, 45], [33, 42], [43, 42], [50, 33], [46, 29], [40, 36],
  [34, 36], [34, 24], [49, 15], [43, 4], [36, 4], [41, 13], [30, 19],
  [19, 13], [24, 4], [17, 4], [11, 15], [26, 24], [26, 36], [20, 36], [14, 29],
  [10, 33], [17, 42], [27, 42], [27, 45], [22, 50],
];
const vectors = (points: Point2[]) => points.map(([x, y]) => new Vector2(x, y));
const figureFaces = ShapeUtils.triangulateShape(vectors(figure), []);
const backdropFaces = ShapeUtils.triangulateShape(vectors(field), [vectors(figure)]);

type Shape = { name: string, zone: string, points: Point2[], holes?: Shape[] };
/** Cut nested shapes out of one another, so that neighbouring colours share their edges. Points run counter-clockwise. */
function cut({ name, zone, points, holes = [] }: Shape): { name: string, zone: string, faces: Point2[][] }[] {
  const all = [points, ...holes.map(h => h.points)].flat();
  const faces = ShapeUtils.triangulateShape(vectors(points), holes.map(h => vectors(h.points))).map(f => {
    const [a, c, e] = f.map(i => all[i]!) as [Point2, Point2, Point2];
    return (c[0] - a[0]) * (e[1] - a[1]) - (c[1] - a[1]) * (e[0] - a[0]) > 0 ? [a, c, e] : [a, e, c];
  });
  return [{ name, zone, faces }, ...holes.flatMap(cut)];
}
const box = (x0: number, y0: number, x1: number, y1: number): Point2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const lozenge = (x: number, y: number, w: number, h: number): Point2[] => [[x, y - h], [x + w, y], [x, y + h], [x - w, y]];

/** The lower two cloths of a Run skirt: a red band of gabled shapes between upright bars, over a deep band of large figures. */
const RUN = { figure: [0, 138], bars: [141, 203] } as const;
const runBars = cut({
  name: 'bar_ground', zone: 'cloth', points: box(0, RUN.bars[0], 60, RUN.bars[1]), holes: [
    { name: 'upright_bars', zone: 'yarn', points: box(3, 143, 10, 201) },
    { name: 'gabled_shapes', zone: 'yarn', points: [[17, 145], [54, 145], [54, 170], [49, 178], [43.5, 170], [35.5, 190], [27.5, 170], [22, 178], [17, 170]], holes: [
      { name: 'gable_eyes', zone: 'thread', points: lozenge(35.5, 163, 5, 13) }] },
  ],
});
const runFigure = (zone: string) => cut({
  name: 'figure_ground', zone: 'cloth', points: box(0, RUN.figure[0], 60, RUN.figure[1]), holes: [
    { name: 'figure_frame', zone: 'thread', points: [[30, 8], [57, 46], [57, 96], [30, 134], [3, 96], [3, 46]], holes: [
      { name: 'frame_ground', zone: 'cloth', points: [[30, 13], [54, 47], [54, 95], [30, 129], [6, 95], [6, 47]], holes: [
        { name: zone === 'yarn' ? 'woven_figures' : 'pale_figures', zone, points: figure.map(([x, y]): Point2 => [30 + (x - 30) * .8, 38 + y * 1.1]).reverse() }] }] },
  ],
});
/** Between two figures: a winding stripe with a column of small lozenges at each side. */
const runMeander = cut({
  name: 'meander_ground', zone: 'cloth', points: box(0, RUN.figure[0], 60, RUN.figure[1]), holes: [
    { name: 'meanders', zone: 'ochre', points: [...[0, 1, 2, 3, 4].map((i): Point2 => [i % 2 ? 39 : 29, 7 + i * 31]), ...[4, 3, 2, 1, 0].map((i): Point2 => [i % 2 ? 32 : 22, 7 + i * 31])] },
    ...[8, 52].flatMap(x => [38, 100].map((y, i) => ({ name: i % 2 ? 'pale_hooks' : 'red_hooks', zone: i % 2 ? 'thread' : 'yarn', points: lozenge(x, y, 5.5, 20) }))),
  ],
});
const RUN_ROWS = { red: [...runBars, ...runFigure('yarn')], pale: [...runBars, ...runFigure('ochre')], between: [...runBars, ...runMeander] };

export function createAsset(input: Partial<SkirtParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('cloth', p.clothColor).zone('yarn', p.redColor)
    .zone('thread', p.threadColor).zone('ochre', '#da893d').zone('plain', '#8d6646');
  const long = p.form === 'long', H = long ? 864 : 295;
  // Laid flat, the short skirt is 36 cm across and the long one 66 cm.
  const panels = outline(p.drape).map(q => q.multiplyScalar(long ? 66 / 36 : 1));
  const parts = new Map<string, { zone: string, faces: Vector3Tuple[][] }>();
  function add(name: string, zone: string, face: Vector3Tuple[]) {
    if (!parts.has(name)) parts.set(name, { zone, faces: [] });
    const part = parts.get(name)!;
    if (part.zone !== zone) throw new Error('Conflicting yarns for ' + name);
    part.faces.push(face);
  }
  const inner = panels.map((q, i) => {
    const prev = panels[(i + panels.length - 1) % panels.length]!;
    const next = panels[(i + 1) % panels.length]!;
    // Inset along the bisector to give every flat a 1.5 mm lining.
    const u = q.clone().sub(prev).normalize(), v = next.clone().sub(q).normalize();
    const n = u.clone().add(v).multiplyScalar(1.5 / (1 + u.dot(v)));
    return q.clone().add(new Vector2(n.y, -n.x));
  });
  const ripple = (i: number) => 2 * Math.sin(i * Math.PI / 3) + 1.5 * Math.sin(i * Math.PI / 2);
  for (let i = 0; i < panels.length; i++) {
    const j = (i + 1) % panels.length;
    const at = (x: number, y: number, ring = panels): Vector3Tuple => {
      const t = x / 60;
      const q = ring[i]!.clone().lerp(ring[j]!, t);
      return [q.x, y + ripple(i) * (1 - t) + ripple(j) * t, q.y];
    };
    const stripe = (name: string, zone: string, lo: number, hi: number) =>
      add(name, zone, [at(0, lo), at(60, lo), at(60, hi), at(0, hi)]);
    function diamond(name: string, lo: number, hi: number, outer: string, edge: string, center?: string) {
      const mid = (hi + lo) / 2;
      const corners = [at(0, lo), at(60, lo), at(60, hi), at(0, hi)];
      const inset = [at(30, lo + 2), at(55, mid), at(30, hi - 2), at(5, mid)];
      const core = [at(30, lo + 5), at(45, mid), at(30, hi - 5), at(15, mid)];
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4;
        add(name + '_ground', outer, [corners[k]!, corners[n]!, inset[k]!, inset[k]!]);
        add(name + '_ground', outer, [corners[n]!, inset[n]!, inset[k]!, inset[k]!]);
        if (center) add(name + '_outline', edge, [inset[k]!, inset[n]!, core[n]!, core[k]!]);
      }
      add(name + '_eye', center ?? edge, center ? core : inset);
    }
    add('inside_cloth', 'cloth', [at(60, 0, inner), at(0, 0, inner), at(0, H, inner), at(60, H, inner)]);
    add('hem_fold', 'cloth', [at(0, 0, inner), at(60, 0, inner), at(60, 0), at(0, 0)]);
    add('waist_fold', 'yarn', [at(0, H), at(60, H), at(60, H, inner), at(0, H, inner)]);

    function motif(name: string, zone: string, faces: number[][], points: Point2[], y0: number, tall = 1) {
      for (const face of faces) {
        const tri = face.map(index => {
          const [x, y] = points[index]!;
          return at(x, y * tall + y0);
        });
        add(name, zone, [...tri, tri[2]!]);
      }
    }
    if (long) {
      // Groups of fine stripes, a broad red band low down and a row of figures above it.
      const lines = (lo: number, hi: number, count = 1) => {
        let from = lo;
        for (let k = 0; k < count; k++) {
          const y = lo + (hi - lo) * (k + .5) / count;
          stripe('stripe_ground', 'cloth', from, y - 5); stripe('fine_stripes', 'thread', y - 5, y); stripe('ochre_stripes', 'ochre', y, y + 5);
          from = y + 5;
        }
        stripe('stripe_ground', 'cloth', from, hi);
      };
      lines(0, 236, 3);
      stripe('band_edge', 'thread', 236, 240);
      diamond('broad_band', 240, 352, 'yarn', 'thread', 'cloth');
      stripe('band_edge', 'thread', 352, 356);
      lines(356, 412);
      if (p.figures) {
        motif('figure_ground', 'cloth', backdropFaces, [...field, ...figure], 412, 1.7);
        motif('woven_figures', 'thread', figureFaces, figure, 412, 1.7);
      } else stripe('figure_ground', 'cloth', 412, 514);
      lines(514, 584);
      for (const y of [584, 724]) {
        diamond('small_diamonds', y, y + 60, 'cloth', 'thread');
        lines(y + 60, y + 140);
      }
      continue;
    }

    if (p.form === 'run') {
      for (const { name, zone, faces } of RUN_ROWS[i % 2 ? 'between' : i % 4 ? 'pale' : 'red']) {
        if (!p.figures && /figures$/.test(name)) { for (const f of faces) add('frame_ground', 'cloth', [...f.map(([x, y]) => at(x, y)), at(...f[2]!)]); continue; }
        for (const f of faces) add(name, zone, [...f.map(([x, y]) => at(x, y)), at(...f[2]!)]);
      }
      stripe('cloth_joins', 'thread', 138, 141);
      stripe('cloth_joins', 'thread', 203, 206);
      // The top cloth is plain brown with narrow chains of lozenges.
      let from = 206;
      for (const y of [214, 234, 254, 274]) {
        stripe('plain_cloth', 'plain', from, y);
        diamond('chain', y, y + 10, 'cloth', 'thread');
        from = y + 10;
      }
      stripe('plain_cloth', 'plain', from, 295);
      continue;
    }

    for (const y of [0, 52]) {
      const name = y ? 'upper_checks' : 'lower_checks';
      stripe(name + '_border', 'cloth', y, y + 6);
      stripe(name + '_seam', 'thread', y + 6, y + 9);
      const dark = (i + y / 52) % 2 === 0;
      diamond(name + (dark ? '_dark' : '_light'), y + 9, y + 52, dark ? 'cloth' : 'ochre', 'yarn');
    }
    stripe('lower_join', 'thread', 104, 108);
    if (p.figures) {
      motif('figure_ground', 'cloth', backdropFaces, [...field, ...figure], 108);
      motif('woven_figures', 'thread', figureFaces, figure, 108);
    } else stripe('figure_ground', 'cloth', 108, 168);
    stripe('upper_join', 'thread', 168, 172);
    for (const y of [172, 212, 252]) {
      stripe('waist_stripes', 'yarn', y, y + 9);
      stripe('waist_lines', 'thread', y + 9, y + 12);
      diamond(y === 212 ? 'waist_lozenges' : 'waist_diamonds', y + 12, y + 36, 'cloth', 'thread', y === 212 ? 'yarn' : undefined);
      stripe('waist_piping', 'ochre', y + 36, y + 40);
    }
    stripe('waist_edge', 'yarn', 292, 295);
  }
  for (const [name, { zone, faces }] of parts) b.add(name, quadMesh(faces), zone, { shade: name === 'inside_cloth' ? .64 : 1 });
  b.scale(.001);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
