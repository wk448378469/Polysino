/**
 * Oren (奥伦), the Oroqen raised storehouse: a small store on four posts —
 * traditionally four living trees cut off at a fork — two to four meters off
 * the ground, out of reach of bears and other animals, climbed by a notched
 * log ladder that is laid down when not in use. Cultural notes: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The log store's door faces +Z; the
 * bark arch opens at its +X end.
 */
import { CylinderGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  defineParams,
  lathe,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'oren',
  version: '0.1.1',
  category: 'architecture',
  ethnicGroups: ['oroqen'],
  name: { zh: '奥伦', en: 'Raised storehouse' },
  summary: {
    zh: '鄂伦春族的高脚仓库：把四棵活树在离地三米左右截断当立柱，架梁铺杆，上面盖小木仓或桦皮拱棚，存放肉干、衣物和马具。树皮剥光，野兽爬不上去；独木梯平时放倒。不上锁，断粮的猎人可以取用，日后归还。',
    en: 'The Oroqen raised storehouse: four living trees cut off about 3 m up serve as posts, carrying beams, a pole floor and a small log store or a birch-bark arch, holding dried meat, clothing and tack. The posts are peeled smooth so animals cannot climb them, and the notched log ladder is laid down when not in use. It is never locked: a hunter out of food may take what he needs and repay it later.',
  },
  tags: ['architecture', 'storehouse', 'stilts', 'cache', 'hunting', 'forest'],
  dimensions: [4.143, 4.664, 2.95],
  etiquette: {
    zh: '奥伦不上锁，断粮的猎人可以取用、日后归还；不要把它做成可以洗劫的宝箱或可破坏的物体。',
    en: 'An oren is never locked: a hunter out of food may take what he needs and repay it later. Do not make it a chest to loot or a breakable object.',
  },
  triangleBudget: 5000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  height: {
    type: 'range',
    default: 3,
    min: 2,
    max: 4,
    step: 0.1,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '离地高度', en: 'Height' },
    describe: { zh: '仓底离地 2–4 米，常见 3 米左右。', en: 'The floor is 2–4 m off the ground, usually about 3 m.' },
  },
  store: {
    type: 'choice',
    default: 'cabin',
    options: ['cabin', 'arch'],
    optionLabels: {
      cabin: { zh: '小木仓', en: 'Log store' },
      arch: { zh: '桦皮拱棚', en: 'Birch-bark arch' },
    },
    affects: 'geometry',
    label: { zh: '仓体', en: 'Store' },
    describe: {
      zh: '一种是用原木垒成的小木仓，顶上盖桦皮或松树皮；另一种更轻便，用树枝弯成半圆拱架，外面覆桦树皮。',
      en: 'Either a small store of stacked logs roofed with birch or pine bark, or a lighter one of branches bent into half hoops and covered with birch bark.',
    },
  },
  posts: {
    type: 'choice',
    default: 'trees',
    options: ['trees', 'stakes'],
    optionLabels: {
      trees: { zh: '截断的活树', en: 'Cut living trees' },
      stakes: { zh: '埋设的木柱', en: 'Set posts' },
    },
    affects: 'geometry',
    label: { zh: '立柱', en: 'Posts' },
    describe: {
      zh: '传统上选四棵正好呈四角分布的树，在树杈处截断，带着根当柱子；近营地的也有另立木柱的。柱子都剥光树皮，让野兽爬不上去。',
      en: 'Traditionally four trees standing in a rough rectangle are cut off at a fork and used, roots and all; near camp, posts were sometimes set instead. Either way they are peeled smooth so animals cannot climb them.',
    },
  },
  ladder: {
    type: 'choice',
    default: 'down',
    options: ['down', 'up'],
    optionLabels: {
      down: { zh: '放倒在地', en: 'Laid down' },
      up: { zh: '靠在门前', en: 'Against the door' },
    },
    affects: 'geometry',
    label: { zh: '独木梯', en: 'Ladder' },
    describe: {
      zh: '一根原木砍出踏脚凹口。平时取下放倒，免得野兽顺梯爬上去；靠在门前是正在取东西的样子。',
      en: 'A log with notches cut for steps. It is taken down and laid on the ground when not in use, so animals cannot climb it; leaning at the door means someone is fetching things.',
    },
  },
  postColor: {
    type: 'color',
    default: '#c9b28c',
    label: { zh: '剥皮立柱', en: 'Peeled posts' },
    describe: { zh: '剥光树皮的立柱颜色。', en: 'Color of the peeled posts.' },
  },
  logColor: {
    type: 'color',
    default: '#8d6e4a',
    label: { zh: '原木', en: 'Logs' },
    describe: { zh: '梁、铺杆、仓壁和梯子的颜色。', en: 'Color of the beams, floor poles, walls and ladder.' },
  },
  barkColor: {
    type: 'color',
    default: '#b89b6c',
    label: { zh: '树皮顶', en: 'Bark roof' },
    describe: { zh: '桦树皮或松树皮顶盖的颜色。', en: 'Color of the birch or pine bark roof.' },
  },
});

