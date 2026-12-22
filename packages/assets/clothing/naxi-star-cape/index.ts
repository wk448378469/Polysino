import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, lerp, loft, quadMesh, rack, resolveParams, surfaceDisc, surfaceFrame, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'naxi-star-cape', version: '0.1.0', category: 'clothing', ethnicGroups: ['naxi'],
  name: { zh: '纳西族七星羊皮披肩', en: 'Naxi seven-star cape' },
  summary: {
    zh: '丽江的纳西族妇女背东西时，背上垫着一整张羊皮。黑呢下面并排钉着七只彩绣圆盘，每只垂下一对羊皮细带。旧式披肩的肩头还有两只大圆盘，说是日和月，合起来便是“披星戴月”。',
    en: 'Naxi women in Lijiang wear a whole sheepskin on the back to cushion their loads. Seven embroidered discs sit in a row below a band of black wool, each with a pair of leather thongs. Older capes add two large discs at the shoulders for the sun and moon, so the wearer carries the night sky as she works.',
  },
  tags: ['云南', '丽江', '羊皮', '七星', '披星戴月', '刺绣', 'Yunnan', 'Lijiang', 'sheepskin', 'cape', 'embroidery', 'Big Dipper'],
  dimensions: [1.14, 1.036, 0.34], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  sunMoon: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '日月盘', en: 'Sun and moon' }, describe: { zh: '旧式披肩肩头的两只大圆盘。', en: 'The two large shoulder discs of older capes.' } },
  height: {
    type: 'range', default: 0.82, min: 0.7, max: 0.92, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '披肩长', en: 'Length' },
    describe: { zh: '估计值，羊皮大小不一。', en: 'An estimate. Skins vary in size.' },
  },
  skinColor: { type: 'color', default: '#e9dfc8', label: { zh: '羊皮', en: 'Sheepskin' }, describe: { zh: '硝白后的光面。', en: 'The tanned smooth side.' } },
  woolColor: { type: 'color', default: '#22232b', label: { zh: '黑呢', en: 'Black wool' }, describe: { zh: '盖住上部约三分之一。', en: 'Covers about the top third.' } },
  discColor: { type: 'color', default: '#c4354a', label: { zh: '圆盘', en: 'Discs' }, describe: { zh: '丝绣圆盘的主色。', en: 'Main colour of the silk discs.' } },
});

export type NaxiStarCapeParams = ParamValues<typeof params>;
export const presets = {
  old: {},
  seven: { sunMoon: false, discColor: '#2f73b5' },
  black: { skinColor: '#3a3532', woolColor: '#15161c', discColor: '#d38b2c' },
} satisfies Record<string, Partial<NaxiStarCapeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  old: { zh: '日月七星', en: 'Sun, moon and stars' },
  seven: { zh: '七星式', en: 'Seven stars only' },
  black: { zh: '黑羊皮', en: 'Black sheepskin' },
};

