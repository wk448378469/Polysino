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
  AssetBuilder, bladeOutline, box, combine, defineParams, extrudeFront, lathe, loft, pipe, quadMesh, resolveParams, surfaceDisc, surfaceRibbon,
  type AssetMeta, type Localized, type LoftSection, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'achang-husa-knife', version: '0.2.0', category: 'tools', ethnicGroups: ['achang'],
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
    type: 'choice', options: ['silver', 'wooden', 'short'], default: 'silver', affects: 'geometry',
    label: { zh: '形制', en: 'Style' },
    optionLabels: { silver: { zh: '银鞘佩刀', en: 'Silver-mounted' }, wooden: { zh: '木鞘背刀', en: 'Wooden sheath' }, short: { zh: '錾花短刀', en: 'Embossed dagger' } },
    describe: { zh: '佩带用的银柄银鞘刀，背在身上的宽叶齐头刀，或满身錾花的银鞘短刀。', en: 'A dress knife in silver, a broad, square-ended one carried on the back, or a short one with embossed silver all over.' },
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
    describe: { zh: '馆藏长刀长 79.5、88 和 93 厘米。短刀按这个数的三分之一做。', en: 'Museum long knives measure 79.5, 88 and 93 cm. The dagger is made at one third of this length.' },
  },
  silverColor: { type: 'color', default: '#a9afb6', label: { zh: '银饰', en: 'Silver' }, describe: { zh: '银柄和银鞘，旧了会发黑。', en: 'Handle and sheath, darker with age.' } },
  woodColor: { type: 'color', default: '#b07c42', label: { zh: '木鞘', en: 'Wood' }, describe: { zh: '背刀的木鞘。', en: 'Sheath of the wooden style.' } },
  cordColor: { type: 'color', default: '#c23127', label: { zh: '红缨', en: 'Red cord' }, describe: { zh: '缠绳、背带和穗子。', en: 'Binding, sling and tassel.' } },
});

export type AchangHusaKnifeParams = ParamValues<typeof params>;
export const presets = {
  silver: {},
  drawn: { display: 'beside' },
  wooden: { style: 'wooden', length: 0.8 },
  short: { style: 'short', silverColor: '#a39c8c' },
  gilt: { silverColor: '#c49a4a', length: 0.93 },
} satisfies Record<string, Partial<AchangHusaKnifeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  silver: { zh: '银鞘佩刀', en: 'Silver-mounted' },
  drawn: { zh: '出鞘', en: 'Drawn' },
  wooden: { zh: '木鞘背刀', en: 'Wooden sheath' },
  short: { zh: '錾花短刀', en: 'Embossed dagger' },
  gilt: { zh: '黄铜色', en: 'Brass-coloured' },
};

type Move = (g: BufferGeometry) => BufferGeometry;

