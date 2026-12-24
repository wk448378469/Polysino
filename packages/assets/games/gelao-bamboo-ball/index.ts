import { Vector3, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, loft, quadMesh, resolveParams,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'gelao-bamboo-ball', version: '0.2.0', category: 'games', ethnicGroups: ['gelao'],
  name: { zh: '仡佬族篾鸡蛋', en: 'Gelao bamboo ball' },
  summary: {
    zh: '细竹篾削得又薄又软，一层层缠成一只密实的圆球，里头装着石子或铜钱，一滚就响。贵州务川、道真的仡佬族人过年时分成两队争抢，手抛、脚踢，也有用木棍赶的。它叫“篾鸡蛋”，其实比鸡蛋大得多。',
    en: 'Thin strips of bamboo are wound layer over layer into a tight ball with pebbles or old coins inside, so it rattles as it rolls. At New Year the Gelao of Wuchuan and Daozhen in Guizhou split into two sides to throw, kick or drive it with sticks. They call it a bamboo egg, though it is far bigger than one.',
  },
  tags: ['贵州', '务川', '道真', '竹编', '打篾鸡蛋', '春节', '竞技', 'Guizhou', 'Wuchuan', 'Daozhen', 'bamboo', 'ball', 'game', 'sport'],
  dimensions: [0.155, 0.155, 0.155], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: 0.15, min: 0.08, max: 0.22, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '直径', en: 'Diameter' },
    describe: { zh: '一般约 15 厘米。小的像拳头，大的像足球。', en: 'Usually about 15 cm. Small ones are fist-sized and large ones match a football.' },
  },
  stick: { type: 'toggle', default: false, affects: 'geometry', label: { zh: '赶球棍', en: 'Stick' }, describe: { zh: '有的玩法用竹竿赶球，长度是估计。', en: 'Some versions drive the ball with a bamboo pole. Its length is an estimate.' } },
  bambooColor: { type: 'color', default: '#d0bd78', label: { zh: '竹篾', en: 'Bamboo' }, describe: { zh: '本色竹篾。', en: 'Natural bamboo.' } },
  dyeColor: { type: 'color', default: '#a9ad62', label: { zh: '另一色篾', en: 'Second strips' }, describe: { zh: '带青的篾条。球面也可涂成红、绿色。', en: 'Greener strips. Balls may also be painted red or green.' } },
});

export type GelaoBambooBallParams = ParamValues<typeof params>;
export const presets = {
  natural: {},
  red: { bambooColor: '#c9503c', dyeColor: '#a93226' },
  green: { bambooColor: '#6f9a4c', dyeColor: '#4b7d3e', diameter: .13 },
  stick: { stick: true, diameter: .11 },
} satisfies Record<string, Partial<GelaoBambooBallParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  natural: { zh: '本色篾球', en: 'Natural' },
  red: { zh: '红篾球', en: 'Red' },
  green: { zh: '绿篾球', en: 'Green' },
  stick: { zh: '连竿一套', en: 'With a pole' },
};

export function createAsset(input: Partial<GelaoBambooBallParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('bamboo', p.bambooColor).zone('dyed', p.dyeColor).zone('shadow', '#6e5a2c').zone('pole', '#8fa552');
  // Outer bands touch where they cross and rest on the layer wound beneath.
  const R = p.diameter / 2, th = R * .032, lift = R * .016, half = .19;
  // Six great circles through the edges of an icosahedron. Each crosses the
  // other five twice, passing over and under in turn like a real weave.
  const f = (1 + Math.sqrt(5)) / 2;
  const axes = [[0, 1, f], [0, 1, -f], [1, f, 0], [1, -f, 0], [f, 0, 1], [f, 0, -1]].map(v => new Vector3(...v as Vector3Tuple).normalize());
  const frames = axes.map((n, i) => { const x = new Vector3().crossVectors(n, axes[(i + 1) % 6]!).normalize(); return { n, x, y: new Vector3().crossVectors(n, x) }; });
  const index = (i: number, v: Vector3) => Math.round(((Math.atan2(v.dot(frames[i]!.y), v.dot(frames[i]!.x)) / (Math.PI / 5)) % 10 + 10)) % 10;
  const parity = axes.map((n, j) => { if (!j) return 0; const v = new Vector3().crossVectors(axes[0]!, n).normalize(); return (index(0, v) + index(j, v) + 1) % 2; });
  const lots: Vector3Tuple[][][] = [[], []], grooves: Vector3Tuple[][] = [];
  frames.forEach(({ n, x, y }, i) => {
    // w is an angle across the band, so the band curves with the ball.
    const at = (k: number, w: number, r: number): Vector3Tuple => {
      const a = k * Math.PI / 10, over = k % 2 ? 0 : ((k / 2 + parity[i]!) % 2 ? lift : -lift);
      return new Vector3().addScaledVector(x, Math.cos(a)).addScaledVector(y, Math.sin(a)).multiplyScalar(Math.cos(w)).addScaledVector(n, Math.sin(w)).multiplyScalar(R + over + r).toArray();
    };
    for (let k = 0; k < 20; k++) {
      const quad = (w0: number, r0: number, w1: number, r1: number): Vector3Tuple[] => [at(k, w0, r0), at(k, w1, r1), at(k + 1, w1, r1), at(k + 1, w0, r0)];
      const o = th / 2;
      lots[i % 2]!.push(quad(half, o, 0, o), quad(0, o, -half, o), quad(-half, o, -half, -o), quad(half, -o, half, o));
      for (const w of [-.5, .5]) grooves.push(quad((w + .05) * half, o * 1.35, (w - .05) * half, o * 1.35));
    }
  });
  b.add('strips', quadMesh(lots[0]!), 'bamboo');
  b.add('dyed_strips', quadMesh(lots[1]!), 'dyed');
  b.add('strip_lines', quadMesh(grooves), 'shadow');
  // The layer beneath closes the gaps. Its strips all run the same way.
  const inner = R * .982, turns = 10, spot = (i: number): Point2 => [i === 0 || i === turns ? 0 : inner * Math.sin(i / turns * Math.PI), -inner * Math.cos(i / turns * Math.PI)];
  const wound = (odd: number) => combine(Array.from({ length: turns / 2 }, (_, i) => lathe([spot(2 * i + odd), spot(2 * i + odd + 1)], 16))).rotateZ(.5).rotateX(.4);
  b.add('inner_strips', wound(0), 'bamboo', { shade: .8 });
  b.add('inner_strips_dark', wound(1), 'dyed', { shade: .72 });
  if (p.stick) {
    // A green bamboo pole, its end pared to the pale wood and bound with a strip.
    const g = -(R + lift + th / 2) + .017, z = R + .08;
    const pole = (from: number, to: number, r0: number, r1: number) => loft([[from, r0], [to, r1]].map(([x, r]) => ({ at: [x!, g - .017 + r!, z] as Vector3Tuple, rx: r!, ry: r! })), { sides: 7, side: [0, 0, 1] });
    b.add('pole', pole(-.95, .27, .014, .017), 'pole');
    b.add('pole_tip', pole(.26, .35, .0125, .009), 'bamboo');
    b.add('pole_binding', pole(.245, .262, .0185, .0185), 'dyed');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
