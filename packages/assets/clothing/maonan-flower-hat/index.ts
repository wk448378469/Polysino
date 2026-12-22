import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, quadMesh, resolveParams, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'maonan-flower-hat', version: '0.1.0', category: 'clothing', ethnicGroups: ['maonan'],
  name: { zh: '毛南族花竹帽', en: 'Maonan patterned bamboo hat' },
  summary: {
    zh: '广西环江的毛南族叫它「顶卡花」，意思是帽底的花。竹篾劈得细如发丝，染成黑、黄两色，从中心的五角星向外编成六角网眼，最精细的花带藏在帽沿底下。它能遮雨，也是定情的信物和新娘的嫁妆。',
    en: 'In Huanjiang, Guangxi, its Maonan name means the flower beneath the hat. Bamboo is split as fine as hair and dyed black and yellow, then woven outward in a six-sided mesh. The finest band hides on the underside of the brim. The hat keeps off rain and serves as a love token and part of a bride’s dowry.',
  },
  tags: ['广西', '环江', '竹编', '竹笠', '顶卡花', '定情', 'Guangxi', 'Huanjiang', 'bamboo', 'weaving', 'dowry'],
  dimensions: [0.62, 0.604, 0.287], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  display: {
    type: 'choice', options: ['underside', 'worn'], default: 'underside', affects: 'geometry',
    label: { zh: '摆放', en: 'Display' },
    optionLabels: { underside: { zh: '立起看帽底', en: 'Show the underside' }, worn: { zh: '平放', en: 'As worn' } },
    describe: { zh: '立在小架上展示帽底花带，或像戴着时一样平放。', en: 'Prop it on a stand to show the woven band, or lay it as worn.' },
  },
  diameter: {
    type: 'range', default: .62, min: .5, max: .7, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '直径', en: 'Diameter' },
    describe: { zh: '帽沿的外径，默认取 62 厘米。', en: 'The outer diameter of the brim defaults to 62 cm.' },
  },
  yellowColor: { type: 'color', default: '#dba83a', label: { zh: '黄篾', en: 'Yellow strips' }, describe: { zh: '用黄栀子染成的竹篾。', en: 'Strips dyed with gardenia fruit.' } },
  blackColor: { type: 'color', default: '#2a2530', label: { zh: '黑篾', en: 'Black strips' }, describe: { zh: '用蓝靛染成的深色竹篾。', en: 'Dark strips dyed with indigo.' } },
  bambooColor: { type: 'color', default: '#c69555', label: { zh: '竹面', en: 'Outer bamboo' }, describe: { zh: '帽面刷过桐油的竹色。', en: 'Tung-oiled bamboo on the outside.' } },
});

export type FlowerHatParams = ParamValues<typeof params>;
export const presets = {
  underside: {}, worn: { display: 'worn' }, aged: { yellowColor: '#b07a35', bambooColor: '#94673a' },
} satisfies Record<string, Partial<FlowerHatParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  underside: { zh: '看帽底花', en: 'The hidden flower' }, worn: { zh: '平放', en: 'As worn' }, aged: { zh: '旧竹色', en: 'Aged bamboo' },
};

const N = 36;
type Row = (i: number) => Vector3Tuple;

