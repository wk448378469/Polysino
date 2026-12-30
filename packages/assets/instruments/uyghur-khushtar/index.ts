/**
 * Uyghur khushtar (胡西塔尔): a small bowed fiddle with a pear-shaped ribbed
 * bowl, waist scoops for the bow, a skylark head and seven sympathetic strings.
 * Part sizes follow a published description. Sources: ./culture.md
 *
 * Meters, Y up, strings face +Z. Inside createAsset y = 0 is the foot of the bowl.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, eggPeg, extrudeShape, lathe, loft, quadMesh, resolveParams, rod, shapeFrom, smallPeg, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-khushtar', version: '0.3.0', category: 'instruments', ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族胡西塔尔', en: 'Uyghur khushtar' },
  summary: {
    zh: '琴头雕着一只昂首的百灵鸟。二十世纪七十年代，制琴师吐尔逊江照着石窟壁画和文物图像，把失传的古琴重新做了出来。四根弦用弓拉，指板旁还有七根细弦跟着轻轻共鸣。',
    en: 'A skylark lifts its head at the top of this fiddle. In the 1970s the maker Tursunjan brought back a lost instrument from cave murals and old pictures. Four strings are bowed, and seven thin ones beside them ring along in sympathy.',
  },
  tags: ['新疆', '乌鲁木齐', '拉弦', '木卡姆', '共鸣弦', '百灵鸟', 'Xinjiang', 'fiddle', 'bowed', 'muqam', 'sympathetic strings', 'skylark'],
  dimensions: [0.532, 0.684, 0.137], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  decoration: {
    type: 'choice', default: 'plain', options: ['plain', 'inlaid'], affects: 'geometry', label: { zh: '装饰', en: 'Decoration' },
    optionLabels: { plain: { zh: '素面', en: 'Plain' }, inlaid: { zh: '骨饰', en: 'Inlaid' } },
    describe: { zh: '骨饰款沿面板边缘嵌一圈黑白尖齿，指板嵌一串菱形，百灵鸟翘着尾巴。', en: 'The inlaid fiddle has black and white teeth round the soundboard and a chain of diamonds on the fingerboard. Its skylark holds up its tail.' },
  },
  sympathetic: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '共鸣弦', en: 'Sympathetic strings' },
    describe: { zh: '七根不用弓拉的细钢弦，会随主弦共振。合奏时嫌余音杂，也有不装的。', en: 'Seven thin steel strings that are never bowed but ring with the others. Some fiddles leave them out for ensemble playing.' },
  },
  bow: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '琴弓', en: 'Bow' },
    describe: { zh: '用的是小提琴弓。', en: 'A violin bow is used.' },
  },
  woodColor: { type: 'color', default: '#8a4a26', label: { zh: '琴身', en: 'Body' }, describe: { zh: '桑木或杏木的琴箱、琴颈和琴头。', en: 'Bowl, neck and head of mulberry or apricot wood.' } },
  topColor: { type: 'color', default: '#d8ac68', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '鱼鳞松薄板。', en: 'Thin spruce board.' } },
  darkColor: { type: 'color', default: '#2c211d', label: { zh: '指板与弦轴', en: 'Fingerboard and pegs' }, describe: { zh: '涂成黑色的硬木部件。', en: 'Hardwood parts painted black.' } },
});

export type UyghurKhushtarParams = ParamValues<typeof params>;
export const presets = {
  chestnut: {},
  pale: { woodColor: '#b0743f', topColor: '#e8cb92' },
  inlaid: { decoration: 'inlaid', woodColor: '#a5632f', topColor: '#dfa22e', darkColor: '#b06f30' },
  fourStrings: { sympathetic: false },
} satisfies Record<string, Partial<UyghurKhushtarParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  chestnut: { zh: '棕漆', en: 'Brown varnish' }, pale: { zh: '浅漆', en: 'Pale varnish' }, inlaid: { zh: '黄面骨饰', en: 'Yellow, inlaid' }, fourStrings: { zh: '只有四根主弦', en: 'Four strings only' },
};

/**
 * Bowl sections: height, half-width, depth behind the board, scoop cut into the edge.
 * The outline is widest a third of the way up, as measured on a museum photograph.
 */
const BOWL: readonly (readonly [number, number, number, number])[] = [
  [0, .014, .022, 0], [.006, .032, .034, 0], [.024, .056, .05, 0], [.06, .0775, .063, 0], [.112, .0875, .071, 0], [.158, .0823, .069, 0],
  [.174, .0775, .067, .0225], [.2, .0695, .064, .024], [.24, .0572, .056, 0], [.285, .038, .046, 0], [.32, .0265, .039, 0], [.345, .02, .034, 0],
];
const STRIP = .02, SLOPE = .12, BOARD = .003, STAVES = 6;
/** The board has a flat ridge and slopes gently to both sides. */
const drop = (x: number) => -SLOPE * Math.max(0, Math.abs(x) - STRIP);

