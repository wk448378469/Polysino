/**
 * Salar mouth harp (撒拉族口弦): a copper bar bent into a narrow teardrop frame
 * under one cun long, with a flat brass wire down the middle. The free end of
 * the wire is turned up and finished with a small hook.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. Real size (about 3 cm). It lies flat
 * with the round end to the left and the plucking wire to the right.
 */
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  AssetBuilder,
  defineParams,
  loft,
  resolveParams,
  type AssetMeta,
  type Localized,
  type LoftSection,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'salar-mouth-harp',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['salar'],
  name: { zh: '撒拉族口弦', en: 'Salar mouth harp' },
  summary: {
    zh: '青海循化撒拉族的小乐器，不到一寸长，重不到五克。红铜条弯成细窄的马蹄形，中间一根黄铜丝，露在外面的一头折起来，供手指或舌尖拨动。声音很轻，要凑近才听得清。',
    en: 'A tiny instrument of the Salar people of Xunhua, Qinghai, under one cun (3.3 cm) long and lighter than five grams. A copper bar is bent into a narrow horseshoe around a brass wire, whose free end is turned up for a finger or the tongue to pluck. It is so quiet that a listener has to lean close.',
  },
  tags: ['instrument', 'jaw-harp', 'metal', 'handheld', 'ich'],
  dimensions: [0.033, 0.015, 0.008],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  wire: {
    type: 'choice',
    default: 'bent',
    options: ['bent', 'straight'],
    affects: 'geometry',
    label: { zh: '铜丝', en: 'Wire' },
    describe: {
      zh: '做好的口弦，铜丝在框口折起，末端再弯一个小钩。刚装上丝的半成品还是直的。',
      en: 'On a finished harp the wire turns up at the mouth of the frame and ends in a small hook. On one still being made it runs straight out.',
    },
  },
  length: {
    type: 'range',
    default: 0.028,
    min: 0.024,
    max: 0.033,
    step: 0.001,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '框长', en: 'Frame length' },
    describe: { zh: '资料都说不足一寸或一寸左右，一寸约 3.3 厘米。', en: 'Sources give just under, or about, one cun, which is 3.3 cm.' },
  },
  wireHeight: {
    type: 'range',
    default: 0.015,
    min: 0.011,
    max: 0.018,
    step: 0.001,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '露出的丝长', en: 'Free wire' },
    describe: { zh: '伸出框口、供弹拨的一段，照片里约为框长的一半。', en: 'The part beyond the frame that is plucked, about half the frame’s length in photographs.' },
  },
  frameColor: {
    type: 'color',
    default: '#b8694a',
    label: { zh: '外框', en: 'Frame' },
    describe: { zh: '多用红铜，也有银的和铝的。', en: 'Usually copper, sometimes silver or aluminum.' },
  },
  wireColor: {
    type: 'color',
    default: '#d2a64c',
    label: { zh: '铜丝颜色', en: 'Wire color' },
    describe: { zh: '黄铜丝。', en: 'Brass wire.' },
  },
});

export type SalarMouthHarpParams = ParamValues<typeof params>;

export const presets = {
  copper: {},
  silver: { frameColor: '#c3c7c9' },
  unfinished: { wire: 'straight' },
} satisfies Record<string, Partial<SalarMouthHarpParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  copper: { zh: '红铜框', en: 'Copper frame' },
  silver: { zh: '银框', en: 'Silver frame' },
  unfinished: { zh: '还没折丝', en: 'Wire not yet bent' },
};

export function createAsset(input: Partial<SalarMouthHarpParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('frame', p.frameColor).zone('wire', p.wireColor);

  const L = p.length;
  const barH = 0.0011; // half height of the diamond-section bar
  const barW = 0.0009; // half width, its edge turned toward the wire
  const wireW = 0.0005;
  const wireT = 0.00022;
  const gap = 0.0003;
  const mouthZ = wireW + gap + barW;
  const wide = L * 0.15 - barW;

  // One half of the frame, from the seat of the wire to the mouth.
  const half: [number, number][] = [
    [0.0, 0.32], [0.035, 0.68], [0.1, 0.94], [0.19, 1], [0.32, 0.82], [0.48, 0.5], [0.64, 0.22], [0.82, 0.05], [1, 0],
  ];
  const at = (u: number, w: number): [number, number] => [barW + u * (L - barW), mouthZ + (wide - mouthZ) * w];
  const right: LoftSection[] = half.map(([u, w], i) => {
    const [x, z] = at(u, w);
    const end = i === half.length - 1 ? 0.8 : 1;
    return { at: [x, barH, z], rx: barH * end, ry: barW * end };
  });
  // The bow is hammered lower where the wire sits on it.
  const seat = 0.0008;
  const low: LoftSection[] = [-1, 1].map((s) => ({ at: [barW, seat / 2, s * (wireW + 0.0002)], rx: seat / 2, ry: barW }));
  const left: LoftSection[] = right.map((s) => ({ ...s, at: [s.at[0], s.at[1], -s.at[2]] as [number, number, number] })).reverse();
  b.add('frame', loft([...left, ...low, ...right], { sides: 4, side: [0, 1, 0] }), 'frame');

  const y = seat + wireT - 0.00005;
  const strip = (pts: [number, number][]) =>
    loft(pts.map(([x, h]) => ({ at: [x, h, 0], rx: wireW, ry: wireT })), { side: [0, 0, 1], rect: true });
  // Copper pinched over the fixed end of the wire on both sides.
  const lip = (s: number) => loft([
    { at: [0.0002, seat, s * 0.00085], rx: 0.0005, ry: 0.0004 },
    { at: [0.0012, seat + 0.0003, s * 0.0008], rx: 0.0009, ry: 0.0005 },
    { at: [0.0024, seat, s * 0.0009], rx: 0.0005, ry: 0.0004 },
  ], { sides: 5, side: [0, 1, 0] });
  b.add('wire_seat', mergeGeometries([lip(-1), lip(1)])!, 'frame', { shade: 1.08 });

  const free = p.wireHeight;
  const pts: [number, number][] = [[0.0003, y], [L * 0.5, y]];
  if (p.wire === 'straight') pts.push([L, y], [L + free, y]);
  else {
    // Turned up just past the mouth, leaning out a little, then hooked outward.
    const x = L + 0.0004, lean = 0.12, top = y + free - 0.0018;
    pts.push([x - 0.0003, y], [x + 0.0004, y + 0.0002], [x + 0.0007, y + 0.0009]);
    const tx = x + 0.0007 + (top - y) * lean;
    pts.push([tx, top - 0.0004], [tx + 0.0004, top + 0.0001], [tx + 0.0018, top + 0.0003]);
  }
  b.add('wire', strip(pts), 'wire');

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
