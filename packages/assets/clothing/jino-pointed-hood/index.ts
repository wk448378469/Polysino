/**
 * Jino pointed hood (基诺族尖顶帽): one strip of striped backstrap-loom cloth,
 * folded in half and sewn up one edge.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The face opening looks toward +Z.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, defineParams, lerp, quadMesh, resolveParams,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'jino-pointed-hood', version: '0.1.0', category: 'clothing', ethnicGroups: ['jino'],
  name: { zh: '基诺族尖顶帽', en: 'Jino pointed hood' },
  summary: {
    zh: '云南景洪的基诺族妇女坐在地上，用腰机织出带条纹的“砍刀布”。取一条对折，缝住后面一边，就成了一顶尖顶帽。帽子两侧一直披到肩上，布上的条纹正好顺着脸边绕过头顶。',
    en: 'Jino women in Jinghong, Yunnan, sit on the ground to weave striped cloth on a backstrap loom. One strip, folded in half and sewn up the back, becomes a pointed hood. Its sides fall to the shoulders, and the stripes run up past the face and over the head.',
  },
  tags: ['云南', '景洪', '西双版纳', '砍刀布', '腰机', '头饰', 'Yunnan', 'Jinghong', 'Xishuangbanna', 'backstrap loom', 'headwear', 'weaving'],
  dimensions: [0.19, 0.3, 0.205], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  drop: {
    type: 'range', default: .3, min: .26, max: .36, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '帽高', en: 'Height' },
    describe: { zh: '从帽尖到下摆的长度，约等于布条长度的一半。', en: 'From the point to the hem, about half the length of the cloth strip.' },
  },
  cuff: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '翻边', en: 'Turned edge' },
    describe: { zh: '戴时把帽沿朝外折起约一指宽。', en: 'The edge round the face is folded outward by about a finger’s width.' },
  },
  clothColor: { type: 'color', default: '#e6dcc4', label: { zh: '底布', en: 'Cloth' }, describe: { zh: '棉麻土布的本色。', en: 'Undyed homespun cloth.' } },
  stripeColor: { type: 'color', default: '#3a3436', label: { zh: '深色条纹', en: 'Dark stripes' }, describe: { zh: '织进布里的深色细条。', en: 'Thin dark lines woven into the cloth.' } },
  accentColor: { type: 'color', default: '#cbb185', label: { zh: '间色条纹', en: 'Second stripes' }, describe: { zh: '帽沿和帽尖附近夹在深色条之间的颜色。', en: 'Color between the dark lines near the face and the point.' } },
});

export type JinoHoodParams = ParamValues<typeof params>;
export const presets = {
  plain: {}, blue: { stripeColor: '#34506e', accentColor: '#a9b9c4' }, turned: { cuff: true },
} satisfies Record<string, Partial<JinoHoodParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  plain: { zh: '褐条', en: 'Brown stripes' }, blue: { zh: '蓝条', en: 'Blue stripes' }, turned: { zh: '翻边', en: 'Turned edge' },
};

const HALF = .095, DEPTH = .205, THICK = .0025;
/** From the face (0) to the back seam (1): where each woven band ends, and its zone. */
const BANDS: [number, 'cloth' | 'stripe' | 'accent'][] = [
  [.02, 'cloth'], [.04, 'stripe'], [.075, 'accent'], [.09, 'stripe'], [.125, 'accent'], [.14, 'stripe'], [.175, 'accent'], [.19, 'stripe'],
  [.33, 'cloth'], [.47, 'cloth'], [.49, 'stripe'], [.63, 'cloth'], [.76, 'cloth'],
  [.78, 'stripe'], [.83, 'accent'], [.85, 'stripe'], [.9, 'accent'], [.92, 'stripe'], [.97, 'cloth'], [1, 'cloth'],
];
/** Steps from the ridge down to the hem on each side. */
const STEPS = [0, .12, .24, .36, .5, .75, 1];

