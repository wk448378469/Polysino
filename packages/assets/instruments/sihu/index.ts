/**
 * Sihu (四胡), the Mongolian four-string fiddle of eastern Inner Mongolia,
 * used solo, in ensembles and to accompany the uliger and khuuriin ülger
 * storytelling. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center (the instrument stands upright on the
 * tail of its neck or on a foot block); the skin of the resonator faces +Z.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  extrudeSide,
  lathe,
  lerp,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'sihu',
  version: '0.2.0',
  category: 'instruments',
  ethnicGroups: ['mongol'],
  name: { zh: '四胡', en: 'Sihu' },
  nativeName: 'ᠳᠥᠷᠪᠡᠨ ᠤᠲᠠᠰᠤᠲᠤ ᠬᠤᠭᠤᠷ',
  summary: {
    zh: '蒙古族四弦拉弦乐器：竖直的长琴杆穿过八角形琴筒，琴筒前口蒙蟒皮；四根弦两两同音，弓毛分成两股夹在弦间。分高音、中音、低音三种，低音四胡为说唱乌力格尔、好来宝伴奏。',
    en: 'Mongolian four-string fiddle: a long upright neck through an octagonal resonator faced with python skin. The strings are tuned in pairs and the bow hair is split into two hanks threaded between them. It comes in treble, middle and bass sizes; the bass sihu accompanies uliger storytelling.',
  },
  tags: ['instrument', 'bowed', 'fiddle', 'string', 'horqin', 'storytelling', 'ich'],
  dimensions: [0.324, 0.801, 0.229],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  size: {
    type: 'choice',
    default: 'treble',
    options: ['treble', 'middle', 'bass'],
    optionLabels: {
      treble: { zh: '高音四胡', en: 'Treble' },
      middle: { zh: '中音四胡', en: 'Middle' },
      bass: { zh: '低音四胡', en: 'Bass' },
    },
    affects: 'geometry',
    label: { zh: '类型', en: 'Size' },
    describe: {
      zh: '高音四胡约 80 厘米、琴筒小；中音约 90 厘米；低音（大四胡）约 108 厘米、琴筒又粗又长，为说唱伴奏。',
      en: 'Treble about 80 cm with a small resonator; middle about 90 cm; bass about 108 cm with a long, wide resonator, used to accompany storytelling.',
    },
  },
  body: {
    type: 'choice',
    default: 'octagonal',
    options: ['octagonal', 'hexagonal', 'round'],
    optionLabels: {
      octagonal: { zh: '八角', en: 'Octagonal' },
      hexagonal: { zh: '六角', en: 'Hexagonal' },
      round: { zh: '圆筒', en: 'Round' },
    },
    affects: 'geometry',
    label: { zh: '琴筒形状', en: 'Resonator' },
    describe: {
      zh: '最常见的是八角形木筒；中音四胡多用黄铜卷成的圆筒；也有六角形的。',
      en: 'Most often an octagonal wooden tube; the middle sihu usually has a round tube of rolled brass; hexagonal ones also occur.',
    },
  },
  head: {
    type: 'choice',
    default: 'crescent',
    options: ['crescent', 'flat'],
    optionLabels: {
      crescent: { zh: '弯月顶', en: 'Crescent' },
      flat: { zh: '平顶', en: 'Flat top' },
    },
    affects: 'geometry',
    label: { zh: '琴头', en: 'Head' },
    describe: {
      zh: '四胡的琴头朴素，平顶或微向后弯，常嵌骨片。马头是马头琴的标志，四胡一般不雕马头。',
      en: 'The head is plain, flat or curving slightly back, often inlaid with bone. A carved horse head belongs to the morin khuur, not the sihu.',
    },
  },
  foot: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '琴托', en: 'Foot block' },
    describe: {
      zh: '现代四胡在琴筒下装木琴托；老式四胡没有，琴杆从筒底穿出，直接拴弦。',
      en: 'Modern instruments have a wooden foot under the resonator; older ones have none, and the strings tie to the neck end below the tube.',
    },
  },
  inlay: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '镶饰', en: 'Fittings' },
    describe: { zh: '琴头、弦轴端的骨片，琴杆中段和下段的包箍，琴筒后口的边圈。', en: 'Bone on the head and peg ends, sleeves around the middle and foot of the neck, and a rim at the back of the resonator.' },
  },
  bow: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '琴弓', en: 'Bow' },
    describe: {
      zh: '细竹弓杆，两头弯起；两股马尾弓毛夹在弦间，不拉时也不取下。',
      en: 'A thin bamboo bow with bent ends, whose two hanks of hair stay threaded between the strings.',
    },
  },
  woodColor: {
    type: 'color',
    default: '#5a2a1c',
    label: { zh: '木色', en: 'Wood' },
    describe: { zh: '琴杆、琴头和弦轴的颜色（红木、紫檀）。', en: 'Color of the neck, head and pegs (rosewood, red sandalwood).' },
  },
  bodyColor: {
    type: 'color',
    default: '#4a2216',
    label: { zh: '琴筒颜色', en: 'Resonator' },
    describe: { zh: '木筒或黄铜筒的颜色。', en: 'Color of the wooden or brass resonator.' },
  },
  skinColor: {
    type: 'color',
    default: '#c9b98f',
    label: { zh: '蒙皮颜色', en: 'Skin' },
    describe: { zh: '前口所蒙蟒皮或牛皮的颜色。', en: 'Color of the python or cow skin on the front.' },
  },
  inlayColor: {
    type: 'color',
    default: '#efe8d8',
    label: { zh: '镶嵌颜色', en: 'Inlay' },
    describe: { zh: '螺钿、骨片和琴码的颜色。', en: 'Color of the inlay and the bridge.' },
  },
  stringColor: {
    type: 'color',
    default: '#d9d4c8',
    label: { zh: '琴弦颜色', en: 'Strings' },
    describe: { zh: '四根琴弦和马尾弓毛的颜色。', en: 'Color of the four strings and the horsehair.' },
  },
});

export type SihuParams = ParamValues<typeof params>;

export const presets = {
  treble: {},
  brassMiddle: { size: 'middle', body: 'round', bodyColor: '#b8913a', inlay: false },
  bassStoryteller: { size: 'bass', foot: false, woodColor: '#3e2418', bodyColor: '#3a2014', skinColor: '#d6c7a2' },
} satisfies Record<string, Partial<SihuParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  treble: { zh: '高音', en: 'Treble' },
  brassMiddle: { zh: '铜筒中音', en: 'Brass middle' },
  bassStoryteller: { zh: '低音（说书）', en: 'Storyteller’s bass' },
};

/** [overall length, tube length (front-back), tube radius (to the corners)] in meters. */
const SIZES = {
  treble: [0.8, 0.138, 0.048],
  middle: [0.9, 0.16, 0.052],
  bass: [1.08, 0.25, 0.075],
} as const;

