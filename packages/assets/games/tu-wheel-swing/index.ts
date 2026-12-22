import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, lathe, loft, resolveParams, ring, rock, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tu-wheel-swing', version: '0.1.0', category: 'games', ethnicGroups: ['tu'],
  name: { zh: '土族轮子秋', en: 'Tu wheel swing' },
  summary: {
    zh: '青海互助的土族人碾完场，把大板车的车轴连同两只木轮竖起来，下面压稳，上面的轮子绑一架长木梯，梯子两头各系一个绳圈。两个人推着木梯跑起来，趁势跃进绳圈，越转越快，还要在半空做出各种动作。',
    en: 'After threshing, Tu villagers in Huzhu, Qinghai, stand a cart axle upright with both wooden wheels still on it. The lower wheel is weighted down. A long ladder is lashed across the upper one with a rope loop at each end. Two people push it into a spin, leap into the loops and perform in mid-air.',
  },
  tags: ['青海', '互助', '大板车', '木梯', '麦场', '秋千', 'Qinghai', 'Huzhu', 'Monguor', 'swing', 'festival', 'sport'],
  dimensions: [6.431, 2.51, 1.508], triangleBudget: 3000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  motion: {
    type: 'choice', options: ['spinning', 'still'], default: 'spinning', affects: 'geometry',
    label: { zh: '状态', en: 'Motion' },
    optionLabels: { spinning: { zh: '转动', en: 'Spinning' }, still: { zh: '静止', en: 'Still' } },
    describe: { zh: '转动时绳圈向外甩起，静止时垂直下落。', en: 'Loops fly outward when it spins and hang straight when it rests.' },
  },
  ladder: {
    type: 'range', default: 5, min: 4, max: 6, step: .2, unit: 'm', affects: 'geometry',
    label: { zh: '梯长', en: 'Ladder length' },
    describe: { zh: '横架在上轮的木梯长度。', en: 'Length of the ladder lashed to the upper wheel.' },
  },
  flags: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '彩旗', en: 'Flags' },
    describe: { zh: '近几十年表演时插在上轮的彩旗。', en: 'Flags added to the upper wheel for displays in recent decades.' },
  },
  woodColor: { type: 'color', default: '#8b6239', label: { zh: '车轮', en: 'Wheels' }, describe: { zh: '车轮和车轴的木色。', en: 'Wood of the wheels and axle.' } },
  ladderColor: { type: 'color', default: '#c39a5e', label: { zh: '木梯', en: 'Ladder' }, describe: { zh: '木梯的颜色。', en: 'Colour of the ladder.' } },
  ropeColor: { type: 'color', default: '#d8c79d', label: { zh: '绳圈', en: 'Rope' }, describe: { zh: '皮绳或麻绳的颜色。', en: 'Leather or hemp rope.' } },
});

export type WheelSwingParams = ParamValues<typeof params>;
export const presets = {
  spinning: {}, still: { motion: 'still', flags: false }, bright: { woodColor: '#a63b2c', ladderColor: '#d9a63f' },
} satisfies Record<string, Partial<WheelSwingParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  spinning: { zh: '转起来', en: 'In motion' }, still: { zh: '农家旧式', en: 'Farmyard form' }, bright: { zh: '彩漆', en: 'Painted' },
};

