/**
 * Tu Nadun masks (土族“纳顿”面具): the four roles of the dance "Killing the
 * tiger". Lacquered shells of paper and cloth pasted over a clay form.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center; the face looks toward +Z and the
 * open back lies at the rear.
 */
import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, extrudeFront, flip, loft, quadMesh, resolveParams,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tu-nadun-mask', version: '0.1.0', category: 'ritual', ethnicGroups: ['tu'], sacred: true,
  name: { zh: '土族“纳顿”面具', en: 'Tu Nadun mask' },
  summary: {
    zh: '青海民和三川的土族在“纳顿”上跳面具舞，庆贺丰收，也酬谢神灵。这里的四张面具出自“杀虎将”：牛代表农民，虎和猴代表祸害，牛被打倒以后，杀虎将持剑上场把虎降服。面具用纸和布裱糊在泥模上，脱模后涂色上漆。',
    en: 'At Nadun, the Tu people of Sanchuan in Minhe, Qinghai, dance in masks to celebrate the harvest and thank the gods. These four belong to the dance of the Tiger Slayer. The ox stands for the farmers, the tiger and monkey for the harm that befalls them. When the ox is beaten down, the Tiger Slayer enters with a sword and subdues the tiger. The masks are paper and cloth pasted over a clay form, then painted and varnished.',
  },
  tags: ['青海', '民和', '三川', '纳顿', '面具', '杀虎将', 'Qinghai', 'Nadun', 'mask', 'dance', 'harvest', 'festival'],
  dimensions: [0.384, 0.71, 0.184], triangleBudget: 2000, license: 'CC-BY-4.0',
  etiquette: {
    zh: '纳顿是祭神的节日，杀虎将在当地被看作山王爷。请不要把面具做成恐怖怪物、敌人或搞笑道具，也不要设计成可以打碎的物件。',
    en: 'Nadun honors the gods, and local people regard the Tiger Slayer as a mountain lord. Please do not use the masks as horror monsters, enemies or joke props, or make them breakable.',
  },
};

export const params = defineParams({
  role: {
    type: 'choice', options: ['slayer', 'ox', 'tiger', 'monkey'], default: 'slayer', affects: 'geometry',
    label: { zh: '角色', en: 'Role' },
    optionLabels: {
      slayer: { zh: '杀虎将', en: 'Tiger Slayer' }, ox: { zh: '牛', en: 'Ox' }, tiger: { zh: '虎', en: 'Tiger' }, monkey: { zh: '猴', en: 'Monkey' },
    },
    describe: {
      zh: '“杀虎将”里的四个角色，形状和大小照民族文化宫的藏品做。换角色时可以用同名预设，颜色会一起换。',
      en: 'The four roles of the Tiger Slayer dance, shaped and sized after the set in the Cultural Palace of Nationalities. The presets of the same names change the colors too.',
    },
  },
  size: {
    type: 'range', default: 1, min: .8, max: 1.15, step: .05, affects: 'geometry',
    label: { zh: '大小', en: 'Size' },
    describe: { zh: '1 为藏品的实际大小。', en: '1 is the size of the museum pieces.' },
  },
  faceColor: { type: 'color', default: '#2b2725', label: { zh: '底色', en: 'Face' }, describe: { zh: '杀虎将和牛是黑的，虎和猴是红的。', en: 'Black for the Tiger Slayer and the ox, red for the tiger and the monkey.' } },
  goldColor: { type: 'color', default: '#cf9b3f', label: { zh: '黄色', en: 'Yellow' }, describe: { zh: '眼圈、眉毛和犄角。', en: 'Eye rims, brows and horns.' } },
  redColor: { type: 'color', default: '#b8322a', label: { zh: '红色', en: 'Red' }, describe: { zh: '鼻子、嘴唇和耳朵里面。', en: 'Nose, lips and the insides of the ears.' } },
});

export type NadunMaskParams = ParamValues<typeof params>;
export const presets = {
  slayer: {}, ox: { role: 'ox' }, tiger: { role: 'tiger', faceColor: '#b23a22', redColor: '#8f2a1d' }, monkey: { role: 'monkey', faceColor: '#c8481f', redColor: '#a83a1c' },
} satisfies Record<string, Partial<NadunMaskParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  slayer: { zh: '杀虎将', en: 'Tiger Slayer' }, ox: { zh: '牛', en: 'Ox' }, tiger: { zh: '虎', en: 'Tiger' }, monkey: { zh: '猴', en: 'Monkey' },
};

