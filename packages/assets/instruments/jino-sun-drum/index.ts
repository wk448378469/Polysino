import type { BufferGeometry } from 'three';
import {
  AssetBuilder, box, combine, defineParams, lathe, loft, resolveParams, rod,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'jino-sun-drum', version: '0.1.0', category: 'instruments', ethnicGroups: ['jino'],
  name: { zh: '基诺族大鼓（太阳鼓）', en: 'Jino sun drum' },
  summary: {
    zh: '云南景洪基诺山的基诺族相传，祖先藏在大鼓里躲过了洪水，族人因此自称从鼓里走出来的人。大鼓用整段木头掏空，两端蒙皮，鼓边一圈木条向外伸开，像太阳的光芒。特懋克节时，人们敲响大鼓，边唱边舞。',
    en: 'On Jino Mountain in Jinghong, Yunnan, people tell how their ancestors survived the flood inside a great drum. The body is a hollowed log with a skin at each end. Wooden pegs spread around the rim like rays of the sun. The drum sounds for songs and dances at the new-year festival.',
  },
  tags: ['云南', '景洪', '西双版纳', '基诺山', '特懋克节', '大鼓舞', 'Yunnan', 'Jinghong', 'Xishuangbanna', 'percussion', 'sacred'],
  dimensions: [1.007, 1.02, 0.74], triangleBudget: 2000, license: 'CC-BY-4.0', sacred: true,
  etiquette: {
    zh: '大鼓是基诺族神圣的祭器，与祖先和年节祭祀相连。请不要用作可破坏的道具，也不要拿它取笑。',
    en: 'The great drum is a sacred vessel of the Jino, tied to ancestors and the new-year rites. Never make it destructible or use it for mockery.',
  },
};

export const params = defineParams({
  pegs: {
    type: 'range', default: 16, min: 12, max: 20, step: 2, affects: 'geometry',
    label: { zh: '木条数', en: 'Pegs' },
    describe: { zh: '鼓边张皮木条的数量。', en: 'Number of tensioning pegs around the rim.' },
  },
  depth: {
    type: 'range', default: .74, min: .6, max: 1.1, step: .02, unit: 'm', affects: 'geometry',
    label: { zh: '鼓身长', en: 'Body length' },
    describe: { zh: '两面鼓皮之间的长度。', en: 'Distance between the two heads.' },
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
  bodyColor: { type: 'color', default: '#8d4b2b', label: { zh: '鼓身', en: 'Body' }, describe: { zh: '木质鼓身的颜色。', en: 'Colour of the wooden shell.' } },
  skinColor: { type: 'color', default: '#e6d2a6', label: { zh: '鼓皮', en: 'Skin' }, describe: { zh: '鼓面和翻边的颜色。', en: 'Drum heads and their lapped edges.' } },
  pegColor: { type: 'color', default: '#d39a3f', label: { zh: '木条', en: 'Pegs colour' }, describe: { zh: '光芒状木条的颜色。', en: 'Colour of the radiating pegs.' } },
});

export type SunDrumParams = ParamValues<typeof params>;
export const presets = {
  festival: {}, dark: { bodyColor: '#4a2c1f', pegColor: '#b5673a' }, drumOnly: { stand: false, mallets: false },
} satisfies Record<string, Partial<SunDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  festival: { zh: '节日大鼓', en: 'Festival drum' }, dark: { zh: '深色鼓身', en: 'Dark shell' }, drumOnly: { zh: '只看鼓', en: 'Drum only' },
};

export function createAsset(input: Partial<SunDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('skin', p.skinColor).zone('peg', p.pegColor).zone('rope', '#6e5637').zone('stand', '#6a4a33');
  const R = .29, h = p.depth / 2, cy = .57, S = 22;
  const lay = (g: BufferGeometry) => g.rotateX(Math.PI / 2).translate(0, cy, 0);
  const n = p.pegs, zPeg = h - .1;
  b.add('shell', lay(lathe([[R - .008, -h + .06], [R, -h * .5], [R + .008, 0], [R, h * .5], [R - .008, h - .06]], S)), 'body');
  b.add('front_head', lay(lathe([[R - .009, h - .066], [R + .002, h - .064], [R + .002, h - .01], [R - .012, h], [0, h]], S)), 'skin');
  b.add('back_head', lay(lathe([[0, -h], [R - .012, -h], [R + .002, -h + .01], [R + .002, -h + .064], [R - .009, -h + .066]], S)), 'skin');
  b.add('head_edges', lay(combine([-h + .012, h - .012].map((y) => lathe([[R + .001, y - .009], [R + .009, y - .005], [R + .009, y + .005], [R + .001, y + .009]], S)))), 'rope');
  const at = (a: number, r: number, z: number): [number, number, number] => [r * Math.sin(a), cy + r * Math.cos(a), z];
  const angles = Array.from({ length: n }, (_, i) => (i + .5) / n * Math.PI * 2);
  // Each peg enters the shell behind the head and leans towards the player.
  b.add('sun_pegs', combine(angles.map((a) => rod(at(a, R - .02, zPeg - .01), at(a, R + .145, zPeg + .05), .0135, 6, .018))), 'peg');
  b.add('peg_lacing', combine(angles.flatMap((a, i) => {
    const m = a + Math.PI / n, next = angles[(i + 1) % n]!;
    const tie = at(m, R + .006, h - .045);
    return [rod(at(a, R + .02, zPeg + .005), tie, .0035, 3), rod(tie, at(next, R + .02, zPeg + .005), .0035, 3)];
  })), 'rope');
  if (p.stand) {
    const z = Math.min(h - .2, .2), rest = cy - R;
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
    // The heads rest on the first facet either side of the drum's highest ridge.
    const slope = Math.tan(Math.PI / S);
    const mallet = (k: number) => {
      const x = .046, z = .025, r = .02;
      const contact = cy + R + .008 - .008 * z / (h * .5) - x * slope;
      const y = contact + r;
      return loft([
        { at: [k * .083, y - .012, -.2], rx: .009, ry: .009 }, { at: [k * x, y, z - .01], rx: .01, ry: .01 },
        { at: [k * x, y, z], rx: r, ry: r }, { at: [k * x, y, .13], rx: r, ry: r },
      ], { sides: 6, side: [0, -1, 0] });
    };
    b.add('mallets', combine([mallet(-1), mallet(1)]), 'peg', { shade: .85 });
  }
  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
