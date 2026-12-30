/**
 * Uyghur aijieke (艾捷克): a spike fiddle in two forms. The modern one has four
 * strings and a round body of inlaid staves; the Hami one has a tube body, two
 * bowed strings with the bow caught between them, and ten sympathetic strings.
 * Sources: ./culture.md
 *
 * Meters, Y up, strings face +Z. Inside createAsset the origin is the body centre.
 */
import { Matrix4, Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeShape, lathe, loft, quadMesh, resolveParams, rod, shapeFrom, smallPeg,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-aijieke', version: '0.3.1', category: 'instruments', ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族艾捷克', en: 'Uyghur aijieke (gijak)' },
  summary: {
    zh: '木卡姆乐队里的拉弦琴。圆圆的琴箱用深浅两色木条拼成，里面还绷着一层皮，木板和皮一起发声。哈密的艾捷克又是另一副样子：琴筒细长，弓毛夹在两根弦当中，十根细弦在下面跟着响。',
    en: 'The bowed voice of the muqam ensemble. Its round body is pieced from light and dark staves, with a skin stretched inside, so wood and skin sound together. Hami makes a different one: a narrow tube, a bow caught between two strings, and ten thin strings ringing below.',
  },
  tags: ['新疆', '哈密', '喀什', '拉弦', '木卡姆', '共鸣弦', 'Xinjiang', 'Hami', 'Kashgar', 'fiddle', 'bowed', 'muqam', 'gijak'],
  dimensions: [0.622, 0.7, 0.179], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', default: 'modern', options: ['modern', 'hami'], affects: 'geometry',
    label: { zh: '形制', en: 'Form' },
    optionLabels: { modern: { zh: '四弦艾捷克', en: 'Four-string' }, hami: { zh: '哈密艾捷克', en: 'Hami' } },
    describe: { zh: '四弦琴是现代乐队用的，圆箱木面；哈密琴是筒形皮面，带共鸣弦。', en: 'The four-string form is the modern ensemble fiddle with a round body and wooden face. The Hami form has a tube, a skin face and sympathetic strings.' },
  },
  bow: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '琴弓', en: 'Bow' },
    describe: { zh: '四弦琴的弓在弦外拉，哈密琴的弓毛夹在两根主弦之间。', en: 'It plays across the outside of the four strings, but passes between the two main strings of the Hami form.' },
  },
  woodColor: { type: 'color', default: '#7a4526', label: { zh: '深色木', en: 'Dark wood' }, describe: { zh: '琴箱、琴杆和琴头。', en: 'Body, neck and head.' } },
  lightColor: { type: 'color', default: '#c98f45', label: { zh: '浅色木', en: 'Light wood' }, describe: { zh: '面板和相间的浅色木条。', en: 'Face board and the light staves between the dark ones.' } },
  skinColor: { type: 'color', default: '#d8c6a0', label: { zh: '皮膜', en: 'Skin' }, describe: { zh: '哈密琴的皮面，或四弦琴箱内的皮膜。', en: 'The face of the Hami form, or the skin inside the four-string body.' } },
  darkColor: { type: 'color', default: '#2b211d', label: { zh: '面圈与底柱', en: 'Face ring and post' }, describe: { zh: '深色的面圈、系弦板和底柱。', en: 'Dark ring round the face, tailpiece and foot post.' } },
});

export type UyghurAijiekeParams = ParamValues<typeof params>;
export const presets = {
  modern: {},
  hami: { form: 'hami', woodColor: '#5d3a28', darkColor: '#8b8a86' },
  redBrown: { woodColor: '#5a2322', lightColor: '#8a4a38' },
} satisfies Record<string, Partial<UyghurAijiekeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  modern: { zh: '拼木圆箱', en: 'Inlaid round body' }, hami: { zh: '哈密艾捷克', en: 'Hami' }, redBrown: { zh: '红棕漆', en: 'Red-brown' },
};

const SEG = 16;
/** A turned shell around the Z axis; profile points are [radius, z], back to front. */
const turned = (profile: Point2[]) => lathe(profile, SEG, Math.PI / SEG).rotateX(Math.PI / 2);

/** A peg along +X: stem, collar, round head and a small button. */
const ballPeg = () => lathe([[0, -.0095], [.0032, -.0095], [.0032, .021], [.0056, .0245], [.0034, .028], [.0118, .0355], [.0118, .043], [.0036, .0505], [.0046, .0545], [0, .058]], 6).rotateZ(-Math.PI / 2);

