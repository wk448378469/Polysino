import { Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, hash2, loft, resolveParams, ring, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'dongxiang-felt-bow', version: '0.1.0', category: 'tools', ethnicGroups: ['dongxiang'],
  name: { zh: '东乡族擀毡弹弓与竹帘', en: 'Dongxiang felting bow and mat' },
  summary: {
    zh: '东乡族毡匠走村串户，随身就三件宝：弹弓、竹帘、沙柳条。羊毛先用柳条抽散，再拉动弓弦，把毛一层层弹松。铺上竹帘，洒水卷紧，脚踩着来回滚，松软的毛就结成了毡。',
    en: 'Dongxiang felt-makers went from village to village with three treasures: a bow, a bamboo mat and willow rods. The rods beat the fleece apart and the twanging bowstring fluffs it up. Spread on the mat, wetted, rolled tight and worked underfoot, the loose wool locks into felt.',
  },
  tags: ['甘肃', '东乡', '临夏', '河州', '擀毡', '羊毛', '红柳条', '非遗', 'Gansu', 'Linxia', 'felt', 'wool', 'bamboo mat', 'craft tool'],
  dimensions: [1.9, 0.784, 1.566], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  stage: {
    type: 'choice', options: ['bowing', 'rolling'], default: 'bowing', affects: 'geometry',
    label: { zh: '工序', en: 'Stage' },
    optionLabels: { bowing: { zh: '弹毛', en: 'Bowing' }, rolling: { zh: '卷帘', en: 'Rolling' } },
    describe: { zh: '铺毛弹松，或卷帘搓滚。', en: 'Fluffing the wool, or rolling the mat.' },
  },
  bowLength: {
    type: 'range', default: 1.6, min: 1.4, max: 1.8, step: 0.05, unit: 'm', affects: 'geometry',
    label: { zh: '弓长', en: 'Bow length' },
    describe: { zh: '估计值，未查到实测。', en: 'An estimate. No measured length was found.' },
  },
  rods: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '沙柳条', en: 'Willow rods' }, describe: { zh: '抽打羊毛、除去油土。', en: 'They beat out grease and dust.' } },
  woolColor: { type: 'color', default: '#efe9da', label: { zh: '羊毛', en: 'Wool' }, describe: { zh: '白毛，或黑白混成的瓦青色。', en: 'White, or a grey blend of black and white.' } },
  woodColor: { type: 'color', default: '#8a5a34', label: { zh: '弓木', en: 'Bow wood' }, describe: { zh: '弓背的木色。', en: 'Wood of the bow.' } },
  matColor: { type: 'color', default: '#c3a05a', label: { zh: '竹帘', en: 'Bamboo mat' }, describe: { zh: '竹帘的颜色。', en: 'Colour of the mat.' } },
});

