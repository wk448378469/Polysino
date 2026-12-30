/**
 * Copper milk-tea pot (铜奶茶壶): the tall lidded jug used to serve milk tea,
 * or the round kettle with a bail handle.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the spout points +Z.
 */
import { CatmullRomCurve3, TubeGeometry, Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  flip,
  lathe,
  lerp,
  loft,
  quadMesh,
  resolveParams,
  ring,
  surfaceRibbon,
  triMesh,
  type AssetMeta,
  type Localized,
  type LoftSection,
  type ParamValues,
  type Point2,
  type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'milk-tea-pot',
  version: '0.4.1',
  category: 'vessels',
  ethnicGroups: ['mongol'],
  name: { zh: '铜奶茶壶', en: 'Copper milk-tea pot' },
  nativeName: 'ᠳᠣᠮᠪᠣ',
  summary: {
    zh: '盛放和斟倒奶茶的铜壶：高身带箍的东布壶，壶口像僧帽一样朝前翘起，也有加扁盖、不带嘴的。另有矮圆身的提梁壶，在蒙古语里是另一种器物。',
    en: 'Copper vessels for serving milk tea: the tall banded jug, whose collar sweeps up toward the front like a monk’s cap, or a plainer one with a flat lid and no spout. The low round kettle with a bail handle is a separate vessel type.',
  },
  tags: ['vessel', 'copper', 'tea', 'milk-tea', 'hospitality', 'household'],
  dimensions: [0.12, 0.418, 0.25],
  triangleBudget: 2000,
  etiquette: {
    zh: '待客时先敬奶茶：主人用双手或右手（左手托右肘）递上；客人也用双手或右手接。',
    en: 'Guests are first offered milk tea, handed over with both hands or the right hand (left hand supporting the right elbow), and received the same way.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  shape: {
    type: 'choice',
    default: 'dombo',
    options: ['dombo', 'kettle'],
    optionLabels: {
      dombo: { zh: '东布壶（高身）', en: 'Tall jug' },
      kettle: { zh: '提梁壶（矮圆身）', en: 'Round kettle' },
    },
    affects: 'geometry',
    label: { zh: '壶形', en: 'Shape' },
    describe: {
      zh: '东布壶高身、近直筒或略收分，侧把带盖；提梁壶矮圆身，顶上有提梁。两者在蒙古语里是不同的器物。',
      en: 'The tall jug is cylindrical or slightly tapered with a side handle and lid; the round kettle is low with a bail handle on top. Mongolian names them as different vessels.',
    },
  },
  mouth: {
    type: 'choice',
    default: 'crest',
    options: ['crest', 'collar', 'lid'],
    optionLabels: {
      crest: { zh: '僧帽口', en: 'Raised collar' },
      collar: { zh: '筒形高领', en: 'Upright collar' },
      lid: { zh: '扁圆盖', en: 'Flat lid' },
    },
    affects: 'geometry',
    label: { zh: '壶口', en: 'Mouth' },
    describe: {
      zh: '只对东布壶有效。僧帽口朝前高高翘起，壶身近直筒。筒形高领和扁圆盖的壶身上细下粗。',
      en: 'For the tall jug only. The raised collar sweeps up over a straight body. Jugs with an upright collar or a lid taper upward.',
    },
  },
  size: {
    type: 'range',
    default: 1,
    min: 0.75,
    max: 1.3,
    step: 0.05,
    affects: 'geometry',
    label: { zh: '大小', en: 'Size' },
    describe: { zh: '整体缩放，1 约为家用尺寸（东布壶高约 40 厘米，为估计值）。', en: 'Overall scale; 1 is household size (the tall jug is about 40 cm, an estimate).' },
  },
  bands: {
    type: 'range',
    default: 2,
    min: 0,
    max: 4,
    step: 1,
    affects: 'geometry',
    label: { zh: '饰带数', en: 'Bands' },
    describe: { zh: '壶身中段的金属箍条数，不算底箍和口箍。', en: 'Metal bands round the middle, besides those at the foot and rim.' },
  },
  handle: {
    type: 'choice',
    default: 'strap',
    options: ['strap', 'chain'],
    optionLabels: {
      strap: { zh: '带状把手', en: 'Strap handle' },
      chain: { zh: '环链', en: 'Chain' },
    },
    affects: 'geometry',
    label: { zh: '提把', en: 'Handle' },
    describe: {
      zh: '只对东布壶有效。常见的是铆在壶侧的把手；内蒙古博物院一把用长链，从口箍一直垂到下腹。',
      en: 'For the tall jug only. Most have a riveted handle at the side. One in the Inner Mongolia Museum has a long chain hanging from the rim band to the lower body.',
    },
  },
  spout: {
    type: 'choice',
    default: 'curved',
    options: ['curved', 'straight', 'none'],
    optionLabels: {
      curved: { zh: '弯嘴', en: 'Curved' },
      straight: { zh: '直嘴', en: 'Straight' },
      none: { zh: '无嘴', en: 'No spout' },
    },
    affects: 'geometry',
    label: { zh: '壶嘴', en: 'Spout' },
    describe: {
      zh: '带嘴的东布壶多见于喀尔喀和内蒙古；卫拉特、布里亚特一带的传统东布壶多无嘴，直接从壶口倒。',
      en: 'Spouted jugs are common in Khalkha and Inner Mongolia; traditional Oirat and Buryat jugs are often spoutless and poured from the mouth.',
    },
  },
  bodyColor: {
    type: 'color',
    default: '#b8733a',
    label: { zh: '壶身颜色', en: 'Body' },
    describe: { zh: '铜壶本体的颜色。', en: 'Color of the copper body.' },
  },
  bandColor: {
    type: 'color',
    default: '#d9c27a',
    label: { zh: '饰带颜色', en: 'Bands' },
    describe: { zh: '饰带、壶盖钮等装饰件的颜色（黄铜或银）。', en: 'Color of the bands, lid knob and fittings (brass or silver).' },
  },
});

