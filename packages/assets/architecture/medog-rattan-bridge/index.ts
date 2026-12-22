import { CatmullRomCurve3, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, hash2, jitter, loft, quadMesh, resolveParams, rock, rod,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'medog-rattan-bridge', version: '0.1.0', category: 'architecture', ethnicGroups: ['lhoba', 'monpa'],
  name: { zh: '墨脱藤网桥', en: 'Medog rattan bridge' },
  summary: {
    zh: '墨脱的珞巴族和门巴族用白藤编出一条悬在江上的长网。先拿箭把引线射过去，再把一根根藤索拉到对岸拴牢，隔几步撑一只椭圆藤圈，最后用细藤把底和两侧织密。没有桥墩，也找不到一颗铁钉，人走在里头像钻进一根晃动的管子。',
    en: 'In Medog, Tibet, Lhoba and Monpa builders wove a long net above the river from white rattan. An arrow carried the first line across. Cables were hauled over and made fast, oval hoops set every few steps, and the floor and sides laced close with thin cane. There are no piers and not one iron nail. Crossing feels like walking through a swaying tube.',
  },
  tags: ['西藏', '墨脱', '德兴', '雅鲁藏布江', '白藤', '藤圈', '悬索', 'Tibet', 'Medog', 'Yarlung Tsangpo', 'suspension bridge', 'rattan', 'cane'],
  dimensions: [17.235, 4.192, 3.066], triangleBudget: 5000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  span: {
    type: 'range', default: 14, min: 10, max: 18, step: 1, unit: 'm', affects: 'geometry',
    label: { zh: '跨度', en: 'Span' },
    describe: { zh: '展示用的短跨。德兴藤网桥实长约 150 米。', en: 'A short span for display. The bridge at Dexing was about 150 m long.' },
  },
  sag: {
    type: 'range', default: 1.5, min: 0.8, max: 2.2, step: 0.1, unit: 'm', affects: 'geometry',
    label: { zh: '下垂', en: 'Sag' },
    describe: { zh: '桥身中部的下垂量。', en: 'How far the middle hangs down.' },
  },
  deck: {
    type: 'choice', options: ['cane', 'slats'], default: 'cane', affects: 'geometry',
    label: { zh: '桥底', en: 'Floor' },
    optionLabels: { cane: { zh: '藤编', en: 'Woven cane' }, slats: { zh: '竹片', en: 'Bamboo slats' } },
    describe: { zh: '细藤编底，或铺竹片。', en: 'Woven cane, or laid with bamboo slats.' },
  },
  rattanColor: { type: 'color', default: '#a87b48', label: { zh: '白藤', en: 'Rattan' }, describe: { zh: '藤索和网。', en: 'Cables and net.' } },
  hoopColor: { type: 'color', default: '#6d4a2e', label: { zh: '藤圈', en: 'Hoops' }, describe: { zh: '撑开桥身的粗藤圈。', en: 'Thick hoops that hold the tube open.' } },
});

export type MedogRattanBridgeParams = ParamValues<typeof params>;
export const presets = {
  cane: {},
  slats: { deck: 'slats', sag: 1.1 },
  fresh: { span: 18, sag: 2.1, rattanColor: '#c9a35f', hoopColor: '#8c6236' },
} satisfies Record<string, Partial<MedogRattanBridgeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  cane: { zh: '藤编桥', en: 'Woven cane' },
  slats: { zh: '铺竹片', en: 'Bamboo floor' },
  fresh: { zh: '新藤长桥', en: 'Fresh rattan, long' },
};

