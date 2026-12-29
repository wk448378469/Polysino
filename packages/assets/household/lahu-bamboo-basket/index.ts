/**
 * Lahu bamboo weaving (拉祜族竹编): a square-footed basket patterned with nested
 * diamonds, or a flat shoulder bag in red and black twill.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. One side of the basket faces +Z.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, clothBand, combine, defineParams, lerp, quadMesh, resolveParams, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'lahu-bamboo-basket', version: '0.1.1', category: 'household', ethnicGroups: ['lahu'],
  name: { zh: '拉祜族竹编', en: 'Lahu bamboo weaving' },
  summary: {
    zh: '云南澜沧的拉祜族人把细篾染黑，和本色的篾条交错着编，篓身上就长出一层套一层的菱形。篓底是方的，口是圆的，口沿另编一圈素边。同样的手艺也编挎包，红黑斜纹，扁扁的一个，连背带都是竹篾编的。',
    en: 'In Lancang, Yunnan, Lahu weavers pass blackened splints through plain ones until diamonds nest inside diamonds. The basket starts from a square foot and ends in a round mouth with a plain woven edge. The same craft makes a flat shoulder bag in red and black twill, its strap woven from bamboo too.',
  },
  tags: ['云南', '澜沧', '竹编', '篾', '菱纹', '挎包', '背篓', 'Yunnan', 'Lancang', 'bamboo', 'basketry', 'diamond', 'bag', 'weaving'],
  dimensions: [0.159, 0.134, 0.169], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', options: ['basket', 'bag'], default: 'basket', affects: 'geometry',
    label: { zh: '式样', en: 'Form' },
    optionLabels: { basket: { zh: '竹篓', en: 'Basket' }, bag: { zh: '竹挎包', en: 'Shoulder bag' } },
    describe: { zh: '方底圆口的竹篓，或挂在架上的扁挎包。', en: 'A basket with a square foot and round mouth, or a flat bag hung on a stand.' },
  },
  size: {
    type: 'range', default: 1, min: .8, max: 1.6, step: .05, affects: 'geometry',
    label: { zh: '大小', en: 'Size' },
    describe: { zh: '整体放大或缩小。默认竹篓高约 15 厘米，挎包身高约 29 厘米。', en: 'Scales the whole piece. By default the basket is about 15 cm high and the body of the bag about 29 cm.' },
  },
  bambooColor: { type: 'color', default: '#c79a63', label: { zh: '本色篾', en: 'Plain splints' }, describe: { zh: '没有染色的篾条；挎包上是暗红的篾。', en: 'Undyed splints, or the dark red ones of the bag.' } },
  dyedColor: { type: 'color', default: '#1f1a1b', label: { zh: '染黑的篾', en: 'Black splints' }, describe: { zh: '编出花纹的黑篾。', en: 'Black splints that draw the pattern.' } },
});

export type LahuBambooParams = ParamValues<typeof params>;
export const presets = {
  basket: {}, bag: { form: 'bag', bambooColor: '#9a3f24' }, natural: { bambooColor: '#dcc18a', dyedColor: '#6b3d22' },
} satisfies Record<string, Partial<LahuBambooParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  basket: { zh: '菱纹竹篓', en: 'Diamond basket' }, bag: { zh: '竹挎包', en: 'Shoulder bag' }, natural: { zh: '浅色竹篓', en: 'Pale basket' },
};

const TAU = Math.PI * 2, THICK = .0022;

export function createAsset(input: Partial<LahuBambooParams> = {}) {
  const p = resolveParams(params, input), bag = p.form === 'bag';
  const b = new AssetBuilder(meta.id).zone('bamboo', p.bambooColor).zone('dyed', p.dyedColor).zone('cord', '#d8c7a0').zone('stand', '#6f4a30');
  const N = bag ? 48 : 64, ROWS = 16, H = bag ? .29 : .134, lift = bag ? .1 : 0;
  /** Weaving stops here; a plain edge finishes the mouth. */
  const EDGE = bag ? .965 : .87;

  /** Column u (0..N) at height v (0..1), pushed out by off. */
  const wall = (u: number, v: number, off = 0): Vector3Tuple => {
    const w = ((u % N) + N) % N;
    if (bag) {
      // Two flat faces that part a little at the mouth.
      const front = w < N / 2, f = front ? w / (N / 2) : 2 - w / (N / 2), s = 1 - (2 * f - 1) ** 2;
      const x = lerp(1, -1, f) * lerp(.13, .112, v), z = (lerp(.006, .021, v) * Math.sqrt(s) + off * (s ? 1 : 0)) * (front ? 1 : -1);
      return [x + (s ? 0 : Math.sign(x) * off), v * H + lift, z];
    }
    const t = (w / N) * 4, k = Math.floor(t), f = t - k, a = Math.PI / 4 + (t * TAU) / 4;
    const corner = (n: number) => [Math.cos(Math.PI / 4 + (n * TAU) / 4), Math.sin(Math.PI / 4 + (n * TAU) / 4)] as const;
    const [x0, z0] = corner(k), [x1, z1] = corner(k + 1), foot = .0565, mouth = .078;
    // Corners stand on the ground; the sides of the foot arch between them.
    const base = [lerp(x0, x1, f) * foot, lerp(z0, z1, f) * foot] as const, g = Math.min(1, v / EDGE);
    const y = lerp(.007 * 4 * f * (1 - f), H, v);
    return [lerp(base[0], Math.cos(a) * mouth, g) + Math.cos(a) * off, y, lerp(base[1], Math.sin(a) * mouth, g) + Math.sin(a) * off];
  };
  type Quad = Vector3Tuple[];
  const patch = (u0: number, u1: number, v0: number, v1: number, off: number, inward = false): Quad => {
    const q = [wall(u1, v0, off), wall(u0, v0, off), wall(u0, v1, off), wall(u1, v1, off)];
    // Columns run counterclockwise seen from +Y on the bag and clockwise on the basket.
    return inward ? q.reverse() : q;
  };
  const ring = (step: number, v0: number, v1: number, off: number, inward = false) =>
    Array.from({ length: N / step }, (_, i) => patch(i * step, (i + 1) * step, v0, v1, off, inward));

  const v = (r: number) => (r / ROWS) * EDGE;
  const black: Vector3Tuple[][] = [];
  if (bag) {
    // Twill that turns round at the middle of each face.
    for (let r = 0; r < ROWS; r++) for (let i = 0; i < N; i++) {
      if (((i < N / 4 || (i >= N / 2 && i < N * .75) ? i : N * 2 - 1 - i) + r) % 3 === 0) black.push(patch(i, i + 1, v(r), v(r + 1), .0006));
    }
  } else {
    // Nested diamonds round the four corners and the middle of each side: black
    // where (columns from the axis) + (rows from the center) falls in an even unit.
    const PU = 8, PV = 4;
    for (let col = 0; col < N; col += 2) for (let half = 0; half < ROWS / PV; half++) for (let c = 0; c < PU + PV; c += 2) {
      const odd = Math.floor(col / PU) % 2 === 1, a = odd ? PU - (col % PU) : col % PU, z = odd ? a - 2 : a + 2;
      let poly: [number, number][] = [[0, c - a], [2, c - z], [2, c + 1 - z], [0, c + 1 - a]];
      for (const [limit, sign] of [[0, 1], [PV, -1]] as const) {
        const inside = (q: [number, number]) => (q[1] - limit) * sign >= -1e-9;
        poly = poly.flatMap((q, i): [number, number][] => {
          const n = poly[(i + 1) % poly.length]!, out: [number, number][] = inside(q) ? [q] : [];
          if (inside(q) !== inside(n)) { const t = (limit - q[1]) / (n[1] - q[1]); out.push([lerp(q[0], n[0], t), limit]); }
          return out;
        });
      }
      const flat = half % 2 === 1;
      const pts = poly.map(([x, y]) => wall(col + x, v(half * PV + (flat ? PV - y : y)), .0013));
      // Fan the clipped strip; flipping it upside down also flips its winding.
      for (let k = 1; k + 1 < pts.length; k++) {
        const area = (poly[k]![0] - poly[0]![0]) * (poly[k + 1]![1] - poly[0]![1]) - (poly[k + 1]![0] - poly[0]![0]) * (poly[k]![1] - poly[0]![1]);
        if (Math.abs(area) > 1e-6) black.push((area > 0) === flat ? [pts[0]!, pts[k]!, pts[k + 1]!] : [pts[0]!, pts[k + 1]!, pts[k]!]);
      }
    }
  }
  const cuts = bag ? [0, .5, 1] : [0, .1, .24, .4, .56, .76, 1];
  b.add('body', quadMesh(cuts.slice(1).flatMap((top, k) => ring(bag ? 1 : 2, EDGE * cuts[k]!, EDGE * top, 0))), 'bamboo');
  b.add('pattern', bag ? quadMesh(black) : triMesh(black as [Vector3Tuple, Vector3Tuple, Vector3Tuple][]), 'dyed');
  b.add('lining', quadMesh([...ring(2, .06, EDGE * .5, -THICK, true), ...ring(2, EDGE * .5, EDGE, -THICK, true)]), 'bamboo', { shade: .55 });
  const floor = (at: number, off: number, down: boolean) => {
    const q = Array.from({ length: N / 2 }, (_, i) => wall(i * 2, at, off));
    const c: Vector3Tuple = [0, q.reduce((s, x) => s + x[1], 0) / q.length, 0];
    return triMesh(q.map((x, i) => (down ? [x, q[(i + 1) % q.length]!, c] : [q[(i + 1) % q.length]!, x, c])));
  };
  b.add('floor', floor(.06, -THICK, false), 'bamboo', { shade: .5 });
  b.add('underside', floor(0, 0, true), 'bamboo', { shade: .7 });
  const lip = bag ? .0008 : .0016;
  b.add('edge', quadMesh([
    ...ring(2, EDGE, 1, lip), ...ring(2, EDGE, 1, -THICK - .0006, true),
    ...Array.from({ length: N / 2 }, (_, i): Quad => [wall(i * 2 + 2, 1, lip), wall(i * 2, 1, lip), wall(i * 2, 1, -THICK - .0006), wall(i * 2 + 2, 1, -THICK - .0006)]),
    ...Array.from({ length: N / 2 }, (_, i): Quad => [wall(i * 2, EDGE, lip), wall(i * 2 + 2, EDGE, lip), wall(i * 2 + 2, EDGE, -THICK - .0006), wall(i * 2, EDGE, -THICK - .0006)]),
  ]), bag ? 'dyed' : 'bamboo', { shade: bag ? 1.3 : .92 });

  if (bag) {
    // The strap rises from both ends of the mouth and hangs over a peg.
    const top = H + lift + .27, x0 = wall(0, .93)[0];
    const pts: [Vector3Tuple, Vector3Tuple][] = ([[-x0 - .001, H * .9 + lift], [-x0 + .004, H + lift + .02], [-.022, top - .03], [-.0125, top - .004], [0, top + .0028], [.0125, top - .004], [.022, top - .03], [x0 - .004, H + lift + .02], [x0 + .001, H * .9 + lift]] as const)
      .map(([x, y]) => [[x, y, 0], [0, 0, 1]]);
    b.add('strap', clothBand(pts, .008, .0011), 'bamboo', { shade: .8 });
    b.add('strap_ties', combine([-1, 1].map(k => combine([
      box([.006, .014, .02], [k * (x0 + .0005), H * .92 + lift, 0]), rod([k * (x0 + .003), H * .92 + lift, .004], [k * (x0 + .012), H * .68 + lift, .008], .0016, 4),
    ]))), 'cord', { shade: .7 });
    const back = -.075;
    b.add('stand', combine([
      box([.2, .018, .19], [0, .009, -.02]), box([.02, top + .02, .02], [0, (top + .02) / 2, back]),
      rod([0, top - .0095, back], [0, top - .0095, .02], .0115, 8),
    ]), 'stand');
  } else {
    b.add('foot_ties', combine([0, 1, 2, 3].map(k => { const [x, , z] = wall(k * 16, 0); return box([.009, .006, .009], [x * .97, .003, z * .97]); })), 'cord');
    // Two small cord loops take a carrying string.
    b.add('loops', combine([8, 40].map(u => {
      const q = [wall(u, .8, 0), wall(u, .78, .009), wall(u, .71, .011), wall(u, .68, 0)];
      return combine(q.slice(1).map((w, i) => rod(q[i]!, w, .0013, 4)));
    })), 'cord');
  }
  b.scale(p.size);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
