/**
 * Hezhen fish-skin clothing: a woman's knee-length robe without a waist seam or
 * standing collar, and three hip-length jackets with a standing collar, closing at
 * the side or down the middle. Sizes come from museum garments. Sources: ./culture.md
 *
 * Meters, Y up, front +Z. The garment lies nearly flat, as on a display bar that
 * runs through both sleeves. Every sheet is drawn on one grid of fish-skin strips.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lerp, rack, resolveParams, rod, spiral, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hezhen-fish-skin-coat', version: '0.5.0', category: 'clothing', ethnicGroups: ['hezhen'],
  name: { zh: '赫哲族鱼皮衣', en: 'Hezhen fish-skin coat' },
  nativeName: '乌提库',
  summary: {
    zh: '用一条条大马哈鱼皮拼缝成的衣服。女式长袍过膝，腰间不断开，也没有立领；短衣只到臀部，领子立起来，衣襟有向右掩的，也有在正中对开的。鱼皮深浅相间，一条条的纹路就是天然的花色。',
    en: 'Clothing pieced together from strips of salmon skin. The woman’s robe reaches below the knee, cut without a waist seam or standing collar. Jackets stop at the hip and have a standing collar. Some close on the wearer’s right and some down the middle. The light and dark of the skins make a natural stripe.',
  },
  tags: ['黑龙江', '同江', '鱼皮', '大马哈鱼', '右衽', '云纹', 'Heilongjiang', 'fish skin', 'salmon', 'robe', 'jacket', 'applique'],
  dimensions: [1.922, 1.225, 0.3], triangleBudget: 3000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', default: 'robe', options: ['robe', 'jacket', 'open', 'faced'], affects: 'geometry',
    optionLabels: { robe: { zh: '女式长袍', en: 'Woman’s robe' }, jacket: { zh: '男式短衣', en: 'Man’s jacket' }, open: { zh: '对襟短衣', en: 'Front-opening jacket' }, faced: { zh: '镶边对襟短衣', en: 'Jacket with a faced front' } },
    label: { zh: '款式', en: 'Garment' },
    describe: { zh: '长袍长 110.5 厘米，圆领；男式短衣长 69 厘米，立领右衽；对襟短衣长 76 厘米，正中五对绳扣；镶边的一种门襟、下摆和袖口都镶深色皮，长度按 70 厘米估计。', en: 'The robe is 110.5 cm long with a round neck. The man’s jacket is 69 cm long, with a standing collar and a side closing. The front-opening one is 76 cm long and fastens down the middle with five pairs of cords. The faced one has dark skin along the opening, hem and cuffs, and its length is estimated at 70 cm.' },
  },
  applique: {
    type: 'choice', default: 'scroll', options: ['scroll', 'plain'], affects: 'geometry',
    optionLabels: { scroll: { zh: '云卷纹', en: 'Cloud scrolls' }, plain: { zh: '素面', en: 'Plain' } },
    label: { zh: '补绣纹样', en: 'Appliqué' },
    describe: { zh: '用鱼皮剪出云纹，再缝到衣服上。长袍的花纹集中在背后，一朵朵铺满整个背面。', en: 'Clouds cut from fish skin and stitched on. On the robe they cover the whole back.' },
  },
  skinColor: { type: 'color', default: '#cdb68a', label: { zh: '鱼皮', en: 'Fish skin' }, describe: { zh: '熟制鱼皮的浅黄褐色。', en: 'The pale tan of softened fish skin.' } },
  trimColor: { type: 'color', default: '#7d6240', label: { zh: '深色镶边', en: 'Dark bands' }, describe: { zh: '领口、袖口、两侧和下摆的深色鱼皮，还有长袍背后的云朵。', en: 'Darker skin at the neck, cuffs, sides and hem, and the clouds on the back of the robe.' } },
  appliqueColor: { type: 'color', default: '#e8dcbc', label: { zh: '云卷纹', en: 'Scrolls' }, describe: { zh: '镶边上的花纹和细条。', en: 'Scrolls and narrow strips on the bands.' } },
  threadColor: { type: 'color', default: '#43362c', label: { zh: '缝线与盘扣', en: 'Thread and cords' }, describe: { zh: '拼缝的线和鱼皮绳。', en: 'Seam thread and fish-skin cords.' } },
});

export type HezhenFishSkinCoatParams = ParamValues<typeof params>;
export const presets = {
  robe: {},
  jacket: { form: 'jacket', skinColor: '#b89470', trimColor: '#6d4b38' },
  open: { form: 'open', skinColor: '#d3c390', trimColor: '#8d7c55', appliqueColor: '#c4974f', threadColor: '#5b4d35' },
  faced: { form: 'faced', skinColor: '#c6c19f', trimColor: '#6f4a26', appliqueColor: '#33302f', threadColor: '#a08a62' },
  plain: { applique: 'plain', skinColor: '#ddd0b4', trimColor: '#94805f' },
} satisfies Record<string, Partial<HezhenFishSkinCoatParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  robe: { zh: '云纹长袍', en: 'Scrolled robe' }, jacket: { zh: '立领短衣', en: 'Collared jacket' }, open: { zh: '对襟短衣', en: 'Front-opening jacket' }, faced: { zh: '镶边对襟短衣', en: 'Faced front' }, plain: { zh: '素面长袍', en: 'Plain robe' },
};

type V = Vector3Tuple;
const WALL = .004, NECK = .33, BASE = .12;
/** Strip edges across half the body, and up the height of a sleeve. */
const HALF = [0, .17, NECK, .55, .78, 1], COLS = [...HALF.slice(1).map(u => -u).reverse(), ...HALF], ROWS = [0, .15, .5, .85, 1];
const round = (t: number) => Math.sqrt(Math.max(0, 1 - t * t));

