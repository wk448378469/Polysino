/**
 * Uyghur doppa (花帽): a skullcap of four matching panels that meet in raised
 * seams at the crown, edged with a dark band. The badam cap follows one in the
 * V&A, the pearl cap one at Minzu University of China. Sources: ./culture.md
 *
 * Meters, Y up. A panel faces +Z, so the four seams run to the corners.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lerp, quadMesh, resolveParams, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-doppa', version: '0.3.0', category: 'clothing', ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族花帽', en: 'Uyghur doppa cap' },
  nativeName: 'دوپپا',
  summary: {
    zh: '四片一样的帽坯在头顶拼成一顶方口小帽，接缝处起棱，不戴时可以沿着棱折平。巴旦木花帽黑底白纹，每片绣一颗弯尾的巴旦木杏核，素净庄重；串珠花帽用米珠密密钉出花叶，从前是富裕人家女子戴的。',
    en: 'Four matching panels meet at the crown of this square-mouthed cap. Their seams stand up as ridges, along which it folds flat when not in use. The badam cap is black and white, with one curved almond on each panel. The pearl cap carries flowers and leaves sewn in small beads, once worn by women of wealthy families.',
  },
  tags: ['新疆', '喀什', '朵帕', '巴旦木', '刺绣', '米珠', 'Xinjiang', 'Kashgar', 'doppa', 'skullcap', 'almond', 'embroidery', 'beads'],
  dimensions: [0.159, 0.101, 0.159], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  style: {
    type: 'choice', default: 'badam', options: ['badam', 'pearl', 'scattered'], affects: 'geometry',
    optionLabels: { badam: { zh: '巴旦木花帽', en: 'Badam (almond)' }, pearl: { zh: '串珠花帽', en: 'Pearl-beaded' }, scattered: { zh: '满地散花', en: 'Scattered flowers' } },
    label: { zh: '款式', en: 'Style' },
    describe: { zh: '巴旦木花帽四壁直立，串珠花帽从帽口往上收圆。满地散花的四角突起，小花布满帽面。', en: 'The badam cap has upright walls. The pearl cap rounds inward from the mouth. Scattered flowers cover the whole of a square-cornered cap.' },
  },
  height: {
    type: 'range', default: .1, min: .084, max: .112, step: .004, unit: 'm', affects: 'geometry', label: { zh: '帽高', en: 'Height' },
    describe: { zh: '从帽口到帽顶。串珠花帽会再矮一些。', en: 'From mouth to crown. The pearl cap sits a little lower.' },
  },
  velvetColor: { type: 'color', default: '#1d1d22', label: { zh: '帽面', en: 'Ground' }, describe: { zh: '帽面的绸缎或绒布。', en: 'Silk or velvet of the panels.' } },
  embroideryColor: { type: 'color', default: '#ece8dc', label: { zh: '绣线或米珠', en: 'Thread or beads' }, describe: { zh: '主要花纹的颜色。', en: 'Colour of the main pattern.' } },
  accentColor: { type: 'color', default: '#c8434f', label: { zh: '配色', en: 'Second colour' }, describe: { zh: '散花的第二种绣线，或串珠帽上的金线。', en: 'The second thread of the scattered flowers, or the gold thread of the pearl cap.' } },
  edgeColor: { type: 'color', default: '#26262c', label: { zh: '帽口边', en: 'Mouth band' }, describe: { zh: '帽口的绒布镶边。', en: 'The velvet band round the mouth.' } },
});

export type UyghurDoppaParams = ParamValues<typeof params>;
export const presets = {
  badam: {},
  pearl: { style: 'pearl', velvetColor: '#7e2724', embroideryColor: '#f0e2c6', accentColor: '#b58a3c', edgeColor: '#17171a' },
  scattered: { style: 'scattered', velvetColor: '#1f4a40', embroideryColor: '#f0c667', accentColor: '#d6536a', edgeColor: '#17171a' },
} satisfies Record<string, Partial<UyghurDoppaParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  badam: { zh: '黑白巴旦木', en: 'Black and white badam' }, pearl: { zh: '米珠花叶', en: 'Pearl flowers' }, scattered: { zh: '绿地散花', en: 'Flowers on green' },
};

type V = Vector3Tuple;
const sides = ['front', 'right', 'back', 'left'] as const;
/** One side of the plan, as [across, out] for a half-width of 1. The corner is eased. */
const PLAN: Point2[] = [[-.935, .935], [-.76, 1], [-.38, 1], [0, 1], [.38, 1], [.76, 1], [.935, .935]];
const CLOTH = .0025;

