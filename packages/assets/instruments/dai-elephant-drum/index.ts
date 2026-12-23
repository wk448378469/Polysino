/**
 * Elephant-foot drums of the Dai: the long drum with its ridged waist and flat
 * foot, and the goblet-shaped middle drum. Sources: ./culture.md
 */
import type { Vector3Tuple } from 'three';
import { AssetBuilder, combine, defineParams, lathe, lerp, loft, resolveParams, type AssetMeta, type ParamValues, type Point2 } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'dai-elephant-drum', version: '0.1.0', category: 'instruments', ethnicGroups: ['dai'],
  name: { zh: '象脚鼓', en: 'Elephant-foot drum' },
  summary: {
    zh: '傣族工匠把一整段树干掏空，留下细长的鼓腰，一端蒙皮，另一端向外张开，像大象的脚。长鼓近两米，鼓手把它挎在左肩，用拳、掌、指敲击，步子学大象缓缓走路。短些的中鼓像只高脚杯。敲之前在鼓面粘一圈糯米饭，声音会更低沉。',
    en: 'Dai makers hollow out a single log, leaving a slim waist between the skin head and an open foot like an elephant’s. The long drum is nearly two meters. Drummers sling it from the left shoulder, strike it with fist, palm and fingers, and step slowly like an elephant. The shorter middle drum looks like a goblet. A ring of sticky rice pressed on the skin deepens the sound.',
  },
  tags: ['music', 'drum', 'dance', 'yunnan'], dimensions: [0.4, 1.8, 0.4], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', options: ['long', 'goblet'], default: 'long', affects: 'geometry',
    label: { zh: '鼓形', en: 'Form' },
    optionLabels: { long: { zh: '长鼓', en: 'Long drum' }, goblet: { zh: '中鼓', en: 'Middle drum' } },
    describe: { zh: '细长的长鼓，或高脚杯形的中鼓。', en: 'The slender long drum, or the goblet-shaped middle drum.' },
  },
  length: {
    type: 'range', min: 1.6, max: 2, step: .05, default: 1.8, unit: 'm', affects: 'geometry',
    label: { zh: '鼓长', en: 'Drum length' },
    describe: { zh: '长鼓只改变鼓腰，鼓头和鼓尾不变。中鼓整体缩放，约为长鼓的三分之一高。', en: 'Only the waist of the long drum changes. The middle drum scales as a whole, at a third of this height.' },
  },
  lacquerColor: {
    type: 'color', default: '#962f20', label: { zh: '鼓身', en: 'Body' },
    describe: { zh: '鼓头和长鼓鼓尾的漆色。', en: 'Lacquer on the head, and on the foot of the long drum.' },
  },
  waistColor: {
    type: 'color', default: '#392626', label: { zh: '鼓腰', en: 'Waist' },
    describe: { zh: '鼓腰的漆色，中鼓连同鼓脚。', en: 'The central section, and the foot of the middle drum.' },
  },
  bandColor: {
    type: 'color', default: '#edaf3e', label: { zh: '彩环', en: 'Bands' },
    describe: { zh: '鼓腰与鼓脚上的环形彩漆。', en: 'Painted rings around the waist and foot.' },
  },
});
export const presets = {
  red: {}, black: { lacquerColor: '#302728', waistColor: '#a63222' },
  goblet: { form: 'goblet', lacquerColor: '#b5542c', waistColor: '#1f1b1c' },
  timber: { lacquerColor: '#a46031', waistColor: '#723b23', bandColor: '#e6c38a' },
};
export const presetLabels = {
  red: { zh: '朱漆', en: 'Red lacquer' }, goblet: { zh: '中鼓', en: 'Middle drum' }, black: { zh: '黑漆', en: 'Black lacquer' }, timber: { zh: '木色', en: 'Wood' },
};