/** All lengths below are millimeters. */
interface Head {
  /** Outline and depth from the chin up: height, half width, depth. */
  rows: readonly (readonly [number, number, number])[];
  /** Raised or sunken places: x, y, spread in x and y, height; mirrored when x is not 0. */
  bumps: readonly (readonly [number, number, number, number, number])[];
}
const HEADS: Record<string, Head> = {
  slayer: {
    rows: [[0, 58, 78], [22, 92, 120], [55, 108, 142], [90, 118, 150], [125, 130, 152], [165, 137, 148], [205, 137, 142], [245, 134, 138], [285, 130, 130], [325, 116, 112], [358, 86, 82], [380, 46, 44], [390, 14, 14]],
    bumps: [[0, 146, 34, 28, 38], [62, 128, 36, 26, 26], [56, 262, 44, 16, 16], [56, 228, 26, 20, -14], [0, 80, 90, 18, -14], [92, 190, 26, 26, 14]],
  },
  ox: {
    rows: [[0, 16, 72], [16, 46, 118], [48, 68, 132], [86, 79, 128], [124, 88, 122], [165, 97, 120], [205, 105, 118], [240, 109, 108], [270, 104, 92], [297, 84, 68], [314, 54, 42], [324, 16, 14]],
    bumps: [[0, 30, 40, 20, 14], [0, 215, 46, 50, 12], [52, 146, 26, 22, 8]],
  },
  tiger: {
    rows: [[0, 50, 60], [18, 86, 100], [48, 112, 126], [84, 126, 136], [122, 133, 138], [160, 136, 134], [198, 134, 126], [235, 128, 116], [268, 114, 98], [294, 88, 72], [312, 52, 42], [320, 16, 14]],
    bumps: [[0, 138, 30, 26, 34], [48, 112, 34, 24, 26], [60, 240, 42, 16, 14], [60, 210, 30, 20, -8], [0, 74, 80, 18, -14], [104, 160, 24, 24, 12]],
  },
  monkey: {
    rows: [[0, 16, 40], [19, 60, 84], [50, 98, 112], [90, 119, 126], [130, 125, 124], [172, 119, 118], [212, 111, 112], [250, 103, 100], [280, 91, 84], [303, 70, 62], [320, 42, 38], [330, 14, 12]],
    bumps: [[0, 84, 70, 40, 24], [0, 104, 22, 18, 10], [50, 206, 34, 14, 8], [50, 174, 26, 20, -6]],
  },
};

const COLS = 14;

/** The front of a head as a grid, with a function that finds its height at any point of the face. */
function shell({ rows: front, bumps }: Head, inset = 0) {
  // The chin turns under toward the open back.
  const [, w0, d0] = front[0]!;
  const rows = [[0, w0 * .85, 12], [5, w0, d0], ...front.slice(1)] as Head['rows'];
  const top = rows[rows.length - 1]![0];
  const grid = rows.map(([y, w, d]) => Array.from({ length: COLS + 1 }, (_, i): Vector3Tuple => {
    const s = Math.sin((i / COLS - .5) * Math.PI), rim = 1 - s * s;
    const x = s * w;
    let z = d * rim ** .4;
    for (const [bx, by, sx, sy, h] of bumps) for (const m of bx ? [-1, 1] : [1]) {
      z += h * Math.exp(-(((x - m * bx) / sx) ** 2) - ((y - by) / sy) ** 2) * Math.min(1, rim * 3);
    }
    const k = inset ? 1 - inset / w : 1;
    return [x * Math.max(.2, k), inset ? inset + y * (1 - 2 * inset / top) : y, Math.max(0, z - (inset && rim > .01 ? inset * 1.4 : 0))];
  }));
  const quads: Vector3Tuple[][] = [];
  for (let j = 0; j < grid.length - 1; j++) for (let i = 0; i < COLS; i++) quads.push([grid[j]![i]!, grid[j]![i + 1]!, grid[j + 1]![i + 1]!, grid[j + 1]![i]!]);
  const tris = quads.flatMap(([a, b, c, d]) => [[a!, b!, c!], [a!, c!, d!]] as const);
  const height = (x: number, y: number) => {
    let best = 0;
    for (const [a, b, c] of tris) {
      const det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (Math.abs(det) < 1e-9) continue;
      const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / det;
      const v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / det;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) best = Math.max(best, u * a[2] + v * b[2] + (1 - u - v) * c[2]);
    }
    return best;
  };
  const edge = [...grid.map(r => r[COLS]!), ...grid[grid.length - 1]!.slice(0, COLS).reverse(), ...grid.slice(0, -1).reverse().map(r => r[0]!), ...grid[0]!.slice(1, COLS)];
  return { mesh: quadMesh(quads), height, edge };
}

