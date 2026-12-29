/**
 * Hezhen fish storehouse (塔克吐, "鱼楼子"): a small oblong store on four or six
 * posts with a thatched roof and its door in the gable, plus a fish-drying rack.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center of the whole group (store,
 * ladder and rack); the door faces +Z.
 */
import { PlaneGeometry, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  hash3,
  jitter,
  lerp,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hezhen-storehouse',
  version: '0.1.1',
  category: 'architecture',
  ethnicGroups: ['hezhen'],
  name: { zh: '鱼楼子（塔克吐）', en: 'Hezhen fish storehouse' },
  summary: {
    zh: '赫哲族住宅旁的高脚仓房，音译「塔克吐」，俗称「鱼楼子」。四根或六根木柱把长方形小屋架离地面一米多，通风防潮、防鼠防水；墙用原木或柳条篱笆，顶上苫草，门开在山墙上，没有窗。里面存放鱼条子、鱼干、兽肉、粮食和渔猎工具，夏天嫌屋里闷热时也有人上去睡觉。旁边是晾晒鱼条的木杆架子。',
    en: 'The raised store beside a Hezhen house. Four or six posts lift a small oblong hut more than a meter off the ground, away from damp, rats and floods. Its walls are logs or willow wattle, the roof is thatched, the door is in the gable and there are no windows. Dried fish, meat, grain and tackle are kept inside, and on hot summer nights people sleep there. Next to it stands a pole rack where strips of fish are dried.',
  },
  tags: ['storehouse', 'fish', 'raised', 'thatch', 'building'],
  dimensions: [4.864, 4.121, 4.344],
  triangleBudget: 5000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  posts: {
    type: 'choice',
    default: 'six',
    options: ['four', 'six'],
    optionLabels: { four: { zh: '四根', en: 'Four' }, six: { zh: '六根', en: 'Six' } },
    affects: 'geometry',
    label: { zh: '柱脚', en: 'Posts' },
    describe: { zh: '架起仓房的木柱，四根或六根；六根的仓身更长。', en: 'Posts under the store, four or six; the six-post one is longer.' },
  },
  height: {
    type: 'range',
    default: 1.2,
    min: 0.7,
    max: 1.6,
    step: 0.1,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '离地高度', en: 'Floor height' },
    describe: { zh: '仓底离地的高度，一般一米多。', en: 'Height of the floor, usually a little over a meter.' },
  },
  walls: {
    type: 'choice',
    default: 'logs',
    options: ['logs', 'wattle'],
    optionLabels: { logs: { zh: '原木', en: 'Logs' }, wattle: { zh: '柳条篱笆', en: 'Willow wattle' } },
    affects: 'geometry',
    label: { zh: '墙', en: 'Walls' },
    describe: { zh: '原木垒墙，或用柳条编成的篱笆墙。', en: 'Stacked logs, or woven willow wattle.' },
  },
  ladder: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '木梯', en: 'Ladder' },
    describe: { zh: '搭在门前的木梯。', en: 'Wooden ladder at the door.' },
  },
  rack: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '晾鱼架', en: 'Drying rack' },
    describe: { zh: '仓房旁用木杆搭的架子。', en: 'The pole rack beside the store.' },
  },
  fish: {
    type: 'range',
    default: 8,
    min: 0,
    max: 10,
    step: 1,
    affects: 'geometry',
    label: { zh: '每杆鱼坯', en: 'Fish per pole' },
    describe: { zh: '每根横杆上搭着的剖开的鱼坯数量；0 为空架。', en: 'Split fish hung on each pole of the rack; 0 leaves it empty.' },
  },
  logColor: {
    type: 'color',
    default: '#8f7150',
    label: { zh: '木料', en: 'Timber' },
    describe: { zh: '柱、梁、原木墙和架子。', en: 'Posts, beams, log walls and rack.' },
  },
  wattleColor: {
    type: 'color',
    default: '#a98d5c',
    label: { zh: '柳条', en: 'Willow' },
    describe: { zh: '篱笆墙的颜色。', en: 'Color of the wattle walls.' },
  },
  thatchColor: {
    type: 'color',
    default: '#b59f6a',
    label: { zh: '苫草', en: 'Thatch' },
    describe: { zh: '屋顶茅草；新草偏黄，旧草发灰。', en: 'Roof thatch: yellowish when new, gray when old.' },
  },
  fishColor: {
    type: 'color',
    default: '#c9744c',
    label: { zh: '鱼坯', en: 'Fish' },
    describe: { zh: '晾晒中的鱼肉，大马哈鱼偏橙红。', en: 'Drying fish flesh; salmon is orange-red.' },
  },
});

