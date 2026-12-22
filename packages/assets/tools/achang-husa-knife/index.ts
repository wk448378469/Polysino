/**
 * Husa knife of the Achang (阿昌族户撒刀): the long knife in its two classic
 * forms. One is silver-mounted, with a ribbed garlic-shaped pommel and a red
 * cord; the other has a broad swallow-tailed blade in a one-sided wooden
 * sheath bound with rattan. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, point down.
 */
import type { BufferGeometry } from 'three';
import {
  AssetBuilder, bladeOutline, box, combine, defineParams, extrudeFront, lathe, loft, pipe, quadMesh, resolveParams,
  type AssetMeta, type Localized, type LoftSection, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'achang-husa-knife', version: '0.1.0', category: 'tools', ethnicGroups: ['achang'],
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
    type: 'choice', options: ['silver', 'wooden'], default: 'silver', affects: 'geometry',
    label: { zh: '形制', en: 'Style' },
    optionLabels: { silver: { zh: '银鞘佩刀', en: 'Silver-mounted' }, wooden: { zh: '木鞘背刀', en: 'Wooden sheath' } },
    describe: { zh: '佩带用的银柄银鞘刀，或背在身上的宽叶齐头刀。', en: 'A dress knife in silver, or a broad, square-ended one carried on the back.' },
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
    describe: { zh: '馆藏长刀长 79.5、88 和 93 厘米。', en: 'Museum pieces measure 79.5, 88 and 93 cm.' },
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
  gilt: { silverColor: '#c49a4a', length: 0.93 },
} satisfies Record<string, Partial<AchangHusaKnifeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  silver: { zh: '银鞘佩刀', en: 'Silver-mounted' },
  drawn: { zh: '出鞘', en: 'Drawn' },
  wooden: { zh: '木鞘背刀', en: 'Wooden sheath' },
  gilt: { zh: '黄铜色', en: 'Brass-coloured' },
};

type Move = (g: BufferGeometry) => BufferGeometry;

export function createAsset(input: Partial<AchangHusaKnifeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('silver', p.silverColor).zone('wood', p.woodColor).zone('cord', p.cordColor)
    .zone('steel', '#bcc3c8').zone('grip', '#93896b').zone('rattan', '#4a3426');
  const beside = p.display === 'beside', silver = p.style === 'silver';
  // Millimetres. Drawn, the knife stands on its point next to the sheath.
  const tip = 12;
  let lowest = tip; // the bevel carries the point a little below its outline
  const knife: Move = (g) => (beside ? g.translate(-42, -lowest, 0) : g);
  const addBlade = (g: BufferGeometry) => {
    g.computeBoundingBox();
    lowest = g.boundingBox!.min.y;
    b.add('blade', knife(g), 'steel');
  };
  const sheath: Move = (g) => (beside ? g.translate(42, 0, 0) : g);
  const sec = (y: number, rx: number, ry: number, z = 0): LoftSection => ({ at: [0, y, z], rx, ry });
  /** A wound grip or binding: n ridges between y0 and y1. */
  const wound = (y0: number, y1: number, r: (t: number) => [number, number], n: number, h: number, sides = 10) =>
    loft(Array.from({ length: 2 * n + 1 }, (_, i) => { const t = i / (2 * n), [x, z] = r(t), e = i % 2 ? h : 0; return sec(y0 + (y1 - y0) * t, x + e, z + e); }), { sides });
  const total = silver ? 930 : 800;

  if (silver) {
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
  b.scale(p.length / total);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