/** Triangles and quads of a layer on the front, each turned to look toward +Z. */
function faceMesh(faces: Vector3Tuple[][]): BufferGeometry {
  const out: number[] = [];
  for (const f of faces) {
    const [u, v, w] = f as [Vector3Tuple, Vector3Tuple, Vector3Tuple];
    const q = (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]) < 0 ? [...f].reverse() : f;
    for (let i = 2; i < q.length; i++) out.push(...q[0]!, ...q[i - 1]!, ...q[i]!);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(out), 3));
  return g;
}

export function createAsset(input: Partial<NadunMaskParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('face', p.faceColor).zone('gold', p.goldColor).zone('red', p.redColor)
    .zone('ink', '#1a1614').zone('teeth', '#e2d3a6').zone('lining', '#8d7a5c');
  const head = HEADS[p.role]!;
  const outer = shell(head), inner = shell(head, 6);
  const at = outer.height;
  b.add('face', outer.mesh, 'face');
  b.add('inside', flip(inner.mesh), 'lining');
  const n = outer.edge.length;
  b.add('rim', quadMesh(outer.edge.map((q, i) => [outer.edge[(i + 1) % n]!, q, inner.edge[i]!, inner.edge[(i + 1) % n]!])), 'lining', { shade: .8 });

  /** An oval laid on the face, swelling by `dome` toward its middle. */
  const oval = (cx: number, cy: number, rx: number, ry: number, lift: number, dome = 0, turn = 0, sides = 10) => {
    const ring = (k: number, l: number) => Array.from({ length: sides }, (_, i): Vector3Tuple => {
      const a = (i / sides) * Math.PI * 2, u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k;
      const x = cx + u * Math.cos(turn) - v * Math.sin(turn), y = cy + u * Math.sin(turn) + v * Math.cos(turn);
      return [x, y, at(x, y) + l];
    });
    const rim = ring(1, lift), mid = ring(.55, lift + dome * .75), z = at(cx, cy) + lift + dome;
    const faces: Vector3Tuple[][] = [];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      faces.push([rim[i]!, rim[j]!, mid[j]!, mid[i]!], [mid[i]!, mid[j]!, [cx, cy, z]]);
    }
    return faceMesh(faces);
  };
  /** A painted line laid on the face; half widths may change along it. */
  const line = (path: readonly (readonly [number, number, number])[], lift = 1.6, cuts = 1) => {
    // Extra cuts keep a long stroke from sinking into the bulges it crosses.
    const pts = path.flatMap((q, i) => i === path.length - 1 ? [q] : Array.from({ length: cuts }, (_, k) =>
      [0, 1, 2].map(d => q[d]! + (path[i + 1]![d]! - q[d]!) * (k / cuts)) as [number, number, number]));
    const edges = pts.map(([x, y, w], i) => {
      const a = pts[Math.max(0, i - 1)]!, c = pts[Math.min(pts.length - 1, i + 1)]!, l = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const nx = (-(c[1] - a[1]) / l) * w, ny = ((c[0] - a[0]) / l) * w;
      return [[x + nx, y + ny], [x - nx, y - ny]].map(([px, py]): Vector3Tuple => [px!, py!, at(px!, py!) + lift]);
    });
    return faceMesh(edges.slice(1).map((e, i) => [edges[i]![0]!, edges[i]![1]!, e[1]!, e[0]!]));
  };
  const both = (f: (m: number) => BufferGeometry | BufferGeometry[]) => combine([f(-1), f(1)].flat());
  const eyes = (x: number, y: number, rx: number, ry: number, pupil: number, turn: number, dome: number, gold = false) => {
    b.add('eyes', both(m => oval(m * x, y, rx, ry, 1.5, dome, m * turn)), 'gold');
    b.add('pupils', both(m => oval(m * x, y, pupil, pupil * .85, dome * .76 + 2.2, dome * .25 + .5, 0, 8)), 'ink');
    if (gold) b.add('eye_glints', both(m => oval(m * x, y, pupil * .5, pupil * .45, dome * .95 + 3.2, .8, 0, 6)), 'gold');
  };
  const ears = (outline: readonly Point2[], z: number, scale: number) => {
    const c = outline.reduce(([a, d], [x, y]) => [a + x / outline.length, d + y / outline.length], [0, 0]);
    const side = (m: number, k: number, depth: number, dz: number) => {
      const pts = outline.map(([x, y]): Point2 => [m * (c[0]! + (x - c[0]!) * k), c[1]! + (y - c[1]!) * k]);
      return extrudeFront(m > 0 ? pts : pts.reverse(), depth).translate(0, 0, z + dz);
    };
    b.add('ears', both(m => side(m, 1, 12, 0)), 'face', { shade: .95 });
    b.add('ear_linings', both(m => side(m, scale, 4, 5.5)), 'red');
  };
  /** An open, grinning mouth: a dark gap, red lips and two rows of teeth. */
  const mouth = (half: number, upper: (t: number) => number, lower: (t: number) => number, fangs: number) => {
    const ts = Array.from({ length: 13 }, (_, i) => i / 6 - 1);
    const pt = (t: number, y: number, l: number): Vector3Tuple => [t * half, y, at(t * half, y) + l];
    const span = ts.slice(1).map((t, i) => {
      const s = ts[i]!, m = (q: number) => (upper(q) + lower(q)) / 2;
      return [[pt(s, lower(s), 2.4), pt(t, lower(t), 2.4), pt(t, m(t), 2.4), pt(s, m(s), 2.4)], [pt(s, m(s), 2.4), pt(t, m(t), 2.4), pt(t, upper(t), 2.4), pt(s, upper(s), 2.4)]];
    }).flat();
    b.add('mouth', faceMesh(span), 'ink');
    b.add('lips', combine([upper, lower].map(f => line(ts.map(t => [t * half, f(t), 3.6] as const), 3.2))), 'red');
    const row = (f: (t: number) => number, dir: number, len: number) => ts.slice(1, -2).map((s, i) => {
      const t = ts[i + 2]!, e = .012, h = len * (1 - .45 * Math.abs((s + t) / 2));
      const q = [pt(s + e, f(s + e), 2.6), pt(t - e, f(t - e), 2.6), pt(t - e, f(t - e) + dir * h, 4), pt(s + e, f(s + e) + dir * h, 4)];
      return dir > 0 ? q : q.reverse();
    });
    b.add('teeth', faceMesh([...row(upper, -1, 11), ...row(lower, 1, 11)]), 'teeth');
    b.add('fangs', both(m => {
      const x = m * fangs, u = upper(fangs / half), z = at(x, u);
      return loft([{ at: [x, u + 2, z], rx: 6.5, ry: 4 }, { at: [x, u - 12, z + 4], rx: 5, ry: 4 }, { at: [x, u - 25, z + 5], rx: .8, ry: .8 }], { sides: 5 });
    }), 'teeth');
    const mid = (upper(0) + lower(0)) / 2 - 3;
    b.add('tongue', oval(0, mid, half * .26, (upper(0) - lower(0)) * .26, 3, 4, 0, 8), 'red', { shade: 1.1 });
  };
  const nostrils = (x: number, y: number, r: number, lift: number) => b.add('nostrils', both(m => oval(m * x, y, r, r * .85, lift, 0, 0, 6)), 'ink');

  if (p.role === 'slayer') {
    mouth(100, t => 96 + 46 * t * t, t => 48 + 66 * t * t, 54);
    b.add('nose', oval(0, 148, 30, 25, 2, 8), 'red');
    nostrils(11, 145, 5.5, 9);
    eyes(56, 226, 25, 21, 13, .1, 9, true);
    b.add('brows', both(m => oval(m * 66, 276, 46, 15, 2, 10, m * .16)), 'gold');
    ears([[131, 232], [152, 258], [172, 250], [176, 218], [160, 190], [132, 196]], 8, .66);
    // Long ringed horns curving up and apart.
    b.add('horns', both(m => loft([[104, 324, 30, 21], [113, 356, 28, 20], [120, 372, 27, 21], [131, 408, 25, 17.5], [138, 424, 24, 18.5], [149, 468, 22, 15], [155, 486, 21, 16], [165, 536, 19, 12.5], [170, 556, 18, 13.5], [179, 612, 15, 9], [186, 664, 13, 6], [190, 710, 12, 2]]
      .map(([x, y, z, r]) => ({ at: [m * x!, y!, z! + 14] as Vector3Tuple, rx: r!, ry: r! })), { sides: 7 })), 'gold', { shade: .72 });
    // A row of small knobs over the crown.
    b.add('crest', combine([-3, -2, -1, 0, 1, 2, 3].map(i => {
      const x = i * 21, y = 377 - i * i * 4.6, z = at(x, y - 8);
      return loft([{ at: [x, y - 10, z], rx: 8, ry: 8 }, { at: [x * 1.08, y + 12, z + 4], rx: 1.5, ry: 1.5 }], { sides: 5 });
    })), 'face', { shade: 1.25 });
  } else if (p.role === 'ox') {
    b.add('muzzle', oval(0, 33, 31, 13, 1.5, 5, 0, 14), 'gold');
    b.add('nostrils', both(m => oval(m * 14, 34, 6.5, 5.5, 6.4, .6, 0, 7)), 'red');
    b.add('mouth', line([[-27, 17, 1.2], [-14, 13, 1.9], [0, 11.5, 2.1], [14, 13, 1.9], [27, 17, 1.2]], 3.5, 3), 'red');
    eyes(52, 146, 21, 16, 10, .35, 4);
    ears([[102, 226], [122, 234], [144, 226], [150, 204], [138, 182], [101, 186]], 8, .7);
    b.add('horns', both(m => loft([[97, 268, 23], [101, 286, 20.5], [106, 306, 14], [108, 322, 7], [107, 330, 2]]
      .map(([x, y, r]) => ({ at: [m * x!, y!, 34] as Vector3Tuple, rx: r!, ry: r! })), { sides: 8 })), 'gold');
  } else if (p.role === 'tiger') {
    mouth(104, t => 84 + 60 * t * t, t => 38 + 84 * t * t, 52);
    b.add('whisker_pads', both(m => oval(m * 47, 112, 34, 15, 2.2, 4, m * .12)), 'gold');
    nostrils(12, 134, 5, 1.4);
    eyes(61, 210, 29, 18, 14, .12, 7);
    b.add('brows', both(m => line([[m * 24, 236, 3], [m * 48, 249, 8], [m * 76, 250, 7], [m * 100, 238, 3]], 2)), 'ink');
    // The strokes on the forehead and the curls of fur, as painted.
    const curl = (x: number, y: number, r: number) => line([-1, -.4, .3, 1].map(t => [x + t * r, y + r * .5 * t * t, 1.8] as const), 1.5);
    b.add('stripes', combine([
      line([[-22, 296, 2.6], [0, 298, 2.6], [22, 296, 2.6]]), line([[-15, 281, 2.4], [15, 281, 2.4]]), line([[-24, 264, 2.6], [0, 263, 2.6], [24, 264, 2.6]]), line([[0, 296, 2.4], [0, 280, 2.4], [0, 264, 2.4]]),
      both(m => [curl(m * 62, 276, 17), curl(m * 100, 188, 14), curl(m * 82, 160, 12), curl(m * 34, 176, 12), curl(m * 60, 24, 13), curl(m * 22, 20, 11)]),
    ]), 'ink');
    ears([[112, 262], [116, 296], [140, 312], [162, 298], [165, 268], [146, 238], [126, 226]], 8, .64);
  } else {
    b.add('mouth', line([[-84, 86, 1.5], [-62, 64, 3.6], [-34, 52, 4.4], [0, 48, 4.6], [34, 52, 4.4], [62, 64, 3.6], [84, 86, 1.5]], 3, 3), 'red', { shade: .55 });
    nostrils(10, 96, 6, 1.8);
    eyes(50, 174, 27, 22, 17, .08, 6);
    // Short separate hairs make up each brow.
    b.add('brows', both(m => Array.from({ length: 9 }, (_, i) => {
      const t = i / 8, x = m * (22 + t * 60), y = 204 + 13 * Math.sin(Math.PI * (.15 + t * .75));
      return line([[x - m * 3, y - 6, 1.5], [x + m * 3, y + 6, 1.1]]);
    }).flat()), 'ink');
    b.add('hairline', both(m => line([[m * 18, 304, 2], [m * 28, 290, 2.4], [m * 52, 279, 2.4], [m * 84, 270, 2]], 2.4, 3)), 'gold', { shade: .6 });
    ears([[113, 186], [104, 236], [124, 258], [158, 272], [170, 260], [164, 226], [142, 196]], 8, .62);
  }
  b.scale(p.size / 1000);
  b.centerOnGround({ x: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
