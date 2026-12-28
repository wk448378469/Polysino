/**
 * Hani mushroom house (哈尼族蘑菇房): an adobe house on a stone footing. A layer
 * of packed earth seals the living floor, and a thick thatched roof stands clear
 * above it on poles. The side wing and the porch have flat earthen roofs for
 * drying grain. Sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The porch faces +Z.
 */
import { type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeSide, lathe, openWall, quadMesh, resolveParams, rock, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hani-mushroom-house', version: '0.3.0', category: 'dwellings', ethnicGroups: ['hani'],
  name: { zh: '哈尼族蘑菇房', en: 'Hani mushroom house' },
  summary: {
    zh: '哈尼古歌里说，先祖见大地上的蘑菇不怕风雨，就比着样子盖起了房子。底层关牲口，中层围着火塘住人，顶上先封一层泥，再架起厚厚的草顶，中间存粮，也能防火。矮处的平顶便是晒谷的场子。',
    en: 'An old Hani song says that the ancestors saw mushrooms stand up to wind and rain, and built their houses in the same shape. Animals stay below and the family lives around the hearth above them. A layer of earth seals that floor against fire, and grain is kept between it and the thick thatch. The low flat roofs serve as drying grounds.',
  },
  tags: ['云南', '红河', '元阳', '茅草顶', '土基墙', '火塘', '晒台', 'Yunnan', 'Honghe', 'Yuanyang', 'thatch', 'adobe', 'hearth', 'terrace'],
  dimensions: [10.837, 9.105, 9.482], triangleBudget: 3500, license: 'CC-BY-4.0',
};

export const params = defineParams({
  roof: {
    type: 'choice', default: 'four', options: ['four', 'two', 'flat'], affects: 'geometry',
    label: { zh: '屋顶', en: 'Roof' },
    optionLabels: { four: { zh: '四面草顶', en: 'Four slopes' }, two: { zh: '两面草顶', en: 'Two slopes' }, flat: { zh: '平土顶', en: 'Flat earth' } },
    describe: { zh: '四面或前后两面铺草，或像土掌房那样只留平土顶。', en: 'Thatch on four sides or on front and back only, or a flat earthen roof without thatch.' },
  },
  openRoof: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '揭开屋顶', en: 'Lift the roof' },
    describe: { zh: '拿掉正房的屋顶，看中层的三间屋和火塘。', en: 'Take the roof off the main house to see its three rooms and the hearth.' },
  },
  grain: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '晒谷', en: 'Drying grain' },
    describe: { zh: '摊在平顶上晾晒的谷子。', en: 'Grain spread out to dry on the flat roofs.' },
  },
  wallColor: { type: 'color', default: '#c08d55', label: { zh: '土墙', en: 'Adobe' }, describe: { zh: '土基砌的墙和泥封的平顶。', en: 'Adobe walls and earthen roofs.' } },
  roofColor: { type: 'color', default: '#8b7a60', label: { zh: '草顶', en: 'Thatch' }, describe: { zh: '茅草，新的发黄，旧的发灰。', en: 'Thatch, golden when new and grey with age.' } },
  woodColor: { type: 'color', default: '#5f4430', label: { zh: '木构', en: 'Timber' }, describe: { zh: '门、柱、梁和木梯。', en: 'Doors, posts, beams and ladder.' } },
});

export type HaniMushroomHouseParams = ParamValues<typeof params>;
export const presets = {
  four: {}, two: { roof: 'two' }, flat: { roof: 'flat' }, fresh: { roofColor: '#c49a52', wallColor: '#c48a55' }, inside: { openRoof: true },
} satisfies Record<string, Partial<HaniMushroomHouseParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  four: { zh: '四面草顶', en: 'Four slopes' }, two: { zh: '两面草顶', en: 'Two slopes' }, flat: { zh: '平顶土掌房', en: 'Flat roof' },
  fresh: { zh: '新铺茅草', en: 'Fresh thatch' }, inside: { zh: '看看屋里', en: 'Look inside' },
};

const N = 20;
/** Rounded rectangle, half sizes a and b, around the middle of the main house. */
const loop = (cx: number, cz: number, a: number, b: number, y: number): Vector3Tuple[] => Array.from({ length: N }, (_, i) => {
  const q = (i + .5) / N * Math.PI * 2, s = Math.sin(q), c = Math.cos(q);
  return [cx + a * Math.sign(s) * Math.abs(s) ** .25, y, cz + b * Math.sign(c) * Math.abs(c) ** .25];
});

