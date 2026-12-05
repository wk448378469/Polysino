import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  LatheGeometry,
  Path,
  Quaternion,
  Shape,
  Vector2,
  Vector3,
  type Vector3Tuple,
} from 'three';

export type Point2 = readonly [number, number];

const toV2 = (points: readonly Point2[]) => points.map(([x, y]) => new Vector2(x, y));

/** Closed polygon shape, optionally with polygon holes. */
export function shapeFrom(points: readonly Point2[], holes: readonly (readonly Point2[])[] = []): Shape {
  const shape = new Shape(toV2(points));
  for (const h of holes) shape.holes.push(new Path(toV2(h)));
  return shape;
}

export interface ExtrudeOptions {
  /** Chamfer size in meters (one bevel segment keeps it low-poly). 0 = none. */
  bevel?: number;
}

/** Extrude any shape (holes allowed) along Z, centered on z = 0. */
export function extrudeShape(shape: Shape, depth: number, opts: ExtrudeOptions = {}): BufferGeometry {
  const bevel = opts.bevel ?? 0;
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(1e-4, depth - 2 * bevel),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
    curveSegments: 4,
  });
  g.translate(0, 0, -(depth - 2 * bevel) / 2);
  return g;
}

/** Silhouette in the X/Y (front) plane, extruded along Z, centered on z = 0. */
export function extrudeFront(points: readonly Point2[], depth: number, opts?: ExtrudeOptions) {
  return extrudeShape(shapeFrom(points), depth, opts);
}

/**
 * Silhouette drawn in side view as (forward, up) = (z, y), extruded along X and
 * centered on x = 0. Good for profiles such as a carved horse head.
 */
export function extrudeSide(points: readonly Point2[], thickness: number, opts?: ExtrudeOptions) {
  const g = extrudeShape(shapeFrom(points), thickness, opts);
  g.rotateY(-Math.PI / 2);
  return g;
}

/**
 * Lathe a (radius, y) profile around the Y axis. List points bottom-to-top
 * (or counter-clockwise for a closed loop) so faces point outward. Angle 0 is
 * +Z; `phiStart = PI / segments` centers a flat face on +Z.
 */
export function lathe(profile: readonly Point2[], segments = 8, phiStart = 0) {
  return new LatheGeometry(
    profile.map(([r, y]) => new Vector2(Math.max(0, r), y)),
    segments,
    phiStart,
  );
}

/** A closed annular band (washer / belt / rim) around the Y axis. */
export function ring(rIn: number, rOut: number, y0: number, y1: number, segments = 12, phiStart = 0) {
  return lathe([[rIn, y0], [rOut, y0], [rOut, y1], [rIn, y1], [rIn, y0]], segments, phiStart);
}

export function box(size: Vector3Tuple, center: Vector3Tuple = [0, 0, 0]) {
  const g = new BoxGeometry(...size);
  g.translate(...center);
  return g;
}

/** A low-poly cylinder from point a to point b. */
export function rod(
  a: Vector3Tuple,
  b: Vector3Tuple,
  radius: number,
  radialSegments = 5,
  radiusB = radius,
) {
  const va = new Vector3(...a);
  const vb = new Vector3(...b);
  const dir = vb.clone().sub(va);
  const length = dir.length();
  const g = new CylinderGeometry(radiusB, radius, length, radialSegments, 1);
  g.translate(0, length / 2, 0);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize()));
  g.translate(va.x, va.y, va.z);
  return g;
}

/** Linear interpolation helper for layout math. */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
