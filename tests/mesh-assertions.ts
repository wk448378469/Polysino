import { Mesh, type Group } from 'three';
import { expect } from 'vitest';

// Colour zones are separate meshes. Weld positions virtually, then require
// each directed triangle edge to have one counterpart in the other direction.
export function checkShell(group: Group) {
  const edges = new Set<string>();
  let duplicates = 0;
  for (const mesh of group.children) {
    if (!(mesh instanceof Mesh)) continue;
    const pos = mesh.geometry.getAttribute('position');
    const key = (i: number) => [pos.getX(i), pos.getY(i), pos.getZ(i)]
      .map(v => Math.round(v * 1e6)).join(',');
    for (let i = 0; i < pos.count; i += 3) {
      const a = key(i), b = key(i + 1), c = key(i + 2);
      for (const e of [a + '/' + b, b + '/' + c, c + '/' + a]) {
        if (edges.has(e)) duplicates++;
        edges.add(e);
      }
    }
  }
  expect(duplicates).toBe(0);
  const unmatched = [...edges].filter(e => !edges.has(e.split('/').reverse().join('/')));
  expect(unmatched).toEqual([]);
}
