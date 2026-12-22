import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, loft, quadMesh, resolveParams, surfaceDisc, surfaceRibbon, triMesh,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'manchu-platform-shoes', version: '0.1.0', category: 'clothing', ethnicGroups: ['manchu'],
  name: { zh: '满族高底鞋', en: 'Manchu platform shoes' },
  summary: {
    zh: '清代满族妇女穿旗装时，脚下常是一双高底绣鞋。木底只在脚心处着地，外面裹白布。上宽下窄的叫花盆底，中间收腰、底部外撇的叫马蹄底，前后翘起的矮底叫元宝底。鞋面用绸缎，绣花鸟，左右脚不分。',
    en: 'Under their long robes, Manchu women of the Qing dynasty often wore embroidered shoes on tall wooden platforms. Only the block beneath the arch touches the ground. The flowerpot narrows downward, the horse-hoof flares at the base and the low boat sole curves up at both ends. Left and right are interchangeable.',
  },
  tags: ['东北', '北京', '清代', '旗鞋', '花盆底', '马蹄底', '元宝底', '刺绣', 'Beijing', 'Qing', 'footwear', 'embroidery', 'silk'],
  dimensions: [0.179, 0.155, 0.226], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  sole: {
    type: 'choice', options: ['horseHoof', 'flowerpot', 'boat'], default: 'horseHoof', affects: 'geometry',
    label: { zh: '鞋底', en: 'Sole' },
    optionLabels: { horseHoof: { zh: '马蹄底', en: 'Horse hoof' }, flowerpot: { zh: '花盆底', en: 'Flowerpot' }, boat: { zh: '元宝底', en: 'Boat sole' } },
    describe: { zh: '三种木底的轮廓。', en: 'Outline of the wooden sole.' },
  },
  heel: {
    type: 'range', default: .1, min: .05, max: .2, step: .005, unit: 'm', affects: 'geometry',
    label: { zh: '底高', en: 'Platform height' },
    describe: { zh: '高底的高度。元宝底按其六成计算。', en: 'Height of the platform. Boat soles use sixty percent of it.' },
  },
  embroidery: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '绣花', en: 'Embroidery' },
    describe: { zh: '鞋帮两侧的花枝。', en: 'Flowering sprays along both sides.' },
  },
  silkColor: { type: 'color', default: '#c98a9b', label: { zh: '鞋面', en: 'Silk' }, describe: { zh: '鞋帮的绸缎颜色。', en: 'Silk of the upper.' } },
  trimColor: { type: 'color', default: '#26366b', label: { zh: '镶边', en: 'Binding' }, describe: { zh: '鞋口的宽边。', en: 'Wide band around the opening.' } },
  toeColor: { type: 'color', default: '#3f8f88', label: { zh: '包头', en: 'Toe and heel caps' }, describe: { zh: '鞋头与鞋跟的贴布。', en: 'Applied cloth at the toe and heel.' } },
  flowerColor: { type: 'color', default: '#b3243d', label: { zh: '花色', en: 'Flowers' }, describe: { zh: '绣花的主色。', en: 'Main colour of the embroidery.' } },
});

export type PlatformShoesParams = ParamValues<typeof params>;
export const presets = {
  hoof: {}, pot: { sole: 'flowerpot', silkColor: '#3b2f63', trimColor: '#1d1a20', toeColor: '#c79b4b', flowerColor: '#e0a9b4' }, boat: { sole: 'boat', silkColor: '#c49a45', trimColor: '#5a3426', toeColor: '#7c3b2b' },
} satisfies Record<string, Partial<PlatformShoesParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  hoof: { zh: '马蹄底', en: 'Horse hoof' }, pot: { zh: '花盆底', en: 'Flowerpot' }, boat: { zh: '元宝底', en: 'Boat sole' },
};

const N = 24;
type Row = (i: number) => Vector3Tuple;

