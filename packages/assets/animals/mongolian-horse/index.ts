/**
 * Mongolian horse (蒙古马) with an optional Mongolian saddle (emeel).
 * Cultural notes and sources: ./culture.md
 *
 * Pure-code organic form: lofted elliptical sections for body, neck, head,
 * legs and tail. Meters, Y up, origin at bottom-center, the horse faces +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  defineParams,
  jitter,
  lathe,
  loft,
  resolveParams,
  ring,
  rod,
  seasonParam,
  type AssetMeta,
  type LoftSection,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'mongolian-horse',
  version: '0.1.0',
  category: 'animals',
  ethnicGroups: ['mongol'],
  name: { zh: '蒙古马', en: 'Mongolian horse' },
  nativeName: { script: 'ᠮᠣᠷᠢ', latin: 'mori', cyrillic: 'морь' },
  summary: {
    zh: '体型矮壮、耐寒耐劳的草原马，头大颈粗、四肢短健、鬃尾浓长；可配蒙古鞍。',
    en: 'Stocky, hardy steppe horse with a large head, thick neck, short strong legs and a long mane and tail; optional Mongolian saddle.',
  },
  tags: ['animal', 'horse', 'livestock', 'saddle', 'steppe', 'naadam'],
  dimensions: [0.62, 1.9, 2.1],
  triangleBudget: 3000,
  etiquette: {
    zh: '马在蒙古文化中地位很高；不要设计成被虐待或滑稽受伤的形象。',
    en: 'Horses hold a place of honor in Mongolian culture; avoid depicting them abused or as comic casualties.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  height: {
    type: 'range',
    default: 1.3,
    min: 1.2,
    max: 1.45,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '肩高', en: 'Height at withers' },
    describe: {
      zh: '鬐甲（肩隆）处高度，蒙古马多在 1.2–1.4 米。',
      en: 'Height at the withers; Mongolian horses are mostly 1.2–1.4 m.',
    },
  },
  season: seasonParam({
    zh: '冬季长出厚而蓬松的冬毛，鬃尾更长；夏季毛短贴身。',
    en: 'Winter grows a thick shaggy coat and longer mane and tail; summer coat is short and sleek.',
  }),
  saddle: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '鞍具', en: 'Saddle and tack' },
    describe: {
      zh: '蒙古木鞍（前后鞍桥高）、鞍垫、短马镫和缰绳。',
      en: 'Mongolian wooden saddle with high front and rear arches, saddle cloth, short stirrups and reins.',
    },
  },
  ornaments: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '银饰', en: 'Silver ornaments' },
    describe: { zh: '鞍桥上的银饰片和泡钉。', en: 'Silver plates and studs on the saddle arches.' },
  },
  coatColor: {
    type: 'color',
    default: '#9c5a2e',
    label: { zh: '毛色', en: 'Coat' },
    describe: { zh: '身体毛色。蒙古语对马的毛色有非常细致的分类。', en: 'Body coat color. Mongolian has a very rich vocabulary of coat colors.' },
  },
  maneColor: {
    type: 'color',
    default: '#5e3218',
    label: { zh: '鬃尾颜色', en: 'Mane and tail' },
    describe: { zh: '鬃毛和尾巴的颜色。', en: 'Color of the mane and tail.' },
  },
  saddleColor: {
    type: 'color',
    default: '#9b2d24',
    label: { zh: '鞍子颜色', en: 'Saddle' },
    describe: { zh: '木鞍的漆色，常见红色。', en: 'Lacquer of the wooden saddle, often red.' },
  },
  clothColor: {
    type: 'color',
    default: '#2f5fa8',
    label: { zh: '鞍垫颜色', en: 'Saddle cloth' },
    describe: { zh: '鞍下毡垫/布垫的颜色。', en: 'Color of the felt or cloth under the saddle.' },
  },
  silverColor: {
    type: 'color',
    default: '#c9ccd2',
    label: { zh: '银饰颜色', en: 'Silver' },
    describe: { zh: '银饰和马镫的颜色。', en: 'Color of the silverwork and stirrups.' },
  },
});

export type MongolianHorseParams = ParamValues<typeof params>;

/** Presets use common Mongolian coat-color names. */
export const presets = {
  zeerd: {},
  kheer: { coatColor: '#6e3b1f', maneColor: '#1d1714' },
  khaliun: { coatColor: '#c8a46b', maneColor: '#2a2119' },
  khar: { coatColor: '#2a2320', maneColor: '#151110', saddleColor: '#6b1f1a' },
  tsagaan: { coatColor: '#e6e1d6', maneColor: '#d4cec2', clothColor: '#b3262c' },
  saaral: { coatColor: '#9a9790', maneColor: '#5e5a55' },
} satisfies Record<string, Partial<MongolianHorseParams>>;

