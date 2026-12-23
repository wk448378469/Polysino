/**
 * Woven shoulder basket of the Derung (独龙族竹挎包): fine bamboo splints on a
 * rectangular frame, closing to an oval mouth with a lashed rim, two dark
 * broken stripes and a cord. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the broad side facing +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, lathe, lerp, loft, quadMesh, resolveParams, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'derung-bamboo-bag', version: '0.1.0', category: 'household', ethnicGroups: ['derung'],
  name: { zh: '独龙族竹挎包', en: 'Derung bamboo shoulder basket' },
  summary: {
    zh: '独龙江峡谷里家家都有的挎箩，被称作独龙族的「民族包」。竹子削成极薄的篾片，从方底编到圆口，又轻又结实，编得最密的能盛水不漏。从前挎着它进山采香菇、木耳、蕨菜和竹笋，如今也拿来送客人。',
    en: 'Every home in the Dulong River gorge has one of these, and people call it the Derung’s own bag. Bamboo is split paper-thin and woven from a square base up to a round mouth. It is light and tough, and the tightest work can even hold water. It once went into the forest to gather mushrooms, ferns and bamboo shoots. Today it is also a gift for guests.',
  },
  tags: ['云南', '贡山', '独龙江', '竹编', '藤编', '挎箩', '采集', 'Yunnan', 'Gongshan', 'Dulong River', 'bamboo', 'basket', 'weaving', 'bag'],
  dimensions: [0.308, 0.22, 0.253], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  display: {
    type: 'choice', options: ['resting', 'hung'], default: 'resting', affects: 'geometry',
    label: { zh: '摆放', en: 'Display' },
    optionLabels: { resting: { zh: '平放', en: 'Resting' }, hung: { zh: '挂起', en: 'Hung up' } },
    describe: { zh: '放在地上，或用挎绳挂在木架上。', en: 'Set down, or hung by its cord from a wooden stand.' },
  },
  stripes: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '深色条纹', en: 'Dark stripes' },
    describe: { zh: '染色篾片编出的两道断续纹。', en: 'Two broken stripes woven in dyed splints.' },
  },
  height: {
    type: 'range', default: 0.22, min: 0.16, max: 0.28, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '包高', en: 'Height' },
    describe: { zh: '照片没有标注尺寸。同族一只有盖篾箱高 21.3 厘米。', en: 'The photo gives no size. A lidded Derung box is 21.3 cm high.' },
  },
  bambooColor: { type: 'color', default: '#c4935c', label: { zh: '篾片', en: 'Bamboo' }, describe: { zh: '新篾黄白，旧了变成红褐。', en: 'Pale yellow when new, red-brown with age.' } },
  stripeColor: { type: 'color', default: '#6e211d', label: { zh: '条纹', en: 'Stripes' }, describe: { zh: '染色篾片的颜色。', en: 'Color of the dyed splints.' } },
  frameColor: { type: 'color', default: '#cbb98d', label: { zh: '底框和绳', en: 'Frame and cord' }, describe: { zh: '竹底框、口沿和挎绳。', en: 'Base frame, rim and cord.' } },
});

export type DerungBambooBagParams = ParamValues<typeof params>;
export const presets = {
  classic: {},
  hung: { display: 'hung' },
  dark: { bambooColor: '#7a4a2c', stripeColor: '#2a1c18', frameColor: '#a58858' },
  plain: { stripes: false, height: 0.17, bambooColor: '#d9bd84' },
} satisfies Record<string, Partial<DerungBambooBagParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '条纹挎包', en: 'Striped' },
  hung: { zh: '挂起', en: 'Hung up' },
  dark: { zh: '旧挎包', en: 'Aged' },
  plain: { zh: '素面小包', en: 'Small and plain' },
};

const N = 28;
const H = 0.22;
const THICK = 0.004;

/** The wall at angle a and height v (0 base, 1 mouth): a rounded oblong below, an oval above. */
function wall(a: number, v: number, off = 0): Vector3Tuple {
  const e = 2 / lerp(5, 2, Math.min(1, v * 1.15) ** 0.7);
  const belly = Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1));
  const rx = lerp(0.124, 0.096, v ** 1.4) + 0.008 * belly + off, rz = lerp(0.07, 0.072, v) + 0.014 * belly + off;
  const c = Math.cos(a), s = Math.sin(a);
  return [Math.sign(c) * Math.abs(c) ** e * rx, v * H, Math.sign(s) * Math.abs(s) ** e * rz];
}

