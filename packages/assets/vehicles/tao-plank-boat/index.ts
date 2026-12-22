import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, loft, resolveParams, rod, surfaceDisc, triMesh,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tao-plank-boat', version: '0.1.0', category: 'vehicles', ethnicGroups: ['gaoshan'],
  name: { zh: '达悟人拼板舟', en: 'Tao plank boat' },
  summary: {
    zh: '台湾兰屿的达悟人（旧称雅美人）用一块块弧形木板拼合渔舟，全船不用一根铁钉。大船用 27 块板，小船用 21 块。船头船尾同样高高翘起，船身以红、白、黑三色作画。雕绘纹饰的船要举行下水仪式，没有雕纹的白船则不必。',
    en: 'The Tao people of Orchid Island, Taiwan, once known as the Yami, join curved planks into fishing boats without a single iron nail. Large boats use 27 pieces and small ones 21. Bow and stern sweep up alike and the hull is painted red, white and black. A carved boat is launched with a ceremony. A plain white one needs none.',
  },
  tags: ['台湾', '兰屿', '达悟', '雅美', '渔舟', '飞鱼', '木舟', 'Taiwan', 'Orchid Island', 'Yami', 'fishing boat', 'canoe'],
  dimensions: [6.681, 2.032, 2.936], triangleBudget: 2000, license: 'CC-BY-4.0',
  etiquette: {
    zh: '拼板舟与飞鱼季、下水仪式相连，雕绘的船尤其郑重。请不要当作滑稽或可随意毁坏的道具。',
    en: 'These boats belong with the flying-fish season and with launching rites, above all the carved ones. Please do not use them as comic or disposable props.',
  },
};

export const params = defineParams({
  size: {
    type: 'choice', options: ['large', 'small'], default: 'large', affects: 'geometry',
    label: { zh: '船型', en: 'Size' },
    optionLabels: { large: { zh: '大船', en: 'Large boat' }, small: { zh: '小船', en: 'Small boat' } },
    describe: { zh: '多人划的大船，或一两人用的小船。', en: 'A large boat for a crew, or a small one for one or two people.' },
  },
  painted: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '纹饰', en: 'Painted patterns' },
    describe: { zh: '齿纹和船首尾的同心圆纹。关闭后为没有纹饰的白船。', en: 'Toothed bands and concentric circles at both ends. Turn off for an undecorated white boat.' },
  },
  oars: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '船桨', en: 'Oars' },
    describe: { zh: '架在船舷上的木桨。', en: 'Wooden oars resting on the gunwales.' },
  },
  whiteColor: { type: 'color', default: '#ece6d8', label: { zh: '白色', en: 'White' }, describe: { zh: '取自贝壳灰的白。', en: 'White, traditionally from shell lime.' } },
  redColor: { type: 'color', default: '#9c3527', label: { zh: '红色', en: 'Red' }, describe: { zh: '取自红土的红。', en: 'Red, traditionally from earth.' } },
  blackColor: { type: 'color', default: '#25211f', label: { zh: '黑色', en: 'Black' }, describe: { zh: '取自锅底炭黑的黑。', en: 'Black, traditionally from pot soot.' } },
});

export type PlankBoatParams = ParamValues<typeof params>;
export const presets = {
  large: {}, small: { size: 'small' }, white: { painted: false },
} satisfies Record<string, Partial<PlankBoatParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  large: { zh: '大船', en: 'Large boat' }, small: { zh: '小船', en: 'Small boat' }, white: { zh: '白船', en: 'White boat' },
};