export function createAsset(input: Partial<MedogRattanBridgeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('rattan', p.rattanColor).zone('hoop', p.hoopColor)
    .zone('wood', '#6a4c35').zone('rock', '#77786f').zone('slat', '#b69a62');
  const L = p.span, low = 1.15, N = 14, hoops = Math.round(L / 1.55);
  const floor = (t: number) => low + p.sag * (2 * t - 1) ** 2;
  // Section of the tube: an oval 1.6 m high and 1 m wide. Angle 0 is the bottom.
  const point = (t: number, a: number, k = 1): Vector3Tuple => [(t - .5) * L, floor(t) + .8 - .8 * Math.cos(a) * k, .5 * Math.sin(a) * k];
  const line = (a: number, r: number, sides = 3) => loft(Array.from({ length: N + 1 }, (_, i) => ({ at: point(i / N, a), rx: r, ry: r })), { sides, side: [0, 0, 1] });
  // The net is a U: cables up to shoulder height on both sides, open overhead.
  const angles = [-1.95, -1.6, -1.25, -.9, -.6, .6, .9, 1.25, 1.6, 1.95];
  b.add('main_cables', combine([-1.95, 1.95].map(a => line(a, .035, 5))), 'rattan', { shade: .85 });
  b.add('side_cables', combine(angles.slice(1, -1).map(a => line(a, .017))), 'rattan');
  b.add('floor_cables', combine([-.3, -.1, .1, .3].map(a => line(a, .026))), 'rattan', { shade: .85 });
  const M = 12, ring = (t: number) => { const pts = Array.from({ length: M }, (_, i) => new Vector3(...point(t, i / M * Math.PI * 2, 1.045))); return new TubeGeometry(new CatmullRomCurve3(pts, true), M, .028, 4, true); };
  b.add('hoops', combine(Array.from({ length: hoops }, (_, i) => ring((i + .5) / hoops))), 'hoop');
  // Thin cane laces the cables together, slanting one way and then the other.
  const lace: Vector3Tuple[][] = [], C = Math.round(L * 1.45);
  const strand = (t0: number, a0: number, t1: number, a1: number, w: number) => { const [q, r] = [new Vector3(...point(t0, a0)), new Vector3(...point(t1, a1))], m = (a0 + a1) / 2, n = new Vector3(0, -Math.cos(m), Math.sin(m)), s = r.clone().sub(q).cross(n).setLength(w / 2); const v = [q.clone().sub(s), q.clone().add(s), r.clone().add(s), r.clone().sub(s)].map(x => x.toArray() as Vector3Tuple); lace.push(v, [...v].reverse()); };
  for (let i = 0; i < C; i++) for (const k of [-1, 1]) {
    const t = (i + .5) / C, d = .62 / C, jit = (hash2(i, k + 3, 4) - .5) * .5 / C;
    strand(t - d + jit, k * .3, t + d, k * 1.1, .016); strand(t + d, k * 1.1, t - d + jit, k * 1.95, .016);
    strand(t + d + jit, k * .3, t - d, k * 1.1, .016); strand(t - d, k * 1.1, t + d + jit, k * 1.95, .016);
  }
  b.add('net', quadMesh(lace), 'rattan', { shade: 1.1 });
  const S = Math.round(L * (p.deck === 'cane' ? 2.5 : 2.4));
  const plank = (i: number, w: number, th: number) => { const t = (i + .5) / S, s = Math.atan(4 * p.sag * (2 * t - 1) / L); return box([w, th, .37], [0, 0, 0]).rotateZ(s).translate((t - .5) * L, point(t, .3)[1] - (p.deck === 'cane' ? .012 : -.012), 0); };
  if (p.deck === 'slats') b.add('floor_slats', combine(Array.from({ length: S }, (_, i) => plank(i, L / S * .82, .022))), 'slat');
  else b.add('woven_floor', combine(Array.from({ length: S }, (_, i) => plank(i, L / S * .68, .02))), 'rattan', { shade: 1.02 });
  // Each bank: a stone landing and a timber frame that the cables are tied to.
  const posts: BufferGeometry[] = [], rocks: BufferGeometry[] = [], tails: BufferGeometry[] = [], ties: BufferGeometry[] = [], fy = floor(0);
  for (const k of [-1, 1]) {
    const x = k * L / 2, t = k > 0 ? 1 : 0, top = point(t, 1.95)[1], deckY = point(t, .3)[1] - .02;
    rocks.push(jitter(box([1.5, deckY, 1.5], [x + k * .78, deckY / 2, 0]), [.06, 0, .06], 5 + k), rock(.55, 11 + k, .8).translate(x + k * .5, .3, -.95), rock(.5, 15 + k, .8).translate(x + k * 1.1, .28, 1.0), rock(.38, 19 + k, .75).translate(x + k * .3, .2, .92));
    for (const s of [-1, 1]) {
      const z = point(t, s * 1.95)[2] + s * .1;
      posts.push(rod([x + k * .06, deckY - .3, z], [x + k * .06, top + .3, z], .085, 7));
      ties.push(new TorusGeometry(.1, .022, 4, 8).rotateX(Math.PI / 2).translate(x + k * .06, top, z));
      // The two main cables run on, down to stakes behind the landing.
      const e: Vector3Tuple = [x + k * 1.38, deckY + .16, z + s * .06];
      tails.push(rod([x, top, point(t, s * 1.95)[2]], [x + k * .06, top + .02, z], .035, 5), rod([x + k * .06, top + .02, z], e, .035, 5)); posts.push(rod([e[0] - k * .05, deckY - .25, e[2]], [e[0] + k * .06, deckY + .34, e[2]], .055, 6));
    }
    for (const y of [deckY + .055, top + .16]) posts.push(rod([x + k * .06, y, -.72], [x + k * .06, y, .72], y > fy + 1 ? .055 : .07, 6));
    for (const a of [-1.6, 1.6]) { const q = point(t, a); ties.push(rod(q, [x + k * .06, q[1], Math.sign(a) * (Math.abs(point(t, 1.95)[2]) + .1)], .017, 4)); }
    for (const a of [-1.25, 1.25, -.9, .9, -.6, .6]) { const q = point(t, a); ties.push(rod(q, [x + k * .06, q[1] - .02, Math.sign(a) * (Math.abs(point(t, 1.95)[2]) + .06)], .014, 3)); }
  }
  b.add('landings', combine(rocks), 'rock'); b.add('anchor_frames', combine(posts), 'wood'); b.add('anchor_cables', combine(tails), 'rattan', { shade: .85 }); b.add('lashings', combine(ties), 'rattan', { shade: .7 });
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
