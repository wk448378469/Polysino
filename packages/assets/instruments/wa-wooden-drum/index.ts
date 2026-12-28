import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, hash2, loft, quadMesh, resolveParams, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'wa-wooden-drum', version: '0.4.0', category: 'instruments', ethnicGroups: ['wa'],
  name: { zh: '佤族木鼓', en: 'Wa log drums' },
  summary: {
    zh: '云南沧源、西盟的佤族村寨把木鼓看作通天的神器。人们进山砍下大树，全寨一同把树段拉回来，在中间开一道长槽，再从槽口向里掏空。木鼓成对供放，大的称母鼓，小的称公鼓。敲鼓的人手握两头粗、中间细的木槌，向鼓身两侧杵击。',
    en: 'In the Wa villages of Cangyuan and Ximeng, Yunnan, log drums are held sacred. The whole village hauls a tree trunk home from the forest, then carvers hollow it through one long slot. The drums are kept in pairs, a larger mother drum and a smaller father drum. Players strike the sides with dumbbell-shaped mallets.',
  },
  tags: ['云南', '沧源', '西盟', '木鼓房', '拉木鼓', '祭祀', 'Yunnan', 'Cangyuan', 'Ximeng', 'slit drum', 'percussion', 'sacred'],
  dimensions: [1.636, 1.07, 2.115], triangleBudget: 3000, license: 'CC-BY-4.0', sacred: true,
  etiquette: {
    zh: '木鼓在佤族传统中是神圣的器物，供在木鼓房里，不随意敲击。请不要把它做成可破坏的道具或戏谑的摆设。',
    en: 'Log drums are sacred in Wa tradition. They are kept in a drum house and not struck casually. Please never use them as destructible or comic props.',
  },
};

export const params = defineParams({
  set: {
    type: 'choice', options: ['pair', 'mother', 'father'], default: 'pair', affects: 'geometry',
    label: { zh: '陈设', en: 'Drums' },
    optionLabels: { pair: { zh: '一对', en: 'Pair' }, mother: { zh: '母鼓', en: 'Mother drum' }, father: { zh: '公鼓', en: 'Father drum' } },
    describe: { zh: '成对供放，或单看大的母鼓、小的公鼓。', en: 'Show the pair, or only the larger mother or smaller father drum.' },
  },
  length: {
    type: 'range', default: 1.8, min: 1.5, max: 2, step: .05, unit: 'm', affects: 'geometry',
    label: { zh: '母鼓长', en: 'Mother drum length' },
    describe: { zh: '按母鼓的长度缩放整组木鼓。', en: 'Scale the whole set by the length of the mother drum.' },
  },
  carving: {
    type: 'choice', options: ['plain', 'triangles'], default: 'plain', affects: 'geometry',
    label: { zh: '鼓身刻纹', en: 'Carving' },
    optionLabels: { plain: { zh: '光素', en: 'Plain' }, triangles: { zh: '三角纹', en: 'Triangles' } },
    describe: { zh: '多数木鼓光滑无纹，也有刻三角纹的。', en: 'Most drums are left smooth. Some are carved with triangles.' },
  },
  mallets: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '鼓槌', en: 'Mallets' },
    describe: { zh: '两头粗、中间细的一副木槌。', en: 'A pair of mallets, thick at both ends and thin in the middle.' },
  },
  house: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '木鼓房', en: 'Drum house' },
    describe: { zh: '四面敞开的草顶小屋，木鼓平时就供在里面。', en: 'The open thatched shelter where the drums are kept.' },
  },
  barkColor: { type: 'color', default: '#b5a78f', label: { zh: '鼓身', en: 'Log' }, describe: { zh: '去皮的树干，年久发灰白。', en: 'The log with its bark removed, pale with age.' } },
  cutColor: { type: 'color', default: '#6e553c', label: { zh: '木茬', en: 'Cut wood' }, describe: { zh: '两端断面和槽口的颜色。', en: 'Cut ends and lips of the slot.' } },
  thatchColor: { type: 'color', default: '#a4905f', label: { zh: '草顶', en: 'Thatch' }, describe: { zh: '木鼓房的茅草。', en: 'Grass roof of the drum house.' } },
  standColor: { type: 'color', default: '#8a7355', label: { zh: '木架', en: 'Timbers' }, describe: { zh: '木叉和木鼓房的梁柱。', en: 'Trestles under the drums and the frame of the drum house.' } },
});

