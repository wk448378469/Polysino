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
  defineParams,
  extrudeSide,
  lathe,
  lerp,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'sihu',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['mongol'],
  name: { zh: '四胡', en: 'Sihu' },
  nativeName: 'ᠳᠥᠷᠪᠡᠨ ᠤᠲᠠᠰᠤᠲᠤ ᠬᠤᠭᠤᠷ',
  summary: {
    zh: '蒙古族四弦拉弦乐器：竖直的长琴杆穿过八角形琴筒，琴筒前口蒙蟒皮；四根弦两两同音，弓毛分成两股夹在弦间。分高音、中音、低音三种，低音四胡为说唱乌力格尔、好来宝伴奏。',
    en: 'Mongolian four-string fiddle: a long upright neck through an octagonal resonator faced with python skin. The strings are tuned in pairs and the bow hair is split into two hanks threaded between them. It comes in treble, middle and bass sizes; the bass sihu accompanies uliger storytelling.',
  },
  tags: ['instrument', 'bowed', 'fiddle', 'string', 'horqin', 'storytelling', 'ich'],
  dimensions: [0.24, 0.8, 0.25],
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
    label: { zh: '螺钿镶嵌', en: 'Inlay' },
    describe: { zh: '琴杆和琴筒上镶的螺钿或骨片。', en: 'Mother-of-pearl or bone inlay on the neck and resonator.' },
  },
  bow: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '琴弓', en: 'Bow' },
    describe: {
      zh: '细竹弓杆，两股马尾弓毛夹在弦间，不拉时也不取下。',
      en: 'A thin bamboo bow whose two hanks of hair stay threaded between the strings.',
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
  treble: [0.8, 0.14, 0.047],
  middle: [0.9, 0.16, 0.052],
  bass: [1.08, 0.25, 0.075],
} as const;

