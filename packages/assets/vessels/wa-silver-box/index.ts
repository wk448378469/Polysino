/**
 * Silver betel box (佤族、傣族银盒): a round box with flared rims. The deep
 * cover slides over an inner cylinder that holds a shallow tray.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, lerp, loft, resolveParams, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'wa-silver-box', version: '0.3.0', category: 'vessels', ethnicGroups: ['wa', 'dai'],
  name: { zh: '佤族、傣族银盒', en: 'Wa and Dai silver box' },
  summary: {
    zh: '云南产银，佤族、傣族人家用银打成小圆盒，装上槟榔之类的零食带在身边。盒子上下都撇出一圈光边，深深的盖子一直罩到盒脚；掀开来，里面还坐着一只浅屉。盖面和盒壁满是敲出来的花纹。',
    en: 'Yunnan had silver mines, and Wa and Dai households had the metal beaten into small round boxes for carrying betel nut and other things to chew. A smooth rim flares out above and below, and the deep cover comes down almost to the foot. Inside sits a shallow tray. Raised ornament covers the lid and the walls.',
  },
  tags: ['云南', '银器', '槟榔', '錾花', '盒', 'Yunnan', 'silver', 'betel', 'repousse', 'box'],
  dimensions: [0.075, 0.065, 0.075], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  display: {
    type: 'choice', default: 'closed', options: ['closed', 'open'], affects: 'geometry',
    label: { zh: '陈列', en: 'Display' },
    optionLabels: { closed: { zh: '合上', en: 'Closed' }, open: { zh: '拆开', en: 'Taken apart' } },
    describe: { zh: '合上，或把盒底、内屉和盖子并排放开。', en: 'Closed, or with base, tray and cover set side by side.' },
  },
  lid: {
    type: 'choice', default: 'knob', options: ['knob', 'dome', 'bosses'], affects: 'geometry',
    label: { zh: '盖面', en: 'Lid' },
    optionLabels: { knob: { zh: '带钮（佤族）', en: 'With knob (Wa)' }, dome: { zh: '隆起（傣族）', en: 'Domed (Dai)' }, bosses: { zh: '珠纹（傣族）', en: 'Bosses (Dai)' } },
    describe: { zh: '佤族那件盖面较平，中间立一只小钮；傣族那件隆起，没有钮；珠纹照西双版纳的槟榔盒做，正中一个大圆泡，外面绕着断开的凸环和一簇簇小珠。', en: 'The Wa lid is nearly flat with a small knob; the Dai lid is domed and has none. The one with bosses follows betel boxes in Xishuangbanna: a large round boss, a broken ring and clusters of small beads.' },
  },
  diameter: {
    type: 'range', default: 0.075, min: 0.07, max: 0.13, step: 0.001, unit: 'm', affects: 'geometry',
    label: { zh: '直径', en: 'Diameter' },
    describe: { zh: '佤族那件 7.5 厘米，傣族那件 12.8 厘米；勐海的一件底径 10 厘米，折算盖沿约 10.6 厘米。', en: '7.5 cm on the Wa box, 12.8 cm on the Dai one. A box from Menghai is 10 cm across the base, or about 10.6 cm across the lid.' },
  },
  proportion: {
    type: 'range', default: 0.87, min: 0.65, max: 1.15, step: 0.01, affects: 'geometry',
    label: { zh: '高宽比', en: 'Height to width' },
    describe: { zh: '合上时的高与直径之比。佤族那件约 0.87，傣族那件照片上约 1.1，西双版纳的几件约 0.7 到 0.8，勐海那件约 0.89。', en: 'Closed height over diameter: about 0.87 on the Wa box and, by its photograph, 1.1 on the Dai one. The boxes in Xishuangbanna are about 0.7 to 0.8, and the Menghai one is about 0.89.' },
  },
  silverColor: { type: 'color', default: '#c9c4b8', label: { zh: '银面', en: 'Silver' }, describe: { zh: '光边和凸起花纹的颜色。', en: 'The smooth rims and raised ornament.' } },
  recessColor: { type: 'color', default: '#8d877b', label: { zh: '底子', en: 'Ground' }, describe: { zh: '花纹之间发暗的银面。', en: 'Tarnished silver between the ornament.' } },
});

export type WaSilverBoxParams = ParamValues<typeof params>;
export const presets = {
  wa: {},
  dai: { lid: 'dome', diameter: 0.128, proportion: 1.1 },
  open: { display: 'open', lid: 'dome', diameter: 0.128, proportion: 1.1 },
  betel: { lid: 'bosses', diameter: 0.112, proportion: 0.84, silverColor: '#a9a297', recessColor: '#6f685d' },
  menghai: { lid: 'dome', diameter: 0.106, proportion: 0.88, silverColor: '#938a76', recessColor: '#575242' },
  bright: { silverColor: '#eceae4', recessColor: '#aaa79f' },
} satisfies Record<string, Partial<WaSilverBoxParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  wa: { zh: '佤族小银盒', en: 'Small Wa box' },
  dai: { zh: '傣族大银盒', en: 'Large Dai box' },
  open: { zh: '底、屉、盖', en: 'Base, tray, cover' },
  betel: { zh: '珠纹槟榔盒', en: 'Betel box with bosses' },
  menghai: { zh: '勐海银盒', en: 'Menghai box' },
  bright: { zh: '新银', en: 'Bright silver' },
};

const SIDES = 20;
const TAU = Math.PI * 2;

export function createAsset(input: Partial<WaSilverBoxParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('silver', p.silverColor).zone('ground', p.recessColor);
  const R = p.diameter / 2, H = p.diameter * p.proportion, k = R / 0.0375;
  const open = p.display === 'open', dome = p.lid !== 'knob', bosses = p.lid === 'bosses';
  const t = 0.0011 * k; // sheet thickness
  const seam = 0.31 * H; // the cover ends here
  const crown = bosses ? H - 0.0034 * k : dome ? H : H - 0.0075 * k; // top of the lid itself
  const rimY = crown - (bosses ? 0.13 : dome ? 0.24 : 0.09) * R;

  // Radius of the wall and of the lid, for seating ornament.
  const wall: Point2[] = bosses ? [[0.88 * R, 0], [0.89 * R, 0.012 * H], [0.84 * R, 0.08 * H], [0.805 * R, 0.13 * H], [0.79 * R, seam],
    [0.805 * R, seam], [0.79 * R, lerp(seam, rimY, 0.5)], [0.835 * R, lerp(seam, rimY, 0.84)], [0.985 * R, rimY - 0.02 * R], [R, rimY]] : [[0.94 * R, 0], [0.95 * R, 0.012 * H], [0.86 * R, 0.07 * H], [0.825 * R, 0.13 * H], [0.81 * R, seam],
    [0.825 * R, seam], [0.81 * R, lerp(seam, rimY, 0.5)], [0.84 * R, lerp(seam, rimY, 0.84)], [0.985 * R, rimY - 0.02 * R], [R, rimY]];
  const top: Point2[] = [[R, rimY], [0.86 * R, rimY + 0.018 * R], ...[0.6, 0.3].map((r): Point2 =>
    [r * R, lerp(rimY + 0.018 * R, crown, 1 - (r / 0.86) ** 2)]), [0, crown]];
  const radiusAt = (y: number, from = 0) => {
    const i = wall.findIndex((q, j) => j > from && q[1] >= y);
    const [a, c] = [wall[i - 1]!, wall[i]!];
    return lerp(a[0], c[0], (y - a[1]) / (c[1] - a[1]));
  };
  const lidAt = (r: number) => {
    const i = Math.max(1, top.findIndex((q) => q[0] <= r));
    const [a, c] = [top[i - 1]!, top[i]!];
    return lerp(a[1], c[1], (a[0] - r) / (a[0] - c[0]));
  };

  // A low pyramid standing on the wall (y, half sizes) or on the lid (radius).
  const onWall = (a: number, y: number, w: number, h: number, out: number, from: number) => {
    const at = (da: number, dy: number, d: number): Vector3Tuple => {
      const r = radiusAt(y + dy, from) - 0.0004 * k + d;
      return [Math.sin(a + da) * r, y + dy, Math.cos(a + da) * r];
    };
    const q = [at(-w, 0, 0), at(0, -h, 0), at(w, 0, 0), at(0, h, 0)], tip = at(0, 0, out + 0.0004 * k);
    return triMesh(q.map((v, i) => [v, q[(i + 1) % 4]!, tip]));
  };
  const onLid = (a: number, r: number, size: number, out: number, sides = 4) => {
    const rim = Array.from({ length: sides }, (_, i): Vector3Tuple => [Math.sin((i / sides) * TAU) * size, -0.0005 * k, Math.cos((i / sides) * TAU) * size]);
    const g = triMesh(rim.map((v, i) => [v, rim[(i + 1) % sides]!, [0, out, 0]]));
    const e = 0.04 * R;
    if (r > 0) g.rotateX(Math.atan2(lidAt(r - e) - lidAt(r + e), 2 * e));
    g.translate(0, lidAt(r), r);
    return g.rotateY(a);
  };
  const around = <T>(n: number, f: (a: number, i: number) => T) => Array.from({ length: n }, (_, i) => f(((i + 0.5) / n) * TAU, i));
  const ridge = (y: number, h: number, from: number) => lathe([[radiusAt(y - h, from) - 0.0002 * k, y - h], [radiusAt(y, from) + 0.0008 * k, y], [radiusAt(y + h, from) - 0.0002 * k, y + h]], SIDES);

  // ---- Base: a flared foot, a band of flutes, and an inner cylinder that the cover slides over.
  const innerR = 0.765 * R, innerTop = lerp(seam, rimY, 0.86);
  const base: BufferGeometry[] = [lathe([[0, 0], ...wall.slice(0, 4)], SIDES)];
  const baseGround = [lathe(wall.slice(3, 5), SIDES)];
  const flutes = around(20, (a) => onWall(a, 0.175 * H, 0.11, 0.04 * H, 0.0007 * k, 3));
  const beads = around(20, (a) => onWall(a, 0.262 * H, 0.1, 0.022 * H, 0.0007 * k, 3));
  const baseTrim = [ridge(0.222 * H, 0.008 * H, 3)];
  const inner = lathe([[0.81 * R, seam], [innerR, seam + 0.0005], [innerR, innerTop], [innerR - t, innerTop], [innerR - t, 0.05 * H], [0, 0.05 * H]], SIDES);

  // ---- Cover: panels round the wall between narrow bands, and ornament in rings on the lid.
  const y0 = lerp(seam, rimY, 0.045), y1 = lerp(seam, rimY, 0.58), yb = lerp(seam, rimY, 0.73);
  const cover = [lathe([...wall.slice(7), ...top.slice(1, 2)], SIDES)];
  const coverGround = [lathe(wall.slice(5, 8), SIDES), lathe(top.slice(1), SIDES)];
  const panels = around(10, (a) => combine([
    ...[-1, 1].map((s) => {
      const post = (y: number): Vector3Tuple => { const r = radiusAt(y, 5); return [Math.sin(a + s * 0.24) * r, y, Math.cos(a + s * 0.24) * r]; };
      return loft([y0, y1].map((y) => ({ at: post(y), rx: 0.0009 * k, ry: 0.0009 * k })), { sides: 3, side: [Math.cos(a), 0, -Math.sin(a)], capStart: false, capEnd: false });
    }),
    onWall(a, lerp(y0, y1, 0.5), 0.12, (y1 - y0) * 0.38, 0.0008 * k, 5),
  ]));
  const wallTrim = [ridge(y1, 0.007 * H, 5), ridge(seam + 0.014 * H, 0.013 * H, 4)];
  const wallBand = around(20, (a) => onWall(a, yb, 0.1, 0.03 * H, 0.0007 * k, 5));

  const lidOrnament: BufferGeometry[] = bosses ? [
    ...around(15, (a) => onLid(a, 0.84 * R, 0.035 * R, 0.0005 * k)),
    ...around(8, (a) => combine([[-0.075, 0.68], [0.075, 0.68], [0, 0.755]].map(([d, r]) => onLid(a + d!, r! * R, 0.05 * R, 0.0014 * k, 5)))),
    ...around(8, (a) => onLid(a + TAU / 16, 0.7 * R, 0.05 * R, 0.0014 * k, 5)),
    ...around(8, (a) => combine([-0.05, 0.05].map((d) => onLid(a + TAU / 16 + d, 0.52 * R, 0.032 * R, 0.001 * k)))),
  ] : [
    ...around(26, (a) => onLid(a, 0.79 * R, 0.06 * R, 0.0005 * k)),
    ...around(12, (a) => combine([onLid(a, 0.62 * R, 0.1 * R, 0.0009 * k, 6), onLid(a + TAU / 24, 0.57 * R, 0.06 * R, 0.0007 * k, 4)])),
    ...around(12, (a) => onLid(a, 0.29 * R, 0.06 * R, 0.0006 * k)),
  ];
  // A smooth raised ring, broken in four places by small curls.
  const arcs = around(bosses ? 8 : 4, (a) => loft(Array.from({ length: bosses ? 3 : 4 }, (_, i) => {
    const q = a + (bosses ? lerp(-0.27, 0.27, i / 2) : lerp(-0.62, 0.62, i / 3)), r = (bosses ? 0.52 : 0.43) * R;
    return { at: [Math.sin(q) * r, lidAt(r) + 0.0002 * k, Math.cos(q) * r] as Vector3Tuple, rx: 0.0012 * k, ry: 0.0012 * k };
  }), { sides: 3, side: [0, 1, 0] }));
  // The Wa lid carries a small worn figure; here only its two rounded masses.
  const knob = bosses
    ? lathe([[0.17 * R, crown - 0.0022 * k], [0.15 * R, crown + 0.0012 * k], [0.09 * R, crown + 0.0028 * k], [0, H]], 10)
    : dome
    ? onLid(0, 0, 0.17 * R, 0.0006 * k, 10)
    : lathe([[0.15 * R, crown - 0.0005 * k], [0.13 * R, crown + 0.0022 * k], [0.075 * R, crown + 0.0036 * k], [0.105 * R, crown + 0.0052 * k], [0.07 * R, crown + 0.007 * k], [0, H]], 7);

  const place = (g: BufferGeometry, x: number, y = 0) => g.translate(x, y, 0);
  const gap = 0.25 * R;
  const trayR = innerR - t - 0.0002;
  const xBase = open ? -(R + gap + trayR) : 0, xCover = -xBase;
  b.add('base', place(combine(base), xBase), 'silver');
  b.add('base_band', place(combine(baseGround), xBase), 'ground');
  b.add('base_ornament', place(combine([...flutes, ...beads, ...baseTrim]), xBase), 'silver', { shade: 0.96 });
  if (open) {
    b.add('inner_cylinder', place(inner, xBase), 'silver', { shade: 1.05 });
    const h = 0.24 * H;
    b.add('tray', lathe([[0, 0], [trayR, 0], [trayR, h], [trayR - t, h], [trayR - t, t], [0, t]], SIDES), 'silver', { shade: 1.05 });
  }
  const drop = open ? -seam : 0;
  b.add('cover', place(combine(cover), xCover, drop), 'silver');
  b.add('cover_ground', place(combine(coverGround), xCover, drop), 'ground');
  b.add('cover_ornament', place(combine([...panels, ...wallTrim, ...wallBand]), xCover, drop), 'silver', { shade: 0.96 });
  b.add('lid_ornament', place(combine([...lidOrnament, ...arcs]), xCover, drop), 'silver', { shade: 0.98 });
  b.add('lid_centre', place(knob, xCover, drop), 'silver', { shade: 1.04 });
  if (open) b.add('cover_inside', place(lathe([[0, rimY - t], [innerR + 0.001, rimY - t], [innerR + 0.001, seam]], SIDES), xCover, drop), 'ground', { shade: 0.8 });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
