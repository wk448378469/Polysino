import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
import { loft } from './geometry2.ts';

/**
 * Helpers for towers and pavilions built from regular polygons (drum towers,
 * bridge pavilions, pagoda-like roofs). Sizes are apothems (center to the
 * middle of a side); a flat side faces +Z.
 */

/** Corner `i` of a regular polygon with apothem `a`; corner 0 is left of +Z. */
export function polygonCorner(sides: number, i: number, a: number, y: number): Vector3Tuple {
  const r = a / Math.cos(Math.PI / sides);
  const ang = ((i - 0.5) / sides) * Math.PI * 2;
  return [Math.sin(ang) * r, y, Math.cos(ang) * r];
}

/** Point at fraction `t` along side `i` (from corner i to corner i + 1). */
export function polygonSide(sides: number, i: number, t: number, a: number, y: number): Vector3Tuple {
  const p = polygonCorner(sides, i, a, y);
  const q = polygonCorner(sides, i + 1, a, y);
  return [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t];
}

/** Quads from lists of four corners, each facing the side it winds counter-clockwise from. */
export function quadMesh(list: readonly (readonly Vector3Tuple[])[]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(list.flat(2)), 3));
  g.setIndex(list.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map((k) => i * 4 + k)));
  return g;
}

export interface PolygonEaveOptions {
  sides: number;
  /** Apothem at the eave edge and at the top (inner) edge. */
  outer: number;
  inner: number;
  /** Height of the eave edge and of the inner edge. */
  y0: number;
  y1: number;
  /** How far the corners turn up. */
  lift?: number;
  /** Depth of the eave board. */
  board?: number;
  /** Radius of the corner ridges, which end in upturned tips; 0 = none. */
  ridge?: number;
}

/**
 * One roof tier: the sloping ring of tiles, the board along its edge, the
 * underside and the corner ridges, as separate geometries so each can take its
 * own color zone. Corners turn up over the outer fifth of every side.
 */
export function polygonEave(o: PolygonEaveOptions) {
  const lift = o.lift ?? 0;
  const board = o.board ?? 0.1;
  const n = o.sides;
  const tiles: Vector3Tuple[][] = [];
  const boards: Vector3Tuple[][] = [];
  const soffit: Vector3Tuple[][] = [];
  const ts = lift ? [0, 0.2, 0.8, 1] : [0, 1];
  // Corners sit a little further out than the sides, as the eave curves.
  const rim = (i: number, t: number, dy: number): Vector3Tuple => {
    const c = t === 0 || t === 1;
    return polygonSide(n, i, t, o.outer * (c && lift ? 1.03 : 1), o.y0 + (c ? lift : 0) + dy);
  };
  const yi = o.y0 + (o.y1 - o.y0) * 0.3;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < ts.length - 1; k++) {
      const [t0, t1] = [ts[k]!, ts[k + 1]!];
      tiles.push([rim(i, t0, 0), rim(i, t1, 0), polygonSide(n, i, t1, o.inner, o.y1), polygonSide(n, i, t0, o.inner, o.y1)]);
      if (board > 0) boards.push([rim(i, t0, -board), rim(i, t1, -board), rim(i, t1, 0), rim(i, t0, 0)]);
    }
    // Follow all four vertices under a lifted board. A single quad would
    // bridge the raised corners and leave the middle of the fascia open.
    const left = polygonSide(n, i, 0, o.inner, yi);
    const right = polygonSide(n, i, 1, o.inner, yi);
    if (lift) {
      const a = rim(i, .2, -board), b = rim(i, .8, -board);
      soffit.push([a, rim(i, 0, -board), left, left], [b, a, left, right],
        [rim(i, 1, -board), b, right, right]);
    } else soffit.push([rim(i, 1, -board), rim(i, 0, -board), left, right]);
  }
  const ridges: BufferGeometry[] = [];
  const r = o.ridge ?? 0;
  if (r > 0) {
    for (let i = 0; i < n; i++) {
      // Seat the triangular hip ridge in the tiles along its lower edge.
      const top = polygonCorner(n, i, o.inner, o.y1 + r * .2);
      const eave = rim(i, 0, r * .2);
      const tip = polygonCorner(n, i, o.outer * (1.03 + (lift ? 0.07 : 0.02)), o.y0 + lift * 1.6 + r * 2.5);
      ridges.push(loft([{ at: top, rx: r, ry: r }, { at: eave, rx: r, ry: r }, { at: tip, rx: r * 0.6, ry: r * 0.9 }], { sides: 3, side: [0, 1, 0], capStart: false, capEnd: false }));
    }
  }
  return { tiles: quadMesh(tiles), board: board > 0 ? quadMesh(boards) : null, soffit: quadMesh(soffit), ridges };
}

export interface PolygonWallOptions {
  /** Faces point toward the center instead of away from it. */
  inward?: boolean;
  /** Keep only these sides. */
  keep?: (side: number) => boolean;
}

/**
 * A band of quads around a regular polygon, from apothem a0 at y0 to a1 at y1:
 * a wall (a0 = a1), a flared or battered band, or, with y0 = y1, a flat ring
 * facing up (a0 > a1).
 */
export function polygonWall(sides: number, a0: number, a1: number, y0: number, y1: number, opts: PolygonWallOptions = {}): BufferGeometry {
  const list: Vector3Tuple[][] = [];
  for (let i = 0; i < sides; i++) {
    if (opts.keep && !opts.keep(i)) continue;
    const q = [polygonCorner(sides, i, a0, y0), polygonCorner(sides, i + 1, a0, y0), polygonCorner(sides, i + 1, a1, y1), polygonCorner(sides, i, a1, y1)];
    list.push(opts.inward ? [q[1]!, q[0]!, q[3]!, q[2]!] : q);
  }
  return quadMesh(list);
}

/** A flat regular polygon facing up (or down). */
export function polygonCap(sides: number, a: number, y: number, down = false): BufferGeometry {
  const pos = [0, y, 0, ...Array.from({ length: sides }, (_, i) => polygonCorner(sides, i, a, y)).flat()];
  const idx: number[] = [];
  for (let i = 0; i < sides; i++) {
    const [p, q] = [1 + i, 1 + ((i + 1) % sides)];
    idx.push(...(down ? [0, q, p] : [0, p, q]));
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  return g;
}
