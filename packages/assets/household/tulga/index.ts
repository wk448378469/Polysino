/**
 * Hearth stand (火撑子, id `tulga`): the iron hearth stand at the center of the ger, which holds
 * the cauldron over the fire. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder,
  createRandom,
  defineParams,
  jitter,
  lathe,
  lerp,
  loft,
  resolveParams,
  ring,
  rock,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tulga',
  version: '0.1.0',
  category: 'household',
  ethnicGroups: ['mongol'],
  name: { zh: '火撑子', en: 'Hearth stand' },
  nativeName: 'ᠲᠤᠯᠭ᠎ᠠ',
  summary: {
    zh: '蒙古包正中的铁制火撑子，下面烧火，上面架锅煮茶做饭；火撑子和火是家庭延续的象征。',
    en: 'The iron hearth stand at the center of the ger, with the fire below and the cauldron on top; the hearth and its fire stand for the continuity of the family.',
  },
  tags: ['household', 'hearth', 'fire', 'iron', 'cauldron', 'ger-interior'],
  dimensions: [0.66, 0.66, 0.66],
  triangleBudget: 2000,
  etiquette: {
    zh: '敬火：不跨过火撑子和火，不用刀等尖物拨火，不往火里扔脏东西、不泼水，不把脚伸向火。',
    en: 'Respect the fire: never step over the hearth or the fire, never poke it with a knife or other blade, never throw rubbish or pour water into it, never point your feet at it.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  rings: {
    type: 'range',
    default: 3,
    min: 1,
    max: 5,
    step: 1,
    affects: 'geometry',
    label: { zh: '铁圈数', en: 'Rings' },
    describe: {
      zh: '水平铁圈的道数。早期只有一道，后来多为三道，实物有一到六道。',
      en: 'Number of horizontal iron rings. Early stands had one; three became the most typical, and surviving pieces have one to six.',
    },
  },
  legs: {
    type: 'range',
    default: 4,
    min: 3,
    max: 6,
    step: 1,
    affects: 'geometry',
    label: { zh: '支腿数', en: 'Legs' },
    describe: {
      zh: '连接铁圈、托住锅的支腿数。早期多为三腿，日常最常见四腿，六腿多见于富户。',
      en: 'Number of legs joining the rings and holding the cauldron. Early stands had three, four is the everyday norm, six belonged to wealthy households.',
    },
  },
  cauldron: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '铁锅', en: 'Cauldron' },
    describe: { zh: '架上一口盛着奶茶的大铁锅。', en: 'A large iron cauldron of milk tea on top.' },
  },
  fire: {
    type: 'choice',
    default: 'argal',
    options: ['argal', 'wood', 'none'],
    optionLabels: {
      argal: { zh: '牛粪火', en: 'Dung fire' },
      wood: { zh: '木柴火', en: 'Wood fire' },
      none: { zh: '无火', en: 'No fire' },
    },
    affects: 'geometry',
    label: { zh: '火', en: 'Fire' },
    describe: {
      zh: '草原上常用晒干的牛粪（阿日嘎拉）作燃料，也烧木柴。',
      en: 'On the steppe the usual fuel is dried cow dung; wood is also burned.',
    },
  },
  ironColor: {
    type: 'color',
    default: '#3b3936',
    label: { zh: '铁色', en: 'Iron' },
    describe: { zh: '火撑子铁件的颜色。', en: 'Color of the iron stand.' },
  },
  cauldronColor: {
    type: 'color',
    default: '#2c2a28',
    label: { zh: '锅的颜色', en: 'Cauldron' },
    describe: { zh: '铁锅的颜色（也可以是铜锅）。', en: 'Color of the cauldron (iron, or copper).' },
  },
});

export type TulgaParams = ParamValues<typeof params>;

export const presets = {
  iron: {},
  copperCauldron: { cauldronColor: '#a8643a' },
  rusty: { ironColor: '#5a3c2c' },
} satisfies Record<string, Partial<TulgaParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  iron: { zh: '铁', en: 'Iron' },
  copperCauldron: { zh: '铜锅', en: 'Copper cauldron' },
  rusty: { zh: '旧铁', en: 'Rusty' },
};

export function createAsset(input: Partial<TulgaParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('iron', p.ironColor)
    .zone('cauldron', p.cauldronColor)
    .zone('tea', '#e6d6b4')
    .zone('ash', '#4a4643')
    .zone('fuel', '#6b5233')
    .zone('flame_outer', '#e8742a')
    .zone('flame_inner', '#f6c343');
  const rng = createRandom(41);

  const H = 0.42; // top of the stand
  const rTop = 0.26;
  const rBot = 0.3;
  const rAt = (y: number) => lerp(rBot, rTop, y / H);
  const S = 16;

  // Horizontal flat iron rings
  const nRings = Math.round(p.rings);
  for (let i = 0; i < nRings; i++) {
    const y = nRings === 1 ? H : lerp(0.08, H, i / (nRings - 1));
    const r = rAt(y);
    b.add(`ring_${i}`, ring(r - 0.014, r, y - 0.012, y + 0.012, S), 'iron', { shade: i === nRings - 1 ? 1 : 0.9 });
  }

  // Legs: curled foot on the ground, up the rings, a prong curling in to hold the pot
  const nLegs = Math.round(p.legs);
  for (let k = 0; k < nLegs; k++) {
    const a = (k / nLegs) * Math.PI * 2 + Math.PI / nLegs;
    const at = (r: number, y: number): Vector3Tuple => [r * Math.sin(a), y, r * Math.cos(a)];
    const path: Vector3Tuple[] = [
      at(rBot + 0.06, 0.008),
      at(rBot + 0.02, 0.03),
      at(rBot, 0.08),
      at(rTop, H),
      at(rTop - 0.01, H + 0.035),
      at(rTop - 0.045, H + 0.045),
    ];
    const side: Vector3Tuple = [Math.cos(a), 0, -Math.sin(a)];
    b.add(`leg_${k}`, loft(path.map((pt) => ({ at: pt, rx: 0.012, ry: 0.007 })), { rect: true, side }), 'iron');
  }

  // Ash bed
  b.add('ash', lathe([[0.25, 0], [0.22, 0.012], [0.001, 0.016]], 12), 'ash');

  if (p.fire !== 'none') {
    if (p.fire === 'argal') {
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + rng.range(-0.2, 0.2);
        const r = rng.range(0.05, 0.14);
        const piece = rock(rng.range(0.045, 0.065), 70 + i, 0.4);
        piece.computeBoundingBox();
        piece.translate(r * Math.sin(a), 0.012 - piece.boundingBox!.min.y, r * Math.cos(a));
        b.add(`argal_${i}`, piece, 'fuel', { shade: rng.range(0.8, 1.05) });
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI;
        const dx = 0.16 * Math.sin(a);
        const dz = 0.16 * Math.cos(a);
        const y = 0.04 + i * 0.022;
        b.add(`log_${i}`, rod([-dx, y, -dz], [dx, y, dz], 0.022, 5), 'fuel', { shade: 0.8 + 0.06 * i });
      }
    }
    // Flames: jittered cones, an outer orange layer and an inner yellow core
    const flames: [number, number, number, number][] = [
      [0, 0, 0.26, 0.08],
      [0.06, 0.03, 0.19, 0.06],
      [-0.05, 0.04, 0.17, 0.055],
      [0.02, -0.06, 0.2, 0.06],
      [-0.04, -0.04, 0.15, 0.05],
    ];
    flames.forEach(([x, z, h, r], i) => {
      const outer = jitter(lathe([[r, 0.03], [r * 0.6, 0.03 + h * 0.5], [0.001, 0.03 + h]], 6), [0.01, 0.015, 0.01], 90 + i);
      outer.translate(x, 0, z);
      b.add(`flame_${i}`, outer, 'flame_outer');
      if (i < 3) {
        const inner = lathe([[r * 0.55, 0.03], [r * 0.3, 0.03 + h * 0.4], [0.001, 0.03 + h * 0.7]], 5);
        inner.translate(x, 0.005, z + 0.015);
        b.add(`flame_core_${i}`, inner, 'flame_inner');
      }
    });
  }

  if (p.cauldron) {
    const y0 = H + 0.02;
    b.add(
      'cauldron',
      lathe(
        [
          [0.001, y0 - 0.005],
          [0.13, y0 + 0.005],
          [0.23, y0 + 0.07],
          [0.295, y0 + 0.17],
          [0.305, y0 + 0.18],
          [0.29, y0 + 0.18],
          [0.22, y0 + 0.08],
          [0.12, y0 + 0.02],
          [0.001, y0 + 0.012],
        ],
        S,
      ),
      'cauldron',
    );
    b.add('tea', lathe([[0.27, y0 + 0.14], [0.001, y0 + 0.142]], S), 'tea');
    for (const side of [-1, 1] as const) {
      const lug = ring(0.012, 0.024, -0.006, 0.006, 6);
      lug.rotateZ(Math.PI / 2);
      lug.translate(side * 0.315, y0 + 0.16, 0);
      b.add(side < 0 ? 'cauldron_lug_l' : 'cauldron_lug_r', lug, 'cauldron', { shade: 0.85 });
    }
  }

  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
