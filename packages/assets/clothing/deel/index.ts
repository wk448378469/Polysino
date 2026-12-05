/**
 * Deel (蒙古袍), the Mongolian robe, shown on a wooden display stand with an
 * optional pair of boots. (Rigged characters are out of MVP scope.)
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the front of the robe faces +Z.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  defineParams,
  lerp,
  loft,
  resolveParams,
  rod,
  seasonParam,
  type AssetMeta,
  type LoftSection,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'deel',
  version: '0.1.0',
  category: 'clothing',
  ethnicGroups: ['mongol'],
  name: { zh: '蒙古袍', en: 'Deel (Mongolian robe)' },
  nativeName: { script: 'ᠳᠡᠪᠡᠯ', latin: 'debel', cyrillic: 'дээл' },
  summary: {
    zh: '右衽长袍，立领、长袖、马蹄袖口，腰系彩色腰带；按季节有单袍、夹袍、皮袍之分。',
    en: 'Long robe that closes on the wearer’s right, with a standing collar, long sleeves and hoof-shaped cuffs, tied with a bright sash; single, lined or fur-lined by season.',
  },
  tags: ['clothing', 'robe', 'textile', 'naadam', 'festival'],
  dimensions: [1.62, 1.62, 0.62],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  season: seasonParam({
    zh: '夏季为轻薄单袍（terleg），春秋为夹袍，冬季为毛皮里子的厚皮袍，领口、袖口、下摆露出毛边。',
    en: 'Summer is a light unlined robe (terleg), spring and autumn a lined deel, winter a thick fur-lined robe with fur showing at the collar, cuffs and hem.',
  }),
  boots: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '蒙古靴', en: 'Boots' },
    describe: { zh: '在衣架前放一双靴尖上翘的蒙古靴。', en: 'A pair of Mongolian boots with upturned toes in front of the stand.' },
  },
  robeColor: {
    type: 'color',
    default: '#2f5fa8',
    label: { zh: '袍面颜色', en: 'Robe' },
    describe: { zh: '袍子面料的颜色。', en: 'Color of the robe fabric.' },
  },
  trimColor: {
    type: 'color',
    default: '#c9a227',
    label: { zh: '镶边颜色', en: 'Trim' },
    describe: { zh: '衣襟、领口、袖口和下摆的镶边与盘扣。', en: 'Piping and knot buttons along the opening, collar, cuffs and hem.' },
  },
  sashColor: {
    type: 'color',
    default: '#e07b2a',
    label: { zh: '腰带颜色', en: 'Sash' },
    describe: { zh: '缠在腰间的绸布腰带。', en: 'Silk sash wound around the waist.' },
  },
  furColor: {
    type: 'color',
    default: '#e9dfcc',
    label: { zh: '毛皮颜色', en: 'Fur' },
    describe: { zh: '冬季皮袍露出的羊皮毛边。', en: 'Sheepskin edges showing on the winter robe.' },
  },
  bootColor: {
    type: 'color',
    default: '#6e2a22',
    label: { zh: '靴子颜色', en: 'Boots' },
    describe: { zh: '皮靴的颜色。', en: 'Color of the leather boots.' },
  },
});

export type DeelParams = ParamValues<typeof params>;

export const presets = {
  blue: {},
  naadamRed: { robeColor: '#b3262c', trimColor: '#e8c45a', sashColor: '#2f6db5' },
  green: { robeColor: '#2f7a5a', trimColor: '#e0c066', sashColor: '#d94f3a' },
  plum: { robeColor: '#6a2c5c', trimColor: '#d9b64e', sashColor: '#3d8fd1' },
  herder: { robeColor: '#4b4a54', trimColor: '#8a7a5a', sashColor: '#c8632a' },
} satisfies Record<string, Partial<DeelParams>>;

/** Torso sections bottom (hem) to top (neck): [y, rx, rz]. */
const TORSO: [number, number, number][] = [
  [0.16, 0.42, 0.2],
  [0.5, 0.34, 0.17],
  [0.85, 0.25, 0.15],
  [1.0, 0.21, 0.13],
  [1.2, 0.23, 0.14],
  [1.37, 0.22, 0.12],
  [1.46, 0.07, 0.06],
];

function torsoAt(y: number, k: number) {
  for (let i = 0; i < TORSO.length - 1; i++) {
    const a = TORSO[i]!;
    const c = TORSO[i + 1]!;
    if (y >= a[0] && y <= c[0]) {
      const t = (y - a[0]) / (c[0] - a[0]);
      return { rx: lerp(a[1], c[1], t) * k, rz: lerp(a[2], c[2], t) * k };
    }
  }
  return { rx: 0.2 * k, rz: 0.12 * k };
}

/** Point on the robe surface at height y and angle a (front = -PI/2, wearer's right (-X) = PI). */
function surface(y: number, a: number, k: number, out = 0.008): Vector3Tuple {
  const { rx, rz } = torsoAt(y, k);
  return [(rx + out) * Math.cos(a), y, -(rz + out) * Math.sin(a)];
}

