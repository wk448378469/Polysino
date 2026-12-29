/**
 * Yengisar knife (英吉沙小刀): the small hand-forged knife of Yengisar County,
 * known for its inlaid handle and pressed-leather sheath.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The sheath stands on its tip; the blade
 * lies in the X/Y plane with its edge toward +X.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, extrudeFront, extrudeShape, lerp, loft, pipe, quadMesh, resolveParams, shapeFrom, surfaceDisc, surfaceRibbon, triMesh,
  type AssetMeta, type Localized, type LoftSection, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yengisar-knife',
  version: '0.3.0',
  category: 'tools',
  ethnicGroups: ['uyghur'],
  name: { zh: '英吉沙小刀', en: 'Yengisar knife' },
  nativeName: 'پىچاق',
  summary: {
    zh: '新疆英吉沙县维吾尔族工匠手工锻制的小刀，切瓜、割肉都离不开它。典型的样子像一个拉长的 S：刀尖向背后翘，柄头向前勾。最讲究的是刀柄，铜、骨、牛角和彩石拼成一段一段，柄头有的像鸟头。刀鞘用牛羊皮压花制成。',
    en: 'The small knife hand-forged by Uyghur smiths in Yengisar County, Xinjiang, used daily for cutting melons and meat. The typical outline is a long S: the point sweeps back and the butt hooks forward. The handle is the showpiece, pieced together from brass, bone, horn and colored stones, sometimes with a bird’s head. The sheath is pressed cowhide or sheepskin.',
  },
  tags: ['tool', 'knife', 'metalwork', 'inlay', 'ich'],
  dimensions: [0.109, 0.223, 0.021],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  bladeLength: {
    type: 'range',
    default: 12,
    min: 7,
    max: 24,
    step: 1,
    unit: 'cm',
    affects: 'geometry',
    label: { zh: '刃长', en: 'Blade length' },
    describe: { zh: '一般 11–12 厘米；最大的小刀可达半米以上，最小的仅两寸左右。', en: 'Usually 11–12 cm; the largest knives exceed half a meter and the smallest are about 7 cm.' },
  },
  blade: {
    type: 'choice',
    default: 'crescent',
    options: ['crescent', 'fishBelly', 'straight'],
    optionLabels: {
      crescent: { zh: '月牙', en: 'Crescent' },
      fishBelly: { zh: '鱼腹', en: 'Fish belly' },
      straight: { zh: '直刃', en: 'Straight' },
    },
    affects: 'geometry',
    label: { zh: '刀身', en: 'Blade' },
    describe: { zh: '月牙形刀尖向背侧翘起，鱼腹形刃口鼓出。', en: 'The crescent’s point sweeps back past the spine; the fish belly has a full, rounded edge.' },
  },
  handle: {
    type: 'choice',
    default: 'birdHead',
    options: ['birdHead', 'curved', 'straight'],
    optionLabels: {
      birdHead: { zh: '鸟头', en: 'Bird head' },
      curved: { zh: '弯柄', en: 'Curved' },
      straight: { zh: '直柄', en: 'Straight' },
    },
    affects: 'geometry',
    label: { zh: '刀柄', en: 'Handle' },
    describe: { zh: '弯柄贴着刀背，直柄居中，配两头翘起的护手。有的柄头像红嘴山鸦或百灵鸟。', en: 'Curved handles run along the spine. The straight one is centered behind a guard. Some end like the head of a chough or a lark.' },
  },
  knife: {
    type: 'choice',
    default: 'beside',
    options: ['beside', 'halfDrawn', 'sheathed'],
    optionLabels: {
      beside: { zh: '刀鞘分开', en: 'Beside the sheath' },
      halfDrawn: { zh: '半出鞘', en: 'Half drawn' },
      sheathed: { zh: '入鞘', en: 'Sheathed' },
    },
    affects: 'geometry',
    label: { zh: '摆放', en: 'Display' },
    describe: { zh: '刀和刀鞘的位置。', en: 'Where the knife is relative to its sheath.' },
  },
  segments: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '彩片拼柄', en: 'Colored segments' },
    describe: { zh: '柄身由两段颜色不同的彩片拼成，中间隔一道花边，不用整片骨角。', en: 'The grip is pieced from two colored segments with a border between them, in place of one plate of bone or horn.' },
  },
  inlay: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '彩石镶嵌', en: 'Inlay' },
    describe: { zh: '刀柄上的三角花边、彩点和彩片。', en: 'Triangle borders, dots and colored plates on the handle.' },
  },
  handleColor: {
    type: 'color',
    default: '#eadba6',
    label: { zh: '柄片', en: 'Handle plates' },
    describe: { zh: '柄身中段的骨片、角片或彩片。', en: 'Bone, horn or colored plates in the middle of the handle.' },
  },
  metalColor: {
    type: 'color',
    default: '#cfa24a',
    label: { zh: '金属件', en: 'Fittings' },
    describe: { zh: '护口和柄头。', en: 'Bolster and butt.' },
  },
  stoneColor: {
    type: 'color',
    default: '#b3262e',
    label: { zh: '彩点', en: 'Dots' },
    describe: { zh: '彩点和三角的颜色。', en: 'Color of the dots and triangles.' },
  },
  accentColor: {
    type: 'color',
    default: '#2460a8',
    label: { zh: '花边', en: 'Borders' },
    describe: { zh: '三角花边的底色。', en: 'Ground color of the triangle borders.' },
  },
  sheathColor: {
    type: 'color',
    default: '#8e2436',
    label: { zh: '刀鞘', en: 'Sheath' },
    describe: { zh: '压花皮鞘，多为红色，也有黑色、褐色。', en: 'Pressed leather, usually red, also black or brown.' },
  },
});

export type YengisarKnifeParams = ParamValues<typeof params>;

export const presets = {
  brass: {},
  silver: { metalColor: '#cfd0cb', handleColor: '#3b2d26', stoneColor: '#e9dfc6', accentColor: '#26509a', sheathColor: '#2a2422', handle: 'curved', blade: 'fishBelly' },
  colored: { segments: true, metalColor: '#c4c5c1', handleColor: '#2436b4', stoneColor: '#c42c26', accentColor: '#2d8f78', sheathColor: '#7a211d' },
  guard: { segments: true, handle: 'straight', blade: 'straight', handleColor: '#2456b0', stoneColor: '#d23a2a', sheathColor: '#8a4422' },
  worn: { knife: 'sheathed' },
} satisfies Record<string, Partial<YengisarKnifeParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  brass: { zh: '铜头骨柄', en: 'Brass and bone' },
  silver: { zh: '银饰角柄', en: 'Silver and horn' },
  colored: { zh: '彩片弯柄', en: 'Colored segments' },
  guard: { zh: '蓝红直柄', en: 'Blue and red' },
  worn: { zh: '入鞘佩带', en: 'Sheathed' },
};

/** A bar with flat faces and chamfered corners, from sections listed bottom to top: x, y, half-width, half-depth. */
type Slab = readonly [x: number, y: number, rx: number, rz: number];
function slab(sections: readonly Slab[]): BufferGeometry {
  const loops = sections.map(([x, y, rx, rz]) => ([[1, -.45], [.62, -1], [-.62, -1], [-1, -.45], [-1, .45], [-.62, 1], [.62, 1], [1, .45]] as const)
    .map(([u, v]): Vector3Tuple => [x + u * rx, y, v * rz]));
  // Seen from above, the corners run anticlockwise.
  const walls = loops.slice(1).flatMap((hi, r) => hi.map((_, i) => { const k = (i + 1) % 8, lo = loops[r]!; return [lo[i]!, hi[i]!, hi[k]!, lo[k]!].reverse(); }));
  const lo = loops[0]!, hi = loops[loops.length - 1]!, fan = [1, 2, 3, 4, 5, 6];
  return combine([quadMesh(walls), triMesh(fan.flatMap(i => [[lo[0]!, lo[i + 1]!, lo[i]!], [hi[0]!, hi[i]!, hi[i + 1]!]]))]);
}

