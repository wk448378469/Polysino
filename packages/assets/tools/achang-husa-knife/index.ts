/**
 * Husa knife of the Achang (阿昌族户撒刀): the long knife in its two classic
 * forms, and a short dagger in embossed silver. One is silver-mounted, with a ribbed garlic-shaped pommel and a red
 * cord; the other has a broad swallow-tailed blade in a one-sided wooden
 * sheath bound with rattan. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, point down.
 */
import type { BufferGeometry } from 'three';
import {
  AssetBuilder, bladeOutline, box, combine, defineParams, extrudeFront, lathe, loft, pipe, quadMesh, resolveParams, surfaceDisc, surfaceRibbon, triMesh,
  type AssetMeta, type Localized, type LoftSection, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'achang-husa-knife', version: '0.4.0', category: 'tools', ethnicGroups: ['achang', 'jingpo'],
  name: { zh: '阿昌族户撒刀', en: 'Achang Husa knife' },
  summary: {
    zh: '出自云南陇川的户撒乡，相传明代驻军在这里设过兵工厂，手艺由此传下来。按旧俗，阿昌族男子一生要有三把刀：周岁佩小铜刀，成婚后换小军刀，中老年再换长刀。长刀有的配银柄银鞘、系红缨，有的只用木鞘藤箍背在身上。',
    en: 'Made in Husa, a township of Longchuan in Yunnan, where Ming garrisons are said to have set up their armouries and left the craft behind. By old custom an Achang man owned three knives in his life: a small copper one at his first birthday, a short sabre when he married and a long knife in later years. Some long knives wear silver and a red tassel. Others ride on the back in a wooden sheath bound with rattan.',
  },
  tags: ['云南', '德宏', '陇川', '户撒', '长刀', '背刀', '锻制', '银鞘', 'Yunnan', 'Dehong', 'Longchuan', 'Husa', 'blade', 'metalwork', 'sword'],
  dimensions: [0.06, 0.9, 0.038], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  style: {
    type: 'choice', options: ['silver', 'enamel', 'wooden', 'short', 'small'], default: 'silver', affects: 'geometry',
    label: { zh: '形制', en: 'Style' },
    optionLabels: { silver: { zh: '银鞘佩刀', en: 'Silver-mounted' }, enamel: { zh: '点彩长刀（景颇族）', en: 'Enamelled (Jingpo)' }, wooden: { zh: '木鞘背刀', en: 'Wooden sheath' }, short: { zh: '錾花短刀', en: 'Embossed dagger' }, small: { zh: '木鞘小佩刀', en: 'Small knife' } },
    describe: { zh: '佩带用的银柄银鞘刀，景颇族佩用、鞘面点彩并挂绒球红带的长刀，背在身上的宽叶齐头刀，满身錾花的银鞘短刀，或黑木鞘缠藤箍的小佩刀。', en: 'A dress knife in silver, a Jingpo one with enamel dots and a red sling hung with pompons, a broad, square-ended one carried on the back, a short one with embossed silver all over, or a small everyday one in a dark wooden sheath bound with cane.' },
  },
  display: {
    type: 'choice', options: ['sheathed', 'beside'], default: 'sheathed', affects: 'geometry',
    label: { zh: '摆放', en: 'Display' },
    optionLabels: { sheathed: { zh: '入鞘', en: 'Sheathed' }, beside: { zh: '刀鞘分开', en: 'Beside the sheath' } },
    describe: { zh: '插在鞘中，或刀与鞘并排。', en: 'Knife in its sheath, or side by side.' },
  },
  length: {
    type: 'range', default: 0.9, min: 0.78, max: 0.95, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '全长', en: 'Length' },
    describe: { zh: '馆藏长刀长 79.5、88 和 93 厘米。短刀和小佩刀按这个数的三分之一做。', en: 'Museum long knives measure 79.5, 88 and 93 cm. The dagger and the small knife are made at one third of this length.' },
  },
  silverColor: { type: 'color', default: '#a9afb6', label: { zh: '银饰', en: 'Silver' }, describe: { zh: '银柄和银鞘，旧了会发黑。', en: 'Handle and sheath, darker with age.' } },
  woodColor: { type: 'color', default: '#b07c42', label: { zh: '木鞘', en: 'Wood' }, describe: { zh: '背刀和小佩刀的木鞘。', en: 'Sheath of the wooden style and the small knife.' } },
  cordColor: { type: 'color', default: '#c23127', label: { zh: '红缨', en: 'Red cord' }, describe: { zh: '缠绳、背带和穗子。', en: 'Binding, sling and tassel.' } },
});