export function createAsset(input: Partial<HezhenFishSkinCoatParams> = {}) {
  const p = resolveParams(params, input), robe = p.form === 'robe', faced = p.form === 'faced', open = p.form === 'open' || faced;
  const L = robe ? 1.105 : faced ? .7 : open ? .762 : .69, chest = robe ? .2925 : faced ? .27 : open ? .307 : .26, hem = robe ? .42 : faced ? .31 : open ? .345 : .285, band = robe ? .15 : faced ? .04 : open ? .025 : .1, slit = robe ? .4 : .14;
  const D = .075, DS = .045, deep = open ? .05 : 0, arm = L - .235 - deep, end = robe ? .871 : faced ? .8 : open ? .885 : .8, cuff = end - (robe ? .15 : faced ? .04 : open ? .02 : .12);
  const b = new AssetBuilder(meta.id).zone('skin', p.skinColor).zone('trim', p.trimColor)
    .zone('applique', p.appliqueColor).zone('thread', p.threadColor).zone('stand', '#5d4634');

  // Sheets: s = 1 is the front, s = -1 the back. Depth falls to zero at every fold.
  const width = (y: number) => lerp(hem, chest, Math.pow(Math.min(1, y / arm), .85));
  const lens = (v: number) => round(2 * v - 1);
  const lower = (u: number, y: number): V => {
    const gap = .02 * Math.max(0, 1 - y / slit);
    return [u * width(y), y, gap + (D - gap) * round(u)];
  };
  const upper = (s: number) => (u: number, t: number): V => {
    const a = Math.abs(u), top = L - (a < NECK ? (s > 0 ? .06 : .015) * round(a / NECK) : 0);
    const y = lerp(arm, top, t), v = (y - arm) / (L - arm), c = round(u);
    return [u * chest, y, D * c * round(v) + DS * (1 - c) * lens(v)];
  };
  const sleeve = (side: number) => (x: number, v: number): V => {
    const h = deep + (x < .36 ? lerp(.235, .2, (x - chest) / (.36 - chest)) : lerp(.2, .16, (x - .36) / (end - .36)));
    return [side * x, L - h * (1 - v), lerp(DS, .036, (x - chest) / (end - chest)) * lens(v)];
  };

  const lots: Record<'light' | 'dark' | 'trim' | 'inside', V[][]> = { light: [], dark: [], trim: [], inside: [] };
  const faces: Record<'1' | '-1', V[][]> = { '1': [], '-1': [] };
  const inner = ([x, y, z]: V, s: number): V => [x, y, s * Math.max(0, z - WALL)];
  const outer = ([x, y, z]: V, s: number): V => [x, y, s * z];
  const put = (list: V[][], q: V[], turn: boolean) => {
    const c = turn ? [...q].reverse() : q;
    list.push([c[0]!, c[1]!, c[2]!], [c[0]!, c[2]!, c[3]!]);
  };
  /** One cell, corners counter-clockwise from the front. `free` marks open edges by corner index. */
  const cell = (q: V[], s: 1 | -1, lot: 'light' | 'dark' | 'trim', free: readonly number[]) => {
    const out = q.map(c => outer(c, s)), back = q.map(c => inner(c, s));
    put(lots[lot], out, s < 0); put(faces[s === 1 ? '1' : '-1'], out, false); put(lots.inside, back, s > 0);
    for (const i of free) { const j = (i + 1) % 4; put(lots.trim, [out[j]!, out[i]!, back[i]!, back[j]!], s < 0); }
  };
  // The front-opening jacket has a pieced waist: strips from above and below meet in points.
  const WAIST = .33, POINT = .44;
  const levels = [0, ...(open ? [band, slit, faced ? .3 : WAIST] : [.05, band, ...(robe ? [.29, slit, .56, .72] : [slit, .3])]), arm].filter((y, i, a) => i === 0 || y > a[i - 1]!);
  const cuffs = [chest, ...(robe ? [chest + .032] : []), .36, ...[1, 2, 3].map(i => lerp(.36, cuff, i / 4)), cuff, ...(open ? [] : [end - .05]), end];
  for (const s of [1, -1] as const) {
    const up = upper(s);
    for (let i = 0; i < COLS.length - 1; i++) {
      const [u0, u1] = [COLS[i]!, COLS[i + 1]!], edge = i === 0 || i === COLS.length - 2, tone = i % 2 ? 'dark' : 'light';
      for (let j = 0; j < levels.length - 1; j++) {
        const [y0, y1] = [levels[j]!, levels[j + 1]!];
        cell([lower(u0, y0), lower(u1, y0), lower(u1, y1), lower(u0, y1)], s, (edge && !open) || y1 <= band + 1e-6 ? 'trim' : open && !faced && y1 <= WAIST ? (i % 2 ? 'light' : 'dark') : tone,
          [...(j === 0 ? [0] : []), ...(y0 < slit - 1e-6 && i === COLS.length - 2 ? [1] : []), ...(y0 < slit - 1e-6 && i === 0 ? [3] : [])]);
      }
      for (let j = 0; j < 4; j++) {
        const [a, c] = [ROWS[j]!, ROWS[j + 1]!];
        cell([up(u0, a), up(u1, a), up(u1, c), up(u0, c)], s, tone, j === 3 && Math.max(Math.abs(u0), Math.abs(u1)) <= NECK ? [2] : []);
      }
    }
    for (const side of [1, -1]) for (let i = 0; i < cuffs.length - 1; i++) for (let j = 0; j < 4; j++) {
      const f = sleeve(side), [a, c] = side > 0 ? [cuffs[i]!, cuffs[i + 1]!] : [cuffs[i + 1]!, cuffs[i]!], [v0, v1] = [ROWS[j]!, ROWS[j + 1]!];
      cell([f(a, v0), f(c, v0), f(c, v1), f(a, v1)], s, cuffs[i]! >= cuff - 1e-6 || (robe && i === 0) ? 'trim' : i % 2 ? 'light' : 'dark', i === cuffs.length - 2 ? [side > 0 ? 1 : 3] : []);
    }
  }
  b.add('skin_strips_light', triMesh(lots.light), 'skin');
  b.add('skin_strips_dark', triMesh(lots.dark), 'skin', { shade: faced ? .8 : open ? .68 : .9 });
  b.add('dark_bands', triMesh(lots.trim), 'trim');
  b.add('lining', triMesh(lots.inside), 'skin', { shade: .72 });

  // Everything sewn on follows the actual faces of the garment.
  const drape = (x: number, y: number, s: 1 | -1, lift: number): V => {
    for (const [a, c, d] of faces[s === 1 ? '1' : '-1']) {
      const k = (c![0] - a![0]) * (d![1] - a![1]) - (d![0] - a![0]) * (c![1] - a![1]);
      if (Math.abs(k) < 1e-9) continue;
      const m = ((x - a![0]) * (d![1] - a![1]) - (d![0] - a![0]) * (y - a![1])) / k;
      const n = ((c![0] - a![0]) * (y - a![1]) - (x - a![0]) * (c![1] - a![1])) / k;
      if (m > -1e-5 && n > -1e-5 && m + n < 1.00001) return [x, y, a![2] + m * (c![2] - a![2]) + n * (d![2] - a![2]) + s * lift];
    }
    return [x, y, s * lift];
  };
  const strip = (left: readonly Point2[], right: readonly Point2[], s: 1 | -1, lift: number, across = 1) => {
    const out: V[][] = [];
    const at = (i: number, k: number) => drape(lerp(left[i]![0], right[i]![0], k / across), lerp(left[i]![1], right[i]![1], k / across), s, lift);
    for (let i = 0; i < left.length - 1; i++) for (let k = 0; k < across; k++) put(out, [at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k)], s < 0);
    return triMesh(out);
  };
  const line = (path: readonly Point2[], w: number, s: 1 | -1, lift = .0022) => {
    const off = (k: number) => path.map(([x, y], i): Point2 => {
      const [a, c] = [path[Math.max(0, i - 1)]!, path[Math.min(path.length - 1, i + 1)]!], d = Math.hypot(c[0] - a[0], c[1] - a[1]);
      return [x - k * (c[1] - a[1]) / d, y + k * (c[0] - a[0]) / d];
    });
    return strip(off(w / 2), off(-w / 2), s, lift);
  };
  const dense = (path: readonly Point2[], n: number): Point2[] => path.flatMap((q, i): Point2[] => i === path.length - 1 ? [[...q]] :
    Array.from({ length: n }, (_, k): Point2 => [lerp(q[0], path[i + 1]![0], k / n), lerp(q[1], path[i + 1]![1], k / n)]));

  // Right-hand closing: the band rounds the neck, then slants to the armpit.
  const closing: Point2[] = [[.0965, L - .004], [.05, L - .054], [0, L - .062], [-.05, L - .072], [-.12, L - .12], [-.19, L - .175], [-chest + .006, L - .24]];
  const turned: Point2[] = [[.165, L - .006], [.122, L - .1], [.05, L - .135], [-.03, L - .15], [-.09, L - .2], [-.15, L - .27], [-.78 * width(L - .335), L - .335]];
  if (!open) b.add('right_closing_band', strip(dense(turned, 4), dense(closing, 4), 1, .005, 5), 'trim', { shade: .94 });

  if (robe) {
    // A cloud-edged yoke behind the neck.
    const yoke: Point2[] = [[.09, L - .022], [.112, L - .036], [.108, L - .08], [.066, L - .1], [.046, L - .118], [.04, L - .145], [.004, L - .154]];
    b.add('back_yoke', strip(yoke.map(([x, y]): Point2 => [-x, y]).reverse(), [...yoke].reverse(), -1, .0075, 5), 'trim', { shade: 1.2 });
  }

  const seams: BufferGeometry[] = open ? [] : [line(dense(turned, 4), .005, 1, .0066), line(dense(closing.slice(3), 4), .004, 1, .0066)];
  if (!open) for (const s of [1, -1] as const) {
    seams.push(line(COLS.slice(1, -1).map((u): Point2 => [u * width(band), band]), .005, s));
    for (const k of [-1, 1]) seams.push(line(levels.slice(2).map((y): Point2 => [k * .78 * width(y), y]), .005, s));
  }
  // Two fronts meet at the middle.
  const down = dense([[0, .004], [0, L - .064]], 7);
  const shift = (dx: number) => down.map(([x, y]): Point2 => [x + dx, y]);
  if (faced) {
    // Each front edge is faced with a broad strip of dark skin, and another piece rounds the neck.
    b.add('front_facings', combine([strip(shift(-.038), shift(-.0015), 1, .0036), strip(shift(.0015), shift(.038), 1, .0036)]), 'trim', { shade: 1.25 });
    const neck = COLS.filter(u => Math.abs(u) <= NECK).map((u): Point2 => { const q = upper(1)(u, 1); return [q[0], q[1] - .002]; });
    b.add('neck_facing', strip(dense(neck, 4), dense(neck.map(([x, y]): Point2 => [x * 1.42, y - .034]), 4), 1, .0062, 4), 'trim', { shade: .75 });
    for (const k of [-1, 1]) seams.push(line(shift(k * .038), .003, 1, .0046));
  } else if (open) {
    const points: Record<'light' | 'dark', BufferGeometry[]> = { light: [], dark: [] };
    for (const s of [1, -1] as const) {
      const zig: Point2[] = [];
      for (let i = 0; i < COLS.length - 1; i++) {
        const at = (u: number, y: number): Point2 => [u * width(y), y], m = (COLS[i]! + COLS[i + 1]!) / 2;
        // Each lower strip runs up into a point between two upper ones.
        const l = at(COLS[i]!, WAIST), r = at(COLS[i + 1]!, WAIST), tip = at(m, POINT);
        points[i % 2 ? 'light' : 'dark'].push(strip([l, tip], [r, [tip[0] + .001, tip[1]]], s, .0012));
        zig.push(l, tip);
      }
      zig.push([width(WAIST) * .999, WAIST]);
      zig[0] = [-width(WAIST) * .999, WAIST];
      seams.push(line(zig, .003, s, .002));
    }
    b.add('waist_points_light', combine(points.light), 'skin');
    b.add('waist_points_dark', combine(points.dark), 'skin', { shade: .68 });
    // A strip of dark skin covers the opening.
    b.add('front_placket', strip(shift(-.046), shift(.004), 1, .0036), 'skin', { shade: .6 });
    seams.push(line(shift(.004), .004, 1, .0046));
  }
  b.add('seams', combine(seams), 'thread');
  const pale: BufferGeometry[] = [];
  if (!open) for (const s of [1, -1] as const) {
    pale.push(line(COLS.map((u): Point2 => [u * width(.05) * .995, .05]), .008, s));
    for (const k of [-1, 1]) pale.push(line([.02, .15, .5, .85, .98].map((v): Point2 => [k * (end - .05), sleeve(k)(end - .05, v)[1]]), .008, s));
  }
  if (pale.length) b.add('edge_strips', combine(pale), 'applique');

  if (p.applique === 'scroll') {
    const curl = (x: number, y: number, r: number, k: number, up: number, s: 1 | -1, w = .0075) =>
      line(spiral(0, 0, r, r * .22, -Math.PI / 2, 1.25, 10).map(([a, c]): Point2 => [x + k * a, y + up * c]), w, s, .0072);
    /** An S of two curls on one stem. */
    const ess = (x: number, y: number, r: number, k: number, s: 1 | -1, w = .0075) => {
      const half = spiral(r * .7, r * 1.1, r, r * .22, -Math.PI / 2, 1.25, 10);
      return line([...half.map(([a, c]): Point2 => [x + k * a, y + c]).reverse(), ...half.map(([a, c]): Point2 => [x - k * a, y - c])], w, s, .0055);
    };
    const g: BufferGeometry[] = [];
    if (faced) {
      // Dark S shapes in pairs beside the facings, larger at the chest, with a small one near the hem.
      const upright = (x: number, y: number, r: number, k: number) => {
        const half = spiral(0, r, r, r * .3, -Math.PI / 2, 1.1, 10);
        return line([...half.map(([a, c]): Point2 => [x - k * a * .8, y + c]).reverse(), ...half.slice(1).map(([a, c]): Point2 => [x + k * a * .8, y - c])], .01, 1, .0055);
      };
      for (const k of [-1, 1]) g.push(...[.145, .33, .51].map(y => upright(k * .068, y, .025, k)), upright(k * .14, L - .085, .029, k), ess(k * .15, .085, .015, k, 1, .01), ess(k * (end - .075), L - .11, .016, k, 1, .009));
    } else if (open) {
      // Broad S shapes in pairs down the front, along the hem and at the cuffs.
      for (const k of [-1, 1]) g.push(...[.17, .33, .49].map(y => ess(k * .09, y, .021, k, 1, .012)), ess(k * .25, .065, .018, k, 1, .012), ess(k * .27, .065, .018, k, -1, .012), ess(k * .14, .06, .016, k, -1, .011));
      for (const s of [1, -1] as const) for (const k of [-1, 1]) g.push(ess(k * (end - .05), L - .11, .018, k, s, .012));
    } else for (const s of [1, -1] as const) for (const k of [-1, 1]) g.push(curl(k * (cuff + (robe ? .045 : .035)), L - .085, robe ? .032 : .024, k, 1, s));
    if (robe) {
      g.push(...[.24, .4, .56, .7].map((y, i) => curl(.88 * width(y), y, .024, i % 2 ? 1 : -1, 1, 1)));
      g.push(curl(.03, L - .102, .02, 1, 1, 1), curl(-.105, L - .165, .02, -1, 1, 1));
      // Clouds of dark skin fill the back in mirrored rows, with a swag of them at the hips.
      const CLOUD: Point2[] = [[0, 1], [.3, .84], [.3, .42], [.7, .6], [1, .2], [.76, -.22], [.3, -.14], [0, -.5]];
      const shape = [...CLOUD, ...CLOUD.slice(1, -1).reverse().map(([x, y]): Point2 => [-x, y])];
      const fan = (x: number, y: number, w: number, h: number) => triMesh(shape.map(([a, c], i) => {
        const [d, e] = shape[(i + 1) % shape.length]!;
        return [drape(x, y, -1, .0045), drape(x + a * w, y + c * h, -1, .0045), drape(x + d * w, y + e * h, -1, .0045)];
      }));
      const rows: [number, number, number, number][] = [
        [.19, .07, .036, .03], [.225, .155, .034, .03], [.125, .16, .046, .046], [0, .25, .056, .05], [.225, .29, .034, .036], [.12, .3, .03, .024],
        [0, .4, .062, .058], [.165, .41, .045, .046], [0, .55, .046, .044], [.092, .535, .042, .038], [.175, .5, .038, .036],
        [0, .66, .042, .042], [.082, .71, .034, .032], [.19, .7, .05, .075], [0, .785, .05, .042], [.2, .9, .036, .075], [0, .915, .03, .06],
      ];
      b.add('back_clouds', combine(rows.flatMap(([x, d, w, h]) => (x ? [-1, 1] : [1]).map(k => fan(k * x, L - d, w, h)))), 'trim', { shade: .72 });
      // A pale pair of curls marks the larger clouds.
      for (const [x, d, w] of rows.filter(q => q[2] >= .045)) for (const m of x ? [-1, 1] : [1]) for (const k of [-1, 1])
        g.push(line(spiral(0, 0, w * .3, w * .1, -Math.PI / 2, 1, 6).map(([a, c]): Point2 => [m * x + k * (a + w * .42), L - d + c + w * .06]), .004, -1, .0062));
      for (const k of [-1, 1]) g.push(line(spiral(0, 0, .024, .0053, -Math.PI / 2, 1.25, 10).map(([a, c]): Point2 => [k * (.035 + a), L - .085 + c]), .0075, -1, .0092));
    } else if (!open) for (const s of [1, -1] as const) for (const k of [-1, 1]) g.push(ess(k * .13, .2, .028, k, s));
    b.add('cloud_scrolls', combine(g), 'applique');
  }

  if (!robe) {
    // Standing collar on the neck edge, split where the front closes.
    const mouth = COLS.filter(u => Math.abs(u) <= NECK), f = upper(1), k = upper(-1);
    const loop = [...mouth.map(u => outer(f(u, 1), 1)), ...mouth.slice(1, -1).reverse().map(u => outer(k(u, 1), -1))];
    const rise = ([x, , z]: V): V => [x * .8, L + .03, z * .72], inset = ([x, y, z]: V): V => [x * .93, y, z * .9];
    const tri: V[][] = [];
    loop.forEach((a, i) => {
      const c = loop[(i + 1) % loop.length]!, [ia, ic] = [inset(a), inset(c)], [ra, rc] = [rise(a), rise(c)];
      put(tri, [a, c, rc, ra], false); put(tri, [ia, ic, inset(rc), inset(ra)], true);
      put(tri, [ra, rc, inset(rc), inset(ra)], false); put(tri, [a, c, ic, ia], true);
    });
    b.add('standing_collar', triMesh(tri), faced ? 'skin' : 'trim');
    // Pairs of loops cross the middle opening, five on one jacket and six on the faced one; on the other jacket the cords follow the side closing.
    if (open) b.add('knotted_cords', combine((faced ? [.1, .19, .28, .37, .46, .55] : [.085, .215, .345, .475, .605]).flatMap(d => {
      const [a, m, c] = [drape(faced ? -.04 : -.055, L - d, 1, .006), drape(faced ? 0 : .004, L - d, 1, .008), drape(faced ? .04 : .05, L - d, 1, faced ? .006 : .004)];
      return [rod(a, m, .003, 5), rod(m, c, .003, 5), rod([m[0], m[1], m[2] - .006], [m[0], m[1], m[2] + .006], .007, 6)];
    })), faced ? 'thread' : 'applique');
    const cords = open ? [] : [[-.05, L - .074], [-.14, L - .137], [-chest + .035, L - .22], [-chest + .03, L - .37]].flatMap(([x, y]) => {
      const a = drape(x! + .035, y! - .03, 1, .005), m = drape(x!, y!, 1, .006), c = drape(x! - .022, y! + .019, 1, .004);
      return [rod(a, m, .003, 5), rod(m, c, .003, 5), rod([m[0], m[1], m[2] - .004], [m[0], m[1], m[2] + .006], .007, 6)];
    });
    if (cords.length) b.add('knotted_cords', combine(cords), 'thread');
  }

  // The bar carries the garment inside the shoulder fold of both sleeves.
  b.add('display_stand', rack(2 * end + .08, L - .018 * (1 + deep / .235) + BASE, .3).translate(0, -BASE, 0), 'stand');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