export type HezhenStorehouseParams = ParamValues<typeof params>;

export const presets = {
  logs: {},
  wattle: { walls: 'wattle', posts: 'four' },
  storeOnly: { rack: false },
  weathered: { logColor: '#7f776b', thatchColor: '#958b75', fish: 0 },
} satisfies Record<string, Partial<HezhenStorehouseParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  logs: { zh: '原木墙', en: 'Log walls' },
  wattle: { zh: '柳条墙', en: 'Wattle walls' },
  storeOnly: { zh: '只有仓房', en: 'Store only' },
  weathered: { zh: '陈旧', en: 'Weathered' },
};

export function createAsset(input: Partial<HezhenStorehouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('logs', p.logColor)
    .zone('wattle', p.wattleColor)
    .zone('thatch', p.thatchColor)
    .zone('fish', p.fishColor)
    .zone('fish_skin', '#6f7478')
    .zone('shadow', '#2c231b');

  const six = p.posts === 'six';
  const W = 2.1;
  const D = six ? 3 : 2.3;
  const hw = W / 2;
  const hd = D / 2;
  const H = p.height;
  const wallH = 1.35;
  const rise = 0.85;
  const base = H + 0.16;
  const top = base + wallH;

  const rows = six ? [-1, 0, 1] : [-1, 1];
  for (const i of rows) {
    const z = i * (hd - 0.15);
    for (const s of [-1, 1]) {
      b.add(`post_${s < 0 ? 'left' : 'right'}_${i + 2}`, rod([s * (hw - 0.15), 0, z], [s * (hw - 0.15), H - 0.02, z], 0.12, 7, 0.1), 'logs', { shade: 0.9 });
    }
    b.add(`floor_beam_${i + 2}`, rod([-hw - 0.22, H, z], [hw + 0.22, H, z], 0.085, 6), 'logs', { shade: 0.85 });
  }
  const nf = 9;
  b.add(
    'floor',
    combine(Array.from({ length: nf }, (_, i) => rod([lerp(-hw, hw, (i + 0.5) / nf), base - 0.03, -hd - 0.12], [lerp(-hw, hw, (i + 0.5) / nf), base - 0.03, hd + 0.3], W / nf / 2, 5))),
    'logs',
  );

  const doorW = 0.36; // half width
  const doorTop = base + 1.1;
  if (p.walls === 'logs') {
    const n = 8;
    const r = wallH / n / 2;
    const side: BufferGeometry[] = [];
    const ends: BufferGeometry[] = [];
    for (let i = 0; i < n; i++) {
      const y = base + r * (2 * i + 1);
      for (const s of [-1, 1]) side.push(rod([s * hw, y, -hd - 0.14], [s * hw, y, hd + 0.14], r * 1.04, 5));
      ends.push(rod([-hw - 0.14, y, -hd], [hw + 0.14, y, -hd], r * 1.04, 5));
      if (y < doorTop) for (const s of [-1, 1]) ends.push(rod([s * doorW, y, hd], [s * (hw + 0.14), y, hd], r * 1.04, 5));
      else ends.push(rod([-hw - 0.14, y, hd], [hw + 0.14, y, hd], r * 1.04, 5));
    }
    b.add('side_walls', combine(side), 'logs');
    b.add('end_walls', combine(ends), 'logs', { shade: 0.94 });
  } else {
    // Wattle: stakes with horizontal bands of willow passing in front and behind.
    const n = 8;
    const bh = wallH / n;
    const bands: [BufferGeometry[], BufferGeometry[]] = [[], []];
    const stakes: BufferGeometry[] = [];
    const run = (a: Vector3Tuple, c: Vector3Tuple, normal: Vector3Tuple, yMax = top) => {
      const len = Math.hypot(c[0] - a[0], c[2] - a[2]);
      const seg = Math.max(1, Math.round(len / 0.52));
      for (let i = 0; i <= seg; i++) {
        const k = i / seg;
        const [x, z] = [lerp(a[0], c[0], k), lerp(a[2], c[2], k)];
        stakes.push(rod([x, base - 0.02, z], [x, yMax, z], 0.024, 4));
      }
      for (let j = 0; j < n; j++) {
        const y = base + bh * (j + 0.5);
        if (y > yMax) break;
        for (let i = 0; i < seg; i++) {
          const o = ((i + j) % 2 ? 1 : -1) * 0.02;
          const [k0, k1] = [i / seg, (i + 1) / seg];
          const m: Vector3Tuple = [lerp(a[0], c[0], (k0 + k1) / 2) + normal[0] * o, y, lerp(a[2], c[2], (k0 + k1) / 2) + normal[2] * o];
          bands[(i + j) % 2]!.push(box(normal[0] ? [0.035, bh * 0.94, len / seg] : [len / seg, bh * 0.94, 0.035], m));
        }
      }
    };
    for (const s of [-1, 1]) run([s * hw, 0, -hd], [s * hw, 0, hd], [1, 0, 0]);
    run([-hw, 0, -hd], [hw, 0, -hd], [0, 0, 1]);
    for (const s of [-1, 1]) run([s * doorW, 0, hd], [s * hw, 0, hd], [0, 0, 1]);
    b.add('wattle_out', combine(bands[1]), 'wattle');
    b.add('wattle_in', combine(bands[0]), 'wattle', { shade: 0.84 });
    b.add('wattle_stakes', combine(stakes), 'logs');
    b.add('door_lintel_wall', box([2 * doorW, top - doorTop, 0.05], [0, (top + doorTop) / 2, hd]), 'wattle', { shade: 0.9 });
  }
  b.add('door_frame', combine([-1, 1].map((s) => rod([s * doorW, base, hd + 0.06], [s * doorW, doorTop, hd + 0.06], 0.045, 5)).concat(rod([-doorW - 0.08, doorTop, hd + 0.06], [doorW + 0.08, doorTop, hd + 0.06], 0.045, 5))), 'logs', { shade: 0.8 });
  b.add('interior', box([2 * doorW, doorTop - base, 0.03], [0, (base + doorTop) / 2, hd - 0.05]), 'shadow');
  // Door of boards, standing ajar on the left jamb.
  {
    const g = combine([0, 1, 2].map((i) => box([0.21, doorTop - base - 0.05, 0.035], [0.11 + i * 0.22, (base + doorTop) / 2, 0])));
    g.rotateY(-1.9);
    g.translate(-doorW, 0, hd + 0.11);
    b.add('door', g, 'logs', { shade: 1.08 });
  }

  // Gables of upright poles, purlins and the thatch.
  for (const [n, z] of [['back', -hd], ['front', hd]] as const) {
    const k = 8;
    b.add(
      `gable_${n}`,
      combine(Array.from({ length: k }, (_, i) => {
        const x = lerp(-hw, hw, (i + 0.5) / k);
        return rod([x, top - 0.04, z], [x, top + rise * (1 - Math.abs(x) / hw) + 0.02, z], W / k / 2, 5);
      })),
      'logs',
      { shade: 0.86 },
    );
  }
  b.add('ridge_pole', rod([0, top + rise, -hd - 0.35], [0, top + rise, hd + 0.35], 0.06, 6), 'logs', { shade: 0.8 });
  b.add('purlins', combine([-1, 1].flatMap((s) => [0.95, 0.48].map((k) => rod([s * hw * k, top + rise * (1 - k) + 0.02, -hd - 0.33], [s * hw * k, top + rise * (1 - k) + 0.02, hd + 0.33], 0.045, 5)))), 'logs', { shade: 0.8 });
  const over = 0.34;
  const eaveY = top - (rise / hw) * over;
  const th = 0.2;
  for (const s of [-1, 1]) {
    // Two stepped courses of thatch per side.
    const at = (k: number, lift: number): [number, number] => [s * (hw + over) * k, lerp(top + rise, eaveY, k) + 0.06 + lift];
    const course = (k0: number, k1: number, l0: number, l1: number, zOut: number) => {
      const pts = [at(k0, 0), at(k1, 0), at(k1, l1), at(k0, l0)];
      const g = extrudeFront(s > 0 ? pts : [...pts].reverse(), D + 2 * zOut);
      return jitter(g, [0.02, 0.015, 0.05], 11 + s);
    };
    b.add(`thatch_lower_${s < 0 ? 'left' : 'right'}`, course(0.45, 1, th * 0.8, th * 0.8, 0.38), 'thatch', { shade: 0.92 });
    b.add(`thatch_upper_${s < 0 ? 'left' : 'right'}`, course(0, 0.58, th, th * 1.5, 0.42), 'thatch', { shade: 1 });
  }
  b.add('ridge_thatch', extrudeFront([[-0.26, top + rise + 0.06], [0.26, top + rise + 0.06], [0.16, top + rise + 0.32], [-0.16, top + rise + 0.32]], D + 0.9), 'thatch', { shade: 0.84 });
  const ties: BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const z = lerp(-hd - 0.2, hd + 0.2, i / 4);
    for (const s of [-1, 1]) {
      const y = (x: number) => lerp(top + rise, eaveY, x / (hw + over)) + 0.06 + th * 1.5 + 0.04;
      ties.push(rod([-s * 0.1, y(0) + 0.14, z + s * 0.03], [s * 0.72, y(0.72), z + s * 0.03], 0.028, 4));
    }
  }
  b.add('ridge_poles', combine(ties), 'logs', { shade: 0.75 });

  if (p.ladder) {
    const foot = hd + 0.3 + H * 0.45;
    const parts: BufferGeometry[] = [];
    for (const s of [-1, 1]) parts.push(rod([s * 0.24, 0.015, foot + 0.02], [s * 0.2, base + 0.14, hd + 0.3], 0.035, 5));
    const n = Math.max(3, Math.round(base / 0.3));
    for (let i = 1; i <= n; i++) {
      const k = i / (n + 0.6);
      parts.push(rod([-0.28, (base + 0.14) * k, lerp(foot, hd + 0.3, k)], [0.28, (base + 0.14) * k, lerp(foot, hd + 0.3, k)], 0.026, 5));
    }
    b.add('ladder', combine(parts), 'logs', { shade: 1.05 });
  }

  if (p.rack) {
    // Crossed end poles carrying three long drying poles.
    const cx = hw + 1.75;
    const rl = 1.5;
    const poles: BufferGeometry[] = [];
    for (const z of [-rl + 0.15, rl - 0.15]) {
      for (const s of [-1, 1]) poles.push(rod([cx - s * 0.62, 0.0135, z + s * 0.03], [cx + s * 0.12, 2.05, z + s * 0.03], 0.04, 5));
      poles.push(rod([cx - 0.5, 1.15, z + 0.08], [cx + 0.5, 1.15, z + 0.08], 0.03, 5));
    }
    const bars: [number, number][] = [[cx, 1.78], [cx - 0.42, 1.2], [cx + 0.42, 1.2]];
    for (const [x, y] of bars) poles.push(rod([x, y, -rl - 0.1], [x, y, rl + 0.1], 0.03, 5));
    b.add('drying_rack', combine(poles), 'logs');
    if (p.fish > 0) {
      const flesh: BufferGeometry[] = [];
      const skin: BufferGeometry[] = [];
      bars.forEach(([x, y], bi) => {
        for (let i = 0; i < p.fish; i++) {
          const z = lerp(-rl + 0.32, rl - 0.32, p.fish === 1 ? 0.5 : i / (p.fish - 1));
          const len = 0.46 + hash3(i, bi, 0, 5) * 0.12;
          // Split fish joined at the tail, one half on each side of the pole.
          flesh.push(box([0.11, 0.018, 0.05], [x, y + 0.03, z]));
          for (const s of [-1, 1]) {
            const f = extrudeFront([[-0.03, 0.035], [-0.06, -len], [0.06, -len], [0.03, 0.035]], 0.014);
            f.rotateY(Math.PI / 2);
            f.translate(x + s * 0.048, y, z);
            flesh.push(f);
            // Skin: a single face toward the pole.
            const k = new PlaneGeometry(0.085, len);
            k.rotateY((-s * Math.PI) / 2);
            k.translate(x + s * 0.0395, y - len / 2 + 0.01, z);
            skin.push(k);
          }
        }
      });
      b.add('drying_fish', combine(flesh), 'fish');
      b.add('fish_skins', combine(skin), 'fish_skin');
    }
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