export function createAsset(input: Partial<UyghurDoppaParams> = {}) {
  const p = resolveParams(params, input), pearl = p.style === 'pearl', H = p.height * (pearl ? .84 : 1);
  const b = new AssetBuilder(meta.id).zone('velvet', p.velvetColor).zone('embroidery', p.embroideryColor).zone('accent', p.accentColor)
    .zone('edge', p.edgeColor).zone('lining', '#b9a487');

  // Profile up the middle of a panel: [height, half-width]. The mouth is 58 cm round.
  const R = .0765, hem = pearl ? .012 : .017;
  const profile: Point2[] = pearl
    ? [[0, R], [hem, R + .0005], [H * .36, R * .95], [H * .62, R * .8], [H * .83, R * .53], [H, .00002]]
    : [[0, R], [hem, R + .0006], [H * .56, R + .0025], [H * .68, R * .96], [H * .84, R * .62], [H, .00002]];
  const ring = (i: number, inset = 0): V[] => {
    const [y, s] = profile[i]!, k = Math.max(.00001, s - inset);
    return PLAN.map(([x, z]): V => [x * k, i === 0 ? 0 : y - inset * (i > 2 ? .9 : 0), z * k]);
  };
  const skirt = (from: V[], to: V[]): V[][] => from.slice(1).map((q, j) => [from[j]!, q, to[j + 1]!, to[j]!]);
  const turn = (g: BufferGeometry, i: number) => g.rotateY(i * Math.PI / 2);

  // A point on a panel: `a` across, `d` up along the cloth, lifted off it by `up`.
  const along = profile.reduce<number[]>((l, q, i) => i ? [...l, l[i - 1]! + Math.hypot(q[0] - profile[i - 1]![0], q[1] - profile[i - 1]![1])] : [0], []);
  const on = (a: number, d: number, up: number): V => {
    let i = 1; while (i < along.length - 1 && d > along[i]!) i++;
    const [y0, s0] = profile[i - 1]!, [y1, s1] = profile[i]!, l = along[i]! - along[i - 1]!, t = (d - along[i - 1]!) / l;
    const s = lerp(s0, s1, t), over = Math.max(0, Math.abs(a) / s - .76);
    return [a, lerp(y0, y1, t) - (s1 - s0) / l * up, s * (1 - over * .371) + (y1 - y0) / l * up];
  };
  const T = along[2]!, top = along.at(-1)!;
  /** A stitched line, cut into short lengths wherever it crosses a bend in the cloth. */
  const thread = (path: readonly Point2[], w: number, up = .0008): V[][] => {
    const fine: Point2[] = path.flatMap((q, i): Point2[] => {
      const n = path[i + 1]; if (!n) return [[q[0], q[1]]];
      const cuts = along.map(d => (d - q[1]) / (n[1] - q[1])).filter(t => t > .02 && t < .98).sort((x, y) => x - y);
      return [[q[0], q[1]], ...cuts.map((t): Point2 => [lerp(q[0], n[0], t), lerp(q[1], n[1], t)])];
    });
    const edge = (k: number) => fine.map(([x, y], i): V => {
      const m = fine[Math.max(0, i - 1)]!, n = fine[Math.min(fine.length - 1, i + 1)]!, l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1;
      return on(x - k * (n[1] - m[1]) / l, y + k * (n[0] - m[0]) / l, up);
    });
    const [l, r] = [edge(w / 2), edge(-w / 2)];
    return l.slice(1).flatMap((q, i) => [[l[i]!, r[i]!, r[i + 1]!], [l[i]!, r[i + 1]!, q]]);
  };
  const patch = (q: readonly Point2[], up = .0008): V[][] => { const v = q.map(([a, d]) => on(a, d, up)); return v.slice(2).map((c, i) => [v[0]!, v[i + 1]!, c]); };
  /** Outline of a leaf or almond that bends along an axis: counter-clockwise, starting at the tip. */
  const drop = (axis: readonly Point2[], w: number, fat: number, n = 7): Point2[] => {
    const at = (t: number): Point2 => { const [a, c, e] = axis as [Point2, Point2, Point2], u = 1 - t; return [0, 1].map(k => u * u * a[k]! + 2 * u * t * c[k]! + t * t * e[k]!) as unknown as Point2; };
    const half = (s: number, t: number): Point2 => {
      const [x, y] = at(t), [m, q] = [at(Math.max(0, t - .02)), at(Math.min(1, t + .02))], l = Math.hypot(q[0] - m[0], q[1] - m[1]), k = s * w * Math.sin(Math.PI * Math.pow(t, fat));
      return [x - k * (q[1] - m[1]) / l, y + k * (q[0] - m[0]) / l];
    };
    return [...Array.from({ length: n }, (_, i) => half(-1, i / n)), ...Array.from({ length: n }, (_, i) => half(1, 1 - i / n))];
  };
  const closed = (q: Point2[]): Point2[] => [...q, q[0]!];

  const main: V[][] = [], second: V[][] = [], beads: BufferGeometry[] = [];
  const dot = (a: number, d: number, r: number) => {
    const foot = [0, 1, 2, 3].map(i => on(a + [r, 0, -r, 0][i]!, d + [0, r, 0, -r][i]!, .0002)), tip = on(a, d, r);
    beads.push(triMesh(foot.map((q, i) => [q, foot[(i + 1) % 4]!, tip])));
  };
  /** A line right across the panel, bent where the plan turns at each corner. */
  const across = (y: number, w: number) => thread([[-.068, y], [-.0585, y], [.0585, y], [.068, y]], w);
  /** A leaf filled with beads: rungs from side to side, so it bends with the cloth. */
  const solid = (axis: readonly Point2[], w: number): V[][] => {
    const n = 6, q = drop(axis, w, 1, n), at = (i: number) => on(...(q[i % (2 * n)] as [number, number]), .0014);
    return Array.from({ length: n }, (_, i) => [[at(i), at(i + 1), at(2 * n - i - 1)], [at(i), at(2 * n - i - 1), at(2 * n - i)]]).flat();
  };
  if (p.style === 'badam') {
    // Two nested arches on each side of the wall, then one great almond on the crown.
    const y0 = hem + .003, h = Math.min(.026, T - y0 - .005), W = .0345;
    main.push(...across(y0, .0024));
    for (const c of [-W, W]) for (const k of [0, 1]) {
      const w = W - .0022 - k * .0042, t = y0 + h - k * .0044, e = .006 - k * .002;
      main.push(...thread([[c - w, y0], [c - w, t - e], [c - w + e * .3, t - e * .3], [c - w + e, t], [c + w - e, t], [c + w - e * .3, t - e * .3], [c + w, t - e], [c + w, y0]], .0014));
      main.push(...thread([[c - W + .009, y0 + h * (.27 + k * .25)], [c + W - .009, y0 + h * (.27 + k * .25)]], .0013));
    }
    const u = top - T, almond = (k: number) => drop([[-.036 + .012 * k, T + u * (.23 + .02 * k)], [.004, T + u * .16], [.027 - .03 * k, T + u * (.6 - .24 * k)]], .0205 * (1 - k), .62, 9);
    for (const k of [0, .3, .6]) main.push(...thread(closed(almond(k)), k ? .0012 : .0017));
    main.push(...patch(drop([[-.017, T + u * .265], [-.01, T + u * .25], [-.002, T + u * .28]], .0032, .8, 3)));
  } else if (pearl) {
    // A spray from one node: two ribbed leaves below, stems, solid leaves and blossoms above.
    const n: Point2 = [0, .03];
    main.push(...across(hem + .0014, .002));
    for (const k of [-1, 1]) {
      const leaf = drop([n, [k * .03, .045], [k * .062, .0165]], .0075, 1);
      main.push(...thread(closed(leaf), .0022));
      for (const t of [.2, .36, .52, .68, .84]) main.push(...thread([[k * .062 * t, lerp(.0335, .021, t)], [k * (.062 * t + .004), hem + .003]], .0016));
      const tip = (a: number, d: number): Point2 => [k * a, d];
      second.push(...thread([n, tip(.014, .05), tip(.036, .057)], .0012, .001), ...thread([n, tip(.004, .055), tip(.011, .08)], .0012, .001));
      main.push(...solid([tip(.008, .046), tip(.018, .064), tip(.034, .066)], .0058), ...solid([tip(.004, .058), tip(.002, .074), tip(.016, .087)], .0046));
      for (const [a, d] of [[.043, .05], [.013, .094]] as const) for (let i = 0; i < 5; i++) dot(k * a + Math.cos(i * 1.257) * .0042, d + Math.sin(i * 1.257) * .0042, .0024);
    }
  } else {
    const flower = ([a, d]: Point2, r: number, first: boolean) => {
      for (let i = 0; i < 5; i++) {
        const q = i * 1.2566 + .3, at = (l: number, o: number): Point2 => [a + Math.cos(q + o) * l * r, d + Math.sin(q + o) * l * r];
        (first ? main : second).push(...patch([at(.18, 0), at(.75, -.42), at(1, 0), at(.75, .42)]));
      }
      (first ? second : main).push(...patch(Array.from({ length: 5 }, (_, i): Point2 => [a + Math.cos(i * 1.2566) * r * .26, d + Math.sin(i * 1.2566) * r * .26]), .0013));
    };
    const u = top - T;
    ([[-.054, .037, .0095], [-.018, .036, .0105], [.018, .036, .0105], [.054, .037, .0095], [-.036, T + u * .16, .0105], [0, T + u * .17, .0125], [.036, T + u * .16, .0105], [-.017, T + u * .47, .009], [.017, T + u * .47, .009], [0, T + u * .72, .006]] as const)
      .forEach(([a, d, r], i) => flower([a, d], r, i % 2 === 0));
    main.push(...across(hem + .003, .0016));
  }

  sides.forEach((side, i) => {
    b.add('panel_' + side, turn(quadMesh([1, 2, 3, 4].flatMap(j => skirt(ring(j), ring(j + 1)))), i), 'velvet');
    b.add('embroidery_' + side, turn(triMesh(main), i), 'embroidery');
  });
  const around = (g: () => BufferGeometry) => combine(sides.map((_, i) => turn(g(), i)));
  if (second.length) b.add('accent_thread', around(() => triMesh(second)), 'accent');
  if (beads.length) b.add('bead_flowers', around(() => combine(beads.map(g => g.clone()))), 'embroidery', { shade: 1.04 });
  // The band is a little thicker than the panels and turns in under the mouth.
  const out = (i: number) => ring(i, -.0011), into = ring(0, CLOTH);
  b.add('mouth_band', around(() => quadMesh([...skirt(out(0), out(1)), ...skirt(out(1), ring(1)), ...skirt(into, out(0))])), 'edge');
  b.add('lining', around(() => quadMesh([0, 1, 2, 3, 4].flatMap(j => skirt(ring(j + 1, CLOTH), ring(j, CLOTH))))), 'lining');
  // Seams stand up where the panels meet.
  b.add('seam_ridges', around(() => combine([1, 2, 3, 4].map(j => rod(ring(j)[6]!, ring(j + 1)[6]!, .0013, 4)))), 'velvet', { shade: 1.45 });

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
