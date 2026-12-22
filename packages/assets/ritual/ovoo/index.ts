/**
 * Ovoo (敖包), a sacred cairn of stones on a hilltop or pass.
 * Cultural notes and sources: ./culture.md
 *
 * SACRED: do not design it as a destructible or comic prop.
 * Meters, Y up, origin at bottom-center.
 */
import { Quaternion, Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  createRandom,
  defineParams,
  hash2,
  jitter,
  lathe,
  lerp,
  quadMesh,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'ovoo',
  version: '0.2.0',
  category: 'ritual',
  ethnicGroups: ['mongol'],
  name: { zh: '敖包', en: 'Ovoo (sacred cairn)' },
  nativeName: 'ᠣᠪᠤᠭ᠎ᠠ',
  summary: {
    zh: '用石块堆成的祭祀石堆，顶上立着旗杆、插满树枝，系着哈达和经幡，多建在山顶、山口和湖边。',
    en: 'A ritual cairn of stones crowned with a pole and a thicket of branches, hung with ceremonial silk scarves and prayer flags; built on hilltops, passes and lakeshores.',
  },
  tags: ['ritual', 'sacred', 'cairn', 'stone', 'khadag', 'steppe'],
  dimensions: [6.122, 3.55, 7.06],
  triangleBudget: 3000,
  sacred: true,
  etiquette: {
    zh: '神圣之物：经过时顺时针绕行三圈，可添一块石头；不可取走石头，不可设计成可破坏或被攀爬、亵渎的道具。',
    en: 'Sacred: walk around it clockwise three times and you may add a stone; never remove stones, and never make it destructible, climbable or desecrated in a game.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  tiers: {
    type: 'range',
    default: 1,
    min: 1,
    max: 3,
    step: 1,
    affects: 'geometry',
    label: { zh: '层数', en: 'Tiers' },
    describe: { zh: '石堆的层数。最常见的是一层的圆锥石堆，也有在石台基上再垒两三层的。', en: 'Number of stone tiers. A single cone is the most common; some ovoos rise in two or three tiers.' },
  },
  center: {
    type: 'choice',
    default: 'branches',
    options: ['branches', 'pole'],
    optionLabels: {
      branches: { zh: '旗杆和树枝', en: 'Pole and branches' },
      pole: { zh: '单根木杆', en: 'Single pole' },
    },
    affects: 'geometry',
    label: { zh: '顶部', en: 'Crown' },
    describe: {
      zh: '中间立旗杆、周围插满柳枝等树枝，或只立一根缠满哈达的木杆。',
      en: 'A central pole ringed with willow or other branches, or a single pole wound with silk scarves.',
    },
  },
  khadags: {
    type: 'range',
    default: 16,
    min: 0,
    max: 18,
    step: 1,
    affects: 'geometry',
    label: { zh: '哈达数', en: 'Silk scarves' },
    describe: { zh: '系在树枝或木杆上的哈达条数。', en: 'Number of ceremonial silk scarves tied to the branches or pole.' },
  },
  flags: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '经幡绳', en: 'Prayer flag lines' },
    describe: {
      zh: '从顶部拉向四周的五色经幡绳。',
      en: 'Lines of five-colored flags strung from the top down to the ground.',
    },
  },
  seed: {
    type: 'range',
    default: 7,
    min: 0,
    max: 99,
    step: 1,
    affects: 'geometry',
    label: { zh: '随机种子', en: 'Seed' },
    describe: { zh: '改变石块的随机摆放，不改变形制。', en: 'Changes the random stone layout without changing the form.' },
  },
  stoneColor: {
    type: 'color',
    default: '#8f8a80',
    label: { zh: '石色', en: 'Stone' },
    describe: { zh: '石块颜色。', en: 'Color of the stones.' },
  },
  khadagColor: {
    type: 'color',
    default: '#3d7fd1',
    label: { zh: '哈达颜色', en: 'Scarf color' },
    describe: {
      zh: '哈达颜色；蒙古族最常用象征长生天的蓝色哈达。',
      en: 'Scarf color; Mongols most often use blue, the color of the Eternal Blue Sky.',
    },
  },
  woodColor: {
    type: 'color',
    default: '#6b4f35',
    label: { zh: '木色', en: 'Wood' },
    describe: { zh: '树枝/木杆和经幡桩的颜色。', en: 'Color of the branches or pole and flag stakes.' },
  },
});

