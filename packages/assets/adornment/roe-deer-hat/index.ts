/**
 * Roe-deer head hat (狍头皮帽) of the Oroqen: the whole skin of a roe deer’s
 * head, tanned and shaped into a cap, keeping the muzzle, ears and (for men)
 * the antlers, with a fur band that turns down over the ears in deep cold.
 * Worn for warmth and as hunting disguise. Cultural notes: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the face (and the muzzle) facing +Z.
 * Shown on a neutral display head (`stand`).
 */
import { LatheGeometry, Vector2, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  defineParams,
  extrudeFront,
  lathe,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'roe-deer-hat',
  version: '0.1.0',
  category: 'adornment',
  ethnicGroups: ['oroqen'],
  name: { zh: '狍头皮帽', en: 'Roe-deer head hat' },
  summary: {
    zh: '鄂伦春族用整张狍子头皮做的帽子：保留口鼻、耳朵，男子的帽子还带着狍角，眼窝用黑白皮子补上，帽口一圈毛皮可以放下来护住耳朵和两腮。冬季御寒，打猎时还能伪装成狍子接近猎物。',
    en: 'The Oroqen hat made from the whole skin of a roe deer’s head: it keeps the muzzle and ears, and on men’s hats the antlers; the eye holes are patched with black and white hide, and a fur band around the rim turns down over the ears and cheeks. It keeps out the winter cold and lets a hunter pass for a roe deer.',
  },
  tags: ['adornment', 'hat', 'roe-deer', 'fur', 'hunting', 'disguise', 'ich'],
  dimensions: [0.26, 0.82, 0.3],
  etiquette: {
    zh: '这是猎人的帽子和鄂伦春族服饰，不要做成怪物的头或滑稽道具。',
    en: 'A hunter’s hat and part of Oroqen dress: do not turn it into a monster’s head or a joke prop.',
  },
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  antlers: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '狍角', en: 'Antlers' },
    describe: {
      zh: '只有公狍长角，角短、三叉、没有眉叉。成年男子多戴带角的，妇女和孩子多戴无角或小角的。',
      en: 'Only bucks grow antlers: short, three-pointed, with no brow tine. Grown men mostly wear antlered hats; women and children wear hats without antlers or with small ones.',
    },
  },
  flaps: {
    type: 'choice',
    default: 'up',
    options: ['up', 'down'],
    optionLabels: {
      up: { zh: '翻起', en: 'Turned up' },
      down: { zh: '放下', en: 'Down' },
    },
    affects: 'geometry',
    label: { zh: '帽耳', en: 'Ear flaps' },
    describe: {
      zh: '帽口缝一圈 10–15 厘米宽的毛皮，平时翻上去，严寒时放下，护住耳朵、两腮和后颈。',
      en: 'A 10–15 cm fur band sewn around the rim is worn turned up, and let down in hard cold to cover the ears, cheeks and back of the neck.',
    },
  },
  embroidery: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '额前饰块', en: 'Forehead patch' },
    describe: {
      zh: '前额正中用黑皮补绣的饰块，边上缝红、绿等彩色布条。',
      en: 'An appliqué patch of black hide on the forehead, edged with red and green strips.',
    },
  },
  stand: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '展示头模', en: 'Display head' },
    describe: { zh: '中性的展示用头模和底座。用在角色身上时关掉。', en: 'A neutral display head and base. Turn it off to fit the hat on a character.' },
  },
  furColor: {
    type: 'color',
    default: '#8b7660',
    label: { zh: '狍毛', en: 'Fur' },
    describe: {
      zh: '冬毛灰褐、黄褐；夏毛棕红（鄂伦春人叫「红杠子」）。',
      en: 'Winter coat grey-brown to tawny; summer coat reddish brown.',
    },
  },
  darkColor: {
    type: 'color',
    default: '#2b2420',
    label: { zh: '鼻头、眼睛', en: 'Nose and eyes' },
    describe: { zh: '鼻端、眼睛和饰块黑皮的颜色。', en: 'Color of the nose, the eyes and the black appliqué.' },
  },
  brimColor: {
    type: 'color',
    default: '#6e5a46',
    label: { zh: '帽耳毛皮', en: 'Fur band' },
    describe: { zh: '帽口那圈毛皮（狍皮或猞猁皮）的颜色。', en: 'Color of the fur band at the rim (roe deer or lynx).' },
  },
  accentColor: {
    type: 'color',
    default: '#a8342c',
    label: { zh: '彩色边饰', en: 'Accent' },
    describe: { zh: '饰块边上彩色布条的颜色。', en: 'Color of the strips edging the patch.' },
  },
  antlerColor: {
    type: 'color',
    default: '#cbb894',
    label: { zh: '角', en: 'Antlers' },
    describe: { zh: '狍角的颜色。', en: 'Color of the antlers.' },
  },
  standColor: {
    type: 'color',
    default: '#d3ccbf',
    label: { zh: '头模', en: 'Display head' },
    describe: { zh: '展示头模和底座的颜色。', en: 'Color of the display head and base.' },
  },
});

