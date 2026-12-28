/**
 * De'ang water drum (德昂族水鼓): a hollowed log with a large and a small
 * skin, wetted through a hole in its side before playing.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center; the large skin faces +Z.
 */
import { Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, lerp, loft, quadMesh, resolveParams, rod,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'deang-water-drum', version: '0.1.0', category: 'instruments', ethnicGroups: ['deang'],
  name: { zh: '德昂族水鼓', en: 'De’ang water drum' },
  summary: {
    zh: '一段掏空的树干，一头大一头小，两端蒙皮，用皮条来回绷紧。敲之前从鼓身中间的小孔灌进清水，把鼓皮和木头润湿，再倒掉余水，声音就变得柔和低沉。德昂人在浇花节上跳水鼓舞：大鼓架起来，众人围着跳；小鼓挎在身前，边敲边跳。',
    en: 'A hollowed log with one large and one small end, both covered in hide and pulled tight with thongs. Before playing, water is poured through a small hole in the side to wet the skins and the wood, then drained. This gives the drum a soft, low voice. The De’ang dance to it at their water festival. The large drum stands on a frame with dancers circling it, and the small one hangs in front of the drummer.',
  },
  tags: ['云南', '德宏', '瑞丽', '芒市', '水鼓舞', '浇花节', 'Yunnan', 'Dehong', 'Ruili', 'drum', 'dance', 'festival', 'water'],
  dimensions: [1.021, 1.462, 1.141], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  size: {
    type: 'choice', options: ['large', 'small'], default: 'large', affects: 'geometry',
    label: { zh: '大小', en: 'Size' },
    optionLabels: { large: { zh: '大水鼓', en: 'Large drum' }, small: { zh: '小水鼓', en: 'Small drum' } },
    describe: { zh: '大水鼓放在木架上敲，小水鼓系着背带，挎在身前。', en: 'The large drum is played on a wooden stand. The small one has a strap and hangs in front of the drummer.' },
  },
  length: {
    type: 'range', default: 1.1, min: 1, max: 1.2, step: .05, unit: 'm', affects: 'geometry',
    label: { zh: '鼓长', en: 'Length' },
    describe: { zh: '文献里的鼓长多为 1 至 1.2 米。小水鼓约为这个数的一半。', en: 'Published lengths are mostly 1 to 1.2 m. The small drum is about half this figure.' },
  },
  mud: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '抹黄泥', en: 'Clay on the skin' },
    describe: { zh: '敲之前在鼓面中间抹一层黄泥，让鼓皮保持湿润。', en: 'Yellow clay is spread on the skin before playing to keep it damp.' },
  },
  mallet: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '鼓槌', en: 'Mallet' },
    describe: { zh: '布包头的木槌，放在鼓旁。', en: 'A wooden stick with a cloth-wrapped head, lying beside the drum.' },
  },
  bodyColor: { type: 'color', default: '#7d3a2a', label: { zh: '鼓身', en: 'Body' }, describe: { zh: '木鼓身的颜色。', en: 'The wooden body.' } },
  skinColor: { type: 'color', default: '#d2b384', label: { zh: '鼓皮', en: 'Skin' }, describe: { zh: '两端的牛皮。', en: 'The cowhide on both ends.' } },
  thongColor: { type: 'color', default: '#c3a577', label: { zh: '皮条', en: 'Thongs' }, describe: { zh: '绷鼓的皮条和箍圈。', en: 'The hide thongs and hoops that hold the skins.' } },
  standColor: { type: 'color', default: '#6d2f27', label: { zh: '木架', en: 'Stand' }, describe: { zh: '大水鼓的交叉木架。', en: 'The crossed frame under the large drum.' } },
  clothColor: { type: 'color', default: '#d9952e', label: { zh: '布料', en: 'Cloth' }, describe: { zh: '槌头和小水鼓背带的布。', en: 'The mallet head and the strap of the small drum.' } },
});

