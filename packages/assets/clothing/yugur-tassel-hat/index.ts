import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, quadMesh, resolveParams, surfaceDisc, surfaceRibbon, triMesh,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yugur-tassel-hat', version: '0.2.1', category: 'clothing', ethnicGroups: ['yugur'],
  name: { zh: '裕固族红缨帽', en: 'Yugur red-tasselled hat' },
  summary: {
    zh: '在甘肃肃南的祁连山草原，裕固族妇女出嫁时才戴上这顶红缨帽。西部的帽顶细而收尖，东部的宽平，像一顶礼帽。白色帽檐镶着黑边，红缨从帽顶四周垂下来，一走动就飘起来。未婚的姑娘额前系的是缀满珊瑚珠的红布带，看帽饰就能分出来。',
    en: 'On the Qilian grasslands of Sunan, Gansu, a Yugur woman first wears this hat when she marries. Western hats taper to a narrow top, while eastern ones are broad like a top hat. The white brim is edged in black, and red threads hang all round the crown and swing as she walks. Unmarried girls wear a band of coral beads across the forehead instead.',
  },
  tags: ['甘肃', '肃南', '祁连山', '毡帽', '红缨', '婚礼', 'Gansu', 'Sunan', 'Qilian', 'felt', 'headwear', 'wedding'],
  dimensions: [0.33, 0.206, 0.33], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: .33, min: .28, max: .38, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '帽檐直径', en: 'Brim diameter' },
    describe: { zh: '帽檐外径，整帽等比缩放。', en: 'Outside diameter of the brim. The hat scales with it.' },
  },
  crown: {
    type: 'choice', options: ['pointed', 'flat'], default: 'pointed', affects: 'geometry',
    label: { zh: '帽顶', en: 'Crown' },
    optionLabels: { pointed: { zh: '西部尖顶', en: 'Western, tapering' }, flat: { zh: '东部平顶', en: 'Eastern, broad' } },
    describe: { zh: '西部的帽顶细而收尖，东部的宽圆，形似礼帽。', en: 'Western hats taper to a narrow top. Eastern ones are broad like a top hat.' },
  },
  braid: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '花带', en: 'Flowered band' },
    describe: { zh: '帽腰的一圈花带，从红缨下面露出来。', en: 'A coloured band round the base of the crown, seen below the threads.' },
  },
  feltColor: { type: 'color', default: '#eee8d9', label: { zh: '白毡', en: 'Felt' }, describe: { zh: '帽身毡色。', en: 'Colour of the felt.' } },
  edgeColor: { type: 'color', default: '#232026', label: { zh: '黑边', en: 'Edging' }, describe: { zh: '帽檐的镶边。', en: 'Binding and line on the brim.' } },
  tasselColor: { type: 'color', default: '#c8301f', label: { zh: '缨色', en: 'Tassel' }, describe: { zh: '红缨的颜色。', en: 'Colour of the threads.' } },
});

export type TasselHatParams = ParamValues<typeof params>;
export const presets = {
  pointed: {}, flat: { crown: 'flat' }, plain: { braid: false, feltColor: '#e4dac3' },
} satisfies Record<string, Partial<TasselHatParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  pointed: { zh: '西部尖顶', en: 'Western' }, flat: { zh: '东部平顶', en: 'Eastern' }, plain: { zh: '无花带', en: 'Without band' },
};

const N = 24;
type Row = (i: number) => Vector3Tuple;

