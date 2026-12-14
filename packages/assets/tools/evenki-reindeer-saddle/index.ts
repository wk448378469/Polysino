/**
 * Evenki reindeer saddle: two inverted-V bridges joined by side boards, on a
 * pair of stuffed hide pads, the small exposed bridge faces inlaid with bone.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the front bridge facing +Z.
 */
import type { BufferGeometry } from 'three';
import {
  AssetBuilder,
  box,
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
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'evenki-reindeer-saddle',
  version: '0.1.0',
  category: 'tools',
  ethnicGroups: ['evenki'],
  name: { zh: '驯鹿鞍', en: 'Evenki reindeer saddle' },
  summary: {
    zh: '使鹿鄂温克人给驯鹿用的鞍，比马鞍小得多，没有马镫。前后两个「人」字形鞍桥由木板相连，骑在两条塞满兽毛的皮垫上；鞍桥露出的一小块额面镶骨或雕刻花纹。迁徙时，驯鹿靠它驮运家当，也供人骑乘。',
    en: 'The saddle of the reindeer-herding Evenki, far smaller than a horse saddle and without stirrups. Two inverted-V bridges joined by boards ride on a pair of hair-stuffed hide pads, and the small exposed faces of the bridges are carved or inlaid with bone. Reindeer carried the household on it when the camp moved, and people rode on it too.',
  },
  tags: ['saddle', 'reindeer', 'bone', 'wood', 'nomadic', 'ich'],
  dimensions: [0.23, 0.19, 0.425],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 0.425,
    min: 0.36,
    max: 0.5,
    step: 0.005,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '长', en: 'Length' },
    describe: { zh: '前后长度；默认取内蒙古博物院藏品的 42.5 厘米。', en: 'Front to back; the default is that of a piece in the Inner Mongolia Museum, 42.5 cm.' },
  },
  bridgeHeight: {
    type: 'range',
    default: 0.19,
    min: 0.17,
    max: 0.22,
    step: 0.005,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '鞍桥高', en: 'Bridge height' },
    describe: { zh: '鞍桥的高度；博物院藏品为 19 厘米。', en: 'Height of the bridges; 19 cm on the museum piece.' },
  },
  pattern: {
    type: 'choice',
    default: 'antler',
    options: ['antler', 'geometric', 'plain'],
    optionLabels: {
      antler: { zh: '鹿角纹', en: 'Antler' },
      geometric: { zh: '几何纹', en: 'Geometric' },
      plain: { zh: '素面', en: 'Plain' },
    },
    affects: 'geometry',
    label: { zh: '鞍桥纹样', en: 'Bridge pattern' },
    describe: { zh: '鞍桥额面的骨饰；记载里有植物、鹿角、几何形、星座等题材。', en: 'Bone decoration on the bridge faces; plants, antlers, geometric figures and constellations are recorded.' },
  },
  straps: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '后鞧皮条', en: 'Rear strap' },
    describe: { zh: '系在后鞍桥下、垂到驯鹿后腿上部的皮条，防止鞍子前滑。', en: 'The thong tied below the rear bridge that hangs round the upper hind legs and stops the saddle sliding forward.' },
  },
  woodColor: {
    type: 'color',
    default: '#8d5f38',
    label: { zh: '木料', en: 'Wood' },
    describe: { zh: '鞍桥和连接木板；多用桦木。', en: 'Bridges and side boards, often birch wood.' },
  },
  boneColor: {
    type: 'color',
    default: '#e8dfc6',
    label: { zh: '骨饰', en: 'Bone' },
    describe: { zh: '骨或鹿角的镶饰。', en: 'Inlay of bone or antler.' },
  },
  frontColor: {
    type: 'color',
    default: '#2f2a28',
    label: { zh: '前桥底色', en: 'Front face' },
    describe: { zh: '前鞍桥额面；博物院藏品的前桥是黑色骨饰。', en: 'Face of the front bridge; black on the museum piece.' },
  },
  rearColor: {
    type: 'color',
    default: '#a63a2b',
    label: { zh: '后桥底色', en: 'Rear face' },
    describe: { zh: '后鞍桥额面；博物院藏品的后桥施红、绿彩。', en: 'Face of the rear bridge; painted red and green on the museum piece.' },
  },
  trimColor: {
    type: 'color',
    default: '#3f7a55',
    label: { zh: '点缀色', en: 'Trim' },
    describe: { zh: '后鞍桥上的绿色。', en: 'The green on the rear bridge.' },
  },
  padColor: {
    type: 'color',
    default: '#a48a6a',
    label: { zh: '皮垫', en: 'Pads' },
    describe: { zh: '塞兽毛的皮托垫。', en: 'Hide pads stuffed with animal hair.' },
  },
});

