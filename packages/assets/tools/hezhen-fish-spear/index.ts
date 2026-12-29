/**
 * Hezhen fish spear: a barbed iron head, either with a tang that sits loosely in
 * the shaft and stays tied to it by a line, or with a socket nailed to the shaft.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The spear stands upright, tines up,
 * with the flat of the head facing +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  extrudeFront,
  lerp,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hezhen-fish-spear',
  version: '0.3.0',
  category: 'tools',
  ethnicGroups: ['hezhen'],
  name: { zh: '赫哲鱼叉', en: 'Hezhen fish spear' },
  summary: {
    zh: '赫哲人叉鱼的用具，铁叉头像个“山”字，中间一根长，两边短，都带倒须。叉大鱼的「活柄叉」，叉头只是活插在木柄上，另用绳子拴住：叉中后鱼一挣，叉头留在鱼身上，木柄脱开浮在水面，指出大鱼逃走的方向。叉小鱼用连柄叉，叉头的铁筒套在柄上，钉牢不脱落。',
    en: 'The fishing spear of the Hezhen, with a barbed iron head whose middle tine stands above the two beside it. On the kind used for big fish the head sits loosely in the shaft and is tied to it by a line: when a struck fish struggles, the head stays in it while the shaft comes free and floats, showing which way the fish has fled. Small fish are taken with a fixed head, socketed and nailed to the shaft.',
  },
  tags: ['fishing', 'spear', 'iron', 'wood', 'handheld'],
  dimensions: [0.168, 1.604, 0.056],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  type: {
    type: 'choice',
    default: 'detachable',
    options: ['detachable', 'fixed'],
    optionLabels: { detachable: { zh: '活柄叉', en: 'Detachable head' }, fixed: { zh: '连柄叉', en: 'Fixed head' } },
    affects: 'geometry',
    label: { zh: '种类', en: 'Type' },
    describe: { zh: '活柄叉用来叉大鱼，叉头能脱开，有绳相连；连柄叉用来叉小鱼，叉头底部的铁筒套住柄头，用钉固定。', en: 'The detachable head, tied on by a line, is for big fish; the fixed one, with an iron socket nailed to the shaft, for small fish.' },
  },
  released: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '叉头脱开', en: 'Head released' },
    describe: { zh: '叉中鱼后叉头脱离木柄的样子，只对活柄叉有效。', en: 'Shows the head parted from the shaft, as after a strike. Detachable type only.' },
  },
  shaftLength: {
    type: 'range',
    default: 1.3,
    min: 1.2,
    max: 4,
    step: 0.05,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '柄长', en: 'Shaft length' },
    describe: { zh: '木柄长度；地方志记为四尺，约 1.3 米；叉大鱼的可长到 4 米。', en: 'Length of the wooden shaft; a county record gives four Chinese feet, about 1.3 m. Those for the largest fish may reach 4 m.' },
  },
  headLength: {
    type: 'range',
    default: 0.3,
    min: 0.22,
    max: 0.7,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '叉头长', en: 'Head length' },
    describe: { zh: '叉刺连根部的长度。默认值是推定的，大活柄叉约 70 厘米。', en: 'Length of the tines with their root; the default is an estimate, and large detachable heads run to about 70 cm.' },
  },
  tines: {
    type: 'choice',
    default: 'three',
    options: ['two', 'three'],
    optionLabels: { two: { zh: '两齿', en: 'Two' }, three: { zh: '三齿', en: 'Three' } },
    affects: 'geometry',
    label: { zh: '叉齿', en: 'Tines' },
    describe: { zh: '叉刺数量；以三齿最常见。', en: 'Number of tines; three is usual.' },
  },
  barbs: {
    type: 'choice',
    default: 'more',
    options: ['fewer', 'more'],
    optionLabels: { fewer: { zh: '少', en: 'Fewer' }, more: { zh: '多', en: 'More' } },
    affects: 'geometry',
    label: { zh: '倒须', en: 'Barbs' },
    describe: { zh: '少：紧挨齿尖一道，照馆藏的铁叉头。多：中齿四个、边齿三个，照文字记载。', en: 'Fewer: one set just below the points, as on heads in a museum. More: four on the middle tine and three on each outer one, as written accounts allow.' },
  },
  ironColor: {
    type: 'color',
    default: '#565a5c',
    label: { zh: '铁叉头', en: 'Iron head' },
    describe: { zh: '锻铁的颜色。', en: 'Forged iron.' },
  },
  shaftColor: {
    type: 'color',
    default: '#b08a5a',
    label: { zh: '木柄', en: 'Shaft' },
    describe: { zh: '木柄的颜色。', en: 'Wood of the shaft.' },
  },
  ropeColor: {
    type: 'color',
    default: '#cbb68a',
    label: { zh: '叉绳', en: 'Line' },
    describe: { zh: '连接叉头和木柄的绳子。', en: 'The line between head and shaft.' },
  },
});

export type HezhenFishSpearParams = ParamValues<typeof params>;

export const presets = {
  detachable: {},
  released: { released: true },
  fixed: { type: 'fixed', headLength: 0.24, shaftLength: 1.8, barbs: 'fewer' },
  large: { shaftLength: 4, headLength: 0.7 },
} satisfies Record<string, Partial<HezhenFishSpearParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  detachable: { zh: '活柄叉', en: 'Detachable' },
  released: { zh: '叉头脱开', en: 'Head released' },
  fixed: { zh: '连柄叉', en: 'Fixed head' },
  large: { zh: '大活柄叉', en: 'Large detachable' },
};

export function createAsset(input: Partial<HezhenFishSpearParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('iron', p.ironColor).zone('shaft', p.shaftColor).zone('rope', p.ropeColor);
  const loose = p.type === 'detachable';
  const apart = loose && p.released;

  const S = p.shaftLength;
  const H = p.headLength;
  // About 3 cm thick at the usual length, 4 cm on a four-metre shaft.
  const r = 0.016 + Math.max(0, S - 1.3) * 0.0015;
  // The fixed head has a conical socket; the shaft is pared down to fill it.
  const socket = 0.3 * p.headLength;
  const top = loose ? [[S - 0.1, 0.95], [S, 0.8]] : [[S - socket, 0.98], [S, 0.4]];
  b.add(
    'shaft',
    loft([[0, 0.8], [0.02, 1], [S * 0.5, 1], ...top].map(([y, k]) => ({ at: [0, y!, 0], rx: r * k!, ry: r * k! })), { sides: 7 }),
    'shaft',
  );
  if (loose) b.add('shaft_binding', combine([0, 1, 2].map((i) => rod([0, S - 0.085 + i * 0.022, 0], [0, S - 0.071 + i * 0.022, 0], r * 1.18, 7))), 'rope', { shade: 0.8 });

  // Head: local y = 0 at the shoulder that rests on the shaft end.
  const y0 = S + (apart ? 0.16 : 0.004);
  const tilt = apart ? 0.22 : 0;
  const place = (g: BufferGeometry) => {
    g.rotateZ(-tilt);
    g.translate(apart ? 0.07 : 0, y0, 0);
    return g;
  };
  if (loose) b.add('tang', place(rod([0, apart ? -0.09 : -0.005, 0], [0, 0.03, 0], apart ? 0.004 : 0.011, 5, 0.011)), 'iron', { shade: 0.85 });
  else {
    b.add('socket', loft([[-socket, 1.22 * r], [-socket * 0.5, 0.95 * r + 0.002], [0.01, 0.011], [0.028, 0.009]].map(([y, k]) => ({ at: [0, y0 + y!, 0], rx: k!, ry: k! })), { sides: 8 }), 'iron', { shade: 0.85 });
    b.add('socket_nail', rod([-1.3 * r, y0 - socket * 0.78, 0], [1.3 * r, y0 - socket * 0.78, 0], 0.0028, 5), 'iron', { shade: 0.65 });
  }
  const xs = p.tines === 'three' ? [-1, 0, 1] : [-1, 1];
  const spread = H * 0.25;
  const iron: BufferGeometry[] = [];
  const barbs: BufferGeometry[] = [];
  for (const s of xs) {
    // The head is shaped like the character 山: long in the middle.
    const tip = s === 0 || xs.length === 2 ? H : H * 0.76;
    const thick = 0.0065 * Math.sqrt(H / 0.3), point = H * 0.13;
    const pts: Vector3Tuple[] = s === 0
      ? [[0, 0.02, 0], [0, H * 0.1, 0], [0, H * 0.25, 0], [0, H * 0.5, 0], [0, tip - point, 0], [0, tip, 0]]
      : [[0, 0.02, 0], [s * spread * 0.5, 0.012 + H * 0.03, 0], [s * spread * 0.84, 0.012 + H * 0.085, 0], [s * spread, 0.012 + H * 0.19, 0], [s * spread * 1.04, tip - point, 0], [s * spread * 1.04, tip, 0]];
    iron.push(place(loft(pts.map((at, i) => ({ at, rx: i === pts.length - 1 ? 0.0008 : i === pts.length - 2 ? thick * 1.2 : thick, ry: i === pts.length - 1 ? 0.0008 : thick })), { sides: 5, side: [0, 0, 1] })));
    // Few barbs follow the museum heads: one set below the point, facing out on
    // the outer tines of three. Many follow the written accounts, which turn them inward.
    const few = p.barbs === 'fewer';
    const each = few ? 1 : s === 0 ? 2 : 3;
    for (const d of s === 0 || (few && xs.length === 2) ? [-1, 1] : [few ? s : -s]) for (let i = 0; i < each; i++) {
      const x = s * spread * 1.04, y = tip - H * ((few ? 0.115 : 0.075) + 0.135 * i);
      const pts2: [number, number][] = [[x, y], [x + d * H * 0.066, y - H * 0.13], [x + d * H * 0.03, y - H * 0.105], [x, y - H * 0.105]];
      barbs.push(place(extrudeFront(d > 0 ? [...pts2].reverse() : pts2, thick * 0.95)));
    }
  }
  b.add('tines', combine(iron), 'iron');
  b.add('barbs', combine(barbs), 'iron', { shade: 1.12 });

  if (loose) {
    // The line: from the head's root, hanging slack, to the shaft.
    const from: Vector3Tuple = apart ? [0.075, y0 + 0.01, 0] : [0.008, y0 + 0.012, 0.006];
    const toY = S * 0.62;
    const pts: Vector3Tuple[] = Array.from({ length: 9 }, (_, i) => {
      const k = i / 8;
      const sag = Math.sin(k * Math.PI);
      return [lerp(from[0], r, k) + sag * (apart ? 0.1 : 0.035), lerp(from[1], toY, k) - sag * 0.05, lerp(from[2], 0, k) + sag * 0.03];
    });
    b.add('line', loft(pts.map((at) => ({ at, rx: 0.004, ry: 0.004 })), { sides: 4, side: [0, 0, 1] }), 'rope');
    // Spare line wound round the shaft.
    b.add('line_coil', combine(Array.from({ length: 5 }, (_, i) => rod([0, toY - 0.06 + i * 0.013, 0], [0, toY - 0.05 + i * 0.013, 0], r * 1.35, 7))), 'rope');
  }

  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
