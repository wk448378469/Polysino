import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lerp, loft, quadMesh, resolveParams, surfaceDisc, surfaceFrame, surfaceRibbon, triMesh,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'manchu-platform-shoes', version: '0.3.0', category: 'clothing', ethnicGroups: ['manchu'],
  name: { zh: '满族高底鞋', en: 'Manchu platform shoes' },
  summary: {
    zh: '清代满族妇女穿旗装时，脚下常是一双高底绣鞋。木底只在脚心处着地，外面裹白布。上宽下窄的叫花盆底，中间收腰、底部外撇的叫马蹄底，鞋头翘起的船形厚底叫元宝底。鞋面用绸缎，绣花鸟，左右脚不分。',
    en: 'Under their long robes, Manchu women of the Qing dynasty often wore embroidered shoes on tall wooden platforms. Only the block beneath the arch touches the ground. The flowerpot narrows downward, the horse-hoof flares at the base and the thick boat sole curves up under the toe. Left and right are interchangeable.',
  },
  tags: ['东北', '北京', '清代', '旗鞋', '花盆底', '马蹄底', '元宝底', '刺绣', 'Beijing', 'Qing', 'footwear', 'embroidery', 'silk'],
  dimensions: [0.191, 0.13, 0.225], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  sole: {
    type: 'choice', options: ['horseHoof', 'flowerpot', 'boat'], default: 'horseHoof', affects: 'geometry',
    label: { zh: '鞋底', en: 'Sole' },
    optionLabels: { horseHoof: { zh: '马蹄底', en: 'Horse hoof' }, flowerpot: { zh: '花盆底', en: 'Flowerpot' }, boat: { zh: '元宝底', en: 'Boat sole' } },
    describe: { zh: '三种木底的轮廓。', en: 'Outline of the wooden sole.' },
  },
  heel: {
    type: 'range', default: .075, min: .05, max: .15, step: .005, unit: 'm', affects: 'geometry',
    label: { zh: '底高', en: 'Platform height' },
    describe: { zh: '木底的高度，馆藏实物大多在六七厘米到十一二厘米。元宝底按其六成计算。', en: 'Height of the wooden block; museum pairs run from about 6 to 12 cm. Boat soles use sixty percent of it.' },
  },
  upper: {
    type: 'choice', options: ['ridged', 'applique'], default: 'ridged', affects: 'geometry',
    label: { zh: '鞋面', en: 'Upper' },
    optionLabels: { ridged: { zh: '双梁', en: 'Two ridges' }, applique: { zh: '贴绣', en: 'Appliqué' } },
    describe: { zh: '多数鞋头有两道竖梁。贴绣的一种在鞋帮中段嵌一块绣花绸，后跟贴如意云头，鞋头贴水波纹。', en: 'Most have two ridges over the toe. The appliquéd kind sets an embroidered panel into the side, with a cloud head at the heel and waves on the toe.' },
  },
  embroidery: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '绣花', en: 'Embroidery' },
    describe: { zh: '鞋帮两侧的花枝。', en: 'Flowering sprays along both sides.' },
  },
  silkColor: { type: 'color', default: '#c98a9b', label: { zh: '鞋面', en: 'Silk' }, describe: { zh: '鞋帮的绸缎颜色。', en: 'Silk of the upper.' } },
  trimColor: { type: 'color', default: '#26366b', label: { zh: '镶边', en: 'Binding' }, describe: { zh: '鞋口的宽边。', en: 'Wide band around the opening.' } },
  toeColor: { type: 'color', default: '#3f8f88', label: { zh: '鞋头与后跟', en: 'Toe and heel strips' }, describe: { zh: '鞋头两道梁之间的夹条和后跟的布条。', en: 'The strip between the two ridges on the toe, and the one up the heel.' } },
  flowerColor: { type: 'color', default: '#b3243d', label: { zh: '花色', en: 'Flowers' }, describe: { zh: '绣花的主色。', en: 'Main colour of the embroidery.' } },
});

