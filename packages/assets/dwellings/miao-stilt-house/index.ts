/**
 * Miao stilt house (苗族吊脚楼): a three-storey timber house whose front stands
 * on posts while its back rests on a stone terrace cut into the slope. The
 * two-storey form of Rongshui in Guangxi has a boarded veranda instead.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the valley side with the balcony
 * faces +Z.
 */
import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  hash3,
  lathe,
  lerp,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'miao-stilt-house',
  version: '0.2.0',
  category: 'dwellings',
  ethnicGroups: ['miao'],
  name: { zh: '苗族吊脚楼', en: 'Miao stilt house' },
  summary: {
    zh: '黔东南雷公山一带苗寨的木楼。房子建在陡坡上：后半边坐在石砌屋基上，前半边由木柱撑起，前檐的柱子悬空不落地，所以叫吊脚楼。下层关牲畜、放杂物，中层住人，上层储粮；堂屋前的「美人靠」长椅是歇息、绣花和远眺的地方。',
    en: 'The timber house of the Miao villages around Mount Leigong in southeastern Guizhou. Built on steep slopes, its back half sits on a stone terrace and its front half on posts, while the outermost posts hang free of the ground. Animals and tools are kept below, the family lives in the middle and grain is stored on top; the bench with a curved back along the balcony is the place to rest, embroider and look out over the valley.',
  },
  tags: ['dwelling', 'house', 'wood', 'stilts', 'guizhou', 'guangxi', 'rongshui', 'ich'],
  dimensions: [12.396, 10.049, 8.985],
  triangleBudget: 5000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  style: {
    type: 'choice',
    default: 'leigong',
    options: ['leigong', 'rongshui'],
    optionLabels: {
      leigong: { zh: '黔东南，三层', en: 'Southeastern Guizhou, three storeys' },
      rongshui: { zh: '广西融水，两层', en: 'Rongshui in Guangxi, two storeys' },
    },
    affects: 'geometry',
    label: { zh: '地方样式', en: 'Regional form' },
    describe: {
      zh: '黔东南的三层，堂屋前有美人靠，檐角翘起；融水的两层，外廊用木板围栏，檐口平直，照广西民族博物馆的模型做。',
      en: 'The Guizhou house has three storeys, a leaning bench and lifted corners. The one from Rongshui, after a model in the Guangxi Museum of Nationalities, has two storeys, a boarded veranda and level eaves.',
    },
  },
  bays: {
    type: 'choice',
    default: 'three',
    options: ['three', 'four', 'five'],
    optionLabels: {
      three: { zh: '四榀三间', en: 'Three bays' },
      four: { zh: '五榀四间', en: 'Four bays' },
      five: { zh: '六榀五间', en: 'Five bays' },
    },
    affects: 'geometry',
    label: { zh: '开间', en: 'Bays' },
    describe: { zh: '榀是一排排架，每两榀之间为一间。', en: 'Each pair of timber frames encloses one bay.' },
  },
  site: {
    type: 'choice',
    default: 'slope',
    options: ['slope', 'level'],
    optionLabels: {
      slope: { zh: '坡地半边楼', en: 'On a slope' },
      level: { zh: '平地', en: 'On level ground' },
    },
    affects: 'geometry',
    label: { zh: '屋基', en: 'Footing' },
    describe: { zh: '坡地上后半边坐在石砌屋基上；平地上全部由柱子撑起。', en: 'On a slope the back half rests on a stone terrace; on level ground the whole house stands on posts.' },
  },
  enclosed: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '底层围栏', en: 'Pen below' },
    describe: { zh: '底层用木栏围起，关牲畜、放杂物。', en: 'The lowest storey fenced off for animals and tools.' },
  },
  roof: {
    type: 'choice',
    default: 'tile',
    options: ['tile', 'bark'],
    optionLabels: { tile: { zh: '青瓦', en: 'Grey tiles' }, bark: { zh: '杉木皮', en: 'Fir bark' } },
    affects: 'geometry',
    label: { zh: '屋面', en: 'Roofing' },
    describe: { zh: '青瓦或杉木皮盖顶。', en: 'Grey tiles or sheets of fir bark.' },
  },
  harvest: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '晾挂收成', en: 'Harvest' },
    describe: { zh: '秋冬时挂在栏杆和柱子间的苞谷、辣椒。', en: 'Strings of maize and chilies hung along the gallery in autumn.' },
  },
  woodColor: {
    type: 'color',
    default: '#7d4f2e',
    label: { zh: '木色', en: 'Wood' },
    describe: { zh: '杉木柱、板壁的颜色。', en: 'Fir posts and plank walls.' },
  },
  roofColor: {
    type: 'color',
    default: '#4c4f52',
    label: { zh: '屋面', en: 'Roof' },
    describe: { zh: '瓦或树皮的颜色。', en: 'Color of the tiles or bark.' },
  },
  stoneColor: {
    type: 'color',
    default: '#8b877c',
    label: { zh: '石基', en: 'Stone' },
    describe: { zh: '屋基和柱础的颜色。', en: 'Color of the terrace and footings.' },
  },
});