export type MilkTeaPotParams = ParamValues<typeof params>;

export const presets = {
  copper: {},
  brass: { bodyColor: '#c9a24a', bandColor: '#e6dcc0' },
  silverBands: { bandColor: '#cfd2d6' },
  chained: { handle: 'chain', bodyColor: '#3f8f93', bandColor: '#9c8a5e' },
  patina: { bodyColor: '#7a4a2c', bandColor: '#b89a5a' },
  collared: { mouth: 'collar', spout: 'none', bands: 3, bodyColor: '#8f5636', bandColor: '#a07c50' },
  lidded: { mouth: 'lid', spout: 'none', bands: 3, bodyColor: '#8a4f33', bandColor: '#a98a58' },
} satisfies Record<string, Partial<MilkTeaPotParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  copper: { zh: '红铜', en: 'Copper' },
  brass: { zh: '黄铜', en: 'Brass' },
  silverBands: { zh: '银饰带', en: 'Silver bands' },
  chained: { zh: '链提把', en: 'Chain handle' },
  patina: { zh: '旧铜', en: 'Patina' },
  collared: { zh: '高领无嘴壶', en: 'Upright collar, no spout' },
  lidded: { zh: '扁盖无嘴壶', en: 'Lidded, no spout' },
};

// Cut the two front facets of each wall around the same eight vertices
// that start the spout. The bore then opens all the way into the vessel.
function vessel(b: AssetBuilder, outside: Point2[], inside: Point2[], sides: number, row: number, path: LoftSection[]) {
  const lip: Vector3Tuple[][] = [];
  const tubes: BufferGeometry[] = [];
  for (const inner of [false, true]) {
    const profile = inner ? inside : outside;
    const wall = lathe(profile, sides);
    const parts: BufferGeometry[] = [wall];
    if (path.length) {
      const [r0, y0] = profile[row]!, [r1, y1] = profile[row + 1]!;
      const radius = (y: number) => lerp(r0, r1, (y - y0) / (y1 - y0));
      const sections = inner ? path.map(s => ({ ...s, rx: s.rx - 0.0028, ry: s.ry - 0.0028 })) : path;
      const tube = loft(sections, { sides: 8, capStart: false, capEnd: false });
      const pos = tube.getAttribute('position');
      const loop = Array.from({ length: 8 }, (_, i): Vector3Tuple => {
        const a = i * Math.PI / 4, r = sections[0]!.rx;
        const x = r * Math.cos(a), y = path[0]!.at[1] + r * Math.sin(a);
        const z = radius(y) - Math.abs(x) * Math.tan(Math.PI / sides);
        pos.setXYZ(i, x, y, z);
        return [x, y, z];
      });
      tubes.push(inner ? flip(tube) : tube);
      lip.push(loop.map((_, i) => new Vector3().fromBufferAttribute(pos, pos.count - 8 + i).toArray()));

      // LatheGeometry stores one column per angle and six indices per quad.
      const stride = profile.length - 1;
      wall.setIndex(Array.from(wall.index!.array).filter((_, i) => {
        const face = Math.floor(i / 6);
        return face !== row && face !== (sides - 1) * stride + row;
      }));
      const corner = (side: number, level: number) => new Vector3().fromBufferAttribute(
        wall.getAttribute('position'), side * profile.length + row + level).toArray();
      const br = corner(1, 0), tr = corner(1, 1), bl = corner(sides - 1, 0), tl = corner(sides - 1, 1);
      const fill: Vector3Tuple[][] = [
        [br, tr, loop[0]!], [tl, bl, loop[4]!],
        [tr, corner(0, 1), loop[2]!], [corner(0, 1), tl, loop[2]!],
        [bl, corner(0, 0), loop[6]!], [corner(0, 0), br, loop[6]!],
      ];
      [tr, tl, bl, br].forEach((point, i) => {
        const j = i * 2;
        fill.push([point, loop[j + 1]!, loop[j]!], [point, loop[(j + 2) % 8]!, loop[j + 1]!]);
      });
      parts.push(triMesh(fill));
    }
    if (inner) b.add('inside', flip(combine(parts)), 'copper', { shade: 0.6 });
    else b.add('body', combine(parts), 'copper');
  }
  if (path.length) {
    const [outer, inner] = lip;
    const rim = outer!.map((p, i) => [p, outer![(i + 1) % 8]!, inner![(i + 1) % 8]!, inner![i]!]);
    b.add('spout', combine([...tubes, quadMesh(rim)]), 'copper', { shade: 0.95 });
  }
}

