import type { Point2 } from './geometry.ts';

export interface BladeOutline {
  /** Blade length from the bolster to the point (m). */
  length: number;
  /** Maximum width (m). */
  width: number;
  /**
   * How far down the blade the back stays straight before curving to the
   * point (0..1). 1 = straight back to the tip, lower = clip/drop point.
   */
  backStraight?: number;
  /** Belly fullness of the cutting edge (0 = straight edge, 1 = very curved). */
  belly?: number;
  /** Width at the tang end relative to `width`. */
  heel?: number;
}

/**
 * Side outline of a knife blade in the X/Y plane: the bolster is at y = 0,
 * the point at y = length, the back on -X, the edge on +X.
 *
 * Shared by every knife asset; each ethnic tradition is its own asset with its
 * own blade proportions, sheath, fittings and way of wearing it.
 */
export function bladeOutline(o: BladeOutline): Point2[] {
  const { length: L, width: W } = o;
  const back = o.backStraight ?? 0.8;
  const belly = o.belly ?? 0.5;
  const heel = (o.heel ?? 0.85) * W;
  const pts: Point2[] = [];
  // Back (from heel to where it starts dropping), then curve to the point
  pts.push([-W / 2, 0], [-W / 2, L * back]);
  pts.push([-W / 2 + W * 0.25, L * (back + (1 - back) * 0.6)]);
  pts.push([-W / 2 + W * 0.45, L]);
  // Edge, from the point back down to the heel, bellied
  const n = 5;
  for (let i = 1; i <= n; i++) {
    const t = i / n; // 0 at point .. 1 at heel
    const y = L * (1 - t);
    const x = -W / 2 + W * 0.45 + (W * 0.55) * Math.pow(Math.sin((t * Math.PI) / 2), 1 - belly * 0.6);
    pts.push([Math.min(x, -W / 2 + heel), y]);
  }
  return pts;
}
