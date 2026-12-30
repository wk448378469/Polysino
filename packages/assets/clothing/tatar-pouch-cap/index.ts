/**
 * Tatar pouch cap (塔塔尔族口袋帽): an embroidered band round the head, and a soft
 * velvet pouch that folds over the back and hangs to the neck with a white fringe.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The wearer looks toward +Z.
 */
import { OctahedronGeometry, Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, hash3, lathe, lerp, loft, quadMesh, resolveParams, surfaceFrame, surfaceRibbon, triMesh,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tatar-pouch-cap', version: '0.1.1', category: 'clothing', ethnicGroups: ['tatar'],
  name: { zh: '塔塔尔族口袋帽', en: 'Tatar pouch cap' },
  summary: {
    zh: '塔塔尔族女帽样式很多，这种像一只软口袋。帽箍绕着额头，贴满白色卷草花，缝线间缀着亮珠。绒布兜身从头顶往后折，垂到颈后，弧形的兜边缀一圈白流苏，转头时跟着晃动。',
    en: 'Tatar women have many kinds of cap, and this one is a soft pouch. White scrolling flowers cover the band across the forehead, with bright beads sewn between them. The velvet folds back over the head and hangs to the neck, and the white fringe on its curved edge swings as the wearer turns.',
  },
  tags: ['新疆', '女帽', '绒布', '贴绣', '流苏', 'Xinjiang', 'velvet', 'appliqué', 'fringe', 'hat', 'headwear'],
  dimensions: [0.2, 0.269, 0.264], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  drop: {
    type: 'range', default: .17, min: .12, max: .22, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '兜长', en: 'Pouch length' },
    describe: { zh: '兜身从头顶往下垂的长度。', en: 'How far the pouch hangs from the top of the head.' },
  },
  fringe: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '流苏', en: 'Fringe' }, describe: { zh: '兜边缀的一圈白流苏。', en: 'White fringe along the edge of the pouch.' },
  },
  velvetColor: { type: 'color', default: '#7a1420', label: { zh: '绒面', en: 'Velvet' }, describe: { zh: '帽身的绒布。', en: 'Velvet of the cap.' } },
  flowerColor: { type: 'color', default: '#f0ece2', label: { zh: '贴花', en: 'Flowers' }, describe: { zh: '贴绣的卷草花。', en: 'Applied scrolling flowers.' } },
  outlineColor: { type: 'color', default: '#cf5a1e', label: { zh: '勾边', en: 'Outline' }, describe: { zh: '花朵外圈和花心的绣线。', en: 'Stitching round the flowers and in their hearts.' } },
  fringeColor: { type: 'color', default: '#eef0f2', label: { zh: '流苏色', en: 'Fringe color' }, describe: { zh: '兜边流苏的颜色。', en: 'Color of the fringe.' } },
});

export type TatarPouchCapParams = ParamValues<typeof params>;
export const presets = {
  red: {},
  green: { velvetColor: '#1d3d33', outlineColor: '#c9973a' },
  blue: { velvetColor: '#1f2f5c', flowerColor: '#e2c069', outlineColor: '#a87324', fringeColor: '#e8dcb8' },
} satisfies Record<string, Partial<TatarPouchCapParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  red: { zh: '红绒白花', en: 'Red with white' }, green: { zh: '墨绿', en: 'Dark green' }, blue: { zh: '蓝绒金花', en: 'Blue with gold' },
};

const SEG = 24, THICK = .003;

