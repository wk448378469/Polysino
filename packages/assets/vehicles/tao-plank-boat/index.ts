import { Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, loft, resolveParams, rod, surfaceDisc, surfaceRibbon, triMesh,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tao-plank-boat', version: '0.3.0', category: 'vehicles', ethnicGroups: ['gaoshan'],
  name: { zh: '达悟人拼板舟', en: 'Tao plank boat' },
  summary: {
    zh: '台湾兰屿的达悟人（旧称雅美人）用一块块弧形木板拼合渔舟，全船不用一根铁钉。不同大小的船用板数量有别。船头船尾同样高高翘起，几乎直立。雕纹船用红、白、黑三色彩绘，下水时举行仪式。未雕刻的白船不举行这种仪式。',
    en: 'The Tao people of Orchid Island, Taiwan, once known as the Yami, join curved planks into fishing boats without a single iron nail. The plank count varies with the size of the boat. Bow and stern sweep up alike, almost to the vertical. Carved boats are painted red, white and black and launched with a ceremony. Plain white boats are launched without this rite.',
  },
  tags: ['台湾', '兰屿', '达悟', '雅美', '渔舟', '飞鱼', '木舟', 'Taiwan', 'Orchid Island', 'Yami', 'fishing boat', 'canoe'],
  dimensions: [7.036, 2.228, 4.467], triangleBudget: 2000, license: 'CC-BY-4.0',
  etiquette: {
    zh: '拼板舟与飞鱼季、下水仪式相连，雕绘的船尤其郑重。请不要当作滑稽或可随意毁坏的道具。',
    en: 'These boats belong with the flying-fish season and with launching rites, above all the carved ones. Please do not use them as comic or disposable props.',
  },
};

export const params = defineParams({
  size: {
    type: 'choice', options: ['large', 'small'], default: 'large', affects: 'geometry',
    label: { zh: '船型', en: 'Size' },
    optionLabels: { large: { zh: '大船', en: 'Large boat' }, small: { zh: '小船', en: 'Small boat' } },
    describe: { zh: '大船按十人船，长约 7 米、五对桨；小船按三人船，长约 3 米。', en: 'The large boat follows the ten-person type, about 7 m long with five pairs of oars. The small one is a three-person boat of about 3 m.' },
  },
  painted: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '纹饰', en: 'Painted patterns' },
    describe: { zh: '沿船舷和船首尾竖边的齿纹、两端的船眼纹、中间的折线（大船）或人形卷纹（小船），以及船底和舱内的红色。关闭后为没有纹饰的白船。', en: 'Toothed bands along the gunwales and upright ends, the eyes of the boat, a zigzag (large boat) or scrolled figures (small boat) between them, and red below and inside. Turn off for an undecorated white boat.' },
  },
  oars: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '船桨', en: 'Oars' },
    describe: { zh: '架在船舷上的长木桨，靠在缠绳的桨柱旁。', en: 'Long wooden oars resting on the gunwales beside rope-wrapped posts.' },
  },
  whiteColor: { type: 'color', default: '#ece6d8', label: { zh: '白色', en: 'White' }, describe: { zh: '取自贝壳灰的白。', en: 'White, traditionally from shell lime.' } },
  redColor: { type: 'color', default: '#9c3527', label: { zh: '红色', en: 'Red' }, describe: { zh: '取自红土的红。', en: 'Red, traditionally from earth.' } },
  blackColor: { type: 'color', default: '#25211f', label: { zh: '黑色', en: 'Black' }, describe: { zh: '取自锅底炭黑的黑。', en: 'Black, traditionally from pot soot.' } },
});

export type PlankBoatParams = ParamValues<typeof params>;
export const presets = {
  large: {}, small: { size: 'small' }, white: { painted: false },
} satisfies Record<string, Partial<PlankBoatParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  large: { zh: '大船', en: 'Large boat' }, small: { zh: '小船', en: 'Small boat' }, white: { zh: '白船', en: 'White boat' },
};

