import type { BufferGeometry, Vector3Tuple } from 'three';
import type { AssetBuilder } from './builder.ts';
import { box, extrudeShape, lathe, rod, shapeFrom, type Point2 } from './geometry.ts';
import { combine, loft } from './geometry2.ts';
import { quadMesh } from './roofs.ts';
import { triMesh } from './surfaces.ts';

/**
 * A flat-bodied, four-string plucked lute that stands on its tail. The front of
 * the soundboard lies on z = 0. Measurements are in meters.
 */
export interface LuteSpec {
  /** Body outline, counter-clockwise, with its lowest point near y = 0. */
  outline: readonly Point2[];
  depth: number;
  /** Round openings cut through the soundboard: x, y, radius. */
  holes?: readonly (readonly [number, number, number])[];
  /** Round openings cut through the back. */
  backHoles?: readonly (readonly [number, number, number])[];
  /** Where the neck leaves the body. */
  shoulder: number;
  /** Height of the nut. */
  nut: number;
  /** Half-width of the neck at the shoulder and at the nut. */
  neck: readonly [number, number];
  neckDepth: number;
  /** Half-round behind instead of square. */
  roundNeck?: boolean;
  /** Head outline relative to the nut, counter-clockwise. */
  head: readonly Point2[];
  headDepth: number;
  /** The string slot runs right through the head: half-width and length. */
  slot: readonly [number, number];
  /** Backward tilt of the head in radians. */
  tilt?: number;
  bridge: number;
  tail: number;
  frets?: readonly number[];
  pegLength?: number;
  /** Full, egg-shaped pegs instead of flat ones. */
  plumpPegs?: boolean;
  /** Zone names. `face` is the soundboard or skin. */
  zones: { wood: string; face: string; peg: string; string: string; trim: string };
}

const FRONT = 0.006;
const NUT = 0.0048;
const PEG = 0.0036;

/**
 * Adds the hollow body, soundboard, neck, slotted head, four pegs, tail, bridge,
 * nut and strings. Every string runs tail, bridge, nut, peg without a break.
 */
