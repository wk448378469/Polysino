import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, defineParams, lathe, loft, quadMesh, resolveParams,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'she-bamboo-hat', version: '0.1.0', category: 'clothing', ethnicGroups: ['she'],
  name: { zh: '畲族花斗笠', en: 'She woven bamboo hat' },
  summary: {
    zh: '在福建霞浦，畲族手艺人把竹子劈成细篾，配色编出一顶轻巧的花斗笠。上海博物馆收藏的这顶，单是上层就用了两百多条篾。远看，深色折纹围住尖顶。近看，笠沿也有一圈疏密相间的包边。模型把细篾归并成色块，绸带垂下，露出带端的彩珠和穗子。',
    en: 'She craftspeople in Xiapu, Fujian, split bamboo into fine strips to weave these light hats. The Shanghai Museum example has over two hundred strips in the upper layer alone. Dark chevrons encircle the peak and a patterned binding protects the brim. The model groups strips into facets and shows the silk ties hanging freely.',
  },
  tags: ['福建', '霞浦', '竹编', '竹笠', '竹篾', '绸带', 'Fujian', 'Xiapu', 'bamboo', 'weaving', 'tassels'],
  dimensions: [0.4, 0.29, 0.4], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: .4, min: .32, max: .48, step: .005, unit: 'm', affects: 'geometry',
    label: { zh: '笠沿外径', en: 'Brim diameter' },
    describe: { zh: '按笠沿的外径等比缩放整顶斗笠。', en: 'Scale the entire hat by the outside diameter of the brim.' },
  },
  trim: {
    type: 'choice', options: ['tassels', 'ties', 'none'], default: 'tassels', affects: 'geometry',
    label: { zh: '带饰', en: 'Trimming' },
    optionLabels: {
      tassels: { zh: '彩珠垂穗', en: 'Beaded tassels' }, ties: { zh: '绸带', en: 'Silk ties' },
      none: { zh: '无带', en: 'No ties' },
    },
    describe: { zh: '依次移去珠穗和绸带，观察笠内的竹圈。', en: 'Remove the tassels or both ties to study the inner hoop.' },
  },
  bambooColor: {
    type: 'color', default: '#d89c54', label: { zh: '竹篾', en: 'Bamboo' },
    describe: { zh: '笠顶、笠面和沿口的竹篾本色。', en: 'Natural strips in the crown, brim and binding.' },
  },
  patternColor: {
    type: 'color', default: '#242435', label: { zh: '折纹', en: 'Chevrons' },
    describe: { zh: '笠顶下方的深色折纹。', en: 'The folded band of colour beneath the peak.' },
  },
  silkColor: {
    type: 'color', default: '#c63350', label: { zh: '绸带', en: 'Silk' },
    describe: { zh: '两侧的绸带和穗头缠线。', en: 'Silk ties and thread at the tassel heads.' },
  },
});

export type HatParams = ParamValues<typeof params>;
export const presets = {
  tassels: {}, ties: { trim: 'ties' }, bamboo: { trim: 'none' },
} satisfies Record<string, Partial<HatParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  tassels: { zh: '珠穗花笠', en: 'Beaded hat' }, ties: { zh: '只留绸带', en: 'Silk ties' },
  bamboo: { zh: '看竹编', en: 'Bamboo only' },
};

const sides = 24;

