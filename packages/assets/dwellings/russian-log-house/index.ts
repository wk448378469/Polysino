import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, extrudeSide, resolveParams, rod,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'russian-log-house', version: '0.1.2', category: 'dwellings', ethnicGroups: ['russian'],
  name: { zh: '俄罗斯族木刻楞', en: 'Russian log house' },
  summary: {
    zh: '额尔古纳河边的俄罗斯族人家，把原木一根根横着垒起来，墙角互相咬住，层与层之间夹上茅蒿挡风。人字形铁皮顶盖住阁楼。窗是家里最用心的地方，窗套刻着花，刷成白色和蓝色，百叶窗板白天敞开。',
    en: 'Along the Ergun River, Russian families lay logs one on another, lock them at the corners and pack dry grass between the courses against the wind. A gabled tin roof covers the loft. The windows get the most care. Their surrounds are carved and painted white and blue, with shutters thrown open by day.',
  },
  tags: ['内蒙古', '额尔古纳', '恩和', '室韦', '呼伦贝尔', '新疆', '塔城', '原木', '雕花窗', 'Inner Mongolia', 'Ergun', 'Enhe', 'log cabin', 'timber', 'house'],
  dimensions: [8.75, 6.26, 8.428], triangleBudget: 5000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  layers: {
    type: 'range', default: 16, min: 15, max: 18, step: 1, affects: 'geometry',
    label: { zh: '原木层数', en: 'Log courses' },
    describe: { zh: '墙身垒多少层原木，层数是估计。', en: 'How many logs make up the wall. The count is an estimate.' },
  },
  shutters: {
    type: 'choice', options: ['open', 'closed'], default: 'open', affects: 'geometry',
    label: { zh: '窗板', en: 'Shutters' },
    optionLabels: { open: { zh: '敞开', en: 'Open' }, closed: { zh: '合上', en: 'Closed' } },
    describe: { zh: '白天敞开，夜里合上。', en: 'Open by day and closed at night.' },
  },
  porch: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '门斗', en: 'Porch' }, describe: { zh: '挡风的小门厅。', en: 'A small enclosed porch that keeps out the wind.' } },
  logColor: { type: 'color', default: '#c08f4b', label: { zh: '原木', en: 'Logs' }, describe: { zh: '原木的黄褐色。', en: 'Golden brown timber.' } },
  roofColor: { type: 'color', default: '#7a4a3c', label: { zh: '铁皮顶', en: 'Tin roof' }, describe: { zh: '常涂紫色或棕色。', en: 'Usually painted purple or brown.' } },
  trimColor: { type: 'color', default: '#3f7fae', label: { zh: '彩绘', en: 'Painted trim' }, describe: { zh: '窗套、窗板和檐板的蓝、绿色。', en: 'Blue or green on surrounds, shutters and eaves.' } },
});

export type RussianLogHouseParams = ParamValues<typeof params>;
export const presets = {
  blue: {},
  green: { trimColor: '#4d8a67', roofColor: '#6b4560', logColor: '#a87a42' },
  night: { shutters: 'closed', porch: false, layers: 17 },
} satisfies Record<string, Partial<RussianLogHouseParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  blue: { zh: '蓝窗人家', en: 'Blue windows' },
  green: { zh: '绿窗紫顶', en: 'Green with a purple roof' },
  night: { zh: '夜里合窗', en: 'Shutters closed' },
};

