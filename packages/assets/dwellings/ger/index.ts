/**
 * Ger (蒙古包), the felt-covered lattice-wall dwelling of Mongolian herders.
 * Cultural notes and sources: ./culture.md
 *
 * Exterior model. Meters, Y up, origin at bottom-center, door faces +Z
 * (in a scene, +Z should point south or south-east).
 */
import { BufferAttribute, BufferGeometry, LatheGeometry, Vector2, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  lathe,
  loft,
  resolveParams,
  ring,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'ger',
  version: '0.2.0',
  category: 'dwellings',
  ethnicGroups: ['mongol'],
  name: { zh: '蒙古包', en: 'Ger (Mongolian yurt)' },
  nativeName: 'ᠭᠡᠷ',
  summary: {
    zh: '可拆装的毡包住所：哈那墙架、乌尼椽、陶脑天窗，外覆毛毡与帆布。',
    en: 'Portable felt dwelling: lattice walls, roof poles and a crown ring under felt and canvas.',
  },
  tags: ['dwelling', 'nomad', 'felt', 'steppe', 'yurt', 'unesco-ich'],
  dimensions: [5.559, 3.121, 5.68],
  triangleBudget: 5000,
  etiquette: {
    zh: '门朝南或东南；进门不踩门槛；包内西侧为男、东侧为女，正对门的北侧是尊位。',
    en: 'Door faces south or south-east; never step on the threshold; inside, west is the men’s side, east the women’s, and the north (opposite the door) is the place of honor.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  walls: {
    type: 'range',
    default: 5,
    min: 4,
    max: 12,
    step: 1,
    affects: 'geometry',
    label: { zh: '哈那数', en: 'Wall sections' },
    describe: {
      zh: '哈那（网格墙架）片数决定蒙古包大小：4 片直径约 4.5 米，5 片约 5.5 米，8 片以上多为大型包。',
      en: 'Number of lattice wall sections; sets the size: 4 is about 4.5 m across, 5 about 5.5 m, 8 or more is a large ger.',
    },
  },
  felt: {
    type: 'choice',
    default: 'down',
    options: ['down', 'rolledUp', 'doubled'],
    optionLabels: {
      down: { zh: '放下', en: 'Down' },
      rolledUp: { zh: '掀起（夏季通风）', en: 'Rolled up (summer)' },
      doubled: { zh: '加厚（冬季）', en: 'Doubled (winter)' },
    },
    affects: 'geometry',
    label: { zh: '围毡', en: 'Wall felt' },
    describe: {
      zh: '夏天把围毡下沿掀起卷好通风，露出哈那；冬天加盖毡层保暖。',
      en: 'In summer the lower edge of the wall felt is rolled up for airflow, showing the lattice; in winter extra felt layers are added.',
    },
  },
  flap: {
    type: 'choice',
    default: 'open',
    options: ['open', 'closed'],
    optionLabels: {
      open: { zh: '掀开', en: 'Open' },
      closed: { zh: '盖上', en: 'Closed' },
    },
    affects: 'geometry',
    label: { zh: '天窗盖毡', en: 'Roof flap' },
    describe: {
      zh: '盖在陶脑上的方形毡（乌日何）：白天掀开采光通风，夜里和雨雪天盖上。',
      en: 'Square felt over the crown ring: pulled open by day for light and smoke, closed at night and in bad weather.',
    },
  },
  chimney: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '烟囱', en: 'Stove pipe' },
    describe: { zh: '炉子的铁皮烟囱从天窗伸出。', en: 'The stove’s metal pipe rising through the crown.' },
  },
  pattern: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '装饰带', en: 'Ornament bands' },
    describe: {
      zh: '围毡上沿和屋顶边缘的彩色装饰带，以及门上的纹样块。',
      en: 'Colored bands along the top of the wall cover and the roof edge, plus panels on the door.',
    },
  },
  coverColor: {
    type: 'color',
    default: '#f2eee3',
    label: { zh: '外罩颜色', en: 'Cover' },
    describe: { zh: '最外层帆布/毡的颜色，传统多为白色。', en: 'Outer canvas/felt; traditionally white.' },
  },
  doorColor: {
    type: 'color',
    default: '#d0582a',
    label: { zh: '门的颜色', en: 'Door' },
    describe: { zh: '木门的漆色，常见橙红色。', en: 'Paint of the wooden door, often orange-red.' },
  },
  woodColor: {
    type: 'color',
    default: '#c8692e',
    label: { zh: '木构颜色', en: 'Woodwork' },
    describe: { zh: '陶脑、哈那、门框等木构件的漆色。', en: 'Paint of the crown ring, lattice and door frame.' },
  },
  patternColor: {
    type: 'color',
    default: '#2f5fa8',
    label: { zh: '纹饰颜色', en: 'Ornament' },
    describe: { zh: '装饰带和门上纹样的颜色。', en: 'Color of the ornament bands and door panels.' },
  },
  ropeColor: {
    type: 'color',
    default: '#7b6851',
    label: { zh: '绳带颜色', en: 'Ropes' },
    describe: { zh: '捆扎围毡的鬃毛绳/布带。', en: 'Horsehair ropes and bands that hold the cover.' },
  },
});