export type AchangHusaKnifeParams = ParamValues<typeof params>;
export const presets = {
  silver: {},
  drawn: { display: 'beside' },
  enamel: { style: 'enamel', silverColor: '#b9a06a' },
  wooden: { style: 'wooden', length: 0.8 },
  short: { style: 'short', silverColor: '#a39c8c' },
  small: { style: 'small', display: 'beside', woodColor: '#30231d', cordColor: '#d8562f' },
  gilt: { silverColor: '#c49a4a', length: 0.93 },
} satisfies Record<string, Partial<AchangHusaKnifeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  silver: { zh: '银鞘佩刀', en: 'Silver-mounted' },
  drawn: { zh: '出鞘', en: 'Drawn' },
  enamel: { zh: '景颇长刀', en: 'Jingpo long knife' },
  wooden: { zh: '木鞘背刀', en: 'Wooden sheath' },
  short: { zh: '錾花短刀', en: 'Embossed dagger' },
  small: { zh: '木鞘小佩刀', en: 'Small knife' },
  gilt: { zh: '黄铜色', en: 'Brass-coloured' },
};

type Move = (g: BufferGeometry) => BufferGeometry;

export function createAsset(input: Partial<AchangHusaKnifeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('silver', p.silverColor).zone('wood', p.woodColor).zone('cord', p.cordColor)
    .zone('steel', '#bcc3c8').zone('grip', '#93896b').zone('rattan', '#4a3426')
    .zone('gilt', '#c9a24a').zone('pink', '#dc3f8c').zone('yellow', '#ddb52f').zone('green', '#4f9a5c').zone('white', '#ddd6c4').zone('blue', '#2c2f74');
  const beside = p.display === 'beside', enamel = p.style === 'enamel', silver = enamel || p.style === 'silver', short = p.style === 'short', small = p.style === 'small';
  // Millimetres. Drawn, the knife stands on its point next to the sheath.
  const tip = 12;
  let lowest = tip; // the bevel carries the point a little below its outline
  const knife: Move = (g) => (beside ? g.translate(short || small ? -26 : -42, -lowest, 0) : g);
  const addBlade = (g: BufferGeometry) => {
    g.computeBoundingBox();
    lowest = g.boundingBox!.min.y;
    b.add('blade', knife(g), 'steel');
  };
  const sheath: Move = (g) => (beside ? g.translate(short || small ? 26 : 42, 0, 0) : g);
  const sec = (y: number, rx: number, ry: number, z = 0): LoftSection => ({ at: [0, y, z], rx, ry });
  /** A wound grip or binding: n ridges between y0 and y1. */
  const wound = (y0: number, y1: number, r: (t: number) => [number, number], n: number, h: number, sides = 10) =>
    loft(Array.from({ length: 2 * n + 1 }, (_, i) => { const t = i / (2 * n), [x, z] = r(t), e = i % 2 ? h : 0; return sec(y0 + (y1 - y0) * t, x + e, z + e); }), { sides });
  /** A loose twisted strand of wool, and a woollen pompon. */
  const strand = (x0: number, y0: number, z0: number, dx: number, dz: number, len: number) => loft([0, 0.45, 1].map(t => ({
    at: [x0 + dx * t ** 0.7, y0 - len * t, z0 + dz * t] as [number, number, number], rx: 2.4 - t * 0.5, ry: 2.4 - t * 0.5 })), { sides: 3, side: [0, 0, 1] });
  const pompon = ([x, y, z]: readonly [number, number, number]) => lathe([[0, -8], [7.8, -3.4], [7.8, 3.4], [0, 8]], 6).translate(x, y, z);
  const total = silver ? 930 : short || small ? 300 : 800;

  if (short) {
    const mouth = 226;
    addBlade(extrudeFront(bladeOutline({ length: mouth - tip + 4, width: 17, backStraight: 0.8, belly: 0.5, heel: 0.95 }).map(([x, y]): Point2 => [-x, mouth + 4 - y]), 3, { bevel: 0.7 }));
    // Rounded sheath, a little wider toward its closed end.
    const shell = [[0, 8.5, 5], [2.5, 12.4, 7], [9, 14.6, 8.4], [120, 14, 8.2], [mouth, 12.8, 7.8]] as const;
    b.add('sheath', sheath(pipe(shell.map(([y, x, z]) => sec(y, x, z)), 1.2, { sides: 16 })), 'silver', { shade: 0.6 });
    b.add('sheath_sole', sheath(loft([sec(0.6, 7.6, 4.1), sec(4, 11.4, 6)], { sides: 12 })), 'silver', { shade: 0.6 });
    const size = (y: number) => { const k = Math.max(1, shell.findIndex(q => q[0] >= y)), [y0, x0, z0] = shell[k - 1]!, [y1, x1, z1] = shell[k]!, t = (y - y0) / (y1 - y0); return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t] as const; };
    const band = (y0: number, y1: number, e = 1) => pipe([sec(y0, size(y0)[0] + e, size(y0)[1] + e), sec(y1, size(y1)[0] + e, size(y1)[1] + e)], e + 0.4, { sides: 16 });
    b.add('sheath_bands', sheath(combine([band(156, 159), band(168, 171), band(211, 214, 0.8), band(219, mouth, 1.5)])), 'silver', { shade: 1.05 });

    // Hilt: a beaded neck, a wire-wound waist that swells, and a broad domed end.
    b.add('hilt_mounts', knife(combine([
      loft([sec(mouth, 11.4, 7.4), sec(mouth + 3, 11.4, 7.4), sec(mouth + 4, 9.4, 6.4), sec(mouth + 8, 10.4, 7), sec(mouth + 12, 9.2, 6.2), sec(mouth + 14, 10, 6.8)], { sides: 12 }),
      loft([sec(mouth + 35, 13.6, 8.6), sec(mouth + 36.5, 14.8, 9.4), sec(mouth + 39, 14.8, 9.4), sec(mouth + 40, 14, 8.8), sec(mouth + 68, 14.2, 8.6), sec(mouth + 72.5, 11.4, 6.6), sec(total, 5, 3)], { sides: 16 }),
    ])), 'silver', { shade: 0.64 });
    b.add('grip_wire', knife(wound(mouth + 13, mouth + 36, (t) => [9.6 + 4 * t, 6.4 + 2.2 * t], 5, 0.7, 10)), 'silver', { shade: 0.85 });

    // Embossing on both faces, drawn by distance from the middle line and height.
    const face = (at: (y: number) => readonly [number, number], back: boolean): SurfacePoint => (x, y) => {
      const [w, d] = at(y), c = Math.max(-0.97, Math.min(0.97, x / w)), k = back ? -1 : 1;
      return [k * c * w, y, k * d * Math.sqrt(1 - c * c)];
    };
    const curl = (x: number, y: number, r0: number, dir: number, n = 6): [number, number][] => Array.from({ length: n + 1 }, (_, i) => {
      const a = dir * i / n * 1.3 * 2 * Math.PI, q = r0 * (1 - 0.65 * i / n); return [x + q * Math.sin(a), y + q * Math.cos(a)];
    });
    const flower = (f: SurfacePoint, y: number, r0: number) => [
      surfaceDisc(f, 0, y, r0 * 0.72, 0.7, 12, 0.6), surfaceRibbon(f, Array.from({ length: 11 }, (_, i) => [r0 * Math.sin(i * Math.PI / 5), y + r0 * 1.15 * Math.cos(i * Math.PI / 5)]), 1.8, 0.6),
    ];
    const onSheath: BufferGeometry[] = [], onHilt: BufferGeometry[] = [];
    for (const back of [false, true]) {
      const f = face(size, back), h = face(() => [14.1, 8.7], back);
      onSheath.push(...flower(f, 191, 8.4));
      onHilt.push(...flower(h, mouth + 53, 7.6));
      for (const k of [-1, 1]) for (const y of [177, 205]) onSheath.push(surfaceRibbon(f, [[k * 11, y - 3], [k * 7, y], [k * 2, y - 1.5]], 2.2, 0.6));
      // A dragon winds down the lower sheath: head at the top, then a scaled body and its tail.
      const body = Array.from({ length: 17 }, (_, i): [number, number] => [7.4 * Math.sin(i / 16 * 4.2 * Math.PI) * (1 - 0.35 * i / 16), 134 - i * 7.2]);
      onSheath.push(surfaceRibbon(f, body, 5.8, 0.7), surfaceRibbon(f, body.slice(13).map(([x, y]) => [x, y - 5]), 3, 0.65));
      onSheath.push(surfaceDisc(f, 0, 141, 7, 1, 10, 0.75));
      for (const k of [-1, 1]) onSheath.push(surfaceRibbon(f, [[k * 2.5, 144], [k * 6, 150], [k * 10, 151]], 2, 0.8), surfaceRibbon(f, [[k * 3, 139], [k * 8, 137], [k * 10, 141]], 1.1, 0.7));
      // Claws reach out from the bends, and curls of cloud fill the hollows on the front.
      for (const [x, y, k] of [[5, 116, 1], [-5, 93, -1], [5, 66, 1]] as const) onSheath.push(surfaceRibbon(f, [[x, y], [x + k * 5, y - 5], [x + k * 7, y - 10]], 1.8, 0.75));
      if (!back) for (const [x, y, k] of [[8, 121, 1], [-8, 104, -1], [8.4, 85, 1], [-8.4, 72, -1], [8.4, 46, 1], [-8, 32, -1]] as const) onSheath.push(surfaceRibbon(f, curl(x, y, 3.8, k), 1.5, 0.6));
    }
    b.add('embossing', sheath(combine(onSheath)), 'silver', { shade: 1.28 });
    b.add('hilt_embossing', knife(combine(onHilt)), 'silver', { shade: 1.28 });
  } else if (small) {
    // The blade is 185 of the knife's 300, and the sheath 217: all three read off the photograph.
    const mouth = 217, heel = mouth + 2;
    b.zone('cane', '#c8913f');
    // Straight back; the edge slants up to a point in line with it.
    addBlade(extrudeFront([[12, mouth + 1], [-12, mouth + 1], [-12.6, heel - 122], [-10.4, heel - 134], [12, heel - 185]], 3, { bevel: 0.8 }));
    b.add('grip', knife(combine([
      loft([sec(mouth - 0.2, 13.9, 8), sec(mouth + 1.5, 13.4, 7.8), sec(mouth + 4, 11, 7.6)], { sides: 10 }),
      wound(mouth + 3, heel + 114, (t) => [10.6 - 3.6 * t, 7.6 - 1.4 * t], 11, 0.6, 8),
    ])), 'cane');
    b.add('grip_end', knife(loft([sec(heel + 113, 7, 6.1), sec(heel + 115, 6.6, 5.7)], { sides: 8 })), 'rattan');
    const shell = [[0, 7.5, 4.6], [3, 12.2, 7], [9, 15.9, 8.6], [20, 17.3, 9.4], [193, 16.6, 9.2], [198, 14.8, 8.6], [mouth, 14.8, 8.6]] as const;
    b.add('sheath', sheath(pipe(shell.map(([y, x, z]) => sec(y, x, z)), 1.4, { sides: 12 })), 'wood');
    b.add('sheath_sole', sheath(loft([sec(0.6, 6.6, 3.8), sec(4, 11.2, 5.8)], { sides: 12 })), 'wood', { shade: 0.9 });
    // A broad binding of split cane by the tip, four narrow ones above it and one at the neck.
    const rx = (y: number) => 17.3 - 0.7 * (y - 20) / 173, rz = (y: number) => 9.4 - 0.2 * (y - 20) / 173;
    const band = (y0: number, y1: number, turns: number) => loft([sec(y0, rx(y0) - 0.2, rz(y0) - 0.2), ...Array.from({ length: 2 * turns - 1 }, (_, i) => {
      const y = y0 + (y1 - y0) * (i + 1) / (2 * turns), e = i % 2 ? 0.7 : 1.3; return sec(y, rx(y) + e, rz(y) + e);
    }), sec(y1, rx(y1) - 0.2, rz(y1) - 0.2)], { sides: 12, capStart: false, capEnd: false });
    b.add('cane_bands', sheath(combine([band(24.5, 37, 3), band(44.5, 50.5, 1), band(60, 66, 1), band(79, 85, 1), band(100, 106, 1), band(187, 192.5, 1)])), 'cane');
    b.add('cord_binding', sheath(wound(144, 187, (t) => [rx(144 + 43 * t) + 0.9, rz(144 + 43 * t) + 0.9], 5, 1.5, 12)), 'cord');
    // One loop stands off the side, and the two ends hang from knots as thick twisted cords.
    const cord = (path: readonly (readonly [number, number, number])[], r: number) => loft(path.map(([x, y, z]) => ({ at: [x, y, z] as [number, number, number], rx: r, ry: r })), { sides: 5, side: [0, 0, 1] });
    const ends = [[33, 4.5, 14], [43, -4.5, 6]] as const;
    b.add('cord_loops', sheath(combine([
      cord([[16.5, 183, 0], [25, 184, 1], [29, 172, 1], [25, 158, 0], [16.5, 152, 0]], 1.9),
      ...ends.map(([x, z]) => cord([[16.5, 178, z * 0.4], [x - 8, 192, z * 0.7], [x - 1, 188, z], [x, 172, z], [x, 152, z]], 1.9)),
    ])), 'cord', { shade: 0.9 });
    b.add('cord_knots', sheath(combine(ends.map(([x, z]) => lathe([[0, -9], [4, -7], [5.2, 0], [3.4, 6], [0, 8]], 7).translate(x, 149, z)))), 'cord', { shade: 0.78 });
    b.add('cord_ends', sheath(combine(ends.map(([x, z, low]) => loft(Array.from({ length: 13 }, (_, i) => {
      const t = i / 12, r = (i % 2 ? 3.7 : 2.7) * (t > 0.9 ? 0.6 : 1); return { at: [x + 1.2 * Math.sin(t * 5), 143 - (143 - low) * t, z] as [number, number, number], rx: r, ry: r };
    }), { sides: 4, side: [0, 0, 1] })))), 'cord');
  } else if (silver) {
    const mouth = 692;
    const outline = bladeOutline({ length: mouth - tip + 4, width: 19.5, backStraight: 0.86, belly: 0.5, heel: 0.95 }).map(([x, y]): Point2 => [-x, mouth + 4 - y]);
    addBlade(extrudeFront(outline, 4, { bevel: 0.9 }));
    b.add('hilt_mounts', knife(combine([
      loft([sec(mouth, 17, 12.5), sec(mouth + 4, 18.5, 14), sec(mouth + 9, 14, 11), sec(mouth + 74, 12.2, 10.6), sec(mouth + 78, 13.5, 11.8)], { sides: 12 }),
      loft([sec(mouth + 77, 17, 15), sec(mouth + 80, 18, 16), sec(mouth + 83, 17, 15)], { sides: 12 }),
    ])), 'silver');
    // The wire on the Jingpo knife is too fine to model turn by turn.
    if (enamel) b.add('grip', knife(loft([sec(mouth + 82, 11.6, 10.2), sec(mouth + 152, 10.6, 9.5), sec(mouth + 202, 9.6, 8.8)], { sides: 12 })), 'grip');
    else {
      b.add('grip', knife(wound(mouth + 82, mouth + 152, (t) => [11.6 - t, 10.2 - t * 0.7], 5, 0.7)), 'grip');
      b.add('grip_wire', knife(wound(mouth + 151, mouth + 202, (t) => [10.2 - t * 0.6, 9.2 - t * 0.4], 5, 1)), 'grip', { shade: 0.72 });
    }
    // The ribbed pommel, called garlic-shaped, rises to a point.
    const rows = ([[892, 8, 0], [897, 15, 1.5], [906, 19.5, 3], [914, 18, 3], [923, 9, 1.4], [930, 0.6, 0]] as const)
      .map(([y, r, dip]) => Array.from({ length: 20 }, (_, i): [number, number, number] => {
        const a = (i / 20) * Math.PI * 2, q = r - (i % 2 ? dip : 0);
        return [Math.sin(a) * q, y, Math.cos(a) * q];
      }));
    b.add('pommel', knife(quadMesh([
      ...rows.slice(1).flatMap((hi, k) => hi.map((_, i) => { const j = (i + 1) % 20, lo = rows[k]!; return [lo[i]!, lo[j]!, hi[j]!, hi[i]!]; })),
      ...Array.from({ length: 9 }, (_, i) => [rows[0]![0]!, rows[0]![19 - i * 2]!, rows[0]![18 - i * 2]!, rows[0]![Math.max(0, 17 - i * 2)]!]),
    ])), 'silver', { shade: 0.85 });

    const w = (y: number) => 13.2 + 1.6 * (y / mouth), d = (y: number) => 9.6 + 1.4 * (y / mouth);
    b.add('sheath', sheath(pipe([sec(0, 17.5, 13.5), sec(3, 17.5, 13.5), sec(20, w(20), d(20)), sec(mouth, w(mouth), d(mouth))], 1.6, { sides: 12 })), 'silver', { shade: 0.92 });
    b.add('sheath_sole', sheath(loft([sec(1, 16.4, 12.4), sec(4, 16, 12)], { sides: 12 })), 'silver', { shade: 0.7 });
    const band = (y0: number, y1: number) => loft([[y0, -0.2], [y0 + 1, 1.6], [y1 - 1, 1.6], [y1, -0.2]].map(([y, e]) => sec(y!, w(y!) + e!, d(y!) + e!)), { sides: 12, capStart: false, capEnd: false });
    b.add('sheath_bands', sheath(combine([band(26, 32), band(160, 170), band(440, 446), band(676, mouth)])), 'silver', { shade: 1.15 });
    const [c0, c1] = [505, 610];
    if (enamel) {
      // Red cloth wrapped round the upper sheath and knotted at the side, with a broad woven sling.
      const wrap = (y0: number, y1: number, e: number) => loft([sec(y0, w(y0) + 0.5, d(y0) + 0.5), sec(y0 + 3, w(y0) + e, d(y0) + e), sec(y1 - 3, w(y1) + e, d(y1) + e), sec(y1, w(y1) + 0.5, d(y1) + 0.5)], { sides: 12, capStart: false, capEnd: false });
      b.add('cord_binding', sheath(combine([wrap(560, 628, 3.4), wrap(628, 648, 5)])), 'cord');
      const x = w(600) + 3, low: [number, number] = [94, 318];
      const strap = (path: number[][]) => loft(path.map(([q, y, z]) => ({ at: [q!, y!, z!], rx: 1.7, ry: 6 })), { rect: true, side: [0, 0, 1] });
      b.add('sling', sheath(combine([
        strap([[x - 2, 612, 3], [x + 22, 622, 4], [x + 46, 604, 5], [x + 60, 540, 5], [low[0] + 6, 400, 4], [low[0], low[1], 2]]),
        strap([[x - 2, 590, -3], [x + 14, 566, -4], [x + 26, 500, -5], [low[0] - 20, 392, -4], [low[0], low[1], -2]]),
      ])), 'cord', { shade: 0.9 });
      b.add('sling_knot', sheath(combine([box([12, 26, 16], [x, 602, 0]), box([15, 18, 15], [low[0], low[1] - 2, 0])])), 'cord', { shade: 0.75 });
      // Loose twisted strands below both knots.
      b.add('tassel', sheath(combine([
        ...Array.from({ length: 9 }, (_, i) => strand(low[0] + (i % 4 - 1.5) * 3, low[1] - 8, (i % 3 - 1) * 4, (i - 4) * 4.4, (i % 3 - 1) * 8, 168 + (i * 37 % 5) * 9)),
        ...Array.from({ length: 4 }, (_, i) => strand(x + (i - 1.5) * 2, 592, (i % 3 - 1) * 4, (i - 1) * 4, (i % 3 - 1) * 5, 74 + (i * 3 % 4) * 7)),
      ])), 'cord');
      // Pompons threaded on two strings of small gilt beads.
      const string = (k: number, t: number): [number, number, number] => [low[0] + k * (7 + 15 * t), low[1] - 6 - 205 * t, 10 + 3 * Math.sin(t * 6)];
      b.add('bead_strings', sheath(combine([-1, 1].map(k => loft([0, 0.35, 0.7, 1].map(t => ({ at: string(k, t), rx: 1.2, ry: 1.2 })), { sides: 3, side: [0, 0, 1] })))), 'gilt');
      const pom = (list: [number, number][]) => combine(list.map(([k, t]) => pompon(string(k, t))));
      b.add('pompons_pink', sheath(pom([[1, 0.12], [1, 0.6], [-1, 0.72]])), 'pink');
      b.add('pompons_yellow', sheath(pom([[1, 0.34], [1, 1]])), 'yellow');
      b.add('pompons_green', sheath(pom([[-1, 0.36]])), 'green');
      b.add('pompons_white', sheath(pom([[-1, 1], [1, 0.8]])), 'white');
      b.add('pompons_blue', sheath(pom([[-1, 0.12], [-1, 0.54]])), 'blue');
      // Drops and dots of enamel between the bands, on the outer face.
      const at = (u: number, y: number, e: number): [number, number, number] => [u, y, d(y) * Math.sqrt(1 - (u / w(y)) ** 2) + e];
      /** A low bead of enamel, longer along its own axis. */
      const drop = (u: number, y: number, wide: number, long: number, turn = 0) => {
        const [c, q] = [Math.cos(turn), Math.sin(turn)], rim = [[wide, 0], [0, long], [-wide, 0], [0, -long]].map(([m, n]) => at(u + m! * c - n! * q, y + m! * q + n! * c, -0.4));
        return triMesh(rim.map((v, i) => [v, rim[(i + 1) % 4]!, at(u, y, 1.2)]));
      };
      const dots: BufferGeometry[][] = [[], [], []];
      for (const [y0, k, step] of [[188, 1, 14], [460, -1, 6.6]] as const) for (let i = 0; i < 15; i++) dots[i % 3]!.push(drop(k * 6 * Math.sin(i / 14 * Math.PI * 3), y0 + i * step, 3.2, 4));
      // A four-petalled flower near the foot.
      const petal = (dx: number, dy: number) => drop(dx * 4.6, 96 + dy * 13, 4, 14, -dx * dy * 0.3);
      dots[0]!.push(petal(-1, 1), petal(1, -1));
      dots[1]!.push(petal(1, 1), petal(-1, -1));
      (['pink', 'green', 'white'] as const).forEach((zone, i) => b.add(`enamel_${zone}`, sheath(combine(dots[i]!)), zone, { shade: 0.72 }));
    } else {
      b.add('cord_binding', sheath(wound(c0, c1, (t) => [w(c0 + (c1 - c0) * t) + 0.8, d(c0 + (c1 - c0) * t) + 0.8], 6, 3.4)), 'cord');
      // A carrying loop above, and two knots and a long tassel below.
      const x = w(c0) + 2;
      b.add('cord_loop', sheath(loft([[x, 600], [x + 14, 618], [x + 25, 606], [x + 24, 570], [x + 12, 540], [x, 528]].map(([q, y]) => ({ at: [q!, y!, 0], rx: 2.4, ry: 2.4 })), { sides: 5, side: [0, 0, 1] })), 'cord', { shade: 0.88 });
      const tx = x + 9;
      b.add('tassel_cord', sheath(loft([[x - 1, 512], [x + 6, 508], [tx, 494], [tx, 404]].map(([q, y]) => ({ at: [q!, y!, 0], rx: 2.2, ry: 2.2 })), { sides: 5, side: [0, 0, 1] })), 'cord', { shade: 0.88 });
      const bead = (y: number) => lathe([[0, -8], [6.5, -3], [6.5, 3], [0, 8]], 6).translate(tx, y, 0);
      b.add('tassel_knots', sheath(combine([bead(470), bead(446)])), 'cord', { shade: 1.1 });
      b.add('tassel', sheath(lathe([[0, 196], [8, 196], [9.5, 290], [8, 380], [4.5, 392], [6, 398], [3, 408], [0, 410]], 9).translate(tx, 0, 0)), 'cord');
    }
  } else {
    const mouth = 560;
    const half = (y: number) => 24 + 8 * (1 - y / mouth); // the sheath widens toward the end
    // Blade: broad and square-ended, with a shallow swallow-tail notch.
    addBlade(extrudeFront([[-15, mouth + 6], [-23, tip], [-9, tip + 9], [9, tip + 9], [24, tip], [16, mouth + 6]], 5, { bevel: 1 }));
    b.add('collar', knife(loft([sec(mouth, 18, 11), sec(mouth + 3, 18.5, 11.5), sec(mouth + 24, 17, 11.5)], { sides: 10 })), 'rattan', { shade: 0.8 });
    b.add('grip', knife(wound(mouth + 23, 728, (t) => [15 - 1.4 * Math.sin(t * Math.PI), 11.5 - Math.sin(t * Math.PI)], 11, 1.5)), 'rattan', { shade: 1.5 });
    b.add('grip_end', knife(loft([sec(726, 14.5, 11), sec(780, 18, 12.5), sec(total, 20, 13.5)], { sides: 10 })), 'wood', { shade: 0.9 });

    // The sheath covers one side: a back board with two raised edges.
    const board: Point2[] = [[-half(mouth), mouth], [-half(0), 0], [-12, 11], [12, 11], [half(0), 0], [half(mouth), mouth]];
    const lip = (k: number): Point2[] => {
      const q: Point2[] = [[half(mouth), mouth], [half(mouth) - 6, mouth], [half(0) - 6, 3], [half(0), 0]];
      return k > 0 ? q : q.map(([x, y]): Point2 => [-x, y]).reverse();
    };
    b.add('sheath', sheath(combine([extrudeFront(board, 5).translate(0, 0, -5), extrudeFront(lip(1), 7.5).translate(0, 0, 1.25), extrudeFront(lip(-1), 7.5).translate(0, 0, 1.25)])), 'wood');
    const wrap = (y: number, h: number, grow: number) => pipe([sec(y, half(y) + grow, 6.25 + grow, -1.25), sec(y + h, half(y + h) + grow, 6.25 + grow, -1.25)], grow + 0.3, { rect: true });
    b.add('rattan_bands', sheath(combine([452, 440, 384, 372, 360, 296, 284, 272, 260, 248].map((y) => wrap(y, 6, 1.8)))), 'rattan');
    b.add('cord_binding', sheath(combine([0, 1, 2, 3, 4, 5].map((i) => wrap(474 + i * 9, 9, 3.4 + (i % 2) * 0.9)))), 'cord');
    const e = half(500) + 2;
    b.add('sling', sheath(loft([[e, 516, 0], [e + 26, 520, 3], [e + 48, 486, 5], [e + 50, 410, 5], [e + 34, 340, 3], [half(278) + 1.2, 278, 0]].map(([x, y, z]) => ({ at: [x!, y!, z!], rx: 1.8, ry: 6.5 })), { rect: true, side: [0, 0, 1] })), 'cord', { shade: 0.9 });
    b.add('sling_knot', sheath(combine([box([7, 14, 12], [half(278) + 2, 278, 0]), box([9, 20, 12], [e + 2, 506, 0])])), 'cord', { shade: 0.75 });
    // Loose wool below the binding, some strands ending in a bright pompon.
    const ends = Array.from({ length: 9 }, (_, i) => ({ x: e + 1 + i % 3, z: 7 - (i % 3) * 5, dx: 2 + i * 2.6, dz: (i % 3 - 1) * -7, len: 82 + (i * 37 % 5) * 13 }));
    b.add('tassel', sheath(combine(ends.map(({ x, z, dx, dz, len }) => strand(x, 500, z, dx, dz, len)))), 'cord');
    (['yellow', 'pink', 'white', 'green'] as const).forEach((zone, i) => b.add(`pompons_${zone}`, sheath(combine((i ? [i * 2] : [0, 8]).map(j => {
      const q = ends[j]!; return pompon([q.x + q.dx, 500 - q.len - 2, q.z + q.dz]);
    }))), zone));
  }
  b.scale((short || small ? p.length / 3 : p.length) / total);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
