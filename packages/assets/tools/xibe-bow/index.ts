/**
 * Xibe bow and arrows (锡伯族弓箭): a strung horn bow, or a plain wooden one,
 * on a stand with arrows laid across the lower arms.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The bow lies along X with its string
 * below, as in the Xinjiang heritage hall.
 */
import { CatmullRomCurve3, Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, lathe, lerp, loft, quadMesh, resolveParams, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'xibe-bow', version: '0.3.0', category: 'tools', ethnicGroups: ['xibe'],
  name: { zh: '锡伯族弓箭', en: 'Xibe bow and arrows' },
  nativeName: 'ᠪᡝᡵᡳ',
  summary: {
    zh: '锡伯人清代从东北西迁到伊犁戍边，也带去了弓。传统角弓用竹做胎，一面贴牛角，一面铺牛筋，两头接硬木长梢，梢根垫着牛角弦枕。弓胎、角、筋各在合适的季节做，一张弓要忙一年多。察布查尔有“箭乡”之称，至今年年比箭。',
    en: 'The Xibe carried their bows west when the Qing court sent them from the northeast to guard the Ili valley. The horn bow has a bamboo core, horn on one face, sinew on the other, and long hardwood tips with a small horn bridge for the string. Each layer has its season, so one bow takes over a year. Qapqal, known as the home of archery, still holds contests every year.',
  },
  tags: ['新疆', '察布查尔', '伊犁', '西迁', '射箭', '角弓', 'Xinjiang', 'Qapqal', 'Ili', 'archery', 'horn', 'sinew', 'bamboo'],
  dimensions: [1.368, 0.7, 0.26], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', options: ['horn', 'wood'], default: 'horn', affects: 'geometry',
    label: { zh: '弓式', en: 'Bow' },
    optionLabels: { horn: { zh: '角弓', en: 'Horn bow' }, wood: { zh: '木弓', en: 'Wooden bow' } },
    describe: { zh: '角、竹、筋合成的长梢弓，或弯势平缓的木弓。', en: 'A layered bow with long stiff tips, or a gentler one of plain wood.' },
  },
  length: {
    type: 'range', default: 1.6, min: 1.3, max: 1.72, step: .02, unit: 'm', affects: 'geometry',
    label: { zh: '弓长', en: 'Bow length' },
    describe: { zh: '顺着弓身量，传统弓约 1.6 米。', en: 'Measured along the bow. The traditional one is about 1.6 m.' },
  },
  arrows: {
    type: 'range', default: 5, min: 0, max: 6, step: 1, affects: 'geometry',
    label: { zh: '箭数', en: 'Arrows' },
    describe: { zh: '架上的箭，箭头有宽有窄，也有圆钝的。', en: 'Arrows on the stand, with broad, narrow and blunt heads.' },
  },
  quiver: {
    type: 'choice', options: ['none', 'felt', 'leather'], default: 'none', affects: 'geometry',
    label: { zh: '箭袋', en: 'Quiver' },
    optionLabels: { none: { zh: '不用，箭放架上', en: 'None' }, felt: { zh: '白毡绣花', en: 'Embroidered felt' }, leather: { zh: '皮，钉铜泡', en: 'Studded leather' } },
    describe: { zh: '箭直接放在架上，或插在箭袋里。毡袋绣黑色菱纹和卷草，皮袋钉铜泡，外面还有个小包。', en: 'Arrows lie on the stand or sit in a quiver: white felt stitched with black diamonds and scrolls, or leather with brass studs and a small pocket.' },
  },
  bowCase: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '弓袋', en: 'Bow case' },
    describe: { zh: '白毡弓袋套住弓的中段，两头弓梢露在外面。', en: 'A white felt case covers the middle of the bow and leaves both tips showing.' },
  },
  limbColor: { type: 'color', default: '#6d6a60', label: { zh: '弓臂', en: 'Limbs' }, describe: { zh: '弓臂外面的包层；木弓则是木色。', en: 'Outer covering of the limbs, or the wood of a wooden bow.' } },
  tipColor: { type: 'color', default: '#c08a48', label: { zh: '弓梢', en: 'Tips' }, describe: { zh: '两端的硬木弓梢。', en: 'Hardwood tips.' } },
  gripColor: { type: 'color', default: '#d6c08e', label: { zh: '弓把', en: 'Grip' }, describe: { zh: '手握的中段。', en: 'The part held in the hand.' } },
  standColor: { type: 'color', default: '#6b2f20', label: { zh: '弓架', en: 'Stand' }, describe: { zh: '陈列用的木架。', en: 'The wooden display stand.' } },
});

