/**
 * Daur hockey (达斡尔族传统曲棍球): sticks shaved from young oak with a
 * naturally bent root, and the three kinds of ball: wood, hair and fire.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. Sticks stand in the X/Y plane with
 * the blade on the ground, as held in play.
 */
import { IcosahedronGeometry, Matrix4, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  jitter,
  lathe,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type LoftSection,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'daur-hockey',
  version: '0.1.1',
  category: 'games',
  ethnicGroups: ['daur'],
  name: { zh: '达斡尔曲棍球', en: 'Daur hockey sticks and balls' },
  summary: {
    zh: '达斡尔族世代相传的曲棍球：球棍叫「贝阔」，选根部弯曲、枝干挺直的柞木削成，击球的一头扁而弯，像冰球杆；球叫「朴列」，分木球、毛球、火球三种，火球点着松明，夜里打起来像一道道火线。',
    en: 'The hockey the Daur have played for generations. The stick is shaved from an oak with a straight stem and a naturally bent root, its striking end flat and curved like an ice-hockey stick. There are three balls: wood, animal hair, and a fire ball filled with burning pine resin that streaks through the night.',
  },
  tags: ['game', 'sport', 'hockey', 'stick', 'ball', 'fire', 'ich'],
  dimensions: [1.079, 0.697, 0.278],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  sticks: {
    type: 'choice',
    default: 'two',
    options: ['one', 'two'],
    optionLabels: { one: { zh: '一根', en: 'One' }, two: { zh: '两根（争球）', en: 'Two (face-off)' } },
    affects: 'geometry',
    label: { zh: '球棍', en: 'Sticks' },
    describe: { zh: '一根球棍，或两根相对、在中线争球的样子。', en: 'One stick, or two facing each other over the ball as at the center line.' },
  },
  length: {
    type: 'range',
    default: 0.9,
    min: 0.8,
    max: 1.2,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '球棍长', en: 'Stick length' },
    describe: { zh: '沿棍身量的总长；没有统一规格，按个人身高做，一般 90 厘米到 1 米。', en: 'Total length along the stick; there is no standard, each is made to suit its player, usually 90 cm to 1 m.' },
  },
  bend: {
    type: 'range',
    default: 75,
    min: 55,
    max: 90,
    step: 1,
    unit: '°',
    affects: 'geometry',
    label: { zh: '弯头角度', en: 'Bend' },
    describe: { zh: '击球端相对棍身弯过的角度；弯是树根天然长成的，每根都不一样。', en: 'How far the striking end turns from the shaft; the bend is the natural curve of the root, so every stick differs.' },
  },
  ball: {
    type: 'choice',
    default: 'all',
    options: ['all', 'wood', 'hair', 'fire'],
    optionLabels: {
      all: { zh: '三种都有', en: 'All three' },
      wood: { zh: '木球', en: 'Wooden ball' },
      hair: { zh: '毛球', en: 'Hair ball' },
      fire: { zh: '火球', en: 'Fire ball' },
    },
    affects: 'geometry',
    label: { zh: '球', en: 'Ball' },
    describe: {
      zh: '木球用杏树根或柞树根削成，青壮年打；毛球用牛毛等搓成，轻软，给孩子打；火球用桦树上硬化的白菌制成，夜里打。',
      en: 'The wooden ball, carved from apricot or oak root, is for adults; the soft ball of rubbed cattle hair is for children; the fire ball, made from a hardened white birch fungus, is for night games.',
    },
  },
  ballSize: {
    type: 'range',
    default: 0.09,
    min: 0.07,
    max: 0.12,
    step: 0.005,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '球直径', en: 'Ball diameter' },
    describe: { zh: '各处记载不同：有说像棒球（约 7 厘米），有说 10–12 厘米。', en: 'Sources differ: some say the size of a baseball (about 7 cm), others 10–12 cm.' },
  },
  lit: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '火球点燃', en: 'Fire ball lit' },
    describe: { zh: '球上穿通几个孔，填进松明点着，飞起来也不灭。只对火球有效。', en: 'Holes bored through the ball are packed with resinous pine and lit; it keeps burning in flight. Affects the fire ball only.' },
  },
  stickColor: {
    type: 'color',
    default: '#b08250',
    label: { zh: '球棍（柞木）', en: 'Stick (oak)' },
    describe: { zh: '削去树皮的柞木颜色。', en: 'Color of the barked oak.' },
  },
  woodBallColor: {
    type: 'color',
    default: '#8a5230',
    label: { zh: '木球', en: 'Wooden ball' },
    describe: { zh: '杏树根或柞树根的颜色。', en: 'Color of the apricot or oak root.' },
  },
  hairBallColor: {
    type: 'color',
    default: '#4a3f38',
    label: { zh: '毛球', en: 'Hair ball' },
    describe: { zh: '牛毛或其他畜毛、兽毛的颜色。', en: 'Color of the cattle or other animal hair.' },
  },
  fireBallColor: {
    type: 'color',
    default: '#d8c9ab',
    label: { zh: '火球', en: 'Fire ball' },
    describe: { zh: '硬化的桦树白菌的颜色。', en: 'Color of the hardened white birch fungus.' },
  },
});