export type MiaoStiltHouseParams = ParamValues<typeof params>;

export const presets = {
  hillside: {},
  large: { bays: 'five', woodColor: '#6a4128' },
  bark: { roof: 'bark', roofColor: '#6b4f38', woodColor: '#8f6a45', harvest: false },
  level: { site: 'level', bays: 'four', enclosed: false },
  rongshui: { style: 'rongshui', site: 'level', enclosed: false, harvest: false, woodColor: '#9a6d42', roofColor: '#7d6a55' },
} satisfies Record<string, Partial<MiaoStiltHouseParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  hillside: { zh: '坡地三间', en: 'Hillside' },
  large: { zh: '五间大屋', en: 'Five bays' },
  bark: { zh: '杉皮顶', en: 'Bark roof' },
  level: { zh: '平地四间', en: 'Level ground' },
  rongshui: { zh: '融水两层', en: 'Rongshui' },
};

/** Thin slab over a grid of points: top face, underside and edges. */
function slab(rows: Vector3Tuple[][], th: number): BufferGeometry {
  const [n, m] = [rows.length, rows[0]!.length];
  const pos = [...rows.flat(2), ...rows.flat().flatMap(([x, y, z]) => [x, y - th, z])];
  const idx: number[] = [];
  const at = (i: number, j: number, low = 0) => low * n * m + i * m + j;
  const quad = (a: number, b: number, c: number, d: number) => idx.push(a, b, c, a, c, d);
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < m - 1; j++) {
      quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
      quad(at(i, j, 1), at(i, j + 1, 1), at(i + 1, j + 1, 1), at(i + 1, j, 1));
    }
    quad(at(i, 0), at(i, 0, 1), at(i + 1, 0, 1), at(i + 1, 0));
    quad(at(i, m - 1), at(i + 1, m - 1), at(i + 1, m - 1, 1), at(i, m - 1, 1));
  }
  for (let j = 0; j < m - 1; j++) quad(at(n - 1, j), at(n - 1, j, 1), at(n - 1, j + 1, 1), at(n - 1, j + 1));
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  return g;
}

/** A box without its hidden faces, for trim lying on a wall. `open` = axis pointing out. */
function trim(size: Vector3Tuple, center: Vector3Tuple, open: 0 | 2, sign = 1): BufferGeometry {
  const g = box(size, center);
  const index = g.getIndex()!;
  // BoxGeometry face order: +x, -x, +y, -y, +z, -z (6 indices each)
  const out = open === 0 ? (sign > 0 ? 0 : 1) : sign > 0 ? 4 : 5;
  const along = size[1] >= size[open === 0 ? 2 : 0] ? (open === 0 ? [4, 5] : [0, 1]) : [2, 3];
  const keep = [out, ...along].flatMap((f) => Array.from({ length: 6 }, (_, k) => index.getX(f * 6 + k)));
  g.setIndex(keep);
  return g;
}

/** Open-ended pole whose ends are buried in other parts. */
const pole = (a: Vector3Tuple, c: Vector3Tuple, r: number, sides: number) =>
  loft([{ at: a, rx: r, ry: r }, { at: c, rx: r, ry: r }], { sides, side: a[0] === c[0] ? [1, 0, 0] : [0, 0, 1], capStart: false, capEnd: false });

