/**
 * Dong drum tower (侗族鼓楼): a timber tower of many stacked eaves standing at
 * the center of a Dong village, with an open hearth hall at its foot and the
 * drum hung in the crown.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the entrance steps face +Z.
 */
import type { BufferGeometry } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  lathe,
  lerp,
  loft,
  polygonCap,
  polygonCorner,
  polygonEave,
  polygonSide,
  polygonWall,
  quadMesh,
  resolveParams,
  ring,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'dong-drum-tower',
  version: '0.3.1',
  category: 'architecture',
  ethnicGroups: ['dong'],
  name: { zh: '侗族鼓楼', en: 'Dong drum tower' },
  summary: {
    zh: '黔东南的侗寨里，密檐鼓楼一层层向上收拢。贵州黎平肇兴有五座鼓楼，楼下的长凳围着火塘，村民在这里议事、对歌。抬头看宝顶下的小阁，细腰长鼓悬在横梁下，过去击鼓可以召集寨民。各地鼓楼的檐层、平面和安鼓方式各有变化。',
    en: 'In southeastern Guizhou, the eaves of a Dong drum tower draw closer together as they rise. Zhaoxing village in Liping has five drum towers. Villagers meet and sing around the hearth. In this model, a long waisted drum hangs from a beam in the upper loft. Its sound once called people together. Plans, tiers and drum fittings vary by locality.',
  },
  tags: ['贵州', '肇兴', '密檐', '牛皮鼓', '木构', 'architecture', 'tower', 'wood', 'village', 'guizhou', 'guangxi', 'ich'],
  dimensions: [11.276, 18.35, 11.938],
  triangleBudget: 5000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  eaves: {
    type: 'range',
    default: 11,
    min: 5,
    max: 15,
    step: 2,
    affects: 'geometry',
    label: { zh: '重檐层数', en: 'Tiers of eaves' },
    describe: { zh: '含宝顶的檐层总数，侗族鼓楼取单数。', en: 'Tiers of eaves including the crown roof; always an odd number.' },
  },
  plan: {
    type: 'choice',
    default: 'octagon',
    options: ['octagon', 'square', 'changing'],
    optionLabels: {
      octagon: { zh: '八角', en: 'Eight-sided' },
      square: { zh: '四角', en: 'Four-sided' },
      changing: { zh: '四角变八角', en: 'Four turning to eight' },
    },
    affects: 'geometry',
    label: { zh: '平面', en: 'Plan' },
    describe: { zh: '檐角的数目。「变角」鼓楼下部为四角，上部转为八角。', en: 'Number of corners of the eaves. A "changing" tower is four-sided below and eight-sided above.' },
  },
  honeycomb: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '蜂窝斗拱', en: 'Honeycomb brackets' },
    describe: { zh: '宝顶下层层挑出的密集斗拱，状如蜂窝。', en: 'The dense brackets flaring out beneath the crown roof like a honeycomb.' },
  },
  hearth: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '火塘', en: 'Hearth' },
    describe: { zh: '底层中央的火塘。', en: 'The hearth at the center of the open hall.' },
  },
  painted: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '檐板彩绘', en: 'Painted frieze' },
    describe: { zh: '底层檐下封檐板上的彩绘。', en: 'Painting on the boards beneath the first eave.' },
  },
  woodColor: {
    type: 'color',
    default: '#5e3c27',
    label: { zh: '木色', en: 'Wood' },
    describe: { zh: '杉木柱、板的颜色。', en: 'Fir posts and boards.' },
  },
  roofColor: {
    type: 'color',
    default: '#4f5356',
    label: { zh: '瓦色', en: 'Roof tiles' },
    describe: { zh: '青瓦的颜色。', en: 'Color of the grey tiles.' },
  },
  trimColor: {
    type: 'color',
    default: '#ebe6d8',
    label: { zh: '白檐', en: 'White trim' },
    describe: { zh: '涂白的封檐板、屋脊和翘角。', en: 'The whitened eave boards, ridges and upturned corners.' },
  },
  stoneColor: {
    type: 'color',
    default: '#8e8b82',
    label: { zh: '石台', en: 'Stone' },
    describe: { zh: '台基和台阶的颜色。', en: 'Color of the platform and steps.' },
  },
});

export type DongDrumTowerParams = ParamValues<typeof params>;