export function createAsset(input: Partial<TasselHatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('felt', p.feltColor).zone('edge', p.edgeColor).zone('tassel', p.tasselColor)
    .zone('braid', '#2b4a63').zone('green', '#2f8a5f').zone('gold', '#d6a33c').zone('coral', '#c93d55');
  const flat = p.crown === 'flat';
  // The front of the brim lies level and the back turns up, more so on the western hat.
  const lift = (r: number, a: number) => (flat ? 9 : 24) * Math.max(0, -Math.cos(a)) ** 1.6 * Math.max(0, (r - 98) / 67) ** 1.5;
  const row = (r: number, y: number): Row => (i) => { const a = i / N * Math.PI * 2; return [r * Math.sin(a), y + lift(r, a), r * Math.cos(a)]; };
  // Crown profile above the band: radius, height.
  const crown: [number, number][] = flat ? [[83, 58], [76, 96], [71, 140], [70, 186]] : [[83, 58], [60, 96], [41, 142], [31, 200]];
  const top = crown[3]!;
  const inside = crown.slice(1).map(([r, y]): [number, number] => [r - 7, y - 6]).reverse();
  let last = row(0, inside[0]![1]);
  const strip = (name: string, next: Row, zone: string, shade = 1, second?: string) => {
    const main: Vector3Tuple[][] = [], other: Vector3Tuple[][] = [];
    for (let i = 0; i < N; i++) (second && i % 2 ? other : main).push([last(i), last(i + 1), next(i + 1), next(i)]);
    b.add(name, quadMesh(main), zone, { shade });
    if (second) b.add(name + '_alternate', quadMesh(other), second);
    last = next;
  };
  inside.forEach(([r, y], i) => strip(['lining_top', 'lining_upper', 'lining_lower'][i]!, row(r, y), 'tassel', .62));
  strip('lining_base', row(82, 22), 'tassel', .7);
  strip('brim_underside', row(158, 0), 'felt', .82);
  strip('brim_binding_under', row(165, 1), 'edge');
  strip('brim_binding', row(165, 7), 'edge');
  strip('brim_binding_top', row(156, 9), 'edge');
  const slope = (r: number) => 9 + (156 - r) * .26;
  // Coloured rings are part of the brim itself.
  const rings: [number, number, string][] = flat ? [[147, 142, 'coral'], [125, 119, 'gold']] : [[117, 111, 'green']];
  rings.forEach(([r0, r1, zone], i) => {
    strip('brim_field_' + (i + 1), row(r0, slope(r0)), 'felt');
    strip('brim_ring_' + (i + 1), row(r1, slope(r1)), zone);
  });
  strip('brim_slope', row(98, slope(98)), 'felt');
  strip('brim_neck', row(88, 35), 'felt', .96);
  if (p.braid) {
    strip('braid_lower', row(87.4, 38), 'gold');
    strip('braid_middle', row(84.4, 52), 'braid', 1, 'coral');
    strip('braid_upper', row(83, 58), 'gold');
  } else strip('crown_foot', row(83, 58), 'felt');
  crown.slice(1).forEach(([r, y], i) => strip(['crown_lower', 'crown_middle', 'crown_upper'][i]!, row(r, y), 'felt', 1 - i * .02));
  strip('crown_top', row(0, top[1] + (flat ? 1.5 : 11)), 'tassel', .92);

  // Threads hang from the edge of the top. They part here and there, so the white crown shows between them.
  const drop: [number, number][] = [[top[0] - 5, top[1] - .6], [top[0] + 3.4, top[1] + 1], [crown[2]![0] + 4, crown[2]![1]], [crown[1]![0] + 6, crown[1]![1]], [91, 50]];
  const COUNT = 30, shades: Vector3Tuple[][][] = [[], []];
  const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < COUNT; i++) {
    const a = (i + .5) / COUNT * Math.PI * 2, sway = (rnd(i, 1) - .5) * .1, thin = flat ? .4 + .5 * rnd(i, 2) : .62 + .36 * rnd(i, 2), end = 1 - .1 * rnd(i, 3);
    const rings = drop.map(([r, y], k) => {
      const t = Math.max(0, k - 1) / 3, half = Math.PI / COUNT * (1.04 - (1.04 - thin) * t), c = a + sway * t ** 2, low = k === 4 ? 1 - end : 0;
      const [q, h] = [r + (drop[3]![0] - r) * low, y + (drop[3]![1] - y) * low], bump = k === 0 ? .8 : 2.6;
      const at = (w: number, out: number): Vector3Tuple => [(q + out) * Math.sin(w), h + (k === 0 ? out : 0), (q + out) * Math.cos(w)];
      return [at(c - half, 0), at(c, bump), at(c + half, 0)];
    });
    const out = shades[i % 2]!;
    rings.slice(1).forEach((lo, k) => { const hi = rings[k]!; for (let j = 0; j < 3; j++) { const m = (j + 1) % 3; out.push([lo[j]!, lo[m]!, hi[m]!], [lo[j]!, hi[m]!, hi[j]!]); } });
    const [u, v] = [rings[0]!, rings[4]!];
    out.push([u[0]!, u[1]!, u[2]!], [v[0]!, v[2]!, v[1]!]);
  }
  b.add('threads', triMesh(shades[0]!), 'tassel');
  b.add('threads_alternate', triMesh(shades[1]!), 'tassel', { shade: .84 });
  if (flat) b.add('crown_rim', lathe([[top[0] - 4, top[1] + 1], [top[0] + 5, top[1] + 1], [top[0] + 5, top[1] + 6], [top[0] - 4, top[1] + 6], [top[0] - 4, top[1] + 1]], N), 'edge');

  // Stitching follows the facets of the brim. The first coordinate runs clockwise from the front.
  const face: SurfacePoint = (u, r) => {
    const k = ((-u / (Math.PI * 2) * N) % N + N) % N, i = Math.floor(k), t = k - i, ring = row(r, slope(r)), [m, n] = [ring(i), ring(i + 1)];
    return [m[0] + (n[0] - m[0]) * t, m[1] + (n[1] - m[1]) * t, m[2] + (n[2] - m[2]) * t];
  };
  if (!flat) {
    b.add('brim_zigzag', surfaceRibbon(face, Array.from({ length: 73 }, (_, i): [number, number] => [i / 72 * Math.PI * 2, i % 2 ? 146 : 151.5]), 2, .5), 'coral');
    ['coral', 'braid', 'green'].forEach((zone, k) => b.add('brim_flowers_' + (k + 1), combine(Array.from({ length: 6 }, (_, i) =>
      surfaceDisc(face, (i * 3 + k + .5) / 18 * Math.PI * 2, 132, 5, .6, 10, .55))), zone));
  }
  b.scale(p.diameter / 330);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
