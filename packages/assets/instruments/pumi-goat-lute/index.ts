import type { Vector3Tuple } from 'three';
import {
  addLute, AssetBuilder, box, combine, defineParams, extrudeShape, loft, luteStrap, resolveParams, shapeFrom,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'pumi-goat-lute', version: '0.1.0', category: 'instruments', ethnicGroups: ['pumi'],
  name: { zh: '普米族羊头四弦琴', en: 'Pumi goat-head lute' },
  summary: {
    zh: '兰坪的普米族跳“搓蹉”时，领舞的人边弹边跳，手里就是这把长长的四弦琴。普米语叫“比柏”。琴箱蒙羊皮，琴头早先是平的，如今多雕成羊头。十二种舞步各有一支曲调。',
    en: 'When the Pumi of Lanping dance in a circle, the leader plays this long four-string lute without missing a step. Sheepskin covers the box. Heads were once flat and are now mostly carved as a goat or sheep. Each of the twelve dance steps has its own tune.',
  },
  tags: ['云南', '兰坪', '怒江', '比柏', '搓蹉', '羊皮', '十二调', 'Yunnan', 'Lanping', 'Nujiang', 'lute', 'string', 'dance', 'goat'],
  dimensions: [0.3, 1.308, 0.157], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', options: ['hexagon', 'round'], default: 'hexagon', affects: 'geometry',
    label: { zh: '琴箱', en: 'Body' },
    optionLabels: { hexagon: { zh: '六角形', en: 'Hexagonal' }, round: { zh: '圆形', en: 'Round' } },
    describe: { zh: '有六角形和圆形两种。', en: 'Both six-sided and round boxes are made.' },
  },
  head: {
    type: 'choice', options: ['goat', 'flat'], default: 'goat', affects: 'geometry',
    label: { zh: '琴头', en: 'Head' },
    optionLabels: { goat: { zh: '羊头', en: 'Goat' }, flat: { zh: '平头', en: 'Flat' } },
    describe: { zh: '旧式平头，或今天常见的羊头。', en: 'The older flat head, or the carved goat common today.' },
  },
  length: {
    type: 'range', default: 1.3, min: 1.0, max: 1.3, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '全长', en: 'Length' },
    describe: { zh: '传统长度约 1.3 米。', en: 'About 1.3 m by tradition.' },
  },
  strap: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '背带', en: 'Strap' }, describe: { zh: '边弹边跳时用的背带。', en: 'Worn so the player can dance.' } },
  woodColor: { type: 'color', default: '#a8622f', label: { zh: '木色', en: 'Wood' }, describe: { zh: '琴身、琴杆和琴头。', en: 'Body, neck and head.' } },
  skinColor: { type: 'color', default: '#e6d9b8', label: { zh: '皮面', en: 'Skin' }, describe: { zh: '羊皮或羊肚蒙面。', en: 'Sheepskin or stomach lining.' } },
  strapColor: { type: 'color', default: '#c23b4e', label: { zh: '背带色', en: 'Strap colour' }, describe: { zh: '背带的颜色。', en: 'Colour of the strap.' } },
});

export type PumiGoatLuteParams = ParamValues<typeof params>;
export const presets = {
  goat: {},
  round: { body: 'round', woodColor: '#7d3f22' },
  flat: { head: 'flat', strap: false, woodColor: '#8f6a43' },
} satisfies Record<string, Partial<PumiGoatLuteParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  goat: { zh: '羊头琴', en: 'Goat head' },
  round: { zh: '圆箱羊头', en: 'Round box' },
  flat: { zh: '旧式平头', en: 'Older flat head' },
};

export function createAsset(input: Partial<PumiGoatLuteParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('skin', p.skinColor).zone('strap', p.strapColor)
    .zone('trim', '#3a2519').zone('string', '#d6d4cc').zone('horn', '#4b3a2c').zone('eye', '#17110d');
  const goat = p.head === 'goat', L = p.length, n = p.body === 'round' ? 18 : 6, R = p.body === 'round' ? .1 : .112;
  const low = p.body === 'round' ? R : R * Math.cos(Math.PI / 6);
  const at = (k: number): Point2[] => Array.from({ length: n }, (_, i) => {
    const a = (i + (n === 6 ? 0 : .5)) / n * Math.PI * 2; return [Math.cos(a) * R * k, low + Math.sin(a) * R * k];
  });
  const nut = L - (goat ? .27 : .2), top = low * 2, end = goat ? .165 : .2;
  addLute(b, {
    outline: at(1), depth: .075, shoulder: top, nut, neck: [.019, .015], neckDepth: .03,
    head: [[-.015, 0], [.015, 0], [.0175, .12], [goat ? .014 : .024, end], [goat ? -.014 : -.024, end], [-.0175, .12]], headDepth: .034, slot: [.008, .12],
    bridge: low * .62, tail: low * .2, pegLength: .062,
    zones: { wood: 'wood', face: 'skin', peg: 'wood', string: 'string', trim: 'trim' },
  });
  // The wet skin is turned over the edge and held by a band.
  b.add('skin_edge', extrudeShape(shapeFrom(at(1.025), [at(.995)]), .016).translate(0, 0, -.0078), 'skin', { shade: .86 });
  b.add('skin_band', extrudeShape(shapeFrom(at(1.045), [at(.995)]), .006).translate(0, 0, -.0185), 'strap', { shade: .8 });
  if (goat) {
    const y = nut + end, z = -.011;
    b.add('goat_neck', loft([{ at: [0, y - .012, z], rx: .0135, ry: .0165 }, { at: [0, y + .024, z + .002], rx: .013, ry: .016 }, { at: [0, y + .052, z + .008], rx: .0135, ry: .017 }], { rect: true }), 'wood');
    b.add('goat_head', loft([
      { at: [0, y + .062, z - .012], rx: .0135, ry: .012 }, { at: [0, y + .063, z + .014], rx: .017, ry: .0165 },
      { at: [0, y + .056, z + .04], rx: .0125, ry: .0125 }, { at: [0, y + .05, z + .06], rx: .0095, ry: .009 },
    ], { sides: 8 }), 'wood', { shade: 1.05 });
    b.add('goat_beard', loft([{ at: [0, y + .044, z + .046], rx: .005, ry: .005 }, { at: [0, y + .018, z + .044], rx: .0012, ry: .0015 }], { sides: 5 }), 'wood', { shade: .8 });
    b.add('goat_horns', combine([-1, 1].map(k => loft([[.008, .072, .012, .0062], [.017, .095, .003, .0054], [.027, .105, -.018, .0042], [.034, .096, -.036, .0028], [.038, .078, -.04, .001]]
      .map(([x, h, d, r]) => ({ at: [k * x!, y + h!, z + d!] as Vector3Tuple, rx: r!, ry: r! })), { sides: 6 }))), 'horn');
    b.add('goat_ears', combine([-1, 1].map(k => loft([{ at: [k * .013, y + .066, z + .004], rx: .0045, ry: .003 }, { at: [k * .028, y + .062, z], rx: .006, ry: .002 }, { at: [k * .043, y + .054, z - .002], rx: .0012, ry: .001 }], { sides: 5, side: [0, 1, 0] }))), 'wood', { shade: .86 });
    b.add('goat_eyes', combine([-1, 1].map(k => box([.003, .005, .006], [k * .0158, y + .067, z + .024]))), 'eye');
  }
  if (p.strap) b.add('strap', luteStrap(nut + .06, .018, .075, .17), 'strap');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
