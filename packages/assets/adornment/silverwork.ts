import { type Vector3Tuple } from 'three';
import { quadMesh } from '@polysino/core';

// A bracelet section is perpendicular to the centreline. Angle zero faces
// the viewer. A small angular offset lets the same section follow a braid.
export function section(radius: number, angle: number, thickness: number, sides: number,
  offset: (i: number) => number = () => 0): Vector3Tuple[] {
  return Array.from({ length: sides }, (_, i) => {
    const phi = 2 * Math.PI * i / sides;
    const r = radius + thickness * Math.cos(phi);
    const theta = angle + offset(i);
    return [r * Math.sin(theta), thickness * Math.sin(phi), r * Math.cos(theta)];
  });
}

// Adjacent bands share an entire section, including the valleys between ribs.
export function band(...rows: Vector3Tuple[][]) {
  return quadMesh(rows.slice(1).flatMap((next, k) => {
    const row = rows[k]!;
    return row.map((p, i) => {
      const j = (i + 1) % row.length;
      return [p, next[i]!, next[j]!, row[j]!];
    });
  }));
}
