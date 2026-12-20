import type { BufferGeometry } from 'three';
import { type AssetBuilder, box, combine, extrudeFront, rod, type Point2 } from '@polysino/core';

// All dimensions in metres. Decoration is seated on the same top plane, even
// when the frame is disabled. Keep placement separate from relief thickness.
export const surface = .021;
export const relief = .003;

export function patch(points: Point2[], x: number, z: number, base = surface) {
  return extrudeFront(points, relief).rotateX(-Math.PI / 2).translate(x, base + relief / 2, z);
}

export function diamond(r: number): Point2[] {
  return [[0, r], [r, 0], [0, -r], [-r, 0]];
}

export function rosette(r: number, petals: number, inset: number): Point2[] {
  return Array.from({ length: 2 * petals }, (_, i) => {
    const a = Math.PI * i / petals;
    const radius = i % 2 ? r * inset : r;
    return [radius * Math.cos(a), radius * Math.sin(a)];
  });
}

export function feltGround(b: AssetBuilder, name: string, width: number, depth: number) {
  b.add(name, extrudeFront([
    [-width / 2, -depth / 2], [width / 2, -depth / 2],
    [width / 2, depth / 2], [-width / 2, depth / 2],
  ], surface, { bevel: .002 }).rotateX(-Math.PI / 2).translate(0, surface / 2, 0), 'felt');
}

export function feltFrame(b: AssetBuilder, width: number, depth: number, band: number, accent: string) {
  const y = surface + relief / 2;
  const dx = (width - band) / 2;
  const dz = (depth - band) / 2;
  const marks: BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    b.add(side < 0 ? 'border_front' : 'border_back', box([width, relief, band], [0, y, side * dz]), 'border');
    b.add(side < 0 ? 'border_left' : 'border_right', box([band, relief, depth - 2 * band], [side * dx, y, 0]), 'border');
    // A narrow inner stripe and repeated lozenges on all four sides.
    const lineY = surface + relief + .001;
    marks.push(box([width - 2 * band + .016, .002, .006], [0, lineY, side * (depth / 2 - band + .008)]));
    marks.push(box([.006, .002, depth - 2 * band + .01], [side * (width / 2 - band + .008), lineY, 0]));
    for (let i = -4; i <= 4; i++) marks.push(patch(diamond(band * .24), i * dx / 4, side * dz, surface + relief));
    for (let i = -2; i <= 2; i++) marks.push(patch(diamond(band * .24), side * dx, i * dz / 3, surface + relief));
  }
  b.add('border_stitches', combine(marks), accent);
}

export function fringe(width: number, depth: number) {
  const tufts: BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    for (let i = -7; i <= 7; i++) {
      const x = i * (width - .064) / 14;
      tufts.push(rod([x, surface * .55, side * (depth / 2 - .006)],
        [x * 1.012, .004, side * (depth / 2 + .048 + Math.abs(i % 2) * .008)], .005, 3, .003));
    }
  }
  return combine(tufts);
}