export type OrenParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  arch: { store: 'arch' },
  inUse: { ladder: 'up' },
} satisfies Record<string, Partial<OrenParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  arch: { zh: '桦皮拱棚', en: 'Bark arch' },
  inUse: { zh: '取用时', en: 'In use' },
};

const AX = 0.95; // post half-spacing along X
const AZ = 0.7; // post half-spacing along Z

export function createAsset(input: Partial<OrenParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('posts', p.postColor)
    .zone('logs', p.logColor)
    .zone('bark', p.barkColor)
    .zone('shadow', '#2b2118');

  const H = p.height;
  const trees = p.posts === 'trees';

  // Posts, with root flare and a fork stub when they are cut living trees.
  let k = 0;
  for (const sx of [-1, 1] as const) {
    for (const sz of [-1, 1] as const) {
      k++;
      const x = sx * AX;
      const z = sz * AZ;
      if (trees) {
        const g = lathe([[0.22, 0], [0.16, 0.12], [0.13, 0.5], [0.115, H - 0.1], [0.12, H], [0, H + 0.01]], 7);
        g.translate(x, 0, z);
        b.add(`post_${k}`, g, 'posts');
        b.add(`post_${k}_fork`, rod([x, H - 0.25, z], [x + sx * 0.18, H + 0.05, z + sz * 0.05], 0.06, 5, 0.045), 'posts', { shade: 0.9 });
      } else {
        b.add(`post_${k}`, rod([x, 0, z], [x, H, z], 0.1, 6), 'posts');
      }
    }
  }

  // Two beams along X, then floor poles laid side by side across them.
  for (const sz of [-1, 1] as const) {
    b.add(`beam_${sz < 0 ? 'back' : 'front'}`, rod([-AX - 0.25, H + 0.08, sz * AZ], [AX + 0.25, H + 0.08, sz * AZ], 0.085, 6), 'logs');
  }
  const floorY = H + 0.08 + 0.085 + 0.03; // the poles bear on the beams
  const nFloor = 17;
  for (let i = 0; i < nFloor; i++) {
    const x = -AX - 0.15 + ((2 * AX + 0.3) * i) / (nFloor - 1);
    b.add(`floor_pole_${i + 1}`, rod([x, floorY, -AZ - 0.2], [x, floorY, AZ + 0.2], 0.055, 5), 'logs', { shade: 0.9 + 0.12 * (i % 2) });
  }
  const base = floorY + 0.04;

  let doorTop = base + 0.6;
  let doorAt: [number, number] = [0, AZ]; // door position on the floor plan (x, z)
  if (p.store === 'cabin') {
    // Logs stacked crosswise, notched at the corners; a small door on the front.
    const W = 2 * AX + 0.1;
    const Dp = 2 * AZ;
    const courses = 7;
    const r = 0.07;
    const step = 2 * r * 0.92;
    const doorCourses = 4;
    for (let c = 0; c < courses; c++) {
      const y = base + r + c * step;
      for (const sz of [-1, 1] as const) {
        const front = sz > 0;
        const z = (sz * Dp) / 2;
        if (front && c < doorCourses) {
          // leave the door gap in the lower courses of the front wall
          b.add(`wall_front_${c + 1}_l`, rod([-W / 2 - 0.12, y, z], [-0.28, y, z], r, 6), 'logs');
          b.add(`wall_front_${c + 1}_r`, rod([0.28, y, z], [W / 2 + 0.12, y, z], r, 6), 'logs');
        } else {
          b.add(`wall_${front ? 'front' : 'back'}_${c + 1}`, rod([-W / 2 - 0.12, y, z], [W / 2 + 0.12, y, z], r, 6), 'logs');
        }
      }
      // side walls sit half a log higher, notched over the front and back logs
      for (const sx of [-1, 1] as const) {
        const x = (sx * W) / 2;
        const ys = y + step / 2;
        b.add(`wall_${sx < 0 ? 'left' : 'right'}_${c + 1}`, rod([x, ys, -Dp / 2 - 0.12], [x, ys, Dp / 2 + 0.12], r, 6), 'logs', { shade: 0.92 });
      }
    }
    const wallTop = base + courses * step + r;
    doorTop = base + doorCourses * step - r * 0.2;
    b.add('door_opening', box([0.5, doorTop - base, 0.08], [0, (base + doorTop) / 2, Dp / 2 - 0.02]), 'shadow');
    // A top log on the front and back brings the walls up to the roof.
    for (const sz of [-1, 1] as const) b.add(`wall_${sz > 0 ? 'front' : 'back'}_${courses + 1}`, rod([-W / 2 - 0.12, wallTop, (sz * Dp) / 2], [W / 2 + 0.12, wallTop, (sz * Dp) / 2], r, 6), 'logs');
    // Gable roof of bark sheets over two ridge-sloped planes, resting on the wall logs.
    const foot = wallTop - 0.1;
    const rise = 0.45;
    const half = Dp / 2 + 0.3;
    const slope = Math.hypot(half, rise);
    const ang = Math.atan2(rise, half);
    for (const sz of [-1, 1] as const) {
      const g = box([W + 0.5, 0.05, slope], [0, 0, 0]);
      g.rotateX(sz * ang);
      g.translate(0, foot + rise / 2 + 0.03, (sz * half) / 2);
      b.add(`roof_${sz < 0 ? 'back' : 'front'}`, g, 'bark', { shade: sz < 0 ? 0.9 : 1 });
    }
    b.add('ridge_pole', rod([-W / 2 - 0.3, foot + rise + 0.06, 0], [W / 2 + 0.3, foot + rise + 0.06, 0], 0.05, 5), 'logs', { shade: 0.85 });
    for (const sx of [-1, 1] as const) {
      // gable ends: short logs stepping up under the roof
      for (let c = 0; c < 3; c++) {
        const y = wallTop + 0.045 + c * 0.1;
        const zr = half * (1 - (y - foot + 0.04) / rise);
        if (zr > 0.05) b.add(`gable_${sx < 0 ? 'left' : 'right'}_${c + 1}`, rod([sx * W / 2, y, -zr], [sx * W / 2, y, zr], 0.06, 5), 'logs', { shade: 0.92 });
      }
    }
  } else {
    // Bent-branch hoops along X covered with birch bark; closed ends, door in the +X end.
    const R = AZ + 0.12;
    const len = 2 * AX + 0.2;
    const half = (h: number, r: number, open: boolean, x: number) => {
      // Upper half of a cylinder whose axis runs along X.
      const g = new CylinderGeometry(r, r, h, 9, 1, open, Math.PI, Math.PI);
      g.rotateZ(-Math.PI / 2);
      g.translate(x, base, 0);
      return g;
    };
    b.add('bark_arch', half(len, R, true, 0), 'bark');
    for (const [name, x] of [['end_back', -len / 2], ['end_front', len / 2]] as const) {
      b.add(name, half(0.03, R - 0.01, false, x), 'bark', { shade: 0.85 });
    }
    for (let i = 0; i < 4; i++) {
      const x = -len / 2 + 0.15 + ((len - 0.3) * i) / 3;
      b.add(`hoop_${i + 1}`, half(0.05, R + 0.025, true, x), 'logs', { shade: 0.8 });
    }
    doorTop = base + 0.55;
    doorAt = [len / 2 + 0.01, 0];
    b.add('door_opening', box([0.05, 0.5, 0.5], [len / 2 + 0.01, base + 0.26, 0]), 'shadow');
  }

  // Notched log ladder.
  const ladderLen = doorTop - 0.2 + 0.6;
  let a: Vector3Tuple;
  let c: Vector3Tuple;
  if (p.ladder === 'up') {
    // lean against the floor in front of the door
    const [dx, dz] = doorAt;
    const out: [number, number] = dz ? [0, 1] : [1, 0];
    a = [dx + out[0] * 1.0, 0, dz + out[1] * 1.0];
    c = [dx + out[0] * 0.25, floorY + 0.15, dz + out[1] * 0.25];
  } else {
    a = [-ladderLen / 2, 0.08, AZ + 1.0];
    c = [ladderLen / 2, 0.08, AZ + 1.15];
  }
  b.add('ladder', rod(a, c, 0.09, 6), 'logs', { shade: 0.95 });
  const steps = Math.floor(ladderLen / 0.4);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const at: Vector3Tuple = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t];
    const up = p.ladder === 'up';
    const across = Math.abs(c[0] - a[0]) > Math.abs(c[2] - a[2]); // ladder runs along X
    const off: Vector3Tuple = up ? (across ? [0.07, 0, 0] : [0, 0, 0.07]) : [0, 0.07, 0];
    b.add(`ladder_notch_${i}`, box(across ? [0.06, 0.05, 0.12] : [0.12, 0.05, 0.06], [at[0] + off[0], at[1] + off[1], at[2] + off[2]]), 'shadow', { shade: 1.4 });
  }

  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