export function createAsset(input: Partial<HaniMushroomHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wall', p.wallColor).zone('roof', p.roofColor).zone('wood', p.woodColor)
    .zone('stone', '#8d8678').zone('fire', '#d9702c').zone('grain', '#d3a445');
  // Main house x -5 to 1.8, z -4 to 2.2; wing to its right; porch in front.
  const X0 = -5, X1 = 1.8, Z0 = -4, Z1 = 2.2, T = .4, F = .5, FLOOR = 2.5, TOP = 4.8, WING = 4.2, EX = 5, EZ = -2.4, PZ = 4;
  const CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2;

  const doorL = [CX, 1.2] as const, doorW = [2.75, .9] as const;
  b.add('stone_footing', combine([
    ...openWall('x', Z1 - T / 2, X0 - .06, X1 + .06, 0, F, T + .12, [[...doorL, 0, F]]), ...openWall('x', Z0 + T / 2, X0 - .06, X1 + .06, 0, F, T + .12),
    ...[X0 + T / 2, X1 - T / 2].flatMap(x => openWall('z', x, Z0 + T + .06, Z1 - T - .06, 0, F, T + .12)),
    ...openWall('x', Z1 - T / 2, X1 + .06, EX + .06, 0, F, T + .12, [[...doorW, 0, F]]), ...openWall('x', EZ + T / 2, X1 + .06, EX + .06, 0, F, T + .12),
    ...openWall('z', EX - T / 2, EZ + T + .06, Z1 - T - .06, 0, F, T + .12),
    ...[-4.75, -2.6, -.6, 1.55].map(x => box([.42, .3, .42], [x, .15, PZ - .2])),
  ]), 'stone');
  const h = TOP - F, w = WING - F;
  b.add('main_walls', combine([
    ...openWall('x', Z1 - T / 2, X0, X1, F, h, T, [[-4, .6, 2.75, 3.4], [...doorL, 0, 1.5], [.7, .95, FLOOR - F, FLOOR - F + 1.85]]),
    ...openWall('x', Z0 + T / 2, X0, X1, F, h, T), ...openWall('z', X1 - T / 2, Z0 + T, Z1 - T, F, h, T),
    ...openWall('z', X0 + T / 2, Z0 + T, Z1 - T, F, h, T, [[CZ, .6, 2.75, 3.35]]),
  ]), 'wall');
  b.add('wing_walls', combine([
    ...openWall('x', Z1 - T / 2, X1, EX, F, w, T, [[...doorW, 0, 1.4], [4.05, .5, 2.4, 2.95]]), ...openWall('x', EZ + T / 2, X1, EX, F, w, T),
    ...openWall('z', EX - T / 2, EZ + T, Z1 - T, F, w, T),
  ]), 'wall', { shade: .95 });

  // A scatter of adobe blocks shows between the mud joints.
  const bricks: Vector3Tuple[][] = [], bw = .19, bh = .075;
  for (let i = 0; i < 60; i++) {
    const u = (i * .618034) % 1, y = F + .15 + Math.round((((i * .754878) % 1) * (h - .5)) / .2) * .2, e = .004;
    const face = i % 3;
    if (face === 0) { const z = Z0 + .4 + u * 5.4; if (Math.abs(z - CZ) > .7) bricks.push([[X0 - e, y, z - bw], [X0 - e, y, z + bw], [X0 - e, y + bh * 2, z + bw], [X0 - e, y + bh * 2, z - bw]]); }
    else if (face === 1) { const x = X0 + .4 + u * 6; bricks.push([[x + bw, y, Z0 - e], [x - bw, y, Z0 - e], [x - bw, y + bh * 2, Z0 - e], [x + bw, y + bh * 2, Z0 - e]]); }
    else { const x = X0 + .3 + u * 6.2; if (y > 2.75 && Math.abs(x + 4) > .65 && Math.abs(x - .7) > .8) bricks.push([[x - bw, y, Z1 + e], [x + bw, y, Z1 + e], [x + bw, y + bh * 2, Z1 + e], [x - bw, y + bh * 2, Z1 + e]]); }
  }
  b.add('adobe_blocks', quadMesh(bricks), 'wall', { shade: .84 });

  // Porch and wing: beams, then flat roofs of packed earth.
  b.add('porch_frame', combine([
    ...[-4.75, -2.6, -.6, 1.55].map(x => rod([x, .28, PZ - .2], [x, 2.12, PZ - .2], .1, 7)),
    box([X1 - X0 + .1, .2, .2], [CX, 2.2, PZ - .2]),
    ...Array.from({ length: 9 }, (_, i) => box([.1, .12, PZ + .18 - Z1 + .1], [X0 + .2 + i * .8, 2.33, (PZ + .18 + Z1 - .1) / 2])),
  ]), 'wood');
  b.add('flat_terraces', combine([
    box([X1 - X0 + .1, .18, PZ + .1 - Z1], [CX, FLOOR - .07, (PZ + .1 + Z1) / 2]),
    box([EX + .15 - X1, .22, Z1 - EZ + .3], [(EX + .15 + X1) / 2, WING + .11, (Z1 + EZ) / 2]),
  ]), 'wall', { shade: 1.1 });

  const z = Z1 - .15;
  b.add('doors', combine([
    ...[-1, 1].map(k => box([.59, 1.98, .06], [CX + k * .3, .99, z])), box([.88, 1.88, .06], [doorW[0], .94, z]), box([.93, 1.83, .06], [.7, FLOOR + .92, z]),
    box([1.5, .14, .2], [CX, 2.03, Z1 - .08]), box([1.2, .12, .2], [doorW[0], 1.93, Z1 - .08]), box([1.2, .1, .2], [.7, FLOOR + 1.87, Z1 - .08]),
    ...[[-4, F + 3.075, .6, .65], [4.05, F + 2.675, .5, .55]].flatMap(([x, y, ww, hh]) => [-1, 0, 1].map(k => box([.05, hh!, .05], [x! + k * ww! * .3, y!, z]))),
    ...[-1, 0, 1].map(k => box([.05, .6, .05], [X0 + .15, F + 3.05, CZ + k * .18])),
  ]), 'wood', { shade: .85 });
  const rail = (x: number): BufferGeometry => rod([x, .02, PZ + .75], [x, 3.1, PZ + .02], .045, 5);
  b.add('ladder', combine([rail(-4.3), rail(-3.8), ...Array.from({ length: 8 }, (_, i) => {
    const q = (i + 1) / 9; return rod([-4.34, .02 + q * 3.08, PZ + .75 - q * .73], [-3.76, .02 + q * 3.08, PZ + .75 - q * .73], .03, 4);
  })]), 'wood');

  // The living floor: boards, two partitions and the square hearth.
  const wi = X1 - X0 - 2 * T, di = Z1 - Z0 - 2 * T;
  b.add('living_floor', box([wi + .1, .1, di + .1], [CX, FLOOR - .05, CZ]), 'wood', { shade: 1.25 });
  b.add('partitions', combine([-1, 1].flatMap(k => openWall('z', CX + k * 1.35, Z0 + T, Z1 - T, FLOOR, 2.1, .07, [[.6, .8, 0, 1.75]]))), 'wood', { shade: 1.1 });
  b.add('hearth', box([1.1, .1, 1.1], [CX, FLOOR + .05, CZ - .2]), 'wall', { shade: .7 });
  b.add('hearth_stones', combine([0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3; return rock(.11, i + 3).translate(CX + Math.sin(a) * .26, FLOOR + .17, CZ - .2 + Math.cos(a) * .26); })), 'stone');
  b.add('fire', lathe([[0, FLOOR + .08], [.14, FLOOR + .08], [.09, FLOOR + .2], [0, FLOOR + .34]], 6).translate(CX, 0, CZ - .2), 'fire');

  if (!p.openRoof) {
    b.add('earth_loft', box([X1 - X0 + .16, .2, Z1 - Z0 + .16], [CX, TOP + .1, CZ]), 'wall', { shade: 1.1 });
    const R = TOP + .2;
    if (p.roof !== 'flat') {
      const poles: BufferGeometry[] = [-1, 1].flatMap(i => [-1, 1].map(j => rod([CX + i * 1.6, R - .02, CZ + j * 2.7], [CX + i * 1.6, R + .8, CZ + j * 2.7], .07, 6)));
      if (p.roof === 'four') {
        const prof: [number, number, number][] = [[3.9, 3.6, -.3], [4.1, 3.8, -.12], [3.85, 3.55, .4], [2.85, 2.5, 1.7], [1.5, 1.05, 2.95], [.6, .24, 3.5]];
        const inner: [number, number, number][] = [[2.5, 2.15, 1.3], [.9, .45, 2.75]];
        const outer = prof.map(([a, c, y]) => loop(CX, CZ, a, c, R + y)), under = inner.map(([a, c, y]) => loop(CX, CZ, a, c, R + y));
        const quads: Vector3Tuple[][] = [];
        const skin = (lo: Vector3Tuple[], hi: Vector3Tuple[], out: boolean) => { for (let i = 0; i < N; i++) { const j = (i + 1) % N, q = [lo[i]!, lo[j]!, hi[j]!, hi[i]!]; quads.push(out ? q : q.reverse()); } };
        outer.slice(1).forEach((o, i) => skin(outer[i]!, o, true));
        skin(outer[0]!, under[0]!, false); skin(under[0]!, under[1]!, false);
        const cap = (l: Vector3Tuple[], up: boolean) => triMesh(l.map((q, i) => { const c: Vector3Tuple = [CX, q[1], CZ], n = l[(i + 1) % N]!; return up ? [c, q, n] : [c, n, q]; }));
        b.add('thatch', combine([quadMesh(quads), cap(outer.at(-1)!, true), cap(under[1]!, false)]), 'roof');
        // Split bamboo tied round the thatch keeps the wind from lifting it.
        const tie = (a: number, c: number, y: number) => { const l = loop(CX, CZ, a, c, R + y); return l.map((q, i) => rod(q, l[(i + 1) % N]!, .035, 3)); };
        b.add('thatch_ties', combine([...tie(3.37, 3.05, 1.05), ...tie(2.19, 1.79, 2.33)]), 'wood', { shade: 1.3 });
        poles.push(...[-1, 1].map(k => rod([CX + k * 3, R - .02, CZ], [CX + k * 3, R + .8, CZ], .07, 6)), rod([CX, R - .02, CZ], [CX, R + 2.85, CZ], .08, 6));
      } else {
        const half: Point2[] = [[3.6, -.25], [3.85, -.05], [3.62, .4], [1.9, 2.15], [.35, 3.6]];
        b.add('thatch', extrudeSide([...half, ...half.slice().reverse().map(([u, v]): Point2 => [-u, v]), [0, 3.25]].map(([u, v]): Point2 => [u!, v!]), 7.9).translate(CX, R, CZ), 'roof');
        b.add('thatch_ties', combine([[2.76, 1.29], [1.12, 2.89]].flatMap(([u, v]) => [-1, 1].map(k => rod([CX - 4, R + v!, CZ + k * u!], [CX + 4, R + v!, CZ + k * u!], .04, 4)))), 'wood', { shade: 1.3 });
        for (const k of [-1, 1]) poles.push(rod([CX + k * 3.1, R - .02, CZ], [CX + k * 3.1, R + 3.35, CZ], .08, 6), rod([CX + k * 3.1, R + 1.2, CZ - 2.2], [CX + k * 3.1, R + 1.2, CZ + 2.2], .06, 5));
      }
      b.add('loft_poles', combine(poles), 'wood');
      // Two pairs of long poles hold the thatch down. Each pair crosses above the ridge.
      const [top, fall, foot] = p.roof === 'four' ? [3.75, .77, 2.1] : [3.95, .935, 1.75];
      b.add('ridge_poles', combine([-.38, .38].flatMap(x => [-1, 1].map(k =>
        rod([CX + x + k * .035, R + top - fall * foot, CZ + k * foot], [CX + x + k * .035, R + top + fall * .42, CZ - k * .42], .04, 5)))), 'wood', { shade: 1.5 });
    }
  }
  if (p.grain) {
    const mats: [number, number, number, number][] = [[-1.7, FLOOR + .02, 3.15, .62], [-.2, FLOOR + .02, 3.15, .62], [3.75, WING + .22, 1, .75], [3.75, WING + .22, -1, .75]];
    b.add('grain_mats', combine(mats.map(([x, y, zz, r]) => lathe([[0, y - .005], [r + .08, y - .005], [r + .08, y + .02], [0, y + .02]], 12).translate(x, 0, zz))), 'wood', { shade: 1.6 });
    b.add('drying_grain', combine(mats.map(([x, y, zz, r]) => lathe([[0, y + .01], [r, y + .01], [r * .7, y + .06], [0, y + .09]], 12).translate(x, 0, zz))), 'grain');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
