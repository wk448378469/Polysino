import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, loft, quadMesh, resolveParams, spiral, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'kyrgyz-felt-hat', version: '0.1.0', category: 'clothing', ethnicGroups: ['kyrgyz'],
  name: { zh: '柯尔克孜族白毡帽', en: 'Kyrgyz white felt hat' },
  summary: {
    zh: '帕米尔和天山之间的柯尔克孜族男子常戴这种高顶白毡帽，史诗《玛纳斯》里也有它的身影。四片羊毛毡缝成方圆相间的帽顶，像一座积雪的山峰。帽檐翻起时露出黑边，日晒时也可以放下来遮阳。',
    en: 'Kyrgyz men between the Pamirs and the Tianshan wear this tall white hat, known from the epic of Manas. Four panels of wool felt meet in a crown that is part square, part round, like a snowy peak. The turned-up brim shows its black edge and can be lowered against the sun.',
  },
  tags: ['新疆', '克孜勒苏', '阿图什', '玛纳斯', '羊毛毡', '毡帽', 'Xinjiang', 'Kizilsu', 'felt', 'headwear'],
  dimensions: [0.217, 0.269, 0.256], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  brim: {
    type: 'choice', options: ['up', 'down'], default: 'up', affects: 'geometry',
    label: { zh: '帽檐', en: 'Brim' },
    optionLabels: { up: { zh: '翻起', en: 'Turned up' }, down: { zh: '放下', en: 'Lowered' } },
    describe: { zh: '帽檐翻起或放下遮阳。', en: 'Wear the brim turned up, or lowered for shade.' },
  },
  height: {
    type: 'range', default: .26, min: .2, max: .32, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '帽高', en: 'Height' },
    describe: { zh: '从帽口到帽顶的高度。', en: 'From the opening to the peak.' },
  },
  embroidery: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '绣纹', en: 'Embroidery' },
    describe: { zh: '四片帽面上的羊角纹。', en: 'Ram-horn scrolls on the four panels.' },
  },
  tassel: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '帽穗', en: 'Tassel' },
    describe: { zh: '从帽顶垂到一侧的丝穗。', en: 'A silk tassel that falls from the peak.' },
  },
  feltColor: { type: 'color', default: '#f0ebdf', label: { zh: '毡面', en: 'Felt' }, describe: { zh: '羊毛毡的颜色。', en: 'Colour of the wool felt.' } },
  trimColor: { type: 'color', default: '#211e22', label: { zh: '黑边', en: 'Trim' }, describe: { zh: '帽檐、接缝和帽穗。', en: 'Brim facing, seams and tassel.' } },
  threadColor: { type: 'color', default: '#3c4c73', label: { zh: '绣线', en: 'Thread' }, describe: { zh: '羊角纹的线色。', en: 'Thread of the horn scrolls.' } },
});

export type FeltHatParams = ParamValues<typeof params>;
export const presets = {
  black: {}, red: { threadColor: '#a92d35' }, plain: { embroidery: false, tassel: false }, sun: { brim: 'down' },
} satisfies Record<string, Partial<FeltHatParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  black: { zh: '翻檐黑边', en: 'Black-faced brim' }, red: { zh: '红线绣纹', en: 'Red thread' }, plain: { zh: '素面', en: 'Plain' }, sun: { zh: '放檐遮阳', en: 'Brim lowered' },
};

// Four gores of five facets. The first and last columns flank a narrow seam.
const STEPS = [6, 24, 45, 66, 84];
const ANGLES = [0, 1, 2, 3].flatMap((q) => STEPS.map((d) => (q * 90 + d) * Math.PI / 180));
const N = ANGLES.length;
const angle = (i: number) => ANGLES[((i % N) + N) % N]! + Math.PI * 2 * Math.floor(i / N);