export function createAsset(input: Partial<DerungBambooBagParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('bamboo', p.bambooColor).zone('stripe', p.stripeColor).zone('frame', p.frameColor).zone('stand', '#6f4a30');
  const hung = p.display === 'hung';
  const lift = hung ? 0.07 : 0;
  const up = (g: BufferGeometry) => g.translate(0, lift, 0);
  const angle = (i: number) => (i / N) * Math.PI * 2;
  type Quad = Vector3Tuple[];
  const patch = (i: number, w: number, v0: number, v1: number, off: number, inward = false): Quad => {
    const q = [wall(angle(i + w), v0, off), wall(angle(i), v0, off), wall(angle(i), v1, off), wall(angle(i + w), v1, off)];
    return inward ? q.reverse() : q;
  };

  // Over-one, under-one weave outside; a stepped twill inside, as in the original.
  const woven: [Quad[], Quad[]] = [[], []], lining: [Quad[], Quad[]] = [[], []];
  const rows = 10, inner = 5, v0 = 0.02, v1 = 0.95;
  for (let r = 0; r < rows; r++) for (let i = 0; i < N; i++) woven[(r + i) % 2]!.push(patch(i, 1, lerp(v0, v1, r / rows), lerp(v0, v1, (r + 1) / rows), 0));
  for (let r = 0; r < inner; r++) for (let i = 0; i < N; i++) lining[(i + r) % 4 < 2 ? 0 : 1]!.push(patch(i, 1, lerp(0.035, v1, r / inner), lerp(0.035, v1, (r + 1) / inner), -THICK, true));
  b.add('weave_over', up(quadMesh(woven[0])), 'bamboo', { shade: 1.08 });
  b.add('weave_under', up(quadMesh(woven[1])), 'bamboo', { shade: 0.93 });
  b.add('lining_light', up(quadMesh(lining[0])), 'bamboo', { shade: 0.82 });
  b.add('lining_dark', up(quadMesh(lining[1])), 'bamboo', { shade: 0.62 });
  const floor = (y: number, off: number, down: boolean) => {
    const q = Array.from({ length: N }, (_, i) => { const [x, , z] = wall(angle(i), y / H, off); return [x, y, z] as Vector3Tuple; });
    return triMesh(Array.from({ length: N - 2 }, (_, i) => (down ? [q[0]!, q[i + 1]!, q[i + 2]!] : [q[0]!, q[i + 2]!, q[i + 1]!])));
  };
  b.add('floor', up(floor(0.035 * H, -THICK, false)), 'bamboo', { shade: 0.6 });
  b.add('underside', up(floor(0.003, 0.001, true)), 'bamboo', { shade: 0.7 });

  if (p.stripes) {
    // Dyed splints show in every other gap, stepping between two rows.
    b.add('stripes', up(quadMesh([0.5, 0.68].flatMap((v) => Array.from({ length: N }, (_, i) => patch(i, 1, v + (i % 2) * 0.012, v + 0.026 + (i % 2) * 0.012, 0.0007))))), 'stripe');
  }

  const hoop = (lo: number, hi: number, off: number, inOff: number) => Array.from({ length: N }, (_, i) => {
    const ring = [wall(angle(i), lo, off), wall(angle(i), hi, off), wall(angle(i), hi, inOff), wall(angle(i), lo, inOff)];
    const next = [wall(angle(i + 1), lo, off), wall(angle(i + 1), hi, off), wall(angle(i + 1), hi, inOff), wall(angle(i + 1), lo, inOff)];
    return ring.map((_, k) => [next[k]!, ring[k]!, ring[(k + 1) % 4]!, next[(k + 1) % 4]!] as Quad);
  });
  // A bamboo frame holds the oblong base; the mouth is a hoop lashed all round.
  b.add('base_frame', up(quadMesh(hoop(0, 0.085, 0.0045, -0.001).flat())), 'frame');
  const rim = hoop(0.94, 1, 0.003, -THICK - 0.002);
  b.add('rim_lashing_light', up(quadMesh(rim.filter((_, i) => i % 2 === 0).flat())), 'frame', { shade: 1.02 });
  b.add('rim_lashing_dark', up(quadMesh(rim.filter((_, i) => i % 2).flat())), 'frame', { shade: 0.78 });
  b.add('frame_ties', up(combine([1, -1].flatMap((k) => [-0.07, 0, 0.07].map((x) => {
    const a = k > 0 ? Math.PI / 2 : -Math.PI / 2;
    return box([0.003, 0.014, 0.004], [x, 0.0185, wall(a, 0.085, 0.0045)[2]]);
  })))), 'frame', { shade: 0.62 });

  // The cord is knotted through the rim at both ends.
  const [ex] = wall(0, 0.97, 0.004);
  const ey = 0.965 * H;
  b.add('cord_knots', up(combine([-1, 1].map((k) => lathe([[0, -0.008], [0.0055, -0.003], [0.0055, 0.003], [0, 0.008]], 6).translate(k * ex, ey, 0)))), 'frame', { shade: 0.85 });
  const cord = (pts: Vector3Tuple[]) => loft(pts.map((at) => ({ at, rx: 0.0024, ry: 0.0024 })), { sides: 5, side: [0, 0, 1] });
  if (hung) {
    const top = 0.54;
    b.add('cord', cord([[-ex, ey + lift, 0], [-0.0135, top - 0.012, 0], [-0.0095, top + 0.0065, 0], [0, top + 0.0128, 0], [0.0095, top + 0.0065, 0], [0.0135, top - 0.012, 0], [ex, ey + lift, 0]]), 'frame', { shade: 0.9 });
    const back = -0.135;
    b.add('stand', combine([
      box([0.24, 0.02, 0.3], [0, 0.01, -0.03]), box([0.024, top + 0.03, 0.024], [0, (top + 0.03) / 2 + 0.015, back]),
      rod([0, top, back], [0, top, 0.026], 0.0108, 8),
    ]), 'stand');
  } else {
    const side = (k: number): Vector3Tuple[] => [
      [k * ex, ey, 0], [k * (ex + 0.012), ey - 0.006, 0.004], [k * (wall(0, 0.6)[0] + 0.007), 0.6 * H, 0.012], [k * (wall(0, 0.2)[0] + 0.009), 0.2 * H, 0.024],
      [k * 0.15, 0.007, 0.04], [k * 0.152, 0.0024, 0.075], [k * 0.12, 0.0024, 0.13], [k * 0.06, 0.0024, k > 0 ? 0.165 : 0.15],
    ];
    b.add('cord', cord([...side(-1), ...side(1).reverse()]), 'frame', { shade: 0.9 });
  }
  b.scale(p.height / H);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
