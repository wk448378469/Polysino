/**
 * Hezhen dog sled (拖日乞): two runners bent up to a log frame on four posts,
 * decked with willow rods laid lengthwise and tied across with cord, or boards.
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
  version: '0.2.0',
  category: 'vehicles',
  ethnicGroups: ['hezhen'],
  name: { zh: '狗拉雪橇（拖日乞）', en: 'Hezhen dog sled' },
  summary: {
    zh: '赫哲族冬天的交通工具，音译「拖日乞」。两根滑木贴地，端头弯起，上面立四根柱子架起木框，顺着铺一排柳条、用绳横向扎住，也有铺木板的。由几只到十几只狗牵引，领头狗听口令行走转弯；要停时，驾橇人用两根木棍交叉撑地。',
    en: 'The winter transport of the Hezhen. Two runners bend up at the ends; four posts on them carry a log frame, decked with willow rods laid lengthwise and tied across with cord, or with boards. A few dogs to more than a dozen pull it, the lead dog following spoken commands, and the driver stops by bracing two crossed poles against the ground.',
  },
  tags: ['sled', 'dog-sled', 'winter', 'wood', 'transport'],
  dimensions: [0.6, 0.544, 2.7],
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
  runners: {
    type: 'choice',
    default: 'both',
    options: ['both', 'front'],
    optionLabels: { both: { zh: '两端弯起', en: 'Bent at both ends' }, front: { zh: '前半翘起', en: 'Curved up in front' } },
    affects: 'geometry',
    label: { zh: '滑木', en: 'Runners' },
    describe: { zh: '博物馆里的一件两端都有弯木接到木框；《黑龙江志稿》写的是前半翘起、后半贴地。', en: 'A museum sled has bent pieces rising to the frame at both ends; an old gazetteer describes runners that curve up in front and lie flat behind.' },
  },
  deck: {
    type: 'choice',
    default: 'willow',
    options: ['willow', 'boards'],
    optionLabels: { willow: { zh: '柳条', en: 'Willow rods' }, boards: { zh: '木板', en: 'Boards' } },
    affects: 'geometry',
    label: { zh: '铺面', en: 'Deck' },
    describe: { zh: '横梁上铺的材料：顺着橇身放的柳条，或木板。', en: 'What covers the cross beams: willow rods laid lengthwise, or boards.' },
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
    describe: { zh: '捆扎的绳、主绳和颈套。', en: 'Cord lashings, tow line and collars.' },
  },
});

export type HezhenSledParams = ParamValues<typeof params>;

export const presets = {
  standard: {},
  team: { traces: 5 },
  braking: { poles: 'braking' },
  gazetteer: { runners: 'front', deck: 'boards' },
  low: { height: 0.36, deck: 'boards', woodColor: '#7d5c3a', deckColor: '#94744a' },
} satisfies Record<string, Partial<HezhenSledParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  standard: { zh: '平放', en: 'At rest' },
  team: { zh: '五犬套绳', en: 'Five-dog traces' },
  braking: { zh: '停车', en: 'Braking' },
  gazetteer: { zh: '志书所记', en: 'As in the gazetteer' },
  low: { zh: '矮座木板', en: 'Low, boarded' },
};

export function createAsset(input: Partial<HezhenSledParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('deck', p.deckColor).zone('leather', p.leatherColor);

  const L = p.length;
  const both = p.runners === 'both';
  const t = 0.022; // half thickness of a runner
  const rw = 0.035; // half width
  const rx = p.width / 2 - rw;
  const px = rx - 0.02;
  const nose = L / 2;
  const tail = -L / 2;
  const railR = 0.036;
  const railY = p.height - railR; // the top of the frame is the seat height
  const side = (s: number) => (s < 0 ? 'left' : 'right');
  const beamY = railY - 0.05;
  const lash: BufferGeometry[] = [];

  // Where the frame, its end bars and the posts sit along the sled.
  const head = nose - 0.1;
  const flat = L * 0.06; // where the front-curved runner starts to lift
  const curl = p.height + 0.2;
  const frontY = (z: number) => t + (z <= flat ? 0 : curl * Math.pow((z - flat) / (nose - flat), 2.1));
  let meet = flat;
  while (frontY(meet) < railY && meet < nose - 0.05) meet += 0.02;
  const [railA, railB] = both ? [tail, nose] : [tail + L * 0.1 - 0.06, meet];
  const [barA, barB] = both ? [-head + 0.045, head - 0.045] : [railA + 0.05, meet - 0.09];
  const posts: [string, number][] = both ? [['rear', -L * 0.22], ['front', L * 0.2]] : [['rear', tail + L * 0.1 + 0.12], ['front', flat - L * 0.03 - 0.1]];

  for (const s of [-1, 1]) {
    if (both) {
      // Flat on the snow, then a short bend up to the frame at each end.
      const bend = [0, 0.2, 0.45, 0.72, 1].map((k): [number, number] => [head - 0.36 + 0.36 * k, t + (railY - 0.01 - t) * Math.pow(k, 1.6)]);
      const path = [...bend.map(([z, y]): [number, number] => [-z, y]).reverse(), ...bend];
      b.add(`runner_${side(s)}`, loft(path.map(([z, y]) => ({ at: [s * (rx - 0.02 * ((y - t) / (railY - t))), y, z] as Vector3Tuple, rx: rw, ry: t })), { rect: true, side: [1, 0, 0] }), 'wood');
      b.add(`runner_heads_${side(s)}`, combine([-1, 1].map((e) => box([0.06, 0.12, 0.09], [s * (px - 0.025), railY + 0.02, e * head]))), 'wood', { shade: 0.88 });
    } else {
      const zs = [tail, tail + 0.1, flat, ...[0.22, 0.42, 0.6, 0.76, 0.9, 1].map((k) => lerp(flat, nose, k))];
      b.add(
        `runner_${side(s)}`,
        loft(
          zs.map((z, i) => ({ at: [s * rx, frontY(z) + (i === 0 ? 0.015 : 0), z] as Vector3Tuple, rx: rw * (i === zs.length - 1 ? 0.7 : 1), ry: t * (i === 0 || i === zs.length - 1 ? 0.6 : 1) })),
          { rect: true, side: [1, 0, 0] },
        ),
        'wood',
      );
    }
    b.add(`side_rail_${side(s)}`, rod([s * px, railY, railA], [s * (both ? px : rx), railY, railB], railR, 7), 'wood', { shade: 1.08 });
  }

  // Four posts, tied across by two beams that carry the deck.
  for (const [n, z] of posts) {
    for (const s of [-1, 1]) b.add(`post_${n}_${side(s)}`, rod([s * rx, t * 2 - 0.005, z], [s * px, railY, z], 0.024, 6), 'wood', { shade: 0.92 });
    b.add(`cross_beam_${n}`, rod([-rx - 0.02, beamY, z], [rx + 0.02, beamY, z], 0.02, 6), 'wood', { shade: 0.85 });
    if (!both) b.add(`lower_beam_${n}`, rod([-rx + 0.01, t * 2 + 0.07, z], [rx - 0.01, t * 2 + 0.07, z], 0.016, 5), 'wood', { shade: 0.8 });
  }
  b.add('end_bars', combine([barA, barB].map((z) => rod([-px, beamY + 0.002, z], [px, beamY + 0.002, z], 0.018, 6))), 'wood', { shade: 0.85 });
  // The bar the dogs pull on: between the runner heads, or across the raised tips.
  const pull: [number, number] = both ? [railY + 0.045, head] : [frontY(nose - 0.04) + 0.03, nose - 0.04];
  if (both) b.add('head_bars', combine([-1, 1].map((e) => rod([-px, pull[0], e * head], [px, pull[0], e * head], 0.017, 6))), 'wood', { shade: 0.95 });
  else b.add('nose_bar', rod([-rx - 0.03, pull[0], pull[1]], [rx + 0.03, pull[0], pull[1]], 0.018, 6), 'wood', { shade: 0.9 });

  let deckTop: number;
  const rodR = 0.012;
  const rodY = beamY + 0.02 + rodR - 0.008;
  if (p.deck === 'willow') {
    // Rods run the length of the sled between the rails and rest on the beams.
    const n = Math.round((2 * px) / 0.05);
    const half = px - railR - 0.022;
    const at = (i: number) => lerp(-half, half, i / (n - 1));
    const sway = (i: number, j: number) => 0.007 * Math.sin(i * 2.3 + j * 1.9);
    b.add(
      'willow_deck',
      combine(Array.from({ length: n }, (_, i) =>
        loft([0, 0.33, 0.66, 1].map((k, j) => ({ at: [at(i) + sway(i, j), rodY, lerp(barA - 0.03, barB + 0.03, k)] as Vector3Tuple, rx: rodR, ry: rodR })), { sides: 4, side: [1, 0, 0] }),
      )),
      'deck',
    );
    // Cord passes over one rod and under the next, and is wound round both rails.
    for (const k of [0.2, 0.5, 0.8]) {
      const z = lerp(barA, barB, k);
      const pts: Vector3Tuple[] = [[-px, rodY, z], ...Array.from({ length: n }, (_, i): Vector3Tuple => [at(i), rodY + (i % 2 ? -1 : 1) * (rodR + 0.002), z]), [px, rodY, z]];
      lash.push(loft(pts.map((q) => ({ at: q, rx: 0.006, ry: 0.006 })), { sides: 3, side: [0, 0, 1] }));
      for (const s of [-1, 1]) lash.push(rod([s * px, railY, z - 0.012], [s * px, railY, z + 0.012], railR + 0.007, 7));
    }
    deckTop = rodY + rodR - 0.002;
  } else {
    const n = 4;
    const w = (2 * px + 0.06) / n;
    const y = railY + railR;
    const [a, c] = both ? [-head + 0.07, head - 0.07] : [railA, meet - 0.12];
    b.add('board_deck', combine(Array.from({ length: n }, (_, i) => box([w - 0.01, 0.02, c - a], [-px - 0.03 + (i + 0.5) * w, y, (a + c) / 2]))), 'deck');
    // Two bearers between the rails carry the inner boards.
    b.add('deck_bearers', combine(posts.map(([, z]) => box([2 * px, 0.024, 0.05], [0, y - 0.02, z]))), 'wood', { shade: 0.85 });
    deckTop = y + 0.01;
    for (const [, z] of posts) for (const s of [-1, 1]) lash.push(rod([s * (px + 0.004), beamY - 0.035, z], [s * px, beamY - 0.012, z], 0.031, 6));
  }
  b.add('lashings', combine(lash), 'leather', { shade: 1.25 });

  if (p.poles === 'stowed') {
    b.add('braking_poles', combine([-0.05, 0.03].map((x, i) => rod([x, deckTop + 0.012, barA + 0.12 + i * 0.05], [x + 0.06, deckTop + 0.012, barA + 0.12 + Math.min(1.35, barB - barA - 0.2)], 0.017, 5))), 'wood', { shade: 0.75 });
  } else if (p.poles === 'braking') {
    // Crossed in front of the end of the frame and leaning on its bar.
    const [y, z] = both ? pull : [beamY, barB + (p.deck === 'willow' ? 0.04 : 0)];
    const top = railY + 0.5;
    const mid = z + 0.03 - 0.3 + (0.6 * y) / top;
    b.add('braking_poles', combine([-1, 1].map((s) => rod([s * 0.2, 0.012, mid + 0.3], [-s * 0.13, top, mid - 0.3 + s * 0.02], 0.017, 5))), 'wood', { shade: 0.75 });
  }

  if (p.traces > 0) {
    // One leader at the head of the line, the others paired behind.
    const y = 0.016;
    const start: Vector3Tuple = [0, pull[0], pull[1]];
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
