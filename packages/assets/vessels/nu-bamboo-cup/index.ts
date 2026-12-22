/**
 * Two-handled bamboo cup of the Nu (怒族双耳竹酒杯): a length of thick bamboo
 * with a braided rattan band and two bent handles, so that two people can hold
 * it at once. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center; the handles lie along X.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, loft, resolveParams,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'nu-bamboo-cup', version: '0.1.0', category: 'vessels', ethnicGroups: ['nu'],
  name: { zh: '怒族双耳竹酒杯', en: 'Nu two-handled bamboo cup' },
  summary: {
    zh: '一截粗竹筒，留着竹节当杯底，口沿下箍一圈藤辫，两边各弯一只耳。怒族人喝「同心酒」时两人共用一杯，脸贴着脸，各出一只手端着，一起喝下去。',
    en: 'A length of thick bamboo, with a natural joint for its bottom, a braided rattan band below the rim and a bent handle on each side. When the Nu drink “one-heart wine”, two people share a single vessel, cheek to cheek, each lending a hand to hold it, and drink together.',
  },
  tags: ['云南', '怒江', '同心酒', '竹器', '藤编', 'Yunnan', 'Nujiang', 'bamboo', 'rattan', 'cup', 'drinking'],
  dimensions: [0.165, 0.15, 0.106], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  height: {
    type: 'range', default: 0.15, min: 0.12, max: 0.2, step: 0.005, unit: 'm', affects: 'geometry',
    label: { zh: '杯高', en: 'Height' },
    describe: { zh: '照片没有标注尺寸，杯高是估计。', en: 'The museum photo gives no size; the height is an estimate.' },
  },
  diameter: {
    type: 'range', default: 0.096, min: 0.08, max: 0.12, step: 0.002, unit: 'm', affects: 'geometry',
    label: { zh: '杯口直径', en: 'Diameter' },
    describe: { zh: '由竹子的粗细决定。照片里的杯子，高约是直径的一倍半。', en: 'Set by the thickness of the bamboo. The cup in the photo is about one and a half times as tall as it is wide.' },
  },
  liquor: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '盛酒', en: 'Filled' },
    describe: { zh: '杯里盛着自酿的酒。', en: 'Filled with home-brewed liquor.' },
  },
  bambooColor: { type: 'color', default: '#74432f', label: { zh: '竹筒', en: 'Bamboo' }, describe: { zh: '新竹偏黄，用久了变成红褐色。', en: 'Yellowish when new, red-brown after long use.' } },
  cutColor: { type: 'color', default: '#b48a5c', label: { zh: '竹肉', en: 'Cut bamboo' }, describe: { zh: '杯口和内壁的颜色。', en: 'Color of the rim and the inside.' } },
  rattanColor: { type: 'color', default: '#b5683a', label: { zh: '藤条', en: 'Rattan' }, describe: { zh: '藤辫和杯耳的颜色。', en: 'Color of the braid and the handles.' } },
  liquorColor: { type: 'color', default: '#e6dcbf', label: { zh: '酒', en: 'Liquor' }, describe: { zh: '杯中酒的颜色。', en: 'Color of the liquor.' } },
});

export type NuBambooCupParams = ParamValues<typeof params>;
export const presets = {
  classic: {},
  fresh: { bambooColor: '#b99a58', cutColor: '#e0cb95', rattanColor: '#cf9f5f' },
  shared: { liquor: true, height: 0.17, diameter: 0.108 },
} satisfies Record<string, Partial<NuBambooCupParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '旧杯', en: 'Well used' },
  fresh: { zh: '新竹', en: 'Fresh bamboo' },
  shared: { zh: '同心酒', en: 'One-heart wine' },
};

const SIDES = 16;
const WALL = 0.007;

export function createAsset(input: Partial<NuBambooCupParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('bamboo', p.bambooColor).zone('cut', p.cutColor).zone('rattan', p.rattanColor).zone('liquor', p.liquorColor);
  const H = p.height, R = p.diameter / 2, r = R - WALL;

  // One section of bamboo; the joint at its foot closes the cup.
  b.add('foot', lathe([[0, 0.004], [r, 0.004], [r, 0], [R * 0.95, 0], [R * 0.965, 0.004], [R * 0.97, H * 0.2]], SIDES), 'bamboo', { shade: 0.78 });
  b.add('body', lathe([[R * 0.97, H * 0.2], [R, H * 0.8], [R, H - 0.002]], SIDES), 'bamboo');
  b.add('rim', lathe([[R, H - 0.002], [R - 0.002, H], [r + 0.001, H], [r, H - 0.002]], SIDES), 'cut', { shade: 1.08 });
  b.add('inside', lathe([[r, H - 0.002], [r, 0.016], [0, 0.013]], SIDES), 'cut', { shade: 0.72 });
  if (p.liquor) b.add('liquor', lathe([[r + 0.001, H * 0.72], [0, H * 0.72]], SIDES), 'liquor');

  // Three strands of split rattan plaited round the cup below the rim.
  const yBand = H * 0.855;
  const waves = 5;
  const N = waves * 8;
  b.add('braid', combine([0, 1, 2].map((s) => loft(Array.from({ length: N + 1 }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const q = waves * a + (s * 2 * Math.PI) / 3;
    const out = R + 0.0022 + 0.0013 * Math.sin(2 * q);
    return { at: [Math.sin(a) * out, yBand + 0.0042 * Math.sin(q), Math.cos(a) * out] as Vector3Tuple, rx: 0.0026, ry: 0.0019 };
  }), { sides: 4, side: [0, 1, 0] }))), 'rattan');

  for (const e of [-1, 1] as const) {
    const s = e < 0 ? 'l' : 'r';
    // Both ends are let into the bamboo wall without breaking through it.
    const path: [number, number][] = [[R - 0.003, 0.845], [R + 0.013, 0.815], [R + 0.026, 0.765], [R + 0.032, 0.68], [R + 0.03, 0.56], [R + 0.02, 0.38], [R * 0.975 - 0.003, 0.17]];
    b.add(`handle_${s}`, loft(path.map(([x, y]) => ({ at: [e * x, y * H, 0] as Vector3Tuple, rx: 0.0042, ry: 0.0026 })), { rect: true, side: [0, 0, 1] }), 'rattan', { shade: 0.82 });
    // Lashing: six turns round the upper end of the handle.
    const [x0, y0, x1, y1] = [R + 0.002, 0.838 * H, R + 0.021, 0.786 * H];
    b.add(`lashing_${s}`, loft(Array.from({ length: 13 }, (_, i) => {
      const t = i / 12, w = i % 2 ? 0.0062 : 0.0051;
      return { at: [e * (x0 + (x1 - x0) * t), y0 + (y1 - y0) * t, 0] as Vector3Tuple, rx: w, ry: w * 0.8 };
    }), { sides: 6, side: [0, 0, 1] }), 'rattan', { shade: 0.62 });
  }
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