export function createAsset(input: Partial<TatarPouchCapParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('velvet', p.velvetColor).zone('flower', p.flowerColor).zone('outline', p.outlineColor)
    .zone('fringe', p.fringeColor).zone('bead', '#e9b23a').zone('lining', '#a9684f').zone('stand', '#80603f');

  // Cross-sections from the hem to the tip: center, half width, half depth, and how far the cloth has turned over backward.
  const k = p.drop / .17, fall = (y: number) => .09 - (.09 - y) * k;
  const rings: [Vector3Tuple, number, number, number][] = [
    [[0, 0, 0], .083, .1, .25], [[0, .083, 0], .085, .1, .05], [[-.002, .112, -.012], .074, .08, .08],
    // The fold behind the crown is flat and wide, so its two ends stand out as corners.
    [[-.008, .119, -.1], .09, .011, 1.2], [[-.014, .074, -.128], .077, .02, 2.5], [[-.02, fall(.03), -.142], .067, .023, 2.7],
    [[-.024, fall(-.02), -.144], .057, .015, 3.1], [[-.026, fall(-.058), -.139], .037, .009, 3.1], [[-.026, fall(-.08), -.135], .008, .004, 3.1],
  ];
  const at = (i: number, r: number, off = 0): Vector3Tuple => {
    const [c, a, d, turn] = rings[r]!, u = i / SEG * Math.PI * 2; // u = 0 in front, growing toward +X
    const q = (d + off) * Math.cos(u);
    return [c[0] + (a + off) * Math.sin(u), c[1] + q * Math.sin(turn), c[2] + q * Math.cos(turn)];
  };
  const wall = (r0: number, r1: number) => Array.from({ length: SEG }, (_, i) => [at(i, r0), at(i + 1, r0), at(i + 1, r1), at(i, r1)]);
  b.add('band', quadMesh(wall(0, 1)), 'velvet');
  b.add('pouch', combine([quadMesh([1, 2, 3, 4, 5, 6, 7].flatMap(r => wall(r, r + 1))),
    triMesh(Array.from({ length: SEG - 2 }, (_, i) => [at(0, 8), at(i + 1, 8), at(i + 2, 8)]))]), 'velvet', { shade: .92 });
  const top: Vector3Tuple = [0, .088, 0];
  b.add('lining', combine([
    quadMesh(Array.from({ length: SEG }, (_, i) => [at(i + 1, 0, -THICK), at(i, 0, -THICK), at(i, 1, -THICK), at(i + 1, 1, -THICK)])),
    triMesh(Array.from({ length: SEG }, (_, i) => [top, at(i + 1, 1, -THICK), at(i, 1, -THICK)])),
  ]), 'lining');
  b.add('hem', quadMesh(Array.from({ length: SEG }, (_, i) => [at(i, 0, -THICK), at(i + 1, 0, -THICK), at(i + 1, 0), at(i, 0)])), 'velvet', { shade: .7 });

  /** The cloth itself: u round the head from the front, v counted in cross-sections from the hem. */
  const cloth: SurfacePoint = (u, v) => {
    const r = Math.min(7, Math.max(0, Math.floor(v))), f = v - r, s = ((u / (Math.PI * 2)) * SEG + SEG * 2) % SEG, i = Math.floor(s), g = s - i;
    const mix = (x: Vector3Tuple, y: Vector3Tuple, t: number) => x.map((e, n) => lerp(e, y[n]!, t)) as Vector3Tuple;
    return mix(mix(at(i, r), at(i + 1, r), g), mix(at(i, r + 1), at(i + 1, r + 1), g), f);
  };
  /** A step of dx, dy meters along the cloth from (u, v). */
  const step = (u: number, v: number, dx: number, dy: number): [number, number] => {
    const e = .02, o = new Vector3(...cloth(u, v)), su = new Vector3(...cloth(u + e, v)).distanceTo(o) / e, sv = new Vector3(...cloth(u, v + e)).distanceTo(o) / e;
    return [u + dx / su, v + dy / sv];
  };
  const white: BufferGeometry[] = [], orange: BufferGeometry[] = [], beads: BufferGeometry[] = [];
  /** A scalloped bloom laid on the cloth, stitched round in a second color, with a curl at its heart. */
  const bloom = (u: number, v: number, size: number, lobes: number, lean: number) => {
    const patch = (scale: number, lift: number) => {
      const n = lobes * 3, spot = (i: number): Vector3Tuple => {
        const a = lean + i / n * Math.PI * 2, r = size * scale * (i % 3 ? 1 : .74) * (1 + .22 * Math.cos(a - lean));
        const [x, y] = step(u, v, Math.sin(a) * r, Math.cos(a) * r), f = surfaceFrame(cloth, x, y);
        return f.p.addScaledVector(f.normal, lift).toArray();
      };
      const f = surfaceFrame(cloth, u, v), mid = f.p.addScaledVector(f.normal, lift + .001).toArray();
      return triMesh(Array.from({ length: n }, (_, i) => [mid, spot(i + 1), spot(i)]));
    };
    orange.push(patch(1.16, .0011)); white.push(patch(1, .0021));
    const curl = Array.from({ length: 6 }, (_, i) => { const a = lean + 2.6 - i * .95, r = size * (.62 - i * .09); return step(u, v, Math.sin(a) * r, Math.cos(a) * r); });
    orange.push(surfaceRibbon(cloth, curl, size * .16, .0036));
  };
  // A scalloped stem runs along the hem and turns up past the ears; the blooms grow from it.
  const stem = Array.from({ length: 23 }, (_, i): [number, number] => { const q = i / 11 - 1; return [q * 1.75, .17 + (i % 2 ? .035 : 0) + .38 * Math.max(0, Math.abs(q) - .8) / .2]; });
  orange.push(surfaceRibbon(cloth, stem, .0125, .0008));
  white.push(surfaceRibbon(cloth, stem, .0085, .0018));
  for (const s of [-1, 1]) { bloom(s * .3, .62, .0215, 7, s * .5); bloom(s * .84, .6, .0185, 6, s * .8); bloom(s * 1.36, .64, .0155, 5, s * .6); }
  bloom(0, 2.62, .021, 7, .5);
  bloom(-1.02, 2.72, .016, 6, -.6);
  bloom(1.02, 2.72, .016, 6, .6);
  for (const s of [-1, 1]) for (const [u, v] of [[.04, .9], [.04, .36], [.58, .92], [.58, .36], [1.11, .92], [1.12, .36], [1.6, .75], [.42, 2.25]] as const) {
    const [x, y, z] = cloth(s * u, v); beads.push(new OctahedronGeometry(.0026).translate(x, y, z));
  }
  b.add('stitching', combine(orange), 'outline');
  b.add('flowers', combine(white), 'flower');
  b.add('beads', combine(beads), 'bead');

  if (p.fringe) {
    // Threads follow the curved end of the pouch, from half way down one side round the tip and up the other.
    const edge = (q: number): Vector3Tuple => cloth(Math.sign(q || 1) * Math.PI / 2, lerp(7.97, 4.9, Math.abs(q)));
    const n = 34;
    b.add('fringe', combine(Array.from({ length: n }, (_, i) => {
      const q = (i + .5) / n * 2 - 1, [x, y, z] = edge(q), [cx] = rings[7]![0], side = Math.sign(x - cx) * Math.abs(q);
      const len = .034 + .01 * hash3(i, 3, 1, 7), out = side * .8 + (hash3(i, 1, 5, 2) - .5) * .3, back = (hash3(i, 7, 2, 4) - .5) * .01;
      return loft([
        { at: [x - side * .002, y + .002, z], rx: .0045, ry: .003 },
        { at: [x + out * len * .55, y - len * .5, z + back * .5], rx: .004, ry: .003 },
        { at: [x + out * len * .7, y - len, z + back], rx: .001, ry: .001 },
      ], { sides: 3, side: [1, 0, 0], capStart: false, capEnd: false });
    })), 'fringe');
  }

  // A turned block holds the cap up so that the pouch can hang.
  const foot = fall(-.08) - .06;
  b.add('hat_block', lathe([[0, .02], [.045, .025], [.062, .05], [.055, .078], [.03, .087], [0, .0885]], 12), 'stand', { shade: 1.08 });
  b.add('hat_stand', lathe([[0, foot], [.062, foot], [.058, foot + .012], [.014, foot + .018], [.01, .03]], 12), 'stand');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