export type OvooParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  whiteKhadag: { khadagColor: '#f4f2ea' },
  redStone: { stoneColor: '#9a7464' },
  tiered: { tiers: 3 },
} satisfies Record<string, Partial<OvooParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  whiteKhadag: { zh: '白哈达', en: 'White khadags' },
  redStone: { zh: '红石', en: 'Red stone' },
  tiered: { zh: '三层', en: 'Three tiers' },
};

const FLAG_COLORS = ['flag_blue', 'flag_white', 'flag_red', 'flag_green', 'flag_yellow'] as const;

/** An angular stone lying on a face: five sides of a jittered block, sunk so its open bottom is hidden. */
function chunk(at: Vector3Tuple, up: Vector3, size: number, yaw: number, seed: number): BufferGeometry {
  const c = (x: number, y: number, z: number): Vector3Tuple => [x * size * (y > 0 ? 0.72 : 1), y > 0 ? size * 0.62 : -size * 0.55, z * size * (y > 0 ? 0.72 : 1) * 0.75];
  const [a, b, d, e] = [c(-1, 1, 1), c(1, 1, 1), c(1, 1, -1), c(-1, 1, -1)];
  const [a0, b0, d0, e0] = [c(-1, -1, 1), c(1, -1, 1), c(1, -1, -1), c(-1, -1, -1)];
  const g = jitter(quadMesh([[a, b, d, e], [a0, b0, b, a], [b0, d0, d, b], [d0, e0, e, d], [e0, a0, a, e]]), size * 0.3, seed);
  g.rotateY(yaw).applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), up)).translate(...at);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) if (pos.getY(i) < 0) pos.setY(i, pos.getY(i) * 1e-3 + 0.001);
  return g;
}

/** A strip of cloth through the given points, seen from both sides. */
function strip(points: readonly Vector3Tuple[], side: Vector3Tuple, width: number): BufferGeometry {
  const w = (p: Vector3Tuple, k: number): Vector3Tuple => [p[0] + side[0] * width * k, p[1] + side[1] * width * k, p[2] + side[2] * width * k];
  const front: Vector3Tuple[][] = [];
  for (let i = 0; i + 1 < points.length; i++) front.push([w(points[i + 1]!, -0.5), w(points[i + 1]!, 0.5), w(points[i]!, 0.5), w(points[i]!, -0.5)]);
  return combine([quadMesh(front), quadMesh(front.map((q) => [...q].reverse()))]);
}

