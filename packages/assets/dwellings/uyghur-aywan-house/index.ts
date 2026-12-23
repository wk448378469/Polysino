/**
 * Uyghur aywan house of Hotan (阿依旺赛来民居): flat-roofed rooms close around a
 * covered hall, whose square roof rises on four posts above latticed windows.
 * A deep veranda with earthen sitting platforms runs along the front.
 * Sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The veranda faces +Z.
 */
import { CylinderGeometry, type BufferGeometry } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, lathe, resolveParams,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-aywan-house', version: '0.2.0', category: 'dwellings', ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族阿依旺赛来民居', en: 'Uyghur aywan house' },
  summary: {
    zh: '和田风沙大，雨水少，房子便对外少开窗，把院子盖进屋里。正中的大厅叫阿依旺，屋顶高出四周一截，天光从一圈花格窗照进来。一家人在厅里的土炕上待客、歌舞，夏天也睡在这里。',
    en: 'Hotan has much blowing sand and little rain, so the house turns few windows outwards and brings its courtyard indoors. The roof of the central hall, the aywan, rises above the rest, and daylight falls through a ring of lattice windows. The family receives guests, sings and dances here, and sleeps on its earthen platforms in summer.',
  },
  tags: ['新疆', '和田', '天窗', '土炕', '外廊', '葡萄架', 'Xinjiang', 'Hotan', 'courtyard', 'skylight', 'veranda', 'earthen'],
  dimensions: [11.3, 4.73, 14.175], triangleBudget: 4900, license: 'CC-BY-4.0',
};

export const params = defineParams({
  openRoof: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '揭开屋顶', en: 'Lift the roof' },
    describe: { zh: '拿掉平屋顶，看厅里的柱子、土炕和四周的房间。', en: 'Take off the flat roof to see the posts, platforms and rooms inside.' },
  },
  skylight: {
    type: 'range', default: .7, min: .4, max: .8, step: .05, unit: 'm', affects: 'geometry',
    label: { zh: '天窗高', en: 'Skylight height' },
    describe: { zh: '中厅四面花格窗高出屋面的尺寸。', en: 'How far the lattice windows of the hall rise above the roof.' },
  },
  veranda: {
    type: 'range', default: 2.2, min: 2, max: 3, step: .1, unit: 'm', affects: 'geometry',
    label: { zh: '外廊深', en: 'Veranda depth' },
    describe: { zh: '前廊的进深，廊下砌着土炕。', en: 'Depth of the front veranda, which has platforms of its own.' },
  },
  grapeTrellis: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '葡萄架', en: 'Grape trellis' },
    describe: { zh: '屋前院子里遮阴的葡萄架。', en: 'A vine-covered frame that shades the yard in front.' },
  },
  wallColor: { type: 'color', default: '#c39a6c', label: { zh: '土墙', en: 'Earthen walls' }, describe: { zh: '抹草泥的墙和屋顶。', en: 'Mud-plastered walls and roof.' } },
  woodColor: { type: 'color', default: '#8a5a38', label: { zh: '木构', en: 'Timber' }, describe: { zh: '柱、梁、门和花格窗。', en: 'Posts, beams, doors and lattices.' } },
  supaColor: { type: 'color', default: '#a83a34', label: { zh: '毡毯', en: 'Felts' }, describe: { zh: '铺在土炕上的毡毯。', en: 'Felts laid on the platforms.' } },
  shadeColor: { type: 'color', default: '#5c8144', label: { zh: '葡萄叶', en: 'Vines' }, describe: { zh: '葡萄架上的叶子。', en: 'Leaves on the trellis.' } },
});

export type UyghurAywanHouseParams = ParamValues<typeof params>;
export const presets = {
  house: {},
  inside: { openRoof: true },
  deepShade: { veranda: 3, wallColor: '#d2b48a', woodColor: '#6f4a33' },
} satisfies Record<string, Partial<UyghurAywanHouseParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  house: { zh: '整座民居', en: 'Whole house' }, inside: { zh: '看看屋里', en: 'Look inside' }, deepShade: { zh: '深廊', en: 'Deep veranda' },
};

/** Opening in a wall: centre along the wall, width, bottom and top. A blind one is a niche. */
type Opening = readonly [at: number, width: number, y0: number, y1: number, blind?: boolean];