type Sec = [x: number, y: number, z: number, rx: number, ry: number];
const secs = (list: Sec[], k = 1): LoftSection[] =>
  list.map(([x, y, z, rx, ry]) => ({ at: [x, y, z], rx: rx * k, ry: ry * k }));

// Laid out for a 1.30 m horse; the whole model is scaled by height / 1.3.
// Deep barrel, short legs: belly at ~0.64 m for a 1.30 m horse.
const BODY: Sec[] = [
  [0, 1.01, -0.75, 0.1, 0.15],
  [0, 1.01, -0.63, 0.22, 0.28],
  [0, 0.99, -0.38, 0.245, 0.32],
  [0, 0.96, 0, 0.255, 0.335],
  [0, 0.97, 0.3, 0.245, 0.33],
  [0, 1.0, 0.5, 0.205, 0.3],
  [0, 0.98, 0.64, 0.115, 0.18],
];
const NECK: Sec[] = [
  [0, 1.1, 0.42, 0.16, 0.25],
  [0, 1.3, 0.62, 0.12, 0.19],
  [0, 1.47, 0.77, 0.095, 0.15],
  [0, 1.58, 0.85, 0.08, 0.12],
];
const HEAD: Sec[] = [
  [0, 1.64, 0.83, 0.075, 0.1],
  [0, 1.57, 0.94, 0.085, 0.13],
  [0, 1.43, 1.07, 0.072, 0.1],
  [0, 1.32, 1.16, 0.066, 0.088],
];
const MUZZLE: Sec[] = [
  [0, 1.33, 1.15, 0.066, 0.088],
  [0, 1.25, 1.23, 0.06, 0.075],
  [0, 1.22, 1.27, 0.035, 0.045],
];

/** Body center height and radii at z (linear between BODY sections). */
function bodyAt(z: number, k: number) {
  for (let i = 0; i < BODY.length - 1; i++) {
    const a = BODY[i]!;
    const c = BODY[i + 1]!;
    if (z >= a[2] && z <= c[2]) {
      const t = (z - a[2]) / (c[2] - a[2]);
      const mix = (j: 1 | 3 | 4) => a[j] + (c[j] - a[j]) * t;
      return { y: mix(1), rx: mix(3) * k, ry: mix(4) * k };
    }
  }
  return { y: 1, rx: 0.2 * k, ry: 0.28 * k };
}

/** A band of rectangular sections following the body cross-section at z. */
function overBack(z: number, k: number, offset: number, fromDeg: number, toDeg: number, halfLen: number, thick: number) {
  const { y, rx, ry } = bodyAt(z, k);
  const n = 7;
  const sections: LoftSection[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((fromDeg + ((toDeg - fromDeg) * i) / n) * Math.PI) / 180;
    sections.push({ at: [(rx + offset) * Math.sin(a), y + (ry + offset) * Math.cos(a), z], rx: halfLen, ry: thick });
  }
  return loft(sections, { rect: true, side: [0, 0, 1] });
}

