/**
 * Urga (套马杆), the Mongolian lasso pole: a long tapered pole of birch or
 * willow, spliced to a supple willow tip that carries a rawhide loop tied at
 * both ends. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. `held`: the pole lies along +X with
 * the loop hanging below it, as a rider carries it. `leaning`: the butt rests
 * on the ground and the pole leans toward +X, as it stands against a ger.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder,
  defineParams,
  lerp,
  loft,
  resolveParams,
  type AssetMeta,
  type Localized,
  type LoftSection,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'urga',
  version: '0.1.0',
  category: 'tools',
  ethnicGroups: ['mongol'],
  name: { zh: '套马杆', en: 'Lasso pole' },
  nativeName: 'ᠤᠷᠭ᠎ᠠ',
  summary: {
    zh: '蒙古族牧民套马用的长杆：桦木或柳木主杆由粗渐细，接一段柔韧的柳条梢，梢上系一道两端固定的皮绳套。被视为男子随身的吉祥物，不可跨越或踩踏。',
    en: 'The Mongolian herder’s lasso pole: a tapering birch or willow pole spliced to a supple willow tip that carries a rawhide loop tied at both ends. It is regarded as a man’s auspicious companion and must never be stepped over.',
  },
  tags: ['tool', 'horse', 'herding', 'pole', 'lasso', 'steppe'],
  dimensions: [6.001, 0.393, 0.066],
  etiquette: {
    zh: '不可跨过或踩踏套马杆。不用时斜靠在蒙古包西侧，不平放在通道上，也不用来打狗或抽打牲畜。',
    en: 'Never step over or tread on the pole. When idle it leans against the west side of the ger, never lies across a path, and is never used to beat dogs or livestock.',
  },
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 6,
    min: 3.5,
    max: 8,
    step: 0.1,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '全长', en: 'Length' },
    describe: {
      zh: '牧区草原上常用 5–8 米的长杆；山地、驱赶畜群或冬季比赛用 3–4.5 米的短杆。',
      en: 'Open-steppe poles are usually 5–8 m; shorter 3–4.5 m poles serve in hill country, for driving herds and in winter contests.',
    },
  },
  sections: {
    type: 'choice',
    default: 'two',
    options: ['two', 'three'],
    optionLabels: {
      two: { zh: '两节', en: 'Two pieces' },
      three: { zh: '三节', en: 'Three pieces' },
    },
    affects: 'geometry',
    label: { zh: '节数', en: 'Pieces' },
    describe: {
      zh: '长杆由两三节斜面搭接、胶粘，再用湿皮条缠紧。被马踩断时，往往只断容易更换的梢杆。',
      en: 'Long poles are spliced from two or three pieces, glued and bound with wet rawhide that shrinks tight. When a horse tramples one, usually only the replaceable tip breaks.',
    },
  },
  pose: {
    type: 'choice',
    default: 'held',
    options: ['held', 'leaning'],
    optionLabels: {
      held: { zh: '平持', en: 'Held' },
      leaning: { zh: '斜立', en: 'Leaning' },
    },
    affects: 'geometry',
    label: { zh: '姿态', en: 'Pose' },
    describe: {
      zh: '平持：骑手手持的样子，绳套垂在杆下。斜立：不用时斜靠在蒙古包西侧的样子。传统上不把套马杆平放在地上，免得有人跨过。',
      en: 'Held: as a rider carries it, the loop hanging below. Leaning: as it rests against the west side of the ger. Traditionally it is never left lying on the ground, where someone might step over it.',
    },
  },
  buttKnob: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '杆尾疙瘩', en: 'Butt knob' },
    describe: {
      zh: '杆尾留出或加装的木疙瘩，套住烈马时防止杆子从手里滑脱。',
      en: 'A knob left or fitted at the butt so the pole cannot slip through the hand when a horse pulls.',
    },
  },
  tipBraid: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '梢头马尾', en: 'Horsehair braid' },
    describe: {
      zh: '有的年轻牧民在杆梢编一小缕马尾作装饰；套马杆通体朴素，不缠彩绸。',
      en: 'Some young herders braid a little horsehair at the tip; otherwise the pole is plain, never wrapped in colored silk.',
    },
  },
  woodColor: {
    type: 'color',
    default: '#8c6a45',
    label: { zh: '主杆颜色', en: 'Pole' },
    describe: { zh: '剥皮后用羊油擦过的桦木或柳木。', en: 'Peeled birch or willow, rubbed with mutton fat.' },
  },
  tipColor: {
    type: 'color',
    default: '#b39466',
    label: { zh: '柳梢颜色', en: 'Willow tip' },
    describe: { zh: '前端柔韧柳条的颜色。', en: 'Color of the supple willow tip.' },
  },
  ropeColor: {
    type: 'color',
    default: '#c8aa7c',
    label: { zh: '皮绳颜色', en: 'Rawhide' },
    describe: { zh: '牛皮或羊皮搓成的绳套颜色。', en: 'Color of the twisted rawhide loop.' },
  },
  wrapColor: {
    type: 'color',
    default: '#4a3322',
    label: { zh: '缠皮颜色', en: 'Binding' },
    describe: { zh: '接头处缠绕的皮条颜色。', en: 'Color of the rawhide binding over the splices.' },
  },
});

export type UrgaParams = ParamValues<typeof params>;

export const presets = {
  birch: {},
  darkWillow: { woodColor: '#6b4a2e', tipColor: '#9a7a4e', wrapColor: '#2e2018' },
  short: { length: 4, sections: 'two' },
} satisfies Record<string, Partial<UrgaParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  birch: { zh: '桦木', en: 'Birch' },
  darkWillow: { zh: '深色柳木', en: 'Dark willow' },
  short: { zh: '短杆', en: 'Short' },
};

const TIP = 1.6; // willow tip length
const SPLICE = 0.22;

export function createAsset(input: Partial<UrgaParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('tip', p.tipColor)
    .zone('rope', p.ropeColor)
    .zone('wrap', p.wrapColor);

  const L = p.length;
  const theta = p.pose === 'leaning' ? (72 * Math.PI) / 180 : 0;
  const u = [Math.cos(theta), Math.sin(theta)] as const; // along the pole
  const n = [Math.sin(theta), -Math.cos(theta)] as const; // across it, toward the ground side
  const tipStart = L - Math.min(TIP, L * 0.35);
  // The willow tip bends under the weight of the loop.
  const droop = (s: number) => (s <= tipStart ? 0 : 0.1 * ((s - tipStart) / (L - tipStart)) ** 2);
  const at = (s: number, off = 0): Vector3Tuple => {
    const d = droop(s) + off;
    return [u[0] * s + n[0] * d, u[1] * s + n[1] * d, 0];
  };
  const radius = (s: number) => {
    if (s <= tipStart) return lerp(0.026, 0.016, s / tipStart);
    return lerp(0.014, 0.005, (s - tipStart) / (L - tipStart));
  };
  const sweep = (s0: number, s1: number, steps: number, scale = 1): LoftSection[] =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const s = lerp(s0, s1, i / steps);
      const r = radius(s) * scale;
      return { at: at(s), rx: r, ry: r };
    });
  const opts = { sides: 6, side: [0, 0, 1] as Vector3Tuple };

  // Pieces: main pole (+ middle piece) and the willow tip, overlapping at splices.
  const joints = p.sections === 'three' ? [tipStart * 0.55, tipStart] : [tipStart];
  const ends = [0, ...joints, L];
  ends.slice(0, -1).forEach((s0, i) => {
    const s1 = ends[i + 1]!;
    const last = i === ends.length - 2;
    const name = last ? 'tip' : i === 0 ? 'main_pole' : 'middle_pole';
    const from = i === 0 ? 0 : s0 - SPLICE / 2;
    const to = last ? L : s1 + SPLICE / 2;
    b.add(name, loft(sweep(from, to, last ? 4 : 2), opts), last ? 'tip' : 'wood', { shade: i === 1 ? 0.95 : 1 });
  });
  joints.forEach((s, i) => {
    b.add(`splice_binding_${i + 1}`, loft(sweep(s - SPLICE / 2, s + SPLICE / 2, 1, 1.25), opts), 'wrap');
  });
  if (p.buttKnob) {
    b.add('butt_knob', loft([
      { at: at(0), rx: 0.024, ry: 0.024 },
      { at: at(0.015), rx: 0.033, ry: 0.033 },
      { at: at(0.06), rx: 0.03, ry: 0.03 },
      { at: at(0.08), rx: 0.026, ry: 0.026 },
    ], opts), 'wood', { shade: 0.8 });
  }

  // The loop: tied hard at the tip and with a slip knot ~1.55 m back along the tip,
  // hanging toward the ground between the two ties.
  const a = L - 0.03;
  const bTie = Math.max(tipStart + 0.05, L - 1.55);
  const sag = 0.38;
  const steps = 10;
  const rope: LoftSection[] = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const s = lerp(bTie, a, t);
    const base = at(s);
    const down = sag * Math.sin(Math.PI * t) * (1 - 0.25 * t);
    return { at: [base[0], base[1] - down, 0.004 * Math.sin(2 * Math.PI * t)], rx: 0.006, ry: 0.006 };
  });
  b.add('loop', loft(rope, { sides: 4, side: [0, 0, 1] }), 'rope');
  for (const [name, s] of [['tie_tip', a], ['tie_slip', bTie]] as const) {
    const r = radius(s) * 1.9;
    b.add(name, loft([{ at: at(s - 0.03), rx: r, ry: r }, { at: at(s + 0.03), rx: r, ry: r }], { sides: 5, side: [0, 0, 1] }), 'rope', { shade: 0.85 });
  }
  if (p.tipBraid) {
    const t0 = at(L);
    const t1: Vector3Tuple = [t0[0] + 0.04 * u[0] + 0.02 * n[0], t0[1] + 0.04 * u[1] + 0.02 * n[1], 0];
    const t2: Vector3Tuple = [t1[0] + 0.06 * n[0], t1[1] + 0.12 * n[1] - 0.06, 0];
    b.add('tip_braid', loft([
      { at: t0, rx: 0.006, ry: 0.006 },
      { at: t1, rx: 0.008, ry: 0.008 },
      { at: t2, rx: 0.002, ry: 0.002 },
    ], { sides: 4, side: [0, 0, 1] }), 'wrap', { shade: 0.7 });
  }

  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