export function createAsset(input: Partial<UyghurAywanHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wall', p.wallColor).zone('wood', p.woodColor).zone('felt', p.supaColor).zone('vine', p.shadeColor);
  const Y = .3, H = 3.1, W = 5.5, D = 4.2, T = .4, t = .25;
  // The hall spans x ±2.8 and z -1.4 to 3.8, with its four posts on a 3 m square.
  const HX = 2.8, HZ = 1.2, S = 1.5, edge = D + p.veranda;

  const wall = (axis: 'x' | 'z', c: number, a: number, e: number, thick: number, openings: readonly Opening[] = []): BufferGeometry[] => {
    const out: BufferGeometry[] = [];
    const put = (u0: number, u1: number, y0: number, y1: number, th = thick, off = 0) => {
      if (u1 - u0 < .01 || y1 - y0 < .01) return;
      const m = (u0 + u1) / 2, y = Y + (y0 + y1) / 2;
      out.push(axis === 'x' ? box([u1 - u0, y1 - y0, th], [m, y, c + off]) : box([th, y1 - y0, u1 - u0], [c + off, y, m]));
    };
    let from = a;
    for (const [m, w, y0, y1, blind] of openings) {
      put(from, m - w / 2, 0, H); put(m - w / 2, m + w / 2, 0, y0); put(m - w / 2, m + w / 2, y1, H);
      if (blind) put(m - w / 2, m + w / 2, y0, y1, .08, -(thick - .08) / 2);
      from = m + w / 2;
    }
    put(from, e, 0, H);
    return out;
  };
  b.add('terrace', combine([box([W * 2 + .3, Y, D + edge + .3], [0, Y / 2, (edge - D) / 2]),
    ...[0, 1].map(i => box([2, .2 - i * .1, .32], [0, (.2 - i * .1) / 2, edge + .15 + .16 + i * .32]))]), 'wall', { shade: .86 });
  b.add('outer_walls', combine([
    ...wall('x', -D + T / 2, -W, W, T), ...[-1, 1].flatMap(k => wall('z', k * (W - T / 2), -D + T, D - T, T)),
    ...wall('x', D - T / 2, -W, W, T, [[-4, 1, .9, 2.2], [0, 1.4, 0, 2.3], [4, 1, .9, 2.2]]),
  ]), 'wall');
  b.add('inner_walls', combine([
    ...wall('x', -1.525, -W + T, W - T, t, [[-1.9, .7, .95, 1.9, true], [0, .95, 0, 2.05], [1.9, .7, .95, 1.9, true]]),
    ...[-1, 1].flatMap(k => wall('z', k * (HX + t / 2), -1.4, D - T, t, [[HZ, .95, 0, 2.05]])),
  ]), 'wall', { shade: 1.05 });

  // Solid earthen platforms: one in each corner of the hall, two on the veranda.
  const hall: [number, number, number, number][] = [-1, 1].flatMap(k => [[k * 2.05, -.45, 1.5, 1.9], [k * 2.05, 2.85, 1.5, 1.9]] as [number, number, number, number][]);
  const porch: [number, number, number, number][] = [-1, 1].map(k => [k * 3.3, D + .7, 4.1, 1.4]);
  b.add('platforms', combine([...hall, ...porch].map(([x, z, w, d]) => box([w, .45, d], [x, Y + .225, z]))), 'wall', { shade: .94 });
  b.add('felts', combine([...hall, ...porch].flatMap(([x, z, w, d]) => {
    const n = w > 3 ? 2 : 1, each = (w - .3 - (n - 1) * .2) / n;
    return Array.from({ length: n }, (_, i) => box([each, .03, d - .3], [x + (i - (n - 1) / 2) * (each + .2), Y + .465, z]));
  })), 'felt');

  // Turned and carved posts with a spreading capital.
  const post = (x: number, z: number, h: number) => lathe([[0, 0], [.15, 0], [.15, .14], [.1, .22], [.095, h - .5], [.12, h - .42], [.1, h - .34], [.2, h], [0, h]], 8).translate(x, Y, z);
  const beamY = Y + H - .125;
  b.add('hall_posts', combine([-1, 1].flatMap(i => [-1, 1].map(j => post(i * S, HZ + j * S, H - .25)))), 'wood');
  b.add('hall_beams', combine([-1, 1].flatMap(k => [box([HX * 2 + .1, .25, .2], [0, beamY, HZ + k * S]), box([.2, .24, 5.3], [k * S, beamY, HZ])])), 'wood', { shade: .9 });

  // The raised frame: a curb on the beams, then open lattice on all four sides.
  const top = Y + H + .25, sill = top + .12, head = sill + p.skylight, bars: BufferGeometry[] = [];
  b.add('skylight_curb', combine([-1, 1].flatMap(k => [box([S * 2 + .2, sill - Y - H, .2], [0, (sill + Y + H) / 2, HZ + k * S]), box([.2, sill - Y - H, S * 2 - .2], [k * S, (sill + Y + H) / 2, HZ])])), 'wall');
  for (const k of [-1, 1]) for (const along of [true, false]) {
    const put = (w: number, h: number, u: number, y: number, d: number) => bars.push(along ? box([w, h, d], [u, y, HZ + k * S]) : box([d, h, w], [k * S, y, HZ + u]));
    const m = (sill + head) / 2, c = p.skylight;
    if (along) for (const e of [-1, 1]) put(.16, c, e * S, m, .16);
    for (let i = -3; i <= 3; i++) put(.045, c, i * .37, m, .05);
    for (const f of [-.22, .22]) put(S * 2 - .16, .045, 0, m + f * c, .04);
    put(S * 2 - .16, .08, 0, head - .04, .12);
  }
  b.add('skylight_lattice', combine(bars), 'wood');

  // Front door leaves and window lattices sit inside their openings.
  const zf = D - .12, leaf = (k: number) => [box([.69, 2.29, .06], [k * .35, Y + 1.145, zf]), ...[.6, 1.6].map(y => box([.44, .7, .03], [k * .35, Y + y, zf + .042]))];
  b.add('front_door', combine([...leaf(-1), ...leaf(1)]), 'wood', { shade: .85 });
  b.add('window_lattice', combine([-1, 1].flatMap(k => [
    ...[-1, 1].flatMap(e => [box([.08, 1.3, .1], [k * 4 + e * .46, Y + 1.55, zf]), box([.84, .08, .1], [k * 4, Y + 1.55 + e * .61, zf])]),
    ...[-.21, 0, .21].map(u => box([.04, 1.14, .05], [k * 4 + u, Y + 1.55, zf])), ...[-.25, .25].map(v => box([.84, .04, .04], [k * 4, Y + 1.55 + v, zf])),
  ])), 'wood');

  // Veranda: six posts, a beam with carved brackets, and joists that show past it.
  const zc = edge - .25, ph = 2.45, cols = [-5.2, -3.12, -1.04, 1.04, 3.12, 5.2];
  b.add('veranda_posts', combine(cols.map(x => post(x, zc, ph))), 'wood');
  b.add('veranda_beam', box([W * 2 + .1, .22, .2], [0, Y + ph + .11, zc]), 'wood', { shade: .9 });
  b.add('brackets', combine(cols.flatMap((x, i) => [-1, 1].filter(k => !(i === 0 && k < 0) && !(i === 5 && k > 0)).map(k => {
    const q: [number, number][] = [[0, 0], [.55, 0], [.4, -.1], [.22, -.14], [0, -.36]];
    return extrudeFront(k > 0 ? q : q.map(([u, v]): [number, number] => [-u, v]).reverse(), .07).translate(x, Y + ph + .003, zc);
  }))), 'wood', { shade: 1.12 });
  b.add('veranda_joists', combine(Array.from({ length: 18 }, (_, i) => box([.1, .13, edge + .2 - D + .1], [-5.3 + i * 10.6 / 17, Y + ph + .285, (edge + .2 + D - .1) / 2]))), 'wood');

  if (!p.openRoof) {
    const ry = Y + H + .125, x0 = W, z0 = HZ - S, z1 = HZ + S, par = top + .12;
    b.add('flat_roof', combine([
      box([x0 * 2, .25, z0 + D], [0, ry, (z0 - D) / 2]), box([x0 * 2, .25, D - z1], [0, ry, (z1 + D) / 2]),
      ...[-1, 1].map(k => box([x0 - S, .25, z1 - z0], [k * (x0 + S) / 2, ry, HZ])),
      box([W * 2 + .1, .3, edge + .1 - D], [0, Y + ph + .5, (edge + .1 + D) / 2]),
    ]), 'wall', { shade: 1.06 });
    b.add('parapet', combine([-1, 1].flatMap(k => [box([W * 2, .24, .22], [0, par, k * (D - .11)]), box([.22, .24, D * 2 - .44], [k * (W - .11), par, 0])])), 'wall');
    b.add('skylight_roof', combine([box([S * 2 + .55, .1, S * 2 + .55], [0, head + .05, HZ])]), 'wood');
    b.add('skylight_cap', box([S * 2 + .45, .16, S * 2 + .45], [0, head + .18, HZ]), 'wall', { shade: 1.06 });
  }

  if (p.grapeTrellis) {
    const x0 = -5.3, x1 = -1.7, za = edge + .5, zb = za + 2.5, h = 2.3, mid = (za + zb) / 2;
    b.add('grape_trellis', combine([
      ...[x0, x1].flatMap(x => [za, zb].map(z => box([.11, h, .11], [x, h / 2, z]))),
      ...[za, zb].map(z => box([x1 - x0 + .4, .1, .1], [(x0 + x1) / 2, h + .05, z])),
      ...Array.from({ length: 7 }, (_, i) => box([.06, .06, zb - za + .4], [x0 + i * .6, h + .13, mid])),
    ]), 'wood', { shade: .9 });
    b.add('vine', combine([
      ...Array.from({ length: 12 }, (_, i) => new CylinderGeometry(.46 + (i * 7 % 5) * .035, .4, .12, 7, 1).rotateY(i * 1.3)
        .translate(x0 + .35 + (i % 4) * .97 + (i % 3) * .06, h + .2 + (i * 5 % 3) * .006, za + .3 + Math.floor(i / 4) * .95 + (i % 2) * .16)),
      box([.07, h + .2, .07], [x0 + .09, (h + .2) / 2, za]),
    ]), 'vine');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
