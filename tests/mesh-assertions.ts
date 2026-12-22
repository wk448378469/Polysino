import { Box3, Mesh, Ray, Triangle, Vector3, type Group } from 'three';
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

// Test contacts against actual triangles. Box overlap alone lets a string end
// beside its peg or a blade cut through the narrower end of a sheath.
export function touches(a: Mesh, b: Mesh, tolerance = 1e-6) {
  return edgesTouch(a, b, tolerance) || edgesTouch(b, a, tolerance);
}

function edgesTouch(a: Mesh, b: Mesh, tolerance: number) {
  const pa = a.geometry.getAttribute('position'), pb = b.geometry.getAttribute('position');
  const va = new Vector3(), vb = new Vector3(), point = new Vector3();
  const ray = new Ray(), tri = new Triangle();
  const bounds = new Box3().setFromObject(b).expandByScalar(tolerance);
  for (let i = 0; i < pa.count; i++) {
    va.fromBufferAttribute(pa, i);
    vb.fromBufferAttribute(pa, i % 3 === 2 ? i - 2 : i + 1);
    ray.origin.copy(va);
    const length = ray.direction.subVectors(vb, va).length();
    ray.direction.normalize();
    if (!ray.intersectsBox(bounds)) continue;
    for (let j = 0; j < pb.count; j += 3) {
      tri.a.fromBufferAttribute(pb, j);
      tri.b.fromBufferAttribute(pb, j + 1);
      tri.c.fromBufferAttribute(pb, j + 2);
      if (tri.closestPointToPoint(va, point).distanceTo(va) <= tolerance) return true;
      if (ray.intersectTriangle(tri.a, tri.b, tri.c, false, point) && point.distanceTo(va) <= length + tolerance) return true;
    }
  }
  return false;
}
