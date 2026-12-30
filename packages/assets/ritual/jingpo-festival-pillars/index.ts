import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, lathe, loft, quadMesh, resolveParams, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'jingpo-festival-pillars', version: '0.3.0', category: 'ritual', ethnicGroups: ['jingpo'],
  name: { zh: '景颇族目瑙示栋', en: 'Jingpo festival pillars' },
  summary: {
    zh: '每年正月，云南德宏的景颇族跳起目瑙纵歌，上万人踏着同一个鼓点前行。舞场中央立着示栋：四块竖牌，中间两块高的绘着太阳，两侧矮的绘着月亮。下面的横牌是一只犀鸟，一头是尾，一头是弯弯的喙。牌上交缠的波纹和回纹，既是祖先迁徙的路，也是舞队要走的路。',
    en: 'Each new year the Jingpo of Dehong, Yunnan, gather in thousands for their great festival dance. Four painted boards stand at the center of the ground. Suns mark the tall inner pair and moons the lower outer pair. The crosspiece is a hornbill, with a straight tail at one end and a curved beak at the other. The braided waves and square spirals trace the migration of the ancestors and the path the dancers follow.',
  },
  tags: ['云南', '德宏', '陇川', '目瑙纵歌', '图腾', '蕨纹', '犀鸟', '孔雀', 'Yunnan', 'Dehong', 'festival', 'sacred', 'hornbill', 'Kachin'],
  dimensions: [17, 13, 4.6], triangleBudget: 3400, license: 'CC-BY-4.0', sacred: true,
  etiquette: {
    zh: '示栋是景颇族神圣的象征，舞队由手执长刀的领舞者带领，依固定路线绕行。请不要攀爬、毁坏或戏用它的形象。',
    en: 'These pillars are sacred to the Jingpo. Dancers follow a set route behind leaders carrying long swords. Never make them climbable, destructible or an object of ridicule.',
  },
};

export const params = defineParams({
  style: {
    type: 'choice', options: ['yingjiang', 'nongqiu'], default: 'yingjiang', affects: 'geometry',
    label: { zh: '样式', en: 'Set' },
    optionLabels: { yingjiang: { zh: '盈江', en: 'Yingjiang' }, nongqiu: { zh: '弄丘村', en: 'Nongqiu village' } },
    describe: { zh: '盈江的牌顶画竖条纹和日月，横牌两端是彩绘。芒市弄丘村的牌顶画放射光芒，横牌一端做成犀鸟的头。', en: 'At Yingjiang the boards end in stripes over a sun or moon, and the ends of the crosspiece are painted. At Nongqiu, in Mangshi, rays fan out at the top and the crosspiece ends in a hornbill’s head.' },
  },
  height: {
    type: 'range', default: 13, min: 5, max: 16, step: .5, unit: 'm', affects: 'geometry',
    label: { zh: '高牌高度', en: 'Height of the tall boards' },
    describe: { zh: '从地面到高牌顶端，整组等比缩放。', en: 'From the ground to the top of the inner boards. The whole group scales with it.' },
  },
  swords: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '交叉长刀', en: 'Crossed swords' },
    describe: { zh: '两块高牌之间的一对长刀，象征勇敢刚强。', en: 'A pair of long swords between the tall boards, standing for courage.' },
  },
  birds: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '木雕犀鸟与孔雀', en: 'Carved hornbill and peacock' },
    describe: { zh: '非遗资料记载，横牌两端另设木雕犀鸟、孔雀各一只。照片里的两处示栋没有。弄丘村的横牌本身带犀鸟头，只加孔雀。', en: 'Heritage records describe a carved hornbill and peacock at the ends of the crosspiece. The two photographed sets do not have them. The Nongqiu crosspiece already has a hornbill’s head, so only the peacock is added there.' },
  },
  boardColor: { type: 'color', default: '#ece8e0', label: { zh: '牌底', en: 'Boards' }, describe: { zh: '木牌的白底。', en: 'White ground of the boards.' } },
  redColor: { type: 'color', default: '#c2464c', label: { zh: '红纹', en: 'Red' }, describe: { zh: '太阳、回纹和部分波线。', en: 'Suns, square spirals and part of the waves.' } },
  blackColor: { type: 'color', default: '#201d1f', label: { zh: '黑纹', en: 'Black' }, describe: { zh: '波线和条纹里的黑色。', en: 'Black in the waves and stripes.' } },
});