export type WaterDrumParams = ParamValues<typeof params>;
export const presets = {
  large: {}, small: { size: 'small' }, pale: { size: 'small', bodyColor: '#d8c29a', thongColor: '#7a3b2c', clothColor: '#b8342c' },
} satisfies Record<string, Partial<WaterDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  large: { zh: '大水鼓', en: 'Large drum' }, small: { zh: '小水鼓', en: 'Small drum' }, pale: { zh: '小水鼓，木本色', en: 'Small, bare wood' },
};

const TAU = Math.PI * 2, SIDES = 16;

/** A leaning square post whose ends are cut level, so that it stands flat. */
function post4(foot: Vector3Tuple, tip: Vector3Tuple, hx: number, hz: number) {
  const ring = ([x, y, z]: Vector3Tuple): Vector3Tuple[] => [[x - hx, y, z + hz], [x + hx, y, z + hz], [x + hx, y, z - hz], [x - hx, y, z - hz]];
  const a = ring(foot), c = ring(tip);
  return quadMesh([[...a].reverse(), c, ...a.map((q, i) => [q, a[(i + 1) % 4]!, c[(i + 1) % 4]!, c[i]!])]);
}

/** A cloth band through points, each with the direction of its width. */
function band(pts: readonly (readonly [Vector3Tuple, Vector3Tuple])[], half: number, thick: number) {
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

export function createAsset(input: Partial<WaterDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('skin', p.skinColor).zone('thong', p.thongColor)
    .zone('stand', p.standColor).zone('cloth', p.clothColor).zone('mud', '#b9793a').zone('wood', '#a9834f');
  const large = p.size === 'large';
  const L = large ? p.length : p.length * .5;
  // Heads 55 and 28 cm across on the large drum; the small one is judged from photos.
  const R1 = large ? .268 : .158, R0 = large ? .133 : .098, wall = large ? .022 : .013;
  const profile: Point2[] = [[0, R0], [.2, lerp(R0, R1, .34)], [.45, lerp(R0, R1, .68)], [.75, lerp(R0, R1, .95)], [1, R1]];
  const radius = (t: number) => {
    const k = Math.max(1, profile.findIndex(([u]) => u >= t - 1e-9)), [u0, r0] = profile[k - 1]!, [u1, r1] = profile[k]!;
    return lerp(r0, r1, (t - u0) / (u1 - u0));
  };
  /** A point on the drum: t from the small to the large end, angle from the top, lift off the facets. */
  const at = (t: number, a: number, lift = 0): Vector3Tuple => {
    const step = TAU / SIDES, off = ((a % step) + step) % step - step / 2;
    const r = radius(t) * Math.cos(step / 2) / Math.cos(off) + lift;
    return [Math.sin(a) * r, Math.cos(a) * r, (t - .5) * L];
  };

  // Lying drum: tilt it, then raise it onto the stand or the ground.
  const hoop = large ? .016 : .011;
  const tilt = large ? .09 : Math.asin((R1 - R0) / (L * .94));
  const cy = large ? 1.13 : (R1 + R0) / 2 * Math.cos(tilt) + hoop;
  const set = (g: BufferGeometry) => g.rotateX(-tilt).translate(0, cy, 0);

  // The log is open inside, with a round hole for water in the middle of its top.
  const hole = large ? .021 : .014, cell = hole * 1.5, mid = .5, h0 = mid - cell / L, h1 = mid + cell / L;
  const rows = [0, .2, .45, h0, h1, .75, 1].sort((x, y) => x - y);
  const skin = (lift: number, inward: boolean) => {
    const faces: Vector3Tuple[][] = [];
    for (let j = 1; j < rows.length; j++) for (let i = 0; i < SIDES; i++) {
      const a0 = i / SIDES * TAU, a1 = (i + 1) / SIDES * TAU, t0 = rows[j - 1]!, t1 = rows[j]!;
      if (t1 - t0 < 1e-6) continue;
      const q: Vector3Tuple[] = [at(t0, a0, lift), at(t1, a0, lift), at(t1, a1, lift), at(t0, a1, lift)];
      if (i === 0 && t0 >= h0 - 1e-6 && t1 <= h1 + 1e-6) faces.push(...around(q, lift));
      else faces.push(q);
    }
    return quadMesh(inward ? faces.map(f => [...f].reverse()) : faces);
  };
  const am = TAU / SIDES / 2;
  const ring = (lift: number) => Array.from({ length: 8 }, (_, i): Vector3Tuple => {
    const a = i / 8 * TAU, c = at(mid, am, lift);
    return [c[0] + Math.cos(a) * hole * Math.cos(am), c[1] - Math.cos(a) * hole * Math.sin(am) + (radius(mid + Math.sin(a) * hole / L) - radius(mid)), c[2] + Math.sin(a) * hole];
  });
  /** The facet with the hole, as eight quads between its edge and the round opening. */
  function around(q: Vector3Tuple[], lift: number) {
    const [A, B, C, D] = q as [Vector3Tuple, Vector3Tuple, Vector3Tuple, Vector3Tuple];
    const m = (u: Vector3Tuple, v: Vector3Tuple): Vector3Tuple => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2];
    // Starting beside the ring's first point, on the far edge of the facet, and going toward +Z.
    const outer = [m(C, D), C, m(B, C), B, m(A, B), A, m(D, A), D], inner = ring(lift);
    return outer.map((o, i) => [outer[(i + 1) % 8]!, o, inner[i]!, inner[(i + 1) % 8]!]);
  }
  b.add('body', set(skin(0, false)), 'body');
  b.add('bore', set(skin(-wall, true)), 'body', { shade: .5 });
  const top = ring(0), under = ring(-wall);
  b.add('water_hole', set(quadMesh(top.map((_, i) => [top[i]!, top[(i + 1) % 8]!, under[(i + 1) % 8]!, under[i]!].reverse()))), 'body', { shade: .6 });

  // Each skin folds over the rim and is held by a twisted hoop.
  const lay = (profileY: Point2[]) => lathe(profileY, SIDES).rotateX(Math.PI / 2);
  const fold = large ? .045 : .03, z1 = L / 2, z0 = -L / 2, dr = (t: number) => radius(t);
  b.add('head_large', set(lay([[dr(1 - fold / L) - .003, z1 - fold], [dr(1 - fold / L) + .005, z1 - fold], [R1 + .005, z1 - .004], [R1 - .003, z1 + .005], [0, z1 + .005], [0, z1], [R1 - .002, z1], [dr(1 - fold / L) - .003, z1 - fold]])), 'skin');
  b.add('head_small', set(lay([[dr(fold / L) - .003, z0 + fold], [R0 - .002, z0], [0, z0], [0, z0 - .005], [R0 - .003, z0 - .005], [R0 + .005, z0 + .004], [dr(fold / L) + .005, z0 + fold], [dr(fold / L) - .003, z0 + fold]])), 'skin', { shade: .95 });
  const hoopAt = (t: number) => {
    const r = radius(t) + hoop * .35, z = (t - .5) * L, k = hoop * .65;
    return lay([[r - k, z - k], [r + k, z - k], [r + k * 1.5, z], [r + k, z + k], [r - k, z + k], [r - k, z - k]]);
  };
  const t1 = 1 - fold / L, t0 = fold / L;
  b.add('hoops', set(combine([hoopAt(t0), hoopAt(t1)])), 'thong', { shade: .75 });
  // Pairs of thongs leave the large hoop apart, meet, and part again at the small one.
  const pairs = large ? 8 : 7, w = large ? .0065 : .0045;
  b.add('thongs', set(combine(Array.from({ length: pairs }, (_, i) => [-1, 1].map(s => {
    // The offset keeps every pair clear of the water hole.
    const a = am + (i + .5) / pairs * TAU, half = TAU / pairs;
    const path = [[t0, .22], [.2, .1], [.45, .055], [.75, .2], [t1, .4]] as const;
    return loft(path.map(([t, k]) => ({ at: at(t, a + s * k * half, .0015), rx: w, ry: .0025 })), { rect: true, side: [Math.cos(a), -Math.sin(a), 0] });
  })).flat())), 'thong');
  if (p.mud) {
    // A rough round patch, thickest in the middle.
    const n = 12, r = R1 * .5, z = z1 + .005;
    const edge = Array.from({ length: n }, (_, i): Vector3Tuple => {
      const a = i / n * TAU, k = r * (1 + .05 * Math.sin(i * 2.4) + .04 * Math.cos(i * 4.1));
      return [Math.cos(a) * k, Math.sin(a) * k, z + .0006];
    });
    b.add('clay', set(quadMesh(edge.map((e, i) => [e, edge[(i + 1) % n]!, [0, 0, z + .003], [0, 0, z + .003]]))), 'mud');
  }

  if (large) {
    // Two pairs of crossed posts cradle the drum, tied by rails.
    const lean = .56, post = .026, zs = [-.3, .3].map(k => k * L);
    const feet: Vector3Tuple[][] = [], cross: Vector3Tuple[] = [];
    b.add('stand_posts', combine(zs.flatMap(z => {
      const t = z / L + .5, y = cy + z * Math.sin(tilt), yc = y - (radius(t) + post - .002) / Math.sin(lean) / Math.cos(tilt);
      cross.push([0, yc, z]);
      const reach = (y - yc) * Math.cos(lean) + .09;
      const legs = [-1, 1].map(s => {
        const foot: Vector3Tuple = [-s * yc * Math.tan(lean), 0, z + s * post * .9], tip: Vector3Tuple = [s * reach * Math.sin(lean), yc + reach * Math.cos(lean), z + s * post * .9];
        return { s, foot, tip };
      });
      feet.push(legs.map(l => l.foot));
      return legs.map(({ foot, tip }) => post4(foot, tip, post / Math.cos(lean), post));
    })), 'stand');
    // Rails run between the two frames: one under the crossings and one low on each side.
    const low = .16, bar = (u: Vector3Tuple, v: Vector3Tuple) => loft([{ at: u, rx: .018, ry: .018 }, { at: v, rx: .018, ry: .018 }], { rect: true, side: [1, 0, 0] });
    const [c0, c1] = cross as [Vector3Tuple, Vector3Tuple];
    b.add('stand_rails', combine([
      bar([0, c0[1] - .03, c0[2] - .05], [0, c1[1] - .03, c1[2] + .05]),
      ...[0, 1].map(i => {
        const x = (f: Vector3Tuple, c: Vector3Tuple) => f[0] * (1 - low / c[1]), f0 = feet[0]![i]!, f1 = feet[1]![i]!;
        return bar([x(f0, c0), low, f0[2] - .045], [x(f1, c1), low, f1[2] + .045]);
      }),
    ]), 'stand', { shade: .88 });
  } else {
    // The strap leaves both hoops on one side and lies in a loop on the ground.
    const zh = (t1 - .5) * L, zt = (t0 - .5) * L, y = (z: number) => cy + z * Math.sin(tilt);
    const wide: Vector3Tuple[] = [[-.5, 0, .8], [-1, 0, .5], [-1, 0, 0], [-1, 0, -.5], [-.5, 0, -.8]];
    const line: Vector3Tuple[] = [[R1 + .008, y(zh) + .01, zh], [R1 + .03, y(zh) * .55, zh * .98], [R1 + .06, .012, zh * .9], [R1 + .13, .003, zh * .62], [R1 + .165, .003, zh * .1], [R1 + .13, .003, zt * .5], [R1 + .04, .008, zt * .82], [R0 + .035, y(zt) * .55, zt * .97], [R0 + .008, y(zt) + .005, zt]];
    b.add('strap', band(line.map((v, i): [Vector3Tuple, Vector3Tuple] => [v, i < 2 ? [0, 0, 1] : i > 6 ? [0, 0, -1] : wide[i - 2]!]), .015, .0025), 'cloth', { shade: .9 });
  }
  if (p.mallet) {
    const x = large ? .5 : -(R1 + .1), r = large ? .042 : .03, m = large ? .4 : .3, z = m * .5;
    b.add('mallet_stick', rod([x, .011, -z], [x, r, z], .0105, 6, .009), 'wood');
    b.add('mallet_head', lathe([[0, -r * 1.05], [r * .62, -r * .85], [r, -r * .1], [r * .8, r * .7], [r * .35, r * 1.15], [0, r * 1.2]], 9).rotateX(-Math.PI / 2).translate(x, r, z), 'cloth');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