export function createAsset(input: Partial<MongolianHorseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('coat', p.coatColor)
    .zone('mane', p.maneColor)
    .zone('saddle', p.saddleColor)
    .zone('cloth', p.clothColor)
    .zone('silver', p.silverColor)
    .zone('leather', '#4a3122')
    .zone('hoof', '#2b2622')
    .zone('eye', '#161210');

  const coat = { summer: 1, spring: 1.03, autumn: 1.04, winter: 1.09 }[p.season];
  const shaggy = { summer: 0, spring: 0.008, autumn: 0.01, winter: 0.024 }[p.season];
  const fur = (g: BufferGeometry, seed: number) => (shaggy ? jitter(g, shaggy, seed) : g);

  b.add('body', fur(loft(secs(BODY, coat), { sides: 10 }), 11), 'coat');
  b.add('neck', fur(loft(secs(NECK, coat), { sides: 10 }), 12), 'coat');
  b.add('head', loft(secs(HEAD), { sides: 8 }), 'coat');
  b.add('muzzle', loft(secs(MUZZLE), { sides: 8 }), 'coat', { shade: 0.72 });
  for (const side of [-1, 1] as const) {
    const s = side < 0 ? 'l' : 'r';
    b.add(`ear_${s}`, rod([side * 0.045, 1.7, 0.82], [side * 0.06, 1.83, 0.85], 0.028, 4, 0.006), 'coat', { shade: 0.9 });
    b.add(`eye_${s}`, box([0.012, 0.026, 0.032], [side * 0.083, 1.56, 0.96]), 'eye');
  }

  // Mane along the crest, forelock, tail
  const maneH = p.season === 'winter' ? 0.11 : 0.08;
  b.add(
    'mane',
    fur(
      loft(
        secs([
          [0, 1.7, 0.8, 0.02, maneH * 0.6],
          [0, 1.58, 0.72, 0.03, maneH],
          [0, 1.44, 0.6, 0.035, maneH],
          [0, 1.33, 0.46, 0.035, maneH * 0.9],
          [0, 1.3, 0.36, 0.02, maneH * 0.4],
        ]),
        { sides: 5 },
      ),
      21,
    ),
    'mane',
  );
  b.add('forelock', rod([0, 1.73, 0.84], [0, 1.6, 0.93], 0.03, 4, 0.012), 'mane');
  const tailEnd = p.season === 'winter' ? 0.2 : 0.32;
  b.add(
    'tail',
    fur(
      loft(
        secs([
          [0, 1.17, -0.74, 0.045, 0.045],
          [0, 1.05, -0.84, 0.07, 0.07],
          [0, 0.75, -0.9, 0.085, 0.085],
          [0, 0.48, -0.88, 0.08, 0.07],
          [0, tailEnd, -0.85, 0.035, 0.03],
        ]),
        { sides: 6 },
      ),
      31,
    ),
    'mane',
  );

  // Legs: tapered lofts with knee/hock, plus hooves
  const legs: [name: string, x: number, z: number, hind: boolean][] = [
    ['front_l', -0.13, 0.42, false],
    ['front_r', 0.13, 0.42, false],
    ['hind_l', -0.13, -0.48, true],
    ['hind_r', 0.13, -0.48, true],
  ];
  for (const [name, x, z, hind] of legs) {
    const path: Sec[] = hind
      ? [
          [x, 0.95, z, 0.11, 0.12],
          [x, 0.68, z - 0.05, 0.075, 0.08],
          [x, 0.5, z - 0.1, 0.048, 0.055],
          [x, 0.42, z - 0.1, 0.042, 0.045],
          [x, 0.16, z - 0.06, 0.034, 0.036],
          [x, 0.1, z - 0.045, 0.04, 0.042],
        ]
      : [
          [x, 0.9, z, 0.085, 0.095],
          [x, 0.62, z + 0.01, 0.062, 0.068],
          [x, 0.44, z, 0.046, 0.05],
          [x, 0.4, z, 0.048, 0.05],
          [x, 0.16, z, 0.034, 0.036],
          [x, 0.1, z + 0.015, 0.04, 0.042],
        ];
    const thick = path.map(([px, py, pz, rx, ry]) => [px, py, pz, rx * 1.15, ry * 1.15] as Sec);
    b.add(`leg_${name}`, fur(loft(secs(thick), { sides: 6 }), 40 + name.length), 'coat');
    const hz = hind ? z - 0.04 : z + 0.02;
    const hoof = lathe([[0.001, 0], [0.055, 0], [0.045, 0.1], [0.001, 0.1]], 6);
    hoof.translate(x, 0, hz);
    b.add(`hoof_${name}`, hoof, 'hoof');
  }

  if (p.saddle) {
    const zc = 0.17;
    const top = bodyAt(zc, coat);
    const backTop = top.y + top.ry;
    b.add('saddle_cloth', overBack(zc, coat, 0.012, -68, 68, 0.3, 0.012), 'cloth');
    b.add('saddle_flap_l', overBack(zc, coat, 0.03, -70, -38, 0.2, 0.01), 'leather');
    b.add('saddle_flap_r', overBack(zc, coat, 0.03, 38, 70, 0.2, 0.01), 'leather');
    b.add('saddle_seat', overBack(zc, coat, 0.05, -38, 38, 0.17, 0.025), 'saddle');
    // High front and rear arches (Mongolian saddles sit the rider high)
    b.add('saddle_pommel', box([0.15, 0.15, 0.05], [0, backTop + 0.1, zc + 0.18]), 'saddle');
    b.add('saddle_cantle', box([0.2, 0.12, 0.05], [0, backTop + 0.08, zc - 0.18]), 'saddle');
    if (p.ornaments) {
      b.add('silver_pommel', box([0.09, 0.09, 0.01], [0, backTop + 0.11, zc + 0.21]), 'silver');
      b.add('silver_cantle', box([0.11, 0.07, 0.01], [0, backTop + 0.08, zc - 0.21]), 'silver');
      for (const side of [-1, 1] as const) {
        for (const [i, dz] of [-0.1, 0.1].entries()) {
          b.add(
            `silver_stud_${side < 0 ? 'l' : 'r'}${i}`,
            box([0.012, 0.035, 0.035], [side * (top.rx * Math.sin(0.66) + 0.06), top.y + (top.ry + 0.06) * Math.cos(0.66), zc + dz]),
            'silver',
          );
        }
      }
    }
    // Girth, stirrup leathers and short stirrups
    const girth = ring(1, 1.06, -0.03, 0.03, 10);
    girth.rotateX(Math.PI / 2);
    girth.scale(top.rx + 0.006, top.ry + 0.006, 1);
    girth.translate(0, top.y, zc + 0.08);
    b.add('girth', girth, 'leather');
    for (const side of [-1, 1] as const) {
      const s = side < 0 ? 'l' : 'r';
      const sx = side * (top.rx + 0.03);
      b.add(`stirrup_leather_${s}`, rod([side * 0.19, backTop - 0.05, zc], [sx, 0.8, zc + 0.02], 0.012, 3), 'leather');
      const stirrup = ring(0.045, 0.06, -0.025, 0.025, 8);
      stirrup.rotateZ(Math.PI / 2);
      stirrup.translate(sx, 0.75, zc + 0.02);
      b.add(`stirrup_${s}`, stirrup, 'silver');
    }
    // Bridle: noseband, crownpiece, reins to the pommel
    b.add(
      'noseband',
      loft(secs([[0, 1.34, 1.14, 0.074, 0.096], [0, 1.31, 1.17, 0.072, 0.093]]), { sides: 8, capStart: false, capEnd: false }),
      'leather',
    );
    b.add(
      'crownpiece',
      loft(secs([[0, 1.66, 0.85, 0.082, 0.108], [0, 1.63, 0.89, 0.086, 0.118]]), { sides: 8, capStart: false, capEnd: false }),
      'leather',
    );
    for (const side of [-1, 1] as const) {
      const bit: Vector3Tuple = [side * 0.07, 1.27, 1.17];
      b.add(`rein_${side < 0 ? 'l' : 'r'}`, rod(bit, [side * 0.08, backTop + 0.18, zc + 0.2], 0.008, 3), 'leather');
      b.add(`bit_${side < 0 ? 'l' : 'r'}`, box([0.012, 0.04, 0.04], bit), 'silver');
    }
  }

  b.scale(p.height / 1.3);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