export function addLute(b: AssetBuilder, s: LuteSpec) {
  const z = s.zones;
  const ys = s.outline.map(([, y]) => y);
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const inner = s.outline.map(([x, y]) => [x * 0.88, cy + (y - cy) * 0.9] as Point2);
  const ft = 0.004;
  const hole = ([x, y, r]: readonly [number, number, number]) =>
    Array.from({ length: 6 }, (_, i): Point2 => [x + r * Math.cos(i * Math.PI / 3), y + r * Math.sin(i * Math.PI / 3)]);
  b.add('body_sides', extrudeShape(shapeFrom(s.outline, [inner]), s.depth - ft).translate(0, 0, -(s.depth + ft) / 2), z.wood);
  b.add('body_back', extrudeShape(shapeFrom(s.outline.map(([x, y]) => [x * 0.99, cy + (y - cy) * 0.99] as Point2), (s.backHoles ?? []).map(hole)), ft).translate(0, 0, -s.depth), z.wood, { shade: 0.85 });
  b.add('soundboard', extrudeShape(shapeFrom(s.outline, (s.holes ?? []).map(hole)), ft).translate(0, 0, -ft / 2), z.face);

  b.add('neck', s.roundNeck ? bowlShell([
    [s.shoulder - 0.02, s.neck[0], s.neckDepth], [s.nut + 0.001, s.neck[1], s.neckDepth],
  ], 6).translate(0, 0, FRONT) : loft([
    { at: [0, s.shoulder - 0.02, FRONT - s.neckDepth / 2], rx: s.neck[0], ry: s.neckDepth / 2 },
    { at: [0, s.nut + 0.001, FRONT - s.neckDepth / 2], rx: s.neck[1], ry: s.neckDepth / 2 },
  ], { rect: true }), z.wood, { shade: 1.08 });
  const [sw, sl] = s.slot;
  const tilted = (g: BufferGeometry) => g.translate(0, 0, -FRONT).rotateX(-(s.tilt ?? 0)).translate(0, s.nut, FRONT);
  // Leave room behind the nut for the shortest string to descend into the slot.
  const slot: Point2[] = [[-sw, 0.002], [sw, 0.002], [sw, sl], [-sw, sl]];
  b.add('head', tilted(extrudeShape(shapeFrom(s.head, [slot]), s.headDepth).translate(0, 0, FRONT - s.headDepth / 2)), z.wood);

  const pz = FRONT - s.headDepth / 2;
  const pegs: BufferGeometry[] = [], strings: BufferGeometry[] = [];
  const place = (y: number, dz: number): [number, number] => {
    const t = s.tilt ?? 0;
    return [s.nut + y * Math.cos(t) + dz * Math.sin(t), FRONT - y * Math.sin(t) + dz * Math.cos(t)];
  };
  const reach = Math.max(...s.head.map(([x]) => x));
  const len = s.pegLength ?? 0.05;
  const bridgeTop = 0.017;
  for (let i = 0; i < 4; i++) {
    // The outer strings go to the lower pegs so that no two strings cross.
    const side = i < 2 ? -1 : 1;
    const row = i === 0 ? 0 : i === 3 ? 1 : i === 1 ? 2 : 3;
    const y = 0.006 + (sl - 0.006) * (row + 0.7) / 4.4;
    pegs.push(tilted(combine([
      rod([-side * (sw + 0.004), y, pz], [side * (reach + 0.006), y, pz], PEG, 6),
      loft([
        { at: [side * (reach + 0.004), y, pz], rx: 0.004, ry: 0.004 },
        { at: [side * (reach + len * (s.plumpPegs ? 0.7 : 0.55)), y, pz], rx: s.plumpPegs ? 0.0105 : 0.0095, ry: s.plumpPegs ? 0.0105 : 0.0055 },
        { at: [side * (reach + len), y, pz], rx: 0.006, ry: s.plumpPegs ? 0.006 : 0.003 },
      ], { sides: 6, side: [0, 1, 0] }),
    ])));
    const k = (i - 1.5) / 1.5;
    const [ey, ez] = place(y, pz + PEG - FRONT);
    const path: Vector3Tuple[] = [
      [k * 0.012, s.tail, 0.006], [k * 0.017, s.bridge, bridgeTop],
      [k * (sw - 0.0012), s.nut, FRONT + NUT], [k * sw * 0.62, ey, ez],
    ];
    strings.push(combine(path.slice(1).map((p, j) => rod(path[j]!, p, 0.0008, 3))));
  }
  b.add('pegs', combine(pegs), z.peg);
  b.add('strings', combine(strings), z.string);
  b.add('nut', box([s.neck[1] * 2, 0.005, NUT + 0.001], [0, s.nut, FRONT + (NUT - 0.001) / 2]), z.trim);
  b.add('bridge', loft([
    { at: [0, s.bridge, -0.001], rx: 0.026, ry: 0.006 }, { at: [0, s.bridge, bridgeTop], rx: 0.022, ry: 0.0016 },
  ], { rect: true }), z.trim);
  b.add('tailpiece', box([0.036, 0.018, 0.011], [0, s.tail - 0.006, 0.0045]), z.peg);
  if (s.frets?.length) {
    const half = (y: number) => s.neck[0] + (s.neck[1] - s.neck[0]) * (y - s.shoulder) / (s.nut - s.shoulder);
    b.add('frets', combine(s.frets.map(y => box([half(y) * 2, 0.004, 0.0024], [0, y, FRONT + 0.0006]))), z.trim, { shade: 0.9 });
  }
}

/** A woven strap from the head down the player's back to the tail. */
export function luteStrap(top: number, bottom: number, back: number, bulge: number): BufferGeometry {
  const pts: Vector3Tuple[] = [
    [0.004, top, -back * 0.45], [bulge * 0.55, top - (top - bottom) * 0.12, -back - 0.012], [bulge, top - (top - bottom) * 0.42, -back - 0.02],
    [bulge * 0.92, top - (top - bottom) * 0.72, -back - 0.02], [bulge * 0.4, bottom + 0.012, -back - 0.008], [0, bottom + 0.012, -back + 0.004],
  ];
  return loft(pts.map(at => ({ at, rx: 0.014, ry: 0.0016 })), { rect: true, side: [0.6, 0.6, 0.4] });
}

/** A peg along +x, starting at x = 0 inside the wood, with an egg-shaped grip. */
export const eggPeg = (shaft: number, length: number, r: number, sides: number): BufferGeometry => lathe([
  [0, 0], [r * .26, 0], [r * .3, shaft], [r * .5, shaft + length * .1], [r, shaft + length * .48],
  [r * .85, shaft + length * .72], [r * .28, shaft + length * .9], [0, shaft + length],
], sides).rotateZ(-Math.PI / 2);

