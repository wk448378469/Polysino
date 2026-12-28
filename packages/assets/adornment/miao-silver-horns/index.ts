/**
 * Miao silver horns (苗族银角), Xijiang form: a great pair of thin silver horns
 * with two dragons and a pearl in relief, white feathers at the tips and a silver
 * fan between them, all pinned above a tall silver crown.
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
  surfaceRibbon,
  triMesh,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
  type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'miao-silver-horns',
  version: '0.2.1',
  category: 'adornment',
  ethnicGroups: ['miao'],
  name: { zh: '苗族银角（西江式）', en: 'Miao silver horns (Xijiang style)' },
  summary: {
    zh: '贵州雷山西江一带苗族姑娘盛装时戴的银头饰。银片锤成一对高高分开的牛角形，上面凸起二龙戏珠，角尖插白鸡羽，走动时轻轻摇曳。两角之间再插一把放射状的银扇。西江式银角宽约 85 厘米，插在满是银花的高银帽上方。',
    en: 'The silver headpiece worn in full dress by Miao girls around Xijiang in Leishan, Guizhou. Sheet silver is hammered into a tall pair of spreading horns with two dragons and a pearl in relief, and white chicken feathers at the tips sway with every step. A fan of silver blades is often set between them. About 85 cm wide in the Xijiang style, the horns are pinned above a tall crown massed with silver flowers.',
  },
  tags: ['adornment', 'silver', 'headdress', 'festival', 'ich'],
  dimensions: [0.859, 1.302, 0.297],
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
    describe: { zh: '从角底到角尖，西江式约 70–80 厘米。', en: 'From the foot of the horns to the tips; about 70–80 cm in the Xijiang style.' },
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
    default: true,
    affects: 'geometry',
    label: { zh: '银扇片', en: 'Silver fan' },
    describe: { zh: '插在两角之间的银扇，十二片银片放射状排开，见于雷山郎德等地。', en: 'A separate fan of twelve radiating blades pinned between the horns, as worn in Langde and nearby villages.' },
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
    describe: { zh: '银角下面的高银帽，上口堆满银花，帽檐垂一排银坠。', en: 'The tall silver cap under the horns, massed with flowers on top and fringed below.' },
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
  hornsOnly: { crown: false, feathers: false, fan: false },
  langde: { width: 45, height: 45 },
} satisfies Record<string, Partial<MiaoSilverHornsParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  fullDress: { zh: '盛装', en: 'Full dress' },
  aged: { zh: '旧银', en: 'Aged silver' },
  hornsOnly: { zh: '只有银角', en: 'Horns only' },
  langde: { zh: '郎德式', en: 'Langde style' },
};

/** A flower of thin pointed petals, cupped a little and closed on both sides. It faces +Y. */
function blossom(radius: number, petals: number, cup: number): BufferGeometry {
  const at = (i: number): Vector3Tuple => {
    const a = (i / (petals * 2)) * Math.PI * 2, tip = i % 2 === 0;
    return [Math.sin(a) * radius * (tip ? 1 : 0.5), tip ? cup : cup * 0.3, Math.cos(a) * radius * (tip ? 1 : 0.5)];
  };
  const tris: Vector3Tuple[][] = [];
  for (let i = 0; i < petals * 2; i++) tris.push([[0, 0.004, 0], at(i), at(i + 1)], [[0, -0.001, 0], at(i + 1), at(i)]);
  return triMesh(tris);
}

