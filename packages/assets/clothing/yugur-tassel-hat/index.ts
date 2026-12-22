import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, defineParams, lathe, quadMesh, resolveParams,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yugur-tassel-hat', version: '0.1.0', category: 'clothing', ethnicGroups: ['yugur'],
  name: { zh: '裕固族红缨帽', en: 'Yugur red-tasselled hat' },
  summary: {
    zh: '在甘肃肃南的祁连山草原，裕固族妇女出嫁时才戴上这顶红缨帽。白毡帽身收成尖顶，帽檐张开，镶着黑边，红缨从帽尖披散下来。未婚的姑娘额前系的是缀满珊瑚珠的红布带，看帽饰就能分出来。',
    en: 'On the Qilian grasslands of Sunan, Gansu, a Yugur woman first wears this hat when she marries. White felt rises to a point above a spreading brim edged in black. Red threads fall from the peak. Unmarried girls wear a band of coral beads across the forehead instead.',
  },
  tags: ['甘肃', '肃南', '祁连山', '毡帽', '红缨', '婚礼', 'Gansu', 'Sunan', 'Qilian', 'felt', 'headwear', 'wedding'],
  dimensions: [0.33, 0.226, 0.33], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: .33, min: .28, max: .38, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '帽檐直径', en: 'Brim diameter' },
    describe: { zh: '帽檐外径，整帽等比缩放。', en: 'Outside diameter of the brim. The hat scales with it.' },
  },
  fringe: {
    type: 'choice', options: ['long', 'short'], default: 'long', affects: 'geometry',
    label: { zh: '红缨', en: 'Red threads' },
    optionLabels: { long: { zh: '长缨', en: 'Long' }, short: { zh: '短缨', en: 'Short' } },
    describe: { zh: '红缨垂到帽腰，或只盖住帽尖。', en: 'Threads that reach the base of the crown, or cover only the peak.' },
  },
  braid: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '彩绦', en: 'Coloured braid' },
    describe: { zh: '帽腰的一圈彩色绦带。', en: 'A coloured braid around the base of the crown.' },
  },
  feltColor: { type: 'color', default: '#eee8d9', label: { zh: '白毡', en: 'Felt' }, describe: { zh: '帽身毡色。', en: 'Colour of the felt.' } },
  edgeColor: { type: 'color', default: '#232026', label: { zh: '黑边', en: 'Edging' }, describe: { zh: '帽檐的镶边。', en: 'Binding and line on the brim.' } },
  tasselColor: { type: 'color', default: '#c4212f', label: { zh: '缨色', en: 'Tassel' }, describe: { zh: '红缨的颜色。', en: 'Colour of the threads.' } },
});

export type TasselHatParams = ParamValues<typeof params>;
export const presets = {
  long: {}, short: { fringe: 'short' }, plain: { braid: false, feltColor: '#e4dac3' },
} satisfies Record<string, Partial<TasselHatParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  long: { zh: '长缨', en: 'Long threads' }, short: { zh: '短缨', en: 'Short threads' }, plain: { zh: '无绦带', en: 'Without braid' },
};

const N = 24;
type Row = (i: number) => Vector3Tuple;

export function createAsset(input: Partial<TasselHatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('felt', p.feltColor).zone('edge', p.edgeColor).zone('tassel', p.tasselColor)
    .zone('braid', '#2f7a86').zone('gold', '#d6a33c').zone('coral', '#d4513f');
  const row = (r: number, y: number): Row => (i) => { const a = i / N * Math.PI * 2; return [r * Math.sin(a), y, r * Math.cos(a)]; };
  let last = row(0, 176);
  const strip = (name: string, next: Row, zone: string, shade = 1, second?: string) => {
    const main: Vector3Tuple[][] = [], other: Vector3Tuple[][] = [];
    for (let i = 0; i < N; i++) (second && i % 2 ? other : main).push([last(i), last(i + 1), next(i + 1), next(i)]);
    b.add(name, quadMesh(main), zone, { shade });
    if (second) b.add(name + '_alternate', quadMesh(other), second);
    last = next;
  };
  strip('lining_peak', row(40, 132), 'felt', .6);
  strip('lining_wall', row(76, 62), 'felt', .66);
  strip('lining_base', row(82, 24), 'felt', .72);
  strip('brim_underside', row(158, 0), 'felt', .82);
  strip('brim_fold', row(165, 1), 'edge');
  strip('brim_binding', row(165, 6), 'edge');
  strip('brim_binding_top', row(155, 8), 'edge');
  strip('brim_outer', row(146, 11), 'felt');
  strip('brim_line', row(141, 13), 'edge');
  strip('brim_slope', row(108, 25), 'felt');
  strip('brim_neck', row(88, 38), 'felt', .96);
  if (p.braid) {
    strip('braid_lower', row(86.5, 43), 'gold');
    strip('braid_middle', row(85, 51), 'braid', 1, 'coral');
    strip('braid_upper', row(83, 56), 'gold');
  } else strip('crown_foot', row(83, 56), 'felt');
  strip('crown_lower', row(68, 92), 'felt');
  strip('crown_middle', row(48, 136), 'felt', .98);
  strip('crown_upper', row(25, 176), 'felt');
  strip('crown_peak', row(0, 204), 'felt');
  // Threads lie as one bell over the crown, cut in points along the hem.
  const cut = (r: number, y: number, drop: number, grow: number): Row => (i) => row(r + (i % 2 ? grow : 0), y - (i % 2 ? drop : 0))(i);
  const long = p.fringe === 'long';
  last = long ? cut(77, 80, 16, 6) : cut(49, 142, 14, 5);
  if (long) { strip('threads_lower', row(55, 130), 'tassel', .78, 'tassel'); }
  strip('threads_middle', row(31, 176), 'tassel', .84, 'tassel');
  strip('threads_upper', row(6, 211), 'tassel', .9, 'tassel');
  last = row(6, 209);
  strip('threads_reverse_upper', row(28.5, 174), 'tassel', .6);
  if (long) strip('threads_reverse_middle', row(52, 128), 'tassel', .6);
  strip('threads_reverse_hem', long ? cut(77, 80, 16, 6) : cut(49, 142, 14, 5), 'tassel', .6);
  b.add('peak_knot', lathe([[4, 208], [8, 211], [8, 215], [5, 219], [0, 221]], 10), 'coral');
  b.add('peak_bead', lathe([[0, 219], [4, 221], [3, 225], [0, 226]], 8), 'gold');
  b.scale(p.diameter / 330);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
