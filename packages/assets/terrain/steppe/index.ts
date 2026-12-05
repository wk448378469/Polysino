/**
 * Steppe terrain chunk (草原地形块). Heights come from value noise evaluated in
 * world space, so chunks with the same size/scale/seed and neighbouring
 * `chunkX`/`chunkZ` tile seamlessly.
 *
 * Meters, Y up, origin at the chunk center; heights are absolute in
 * [0, relief] (not re-based per chunk, so neighbours line up).
 */
import { BufferAttribute, BufferGeometry, Color } from 'three';
import {
  AssetBuilder,
  createRandom,
  defineParams,
  fbm2,
  resolveParams,
  rock,
  seasonParam,
  valueNoise2,
  type AssetMeta,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'steppe',
  version: '0.1.0',
  category: 'terrain',
  ethnicGroups: ['mongol'],
  name: { zh: '草原地形块', en: 'Steppe terrain chunk' },
  nativeName: { script: 'ᠲᠠᠯ᠎ᠠ', latin: 'tal-a', cyrillic: 'тал' },
  summary: {
    zh: '可无缝拼接的起伏草原地块，草色随季节变化：春季返青、夏季翠绿、秋季枯黄、冬季覆雪。',
    en: 'Seamlessly tiling rolling grassland whose color follows the season: greening spring, lush summer, golden autumn, snowy winter.',
  },
  tags: ['terrain', 'grassland', 'steppe', 'tileable', 'landscape'],
  dimensions: [32, 1.5, 32],
  triangleBudget: 20000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  size: {
    type: 'range',
    default: 32,
    min: 16,
    max: 64,
    step: 4,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '边长', en: 'Chunk size' },
    describe: { zh: '正方形地块的边长。', en: 'Edge length of the square chunk.' },
  },
  resolution: {
    type: 'range',
    default: 32,
    min: 8,
    max: 64,
    step: 4,
    affects: 'geometry',
    label: { zh: '网格精度', en: 'Resolution' },
    describe: {
      zh: '每边的格子数；三角面数约为其平方的两倍。',
      en: 'Cells per side; the triangle count is about twice its square.',
    },
  },
  relief: {
    type: 'range',
    default: 1.5,
    min: 0,
    max: 6,
    step: 0.1,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '起伏高度', en: 'Relief' },
    describe: { zh: '地势起伏的最大高差。', en: 'Maximum height difference of the rolling ground.' },
  },
  feature: {
    type: 'range',
    default: 24,
    min: 8,
    max: 80,
    step: 1,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '地貌尺度', en: 'Feature size' },
    describe: {
      zh: '丘陵的大致宽度，越大越平缓开阔。',
      en: 'Rough width of the hills; larger is broader and gentler.',
    },
  },
  seed: {
    type: 'range',
    default: 1,
    min: 0,
    max: 999,
    step: 1,
    affects: 'geometry',
    label: { zh: '随机种子', en: 'Seed' },
    describe: { zh: '整片草原的地形种子，拼接的地块要用同一个值。', en: 'World seed; neighbouring chunks must share it.' },
  },
  chunkX: {
    type: 'range',
    default: 0,
    min: -64,
    max: 64,
    step: 1,
    affects: 'geometry',
    label: { zh: '地块 X', en: 'Chunk X' },
    describe: { zh: '地块在 X 方向的序号，相邻地块相差 1。', en: 'Chunk index along X; neighbours differ by 1.' },
  },
  chunkZ: {
    type: 'range',
    default: 0,
    min: -64,
    max: 64,
    step: 1,
    affects: 'geometry',
    label: { zh: '地块 Z', en: 'Chunk Z' },
    describe: { zh: '地块在 Z 方向的序号，相邻地块相差 1。', en: 'Chunk index along Z; neighbours differ by 1.' },
  },
  season: seasonParam({
    zh: '决定地面颜色：春季斑驳返青，夏季翠绿，秋季枯黄，冬季积雪并露出枯草。',
    en: 'Sets the ground color: patchy green in spring, lush in summer, golden in autumn, snow with dry grass showing in winter.',
  }),
  rocks: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '散石', en: 'Scattered rocks' },
    describe: { zh: '地面上零星的石块。', en: 'A few rocks scattered over the ground.' },
  },
  grassColor: {
    type: 'color',
    default: '#7fa65a',
    label: { zh: '青草色', en: 'Green grass' },
    describe: { zh: '夏季草色。', en: 'Summer grass color.' },
  },
  dryGrassColor: {
    type: 'color',
    default: '#c4a868',
    label: { zh: '枯草色', en: 'Dry grass' },
    describe: { zh: '秋冬枯草的颜色。', en: 'Color of dry autumn and winter grass.' },
  },
  soilColor: {
    type: 'color',
    default: '#8d7658',
    label: { zh: '土色', en: 'Soil' },
    describe: { zh: '春季未返青处露出的土色。', en: 'Bare soil showing in spring.' },
  },
  snowColor: {
    type: 'color',
    default: '#f2f5f8',
    label: { zh: '雪色', en: 'Snow' },
    describe: { zh: '冬季积雪颜色。', en: 'Winter snow color.' },
  },
});

export type SteppeParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  hulunbuir: { grassColor: '#6f9f4a', relief: 2.5, feature: 30 },
  gobiEdge: { grassColor: '#a3a865', dryGrassColor: '#c9a971', soilColor: '#b08c62', relief: 1 },
} satisfies Record<string, Partial<SteppeParams>>;