export function createAsset(input: Partial<MilkTeaPotParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('copper', p.bodyColor).zone('fitting', p.bandColor).zone('shadow', '#2a1a10');
  const S = 14;
  const nBands = Math.round(p.bands);
  const spout = (points: [number, number, number][]): LoftSection[] => p.spout === 'none' ? []
    : points.map(([y, z, r]) => ({ at: [0, y, z], rx: r, ry: r }));

  if (p.shape === 'dombo') {
    const upright = p.mouth === 'collar', N = upright ? 15 : 18, wall = 0.003, crest = p.mouth !== 'lid', top = 0.295;
    const rAt = (y: number) => upright ? lerp(0.086, 0.058, y / top) : crest ? 0.056 : lerp(0.075, 0.052, y / top);
    // Rolled hoops with a groove between two ridges.
    const hoop = (y: number, h = 0.009) => { const r = rAt(y); return lathe([[r - 0.002, y - h], [r + 0.0035, y - h], [r + 0.005, y - h / 2], [r + 0.0025, y], [r + 0.005, y + h / 2], [r + 0.0035, y + h], [r - 0.002, y + h]], N); };
    const ri = rAt(top) - wall, z0 = rAt(0.222);
    const inside: Point2[] = [[0, 0.012], [rAt(0.012) - wall, 0.012], [ri, top]];
    if (!crest) inside.push([rAt(top), top]);
    vessel(b, [[0, 0], [rAt(0), 0], [rAt(top), top]], inside, N, 1, spout(p.spout === 'curved'
      ? [[0.222, z0, 0.0145], [0.223, z0 + 0.02, 0.0125], [0.24, z0 + 0.04, 0.0105],
        [0.27, z0 + 0.05, 0.009], [0.301, z0 + 0.06, 0.008], [0.32, z0 + 0.08, 0.0078]]
      : [[0.222, z0, 0.015], [0.313, z0 + 0.075, 0.008], [0.32, z0 + 0.086, 0.0092]]));
    b.add('foot_band', hoop(0.0095), 'fitting');
    b.add('rim_band', hoop(top - 0.008), 'fitting');
    for (let i = 0; i < nBands; i++) {
      // The spout springs from just above a hoop, so three or four are spaced evenly below it.
      const y = p.spout !== 'none' && nBands > 2 ? 0.197 * (i + 1) / nBands : lerp(0, top - 0.004, (i + 1) / (nBands + 1));
      b.add(`band_${i}`, hoop(y, 0.0075), 'fitting');
    }
    if (crest) {
      // The collar is lowest over the handle and sweeps up to a peak in front.
      // An upright one stands as a tube round two thirds of the mouth, with a small peak.
      const h = (i: number) => {
        const c = Math.cos(i / N * Math.PI * 2);
        return upright ? (i > 5 && i < 10 ? 0.008 : 0.112 + 0.026 * Math.max(0, c) ** 14) : 0.012 + 0.1 * ((1 + c) / 2) ** 0.6 + 0.008 * Math.max(0, c) ** 12;
      };
      // Places between two corners lie on the flat face, like the body below.
      const at = (i: number, base: number, y: number): Vector3Tuple => {
        const k = Math.floor(i), r = base - (upright ? (y - top) * 0.09 : 0), [a, c] = [k, k + 1].map(n => n / N * Math.PI * 2) as [number, number];
        return [r * lerp(Math.sin(a), Math.sin(c), i - k), y, r * lerp(Math.cos(a), Math.cos(c), i - k)];
      };
      // The upright collar drops straight down at both open edges.
      const stops = Array.from({ length: N }, (_, i) => i).flatMap(i => !upright ? [i] : i === 5 ? [5, 5.06] : i === 9 ? [9, 9.94] : [i]);
      const r = rAt(top), rimTop: Vector3Tuple[][] = [];
      // One fan per facet keeps the foot on the corners of the body.
      const side = (base: number) => Array.from({ length: N }, (_, k) => {
        const tops = [...stops, N].filter(i => i >= k && i <= k + 1).map(i => at(i, base, top + h(i)));
        const [lo, hi] = [at(k, base, top), at(k + 1, base, top)];
        const outline = k === 9 && upright ? [hi, ...tops.reverse(), lo] : [lo, hi, ...tops.reverse()];
        return outline.slice(2).map((v, n) => [outline[0]!, outline[n + 1]!, v]);
      }).flat();
      stops.forEach((i, n) => {
        const j = stops[n + 1] ?? N, [y0, y1] = [top + h(i), top + h(j)];
        rimTop.push([at(i, r, y0), at(j, r, y1), at(j, ri, y1), at(i, ri, y0)]);
      });
      b.add('collar', triMesh(side(r)), 'copper', { shade: 1.06 });
      b.add('collar_inside', combine([flip(triMesh(side(ri))), quadMesh(rimTop)]), 'copper', { shade: 0.72 });
      const edge = stops.map(i => new Vector3(...at(i, r - wall / 2, top + h(i))));
      // Step from corner to corner rather than by length, so the binding meets every corner of the rim.
      const rim = new CatmullRomCurve3(edge, true);
      rim.getPointAt = (t, target) => rim.getPoint(t, target);
      rim.getTangentAt = (t, target) => rim.getTangent(t, target);
      b.add('collar_edge', new TubeGeometry(rim, stops.length, 0.0036, 3, true), 'fitting');
      if (upright) {
        // A flat band runs under the rim, and a brass strip with a chased scroll is riveted along each open edge.
        const plate = (i0: number, i1: number, y0: number, y1: number, e: number) => {
          const rows = [[y0, 0], [y0, e], [y1, e], [y1, 0]].map(([y, d]) => Array.from({ length: i1 - i0 + 1 }, (_, k) => at(i0 + k, r + d!, y!)));
          const faces = rows.slice(1).flatMap((up, j) => up.slice(1).map((_, k) => [rows[j]![k]!, rows[j]![k + 1]!, up[k + 1]!, up[k]!]));
          for (const k of [0, i1 - i0]) { const c = rows.map(row => row[k]!); faces.push(k ? c : [...c].reverse()); }
          return quadMesh(faces);
        };
        b.add('collar_band', plate(-5, 5, top + 0.098, top + 0.108, 0.002), 'fitting', { shade: 0.95 });
        b.add('collar_strips', combine([plate(3, 5, top + 0.003, top + 0.097, 0.0014), plate(-5, -3, top + 0.003, top + 0.097, 0.0014)]), 'fitting', { shade: 0.8 });
        const scrolls = [-1, 1].map(k => {
          // u runs across the strip from the corner in its middle, so the relief follows the two flat faces.
          const face: SurfacePoint = (u, y) => at(k * 4 + u / 0.023, r + 0.0014, y);
          const leaf = (d: number, y: number) => surfaceRibbon(face, [[d * 0.007, y - 0.012], [d * -0.002, y - 0.004], [d * -0.008, y], [d * -0.011, y - 0.007]], 0.0028, 0.0009);
          return combine([leaf(1, top + 0.03), leaf(-1, top + 0.055), leaf(1, top + 0.08), surfaceRibbon(face, Array.from({ length: 13 }, (_, i): [number, number] => [0.0125 * Math.sin(i / 12 * Math.PI * 3), top + 0.012 + i * 0.0063]), 0.0036, 0.001)]);
        });
        b.add('collar_scrolls', combine(scrolls), 'fitting', { shade: 1.12 });
      }
    } else {
      const r = rAt(top);
      b.add('lid', lathe([[0, top + 0.0005], [r + 0.007, top + 0.0005], [r + 0.008, top + 0.006], [r * 0.8, top + 0.015], [0, top + 0.02]], N), 'copper', { shade: 1.08 });
      b.add('lid_loop', ring(0.006, 0.0105, -0.002, 0.002, 8).rotateX(Math.PI / 2).translate(0, top + 0.026, 0), 'fitting');
    }
    // A strap handle hangs from two riveted lugs behind, or a chain falls from the rim band to the lower body.
    const chain = p.handle === 'chain';
    const [hi, lo] = chain ? [0.27, 0.06] : [0.262, 0.125], bh = -rAt(hi), bl = -rAt(lo);
    const handle: [number, number][] = [[hi, bh - 0.008], [hi + 0.012, bh - 0.028], [hi - 0.006, bh - 0.05], [0.2, bl - 0.05], [0.15, bl - 0.036], [lo, bl - 0.008]];
    if (chain) {
      const n = 13, link = (hi - lo) / (n - 1);
      b.add('handle_chain', combine(Array.from({ length: n }, (_, i) => {
        // The chain is a little longer than the drop, so it stands off the body between the lugs.
        const t = i / (n - 1), z = lerp(bh, bl, t) - 0.0105 - 0.012 * Math.sin(Math.PI * t);
        return box(i % 2 ? [0.0026, link * 1.3, 0.008] : [0.008, link * 1.3, 0.0026], [0, lerp(hi, lo, t), z]);
      })), 'fitting', { shade: 0.85 });
    } else b.add('handle', loft(handle.map(([y, z]) => ({ at: [0, y, z], rx: 0.0095, ry: 0.0022 })), { rect: true, side: [1, 0, 0] }), 'fitting', { shade: 0.9 });
    const lugs: BufferGeometry[] = [[hi, bh], [lo, bl]].map(([y, z]) => box([0.024, 0.02, 0.014], [0, y!, z! - 0.0035]));
    b.add('handle_lugs', combine(lugs), 'fitting', { shade: 0.8 });
  } else {
    const body: Point2[] = [
      [0, 0], [0.09, 0], [0.112, 0.03], [0.125, 0.08], [0.12, 0.13], [0.09, 0.17], [0.056, 0.19], [0.056, 0.2],
    ];
    const inside: Point2[] = body.map(([r, y]) => [Math.max(0, r - 0.003), Math.max(0.004, y)]);
    inside.push([0.056, 0.2]);
    vessel(b, body, inside, S, 2, spout(p.spout === 'curved'
      ? [[0.055, 0.1185, 0.018], [0.11, 0.16, 0.013], [0.17, 0.195, 0.01], [0.2, 0.215, 0.012]]
      : [[0.055, 0.1185, 0.018], [0.19, 0.21, 0.01], [0.2, 0.218, 0.012]]));
    b.add('mouth', ring(0.044, 0.058, 0.199, 0.202, S), 'shadow');
    b.add('lid', lathe([[0.058, 0.2], [0.042, 0.222], [0.001, 0.232]], S), 'copper', { shade: 1.05 });
    b.add('lid_knob', lathe([[0.001, 0.228], [0.014, 0.232], [0.011, 0.255], [0.001, 0.26]], 8), 'fitting');
    b.add('foot_band', ring(0.089, 0.094, 0.002, 0.012, S), 'fitting');
    // Follow the taper above and below the opening, leaving the bore clear.
    const beltYs = [[], [0.105], [0.093, 0.121], [0.093, 0.121, 0.15], [0.023, 0.093, 0.121, 0.15]];
    beltYs[nBands]!.forEach((y, i) => {
      const row = body.findIndex(([, h]) => h > y);
      const [r0, y0] = body[row - 1]!, [r1, y1] = body[row]!;
      const r = (h: number) => lerp(r0, r1, (h - y0) / (y1 - y0));
      const lo = y - 0.006, hi = y + 0.006;
      b.add(`band_${i}`, lathe([[r(lo) - 0.001, lo], [r(lo) + 0.004, lo],
        [r(hi) + 0.004, hi], [r(hi) - 0.001, hi]], S), 'fitting');
    });
    // Bail handle arching over the lid along X, with two lugs
    const arc: LoftSection[] = [];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (i / 8);
      arc.push({ at: [-0.07 * Math.cos(a), 0.19 + 0.13 * Math.sin(a), 0], rx: 0.006, ry: 0.006 });
    }
    b.add('bail', loft(arc, { sides: 5, side: [0, 0, 1] }), 'fitting');
    for (const side of [-1, 1] as const) {
      b.add(side < 0 ? 'lug_l' : 'lug_r', ring(0.0, 0.016, 0.175, 0.2, 6).translate(side * 0.07, 0, 0), 'fitting', { shade: 0.85 });
    }
  }

  b.scale(p.size);
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
