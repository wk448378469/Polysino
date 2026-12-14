/**
 * Daur jaw harp (木库莲): a tongs-shaped metal frame with a thin steel tongue
 * riveted at its closed end and bent up at the tip.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. Real size (about 11 cm); it stands on
 * its closed end facing +Z, with the plucking tip bent toward the viewer.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder,
  defineParams,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type LoftSection,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'mukulian',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['daur'],
  name: { zh: '木库莲', en: 'Daur jaw harp' },
  summary: {
    zh: '达斡尔族的口弦琴：铁、钢或铜弯成约 10 厘米长的钳形琴架，中间夹一片薄钢簧，簧尖弯起。含在唇齿间，用手指弹拨，靠口腔共鸣发声，音量很小，音色低回，过去多由妇女弹奏，寄托思念。',
    en: 'The jaw harp of the Daur: a tongs-shaped frame of iron, steel or brass about 10 cm long, holding a thin steel tongue with a bent tip. It is held between the lips and teeth and plucked with a finger, the mouth acting as the resonator. Soft and plaintive, it was mostly played by women to express longing.',
  },
  tags: ['instrument', 'jaw-harp', 'metal', 'handheld', 'ich'],
  dimensions: [0.038, 0.111, 0.006],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 0.111,
    min: 0.09,
    max: 0.13,
    step: 0.001,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '通长', en: 'Overall length' },
    describe: { zh: '从琴架尾端到簧尖；一般约 10 厘米；默认值取达斡尔民族博物馆藏品的 11.1 厘米。', en: 'From the closed end to the tip of the tongue; usually about 10 cm. The default is that of a piece in the Daur museum, 11.1 cm.' },
  },
  bowWidth: {
    type: 'range',
    default: 0.038,
    min: 0.026,
    max: 0.044,
    step: 0.001,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '琴架圈宽', en: 'Bow width' },
    describe: { zh: '尾端圆圈的宽度；博物馆藏品宽 3.8 厘米，整体像葫芦。', en: 'Width of the rounded closed end. The museum piece is 3.8 cm wide, giving a gourd-like outline.' },
  },
  gap: {
    type: 'range',
    default: 0.0007,
    min: 0.0005,
    max: 0.001,
    step: 0.0001,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '簧与架的缝隙', en: 'Tongue gap' },
    describe: { zh: '匠人控制在 0.5–1 毫米：缝越小声音越清亮，越大越浑厚。', en: 'Makers keep it at 0.5–1 mm: a smaller gap sounds brighter, a larger one deeper.' },
  },
  tipBend: {
    type: 'range',
    default: 0.0035,
    min: 0.003,
    max: 0.012,
    step: 0.0005,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '簧尖弯头', en: 'Tip bend' },
    describe: { zh: '簧尖弯起、供手指弹拨的高度；默认按博物馆藏品的通高 0.55 厘米推算。', en: 'How far the plucking tip of the tongue is bent up. The default follows from the museum piece’s overall height of 0.55 cm.' },
  },
  frameColor: {
    type: 'color',
    default: '#b48a3c',
    label: { zh: '琴架', en: 'Frame' },
    describe: { zh: '黄铜、铁或烤蓝钢的颜色。', en: 'Brass, iron or blued steel.' },
  },
  tongueColor: {
    type: 'color',
    default: '#8d959c',
    label: { zh: '琴簧', en: 'Tongue' },
    describe: { zh: '薄钢簧的颜色。', en: 'Color of the thin steel tongue.' },
  },
});

export type MukulianParams = ParamValues<typeof params>;

export const presets = {
  brass: {},
  iron: { frameColor: '#4a4d50', tongueColor: '#7c8388' },
  blued: { frameColor: '#34405c', tongueColor: '#5b6c8c' },
} satisfies Record<string, Partial<MukulianParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  brass: { zh: '黄铜架', en: 'Brass frame' },
  iron: { zh: '铁架', en: 'Iron frame' },
  blued: { zh: '烤蓝', en: 'Blued steel' },
};

export function createAsset(input: Partial<MukulianParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('frame', p.frameColor).zone('tongue', p.tongueColor);

  const L = p.length;
  const bar = 0.0022; // half-diagonal of the square frame bar, edge turned inward
  const armTop = L - 0.012;
  const R = p.bowWidth / 2 - bar; // centerline radius of the bow
  const cy = bar + R;
  // The tongue is a wedge: wide at the rivet, narrow at the tip.
  const halfT = (y: number) => 0.0023 - 0.0014 * Math.min(1, y / armTop);
  const armX = (y: number) => halfT(y) + p.gap + bar;

  // Right half of the frame, bottom to top: round bow, shoulder, straight arm.
  const half: [number, number][] = [];
  for (let i = 0; i <= 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * (Math.PI * 0.62);
    half.push([R * Math.cos(a), cy + R * Math.sin(a)]);
  }
  const shoulder = cy + R * 1.9;
  const [ex, ey] = half[half.length - 1]!;
  half.push([ex * 0.5 + armX(shoulder) * 0.5, ey * 0.45 + shoulder * 0.55]);
  for (const y of [shoulder, armTop]) half.push([armX(y), y]);
  const path: [number, number][] = [...half.slice(1).reverse().map(([x, y]): [number, number] => [-x, y]), ...half];
  const secs: LoftSection[] = path.map(([x, y], i) => {
    const end = i === 0 || i === path.length - 1 ? 0.8 : 1;
    return { at: [x, y, 0], rx: bar * end, ry: bar * end };
  });
  b.add('frame', loft(secs, { sides: 4, side: [0, 0, 1] }), 'frame');

  // Tongue: from behind the rivet, between the arms, then bent toward +Z.
  const th = 0.0004;
  const bendAt = armTop + 0.004;
  const top = L - 0.0002;
  const t: [Vector3Tuple, number][] = [
    [[0, 0.0005, bar * 0.9], 0.0026],
    [[0, bar * 2.4, bar * 0.9], 0.0026],
    [[0, bar * 5, 0], halfT(bar * 5)],
    [[0, armTop, 0], halfT(armTop)],
    [[0, bendAt, 0], halfT(armTop)],
    [[0, bendAt + (top - bendAt) * 0.7, p.tipBend * 0.3], 0.0008],
    [[0, top, p.tipBend * 0.8], 0.0008],
    [[0, top - 0.0012, p.tipBend], 0.0009],
  ];
  b.add('tongue', loft(t.map(([at, w]) => ({ at, rx: w, ry: th })), { side: [1, 0, 0], rect: true }), 'tongue');
  b.add('rivet', rod([0, bar, -bar * 1.2], [0, bar, bar * 1.6], 0.0013, 6), 'frame', { shade: 0.75 });

  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