/** One flat stave between the face and the belly, with an optional round hole. */
function stave(i: number, front: Point2, back: Point2, hole: boolean): BufferGeometry {
  const a = (i + .5) / SEG * Math.PI * 2, h = Math.PI / SEG, cos = Math.cos(h);
  const [r0, z0] = [front[0] * cos, front[1]], [r1, z1] = [back[0] * cos, back[1]], len = Math.hypot(r1 - r0, z1 - z0);
  const w0 = front[0] * Math.sin(h), w1 = back[0] * Math.sin(h);
  const ring = Array.from({ length: 6 }, (_, k): Point2 => [.0045 * Math.cos(k * Math.PI / 3), len * .56 + .0045 * Math.sin(k * Math.PI / 3)]);
  const g = extrudeShape(shapeFrom([[w0, 0], [w1, len], [-w1, len], [-w0, 0]], hole ? [ring] : []), .003).translate(0, 0, -.0015);
  const out = new Vector3(Math.cos(a), Math.sin(a), 0), down = out.clone().multiplyScalar((r1 - r0) / len).setZ((z1 - z0) / len);
  const side = new Vector3(Math.sin(a), -Math.cos(a), 0), normal = side.clone().cross(down);
  return g.applyMatrix4(new Matrix4().makeBasis(side, down, normal).setPosition(out.multiplyScalar(r0).setZ(z0)));
}