export type DaurHockeyParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  night: { ball: 'fire', stickColor: '#96683c' },
  children: { ball: 'hair', length: 0.8, sticks: 'one' },
} satisfies Record<string, Partial<DaurHockeyParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  night: { zh: '夜战火球', en: 'Night fire ball' },
  children: { zh: '儿童毛球', en: 'Children’s game' },
};

/** Directions of the holes through the fire ball (top ones carry flames). */
const HOLES: Vector3Tuple[] = [
  [0, 1, 0.15],
  [0.75, 0.6, 0.3],
  [-0.7, 0.65, 0.3],
  [0.1, 0.25, 0.97],
  [0.1, 0.5, -0.86],
];

export function createAsset(input: Partial<DaurHockeyParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('stick', p.stickColor)
    .zone('wood_ball', p.woodBallColor)
    .zone('hair_ball', p.hairBallColor)
    .zone('fire_ball', p.fireBallColor)
    .zone('shadow', '#2a1c14')
    .zone('flame_outer', '#e8742a')
    .zone('flame_inner', '#f6c343');
  const r = p.ballSize / 2;

  // A stick built along its own path: straight stem, then the bent root. The
  // blade ends flat on the ground at `tip`, pointing toward +X * dir.
  const stick = (tipX: number, dir: 1 | -1, z: number) => {
    const bend = (p.bend * Math.PI) / 180;
    const bladeRise = 0.1; // the blade tilts up a little toward its tip
    const R = 0.085;
    const blade = 0.13;
    const arc = R * bend;
    const shaft = p.length - arc - blade;
    // Walk back from the tip: heading is the direction of travel, tip to grip.
    const secs: LoftSection[] = [];
    let x = 0;
    let y = 0;
    let a = Math.PI + bladeRise;
    const go = (d: number) => {
      x += Math.cos(a) * d;
      y += Math.sin(a) * d;
    };
    const put = (rx: number, ry: number) => secs.push({ at: [tipX + dir * x, y, z], rx, ry });
    // rx = thickness front to back (Z); ry = height of the blade in the plane.
    put(0.007, 0.017);
    go(0.03);
    put(0.009, 0.026);
    go(blade - 0.03);
    put(0.011, 0.027);
    const n = 5;
    for (let i = 1; i <= n; i++) {
      a -= bend / n / 2;
      go(arc / n);
      a -= bend / n / 2;
      const t = i / n;
      put(0.011 + 0.006 * t, 0.027 - 0.009 * t);
    }
    go(shaft * 0.45);
    put(0.0155, 0.0155);
    go(shaft * 0.55 - 0.02);
    put(0.0145, 0.0145);
    go(0.02);
    put(0.011, 0.011);
    const g = loft(secs, { sides: 6, side: [0, 0, 1] });
    g.computeBoundingBox();
    return g.translate(0, -g.boundingBox!.min.y, 0); // the bend rests on the ground, level with the balls
  };
  const gap = r + 0.035;
  b.add('stick_a', stick(-gap, 1, 0), 'stick');
  if (p.sticks === 'two') b.add('stick_b', stick(gap, -1, 0), 'stick', { shade: 0.86 });

  // Balls: the one in play sits between the blades; the others lie in front.
  const kinds = p.ball === 'all' ? (['wood', 'hair', 'fire'] as const) : ([p.ball] as const);
  const spots: Vector3Tuple[] = [
    [0, r, 0],
    [-0.2 - r, r, 0.14 + r],
    [0.2 + r, r, 0.14 + r],
  ];
  kinds.forEach((kind, i) => {
    const at: Vector3Tuple = [...spots[i]!];
    const ball = new IcosahedronGeometry(r, 1);
    if (kind === 'hair') jitter(ball, r * 0.13, 7);
    if (kind === 'wood') jitter(ball, r * 0.025, 3);
    ball.computeBoundingBox();
    at[1] = -ball.boundingBox!.min.y;
    ball.translate(...at);
    b.add(`${kind}_ball`, ball, `${kind}_ball`);
    if (kind !== 'fire') return;
    const dirs = HOLES.map(([x, y, z]): Vector3Tuple => {
      const l = Math.hypot(x, y, z);
      return [x / l, y / l, z / l];
    });
    const along = (d: Vector3Tuple, k: number): Vector3Tuple => [at[0] + d[0] * r * k, at[1] + d[1] * r * k, at[2] + d[2] * r * k];
    b.add('fire_ball_holes', combine(dirs.map((d) => rod(along(d, 0.8), along(d, 1.02), r * 0.2, 6))), 'shadow');
    if (!p.lit) return;
    const flames = (k: number, base: number) =>
      combine(
        dirs.slice(0, 3).map((d, j) => {
          const h = r * [2.4, 1.5, 1.15][j]! * k;
          const g = lathe([[0, 0], [r * 0.36 * base, h * 0.2], [r * 0.24 * base, h * 0.52], [0, h]], 5, j);
          // Lean the side flames in so they read as one fire.
          g.applyMatrix4(new Matrix4().makeShear(0, 0, -d[0] * 0.45, 0, 0, 0));
          const [x, y, z] = along(d, 0.88);
          return g.translate(at[0] + (x - at[0]) * 0.75, y, z);
        }),
      );
    b.add('flames', flames(1, 1.25), 'flame_outer');
    const core = flames(0.62, 0.95);
    core.translate(0, r * 0.05, r * 0.3);
    b.add('flame_cores', core, 'flame_inner');
  });

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