export function createAsset(input: Partial<AchangHusaKnifeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('silver', p.silverColor).zone('wood', p.woodColor).zone('cord', p.cordColor)
    .zone('steel', '#bcc3c8').zone('grip', '#93896b').zone('rattan', '#4a3426');
  const beside = p.display === 'beside', silver = p.style === 'silver', short = p.style === 'short';
  // Millimetres. Drawn, the knife stands on its point next to the sheath.
  const tip = 12;
  let lowest = tip; // the bevel carries the point a little below its outline
  const knife: Move = (g) => (beside ? g.translate(short ? -24 : -42, -lowest, 0) : g);
  const addBlade = (g: BufferGeometry) => {
    g.computeBoundingBox();
    lowest = g.boundingBox!.min.y;
    b.add('blade', knife(g), 'steel');
  };
  const sheath: Move = (g) => (beside ? g.translate(short ? 24 : 42, 0, 0) : g);
  const sec = (y: number, rx: number, ry: number, z = 0): LoftSection => ({ at: [0, y, z], rx, ry });
  /** A wound grip or binding: n ridges between y0 and y1. */
  const wound = (y0: number, y1: number, r: (t: number) => [number, number], n: number, h: number, sides = 10) =>
    loft(Array.from({ length: 2 * n + 1 }, (_, i) => { const t = i / (2 * n), [x, z] = r(t), e = i % 2 ? h : 0; return sec(y0 + (y1 - y0) * t, x + e, z + e); }), { sides });
  const total = silver ? 930 : short ? 300 : 800;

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
  } else if (silver) {
    const mouth = 692;
    const outline = bladeOutline({ length: mouth - tip + 4, width: 19.5, backStraight: 0.86, belly: 0.5, heel: 0.95 }).map(([x, y]): Point2 => [-x, mouth + 4 - y]);
    addBlade(extrudeFront(outline, 4, { bevel: 0.9 }));
    b.add('hilt_mounts', knife(combine([
      loft([sec(mouth, 17, 12.5), sec(mouth + 4, 18.5, 14), sec(mouth + 9, 14, 11), sec(mouth + 74, 12.2, 10.6), sec(mouth + 78, 13.5, 11.8)], { sides: 12 }),
      loft([sec(mouth + 77, 17, 15), sec(mouth + 80, 18, 16), sec(mouth + 83, 17, 15)], { sides: 12 }),
    ])), 'silver');
    b.add('grip', knife(wound(mouth + 82, mouth + 152, (t) => [11.6 - t, 10.2 - t * 0.7], 5, 0.7)), 'grip');
    b.add('grip_wire', knife(wound(mouth + 151, mouth + 202, (t) => [10.2 - t * 0.6, 9.2 - t * 0.4], 5, 1)), 'grip', { shade: 0.72 });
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
    b.add('cord_binding', sheath(wound(c0, c1, (t) => [w(c0 + (c1 - c0) * t) + 0.8, d(c0 + (c1 - c0) * t) + 0.8], 6, 3.4)), 'cord');
    // A carrying loop above, and two knots and a long tassel below.
    const x = w(c0) + 2;
    b.add('cord_loop', sheath(loft([[x, 600], [x + 14, 618], [x + 25, 606], [x + 24, 570], [x + 12, 540], [x, 528]].map(([q, y]) => ({ at: [q!, y!, 0], rx: 2.4, ry: 2.4 })), { sides: 5, side: [0, 0, 1] })), 'cord', { shade: 0.88 });
    const tx = x + 9;
    b.add('tassel_cord', sheath(loft([[x - 1, 512], [x + 6, 508], [tx, 494], [tx, 404]].map(([q, y]) => ({ at: [q!, y!, 0], rx: 2.2, ry: 2.2 })), { sides: 5, side: [0, 0, 1] })), 'cord', { shade: 0.88 });
    const bead = (y: number) => lathe([[0, -8], [6.5, -3], [6.5, 3], [0, 8]], 6).translate(tx, y, 0);
    b.add('tassel_knots', sheath(combine([bead(470), bead(446)])), 'cord', { shade: 1.1 });
    b.add('tassel', sheath(lathe([[0, 196], [8, 196], [9.5, 290], [8, 380], [4.5, 392], [6, 398], [3, 408], [0, 410]], 9).translate(tx, 0, 0)), 'cord');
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
    b.add('cord_binding', sheath(combine([0, 1, 2, 3].map((i) => wrap(488 + i * 9, 9, 3.4 + (i % 2) * 0.9)))), 'cord');
    const e = half(500) + 2;
    b.add('sling', sheath(loft([[e, 516, 0], [e + 26, 520, 3], [e + 48, 486, 5], [e + 50, 410, 5], [e + 34, 340, 3], [half(278) + 1.2, 278, 0]].map(([x, y, z]) => ({ at: [x!, y!, z!], rx: 6, ry: 1.8 })), { rect: true, side: [0, 0, 1] })), 'cord', { shade: 0.9 });
    b.add('sling_knot', sheath(box([7, 14, 12], [half(278) + 2, 278, 0])), 'cord', { shade: 0.75 });
  }
  b.scale((short ? p.length / 3 : p.length) / total);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
