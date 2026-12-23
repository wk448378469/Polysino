/**
 * Great drum of the Jino (基诺族大鼓): a hollowed log with a cowhide at each end,
 * held by studs and a ring of square wooden pegs. Sources: ./culture.md
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, lathe, loft, quadMesh, resolveParams, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'jino-sun-drum', version: '0.1.0', category: 'instruments', ethnicGroups: ['jino'],
  name: { zh: '基诺族大鼓（太阳鼓）', en: 'Jino sun drum' },
  summary: {
    zh: '云南景洪基诺山的基诺族相传，祖先藏在大鼓里躲过了洪水，族人因此自称从鼓里走出来的人。大鼓用整段木头掏空，两端蒙上带毛的黄牛皮，边上各钉一圈木楔，像太阳的光芒。平日大鼓供在长老家里，特懋克节祭过鼓才敲响，新的一年由此开始。',
    en: 'On Jino Mountain in Jinghong, Yunnan, people tell how their ancestors survived the flood inside a great drum. The body is a hollowed log with a cowhide, hair still on, at each end. Wooden pegs ring both rims like rays of the sun. The drum is kept in an elder’s house. When it sounds at the new-year festival, after the rites, the year begins.',
  },
  tags: ['云南', '景洪', '西双版纳', '基诺山', '特懋克节', '大鼓舞', 'Yunnan', 'Jinghong', 'Xishuangbanna', 'percussion', 'sacred'],
  dimensions: [1.007, 1.006, 1.302], triangleBudget: 2000, license: 'CC-BY-4.0', sacred: true,
  etiquette: {
    zh: '大鼓是基诺族神圣的祭器，与祖先和年节祭祀相连。请不要用作可破坏的道具，也不要拿它取笑。',
    en: 'The great drum is a sacred vessel of the Jino, tied to ancestors and the new-year rites. Never make it destructible or use it for mockery.',
  },
};

export const params = defineParams({
  pegs: {
    type: 'range', default: 20, min: 14, max: 20, step: 1, affects: 'geometry',
    label: { zh: '木楔数', en: 'Pegs' },
    describe: { zh: '每一端的木楔数。馆藏那只一端 17 根，一端 20 根。', en: 'Pegs at each end. The museum drum has 17 at one end and 20 at the other.' },
  },
  depth: {
    type: 'range', default: 1.3, min: 1.1, max: 1.5, step: .05, unit: 'm', affects: 'geometry',
    label: { zh: '鼓身长', en: 'Body length' },
    describe: { zh: '两面鼓皮之间的长度，常见 130 到 150 厘米。', en: 'Distance between the two heads, usually 130 to 150 cm.' },
  },
  stand: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '木架', en: 'Stand' },
    describe: { zh: '跳鼓舞时托起大鼓的木架。', en: 'The wooden stand used during the drum dance.' },
  },
  mallets: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '鼓槌', en: 'Mallets' },
    describe: { zh: '搁在鼓身上方的一对木槌。', en: 'A pair of wooden mallets resting on the drum.' },
  },
  bodyColor: { type: 'color', default: '#6f4b34', label: { zh: '鼓身', en: 'Body' }, describe: { zh: '木质鼓身的颜色。', en: 'Colour of the wooden shell.' } },
  skinColor: { type: 'color', default: '#8c6446', label: { zh: '鼓皮', en: 'Skin' }, describe: { zh: '带毛的黄牛皮。', en: 'Cowhide with the hair left on.' } },
  pegColor: { type: 'color', default: '#a58a63', label: { zh: '木楔', en: 'Pegs colour' }, describe: { zh: '光芒状木楔的颜色。', en: 'Colour of the radiating pegs.' } },
});

export type SunDrumParams = ParamValues<typeof params>;
export const presets = {
  festival: {}, dark: { bodyColor: '#3f2a20', skinColor: '#5e4231', pegColor: '#8b5a36' }, drumOnly: { stand: false, mallets: false },
} satisfies Record<string, Partial<SunDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  festival: { zh: '节日大鼓', en: 'Festival drum' }, dark: { zh: '深色鼓身', en: 'Dark shell' }, drumOnly: { zh: '只看鼓', en: 'Drum only' },
};

export function createAsset(input: Partial<SunDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('skin', p.skinColor).zone('peg', p.pegColor).zone('worn', '#d8c4a4').zone('stud', '#b9b6ab').zone('rope', '#a08455').zone('stand', '#6a4a33');
  const S = 20, R = .2714, WALL = .035, h = p.depth / 2, cy = .57, n = p.pegs;
  const at = (a: number, r: number, z: number): Vector3Tuple => [r * Math.sin(a), cy + r * Math.cos(a), z];
  // Flat facets face straight up and to the sides, where the sound holes sit.
  const edge = (i: number) => (i - .5) / S * Math.PI * 2;
  const holes = [S / 4, S * 3 / 4], hz = .042;
  const zs = [-h + .012, -hz, hz, h - .012];
  const outer: Vector3Tuple[][] = [], inner: Vector3Tuple[][] = [];
  for (let i = 0; i < S; i++) for (let k = 0; k < 3; k++) {
    const [a, c, z0, z1] = [edge(i), edge(i + 1), zs[k]!, zs[k + 1]!];
    const o = [at(a, R, z0), at(a, R, z1), at(c, R, z1), at(c, R, z0)] as const;
    const q = [at(a, R - WALL, z0), at(a, R - WALL, z1), at(c, R - WALL, z1), at(c, R - WALL, z0)] as const;
    if (k === 1 && holes.includes(i)) for (let e = 0; e < 4; e++) { const g = (e + 1) % 4; inner.push([o[g]!, o[e]!, q[e]!, q[g]!].reverse()); }
    else { outer.push([...o]); inner.push([...q].reverse()); }
  }
  b.add('shell', quadMesh(outer), 'body');
  b.add('hollow', quadMesh(inner), 'body', { shade: .55 });

  // Hide folds back over the shell; both ends are alike.
  const lay = (g: BufferGeometry, k: number) => (k > 0 ? g.rotateX(Math.PI / 2) : g.rotateX(-Math.PI / 2)).translate(0, cy, 0);
  const fold = .12;
  const ends = (make: (k: number) => BufferGeometry) => combine([make(1), make(-1)]);
  b.add('heads', ends((k) => lay(lathe([[R - .012, h - fold], [R + .004, h - fold + .002], [R + .007, h - .012], [R - .004, h], [0, h], [0, h - .006], [R - .012, h - .006], [R - .012, h - fold]], S, Math.PI / S), k)), 'skin');
  // Beating wears the hair from the middle.
  b.add('worn_patches', triMesh([1, -1].flatMap((k) => {
    const pts = Array.from({ length: 11 }, (_, i): Vector3Tuple => {
      const a = i / 11 * Math.PI * 2, r = .118 + .014 * Math.sin(a * 2 + k) + .007 * Math.cos(i * 4.1);
      return [Math.sin(a) * r * .88, cy + Math.cos(a) * r * 1.12, k * (h + .0008)];
    });
    return pts.map((q, i): Vector3Tuple[] => { const g = pts[(i + 1) % 11]!, c: Vector3Tuple = [0, cy, k * (h + .0008)]; return k > 0 ? [c, g, q] : [c, q, g]; });
  })), 'worn');

  const angles = Array.from({ length: n }, (_, i) => (i + .5) / n * Math.PI * 2);
  // Square pegs, wide at the root, 15 cm long, leaning a little inward along the drum.
  b.add('sun_pegs', ends((k) => combine(angles.map((a) => loft([
    { at: at(a, R - .02, k * (h - .085)), rx: .017, ry: .017 }, { at: at(a, R + .15, k * (h - .115)), rx: .008, ry: .009 },
  ], { rect: true, side: [Math.cos(a), -Math.sin(a), 0] })))), 'peg');
  // Two rows of studs hold the lapped hide.
  const M = 24;
  b.add('studs', triMesh([1, -1].flatMap((k) => [.035, .055].flatMap((back, row) => Array.from({ length: M }, (_, i) => {
    const a = (i + row * .5) / M * Math.PI * 2, z = k * (h - back), d = .007, step = Math.PI * 2 / S;
    const off = ((a + step / 2) % step) - step / 2, low = (R + .005) * Math.cos(step / 2) / Math.cos(off) - .001;
    const base = [0, 1, 2].map((m) => { const u = m / 3 * Math.PI * 2; return at(a + Math.sin(u) * d / low, low, z + Math.cos(u) * d); });
    const top = at(a, low + .007, z);
    return base.map((q, m): Vector3Tuple[] => [q, base[(m + 1) % 3]!, top]);
  }).flat()))), 'stud');
  // Split-bamboo loops on top take the carrying pole.
  b.add('carrying_loops', ends((k) => loft([[-.036, -.025], [-.05, .03], [-.03, .075], [.03, .075], [.05, .03], [.036, -.025]].map(([x, y]) => ({ at: [x!, cy + R + y!, k * (h - .26)] as Vector3Tuple, rx: .007, ry: .007 })), { sides: 5, side: [0, 0, 1] })), 'rope');
  if (p.stand) {
    const z = .3, rest = cy - R;
    const legs = [], bars = [], cradles = [];
    for (const k of [-1, 1]) {
      bars.push(box([.86, .07, .07], [0, rest - .03, k * z]));
      for (const x of [-1, 1]) {
        legs.push(loft([{ at: [x * .47, 0, k * (z + .06)], rx: .035, ry: .035 }, { at: [x * .37, rest + .02, k * z], rx: .035, ry: .035 }], { rect: true }));
        const dx = .2, y = cy - Math.sqrt(R * R - dx * dx);
        cradles.push(loft([{ at: [x * (dx + .07), rest, k * z], rx: .05, ry: .035 }, { at: [x * (dx + .03), y + .02, k * z], rx: .025, ry: .035 }], { rect: true }));
      }
    }
    b.add('stand_legs', combine(legs), 'stand');
    b.add('stand_bars', combine([...bars, ...[-1, 1].map((x) => box([.05, .05, 2 * z + .05], [x * .415, .14, 0]))]), 'stand', { shade: .9 });
    b.add('stand_cradles', combine(cradles), 'stand', { shade: 1.15 });
  }
  if (p.mallets) {
    // The pair lies on the flat facet along the top.
    const y = cy + R * Math.cos(Math.PI / S), r = .017;
    const mallet = (k: number) => loft([
      { at: [k * .021, y + .009, -.2], rx: .009, ry: .009 }, { at: [k * .021, y + .01, .015], rx: .01, ry: .01 },
      { at: [k * .021, y + r - .0003, .025], rx: r, ry: r }, { at: [k * .021, y + r - .0003, .13], rx: r, ry: r },
    ], { sides: 6, side: [0, -1, 0] });
    b.add('mallets', combine([mallet(-1), mallet(1)]), 'peg', { shade: .85 });
  }
  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