export function createAsset(input: Partial<WheelSwingParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('ladder', p.ladderColor).zone('rope', p.ropeColor)
    .zone('iron', '#4b4a4a').zone('stone', '#9a9184').zone('red', '#c7333a').zone('yellow', '#e2b33e').zone('blue', '#2e6aa3');
  const R = .74, low = .09, high = 1.92, S = 20;
  for (const [name, y] of [['lower', low], ['upper', high]] as const) {
    b.add(name + '_wheel_rim', ring(R - .11, R, y - .05, y + .05, S), 'wood');
    b.add(name + '_wheel_tyre', ring(R - .002, R + .014, y - .04, y + .04, S), 'iron');
    b.add(name + '_wheel_spokes', combine(Array.from({ length: 14 }, (_, i) => {
      const a = i / 14 * Math.PI * 2;
      return box([.045, .035, R - .19], [0, y, .11 + (R - .19) / 2]).rotateY(a);
    })), 'wood', { shade: 1.15 });
    b.add(name + '_wheel_hub', lathe([[0, y - .09], [.11, y - .09], [.14, y], [.11, y + .1], [0, y + .1]], 12), 'wood', { shade: .85 });
  }
  b.add('axle', lathe([[.075, low + .09], [.06, .5], [.055, 1.4], [.07, high - .08]], 10), 'wood', { shade: .72 });
  b.add('axle_bands', combine([.24, 1.76].map((y) => ring(.05, .082, y - .025, y + .025, 10))), 'iron');
  // Place each stone on a spoke. Align its lowest vertex over the timber.
  b.add('ballast_stones', combine(Array.from({ length: 9 }, (_, i) => {
    const angle = Math.round(i * 14 / 9) * Math.PI * 2 / 14;
    const stone = rock(.132 + (i % 2) * .014, 31 + i, .75);
    const p = stone.getAttribute('position');
    let bottom = 0;
    for (let j = 1; j < p.count; j++) if (p.getY(j) < p.getY(bottom)) bottom = j;
    return stone.translate(-p.getX(bottom), low + .0175 - p.getY(bottom), i % 2 ? .46 : .37).rotateY(angle);
  })), 'stone');

  // The ladder lies on the upper wheel, lashed where its rails cross the rim.
  const h = p.ladder / 2, w = .23, ly = high + .09;
  b.add('ladder_rails', combine([-w, w].map((z) => loft([-h, 0, h].map((x) => ({ at: [x, ly, z] as Vector3Tuple, rx: .036, ry: .034 })), { sides: 6, side: [0, 0, 1] }))), 'ladder');
  const rungs = Math.round(p.ladder / .42);
  b.add('ladder_rungs', combine(Array.from({ length: rungs }, (_, i) => { const x = -h + .12 + (p.ladder - .24) * i / (rungs - 1); return rod([x, ly, -w], [x, ly, w], .019, 5); })), 'ladder', { shade: .88 });
  const cross = Math.sqrt((R - .05) ** 2 - w * w);
  b.add('ladder_lashings', combine([-1, 1].flatMap((k) => [-w, w].map((z) => box([.085, .19, .09], [k * cross, high + .045, z])))), 'rope', { shade: .8 });

  const swing = p.motion === 'spinning' ? .62 : 0;
  for (const [name, k] of [['left', -1], ['right', 1]] as const) {
    // (d, z): distance down the rope and sideways; the whole loop tilts outward.
    const at = (d: number, z: number): Vector3Tuple => [k * (h - .06 + d * Math.sin(swing)), ly - d * Math.cos(swing), z];
    const rope = [[0, w], [.55, w * .8], [1.1, w * .82], [1.24, w * .5], [1.28, 0], [1.24, -w * .5], [1.1, -w * .82], [.55, -w * .8], [0, -w]] as const;
    b.add(name + '_rope_loop', loft(rope.map(([d, z]) => ({ at: at(d, z), rx: .017, ry: .017 })), { sides: 5, side: [1, 0, 0] }), 'rope');
    b.add(name + '_rope_knots', combine([w, -w].map((z) => box([.07, .1, .1], [k * (h - .06), ly, z]))), 'rope', { shade: .8 });
    b.add(name + '_foot_binding', loft([[1.2, w * .6], [1.28, 0], [1.2, -w * .6]].map(([d, z]) => ({ at: at(d!, z!), rx: .032, ry: .032 })), { sides: 6, side: [1, 0, 0] }), 'red');
  }
  if (p.flags) {
    const poles: ReturnType<typeof rod>[] = [], cloth: Record<string, Vector3Tuple[][]> = { red: [], yellow: [], blue: [] };
    for (let i = 0; i < 6; i++) {
      const a = (i + .5) / 6 * Math.PI * 2, x = (R - .055) * Math.sin(a), z = (R - .055) * Math.cos(a), top = ly + .5;
      poles.push(rod([x, high + .04, z], [x, top, z], .011, 5));
      const dx = .3 * Math.cos(a), dz = -.3 * Math.sin(a);
      const tri: Vector3Tuple[] = [[x, top, z], [x, top - .2, z], [x + dx, top - .12, z + dz]];
      cloth[['red', 'yellow', 'blue'][i % 3]!]!.push(tri, [tri[0]!, tri[2]!, tri[1]!]);
    }
    b.add('flag_poles', combine(poles), 'ladder');
    for (const [zone, tris] of Object.entries(cloth)) b.add('flags_' + zone, triMesh(tris), zone);
  }
  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