export function createAsset(input: Partial<MiaoSilverHornsParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('silver', p.silverColor)
    .zone('relief', p.reliefColor)
    .zone('feathers', p.featherColor)
    .zone('cloth', p.clothColor)
    .zone('stand', '#5b4334');

  const capR = 0.1;
  const KZ = 1.1; // heads are longer than wide
  const y0 = p.stand ? 0.24 : 0.03; // bottom of the crown wall
  const capH = 0.135;
  const root = p.crown ? y0 + capH + 0.055 : p.stand ? y0 + 0.05 : 0.045; // underside of the horns, held clear on two pins
  const zH = 0.02;
  const W = p.width / 100;
  const H = p.height / 100;
  const size = Math.min(W, H * 1.05); // sets how broad the sheet and its ornament are

  // Center line of one horn: out from the middle, up, then slightly inward.
  const A = 1.95;
  const W0 = 0.08 * size;
  // The sheet stays broad most of the way up and only then runs out to a sharp tip.
  const half = (t: number) => size * lerp(0.08, 0.004, t ** 2.6);
  const Yc = (H - W0) / (1 - Math.cos(A));
  const Xc = W / 2 - 0.034 * size;
  const line = (t: number): Point2 => [Xc * Math.sin(A * t), root + W0 + Yc * (1 - Math.cos(A * t))];
  const normal = (t: number): Point2 => {
    const [dx, dy] = [Xc * Math.cos(A * t), Yc * Math.sin(A * t)];
    const l = Math.hypot(dx, dy);
    return [dy / l, -dx / l]; // outward / downward side
  };
  const across = (t: number, k: number): Point2 => {
    const [x, y] = line(t), [nx, ny] = normal(t), w = half(t) * k;
    return [x + nx * w, y + ny * w];
  };
  const N = 10;
  const ts = Array.from({ length: N + 1 }, (_, i) => i / N);
  const mirror = (pts: Point2[]) => pts.map(([x, y]) => [-x, y] as Point2);
  const outer = ts.map(t => across(t, 1));
  // The upper edge rises to a small point above the pearl.
  const inner = ts.map((t, i) => { const [x, y] = across(t, -1); return [x, i ? y : y + W0 * 0.4] as Point2; });
  const sheet = extrudeFront([...mirror(outer).slice(1).reverse(), ...outer, ...[...inner].reverse(), ...mirror(inner).slice(1)], 0.003);
  sheet.translate(0, 0, zH);
  b.add('horns', sheet, 'silver');
  const front = zH + 0.0015;
  const flat: SurfacePoint = (x, y) => [x, y, front];
  // Beaded borders, and the chevrons where the ornament stops short of the plain tips.
  const edge = (k: number) => ts.slice(0, 9).map((t, i) => { const [x, y] = across(t, k); return [x, i || k > 0 ? y : y + W0 * 0.3] as Point2; });
  b.add('horn_borders', combine([0.84, -0.84].map((k) => {
    const half = edge(k);
    return surfaceRibbon(flat, [...mirror(half).slice(1).reverse(), ...half], 0.007 * size, 0.0012);
  }).concat([-1, 1].map((s) => surfaceRibbon(flat, ([[0.8, 0.84], [0.88, 0], [0.8, -0.84]] as const).map(([t, k]) => { const [x, y] = across(t, k); return [s * x, y] as Point2; }), 0.007 * size, 0.0012)))), 'relief', { shade: 0.94 });

  if (p.dragons) {
    // Two dragons, tails up the horns, meeting at the pearl.
    const body = (s: number) => {
      const m = 12;
      return loft(Array.from({ length: m }, (_, i) => {
        const k = i / (m - 1), t = lerp(0.2, 0.76, k);
        const [x, y] = across(t, Math.sin(k * Math.PI * 4.5) * 0.42);
        const r = size * lerp(0.021, 0.006, k);
        return { at: [s * x, y, front + 0.002] as Vector3Tuple, rx: 0.008, ry: r };
      }), { sides: 4, side: [0, 0, 1] });
    };
    b.add('dragon_left', body(-1), 'relief');
    b.add('dragon_right', body(1), 'relief');
    const u = size * 1.7;
    const headAt = across(0.2, 0);
    const head: Point2[] = [[0.022, -0.006], [0.02, 0.012], [0.006, 0.02], [-0.004, 0.032], [-0.006, 0.016], [-0.03, 0.01], [-0.034, 0.002], [-0.014, 0.0], [-0.03, -0.012], [-0.002, -0.014]];
    b.add('dragon_heads', combine([1, -1].map((s) => {
      const pts = head.map(([x, y]) => [s * (headAt[0] + x * u), headAt[1] - 0.004 * u + y * u] as Point2);
      const g = extrudeFront(s > 0 ? pts : [...pts].reverse(), 0.011);
      g.translate(0, 0, front + 0.0045);
      return g;
    })), 'relief', { shade: 1.04 });
    const [, py] = line(0);
    const pearl = lathe([[0.052, -0.0005], [0.05, 0.004], [0.041, 0.005], [0.036, 0.002], [0.026, 0.012], [0, 0.017]].map(([x, y]) => [x! * size, y!] as Point2), 10);
    pearl.scale(0.88, 1, 1.12).rotateX(Math.PI / 2).translate(0, py, front);
    b.add('pearl', pearl, 'relief', { shade: 1.06 });
  }

  const pinFoot = p.crown ? y0 + capH - 0.02 : p.stand ? y0 - 0.005 : 0;
  b.add('horn_pins', combine([-1, 1].map((s) => rod([s * 0.014, pinFoot, zH], [s * 0.014, root + W0 * 0.3, zH], 0.0018, 4))), 'silver', { shade: 0.85 });

  if (p.fan) {
    // A plate behind the horns with twelve plain blades, on a pin of its own.
    const zF = zH - 0.0045;
    const cy = root + W0 * 1.1;
    const rp = 0.2 * size, R = Math.min(0.44 * size, H * 0.58);
    const arc = 1.02;
    const plate = Array.from({ length: 9 }, (_, i) => { const a = lerp(arc, -arc, i / 8); return [Math.sin(a) * rp, cy + Math.cos(a) * rp] as Point2; });
    const g = extrudeFront([...plate, [-0.1 * size, cy - 0.01 * size], [0, cy - 0.035 * size], [0.1 * size, cy - 0.01 * size]], 0.003);
    g.translate(0, 0, zF);
    b.add('fan_plate', g, 'silver', { shade: 0.95 });
    b.add('fan_border', surfaceRibbon((x, y) => [x, y, zF + 0.0015], plate.map(([x, y]) => [x * 0.92, cy + (y - cy) * 0.92] as const).reverse(), 0.008 * size, 0.001), 'relief');
    const n = 12;
    b.add('fan_blades', combine(Array.from({ length: n }, (_, i) => {
      const a = lerp(-0.9, 0.9, i / (n - 1));
      const at = (r: number, w: number): Point2 => [Math.sin(a) * r + Math.cos(a) * w, cy + Math.cos(a) * r - Math.sin(a) * w];
      const r1 = R * (0.9 + 0.1 * Math.cos(a));
      const blade = extrudeFront([at(rp * 0.94, 0.013 * size), at(r1, 0.0175 * size), at(r1, -0.0175 * size), at(rp * 0.94, -0.013 * size)].reverse(), 0.0016);
      blade.translate(0, 0, zF - 0.002);
      return blade;
    })), 'silver', { shade: 1.06 });
    b.add('fan_pin', rod([0, pinFoot, zF - 0.001], [0, cy, zF - 0.001], 0.0018, 4), 'silver', { shade: 0.85 });
  }

  if (p.feathers) {
    const parts: BufferGeometry[] = [];
    const [tx, ty] = line(0.985);
    for (const s of [-1, 1]) {
      for (const [a, len] of [[-0.1, 0.085], [0.45, 0.095]] as const) {
        parts.push(loft(([[0, 0.002], [0.5, 0.011], [1, 0.002]] as const).map(([k, w]) => ({
          at: [s * (tx - Math.sin(a) * len * k * (0.7 + 0.3 * k)), ty + Math.cos(a) * len * k, zH + a * 0.03 * k] as Vector3Tuple, rx: w, ry: 0.0012,
        })), { rect: true }));
      }
    }
    b.add('feathers', combine(parts), 'feathers');
  }

  if (p.crown) {
    // Tall open-topped cap over a cloth lining.
    const S = 14;
    const flare = (k: number) => lerp(capR, capR + 0.013, k ** 1.3);
    const rTop = flare(1);
    const oval = (g: BufferGeometry) => g.scale(1, 1, KZ);
    b.add('crown_lining', oval(lathe([[0, y0 + 0.06], [capR - 0.005, y0 + 0.045], [capR - 0.005, y0], [capR, y0]], S)), 'cloth');
    b.add('crown_cloth', oval(lathe([[rTop - 0.003, y0 + capH - 0.016], [0, y0 + capH - 0.002]], S)), 'cloth');
    b.add('crown', oval(lathe([[capR, y0], [flare(0.5), y0 + capH * 0.5], [rTop, y0 + capH], [rTop - 0.003, y0 + capH], [rTop - 0.003, y0 + capH - 0.018]], S)), 'silver');
    b.add('crown_band', oval(lathe([[capR - 0.001, y0 + 0.001], [capR + 0.004, y0 + 0.005], [capR + 0.001, y0 + 0.011]], S)), 'relief', { shade: 0.9 });
    const put = (g: BufferGeometry, a: number, e: number, r: number, y: number) =>
      g.rotateX(Math.PI / 2 - e).rotateY(a).translate(Math.sin(a) * r, y, Math.cos(a) * r * KZ);
    // Flowers crowd the open top; a large rosette marks the brow, with smaller ones round the wall.
    b.add('crown_flowers', combine(Array.from({ length: 15 }, (_, n) => {
      const a = ((n + 0.5) / 15) * Math.PI * 2, high = n % 2;
      return put(blossom(high ? 0.036 : 0.031, 5, 0.012), a, high ? 0.8 : 0.2, rTop - (high ? 0.0015 : 0.001), y0 + capH - (high ? 0 : 0.004));
    })), 'relief');
    b.add('crown_rosettes', combine(Array.from({ length: 7 }, (_, n) => {
      const a = (n / 7) * Math.PI * 2;
      return put(blossom(n ? 0.024 : 0.034, n ? 5 : 9, 0.004), a, -0.08, flare(0.45) + 0.0005, y0 + capH * (n ? 0.42 : 0.47));
    })), 'relief', { shade: 0.93 });
    // A close row of silver drops round the front and sides.
    const drops: BufferGeometry[] = [];
    for (let i = 0; i < 19; i++) {
      const a = lerp(-1.75, 1.75, i / 18);
      const [x, z] = [Math.sin(a) * (capR + 0.0015), Math.cos(a) * (capR + 0.0015) * KZ];
      drops.push(rod([x, y0 - 0.026, z], [x, y0 + 0.004, z], 0.0062, 3, 0.002));
    }
    b.add('crown_fringe', combine(drops), 'relief');
  }

  if (p.stand) {
    const top = p.crown ? y0 + 0.062 : y0;
    b.add('stand_base', lathe([[0, 0], [0.13, 0], [0.13, 0.014], [0.1, 0.022], [0, 0.022]], 9), 'stand');
    b.add('stand_post', lathe([[0.02, 0.02], [0.014, 0.05], [0.014, top - 0.05], [p.crown ? 0.06 : 0.024, top - 0.006], [0, top]], 7), 'stand', { shade: 1.1 });
  }

  b.centerOnGround({ x: false, z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