export type PlatformShoesParams = ParamValues<typeof params>;
export const presets = {
  hoof: {}, pot: { sole: 'flowerpot', silkColor: '#3b2f63', trimColor: '#1d1a20', toeColor: '#c79b4b', flowerColor: '#e0a9b4' }, boat: { sole: 'boat', silkColor: '#c49a45', trimColor: '#5a3426', toeColor: '#7c3b2b' },
  applique: { upper: 'applique', heel: .05, silkColor: '#cfa3b4', trimColor: '#2f4b8c', toeColor: '#3fa891', flowerColor: '#c93f5c' },
} satisfies Record<string, Partial<PlatformShoesParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  hoof: { zh: '马蹄底', en: 'Horse hoof' }, pot: { zh: '花盆底', en: 'Flowerpot' }, boat: { zh: '元宝底', en: 'Boat sole' }, applique: { zh: '贴绣云头', en: 'Appliqué clouds' },
};

// Facets are narrow at the toe and heel, where the ridges and strips run.
const HALF = [0, 9, 30, 52, 73, 90, 107, 128, 150, 171];
const ANGLES = [...HALF, ...HALF.map(d => d + 180)].map(d => d * Math.PI / 180);
const N = ANGLES.length;
type Row = (i: number) => Vector3Tuple;
type Section = readonly [t: number, halfWidth: number, back: number, front: number];

// Half width and reach to the heel and the toe, from the ground up to the sole.
const BLOCKS: Record<string, readonly Section[]> = {
  horseHoof: [[0, 41, 28, 28], [.06, 41.5, 28.5, 28.5], [.28, 37, 23, 23], [.52, 33, 21, 21], [.74, 31, 31, 30], [.9, 31.5, 63, 60], [1, 33, 104, 98]],
  flowerpot: [[0, 27, 34, 34], [.06, 27.5, 35, 35], [.4, 29, 49, 47], [.75, 31, 78, 74], [1, 33, 104, 98]],
  boat: [[0, 29, 62, 22], [.08, 30, 65, 32], [.35, 32, 78, 68], [.7, 33.5, 92, 98], [1, 34, 104, 112]],
};