export function createAsset(input: Partial<JinoHoodParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('cloth', p.clothColor).zone('stripe', p.stripeColor).zone('accent', p.accentColor);

  /** A point on the cloth: t from face to seam, s from the left hem (-1) over the ridge (0) to the right hem (1). */
  const at = (t: number, s: number, off = 0): Vector3Tuple => {
    const k = Math.abs(s), turn = Math.min(1, k / .5) * Math.PI / 2;
    // The two halves swell round the head and close to a flat seam at the back.
    const wide = Math.max(.004, HALF * Math.sqrt(1 - t * t)) + off;
    const top = p.drop - .08 * (1 - t ** 1.7), arch = lerp(.095, .15, t);
    const y = k <= .5 ? top - arch * (1 - Math.cos(turn)) + off * Math.cos(turn) : lerp(top - arch, 0, (k - .5) / .5);
    // Below the cheeks the sides hang in a little toward the shoulders.
    const hang = 1 - .16 * Math.max(0, (k - .5) / .5) ** 1.5 * (1 - t);
    return [Math.sign(s) * wide * Math.sin(turn) * hang, y, DEPTH / 2 - DEPTH * t];
  };
  const row = [...STEPS.slice(1).map(s => -s).reverse(), ...STEPS];
  const band = (t0: number, t1: number, off: number, inward = false) => row.slice(1).map((s1, i) => {
    const s0 = row[i]!, q = [at(t0, s0, off), at(t0, s1, off), at(t1, s1, off), at(t1, s0, off)];
    return inward ? q.reverse() : q;
  });
  const cloth: Record<string, Vector3Tuple[][]> = { cloth: [], stripe: [], accent: [] };
  BANDS.forEach(([end, zone], i) => cloth[zone]!.push(...band(i ? BANDS[i - 1]![0] : 0, end, 0)));
  b.add('hood', quadMesh(cloth.cloth!), 'cloth');
  b.add('stripes', quadMesh(cloth.stripe!), 'stripe');
  b.add('accent_stripes', quadMesh(cloth.accent!), 'accent');

  const inner = [0, .19, .47, .76, .97, 1];
  b.add('lining', quadMesh(inner.slice(1).flatMap((t, i) => band(inner[i]!, t, -THICK, true))), 'cloth', { shade: .72 });
  // Cut edges round the face and along the hem, and the seam down the back.
  const strip = (t: number, back: boolean) => row.slice(1).map((s1, i) => {
    const s0 = row[i]!, q = [at(t, s0, 0), at(t, s0, -THICK), at(t, s1, -THICK), at(t, s1, 0)];
    return back ? q.reverse() : q;
  });
  const hem = [-1, 1].flatMap(side => inner.slice(1).map((t1, i) => {
    const t0 = inner[i]!, q = [at(t0, side, 0), at(t1, side, 0), at(t1, side, -THICK), at(t0, side, -THICK)];
    return side < 0 ? q.reverse() : q;
  }));
  b.add('edges', quadMesh([...strip(0, false), ...hem]), 'cloth', { shade: .85 });
  b.add('seam', quadMesh(STEPS.slice(1).flatMap((s1, i) => {
    const s0 = STEPS[i]!;
    return [[at(1, s1), at(1, -s1), at(1, -s0), at(1, s0)], [at(1, s0, -THICK), at(1, -s0, -THICK), at(1, -s1, -THICK), at(1, s1, -THICK)]];
  })), 'cloth', { shade: .8 });

  if (p.cuff) {
    const w = .08, out = .004;
    b.add('cuff', quadMesh([
      ...band(0, w, out),
      ...row.slice(1).flatMap((s1, i) => {
        const s0 = row[i]!;
        return [[at(0, s0, out), at(0, s0, 0), at(0, s1, 0), at(0, s1, out)], [at(w, s1, out), at(w, s1, 0), at(w, s0, 0), at(w, s0, out)]];
      }),
      ...[-1, 1].map(side => { const q = [at(0, side, out), at(w, side, out), at(w, side, 0), at(0, side, 0)]; return side < 0 ? q.reverse() : q; }),
    ]), 'cloth', { shade: .93 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