export type FestivalPillarsParams = ParamValues<typeof params>;
export const presets = {
  festival: {}, boards: { swords: false }, carved: { birds: true }, nongqiu: { style: 'nongqiu' },
} satisfies Record<string, Partial<FestivalPillarsParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  festival: { zh: '节日示栋', en: 'Festival ground' }, boards: { zh: '只看牌柱', en: 'Boards only' }, carved: { zh: '带木雕鸟', en: 'With carved birds' },
  nongqiu: { zh: '弄丘村示栋', en: 'Nongqiu set' },
};

export function createAsset(input: Partial<FestivalPillarsParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('board', p.boardColor).zone('red', p.redColor).zone('black', p.blackColor)
    .zone('blue', '#2f5f9e').zone('green', '#4f9a7c').zone('gold', '#d9a53a').zone('wood', '#a2582c').zone('steel', '#9da2a5').zone('stone', '#4c4843');
  type Paint = 'board' | 'red' | 'black' | 'blue' | 'green' | 'gold' | 'wood';
  const D = .48, BEAM = .56, nong = p.style === 'nongqiu';
  const quads: Record<Paint, Vector3Tuple[][]> = { board: [], red: [], black: [], blue: [], green: [], gold: [], wood: [] };
  const tris: Record<Paint, Vector3Tuple[][]> = { board: [], red: [], black: [], blue: [], green: [], gold: [], wood: [] };
  // Paint lies flat on both faces of a board, each layer a few millimeters above the last.
  const paint = (color: Paint, q: Point2[], depth: number, layer = 1) => {
    for (const k of [1, -1]) {
      const pts = q.map(([x, y]): Vector3Tuple => [x, y, k * (depth / 2 + .007 * layer)]);
      const area = q.reduce((sum, [x, y], i) => { const [u, v] = q[(i + 1) % q.length]!; return sum + x * v - u * y; }, 0);
      (q.length === 4 ? quads : tris)[color].push(area * k > 0 ? pts : pts.reverse());
    }
  };
  const line = (color: Paint, path: Point2[], w: number, depth: number, layer = 1) => {
    const sides = path.map(([x, y], i) => {
      const dir = (a: Point2, c: Point2): Point2 => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [(c[0] - a[0]) / l, (c[1] - a[1]) / l]; };
      const d0 = i ? dir(path[i - 1]!, path[i]!) : dir(path[0]!, path[1]!), d1 = i < path.length - 1 ? dir(path[i]!, path[i + 1]!) : d0;
      const mx = -(d0[1] + d1[1]), my = d0[0] + d1[0], l = Math.hypot(mx, my), k = w / 2 / Math.max(.5, (mx * -d0[1] + my * d0[0]) / l);
      return [[x + mx / l * k, y + my / l * k], [x - mx / l * k, y - my / l * k]] as [Point2, Point2];
    });
    for (let i = 1; i < sides.length; i++) paint(color, [sides[i - 1]![0], sides[i - 1]![1], sides[i]![1], sides[i]![0]], depth, layer);
  };
  const star = (color: Paint, x: number, y: number, R: number, depth: number, layer: number) => {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, q = (t: number, r: number): Point2 => [x + r * Math.sin(t), y + r * Math.cos(t)];
      paint(color, [[x, y], q(a - Math.PI / 8, R * .45), q(a, R), q(a + Math.PI / 8, R * .45)], depth, layer);
    }
  };
  const disc = (color: Paint, x: number, y: number, r: number, depth: number, layer: number) =>
    [0, 1, 2, 3, 4].forEach(i => {
      const at = (n: number): Point2 => [x + r * Math.cos(n * Math.PI / 5), y + r * Math.sin(n * Math.PI / 5)];
      paint(color, [[x, y], at(2 * i), at(2 * i + 1), at(2 * i + 2)], depth, layer);
    });
  /** A square spiral wound inward from one corner of its cell. */
  const fret = (x: number, y: number, w: number, h: number, flip: number, depth: number) => {
    const u = w / 2, v = h / 2, a = w / 3.6, c = h / 3.6;
    const q: Point2[] = [[-u, -v], [-u, v], [u, v], [u, -v], [-u + a, -v], [-u + a, v - c], [u - a, v - c], [u - a, -v + c], [0, -v + c]];
    line('red', q.map(([s, t]): Point2 => [x + flip * s, y + t]), .075, depth);
  };

  b.add('platform', combine([box([13.8, .54, 4.6], [0, .27, 0]), box([11.4, .5, 3.4], [0, .77, 0]), box([10.2, .46, 2.2], [0, 1.23, 0])]), 'stone');
  const FOOT = 1.44, B0 = 3.06, B1 = 4.14, NECK = 5.16;
  const HEAD: Paint[] = ['blue', 'red', 'green', 'black', 'blue'];
  const posts = [['outer_left', -4.28], ['inner_left', -1.71], ['inner_right', 1.71], ['outer_right', 4.28]] as const;
  posts.forEach(([name, x], n) => {
    const tall = n === 1 || n === 2, w = .42, top = tall ? 13 : 12.2, body = top - 1.85;
    // The tall boards end in a rounded head, the low ones in a hollow one.
    const crown = (u: number) => top - (tall ? .14 * (u / w) ** 2 : .16 * (1 - (u / w) ** 2));
    b.add(name + '_foot', box([1.08, B0 - FOOT, D], [x, (B0 + FOOT) / 2, 0]), 'wood');
    b.add(name + '_waist', extrudeFront([[x - .52, B1], [x + .52, B1], [x + .4, B1 + .3], [x + .4, NECK - .3], [x + .5, NECK - .06], [x + .5, NECK], [x - .5, NECK], [x - .5, NECK - .06], [x - .4, NECK - .3], [x - .4, B1 + .3]], D), 'board');
    const us = [w, w / 2, 0, -w / 2, -w];
    b.add(name + '_board', extrudeFront([[x - w, NECK], [x + w, NECK], ...us.map((u): Point2 => [x + u, crown(u)])], D), 'board');
    const curve = (k: number): Point2[] => [[x + k * .4, B1 + .04], [x + k * .24, B1 + .34], [x + k * .24, NECK - .34], [x + k * .4, NECK - .04]];
    for (const [color, k] of [['black', -.95], ['red', -.5], ['blue', .5], ['black', .95]] as const) line(color, curve(k), .1, D);
    if (nong) {
      // White rays fan out over a red or blue ground from a half disc at its foot.
      const ground = tall ? 'red' : 'blue', y = body + .05;
      for (let i = 1; i < us.length; i++) { const [u0, u1] = [us[i - 1]! * .95, us[i]! * .95]; paint(ground, [[x + u1, body], [x + u0, body], [x + u0, crown(u0) - .02], [x + u1, crown(u1) - .02]], D); }
      for (const deg of [-66, -44, -24, -8, 8, 24, 44, 66]) {
        const t = deg * Math.PI / 180, [s, c] = [Math.sin(t), Math.cos(t)], r = Math.min(.37 / Math.abs(s), 1.55 / c);
        paint('board', [[x + .3 * s, y + .3 * c], [x + r * s + .028 * c, y + r * c - .028 * s], [x + r * s - .028 * c, y + r * c + .028 * s]], D, 2);
      }
      const half = (color: Paint, r: number, layer: number) => [0, 1, 2].forEach(i => { const at = (n: number): Point2 => [x + r * Math.cos(n * Math.PI / 6), y + r * Math.sin(n * Math.PI / 6)]; paint(color, [[x, y], at(2 * i), at(2 * i + 1), at(2 * i + 2)], D, layer); });
      half('board', .26, 2); half(ground, .2, 3);
      (['gold', 'blue', 'board', 'blue', 'red'] as const).forEach((color, i) => paint(color, [[x - .47 + i * .2, FOOT + .02], [x - .33 + i * .2, FOOT + .02], [x - .33 + i * .2, B0 - .02], [x - .47 + i * .2, B0 - .02]], D));
    }
    // Stripes, then a blue square with the sun or the moon.
    else HEAD.forEach((color, i) => { const u0 = -w + .02 + i * .164, u1 = u0 + .13; paint(color, [[x + u0, body + .8], [x + u1, body + .8], [x + u1, crown(u1) - .02], [x + u0, crown(u0) - .02]], D); });
    if (!nong) paint('blue', [[x - w + .02, body], [x + w - .02, body], [x + w - .02, body + .76], [x - w + .02, body + .76]], D);
    if (nong) { /* the rays stand for sun and moon */ }
    else if (tall) { star('red', x, body + .38, .34, D, 2); disc('gold', x, body + .38, .1, D, 3); }
    else {
      const at = (r: number, y: number, t: number): Point2 => [x + r * Math.cos(t), body + y + r * Math.sin(t)];
      for (let i = 0; i < 6; i++) { const t0 = i / 6 * Math.PI, t1 = (i + 1) / 6 * Math.PI; paint('board', [at(.3, .26, t0), at(.3, .26, t1), [x + .3 * Math.cos(t1), body + .26 + .1 * Math.sin(t1)], [x + .3 * Math.cos(t0), body + .26 + .1 * Math.sin(t0)]], D, 2); }
    }
    // Braided waves climb the tall boards, square spirals the low ones.
    const y0 = NECK + .1, y1 = body - .1;
    if (tall) {
      const strands: [Paint, number, number, number][] = n === 1
        ? [['blue', 0, .27, 0], ['red', 0, .27, Math.PI * 2 / 3], ['black', 0, .27, Math.PI * 4 / 3]]
        : [['gold', -.19, .13, 0], ['green', -.19, .13, Math.PI], ['blue', .19, .13, 0], ['black', .19, .13, Math.PI]];
      strands.forEach(([color, dx, amp, phase], i) => line(color, Array.from({ length: 21 }, (_, k): Point2 => [x + dx + amp * Math.sin(k * Math.PI / 3 + phase), y0 + (y1 - y0) * k / 20]), n === 1 ? .1 : .085, D, 1 + i * .7));
    } else {
      const N = 7, step = (y1 - y0) / N;
      for (let i = 0; i < N; i++) fret(x, y0 + step * (i + .5), .6, step - .2, n ? -1 : 1, D);
    }
  });

  // One long crosspiece in the shape of a hornbill: a straight tail and a curved beak.
  const HB = B1 - B0, mid = (B0 + B1) / 2, L = -8.5, R = nong ? 5.5 : 6.7;
  const beakTop: Point2[] = [[R, B1], [7.3, B1 + .06], [7.9, B1], [8.3, B1 - .28], [8.5, B1 - .78]], beakLow: Point2[] = [[R, B0], [7.15, B0 + .22], [7.65, B0 + .42], [8.05, B0 + .36], [8.4, B0 + .12]];
  b.add('crosspiece', combine([box([R - L, HB, BEAM], [(L + R) / 2, mid, 0]), ...(nong ? [] : beakTop.slice(1)).map(([x1, t1], i) => { const [x0, t0] = beakTop[i]!, [u0, l0] = beakLow[i]!, [u1, l1] = beakLow[i + 1]!; return extrudeFront([[u0, l0], [u1, l1], [x1, t1], [x0, t0]], BEAM); })]), 'board');
  const BANDS: Paint[] = ['green', 'red', 'black', 'red', 'green'];
  if (nong) {
    // A black tail with a red and gold panel, and the head: black neck, red casque, yellow beak.
    const strip = (color: Paint, x0: number, x1: number, f0: number, f1: number, layer: number) => paint(color, [[x0, B0 + HB * f0], [x1, B0 + HB * f0], [x1, B0 + HB * f1], [x0, B0 + HB * f1]], BEAM, layer);
    strip('black', L + .02, -5.73, .01, .99, 1);
    strip('red', -7.75, -6.55, .01, .99, 2);
    for (let i = 0; i < 4; i++) strip('black', -7.75, -6.55, .19 + i * .2, .22 + i * .2, 3);
    for (const x0 of [-7.6, -6.95]) strip('gold', x0, x0 + .25, .01, .99, 2.5);
    b.add('head_neck', extrudeFront([[R - .02, B0 + .02], [6.05, B0 + .3], [6.35, B0 + .75], [6.3, B1 + .1], [R - .02, B1 - .02]], BEAM * .94), 'black');
    for (const dx of [0, .28]) line('board', [[5.75 + dx, B0 + .3 + dx * .5], [5.86 + dx, mid + .1], [5.8 + dx, B1 - .12]], .07, BEAM);
    b.add('head_casque', extrudeFront([[R + .05, B1 - .04], [6.1, B1 - .1], [6.32, B1 + .15], [6.2, B1 + .5], [5.95, B1 + .62], [5.6, B1 + .3]], BEAM * 1.08), 'red');
    b.add('head_beak', extrudeFront([[6.2, B1 - .02], [6.7, B1 + .1], [7.05, B1], [7.45, B1 - .3], [7.15, B1 + .2], [6.7, B1 + .45], [6.22, B1 + .42]], BEAM * .8), 'gold');
    fret(-5.27, mid, .6, .52, -1, BEAM); fret(5.15, mid, .44, .52, 1, BEAM);
  } else BANDS.forEach((color, i) => {
    const f0 = .03 + i * .2, f1 = f0 + .13;
    paint(color, [[L + .02, B1 - HB * f1], [-7.1, B1 - HB * f1], [-7.1, B1 - HB * f0], [L + .02, B1 - HB * f0]], BEAM);
    const at = (k: number, f: number): Point2 => [beakTop[k]![0] * (1 - f) + beakLow[k]![0] * f, beakTop[k]![1] * (1 - f) + beakLow[k]![1] * f];
    for (let k = 0; k < 4; k++) paint(color, [at(k, f1), at(k + 1, f1), at(k + 1, f0), at(k, f0)], BEAM);
  });
  if (!nong) star('red', -6.6, mid, .38, BEAM, 1);
  if (!nong) disc('gold', -5.85, mid, .32, BEAM, 1);
  if (!nong) star('red', 5.35, mid, .38, BEAM, 1);
  if (!nong) for (const k of [-.3, 0, .3]) line('black', [5.85, 6.05, 6.25, 6.45, 6.62].map((x, i): Point2 => [x, mid + k + (i % 2 ? .07 : -.07)]), .06, BEAM);
  const bosses: BufferGeometry[] = [];
  for (const [, x] of posts) {
    paint('wood', [[x - .53, B0 + .02], [x + .53, B0 + .02], [x + .53, B1 - .02], [x - .53, B1 - .02]], BEAM);
    for (const dx of [-.25, .25]) for (const dy of [-.25, .25]) for (const k of [1, -1])
      bosses.push(lathe([[.17, 0], [0, .15]], 8).rotateX(k * Math.PI / 2).translate(x + dx, mid + dy, k * (BEAM / 2 + .006)));
  }
  b.add('crosspiece_bosses', combine(bosses), 'gold');
  for (const [x, w] of [[-3.42, .56], [-2.57, .56], [-.62, .92], [.62, .92], [2.57, .56], [3.42, .56]] as const) fret(x, mid, w, .52, Math.sign(x), BEAM);
  // Small teeth run along both edges between the outer posts.
  for (const [x0, x1] of [[-3.7, -2.28], [-1.12, 1.12], [2.28, 3.7]] as const) {
    const n = Math.round((x1 - x0) / .28);
    for (let i = 0; i < n; i++) for (const k of [-1, 1]) {
      const x = x0 + (x1 - x0) * (i + .5) / n, y = mid + k * (HB / 2 - .02);
      paint((['blue', 'red', 'gold'] as const)[i % 3]!, [[x - .11, y], [x + .11, y], [x, y - k * .14]], BEAM);
    }
  }
  for (const color of ['board', 'red', 'black', 'blue', 'green', 'gold', 'wood'] as const) {
    const flat = [quads[color].length ? quadMesh(quads[color]) : undefined, tris[color].length ? triMesh(tris[color]) : undefined].filter(g => g !== undefined);
    if (flat.length) b.add('painted_' + color, combine(flat), color);
  }

  if (p.swords) for (const k of [-1, 1]) {
    // Hilts rest against the tall boards; the broad, slant-cut tips point up.
    const name = k < 0 ? 'left' : 'right', put = (g: BufferGeometry) => g.rotateZ(-k * .7).translate(0, 6.6, -k * .05);
    b.add(name + '_sword_blade', put(extrudeFront([[-.1, -1.2], [.1, -1.2], [.17, 1.45], [-.17, 1.85]], .08)), 'steel', { shade: k < 0 ? 1 : 1.12 });
    b.add(name + '_sword_hilt', put(combine([box([.36, .1, .22], [0, -1.2, 0]), loft([{ at: [0, -1.2, 0], rx: .09, ry: .08 }, { at: [0, -1.95, 0], rx: .11, ry: .1 }], { sides: 6 })])), 'gold');
  }
  if (p.swords) b.add('crossing_pin', lathe([[0, -.12], [.07, -.12], [.07, .12], [0, .12]], 8).rotateX(Math.PI / 2).translate(0, 6.6, 0), 'gold');
  if (p.birds) {
    const y = B1 - .03, px = nong ? -7.2 : 5.7;
    const bird = (k: number, pts: Point2[]) => extrudeFront(k > 0 ? pts.map(([x, v]): Point2 => [px + x, y + v]) : pts.map(([x, v]): Point2 => [-7.4 - x, y + v]).reverse(), .14, { bevel: .02 });
    if (!nong) b.add('hornbill', bird(-1, [[-.42, .1], [-.1, 0], [.12, 0], [.28, .2], [.3, .42], [.42, .5], [.72, .42], [.6, .58], [.4, .74], [.2, .72], [.12, .56], [.05, .4], [-.2, .3], [-.62, .3], [-.66, .18]]), 'black');
    if (!nong) b.add('hornbill_casque', bird(-1, [[.36, .7], [.62, .58], [.66, .68], [.46, .82]]), 'gold');
    b.add('peacock', bird(1, [[-.1, 0], [.12, 0], [.24, .2], [.24, .46], [.36, .52], [.26, .6], [.22, .7], [.12, .62], [.1, .42], [-.1, .3]]), 'green');
    b.add('peacock_tail', bird(1, [[-.06, .06], [0, .3], [-.12, .72], [-.32, .84], [-.5, .74], [-.62, .54], [-.66, .3], [-.5, .12]]), 'green', { shade: 1.35 });
    b.add('peacock_eyes', combine([[-.2, .64], [-.38, .66], [-.5, .5], [-.52, .32]].map(([x, v]) => lathe([[0, -.085], [.055, -.085], [.055, .085], [0, .085]], 6).rotateX(Math.PI / 2).translate(px + x!, y + v!, 0))), 'gold');
  }
  b.scale(p.height / 13);
  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
