import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, loft, pipe, quadMesh, resolveParams, ring, surfaceDisc, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'baoan-knife', version: '0.3.1', category: 'tools', ethnicGroups: ['bonan'],
  name: { zh: '保安族腰刀', en: 'Bonan belt knife' },
  summary: {
    zh: '甘肃积石山下的大河家，保安族铁匠世代打刀。一把好刀要经过四十到八十道工序，坯料夹钢，再反复烧炼淬水。「什样锦」的刀柄用黑牛角和金属片一层层叠合，点上圆点，磨平抛光。柄尾展开成扇形，一道道弧线像水波。',
    en: 'In Dahejia, below the Jishi Mountains of Gansu, Bonan smiths have forged knives for generations. A fine one takes forty to eighty steps, with steel set into the blank and careful quenching. The many-coloured handle stacks black horn and metal, set with dots and ground flush. It opens into a fan at the end, crossed by rippling arcs.',
  },
  tags: ['甘肃', '积石山', '大河家', '什样锦', '锻制', '铜鞘', 'Gansu', 'Jishishan', 'Dahejia', 'Baoan', 'blade', 'metalwork'],
  dimensions: [0.098, 0.307, 0.019], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  display: {
    type: 'choice', options: ['beside', 'sheathed'], default: 'beside', affects: 'geometry',
    label: { zh: '摆放', en: 'Display' },
    optionLabels: { beside: { zh: '刀鞘分开', en: 'Beside the sheath' }, sheathed: { zh: '入鞘', en: 'Sheathed' } },
    describe: { zh: '刀与鞘并排，或插入鞘中。', en: 'Knife and sheath side by side, or together.' },
  },
  blade: {
    type: 'choice', options: ['slant', 'curved'], default: 'slant', affects: 'geometry',
    label: { zh: '刀身', en: 'Blade' },
    optionLabels: { slant: { zh: '斜尖七星', en: 'Slanting point, seven stars' }, curved: { zh: '弧尖长槽', en: 'Curved point, long groove' } },
    describe: { zh: '刀尖斜切、刀面打七颗星，或刃口弯向刀尖、刀面一道长槽。', en: 'A point cut at a slant with seven stars, or an edge that curves to the point with a long groove.' },
  },
  handle: {
    type: 'choice', options: ['layered', 'horn'], default: 'layered', affects: 'geometry',
    label: { zh: '刀柄', en: 'Handle' },
    optionLabels: { layered: { zh: '什样锦', en: 'Many-coloured layers' }, horn: { zh: '素牛角', en: 'Plain horn' } },
    describe: { zh: '牛角与金属层叠的柄，或只点几颗圆点的牛角柄。', en: 'Horn and metal in layers, or horn with a few dots.' },
  },
  bands: {
    type: 'choice', options: ['three', 'five', 'seven'], default: 'three', affects: 'geometry',
    label: { zh: '鞘箍', en: 'Sheath bands' },
    optionLabels: { three: { zh: '三道', en: 'Three' }, five: { zh: '五道', en: 'Five' }, seven: { zh: '七道', en: 'Seven' } },
    describe: { zh: '常见三道或五道，上海博物馆的一把有七道。', en: 'Three or five are usual. One in the Shanghai Museum has seven.' },
  },
  length: {
    type: 'range', default: .3, min: .2, max: .36, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '刀长', en: 'Knife length' },
    describe: { zh: '连柄的总长，刀鞘随之缩放。', en: 'Overall length with the handle. The sheath follows it.' },
  },
  ring: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '挂环', en: 'Hanging ring' },
    describe: { zh: '鞘口一侧的小环，穿绳佩在腰间。', en: 'A small ring beside the mouth takes the belt cord.' },
  },
  sheathColor: { type: 'color', default: '#cf9d3f', label: { zh: '铜鞘', en: 'Sheath' }, describe: { zh: '刀鞘的铜皮。', en: 'Sheet copper or brass over the wooden core.' } },
  bandColor: { type: 'color', default: '#b4623a', label: { zh: '箍', en: 'Bands' }, describe: { zh: '鞘箍、侧边绞丝和挂环。', en: 'Bands, side cord and ring.' } },
  hornColor: { type: 'color', default: '#2a2320', label: { zh: '牛角', en: 'Horn' }, describe: { zh: '柄上牛角层的颜色。', en: 'Horn parts of the handle.' } },
  metalColor: { type: 'color', default: '#d9cda6', label: { zh: '金属层', en: 'Metal layers' }, describe: { zh: '柄上的金属层、护口和柄尾。', en: 'Metal layers, collar and butt.' } },
  dotColor: { type: 'color', default: '#d8553f', label: { zh: '圆点', en: 'Dots' }, describe: { zh: '嵌在牛角上的彩点。', en: 'Coloured dots set in the horn.' } },
});

