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
  id: 'uyghur-doppa', version: '0.6.0', category: 'clothing', ethnicGroups: ['uyghur', 'uzbek'],
  name: { zh: '维吾尔族花帽', en: 'Uyghur doppa cap' },
  nativeName: 'دوپپا',
  summary: {
    zh: '四片一样的帽坯在头顶拼成一顶方口小帽，接缝处起棱，不戴时可以沿着棱折平。巴旦木花帽黑底白纹，每片绣一颗弯尾的巴旦木杏核，素净庄重；串珠花帽用米珠密密钉出花叶，从前是富裕人家女子戴的。',
    en: 'Four matching panels meet at the crown of this square-mouthed cap. Their seams stand up as ridges, along which it folds flat when not in use. The badam cap is black and white, with one curved almond on each panel. The pearl cap carries flowers and leaves sewn in small beads, once worn by women of wealthy families.',
  },
  tags: ['乌孜别克族', '新疆', '喀什', '朵帕', '巴旦木', '刺绣', '米珠', 'Xinjiang', 'Kashgar', 'doppa', 'skullcap', 'almond', 'embroidery', 'beads'],
  dimensions: [0.143, 0.101, 0.143], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  style: {
    type: 'choice', default: 'badam', options: ['badam', 'tent', 'wreath', 'pearl', 'scattered', 'atlas'], affects: 'geometry',
    optionLabels: { badam: { zh: '巴旦木花帽', en: 'Badam (almond)' }, tent: { zh: '塔什干花帽', en: 'Tent-stitched rose' }, wreath: { zh: '花环花帽', en: 'Wreath' }, pearl: { zh: '串珠花帽', en: 'Pearl-beaded' }, scattered: { zh: '满地散花', en: 'Scattered flowers' }, atlas: { zh: '艾德莱斯绸花帽', en: 'Atlas silk' } },
    label: { zh: '款式', en: 'Style' },
    describe: { zh: '巴旦木花帽和塔什干花帽四壁直立，后者用斜针满绣几何花朵。花环花帽每片一圈枝叶，围着一朵四瓣花。串珠花帽从帽口往上收圆。满地散花的四角突起，小花布满帽面。艾德莱斯绸花帽不绣花，直接用扎经染色的绸子做帽面。', en: 'The badam and tent-stitched caps have upright walls; the second is covered in geometric roses. The wreath cap has a ring of leaves round a four-lobed flower on each panel. The pearl cap rounds inward from the mouth. Scattered flowers cover the whole of a square-cornered cap. The atlas silk cap has no embroidery; its panels are cut from ikat.' },
  },
  height: {
    type: 'range', default: .1, min: .084, max: .112, step: .004, unit: 'm', affects: 'geometry', label: { zh: '帽高', en: 'Height' },
    describe: { zh: '从帽口到帽顶。串珠花帽会再矮一些。', en: 'From mouth to crown. The pearl cap sits a little lower.' },
  },
  velvetColor: { type: 'color', default: '#1d1d22', label: { zh: '帽面', en: 'Ground' }, describe: { zh: '帽面的绸缎或绒布。', en: 'Silk or velvet of the panels.' } },
  embroideryColor: { type: 'color', default: '#ece8dc', label: { zh: '绣线或米珠', en: 'Thread or beads' }, describe: { zh: '主要花纹的颜色。', en: 'Colour of the main pattern.' } },
  accentColor: { type: 'color', default: '#c8434f', label: { zh: '配色', en: 'Second colour' }, describe: { zh: '塔什干花帽的花朵、花环帽的小花、散花的第二种绣线，串珠帽上的金线，或艾德莱斯绸上的第二种染色。', en: 'The tent-stitched rose, the small blossoms of the wreath cap, the second thread of the scattered flowers, the gold thread of the pearl cap, or the second dye of the atlas silk.' } },
  edgeColor: { type: 'color', default: '#26262c', label: { zh: '帽口边', en: 'Mouth band' }, describe: { zh: '帽口的绒布镶边。', en: 'The velvet band round the mouth.' } },
});