/** One section of the bowl, from the right edge round the back to the left. */
function section([y, w, d, scoop]: (typeof BOWL)[number], wall: number): Vector3Tuple[] {
  const edge = w - scoop - wall, side = w - wall, top = drop(w - scoop) - BOARD, rim = drop(w) - BOARD - (scoop ? .011 : .001);
  const arc = Array.from({ length: STAVES + 1 }, (_, i): Vector3Tuple => {
    const a = i / STAVES * Math.PI;
    return [Math.cos(a) * side, y, rim - Math.sin(a) * (d - wall)];
  });
  return [[edge, y, top], ...arc, [-edge, y, top]];
}
const skin = (rings: Vector3Tuple[][], inward = false) => rings.slice(1).flatMap((up, r) => up.slice(1).map((_, i) => {
  const lo = rings[r]!, q = [lo[i]!, lo[i + 1]!, up[i + 1]!, up[i]!];
  return inward ? q.reverse() : q;
}));
const lid = (ring: Vector3Tuple[], up: boolean) => ring.slice(2).map((_, i) => up ? [ring[0]!, ring[i + 1]!, ring[i + 2]!] : [ring[0]!, ring[i + 2]!, ring[i + 1]!]);

export function createAsset(input: Partial<UyghurKhushtarParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('top', p.topColor).zone('dark', p.darkColor)
    .zone('bone', '#e4d6b4').zone('ink', '#1f1a18').zone('string', '#cfc9b8').zone('hair', '#ece5d4');
  const inlaid = p.decoration === 'inlaid';
  const wire = (path: Vector3Tuple[], r: number) => loft(path.map(at => ({ at, rx: r, ry: r })), { sides: 3 });
  const TOP = .345, NUT = .475, BOX = .56;

  const outer = BOWL.map(s => section(s, 0));
  const inner = BOWL.slice(1, -1).map(([y, w, d, s], i, all): Vector3Tuple[] =>
    section([i === 0 ? y + .003 : i === all.length - 1 ? y - .002 : y, w, d, s], .004));
  const last = inner.length - 1;
  // The rim joins the outer and inner skins; the board is glued on top of it.
  const rim = [0, 1].flatMap(k => {
    const at = (r: Vector3Tuple[]) => r[k ? r.length - 1 : 0]!;
    const o = outer.slice(1, -1).map(at), n = inner.map(at);
    return n.slice(1).map((_, i) => k ? [n[i]!, n[i + 1]!, o[i + 1]!, o[i]!] : [o[i]!, o[i + 1]!, n[i + 1]!, n[i]!]);
  });
  const ends = [0, 1].flatMap(k => {
    const o = outer.slice(k ? -2 : 0, k ? undefined : 2), n = k ? inner[last]! : inner[0]!, R = n.length - 1;
    const [lo, hi] = [o[0]!, o[1]!];
    return k ? [[n[0]!, lo[0]!, hi[0]!, hi[R]!], [n[0]!, hi[R]!, lo[R]!, n[R]!]] : [[lo[R]!, lo[0]!, hi[0]!, n[0]!], [lo[R]!, n[0]!, n[R]!, hi[R]!]];
  });
  b.add('resonator', combine([quadMesh([...skin(outer), ...rim, ...ends]), triMesh([...lid(outer[0]!, false), ...lid(outer[outer.length - 1]!, true)])]), 'wood');
  b.add('resonator_hollow', combine([quadMesh(skin(inner, true)), triMesh([...lid(inner[0]!, true), ...lid(inner[last]!, false)])]), 'wood', { shade: .65 });

  // Three flat pieces make the ridged board. The sound holes are cut right through.
  const edge: Point2[] = [[STRIP, .002], ...BOWL.slice(1).map(([y, w, , s]): Point2 => [w - s, y])];
  const hole: Point2[] = [[.031, .184], [.0305, .156], [.034, .136], [.041, .1275], [.049, .1275], [.054, .134], [.052, .141], [.045, .1415], [.0415, .137], [.0375, .142], [.035, .156]];
  const flip = (q: Point2[]) => q.map(([x, y]): Point2 => [-x, y]).reverse();
  const sheet = (q: Point2[], holes: Point2[][] = []) => {
    const g = extrudeShape(shapeFrom(q, holes), BOARD).translate(0, 0, -BOARD / 2), v = g.getAttribute('position');
    for (let i = 0; i < v.count; i++) v.setZ(i, v.getZ(i) + drop(v.getX(i)));
    g.computeVertexNormals();
    return g;
  };
  b.add('soundboard', combine([
    sheet([[-.012, 0], [.012, 0], [STRIP, .002], [STRIP, TOP], [-STRIP, TOP], [-STRIP, .002]]), sheet(edge, [hole]), sheet(flip(edge), [flip(hole)]),
  ]), 'top');

  b.add('neck', loft([
    { at: [0, TOP - .006, -.0135], rx: .0145, ry: .0165 }, { at: [0, TOP + .03, -.0125], rx: .0175, ry: .0155 }, { at: [0, NUT + .001, -.0085], rx: .0125, ry: .0115 },
  ], { rect: true }), 'wood');
  const half = (y: number) => .0125 + (NUT - y) * .055;
  b.add('fingerboard', loft([{ at: [0, .243, .0053], rx: half(.243), ry: .0027 }, { at: [0, NUT - .001, .0053], rx: .0125, ry: .0027 }], { rect: true }), 'dark');
  b.add('nut', box([.025, .004, .0075], [0, NUT + .001, .0065]), 'bone');

  if (inlaid) {
    // White strips with black teeth follow the edge of the board; diamonds run up the fingerboard.
    const run = [[.0507, .02], ...edge.filter(([, y]) => y > .02 && y < .33), [.0239, .33]] as Point2[];
    const leg = run.slice(1).map((q, i) => Math.hypot(q[0] - run[i]![0], q[1] - run[i]![1])), all = leg.reduce((a, c) => a + c, 0), N = 15;
    const on = (t: number): Point2 => {
      let s = t * all, i = 0;
      while (i < leg.length - 1 && s > leg[i]!) s -= leg[i++]!;
      return [0, 1].map(k => run[i]![k]! + (run[i + 1]![k]! - run[i]![k]!) * s / leg[i]!) as unknown as Point2;
    };
    const lift = ([x, y]: Point2, k: number, up: number): Vector3Tuple => [k * x, y, drop(x) + up];
    // Outer and inner edge of the strip at each step, square to the outline.
    const step = Array.from({ length: N + 1 }, (_, i) => {
      const [m, n, q] = [on(Math.max(0, (i - .5) / N)), on(Math.min(1, (i + .5) / N)), on(i / N)], l = Math.hypot(n[0] - m[0], n[1] - m[1]);
      return [q, [q[0] - (n[1] - m[1]) / l * .0085, q[1] + (n[0] - m[0]) / l * .0085]] as [Point2, Point2];
    });
    const strips: Vector3Tuple[][] = [], teeth: Vector3Tuple[][] = [];
    for (const k of [1, -1]) for (let i = 0; i < N; i++) {
      const [[a, c], [e, f]] = [step[i]!, step[i + 1]!], q = [lift(a, k, .0004), lift(e, k, .0004), lift(f, k, .0004), lift(c, k, .0004)];
      const mid: Point2 = [(c[0] + f[0]) / 2, (c[1] + f[1]) / 2], t = [lift(a, k, .0008), lift(e, k, .0008), lift(mid, k, .0008)];
      strips.push(k > 0 ? q : q.reverse()); teeth.push(k > 0 ? t : t.reverse());
    }
    const face = .0083;
    b.add('edge_inlay', quadMesh(strips), 'bone');
    b.add('edge_teeth', triMesh(teeth), 'ink');
    b.add('fingerboard_inlay', quadMesh([
      ...[.275, .315, .355, .395, .435].map((y): Vector3Tuple[] => [[0, y - .017, face], [half(y) * .62, y, face], [0, y + .017, face], [-half(y) * .62, y, face]]),
      ...[1, -1].map((k): Vector3Tuple[] => { const q = [[.243, 1], [NUT - .001, 1], [NUT - .001, .86], [.243, .86]].map(([y, s]): Vector3Tuple => [k * half(y!) * s!, y!, face]); return k > 0 ? q : q.reverse(); }),
    ]), 'bone');
  }

  // Peg box, open front and back, and the skylark that crowns it.
  const pz = -.0085;
  b.add('peg_box', extrudeShape(shapeFrom([[-.0125, NUT], [.0125, NUT], [.0112, BOX], [-.0112, BOX]],
    [[[-.0068, NUT + .004], [.0068, NUT + .004], [.006, BOX - .009], [-.006, BOX - .009]]]), .023).translate(0, 0, pz), 'wood');
  b.add('skylark', loft([
    { at: [0, BOX - .002, pz], rx: .0095, ry: .0095 }, { at: [0, BOX + .014, pz], rx: .0148, ry: .0145 }, { at: [0, BOX + .028, pz + .001], rx: .0132, ry: .0135 },
    { at: [0, BOX + .04, pz + .003], rx: .0078, ry: .008 }, { at: [0, BOX + .049, pz + .005], rx: .0088, ry: .0098 }, { at: [0, BOX + .058, pz + .009], rx: .0056, ry: .0062 },
    { at: [0, BOX + .065, pz + .018], rx: .0012, ry: .0012 },
  ], { sides: 8 }), 'wood', { shade: 1.05 });
  if (inlaid) b.add('skylark_tail', loft([{ at: [0, BOX + .014, pz - .01], rx: .005, ry: .002 }, { at: [0, BOX + .05, pz - .029], rx: .013, ry: .0014 }], { rect: true }), 'wood', { shade: .92 });
  b.add('skylark_eyes', combine([-1, 1].map(k => box([.0022, .0026, .0026], [k * .005, BOX + .053, pz + .0105]))), 'dark');

  // Outer strings go to the lower pegs, so no two strings cross.
  const pegs = [[-1, .011], [-1, .052], [1, .065], [1, .031]] as const;
  b.add('tuning_pegs', combine(pegs.map(([k, y]) => {
    const g = eggPeg(.028, .045, .0115, 6).translate(-.0095, 0, 0);
    return (k < 0 ? g.rotateZ(Math.PI) : g).translate(0, NUT + y, pz);
  })), 'dark');

  const BR = .172, crown = .022, sr = .0006;
  b.add('bridge', loft([{ at: [0, BR, -.0018], rx: .03, ry: .0035 }, { at: [0, BR, crown], rx: .024, ry: .0012 }], { rect: true }), 'bone');
  b.add('tailpiece', loft([{ at: [0, .032, .0055], rx: .006, ry: .0012 }, { at: [0, .125, .0145], rx: .021, ry: .0014 }], { rect: true }), 'dark');
  b.add('tail_loop', wire([[0, .034, .0055], [0, 0, .0006], [0, -.007, -.004]], .0013), 'dark');
  b.add('main_strings', combine(pegs.flatMap(([k, y], i) => {
    const s = i - 1.5;
    const path: Vector3Tuple[] = [[s * .0095, .123, .016], [s * .011, BR, crown + sr * .5], [s * .0056, NUT + .001, .0102 + sr * .5], [k * (y < .04 ? .0054 : .003), NUT + y, pz + .0032]];
    return [wire(path, sr)];
  })), 'string');

  if (p.sympathetic) {
    // Seven small pegs on the player's right of the neck. Each string dives through its own hole in the fingerboard.
    const row = Array.from({ length: 7 }, (_, i) => ({ x: (i - 3) * .0042, y: NUT - .014 - (6 - i) * .0178 }));
    b.add('sympathetic_pegs', combine(row.map(({ y }) => smallPeg().rotateZ(Math.PI).translate(-half(y) + .006, y, -.004))), 'dark');
    b.add('sympathetic_strings', combine(row.flatMap(({ x, y }) => {
      const e = -half(y) + .0035;
      const path: Vector3Tuple[] = [[x * .8, -.0003, .0004], [x, BR, .0098], [e, y, .0085], [e, y, -.003]];
      return [wire(path.slice(0, 3), .00045), rod(path[2]!, path[3]!, .00045, 3)];
    })), 'string', { shade: .9 });
  }

  // Turned post with a curved foot that rests on the player's left thigh.
  b.add('leg_rest', combine([
    lathe([[0, -.048], [.0065, -.048], [.0052, -.034], [.0085, -.029], [.0085, -.024], [.0068, -.021], [.0115, -.006], [.0115, .002], [0, .002]], 6).translate(0, 0, -.0125),
    loft(([[-.034, -.0555], [-.019, -.0485], [0, -.0465], [.019, -.0485], [.034, -.0555]] as Point2[]).map(([x, y]) => ({ at: [x, y, -.0125] as Vector3Tuple, rx: .0025, ry: .008 })), { rect: true, side: [0, 1, 0] }),
  ]), 'dark');

  if (p.bow) {
    // The hair rests on the strings between the bridge and the fingerboard, tilted as in a slow stroke.
    const y = .208, z = crown + sr * 1.5 - (crown - .0102) * (y - BR) / (NUT + .001 - BR), h = .33;
    const place = (g: BufferGeometry) => g.rotateZ(.7).translate(0, y, z);
    b.add('bow_hair', place(box([h * 2, .009, .0008], [0, 0, .0003])), 'hair');
    b.add('bow_stick', place(loft([[-h - .025, .02], [-h * .4, .0155], [h * .4, .0155], [h, .02]].map(([x, d]) => ({ at: [x!, 0, d!] as Vector3Tuple, rx: .0035, ry: .0035 })), { sides: 4, side: [0, 1, 0] })), 'wood', { shade: .7 });
    b.add('bow_ends', place(combine([box([.045, .011, .0185], [-h + .012, 0, .0095]), box([.014, .01, .0205], [h - .004, 0, .0105])])), 'dark');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p, courseLayout: { courses: p.sympathetic ? 11 : 4, stringsPerCourse: 1, totalStrings: p.sympathetic ? 11 : 4, melodyStrings: 4, sympatheticStrings: p.sympathetic ? 7 : 0 } });
}

export default createAsset;