export function createAsset(input: Partial<FeltHatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('felt', p.feltColor).zone('trim', p.trimColor).zone('thread', p.threadColor);
  const lipY = p.brim === 'up' ? 1 : 0;
  const top = lipY + p.height * 1000;
  const tall = (top - 20) / 219;
  // r is the side-to-side half width; heads are longer than they are wide.
  const point = (r: number, y: number, square: number, th: number): Vector3Tuple => {
    const k = r * (1 + square * Math.cos(4 * th));
    return [k * Math.sin(th), y, k * 1.09 * Math.cos(th)];
  };
  type Row = (i: number) => Vector3Tuple;
  const row = (r: number, y: number, square = 0): Row => (i) => point(r, y, square, angle(i));
  let last: Row = row(0, top - 9);
  const strip = (name: string, next: Row, zone: string, shade = 1, seam = zone) => {
    const main: Vector3Tuple[][] = [], dark: Vector3Tuple[][] = [];
    for (let i = 0; i < N; i++) (seam !== zone && i % 5 === 4 ? dark : main).push([last(i), last(i + 1), next(i + 1), next(i)]);
    b.add(name, quadMesh(main), zone, { shade });
    if (dark.length) b.add(name + '_seams', quadMesh(dark), seam);
    last = next;
  };
  strip('lining_peak', row(48, 20 + 176 * tall, .03), 'felt', .6);
  strip('lining_wall', row(85, 20 + 78 * tall, .02), 'felt', .66);
  strip('lining_base', row(86, 20), 'felt', .72);
  if (p.brim === 'up') {
    // The brim is slit at the two side seams, so the edge dips there.
    const lip = (r: number, y: number): Row => (i) => {
      const side = Math.floor((((i % N) + N) % N + 1) / 5) % 2 === 1 && (i % 5 === 4 || i % 5 === 0);
      return point(side ? r - 9 : r, side ? 20 + (y - 20) * .42 : y, 0, angle(i));
    };
    strip('opening', row(90, 1), 'felt', .85);
    strip('brim_fold', row(99, 3), 'trim');
    strip('brim_facing', lip(118, 74), 'trim');
    strip('brim_edge', lip(114, 77), 'felt');
    strip('brim_back', row(94, 22), 'felt', .8);
  } else {
    strip('brim_underside', row(150, 0), 'trim');
    strip('brim_edge', row(152, 4), 'trim', 1.2);
    strip('brim_binding', row(144, 8), 'trim');
    strip('brim_top', row(94, 27), 'felt', .95);
  }
  const crown: [number, number, number][] = [[94, 27, 0], [97, 70, .015], [94, 120, .03], [83, 172, .04], [64, 209, .05], [32, 232, .05], [0, 239, 0]];
  crown.slice(p.brim === 'up' ? 0 : 1).forEach(([r, y, sq], i) => strip('crown_' + (i + 1), row(r, 20 + (y - 20) * tall, sq), 'felt', 1, 'trim'));

  if (p.embroidery) {
    // Interpolate on the actual facets, so thread sits on the felt everywhere.
    const panel = (q: number): SurfacePoint => (u, v) => {
      let c = STEPS.findIndex((d) => d >= u); c = Math.max(1, c < 0 ? 4 : c);
      const t = (u - STEPS[c - 1]!) / (STEPS[c]! - STEPS[c - 1]!);
      let k = crown.findIndex(([, y]) => y >= v); k = Math.max(1, k);
      const [r0, y0, s0] = crown[k - 1]!, [r1, y1, s1] = crown[k]!, w = (v - y0) / (y1 - y0);
      const mix = (a: Vector3Tuple, d: Vector3Tuple, f: number) => a.map((n, i) => n + (d[i]! - n) * f) as Vector3Tuple;
      const edge = (j: number) => { const th = (q * 90 + STEPS[j]!) * Math.PI / 180; return mix(point(r0, 20 + (y0 - 20) * tall, s0, th), point(r1, 20 + (y1 - 20) * tall, s1, th), w); };
      return mix(edge(c - 1), edge(c), t);
    };
    for (let q = 0; q < 4; q++) {
      const s = panel(q);
      const horn = (m: number) => surfaceRibbon(s, spiral(0, 0, 1, .25, -Math.PI / 2, m * 1.15, 12).map(([x, y]) => [45 + m * 11 + x * 10.5, 118 + y * 17] as const), 4, 1.3);
      b.add('embroidery_' + (q + 1), combine([horn(1), horn(-1),
        surfaceRibbon(s, [[45, 84], [45, 101], [45, 135], [45, 158], [45, 176]], 3.4, 1.4),
        surfaceRibbon(s, [[36, 150], [45, 162], [54, 150]], 3.4, 1.5)]), 'thread');
    }
  }
  if (p.tassel) b.add('tassel', loft(([[0, top - 3, 0, 4], [3, top + 5, 6, 4], [14, top - 4, 24, 3.4], [30, top - 26, 49, 3.6], [42, top - 52, 68, 4.4], [45, top - 58, 73, 7], [52, top - 100, 84, 9.5]] as const)
    .map(([x, y, z, r]) => ({ at: [x, y, z] as Vector3Tuple, rx: r, ry: r })), { sides: 6 }), 'trim');
  b.scale(.001);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