export type UyghurDoppaParams = ParamValues<typeof params>;
export const presets = {
  badam: {},
  tent: { style: 'tent', velvetColor: '#2f7257', embroideryColor: '#efe9d2', accentColor: '#c9203a', edgeColor: '#17171a' },
  gold: { velvetColor: '#1b4537', embroideryColor: '#d8b566', edgeColor: '#141a18' },
  wreath: { style: 'wreath', velvetColor: '#123c33', embroideryColor: '#dcc48a', accentColor: '#c9a45c', edgeColor: '#1b1c1e' },
  pearl: { style: 'pearl', velvetColor: '#7e2724', embroideryColor: '#f0e2c6', accentColor: '#b58a3c', edgeColor: '#17171a' },
  scattered: { style: 'scattered', velvetColor: '#1f4a40', embroideryColor: '#f0c667', accentColor: '#d6536a', edgeColor: '#17171a' },
  atlas: { style: 'atlas', velvetColor: '#b02a2e', embroideryColor: '#f1ece2', accentColor: '#2b4596', edgeColor: '#17171a' },
} satisfies Record<string, Partial<UyghurDoppaParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  badam: { zh: '黑白巴旦木', en: 'Black and white badam' }, tent: { zh: '绿地红花', en: 'Red roses on green' }, gold: { zh: '绿绒金珠', en: 'Gold on green velvet' }, wreath: { zh: '绿绒金线花环', en: 'Gold wreaths on green' }, pearl: { zh: '米珠花叶', en: 'Pearl flowers' }, scattered: { zh: '绿地散花', en: 'Flowers on green' }, atlas: { zh: '红艾德莱斯绸', en: 'Red atlas silk' },
};

type V = Vector3Tuple;
const sides = ['front', 'right', 'back', 'left'] as const;
/** One side of the plan, as [across, out] for a half-width of 1. The corner is eased. */
const PLAN: Point2[] = [[-.935, .935], [-.76, 1], [-.38, 1], [0, 1], [.38, 1], [.76, 1], [.935, .935]];
const CLOTH = .0025;
/** Drawn 15.4 cm across, then brought to the 14 cm square of two V&A caps, about 56 cm round. */
const FIT = .14 / .1542;