export type BonanKnifeParams = ParamValues<typeof params>;
export const presets = {
  layered: {}, seven: { bands: 'seven', blade: 'curved', sheathColor: '#7d5a3c', bandColor: '#cfd0cb', metalColor: '#d3cfc2', dotColor: '#e0c98a' }, horn: { handle: 'horn', bands: 'five', bandColor: '#d8b45c' },
  sheathed: { display: 'sheathed' },
} satisfies Record<string, Partial<BonanKnifeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  layered: { zh: '什样锦', en: 'Many colours' }, seven: { zh: '七道银箍', en: 'Seven silver bands' }, horn: { zh: '素牛角', en: 'Plain horn' }, sheathed: { zh: '入鞘', en: 'Sheathed' },
};

export function createAsset(input: Partial<BonanKnifeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('sheath', p.sheathColor).zone('band', p.bandColor).zone('horn', p.hornColor).zone('metal', p.metalColor).zone('dot', p.dotColor)
    .zone('steel', '#bfc6ca').zone('brass', '#c79c42').zone('shadow', '#4a4d50');
  // Millimetres, point down, the back on +X. The knife is 360 long: 200 of blade, 15 of collar, 145 of grip.
  const beside = p.display === 'beside', kx = beside ? -34 : 0, sx = beside ? 30 : 0, mouth = 222;
  const place = <T extends { translate(x: number, y: number, z: number): T }>(g: T) => g.translate(kx, mouth - 14, 0);
  // Straight back and edge; the point is one slanting cut.
  // Or, on the Shanghai Museum's knife, the edge curves up to a point just under the back.
  const curved = p.blade === 'curved';
  const outline: Point2[] = curved ? [[14, 1], [-14, 1], [-14, -146], [-11.5, -166], [-5, -184], [7, -200], [13, -160], [14, -124]] : [[14, 1], [-14, 1], [-14, -160], [-9, -174], [14, -200]];
  b.add('blade', place(extrudeFront(outline, 3.6, { bevel: .8 })), 'steel');
  if (beside && curved) {
    const groove: Point2[] = [[8, -47], [4, -47], [3, -52], [3.6, -122], [6, -128], [8.6, -122], [9, -52]];
    b.add('blade_groove', place(triMesh([1, -1].flatMap(k => groove.slice(1, -1).map((q, i) => {
      const tri = [groove[0]!, groove[i + 2]!, q].map(([x, y]): Vector3Tuple => [x, y, k * 1.95]);
      return k > 0 ? tri.reverse() : tri;
    })))), 'steel', { shade: .66 });
  } else if (beside) {
    const face = (k: number): SurfacePoint => (u, v) => [k * u, v, k * 1.8];
    b.add('blade_stars', place(combine([1, -1].flatMap(k => Array.from({ length: 7 }, (_, i) => surfaceDisc(face(k), k * 4, -16 - i * 8, 2.4, .25, 10, .5))))), 'shadow');
  }
  const sec = (y: number, rx: number, rz: number) => ({ at: [0, y, 0] as Vector3Tuple, rx, ry: rz });
  // The collar slides into the mouth of the sheath and a thin lip stops it there.
  // The museum's knife has a plain brass collar, only just wider than the opening.
  b.add('bolster', place(loft([sec(0, 14.6, 5.4), sec(13.7, 14.6, 6.2), ...(curved ? [sec(13.8, 17, 7.6), sec(16, 16.4, 7.6)] : [sec(13.8, 19.5, 8.6), sec(16, 19, 8.4)])], { sides: 12 })), curved ? 'brass' : 'metal');

  // One grip surface. Straight layers become arcs towards the fan-shaped butt.
  const N = 12, GRIP = 145;
  const t = (y: number) => Math.max(0, Math.min(1.05, y / GRIP));
  const half = (y: number) => 13.2 - 1.2 * Math.sin(Math.min(1, t(y) * 1.5) * Math.PI) + 7.5 * Math.max(0, t(y) - .55) ** 1.5 / .3;
  const thick = (y: number) => 8.2 - .8 * Math.sin(t(y) * Math.PI), bend = (y: number) => -5 * t(y) ** 2.4;
  const arch = (s: number) => s < 67 ? 0 : s < 85 ? 21 * (s - 67) / 18 : 21 - 10 * (s - 85) / 48;
  const loop = (s: number) => Array.from({ length: N }, (_, i): Vector3Tuple => {
    const a = i / N * Math.PI * 2, u = Math.cos(a), v = Math.sin(a);
    const y = s + arch(s) * (1 - u * u) + 8 * u * Math.max(0, (s - 67) / 66);
    return [bend(y) + half(y) * u, 15 + y, thick(y) * Math.sign(v) * Math.abs(v) ** .75];
  });
  const layers: Record<string, Vector3Tuple[][]> = {};
  const slice = (zone: string, s0: number, s1: number) => {
    const [lo, hi] = [loop(s0), loop(s1)], out = layers[zone] ??= [];
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; out.push([lo[i]!, hi[j]!, lo[j]!], [lo[i]!, hi[i]!, hi[j]!]); }
  };
  const layered = p.handle === 'layered';
  if (layered) {
    slice('horn', 0, 40);
    for (let y = 40; y < 67; y += 8) { slice('metal', y, y + 3); slice('horn', y + 3, Math.min(67, y + 8)); }
    slice('horn', 67, 85);
    for (let i = 0; i < 7; i++) { slice('metal', 85 + i * 6.4, 87.8 + i * 6.4); slice('horn', 87.8 + i * 6.4, 91.4 + i * 6.4); }
    slice('metal', 129.8, 133);
  } else { [0, 40, 67, 85, 107, 129].forEach((s, i, all) => i && slice('horn', all[i - 1]!, s)); slice('metal', 129, 133); }
  const end = loop(133), start = loop(0);
  const fan = (q: Vector3Tuple[], up: boolean) => {
    const c = [0, 1, 2].map(k => q.reduce((n, v) => n + v[k]!, 0) / N) as Vector3Tuple;
    return q.map((v, i) => up ? [c, q[(i + 1) % N]!, v] : [c, v, q[(i + 1) % N]!]);
  };
  layers.horn!.push(...fan(start, false)); layers.metal!.push(...fan(end, true));
  for (const [zone, list] of Object.entries(layers)) b.add('grip_' + zone, place(triMesh(list)), zone);
  // Dots ride on the flat faces: a flower on the plain horn, rows between the bands, one on the dome.
  const side = (k: number): SurfacePoint => (u, v) => {
    const y = v - 15, w = Math.max(-1, Math.min(1, (k * u - bend(y)) / half(y)));
    return [k * u, v, k * thick(y) * (1 - w * w) ** .375];
  };
  const dots = (small: [number, number, number][]) => place(combine([1, -1].flatMap(k => small.map(([x, y, r]) => surfaceDisc(side(k), k * (x + bend(y)), 15 + y, r, .3, r < 1.2 ? 5 : 7)))));
  const petals = Array.from({ length: 6 }, (_, i): [number, number, number] => [6 * Math.cos(i * Math.PI / 3), 20 + 6 * Math.sin(i * Math.PI / 3), 1.1]);
  b.add('dots', dots([[0, 20, 2.1], ...(layered ? [[0, 82, 2.6]] as [number, number, number][] : [])]), 'dot');
  b.add('pins', dots([...petals, ...(layered ? [45.5, 53.5, 61.5].flatMap(y => [-6, 0, 6].map((x): [number, number, number] => [x, y, .9])) : [[0, 58, 1.6], [0, 92, 1.6]] as [number, number, number][])]), 'metal');

  const width = (y: number) => 19 + 2 * y / mouth, depth = (y: number) => 9 + y / mouth;
  const S = (y: number, k = 0) => ({ at: [sx, y, 0] as Vector3Tuple, rx: width(y) + k, ry: depth(y) + k });
  b.add('sheath', pipe([S(6), S(mouth - 4)], 2.2, { sides: 12 }), 'sheath');
  b.add('sheath_tip', loft([S(0, -2.5), S(2, 1), S(11, 1), S(12, -.2)], { sides: 12, capEnd: false }), p.bands === 'seven' ? 'sheath' : 'band');
  b.add('sheath_mouth', pipe([S(mouth - 10, 1.5), S(mouth, 1.5)], 4.6, { sides: 12 }), 'band');
  // Each band is a pair of ridges, or one flat hoop when there are seven. The mouth counts as the first.
  const n = { three: 3, five: 5, seven: 7 }[p.bands], step = { three: 44, five: 27, seven: 22 }[p.bands];
  const rows = Array.from({ length: n - 1 }, (_, i) => mouth - 5 - (i + 1) * step);
  b.add('sheath_bands', combine(rows.map(y => loft(n === 7 ? [S(y - 7, -.2), S(y - 5.5, 1.5), S(y + 5.5, 1.5), S(y + 7, -.2)] : [S(y - 4.5, -.2), S(y - 2.5, 1.5), S(y, .5), S(y + 2.5, 1.5), S(y + 4.5, -.2)], { sides: 12, capStart: false, capEnd: false }))), 'band');
  if (n === 7) {
    // Copper shows between the silver bands, and brass in every other gap.
    const edges = [mouth - 10 + 5, ...rows];
    b.add('sheath_brass', combine([0, 2, 4].map(i => loft([S(edges[i + 1]! + 6, .25), S(edges[i]! - (i ? 6 : 4), .25)], { sides: 12, capStart: false, capEnd: false }))), 'brass');
    // Seven bands crowd towards the mouth; below them the bare sheath is ribbed lengthwise.
    const y0 = 11.6, y1 = rows.at(-1)! - 5, ribs: Vector3Tuple[][] = [];
    for (const k of [1, -1]) for (const c of [-9, 0, 9]) {
      const at = (x: number, y: number, up: number): Vector3Tuple => [sx + x, y, k * (depth(y) * Math.sqrt(1 - (x / width(y)) ** 2) + up)];
      for (const [a, ua, d, ud] of [[c - 3, -.5, c, 1.3], [c, 1.3, c + 3, -.5]] as const) {
        const q = [at(a, y0, ua), at(d, y0, ud), at(d, y1, ud), at(a, y1, ua)];
        ribs.push(k > 0 ? q : q.reverse());
      }
    }
    b.add('sheath_ribs', quadMesh(ribs), 'sheath', { shade: .85 });
  }
  // A twisted wire runs down the back edge of the sheath.
  const wire = n === 7 ? 6 : 15, wy = (i: number) => 9 + (mouth - 17) * i / (wire - 1);
  b.add('sheath_cord', loft(Array.from({ length: wire }, (_, i) => ({ at: [sx + width(wy(i)) + .5, wy(i), 0] as Vector3Tuple, rx: i % 2 ? 1.9 : 1.1, ry: i % 2 ? 1.1 : 1.9 })), { sides: 4 }), 'band', { shade: .92 });
  if (p.ring) {
    const y = mouth - 16, x = sx + width(y);
    b.add('hanging_ring', combine([box([7, 4, 4], [x + 3, y, 0]), ring(4.6, 6.8, -1, 1, 10).rotateX(Math.PI / 2).translate(x + 5, y - 5.2, 0)]), 'band');
  }
  b.scale(p.length / 360);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