const CRESCENT: Point2[] = [
  [-0.012, 0], [0.012, 0], [0.012, 0.03], [0.006, 0.055], [-0.006, 0.072], [-0.02, 0.08],
  [-0.024, 0.072], [-0.012, 0.058], [-0.012, 0.03],
];
const FLAT: Point2[] = [[-0.013, 0], [0.013, 0], [0.014, 0.05], [0.01, 0.056], [-0.01, 0.056], [-0.014, 0.05]];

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

  // Foot block (or the bare neck tail) at the bottom, then the tube on top of it.
  const footH = p.foot ? 0.03 : 0;
  const tail = 0.03; // neck below the tube
  const tubeY = (p.foot ? footH : tail) + R * Math.cos(Math.PI / sides); // tube axis height
  const z0 = -0.03; // back rim of the tube; the neck pierces it near the back
  const z1 = z0 + tubeLen; // front rim, covered with skin

  const tubeAlongZ = (profile: Point2[], segs = sides) => {
    const g = lathe(profile, segs, phi);
    g.rotateX(Math.PI / 2); // lathe Y axis -> +Z
    g.translate(0, tubeY, 0);
    return g;
  };
  // Outer wall (open at the back), with the inside showing through the back rim.
  b.add('resonator', tubeAlongZ([[R * 0.86, z0], [R, z0], [R, z1], [R * 0.94, z1]]), 'body');
  b.add('resonator_inside', tubeAlongZ([[R * 0.86, z1 - 0.01], [R * 0.86, z0]]), 'body', { shade: 0.45 });
  b.add('skin', tubeAlongZ([[R * 0.94, z1], [0, z1 + 0.001]]), 'skin');
  if (p.inlay) b.add('resonator_band', tubeAlongZ([[R * 1.02, z1 - 0.022], [R * 1.02, z1 - 0.012]]), 'inlay');
  if (p.foot) b.add('foot', box([0.05, footH, tubeLen * 0.7], [0, footH / 2, (z0 + z1) / 2]), 'wood', { shade: 0.8 });

  // Neck: from the bottom (tail or top of the foot) up to the peg box.
  const neckY0 = p.foot ? footH : 0;
  const headH = p.head === 'crescent' ? 0.08 : 0.056;
  const pegBoxH = 0.15;
  const pegTop = L - headH;
  const pegBot = pegTop - pegBoxH;
  b.add('neck', rod([0, neckY0, 0], [0, pegBot, 0], 0.011, 6, 0.0095), 'wood');
  b.add('peg_box', box([0.022, pegBoxH, 0.025], [0, (pegBot + pegTop) / 2, 0]), 'wood', { shade: 0.9 });
  const head = extrudeSide(p.head === 'crescent' ? CRESCENT : FLAT, 0.02, { bevel: 0.002 });
  head.translate(0, pegTop, 0);
  b.add('head', head, 'wood', { shade: 1.08 });
  if (p.inlay) {
    b.add('head_inlay', box([0.022, 0.006, 0.026], [0, pegTop + 0.004, 0]), 'inlay');
    for (let i = 0; i < 3; i++) {
      const y = lerp(tubeY + R + 0.12, pegBot - 0.06, i / 2);
      b.add(`neck_inlay_${i}`, box([0.006, 0.02, 0.022], [0, y, 0.001]), 'inlay');
    }
  }
  if (p.size === 'bass') {
    // The pastoral bass sihu comes apart in two; a brass sleeve covers the joint.
    const jy = (tubeY + pegBot) / 2;
    b.add('neck_joint', rod([0, jy - 0.025, 0], [0, jy + 0.025, 0], 0.0135, 6), 'inlay', { shade: 0.85 });
  }

  // Four pegs pierce the peg box front-to-back in one row; grips at the back.
  const pegYs = [0, 1, 2, 3].map((i) => pegTop - 0.025 - i * 0.033);
  pegYs.forEach((y, i) => {
    b.add(`peg_${i + 1}`, rod([0, y, 0.02], [0, y, -0.09], 0.0045, 5, 0.006), 'wood', { shade: 0.85 });
    b.add(`peg_grip_${i + 1}`, box([0.022, 0.016, 0.012], [0, y, -0.094]), 'wood', { shade: 0.8 });
  });

  // Cord "qianjin" pulling the strings to the neck, the bridge on the skin.
  const qy = tubeY + R + (L - tubeY - R) * 0.42;
  b.add('qianjin', rod([0, qy - 0.006, 0], [0, qy + 0.006, 0], 0.0135, 6), 'strings', { shade: 0.85 });
  const bridgeY = tubeY + R * 0.1;
  b.add('bridge', box([0.026, 0.01, 0.006], [0, bridgeY, z1 + 0.004]), 'inlay', { shade: 0.9 });

  // The strings hook on below the front rim: on the foot, or on a cord tied to the neck tail.
  const anchorY = p.foot ? footH * 0.6 : 0.008;
  const anchorZ = p.foot ? (z0 + z1) / 2 + tubeLen * 0.35 : z1 - 0.004;
  if (p.foot) {
    // The modern foot carries a visible tail anchor at its front edge.
    b.add('tail_anchor', box([0.026, 0.012, 0.01], [0, anchorY, anchorZ]), 'wood', { shade: 0.72 });
  }
  if (!p.foot) b.add('tail_cord', rod([0, anchorY, 0], [0, anchorY, z1 - 0.004], 0.002, 4), 'strings', { shade: 0.8 });

  // Strings: pegs -> qianjin -> bridge -> tail. Paired 1&3, 2&4.
  const xs = [-0.0075, -0.0025, 0.0025, 0.0075];
  xs.forEach((x, i) => {
    const peg: Vector3Tuple = [x * 0.6, pegYs[i]!, 0.014];
    const q: Vector3Tuple = [x * 0.4, qy, 0.014];
    const br: Vector3Tuple = [x * 1.3, bridgeY + 0.005, z1 + 0.008];
    const tl: Vector3Tuple = [x * 0.8, anchorY, anchorZ];
    const r = i % 2 ? 0.0008 : 0.0011;
    b.add(`string_${i + 1}_upper`, rod(peg, q, r, 3), 'strings');
    b.add(`string_${i + 1}`, rod(q, br, r, 3), 'strings');
    b.add(`string_${i + 1}_tail`, rod(br, tl, r, 3), 'strings');
  });

  if (p.bow) {
    // Bow crossing the strings just above the resonator, stick in front.
    const len = L * 0.85;
    const a: Vector3Tuple = [-len * 0.16, tubeY + R + 0.03, z1 + 0.012];
    const c: Vector3Tuple = [a[0] + len * 0.32, a[1] + len * 0.95, 0.03];
    const n = 4;
    const pts = Array.from({ length: n + 1 }, (_, i): Vector3Tuple => {
      const t = i / n;
      return [lerp(a[0], c[0], t), lerp(a[1], c[1], t), lerp(a[2], c[2], t) + 0.018 + 0.01 * Math.sin(Math.PI * t)];
    });
    pts.slice(0, -1).forEach((q, i) => b.add(`bow_stick_${i}`, rod(q, pts[i + 1]!, 0.0035, 4), 'wood', { shade: 0.95 }));
    b.add('bow_wrap', rod(pts[1]!, [lerp(pts[1]![0], pts[2]![0], 0.3), lerp(pts[1]![1], pts[2]![1], 0.3), lerp(pts[1]![2], pts[2]![2], 0.3)], 0.0045, 4), 'inlay', { shade: 0.8 });
    b.add('bow_knob', rod(pts[0]!, [pts[0]![0] - 0.006, pts[0]![1] - 0.02, pts[0]![2]], 0.006, 5), 'inlay', { shade: 0.85 });
    // Two hanks of hair, one each side of the middle strings.
    for (const [k, dx] of [['a', -0.0025], ['b', 0.0025]] as const) {
      b.add(`bow_hair_${k}`, rod([a[0] + dx, a[1], a[2]], [c[0] + dx, c[1], c[2]], 0.0012, 3), 'strings');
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
