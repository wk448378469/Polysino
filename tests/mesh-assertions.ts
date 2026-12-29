import { Box3, BufferAttribute, BufferGeometry, Float32BufferAttribute, Mesh, Ray, Triangle, Vector3, type Group } from 'three';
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

// combine() keeps equal-size copies in order, even if their surfaces touch.
export function copiesOf(mesh: Mesh, count: number) {
  const xyz = mesh.geometry.getAttribute('position').array;
  const size = xyz.length / count;
  expect(size % 9, mesh.name).toBe(0);
  return Array.from({ length: count }, (_, i) => {
    const points = new BufferAttribute(xyz.subarray(i * size, (i + 1) * size), 3);
    return new Mesh(new BufferGeometry().setAttribute('position', points), mesh.material);
  });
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

// Weld each mesh into islands, then join islands whose triangles really meet.
// Whatever reaches neither the ground nor the main cluster is floating. The
// tolerance covers ornament that is lifted off its surface to avoid flicker.
export function floatingParts(group: Group, tolerance: number) {
  const islands: { name: string; mesh: Mesh; box: Box3 }[] = [];
  for (const mesh of group.children) {
    if (!(mesh instanceof Mesh)) continue;
    const pos = mesh.geometry.getAttribute('position');
    const parent: number[] = [], ids = new Map<string, number>(), firsts: number[] = [];
    const find = (i: number) => { while (parent[i] !== i) i = parent[i] = parent[parent[i]!]!; return i; };
    const vertex = (i: number) => {
      const key = [pos.getX(i), pos.getY(i), pos.getZ(i)].map(v => Math.round(v * 1e5)).join(',');
      let id = ids.get(key);
      if (id === undefined) { id = parent.length; ids.set(key, id); parent.push(id); }
      return id;
    };
    for (let i = 0; i < pos.count; i += 3) {
      const a = vertex(i), b = vertex(i + 1), c = vertex(i + 2);
      parent[find(b)] = find(a); parent[find(c)] = find(a);
      firsts.push(a);
    }
    const lots = new Map<number, number[]>();
    firsts.forEach((a, t) => {
      const root = find(a), xyz = lots.get(root) ?? [];
      for (let i = t * 3; i < t * 3 + 3; i++) xyz.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      lots.set(root, xyz);
    });
    for (const xyz of lots.values()) {
      const piece = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(xyz, 3)));
      islands.push({ name: mesh.name, mesh: piece, box: new Box3().setFromObject(piece) });
    }
  }
  const queue = islands.filter(i => i.box.min.y < .002), seen = new Set(queue);
  for (const a of queue) for (const b of islands) {
    if (seen.has(b) || !a.box.clone().expandByScalar(tolerance).intersectsBox(b.box) || !touches(a.mesh, b.mesh, tolerance)) continue;
    seen.add(b); queue.push(b);
  }
  return [...new Set(islands.filter(i => !seen.has(i)).map(i => i.name))];
}

/** Closed shells wound inside out: seen from outside, their near faces are missing. */
export function invertedShells(group: Group) {
  const found = new Set<string>();
  for (const child of group.children as Mesh[]) {
    const p = child.geometry.getAttribute('position').array, count = p.length / 9;
    const ids = new Map<string, number>(), parent: number[] = [], vertex: number[] = [];
    const root = (x: number) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]!]!; return x; };
    for (let i = 0; i < count * 3; i++) {
      const key = [0, 1, 2].map(q => Math.round(p[i * 3 + q]! * 1e5)).join();
      if (!ids.has(key)) { ids.set(key, parent.length); parent.push(parent.length); }
      vertex.push(ids.get(key)!);
    }
    for (let t = 0; t < count; t++) for (const q of [1, 2]) parent[root(vertex[t * 3 + q]!)] = root(vertex[t * 3]!);
    const shells = new Map<number, { edges: Map<string, number>; volume: number; origin: number[] }>();
    for (let t = 0; t < count; t++) {
      const r = root(vertex[t * 3]!);
      const shell = shells.get(r) ?? { edges: new Map<string, number>(), volume: 0, origin: [0, 1, 2].map(i => p[t * 9 + i]!) };
      shells.set(r, shell);
      for (let q = 0; q < 3; q++) {
        const a = vertex[t * 3 + q]!, b = vertex[t * 3 + (q + 1) % 3]!;
        if (a === b) continue;
        const key = a < b ? `${a},${b}` : `${b},${a}`;
        shell.edges.set(key, (shell.edges.get(key) ?? 0) + (a < b ? 1 : -1));
      }
      const [x, y, z] = [0, 3, 6].map(j => [0, 1, 2].map(i => p[t * 9 + j + i]! - shell.origin[i]!)) as [number[], number[], number[]];
      shell.volume += (x[0]! * (y[1]! * z[2]! - y[2]! * z[1]!) + x[1]! * (y[2]! * z[0]! - y[0]! * z[2]!) + x[2]! * (y[0]! * z[1]! - y[1]! * z[0]!)) / 6;
    }
    // Two-sided cloth encloses next to nothing, so rounding decides its sign.
    for (const { edges, volume } of shells.values()) if (volume < -1e-9 && [...edges.values()].every(n => n === 0)) found.add(child.name);
  }
  return [...found];
}