export function createAsset(input: Partial<NaxiStarCapeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('skin', p.skinColor).zone('wool', p.woolColor).zone('disc', p.discColor)
    .zone('gold', '#e4b84e').zone('blue', '#3a78b8').zone('strap', '#f1ede2').zone('wood', '#8a6340');
  const H = p.height, bar = H + .2, top = bar - .035, N = 16, M = 6;
  // The back is gently rounded. u runs across, s runs from hem (0) to top (1).
  const drop = (u: number) => H * (1 + .05 * Math.exp(-((u / .24) ** 2)) - .05 * Math.exp(-(((Math.abs(u) - .42) / .16) ** 2)) - .17 * Math.abs(u) ** 7);
  const skin = (o: number): SurfacePoint => (u, s) => { const w = lerp(.4, .34, s), a = u * .72; return [Math.sin(a) / .72 * w, top - drop(u) * (1 - s), .22 * (Math.cos(a) - 1) + .03 * (1 - s) + o]; };
  const front = skin(0), back = skin(-.011), us = (i: number) => -1 + 2 * i / N, cut = .66;
  const sheet = (f: SurfacePoint, s0: number, s1: number, m: number, rev = false) => Array.from({ length: N * m }, (_, q): Vector3Tuple[] => { const i = q % N, j = Math.floor(q / N), [a, c] = [lerp(s0, s1, j / m), lerp(s0, s1, (j + 1) / m)]; const l = [f(us(i), a), f(us(i + 1), a), f(us(i + 1), c), f(us(i), c)]; return rev ? l.reverse() : l; });
  b.add('leather', quadMesh(sheet(front, 0, cut, M)), 'skin');
  b.add('wool_band', quadMesh(sheet(front, cut, 1, 3)), 'wool');
  b.add('fleece', quadMesh(sheet(back, 0, 1, M, true)), 'skin', { shade: .82 });
  const edge: Vector3Tuple[][] = [];
  for (let i = 0; i < N; i++) for (const [s, r] of [[0, false], [1, true]] as const) { const q = [back(us(i), s), back(us(i + 1), s), front(us(i + 1), s), front(us(i), s)]; edge.push(r ? q.reverse() : q); }
  const levels = [0, 1, 2, 3, 4, 5, 6].map(j => cut * j / M).concat([1, 2, 3].map(j => cut + (1 - cut) * j / 3));
  levels.slice(1).forEach((s1, j) => { const s0 = levels[j]!; for (const u of [-1, 1]) { const q = [back(u, s0), front(u, s0), front(u, s1), back(u, s1)]; edge.push(u < 0 ? q : q.reverse()); } });
  b.add('edges', quadMesh(edge), 'skin', { shade: .92 });
  b.add('wool_trim', surfaceRibbon(front, Array.from({ length: N + 1 }, (_, i) => [us(i) * .995, cut + .012] as const), .012, .0015), 'blue');
  const star = (u: number, s: number, r: number) => [surfaceDisc(front, u, s, r, .0014, 14), surfaceDisc(front, u, s, r * .78, .0026, 14), surfaceDisc(front, u, s, r * .62, .0038, 16, .52), surfaceDisc(front, u, s, r * .2, .005, 8)];
  const layers: BufferGeometry[][] = [[], [], [], []], thongs: BufferGeometry[] = [];
  const spots = Array.from({ length: 7 }, (_, i): [number, number, number] => [(i - 3) * .29, cut, .035]);
  if (p.sunMoon) spots.push([-.6, .86, .075], [.6, .86, .075]);
  for (const [u, s, r] of spots) {
    star(u, s, r).forEach((g, i) => layers[i]!.push(g));
    if (r > .05) continue;
    // Each thong is knotted through the middle of its disc and hangs free.
    for (const k of [-1, 1]) thongs.push(loft([[0, .007], [-.05, .012], [-.27, .016]].map(([y, z], i) => { const f = surfaceFrame(front, u, s).p; return { at: [f.x + k * [.003, .008, .013][i]!, f.y + y!, f.z + z!] as Vector3Tuple, rx: .0034, ry: .0013 }; }), { rect: true }));
  }
  b.add('disc_edges', combine(layers[0]!), 'gold');
  b.add('discs', combine(layers[1]!), 'disc');
  b.add('disc_stars', combine(layers[2]!), 'blue');
  b.add('disc_centres', combine(layers[3]!), 'gold');
  b.add('thongs', combine(thongs), 'skin', { shade: 1.05 });
  // White cotton bands leave the top corners, cross the rail and hang in front.
  const bands: BufferGeometry[] = [], flowers: BufferGeometry[] = [];
  for (const k of [-1, 1]) {
    const c = front(k * .78, .985), x = k * .44;
    const strip = (path: Vector3Tuple[]) => bands.push(loft(path.map(at => ({ at, rx: .019, ry: .0018 })), { rect: true, side: [1, 0, 0] }));
    // Up from the corner, along the top of the rail, then over it and down.
    strip([[c[0], c[1] - .03, c[2] - .004], [c[0], c[1] + .006, c[2] - .004], [c[0], bar - .004, -.0165], [c[0], bar + .0135, -.007], [c[0], bar + .0145, .007]]);
    bands.push(box([Math.abs(x - c[0]), .003, .02], [(x + c[0]) / 2, bar + .0145, 0]));
    strip([[x, bar - .3, -.0195], [x, bar - .004, -.0165], [x, bar + .0135, -.007], [x, bar + .0135, .007], [x, bar - .004, .0165], [x, bar - .52, .02]]);
    for (const [y, r] of [[.33, .012], [.395, .017], [.465, .012]] as const) flowers.push(extrudeFront(Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, q = i % 2 ? r * .45 : r; return [Math.sin(a) * q, -Math.cos(a) * q]; }), .001).translate(x, bar - y, .0222));
  }
  b.add('straps', combine(bands), 'strap', { shade: .86 });
  b.add('strap_flowers', combine(flowers), 'blue');
  b.add('stand', rack(1.04, bar, .34), 'wood');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