export type DongxiangFeltBowParams = ParamValues<typeof params>;
export const presets = {
  bowing: {},
  rolling: { stage: 'rolling' },
  grey: { woolColor: '#8c8d8b', bowLength: 1.5 },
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
  const W = 1.9, D = 1.25, rolling = p.stage === 'rolling', n = rolling ? 12 : 30, th = .012, z0 = -D / 2;
  // Mat of split canes: long slats side by side, held by rows of cord.
  const slats = Array.from({ length: n }, (_, i) => box([W, th, .034], [0, th / 2, D / 2 - .021 - i * .0417]));
  b.add('bamboo_mat', combine(slats), 'mat');
  const span = n * .0417;
  b.add('mat_cords', combine([-.8, -.4, 0, .4, .8].map(x => box([.012, .004, span - .004], [x, th + .0015, D / 2 - span / 2 - .001]))), 'cord');
  const top = th;
  if (rolling) {
    // The wool is wound up inside the rest of the mat and tied in three places.
    const rr = .125, cy = rr + .0085, cz = D / 2 - span - .01, turns: Point2[] = [];
    for (let i = 0; i <= 26; i++) { const a = -Math.PI / 2 - i / 26 * Math.PI * 4, q = rr - .034 * i / 26; turns.push([cz + Math.cos(a) * q, cy + Math.sin(a) * q]); }
    const face = (x: number): Vector3Tuple[] => turns.map(([z, y]) => [x, y, z]);
    b.add('rolled_mat', combine(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2; return box([W, .034, th], [0, 0, 0]).translate(0, 0, rr - th / 2).rotateX(a).translate(0, cy, cz); })), 'mat', { shade: 1.06 });
    b.add('wool_roll', rod([-W / 2 + .03, cy, cz], [W / 2 - .03, cy, cz], rr - th * .9, 16), 'wool');
    b.add('roll_spiral', combine([-1, 1].map(k => combine(face(k * (W / 2 - .026)).slice(3).map((q, i, l) => i ? rod(l[i - 1]!, q, .0035, 3) : null).filter(g => g !== null)))), 'mat', { shade: .8 });
    b.add('roll_ropes', combine([-.6, 0, .6].map(x => ring(rr - .002, rr + .008, -.012, .012, 16).rotateZ(Math.PI / 2).translate(x, cy, cz))), 'cord');
  } else {
    // Loose fleece: a low quilted cloud, thicker where it has been bowed.
    const [nx, nz] = [14, 9], ww = 1.55, dd = .98;
    const h = (i: number, j: number) => i === 0 || j === 0 || i === nx || j === nz ? 0 : .035 + .055 * hash2(i, j, 3) + (i > 8 ? .035 : 0);
    const pt = (i: number, j: number): Vector3Tuple => { const e = i === 0 || j === 0 || i === nx || j === nz ? .5 : 1; return [ww * (i / nx - .5) + (hash2(i, j, 5) - .5) * .05 * e, top + .001 + h(i, j), dd * (j / nz - .5) + (hash2(i, j, 6) - .5) * .05 * e]; };
    const lots: Vector3Tuple[][][] = [[], []];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const [a, c, d, e] = [pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)]; lots[(i + j) % 2]!.push([a, c, d], [a, d, e]); }
    b.add('wool', triMesh(lots[0]!), 'wool'); b.add('wool_tufts', triMesh(lots[1]!), 'wool', { shade: .93 });
  }
  // The bow leans over the work: a thick curved back and one taut gut string.
  const L = p.bowLength, bz = rolling ? -.42 : z0 + .06, lean = rolling ? -.5 : -.32, prop = .52;
  const tilt = (g: BufferGeometry) => g.rotateX(lean).translate(0, prop, bz);
  const limb: [number, number, number][] = [[-.5, .0, .017], [-.47, .07, .02], [-.36, .17, .024], [-.18, .235, .027], [0, .25, .028], [.18, .235, .027], [.36, .17, .024], [.47, .07, .02], [.5, 0, .017]];
  b.add('bow_back', tilt(loft(limb.map(([x, y, r]) => ({ at: [x * L, y, 0], rx: r * 1.1, ry: r })), { sides: 8, side: [0, 0, 1] })), 'wood');
  b.add('bow_grip', tilt(loft([-.1, .1].map(x => ({ at: [x, .25 - Math.abs(x) * .06, 0], rx: .036, ry: .034 })), { sides: 8, side: [0, 0, 1] })), 'cord');
  b.add('bow_string', tilt(combine([rod([-.5 * L, .004, 0], [.5 * L, .004, 0], .0045, 5), ...[-1, 1].map(k => ring(.017, .024, -.009, .009, 8).rotateZ(Math.PI / 2).translate(k * .496 * L, .006, 0))])), 'string');
  // Two forked sticks carry the bow above the wool.
  const legs = [-.36, .36].map(k => {
    const q = new Vector3(k * L, .17, 0).applyAxisAngle(new Vector3(1, 0, 0), lean).add(new Vector3(0, prop, bz));
    return combine([rod([q.x + k * .1, .0035, q.z - .16], [q.x, q.y - .024, q.z], .014, 6), rod([q.x + k * .1, .0035, q.z + (rolling ? .1 : -.02) - .02], [q.x, q.y - .024, q.z], .014, 6), box([.05, .012, .07], [q.x, q.y - .026, q.z])]);
  });
  b.add('bow_stand', combine(legs), 'wood', { shade: .75 });
  if (p.rods) b.add('willow_rods', combine([0, 1, 2].map(i => loft([[-.75, .008], [-.1, .0065], [.55, .003]].map(([x, r]) => ({ at: [x! + i * .06, .009 + (i === 1 ? .001 : 0), D / 2 + .06 + i * .035 + x! * .03 * (i - 1)] as Vector3Tuple, rx: r!, ry: r! })), { sides: 6, side: [0, 1, 0] }))), 'willow');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