export function createAsset(input: Partial<DeelParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('robe', p.robeColor)
    .zone('trim', p.trimColor)
    .zone('sash', p.sashColor)
    .zone('fur', p.furColor)
    .zone('boots', p.bootColor)
    .zone('stand', '#5c4430');

  const k = { summer: 0.93, spring: 1, autumn: 1, winter: 1.1 }[p.season];
  const winter = p.season === 'winter';

  // Stand: cross feet, post, crossbar inside the sleeves, knob above the collar
  b.add('stand_foot_x', box([0.6, 0.05, 0.07], [0, 0.025, 0]), 'stand');
  b.add('stand_foot_z', box([0.07, 0.05, 0.6], [0, 0.025, 0]), 'stand');
  b.add('stand_post', rod([0, 0.05, 0], [0, 1.58, 0], 0.025, 6), 'stand');
  b.add('stand_knob', rod([0, 1.58, 0], [0, 1.62, 0], 0.035, 6), 'stand');

  // Body of the robe
  const torso: LoftSection[] = TORSO.map(([y, rx, rz]) => ({ at: [0, y, 0], rx: rx * k, ry: rz * k }));
  b.add('robe_body', loft(torso, { sides: 12 }), 'robe');

  // Sleeves held out on the crossbar, with flared hoof-shaped cuffs
  for (const side of [-1, 1] as const) {
    const s = side < 0 ? 'r' : 'l'; // wearer's right is -X
    const sleeve: LoftSection[] = [
      { at: [side * 0.17, 1.34, 0], rx: 0.1 * k, ry: 0.13 * k },
      { at: [side * 0.42, 1.31, 0], rx: 0.085 * k, ry: 0.105 * k },
      { at: [side * 0.68, 1.28, 0], rx: 0.07 * k, ry: 0.085 * k },
    ];
    b.add(`sleeve_${s}`, loft(sleeve, { sides: 8 }), 'robe');
    const cuff: LoftSection[] = [
      { at: [side * 0.67, 1.28, 0], rx: 0.074 * k, ry: 0.09 * k },
      { at: [side * 0.78, 1.27, 0.01], rx: 0.09 * k, ry: 0.11 * k },
    ];
    b.add(`cuff_${s}`, loft(cuff, { sides: 8 }), winter ? 'fur' : 'trim');
  }

  // Standing collar
  b.add(
    'collar',
    loft(
      [
        { at: [0, 1.43, 0], rx: 0.085 * k, ry: 0.075 * k },
        { at: [0, 1.53, 0], rx: 0.08 * k, ry: 0.07 * k },
      ],
      { sides: 10 },
    ),
    winter ? 'fur' : 'trim',
  );

  // Opening (enger): from the collar across the chest to under the wearer's
  // right arm, then straight down the right side to the hem.
  const edge: Vector3Tuple[] = [
    surface(1.44, -Math.PI / 2, k),
    surface(1.36, -Math.PI / 2 - 0.6, k),
    surface(1.27, -Math.PI / 2 - 1.2, k),
    surface(1.18, Math.PI - 0.35, k),
    surface(1.0, Math.PI - 0.3, k),
    surface(0.5, Math.PI - 0.3, k),
    surface(0.18, Math.PI - 0.3, k),
  ];
  const edgeR = winter ? 0.022 : 0.012;
  b.add(
    'opening_trim',
    loft(edge.map((at) => ({ at, rx: edgeR, ry: edgeR })), { sides: 4 }),
    winter ? 'fur' : 'trim',
  );
  // Knot buttons along the opening
  edge.slice(0, 5).forEach((at, i) => b.add(`button_${i}`, box([0.03, 0.03, 0.03], at), 'trim', { shade: 0.85 }));

  // Hem band
  const hem: LoftSection[] = [
    { at: [0, 0.155, 0], rx: 0.425 * k + 0.008, ry: 0.205 * k + 0.008 },
    { at: [0, 0.22, 0], rx: 0.405 * k + 0.008, ry: 0.196 * k + 0.008 },
  ];
  b.add('hem_band', loft(hem, { sides: 12, capStart: false, capEnd: false }), winter ? 'fur' : 'trim');

  // Sash wound around the waist, with hanging ends on the wearer's left
  const w0 = torsoAt(0.95, k);
  const w1 = torsoAt(1.1, k);
  b.add(
    'sash',
    loft(
      [
        { at: [0, 0.94, 0], rx: w0.rx + 0.015, ry: w0.rz + 0.015 },
        { at: [0, 1.1, 0], rx: w1.rx + 0.015, ry: w1.rz + 0.015 },
      ],
      { sides: 12, capStart: false, capEnd: false },
    ),
    'sash',
  );
  for (const [i, dz] of [-0.02, 0.04].entries()) {
    const tail = box([0.07, 0.32, 0.02], [0, -0.16, 0]);
    tail.rotateZ(0.08 * (i + 1));
    tail.translate(w0.rx + 0.02, 1.0, dz);
    b.add(`sash_tail_${i}`, tail, 'sash', { shade: 0.9 });
  }

  // Boots (gutal) with upturned toes, in front of the stand
  if (p.boots) {
    for (const side of [-1, 1] as const) {
      const x = side * 0.11;
      const z0 = 0.33;
      const boot: LoftSection[] = [
        { at: [x, 0.44, z0], rx: 0.065, ry: 0.07 },
        { at: [x, 0.12, z0], rx: 0.058, ry: 0.07 },
        { at: [x, 0.065, z0 + 0.08], rx: 0.055, ry: 0.05 },
        { at: [x, 0.06, z0 + 0.17], rx: 0.045, ry: 0.038 },
        { at: [x, 0.1, z0 + 0.24], rx: 0.02, ry: 0.018 },
      ];
      b.add(`boot_${side < 0 ? 'r' : 'l'}`, loft(boot, { sides: 8 }), 'boots');
      b.add(`boot_sole_${side < 0 ? 'r' : 'l'}`, box([0.11, 0.03, 0.26], [x, 0.015, z0 + 0.07]), 'boots', { shade: 0.45 });
    }
  }

  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