export function createAsset(input: Partial<UyghurDoppaParams> = {}) {
  const p = resolveParams(params, input), pearl = p.style === 'pearl', tent = p.style === 'tent', H = p.height / FIT * (pearl ? .84 : 1);
  const b = new AssetBuilder(meta.id).zone('velvet', p.velvetColor).zone('embroidery', p.embroideryColor).zone('accent', p.accentColor)
    .zone('edge', p.edgeColor).zone('lining', tent ? '#a8342f' : '#b9a487').zone('pink', '#d93a90').zone('navy', '#27306f').zone('teal', p.style === 'atlas' ? '#2f6e55' : '#4fa9ad');

  // Profile up the middle of a panel: [height, half-width]. The mouth is square.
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
  const widthAt = (d: number) => {
    let i = 1; while (i < along.length - 1 && d > along[i]!) i++;
    return lerp(profile[i - 1]![1], profile[i]![1], (d - along[i - 1]!) / (along[i]! - along[i - 1]!));
  };
  const T = along[2]!, top = along.at(-1)!;
  /** A stitched line, cut into short lengths wherever it crosses a bend in the cloth. */
  const thread = (path: readonly Point2[], w: number, up = .0008): V[][] => {
    const fine: Point2[] = path.flatMap((q, i): Point2[] => {
      const n = path[i + 1]; if (!n) return [[q[0], q[1]]];
      const turnAt = widthAt((q[1] + n[1]) / 2) * .76;
      const cuts = [...along.map(d => (d - q[1]) / (n[1] - q[1])), ...[-turnAt, turnAt].map(x => (x - q[0]) / (n[0] - q[0]))].filter(t => t > .02 && t < .98).sort((x, y) => x - y);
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

  const main: V[][] = [], second: V[][] = [], rose: V[][] = [], blue: V[][] = [], teal: V[][] = [], beads: BufferGeometry[] = [];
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
  // Cut a block at every bend of the cloth, so that it lies flat on both sides.
  const block = (out: V[][], q: readonly Point2[], up = .0006, levels: readonly number[] = along) => {
    for (let i = 1; i < levels.length; i++) {
      let poly = [...q];
      for (const [lim, sign] of [[levels[i - 1]!, 1], [levels[i]!, -1]] as const) {
        const next: Point2[] = [];
        poly.forEach((m, j) => {
          const n = poly[(j + 1) % poly.length]!, a = (m[1] - lim) * sign, c = (n[1] - lim) * sign;
          if (a >= 0) next.push(m);
          if (a * c < 0) next.push([lerp(m[0], n[0], a / (a - c)), lim]);
        });
        poly = next;
      }
      if (poly.length < 3) continue;
      // Both sides of a bend share the point halfway between their two normals.
      const v = poly.map(([a, d]): V => {
        const [m, n] = [on(a, d - 1e-6, up), on(a, d + 1e-6, up)];
        return [a, (m[1] + n[1]) / 2, (m[2] + n[2]) / 2];
      });
      for (let j = 2; j < v.length; j++) out.push([v[0]!, v[j - 1]!, v[j]!]);
    }
  };
  if (p.style === 'badam') {
    // Four nested arches along each side of the wall, then one great almond on the crown.
    const y0 = hem + .003, h = Math.min(.021, T - y0 - .005), W = .0176;
    main.push(...across(y0, .0024));
    for (const c of [-3 * W, -W, W, 3 * W]) {
      for (const k of [0, 1]) {
        const w = W - .0016 - k * .0034, t = y0 + h - k * .0038, e = .005 - k * .0018;
        main.push(...thread([[c - w, y0], [c - w, t - e], [c - w + e, t], [c + w - e, t], [c + w, t - e], [c + w, y0]], .0012));
      }
      main.push(...thread([[c - W + .0075, y0 + h * .42], [c + W - .0075, y0 + h * .42]], .0013));
    }
    // A round head by one corner, two ringed eyes, and a long tail that sweeps over to the other.
    const u = top - T;
    const spine = (t: number): Point2 => { const v = 1 - t; return [v * v * -.05 + 2 * v * t * .002 + t * t * .06, T + u * (v * v * .13 + 2 * v * t * .66 + t * t * .05)]; };
    const almond = (w: number, from: number, to: number): Point2[] => {
      const stops = [0, .025, .08, .17, .3, .44, .6, .8, 1], n = stops.length - 1, half = (k: number, i: number): Point2 => {
        const v = stops[i]!, t = from + (to - from) * v;
        const [x, y] = spine(t), [m, q] = [spine(Math.max(0, t - .02)), spine(Math.min(1, t + .02))], l = Math.hypot(q[0] - m[0], q[1] - m[1]);
        const g = k * w * (v < .17 ? Math.sqrt(1 - (1 - v / .17) ** 2) : v < .3 ? 1 : Math.pow((1 - v) / .7, 1.3));
        return [x - g * (q[1] - m[1]) / l, y + g * (q[0] - m[0]) / l];
      };
      return [...Array.from({ length: n }, (_, i) => half(-1, i)), ...Array.from({ length: n }, (_, i) => half(1, n - i))];
    };
    main.push(...thread(closed(almond(.0125, 0, 1)), .0017), ...thread(closed(almond(.0088, .035, .8)), .0012));
    for (const t of [.12, .34]) {
      const [x, y] = spine(t), eye = (q: number) => Array.from({ length: 7 }, (_, i): Point2 => [x + Math.cos(i * 1.0472) * q, y + Math.sin(i * 1.0472) * q]);
      const q = t < .2 ? .0052 : .0044;
      main.push(...thread(eye(q), .0012, .0011), ...patch(eye(q * .42).slice(0, 6), .0011));
    }
  } else if (tent) {
    // One geometric rose on the crown and half of another on the wall, in blocks of slanting stitches.
    const u = top - T, C = (a: number, f: number): Point2 => [a, T + u * f], y0 = hem + .003, wall = T - .003 - y0, B = (a: number, f: number): Point2 => [a, y0 + wall * f];
    const both = (out: V[][], q: readonly Point2[], up?: number) => { block(out, q, up); block(out, q.map(([a, d]): Point2 => [-a, d]).reverse(), up); };
    const bud = (at: Point2, r: number) => both(rose, Array.from({ length: 6 }, (_, i): Point2 => [at[0] + Math.cos(i * 1.0472) * r, at[1] + Math.sin(i * 1.0472) * r]));
    // The crown: a red heart between two white lines, with stepped leaves outside them.
    block(second, [C(-.02, .06), C(.02, .06), C(.03, .17), C(.006, .53), C(-.006, .53), C(-.03, .17)]);
    both(rose, [C(0, .1), C(.006, .1), C(.015, .33), C(.0105, .39)], .0011);
    block(blue, [C(-.0025, .33), C(.0025, .33), C(.0025, .43), C(-.0025, .43)], .0011);
    for (const k of [-1, 1]) main.push(...thread([C(k * .0325, .17), C(k * .0075, .55)], .0017));
    const [p0, p1] = [C(.0345, .17), C(.0095, .55)], len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), e: Point2 = [(p1[0] - p0[0]) / len, (p1[1] - p0[1]) / len];
    const step = (a: number, o: number): Point2 => [p0[0] + e[0] * a + e[1] * o, p0[1] + e[1] * a - e[0] * o];
    for (const [i, out, w] of [[0, teal, .0105], [1, blue, .0095], [2, blue, .0085], [3, blue, .007]] as const) {
      const a = .002 + i * .0092;
      both(out, [step(a, .001), step(a, w), step(a + .0062, w), step(a + .0062, .001)]);
    }
    bud(C(.0465, .15), .0066);
    both(teal, [C(.024, .045), C(.034, .045), C(.036, .12), C(.0325, .12)]);
    // A small tulip under the crown.
    block(second, [C(0, .67), C(.0052, .74), C(.004, .83), C(-.004, .83), C(-.0052, .74)]);
    both(teal, [C(.002, .62), C(.0095, .625), C(.013, .68), C(.006, .68)]);
    // The wall repeats the rose cut in two.
    block(second, [B(-.0145, .02), B(.0145, .02), B(.0145, .74), B(.009, .96), B(-.009, .96), B(-.0145, .74)]);
    block(rose, [B(-.008, .24), B(.008, .24), B(.008, .76), B(-.008, .76)], .0011);
    block(blue, [B(-.0035, .38), B(.0035, .38), B(.0035, .62), B(-.0035, .62)], .0016);
    both(blue, [B(.0165, .04), B(.0245, .04), B(.0245, .94), B(.0165, .94)]);
    both(teal, [B(.0265, .04), B(.0345, .04), B(.0345, .4), B(.0265, .4)]);
    both(teal, [B(.0265, .58), B(.0345, .58), B(.0345, .94), B(.0265, .94)]);
    for (const k of [-1, 1]) for (const f of [.3, .68]) main.push(...thread([B(k * .0175, f), B(k * .0335, f)], .0016, .0012));
    bud(B(.0445, .5), .0076);
    // A pale line marks the fold between wall and crown.
    main.push(...across(T + .0013, .0014));
  } else if (p.style === 'wreath') {
    // An open ring of leaves round a four-lobed flower, over a running border of long leaves and rosettes.
    const u = top - T, c: Point2 = [0, T + u * .32];
    const leaf = (out: V[][], [a, d]: Point2, q: number, l: number, w: number) => {
      const [x, y] = [Math.cos(q), Math.sin(q)];
      out.push(...patch([[a, d], [a + x * l * .45 + y * w, d + y * l * .45 - x * w], [a + x * l, d + y * l], [a + x * l * .45 - y * w, d + y * l * .45 + x * w]], .001));
    };
    const polar = (q: number, r: number): Point2 => [c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r];
    const disc = (out: V[][], [a, d]: Point2, r: number) => out.push(...patch(Array.from({ length: 6 }, (_, i): Point2 => [a + Math.cos(i * 1.0472) * r, d + Math.sin(i * 1.0472) * r]), .001));
    // Two sprays start below the flower and climb toward the crown without meeting.
    for (const k of [-1, 1]) for (let i = 0; i < 8; i++) {
      const q = -Math.PI / 2 + k * (.1 + i * .335), foot = polar(q, .0245), ahead = q + k * Math.PI / 2;
      leaf(main, foot, ahead - k * .75, .0098, .0023);
      leaf(main, foot, ahead + k * .75, .0084, .002);
    }
    // Four round lobes, drawn as one line inside another.
    for (const r of [.0125, .0082]) main.push(...thread(closed(Array.from({ length: 16 }, (_, i): Point2 => {
      const lobe = Math.PI / 4 + Math.floor(i / 4) * Math.PI / 2, q = lobe + (i % 4 - 1.5) * .95, m = polar(lobe, r * .56);
      return [m[0] + Math.cos(q) * r * .46, m[1] + Math.sin(q) * r * .46];
    })), .0016, .001));
    for (let i = 0; i < 4; i++) {
      const q = i * Math.PI / 2;
      leaf(main, polar(q + Math.PI / 4, .0006), q + Math.PI / 4, .005, .0016);
      leaf(main, polar(q, .0112), q, .0062, .0017);
      disc(second, polar(q + Math.PI / 4, .0165), .002);
    }
    const y0 = hem + .003, h = Math.min(.02, T - y0 - .006);
    main.push(...across(y0, .0014));
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * .0228 - .0015;
      leaf(second, [x - .0125, y0 + .0012], .62, h * 1.25, .0024);
      leaf(main, [x + .0095, y0 + .0014], 2.72, h * .85, .0021);
      disc(second, [x - .0062, y0 + h * .78], .0028);
      for (const q of [.7, 1.57, 2.44]) leaf(main, [x + .0085, y0 + h * .55], q, h * .42, .0014);
    }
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
  } else if (p.style === 'atlas') {
    // Warp ikat: narrow dyed bands run straight up the wall and on over the crown, cut off by the seams.
    const u = top - T, S = .0205, w = .0042, wall = T - hem;
    /** How far up a band at `x` stays within `k` of the panel's half-width. */
    const reach = (x: number, k: number) => {
      let [lo, hi] = [0, top];
      for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (widthAt(m) * k > Math.abs(x)) lo = m; else hi = m; }
      return lo;
    };
    const warp = (out: V[][], q: readonly Point2[], up: number) => {
      const x = Math.max(...q.map(([a]) => Math.abs(a))), end = reach(x, .925);
      // The outermost column spans the turn of the wall, so it needs a little more room above the cloth.
      block(out, q, x > .06 ? up + .0006 : up, [hem + .0004, ...[...along, reach(x, .76)].filter(d => d > hem + .001 && d < end - .0005).sort((a, c) => a - c), end]);
    };
    // A flame comes to a point at both ends, with feathered sides and a blue or green heart.
    const flame = (x: number, mid: number, h: number, heart: V[][]) => {
      const point = (wide: number, tip: number, side: number): Point2[] => [[x, mid - h * tip], [x + wide, mid - h * side], [x + wide, mid + h * side], [x, mid + h * tip], [x - wide, mid + h * side], [x - wide, mid - h * side]];
      warp(main, point(w, 1, .7), .0006);
      warp(heart, point(w * .85, .66, .3), .0011);
      for (const k of [-1, 1]) {
        const q: Point2[] = [[x + k * w, mid - h * .82], [x + k * 2 * w, mid - h * .3], [x + k * 2 * w, mid + h * .3], [x + k * w, mid + h * .82]];
        warp(main, k > 0 ? q : q.reverse(), .0006);
      }
    };
    for (let i = -3; i <= 3; i++) {
      if (i % 2) { flame(i * S, hem + wall * .56, wall * .66, blue); if (Math.abs(i) === 1) flame(i * S, T + u * .4, .022, teal); }
      else { flame(i * S, T - wall * .05, wall * .66, teal); if (i === 0) flame(0, T + u * .72, .024, blue); }
      if (i < 3) { const x = (i + .5) * S; warp(main, [[x - .0006, 0], [x + .0006, 0], [x + .0006, top], [x - .0006, top]], .0006); }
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
  if (tent) {
    b.add('stitched_buds', around(() => triMesh(rose)), 'pink');
    b.add('stitched_blue', around(() => triMesh(blue)), 'navy');
    b.add('stitched_teal', around(() => triMesh(teal)), 'teal');
  }
  if (p.style === 'atlas') {
    b.add('dyed_blue', around(() => triMesh(blue)), 'accent');
    b.add('dyed_green', around(() => triMesh(teal)), 'teal');
  }
  if (beads.length) b.add('bead_flowers', around(() => combine(beads.map(g => g.clone()))), 'embroidery', { shade: 1.04 });
  // The band is a little thicker than the panels and turns in under the mouth.
  const out = (i: number) => ring(i, -.0011), into = ring(0, CLOTH);
  b.add('mouth_band', around(() => quadMesh([...skirt(out(0), out(1)), ...skirt(out(1), ring(1)), ...skirt(into, out(0))])), 'edge');
  b.add('lining', around(() => quadMesh([0, 1, 2, 3, 4].flatMap(j => skirt(ring(j + 1, CLOTH), ring(j, CLOTH))))), 'lining');
  // Seams stand up where the panels meet.
  b.add('seam_ridges', around(() => combine([1, 2, 3, 4].map(j => rod(ring(j)[6]!, ring(j + 1)[6]!, .0013, 4)))), tent ? 'edge' : 'velvet', { shade: tent ? 1 : 1.45 });

  b.scale(FIT);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
