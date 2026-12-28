/**
 * She phoenix crown in the Cangnan form (畲族凤凰冠，苍南式): a bamboo core wrapped
 * in red cloth to a point, above a band hung with two rows of beads.
 * Cultural notes and sources: ./culture.md
 *
 * Built in centimetres and scaled at the end. Y up, the face looks toward +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, lerp, loft, quadMesh, resolveParams, rod, surfaceFrame, triMesh,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'she-phoenix-crown', version: '0.1.0', category: 'clothing', ethnicGroups: ['she'],
  name: { zh: '畲族凤凰冠', en: 'She phoenix crown' },
  summary: {
    zh: '畲族妇女成婚时戴上的头冠，畲语叫“笄”。这是浙江苍南一带的式样：竹筒作胎，外面裹红布，高高收成尖顶。帽檐挂两层珠串，耳边各垂一条长长的红流苏，脑后还有一块银片。',
    en: 'A She woman first wears this crown at her wedding. In the form from Cangnan, Zhejiang, red cloth wraps a bamboo core and rises to a point. Two rows of beads hang from the band, a long red tassel falls beside each ear, and a silver plate covers the back of the peak.',
  },
  tags: ['浙江', '苍南', '丽水', '凤冠', '笄', '婚礼', '头饰', '银饰', 'Zhejiang', 'Cangnan', 'wedding', 'headdress', 'beads', 'silver'],
  dimensions: [0.233, 0.567, 0.251], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  peak: {
    type: 'range', default: .25, min: .18, max: .28, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '冠高', en: 'Peak height' },
    describe: { zh: '从额前帽檐到冠顶的高度。', en: 'From the band at the forehead to the top of the peak.' },
  },
  tassels: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '耳边流苏', en: 'Ear tassels' },
    describe: { zh: '两侧垂到肩上的红流苏。', en: 'The red tassels that reach the shoulders on each side.' },
  },
  clothColor: { type: 'color', default: '#a3182b', label: { zh: '红布', en: 'Red cloth' }, describe: { zh: '裹冠的布和帽檐。', en: 'The cloth round the peak and on the band.' } },
  trimColor: { type: 'color', default: '#d9792c', label: { zh: '花边', en: 'Woven trim' }, describe: { zh: '帽檐上的织花边。', en: 'The patterned braid on the band.' } },
  tasselColor: { type: 'color', default: '#cf2a24', label: { zh: '流苏', en: 'Tassels' }, describe: { zh: '耳边流苏的颜色。', en: 'Color of the tassels at the ears.' } },
  silverColor: { type: 'color', default: '#c9ccd0', label: { zh: '银饰', en: 'Silver' }, describe: { zh: '银片和珠串末端的小银坠。', en: 'The plate and the small cones that end each string.' } },
});

export type ShePhoenixCrownParams = ParamValues<typeof params>;
export const presets = {
  cangnan: {}, short: { peak: .19, clothColor: '#b5202c' }, bare: { tassels: false },
} satisfies Record<string, Partial<ShePhoenixCrownParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  cangnan: { zh: '苍南式', en: 'Cangnan' }, short: { zh: '矮冠', en: 'Lower peak' }, bare: { zh: '无流苏', en: 'Without tassels' },
};

const D = Math.PI / 180, SEG = 20;
/** Height of the band at the forehead above the table. */
const BROW = 31;

