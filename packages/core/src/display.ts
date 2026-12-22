import { hash2 } from './noise.ts';
import { box, lerp, rod } from './geometry.ts';
import { combine } from './geometry2.ts';
import { quadMesh } from './roofs.ts';
import type { BufferGeometry, Vector3Tuple } from 'three';

/** A plain garment rail: a round bar on two posts, for hanging cloth on show. */
export function rack(width: number, height: number, depth = 0.3, r = 0.012): BufferGeometry {
  return combine([
    rod([-width / 2 - 0.05, height, 0], [width / 2 + 0.05, height, 0], r, 8),
    ...[-1, 1].flatMap(k => [
      box([0.03, height - 0.03, 0.03], [k * width / 2, (height - 0.03) / 2 + 0.03, 0]),
      box([0.045, 0.03, depth], [k * width / 2, 0.015, 0]),
    ]),
    box([width, 0.025, 0.02], [0, 0.07, 0]),
  ]);
}

/**
 * Coursed stonework on the plane z = 0, facing +Z. The stones share their edges,
 * so the wall has no gaps. They come back in three lots to be shaded apart.
 */
export function stoneCourses(o: {
  /** Left and right end of the wall at height y (lets a gable taper). */
  edges: (y: number) => readonly [number, number];
  y0: number; y1: number; rows: number; stone: number; seed: number;
}): [BufferGeometry, BufferGeometry, BufferGeometry] {
  const lots: Vector3Tuple[][][] = [[], [], []];
  const level = (i: number) => i <= 0 ? o.y0 : i >= o.rows ? o.y1
    : lerp(o.y0, o.y1, (i + (hash2(i, 7, o.seed) - 0.5) * 0.5) / o.rows);
  for (let i = 0; i < o.rows; i++) {
    const [a, b] = [level(i), level(i + 1)], [l0, r0] = o.edges(a), [l1, r1] = o.edges(b);
    const n = Math.max(1, Math.round((r0 - l0) / o.stone));
    const cut = (j: number) => j <= 0 ? 0 : j >= n ? 1 : (j + (hash2(i, j, o.seed + 1) - 0.5) * 0.7) / n;
    for (let j = 0; j < n; j++) {
      const [s, t] = [cut(j), cut(j + 1)];
      lots[Math.floor(hash2(i, j, o.seed + 2) * 2.999)]!.push([
        [lerp(l0, r0, s), a, 0], [lerp(l0, r0, t), a, 0], [lerp(l1, r1, t), b, 0], [lerp(l1, r1, s), b, 0],
      ]);
    }
  }
  return lots.map(q => quadMesh(q)) as [BufferGeometry, BufferGeometry, BufferGeometry];
}

/**
 * Wattle on the plane z = 0, facing +Z: rods woven in front of and behind upright
 * stakes. Neighbouring rows bend opposite ways. Back it with a dark panel.
 */
export function wattle(width: number, height: number, stakes: number, rows: number, bend = 0.035): [BufferGeometry, BufferGeometry] {
  const lots: Vector3Tuple[][][] = [[], []];
  for (let i = 0; i < rows; i++) for (let j = 0; j < stakes; j++) {
    const x = (k: number) => width * (k / stakes - 0.5), y = (k: number) => height * k / rows;
    const z = (k: number) => bend * ((i + k) % 2 ? 1 : -1);
    lots[i % 2]!.push([[x(j), y(i), z(j)], [x(j + 1), y(i), z(j + 1)], [x(j + 1), y(i + 1), z(j + 1)], [x(j), y(i + 1), z(j)]]);
  }
  return lots.map(q => quadMesh(q)) as [BufferGeometry, BufferGeometry];
}
