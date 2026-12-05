/**
 * Ovoo (敖包), a sacred cairn of stones on a hilltop or pass.
 * Cultural notes and sources: ./culture.md
 *
 * SACRED: do not design it as a destructible or comic prop.
 * Meters, Y up, origin at bottom-center.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  createRandom,
  defineParams,
  jitter,
  lathe,
  resolveParams,
  ring,
  rock,
  rod,
  seasonParam,
  type AssetMeta,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'ovoo',
  version: '0.1.0',
  category: 'ritual',
  ethnicGroups: ['mongol'],
  name: { zh: '敖包', en: 'Ovoo (sacred cairn)' },
  nativeName: { script: 'ᠣᠪᠣᠭ᠎ᠠ', latin: 'oboɣ-a', cyrillic: 'овоо' },
  summary: {
    zh: '用石块堆成的祭祀石堆，插有树枝或木杆，系着哈达和经幡，多建在山顶、山口和湖边。',
    en: 'A ritual cairn of stones crowned with branches or a pole, hung with khadag scarves and prayer flags; built on hilltops, passes and lakeshores.',
  },
  tags: ['ritual', 'sacred', 'cairn', 'stone', 'khadag', 'steppe'],
  dimensions: [7, 4.6, 7],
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
    default: 3,
    min: 1,
    max: 3,
    step: 1,
    affects: 'geometry',
    label: { zh: '层数', en: 'Tiers' },
    describe: { zh: '石堆的层数，常见一层或三层。', en: 'Number of stacked stone tiers, commonly one or three.' },
  },
  center: {
    type: 'choice',
    default: 'branches',
    options: ['branches', 'pole'],
    optionLabels: {
      branches: { zh: '树枝束', en: 'Branch bundle' },
      pole: { zh: '木杆', en: 'Pole' },
    },
    affects: 'geometry',
    label: { zh: '顶部', en: 'Crown' },
    describe: {
      zh: '顶部插一束柳枝等树枝，或立一根木杆。',
      en: 'A bundle of willow or other branches, or a single wooden pole, set in the top.',
    },
  },
  khadags: {
    type: 'range',
    default: 8,
    min: 0,
    max: 16,
    step: 1,
    affects: 'geometry',
    label: { zh: '哈达数', en: 'Khadags' },
    describe: { zh: '系在树枝或木杆上的哈达条数。', en: 'Number of khadag scarves tied to the branches or pole.' },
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
  season: seasonParam({ zh: '冬季石堆上有积雪。', en: 'Winter adds snow on the stone tiers.' }),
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
    label: { zh: '哈达颜色', en: 'Khadag' },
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
} satisfies Record<string, Partial<OvooParams>>;

const FLAG_COLORS = ['flag_blue', 'flag_white', 'flag_red', 'flag_green', 'flag_yellow'] as const;

export function createAsset(input: Partial<OvooParams> = {}) {
  const p = resolveParams(params, input);
  const rng = createRandom(1000 + p.seed);
  const b = new AssetBuilder(meta.id)
    .zone('stone', p.stoneColor)
    .zone('khadag', p.khadagColor)
    .zone('wood', p.woodColor)
    .zone('snow', '#f5f7fa')
    .zone('rope', '#cfc6b4')
    .zone('flag_blue', '#2f6fd0')
    .zone('flag_white', '#f4f2ea')
    .zone('flag_red', '#c8352e')
    .zone('flag_green', '#3f9a4a')
    .zone('flag_yellow', '#e2b72e');

  const tiers = Math.round(p.tiers);
  const R0 = 2.0;
  const h = tiers === 1 ? 1.1 : 0.75;
  const radius = (i: number) => R0 * (1 - 0.3 * i);

  // Stone tiers: jittered frustums; the top tier closes into a mound
  let y = 0;
  for (let i = 0; i < tiers; i++) {
    const r = radius(i);
    const last = i === tiers - 1;
    const profile: Point2[] = last
      ? [[r, y], [r * 0.85, y + h * 0.6], [r * 0.45, y + h], [0.001, y + h + 0.15]]
      : [[r, y], [r * 0.82, y + h], [radius(i + 1) - 0.05, y + h]];
    const g = jitter(lathe(profile, 12), [0.09, 0.06, 0.09], p.seed * 7 + i);
    const pos = g.getAttribute('position');
    for (let v = 0; v < pos.count; v++) if (pos.getY(v) < 0) pos.setY(v, 0);
    b.add(`tier_${i}`, g, 'stone', { shade: 1 - i * 0.04 });

    // Loose stones on the ledge / base
    const count = last ? 6 : 10;
    for (let k = 0; k < count; k++) {
      const a = rng.range(0, Math.PI * 2);
      const rr = last ? rng.range(0.3, r * 0.7) : rng.range(r * 0.82, r * 1.02);
      const size = rng.range(0.12, 0.24);
      const stone = rock(size, p.seed * 100 + i * 20 + k);
      stone.computeBoundingBox();
      const onGround = i === 0 && rr > r * 0.95;
      const sy = last ? y + h * (1 - rr / r) * 0.9 : onGround ? -stone.boundingBox!.min.y : y + h;
      stone.translate(rr * Math.sin(a), sy, rr * Math.cos(a));
      b.add(`stone_${i}_${k}`, stone, 'stone', { shade: rng.range(0.78, 1.08) });
    }
    if (p.season === 'winter') {
      const snow = last
        ? lathe([[r * 0.8, y + h * 0.62], [r * 0.45, y + h + 0.04], [0.001, y + h + 0.2]], 12)
        : ring(radius(i + 1) - 0.05, r * 0.84, y + h - 0.02, y + h + 0.05, 12);
      b.add(`snow_${i}`, jitter(snow, [0.04, 0.02, 0.04], 300 + i), 'snow');
    }
    y += h;
  }
  const topY = y + 0.1;

  // Crown: branch bundle or pole
  const tips: Vector3Tuple[] = [];
  if (p.center === 'branches') {
    const n = 11;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rng.range(-0.2, 0.2);
      const lean = rng.range(0.1, 0.35);
      const len = rng.range(1.8, 2.6);
      const tip: Vector3Tuple = [Math.sin(a) * lean * len, topY + len, Math.cos(a) * lean * len];
      b.add(`branch_${k}`, rod([Math.sin(a) * 0.05, topY - 0.3, Math.cos(a) * 0.05], tip, 0.035, 4, 0.012), 'wood');
      tips.push(tip);
    }
  } else {
    const tip: Vector3Tuple = [0, topY + 2.6, 0];
    b.add('pole', rod([0, topY - 0.3, 0], tip, 0.06, 6, 0.045), 'wood');
    b.add('pole_tip', rod(tip, [0, tip[1] + 0.3, 0], 0.07, 4, 0.002), 'wood', { shade: 0.7 });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      tips.push([0.1 * Math.sin(a), topY + 1.6 + (k % 3) * 0.3, 0.1 * Math.cos(a)]);
    }
  }

  // Khadags hang from points along the branches / pole
  const nk = Math.round(p.khadags);
  for (let k = 0; k < nk; k++) {
    const tip = tips[k % tips.length]!;
    const t = 0.55 + 0.35 * ((k * 0.37) % 1);
    const at: Vector3Tuple = [tip[0] * t, topY + (tip[1] - topY) * t, tip[2] * t];
    const len = rng.range(0.45, 0.8);
    const strip = box([0.09, len, 0.006], [0, -len / 2, 0]);
    strip.rotateZ(rng.range(-0.25, 0.25));
    strip.rotateY(Math.atan2(at[0], at[2]));
    strip.translate(...at);
    b.add(`khadag_${k}`, strip, 'khadag');
  }

  // Prayer flag lines from the crown to stakes in the ground
  if (p.flags) {
    const lines = 6;
    const from: Vector3Tuple = [0, topY + 1.5, 0];
    const reach = R0 + 1.4;
    for (let l = 0; l < lines; l++) {
      const a = (l / lines) * Math.PI * 2 + Math.PI / lines;
      const stake: Vector3Tuple = [reach * Math.sin(a), 0.45, reach * Math.cos(a)];
      b.add(`flag_stake_${l}`, rod([stake[0], 0, stake[2]], stake, 0.03, 4), 'wood');
      b.add(`flag_line_${l}`, rod(from, stake, 0.008, 3), 'rope');
      const nf = 6;
      for (let f = 1; f <= nf; f++) {
        const t = f / (nf + 1);
        const px = from[0] + (stake[0] - from[0]) * t;
        const py = from[1] + (stake[1] - from[1]) * t;
        const pz = from[2] + (stake[2] - from[2]) * t;
        const flag = box([0.16, 0.2, 0.004], [0, -0.1, 0]);
        flag.rotateY(a + Math.PI / 2);
        flag.translate(px, py, pz);
        b.add(`flag_${l}_${f}`, flag, FLAG_COLORS[(l + f) % FLAG_COLORS.length]!);
      }
    }
  }

  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