export function createAsset(input: Partial<PlatformShoesParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('silk', p.silkColor).zone('trim', p.trimColor).zone('toe', p.toeColor).zone('flower', p.flowerColor)
    .zone('leaf', '#4f8a4b').zone('cloth', '#ece6da').zone('pad', '#4c5b52');
  const boat = p.sole === 'boat';
  const Y = p.heel * 1000 * (boat ? .6 : 1);
  // Millimetres, toe towards +Z. Toe and heel lift a little off a level line.
  const curve = (z: number) => { const t = z / 112; return (boat ? 6 : 7) * Math.abs(t) ** 3 * (t > 0 ? 1.3 : .8); };
  const oval = (rx: number, rz: number, cz: number, y: number, flat = false): Row => (i) => {
    const a = i / N * Math.PI * 2, z = cz + rz * Math.cos(a);
    return [rx * Math.sin(a) * (1 + .1 * Math.cos(a)), Y + y + (flat ? 0 : curve(z)), z];
  };
  for (const [side, x] of [['left', -52], ['right', 52]] as const) {
    const put = <T extends { translate(x: number, y: number, z: number): T }>(g: T) => g.translate(x, 0, 0);
    let last = oval(33, 103, 0, -10);
    const strip = (name: string, next: Row, zone: string, shade = 1, caps?: string) => {
      const main: Vector3Tuple[][] = [], ends: Vector3Tuple[][] = [];
      for (let i = 0; i < N; i++) (caps && (i < 3 || i >= N - 3 || (i >= 10 && i < 14)) ? ends : main).push([last(i), last(i + 1), next(i + 1), next(i)]);
      b.add(`${side}_${name}`, put(quadMesh(main)), zone, { shade });
      if (caps) b.add(`${side}_${name}_caps`, put(quadMesh(ends)), caps, { shade });
      last = next;
    };
    const under = last;
    b.add(side + '_sole_underside', put(triMesh(Array.from({ length: N }, (_, i) => [[0, Y - 10, 0] as Vector3Tuple, under(i + 1), under(i)]))), 'cloth', { shade: .85 });
    strip('sole_edge', oval(34, 107, 0, 0), 'cloth');
    strip('welt', oval(36, 111, 0, 5), 'trim');
    const lower = last;
    strip('upper', oval(37, 113, 0, 33), 'silk', 1, 'toe');
    const upper = last;
    strip('vamp', oval(30, 91, -18, 46), 'trim');
    strip('binding', oval(28.5, 89, -18, 50), 'silk', .75);
    strip('binding_inside', oval(26.5, 86, -18, 48), 'trim');
    strip('lining', oval(27, 92, -8, 8), 'cloth', .82);
    const insole = last;
    b.add(side + '_insole', put(triMesh(Array.from({ length: N }, (_, i) => [[0, Y + 8, -8] as Vector3Tuple, insole(i), insole(i + 1)]))), 'cloth', { shade: .95 });
    if (p.embroidery) {
      // u counts facets around the shoe, v climbs from the welt to the band.
      const wall: SurfacePoint = (u, v) => {
        const i = Math.floor(u), t = u - i;
        const [a, c, d, e] = [lower(i), lower(i + 1), upper(i), upper(i + 1)];
        return [0, 1, 2].map((k) => (a[k]! * (1 - t) + c[k]! * t) * (1 - v) + (d[k]! * (1 - t) + e[k]! * t) * v) as Vector3Tuple;
      };
      const sides = [(u: number) => u, (u: number) => N - u];
      const blooms = [[4.45, .5, 6.4], [6.5, .56, 7.6], [8.6, .45, 6]];
      b.add(side + '_vines', put(combine(sides.map((f) => surfaceRibbon(wall, [3.4, 4.2, 5.2, 6.2, 7.2, 8.2, 9.4].map((u, i) => [f(u), i % 2 ? .28 : .62] as const), 1.6, .8)))), 'leaf');
      b.add(side + '_leaves', put(combine(sides.flatMap((f) => [3.75, 5.5, 7.55, 9.35].map((u, i) => surfaceDisc(wall, f(u), i % 2 ? .7 : .32, 5, .9, 8, .4))))), 'leaf', { shade: 1.15 });
      b.add(side + '_blossoms', put(combine(sides.flatMap((f) => blooms.map(([u, v, r]) => surfaceDisc(wall, f(u!), v!, r!, 1.1, 10, .62))))), 'flower');
      b.add(side + '_flower_centres', put(combine(sides.flatMap((f) => blooms.map(([u, v, r]) => surfaceDisc(wall, f(u!), v!, r! * .33, 1.5, 6))))), 'cloth');
    }
    const T = Y - (boat ? 3 : 8);
    const profile: [number, number, number][] = p.sole === 'horseHoof'
      ? [[4, 34, 42], [.14, 33, 39], [.42, 25, 27], [.68, 24, 29], [.88, 28, 44], [1, 31, 72]]
      : p.sole === 'flowerpot' ? [[4, 23, 27], [.35, 25, 33], [.7, 28, 42], [.9, 30, 56], [1, 32, 74]]
        : [[4, 25, 58], [.35, 29, 74], [.7, 31, 88], [1, 32, 95]];
    b.add(side + '_platform', put(loft(profile.map(([f, rx, rz], i) => ({ at: [0, i ? f * T : 4, 0] as Vector3Tuple, rx, ry: rz })), { sides: 14 })), 'cloth');
    const [, rx, rz] = profile[0]!;
    b.add(side + '_ground_pad', put(loft([{ at: [0, 0, 0], rx: rx - 1, ry: rz - 1 }, { at: [0, 4, 0], rx: rx + 1, ry: rz + 1 }], { sides: 14 })), 'pad');
  }
  b.scale(.001);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
