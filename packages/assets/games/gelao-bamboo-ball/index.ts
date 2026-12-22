import { IcosahedronGeometry, Quaternion, Vector3, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, jitter, loft, quadMesh, resolveParams, ring, rock,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'gelao-bamboo-ball', version: '0.1.0', category: 'games', ethnicGroups: ['gelao'],
  name: { zh: '仡佬族篾鸡蛋', en: 'Gelao bamboo ball' },
  summary: {
    zh: '细竹篾削得又薄又软，绕成一只镂空的圆球，里头装着石子或铜钱，一滚就响。贵州务川、道真的仡佬族人过年时分成两队争抢，手抛、脚踢，也有用木棍赶的。它叫“篾鸡蛋”，其实比鸡蛋大得多。',
    en: 'Thin strips of bamboo wind into an openwork ball with pebbles or old coins inside, so it rattles as it rolls. At New Year the Gelao of Wuchuan and Daozhen in Guizhou split into two sides to throw, kick or drive it with sticks. They call it a bamboo egg, though it is far bigger than one.',
  },
  tags: ['贵州', '务川', '道真', '竹编', '打篾鸡蛋', '春节', '竞技', 'Guizhou', 'Wuchuan', 'Daozhen', 'bamboo', 'ball', 'game', 'sport'],
  dimensions: [0.159, 0.159, 0.159], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  filling: {
    type: 'choice', options: ['rattle', 'straw'], default: 'rattle', affects: 'geometry',
    label: { zh: '球心', en: 'Inside' },
    optionLabels: { rattle: { zh: '石子铜钱', en: 'Pebbles and coins' }, straw: { zh: '稻草', en: 'Straw' } },
    describe: { zh: '空心球装石子、铜钱，实心球塞稻草。', en: 'Hollow balls hold pebbles and coins. Solid ones are packed with straw.' },
  },
  diameter: {
    type: 'range', default: 0.15, min: 0.1, max: 0.22, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '直径', en: 'Diameter' },
    describe: { zh: '一般约 15 厘米，大小随参赛者年龄变化。', en: 'Usually about 15 cm, varied to suit the players.' },
  },
  stick: { type: 'toggle', default: false, affects: 'geometry', label: { zh: '赶球棍', en: 'Stick' }, describe: { zh: '有的玩法用弯头棍赶球。', en: 'Some versions drive the ball with a crooked stick.' } },
  bambooColor: { type: 'color', default: '#d3ab5c', label: { zh: '竹篾', en: 'Bamboo' }, describe: { zh: '本色竹篾。', en: 'Natural bamboo.' } },
  dyeColor: { type: 'color', default: '#b5392e', label: { zh: '染色篾', en: 'Dyed strips' }, describe: { zh: '球面可涂成红、绿色。', en: 'Balls may be painted red or green.' } },
});

export type GelaoBambooBallParams = ParamValues<typeof params>;
export const presets = {
  red: {},
  green: { dyeColor: '#3f7d46', diameter: .13 },
  straw: { filling: 'straw', dyeColor: '#c39a4e', diameter: .18 },
  stick: { stick: true },
} satisfies Record<string, Partial<GelaoBambooBallParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  red: { zh: '红黄相间', en: 'Red and natural' },
  green: { zh: '绿篾球', en: 'Green' },
  straw: { zh: '稻草实心球', en: 'Straw-filled' },
  stick: { zh: '连棍一套', en: 'With a stick' },
};