export type XibeBowParams = ParamValues<typeof params>;
export const presets = {
  horn: {}, wood: { form: 'wood', limbColor: '#c08f4e', tipColor: '#b98343', gripColor: '#8d4a35' }, bow: { arrows: 0, limbColor: '#8a4a26', gripColor: '#7a3d22' },
  felt: { quiver: 'felt' }, cased: { bowCase: true, quiver: 'felt', limbColor: '#5a3322' }, leather: { quiver: 'leather', form: 'wood', limbColor: '#9a5a30', tipColor: '#b98343', gripColor: '#6d3a24' },
} satisfies Record<string, Partial<XibeBowParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  horn: { zh: '角弓', en: 'Horn bow' }, wood: { zh: '木弓', en: 'Wooden bow' }, bow: { zh: '只看弓', en: 'Bow only' },
  felt: { zh: '白毡箭袋', en: 'Felt quiver' }, cased: { zh: '毡弓袋和箭袋', en: 'Felt case and quiver' }, leather: { zh: '皮箭袋', en: 'Leather quiver' },
};

/** Half profiles in shares of the half-span, read off photographs of strung bows. */
const PROFILE = {
  horn: [[0, -.045], [.1, -.035], [.3, 0], [.52, -.13], [.68, -.33], [.76, -.355], [.88, -.3], [1, -.23]],
  wood: [[0, -.025], [.1, -.018], [.3, 0], [.55, -.12], [.78, -.29], [.9, -.35], [1, -.365]],
} as const;
const BOW_Z = .058, REST_Y = .62, POST_X = .2, ARM_Y = .17;
/** A cased bow rests on the straight edge of its case, at this height. */
const CASE_Y = .39, CASE_X = [-.375, -.28, -.2, -.1, .1, .2, .27, .325], CASE_T = .0215;

/** The quiver lies on its straight edge across the lower arms, mouth toward -X: outline from the mouth's foot, counterclockwise. */
const BAG_Z = .06, BAG_T = .024, BAG_X0 = -.21, BAG_X1 = .455;
const bagTop = (x: number) => x < .36 ? lerp(.155, .134, (x - BAG_X0) / (.36 - BAG_X0)) : lerp(.134, .1, (x - .36) / (BAG_X1 - .36));
const bagFoot = (x: number) => x < .36 ? -.0006 : lerp(-.0006, .026, (x - .36) / (BAG_X1 - .36));

