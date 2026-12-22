import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, hash2, loft, resolveParams, ring, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'dongxiang-felt-bow', version: '0.1.0', category: 'tools', ethnicGroups: ['dongxiang'],
  name: { zh: '东乡族擀毡弹弓与竹帘', en: 'Dongxiang felting bow and mat' },
  summary: {
    zh: '东乡族毡匠走村串户，随身就三件宝：弹弓、竹帘、沙柳条。羊毛先用柳条抽散，再把大弓吊起来拨动弓弦，把毛一层层弹松。铺上竹帘，洒水卷紧，脚踩着来回滚，松软的毛就结成了毡。',
    en: 'Dongxiang felt-makers went from village to village with three treasures: a bow, a bamboo mat and willow rods. The rods beat the fleece apart. The great bow hangs from above and its twanging string fluffs up the wool. Spread on the mat, wetted, rolled tight and worked underfoot, the loose wool locks into felt.',
  },
  tags: ['甘肃', '东乡', '临夏', '河州', '擀毡', '羊毛', '红柳条', '非遗', 'Gansu', 'Linxia', 'felt', 'wool', 'bamboo mat', 'craft tool'],
  dimensions: [2.82, 1.326, 2.176], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  stage: {
    type: 'choice', options: ['bowing', 'rolling'], default: 'bowing', affects: 'geometry',
    label: { zh: '工序', en: 'Stage' },
    optionLabels: { bowing: { zh: '弹毛', en: 'Bowing' }, rolling: { zh: '卷帘', en: 'Rolling' } },
    describe: { zh: '铺毛弹松，或卷帘搓滚。', en: 'Fluffing the wool, or rolling the mat.' },
  },
  bowLength: {
    type: 'range', default: 2.3, min: 2, max: 3, step: 0.1, unit: 'm', affects: 'geometry',
    label: { zh: '弓长', en: 'Bow length' },
    describe: { zh: '西北毡匠的弓长两米到三米多。', en: 'Felt-makers’ bows in the northwest ran from about 2 m to over 3 m.' },
  },
  rods: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '手工具', en: 'Hand tools' }, describe: { zh: '抽毛的沙柳条和拨弦的木拨子。', en: 'Willow rods for beating and a wooden striker for the string.' } },
  woolColor: { type: 'color', default: '#efe9da', label: { zh: '羊毛', en: 'Wool' }, describe: { zh: '白毛，或黑白混成的瓦青色。', en: 'White, or a grey blend of black and white.' } },
  woodColor: { type: 'color', default: '#8a5a34', label: { zh: '弓木', en: 'Bow wood' }, describe: { zh: '弓背的木色。', en: 'Wood of the bow.' } },
  matColor: { type: 'color', default: '#c3a05a', label: { zh: '竹帘', en: 'Bamboo mat' }, describe: { zh: '竹帘的颜色。', en: 'Colour of the mat.' } },
});

export type DongxiangFeltBowParams = ParamValues<typeof params>;
export const presets = {
  bowing: {},
  rolling: { stage: 'rolling' },
  grey: { woolColor: '#8c8d8b', bowLength: 2.8 },
} satisfies Record<string, Partial<DongxiangFeltBowParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  bowing: { zh: '弹白毛', en: 'Bowing white wool' },
  rolling: { zh: '卷帘擀毡', en: 'Rolling the mat' },
  grey: { zh: '瓦青毡', en: 'Grey felt' },
};

