/**
 * Gayageum (伽倻琴): a long arched zither, each string on its own forked movable
 * bridge, the bridges flying in a slanted row like geese.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The zither lies along X with its head
 * at +X, on the right of a player sitting at +Z.
 */
import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  lerp,
  loft,
  resolveParams,
  rod,
  triMesh,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'gayageum',
  version: '0.3.0',
  category: 'instruments',
  ethnicGroups: ['korean'],
  name: { zh: '伽倻琴', en: 'Gayageum (Korean zither)' },
  nativeName: '가야금',
  summary: {
    zh: '朝鲜族的弹拨琴，面板拱起，每根弦由一个「人」字形雁柱撑起，雁柱斜排如雁阵。右手弹拨，左手在雁柱外侧按弦、颤弦。传统的是 12 弦，尾端用绳系弦；延边等地的改良琴增加到 18 弦、21 弦，去掉了尾绳。中国朝鲜族的伽倻琴于 19 世纪末由朝鲜半岛传入。',
    en: 'The plucked zither of the Korean people. Its top is arched, and every string rests on its own forked bridge, the bridges slanting across it like a skein of geese. The right hand plucks while the left presses and shakes the strings beyond the bridges. The traditional form has 12 strings tied with cords at the tail; modern ones made in Yanbian and elsewhere have 18 or 21 and no cords. It came to China from the Korean peninsula in the late 19th century.',
  },
  tags: ['instrument', 'zither', 'string', 'wood', 'ich'],
  dimensions: [1.441, 0.147, 0.227],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  strings: {
    type: 'choice',
    default: 'twelve',
    options: ['twelve', 'court', 'eighteen', 'twentyOne'],
    optionLabels: {
      twelve: { zh: '12 弦（散调琴）', en: '12 (sanjo)' },
      court: { zh: '12 弦（羊耳头古琴）', en: '12 (court, T-shaped tail)' },
      eighteen: { zh: '18 弦（改良）', en: '18 (modern)' },
      twentyOne: { zh: '21 弦（改良）', en: '21 (modern)' },
    },
    affects: 'geometry',
    label: { zh: '弦数', en: 'Strings' },
    describe: { zh: '传统琴 12 弦，尾端有系弦的绳：古制的雅乐琴宽大，琴尾伸出 T 形的羊耳头；散调琴窄小，琴尾稍宽。改良琴弦更多、琴身更宽，没有尾绳。', en: 'Traditional zithers have 12 strings tied by cords at the tail: the older court form is broad and ends in a T-shaped pair of ears, the sanjo form is slimmer and widens toward the tail. Modern ones have more strings, a wider body and no cords.' },
  },
  length: {
    type: 'range',
    default: 1.44,
    min: 1.36,
    max: 1.7,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '琴长', en: 'Length' },
    describe: { zh: '总长。散调琴约 144 厘米，雅乐琴连羊耳头约 165 厘米，改良琴约 152 厘米。', en: 'Overall length: about 144 cm for the sanjo form, 165 cm for the court form with its tail, and 152 cm for modern ones.' },
  },
  slant: {
    type: 'range',
    default: 0.34,
    min: 0.2,
    max: 0.5,
    step: 0.02,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '雁柱斜度', en: 'Bridge slant' },
    describe: { zh: '第一根弦和最后一根弦的雁柱沿琴身错开的距离；移动雁柱即可定音。', en: 'How far apart along the body the first and last bridges stand; moving a bridge tunes its string.' },
  },
  ornament: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '琴首镶嵌', en: 'Head inlay' },
    describe: { zh: '琴首的浅色镶边，里面一轮圆日、一弯新月。', en: 'Pale edging inlaid on the head, around a sun and a crescent moon.' },
  },
  painting: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '描金竹叶', en: 'Gold bamboo' },
    describe: { zh: '面板靠近琴首处用金色描几丛竹叶；羊耳头古琴没有。', en: 'Sprays of bamboo painted in gold on the top near the head. The court form has none.' },
  },
  topColor: {
    type: 'color',
    default: '#6b4a2c',
    label: { zh: '面板', en: 'Top' },
    describe: { zh: '梧桐木或鱼鳞松面板，常烙烧成深色。', en: 'Paulownia or spruce top, often scorched dark.' },
  },
  bodyColor: {
    type: 'color',
    default: '#4a2a1c',
    label: { zh: '琴框', en: 'Frame' },
    describe: { zh: '琴首、侧板和琴尾的硬木。', en: 'Hardwood of the head, sides and tail.' },
  },
  bridgeColor: {
    type: 'color',
    default: '#3a231a',
    label: { zh: '雁柱', en: 'Bridges' },
    describe: { zh: '「人」字形的活动琴柱。', en: 'The forked movable bridges.' },
  },
  stringColor: {
    type: 'color',
    default: '#efe6cc',
    label: { zh: '琴弦与镶嵌', en: 'Strings and inlay' },
    describe: { zh: '丝弦或尼龙弦，以及琴首的镶嵌。', en: 'Silk or nylon strings, and the head inlay.' },
  },
  cordColor: {
    type: 'color',
    default: '#26304f',
    label: { zh: '尾绳', en: 'Tail cords' },
    describe: { zh: '12 弦琴尾端系弦的绳。', en: 'The cords that tie the strings at the tail of the 12-string zither.' },
  },
});