export function createAsset(input: Partial<FlowerHatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('yellow', p.yellowColor).zone('black', p.blackColor).zone('bamboo', p.bambooColor).zone('stand', '#5a3d2a');
  const row = (r: number, y: number): Row => (i) => { const a = i / N * Math.PI * 2; return [r * Math.sin(a), y, r * Math.cos(a)]; };
  // One section, in millimetres: from inside the peak, out along the underside,
  // around the rim and back over the top.
  let last = row(0, 112);
  const strip = (name: string, next: Row, zone: string, shade = 1, second?: string, group = 1) => {
    const main: Vector3Tuple[][] = [], other: Vector3Tuple[][] = [];
    for (let i = 0; i < N; i++) (second && Math.floor(i / group) % 2 ? other : main).push([last(i), last(i + 1), next(i + 1), next(i)]);
    b.add(name, quadMesh(main), zone, { shade });
    if (second) b.add(name + '_crossing', quadMesh(other), second, { shade });
    last = next;
  };
  // A ring of diamonds woven into the strip between the current row and `far`.
  const diamonds = (name: string, mid: Row, far: Row, field: string, ground: string) => {
    const near = last, inner: Vector3Tuple[][] = [], corners: Vector3Tuple[][] = [];
    for (let i = 0; i < N; i += 2) {
      inner.push([near(i + 1), mid(i + 2), far(i + 1)], [near(i + 1), far(i + 1), mid(i)]);
      corners.push([near(i), near(i + 1), mid(i)], [near(i + 1), near(i + 2), mid(i + 2)],
        [mid(i + 2), far(i + 2), far(i + 1)], [mid(i), far(i + 1), far(i)]);
    }
    b.add(name, triMesh(inner), field);
    b.add(name + '_ground', triMesh(corners), ground);
    last = far;
  };
  strip('inside_star', row(34, 94), 'yellow', .95, 'black', 3);
  strip('inside_peak', row(68, 74), 'bamboo', .7, 'black', 2);
  strip('inside_crown', row(92, 52), 'bamboo', .75);
  strip('head_hoop', row(92, 16), 'yellow', .8);
  strip('hoop_edge', row(98, 16), 'black');
  strip('hoop_outside', row(98, 26), 'yellow');
  strip('underside_mesh_inner', row(140, 23), 'yellow', .82, 'black');
  strip('underside_mesh_outer', row(186, 19), 'black', 1, 'yellow');
  strip('band_inner_line', row(192, 18.5), 'yellow');
  diamonds('band_diamonds_inner', row(215, 16), row(238, 13.5), 'yellow', 'black');
  strip('band_middle_line', row(243, 13), 'yellow');
  diamonds('band_diamonds_outer', row(266, 10.5), row(289, 8), 'black', 'yellow');
  strip('band_outer_line', row(296, 7), 'black');
  strip('rim_underside', row(306, 4), 'bamboo');
  strip('rim', row(310, 8), 'black');
  strip('rim_top', row(300, 13), 'bamboo', .85);
  strip('top_black_band', row(284, 16), 'black');
  strip('top_mesh_outer', row(236, 21), 'bamboo', 1, 'yellow');
  strip('top_mesh_middle', row(180, 27), 'yellow', .9, 'bamboo');
  strip('top_mesh_inner', row(114, 36), 'bamboo', .95, 'yellow');
  strip('crown_line', row(108, 40), 'black');
  strip('crown_drum', row(98, 62), 'bamboo', 1.05);
  strip('crown_shoulder', row(70, 86), 'bamboo', .95, 'yellow', 2);
  strip('crown_cone', row(32, 108), 'yellow', .95, 'bamboo', 2);
  strip('crown_peak', row(0, 124), 'black');
  if (p.display === 'underside') {
    const lean = 1.8;
    for (const m of b.group.children) (m as unknown as { geometry: { rotateX(a: number): void } }).geometry.rotateX(-lean);
    // The hat stands on its rim. Two legs meet the back of the brim.
    const c = Math.cos(lean), s = Math.sin(lean);
    const back = (x: number, z: number, y: number): Vector3Tuple => [x, y * c + z * s, -y * s + z * c];
    const floor = -310 * s + 8 * c;
    const legs = [-1, 1].map((k) => {
      const leg = rod([k * 120, floor, -215], back(k * 95, 170, 24), 7, 6);
      leg.computeBoundingBox();
      return leg.translate(0, floor - leg.boundingBox!.min.y, 0);
    });
    b.add('display_stand', combine([...legs, rod([-122, floor + 60, -199], [122, floor + 60, -199], 5, 5)]), 'stand');
  }
  b.scale(p.diameter / 620);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
