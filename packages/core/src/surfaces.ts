import { BufferAttribute, BufferGeometry, Vector3, type Vector3Tuple } from 'three';
import { combine, loft, type LoftOptions, type LoftSection } from './geometry2.ts';
import { quadMesh } from './roofs.ts';

/** A parametric surface. Its outside is the side of cross(d/du, d/dv). */
export type SurfacePoint = (u: number, v: number) => Vector3Tuple;

/** Triangles from flat lists of three corners, wound counter-clockwise from the outside. */
export function triMesh(list: readonly (readonly Vector3Tuple[])[]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(list.flat(2)), 3));
  return g;
}

/** Turn a surface inside out. */
export function flip(g: BufferGeometry): BufferGeometry {
  const out = g.index ? g.toNonIndexed() : g;
  const p = out.getAttribute('position');
  for (let i = 0; i < p.count; i += 3) {
    const [x, y, z] = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)];
    p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2));
    p.setXYZ(i + 2, x, y, z);
  }
  return out;
}

/** An open pipe with real wall thickness: outside, inside and both end rings. */
export function pipe(sections: readonly LoftSection[], wall: number, opts: LoftOptions = {}): BufferGeometry {
  return pipeWithHoles(sections, wall, [], opts).tube;
}

/**
 * Cut octagonal tone holes through both walls. Each index selects the span
 * between that section and the next. The loft's side axis points at the holes.
 * Keep the reveals separate so they can be shaded without capping the bore.
 */
export function pipeWithHoles(sections: readonly LoftSection[], wall: number, spans: readonly number[], opts: LoftOptions = {}) {
  const open = { ...opts, capStart: false, capEnd: false };
  const inner = sections.map((s) => ({ ...s, rx: s.rx - wall, ry: s.ry - wall }));
  const outside = loft(sections, open);
  const inside = loft(inner, open);
  const a = outside.getAttribute('position');
  const b = inside.getAttribute('position');
  const sides = opts.rect ? 4 : (opts.sides ?? 8);
  const at = (p: typeof a, ring: number, j: number): Vector3Tuple => {
    const i = ring * sides + (j % sides);
    return [p.getX(i), p.getY(i), p.getZ(i)];
  };
  const ends: Vector3Tuple[][] = [];
  const last = sections.length - 1;
  for (let j = 0; j < sides; j++) {
    const quad = (r: number, flipped: boolean) => {
      const q = [at(a, r, j), at(a, r, j + 1), at(b, r, j + 1), at(b, r, j)];
      if (flipped) q.reverse();
      ends.push([q[0]!, q[1]!, q[2]!], [q[0]!, q[2]!, q[3]!]);
    };
    quad(0, true);
    quad(last, false);
  }
  const reveals: Vector3Tuple[][] = [];
  if (spans.length) {
    // Replace the two faces straddling vertex zero in each selected span.
    const cut = (g: BufferGeometry) => {
      const index = g.getIndex()!;
      const keep: number[] = [];
      for (let i = 0; i < index.count; i += 6) {
        const face = i / 6, side = face % sides;
        if ((side === 0 || side === sides - 1) && spans.includes(Math.floor(face / sides))) continue;
        for (let j = 0; j < 6; j++) keep.push(index.getX(i + j));
      }
      g.setIndex(keep);
    };
    cut(outside);
    cut(inside);
    const opening = (p: typeof a, row: number, inward: boolean) => {
      const pt = (i: number, j: number) => at(p, i, j + sides);
      const corners = [pt(row, -1), pt(row, 0), pt(row, 1), pt(row + 1, 1),
        pt(row + 1, 1), pt(row + 1, 0), pt(row + 1, -1), pt(row, -1)];
      const loop = corners.map((_, i) => {
        const angle = (i - 1) * Math.PI / 4;
        const u = .8 * Math.sin(angle), v = .5 - .4 * Math.cos(angle);
        const along = (r: number) => new Vector3(...pt(r, 0)).lerp(new Vector3(...pt(r, Math.sign(u))), Math.abs(u));
        return along(row).lerp(along(row + 1), v).toArray();
      });
      const add = (t: Vector3Tuple[]) => ends.push(inward ? t.reverse() : t);
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8;
        if (i !== 3 && i !== 7) add([corners[i]!, corners[j]!, loop[j]!]);
        add([corners[i]!, loop[j]!, loop[i]!]);
      }
      return loop;
    };
    for (const row of spans) {
      const outer = opening(a, row, false), inner = opening(b, row, true);
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8;
        reveals.push([outer[i]!, outer[j]!, inner[j]!], [outer[i]!, inner[j]!, inner[i]!]);
      }
    }
  }
  return { tube: combine([outside, flip(inside), triMesh(ends)]), holes: triMesh(reveals) };
}

