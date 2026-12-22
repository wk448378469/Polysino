import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, resolveParams, rod, stoneCourses, wattle,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'salar-wattle-house', version: '0.1.0', category: 'dwellings', ethnicGroups: ['salar'],
  name: { zh: '撒拉族篱笆楼', en: 'Salar wattle house' },
  summary: {
    zh: '青海循化孟达村的撒拉族木楼，墙是拿树枝编的。松木立起框架，杂木条一根压一根编成篱笆，两面抹草泥，又轻又经得起地震。楼下垒石头，存粮养牲口；沿板梯斜斜走上去，便是带雕花栏杆的住房。',
    en: 'In Mengda village, Xunhua, Qinghai, the Salar wove their walls. Pine posts make the frame and mixed branches are plaited between them, then daubed on both sides with mud and straw. The result is light and rides out earthquakes. Stone lines the ground floor for stores and animals. A slanting plank stair climbs to rooms behind a carved balustrade.',
  },
  tags: ['青海', '循化', '孟达', '清水乡', '编篱笆', '松木', '草泥', '平顶', '木雕', 'Qinghai', 'Xunhua', 'Mengda', 'wattle and daub', 'timber', 'house'],
  dimensions: [9.2, 5.92, 6.4], triangleBudget: 5000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  bays: {
    type: 'choice', options: ['three', 'five'], default: 'three', affects: 'geometry',
    label: { zh: '开间', en: 'Bays' },
    optionLabels: { three: { zh: '三间', en: 'Three' }, five: { zh: '五间', en: 'Five' } },
    describe: { zh: '通常三、五或六间。', en: 'Usually three, five or six bays.' },
  },
  daub: {
    type: 'choice', options: ['woven', 'plastered'], default: 'woven', affects: 'geometry',
    label: { zh: '墙面', en: 'Walls' },
    optionLabels: { woven: { zh: '露篱笆', en: 'Bare wattle' }, plastered: { zh: '抹草泥', en: 'Daubed' } },
    describe: { zh: '露出篱笆编法，或抹平草泥。', en: 'Bare wattle, or a smooth coat of mud.' },
  },
  carving: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '檐口木雕', en: 'Eaves carving' }, describe: { zh: '二层檐下和栏杆的雕花板。', en: 'Carved boards under the eaves and on the balustrade.' } },
  woodColor: { type: 'color', default: '#8a5c38', label: { zh: '松木', en: 'Pine' }, describe: { zh: '柱、梁和栏杆。', en: 'Posts, beams and balustrade.' } },
  wattleColor: { type: 'color', default: '#a67c4c', label: { zh: '篱笆', en: 'Wattle' }, describe: { zh: '编墙的枝条。', en: 'The woven branches.' } },
  mudColor: { type: 'color', default: '#c2a47a', label: { zh: '草泥', en: 'Daub' }, describe: { zh: '墙泥和土平顶。', en: 'Wall daub and the flat earth roof.' } },
});

export type SalarWattleHouseParams = ParamValues<typeof params>;
export const presets = {
  woven: {},
  plastered: { daub: 'plastered', woodColor: '#74492c' },
  five: { bays: 'five', wattleColor: '#8f7350' },
} satisfies Record<string, Partial<SalarWattleHouseParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  woven: { zh: '露篱笆', en: 'Bare wattle' },
  plastered: { zh: '抹泥楼', en: 'Daubed' },
  five: { zh: '五间楼', en: 'Five bays' },
};

/** Shift, turn and add three lots of stones to matching piles. */
type Piles = [BufferGeometry[], BufferGeometry[], BufferGeometry[]];
function lay(piles: Piles, stones: readonly BufferGeometry[], turn: number, at: Vector3Tuple) {
  stones.forEach((g, i) => { if (g.getAttribute('position').count) piles[i]!.push(g.rotateY(turn).translate(...at)); });
}