export function createAsset(input: Partial<ParamValues<typeof params>> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('lacquerColor', p.lacquerColor).zone('waistColor', p.waistColor)
    .zone('bandColor', p.bandColor).zone('rawhide', '#bc8956').zone('skin', '#ebcc96');
  const N = 12;
  const long = p.form === 'long';
  const h = long ? p.length : .6;

  /** Radius of a turned profile at height y, on its flat-sided surface. */
  const surface = (profile: readonly Point2[], y: number, angle: number) => {
    const k = Math.max(1, profile.findIndex(([, v]) => v >= y - 1e-9));
    const [r0, y0] = profile[k - 1]!, [r1, y1] = profile[k]!;
    const step = Math.PI * 2 / N, off = ((angle % step) + step) % step - step / 2;
    return lerp(r0, r1, (y - y0) / (y1 - y0)) * Math.cos(step / 2) / Math.cos(off);
  };
  /** Raised band whose edges sink into the wood. */
  const band = (r0: number, r1: number, y0: number, y1: number, grow = .005) =>
    lathe([[r0 - .002, y0], [r0 + grow, y0 + .003], [r1 + grow, y1 - .003], [r1 - .002, y1]], N);
  /** Hide straps run in Vs from under the rim to the bottom of the head. */
  const straps = (profile: readonly Point2[], count: number, bottom: number, top: number, w: number) => {
    const ys = [bottom, ...profile.map(([, y]) => y).filter((y) => y > bottom + .01 && y < top - .01), top];
    return combine(Array.from({ length: count }, (_, i) => [-1, 1].map((side) => {
      const a0 = (i + side * .12) / count * Math.PI * 2, a1 = (i + side * .42) / count * Math.PI * 2;
      return loft(ys.map((y) => {
        const a = lerp(a0, a1, (y - bottom) / (top - bottom)), r = surface(profile, y, a) + .001;
        return { at: [Math.sin(a) * r, y, Math.cos(a) * r] as Vector3Tuple, rx: w, ry: .0022 };
      }), { rect: true, side: [Math.cos(a0), 0, -Math.sin(a0)] });
    })).flat());
  };

  let shell: Point2[];
  if (long) {
    // Head 60 cm, waist about 90 cm, then a flat round foot 40 cm across.
    const y = h - .6, bore = .036;
    shell = [[.062, y - .03], [.066, y], [.115, y + .035], [.15, y + .16], [.165, y + .36], [.169, h - .016]];
    b.add('foot', lathe([
      [.165, 0], [.2, 0], [.2, .038], [.165, .046], [.1, .072], [.068, .13], [.056, .24],
      [bore, .24], [.055, .1], [.165, 0],
    ], N), 'lacquerColor');
    const w0 = .235, w1 = y - .028;
    b.add('waist', lathe([[bore, w0], [.055, w0], [.052, w1], [bore, w1], [bore, w0]], N), 'waistColor');
    b.add('shell', lathe([[bore, y - .03], ...shell, [.145, h - .016], [.13, y + .16], [bore, y + .02], [bore, y - .03]], N), 'lacquerColor');
    // Turned ridges circle the lower waist; a plain red panel follows, then more rings.
    const mid = w0 + (w1 - w0) * .66, rs = (v: number) => lerp(.055, .052, (v - w0) / (w1 - w0));
    const ridges = Array.from({ length: 5 }, (_, i) => w0 + .02 + (mid - w0 - .04) * i / 4);
    b.add('paint', combine([band(.17, .13, .0445, .058, .003), ...ridges.map((v) => band(rs(v), rs(v), v - .012, v + .012)), ...[w1 - .065, w1 - .025].map((v) => band(rs(v), rs(v), v - .012, v + .012))]), 'bandColor');
    b.add('waist_panel', band(rs(mid), rs(w1), mid + .02, w1 - .09, .002), 'lacquerColor', { shade: .85 });
    b.add('lacing', straps(shell, 8, y + .036, h - .073, .005), 'rawhide');
    b.add('tension_rings', band(.112, .117, y + .026, y + .043, .006), 'rawhide', { shade: .85 });
  } else {
    // Proportions of the museum's goblet drum: 60 cm high with a 28 cm skin.
    shell = [[.072, .33], [.084, .352], [.112, .395], [.15, .46], [.156, .515], [.146, h - .012]];
    b.add('foot', lathe([
      [.115, 0], [.138, 0], [.138, .012], [.128, .045], [.1, .1], [.077, .17], [.069, .25], [.073, .34],
      [.045, .34], [.043, .24], [.06, .12], [.115, 0],
    ], N), 'waistColor');
    b.add('shell', lathe([[.045, .33], ...shell, [.122, h - .012], [.13, .5], [.09, .4], [.045, .36], [.045, .33]], N), 'lacquerColor');
    b.add('waist_panel', band(.075, .069, .185, .25, .002), 'lacquerColor');
    b.add('paint', combine([band(.077, .075, .172, .186, .004), band(.069, .069, .249, .263, .004)]), 'bandColor');
    b.add('lacing', straps(shell, 8, .345, h - .028, .006), 'rawhide', { shade: 1.3 });
    b.add('tension_rings', band(.08, .084, .338, .352, .004), 'rawhide', { shade: .85 });
  }
  // The skin folds over the rim and is held by a hide cord.
  const rim = shell[shell.length - 1]![0], fold = long ? .075 : .03;
  const low = surface(shell, h - fold, 0);
  b.add('drumhead', lathe([[low - .002, h - fold], [low + .003, h - fold], [rim + .004, h - .014], [rim - .002, h], [0, h], [0, h - .012], [rim - .004, h - .012], [low - .002, h - fold]], N), 'skin');
  b.add('rim_cord', band(low + .001, low + .002, h - fold - .004, h - fold + .008, .005), 'rawhide');
  if (!long) b.scale(p.length / 1.8);
  return b.finish({ assetId: meta.id, params: p });
}
export default createAsset;
