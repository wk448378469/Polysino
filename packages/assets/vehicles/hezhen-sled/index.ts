/**
 * Hezhen dog sled (拖日乞): two runners curling up at the front, four posts on
 * the flat rear half carrying a light frame decked with willow or boards.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center (traces included); the curled front faces +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  lerp,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hezhen-sled',
  version: '0.1.0',
  category: 'vehicles',
  ethnicGroups: ['hezhen'],
  name: { zh: '狗拉雪橇（拖日乞）', en: 'Hezhen dog sled' },
  summary: {
    zh: '赫哲族冬天的交通工具，音译「拖日乞」。两根细木削成的滑木前半翘起上弯，后半贴地处立四根柱子，上面架框，铺柳条或木板。由几只到十几只狗牵引，领头狗听口令行走转弯；要停时，驾橇人用两根木棍交叉撑地。',
    en: 'The winter transport of the Hezhen. Two slender runners curve up at the front; on their flat rear half stand four posts carrying a frame decked with willow rods or boards. A few dogs to more than a dozen pull it, the lead dog following spoken commands, and the driver stops by bracing two crossed poles against the ground.',
  },
  tags: ['sled', 'dog-sled', 'winter', 'wood', 'transport'],
  dimensions: [0.6, 0.73, 2.7],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 2.7,
    min: 2,
    max: 3.8,
    step: 0.1,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '长', en: 'Length' },
    describe: { zh: '滑木全长；地方志著录的一件长 2.7 米，清末记载有长一丈二尺的。', en: 'Overall length. One in a regional record is 2.7 m long; a late Qing account gives twelve feet, close to 4 m.' },
  },
  width: {
    type: 'range',
    default: 0.6,
    min: 0.5,
    max: 0.7,
    step: 0.02,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '宽', en: 'Width' },
    describe: { zh: '两根滑木外侧的距离，约 0.6 米。', en: 'Across the runners, about 0.6 m.' },
  },
  height: {
    type: 'range',
    default: 0.5,
    min: 0.36,
    max: 0.55,
    step: 0.02,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '座高', en: 'Deck height' },
    describe: { zh: '铺面离地的高度；记载有 0.36 米和约 0.5 米两种。', en: 'Height of the deck; 0.36 m and about 0.5 m are both recorded.' },
  },
  deck: {
    type: 'choice',
    default: 'willow',
    options: ['willow', 'boards'],
    optionLabels: { willow: { zh: '柳条', en: 'Willow rods' }, boards: { zh: '木板', en: 'Boards' } },
    affects: 'geometry',
    label: { zh: '铺面', en: 'Deck' },
    describe: { zh: '横梁上铺的材料，柳条或木板。', en: 'What covers the cross beams: willow rods or boards.' },
  },
  poles: {
    type: 'choice',
    default: 'stowed',
    options: ['none', 'stowed', 'braking'],
    optionLabels: {
      none: { zh: '不显示', en: 'None' },
      stowed: { zh: '放在橇上', en: 'On the deck' },
      braking: { zh: '交叉撑地', en: 'Braking' },
    },
    affects: 'geometry',
    label: { zh: '停车棍', en: 'Braking poles' },
    describe: { zh: '两根木棍；停车时交叉插在橇前撑住地面。', en: 'Two poles; crossed and braced against the ground to stop the sled.' },
  },
  traces: {
    type: 'range',
    default: 0,
    min: 0,
    max: 7,
    step: 1,
    affects: 'geometry',
    label: { zh: '套绳（狗数）', en: 'Dog traces' },
    describe: { zh: '橇前铺开的主绳和颈套，每个套一只狗，最前面是领头狗；0 为不显示。', en: 'Tow line and collars laid out in front, one per dog with the leader at the head; 0 hides them.' },
  },
  woodColor: {
    type: 'color',
    default: '#9b7246',
    label: { zh: '木架', en: 'Frame' },
    describe: { zh: '滑木、立柱和横梁的硬杂木。', en: 'Hardwood runners, posts and beams.' },
  },
  deckColor: {
    type: 'color',
    default: '#b79a68',
    label: { zh: '铺面', en: 'Deck' },
    describe: { zh: '柳条或木板。', en: 'Willow rods or boards.' },
  },
  leatherColor: {
    type: 'color',
    default: '#5c4029',
    label: { zh: '皮绳', en: 'Thongs' },
    describe: { zh: '捆扎的皮条、主绳和颈套。', en: 'Lashings, tow line and collars.' },
  },
});

export type HezhenSledParams = ParamValues<typeof params>;

export const presets = {
  standard: {},
  team: { traces: 5 },
  braking: { poles: 'braking' },
  low: { height: 0.36, deck: 'boards', woodColor: '#7d5c3a', deckColor: '#94744a' },
} satisfies Record<string, Partial<HezhenSledParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  standard: { zh: '平放', en: 'At rest' },
  team: { zh: '五犬套绳', en: 'Five-dog traces' },
  braking: { zh: '停车', en: 'Braking' },
  low: { zh: '矮座木板', en: 'Low, boarded' },
};

export function createAsset(input: Partial<HezhenSledParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('deck', p.deckColor).zone('leather', p.leatherColor);

  const L = p.length;
  const t = 0.022; // half thickness of a runner
  const rw = 0.035; // half width
  const rx = p.width / 2 - rw;
  const tail = -L / 2;
  const flat = L * 0.06; // where the runner starts to lift
  const nose = L / 2;
  const curl = p.height + 0.2;
  const runnerY = (z: number) => t + (z <= flat ? 0 : curl * Math.pow((z - flat) / (nose - flat), 2.1));
  const zs = [tail, tail + 0.1, flat, ...[0.22, 0.42, 0.6, 0.76, 0.9, 1].map((k) => lerp(flat, nose, k))];
  for (const s of [-1, 1]) {
    b.add(
      `runner_${s < 0 ? 'left' : 'right'}`,
      loft(
        zs.map((z, i) => ({ at: [s * rx, runnerY(z) + (i === 0 ? 0.015 : 0), z] as Vector3Tuple, rx: rw * (i === zs.length - 1 ? 0.7 : 1), ry: t * (i === 0 || i === zs.length - 1 ? 0.6 : 1) })),
        { rect: true, side: [1, 0, 0] },
      ),
      'wood',
    );
  }

  // Four posts on the flat part, leaning slightly inward, tied by cross beams.
  const z0 = tail + L * 0.1;
  const z1 = flat - L * 0.03;
  const railY = p.height - 0.05;
  const px = rx - 0.02;
  const lash: BufferGeometry[] = [];
  for (const [n, z] of [['rear', z0 + 0.12], ['front', z1 - 0.1]] as const) {
    for (const s of [-1, 1]) {
      b.add(`post_${n}_${s < 0 ? 'left' : 'right'}`, rod([s * rx, t * 2 - 0.005, z], [s * px, railY, z], 0.024, 6), 'wood', { shade: 0.92 });
      lash.push(rod([s * px, railY - 0.035, z], [s * px, railY - 0.012, z], 0.031, 6));
    }
    b.add(`cross_beam_${n}`, rod([-rx - 0.01, railY - 0.06, z], [rx + 0.01, railY - 0.06, z], 0.02, 6), 'wood', { shade: 0.85 });
    b.add(`lower_beam_${n}`, rod([-rx + 0.01, t * 2 + 0.07, z], [rx - 0.01, t * 2 + 0.07, z], 0.016, 5), 'wood', { shade: 0.8 });
  }
  // Side rails run forward until they meet the rising runners.
  let meet = flat;
  while (runnerY(meet) < railY && meet < nose - 0.05) meet += 0.02;
  for (const s of [-1, 1]) {
    b.add(`side_rail_${s < 0 ? 'left' : 'right'}`, rod([s * px, railY, z0 - 0.06], [s * rx, railY, meet], 0.02, 6), 'wood');
    lash.push(rod([s * rx, railY - 0.012, meet - 0.05], [s * rx, railY + 0.012, meet - 0.005], 0.034, 5));
  }
  b.add('nose_bar', rod([-rx - 0.03, runnerY(nose - 0.04) + 0.03, nose - 0.04], [rx + 0.03, runnerY(nose - 0.04) + 0.03, nose - 0.04], 0.018, 6), 'wood', { shade: 0.9 });

  const deckLen = meet - 0.12 - z0;
  const dy = railY + 0.028;
  if (p.deck === 'willow') {
    const n = Math.min(34, Math.round(deckLen / 0.055));
    b.add(
      'willow_deck',
      combine(Array.from({ length: n }, (_, i) => {
        const z = z0 + (i + 0.5) * (deckLen / n);
        const o = (i % 2) * 0.02;
        return rod([-px - 0.05 + o, dy, z], [px + 0.03 + o, dy, z], 0.013, 4);
      })),
      'deck',
    );
  } else {
    const n = 4;
    const w = (2 * px + 0.06) / n;
    b.add('board_deck', combine(Array.from({ length: n }, (_, i) => box([w - 0.01, 0.02, deckLen], [-px - 0.03 + (i + 0.5) * w, dy, z0 + deckLen / 2]))), 'deck');
  }
  b.add('lashings', combine(lash), 'leather');

  if (p.poles === 'stowed') {
    b.add('braking_poles', combine([-0.05, 0.03].map((x, i) => rod([x, dy + 0.035, z0 + 0.04 + i * 0.05], [x + 0.06, dy + 0.035, z0 + Math.min(1.35, deckLen)], 0.017, 5))), 'wood', { shade: 0.75 });
  } else if (p.poles === 'braking') {
    const z = meet - 0.02;
    b.add('braking_poles', combine([-1, 1].map((s) => rod([s * 0.2, 0.012, z + 0.3], [-s * 0.13, railY + 0.5, z - 0.3 + s * 0.02], 0.017, 5))), 'wood', { shade: 0.75 });
  }

  if (p.traces > 0) {
    // One leader at the head of the line, the others paired behind.
    const y = 0.016;
    const start: Vector3Tuple = [0, runnerY(nose - 0.04) + 0.03, nose - 0.04];
    const rows = Math.ceil((p.traces - 1) / 2);
    const end = nose + 0.9 + rows * 0.75;
    b.add('tow_line', combine([rod(start, [0, y, nose + 0.7], 0.011, 4), rod([0, y, nose + 0.69], [0, y, end], 0.011, 4)]), 'leather');
    const collar = (cx: number, cz: number) =>
      loft(
        Array.from({ length: 9 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return { at: [cx + Math.sin(a) * 0.1, y, cz + Math.cos(a) * 0.13] as Vector3Tuple, rx: 0.014, ry: 0.012 };
        }),
        { sides: 4, side: [0, 1, 0] },
      );
    const parts = [collar(0, end + 0.13)];
    for (let i = 0; i < p.traces - 1; i++) {
      const s = i % 2 ? 1 : -1;
      const z = nose + 0.95 + Math.floor(i / 2) * 0.75;
      parts.push(collar(s * 0.28, z + 0.3), rod([0, y, z - 0.1], [s * 0.25, y, z + 0.19], 0.008, 4));
    }
    b.add('collars', combine(parts), 'leather', { shade: 1.25 });
  }

  b.centerOnGround({ x: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