type HeightParams = Pick<SteppeParams, 'size' | 'relief' | 'feature' | 'seed' | 'chunkX' | 'chunkZ'>;

/** Ground height at chunk-local (x, z). Use it to place other assets on the chunk. */
export function heightAt(x: number, z: number, input: Partial<SteppeParams> = {}): number {
  const p = resolveParams(params, input) as HeightParams;
  return worldHeight(x + p.chunkX * p.size, z + p.chunkZ * p.size, p);
}

function worldHeight(wx: number, wz: number, p: HeightParams): number {
  return p.relief * fbm2(wx / p.feature, wz / p.feature, Math.round(p.seed), 4);
}

export function createAsset(input: Partial<SteppeParams> = {}) {
  const p = resolveParams(params, input);
  const seasonZone = { spring: 'grass', summer: 'grass', autumn: 'dry_grass', winter: 'snow' }[p.season];
  const b = new AssetBuilder(meta.id)
    .zone('grass', p.grassColor)
    .zone('dry_grass', p.dryGrassColor)
    .zone('snow', p.snowColor)
    .zone('stone', '#8f8a80');

  const n = Math.round(p.resolution);
  const size = p.size;
  const ox = p.chunkX * size;
  const oz = p.chunkZ * size;
  const seed = Math.round(p.seed);
  const grid: number[][] = [];
  for (let j = 0; j <= n; j++) {
    const row: number[] = [];
    for (let i = 0; i <= n; i++) {
      const x = -size / 2 + (i / n) * size;
      const z = -size / 2 + (j / n) * size;
      row.push(worldHeight(x + ox, z + oz, p));
    }
    grid.push(row);
  }

  const grass = new Color(p.grassColor);
  const dry = new Color(p.dryGrassColor);
  const soil = new Color(p.soilColor);
  const snow = new Color(p.snowColor);
  const c = new Color();
  const faceColor = (cx: number, cz: number, h: number, slope: number) => {
    const wx = cx + ox;
    const wz = cz + oz;
    const patch = valueNoise2(wx / 5, wz / 5, seed + 17);
    const fine = valueNoise2(wx * 0.9, wz * 0.9, seed + 29);
    const high = p.relief > 0 ? h / p.relief : 0;
    switch (p.season) {
      case 'summer':
        c.copy(grass).lerp(dry, Math.max(0, high - 0.75) * 1.2).multiplyScalar(0.9 + 0.15 * fine);
        break;
      case 'spring':
        c.copy(soil).lerp(grass, Math.min(1, Math.max(0, patch * 1.6 - 0.35))).multiplyScalar(0.92 + 0.12 * fine);
        break;
      case 'autumn':
        c.copy(dry).lerp(grass, Math.max(0, 0.45 - patch) * 0.8).multiplyScalar(0.9 + 0.15 * fine);
        break;
      case 'winter':
        c.copy(snow).lerp(dry, patch > 0.8 || slope > 0.45 ? 0.6 : 0).multiplyScalar(0.95 + 0.05 * fine);
        break;
    }
    return c;
  };

  const positions = new Float32Array(n * n * 6 * 3);
  const colors = new Float32Array(n * n * 6 * 3);
  let v = 0;
  const step = size / n;
  const put = (x: number, y: number, z: number, col: Color) => {
    positions.set([x, y, z], v * 3);
    colors.set([col.r, col.g, col.b], v * 3);
    v++;
  };
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x0 = -size / 2 + i * step;
      const z0 = -size / 2 + j * step;
      const x1 = x0 + step;
      const z1 = z0 + step;
      const h00 = grid[j]![i]!;
      const h10 = grid[j]![i + 1]!;
      const h01 = grid[j + 1]![i]!;
      const h11 = grid[j + 1]![i + 1]!;
      // Two triangles per cell, counter-clockwise seen from above (+Y)
      const tris: [number, number, number][][] = [
        [[x0, h00, z0], [x0, h01, z1], [x1, h11, z1]],
        [[x0, h00, z0], [x1, h11, z1], [x1, h10, z0]],
      ];
      for (const tri of tris) {
        const cx = (tri[0]![0] + tri[1]![0] + tri[2]![0]) / 3;
        const cz = (tri[0]![2] + tri[1]![2] + tri[2]![2]) / 3;
        const h = (tri[0]![1] + tri[1]![1] + tri[2]![1]) / 3;
        const slope = (Math.max(h00, h10, h01, h11) - Math.min(h00, h10, h01, h11)) / step;
        const col = faceColor(cx, cz, h, slope).clone();
        for (const [x, y, z] of tri) put(x, y, z, col);
      }
    }
  }
  const ground = new BufferGeometry();
  ground.setAttribute('position', new BufferAttribute(positions, 3));
  ground.setAttribute('color', new BufferAttribute(colors, 3));
  b.add('ground', ground, seasonZone, { keepColors: true });

  if (p.rocks) {
    const rng = createRandom(seed * 7919 + p.chunkX * 131 + p.chunkZ * 977);
    const count = Math.round((size * size) / 160);
    for (let k = 0; k < count; k++) {
      const x = rng.range(-size / 2 + 1, size / 2 - 1);
      const z = rng.range(-size / 2 + 1, size / 2 - 1);
      const g = rock(rng.range(0.15, 0.45), seed + k * 13 + p.chunkX * 7 + p.chunkZ * 3);
      g.translate(x, worldHeight(x + ox, z + oz, p) + 0.02, z);
      b.add(`rock_${k}`, g, 'stone', { shade: rng.range(0.8, 1.05) });
    }
  }

  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