const CRESCENT: Point2[] = [
  [-0.0125, 0], [0.0125, 0], [0.0125, 0.03], [0.007, 0.052], [-0.006, 0.068], [-0.024, 0.077],
  [-0.03, 0.057], [-0.018, 0.05], [-0.0125, 0.034],
];
const FLAT: Point2[] = [[-0.0125, 0], [0.0125, 0], [0.014, 0.048], [0.0125, 0.053], [-0.0125, 0.053], [-0.014, 0.048]];

export function createAsset(input: Partial<SihuParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('body', p.bodyColor)
    .zone('skin', p.skinColor)
    .zone('inlay', p.inlayColor)
    .zone('strings', p.stringColor);

  const [L, tubeLen, R] = SIZES[p.size];
  const sides = { octagonal: 8, hexagonal: 6, round: 14 }[p.body];
  const phi = Math.PI / sides; // a flat face toward the player and the floor
  const flat = R * Math.cos(phi);

  const footH = p.foot ? 0.03 : 0;
  const tail = 0.034; // neck below the tube
  const tubeY = (p.foot ? footH : tail) + flat; // tube axis height
  // The neck (z = 0) pierces the tube a little over a third of the way back from the skin.
  const z1 = tubeLen * 0.38;
  const z0 = z1 - tubeLen;

  const tubeAlongZ = (profile: Point2[]) => lathe(profile, sides, phi).rotateX(Math.PI / 2).translate(0, tubeY, 0);
  const Ri = R * 0.87;
  b.add('resonator', tubeAlongZ([[Ri, z0], [R, z0], [R, z1], [0, z1]]), 'body');
  b.add('resonator_inside', tubeAlongZ([[0, z1 - 0.003], [Ri, z1 - 0.003], [Ri, z0]]), 'body', { shade: 0.45 });
  // The skin is glued down over the front edge.
  b.add('skin', tubeAlongZ([[R, z1 - 0.02], [R * 1.018, z1 - 0.02], [R * 1.018, z1 - 0.001], [R * 0.99, z1 + 0.001], [0, z1 + 0.001]]), 'skin');
  if (p.inlay) b.add('resonator_band', tubeAlongZ([[R, z0 + 0.002], [R * 1.025, z0 + 0.002], [R * 1.025, z0 + 0.009], [R, z0 + 0.009]]), 'inlay', { shade: 0.9 });
  if (p.foot) {
    b.add('foot', loft([
      { at: [0, 0, (z1 + z0 * 0.55) / 2], rx: 0.032, ry: (z1 - z0 * 0.55) / 2 },
      { at: [0, footH + 0.001, (z1 + z0 * 0.55) / 2], rx: Math.min(0.022, R * Math.sin(phi)), ry: (z1 - z0 * 0.55) / 2 - 0.002 },
    ], { rect: true }), 'wood', { shade: 0.8 });
  }

  // Oval neck, square where the four pegs pass through it.
  const headH = p.head === 'crescent' ? 0.0785 : 0.0555;
  const pegBoxH = 0.158;
  const pegTop = L - headH;
  const pegBot = pegTop - pegBoxH;
  b.add('neck', loft([
    { at: [0, p.foot ? footH - 0.004 : 0, 0], rx: 0.0095, ry: 0.0105 },
    { at: [0, tubeY + flat, 0], rx: 0.0105, ry: 0.012 },
    { at: [0, pegBot + 0.004, 0], rx: 0.0095, ry: 0.011 },
  ], { sides: 8 }), 'wood');
  b.add('peg_box', loft([
    { at: [0, pegBot - 0.012, 0], rx: 0.0095, ry: 0.0105 },
    { at: [0, pegBot + 0.004, 0], rx: 0.012, ry: 0.0125 },
    { at: [0, pegTop + 0.001, 0], rx: 0.012, ry: 0.0125 },
  ], { rect: true }), 'wood', { shade: 0.92 });
  b.add('head', extrudeSide(p.head === 'crescent' ? CRESCENT : FLAT, 0.024, { bevel: 0.002 }).translate(0, pegTop, 0), 'wood', { shade: 1.06 });
  const qy = tubeY + R + (pegBot - tubeY - R) * 0.7;
  if (p.inlay) {
    const cap: Point2[] = p.head === 'crescent'
      ? [[-0.0235, 0.0765], [-0.0265, 0.0785], [-0.0335, 0.0565], [-0.0295, 0.0565]]
      : [[-0.0135, 0.0525], [0.0135, 0.0525], [0.0135, 0.0555], [-0.0135, 0.0555]];
    b.add('head_inlay', extrudeSide(cap, 0.025).translate(0, pegTop, 0), 'inlay');
    const sleeve = (y: number, h: number) => lathe([[0.01, 0], [0.0135, 0.0015], [0.0135, h - 0.0015], [0.01, h]], 8).translate(0, y, 0);
    b.add('neck_sleeves', combine([
      sleeve(tubeY + flat - 0.001, 0.03),
      ...(p.size === 'bass' ? [] : [sleeve((tubeY + R + qy) / 2, 0.022)]),
    ]), 'inlay', { shade: 0.85 });
  }
  if (p.size === 'bass') {
    // The pastoral bass sihu comes apart in two; a brass sleeve covers the joint.
    b.add('neck_joint', rod([0, (tubeY + R + qy) / 2 - 0.03, 0], [0, (tubeY + R + qy) / 2 + 0.03, 0], 0.014, 8), 'inlay', { shade: 0.8 });
  }

  // Four long tapering pegs, 17 cm, pushed in from the back. The strings wind on the
  // front tips, which stand further out the higher the peg.
  const pegY = (i: number) => pegBot + 0.022 + i * 0.038;
  const tipZ = (i: number) => 0.044 + i * 0.007;
  for (let i = 0; i < 4; i++) {
    const end = tipZ(i) - 0.17;
    const along = (g: ReturnType<typeof lathe>) => g.rotateX(Math.PI / 2).translate(0, pegY(i), 0);
    b.add(`peg_${i + 1}`, along(lathe([[0, end], [0.0115, end], [0.012, end + 0.01], [0.0062, -0.013], [0.004, tipZ(i)], [0, tipZ(i)]], 7)), 'wood', { shade: 0.85 });
    if (p.inlay) b.add(`peg_cap_${i + 1}`, along(lathe([[0, end - 0.004], [0.0095, end - 0.004], [0.0105, end + 0.0005], [0, end + 0.0005]], 7)), 'inlay');
  }

  // Bridge: a long, low arch of bone in the middle of the skin.
  const bridgeY = tubeY - R * 0.05;
  const bh = 0.011;
  b.add('bridge', extrudeFront([[-0.019, 0], [-0.011, 0], [-0.007, 0.0045], [0.007, 0.0045], [0.011, 0], [0.019, 0], [0.013, bh], [-0.013, bh]], 0.006)
    .rotateX(Math.PI / 2).translate(0, bridgeY, z1 + 0.0006), 'inlay', { shade: 0.92 });

  // Below the skin the strings turn the lower rim and hook to the foot or to the bare end of the neck.
  const rimY = tubeY - flat * 1.018;
  if (p.foot) b.add('tail_anchor', box([0.03, 0.01, 0.007], [0, 0.0165, z1 + 0.002]), 'wood', { shade: 0.65 });
  else b.add('tail_cord', lathe([[0.009, 0.007], [0.0125, 0.0085], [0.0125, 0.0175], [0.009, 0.019]], 8), 'strings', { shade: 0.8 });

  // Strings 1 and 3, and 2 and 4, are tuned alike. Each leaves the side of its own peg.
  const xs = [-0.0085, -0.003, 0.003, 0.0085];
  const zq = 0.034; // the cord loop draws the strings in to here
  const row = [3, 1, 0, 2]; // string -> peg, counted from the bottom; the outer strings take the upper pegs and pass outside the lower ones
  xs.forEach((x, i) => {
    const r = i % 2 ? 0.0008 : 0.001;
    const k = row[i]!;
    const side = Math.sign(x);
    const wz = tipZ(k) - 0.006;
    const peg: Vector3Tuple = [side * 0.0062, pegY(k), wz];
    const q: Vector3Tuple = [x * 0.8, qy, zq];
    const over: Vector3Tuple = [x, bridgeY, z1 + 0.0006 + bh + r * 0.6];
    const rim: Vector3Tuple = [x * 0.9, rimY, z1 + 0.002];
    b.add(`string_${i + 1}_upper`, combine([
      rod(peg, q, r, 3),
      lathe([[0.003, wz - 0.003], [0.0064, wz - 0.002], [0.0064, wz + 0.002], [0.003, wz + 0.003]], 7).rotateX(Math.PI / 2).translate(0, pegY(k), 0),
    ]), 'strings');
    b.add(`string_${i + 1}`, rod(q, over, r, 3), 'strings');
    b.add(`string_${i + 1}_tail`, p.foot
      ? rod(over, [x * 0.9, 0.018, z1 + 0.0045], r, 3)
      : combine([rod(over, rim, r, 3), rod(rim, [x * 0.8, 0.013, 0.0095], r, 3)]), 'strings');
  });
  b.add('qianjin', combine([
    lathe([[0.009, -0.007], [0.0135, -0.006], [0.0135, 0.006], [0.009, 0.007]], 8).translate(0, qy, 0),
    rod([-0.0095, qy, 0.004], [-0.0082, qy, zq + 0.0020], 0.0016, 4),
    rod([0.0095, qy, 0.004], [0.0082, qy, zq + 0.0020], 0.0016, 4),
    rod([-0.0088, qy, zq + 0.0020], [0.0088, qy, zq + 0.0020], 0.0016, 4),
  ]), 'inlay', { shade: 0.75 });

  if (p.bow) {
    // At rest the bow hangs on the strings: each hank passes in front of the string on its left and behind the next.
    const len = p.size === 'bass' ? 0.8 : 0.76;
    const dir: Point2 = [0.42, Math.sqrt(1 - 0.42 ** 2)];
    const crossY = tubeY + R + 0.045;
    const t = (crossY - bridgeY) / (qy - bridgeY);
    const zAt = (d: number) => lerp(z1 + bh + 0.001, zq, (crossY + dir[1] * d - bridgeY) / (qy - bridgeY)); // depth of the strings
    const low = 0.13;
    const at = (d: number, z: number): Vector3Tuple => [dir[0] * d, crossY + dir[1] * d, z];
    const from = at(-low, z1 + 0.026), to = at(len - low, zq + 0.004);
    const stick: Vector3Tuple[] = [[0, 0], [0.05, 0.55], [0.11, 1], [0.5, 1.12], [0.86, 1], [0.95, 0.5], [1, 0]].map(([k, o]) => [
      lerp(from[0], to[0], k!) - dir[1] * 0.024 * o!, lerp(from[1], to[1], k!) + dir[0] * 0.024 * o!, lerp(from[2], to[2], k!) + 0.022 * o!,
    ]);
    b.add('bow_stick', loft(stick.map((q, i) => ({ at: q, rx: i % 6 ? 0.0036 : 0.003, ry: i % 6 ? 0.0036 : 0.003 })), { sides: 5 }), 'wood', { shade: 1.25 });
    const mid = (k: number): Vector3Tuple => [0, 1, 2].map((a) => lerp(stick[2]![a]!, stick[3]![a]!, k)) as Vector3Tuple;
    b.add('bow_wrap', rod(mid(0.45), mid(0.85), 0.0048, 5), 'inlay', { shade: 0.8 });
    const past = 0.0105 / dir[0]; // clear of the last string
    const gap = (i: number) => lerp(1, 0.8, t) * (xs[i]! + xs[i + 1]!) / 2;
    for (const [name, i] of [['a', 0], ['b', 2]] as const) {
      const x = gap(i), d = x / dir[0], e = 0.0012;
      const path: Vector3Tuple[] = [from, at(d - e / dir[0], zAt(d - e / dir[0]) + 0.0024), at(d + e / dir[0], zAt(d + e / dir[0]) - 0.0024), at(past, zAt(past) - 0.0024), to];
      b.add(`bow_hair_${name}`, combine(path.slice(1).map((q, j) => rod(path[j]!, q, 0.0011, 3))), 'strings', { shade: 1.05 });
    }
  }

  b.centerOnGround({ z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses: 2, stringsPerCourse: 2, totalStrings: 4 },
  });
}

export default createAsset;
