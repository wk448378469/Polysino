/**
 * Miao silver horns (苗族银角), Xijiang form: a great pair of thin silver horns
 * with two dragons and a pearl in relief, white feathers at the tips, worn on a
 * silver headband.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the decorated side faces +Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  extrudeFront,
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
  id: 'miao-silver-horns',
  version: '0.1.0',
  category: 'adornment',
  ethnicGroups: ['miao'],
  name: { zh: '苗族银角（西江式）', en: 'Miao silver horns (Xijiang style)' },
  summary: {
    zh: '贵州雷山西江一带苗族姑娘盛装时戴的银头饰。银片锤成一对高高分开的牛角形，上面凸起二龙戏珠，角尖插白鸡羽，走动时轻轻摇曳。银角宽约 85 厘米，高度常超过佩戴者身高的一半，连同银帽一起戴在头上。',
    en: 'The silver headpiece worn in full dress by Miao girls around Xijiang in Leishan, Guizhou. Sheet silver is hammered into a tall pair of spreading horns with two dragons and a pearl in relief, and white chicken feathers at the tips sway with every step. About 85 cm wide and often more than half as tall as its wearer, it rides on a silver crown.',
  },
  tags: ['adornment', 'silver', 'headdress', 'festival', 'ich'],
  dimensions: [0.85, 1.2, 0.2],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  width: {
    type: 'range',
    default: 85,
    min: 40,
    max: 95,
    step: 5,
    unit: 'cm',
    affects: 'geometry',
    label: { zh: '银角宽', en: 'Horn width' },
    describe: { zh: '两角最宽处，西江式约 85 厘米。', en: 'Across the horns at their widest; about 85 cm in the Xijiang style.' },
  },
  height: {
    type: 'range',
    default: 80,
    min: 40,
    max: 90,
    step: 5,
    unit: 'cm',
    affects: 'geometry',
    label: { zh: '银角高', en: 'Horn height' },
    describe: { zh: '从银帽到角尖，约 70–80 厘米。', en: 'From the crown to the tips, about 70–80 cm.' },
  },
  dragons: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '二龙戏珠', en: 'Dragons and pearl' },
    describe: { zh: '锤出的浮雕主纹，高出底面约 1 厘米。', en: 'The main motif, raised about 1 cm in relief.' },
  },
  fan: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '银扇片', en: 'Silver fan' },
    describe: { zh: '两角之间放射状排开的银片，见于雷山郎德等地。', en: 'Silver blades radiating between the horns, as worn in Langde and nearby villages.' },
  },
  feathers: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '白鸡羽', en: 'Feathers' },
    describe: { zh: '佩戴时插在角尖的白鸡羽。', en: 'White chicken feathers set on the tips when worn.' },
  },
  crown: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '银帽', en: 'Silver crown' },
    describe: { zh: '承托银角的高银帽，向上张开，有银花和前檐垂饰。', en: 'The tall silver cap under the horns, with flowers and a fringe.' },
  },
  stand: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '展示架', en: 'Stand' },
    describe: { zh: '展示用的架子，不属于头饰。', en: 'A display stand; not part of the headpiece.' },
  },
  silverColor: {
    type: 'color',
    default: '#cfd2d3',
    label: { zh: '银色', en: 'Silver' },
    describe: { zh: '银角和银帽的底色。', en: 'Ground color of the horns and crown.' },
  },
  reliefColor: {
    type: 'color',
    default: '#e8eaea',
    label: { zh: '浮雕', en: 'Relief' },
    describe: { zh: '龙纹、银花和垂饰。', en: 'Dragons, flowers and drops.' },
  },
  featherColor: {
    type: 'color',
    default: '#f6f2e8',
    label: { zh: '羽毛', en: 'Feathers' },
    describe: { zh: '角尖羽毛的颜色。', en: 'Color of the feathers.' },
  },
  clothColor: {
    type: 'color',
    default: '#8e1f2b',
    label: { zh: '衬布', en: 'Lining' },
    describe: { zh: '银帽里衬布的颜色。', en: 'The cloth edge inside the crown.' },
  },
});

export type MiaoSilverHornsParams = ParamValues<typeof params>;

export const presets = {
  fullDress: {},
  aged: { silverColor: '#9c9f9f', reliefColor: '#c6c8c6', clothColor: '#26294a' },
  hornsOnly: { crown: false, feathers: false },
  langde: { width: 45, height: 45, fan: true },
} satisfies Record<string, Partial<MiaoSilverHornsParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  fullDress: { zh: '盛装', en: 'Full dress' },
  aged: { zh: '旧银', en: 'Aged silver' },
  hornsOnly: { zh: '只有银角', en: 'Horns only' },
  langde: { zh: '郎德式带银扇', en: 'Langde, with fan' },
};

export function createAsset(input: Partial<MiaoSilverHornsParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('silver', p.silverColor)
    .zone('relief', p.reliefColor)
    .zone('feathers', p.featherColor)
    .zone('cloth', p.clothColor)
    .zone('stand', '#5b4334');

  const capR = 0.098;
  const KZ = 1.14; // heads are longer than wide
  const y0 = p.stand ? 0.24 : 0; // bottom of the crown
  const capH = 0.12;
  const root = y0 + (p.crown ? capH + 0.03 : 0.02); // underside of the horns
  const zH = 0.02;
  const X = p.width / 200;
  const H = p.height / 100;

  // Center line of one horn: out from the middle, up, then slightly inward.
  const A = 1.95;
  const q = 1 - Math.cos(A);
  const tipW = 0.006;
  const W0 = 0.056 * Math.min(1, H / 0.6);
  const half = (t: number) => lerp(W0, tipW, t ** 0.8);
  const Yc = (H - W0 * 0.5) / q;
  const Xc = X - 0.03;
  const line = (t: number): Point2 => [Xc * Math.sin(A * t), root + W0 + Yc * (1 - Math.cos(A * t))];
  const normal = (t: number): Point2 => {
    const [dx, dy] = [Xc * Math.cos(A * t), Yc * Math.sin(A * t)];
    const l = Math.hypot(dx, dy);
    return [dy / l, -dx / l]; // outward / downward side
  };
  const N = 11;
  const outer: Point2[] = [];
  const inner: Point2[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = line(t);
    const [nx, ny] = normal(t);
    const w = half(t);
    outer.push([x + nx * w, y + ny * w]);
    inner.push([x - nx * w, y - ny * w]);
  }
  const mirror = (pts: Point2[]) => pts.map(([x, y]) => [-x, y] as Point2);
  const all: Point2[] = [...mirror(outer).slice(1).reverse(), ...outer, ...[...inner].reverse(), ...mirror(inner).slice(1)];
  const sheet = extrudeFront(all, 0.004);
  sheet.translate(0, 0, zH);
  b.add('horns', sheet, 'silver');
  // Raised rims
  const rim = (pts: Point2[]) =>
    loft(pts.map(([x, y]) => ({ at: [x, y, zH + 0.002] as Vector3Tuple, rx: 0.0032, ry: 0.004 })), { sides: 3, side: [0, 0, 1] });
  b.add('horn_rims', combine([rim([...mirror(outer).slice(1).reverse(), ...outer]), rim([...mirror(inner).slice(1).reverse(), ...inner])]), 'relief', { shade: 0.94 });

  const front = zH + 0.002;
  if (p.dragons) {
    // Two sinuous dragons climbing down the horns toward the pearl
    const body = (s: number) => {
      const m = 13;
      return loft(
        Array.from({ length: m }, (_, i) => {
          const k = i / (m - 1);
          const t = lerp(0.15, 0.8, k);
          const [x, y] = line(t);
          const [nx, ny] = normal(t);
          const w = half(t);
          const o = Math.sin(k * Math.PI * 5) * w * 0.42;
          const r = lerp(0.0125, 0.003, k) * Math.min(1, H / 0.6);
          return { at: [s * (x + nx * o), y + ny * o, front + 0.003] as Vector3Tuple, rx: 0.007, ry: r };
        }),
        { sides: 4, side: [0, 0, 1] },
      );
    };
    b.add('dragon_left', body(-1), 'relief');
    b.add('dragon_right', body(1), 'relief');
    const u = Math.min(1, H / 0.6) * Math.min(1, X / 0.35);
    const headAt = line(0.15);
    const head: Point2[] = [[0.022, -0.006], [0.02, 0.012], [0.006, 0.02], [-0.004, 0.032], [-0.006, 0.016], [-0.03, 0.01], [-0.034, 0.002], [-0.014, 0.0], [-0.03, -0.012], [-0.002, -0.014]];
    b.add('dragon_heads', combine([1, -1].map((s) => {
      const pts = head.map(([x, y]) => [s * (headAt[0] + x * u), headAt[1] + 0.004 + y * u] as Point2);
      const g = extrudeFront(s > 0 ? pts : [...pts].reverse(), 0.011);
      g.translate(0, 0, front + 0.0045);
      return g;
    })), 'relief', { shade: 1.04 });
    const [, py] = line(0);
    const pearl = lathe([[0.019, 0], [0.013, 0.008], [0, 0.011]], 10);
    pearl.rotateX(Math.PI / 2).translate(0, py, front);
    b.add('pearl', pearl, 'relief', { shade: 1.06 });
    b.add('pearl_rays', combine(Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return loft([{ at: [Math.cos(a) * 0.021, py + Math.sin(a) * 0.021, front + 0.001], rx: 0.003, ry: 0.003 }, { at: [Math.cos(a) * 0.033, py + Math.sin(a) * 0.033, front + 0.001], rx: 0.001, ry: 0.001 }], { sides: 3, side: [0, 0, 1], capStart: false });
    })), 'relief', { shade: 0.95 });
  }

  if (p.fan) {
    const [, py] = line(0);
    const [, inTop] = inner[0]!;
    const R = Math.min(Xc * 0.78, H * 0.45);
    const n = 11;
    b.add('fan', combine(Array.from({ length: n }, (_, i) => {
      const a = lerp(-1.12, 1.12, i / (n - 1));
      const r0 = (inTop - py) * 0.9;
      const r1 = r0 + (R - r0) * (0.8 + 0.2 * Math.cos(a));
      const at = (r: number, w: number): Point2 => [Math.sin(a) * r + Math.cos(a) * w, py + Math.cos(a) * r - Math.sin(a) * w];
      const g = extrudeFront([at(r0, 0.0035), at(r1, 0.0075), at(r1, -0.0075), at(r0, -0.0035)], 0.0016);
      g.translate(0, 0, zH - 0.003);
      return g;
    })), 'silver', { shade: 1.06 });
  }

  if (p.feathers) {
    const parts: BufferGeometry[] = [];
    const [tx, ty] = line(1);
    for (const s of [-1, 1]) {
      for (const [da, len] of [[-0.5, 0.075], [-0.1, 0.1], [0.35, 0.082]] as const) {
        const a = 0.35 + da;
        const pts = [0, 0.4, 0.8, 1].map((k) => ({
          at: [s * (tx - Math.sin(a) * len * k * (0.7 + 0.3 * k)), ty + Math.cos(a) * len * k, zH + da * 0.03 * k] as Vector3Tuple,
          rx: [0.002, 0.0105, 0.0085, 0.002][Math.round(k * 2.5)]!,
          ry: 0.0012,
        }));
        parts.push(loft(pts, { rect: true }));
      }
    }
    b.add('feathers', combine(parts), 'feathers');
  }

  // Socket that plugs the horns into the crown
  b.add('horn_socket', loft([{ at: [0, root - 0.03, zH * 0.7], rx: 0.03, ry: 0.01 }, { at: [0, root + W0 * 0.5, zH - 0.001], rx: 0.022, ry: 0.0055 }], { rect: true }), 'silver', { shade: 0.85 });

  if (p.crown) {
    // Tall silver cap flaring upward, its rim and sides massed with flowers
    const flare = (k: number) => lerp(capR, capR + 0.03, k ** 1.4);
    const lining = lathe([[capR - 0.006, y0 - 0.01], [capR - 0.002, y0 + 0.004]], 14);
    lining.scale(1, 1, KZ);
    b.add('crown_lining', lining, 'cloth');
    const wall = lathe([[capR, y0], [flare(0.35), y0 + capH * 0.35], [flare(1), y0 + capH], [flare(1) - 0.012, y0 + capH + 0.006], [0, y0 + capH + 0.016]], 14);
    wall.scale(1, 1, KZ);
    b.add('crown', wall, 'silver');
    const band = lathe([[capR + 0.0005, y0 + 0.002], [capR + 0.0035, y0 + 0.004], [capR + 0.0045, y0 + 0.022], [capR + 0.0015, y0 + 0.024]], 14);
    band.scale(1, 1, KZ);
    b.add('crown_band', band, 'relief', { shade: 0.9 });
    const flowers: BufferGeometry[] = [];
    const centers: BufferGeometry[] = [];
    const put = (g: BufferGeometry, a: number, e: number, r: number, y: number) =>
      g.rotateX(Math.PI / 2 - e).rotateY(a).translate(Math.sin(a) * r, y, Math.cos(a) * r * KZ);
    for (const [k, y, e, size] of [[14, capH, 0.25, 0.019], [10, capH * 0.52, -0.15, 0.021]] as const) {
      for (let n = 0; n < k; n++) {
        const a = ((n + (k === 10 ? 0 : 0.5)) / k) * Math.PI * 2;
        const r = flare(y / capH) + 0.004;
        flowers.push(put(lathe([[size, 0.006], [0, 0]], 6), a, e, r, y0 + y));
        centers.push(put(lathe([[size * 0.36, 0.001], [0, 0.007]], 4), a, e, r, y0 + y));
      }
    }
    b.add('crown_flowers', combine(flowers), 'relief', { shade: 0.95 });
    b.add('crown_flower_centers', combine(centers), 'silver', { shade: 0.82 });
    // Fringe along the front: chains ending in small cones
    const drops: BufferGeometry[] = [];
    for (let i = 0; i < 11; i++) {
      const a = lerp(-1.1, 1.1, i / 10);
      const [x, z] = [Math.sin(a) * (capR + 0.002), Math.cos(a) * (capR + 0.002) * KZ];
      const len = 0.02 + 0.006 * (i % 2);
      drops.push(loft([y0 + 0.002, y0 - len].map((y) => ({ at: [x, y, z] as Vector3Tuple, rx: 0.0012, ry: 0.0012 })), { sides: 3, capStart: false, capEnd: false }), rod([x, y0 - len - 0.013, z], [x, y0 - len, z], 0.0042, 4, 0.0012));
    }
    b.add('crown_fringe', combine(drops), 'relief');
  }

  if (p.stand) {
    const top = p.crown ? y0 + 0.01 : root - 0.025;
    b.add('stand_base', lathe([[0, 0], [0.13, 0], [0.13, 0.014], [0.1, 0.022], [0, 0.022]], 9), 'stand');
    b.add('stand_post', lathe([[0.02, 0.02], [0.014, 0.05], [0.014, top - 0.03], [p.crown ? 0.05 : 0.022, top], [0, top]], 7), 'stand', { shade: 1.1 });
  }

  b.centerOnGround({ x: false, z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
