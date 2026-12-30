import {
  AssetBuilder, combine, defineParams, loft, pipeWithHoles, resolveParams, surfaceDisc,
  type AssetMeta, type Localized, type LoftSection, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tajik-eagle-flute', version: '0.2.1', category: 'instruments', ethnicGroups: ['tajik'],
  name: { zh: '塔吉克族鹰笛', en: 'Tajik eagle-bone flutes' },
  summary: {
    zh: '帕米尔高原上的塔吉克族把鹰视作英雄。鹰笛取自鹰翅骨，只开三个孔，长约 25 厘米，管身略弯。同一只鹰的两根翅骨做成一对，大小和孔位都要一致。新做的笛子要挂在房梁上熏半年，骨头从乳白变成古铜色，才拿来吹。婚礼、叼羊和鹰舞的场合，笛声与手鼓一同响起。',
    en: 'For the Tajik people of the Pamirs the eagle is a hero. These flutes are made from its wing bones, about 25 cm long, slightly curved and pierced by only three holes. Two bones from one bird become a matching pair. A new flute hangs in the rafters for half a year until smoke turns the white bone bronze. They sound with frame drums at weddings, horseback games and the eagle dance.',
  },
  tags: ['新疆', '塔什库尔干', '帕米尔', '鹰舞', '骨笛', '三孔', 'Xinjiang', 'Tashkurgan', 'Pamir', 'bone flute', 'eagle dance', 'wind'],
  dimensions: [0.252, 0.015, 0.092], triangleBudget: 2000, license: 'CC-BY-4.0',
  etiquette: {
    zh: '鹰是受保护的野生动物。模型表现的是传统器物，不鼓励猎捕或买卖鹰骨。',
    en: 'Eagles are protected wildlife. This model records a traditional object and does not encourage hunting or trade in eagle bone.',
  },
};

export const params = defineParams({
  set: {
    type: 'choice', options: ['pair', 'single'], default: 'pair', affects: 'geometry',
    label: { zh: '数量', en: 'Flutes' },
    optionLabels: { pair: { zh: '一对', en: 'Pair' }, single: { zh: '一支', en: 'Single' } },
    describe: { zh: '左右翅骨成对的两支，或单看一支。', en: 'A matching left and right pair, or one flute alone.' },
  },
  length: {
    type: 'range', default: .25, min: .22, max: .28, step: .005, unit: 'm', affects: 'geometry',
    label: { zh: '管长', en: 'Length' },
    describe: { zh: '鹰骨有大小，管长也随之不同。', en: 'Length varies with the size of the bone.' },
  },
  engraving: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '刻纹', en: 'Engraving' },
    describe: { zh: '管身上刻出的细环和菱纹。', en: 'Fine rings and diamonds cut into the bone.' },
  },
  cord: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '系绳', en: 'Cord' },
    describe: { zh: '把一对鹰笛拴在一起的彩绳，单支时绕在管上。', en: 'A coloured cord that keeps the pair together, or wraps a single flute.' },
  },
  boneColor: { type: 'color', default: '#9d6640', label: { zh: '骨色', en: 'Bone' }, describe: { zh: '刚做好是乳白色，烟熏半年后变成古铜色或暗红色。', en: 'Milky white when new, bronze or dark red after half a year in the smoke.' } },
  lineColor: { type: 'color', default: '#3d2115', label: { zh: '刻线', en: 'Engraved lines' }, describe: { zh: '刻纹填色。', en: 'Pigment in the engraving.' } },
  cordColor: { type: 'color', default: '#b3292f', label: { zh: '绳色', en: 'Cord colour' }, describe: { zh: '系绳和穗子的颜色。', en: 'Cord and tassels.' } },
});

export type EagleFluteParams = ParamValues<typeof params>;
export const presets = {
  pair: {}, unsmoked: { boneColor: '#e4d6b4', lineColor: '#8a6a48' }, plain: { engraving: false, cord: false, boneColor: '#e4d6b4' },
} satisfies Record<string, Partial<EagleFluteParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  pair: { zh: '一对鹰笛', en: 'Matching pair' }, unsmoked: { zh: '未熏的新骨', en: 'Before smoking' }, plain: { zh: '素面白骨', en: 'Plain white bone' },
};