export function createAsset(input: Partial<PlankBoatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('white', p.whiteColor).zone('red', p.redColor).zone('black', p.blackColor).zone('wood', '#a8784a');
  const big = p.size === 'large';
  const L = big ? 7 : 3, H = big ? 2.15 : 1.12, mid = big ? .84 : .42, beam = big ? 1.5 : .8;

  // t runs bow to stern (-1..1), v from the keel to the gunwale (0..1).
  // The gunwale stays level amidships, then sweeps up to a tall, nearly upright end.
  const span = (t: number) => {
    const k = Math.abs(t), low = .05 * H * k ** 4;
    return [low, mid + (H - mid) * k ** 6 - low] as const;
  };
  const hull = (t: number, v: number, inset = 0): Vector3Tuple => {
    const k = Math.abs(t), [low, rise] = span(t);
    const half = Math.max(0, beam / 2 * (1 - k ** 2.6) - inset);
    return [t * L / 2 * (1 - .2 * (1 - v) ** 5), low + rise * v + inset * .8 * (1 - v), half * Math.sin(Math.pow(v, .7) * Math.PI / 2 * .94)];
  };
  const ks = [.24, .46, .62, .745, .885, .955, 1];
  const ts = [...ks.map((k) => -k).reverse(), 0, ...ks];
  // Rows of the painted side: red up to a level line, white, then the patterned edge.
  const edge = big ? .15 : .085;
  const rows = (t: number) => {
    const [low, rise] = span(t), red = Math.max(.02, (mid * .46 - low) / rise), band = 1 - edge * (1 + 1.2 * Math.abs(t) ** 8) / rise;
    return [0, red * .45, red, band - edge * .28 / rise, band, 1];
  };
  const paint: Record<'white' | 'red' | 'black', Vector3Tuple[][]> = { white: [], red: [], black: [] };
  const inside: Vector3Tuple[][] = [], rail: Vector3Tuple[][] = [];
  for (const side of [1, -1]) {
    const on = (t: number, v: number, inset = 0): Vector3Tuple => { const [x, y, z] = hull(t, v, inset); return [x, y, z * side]; };
    const face = (list: Vector3Tuple[][], q: Vector3Tuple[]) => {
      const add = (i: number, j: number, k: number) => list.push(side > 0 ? [q[i]!, q[j]!, q[k]!] : [q[i]!, q[k]!, q[j]!]);
      add(0, 1, 2);
      if (q.length > 3) add(0, 2, 3);
    };
    const mix = (a: Vector3Tuple, c: Vector3Tuple, k: number) => new Vector3(...a).lerp(new Vector3(...c), k).toArray();
    // Teeth share the edges of the strip, so the pattern is the plank itself.
    const teeth = (A: Vector3Tuple, B: Vector3Tuple, C: Vector3Tuple, D: Vector3Tuple, n: number) => {
      for (let k = 0; k < n; k++) {
        const [a, c, d, e] = [mix(A, B, k / n), mix(A, B, (k + 1) / n), mix(D, C, (k + 1) / n), mix(D, C, k / n)], m = mix(e, d, .5);
        face(paint.black, [a, c, m]);
        face(paint.white, [a, m, e]);
        face(paint.white, [c, d, m]);
      }
    };
    for (let i = 0; i < ts.length - 1; i++) {
      const [t0, t1] = [ts[i]!, ts[i + 1]!], [v0, v1] = [rows(t0), rows(t1)];
      const tip = i === 0 || i === ts.length - 2;
      for (let s = 0; s < 5; s++) {
        const [A, B, C, D] = [on(t0, v0[s]!), on(t1, v1[s]!), on(t1, v1[s + 1]!), on(t0, v0[s + 1]!)];
        const turn = t1 <= 0 ? [B, C, D, A] : [A, B, C, D];
        if (!p.painted) face(paint.white, turn);
        else if (s < 2 || s === 3) face(paint.red, turn);
        else if (s === 4) teeth(A, B, C, D, tip ? 2 : 4);
        // The same teeth climb the upright edge of bow and stern.
        else if (tip) { if (i) teeth(B, C, D, A, 8); else teeth(D, A, B, C, 8); }
        else face(paint.white, turn);
      }
      for (const [a, c] of [[0, .4], [.4, 1]] as const) face(inside, [on(t1, a, .03), on(t0, a, .03), on(t0, c, .03), on(t1, c, .03)]);
      face(rail, [on(t0, 1), on(t1, 1), on(t1, 1, .03), on(t0, 1, .03)]);
    }
  }
  b.add('hull_white', triMesh(paint.white), 'white');
  if (p.painted) {
    b.add('hull_red', triMesh(paint.red), 'red');
    b.add('hull_black', triMesh(paint.black), 'black');
  }
  b.add('hull_inside', triMesh(inside), p.painted ? 'red' : 'wood', { shade: .8 });
  b.add('gunwales', triMesh(rail), p.painted ? 'black' : 'wood');
  // One timber runs down the bow, along the keel and up the stern.
  const w = big ? 1 : .6;
  const post = (k: number) => [1, .45, .2, .08].map((v) => { const [x, y] = hull(k, v); return [x, y + (v === 1 ? .05 : 0), v === 1 ? .018 : .032] as const; });
  const bottom = [-.97, -.7, 0, .7, .97].map((t) => { const [x, y] = hull(t, 0); return [x, y + .005, .032] as const; });
  b.add('keel_and_stems', loft([...post(-1), ...bottom, ...post(1).reverse()].map(([x, y, ry]) => ({ at: [x, y, 0] as Vector3Tuple, rx: Math.max(.022, ry * 1.1) * w, ry: ry * w })), { rect: true, side: [0, 0, 1] }), p.painted ? 'red' : 'wood', { shade: .92 });

  if (p.painted) {
    const r = big ? .2 : .1;
    // Clip the motif to the real plank facets. Flat disks would stand clear of
    // the swept ends and disappear into the hull when viewed along the rail.
    const rings: ['black' | 'white' | 'red', number, number, number][] = [['black', 1, 12, 1], ['white', .87, 12, 1], ['red', .84, 16, .72], ['white', .5, 8, 1], ['black', .38, 8, 1], ['white', .22, 6, 1]];
    const eye = .815, [, , red, line] = rows(eye) as [number, number, number, number];
    const [low, rise] = span(eye), [cx, cy] = [hull(eye, .4)[0], low + rise * red + r * 1.25];
    if (cy + r > low + rise * line) throw new Error('the boat eye must fit the white field');
    const facets = Object.values(paint).flat().filter(t =>
      t.some(p => p[0] > cx - r && p[2] > 0) && t.some(p => p[0] < cx + r));
    rings.forEach(([zone, k, sides, star], i) => {
      const motif: Vector3Tuple[][] = [];
      const rim = (j: number) => {
        const a = j / sides * 2 * Math.PI, d = r * k * (j % 2 ? star : 1);
        return new Vector3(cx + d * Math.cos(a), cy + d * Math.sin(a), 0);
      };
      for (const face of facets) {
        const [a, b, c] = face.map(p => new Vector3(...p)) as [Vector3, Vector3, Vector3];
        const normal = b.clone().sub(a).cross(c.clone().sub(a));
        if (normal.z <= 0) continue;
        for (let j = 0; j < sides; j++) {
          let poly = [new Vector3(cx, cy, 0), rim(j), rim(j + 1)];
          for (const [u, v] of [[a, b], [b, c], [c, a]] as const) {
            const edge = (p: Vector3) => (v.x - u.x) * (p.y - u.y) - (v.y - u.y) * (p.x - u.x);
            poly = poly.flatMap((p, m) => {
              const q = poly[(m + 1) % poly.length]!, d = edge(p), e = edge(q);
              const points = d >= 0 ? [p] : [];
              if ((d >= 0) !== (e >= 0)) points.push(p.clone().lerp(q, d / (d - e)));
              return points;
            });
          }
          for (const p of poly) p.z = normal.dot(a.clone().sub(p)) / normal.z + .0006 * (i + 1);
          for (let m = 2; m < poly.length; m++) {
            for (const end of [-1, 1]) for (const side of [-1, 1]) {
              const t = [poly[0]!, poly[m - 1]!, poly[m]!].map((p): Vector3Tuple => [end * p.x, p.y, side * p.z]);
              motif.push(side === end ? t : t.reverse());
            }
          }
        }
      }
      b.add('eye_ring_' + (i + 1), triMesh(motif), zone);
    });
  }
  // Everything inside is measured on the straight plank edges between the frames.
  const along = (t: number, row: number): Vector3Tuple => {
    const i = Math.max(1, ts.findIndex(v => v >= t)), a = ts[i - 1]!, c = ts[i]!;
    const at = (q: number) => new Vector3(...hull(q, row === 5 ? 1 : rows(q)[row]!));
    return at(a).lerp(at(c), (t - a) / (c - a)).toArray();
  };
  if (p.painted) {
    // The white field between the eyes: x in meters from the middle, f from the red line up to the band.
    const field = (side: number): SurfacePoint => (x, f) => {
      const t = side * x * 2 / L, [a, c] = [along(t, 2), along(t, 3)];
      return [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, (a[2] + (c[2] - a[2]) * f) * side];
    };
    if (big) {
      // The line also bends where it crosses a frame, so that it stays on the planks.
      const step = 4.5 / 26, zig = (x: number) => { const u = Math.abs(((x / step + 13) % 2 + 2) % 2 - 1); return .78 - .58 * u; };
      const xs = [...Array.from({ length: 27 }, (_, i) => (i - 13) * step), ...ts.map(t => t * L / 2).filter(x => Math.abs(x) < 2.2 && x)].sort((q, r) => q - r);
      b.add('zigzag', combine([1, -1].map((side) => surfaceRibbon(field(side), xs.map((x) => [x, zig(x)] as const), .04, .0038))), 'black');
    } else {
      // Little figures: a stem with a round head, and two arms that end in scrolls.
      const at = [-.92, -.56, .56, .92];
      const lines = [1, -1].flatMap((side) => at.flatMap((x) => [
        surfaceRibbon(field(side), [[x, .12], [x, .8]], .009, .003),
        ...[-1, 1].map((k) => surfaceRibbon(field(side), ([[0, .3], [.022, .36], [.044, .52], [.04, .7], [.024, .7], [.026, .56]] as const).map(([dx, f]) => [x + k * dx, f] as const), .008, .003)),
        surfaceDisc(field(side), x, .84, .011, .003, 6),
      ]));
      b.add('figures', combine(lines), 'black');
      b.add('figure_bodies', combine([1, -1].flatMap((side) => at.map((x) => surfaceDisc(field(side), x, .22, .016, .0045, 4)))), 'red');
    }
  }
  const seats = big ? [-.6, -.36, -.12, .12, .36] : [-.18];
  const half = big ? .1 : .07;
  b.add('thwarts', combine([...seats, big ? .6 : .3].map((t) => {
    const [x, y] = along(t, 3), z = Math.min(along(t - half * 2 / L, 3)[2], along(t + half * 2 / L, 3)[2]) - .02;
    return box([half * 2, .03, z * 2], [x, y, 0]);
  })), p.painted ? 'red' : 'wood');
  if (p.oars) {
    // One pair of oars to a thwart. Each is lashed to a post standing on the gunwale.
    const oars: BufferGeometry[] = [], posts: BufferGeometry[] = [];
    const k = big ? 1 : .72, slope = big ? .5 : .32;
    for (const t of seats) for (const side of [1, -1]) {
      const [x, y, z] = along(t + (big ? .06 : .16), 5);
      const [w, out] = [.024 * k, 1.5 * k];
      const at = (d: number): Vector3Tuple => [x + d * .28, y + w * .95 - d * slope, (z - .015 + d) * side];
      oars.push(loft([
        { at: at(big ? -.62 : -.3), rx: w, ry: w }, { at: at(.75 * k), rx: w * .9, ry: w * .9 },
        { at: at(1.12 * k), rx: .066 * k, ry: .013 }, { at: at(out), rx: .014, ry: .008 },
      ], { rect: true, side: [1, 0, 0] }));
      posts.push(rod([x - w - .02, y - .03, (z - .015) * side], [x - w - .02, y + .2 * k, (z - .015) * side], .028 * k, 3));
    }
    b.add('oars', combine(oars), 'wood', { shade: 1.12 });
    b.add('oar_posts', combine(posts), 'white', { shade: .9 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