/** Blade edges as [distance from the bolster, x], in units of blade length and width. The back is on -X. */
const BLADES = {
  crescent: { width: .028, back: [[0, -.5], [.55, -.5], [.8, -.54], [.92, -.64], [1, -.8]], edge: [[0, .5], [.45, .52], [.72, .54], [.84, .4], [.93, .02], [1, -.8]] },
  fishBelly: { width: .03, back: [[0, -.5], [.6, -.5], [.85, -.46], [1, -.38]], edge: [[0, .4], [.3, .5], [.6, .52], [.8, .36], [.92, .04], [1, -.38]] },
  straight: { width: .022, back: [[0, -.5], [.74, -.5], [.88, -.36], [1, -.08]], edge: [[0, .5], [.6, .5], [.82, .42], [.93, .2], [1, -.08]] },
} as const;

export function createAsset(input: Partial<YengisarKnifeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('steel', '#bfc4c8').zone('handle', p.handleColor).zone('metal', p.metalColor)
    .zone('stone', p.stoneColor).zone('accent', p.accentColor).zone('sheath', p.sheathColor).zone('thong', '#dccaa6').zone('eyelet', '#2b2725');
  // Modeled for a 12 cm blade and scaled at the end. The knife hangs point down with the bolster at y = 0.
  const L = .12, kind = BLADES[p.blade], W = kind.width;
  const knife: [string, BufferGeometry, string, number][] = [];
  const line = (q: readonly (readonly [number, number])[]) => q.map(([d, x]): Point2 => [x * W, -d * L]);
  const back = line(kind.back), edge = line(kind.edge);
  knife.push(['blade', extrudeFront([[edge[0]![0], .002], [back[0]![0], .002], ...back, ...edge.slice(1, -1).reverse(), edge[0]!], .0028), 'steel', 1]);
  if (p.blade === 'straight') knife.push(['blade_groove', combine([1, -1].map(k => surfaceRibbon((u, v) => [k * u, v, k * .0014], [[k * -W * .28, -.008], [k * -W * .28, -.075]], .0022, .0002))), 'steel', .7]);

  const guard = p.handle === 'straight', seg = p.segments, HL = .062, R = .0076;
  const x0 = guard ? 0 : -W / 2 + R, bend = guard ? 0 : p.handle === 'curved' ? .012 : .004;
  // The middle is thickest where the plates meet.
  const at = (y: number, k = 0): Slab => { const t = (y - .016) / HL; return [x0 + bend * t * t, y, R - .0012 + .0014 * Math.sin(Math.max(0, Math.min(1, t)) * Math.PI) + k, .006 + k]; };
  if (guard) {
    knife.push(['bolster', slab([[0, -.0002, .0175, .0042], [0, .003, .0178, .0046], [0, .0055, .0125, .0054], [0, .01, .0078, .006], at(.0225)]), 'metal', 1]);
  } else {
    // A stepped collar: as wide as the blade in front, narrowed to the back where the grip begins.
    const e = edge[0]![0] + .0018, r = -W / 2 - .0008;
    knife.push(['bolster', extrudeFront([[r, -.0002], [e, -.0002], [e, .0055], [e - .004, .0065], [x0 + R + .001, .013], [x0 + R - .0008, .0225], [r + .001, .0225]], .0112, { bevel: .0012 }), 'metal', 1]);
  }
  const top = .016 + HL, cut = [.0222, .0262, .0445, .0485, .0668, .0708] as const;
  const bar = (y0: number, y1: number, k = 0) => slab([at(y0, k), at((y0 + y1) / 2, k), at(y1, k)]);
  const borders = (seg ? [[cut[2], cut[3]]] : [[cut[0], cut[1]], [cut[4], cut[5]]]) as [number, number][];
  if (seg) knife.push(['plates', bar(.022, .0465), 'handle', 1], ['second_plates', bar(.0465, .071), 'stone', 1]);
  else knife.push(['plates', bar(.022, .071), 'handle', 1]);
  if (p.inlay) {
    knife.push(['borders', combine(borders.map(([y0, y1]) => bar(y0, y1, .0004))), 'accent', 1]);
    knife.push(['triangles', combine(borders.flatMap(([y0, y1]) => [-1, 0, 1].flatMap(n => [1, -1].map(k => {
      const [x, , , rz] = at((y0 + y1) / 2, .0004), c = x + n * .003;
      return extrudeFront([[c - .0014, y0 + .0005], [c + .0014, y0 + .0005], [c, y1 - .0005]], .0008).translate(0, 0, k * rz);
    })))), seg ? 'metal' : 'stone', 1]);
    const dots = seg ? [[0, .034], [0, .058]] : [[-.0018, .032], [.0018, .0395], [-.0018, .047], [.0018, .0545], [-.0018, .062]];
    knife.push(['dots', combine(dots.flatMap(([x, y]) => [1, -1].map(k => surfaceDisc((u, v) => [k * u, v, k * at(v)[3]], k * (at(y!)[0] + x!), y!, .0013, .0003, 7)))), seg ? 'metal' : 'stone', 1]);
  }
  const [ex] = at(top);
  if (p.handle === 'birdHead') {
    // The back of the grip runs on into a round crown, and the beak hooks down over the fingers.
    knife.push(['pommel', combine([bar(.0705, top + .001), extrudeFront(([
      [-.0074, 0], [.0074, 0], [.0086, .0042], [.0118, .0062], [.0152, .0044], [.0178, -.0008], [.0212, .0022], [.0224, .0085], [.0202, .0152], [.0146, .0208], [.0068, .0234], [-.001, .0212], [-.0062, .015], [-.0078, .007],
    ] as Point2[]).map(([x, y]): Point2 => [ex + x, top + y]), .0136, { bevel: .002 })]), 'metal', 1]);
    if (p.inlay) {
      const rim = (from: number) => combine([1, -1].flatMap(k => [0, 1, 2, 3, 4, 5, 6].filter(i => i % 2 === from).map(i => {
        const a = Math.PI * (.98 - i * .165);
        return surfaceDisc((u, v) => [k * u, v, k * .0068], k * (ex + .0074 + .0108 * Math.cos(a)), top + .0088 + .0106 * Math.sin(a), .0011, .0003, 6);
      })));
      knife.push(['crown_dots', rim(0), 'stone', 1], ['crown_dots_alternate', rim(1), 'accent', 1]);
    }
  } else {
    // A flared butt. On the curved handle it leans forward with the grip.
    const lean = guard ? 0 : .0035;
    knife.push(['pommel', slab([at(.0705), at(top), [ex + lean * .5, top + .005, .0082, .0064], [ex + lean, top + .011, .0112, .0068], [ex + lean * 1.3, top + .015, .0104, .0062], [ex + lean * 1.4, top + .0175, .006, .004]]), 'metal', 1]);
  }

  // The sheath is hollow and wide enough for the swept point to slide out: every depth clears all that passes it.
  const D = L + .01, wall = .0016, depths = [0, .35, .6, .72, .84, .93, 1.02];
  const find = (q: readonly (readonly [number, number])[], d: number) => {
    const i = Math.max(1, q.findIndex(([v]) => v >= d)), [u, v] = [q[i - 1]!, q[i]!];
    return lerp(u[1], v[1], (d - u[0]) / (v[0] - u[0])) * W;
  };
  const span = (d: number): [number, number] => {
    const rest = [d, ...kind.back.map(q => q[0]), ...kind.edge.map(q => q[0])].filter(v => v >= d);
    return [Math.min(...rest.map(v => find(kind.back, v))), Math.max(...rest.map(v => find(kind.edge, v)))];
  };
  const form = (d: number) => { const [l, r] = span(Math.min(1, d)); return { c: (l + r) / 2, h: Math.max(.0022, (r - l) / 2) + .0046, z: lerp(.0074, .0056, d) }; };
  const sec = (d: number, k = 0): LoftSection => { const q = form(d); return { at: [0, -d * L, 0], rx: q.h + k, ry: q.z + k }; };
  // Sections stay level and are slid sideways afterwards, so the curve does not tilt them.
  const slide = (g: BufferGeometry) => {
    const q = g.getAttribute('position');
    for (let i = 0; i < q.count; i++) q.setX(i, q.getX(i) + form(Math.max(0, -q.getY(i) / L)).c);
    return g;
  };
  const last = form(1);
  const sheath: [string, BufferGeometry, string, number][] = [
    ['sheath', slide(pipe(depths.map(d => sec(d)).reverse(), wall, { sides: 12 })), 'sheath', 1],
    ['sheath_tip', slide(loft([{ at: [0, -D, 0], rx: last.h * .45, ry: .003 }, { at: [0, -D + .003, 0], rx: last.h * .82, ry: .0048 }, { at: [0, -L * 1.02 + .0004, 0], rx: last.h, ry: last.z }], { sides: 12 })), 'sheath', .9],
    ['sheath_welt', slide(pipe([sec(.055, .0007), sec(0, .0007)], .0014, { sides: 12 })), 'sheath', .82],
  ];
  // Stamped leather: a border that keeps to the edges and flowers down the middle.
  const face = (k: number): SurfacePoint => (u, v) => { const q = form(-v / L); return [q.c + k * u * q.h, v, k * q.z * Math.sqrt(1 - Math.min(.98, u * u))]; };
  sheath.push(['sheath_pattern', combine([1, -1].flatMap(k => [
    ...[-.66, .66].map(u => surfaceRibbon(face(k), [.1, .3, .5, .7, .84, .93].map(d => [u, -d * L] as [number, number]), .0011, .0003)),
    // Flowers and leaves take turns down the middle.
    ...[.325, .6, .68, .76, .84].map((d, i) => surfaceDisc(face(k), 0, -d * L, i % 2 ? .0036 : .003, .0004, i % 2 ? 12 : 6, i % 2 ? .45 : .3)),
    surfaceRibbon(face(k), [-.66, 0, .66].map(u => [u, -.085 * L] as [number, number]), .0011, .0003),
  ])), 'sheath', .55]);
  // Black eyelets near the mouth, three together and one below.
  const holes = [[.38, .135], [.02, .185], [.42, .235], [-.02, .25]].map(([u, d]) => [u!, -d! * L] as const);
  sheath.push(['sheath_eyelets', combine(holes.map(([u, v]) => surfaceDisc(face(1), u, v, .0025, .0006, 8))), 'eyelet', 1]);
  sheath.push(['eyelet_holes', combine(holes.map(([u, v]) => surfaceDisc(face(1), u, v, .0013, .0009, 6))), 'sheath', .4]);
  // A pale thong is wound round the middle and runs up to the strap.
  sheath.push(['thong', combine([
    ...[0, 1, 2].map(i => slide(pipe([sec(.525 - i * .04, .0011), sec(.489 - i * .04, .0011)], .0014, { sides: 12 }))),
    (() => { const q = (d: number, x: number, z: number): LoftSection => ({ at: [form(Math.max(0, d)).c + x, -d * L, z], rx: .0014, ry: .0006 }), e = form(.4).h;
      return loft([q(.43, -e * .72, -form(.43).z * .78), q(.25, -e * .98, -.0075), q(.04, -e * .72, -.0098), q(-.12, -.0045, -.0119)], { rect: true, side: [1, 0, 0] }); })(),
  ]), 'thong', 1]);
  // A leather loop behind the mouth takes the belt.
  const c = form(0).c;
  const strap = (z0: number, z1: number, y0: number, y1: number): Point2[] => [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];
  sheath.push(['belt_loop', extrudeShape(shapeFrom(strap(-.0125, -.0066, -.03, .044), [strap(-.0111, -.0082, -.0285, .0425)]), .015).rotateY(-Math.PI / 2).translate(c, 0, 0), 'thong', .94]);

  const place = (parts: [string, BufferGeometry, string, number][], o: Vector3Tuple) => {
    for (const [name, g, zone, shade] of parts) b.add(name, g.translate(...o), zone, { shade });
  };
  place(sheath, [0, D, 0]);
  place(knife, p.knife === 'beside' ? [.058, L, 0] : [0, D + (p.knife === 'halfDrawn' ? L * .5 : 0), 0]);
  b.scale(p.bladeLength / 12);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