/** A small peg for a sympathetic string, with fewer faces. */
export const smallPeg = (): BufferGeometry => lathe([[0, 0], [.0018, 0], [.0024, .015], [.0068, .0235], [.0045, .031], [0, .036]], 4).rotateZ(-Math.PI / 2);

/** Cross-section of a lute bowl or neck: height, half-width, depth behind the flat front at z = 0. */
export type BowlRing = readonly [y: number, half: number, depth: number];

/**
 * A closed half-round shell with a flat front, built from rings listed bottom to top.
 * `open` leaves the front off; `inward` turns the faces round, for the inside of a hollow.
 */
export function bowlShell(rings: readonly BowlRing[], staves = 8, { open = false, inward = false } = {}): BufferGeometry {
  const turn = (q: Vector3Tuple[]) => inward ? q.reverse() : q;
  const loops = rings.map(([y, w, d]) => Array.from({ length: staves + 1 }, (_, i): Vector3Tuple => {
    const a = i / staves * Math.PI;
    return [Math.cos(a) * w, y, -Math.sin(a) * d];
  }));
  const cap = (q: Vector3Tuple[], up: boolean) => q.slice(2).map((_, i) => up ? [q[0]!, q[i + 1]!, q[i + 2]!] : [q[0]!, q[i + 2]!, q[i + 1]!]);
  return combine([
    quadMesh(loops.slice(1).flatMap((hi, r) => {
      const lo = loops[r]!;
      const back = hi.slice(1).map((_, i) => [lo[i]!, lo[i + 1]!, hi[i + 1]!, hi[i]!]);
      return (open ? back : [...back, [lo[staves]!, lo[0]!, hi[0]!, hi[staves]!]]).map(turn);
    })),
    triMesh([...cap(loops[0]!, false), ...cap(loops[loops.length - 1]!, true)].map(turn)),
  ]);
}

/** A T-shaped peg along +x, starting at x = 0 inside the wood. `bar` is the length of the crosspiece along y. With `girth` the crosspiece is a stout round bar of that radius. */
export const tPeg = (shaft: number, r: number, bar: number, girth = 0): BufferGeometry =>
  combine([rod([0, 0, 0], [shaft, 0, 0], r * 0.8, 4, r), girth
    ? rod([shaft, -bar / 2, 0], [shaft, bar / 2, 0], girth, 6)
    : box([r * 2.6, bar, r * 2.2], [shaft + r, 0, 0])]);

/** A flat plate with its back at z = `from`, for inlay and thin boards. */
export const plate = (outline: Point2[], from: number, thick: number): BufferGeometry =>
  extrudeShape(shapeFrom(outline), thick).translate(0, 0, from + thick / 2);

/**
 * Bone chips set in a dark band along the edge of a symmetric board. `right` is the
 * right half of the outline from foot to neck; the board's front is z = 0.
 */
export function chipBorder(right: readonly Point2[], inset: number, count: number): { band: BufferGeometry; chips: BufferGeometry } {
  const len = right.slice(1).map(([x, y], i) => Math.hypot(x - right[i]![0], y - right[i]![1])), total = len.reduce((u, v) => u + v, 0);
  const walk = (s: number): Point2 => {
    let i = 0;
    while (i < len.length - 1 && s > len[i]!) s -= len[i++]!;
    const [u, v] = [right[i]!, right[i + 1]!], f = s / len[i]!;
    return [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f];
  };
  const inward = (path: readonly Point2[]) => path.map(([x, y], i): Point2 => {
    const [u, v] = [path[Math.max(0, i - 1)]!, path[Math.min(path.length - 1, i + 1)]!], l = Math.hypot(v[0] - u[0], v[1] - u[1]);
    return [x - (v[1] - u[1]) / l * inset, y + (v[0] - u[0]) / l * inset];
  });
  const both = (q: Point2[], from: number, t: number) => [plate(q, from, t), plate(q.map(([x, y]): Point2 => [-x, y]).reverse(), from, t)];
  const outer = Array.from({ length: count + 1 }, (_, i) => walk(total * i / count * .985)), inner = inward(outer);
  return {
    band: combine(both([...right, ...inward(right).reverse()], -.0004, .0009)),
    chips: combine(outer.flatMap((s, i) => i % 2 || i === count ? [] : both([s, outer[i + 1]!, inner[i + 1]!, inner[i]!], -.0002, .0012))),
  };
}
