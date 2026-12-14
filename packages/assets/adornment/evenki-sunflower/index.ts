/**
 * Evenki sunflower (太阳花): a hide disc sewn with rings of beads around a center
 * stone, edged with a full circle of radiating fur.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center; the disc stands upright facing +Z.
 */
import type { BufferGeometry } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  hash3,
  lathe,
  loft,
  resolveParams,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'evenki-sunflower',
  version: '0.1.0',
  category: 'adornment',
  ethnicGroups: ['evenki'],
  name: { zh: '太阳花', en: 'Evenki sunflower pendant' },
  summary: {
    zh: '鄂温克族的皮毛挂饰：圆形皮心象征太阳，上面一圈圈缝彩色珠石，四周的毛针象征阳光。传说太阳姑娘把光明和温暖带给住在密林里的鄂温克人，人们便用皮毛和彩石做成太阳的样子佩戴。过去是男子出猎时带在身上的平安符。',
    en: 'A fur and hide pendant of the Evenki. The round hide center stands for the sun, sewn with rings of colored beads and stones, and the fur around it for the sun’s rays. Legend says the Sun Maiden brought light and warmth to the Evenki in their dark forest, so they made suns of fur and colored stones to wear. Men once carried one as a charm when they went hunting.',
  },
  tags: ['pendant', 'fur', 'beads', 'sun', 'charm', 'ich'],
  dimensions: [0.088, 0.128, 0.016],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range',
    default: 0.09,
    min: 0.06,
    max: 0.16,
    step: 0.005,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '直径', en: 'Diameter' },
    describe: { zh: '连毛边的直径；没有统一规格，小的做项链，大的做挂饰。', en: 'Including the fur. There is no standard: small ones are necklaces, larger ones wall hangings.' },
  },
  rings: {
    type: 'range',
    default: 4,
    min: 2,
    max: 5,
    step: 1,
    affects: 'geometry',
    label: { zh: '珠圈数', en: 'Bead rings' },
    describe: { zh: '从中心向外一圈圈盘绕的彩珠；数量由制作者决定。', en: 'Rings of colored beads sewn outward from the center; the number is up to the maker.' },
  },
  fur: {
    type: 'range',
    default: 0.4,
    min: 0.3,
    max: 0.5,
    step: 0.05,
    affects: 'geometry',
    label: { zh: '毛边比例', en: 'Fur length' },
    describe: { zh: '毛针占半径的比例，越大越蓬松。', en: 'Share of the radius taken by the fur; higher is fluffier.' },
  },
  center: {
    type: 'choice',
    default: 'stone',
    options: ['stone', 'hide'],
    optionLabels: {
      stone: { zh: '彩石', en: 'Stone' },
      hide: { zh: '素皮心', en: 'Plain hide' },
    },
    affects: 'geometry',
    label: { zh: '花心', en: 'Center' },
    describe: { zh: '嵌一颗彩石或玛瑙，或者露出圆形皮心。', en: 'Set with a colored stone or agate, or left as a round of hide.' },
  },
  cord: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '挂绳', en: 'Cord' },
    describe: { zh: '顶部的挂绳；做成胸针、垫子时没有。', en: 'The hanging loop; brooches and mats have none.' },
  },
  furColor: {
    type: 'color',
    default: '#f2eee4',
    label: { zh: '外层毛', en: 'Outer fur' },
    describe: { zh: '外圈毛针；常用白、棕、褐、黑色。', en: 'Outer rays of fur; white, tan, brown and black are usual.' },
  },
  innerFurColor: {
    type: 'color',
    default: '#8a5f3e',
    label: { zh: '内层毛', en: 'Inner fur' },
    describe: { zh: '贴着皮心的一圈短毛。', en: 'The shorter fur next to the hide.' },
  },
  hideColor: {
    type: 'color',
    default: '#b98a58',
    label: { zh: '皮底', en: 'Hide' },
    describe: { zh: '圆形皮底和挂绳。', en: 'Round hide backing and cord.' },
  },
  stoneColor: {
    type: 'color',
    default: '#c4472f',
    label: { zh: '彩石', en: 'Stone' },
    describe: { zh: '花心的彩石。', en: 'The stone at the center.' },
  },
  beadColor1: {
    type: 'color',
    default: '#f4f1e6',
    label: { zh: '珠色一', en: 'Beads 1' },
    describe: { zh: '从内向外第一圈起轮换；传统常用白、黄、蓝、棕。', en: 'Colors alternate from the inner ring outward; white, yellow, blue and brown are traditional.' },
  },
  beadColor2: {
    type: 'color',
    default: '#2f6fa8',
    label: { zh: '珠色二', en: 'Beads 2' },
    describe: { zh: '第二圈起轮换的珠色。', en: 'Second ring color.' },
  },
  beadColor3: {
    type: 'color',
    default: '#e0a830',
    label: { zh: '珠色三', en: 'Beads 3' },
    describe: { zh: '第三圈起轮换的珠色。', en: 'Third ring color.' },
  },
});

