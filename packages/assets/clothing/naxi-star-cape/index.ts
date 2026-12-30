import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, hash2, loft, quadMesh, rack, resolveParams, surfaceDisc,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'naxi-star-cape', version: '0.2.0', category: 'clothing', ethnicGroups: ['naxi'],
  name: { zh: '纳西族七星羊皮披肩', en: 'Naxi seven-star cape' },
  summary: {
    zh: '丽江的纳西族妇女背东西时，背上垫着一整张羊皮。黑呢下沿并排钉着七只彩绣圆盘，每只垂下一对羊皮细带。旧式披肩的肩头还有两只大圆盘，说是日和月，合起来便是“披星戴月”。',
    en: 'Naxi women in Lijiang wear a whole sheepskin on the back to cushion their loads. Seven embroidered discs sit in a row along a band of black wool, each with a pair of leather thongs. Older capes add two large discs at the shoulders for the sun and moon, so the wearer carries the night sky as she works.',
  },
  tags: ['云南', '丽江', '羊皮', '七星', '披星戴月', '刺绣', 'Yunnan', 'Lijiang', 'sheepskin', 'cape', 'embroidery', 'Big Dipper'],
  dimensions: [1.194, 0.868, 0.312], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  sunMoon: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '日月盘', en: 'Sun and moon' }, describe: { zh: '旧式披肩肩头的两只大圆盘。', en: 'The two large shoulder discs of older capes.' } },
  height: {
    type: 'range', default: 0.67, min: 0.6, max: 0.8, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '披肩长', en: 'Length' },
    describe: { zh: '从黑呢上沿量到羊毛边。上海博物馆的一件长 67 厘米、宽 79 厘米。', en: 'From the top of the wool band to the edge of the fleece. One in the Shanghai Museum is 67 cm long and 79 cm wide.' },
  },
  skinColor: { type: 'color', default: '#e9dfc8', label: { zh: '羊皮', en: 'Sheepskin' }, describe: { zh: '硝白后的光面。', en: 'The tanned smooth side.' } },
  fleeceColor: { type: 'color', default: '#3d2f27', label: { zh: '羊毛', en: 'Fleece' }, describe: { zh: '从边缘露出的毛。', en: 'Wool showing round the edge.' } },
  woolColor: { type: 'color', default: '#22232b', label: { zh: '黑呢', en: 'Black wool' }, describe: { zh: '上部的宽幅黑呢。', en: 'The broad band across the top.' } },
  discColor: { type: 'color', default: '#b8344b', label: { zh: '绣线', en: 'Disc thread' }, describe: { zh: '圆盘中间一圈的绣线。', en: 'Thread in the middle ring of each disc.' } },
});

export type NaxiStarCapeParams = ParamValues<typeof params>;
export const presets = {
  old: {},
  seven: { sunMoon: false, discColor: '#8b4a8f' },
  white: { fleeceColor: '#f0e9da', skinColor: '#e2d3b6', discColor: '#c9702f' },
} satisfies Record<string, Partial<NaxiStarCapeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  old: { zh: '日月七星', en: 'Sun, moon and stars' },
  seven: { zh: '七星式', en: 'Seven stars only' },
  white: { zh: '白羊毛', en: 'White fleece' },
};