export type EvenkiReindeerSaddleParams = ParamValues<typeof params>;

export const presets = {
  inlaid: {},
  geometric: { pattern: 'geometric', frontColor: '#6b3f25', rearColor: '#6b3f25', trimColor: '#2f2a28' },
  plain: { pattern: 'plain', frontColor: '#8d5f38', rearColor: '#8d5f38', padColor: '#8b7355' },
} satisfies Record<string, Partial<EvenkiReindeerSaddleParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  inlaid: { zh: '镶骨', en: 'Bone inlay' },
  geometric: { zh: '几何纹', en: 'Geometric' },
  plain: { zh: '素面', en: 'Plain' },
};

export function createAsset(input: Partial<EvenkiReindeerSaddleParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('bone', p.boneColor)
    .zone('front', p.frontColor)
    .zone('rear', p.rearColor)
    .zone('trim', p.trimColor)
    .zone('pad', p.padColor)
    .zone('leather', '#5a3d28');

  const H = p.bridgeHeight;
  const W = 0.23;
  const hl = p.length / 2;
  const bz = hl - 0.06; // bridge position; the pads run past it
  const T = 0.026;
  const faceH = 0.09; // exposed face, 8-10 cm high and 10-12 cm wide at its base

  // Inverted V with a rounded, slightly peaked head.
  const right: Point2[] = [
    [0, H - 0.003],
    [0.022, H - 0.009],
    [0.04, H - 0.026],
    [0.055, H - faceH],
    [0.1, 0.006],
  ];
  const inner: Point2[] = [
    [0.075, 0.003],
    [0.03, H - faceH - 0.012],
    [0, H - faceH + 0.012],
  ];
  const mirror = (pts: readonly Point2[]) => [...pts].reverse().filter(([x]) => x > 0).map(([x, y]): Point2 => [-x, y]);
  // Counter-clockwise loop once reversed: left foot, over the head, back underneath.
  const loopPts: Point2[] = [...mirror(right), ...right, ...inner, ...mirror(inner)];
  for (const [name, z] of [['front_bridge', bz], ['rear_bridge', -bz]] as const) {
    const g = extrudeFront([...loopPts].reverse(), T, { bevel: 0.003 });
    g.translate(0, 0, z);
    b.add(name, g, 'wood');
  }

  // Colored face plates and bone inlay, on the outward side of each bridge.
  const plate: Point2[] = [
    [0, H - 0.008],
    [0.018, H - 0.013],
    [0.033, H - 0.03],
    [0.045, H - faceH + 0.004],
    [0.026, H - faceH + 0.002],
    [0, H - faceH + 0.02],
  ];
  const plateLoop = [...plate, ...mirror(plate.slice(1, -1))].reverse();
  for (const [name, z, dir, zone] of [['front', bz, 1, 'front'], ['rear', -bz, -1, 'rear']] as const) {
    const out = (g: BufferGeometry, lift: number) => {
      if (dir < 0) g.rotateY(Math.PI);
      g.translate(0, 0, z + dir * (T / 2 + lift));
      return g;
    };
    b.add(`${name}_face`, out(extrudeFront(plateLoop, 0.004), 0.001), zone);
    if (p.pattern === 'plain') continue;
    const lift = 0.004;
    const bar = (a: Point2, c: Point2, w: number) => {
      const [dx, dy] = [c[0] - a[0], c[1] - a[1]];
      const l = Math.hypot(dx, dy);
      const [nx, ny] = [(-dy / l) * w, (dx / l) * w];
      return out(
        extrudeFront([[a[0] - nx, a[1] - ny], [c[0] - nx * 0.6, c[1] - ny * 0.6], [c[0] + nx * 0.6, c[1] + ny * 0.6], [a[0] + nx, a[1] + ny]], 0.003),
        lift,
      );
    };
    const y0 = H - faceH + 0.026;
    const inlay: BufferGeometry[] = [];
    const trim: BufferGeometry[] = [];
    if (p.pattern === 'antler') {
      for (const s of [-1, 1]) {
        const main: Point2[] = [[s * 0.002, y0], [s * 0.011, y0 + 0.016], [s * 0.019, y0 + 0.03], [s * 0.014, y0 + 0.044]];
        for (let i = 1; i < main.length; i++) inlay.push(bar(main[i - 1]!, main[i]!, 0.002));
        inlay.push(bar(main[1]!, [s * 0.024, y0 + 0.014], 0.0017));
        inlay.push(bar(main[2]!, [s * 0.027, y0 + 0.034], 0.0016));
        inlay.push(bar(main[2]!, [s * 0.006, y0 + 0.034], 0.0016));
        trim.push(bar([s * 0.033, y0 - 0.016], [s * 0.026, y0 - 0.002], 0.004));
      }
    } else {
      const dia = (y: number, r: number) => out(extrudeFront([[0, y - r], [r * 0.8, y], [0, y + r], [-r * 0.8, y]], 0.003), lift);
      inlay.push(dia(y0 + 0.008, 0.009), dia(y0 + 0.028, 0.009));
      trim.push(dia(y0 + 0.045, 0.006));
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const y = y0 - 0.012 + i * 0.017;
          const x = lerp(0.031, 0.021, i / 2);
          inlay.push(bar([s * x, y], [s * (x - 0.009), y + 0.01], 0.002));
        }
      }
    }
    b.add(`${name}_inlay`, combine(inlay), 'bone');
    b.add(`${name}_trim`, combine(trim), name === 'rear' ? 'trim' : 'bone', { shade: name === 'rear' ? 1 : 0.85 });
  }

  // Pads: thick, hair-stuffed, wrapping the feet of the bridges.
  const slope: [number, number] = [0.078, -(H - faceH - 0.022)];
  const sl = Math.hypot(...slope);
  const ny = 0.078 / sl;
  for (const s of [-1, 1]) {
    const cx = s * 0.0775;
    const cy = (H - faceH) / 2 - 0.004;
    const pad = (zs: readonly [number, number, number][], off: number) =>
      loft(
        zs.map(([z, kx, ky]) => ({ at: [cx + s * off * 0.8, cy + off * ny, z], rx: kx, ry: ky })),
        { sides: 8, side: [(s * slope[0]) / sl, slope[1] / sl, 0] },
      );
    b.add(
      `pad_${s < 0 ? 'left' : 'right'}`,
      pad(
        [
          [-hl, 0.03, 0.01],
          [-hl + 0.016, 0.047, 0.02],
          [-bz * 0.4, 0.05, 0.024],
          [bz * 0.4, 0.05, 0.024],
          [hl - 0.016, 0.047, 0.02],
          [hl, 0.03, 0.01],
        ],
        0,
      ),
      'pad',
      { shade: s < 0 ? 0.97 : 1 },
    );
    // Seams of the hide cover, and the board joining the bridges.
    const seams = [-0.45, 0, 0.45].map((f) => pad([[f * bz * 1.4 - 0.002, 0.0505, 0.0248], [f * bz * 1.4 + 0.002, 0.0505, 0.0248]], 0));
    b.add(`pad_seams_${s < 0 ? 'left' : 'right'}`, combine(seams), 'pad', { shade: 0.6 });
    const board = box([0.05, 0.009, 2 * bz - T]);
    board.rotateZ(-s * Math.atan2(-slope[1], slope[0]));
    board.translate(s * 0.076, H - faceH - 0.03, 0);
    b.add(`side_board_${s < 0 ? 'left' : 'right'}`, board, 'wood', { shade: 0.85 });
    // Lashing that ties the board to each bridge.
    b.add(
      `lashing_${s < 0 ? 'left' : 'right'}`,
      combine([-1, 1].map((d) => rod([s * 0.052, H - faceH, d * (bz - T)], [s * 0.102, H - faceH - 0.05, d * (bz - T)], 0.006, 4))),
      'leather',
    );
  }

  if (p.straps) {
    const pts = Array.from({ length: 11 }, (_, i) => {
      const a = (i / 10) * Math.PI;
      const drop = Math.sin(a);
      return {
        at: [Math.cos(a) * (0.062 + drop * 0.05), lerp(H - faceH - 0.005, 0.005, Math.min(1, drop * 1.5)), -bz - T / 2 - drop * 0.3] as [number, number, number],
        rx: 0.004,
        ry: 0.008,
      };
    });
    b.add('rear_strap', loft(pts, { sides: 4, side: [0, 1, 0] }), 'leather');
    b.add('strap_toggle', box([0.05, 0.012, 0.012], [0, 0.011, -bz - T / 2 - 0.3]), 'bone');
  }

  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