export function createAsset(input: Partial<SalarWattleHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('wattle', p.wattleColor).zone('mud', p.mudColor)
    .zone('stone', '#8f8a7e').zone('shadow', '#211912');
  const n = p.bays === 'five' ? 5 : 3, w = 2.8, L = n * w, hx = L / 2, back = -2.75, wall = 1.15, front = 2.75, f1 = .3, F = 2.75, top = 5.35, woven = p.daub === 'woven';
  const xs = Array.from({ length: n + 1 }, (_, i) => -hx + i * w);
  const piles: Piles = [[], [], []], rods: [BufferGeometry[], BufferGeometry[]] = [[], []], mud: BufferGeometry[] = [], core: BufferGeometry[] = [], beams: BufferGeometry[] = [], posts: BufferGeometry[] = [], dark: BufferGeometry[] = [], boards: BufferGeometry[] = [], frames: BufferGeometry[] = [];
  const stones = (width: number, seed: number, turn: number, at: Vector3Tuple, h = .85) => lay(piles, stoneCourses({ edges: () => [-width / 2, width / 2], y0: 0, y1: h, rows: 3, stone: n > 3 ? .95 : .62, seed }), turn, at);
  // Every panel has a dark core. Wattle or daub covers its outer face.
  const panel = (cx: number, cz: number, y0: number, width: number, h: number, turn: number) => {
    const s = Math.sin(turn), c = Math.cos(turn), place = (g: BufferGeometry, o: number) => g.rotateY(turn).translate(cx + s * o, y0, cz + c * o);
    core.push(place(box([width, h, .08], [0, h / 2, 0]), -.05));
    if (woven) wattle(width - .02, h, Math.max(3, Math.round(width / (n > 3 ? .7 : .5))), n > 3 ? 4 : 8, .035).forEach((g, i) => rods[i]!.push(place(g, .03)));
    else mud.push(place(box([width - .02, h, .1], [0, h / 2, 0]), 0));
  };
  b.add('footing', box([L + .5, f1, front - back + .5], [0, f1 / 2, 0]), 'stone', { shade: .86 });
  const base = f1 + .85;
  for (let i = 0; i < n; i++) {
    const x = (xs[i]! + xs[i + 1]!) / 2, mid = i === (n - 1) / 2;
    // Ground floor: stone below, wattle above, one store door in the middle.
    if (mid) {
      for (const k of [-1, 1]) { stones(.85, 11 + k, 0, [x + k * .94, f1, wall + .06]); panel(x + k * .94, wall, base, .85, F - base - .12, 0); }
      dark.push(box([1.03, 1.95, .05], [x, f1 + .975, wall - .02])); frames.push(box([.1, 1.95, .16], [x - .52, f1 + .975, wall + .04]), box([.1, 1.95, .16], [x + .52, f1 + .975, wall + .04]), box([1.2, .12, .16], [x, f1 + 1.98, wall + .04]));
      boards.push(...[-.36, -.12, .12, .36].map(d => box([.225, 1.84, .04], [x + d, f1 + .95, wall + .02])));
      core.push(box([1.03, F - f1 - 2.1, .08], [x, (F + f1 + 1.95) / 2, wall - .02]));
    } else { stones(w - .1, i + 3, 0, [x, f1, wall + .06]); panel(x, wall, base, w - .1, F - base - .12, 0); }
    // Upper floor: boarded doors in the middle, a window in each side bay.
    const u = F + .12, h = top - u - .12;
    if (mid) {
      dark.push(box([w - .2, h, .05], [x, u + h / 2, wall - .03]));
      for (let q = 0; q < 4; q++) { const d = -.96 + q * .64; boards.push(box([.6, h - .12, .05], [x + d, u + h / 2, wall + .01])); frames.push(box([.44, .05, .03], [x + d, u + .85, wall + .05]), ...[-.2, -.07, .07, .2].map(t => box([.03, 1.05, .03], [x + d + t, u + 1.42, wall + .05]))); }
    } else {
      panel(x, wall, u, w - .1, .8, 0); panel(x, wall, u + 1.75, w - .1, h - 1.75, 0);
      for (const k of [-1, 1]) panel(x + k * .98, wall, u + .8, .74, .95, 0);
      dark.push(box([1.24, .95, .05], [x, u + 1.275, wall - .03])); frames.push(...[-.6, -.3, 0, .3, .6].map(t => box([Math.abs(t) === .6 ? .09 : .04, .95, .07], [x + t, u + 1.275, wall + .04])), ...[.8, 1.275, 1.75].map(y => box([1.3, .07, .08], [x, u + y, wall + .05])));
    }
    stones(w - .1, i + 23, Math.PI, [x, f1, back - .06]); panel(x, back, base, w - .1, F - base - .12, Math.PI); mud.push(box([w - .1, top - F - .24, .16], [x, (F + top) / 2, back]));
  }
  const depth = wall - back;
  for (const k of [-1, 1]) for (const [a, e] of [[back, back + depth / 2], [back + depth / 2, wall]] as const) {
    const z = (a + e) / 2, l = e - a - .1; stones(l, 40 + k * 3 + Math.round(z), k * Math.PI / 2, [k * (hx + .06), f1, z]);
    panel(k * hx, z, base, l, F - base - .12, k * Math.PI / 2); panel(k * hx, z, F + .12, l, top - F - .24, k * Math.PI / 2);
  }
  piles.forEach((g, i) => b.add('wall_stones_' + ['light', 'middle', 'dark'][i]!, combine(g), 'stone', { shade: [1.12, .96, .82][i]! }));
  b.add('stone_core', combine([box([L, .84, .1], [0, f1 + .42, back]), ...[-1, 1].map(k => box([.1, .84, depth], [k * hx, f1 + .42, (back + wall) / 2])), ...[-1, 1].map(k => box([hx - .52, .84, .1], [k * (hx + .52) / 2, f1 + .42, wall]))]), 'stone', { shade: .7 });
  b.add('wall_core', combine(core), 'mud', { shade: .55 });
  if (woven) { b.add('wattle_rows', combine(rods[0]), 'wattle'); b.add('wattle_rows_between', combine(rods[1]), 'wattle', { shade: .8 }); }
  b.add('daub', combine(mud), 'mud');
  // Frame: three lines of posts, with a covered gallery along the front.
  for (const x of xs) { for (const z of [back, wall]) posts.push(box([.2, top - f1, .2], [x, (top + f1) / 2, z])); posts.push(rod([x, f1, front - .2], [x, top, front - .2], .115, 8)); for (const y of [F, top - .06]) beams.push(box([.15, .2, front - back + .2], [x, y - .05, 0])); }
  for (const k of [-1, 1]) posts.push(box([.16, top - f1, .16], [k * hx, (top + f1) / 2, back + depth / 2]));
  for (const z of [back, wall, front - .2]) for (const y of [F - .03, top - .08]) beams.push(box([L + .3, .2, .17], [0, y, z]));
  b.add('posts', combine(posts), 'wood'); b.add('beams', combine(beams), 'wood', { shade: .88 });
  b.add('post_stones', combine(xs.map(x => rod([x, f1 - .02, front - .2], [x, f1 + .1, front - .2], .2, 8))), 'stone', { shade: 1.1 });
  // The stair rises along the gallery; the floor stops where it arrives.
  const sx = -hx + .3, ex = sx + 2.5, gz = (wall + front) / 2 - .02, gw = front - wall - .3;
  b.add('gallery_floor', combine([box([hx - ex + .15, .09, gw + .36], [(ex + hx + .15) / 2, F + .1, gz]), box([.22, .09, gw + .36], [-hx - .04, F + .1, gz])]), 'wood', { shade: 1.12 });
  const tilt = Math.atan2(F + .1 - f1, ex - sx), len = Math.hypot(F + .1 - f1, ex - sx);
  b.add('plank_stair', combine([...[-1, 1].map(k => box([len, .2, .06], [0, 0, 0]).rotateZ(tilt).translate((sx + ex) / 2, (f1 + F + .1) / 2, gz + k * .4)), ...Array.from({ length: 9 }, (_, i) => { const t = (i + .6) / 9; return box([.24, .045, .78], [sx + (ex - sx) * t, f1 + (F + .1 - f1) * t, gz]); })]), 'wood', { shade: 1.2 });
  b.add('openings', combine(dark), 'shadow'); b.add('door_boards', combine(boards), 'wood', { shade: 1.25 }); b.add('window_lattice', combine(frames), 'wood', { shade: 1.05 });
  const rail: BufferGeometry[] = [], carved: BufferGeometry[] = [], rz = front - .2;
  for (let i = 0; i < n; i++) { const x = (xs[i]! + xs[i + 1]!) / 2, q = w - .2; rail.push(box([q, .08, .1], [x, F + 1.05, rz]), box([q, .07, .08], [x, F + .25, rz]), box([q, .05, .06], [x, F + .82, rz]));
    for (let j = 0; j < 5; j++) rail.push(box([.05, .55, .05], [x + (j - 2) * q / 5, F + .54, rz]));
    if (p.carving) {
      for (let j = 0; j < 4; j++) { const c = x + (j - 1.5) * q / 4; carved.push(extrudeFront([[c, F + .85], [c + .16, F + .935], [c, F + 1.01], [c - .16, F + .935]], .05).translate(0, 0, rz)); }
      // Scalloped boards hang between the posts, with a flower at the middle.
      const e: Point2[] = [[x - q / 2, top - .14], [x - q / 2, top - .52]]; for (let j = 1; j < 8; j++) e.push([x - q / 2 + q * j / 8, top - (j % 2 ? .3 : .4) + (j === 4 ? -.06 : 0)]); e.push([x + q / 2, top - .52], [x + q / 2, top - .14]);
      carved.push(extrudeFront(e, .05).translate(0, 0, rz), extrudeFront(Array.from({ length: 12 }, (_, j): Point2 => { const a = j * Math.PI / 6, r = j % 2 ? .055 : .1; return [x + Math.cos(a) * r, top - .27 + Math.sin(a) * r]; }), .09).translate(0, 0, rz));
    } }
  b.add('balustrade', combine(rail), 'wood', { shade: 1.08 }); if (carved.length) b.add('carved_boards', combine(carved), 'wood', { shade: 1.34 });
  // Round joists carry brush and packed earth. The roof is flat.
  const jn = n * 2 + 1;
  b.add('roof_joists', combine(Array.from({ length: jn }, (_, i) => { const x = -hx - .1 + (L + .2) * i / (jn - 1); return rod([x, top + .09, back - .4], [x, top + .09, front + .4], .075, 6); })), 'wood', { shade: .95 });
  b.add('roof_brush', box([L + .8, .08, front - back + .9], [0, top + .2, 0]), 'wattle', { shade: .8 });
  b.add('earth_roof', combine([box([L + .8, .2, front - back + .9], [0, top + .34, 0]), ...[-1, 1].flatMap(k => [box([L + .8, .14, .22], [0, top + .5, k * (front + .34)]), box([.22, .14, front - back + .46], [k * (hx + .29), top + .5, 0])])]), 'mud', { shade: 1.05 });
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