/** Position and outward normal of a surface, by central differences. */
export function surfaceFrame(surface: SurfacePoint, u: number, v: number, e = 1e-3) {
  const p = new Vector3(...surface(u, v));
  const du = new Vector3(...surface(u + e, v)).sub(new Vector3(...surface(u - e, v)));
  const dv = new Vector3(...surface(u, v + e)).sub(new Vector3(...surface(u, v - e)));
  return { p, normal: du.cross(dv).normalize() };
}

/**
 * A narrow painted or stitched line that follows a surface through (u, v)
 * points, raised by `lift` so that it does not flicker against the ground.
 */
export function surfaceRibbon(
  surface: SurfacePoint,
  path: readonly (readonly [number, number])[],
  width: number,
  lift: number,
): BufferGeometry {
  const frames = path.map(([u, v]) => surfaceFrame(surface, u, v));
  const edges = frames.map(({ p, normal }, i) => {
    const a = frames[Math.max(0, i - 1)]!.p;
    const b = frames[Math.min(frames.length - 1, i + 1)]!.p;
    const side = new Vector3().crossVectors(normal, new Vector3().subVectors(b, a)).setLength(width / 2);
    const mid = p.clone().addScaledVector(normal, lift);
    return [mid.clone().add(side).toArray(), mid.clone().sub(side).toArray()] as [Vector3Tuple, Vector3Tuple];
  });
  const out: Vector3Tuple[][] = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const [l0, r0] = edges[i]!;
    const [l1, r1] = edges[i + 1]!;
    out.push([l0, r0, r1], [l0, r1, l1]);
  }
  return triMesh(out);
}

/** A flat many-sided patch (petal, hole, painted eye) seated on a surface. */
export function surfaceDisc(surface: SurfacePoint, u: number, v: number, radius: number, lift: number, sides = 8, star = 1) {
  const { p, normal } = surfaceFrame(surface, u, v);
  const up = Math.abs(normal.y) > 0.9 ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0);
  const x = new Vector3().crossVectors(up, normal).normalize();
  const y = new Vector3().crossVectors(normal, x);
  const c = p.clone().addScaledVector(normal, lift);
  const at = (i: number): Vector3Tuple => {
    const a = (i / sides) * Math.PI * 2;
    const r = i % 2 ? radius * star : radius;
    return c.clone().addScaledVector(x, r * Math.cos(a)).addScaledVector(y, r * Math.sin(a)).toArray();
  };
  return triMesh(Array.from({ length: sides }, (_, i) => [c.toArray() as Vector3Tuple, at(i), at((i + 1) % sides)]));
}

/** Path of a spiral that winds inward, for fern-frond and horn scrolls. */
export function spiral(cx: number, cy: number, r0: number, r1: number, start: number, turns: number, steps = 12): [number, number][] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const a = start + turns * Math.PI * 2 * t;
    const r = r0 + (r1 - r0) * t;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

/** A flat cloth band through points, each with the direction of its width. */
export function clothBand(pts: readonly (readonly [Vector3Tuple, Vector3Tuple])[], half: number, thick: number) {
  const rings = pts.map(([q, d], i) => {
    const [u] = pts[Math.max(0, i - 1)]!, [v] = pts[Math.min(pts.length - 1, i + 1)]!;
    const along = new Vector3(v[0] - u[0], v[1] - u[1], v[2] - u[2]).normalize();
    const side = new Vector3(...d).addScaledVector(along, -along.dot(new Vector3(...d))).normalize();
    const up = new Vector3().crossVectors(along, side), c = new Vector3(...q);
    return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([k, l]) => c.clone().addScaledVector(side, k * half).addScaledVector(up, l * thick).toArray() as Vector3Tuple);
  });
  const last = rings[rings.length - 1]!;
  return quadMesh([[...rings[0]!].reverse(), last, ...rings.slice(1).flatMap((n, i) => n.map((_, k) => [rings[i]![k]!, rings[i]![(k + 1) % 4]!, n[(k + 1) % 4]!, n[k]!]))]);
}