export function createAsset(input: Partial<NaxiStarCapeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('skin', p.skinColor).zone('fleece', p.fleeceColor).zone('wool', p.woolColor).zone('thread', p.discColor)
    .zone('turquoise', '#4bb7ae').zone('white', '#f1ede2').zone('ink', '#25262d').zone('wood', '#8a6340');
  // Drawn 86 cm wide, then reduced to the 79 cm of the museum piece. The length
  // includes the fleece, whose lowest facet lies just beside the middle of the tongue.
  const S = .79 / .86, H = (p.height / S - .0264) / .9907, bar = H + .22, top = bar - .1, band = .31;
  // The back bends round the wearer from side to side, so one row of facets
  // is enough for each layer. o is the distance out from the leather face.
  const bend = (o: number): SurfacePoint => (x, y) => [x, y, .01 - .5 * x * x + o];
  type Edge = (x: number) => number;
  const slab = (xs: readonly number[], hi: Edge, lo: Edge, back: number, front: number) => {
    const f = bend(front), r = bend(back), q: Vector3Tuple[][] = [];
    for (let i = 0; i < xs.length - 1; i++) {
      const [a, c] = [xs[i]!, xs[i + 1]!], [al, ah, cl, ch] = [lo(a), hi(a), lo(c), hi(c)];
      q.push([f(a, al), f(c, cl), f(c, ch), f(a, ah)], [r(c, cl), r(a, al), r(a, ah), r(c, ch)], [r(a, al), r(c, cl), f(c, cl), f(a, al)], [f(a, ah), f(c, ch), r(c, ch), r(a, ah)]);
    }
    const [a, c] = [xs[0]!, xs[xs.length - 1]!];
    q.push([r(a, lo(a)), f(a, lo(a)), f(a, hi(a)), r(a, hi(a))], [f(c, lo(c)), r(c, lo(c)), r(c, hi(c)), f(c, hi(c))]);
    return quadMesh(q);
  };
  // Hem: one broad tongue with a smaller scallop on either side.
  const hw = .3, arc = (v: number) => Math.sqrt(Math.max(0, 1 - v * v));
  const hem: Edge = x => { const u = Math.abs(x) / hw; return top - H * (u < .72 ? .75 + .25 * arc(u / .74) : .71 + .07 * arc((u - .86) / .14)); };
  const cols = [0, .2, .4, .55, .65, .715, .73, .78, .86, .94, 1].map(u => u * hw), xs = [...cols.slice(1).map(x => -x).reverse(), ...cols];
  b.add('leather', slab(xs, () => top - band + .03, hem, -.003, 0), 'skin');
  const wide = xs.map(x => x * 1.085);
  b.add('fleece', slab(wide, x => top - .015 - Math.max(0, Math.abs(x) - .23) * .85, x => hem(x / 1.085) - .016 - .014 * hash2(Math.round(x * 900), 0, 2), -.022, -.002), 'fleece');
  // The wool band is wider than the skin and ends in two drooping wings.
  const wing = [-.43, -.4, -.3, -.249, -.166, -.083, 0, .083, .166, .249, .3, .4, .43];
  const crest: Edge = x => top - Math.max(0, Math.abs(x) - .249) * .85, foot: Edge = x => top - band - (Math.abs(x) > .3 ? (Math.abs(x) - .3) * (Math.abs(x) > .41 ? -.35 : .5) : 0);
  b.add('wool_band', slab(wing, crest, foot, -.001, .005), 'wool');
  const face = bend(.005), layers: BufferGeometry[][] = [[], [], [], [], []], thongs: BufferGeometry[] = [];
  const spots = Array.from({ length: 7 }, (_, i): [number, number, number] => [(i - 3) * .083, top - band + .045, .036]);
  if (p.sunMoon) spots.push([-.249, top - .15, .066], [.249, top - .15, .066]);
  for (const [x, y, r] of spots) {
    // Ring upon ring of couched thread round a turquoise centre.
    [1, .9, .7, .52, .4].forEach((k, i) => layers[i]!.push(surfaceDisc(face, x, y, r * k, .0014 + i * .0009, 12)));
    if (r > .05) continue;
    // Both thongs come out through the middle of the disc and hang free.
    for (const k of [-1, 1]) thongs.push(loft([[0, .0095], [-.05, .012], [-.36, .014]].map(([d, z], i) => { const q = bend(z!)(x, y + d!); return { at: [q[0] + k * [.0035, .006, .014][i]!, q[1], q[2]] as Vector3Tuple, rx: .0032, ry: .0013 }; }), { rect: true }));
  }
  b.add('disc_rims', combine([...layers[0]!, ...layers[4]!]), 'turquoise');
  b.add('disc_white_rings', combine([...layers[1]!, ...layers[3]!]), 'white');
  b.add('disc_thread_rings', combine(layers[2]!), 'thread');
  b.add('thongs', combine(thongs), 'skin', { shade: .94 });
  // Broad cotton straps are stitched to the band. In wear they cross the chest
  // and tie at the waist. Here they lie along the rail with their ends in front.
  const straps: BufferGeometry[] = [], ink: BufferGeometry[] = [], stitches: BufferGeometry[] = [];
  for (const k of [-1, 1]) {
    const x = k * .13, out = k * .52, strip = (path: [number, number, number][], w: number[]) => straps.push(loft(path.map((at, i) => ({ at, rx: w[i]!, ry: .0018 })), { rect: true, side: [1, 0, 0] }));
    const z = bend(.0065)(x, 0)[2];
    strip([[x, top - .055, z], [x, top, z + .001], [x, bar - .004, .0165], [x, bar + .0135, .007], [x, bar + .0145, -.007]], [.034, .034, .034, .034, .034]);
    stitches.push(box([.06, .003, .002], [x, top - .048, z + .0022]));
    straps.push(box([Math.abs(out - x), .003, .022], [(x + out) / 2, bar + .0145, 0]));
    strip([[out, bar - .3, -.0195], [out, bar - .004, -.0165], [out, bar + .0135, -.007], [out, bar + .0135, .007], [out, bar - .004, .0165], [out, bar - .55, .02], [out, bar - .6, .02]], [.034, .034, .034, .034, .034, .034, .012]);
    for (let i = 0; i < 9; i++) ink.push(box([.062, i % 3 ? .005 : .012, .001], [out, bar - .25 - i * .02, .0208 - (i < 5 ? .0004 : 0)]));
    // The end carries a stitched plant opening like a pair of horns.
    const leaf = (a: number, c: number, d: number, e: number) => ink.push(extrudeFront(([[a, c], [a + .008, c - .004], [d + .004, e - .004], [d - .004, e]] as [number, number][]).map(([q, y]): [number, number] => [out + q, bar + y]), .001).translate(0, 0, .0222), extrudeFront(([[-a, c], [-d + .004, e], [-d - .004, e - .004], [-a - .008, c - .004]] as [number, number][]).map(([q, y]): [number, number] => [out + q, bar + y]), .001).translate(0, 0, .0222));
    leaf(.018, -.45, 0, -.515); leaf(.01, -.44, 0, -.485);
    ink.push(extrudeFront([[out, bar - .5], [out + .012, bar - .525], [out, bar - .555], [out - .012, bar - .525]].map(([a, c]): [number, number] => [a!, c!]), .001).translate(0, 0, .0222));
  }
  b.add('straps', combine(straps), 'white', { shade: .9 });
  b.add('strap_stitches', combine(stitches), 'thread');
  b.add('strap_embroidery', combine(ink), 'ink');
  b.add('stand', rack(1.2, bar, .34), 'wood');
  b.scale(S);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