export type WaDrumParams = ParamValues<typeof params>;
export const presets = {
  pair: {}, house: { house: true }, mother: { set: 'mother' }, carved: { carving: 'triangles' }, dark: { barkColor: '#6b4128', cutColor: '#b98552' },
} satisfies Record<string, Partial<WaDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  pair: { zh: '一对木鼓', en: 'Pair of drums' }, house: { zh: '木鼓房', en: 'In the drum house' }, mother: { zh: '母鼓', en: 'Mother drum' }, carved: { zh: '三角刻纹', en: 'Carved triangles' }, dark: { zh: '深木色', en: 'Dark wood' },
};

const FACES = 14;

/** A hollow log along Z: outer skin, slot lips and the carved chamber are one closed shell. */
function log(b: AssetBuilder, name: string, x: number, y: number, R: number, L: number, carved: boolean) {
  // The slot stops 20 cm short of each end. It is 6 cm wide, with a pair of small
  // triangles cut at each end that spread it to 11 cm.
  const S = L / 2 - .2;
  const slot: [number, number][] = [[S, 0], [S - .012, .055], [S - .1, .033], [S - .2, .03]];
  const stations = [...slot.map(([z, w]) => [-z, w]), ...slot.reverse()] as [number, number][];
  const ringAt = (z: number, r: number, w: number, lift = 0): Vector3Tuple[] => {
    const a0 = Math.asin(w / r);
    return Array.from({ length: FACES + 1 }, (_, k) => {
      const a = a0 + (2 * Math.PI - 2 * a0) * k / FACES;
      return [x + r * Math.sin(a), y + lift + r * Math.cos(a), z];
    });
  };
  const bands = carved ? [.105, .16] : [];
  const lead = 2 + bands.length;
  const outer = [ringAt(-L / 2, R * .93, 0), ringAt(-L / 2 + .05, R, 0), ...bands.map(d => ringAt(-L / 2 + d, R, 0)),
    ...stations.map(([z, w]) => ringAt(z, R, w)), ...[...bands].reverse().map(d => ringAt(L / 2 - d, R, 0)), ringAt(L / 2 - .05, R, 0), ringAt(L / 2, R * .93, 0)];
  // The chamber is shallow at both ends of the slot and deepest in the middle.
  const hollow = [[.42, .38], [.5, .3], [.58, .2], [.8, 0]] as const;
  const inner = stations.map(([z, w], i) => {
    const [r, lift] = hollow[Math.min(i, stations.length - 1 - i)]!;
    return ringAt(z, R * r, w, R * lift);
  });
  const skin: Vector3Tuple[][] = [], chamber: Vector3Tuple[][] = [], lips: Vector3Tuple[][] = [], grooves: Vector3Tuple[][] = [], rest: Vector3Tuple[][] = [];
  for (let i = 0; i < outer.length - 1; i++) for (let k = 0; k < FACES; k++) {
    const [A, B, C, D] = [outer[i]![k]!, outer[i + 1]![k]!, outer[i + 1]![k + 1]!, outer[i]![k + 1]!];
    // Two rows of triangles meet point to point, cut out of the skin itself.
    const row = carved ? Math.min(i, outer.length - 2 - i) : 0;
    const mid = (p: Vector3Tuple, q: Vector3Tuple): Vector3Tuple => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2]];
    if (row !== 1 && row !== 2) skin.push([A, B, C, D]);
    else if ((row === 1) === (i < outer.length / 2)) {
      const M = mid(B, C);
      grooves.push([A, M, D]); rest.push([A, B, M], [M, C, D]);
    } else {
      const M = mid(A, D);
      grooves.push([M, B, C]); rest.push([A, B, M], [M, C, D]);
    }
  }
  for (let i = 0; i < inner.length - 1; i++) {
    const [i0, i1, o0, o1] = [inner[i]!, inner[i + 1]!, outer[i + lead]!, outer[i + lead + 1]!];
    for (let k = 0; k < FACES; k++) chamber.push([i0[k + 1]!, i1[k + 1]!, i1[k]!, i0[k]!]);
    lips.push([o0[0]!, i0[0]!, i1[0]!, o1[0]!], [o1[FACES]!, i1[FACES]!, i0[FACES]!, o0[FACES]!]);
  }
  const fan = (ring: Vector3Tuple[], towardZ: boolean, lift = 0) => Array.from({ length: FACES }, (_, k): Vector3Tuple[] => {
    const c: Vector3Tuple = [x, y + lift, ring[0]![2]];
    return towardZ ? [c, ring[k + 1]!, ring[k]!] : [c, ring[k]!, ring[k + 1]!];
  });
  b.add(name + '_log', carved ? combine([quadMesh(skin), triMesh(rest)]) : quadMesh(skin), 'bark');
  if (carved) b.add(name + '_triangles', triMesh(grooves), 'cut', { shade: .8 });
  b.add(name + '_slot_lips', quadMesh(lips), 'cut');
  b.add(name + '_chamber', combine([quadMesh(chamber), triMesh([...fan(inner[0]!, true, R * .38), ...fan(inner[inner.length - 1]!, false, R * .38)])]), 'cut', { shade: .35 });
  b.add(name + '_cut_ends', triMesh([...fan(outer[0]!, false), ...fan(outer[outer.length - 1]!, true)]), 'cut');
}

