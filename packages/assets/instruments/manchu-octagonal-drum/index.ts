import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, extrudeShape, lathe, loft, resolveParams, rod, shapeFrom, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'manchu-octagonal-drum', version: '0.2.0', category: 'instruments', ethnicGroups: ['manchu'],
  name: { zh: '满族八角鼓', en: 'Manchu octagonal drum' },
  summary: {
    zh: '八块硬木拼成八角鼓框，单面蒙蟒皮。七边开着海棠花形的孔，孔里横穿一根细铜丝，串着成对的铜钹，剩下一边垂两束长穗。清代旗人用它伴唱岔曲和单弦。弹、摇、碰、搓、拍，一只巴掌大的鼓能变出好几种声响。',
    en: 'Eight pieces of hardwood form the frame, with python skin on one side. Seven sides are pierced with flower-shaped openings, each holding a pair of brass cymbals on a wire, and two long tassels fall from the eighth. Qing bannermen used it to accompany ballads. Players flick, shake, tap, rub and slap it for different sounds.',
  },
  tags: ['北京', '东北', '呼和浩特', '岔曲', '单弦', '蟒皮', '铜钹', '八旗', 'Beijing', 'drum', 'frame drum', 'percussion', 'Qing dynasty'],
  dimensions: [0.2, 0.379, 0.085], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: 0.17, min: 0.165, max: 0.19, step: 0.005, unit: 'm', affects: 'geometry',
    label: { zh: '鼓面对角', en: 'Head width' },
    describe: { zh: '资料记 16.5 至 19 厘米。', en: 'Sources give 16.5 to 19 cm.' },
  },
  jingles: {
    type: 'choice', options: ['two', 'three'], default: 'two', affects: 'geometry',
    label: { zh: '每窗铜钹', en: 'Cymbals per slot' },
    optionLabels: { two: { zh: '两枚', en: 'Two' }, three: { zh: '三枚', en: 'Three' } },
    describe: { zh: '每边两枚或三枚，做法不一。', en: 'Two or three to a side.' },
  },
  tassels: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '双穗', en: 'Tassels' }, describe: { zh: '寓意谷生双穗。', en: 'Two tassels, for twin ears of grain.' } },
  frameColor: { type: 'color', default: '#5a2a1e', label: { zh: '鼓框', en: 'Frame' }, describe: { zh: '紫檀、红木、花梨等硬木。', en: 'Rosewood and other hardwoods.' } },
  skinColor: { type: 'color', default: '#c9a566', label: { zh: '鼓皮', en: 'Skin' }, describe: { zh: '带大块斑纹的蟒皮。', en: 'Python skin with its large blotches.' } },
  tasselColor: { type: 'color', default: '#e2b13a', label: { zh: '穗色', en: 'Tassel colour' }, describe: { zh: '常见鹅黄或大红。', en: 'Usually golden yellow or red.' } },
});

export type ManchuOctagonalDrumParams = ParamValues<typeof params>;
export const presets = {
  yellow: {},
  red: { tasselColor: '#c22f2b', frameColor: '#3b221b', jingles: 'three' },
  plain: { tassels: false, frameColor: '#8a5230' },
} satisfies Record<string, Partial<ManchuOctagonalDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  yellow: { zh: '黄穗', en: 'Yellow tassels' },
  red: { zh: '红穗', en: 'Red tassels' },
  plain: { zh: '素鼓', en: 'Plain' },
};