export type GerParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  innerMongoliaBlue: { coverColor: '#f4f2ec', patternColor: '#1f5fb0', doorColor: '#2f6db5', woodColor: '#d27a2c' },
  weathered: { coverColor: '#ddd3bf', doorColor: '#a8552f', woodColor: '#9a5a32', patternColor: '#7a3a2a', ropeColor: '#5a4a3a' },
  redDoor: { doorColor: '#b3262c', woodColor: '#b3262c', patternColor: '#d9a520' },
} satisfies Record<string, Partial<GerParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  innerMongoliaBlue: { zh: '内蒙古蓝', en: 'Inner Mongolia blue' },
  weathered: { zh: '旧毡', en: 'Weathered' },
  redDoor: { zh: '红门', en: 'Red door' },
};

export function createAsset(input: Partial<GerParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('cover', p.coverColor)
    .zone('door', p.doorColor)
    .zone('wood', p.woodColor)
    .zone('pattern', p.patternColor)
    .zone('rope', p.ropeColor)
    .zone('metal', '#55595e')
    .zone('shadow', '#2a221b');

  const walls = Math.round(p.walls);
  const S = Math.min(40, Math.max(16, walls * 4)); // facets around
  const phi = Math.PI / S; // center a flat facet on +Z for the door
  // Fifteen lattice heads per section, six more over the door, 21.2 cm apart.
  const R = (0.2121 * (15 * walls + 6)) / (2 * Math.PI); // lattice radius
  const H = 1.55; // wall height
  const winter = p.felt === 'doubled';
  const summer = p.felt === 'rolledUp';
  const Rc = R + (winter ? 0.09 : 0.04); // outer cover radius
  const rt = R / 4; // crown (toono) radius
  // Roof poles are 1.6 crown diameters long and span the gap between wall and crown.
  const rise = Math.sqrt((3.2 * rt) ** 2 - (R - rt) ** 2);
  const Ht = H + rise; // crown height
  // The roof felt runs over the shoulder and hangs down the wall; there is no brim.
  const Rs = Rc + 0.022;
  const hem = H - 0.14;
  const shoulder = Rs - 0.12;
  const roofY = (r: number) => Ht - ((r - rt - 0.04) * (Ht - H - 0.05)) / (shoulder - rt - 0.04);
  const apothem = Rc * Math.cos(phi);
  const y0 = summer ? 0.45 : 0; // bottom of the wall felt

  // Wall cover (open cylinder) and, in summer, the rolled-up felt + lattice
  b.add('wall_cover', lathe([[Rc, y0], [Rc, H]], S, phi), 'cover', { shade: 0.96 });
  if (summer) {
    b.add('felt_roll', ring(Rc - 0.02, Rc + 0.07, y0 - 0.09, y0 + 0.01, S, phi), 'cover', { shade: 0.88 });
    // Lattice bars lie against the flat facets, as close together as the budget allows.
    const per = Math.max(1, Math.floor(60 / S));
    const at = (i: number, y: number): Vector3Tuple => {
      const k = Math.floor(i / per), q = i / per - k;
      const a = (k / S) * Math.PI * 2 + phi, c = ((k + 1) / S) * Math.PI * 2 + phi;
      return [R * (Math.sin(a) * (1 - q) + Math.sin(c) * q), y, R * (Math.cos(a) * (1 - q) + Math.cos(c) * q)];
    };
    for (let i = 0; i < S * per; i++) {
      b.add(`khana_${i}_a`, rod(at(i, 0.015), at(i + 1, y0), 0.014, 3), 'wood');
      b.add(`khana_${i}_b`, rod(at(i + 1, 0.015), at(i, y0), 0.014, 3), 'wood');
    }
    b.add('khana_inner', lathe([[R - 0.01, 0], [R - 0.01, y0]], S, phi), 'shadow');
  }

  // Horsehair ropes round the wall, the top one over the hem of the roof felt
  const ropeYs = summer ? [0.62, 0.98] : [0.36, 0.76];
  ropeYs.forEach((y, i) => b.add(`belt_${i}`, ring(Rc - 0.005, Rc + 0.02, y - 0.025, y + 0.025, S, phi), 'rope'));
  b.add('belt_top', ring(Rs - 0.005, Rs + 0.018, hem + 0.04, hem + 0.085, S, phi), 'rope');

  b.add('roof', lathe([
    [Rc - 0.006, hem], [Rs, hem], [Rs, H - 0.01], [shoulder, H + 0.05], [rt + 0.04, Ht],
    [rt + 0.04, Ht - 0.06], [Rc - 0.006, H - 0.03], [Rc - 0.006, hem],
  ], S, phi), 'cover');
  // Ropes that press the roof felt down, laid along the ridges of the facets
  b.add('roof_ropes', combine(Array.from({ length: 8 }, (_, k) => {
    const a = Math.round(((k + 0.5) * S) / 8) * ((2 * Math.PI) / S) + phi;
    const at = (q: number, y: number): Vector3Tuple => [q * Math.sin(a), y, q * Math.cos(a)];
    return loft([at(rt + 0.05, roofY(rt + 0.05)), at(shoulder, H + 0.05), at(Rs, H - 0.01), at(Rs, hem + 0.05)].map((q) => ({ at: q, rx: 0.014, ry: 0.012 })), { sides: 4, side: [Math.cos(a), 0, -Math.sin(a)] });
  })), 'rope');

  if (p.pattern) {
    b.add('wall_band', ring(Rc, Rc + 0.012, hem - 0.2, hem - 0.03, S, phi), 'pattern');
    const r0 = shoulder - 0.27;
    const r1 = shoulder - 0.04;
    b.add('roof_band', lathe([[r1, roofY(r1) + 0.012], [r0, roofY(r0) + 0.012]], S, phi), 'pattern');
  }

  // Crown: outer ring, a small ring at the top of the dome, and eight bent spokes
  b.add('toono', ring(rt - 0.07, rt + 0.06, Ht - 0.07, Ht + 0.09, S, phi), 'wood');
  const domeY = (t: number) => Ht + 0.05 + 0.26 * (1 - t * t);
  const arch = domeY(0);
  b.add('toono_inner', ring(rt * 0.27, rt * 0.36, domeY(0.32) - 0.03, domeY(0.32) + 0.035, 12), 'wood', { shade: 0.95 });
  for (let k = 0; k < 8; k++) {
    const a = ((k + 0.5) * Math.PI) / 4;
    b.add(`toono_spoke_${k}`, loft([0.32, 0.66, 0.98].map((t) => ({
      at: [t * rt * Math.sin(a), domeY(t), t * rt * Math.cos(a)] as Vector3Tuple, rx: 0.028, ry: 0.024,
    })), { rect: true, side: [Math.cos(a), 0, -Math.sin(a)] }), 'wood');
  }

  // What the open crown and the raised wall felt let you see: floor, lining, posts, stove
  b.add('floor', lathe([[0, 0], [R - 0.02, 0], [R - 0.02, 0.02], [0, 0.02]], S, phi), 'rope', { shade: 1.15 });
  b.add('lining', lathe([[R - 0.02, H + 0.02], [R - 0.02, 0.01]], S, phi), 'cover', { shade: 0.72 });
  for (const side of [-1, 1] as const) {
    b.add(`post_${side < 0 ? 'l' : 'r'}`, rod([side * (rt - 0.02), 0.01, 0], [side * (rt - 0.02), Ht - 0.05, 0], 0.045, 6), 'wood', { shade: 0.9 });
  }
  const zPipe = rt * 0.62;
  b.add('stove', box([0.4, 0.36, 0.52], [0, 0.29, zPipe - 0.16]), 'metal');
  b.add('stove_legs', combine([-0.15, 0.15].flatMap((x) => [-0.36, 0.04].map((z) => box([0.05, 0.12, 0.05], [x, 0.07, zPipe + z])))), 'metal', { shade: 0.8 });

  // Roof flap (örkh)
  const half = rt + 0.32;
  if (p.flap === 'closed') {
    // A square felt draped over the dome, its corners lying on the roof
    const N = 24;
    const pos: number[] = [];
    const tri: number[] = [];
    const rows = 6;
    for (let k = 0; k < N; k++) {
      const a = (k / N) * 2 * Math.PI;
      const out = half / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a)));
      const line: [number, number][] = [[0, arch + 0.07], [rt * 0.38, domeY(0.32) + 0.06], [rt * 0.7, domeY(0.7) + 0.06], [rt + 0.1, Ht + 0.12], [out, roofY(out) + 0.03], [out, roofY(out) - 0.012]];
      for (const [q, y] of line) pos.push(q * Math.sin(a), y, q * Math.cos(a));
      for (let m = 0; m < rows - 1; m++) {
        const u = k * rows + m, v = ((k + 1) % N) * rows + m;
        if (m > 0) tri.push(u, v + 1, v);
        tri.push(u, u + 1, v + 1);
      }
    }
    const felt = new BufferGeometry();
    felt.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    felt.setIndex(tri);
    b.add('roof_flap', felt, 'cover', { shade: 0.9 });
  } else {
    // Pulled back onto the north (-Z) slope, following the facets of the roof
    const r0 = rt + 0.07;
    const r1 = Math.min(shoulder - 0.05, r0 + 1.5 * half);
    const step = (2 * Math.PI) / S;
    const n = 2 * Math.max(1, Math.round((2 * half) / ((r0 + r1) / 2) / step / 2)) + 1;
    const sheet = (lift: number, flip: boolean) => {
      const line = [new Vector2(r1, roofY(r1) + lift), new Vector2(r0, roofY(r0) + lift)];
      return new LatheGeometry(flip ? line.reverse() : line, n, Math.PI - (n * step) / 2, n * step);
    };
    const rim = [-1, 1].map((e) => {
      const a = Math.PI + (e * n * step) / 2;
      const at = (q: number): Vector3Tuple => [q * Math.sin(a), roofY(q) + 0.008, q * Math.cos(a)];
      return loft([r0, r1].map((q) => ({ at: at(q), rx: 0.012, ry: 0.012 })), { rect: true, side: [Math.cos(a), 0, -Math.sin(a)] });
    });
    const edge = new LatheGeometry([new Vector2(r1, roofY(r1) - 0.004), new Vector2(r1, roofY(r1) + 0.02)], n, Math.PI - (n * step) / 2, n * step);
    b.add('roof_flap', combine([sheet(0.02, false), sheet(-0.004, true), edge, ...rim]), 'cover', { shade: 0.9 });
  }

  if (p.chimney) {
    b.add('chimney', rod([0, 0.46, zPipe], [0, Ht + 0.75, zPipe], 0.055, 6), 'metal');
    b.add('chimney_cap', rod([0, Ht + 0.74, zPipe], [0, Ht + 0.81, zPipe], 0.095, 6, 0.035), 'metal');
  }

  // Door (+Z): frame, two leaves, threshold
  const dz = apothem;
  const doorH = hem - 0.12; // the frame reaches the hem of the roof felt
  const doorW = 0.86;
  b.add('door_frame', box([doorW + 0.16, doorH + 0.1, 0.12], [0, (doorH + 0.1) / 2, dz + 0.02]), 'wood');
  b.add('door_left', box([doorW / 2 - 0.01, doorH - 0.1, 0.05], [-doorW / 4, doorH / 2, dz + 0.09]), 'door');
  b.add('door_right', box([doorW / 2 - 0.01, doorH - 0.1, 0.05], [doorW / 4, doorH / 2, dz + 0.09]), 'door');
  b.add('threshold', box([doorW + 0.2, 0.1, 0.2], [0, 0.05, dz + 0.06]), 'wood', { shade: 0.85 });
  if (p.pattern) {
    for (const side of [-1, 1] as const) {
      for (const [i, y] of [0.42, 0.98].entries()) {
        const panel = box([doorW / 2 - 0.14, 0.3, 0.015], [side * (doorW / 4), y, dz + 0.12]);
        b.add(`door_panel_${side < 0 ? 'l' : 'r'}${i}`, panel, 'pattern');
      }
    }
    b.add('door_lintel', box([doorW + 0.2, 0.1, 0.03], [0, doorH + 0.05, dz + 0.09]), 'pattern');
  }

  // Origin is already the center of the floor circle, at ground level.
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