export function createAsset(input: Partial<EagleFluteParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('bone', p.boneColor).zone('line', p.lineColor).zone('cord', p.cordColor).zone('shadow', '#20160f');
  const L = p.length;
  const pair = p.set === 'pair';
  // The bone bows sideways by about a sixtieth of its length, the two of a pair in opposite ways.
  const BOW = L * .016;
  // About 15 mm across at the blowing end and 10 mm at the far end. The bone is a little flattened.
  const radius = (t: number) => .0067 - .0021 * t + .0008 * Math.max(0, 1 - t / .08) + .0004 * Math.max(0, (t - .94) / .06);
  const tall = (t: number) => radius(t) * .92, wide = (t: number) => radius(t) * 1.08;
  // Tuck the edges into the bone without placing any faces across its bore.
  const band = (t: number, k: number, w: number, rise: number) => {
    const section = (v: number, lift: number): LoftSection => ({
      at: [(v - .5) * L, .0092, (pair ? k * .017 : 0) + k * BOW * Math.sin(v * Math.PI)],
      rx: tall(v) + lift, ry: wide(v) + lift,
    });
    return loft([section(t - w, -.0005), section(t - w * .8, rise), section(t + w * .8, rise), section(t + w, -.0005)],
      { sides: 8, side: [0, 1, 0], capStart: false, capEnd: false });
  };
  for (const [name, k] of (pair ? [['left', 1], ['right', -1]] : [['single', 1]]) as [string, number][]) {
    const z0 = pair ? k * .017 : 0;
    const axis = (t: number): [number, number, number] => [(t - .5) * L, .0092, z0 + k * BOW * Math.sin(t * Math.PI)];
    const at = (t: number): LoftSection => ({ at: axis(t), rx: tall(t), ry: wide(t) });
    // Three holes, 22 mm apart, measured up from the far end whatever the length.
    // The octagon fills 80% of its span, so this gives a 7 mm hole.
    const halfHole = .0035 / .8 / L;
    const stations = [0, .04, .1, .22, .36, .5, ...[3, 2, 1].map(i => 1 - i * .022 / L).flatMap(t => [t - halfHole, t + halfHole]), .97, 1];
    const { tube, holes } = pipeWithHoles(stations.map(at), .0014, [6, 8, 10], { sides: 8, side: [0, 1, 0] });
    b.add(name + '_flute', tube, 'bone');
    b.add(name + '_finger_holes', holes, 'shadow');
    // u runs from the top towards +Z, v along the bone.
    const skin: SurfacePoint = (u, v) => { const [x, y, z] = axis(v); return [x, y + tall(v) * Math.cos(u), z + wide(v) * Math.sin(u)]; };
    if (p.engraving) {
      const rings = [.13, .15, .58, .6, .962];
      b.add(name + '_engraved_rings', combine(rings.map(t => band(t, k, .003, .0003))), 'line');
      b.add(name + '_engraved_diamonds', combine([.22, .28, .34, .4, .46].flatMap((v) => [0, 2.1, 4.2].map((u) => surfaceDisc(skin, u, v, .0028, .0005, 4)))), 'line');
    }
  }
  if (p.cord) {
    const zAt = (t: number, k: number) => (pair ? k * .017 : 0) + k * BOW * Math.sin(t * Math.PI);
    const t0 = .18, x = (t0 - .5) * L;
    b.add('cord_wraps', combine(pair ? [band(t0, 1, .012, .0012), band(t0, -1, .012, .0012)] : [band(t0, 1, .012, .0012)]), 'cord');
    const z = zAt(t0, 1), r = wide(t0);
    if (pair) b.add('cord_link', loft([{ at: [x, .012, z - r], rx: .0013, ry: .0013 }, { at: [x - .004, .006, 0], rx: .0013, ry: .0013 }, { at: [x, .012, -z + r], rx: .0013, ry: .0013 }], { sides: 5 }), 'cord');
    b.add('tassel', combine([
      loft([{ at: [x, .009, z + r], rx: .0013, ry: .0013 }, { at: [x - .004, .003, z + r + .008], rx: .0013, ry: .0013 }, { at: [x - .002, .003, z + r + .018], rx: .0013, ry: .0013 }], { sides: 5 }),
      loft([{ at: [x - .002, .0035, z + r + .017], rx: .0028, ry: .0028 }, { at: [x, .0035, z + r + .022], rx: .0024, ry: .0024 }, { at: [x + .003, .0035, z + r + .038], rx: .006, ry: .0028 }], { sides: 6 }),
    ]), 'cord', { shade: .9 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