export type RoeDeerHatParams = ParamValues<typeof params>;

export const presets = {
  winter: {},
  summer: { furColor: '#9c5c36', brimColor: '#7a4a2c' },
  child: { antlers: false, furColor: '#a06a42' },
} satisfies Record<string, Partial<RoeDeerHatParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  winter: { zh: '冬毛', en: 'Winter coat' },
  summer: { zh: '夏毛', en: 'Summer coat' },
  child: { zh: '儿童款', en: 'Child’s' },
};

// Display head: an ellipsoid centered at HC (same proportions as other headwear).
const HC = 0.46;
const HY = 0.11;
const RX = 0.078;
const RZ = 0.095;
const KZ = RZ / RX;

const EAR: Point2[] = [[-0.014, 0], [0.014, 0], [0.026, 0.05], [0.018, 0.1], [0, 0.125], [-0.018, 0.1], [-0.026, 0.05]];

export function createAsset(input: Partial<RoeDeerHatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('fur', p.furColor)
    .zone('dark', p.darkColor)
    .zone('brim', p.brimColor)
    .zone('accent', p.accentColor)
    .zone('antler', p.antlerColor)
    .zone('white', '#e9e3d6')
    .zone('stand', p.standColor);

  if (p.stand) {
    const prof: Point2[] = [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const t = -Math.PI / 2 + (i / 6) * Math.PI;
      return [RX * Math.cos(t), HC + HY * Math.sin(t)] as Point2;
    });
    const head = lathe(prof, 8);
    head.translate(0, -HC, 0).scale(1, 1, KZ).translate(0, HC, 0);
    b.add('display_head', head, 'stand');
    b.add('display_neck', lathe([[0.034, HC - 0.17], [0.032, HC - 0.08]], 8), 'stand', { shade: 0.92 });
    b.add('display_post', lathe([[0.012, 0.02], [0.012, HC - 0.17]], 6), 'stand', { shade: 0.8 });
    b.add('display_base', lathe([[0.075, 0], [0.075, 0.012], [0.05, 0.02], [0, 0.021]], 10), 'stand', { shade: 0.85 });
  }

  // Cap: the head skin over the crown, a little larger than the head.
  const rimY = HC - 0.005;
  const capProf: Point2[] = [[RX + 0.012, rimY], [RX + 0.01, HC + 0.05], [RX - 0.01, HC + 0.09], [0.045, HC + 0.118], [0, HC + 0.126]];
  const cap = lathe(capProf, 10);
  cap.translate(0, -HC, 0).scale(1, 1, KZ).translate(0, HC, 0);
  b.add('cap', cap, 'fur');

  // Muzzle reaching forward from the brow, ending in the dark nose.
  const front = (RX + 0.006) * KZ;
  const muzzle = loft([
    { at: [0, HC + 0.085, front - 0.03], rx: 0.042, ry: 0.036 },
    { at: [0, HC + 0.082, front + 0.03], rx: 0.036, ry: 0.032 },
    { at: [0, HC + 0.07, front + 0.09], rx: 0.026, ry: 0.024 },
    { at: [0, HC + 0.058, front + 0.125], rx: 0.019, ry: 0.018 },
  ], { sides: 7 });
  b.add('muzzle', muzzle, 'fur', { shade: 1.06 });
  b.add('nose', loft([
    { at: [0, HC + 0.058, front + 0.122], rx: 0.0195, ry: 0.0185 },
    { at: [0, HC + 0.054, front + 0.142], rx: 0.013, ry: 0.012 },
  ], { sides: 7 }), 'dark');
  b.add('chin', box([0.03, 0.008, 0.04], [0, HC + 0.04, front + 0.105]), 'white', { shade: 0.9 });

  // Eyes patched with white hide under a round black pupil.
  for (const s of [-1, 1] as const) {
    const side = s < 0 ? 'l' : 'r';
    const at: Vector3Tuple = [s * 0.04, HC + 0.095, front + 0.005];
    const out: Vector3Tuple = [at[0] + s * 0.006, at[1], at[2] + 0.004];
    b.add(`eye_patch_${side}`, rod(at, out, 0.016, 6), 'white');
    b.add(`eye_${side}`, rod(out, [out[0] + s * 0.003, out[1], out[2] + 0.002], 0.01, 6), 'dark');
  }

  // Ears: sewn upright, leaning out.
  for (const s of [-1, 1] as const) {
    const ear = extrudeFront(EAR, 0.012, { bevel: 0.003 });
    ear.rotateZ(-s * 0.55);
    ear.rotateY(s * 0.35);
    ear.translate(s * 0.06, HC + 0.1, 0.01);
    b.add(`ear_${s < 0 ? 'l' : 'r'}`, ear, 'fur', { shade: 0.95 });
  }

  // Antlers: short, three points, no brow tine, a rough burr at the base.
  if (p.antlers) {
    for (const s of [-1, 1] as const) {
      const side = s < 0 ? 'l' : 'r';
      const base: Vector3Tuple = [s * 0.028, HC + 0.118, 0.05];
      const mid: Vector3Tuple = [s * 0.04, HC + 0.24, 0.045];
      const top: Vector3Tuple = [s * 0.046, HC + 0.33, 0.025];
      b.add(`antler_burr_${side}`, rod([base[0], base[1] - 0.004, base[2]], [base[0], base[1] + 0.012, base[2]], 0.016, 6), 'antler', { shade: 0.85 });
      b.add(`antler_beam_${side}`, rod(base, mid, 0.011, 5, 0.009), 'antler');
      b.add(`antler_beam_upper_${side}`, rod(mid, top, 0.009, 5, 0.004), 'antler');
      b.add(`antler_front_tine_${side}`, rod(mid, [mid[0] + s * 0.006, mid[1] + 0.05, mid[2] + 0.06], 0.007, 4, 0.003), 'antler');
      b.add(`antler_back_tine_${side}`, rod([top[0], top[1] - 0.045, top[2]], [top[0] + s * 0.004, top[1] - 0.005, top[2] - 0.05], 0.006, 4, 0.0025), 'antler');
    }
  }

  // Fur band at the rim: a thick roll when turned up, a skirt over ears and neck when down.
  if (p.flaps === 'up') {
    const roll = new LatheGeometry([
      new Vector2(RX + 0.012, rimY - 0.02), new Vector2(RX + 0.03, rimY - 0.012), new Vector2(RX + 0.03, rimY + 0.025), new Vector2(RX + 0.012, rimY + 0.032),
    ], 12);
    roll.translate(0, -HC, 0).scale(1, 1, KZ).translate(0, HC, 0);
    b.add('fur_band', roll, 'brim');
  } else {
    const gap = 0.9; // leave the face open
    const skirt = new LatheGeometry([
      new Vector2(RX + 0.02, rimY - 0.12), new Vector2(RX + 0.03, rimY - 0.06), new Vector2(RX + 0.016, rimY + 0.01),
    ], 10, gap, Math.PI * 2 - 2 * gap);
    skirt.translate(0, -HC, 0).scale(1, 1, KZ).translate(0, HC, 0);
    b.add('fur_band', skirt, 'brim');
  }

  if (p.embroidery) {
    const y = HC + 0.1;
    const z = front - 0.012;
    const patch = box([0.05, 0.03, 0.006], [0, 0, 0]);
    patch.rotateX(-0.5);
    patch.translate(0, y + 0.012, z - 0.01);
    b.add('forehead_patch', patch, 'dark');
    for (const [k, dy] of [['top', 0.018], ['bottom', -0.016]] as const) {
      const strip = box([0.056, 0.006, 0.006], [0, 0, 0]);
      strip.rotateX(-0.5);
      strip.translate(0, y + 0.012 + dy, z - 0.01 - dy * 0.55 + 0.002);
      b.add(`forehead_strip_${k}`, strip, 'accent');
    }
  }

  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