export type GayageumParams = ParamValues<typeof params>;

export const presets = {
  traditional: {},
  court: { strings: 'court', length: 1.65, topColor: '#7d5a35', bodyColor: '#573420' },
  light: { topColor: '#b98d58', bodyColor: '#7a4c2c', cordColor: '#9c3a2e' },
  eighteen: { strings: 'eighteen', length: 1.52, topColor: '#8a6238' },
  twentyOne: { strings: 'twentyOne', length: 1.6, topColor: '#9c7446', bodyColor: '#5c3320' },
} satisfies Record<string, Partial<GayageumParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  traditional: { zh: '传统 12 弦', en: 'Traditional 12' },
  court: { zh: '羊耳头古琴', en: 'Court form' },
  light: { zh: '浅色 12 弦', en: 'Light 12' },
  eighteen: { zh: '改良 18 弦', en: 'Modern 18' },
  twentyOne: { zh: '改良 21 弦', en: 'Modern 21' },
};

export function createAsset(input: Partial<GayageumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('top', p.topColor)
    .zone('body', p.bodyColor)
    .zone('bridges', p.bridgeColor)
    .zone('strings', p.stringColor)
    .zone('cords', p.cordColor)
    .zone('gold', '#c9a648')
    .zone('wrap', '#d2481f')
    .zone('shadow', '#1c1410');

  const court = p.strings === 'court';
  const trad = court || p.strings === 'twelve';
  const n = trad ? 12 : p.strings === 'eighteen' ? 18 : 21;
  const hl = p.length / 2;
  const W = court ? 0.285 : trad ? 0.21 : p.strings === 'eighteen' ? 0.26 : 0.3; // at the widest
  const side = trad ? 0.04 : 0.045;
  const EARS = 0.14; // the T-shaped tail beyond the body
  const tb = court ? -hl + EARS : -hl; // tail end of the body
  const arch = 0.022;
  const feet = 0.016;

  // Half width along X. The sanjo body is 18 cm wide at the head, dips behind the
  // shoulder and widens to 21 cm at the tail; the court body is a long even box.
  const plan: [number, number][] = court ? [[hl, 0.47], [hl - 0.14, 0.475], [0, 0.49], [tb, 0.5]] : trad ? [
    [hl, 0.43], [hl - 0.14, 0.43], [hl - 0.21, 0.43], [hl - 0.27, 0.395], [0, 0.44], [-hl, 0.5],
  ] : [
    [hl, 0.5],
    [hl - 0.14, 0.49],
    [hl - 0.21, 0.455],
    [hl - 0.28, 0.465],
    [0, 0.44],
    [-hl + 0.1, 0.405],
    [-hl, 0.4],
  ];
  const half = (x: number) => {
    for (let i = 1; i < plan.length; i++) {
      const [x0, w0] = plan[i - 1]!;
      const [x1, w1] = plan[i]!;
      if (x >= x1) return lerp(w1, w0, (x - x1) / (x0 - x1)) * W;
    }
    return plan[plan.length - 1]![1] * W;
  };
  /** Height of the arched top at (x, z). */
  const topY = (x: number, z: number) => feet + side + arch * (1 - (z / half(x)) ** 2);

  // Shell: arched top and flat sides as separate zones, sampled along the plan.
  const strip = (rows: Vector3Tuple[][], close = false) => {
    const m = rows[0]!.length;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(rows.flat(2)), 3));
    const idx: number[] = [];
    for (let i = 0; i < rows.length - 1; i++) {
      for (let j = 0; j < (close ? m : m - 1); j++) {
        const k = (j + 1) % m;
        const [a, c, d, e] = [i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j];
        idx.push(a, c, d, a, d, e);
      }
    }
    g.setIndex(idx);
    return g;
  };
  const HEAD = hl - 0.135; // the head plate starts here
  const xs = [...plan.map(([x]) => x)].filter((x) => x < HEAD);
  const tops = [HEAD, ...xs];
  const ks = [1, 0.6, 0.2, -0.2, -0.6, -1];
  b.add('soundboard', strip(tops.map((x) => ks.map((k): Vector3Tuple => [x, topY(x, k * half(x)), k * half(x)]))), 'top');
  b.add(
    'frame',
    strip(tops.map((x): Vector3Tuple[] => [[x, feet + side, -half(x)], [x, feet, -half(x) * 0.96], [x, feet, half(x) * 0.96], [x, feet + side, half(x)]])),
    'body',
  );
  const endProfile = (x: number, lift = 0): [number, number][] => [
    [half(x) * 0.96, feet],
    ...ks.map((k): [number, number] => [k * half(x), topY(x, k * half(x)) + lift]),
    [-half(x) * 0.96, feet],
  ];
  /** Height of the faceted top itself, which runs straight between the ridge lines. */
  const facetY = (x: number, z: number) => {
    const k = Math.max(-1, Math.min(1, z / half(x)));
    const j = Math.max(1, ks.findIndex((v) => v <= k));
    const [k0, k1] = [ks[j - 1]!, ks[j]!];
    return lerp(topY(x, k0 * half(x)), topY(x, k1 * half(x)), (k - k0) / (k1 - k0));
  };
  /** A flat painted or inlaid figure: a fan of (x, z) points laid on the top, facing up. */
  const laid = (pts: [number, number][], lift: number) => pts.slice(1, -1).flatMap((q, i) => {
    const t = [pts[0]!, q, pts[i + 2]!];
    const [a, c, d] = t as [[number, number], [number, number], [number, number]];
    if ((c[1] - a[1]) * (d[0] - a[0]) - (c[0] - a[0]) * (d[1] - a[1]) < 0) t.reverse();
    return [t.map(([x, z]): Vector3Tuple => [x, facetY(x, z) + lift, z])];
  });
  const slab = (x0: number, x1: number, lift: number) => {
    const g = extrudeFront([...endProfile((x0 + x1) / 2, lift)], x1 - x0);
    g.rotateY(-Math.PI / 2);
    // extrudeFront draws in (x, y); after the turn its x runs along +Z.
    g.translate((x0 + x1) / 2, 0, 0);
    return g;
  };
  b.add('head', slab(HEAD, hl, 0.003), 'body');
  if (court) {
    // Neck and crosspiece of the "sheep's ears", 41.5 cm from tip to tip.
    const half: [number, number][] = [[-0.004, 0.118], [0.03, 0.094], [0.062, 0.092], [0.078, 0.14], [0.072, 0.196], [0.088, 0.2075], [0.116, 0.194], [0.132, 0.12], [EARS, 0.05]];
    const g = extrudeFront([...half.map(([d, w]): [number, number] => [w, d]), ...half.slice().reverse().map(([d, w]): [number, number] => [-w, d])], 0.02, { bevel: 0.003 });
    g.rotateX(Math.PI / 2);
    g.rotateY(-Math.PI / 2);
    g.translate(tb, feet + side + 0.004, 0);
    b.add('tail', combine([g, slab(tb, tb + 0.012, 0.002)]), 'body', { shade: 0.95 });
  } else if (trad) {
    const g = slab(-hl, -hl + 0.066, 0.005);
    g.scale(1, 1, 0.228 / 0.21);
    b.add('tail', g, 'body', { shade: 0.9 });
  } else b.add('tail', slab(-hl, -hl + 0.03, 0.004), 'body', { shade: 0.9 });
  b.add('feet', combine([[hl - 0.06, 1], [hl - 0.06, -1], [tb + 0.3, 1], [tb + 0.3, -1]].map(([x, s]) => box([0.05, feet + 0.004, 0.02], [x!, (feet + 0.004) / 2, s! * W * 0.3]))), 'body', { shade: 0.8 });
  b.add('sound_hole', box([0.002, 0.018, 0.07], [hl + 0.0005, feet + 0.026, 0]), 'shadow');

  if (p.ornament) {
    const xm = (HEAD + hl) / 2;
    const bar = (x0: number, x1: number, z0: number, z1: number) => {
      const y = (x: number, z: number) => topY(x, z) + 0.0045;
      return rod([x0, y(x0, z0), z0], [x1, y(x1, z1), z1], 0.0022, 4);
    };
    const w = half(xm) * 0.86;
    const parts: BufferGeometry[] = [];
    for (const x of [HEAD + 0.03, hl - 0.012]) for (let i = 0; i < 4; i++) parts.push(bar(x, x, lerp(-w, w, i / 4), lerp(-w, w, (i + 1) / 4)));
    for (const s of [-1, 1]) parts.push(bar(HEAD + 0.03, hl - 0.012, s * w, s * w));
    b.add('head_inlay', combine(parts), 'strings');
    // Seen from the head: the sun on the left, a crescent moon on the right.
    const at = (s: number, r: number, a: number, off = 0): [number, number] => [xm + 0.01 + Math.cos(a) * r + off, s * half(xm) * 0.4 + Math.sin(a) * r];
    const arc = Array.from({ length: 7 }, (_, i) => Math.PI / 2 + (i / 6) * Math.PI);
    const inner = (a: number): [number, number] => { const [x, z] = at(-1, 0.0088, a); return [lerp(xm + 0.01, x, 0.45), z]; };
    b.add('sun_moon', triMesh([
      ...laid(Array.from({ length: 9 }, (_, i) => at(1, 0.0085, (i / 9) * Math.PI * 2)), 0.004),
      ...arc.slice(1).flatMap((a, i) => laid([at(-1, 0.0088, arc[i]!), at(-1, 0.0088, a), inner(a), inner(arc[i]!)], 0.004)),
    ]), 'strings');
  }

  if (p.painting && !court) {
    // Sprays of bamboo leaves; each keeps to one facet of the arched top.
    const leaves: Vector3Tuple[][] = [];
    const sprays: [number, number, number][] = [[0.05, 0, 0.3], [0.075, 0.4, 0.9], [0.085, -0.4, -0.7], [0.115, 0, 2.9], [0.135, 0.4, 2.2], [0.14, -0.4, -2.4], [0.165, 0, -0.4], [0.105, 0.4, -1.9], [0.115, -0.4, 1.5]];
    for (const [dx, k, turn] of sprays) for (const fan of [-0.75, 0, 0.75]) {
      const x = HEAD - 0.03 - dx, z = k * half(x), a = turn + fan, len = fan ? 0.021 : 0.025;
      const q = (d: number, e: number): [number, number] => {
        const px = x + Math.cos(a) * d - Math.sin(a) * e, pz = z + Math.sin(a) * d + Math.cos(a) * e, h = half(px) * 0.195;
        return [px, Math.max(k * half(px) - h, Math.min(k * half(px) + h, pz))];
      };
      leaves.push(...laid([q(0.001, 0), q(len * 0.45, 0.0032), q(len, 0), q(len * 0.45, -0.0032)], 0.0007));
    }
    b.add('gold_bamboo', triMesh(leaves), 'gold');
  }

  // Strings run from the nut near the head, over the bridges, to the tail.
  const nut = HEAD - 0.012;
  const spread = (x: number, i: number) => lerp(0.86, -0.86, i / (n - 1)) * half(x);
  const tailX = trad ? tb + 0.24 : -hl + 0.09;
  b.add('nut', loft([-0.95, -0.5, 0, 0.5, 0.95].map((k) => ({ at: [nut, topY(nut, k * half(nut)) + 0.004, k * half(nut)] as Vector3Tuple, rx: 0.006, ry: 0.007 })), { side: [1, 0, 0], rect: true }), 'bridges');
  if (!trad) {
    b.add('tail_bridge', loft([-0.95, -0.5, 0, 0.5, 0.95].map((k) => ({ at: [tailX, topY(tailX, k * half(tailX)) + 0.004, k * half(tailX)] as Vector3Tuple, rx: 0.006, ry: 0.007 })), { side: [1, 0, 0], rect: true }), 'bridges');
  }
  for (let i = 0; i < n; i++) {
    // The lowest string is nearest the far side with its bridge toward the tail.
    const k = i / (n - 1);
    const BH = trad ? lerp(0.065, 0.07, k) : 0.055; // the thicker the string, the taller its bridge
    const bx = hl - 0.42 - p.slant * (1 - k) ** 0.8 - 0.06;
    const z = -spread(bx, i);
    const y = topY(bx, z);
    const peak: Vector3Tuple = [bx, y + BH, z];
    const zn = -spread(nut, i);
    const zt = -spread(tailX, i);
    const r = lerp(0.0016, 0.0009, 1 - k);
    b.add(`string_${i + 1}`, combine([
      rod([nut, topY(nut, zn) + 0.0115, zn], peak, r, 3),
      rod(peak, [tailX, topY(tailX, zt) + (trad ? 0.018 : 0.0115), zt], r, 3),
    ]), 'strings');
    // Fork: two legs across the string, a short neck and a tip.
    const leg = trad ? 0.0062 : 0.0045;
    const d = trad ? 0.026 : 0.02;
    const bridgeParts: BufferGeometry[] = [];
    for (const s of [-1, 1]) {
      const fx = bx + s * d;
      bridgeParts.push(loft([{ at: [fx, topY(fx, z) + 0.002, z], rx: leg, ry: 0.006 }, { at: [bx + s * 0.003, y + BH * 0.58, z], rx: leg * 0.8, ry: 0.0055 }], { side: [0, 0, 1], rect: true, capStart: false, capEnd: false }));
    }
    bridgeParts.push(rod([bx, y + BH * 0.5, z], [bx, y + BH - 0.0005, z], 0.0055, 3, 0.003));
    b.add(`bridge_${i + 1}`, combine(bridgeParts), 'bridges');
  }

  if (trad) {
    // Knotted loops, cords to the tail, and the spare cord coiled on top.
    const knots: BufferGeometry[] = [];
    const cords: BufferGeometry[] = [];
    const wraps: BufferGeometry[] = [];
    const holes: Vector3Tuple[][] = [];
    for (let i = 0; i < n; i++) {
      const z = -spread(tailX, i);
      const y = topY(tailX, z);
      knots.push(rod([tailX, y, z], [tailX, y + 0.024, z], 0.0055, 5));
      const from: Vector3Tuple = [tailX - 0.004, y + 0.015, z];
      if (court) {
        // Over the end of the body, then drawn together on the neck of the tail.
        const edge = tb + 0.004, zb = -spread(edge, i);
        const lip: Vector3Tuple = [edge, topY(edge, zb) + 0.0045, zb];
        cords.push(rod(from, lip, 0.003, 3), rod(lip, [tb - 0.052, feet + side + 0.0155, zb * 0.66], 0.003, 3));
      } else {
        // Over the edge of the tail plate and down through its row of holes.
        const edge = tb + 0.067, hole = tb + 0.036, zh = -spread(hole, i) * 0.88, ze = lerp(zh, z, 0.17);
        const plateY = (x: number, v: number) => facetY(x, v / 1.086) + 0.005;
        cords.push(loft([from, [edge, plateY(edge, ze) + 0.0032, ze] as Vector3Tuple, [hole, plateY(hole, zh) + 0.0004, zh] as Vector3Tuple].map((at) => ({ at, rx: 0.003, ry: 0.003 })), { sides: 3, capStart: false, capEnd: false }));
        const ring = Array.from({ length: 6 }, (_, j): [number, number] => [hole + Math.cos(j * Math.PI / 3) * 0.0048, zh + Math.sin(j * Math.PI / 3) * 0.0048]);
        holes.push(...laid(ring, 0).map((t) => t.map(([x, , v]): Vector3Tuple => [x, plateY(x, v) + 0.0006, v])));
        // Bright thread binds each cord just behind its knot.
        const along = (t: number): Vector3Tuple => [lerp(from[0], edge, t), lerp(from[1], plateY(edge, ze) + 0.0032, t), lerp(z, ze, t)];
        wraps.push(rod(along(0), along(0.26), 0.0039, 3));
      }
    }
    b.add('string_knots', combine(knots), 'strings', { shade: 0.8 });
    const cx = tb + 0.145;
    const coil = (R: number, lift: number, sx: number) =>
      loft(
        Array.from({ length: 11 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return { at: [cx + Math.sin(a) * R * sx, topY(cx, 0) + lift, Math.cos(a) * R] as Vector3Tuple, rx: 0.006, ry: 0.006 };
        }),
        { sides: 4, side: [0, 1, 0] },
      );
    b.add('cords', combine(cords), 'cords');
    if (court) b.add('cord_coil', combine([coil(0.05, 0.0125, 0.9), coil(0.042, 0.021, 1)]), 'cords', { shade: 1.15 });
    else {
      b.add('cord_wraps', combine(wraps), 'wrap');
      b.add('tail_holes', triMesh(holes), 'shadow');
      // The spare cord is plaited into one broad flat knot that almost fills the tail.
      const mid = tb + 0.122, N = 21;
      b.add('cord_coil', loft(Array.from({ length: N + 1 }, (_, i) => {
        const t = (i / N) * Math.PI * 2;
        const x = mid + (Math.sin(t) + 2 * Math.sin(2 * t)) * 0.0165, z = (Math.cos(t) - 2 * Math.cos(2 * t) + 0.47) * 0.031;
        return { at: [x, topY(mid, z) + 0.0165 - Math.sin(3 * t) * 0.005, z] as Vector3Tuple, rx: 0.004, ry: 0.0145 };
      }), { rect: true, side: [0, 1, 0], capStart: false, capEnd: false }), 'cords', { shade: 1.15 });
    }
  } else {
    b.add('tuning_pins', combine(Array.from({ length: n }, (_, i) => {
      const x = -hl + 0.045 + (i % 2) * 0.016;
      const z = -spread(x, i);
      return rod([x, topY(x, z) - 0.002, z], [x, topY(x, z) + 0.012, z], 0.0028, 3);
    })), 'strings', { shade: 0.75 });
  }

  b.centerOnGround();
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses: n, stringsPerCourse: 1, totalStrings: n, traditional: trad },
  });
}

export default createAsset;