export function createAsset(input: Partial<GelaoBambooBallParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('bamboo', p.bambooColor).zone('dyed', p.dyeColor)
    .zone('straw', '#c7a95f').zone('stone', '#85857c').zone('copper', '#9c6b35').zone('shadow', '#6e4d22');
  const R = p.diameter / 2, th = R * .032, lift = R * .04, half = R * .135;
  // Six great circles through the edges of an icosahedron. Each crosses the
  // other five twice, passing over and under in turn like a real weave.
  const f = (1 + Math.sqrt(5)) / 2;
  const axes = [[0, 1, f], [0, 1, -f], [1, f, 0], [1, -f, 0], [f, 0, 1], [f, 0, -1]].map(v => new Vector3(...v as Vector3Tuple).normalize());
  const frames = axes.map((n, i) => { const x = new Vector3().crossVectors(n, axes[(i + 1) % 6]!).normalize(); return { n, x, y: new Vector3().crossVectors(n, x) }; });
  const index = (i: number, v: Vector3) => Math.round(((Math.atan2(v.dot(frames[i]!.y), v.dot(frames[i]!.x)) / (Math.PI / 5)) % 10 + 10)) % 10;
  const parity = axes.map((n, j) => { if (!j) return 0; const v = new Vector3().crossVectors(axes[0]!, n).normalize(); return (index(0, v) + index(j, v) + 1) % 2; });
  const lots: Vector3Tuple[][][] = [[], []], grooves: Vector3Tuple[][] = [];
  frames.forEach(({ n, x, y }, i) => {
    const at = (k: number, w: number, r: number): Vector3Tuple => {
      const a = k * Math.PI / 10, over = k % 2 ? 0 : ((k / 2 + parity[i]!) % 2 ? lift : -lift);
      return new Vector3().addScaledVector(x, Math.cos(a)).addScaledVector(y, Math.sin(a)).multiplyScalar(R + over + r).addScaledVector(n, w).toArray();
    };
    for (let k = 0; k < 20; k++) {
      const quad = (w0: number, r0: number, w1: number, r1: number): Vector3Tuple[] => [at(k, w0, r0), at(k, w1, r1), at(k + 1, w1, r1), at(k + 1, w0, r0)];
      const o = th / 2;
      lots[i % 2]!.push(quad(half, o, -half, o), quad(-half, -o, half, -o), quad(-half, o, -half, -o), quad(half, -o, half, o));
      for (const w of [-.36, .36]) grooves.push(quad((w + .055) * half, o * 1.35, (w - .055) * half, o * 1.35));
    }
  });
  b.add('strips', quadMesh(lots[0]!), 'bamboo');
  b.add('dyed_strips', quadMesh(lots[1]!), 'dyed');
  b.add('strip_lines', quadMesh(grooves), 'shadow');
  if (p.filling === 'straw') b.add('straw', jitter(new IcosahedronGeometry(R * .9, 1), R * .1, 5), 'straw');
  else {
    // Loose pieces settle on the lowest strips, never over an open gap.
    const seats: Vector3[] = [];
    const all = frames.flatMap(({ x, y }, i) => Array.from({ length: 20 }, (_, k) => {
      const a = k * Math.PI / 10, over = k % 2 ? 0 : ((k / 2 + parity[i]!) % 2 ? lift : -lift);
      return new Vector3().addScaledVector(x, Math.cos(a)).addScaledVector(y, Math.sin(a)).multiplyScalar(R + over - th / 2);
    })).sort((a, c) => a.y - c.y);
    for (const s of all) if (seats.length < 5 && seats.every(q => q.distanceTo(s) > R * .27)) seats.push(s);
    b.add('pebbles', combine(seats.slice(0, 3).map((s, i) => { const r = R * (.12 + i * .012), c = s.clone().setLength(s.length() - r * .72); return rock(r, i + 3, .85).translate(c.x, c.y, c.z); })), 'stone');
    b.add('coins', combine(seats.slice(3).map(s => { const c = s.clone().setLength(s.length() - R * .012); return ring(R * .035, R * .14, 0, R * .028, 8).applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), s.clone().normalize().negate())).translate(c.x, c.y, c.z); })), 'copper');
  }
  if (p.stick) {
    const g = -(R + lift + th / 2), z = R + .07;
    b.add('stick', loft([[-.42, .1], [.2, .02], [.33, 0], [.4, -.03], [.43, -.08]].map(([x, d]) => ({ at: [x!, g + .014, z + d!] as Vector3Tuple, rx: .014, ry: .014 })), { sides: 7, side: [0, 1, 0] }), 'bamboo', { shade: .72 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