export function createAsset(input: Partial<XibeBowParams> = {}) {
  const p = resolveParams(params, input), horn = p.form === 'horn';
  const b = new AssetBuilder(meta.id).zone('limb', p.limbColor).zone('tip', p.tipColor).zone('grip', p.gripColor).zone('stand', p.standColor)
    .zone('horn', '#2a2622').zone('string', '#e6ddc6').zone('shaft', '#8a4b2a').zone('feather', '#2b2a2c').zone('red', '#a83a2c').zone('iron', '#4a4d50').zone('bone', '#eee6d2');
  const unit = new CatmullRomCurve3(PROFILE[p.form].map(([x, y]) => new Vector3(x, y, 0)), false, 'centripetal');
  const half = p.length / 2 / unit.getLength();
  /** Center line and unit normal (toward the outer, sinew side) at share s of one arm. */
  const at = (s: number) => {
    const c = unit.getPointAt(s).multiplyScalar(half), t = unit.getTangentAt(s);
    return { c, n: new Vector3(-t.y, t.x, 0) };
  };
  const kneeS = horn ? .73 : 1;
  const wide = (s: number) => s < .08 ? .014 : s < .2 ? lerp(.014, .0185, (s - .08) / .12) : s < kneeS - .1 ? .0185 : lerp(.0185, .0085, Math.min(1, (s - kneeS + .1) / .14));
  const deep = (s: number) => s < .09 ? .0155 : s < .2 ? lerp(.0155, .0075, (s - .09) / .11) : horn && s > kneeS - .08 ? lerp(.0085, .0115, Math.min(1, (s - kneeS + .08) / .1)) * lerp(1, .68, Math.max(0, (s - .8) / .2)) : .0072;
  // The stand carries the limbs where they arch highest.
  let sRest = 0;
  for (let i = 1; i < 200; i++) if (Math.abs(at(i / 200).c.x - POST_X) < Math.abs(at(sRest).c.x - POST_X)) sRest = i / 200;
  const cased = p.bowCase, rest = at(sRest);
  // Lowest reach of the string: at the horn bridges, or at the nocks of the wooden bow.
  const low = horn ? at(.745).c.y - at(.745).n.y * (deep(.745) + .017) : at(.985).c.y - at(.985).n.y * (deep(.985) + .0008);
  const lift = cased ? CASE_Y + .012 - low : REST_Y - (rest.c.y - deep(sRest) / Math.max(.8, rest.n.y));
  const point = (s: number, off: number, k: number): Vector3Tuple => {
    const { c, n } = at(s);
    return [k * (c.x + n.x * off), c.y + n.y * off + lift, BOW_Z];
  };
  const arm = (ss: readonly number[], lo: number, hi: number, grow = 0, sides = 8): BufferGeometry[] => [-1, 1].map(k => loft(ss.map(s => ({
    at: point(s, deep(s) * (lo + hi) / 2, k), rx: wide(s) + grow, ry: deep(s) * (hi - lo) / 2 + grow,
  })), { sides, side: [0, 0, 1] }));

  // Inside the case only the outer limbs are drawn.
  const run = (horn ? [.09, .15, .22, .32, .42, .52, .6, .67, .75] : [.09, .15, .22, .32, .43, .54, .66, .78, .88]).filter(s => !cased || s > .3);
  b.add('limbs', combine(arm(run, horn ? -.35 : -1, 1, 0, 6)), 'limb');
  if (horn) b.add('belly_horn', combine(arm(run, -1, -.1, -.0008, 5)), 'horn');
  const tips = horn ? [.71, .76, .82, .9, .975] : [.86, .9, .95, .99];
  b.add('tips', combine(arm(tips, -1, 1, horn ? .0006 : .0004)), 'tip');
  b.add('nocks', combine(arm(horn ? [.965, .985, 1] : [.98, .992, 1], -1, 1, .0014)), 'horn');
  const gs = [.1, .05, 0];
  if (!cased) {
  b.add('grip', loft([...gs.map(s => ({ s, k: -1 })), ...gs.slice(0, 2).reverse().map(s => ({ s, k: 1 }))].map(({ s, k }) => ({
    at: point(s, 0, k), rx: wide(s) + (s ? .0012 : .003), ry: deep(s) + (s ? .0012 : .003),
  })), { sides: 8, side: [0, 0, 1] }), 'grip');
  b.add('grip_bindings', combine(arm([.092, .13], -1, 1, .0018)), 'red', { shade: .7 });
  }
  if (horn) b.add('knee_bindings', combine(arm([.69, .725], -1, 1, .0016)), 'red', { shade: .7 });

  // The string bears on a horn bridge at each knee before it reaches the nock.
  const nockS = horn ? .972 : .985, R = .0015, line: Vector3Tuple[] = [];
  const nock = (k: number) => point(nockS, -deep(nockS) - .0008, k);
  if (horn) {
    const s = .745, saddle = .017;
    const top = (k: number) => point(s, -deep(s) - saddle, k);
    b.add('string_bridges', combine([-1, 1].map(k => loft([
      { at: point(s, -deep(s) * .6, k), rx: .008, ry: .011 }, { at: point(s, -deep(s) - saddle + .001, k), rx: .005, ry: .005 },
    ], { rect: true, side: [0, 0, 1] }))), 'horn');
    line.push(nock(-1), top(-1), top(1), nock(1));
  } else line.push(nock(-1), nock(1));
  b.add('string', combine([
    ...line.slice(1).map((q, i) => rod(line[i]!, q, R, 5)),
    ...arm([nockS - .004, nockS + .004], -1, 1, .0024),
  ]), 'string');

  // Two posts, each with an upturned arm for the bow and a long arm for arrows.
  const stand: BufferGeometry[] = [], hold = cased ? CASE_Y : REST_Y;
  for (const k of [-1, 1]) {
    const x = k * POST_X;
    stand.push(
      box([.036, .67, .03], [x, .365, 0]), loft([{ at: [x, 0, 0], rx: .02, ry: .13 }, { at: [x, .022, 0], rx: .02, ry: .125 }, { at: [x, .05, 0], rx: .02, ry: .05 }], { rect: true }),
      box([.036, .026, .1], [x, hold - .013, .04]), box([.036, .05, .012], [x, hold - .001, .087]),
      box([.036, .022, .22], [x, ARM_Y - .011, 0]),
    );
    for (const z of [-.104, .104]) stand.push(box([.036, .032, .012], [x, ARM_Y - .006, z]));
  }
  stand.push(box([POST_X * 2, .034, .016], [0, .68, 0]), box([POST_X * 2, .028, .018], [0, .07, 0]));
  b.add('stand', combine(stand), 'stand');

  const bag = p.quiver !== 'none';
  if (cased || p.quiver === 'felt') b.zone('felt', '#ebe6da').zone('thread', '#24211f');
  /** Small tufts of felt that stand out from an edge. */
  const tuftsAlong = (rim: readonly Point2[], z: number, step = .026) => {
    const tufts: Vector3Tuple[][] = [];
    rim.slice(1).forEach(([x1, y1], i) => {
      const [x0, y0] = rim[i]!, len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / step));
      const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
      for (let j = 0; j < n; j++) {
        const q = (t: number, h: number): Vector3Tuple => [lerp(x0, x1, t) + nx * h, lerp(y0, y1, t) + ny * h, z];
        const tri = [q(j / n, -.001), q((j + 1) / n, -.001), q((j + .5) / n, .0095)];
        tufts.push(tri, [...tri].reverse());
      }
    });
    return triMesh(tufts);
  };
  /** Black couched thread on a felt face; heights are measured from y0. */
  const sewing = (y0: number, face: number) => {
    const quads: Vector3Tuple[][] = [];
    const stitch = (path: readonly Point2[], w = .0016) => path.slice(1).forEach(([x1, y1], i) => {
      const [xa, ya] = path[i]!, len = Math.hypot(x1 - xa, y1 - ya), dx = (x1 - xa) / len * w, dy = (y1 - ya) / len * w;
      const v = (x: number, y: number): Vector3Tuple => [x, y0 + y, face + .0006];
      quads.push([v(xa - dx + dy, ya - dy - dx), v(x1 + dx + dy, y1 + dy - dx), v(x1 + dx - dy, y1 + dy + dx), v(xa - dx - dy, ya - dy + dx)]);
    });
    const scroll = (x: number, y: number, h: number, v: number) => {
      stitch([[x + h * .012, y + v * .012], [x + h * .03, y + v * .012], [x + h * .03, y + v * .026], [x + h * .012, y + v * .026], [x + h * .012, y + v * .012]], .0013);
      stitch([[x + h * .036, y + v * .02], [x + h * .058, y + v * .024], [x + h * .07, y + v * .013], [x + h * .062, y + v * .008]], .0013);
    };
    return { quads, stitch, scroll };
  };
  if (cased) {
    // The case follows the back of the bow above and is straight along the string.
    const back = (x: number) => {
      let y = 0;
      for (let i = 0; i <= 160; i++) { const { c, n } = at(i / 160); if (Math.abs(c.x - Math.abs(x)) < .012) y = Math.max(y, c.y + n.y * deep(i / 160) + lift); }
      return y + .012;
    };
    const xs = CASE_X.map(x => x * p.length / 1.6), tops = xs.map((x, i) => Math.abs(CASE_X[i]!) < .15 ? back(xs[2]!) + .004 : back(x));
    const x0 = xs[0]!, x1 = xs[xs.length - 1]!, front = BOW_Z + CASE_T;
    b.add('bow_case', extrudeFront([[x0, CASE_Y], [x1, CASE_Y], ...xs.map((x, i): Point2 => [x, tops[i]!]).reverse()], CASE_T * 2).translate(0, 0, BOW_Z), 'felt');
    const mouth = (x: number, i: number) => box([.001, tops[i]! - CASE_Y - .012, CASE_T * 2 - .008], [x, (tops[i]! + CASE_Y) / 2, BOW_Z]);
    b.add('bow_case_mouths', combine([mouth(x0 - .0003, 0), mouth(x1 + .0003, tops.length - 1)]), 'horn');
    b.add('bow_case_tufts', tuftsAlong(xs.map((x, i): Point2 => [x, tops[i]!]), BOW_Z + .01, .036), 'felt', { shade: .88 });
    const { quads, stitch, scroll } = sewing(CASE_Y, front), h = (i: number) => tops[i]! - CASE_Y;
    stitch([[x0 + .012, .01], [x0 + .012, h(0) - .008], ...xs.slice(1, -1).map((x, i): Point2 => [x, h(i + 1) - .013]), [x1 - .012, h(tops.length - 1) - .008], [x1 - .012, .01]]);
    for (const cx of [-.05, 0, .05]) { const k = cx ? .044 : .034; stitch([[cx - k, .125], [cx, .125 + k * .72], [cx + k, .125], [cx, .125 - k * .72], [cx - k, .125]], .0019); }
    scroll(x0 + .012, h(0) - .012, 1, -1); scroll(x0 + .012, .004, 1, 1); scroll(x1 - .012, h(tops.length - 1) - .012, -1, -1); scroll(x1 - .012, .004, -1, 1);
    b.add('bow_case_stitching', quadMesh(quads), 'thread');
  }
  const L = .95, r = .0045, slots = [.034, -.034, .06, -.06, .086, -.086];
  const shafts: BufferGeometry[] = [], vanes: BufferGeometry[] = [], bands: BufferGeometry[] = [], iron: BufferGeometry[] = [], blunt: BufferGeometry[] = [];
  for (let i = 0; i < p.arrows; i++) {
    const z = bag ? BAG_Z + (i % 2 ? -.012 : .012) : slots[i]!, y = bag ? ARM_Y + .042 + Math.floor(i / 2) * .034 : ARM_Y + r * .8, x = (t: number) => (t - .54) * L;
    const cone = (t0: number, r0: number, t1: number, r1: number, sides = 5) => rod([x(t0), y, z], [x(t1), y, z], r0, sides, r1);
    shafts.push(cone(.03, r, .94, r));
    bands.push(cone(0, r * .9, .035, r * 1.25), cone(.055, r * 1.15, .3, r * 1.15));
    // Three thin vanes along the last third, one upright; their ends clear the stand.
    for (const a of [0, 1, 2]) {
      const q = Math.PI / 2 + (a * Math.PI * 2) / 3, uy = Math.sin(q), uz = Math.cos(q);
      const edge = ([[.05, 0], [.09, .0115], [.24, .0105], [.31, 0]] as const).map(([t, h]): Vector3Tuple => [x(t), y + uy * (r * .7 + h), z + uz * (r * .7 + h)]);
      vanes.push(quadMesh([edge, [...edge].reverse()]));
    }
    if (bag) continue; // the heads are inside the quiver
    const head = (list: BufferGeometry[], parts: readonly (readonly [number, number, number])[]) => list.push(loft(
      parts.map(([t, w, h]) => ({ at: [x(t), y, z] as Vector3Tuple, rx: w, ry: h })), { sides: 6, side: [0, 0, 1] }));
    if (i % 3 === 0) head(iron, [[.925, .0052, .0052], [.955, .0052, .0045], [.97, .0125, .002], [1, .0008, .0008]]);
    else if (i % 3 === 1) head(blunt, [[.93, .0055, .0055], [.95, .0105, .0105], [.98, .0115, .0115], [1, .006, .006]]);
    else head(iron, [[.925, .0052, .0052], [.95, .0042, .0042], [.965, .0062, .004], [1, .0007, .0007]]);
  }
  if (p.arrows) {
    b.add('arrow_shafts', combine(shafts), 'shaft'); b.add('arrow_vanes', combine(vanes), 'feather');
    b.add('arrow_bands', combine(bands), 'red');
    if (iron.length) b.add('arrowheads', combine(iron), 'iron');
    if (blunt.length) b.add('blunt_heads', combine(blunt), 'bone');
  }
  if (bag) {
    const felt = p.quiver === 'felt';
    if (!felt) b.zone('leather', '#a4683a').zone('brass', '#c9a24a');
    const zone = felt ? 'felt' : 'leather', front = BAG_Z + BAG_T;
    b.add('quiver', loft([BAG_X0, .36, BAG_X1].map(x => ({ at: [x, ARM_Y + (bagTop(x) + bagFoot(x)) / 2, BAG_Z] as Vector3Tuple, rx: BAG_T, ry: (bagTop(x) - bagFoot(x)) / 2 })), { rect: true, side: [0, 0, 1] }), zone);
    b.add('quiver_mouth', box([.001, .139, BAG_T * 2 - .01], [BAG_X0 - .0003, ARM_Y + .0775, BAG_Z]), 'horn');
    if (felt) {
      // Tufts along the mouth, the free edge and the foot; the other long edge is plain.
      const rim: Point2[] = [[BAG_X0, .155], [.36, .134], [BAG_X1, .1], [BAG_X1, .026]];
      b.add('quiver_tufts', tuftsAlong(rim.map(([x, y]): Point2 => [x, ARM_Y + y]), BAG_Z + .012), 'felt', { shade: .88 });
      const { quads, stitch, scroll } = sewing(ARM_Y, front);
      stitch([[BAG_X0 + .012, .008], [BAG_X0 + .012, .144], [.357, .124], [BAG_X1 - .011, .093], [BAG_X1 - .011, .034]]);
      for (const cx of [.082, .124]) stitch([[cx - .036, .07], [cx, .096], [cx + .036, .07], [cx, .044], [cx - .036, .07]]);
      scroll(BAG_X0 + .012, .144, 1, -1); scroll(BAG_X0 + .012, .004, 1, 1); scroll(.4, .11, -1, -1); scroll(.4, .008, -1, 1);
      b.add('quiver_stitching', quadMesh(quads), 'thread');
    } else {
      const stud = (x: number, y: number, s: number) => lathe([[s, 0], [0, s * .6]], 6).rotateX(Math.PI / 2).translate(x, ARM_Y + y, front - .0003);
      const cx = .27, cy = .068;
      b.add('quiver_studs', combine([
        stud(cx, cy, .015), ...Array.from({ length: 10 }, (_, i) => stud(cx + Math.cos(i / 10 * Math.PI * 2) * .044, cy + Math.sin(i / 10 * Math.PI * 2) * .034, .0075)),
        ...Array.from({ length: 13 }, (_, i) => stud(lerp(BAG_X0 + .03, .37, i / 12), .013, .0085)),
        ...[.13, .18, .23, .28, .33, .38].map(x => stud(x, bagTop(x) - .013, .0085)),
      ]), 'brass');
      b.add('quiver_pocket', box([.15, .098, .024], [.025, ARM_Y + .078, front + .0115]), 'leather', { shade: .92 });
      b.add('quiver_flap', box([.158, .06, .004], [.025, ARM_Y + .1, front + .025]), 'leather', { shade: 1.08 });
      // The shoulder strap hangs in a loop between the arms of the stand.
      b.add('quiver_strap', loft(([[-.13, .004], [-.12, -.05], [-.06, -.098], [.03, -.108], [.11, -.075], [.14, -.03], [.145, .004]] as const).map(([x, y]) => ({
        at: [x, ARM_Y + y, BAG_Z + .004] as Vector3Tuple, rx: .015, ry: .0016 })), { rect: true, side: [0, 0, 1] }), 'leather', { shade: .85 });
    }
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
