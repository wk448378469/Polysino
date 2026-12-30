import type { Vector3Tuple } from 'three';
import type { Point2 } from './geometry.ts';
import { quadMesh } from './roofs.ts';
import { triMesh } from './surfaces.ts';

/**
 * A square cloth pegged along its top edge, with folds that open out below.
 * `print` lays convex, counter-clockwise polygons on both faces, as dye that
 * soaks through does. Patterns are laid out on a unit square centred on 0; a
 * cloth narrower than it is long keeps the same units and just stops sooner in x.
 */
export function peggedCloth(size: number, top: number, z: number, folds: number, depth: number, thick: number, width = size) {
  const on = (u: number, v: number, side: 1 | -1, lift = 0): Vector3Tuple =>
    [u * width, top + (v - .5) * size, z + (folds ? Math.sin((u + .5) * Math.PI * 2 * folds) * depth / (1 + folds * .5) * (.5 - v) : 0) + side * (thick / 2 + lift)];
  const cols = folds ? 30 : 2, rows = folds ? 2 : 1, quads: Vector3Tuple[][] = [];
  const U = (i: number) => i / cols - .5, W = (j: number) => j / rows - .5;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) for (const s of [1, -1] as const) {
      const q = [on(U(i), W(j), s), on(U(i + 1), W(j), s), on(U(i + 1), W(j + 1), s), on(U(i), W(j + 1), s)];
      quads.push(s > 0 ? q : q.reverse());
    }
    quads.push([on(U(i), -.5, -1), on(U(i + 1), -.5, -1), on(U(i + 1), -.5, 1), on(U(i), -.5, 1)], [on(U(i), .5, 1), on(U(i + 1), .5, 1), on(U(i + 1), .5, -1), on(U(i), .5, -1)]);
  }
  for (let j = 0; j < rows; j++) quads.push([on(.5, W(j), 1), on(.5, W(j), -1), on(.5, W(j + 1), -1), on(.5, W(j + 1), 1)], [on(-.5, W(j), -1), on(-.5, W(j), 1), on(-.5, W(j + 1), 1), on(-.5, W(j + 1), -1)]);
  const print = (list: readonly Point2[][], lift: number) => triMesh(([1, -1] as const).flatMap(s => list.flatMap(q => {
    const v = q.map(([x, y]) => on(x * size / width, y, s, lift));
    return v.slice(2).map((c, i) => s > 0 ? [v[0]!, v[i + 1]!, c] : [v[0]!, c, v[i + 1]!]);
  })));
  return { cloth: quadMesh(quads), print };
}
