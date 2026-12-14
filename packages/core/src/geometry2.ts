import { BufferAttribute, BufferGeometry, IcosahedronGeometry, Vector3, type Vector3Tuple } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hash3 } from './noise.ts';

export interface LoftSection {
  at: Vector3Tuple;
  /** Half-width along the side axis. */
  rx: number;
  /** Half-height along the axis perpendicular to side and path. */
  ry: number;
}

export interface LoftOptions {
  sides?: number;
  /** Reference "side" direction; projected to be perpendicular to the path. Default +X. */
  side?: Vector3Tuple;
  /** Rectangular sections instead of elliptical ones. */
  rect?: boolean;
  capStart?: boolean;
  capEnd?: boolean;
}

/**
 * Sweep elliptical (or rectangular) sections along a polyline. The workhorse
 * for organic low-poly forms: animal bodies, necks, legs, tails, robes.
 */
export function loft(sections: readonly LoftSection[], opts: LoftOptions = {}): BufferGeometry {
  const sides = opts.rect ? 4 : (opts.sides ?? 8);
  const phase = opts.rect ? Math.PI / 4 : 0;
  const k = opts.rect ? Math.SQRT2 : 1;
  const sideRef = new Vector3(...(opts.side ?? [1, 0, 0]));
  const pts = sections.map((s) => new Vector3(...s.at));
  const n = pts.length;
  const positions: number[] = [];
  const index: number[] = [];
  const t = new Vector3();
  const s = new Vector3();
  const u = new Vector3();

  for (let i = 0; i < n; i++) {
    const prev = pts[Math.max(0, i - 1)]!;
    const next = pts[Math.min(n - 1, i + 1)]!;
    t.subVectors(next, prev).normalize();
    s.copy(sideRef).addScaledVector(t, -sideRef.dot(t));
    if (s.lengthSq() < 1e-10) s.set(0, 0, 1).addScaledVector(t, -t.z);
    s.normalize();
    u.crossVectors(t, s).normalize();
    const { rx, ry } = sections[i]!;
    for (let j = 0; j < sides; j++) {
      const a = phase + (j / sides) * Math.PI * 2;
      const p = pts[i]!.clone()
        .addScaledVector(s, rx * k * Math.cos(a))
        .addScaledVector(u, ry * k * Math.sin(a));
      positions.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const b = i * sides + ((j + 1) % sides);
      const c = (i + 1) * sides + j;
      const d = (i + 1) * sides + ((j + 1) % sides);
      index.push(a, b, d, a, d, c);
    }
  }
  const cap = (ring: number, flip: boolean) => {
    const center = positions.length / 3;
    const p = pts[ring]!;
    positions.push(p.x, p.y, p.z);
    for (let j = 0; j < sides; j++) {
      const a = ring * sides + j;
      const b = ring * sides + ((j + 1) % sides);
      if (flip) index.push(center, a, b);
      else index.push(center, b, a);
    }
  };
  if (opts.capStart !== false) cap(0, false);
  if (opts.capEnd !== false) cap(n - 1, true);

  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  g.setIndex(index);
  return g;
}

/**
 * Displace vertices by a hash of their (quantized) position, so shared corners
 * of separate faces move together and the surface stays closed. Deterministic.
 */
export function jitter(
  g: BufferGeometry,
  amount: number | Vector3Tuple,
  seed: number,
): BufferGeometry {
  const [ax, ay, az] = typeof amount === 'number' ? [amount, amount, amount] : amount;
  const pos = g.getAttribute('position');
  const q = (v: number) => Math.round(v * 1e4);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const h = (o: number) => hash3(q(x), q(y), q(z), seed + o) * 2 - 1;
    pos.setXYZ(i, x + h(0) * ax, y + h(1) * ay, z + h(2) * az);
  }
  pos.needsUpdate = true;
  return g;
}

/** A low-poly stone: jittered, squashed icosahedron (20 triangles). */
export function rock(radius: number, seed: number, squash = 0.7): BufferGeometry {
  const g = new IcosahedronGeometry(radius, 0);
  jitter(g, radius * 0.28, seed);
  g.scale(1, squash, 1);
  return g;
}

/** Join several geometries into one part (e.g. all the bars of one window). */
export function combine(parts: readonly BufferGeometry[]): BufferGeometry {
  const flat = parts.map((p) => {
    const g = p.index ? p.toNonIndexed() : p;
    for (const name of Object.keys(g.attributes)) if (name !== 'position') g.deleteAttribute(name);
    g.clearGroups();
    return g;
  });
  return mergeGeometries(flat);
}