export function createAsset(input: Partial<PlankBoatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('white', p.whiteColor).zone('red', p.redColor).zone('black', p.blackColor).zone('wood', '#a8784a');
  const big = p.size === 'large';
  const L = big ? 6.6 : 3.2, H = big ? 1.95 : 1.25, mid = big ? .82 : .52, beam = big ? 1.5 : .84, keel = L * .66;

  // t runs bow to stern (-1..1), v from the keel to the gunwale (0..1).
  const hull = (t: number, v: number, inset = 0): Vector3Tuple => {
    const k = Math.abs(t);
    const x = t * (keel / 2 + (L / 2 - keel / 2) * Math.pow(v, .75));
    const low = .16 * H * k ** 4 + inset * .8, high = mid + (H - mid) * k ** 3.4;
    const half = Math.max(0, beam / 2 * (1 - k ** 2.4) - inset);
    return [x, low + (high - low) * v, half * Math.sin(Math.pow(v, .8) * Math.PI / 2 * .94)];
  };
  const ts = Array.from({ length: 15 }, (_, i) => Math.sin((i / 14 - .5) * Math.PI * .96) / Math.sin(.48 * Math.PI));
  const vs = [0, .34, .62, .86, 1];
  const paint: Record<'white' | 'red' | 'black', Vector3Tuple[][]> = { white: [], red: [], black: [] };
  const inside: Vector3Tuple[][] = [], rail: Vector3Tuple[][] = [];
  for (const side of [1, -1]) {
    const on = (t: number, v: number, inset = 0): Vector3Tuple => { const [x, y, z] = hull(t, v, inset); return [x, y, z * side]; };
    const face = (list: Vector3Tuple[][], q: Vector3Tuple[]) => {
      if (side < 0) q.reverse();
      list.push([q[0]!, q[1]!, q[2]!], ...(q.length > 3 ? [[q[0]!, q[2]!, q[3]!]] : []));
    };
    for (let i = 0; i < ts.length - 1; i++) {
      const [t0, t1] = [ts[i]!, ts[i + 1]!];
      for (let s = 0; s < 4; s++) {
        const [A, B, C, D] = [on(t0, vs[s]!), on(t1, vs[s]!), on(t1, vs[s + 1]!), on(t0, vs[s + 1]!)];
        if (!p.painted || s === 1 || s === 2) face(paint.white, [A, B, C, D]);
        else if (s === 0) face(paint.red, [A, B, C, D]);
        else {
          // Teeth share the edges of the plank, so the pattern is the plank.
          const m = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2, (C[2] + D[2]) / 2] as Vector3Tuple;
          face(paint.black, [A, B, m]);
          face(paint.white, [A, m, D]);
          face(paint.white, [B, C, m]);
        }
      }
      for (const [v0, v1] of [[0, .5], [.5, 1]] as const) face(inside, [on(t1, v0, .035), on(t0, v0, .035), on(t0, v1, .035), on(t1, v1, .035)]);
      face(rail, [on(t0, 1), on(t1, 1), on(t1, 1, .035), on(t0, 1, .035)]);
    }
  }
  b.add('hull_white', triMesh(paint.white), 'white');
  if (p.painted) {
    b.add('hull_red', triMesh(paint.red), 'red');
    b.add('hull_black', triMesh(paint.black), 'black');
  }
  b.add('hull_inside', triMesh(inside), 'wood', { shade: .72 });
  b.add('gunwales', triMesh(rail), p.painted ? 'black' : 'wood');
  const stem = (k: number) => loft([0, .25, .5, .75, 1].map((v) => {
    const [x, y] = hull(k, v);
    return { at: [x, y + (v === 1 ? .04 : 0), 0] as Vector3Tuple, rx: .035, ry: .045 };
  }), { rect: true, side: [0, 0, 1] });
  b.add('stem_posts', combine([stem(-1), stem(1)]), p.painted ? 'red' : 'wood');
  b.add('keel', loft([-1, -.8, -.4, .4, .8, 1].map((t) => { const [x, y] = hull(t, 0); return { at: [x, y + .005, 0] as Vector3Tuple, rx: .04, ry: .035 }; }), { rect: true, side: [0, 0, 1] }), p.painted ? 'black' : 'wood');

  if (p.painted) {
    const r = big ? .19 : .12;
    const rings: ['black' | 'white' | 'red', number, number, number][] = [['black', 1, 20, .74], ['white', .68, 10, 1], ['red', .5, 10, 1], ['white', .3, 10, 1], ['black', .15, 8, 1]];
    rings.forEach(([zone, k, sides, star], i) => b.add('eye_ring_' + (i + 1), combine([-1, 1].flatMap((end) => [1, -1].map((side) => {
      const s: SurfacePoint = (u, v) => { const [x, y, z] = hull(side > 0 ? u : -u, v); return [x, y, z * side]; };
      return surfaceDisc(s, end * .7, .62, r * k, .022 + i * .004, sides, star);
    }))), zone));
  }
  const seats = big ? [-.55, -.28, 0, .28, .55] : [-.3, .25];
  b.add('thwarts', combine(seats.map((t) => {
    const [x, y, z] = hull(t, .72, .02);
    return box([big ? .2 : .16, .035, z * 2], [x, y, 0]);
  })), 'wood');
  if (p.oars) {
    const oar = (t: number, side: number) => {
      const [x, y, z] = hull(t, 1);
      const at = (d: number): Vector3Tuple => [x, y + .045 - (d - z) * .32, d * side];
      const out = big ? .72 : .42;
      return [rod(at(z * .35), at(z + out * .5), .022, 5), loft([{ at: at(z + out * .48), rx: .03, ry: .014 }, { at: at(z + out * .62), rx: .075, ry: .012 }, { at: at(z + out), rx: .06, ry: .008 }], { rect: true })];
    };
    b.add('oars', combine(seats.filter((_, i) => i % 2 === 0).flatMap((t) => [...oar(t + .06, 1), ...oar(t + .06, -1)])), 'wood', { shade: 1.12 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