export function createAsset(input: Partial<ManchuOctagonalDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('frame', p.frameColor).zone('skin', p.skinColor).zone('tassel', p.tasselColor)
    .zone('brass', '#b98f3e').zone('bone', '#ece3cd').zone('edge', '#b87a42').zone('stand', '#6f4a30');
  const D = .05, wall = .011, corner = 1 / Math.cos(Math.PI / 8);
  const a = p.diameter / 2 / corner, inner = 2 * (a - wall) * Math.tan(Math.PI / 8), cy = a + .212;
  const back = -D / 2, seam = D / 2 - .0135;
  // Side 0 points down and carries the tassels.
  const turn = (g: BufferGeometry, i: number) => g.rotateZ(i * Math.PI / 4).translate(0, cy, 0);
  // Eight-sided rings around the drum's own axis, given as [apothem, depth].
  const octagon = (profile: Point2[]) => lathe(profile.map(([q, z]): Point2 => [q * corner, z]), 8)
    .rotateY(Math.PI / 8).rotateX(Math.PI / 2).translate(0, cy, 0);

  // Boards stand edge to edge, with a mitred post filling each corner. The
  // begonia openings are lobed, with small cusps above and below.
  const top = D / 2 - .005, bottom = back + .003, mid = -.0055;
  const hw = inner * .435, hh = .0128;
  const hole: Point2[] = ([[1, 0], [.84, .76], [.46, .64], [0, 1], [-.46, .64], [-.84, .76], [-1, 0], [-.84, -.76], [-.46, -.64], [0, -1], [.46, -.64], [.84, -.76]] as Point2[])
    .map(([x, y]): Point2 => [x * hw, mid + y * hh]);
  const face: Point2[] = [[-inner / 2, bottom], [inner / 2, bottom], [inner / 2, top], [-inner / 2, top]];
  const frame: BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) {
    frame.push(turn(extrudeShape(shapeFrom(face, i ? [hole] : []), wall).rotateX(Math.PI / 2).translate(0, -a + wall / 2, 0), i));
    const x = inner / 2, o = a * Math.tan(Math.PI / 8);
    const c = Math.SQRT1_2, end: Point2 = [c * (a - x), -c * (a + x)];
    frame.push(turn(extrudeFront([[x, -a], [o, -a], end, [x, -a + wall]], top - bottom).translate(0, 0, (top + bottom) / 2), i));
  }
  b.add('frame', combine(frame), 'frame');
  // The open back is edged in pale wood, with a dark piece let into each side.
  b.add('back_edge', octagon([[a - wall, back], [a + .003, back], [a + .003, back + .004], [a - wall, back + .004], [a - wall, back]]), 'edge');
  b.add('edge_inlays', combine(Array.from({ length: 8 }, (_, i) => turn(box([.014, wall + .0036, .0046], [0, -a + wall / 2 - .0015, back + .002]), i))), 'frame', { shade: .85 });

  // Cymbals lie parallel to the skin, threaded on a wire across the frame,
  // so half of each disc stands out of its opening.
  const wires: BufferGeometry[] = [], discs: BufferGeometry[] = [];
  const cr = inner * .29, at = -a + wall / 2;
  for (let i = 1; i < 8; i++) {
    wires.push(turn(rod([0, at, mid - hh - .002], [0, at, mid + hh + .002], .0007, 4), i));
    const disc = (z: number, flip: boolean) => {
      const loop = (q: number, h: number) => Array.from({ length: 7 }, (_, k): Vector3Tuple => [q * Math.cos(k * Math.PI / 3.5), q * Math.sin(k * Math.PI / 3.5), h]);
      const rim = loop(cr, 0), boss = loop(cr * .38, .0022);
      const g = triMesh(rim.flatMap((v, k) => {
        const w = rim[(k + 1) % 7]!, x = boss[k]!, y = boss[(k + 1) % 7]!;
        return [[v, w, y], [v, y, x], [x, y, [0, 0, .0026]], [w, v, [0, 0, .0008]]] as Vector3Tuple[][];
      }));
      if (flip) g.rotateX(Math.PI);
      return turn(g.translate(0, at, z), i);
    };
    discs.push(disc(mid + .0008, false), disc(mid - .0008, true));
    if (p.jingles === 'three') discs.push(disc(mid + .006, false));
  }
  b.add('jingle_wires', combine(wires), 'brass', { shade: .7 });
  b.add('jingles', combine(discs), 'brass');

  // The skin is drawn over the edge and down the sides to a line of bone.
  b.add('bone_line', octagon([[a - .001, seam - .0014], [a + .0016, seam - .0014], [a + .0016, seam], [a - .001, seam], [a - .001, seam - .0014]]), 'bone');
  b.add('skin', octagon([[a - .0004, seam - .0004], [a + .0012, seam - .0004], [a + .0008, top], [a - .0045, D / 2],
    [0, D / 2], [0, D / 2 - .0012], [a - .007, D / 2 - .0012], [a - .0012, top - .0004], [a - .0004, seam - .0004]]), 'skin');
  // Python blotches: dark-edged patches divided by pale lines.
  const patches: Point2[][] = [
    [[.05, -.5], [.48, -.55], [.7, -.2], [.44, .14], [.08, .1]], [[-.45, -.5], [-.07, -.5], [-.05, .1], [-.4, .12]],
    [[-.34, .3], [0, .22], [.38, .28], [.44, .84], [-.3, .84]], [[.58, .16], [.84, -.06], [.9, .34], [.64, .64], [.5, .4]],
    [[-.86, -.1], [-.55, -.08], [-.46, .32], [-.6, .68], [-.9, .34]], [[-.62, -.64], [-.08, -.64], [-.08, -.9], [-.38, -.9]],
    [[.06, -.64], [.6, -.7], [.38, -.9], [.06, -.9]], [[-.9, -.34], [-.58, -.24], [-.58, -.5], [-.72, -.56]],
    [[.8, -.24], [.9, -.2], [.9, -.36], [.72, -.56], [.62, -.52]],
  ];
  const patch = (shrink: number, z: number) => triMesh(patches.flatMap(q => {
    const area = q.reduce((sum, [x, y], i) => { const [u, v] = q[(i + 1) % q.length]!; return sum + x * v - u * y; }, 0);
    const pts = area > 0 ? q : [...q].reverse();
    const m = pts.reduce(([x, y], [u, v]) => [x + u / pts.length, y + v / pts.length], [0, 0]);
    const at3 = pts.map(([x, y]): Vector3Tuple => [(m[0]! + (x - m[0]!) * shrink) * a, cy + (m[1]! + (y - m[1]!) * shrink) * a, z]);
    return at3.slice(1, -1).map((v, i) => [at3[0]!, v, at3[i + 2]!]);
  }));
  b.add('skin_blotches', patch(1, D / 2 + .0004), 'skin', { shade: .36 });
  b.add('skin_blotch_centres', patch(.72, D / 2 + .0008), 'skin', { shade: .66 });

  if (p.tassels) {
    const y = cy - a;
    // The pin runs through the board: a grip inside, the tassels outside.
    b.add('tassel_ring', combine([rod([0, y + wall + .022, 0], [0, y - .014, 0], .002, 6), box([.026, .0035, .004], [0, y - .014, 0])]), 'brass');
    b.add('tassel_knots', combine([-1, 1].map(k => lathe([[0, 0], [.005, .003], [.0055, .01], [.0018, .016], [0, .016]], 7).translate(k * .0105, y - .03, 0))), 'tassel', { shade: .8 });
    b.add('tassels', combine([-1, 1].map(k => loft([[0, .0045], [-.02, .006], [-.105, .0075]].map(([h, r]) => ({ at: [k * (.0105 - h! * .05), y - .028 + h!, 0] as [number, number, number], rx: r!, ry: r! })), { sides: 8 }))), 'tassel');
  }
  // The stand carries the back edge and the skin on small prongs, so the
  // cymbals between them hang free.
  const reach = a + cr + .006, px = reach * Math.SQRT1_2, sy = cy - px;
  b.add('stand', combine([box([.2, .014, .085], [0, .007, 0]), ...[-1, 1].flatMap(k => [
    box([.012, sy - .012, .012], [k * px, sy / 2, 0]),
    turn(box([.022, .008, D + .01], [0, -reach, 0]), k),
    turn(box([.018, reach - a - .003, .0036], [0, -(reach + a + .003) / 2, back + .002]), k),
    turn(box([.018, reach - a - .001, .005], [0, -(reach + a + .001) / 2, seam + .006]), k),
    turn(box([.018, reach - a + .004, .003], [0, -(reach + a - .004) / 2, D / 2 + .0022]), k),
  ])]), 'stand');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