/** An open shelter: steep thatch over a gable at each end, with a skirt of eaves all round. */
function drumHouse(b: AssetBuilder) {
  const EAVE = [2.6, 2.95, 2.2] as const, KNEE = [1.55, 2.25, 3.05] as const, RIDGE = [0, 2.7, 4.75] as const, T = .17;
  const top: Vector3Tuple[][] = [], under: Vector3Tuple[][] = [], edges: Vector3Tuple[][] = [], tips: Vector3Tuple[][] = [];
  const down = ([x, y, z]: Vector3Tuple): Vector3Tuple => [x, y - T, z];
  // Each corner list runs counterclockwise seen from outside, starting at the lower edge.
  const slab = (q: Vector3Tuple[]) => { top.push(q); under.push(q.map(down).reverse()); };
  const edge = (p: Vector3Tuple, q: Vector3Tuple) => edges.push([down(p), down(q), q, p]);
  const tufts = (p: Vector3Tuple, q: Vector3Tuple, n: number, out: Vector3Tuple) => {
    for (let i = 0; i < n; i++) {
      const at = (t: number): Vector3Tuple => [p[0] + (q[0] - p[0]) * t, p[1], p[2] + (q[2] - p[2]) * t];
      const a = at(i / n), c = at((i + 1) / n), m = at((i + .5) / n), tip: Vector3Tuple = [m[0] + out[0] * .05, m[1] - T - .08 - .07 * hash2(i, n, 3), m[2] + out[2] * .05];
      tips.push([a, tip, c], [c, tip, a]);
    }
  };
  for (const k of [1, -1]) {
    const e = (x: number, z: number): Vector3Tuple => [k * x * EAVE[0], EAVE[2], k * z * EAVE[1]], n = (x: number, z: number): Vector3Tuple => [k * x * KNEE[0], KNEE[2], k * z * KNEE[1]];
    const r = (z: number): Vector3Tuple => [0, RIDGE[2], k * z * RIDGE[1]];
    slab([e(1, 1), e(1, -1), n(1, -1), n(1, 1)]);
    slab([e(-1, 1), e(1, 1), n(1, 1), n(-1, 1)]);
    slab([n(1, 1), n(1, -1), r(-1), r(1)]);
    edge(e(1, 1), e(1, -1)); edge(e(-1, 1), e(1, 1));
    edge(n(-1, 1), r(1)); edge(r(1), n(1, 1));
    tufts(e(1, 1), e(1, -1), 26, [k, 0, 0]); tufts(e(-1, 1), e(1, 1), 22, [0, 0, k]);
  }
  b.add('house_thatch', quadMesh(top), 'thatch');
  b.add('house_thatch_edges', quadMesh(edges), 'thatch', { shade: .72 });
  b.add('house_thatch_tips', triMesh(tips), 'thatch', { shade: .85 });
  b.add('house_thatch_under', quadMesh(under), 'thatch', { shade: .5 });
  const X = 1.7, Z = 2, P = 2.62;
  const spots = [-1, 1].flatMap(kx => [-Z, -Z + .62, Z - .62, Z].map((z): [number, number] => [kx * X, z]));
  b.add('house_footings', combine(spots.map(([x, z]) => box([.3, .14, .3], [x, .07, z]))), 'stone');
  b.add('house_posts', combine(spots.map(([x, z]) => box([.17, P - .1, .17], [x, .1 + (P - .1) / 2, z]))), 'stand', { shade: .75 });
  const slope = (x: number) => RIDGE[2] - (RIDGE[2] - KNEE[2]) * Math.abs(x) / KNEE[0] - T;
  const bars = [-1, 1].flatMap(k => [
    box([2 * X + .5, .17, .13], [0, P - .05, k * Z]),
    box([2 * KNEE[0] - .32, .12, .1], [0, KNEE[2] - .06, k * (KNEE[1] - .1)]),
    box([1.5, .1, .09], [0, 3.62, k * (KNEE[1] - .1)]),
    ...[-.95, -.32, .32, .95].map(x => box([.1, slope(x) - KNEE[2] + .1, .08], [x, (slope(x) + KNEE[2]) / 2 + .02, k * (KNEE[1] - .1)])),
    box([.15, .16, 2 * Z + .6], [k * X, P + .06, 0]),
  ]);
  b.add('house_beams', combine([...bars, box([.13, .16, 2 * RIDGE[1] - .3], [0, RIDGE[2] - T - .1, 0])]), 'stand', { shade: .82 });
}