export function createAsset(input: Partial<PlatformShoesParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('silk', p.silkColor).zone('trim', p.trimColor).zone('toe', p.toeColor).zone('flower', p.flowerColor)
    .zone('leaf', '#4f8a4b').zone('cloth', '#ece6da').zone('pad', '#5a5a48');
  const boat = p.sole === 'boat', applique = p.upper === 'applique';
  if (applique) b.zone('cord', '#7d5a34');
  const Y = p.heel * 1000 * (boat ? .6 : 1);
  // Millimetres, toe towards +Z. Only the boat sole lifts, mostly under the toe.
  const lift = (z: number) => boat ? (z > 0 ? 24 * (z / 112) ** 2.4 : 4 * (z / 104) ** 2) : 0;
  const row = (rx: number, back: number, front: number, y: number | ((z: number) => number), share = 1, power = 2.7): Row => (i) => {
    const a = ANGLES[((i % N) + N) % N]!, c = Math.cos(a), s = Math.sin(a), k = 2 / power;
    const z = Math.sign(c) * Math.abs(c) ** k * (c > 0 ? front : back);
    return [Math.sign(s) * Math.abs(s) ** k * rx, (typeof y === 'number' ? y : y(z)) + lift(z) * share, z];
  };
  // The opening rises towards the heel and again at the throat.
  const rim = (low: number, heel: number, throat: number) => (z: number) =>
    Y + low + heel * Math.max(0, -z / 106) ** 1.5 + throat * Math.max(0, Math.min(1, (z - 14) / 44)) ** 2;

  for (const [side, x] of [['left', -54], ['right', 54]] as const) {
    const put = <T extends { translate(x: number, y: number, z: number): T }>(g: T) => g.translate(x, 0, 0);
    const blocks = BLOCKS[p.sole]!.map(([t, rx, zb, zf]) => row(rx, zb, zf, t * Y, t * t, boat ? 2.7 : lerp(5, 2.7, t)));
    let last = blocks[0]!;
    const ground = last;
    b.add(side + '_ground', put(triMesh(Array.from({ length: N }, (_, i) => [[0, 0, 0] as Vector3Tuple, ground(i + 1), ground(i)]))), 'pad', { shade: .8 });
    const strip = (name: string, next: Row, zone: string, shade = 1, patch?: (f: number) => string) => {
      // Facets are colored in pairs, counted from the toe on either side.
      const groups = new Map<string, Vector3Tuple[][]>();
      for (let i = 0; i < N; i++) {
        const z = patch?.(Math.min(i, N - 1 - i)) ?? zone;
        groups.set(z, [...(groups.get(z) ?? []), [last(i), last(i + 1), next(i + 1), next(i)]]);
      }
      for (const [z, quads] of groups) b.add(`${side}_${name}${z === zone ? '' : '_' + (z === 'toe' ? 'ends' : z)}`, put(quadMesh(quads)), z, { shade: applique && z === 'trim' && name.startsWith('upper') ? 1.35 : shade });
      last = next;
    };
    blocks.slice(1).forEach((next, i) => strip(i ? 'block_' + i : 'ground_pad', next, i ? 'cloth' : 'pad'));
    strip('welt', row(34, 105, boat ? 113 : 100, Y + 4), 'pad', 1.15);
    // The silk swells past the sole at the toe, then closes over it.
    const walls = [last, row(35, 107, 116, Y + 16), row(34.5, 108, 107, rim(25, 5, 7)), row(32.5, 108, 71, rim(31, 11, 13))] as const;
    walls.slice(1).forEach((next, i) => strip('upper_' + (i + 1), next, 'silk', 1, (f) => {
      if (!applique) return f === 0 || f === N / 2 - 1 ? 'toe' : 'silk';
      if (f === N / 2 - 1) return 'cloth';
      return i < 2 && f >= 4 && f <= 6 ? 'silk' : i === 0 && (f === 2 || f === 3) ? 'cloth' : 'trim';
    }));
    strip('band', row(29.5, 106, 58, rim(42, 13, 6)), 'trim');
    strip('binding', row(27, 103, 55, rim(42, 13, 6)), applique ? 'silk' : 'trim', applique ? 1 : 1.3);
    strip('lining', row(29, 101, 92, Y + 9), 'cloth', .82);
    const insole = last;
    b.add(side + '_insole', put(triMesh(Array.from({ length: N }, (_, i) => [[0, Y + 9 + lift(0), 0] as Vector3Tuple, insole(i), insole(i + 1)]))), 'cloth', { shade: .95 });

    // u counts facets around the shoe, v climbs from the welt to the band.
    const wall: SurfacePoint = (u, v) => {
      const i = Math.floor(u), t = u - i, j = Math.max(0, Math.min(2, Math.floor(v * 3))), w = v * 3 - j;
      const [a, c, d, e] = [walls[j]!(i), walls[j]!(i + 1), walls[j + 1]!(i), walls[j + 1]!(i + 1)];
      return [0, 1, 2].map((k) => lerp(lerp(a[k]!, c[k]!, t), lerp(d[k]!, e[k]!, t), w)) as Vector3Tuple;
    };
    // Two stiffened ridges run from the throat over the toe to the sole; the boat shoe has one stitched seam.
    const ridge = (u: number, width: number) => loft([0.02, 1 / 3, 2 / 3, 1].map((v) => {
      const { p: at, normal } = surfaceFrame(wall, u + 1e-4, Math.min(v + 1e-4, .999));
      return { at: at.addScaledVector(normal, .6).toArray() as Vector3Tuple, rx: width, ry: width };
    }), { sides: 5 });
    if (applique) b.add(side + '_ridges', put(ridge(0, 1.5)), 'cord');
    else b.add(side + '_ridges', put(combine(boat ? [ridge(0, 1.6)] : [ridge(1, 2.1), ridge(-1, 2.1)])), 'trim', { shade: 1.15 });

    if (applique) {
      const sides = [(u: number) => u, (u: number) => N - u];
      const line = (path: readonly (readonly [number, number])[], width: number, lift: number) => combine(sides.map((f) => surfaceRibbon(wall, path.map(([u, v]) => [f(u), v] as const), width, lift)));
      b.add(side + '_clouds', put(line([[7.42, .43], [7.24, .5], [7.3, .6], [7.55, .58], [7.62, .47], [7.86, .42], [7.86, .28], [7.62, .23], [7.55, .12], [7.3, .1], [7.24, .2], [7.42, .27]], 3.4, 1)), 'toe');
      b.add(side + '_waves', put(line(Array.from({ length: 19 }, (_, i) => [2.1 + i * .1, .165 - .1 * Math.cos((i / 6) * Math.PI * 2)] as const), 2, 1)), 'toe');
      if (p.embroidery) {
        b.add(side + '_scrolls', put(line([[4.08, .36], [4.28, .24], [4.46, .2], [4.6, .32], [4.54, .44], [4.42, .4]], 1.5, .8)), 'cord');
        b.add(side + '_vines', put(line([[4.8, .5], [4.95, .3], [5.3, .22], [5.7, .38], [6.2, .2], [6.8, .4]], 1.4, .8)), 'leaf');
        const discs = (list: readonly (readonly [number, number, number])[], lift: number, sidesOf: number, star = 1) => combine(sides.flatMap((f) => list.map(([u, v, r]) => surfaceDisc(wall, f(u), v, r, lift, sidesOf, star))));
        b.add(side + '_leaves', put(discs([[5.42, .48, 4.4], [6.1, .5, 4.4], [6.45, .14, 4.2]], 1.1, 8, .4)), 'leaf', { shade: 1.15 });
        b.add(side + '_blossoms', put(discs([[5.12, .2, 5], [5.75, .36, 5.6], [6.75, .4, 5.4]], 1.4, 10, .62)), 'flower');
        b.add(side + '_flower_centres', put(discs([[5.12, .2, 1.7], [5.75, .36, 1.9], [6.75, .4, 1.8]], 1.9, 5)), 'cloth');
      }
    } else if (p.embroidery) {
      const sides = [(u: number) => u, (u: number) => N - u];
      const blooms = [[2.6, .52, 8], [4.6, .42, 6.6], [7.2, .5, 7.4]] as const;
      const leaves = [[1.75, .62], [3.45, .66], [3.7, .24], [5.7, .62], [6.3, .26], [8.2, .62]] as const;
      b.add(side + '_vines', put(combine(sides.map((f) => surfaceRibbon(wall, ([[1.7, .4], [2, .5], [3, .36], [4, .5], [5, .34], [6, .5], [7, .4], [7.8, .5]] as const).map(([u, v]) => [f(u), v] as const), 1.4, .9)))), 'leaf');
      b.add(side + '_leaves', put(combine(sides.flatMap((f) => leaves.map(([u, v]) => surfaceDisc(wall, f(u), v, 4.6, 1.1, 8, .4))))), 'leaf', { shade: 1.15 });
      b.add(side + '_blossoms', put(combine(sides.flatMap((f) => blooms.map(([u, v, r]) => surfaceDisc(wall, f(u), v, r, 1.4, 10, .62))))), 'flower');
      b.add(side + '_flower_centres', put(combine(sides.flatMap((f) => blooms.map(([u, v, r]) => surfaceDisc(wall, f(u), v, r * .33, 1.9, 5))))), 'cloth');
    }
  }
  b.scale(.001);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