export function createAsset(input: Partial<DongxiangFeltBowParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wool', p.woolColor).zone('wood', p.woodColor).zone('mat', p.matColor)
    .zone('cord', '#5b4632').zone('string', '#d9c9a2').zone('willow', '#9c4a35');
  const W = 2.3, D = 2, rolling = p.stage === 'rolling', n = rolling ? 12 : 30, step = D / 30, th = .012;
  // Mat of split canes: long slats side by side, held by rows of cord.
  const slats = Array.from({ length: n }, (_, i) => box([W, th, step - .008], [0, th / 2, D / 2 - (i + .5) * step]));
  b.add('bamboo_mat', combine(slats), 'mat');
  const span = n * step;
  b.add('mat_cords', combine([-1, -.5, 0, .5, 1].map(x => box([.012, .004, span - .004], [x, th + .0015, D / 2 - span / 2 - .001]))), 'cord');
  const top = th;
  if (rolling) {
    // The wool is wound up inside the rest of the mat and tied in three places.
    const rr = .14, cy = rr + .0085, cz = D / 2 - span - .01, turns: Point2[] = [];
    for (let i = 0; i <= 17; i++) { const a = -Math.PI / 2 - i / 17 * Math.PI * 4, q = rr - .034 * i / 17; turns.push([cz + Math.cos(a) * q, cy + Math.sin(a) * q]); }
    const face = (x: number): Vector3Tuple[] => turns.map(([z, y]) => [x, y, z]);
    b.add('rolled_mat', combine(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2; return box([W, .04, th], [0, 0, 0]).translate(0, 0, rr - th / 2).rotateX(a).translate(0, cy, cz); })), 'mat', { shade: 1.06 });
    b.add('wool_roll', rod([-W / 2 + .03, cy, cz], [W / 2 - .03, cy, cz], rr - th * .9, 16), 'wool');
    b.add('roll_spiral', combine([-1, 1].map(k => combine(face(k * (W / 2 - .026)).slice(3).map((q, i, l) => i ? rod(l[i - 1]!, q, .0035, 3) : null).filter(g => g !== null)))), 'mat', { shade: .8 });
    b.add('roll_ropes', combine([-1, -.6, -.2, .2, .6, 1].map(x => ring(rr - .002, rr + .009, -.01, .01, 9).rotateZ(Math.PI / 2).translate(x, cy, cz))), 'cord');
  } else {
    // Loose fleece: a low quilted cloud, thicker where it has been bowed.
    const [nx, nz] = [14, 9], ww = 1.95, dd = 1.45;
    const h = (i: number, j: number) => i === 0 || j === 0 || i === nx || j === nz ? 0 : .035 + .055 * hash2(i, j, 3) + (i > 8 ? .035 : 0);
    const pt = (i: number, j: number): Vector3Tuple => { const e = i === 0 || j === 0 || i === nx || j === nz ? .5 : 1; return [ww * (i / nx - .5) + (hash2(i, j, 5) - .5) * .05 * e, top + .001 + h(i, j), dd * (j / nz - .5) + (hash2(i, j, 6) - .5) * .05 * e]; };
    const lots: Vector3Tuple[][][] = [[], []];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const [a, c, d, e] = [pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)]; lots[(i + j) % 2]!.push([a, c, d], [a, d, e]); }
    b.add('wool', triMesh(lots[0]!), 'wool'); b.add('wool_tufts', triMesh(lots[1]!), 'wool', { shade: .93 });
  }
  // The great bow hangs at waist height over the work, back upward.
  const L = p.bowLength, bz = rolling ? -.55 : -.12, hang = rolling ? .7 : .34, rise = .13 * L, beam = hang + rise + .62;
  const limb: [number, number, number][] = [[-.5, 0, .019], [-.47, .3, .024], [-.36, .7, .03], [-.18, .95, .034], [0, 1, .036], [.18, .95, .034], [.36, .7, .03], [.47, .3, .024], [.5, 0, .019]];
  const at = (g: BufferGeometry) => g.translate(0, hang, bz);
  b.add('bow_back', at(loft(limb.map(([x, y, r]) => ({ at: [x * L, y * rise, 0], rx: r * 1.1, ry: r })), { sides: 8, side: [0, 0, 1] })), 'wood');
  b.add('bow_grip', at(loft([-.13, .13].map(x => ({ at: [x, rise, 0], rx: .047, ry: .043 })), { sides: 8, side: [0, 0, 1] })), 'cord');
  b.add('bow_string', at(combine([rod([-.5 * L, .004, 0], [.5 * L, .004, 0], .005, 5), ...[-1, 1].map(k => ring(.018, .028, -.01, .01, 8).rotateZ(Math.PI / 2).translate(k * .496 * L, .008, 0))])), 'string');
  // Indoors it was slung from a roof beam. A plain frame takes its place here.
  const post = L / 2 + .16;
  b.add('hanging_rope', combine([-1, 1].map(k => rod([k * .11, hang + rise + .03, bz], [k * .03, beam, bz], .009, 5))), 'cord');
  b.add('hanging_frame', combine([rod([-post - .1, beam, bz], [post + .1, beam, bz], .032, 7), ...[-1, 1].flatMap(k => [-1, 1].map(s => rod([k * (post + .04), .0068, bz + s * .34], [k * post, beam + .06, bz - s * .02], .026, 6)))]), 'wood', { shade: .75 });
  if (p.rods) {
    b.add('willow_rods', combine([0, 1].map(i => loft([[-.75, .008], [-.1, .0065], [.55, .003]].map(([x, r]) => ({ at: [x! - .2 + i * .06, .0078, D / 2 + .06 + i * .045 + x! * .03 * (i - 1)] as Vector3Tuple, rx: r!, ry: r! })), { sides: 6, side: [0, 1, 0] }))), 'willow');
    // The striker: a 30 cm stick, thick at the end that plucks, with an arm loop.
    const sx = .72, sz = D / 2 + .1;
    b.add('striker', loft([[-.15, .024], [-.09, .026], [-.05, .015], [.15, .013]].map(([x, r]) => ({ at: [sx + x!, .024, sz] as Vector3Tuple, rx: r!, ry: Math.min(r!, .024) })), { sides: 8, side: [0, 0, 1] }), 'wood', { shade: 1.2 });
    b.add('striker_loop', combine([rod([sx + .14, .024, sz], [sx + .27, .02, sz + .02], .004, 5), ring(.05, .057, 0, .035, 12).translate(sx + .325, 0, sz + .02)]), 'cord');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