// Trace one continuous section in millimetres from under the tip, around
// the head opening and rolled rim, then back up the patterned exterior.
function weave(b: AssetBuilder) {
  const circle = (radius: number, height: number, shift = 0) => (i: number): Vector3Tuple => {
    const a = (i + shift) * 2 * Math.PI / sides;
    return [radius * Math.sin(a), height, radius * Math.cos(a)];
  };
  let row = circle(0, 119);
  function strip(name: string, next: typeof row, zone: string, shade = 1, alternate?: string) {
    const main: Vector3Tuple[][] = [], contrast: Vector3Tuple[][] = [];
    for (let i = 0; i < sides; i++) {
      const face = [row(i), row(i + 1), next(i + 1), next(i)];
      (alternate && i % 2 ? contrast : main).push(face);
    }
    b.add(name, quadMesh(main), zone, { shade });
    if (alternate) b.add(name + '_crossing', quadMesh(contrast), alternate);
    row = next;
  }
  strip('inside_peak', circle(20, 82), 'bamboo', .58);
  strip('inside_crown', circle(51, 46), 'bamboo', .65);
  strip('inside_base', circle(72.5, 14), 'bamboo', .72);
  strip('head_hoop', circle(72.5, 0), 'reed');
  strip('hoop_edge', circle(79, 0), 'bamboo');
  strip('hoop_outer', circle(79, 6), 'binding');
  strip('brim_underside', circle(163, 4), 'bamboo', .76);
  strip('rim_underside', circle(195, 6), 'reed');
  strip('rim_fold', circle(200, 8), 'bamboo');
  strip('rim_binding', circle(200, 14, .35), 'binding', 1, 'bamboo');
  strip('rim_roll', circle(196, 16), 'bamboo');
  strip('outer_stripe', circle(189, 13), 'binding');
  strip('outer_braid', circle(183, 12, .45), 'bamboo', 1, 'reed');
  strip('outer_piping', circle(181, 12), 'pattern');
  strip('rim_stripe', circle(173, 11), 'binding');
  strip('inner_braid', circle(168, 11), 'bamboo');
  strip('inner_piping', circle(165, 11), 'pattern');
  for (let i = 0; i < 6; i++) {
    strip('brim_weave_' + i, circle(153 - i * 15, 9 + Math.abs(i - 2), i % 2 ? 0 : .55),
      'bamboo', i % 2 ? .91 : .59, 'reed');
  }
  strip('crown_foot', circle(72, 21, .5), 'binding', 1, 'bamboo');
  // Six repeats. Both edges follow the taper of the same cone.
  const zigzag = (base: number) => (i: number) => {
    const y = base + Math.abs(i % 4 - 2) * 14;
    return circle(86.5 - .68 * y, y)(i);
  };
  strip('crown_lattice', zigzag(26), 'reed', 1, 'bamboo');
  strip('lower_chevron', zigzag(31), 'pattern');
  strip('chevron_outline', zigzag(33.5), 'bamboo');
  strip('crown_chevron', zigzag(56), 'pattern');
  strip('crown_slope', circle(24, 89), 'bamboo', .9);
  strip('peak', circle(9, 110), 'bamboo');
  strip('tip_collar', circle(8, 112), 'reed');
  strip('tip', circle(3, 134), 'bamboo', .87);
  strip('tip_binding', circle(4, 137), 'reed');
  strip('tip_cap', circle(0, 137), 'bamboo');
}

function tie(b: AssetBuilder, side: number, beaded: boolean) {
  const prefix = side < 0 ? 'left_' : 'right_';
  const x = side * 85, z = side * 13, y = side < 0 ? -97 : -109;
  b.add(prefix + 'silk_tie', loft([
    { at: [side * 75.6, 5, 0], rx: 2.5, ry: .8 },
    { at: [side * 75.6, -3, 0], rx: 2.5, ry: .8 },
    { at: [side * 76, -12, 0], rx: 9, ry: .8 },
    { at: [side * 84, -33, z * .25], rx: 10, ry: .8 },
    { at: [side * 80, -56, z * .9], rx: 10, ry: .8 },
    { at: [x, y + 14, z], rx: 8, ry: .8 },
    { at: [x, beaded ? y - 1 : y, z], rx: beaded ? 2.6 : 8, ry: .8 },
  ], { rect: true, side: [.75, 0, -side * .66] }), 'silk');
  if (!beaded) return;
  // Each change of colour shares a ring with the next piece down.
  b.add(prefix + 'bead', lathe([[3, -8], [6, -4], [3, 0], [0, 0]], 7).translate(x, y, z), 'jade');
  b.add(prefix + 'spacer', lathe([[3, -14], [5, -11], [3, -8]], 7).translate(x, y, z), 'bamboo');
  b.add(prefix + 'tassel_knot', lathe([[7, -22], [6, -17], [3, -14]], 7).translate(x, y, z), 'silk');
  b.add(prefix + 'tassel', lathe([[0, -43], [10, -44], [8, -29], [7, -22]], 7).translate(x, y, z), 'jade', { shade: .78 });
}

export function createAsset(input: Partial<HatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('bamboo', p.bambooColor).zone('pattern', p.patternColor)
    .zone('reed', '#a5622d').zone('binding', '#823428').zone('silk', p.silkColor).zone('jade', '#408880');
  weave(b);
  if (p.trim !== 'none') for (const side of [-1, 1]) tie(b, side, p.trim === 'tassels');
  b.scale(p.diameter / 400);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