export function createAsset(input: Partial<OvooParams> = {}) {
  const p = resolveParams(params, input);
  const rng = createRandom(1000 + p.seed);
  const b = new AssetBuilder(meta.id)
    .zone('stone', p.stoneColor)
    .zone('khadag', p.khadagColor)
    .zone('wood', p.woodColor)
    .zone('rope', '#cfc6b4')
    .zone('flag_blue', '#2f6fd0')
    .zone('flag_white', '#f4f2ea')
    .zone('flag_red', '#c8352e')
    .zone('flag_green', '#3f9a4a')
    .zone('flag_yellow', '#e2b72e');

  // The heap: one loose cone, or steep stone tiers with a low cone on top.
  const tiers = Math.round(p.tiers);
  const R0 = 2.2;
  const tierR = (i: number) => R0 * (1 - 0.33 * i);
  const profile: Point2[] = [];
  let y = 0;
  for (let i = 0; i < tiers - 1; i++) {
    const r = tierR(i);
    profile.push([r, y], [r * 0.96, y + 0.7]);
    y += 0.7;
  }
  const rTop = tierR(tiers - 1);
  const hTop = tiers === 1 ? 1.45 : 0.7;
  profile.push([rTop, y], [rTop * 0.62, y + hTop * 0.46], [rTop * 0.24, y + hTop * 0.86], [0, y + hTop]);
  const topY = y + hTop;
  const core = jitter(lathe(profile, tiers === 1 ? 12 : 20), tiers === 1 ? 0.03 : 0.008, p.seed * 7 + 1);
  const cp = core.getAttribute('position');
  for (let v = 0; v < cp.count; v++) if (cp.getY(v) < 0.05) cp.setY(v, 0);
  b.add('heap', core, 'stone', { shade: 0.62 });

  // Stones cover the whole face of the heap, spread evenly by area.
  const spans = profile.slice(0, -1).map((a, i) => {
    const c = profile[i + 1]!;
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
    return { a, c, area: ((a[0] + c[0]) / 2) * len, up: [(c[1] - a[1]) / len, (a[0] - c[0]) / len] as const };
  });
  // Tier walls are laid in courses; loose stones cover only the ledges and the cone.
  const walls: typeof spans = [];
  for (let i = spans.length - 1; i >= 0; i--) if (i < (tiers - 1) * 2 && i % 2 === 0) walls.push(...spans.splice(i, 1));
  const COUNT = tiers === 1 ? 165 : tiers === 2 ? 90 : 46;
  const total = spans.reduce((sum, q) => sum + q.area, 0);
  const shades = [0.8, 0.92, 1.02, 1.12];
  const piles: BufferGeometry[][] = shades.map(() => []);
  for (let k = 0; k < COUNT; k++) {
    let want = ((k + 0.5) / COUNT) * total;
    let q = spans[0]!;
    for (q of spans) {
      if (want <= q.area) break;
      want -= q.area;
    }
    // Even area along a slanted strip whose radius runs from a to c.
    const t = want / q.area, [ra, rc] = [q.a[0], q.c[0]];
    const u = Math.abs(ra - rc) < 1e-6 ? t : (ra - Math.sqrt(ra * ra - t * (ra * ra - rc * rc))) / (ra - rc);
    const a = k * 2.39996 + rng.range(-0.12, 0.12);
    const rr = lerp(ra, rc, u), yy = lerp(q.a[1], q.c[1], u);
    const up = new Vector3(Math.sin(a) * q.up[0], q.up[1], Math.cos(a) * q.up[0]).normalize();
    const size = rng.range(0.15, 0.27) * (tiers === 1 ? lerp(1.1, 0.8, yy / topY) : 0.8);
    piles[Math.floor(rng.range(0, 3.999))]!.push(chunk([rr * Math.sin(a), Math.max(yy, size * 0.3), rr * Math.cos(a)], up, size, rng.range(0, Math.PI), p.seed * 1000 + k));
  }
  for (const w of walls) {
    const rows = 3, n = Math.round(w.a[0] * 10);
    for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) {
      const cut = (k: number) => ((k + i * 0.5 + (hash2(k % n, i, p.seed + 5) - 0.5) * 0.5) / n) * Math.PI * 2;
      const [a0, a1] = [cut(j), cut(j + 1)], out = rng.range(0.05, 0.13);
      const at = (a: number, v: number, d: number): Vector3Tuple => {
        const rr = lerp(w.a[0], w.c[0], v) + d;
        return [rr * Math.sin(a), lerp(w.a[1], w.c[1], v), rr * Math.cos(a)];
      };
      const [v0, v1] = [i / rows, (i + 1) / rows], ea = (a1 - a0) * 0.08, ev = 0.03;
      const back = [at(a0, v0, -0.07), at(a1, v0, -0.07), at(a1, v1, -0.07), at(a0, v1, -0.07)];
      const front = [at(a0 + ea, v0 + ev, out), at(a1 - ea, v0 + ev, out), at(a1 - ea, v1 - ev, out), at(a0 + ea, v1 - ev, out)];
      const sides = back.map((q, k) => [q, back[(k + 1) % 4]!, front[(k + 1) % 4]!, front[k]!]);
      piles[Math.floor(rng.range(0, 3.999))]!.push(quadMesh([front, ...sides]));
    }
  }
  piles.forEach((g, i) => b.add(`stones_${i}`, combine(g), 'stone', { shade: shades[i]! }));

  // Crown: a pole, alone or in a thicket of branches.
  const poleTop = topY + (p.center === 'pole' ? 2.3 : 2.1);
  b.add('pole', rod([0, topY - 0.4, 0], [0, poleTop, 0], 0.055, 6, 0.035), 'wood', { shade: 0.9 });
  const branches: [Vector3Tuple, Vector3Tuple][] = [];
  if (p.center === 'branches') {
    const n = 14;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rng.range(-0.2, 0.2);
      const len = rng.range(1.15, 1.75), foot = k % 2 ? 0.1 : 0.2, lean = rng.range(0.16, 0.34) + (k % 2 ? 0 : 0.06);
      const from: Vector3Tuple = [Math.sin(a) * foot, topY - 0.3, Math.cos(a) * foot];
      const tip: Vector3Tuple = [Math.sin(a) * (foot + lean * len), topY + len, Math.cos(a) * (foot + lean * len)];
      b.add(`branch_${k}`, rod(from, tip, 0.03, 3, 0.01), 'wood');
      branches.push([from, tip]);
    }
  }

  // Khadags: draped from the branches, or wound round the pole from bottom to top.
  const nk = Math.round(p.khadags);
  for (let k = 0; k < nk; k++) {
    let a = k * 2.39996, at: Vector3Tuple, out = 0.1;
    if (branches.length) {
      const [from, tip] = branches[(k * 5) % branches.length]!;
      const t = lerp(0.34, 0.74, (k * 0.37) % 1);
      at = [lerp(from[0], tip[0], t), lerp(from[1], tip[1], t), lerp(from[2], tip[2], t)];
      a = Math.atan2(at[0], at[2]);
    } else {
      at = [0, lerp(topY + 0.2, poleTop - 0.3, nk === 1 ? 0.6 : k / (nk - 1)), 0];
      const w = rng.range(0.11, 0.15);
      b.add(`khadag_wrap_${k}`, lathe([[0.03, at[1] - 0.13], [w, at[1] - 0.02], [0.03, at[1] + 0.13]], 5, a), 'khadag', { shade: rng.range(0.85, 1.08) });
      out = 0.2;
    }
    const len = Math.min(rng.range(0.5, 0.8), at[1] - topY + 0.25);
    const p1 = (d: number, down: number, turn = 0): Vector3Tuple => [at[0] + Math.sin(a + turn) * d, at[1] - down, at[2] + Math.cos(a + turn) * d];
    const cloth = strip([p1(0, 0), p1(out, len * 0.25), p1(out * 1.15, len * 0.65, 0.2), p1(out * 0.9, len, -0.1)], [Math.cos(a), 0, -Math.sin(a)], rng.range(0.18, 0.28));
    b.add(`khadag_${k}`, cloth, 'khadag', { shade: rng.range(0.85, 1.12) });
  }

  // Prayer flag lines from the pole to stakes in the ground
  if (p.flags) {
    const lines = 6, nf = 7;
    const from: Vector3Tuple = [0, topY + 1.5, 0];
    const reach = R0 + 1.3;
    for (let l = 0; l < lines; l++) {
      const a = (l / lines) * Math.PI * 2;
      const stake: Vector3Tuple = [reach * Math.sin(a), 0.5, reach * Math.cos(a)];
      const on = (t: number): Vector3Tuple => [stake[0] * t, lerp(from[1], stake[1], t) - 0.22 * Math.sin(Math.PI * t), stake[2] * t];
      b.add(`flag_stake_${l}`, rod([stake[0], 0, stake[2]], [stake[0], 0.56, stake[2]], 0.03, 4), 'wood');
      b.add(`flag_line_${l}`, combine([0, 1, 2, 3].map((i) => rod(on(i / 4), on((i + 1) / 4), 0.008, 3))), 'rope');
      for (let f = 1; f <= nf; f++) {
        // Flags hang from the rope between two of its knots.
        const t = f / (nf + 1) + 0.012, i = Math.min(3, Math.floor(t * 4)), [m, n] = [on(i / 4), on((i + 1) / 4)], k = t * 4 - i;
        const c: Vector3Tuple = [lerp(m[0], n[0], k), lerp(m[1], n[1], k), lerp(m[2], n[2], k)];
        const d = new Vector3(n[0] - m[0], n[1] - m[1], n[2] - m[2]).normalize();
        b.add(`flag_${l}_${f}`, strip([c, [c[0], c[1] - 0.22, c[2]]], [d.x, d.y, d.z], 0.2), FLAG_COLORS[(l + f) % FLAG_COLORS.length]!);
      }
    }
  }

  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