export type EvenkiSunflowerParams = ParamValues<typeof params>;

export const presets = {
  white: {},
  brown: { furColor: '#6b4529', innerFurColor: '#d9c7a8', stoneColor: '#2f6fa8', beadColor2: '#b4382c' },
  black: { furColor: '#2b2724', innerFurColor: '#9a9184', stoneColor: '#3f8a66', beadColor3: '#b4382c' },
  plain: { center: 'hide', rings: 2, fur: 0.5, beadColor2: '#7a4d2c' },
} satisfies Record<string, Partial<EvenkiSunflowerParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  white: { zh: '白毛', en: 'White fur' },
  brown: { zh: '褐毛', en: 'Brown fur' },
  black: { zh: '黑毛', en: 'Black fur' },
  plain: { zh: '素皮心', en: 'Plain hide' },
};

export function createAsset(input: Partial<EvenkiSunflowerParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('fur', p.furColor)
    .zone('inner_fur', p.innerFurColor)
    .zone('hide', p.hideColor)
    .zone('stone', p.stoneColor)
    .zone('bead_1', p.beadColor1)
    .zone('bead_2', p.beadColor2)
    .zone('bead_3', p.beadColor3);

  const R = p.diameter / 2;
  const disc = R * (1 - p.fur);
  const t = R * 0.08;

  // Fur: tapering tufts in two staggered layers, slightly uneven.
  const tufts = (n: number, r0: number, r1: number, z: number, w: number, seed: number) => {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2;
      const tip = r1 * (1 - hash3(i, seed, 0, 7) * 0.07);
      const bend = (hash3(i, seed, 1, 7) - 0.5) * 0.08;
      const pt = (r: number, d: number, dz: number): [number, number, number] => [Math.cos(a + d) * r, Math.sin(a + d) * r, z + dz];
      out.push(
        loft(
          [
            { at: pt(r0, 0, 0), rx: w * 0.7, ry: t * 0.5 },
            { at: pt(r0 + (tip - r0) * 0.6, bend * 0.4, t * 0.5), rx: w, ry: t * 0.6 },
            { at: pt(tip, bend, 0), rx: w * 0.15, ry: t * 0.1 },
          ],
          { sides: 4, side: [-Math.sin(a), Math.cos(a), 0], capStart: false },
        ),
      );
    }
    return combine(out);
  };
  const n = 26;
  b.add('fur_rays', tufts(n, disc * 0.9, R, 0, (Math.PI * R * 0.82) / n, 1), 'fur');
  b.add('fur_rays_inner', tufts(n - 4, disc * 0.9, disc + (R - disc) * 0.5, t * 0.9, (Math.PI * disc * 1.15) / (n - 4), 2), 'inner_fur');

  // Hide disc, slightly domed, lathed around Y then turned to face +Z.
  const faceOn = (g: BufferGeometry) => g.rotateX(Math.PI / 2);
  const front = t * 1.9;
  b.add('hide_disc', faceOn(lathe([[0, -t * 0.7], [disc, -t * 0.7], [disc, front - t * 0.5], [disc * 0.94, front], [0, front]], 20)), 'hide');

  const core = disc * (p.center === 'stone' ? 0.26 : 0.4);
  if (p.center === 'stone') {
    b.add('center_stone', faceOn(lathe([[0, front - t * 0.2], [core, front - t * 0.2], [core * 0.86, front + t], [core * 0.45, front + t * 1.7], [0, front + t * 1.9]], 9)), 'stone');
  }
  const pitch = (disc * 0.95 - core) / p.rings;
  for (let i = 0; i < p.rings; i++) {
    const r = core + pitch * (i + 0.5);
    const count = Math.min(30, Math.round((Math.PI * 2 * r) / (pitch * 1.02)));
    const beads: BufferGeometry[] = [];
    for (let j = 0; j < count; j++) {
      const a = (j / count) * Math.PI * 2;
      // Only the visible front half of each bead: a four-sided stud.
      const g = faceOn(lathe([[1, 0], [0, 1]], 4, Math.PI / 4));
      g.scale(pitch * 0.6, pitch * 0.6, Math.min(pitch * 0.5, t * 1.3));
      g.rotateZ(a);
      g.translate(Math.cos(a) * r, Math.sin(a) * r, front + t * 0.1);
      beads.push(g);
    }
    b.add(`bead_ring_${i + 1}`, combine(beads), `bead_${(i % 3) + 1}`);
  }

  if (p.cord) {
    const top = R * 1.85;
    const pts: [number, number][] = [[0, disc * 0.9], [R * 0.07, R * 1.08], [R * 0.2, R * 1.45], [R * 0.1, top], [-R * 0.1, top], [-R * 0.2, R * 1.45], [-R * 0.07, R * 1.08], [0, disc * 0.9]];
    b.add('cord', loft(pts.map(([x, y]) => ({ at: [x, y, -t * 0.4], rx: R * 0.022, ry: R * 0.022 })), { sides: 4, side: [0, 0, 1] }), 'hide', { shade: 0.6 });
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