export function createAsset(input: Partial<WaDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('bark', p.barkColor).zone('cut', p.cutColor).zone('stand', p.standColor).zone('thatch', p.thatchColor).zone('stone', '#8d8880');
  const drums: [string, number, number, number][] = [];
  if (p.set !== 'father') drums.push(['mother', p.set === 'pair' ? -.43 : 0, .33, 1.8]);
  if (p.set !== 'mother') drums.push(['father', p.set === 'pair' ? .43 : 0, .31, 1.5]);
  for (const [name, x, R, L] of drums) {
    // Each log lies in the crook of two crossed trestles.
    const A = .7, cos = Math.cos(A), sin = Math.sin(A), H = .25, half = .05, y = H + (R * .985 + half) / cos;
    log(b, name, x, y, R, L, p.carving === 'triangles');
    const board = (k: number): Point2[] => {
      const arm = R * .985 * Math.tan(A) + .2, at = (t: number, v: number): Point2 => [x + k * (t * cos - v * sin), H + t * sin + v * cos];
      const foot = (v: number) => at(-(H + v * cos) / sin, v);
      const q = [foot(-half), at(arm, -half), at(arm, half), foot(half)];
      return k > 0 ? q : q.reverse();
    };
    const zs = [-L * .3, L * .3];
    b.add(name + '_trestles', combine(zs.flatMap(z => [
      ...[1, -1].map(k => extrudeFront(board(k), .05).translate(0, 0, z + k * .0249)),
      rod([x, H, z - .075], [x, H, z + .075], .022, 6),
    ])), 'stand');
  }
  if (p.mallets) for (const [i, z] of [1.02, 1.16].entries()) {
    b.add('mallet_' + (i + 1), loft([[-.21, .024], [-.19, .032], [-.1, .03], [-.05, .016], [.05, .016], [.1, .03], [.19, .032], [.21, .024]]
      .map(([dx, r]) => ({ at: [dx! + i * .05 - .025, .032, z + dx! * .12], rx: r!, ry: r! })), { sides: 7, side: [0, 0, 1] }), 'cut', { shade: .9 });
  }
  b.scale(p.length / 1.8);
  if (p.house) drumHouse(b);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