export function createAsset(input: Partial<ShePhoenixCrownParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('cloth', p.clothColor).zone('trim', p.trimColor).zone('tassel', p.tasselColor).zone('silver', p.silverColor)
    .zone('pearl', '#efe6d2').zone('core', '#1d1a1f').zone('wood', '#7a5638');

  // The band leans outward like a tiara, highest over the brow and lowest at the ears.
  const curve: SurfacePoint = (deg, v) => {
    const a = deg * D, back = (1 - Math.cos(a)) / 2, out = v * lerp(2.6, 1.6, back);
    return [(8.8 + out) * Math.sin(a), BROW - 3.4 * Math.sin(a) ** 2 - 1.2 * back + v * lerp(6.6, 4.4, back), (9.6 + out) * Math.cos(a)];
  };
  // Everything on the band sits on its flat facets, not on the ideal curve.
  const band: SurfacePoint = (deg, v) => {
    const i = Math.floor(deg * SEG / 360 + 1e-9), f = deg * SEG / 360 - i, q = curve(i * 360 / SEG, v), n = curve((i + 1) * 360 / SEG, v);
    return [lerp(q[0], n[0], f), lerp(q[1], n[1], f), lerp(q[2], n[2], f)];
  };
  const inner: SurfacePoint = (deg, v) => { const q = band(deg, v), r = Math.hypot(q[0], q[2]); return [q[0] * (1 - .45 / r), q[1], q[2] * (1 - .45 / r)]; };
  const wrap = (f0: SurfacePoint, v0: number, f1: SurfacePoint, v1: number) => Array.from({ length: SEG }, (_, i) => {
    const a0 = i * 360 / SEG, a1 = a0 + 360 / SEG;
    return [f0(a0, v0), f0(a1, v0), f1(a1, v1), f1(a0, v1)];
  });
  b.add('band', quadMesh([...wrap(band, .4, band, .9), ...wrap(inner, 1, inner, 0), ...wrap(inner, 0, band, 0), ...wrap(band, 1, inner, 1)]), 'cloth');
  b.add('band_trim', quadMesh([...wrap(band, .2, band, .4), ...wrap(band, .9, band, 1)]), 'trim');
  b.add('band_base', quadMesh(wrap(band, 0, band, .2)), 'core');

  const pearls: BufferGeometry[] = [], cones: BufferGeometry[] = [], threads: BufferGeometry[] = [];
  const bead = ([x, y, z]: Vector3Tuple, r: number) => {
    const at = (dx: number, dy: number, dz: number): Vector3Tuple => [x + dx * r, y + dy * r, z + dz * r];
    const belt = [at(1, 0, 0), at(0, 0, -1), at(-1, 0, 0), at(0, 0, 1)], top = at(0, 1, 0), low = at(0, -1, 0);
    return triMesh(belt.flatMap((q, i) => { const n = belt[(i + 1) % 4]!; return [[q, n, top], [n, q, low]]; }));
  };
  const pearl = (at: Vector3Tuple, r: number) => void pearls.push(bead(at, r));
  /** A small silver cone hung by its point. */
  const cone = (tip: Vector3Tuple, foot: Vector3Tuple, r: number) => {
    const ring = [90, 210, 330].map((a): Vector3Tuple => [foot[0] + r * Math.cos(a * D), foot[1], foot[2] - r * Math.sin(a * D)]);
    cones.push(triMesh([...ring.map((q, i) => [q, ring[(i + 1) % 3]!, tip]), [ring[2]!, ring[1]!, ring[0]!]]));
  };
  /** A string of one bead and a silver cone, hanging plumb. */
  const drop = ([x, y, z]: Vector3Tuple, length: number) => {
    pearl([x, y - length * .38, z], .5);
    cone([x, y, z], [x, y - length, z], .55);
  };
  const on = (deg: number, v: number, lift: number): Vector3Tuple => { const { p: q, normal } = surfaceFrame(band, deg, v, .05); return q.addScaledVector(normal, lift).toArray(); };
  for (let i = 0; i < 17; i++) pearl(on(-76 + i * 9.5, .16, .2), .62);
  for (let i = 0; i < 11; i++) drop(on(-75 + i * 15, .04, .06), 3.6);
  for (let i = 0; i < 13; i++) { const q = on(-90 + i * 15, .97, .25); pearl(q, .6); drop(q, 4); }

  // Peak: a dark bamboo core, open to view in front, and cloth folded back on each side of it.
  const top = BROW + p.peak * 100, foot = BROW + 1;
  const spine = (t: number) => ({ y: lerp(foot, top, t), z: -1.2 * t, r: lerp(8.3, 2.5, t ** .72) });
  const coreAt = (t: number, deg: number): Vector3Tuple => { const s = spine(t); return [s.r * Math.sin(deg * D), s.y, s.z + s.r * Math.cos(deg * D)]; };
  b.add('core', quadMesh([[0, .3], [.3, .62], [.62, 1]].flatMap(([t0, t1]) => [-54, -27, 0, 27].map(a => [coreAt(t0!, a), coreAt(t0!, a + 27), coreAt(t1!, a + 27), coreAt(t1!, a)]))), 'core');
  // Cloth bridges the space between the band and the foot of the peak.
  const base: SurfacePoint = deg => { const s = spine(.05); return [(s.r - .3) * Math.sin(deg * D), s.y, s.z + (s.r - .3) * Math.cos(deg * D)]; };
  b.add('crown_lining', quadMesh(wrap(inner, .3, base, 0)), 'cloth', { shade: .8 });
  const LEVELS = [0, .24, .44, .62, .8, 1], COLS = [-1, -.86, -.6, -.3, 0, .3, .6, .86, 1];
  const cloth = (k: number, c: number, off: number): Vector3Tuple => {
    const t = LEVELS[k]!, s = spine(t), e = Math.abs(c) === 1;
    // The free edges stand out from the core and swing in and out as they climb.
    const open = t < .2 ? 24 : 34 + (k % 2 ? 0 : 8), a = (180 + c * (180 - open)) * D;
    const r = s.r + .35 + (e && k ? .8 : 0) + off, wing = e && k ? Math.sign(c) * -(k % 2 ? 2.6 : .7) : 0;
    return [r * Math.sin(a) + wing, s.y + (e && k === LEVELS.length - 1 ? -1.4 : k === LEVELS.length - 1 ? .5 : 0), s.z + r * Math.cos(a)];
  };
  const folds: Vector3Tuple[][] = [];
  for (let k = 0; k < LEVELS.length - 1; k++) for (let i = 0; i < COLS.length - 1; i++) {
    const [c0, c1] = [COLS[i]!, COLS[i + 1]!];
    folds.push([cloth(k, c0, 0), cloth(k, c1, 0), cloth(k + 1, c1, 0), cloth(k + 1, c0, 0)]);
    folds.push([cloth(k + 1, c0, -.25), cloth(k + 1, c1, -.25), cloth(k, c1, -.25), cloth(k, c0, -.25)]);
  }
  b.add('peak_cloth', quadMesh(folds), 'cloth');
  const tip = spine(1), rim = COLS.slice(1, -1).map(c => cloth(LEVELS.length - 1, c, 0)), mid: Vector3Tuple = [0, tip.y + .7, tip.z];
  b.add('peak_top', triMesh([...rim.slice(1).map((q, i) => [rim[i]!, q, mid]), [rim[rim.length - 1]!, [0, tip.y - .6, tip.z + tip.r + .3], mid], [[0, tip.y - .6, tip.z + tip.r + .3], rim[0]!, mid]]), 'cloth', { shade: 1.1 });

  // Strings fan out from a row of pearls at the top of the core.
  for (const a of [-50, -25, 0, 25, 50]) {
    const at = (t: number, lift: number): Vector3Tuple => { const s = spine(t), r = s.r + lift; return [r * Math.sin(a * D), s.y, s.z + r * Math.cos(a * D)]; };
    pearl(at(.93, .15), .45);
    threads.push(rod(at(.93, .1), at(.7, .3), .13, 3));
    drop(at(.7, .3), 3.4);
  }

  // Behind: an embossed silver plate with its own fringe, and three strings of beads over the band.
  const behind = (t: number, x: number, lift: number): Vector3Tuple => { const s = spine(t), r = s.r + .35 + lift; return [x, s.y, s.z - Math.sqrt(Math.max(.01, r * r - x * x * .6))]; };
  const plate = ([[.99, 1.5], [.9, 2.3], [.74, 2.7], [.62, 0]] as const).map(([t, w]) => [behind(t, -w, .3), behind(t, 0, .45), behind(t, w, .3)]);
  b.add('back_plate', quadMesh(plate.slice(1).flatMap((low, i) => [0, 1].flatMap(j => {
    const q = [low[j + 1]!, low[j]!, plate[i]![j]!, plate[i]![j + 1]!];
    return [q, q.map(([x, y, z]): Vector3Tuple => [x, y, z + .5]).reverse()];
  }))), 'silver');
  for (const x of [-2.3, -1.2, 0, 1.2, 2.3]) { const q = behind(.74 - .12 * (1 - Math.abs(x) / 2.7), x, .25); cone(q, [q[0], q[1] - 2.8, q[2] - .25], .55); }
  for (const x of [-2.2, 0, 2.2]) {
    const lip = band(180 - Math.asin(x / 11) / D, 1), path = [behind(.62, x * .5, .15), [lip[0], lip[1] + .15, lip[2] - .25] as Vector3Tuple, [lip[0], lip[1] - 11, lip[2] - .4] as Vector3Tuple];
    threads.push(rod(path[0]!, path[1]!, .14, 3), rod(path[1]!, path[2]!, .14, 3));
    for (const f of [.45]) pearl(path[0]!.map((q, i) => lerp(q, path[1]![i]!, f)) as Vector3Tuple, .42);
    for (const f of [0, .33, .67]) pearl(path[1]!.map((q, i) => lerp(q, path[2]![i]!, f)) as Vector3Tuple, .42);
    cone([path[2]![0], path[2]![1] + .3, path[2]![2]], [path[2]![0], path[2]![1] - 2.2, path[2]![2]], .55);
  }
  b.add('pearls', combine(pearls), 'pearl');
  b.add('threads', combine(threads), 'pearl', { shade: .85 });
  b.add('silver_cones', combine(cones), 'silver');

  if (p.tassels) for (const s of [-1, 1]) {
    const q = on(s * 90, .05, .1), x = q[0] + s * .15, at = (y: number): Vector3Tuple => [x, q[1] + y, q[2]];
    const name = s < 0 ? 'left' : 'right';
    b.add(name + '_tassel_beads', combine([rod(at(.2), at(-3.4), .15, 3), ...[-.7, -1.7, -2.7].map(y => bead(at(y), .6))]), 'trim');
    b.add(name + '_tassel', loft([[-3.2, .5], [-3.6, .85], [-6, .95], [-6.4, .75], [-24, 1.15]].map(([y, r]) => ({ at: at(y!), rx: r!, ry: r! })), { sides: 7, side: [1, 0, 0] }), 'tassel');
  }

  b.add('stand', lathe([[0, 0], [8, 0], [8, 1], [1.6, 2.4], [1.6, 17], [4.6, 20], [7.2, 25], [8.55, 28], [8.4, BROW - 1.2], [0, BROW + .6]], 12), 'wood');
  b.scale(.01);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