export function createAsset(input: Partial<MiaoStiltHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('roof', p.roofColor)
    .zone('stone', p.stoneColor)
    .zone('maize', '#d9a22e')
    .zone('chili', '#b3261e')
    .zone('shadow', '#1d1611');

  const rs = p.style === 'rongshui';
  const nb = p.bays === 'three' ? 3 : p.bays === 'four' ? 4 : 5;
  const bay = 3.3;
  const hw = (nb * bay) / 2;
  const zb = -3.4; // back wall
  const zf = 2.5; // front wall of the living floor
  const zo = 3.5; // line of the hanging posts
  const F1 = 2.3; // living floor
  const F2 = F1 + 2.6; // loft floor
  const E = rs ? F1 + 2.55 : F2 + 1.9; // wall plate
  const zc = zf - 1.1; // back of the hall recess, and of the Rongshui veranda
  const slope = p.site === 'slope';
  const zt = -0.3; // front of the terrace
  const xs = Array.from({ length: nb + 1 }, (_, i) => -hw + i * bay);
  const wood = (name: string, parts: BufferGeometry[], shade = 1) => b.add(name, combine(parts), 'wood', { shade });

  // Stone terrace under the back half, or only footings
  const footings: BufferGeometry[] = [];
  const foot = (x: number, z: number) => footings.push(box([0.42, 0.14, 0.42], [x, 0.07, z]));
  if (slope) {
    const back = zb - 0.5;
    const side = hw + 0.5;
    b.add('terrace_core', box([side * 2 - 0.24, F1 - 0.12, zt - back - 0.12], [0, (F1 - 0.12) / 2, (zt + back) / 2 - 0.06]), 'stone', { shade: 0.72 });
    const stones: BufferGeometry[][] = [[], []];
    const rowsN = 3;
    const h = (F1 - 0.08) / rowsN;
    const course = (len: number, place: (u: number, w: number, y: number, k: number) => void) => {
      for (let r = 0; r < rowsN; r++) {
        const n = Math.round(len / 1.45);
        let u = -len / 2;
        for (let i = 0; i < n; i++) {
          const w = i === n - 1 ? len / 2 - u : (len / n) * (0.82 + 0.36 * hash3(i, r, len, 5));
          place(u + w / 2, w - 0.05, h * (r + 0.5), i + r);
          u += w;
        }
      }
    };
    course(side * 2, (u, w, y, k) => stones[k % 2]!.push(box([w, h - 0.04, 0.3], [u, y, zt - 0.15 + 0.05 * hash3(u, y, 1, 9)])));
    for (const s of [-1, 1]) course(zt - back - 0.3, (u, w, y, k) => stones[k % 2]!.push(box([0.3, h - 0.04, w], [s * (side - 0.15 + 0.05 * hash3(u, y, s, 4)), y, (zt + back - 0.3) / 2 + u])));
    b.add('terrace_stones_a', combine(stones[0]!), 'stone');
    b.add('terrace_stones_b', combine(stones[1]!), 'stone', { shade: 0.88 });
    b.add('terrace_top', box([side * 2, 0.1, zt - back], [0, F1 - 0.08, (zt + back) / 2]), 'stone', { shade: 1.06 });
  }

  // Roof outline, needed here because the posts run up to its underside
  const Xe = hw + 1.15;
  const Zc = (zo + zb) / 2 + 0.1;
  const Ze = (zo - zb) / 2 + 0.95;
  const ye = E - 0.22;
  const yr = ye + (rs ? 2.9 : 3.1);
  const Xg = rs ? hw - 2 : hw - 0.25;
  const Zg = Ze * (rs ? 0.3 : 0.52);
  const yg = lerp(yr, ye, rs ? 0.38 : 0.6);
  const lift = rs ? 0.04 : 0.34;
  const eave = (u: number) => ye + lift * Math.abs(u) ** 5;
  const roofAt = (x: number, z: number) => {
    const [ax, az] = [Math.abs(x), Math.abs(z - Zc)];
    const lip = eave(ax / Xe);
    return Math.min(lerp(yg, lip, (az - Zg) / (Ze - Zg)) - 0.1, ax > Xg ? lerp(yg, lip, (ax - Xg) / (Xe - Xg)) - 0.14 : Infinity);
  };

  // Frames: posts, with the outermost row hanging from the floor beams
  const posts: BufferGeometry[] = [];
  const beams: BufferGeometry[] = [];
  const rowsZ = slope ? [zb, -1.5, 1, zf] : [zb, -1.5, 0.5, zf];
  for (const x of xs) {
    for (const z of rowsZ) {
      const y0 = slope && z < zt ? F1 - 0.05 : 0.12;
      if (y0 < 1) foot(x, z);
      const inner = (z !== zb && z !== zf && Math.abs(x) < hw - 0.1) || (rs && z === zf);
      posts.push(pole([x, y0, z], [x, inner ? F1 : roofAt(x, z), z], 0.13, 6));
    }
    posts.push(pole([x, F1 - 0.55, zo], [x, roofAt(x, zo), zo], 0.1, 6));
    beams.push(box([0.13, 0.22, zo - (slope ? zt : zb) + 0.25], [x, F1 - 0.2, (zo + (slope ? zt : zb)) / 2 + 0.1]));
    if (rs) beams.push(box([0.11, 0.16, zo - zc + 0.8], [x, E - 0.24, (zo + zc) / 2 + 0.36]));
    else beams.push(box([0.11, 0.18, zo - zf + 0.2], [x, F2 - 0.16, (zo + zf) / 2]), box([0.11, 0.16, zo - zf + 0.3], [x, E - 0.2, (zo + zf) / 2]));
  }
  for (const z of slope ? [1, zf, zo] : [zb, -1.5, 0.5, zf, zo]) beams.push(box([hw * 2 + 0.4, 0.2, 0.12], [0, F1 - 0.2, z]));
  for (const [y, z] of rs ? [[E - 0.14, zo], [E, zc], [E, zb]] as const : [[F2 - 0.14, zo], [E - 0.14, zo], [E, zf], [E, zb]] as const) beams.push(box([hw * 2 + 0.4, 0.18, 0.12], [0, y, z]));
  // In Rongshui a second row of short posts hangs from the eave beams.
  const zh = zo + 0.62;
  if (rs) for (const x of xs) posts.push(pole([x, E - 0.62, zh], [x, roofAt(x, zh), zh], 0.08, 6));
  wood('posts', posts, 0.82);
  wood('beams', beams, 0.72);
  b.add('footings', combine(footings), 'stone', { shade: 0.9 });
  // Carved melon finials on the hanging posts
  const finial = (x: number, y: number, z: number) => lathe([[0, y - 0.39], [0.145, y - 0.21], [0.07, y - 0.05], [0.1, y]], 5).translate(x, 0, z);
  wood('hanging_finials', xs.flatMap((x) => rs ? [finial(x, F1 - 0.53, zo), finial(x, E - 0.6, zh)] : [finial(x, F1 - 0.53, zo)]), 1.12);

  // Floors
  wood('floors', [
    box([hw * 2 + 0.3, 0.08, zo - (slope ? zt : zb) + 0.25], [0, F1 - 0.04, (zo + (slope ? zt : zb)) / 2 + 0.1]),
    ...(rs ? [] : [box([hw * 2 + 0.3, 0.08, zo - zb + 0.2], [0, F2 - 0.04, (zo + zb) / 2 + 0.1])]),
  ], 1.05);

  // Plank walls with battens; the middle bay opens onto the bench
  const walls: BufferGeometry[] = [];
  const battens: BufferGeometry[] = [];
  const darks: BufferGeometry[] = [];
  const lattice: BufferGeometry[] = [];
  const mid = (nb - 1) / 2;
  const hall = Math.floor(mid);
  for (const [f, top] of rs ? [[F1, E]] as const : [[F1, F2], [F2, E]] as const) {
    const h = top - f;
    const y = f + h / 2;
    walls.push(box([hw * 2, h, 0.07], [0, y, zb]));
    // The first bay in Rongshui is a room boarded out to the edge of the veranda.
    const end = (s: number) => rs ? (s < 0 ? zo : zc) : zf;
    for (const s of [-1, 1]) walls.push(box([0.07, h, end(s) - zb], [s * hw, y, (end(s) + zb) / 2]));
    for (const s of [-1, 1]) for (let i = 1; i < 8; i++) if (i % 2 || f === F1) battens.push(trim([0.03, h, 0.05], [s * (hw + 0.04), y, lerp(zb, end(s), i / 8)], 0, s));
    for (let i = 0; i < nb * 3; i++) battens.push(trim([0.05, h, 0.03], [lerp(-hw, hw, (i + 0.5) / (nb * 3)), y, zb - 0.045], 2, -1));
    for (let i = 0; i < nb; i++) {
      const x = xs[i]! + bay / 2;
      if (f === F1 && i === hall) {
        // Recessed hall front with double doors
        const z = zc;
        walls.push(box([bay, h, 0.07], [x, y, z]));
        if (!rs) for (const s of [-1, 1]) walls.push(box([0.07, h, 1.1], [x + s * (bay / 2 - 0.05), y, zf - 0.55]));
        for (const s of [-1, 1]) lattice.push(box([0.62, 1.95, 0.06], [x + s * 0.33, f + 1.0, z + 0.06]));
        darks.push(box([0.03, 1.95, 0.03], [x, f + 1.0, z + 0.085]));
        continue;
      }
      const z = !rs ? zf : i ? zc : zo;
      walls.push(box([bay, h, 0.07], [x, y, z]));
      if (rs && !i) walls.push(box([0.07, h, zo - zc], [xs[1]!, y, (zo + zc) / 2]));
      for (const s of [-1, 1]) battens.push(trim([0.05, h, 0.03], [x + s * 1.05, y, z + 0.045], 2));
      const [ww, wh] = f === F1 ? [1.15, 1.05] : [0.95, 0.7];
      const wy = f === F1 ? f + 1.4 : f + 1.05;
      darks.push(box([ww, wh, 0.04], [x, wy, z + 0.03]));
      for (const k of [-1, 1]) {
        lattice.push(trim([ww + 0.14, 0.07, 0.06], [x, wy + (k * wh) / 2, z + 0.06], 2), trim([0.07, wh, 0.06], [x + (k * ww) / 2, wy, z + 0.06], 2));
        lattice.push(trim([0.035, wh, 0.03], [x + (k * ww) / 6, wy, z + 0.06], 2), trim([ww, 0.035, 0.03], [x, wy + (k * wh) / 6, z + 0.06], 2));
      }
    }
  }
  wood('walls', walls);
  wood('wall_battens', battens, 0.85);
  wood('doors_and_windows', lattice, 1.22);
  b.add('window_shadow', combine(darks), 'shadow');

  // Balcony: the bench with curved back runs along the hall bay, rails elsewhere
  const rails: BufferGeometry[] = [];
  const bench: BufferGeometry[] = [];
  for (let i = 0; i < nb; i++) {
    const [x0, x1] = [xs[i]!, xs[i + 1]!];
    if (rs) {
      // Solid boards between the posts, framed by a rail above and below.
      if (i) rails.push(box([bay, 0.62, 0.05], [(x0 + x1) / 2, F1 + 0.45, zo]), box([bay, 0.13, 0.1], [(x0 + x1) / 2, F1 + 0.82, zo]), box([bay, 0.14, 0.1], [(x0 + x1) / 2, F1 + 0.08, zo]));
      continue;
    }
    if (i === hall) {
      const seat = box([bay - 0.2, 0.06, 0.42], [(x0 + x1) / 2, F1 + 0.45, zo - 0.2]);
      bench.push(seat, box([bay - 0.2, 0.4, 0.05], [(x0 + x1) / 2, F1 + 0.22, zo - 0.02]));
      const k = 10;
      for (let j = 0; j < k; j++) {
        const x = lerp(x0 + 0.2, x1 - 0.2, j / (k - 1));
        bench.push(loft([{ at: [x, F1 + 0.46, zo], rx: 0.022, ry: 0.022 }, { at: [x, F1 + 0.72, zo + 0.2], rx: 0.02, ry: 0.02 }, { at: [x, F1 + 1.02, zo + 0.27], rx: 0.018, ry: 0.018 }], { rect: true, capStart: false, capEnd: false }));
      }
      bench.push(box([bay - 0.16, 0.07, 0.08], [(x0 + x1) / 2, F1 + 1.04, zo + 0.27]));
    } else {
      rails.push(box([bay, 0.07, 0.07], [(x0 + x1) / 2, F1 + 0.95, zo]), box([bay, 0.05, 0.05], [(x0 + x1) / 2, F1 + 0.2, zo]));
      for (let j = 1; j < 8; j++) rails.push(pole([lerp(x0, x1, j / 8), F1 + 0.2, zo], [lerp(x0, x1, j / 8), F1 + 0.95, zo], 0.03, 4));
    }
    rails.push(box([bay, 0.07, 0.07], [(x0 + x1) / 2, F2 + 0.85, zo]), box([bay, 0.05, 0.05], [(x0 + x1) / 2, F2 + 0.45, zo]));
  }
  if (!rs) for (const s of [-1, 1]) rails.push(box([0.06, 0.07, zo - zf], [s * hw, F1 + 0.95, (zo + zf) / 2]), box([0.06, 0.07, zo - zf], [s * hw, F2 + 0.85, (zo + zf) / 2]));
  wood('railings', rails, 0.95);
  if (!rs) wood('leaning_bench', bench, 1.18);
  else {
    // A flight of steps climbs to the open end of the veranda.
    const z = (zo + zc) / 2, n = 9, run = 2.3, at = (t: number): [number, number] => [hw + 0.1 + run * (1 - t), F1 * t];
    wood('stairs', [
      ...[-1, 1].map((s) => loft([0, 1].map((t) => { const [x, y] = at(t); return { at: [x, y + (t ? -0.12 : 0.08), z + s * 0.5] as Vector3Tuple, rx: 0.035, ry: 0.1 }; }), { rect: true, side: [0, 0, 1] })),
      ...Array.from({ length: n }, (_, i) => { const [x, y] = at((i + 0.6) / n); return box([0.27, 0.05, 1.02], [x, y, z]); }),
    ], 0.95);
  }

  if (p.enclosed) {
    const pen: BufferGeometry[] = [];
    const rail = (a: Vector3Tuple, c: Vector3Tuple) => pen.push(pole(a, c, 0.05, 4));
    for (let k = 0; k < 4; k++) {
      const y = 0.35 + k * 0.36;
      for (let i = 0; i < nb; i++) if (i !== nb - 1) rail([xs[i]!, y, zf], [xs[i + 1]!, y, zf]);
      for (const s of [-1, 1]) rail([s * hw, y, slope ? zt : zb], [s * hw, y, zf]);
      if (!slope) rail([-hw, y, zb], [hw, y, zb]);
    }
    wood('pen_rails', pen, 0.9);
  }

  // Hip-and-gable roof with lifted corners
  const us = [-1, -0.8, -0.5, 0, 0.5, 0.8, 1];
  const th = 0.12;
  const main = (s: number) => {
    const row = (X: number, y: (u: number) => number, z: number) => us.map((u) => [s * u * X, y(u), Zc + s * z] as Vector3Tuple);
    return slab([row(Xg + 0.35, () => yr, 0), row(Xg + 0.35, () => yg, Zg), row(Xe, eave, Ze)], th);
  };
  const skirt = (s: number) =>
    slab([us.map((u) => [s * (Xg - 0.1), yg + 0.03, Zc - s * u * Zg] as Vector3Tuple), us.map((u) => [s * Xe, eave(u) - 0.004, Zc - s * u * Ze] as Vector3Tuple)], th);
  b.add('roof_front', main(1), 'roof');
  b.add('roof_back', main(-1), 'roof');
  b.add('roof_left', skirt(-1), 'roof', { shade: 0.95 });
  b.add('roof_right', skirt(1), 'roof', { shade: 0.95 });

  // Tile rolls (or bark strips held by poles) over the slopes
  const X0 = Xg + 0.35;
  const onMain = (x: number, t: number): [number, number] => {
    // t: 0 ridge, 1 break, 2 eave -> [y, z]
    if (t <= 1) return [lerp(yr, yg, t), Zg * t];
    const k = t - 1;
    const u = Math.min(1, Math.abs(x) / lerp(X0, Xe, k));
    return [lerp(yg, eave(u), k), lerp(Zg, Ze, k)];
  };
  const rolls: BufferGeometry[] = [];
  if (p.roof === 'tile') {
    const n = Math.round((Xe * 2) / 0.9);
    for (let i = 0; i <= n; i++) {
      const x = lerp(-Xe + 0.12, Xe - 0.12, i / n);
      const t0 = Math.abs(x) < X0 ? 0 : 1 + (Math.abs(x) - X0) / (Xe - X0);
      for (const s of [-1, 1]) {
        const ts = t0 < 1 ? [0, 1, 2] : [t0, 2];
        rolls.push(loft(ts.map((t) => {
          const [y, z] = onMain(x, t);
          return { at: [x, y + 0.025, Zc + s * z] as Vector3Tuple, rx: 0.07, ry: 0.06 };
        }), { sides: 3, capStart: false, capEnd: false }));
      }
    }
    for (const s of [-1, 1]) {
      const m = 9;
      for (let i = 0; i < m; i++) {
        const u = lerp(-0.93, 0.93, i / (m - 1));
        const z = u * Ze;
        const k0 = Math.max(0, (Math.abs(z) - Zg) / (Ze - Zg));
        rolls.push(loft([k0, 1].map((k) => ({ at: [s * lerp(Xg, Xe, k), lerp(yg, eave(k === 1 ? u : 1), k) + 0.035, Zc + z] as Vector3Tuple, rx: 0.07, ry: 0.06 })), { sides: 3, side: [0, 0, -s], capStart: false, capEnd: false }));
      }
    }
  } else {
    for (const s of [-1, 1]) {
      for (const t of [0.35, 0.8, 1.25, 1.75]) {
        const X = t <= 1 ? X0 : lerp(X0, Xe, t - 1);
        const [y, z] = onMain(0, t);
        rolls.push(rod([-X, y + 0.05, Zc + s * z], [X, y + 0.05, Zc + s * z], 0.045, 4));
      }
      for (let i = 0; i < 9; i++) {
        const x = lerp(-X0 + 0.3, X0 - 0.3, i / 8);
        rolls.push(loft([0, 1, 2].map((t) => {
          const [y, z] = onMain(x, t);
          return { at: [x, y + 0.015, Zc + s * z] as Vector3Tuple, rx: 0.36, ry: 0.025 };
        }), { rect: true }));
      }
    }
  }
  b.add('roof_rolls', combine(rolls), 'roof', { shade: 0.84 });
  // Ridge with raised ends, and the hips
  const ridge = [-1, -0.9, -0.7, 0, 0.7, 0.9, 1].map((u) => ({ at: [u * (X0 + 0.12), yr + 0.08 + (rs ? 0.05 : 0.16) * Math.abs(u) ** 6, Zc] as Vector3Tuple, rx: 0.1, ry: 0.13 }));
  const hips: BufferGeometry[] = [loft(ridge, { rect: true, side: [0, 0, 1] })];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      hips.push(loft([
        { at: [sx * X0, yr + 0.05, Zc], rx: 0.08, ry: 0.07 },
        { at: [sx * X0, yg + 0.07, Zc + sz * Zg], rx: 0.08, ry: 0.07 },
        rs ? { at: [sx * lerp(X0, Xe, 0.5), lerp(yg, eave(1), 0.5) + 0.05, Zc + sz * lerp(Zg, Ze, 0.5)], rx: 0.08, ry: 0.07 }
          : { at: [sx * (Xe - 0.25), lerp(yg, ye, 0.82) + 0.2, Zc + sz * (Ze - 0.3)], rx: 0.08, ry: 0.07 },
        rs ? { at: [sx * (Xe + 0.03), eave(1) + 0.03, Zc + sz * (Ze + 0.03)], rx: 0.07, ry: 0.07 }
          : { at: [sx * (Xe + 0.06), ye + lift + 0.14, Zc + sz * (Ze + 0.06)], rx: 0.05, ry: 0.05 },
      ], { sides: 4, side: [sx, 0, -sz] }));
    }
  }
  b.add('roof_ridges', combine(hips), 'roof', { shade: 1.25 });
  // Gables closed with boards
  wood('gables', [-1, 1].map((s) => {
    const g = new BufferGeometry();
    const x = s * (Xg - 0.05);
    const pts = [[x, yg, Zc + s * Zg], [x, yg, Zc - s * Zg], [x, yr - 0.08, Zc]];
    g.setAttribute('position', new BufferAttribute(new Float32Array(pts.flat()), 3));
    g.setIndex([0, 1, 2, 0, 2, 1]);
    return g;
  }), 0.9);

  if (p.harvest) {
    const maize: BufferGeometry[] = [];
    const chili: BufferGeometry[] = [];
    for (let i = 0; i < nb; i++) {
      if (rs ? !i : i === hall) continue;
      for (let j = 0; j < 4; j++) {
        const x = lerp(xs[i]! + 0.45, xs[i + 1]! - 0.45, j / 3);
        const top = (rs ? E : F2) - 0.2;
        const len = 0.75 + 0.2 * hash3(i, j, 0, 3);
        const r = j % 2 ? 0.07 : 0.1;
        (j % 2 ? chili : maize).push(loft([{ at: [x, top, zo - 0.07], rx: r * 0.4, ry: r * 0.4 }, { at: [x, top - len * 0.35, zo - 0.07], rx: r, ry: r }, { at: [x, top - len, zo - 0.07], rx: r * 0.45, ry: r * 0.45 }], { sides: 4, capStart: false }));
      }
    }
    b.add('harvest_maize', combine(maize), 'maize');
    b.add('harvest_chili', combine(chili), 'chili');
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