export function createAsset(input: Partial<RussianLogHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('log', p.logColor).zone('roof', p.roofColor).zone('trim', p.trimColor)
    .zone('white', '#f1eee4').zone('packing', '#8c7c4c').zone('glass', '#24343c').zone('brick', '#a4553d').zone('stone', '#8b8a84');
  const W = 7.6, D = 5.6, r = .105, pitch = .185, base = .32, hx = W / 2, hz = D / 2, out = .3, eave = base + p.layers * pitch + .05;
  b.add('footing', combine([-1, 1].flatMap(k => [box([W + .35, base, .4], [0, base / 2, k * hz]), box([.4, base, D - .4], [k * hx, base / 2, 0])])), 'stone');
  // Side walls sit half a course higher, so the logs saddle at each corner.
  const long: BufferGeometry[] = [], ends: BufferGeometry[] = [], packing: BufferGeometry[] = [];
  const log = (a: Vector3Tuple, c: Vector3Tuple, i: number) => rod(a, c, r * (i % 2 ? 1 : .96), 6, r * (i % 2 ? .96 : 1));
  for (let i = 0; i < p.layers; i++) {
    const y = base + r + i * pitch;
    for (const k of [-1, 1]) {
      const lot = (i + (k > 0 ? 1 : 0)) % 2 ? long : ends;
      lot.push(log([-hx - out, y, k * hz], [hx + out, y, k * hz], i));
      // The top side log is cut short, or its ends would come through the slope of the roof.
      const reach = hz + (i === p.layers - 2 ? .13 : out);
      if (i < p.layers - 1) lot.push(log([k * hx, y + pitch / 2, -reach], [k * hx, y + pitch / 2, reach], i + 1));
    }
  }
  b.add('logs', combine(long), 'log'); b.add('logs_alternate', combine(ends), 'log', { shade: .88 });
  for (const k of [-1, 1]) packing.push(box([W, p.layers * pitch, .1], [0, base + p.layers * pitch / 2, k * hz]), box([.1, p.layers * pitch, D], [k * hx, base + p.layers * pitch / 2, 0]));
  b.add('packing_seams', combine(packing), 'packing');
  // Boarded gables and a seamed tin roof.
  const over = .5, gx = hx + .55, rise = 2.25, ridge = eave + rise, slope = rise / hz;
  const boards = 10;
  b.add('gable_boards', combine([-1, 1].flatMap(k => Array.from({ length: boards }, (_, i) => { const a = -hz + D * i / boards, c = a + D / boards - .025, h = (z: number) => eave - .1 + Math.max(.02, (hz - Math.abs(z)) * slope); const m: Point2[] = a < 0 && c > 0 ? [[0, h(0)]] : []; return extrudeSide([[a, eave - .1], [c, eave - .1], [c, h(c)], ...m, [a, h(a)]], .06).translate(k * hx, 0, 0); }))), 'log', { shade: 1.12 });
  b.add('gable_backs', combine([-1, 1].map(k => extrudeSide([[-hz, eave - .1], [hz, eave - .1], [0, ridge - .12]], .03).translate(k * hx, 0, 0))), 'packing', { shade: .6 });
  const ez = hz + over, ey = eave - over * slope, a = Math.atan(slope), sl = Math.hypot(ez, ridge - ey);
  const pane = (k: number, g: BufferGeometry) => g.rotateX(k * a).translate(0, (ridge + ey) / 2 + .05, k * ez / 2);
  b.add('tin_roof', combine([-1, 1].map(k => pane(k, box([2 * gx, .06, sl])))), 'roof');
  b.add('roof_seams', combine([-1, 1].flatMap(k => Array.from({ length: 10 }, (_, i) => pane(k, box([.035, .05, sl], [-gx + .04 + (2 * gx - .08) * i / 9, .05, 0]))))), 'roof', { shade: .8 });
  b.add('ridge_cap', rod([-gx - .02, ridge + .08, 0], [gx + .02, ridge + .08, 0], .075, 6), 'roof', { shade: 1.15 });
  // Fretwork along the gable edges, cut into points.
  const teeth = 9, fret = (k: number, s: number) => { const e: Point2[] = [[0, .1], [sl, .1]]; for (let i = teeth; i >= 0; i--) { e.push([sl * i / teeth, -.08]); if (i) e.push([sl * (i - .5) / teeth, -.2]); } return extrudeFront(e.reverse(), .04).rotateY(-s * Math.PI / 2).rotateX(s * a).translate(k * (gx + .005), ridge + .02, 0); };
  b.add('barge_boards', combine([-1, 1].flatMap(k => [-1, 1].map(s => fret(k, s)))), 'trim');
  const dents = 20;
  b.add('eaves_boards', combine([-1, 1].map(k => { const e: Point2[] = [[-gx, .06]]; for (let i = 0; i < dents; i++) e.push([-gx + 2 * gx * i / dents, -.08], [-gx + 2 * gx * (i + .5) / dents, -.17]); e.push([gx, -.08], [gx, .06]); return extrudeFront(e, .04).translate(0, ey + .06, k * (ez + .01)); })), 'trim');
  // Window: glass, white sash, carved surround and a pair of shutters.
  const glass: BufferGeometry[] = [], white: BufferGeometry[] = [], trim: BufferGeometry[] = [];
  const win = (place: (g: BufferGeometry) => BufferGeometry, w = .82, h = 1.12, small = false) => {
    glass.push(place(box([w, h, .04], [0, 0, .02])));
    white.push(...[box([.045, h + .08, .05], [0, 0, .04]), box([w, .045, .05], [0, h * .18, .04]), ...[-1, 1].map(k => box([.12, h + .12, .118], [k * (w / 2 + .05), 0, .026])), box([w + .42, .09, .14], [0, -h / 2 - .08, .06])].map(place));
    const q = w / 2 + .17, y = h / 2 + .05;
    white.push(place(extrudeFront([[-q, y], [q, y], [q + .06, y + .1], [.22, y + .16], [0, y + .34], [-.22, y + .16], [-q - .06, y + .1]], .09).translate(0, 0, .05)));
    trim.push(place(extrudeFront([[0, y + .06], [.09, y + .13], [0, y + .25], [-.09, y + .13]], .03).translate(0, 0, .105)));
    trim.push(place(extrudeFront([[-q, -h / 2 - .12], [-q + .1, -h / 2 - .24], [-.2, -h / 2 - .17], [0, -h / 2 - .3], [.2, -h / 2 - .17], [q - .1, -h / 2 - .24], [q, -h / 2 - .12]], .05).translate(0, 0, .04)));
    if (small) return;
    for (const k of [-1, 1]) {
      const sw = w / 2 - .005, open = p.shutters === 'open', x = open ? k * (w / 2 + .109 + sw / 2) : k * sw / 2, z = open ? .06 : .085;
      trim.push(place(box([sw, h, .035], [x, 0, z])));
      white.push(place(extrudeFront([[x, -.17], [x + .1, 0], [x, .17], [x - .1, 0]], .012).translate(0, h * .2, z + .02)), place(box([sw * .66, .05, .012], [x, -h * .3, z + .02])));
    }
  };
  const wy = base + 1.62, zf = hz + r;
  for (const x of p.porch ? [-2.55, -.55] : [-2.55, -.45]) win(g => g.translate(x, wy, zf));
  for (const k of [-1, 1]) { for (const z of [-1.35, 1.35]) win(g => g.rotateY(k * Math.PI / 2).translate(k * (hx + r), wy, z)); win(g => g.rotateY(k * Math.PI / 2).translate(k * (hx + .03), eave + .72, 0), .5, .62, true); }
  b.add('window_glass', combine(glass), 'glass'); b.add('window_surrounds', combine(white), 'white'); b.add('shutters_and_carving', combine(trim), 'trim');
  const dx = 2.35, pd = p.porch ? 1.5 : 0, dz = zf + pd, fy = base;
  if (p.porch) {
    const pw = 1.75, ph = 2.35, n = 9;
    b.add('porch_floor', box([pw + .1, base, pd + .1], [dx, base / 2, zf + pd / 2]), 'stone');
    b.add('porch_boards', combine([...[-1, 1].flatMap(k => Array.from({ length: 7 }, (_, i) => box([.05, ph, pd / 7 - .02], [dx + k * pw / 2, fy + ph / 2, zf - .05 + (i + .5) * (pd + .05) / 7]))), ...Array.from({ length: n }, (_, i) => { const x = -pw / 2 + (i + .5) * pw / n, door = Math.abs(x) < .5, y0 = door ? fy + 2.02 : fy, y1 = fy + ph + (pw / 2 - Math.abs(x)) * .62; return box([pw / n - .02, y1 - y0, .05], [dx + x, (y0 + y1) / 2, dz]); })]), 'log', { shade: 1.1 });
    const pr = fy + ph + pw / 2 * .62 + .1, pa = Math.atan(.62), pl = (pw / 2 + .25) / Math.cos(pa);
    b.add('porch_roof', combine([-1, 1].map(k => box([pl, .05, pd + .45], [0, 0, 0]).rotateZ(-k * pa).translate(dx + k * (pw / 2 + .25) / 2, pr - (pw / 2 + .25) * .31, zf + pd / 2 + .12))), 'roof', { shade: 1.06 });
  }
  b.add('door', combine([box([.96, 1.98, .06], [dx, fy + .99, dz + .02])]), 'trim', { shade: .92 });
  b.add('door_panels', combine([box([.6, .6, .03], [dx, fy + 1.42, dz + .06]), box([.6, .6, .03], [dx, fy + .56, dz + .06]), ...[-1, 1].map(k => box([.1, 2.05, .1], [dx + k * .53, fy + 1.02, dz + .03])), box([1.24, .12, .12], [dx, fy + 2.06, dz + .04])]), 'white');
  b.add('door_steps', combine([box([1.3, base * .66, .32], [dx, base * .33, dz + .18]), box([1.3, base * .33, .32], [dx, base * .165, dz + .5])]), 'stone', { shade: 1.12 });
  b.add('chimney', combine([box([.55, 1.5, .55], [-1.5, ridge - .15, -.7]), box([.68, .12, .68], [-1.5, ridge + .62, -.7])]), 'brick');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