export const presets = {
  octagon: {},
  square: { plan: 'square', eaves: 9 },
  changing: { plan: 'changing', eaves: 13, roofColor: '#5b5d5c' },
  small: { eaves: 5, honeycomb: false, painted: false, woodColor: '#6f4a30' },
} satisfies Record<string, Partial<DongDrumTowerParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  octagon: { zh: '八角十一重檐', en: 'Eight-sided, eleven tiers' },
  square: { zh: '四角九重檐', en: 'Four-sided, nine tiers' },
  changing: { zh: '四角变八角', en: 'Four turning to eight' },
  small: { zh: '小鼓楼', en: 'Small tower' },
};

export function createAsset(input: Partial<DongDrumTowerParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('roof', p.roofColor)
    .zone('trim', p.trimColor)
    .zone('stone', p.stoneColor)
    .zone('paint_red', '#a5352b')
    .zone('paint_blue', '#2f6a86')
    .zone('drum', '#ac492a')
    .zone('drum_hide', '#e3bb7d')
    .zone('sling', '#c48a42')
    .zone('shadow', '#1c1511');

  const eaves = Math.max(5, 2 * Math.round((p.eaves - 1) / 2) + 1);
  const body = eaves - 1; // the last tier is the crown roof
  const sidesOf = (i: number) => (p.plan === 'square' || (p.plan === 'changing' && i < 3) ? 4 : 8);
  const n0 = sidesOf(0);
  const k0 = n0 === 4 ? 0.86 : 1; // a square of the same apothem reaches much further at its corners
  const floor = 0.45;
  const hall = 3.4;
  const yFirst = floor + hall;
  const step = (i: number) => lerp(0.98, 0.8, i / Math.max(1, body - 1));
  const ys: number[] = [yFirst];
  for (let i = 1; i <= body; i++) ys.push(ys[i - 1]! + step(i - 1));
  // The crown is narrower than the eave below it: about two fifths of the lowest eave.
  const crownA = 1.1;
  const outer = (i: number) => {
    const t = i / Math.max(1, body - 1);
    const a = lerp(5.1, 2.5, t ** 0.9);
    return k0 * a; // one scale for the whole tower, so no tier overhangs the wall below
  };
  const wallA = (i: number) => (i + 1 < body ? outer(i + 1) - 0.55 : crownA);

  // Stone platform and steps
  const plat = 5.5 * k0;
  b.add('platform', combine([polygonWall(n0, plat, plat, 0, floor), polygonCap(n0, plat, floor)]), 'stone');
  b.add('steps', combine([0, 1].map((k) => box([3.2, 0.15 * (k + 1), 0.4], [0, 0.075 * (k + 1), plat + 0.4 * (2 - k) - 0.2]))), 'stone', { shade: 0.9 });

  // Open hall: four main pillars inside, a ring of eave posts outside
  const postA = 4.0 * k0;
  const ceiling = yFirst + 0.11;
  const posts: BufferGeometry[] = [];
  const corners = Array.from({ length: n0 }, (_, i) => polygonCorner(n0, i, postA, 0));
  const outerPosts = n0 === 4 ? corners.flatMap((_, i) => [0, 1 / 3, 2 / 3].map((t) => polygonSide(4, i, t, postA, 0))) : corners;
  for (const [x, , z] of outerPosts) posts.push(rod([x, floor, z], [x, ceiling, z], 0.17, 6));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) posts.push(rod([sx * 1.5, floor, sz * 1.5], [sx * 1.5, ceiling + 0.4, sz * 1.5], 0.24, 8));
  b.add('posts', combine(posts), 'wood', { shade: 0.85 });
  // Benches with low backs along every side but the entrance
  const seatSides = (i: number) => i !== 0;
  const benchA = postA - 0.05;
  b.add('benches', combine([
    polygonWall(n0, benchA, benchA - 0.45, floor + 0.45, floor + 0.45, { keep: seatSides }),
    polygonWall(n0, benchA - 0.45, benchA - 0.45, floor, floor + 0.45, { keep: seatSides, inward: true }),
    polygonWall(n0, benchA + 0.03, benchA + 0.03, floor + 0.45, floor + 1.0, { keep: seatSides, inward: true }),
    polygonWall(n0, benchA + 0.1, benchA + 0.1, floor, floor + 1.0, { keep: seatSides }),
  ]), 'wood', { shade: 1.1 });
  // Frieze under the first eave, ceiling over the hall
  const friezeA = postA + 0.08;
  // It runs out to the underside of the first eave and closes the gap behind the frieze.
  const meet = wallA(0) + (outer(0) - wallA(0)) * (0.04 / 0.29) + 0.02;
  b.add('hall_ceiling', polygonCap(n0, Math.max(postA + 0.1, meet), ceiling, true), 'shadow', { shade: 1.6 });
  const base = yFirst - .85;
  if (p.painted) {
    // Partition the frieze itself, keeping the paint on the board.
    const trim: BufferGeometry[] = [
      polygonWall(n0, friezeA, friezeA, base, base + .13),
      polygonWall(n0, friezeA, friezeA, base + .65, ceiling),
    ];
    const panels: BufferGeometry[][] = [[], []];
    for (let i = 0; i < n0; i++) {
      const parts = n0 === 4 ? 4 : 2;
      const panel = (from: number, to: number) => quadMesh([[
        polygonSide(n0, i, from, friezeA, base + .13), polygonSide(n0, i, to, friezeA, base + .13),
        polygonSide(n0, i, to, friezeA, base + .65), polygonSide(n0, i, from, friezeA, base + .65),
      ]]);
      let start = 0;
      for (let k = 0; k < parts; k++) {
        const edge = (k + .12) / parts;
        trim.push(panel(start, edge));
        start = (k + .88) / parts;
        panels[(i + k) % 2]!.push(panel(edge, start));
      }
      trim.push(panel(start, 1));
    }
    b.add('frieze', combine(trim), 'trim', { shade: .95 });
    b.add('frieze_paint_red', combine(panels[0]!), 'paint_red');
    b.add('frieze_paint_blue', combine(panels[1]!), 'paint_blue');
  } else b.add('frieze', polygonWall(n0, friezeA, friezeA, base, ceiling), 'trim', { shade: .95 });
  if (p.hearth) {
    b.add('hearth', ring(0.55, 0.8, floor, floor + 0.16, 8), 'stone', { shade: 0.75 });
    b.add('hearth_ash', polygonCap(8, 0.56, floor + 0.06), 'shadow');
  }

  // Stacked eaves, each with its wall rising to the next one
  const tiles: BufferGeometry[] = [];
  const boards: BufferGeometry[] = [];
  const soffits: BufferGeometry[] = [];
  const ridges: BufferGeometry[] = [];
  const walls: BufferGeometry[] = [];
  for (let i = 0; i < body; i++) {
    const n = sidesOf(i);
    const y0 = ys[i]!;
    const y1 = y0 + 0.5;
    const e = polygonEave({ sides: n, outer: outer(i), inner: wallA(i), y0, y1, lift: 0.26, board: 0.14, ridge: 0.06 });
    tiles.push(e.tiles);
    boards.push(e.board!);
    soffits.push(e.soffit);
    ridges.push(...e.ridges);
    const nNext = i + 1 < body ? sidesOf(i + 1) : 8;
    if (nNext !== n) walls.push(polygonCap(n, wallA(i) + 0.02, y1 - 0.01)); // ledge where four corners turn to eight
    walls.push(polygonWall(nNext, wallA(i), wallA(i), y1 - 0.02, ys[i + 1]! + (i + 1 < body ? .15 : 0)));
  }
  b.add('eave_tiles', combine(tiles), 'roof');
  b.add('eave_boards', combine(boards), 'trim');
  b.add('eave_soffits', combine(soffits), 'wood', { shade: 0.62 });
  b.add('eave_ridges', combine(ridges), 'trim', { shade: 1.05 });
  b.add('tier_walls', combine(walls), 'wood', { shade: 0.78 });

  // Crown: an open drum loft, the honeycomb brackets and a pointed roof
  const yc = ys[body]!;
  const loftTop = yc + 1.44;
  const crown: BufferGeometry[] = [
    polygonWall(8, crownA, crownA, yc, yc + .35),
    polygonWall(8, crownA, crownA, loftTop - .18, loftTop),
  ];
  const inner = crownA - .1;
  b.add('loft_parapet', combine([
    polygonWall(8, inner, inner, yc, yc + .35, { inward: true }),
    polygonWall(8, crownA, inner, yc + .35, yc + .35),
    polygonWall(8, inner, inner, loftTop - .18, loftTop, { inward: true }),
    polygonWall(8, inner, crownA, loftTop - .18, loftTop - .18),
  ]), 'wood', { shade: .85 });
  for (let i = 0; i < 8; i++) {
    const [x, , z] = polygonCorner(8, i, crownA - 0.04, 0);
    // Both ends are let into the timber rings.
    crown.push(polygonWall(4, .049, .049, yc + .3, loftTop - .1).translate(x, 0, z));
  }
  b.add('crown_loft', combine(crown), 'wood', { shade: 0.95 });
  b.add('loft_floor', polygonCap(8, crownA, yc), 'wood');
  // The crossbeam spans two opposite posts on the octagonal loft.
  const beamZ = (crownA - .04) * Math.tan(Math.PI / 8);
  const beamY = loftTop - .18;
  const drumY = yc + .735;
  const K = .8; // the drum hangs clear of the posts
  b.add('drum_beam', box([2 * crownA, .14, .16], [0, beamY, beamZ]), 'wood');
  const horizontal = (g: BufferGeometry) => g.scale(K, K, K).rotateZ(-Math.PI / 2).translate(0, drumY, beamZ);
  b.add('drum', horizontal(lathe([[.32, -.82], [.26, -.49], [.19, 0], [.26, .49], [.32, .82]], 10)), 'drum');
  for (const side of [-1, 1]) {
    const key = side < 0 ? 'left_' : 'right_';
    const skin = lathe([[.32, .82], [.33, .86], [0, .86]], 10);
    if (side < 0) skin.rotateX(Math.PI);
    b.add(key + 'drumhead', horizontal(skin), 'drum_hide');
    const x = side * .49, drop = beamY - drumY - .25 * K;
    b.add(key + 'drum_band', horizontal(ring(.247, .282, x - .04, x + .04, 10)), 'sling');
    b.add(key + 'drum_strap', box([.06, drop, .05],
      [x * K, beamY - drop / 2, beamZ]), 'sling');
  }
  let yr = loftTop;
  let roofA = crownA + 0.2;
  if (p.honeycomb) {
    const bands: BufferGeometry[][] = [[], []];
    for (let k = 0; k < 3; k++) {
      const [a0, a1] = [crownA + k * .2, crownA + (k + 1) * .2];
      bands[k % 2]!.push(polygonWall(8, a0, a1, yr, yr + 0.3), polygonWall(8, a1, a1 - 0.06, yr + 0.3, yr + 0.3));
      yr += 0.3;
    }
    b.add('honeycomb_a', combine(bands[0]!), 'trim', { shade: 0.88 });
    b.add('honeycomb_b', combine(bands[1]!), 'paint_red', { shade: 0.95 });
    roofA = crownA + .7;
  }
  const seat = p.honeycomb ? crownA + .6 : crownA;
  b.add('roof_seat', combine([polygonWall(8, seat, seat, yr, yr + (p.honeycomb ? .37 : .45)), polygonCap(8, seat, yr, true)]), 'wood');
  const cr = polygonEave({ sides: 8, outer: roofA + .4, inner: .42, y0: yr + .15, y1: yr + 1.15, lift: .26, board: 0.14, ridge: 0.06 });
  const tip = polygonEave({ sides: 8, outer: .42, inner: .02, y0: yr + 1.15, y1: yr + 1.85, board: 0 });
  b.add('crown_roof', combine([cr.tiles, tip.tiles]), 'roof', { shade: 1.05 });
  b.add('crown_board', cr.board!, 'trim');
  b.add('crown_soffit', cr.soffit, 'wood', { shade: 0.62 });
  b.add('crown_ridges', combine(cr.ridges), 'trim', { shade: 1.05 });
  const yt = yr + 1.76;
  b.add('finial', combine([
    lathe([[0, yt], [0.16, yt + 0.08], [0.18, yt + 0.22], [0.1, yt + 0.34], [0.14, yt + 0.44], [0.13, yt + 0.58], [0.04, yt + 0.68], [0, yt + 0.7]], 8),
    loft([{ at: [0, yt + 0.66, 0], rx: 0.03, ry: 0.03 }, { at: [0, yt + 1.5, 0], rx: 0.004, ry: 0.004 }], { sides: 4, capStart: false }),
  ]), 'trim', { shade: 0.8 });

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