export function createAsset(input: Partial<UyghurAijiekeParams> = {}) {
  const p = resolveParams(params, input), hami = p.form === 'hami';
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('light', p.lightColor).zone('skin', p.skinColor).zone('dark', p.darkColor)
    .zone('bone', '#e4d6b4').zone('string', '#cfc9b8').zone('hair', '#ece5d4');
  // Body bottom, front of the face, front of the neck, bridge, nut, pegbox length, top and foot, from the body centre.
  const d = hami
    ? { R: .062, face: .0885, neck: .0905, neckEnd: .0565, bridge: -.008, nut: .462, box: .1, top: .72, foot: -.25, half: .0125, spread: .0125 }
    : { R: .075, face: .0593, neck: .0598, neckEnd: .054, bridge: -.01, nut: .32, box: .115, top: .51, foot: -.19, half: .0125, spread: .036 };
  const sr = .0006, crown = d.face + .022;

  if (hami) {
    // A hollow tube, open at the back, with the skin drawn over its front.
    b.add('resonator', turned([[.036, -.0865], [.04, -.0865], [.058, -.05], [.062, .02], [.0605, .0875], [.0565, .0875], [.058, .02], [.054, -.048], [.036, -.0865]]), 'wood');
    b.add('skin', turned([[0, .0865], [.0565, .0865], [.0615, .078], [.0628, .078], [.0605, d.face], [0, d.face]]), 'skin');
  } else {
    const face: Point2 = [.0491, .057], belly: Point2 = [.075, 0]; // the staves reach the widest part
    b.add('resonator', turned([[0, -.075], [.034, -.067], [.063, -.0407], belly, [.0722, 0], [.0607, -.039], [.0326, -.0645], [0, -.0722]]), 'wood');
    const staves = Array.from({ length: SEG }, (_, i) => stave(i, face, belly, i % 2 === 1));
    b.add('staves_light', combine(staves.filter((_, i) => i % 2 === 0)), 'light');
    b.add('staves_dark', combine(staves.filter((_, i) => i % 2 === 1)), 'wood', { shade: .9 });
    b.add('soundboard', turned([[0, .0566], [.0476, .0566], [.0491, d.face], [0, d.face]]), 'light', { shade: 1.05 });
    b.add('membrane', turned([[0, .0004], [.0732, .0004], [.0732, .0016], [0, .0016]]), 'skin');
    b.add('sound_post', rod([.012, 0, .001], [.012, 0, .0568], .003, 5), 'light');
    b.add('face_rim', turned([[.0549, .0458], [.0502, .0598], [.0462, .0598]]), 'dark');
    // A long U-shaped slit lies under the strings.
    const slit: Point2[] = [[-.0185, .035], [-.0185, .004], [-.0135, -.002], [-.0085, .004], [-.0085, .035]], sz = d.face + .0004;
    b.add('sound_hole', quadMesh(slit.slice(1).map(([x1, y1], i) => {
      const [x0, y0] = slit[i]!, l = Math.hypot(x1 - x0, y1 - y0), [u, v] = [-(y1 - y0) / l * .0008, (x1 - x0) / l * .0008];
      return [[x0 - u, y0 - v, sz], [x1 - u, y1 - v, sz], [x1 + u, y1 + v, sz], [x0 + u, y0 + v, sz]] as Vector3Tuple[];
    })), 'dark', { shade: .6 });
  }

  // Neck, fingerboard and nut.
  const depth = .027, wide = d.half * (hami ? 1.05 : 1.7), half = (y: number) => d.half + (wide - d.half) * (d.nut - y) / (d.nut - d.neckEnd);
  b.add('neck', loft([{ at: [0, d.neckEnd, d.neck - depth / 2], rx: wide, ry: depth / 2 }, { at: [0, d.nut + .001, d.neck - depth / 2], rx: d.half, ry: depth / 2 }], { rect: true }), 'wood');
  const board = hami ? d.neck : d.neck + .0055;
  if (!hami) {
    b.add('fingerboard', loft([{ at: [0, .041, d.neck + .0025], rx: wide, ry: .003 }, { at: [0, d.nut - .001, d.neck + .0025], rx: d.half, ry: .003 }], { rect: true }), 'wood', { shade: .72 });
    // Pale inlay follows both edges.
    b.add('neck_inlay', quadMesh([-1, 1].map((k) => {
      const [y0, y1] = [.043, d.nut - .004], iz = board + .0004, e = (y: number, o: number) => k * (half(y) - o);
      const q: Vector3Tuple[] = [[e(y0, .0042), y0, iz], [e(y0, .0018), y0, iz], [e(y1, .0014), y1, iz], [e(y1, .003), y1, iz]];
      return k > 0 ? q : q.reverse();
    })), 'bone');
    // Darts and small blossoms run up the middle: [tip, shoulder, base, half width].
    const marks = [[.11, .062, .055, .0068], [.123, .12, .117, .003], [.133, .13, .127, .003], [.142, .164, .169, .0052], [.1795, .1765, .1735, .003],
      [.211, .189, .184, .005], [.223, .22, .217, .003], [.233, .23, .227, .003], [.242, .3, .306, .0052]] as const, mz = board + .0004;
    b.add('neck_motifs', quadMesh(marks.map(([tip, sh, base, w]) => {
      const q: Vector3Tuple[] = [[0, tip, mz], [-w, sh, mz], [0, base, mz], [w, sh, mz]];
      return tip > base ? q : q.reverse();
    })), 'bone');
    b.add('neck_collar', lathe([[0, d.nut - .0095], [.0165, d.nut - .0095], [.0186, d.nut - .0055], [.0165, d.nut - .0015], [0, d.nut - .0015]], 8).translate(0, 0, d.neck - depth / 2), 'wood', { shade: .85 });
  }
  b.add('nut', box([d.half * 2, .004, board - d.neck + .0055], [0, d.nut + .001, (d.neck + board + .0035) / 2]), 'bone');

  // Slotted pegbox between two turned collars, and a turned finial.
  const pz = d.neck - depth / 2, B = d.nut + d.box;
  b.add('peg_box', extrudeShape(shapeFrom([[-.0125, d.nut], [.0125, d.nut], [.0125, B], [-.0125, B]],
    [[[-.0066, d.nut + .005], [.0066, d.nut + .005], [.0066, B - .012], [-.0066, B - .012]]]), depth).translate(0, 0, pz), 'wood');
  const T = d.top - B;
  b.add('finial', lathe((hami
    ? [[0, -.003], [.0165, -.003], [.0165, .006], [.011, .014], [.021, T * .27], [.021, T * .34], [.0085, T * .44], [.0075, T * .6], [.012, T * .64], [.008, T * .7], [.0125, T * .8], [0, T]]
    : [[0, -.003], [.0175, -.003], [.0175, .005], [.0105, .011], [.0135, T * .28], [.0205, T * .62], [.0215, T * .7], [.009, T * .79], [.0085, T * .9], [0, T]]) as Point2[], 8).translate(0, B, pz), 'wood', { shade: 1.08 });

  // Outer strings go to the lower pegs, so no two strings cross.
  const pegs: readonly (readonly [side: number, y: number])[] = hami ? [[-1, .034], [1, .058]] : [[-1, .014], [-1, .056], [1, .078], [1, .035]];
  b.add('tuning_pegs', combine(pegs.map(([k, y]) => {
    const g = ballPeg();
    return (k < 0 ? g.rotateZ(Math.PI) : g).translate(0, d.nut + y, pz);
  })), 'wood', { shade: .7 });

  b.add('bridge', loft([{ at: [0, d.bridge, d.face - .0006], rx: hami ? .02 : .025, ry: .0035 }, { at: [0, d.bridge, crown], rx: hami ? .014 : .021, ry: .0012 }], { rect: true }), 'bone');

  // Post, and a tail strap that follows the curve of the body round to the front.
  const strap: Vector3Tuple[] = hami ? [[0, -.0725, .02], [0, -.071, .083], [0, -.058, .0945]] : [[0, -.079, .008], [0, -.056, .058], [0, -.04, .0665]];
  b.add('tailpiece', loft(strap.map((at, i) => ({ at, rx: hami ? .009 + i * .001 : .013 + i * .002, ry: hami ? .0015 : [.006, .005, .0015][i]! })), { rect: true }), 'dark');
  if (hami) b.add('spike', combine([rod([0, d.foot, .012], [0, -.0595, .012], .0032, 6), lathe([[0, -.076], [.009, -.076], [.011, -.069], [.011, -.058], [0, -.058]], 8).translate(0, 0, .012)]), 'dark');
  else {
    const f = d.foot;
    // A long turned post ends in a crescent that sits over the player's thigh.
    b.add('post', combine([
      lathe([[0, f + .019], [.0085, f + .019], [.0105, f + .026], [.0055, f + .034], [.0075, f + .052], [.0125, f + .084], [.0085, f + .09], [.014, f + .097], [.014, -.071], [0, -.071]], 8).translate(0, 0, .008),
      loft([-1, -.8, -.45, 0, .45, .8, 1].map((k) => ({ at: [k * .055, f + .0005 + .021 * (1 - k * k), .008] as Vector3Tuple, rx: .009 - .006 * k * k, ry: .0034 - .0029 * k * k })), { rect: true, side: [0, 0, 1] }),
    ]), 'dark');
  }
  const n = pegs.length, last = strap[strap.length - 1]!, line = (y: number) => crown + (board + .0035 - crown) * (y - d.bridge) / (d.nut + .001 - d.bridge);
  b.add('main_strings', combine(pegs.flatMap(([k, y], i) => {
    const s = (i - (n - 1) / 2) / ((n - 1) / 2);
    const path: Vector3Tuple[] = [[s * (hami ? .005 : .013), last[1] - .001, last[2] + .0014], [s * (hami ? .006 : .0165), d.bridge, crown + sr * .5],
      [s * (hami ? .005 : .0085), d.nut + .001, board + .0035 + sr * .5], [k * (y < .04 ? .0052 : .003), d.nut + y, pz + .0034]];
    return path.slice(1).map((q, j) => rod(path[j]!, q, sr, 3));
  })), 'string');

  if (hami) {
    // Five small pegs on each side. The strings run under the main pair and into the neck.
    const row = [-1, 1].flatMap(k => Array.from({ length: 5 }, (_, j) => ({ k, j, y: .17 + (4 - j) * .034 + (k > 0 ? .012 : 0) })));
    b.add('sympathetic_pegs', combine(row.map(({ k, y }) => (k < 0 ? smallPeg().rotateZ(Math.PI) : smallPeg()).translate(k * (half(y) - .006), y, d.neck - .008))), 'wood', { shade: .7 });
    b.add('sympathetic_strings', combine(row.flatMap(({ k, j, y }) => {
      const x = k * (.0024 + j * .0024), e = k * (half(y) - .0035);
      const path: Vector3Tuple[] = [[x * .8, last[1] - .003, last[2] + .0004], [x, d.bridge, d.neck + .0065], [e, y, d.neck + .0004], [e, y, d.neck - .0075]];
      return path.slice(1).map((q, i) => rod(path[i]!, q, .00045, 3));
    })), 'string', { shade: .9 });
  }

  if (p.bow) {
    const y = hami ? .03 : .021, h = hami ? .25 : .33;
    // Across the four strings, or over one and under the other of the Hami pair.
    const lean = hami ? Math.asin((sr * 2 + .0008) / .0118) : 0, z = line(y) + sr * .5 + (hami ? 0 : sr + .0002);
    const place = (g: BufferGeometry) => g.rotateY(lean).rotateZ(hami ? 0 : .45).translate(0, y, z);
    b.add('bow_hair', place(box([h * 2, hami ? .006 : .009, .0008], [0, 0, .0002])), 'hair');
    const stick = (hami ? [[-h - .02, .012], [-h * .5, .034], [h * .5, .034], [h, .003]] : [[-h - .025, .02], [-h * .4, .0155], [h * .4, .0155], [h, .02]]) as Point2[];
    b.add('bow_stick', place(loft(stick.map(([x, q]) => ({ at: [x, 0, q] as Vector3Tuple, rx: .0035, ry: .0035 })), { sides: 6, side: [0, 1, 0] })), 'wood', { shade: .8 });
    b.add('bow_ends', place(combine([box([.03, .0095, hami ? .016 : .0185], [-h + .005, 0, hami ? .008 : .0095]), box([.012, .0095, hami ? .008 : .0205], [h - .004, 0, hami ? .003 : .0105])])), 'dark');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p, courseLayout: { courses: hami ? 12 : 4, stringsPerCourse: 1, totalStrings: hami ? 12 : 4, melodyStrings: n, sympatheticStrings: hami ? 10 : 0 } });
}

export default createAsset;
