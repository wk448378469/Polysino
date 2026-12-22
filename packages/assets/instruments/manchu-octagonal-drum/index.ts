import type { BufferGeometry } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, extrudeShape, lathe, loft, quadMesh, resolveParams, rod, shapeFrom,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'manchu-octagonal-drum', version: '0.1.0', category: 'instruments', ethnicGroups: ['manchu'],
  name: { zh: '满族八角鼓', en: 'Manchu octagonal drum' },
  summary: {
    zh: '八块硬木拼成八角鼓框，单面蒙蟒皮。七边开着小窗，窗里串着成对的铜钹，剩下一边垂两束长穗。清代旗人用它伴唱岔曲和单弦。弹、摇、碰、搓、拍，一只巴掌大的鼓能变出好几种声响。',
    en: 'Eight pieces of hardwood form the frame, with python skin on one side. Pairs of small brass cymbals hang in slots on seven sides, and two long tassels fall from the eighth. Qing bannermen used it to accompany ballads. Players flick, shake, tap, rub and slap it for different sounds.',
  },
  tags: ['北京', '东北', '呼和浩特', '岔曲', '单弦', '蟒皮', '铜钹', '八旗', 'Beijing', 'drum', 'frame drum', 'percussion', 'Qing dynasty'],
  dimensions: [0.2, 0.359, 0.085], triangleBudget: 2000, license: 'CC-BY-4.0',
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
  skinColor: { type: 'color', default: '#b9a273', label: { zh: '鼓皮', en: 'Skin' }, describe: { zh: '带鳞纹的蟒皮。', en: 'Python skin with its scale pattern.' } },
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
    .zone('brass', '#c79a3c').zone('bone', '#ece3cd').zone('stand', '#6f4a30');
  const D = .048, wall = .011, a = p.diameter / 2 * Math.cos(Math.PI / 8), side = 2 * a * Math.tan(Math.PI / 8), cy = a + .2;
  // Side 0 points down and carries the tassels.
  const turn = (g: BufferGeometry, i: number) => g.rotateZ(i * Math.PI / 4).translate(0, cy, 0);
  const oct = (r: number): Point2[] => Array.from({ length: 8 }, (_, i) => { const q = (i + .5) * Math.PI / 4; return [Math.sin(q) * r / Math.cos(Math.PI / 8), cy - Math.cos(q) * r / Math.cos(Math.PI / 8)] as Point2; }).reverse();
  const slot = side * .62, sd = .017, blocks: BufferGeometry[] = [], wires: BufferGeometry[] = [], discs: BufferGeometry[] = [];
  const inner = side - 2 * wall * Math.tan(Math.PI / 8);
  // A mitred board: the outer face is wider than the inner one.
  const board = (z: number, d: number) => extrudeFront([[-side / 2, -a], [side / 2, -a], [inner / 2, -a + wall], [-inner / 2, -a + wall]], d).translate(0, 0, z);
  for (let i = 0; i < 8; i++) {
    if (!i) { blocks.push(turn(board(0, D), 0)); continue; }
    const e = (D - sd) / 2;
    blocks.push(turn(board(D / 2 - e / 2, e), i), turn(board(-D / 2 + e / 2, e), i));
    for (const k of [-1, 1]) {
      const [o, n] = [side / 2, inner / 2].map(v => v * k), s = slot / 2 * k;
      const q: Point2[] = [[s, -a], [o!, -a], [n!, -a + wall], [s, -a + wall]];
      blocks.push(turn(extrudeFront(k > 0 ? q : q.reverse(), sd), i));
    }
    wires.push(turn(rod([-slot / 2 - .002, -a + wall / 2, 0], [slot / 2 + .002, -a + wall / 2, 0], .0009, 4), i));
    const m = p.jingles === 'two' ? [-.0035, .0035] : [-.008, 0, .008];
    for (const x of m) discs.push(turn(lathe([[0, -.0008], [.0078, -.0006], [.0078, .0006], [0, .0014]], 8).rotateZ(-Math.PI / 2).translate(x, -a + wall / 2, 0), i));
  }
  b.add('frame', combine(blocks), 'frame');
  b.add('jingle_wires', combine(wires), 'brass', { shade: .7 });
  b.add('jingles', combine(discs), 'brass');
  b.add('bone_joints', combine(Array.from({ length: 8 }, (_, i) => box([.0022, .003, D + .0004], [0, -a / Math.cos(Math.PI / 8) + .0012, 0]).rotateZ((i + .5) * Math.PI / 4).translate(0, cy, 0))), 'bone');
  b.add('skin', extrudeFront(oct(a - .0006), .0024).translate(0, 0, D / 2 + .001), 'skin');
  b.add('skin_border', extrudeShape(shapeFrom(oct(a + .0008), [oct(a - .007)]), .0016).translate(0, 0, D / 2 + .0026), 'frame', { shade: 1.25 });
  // Python scales: staggered lozenges, darker along the middle.
  const scales: BufferGeometry[] = [], g = a * .235;
  for (let i = -3; i <= 3; i++) for (let j = -6; j <= 6; j++) {
    const x = (i + (j % 2 ? .5 : 0)) * g * 1.15, y = j * g * .5;
    if (Math.max(Math.abs(x), Math.abs(y), (Math.abs(x) + Math.abs(y)) * Math.SQRT1_2) > a - .02 || (i + j) % 2) continue;
    scales.push(quadMesh([[[x - g * .32, cy + y, 0], [x, cy + y - g * .4, 0], [x + g * .32, cy + y, 0], [x, cy + y + g * .4, 0]]]));
  }
  b.add('skin_scales', combine(scales).translate(0, 0, D / 2 + .0026), 'skin', { shade: .55 });
  if (p.tassels) {
    const y = cy - a;
    b.add('tassel_ring', combine([rod([0, y + .004, 0], [0, y - .014, 0], .002, 6), box([.026, .0035, .004], [0, y - .014, 0])]), 'brass');
    b.add('tassel_knots', combine([-1, 1].map(k => lathe([[0, 0], [.005, .003], [.0055, .01], [.0018, .016], [0, .016]], 7).translate(k * .0105, y - .03, 0))), 'tassel', { shade: .8 });
    b.add('tassels', combine([-1, 1].map(k => loft([[0, .0045], [-.02, .006], [-.105, .0075]].map(([h, r]) => ({ at: [k * (.0105 - h! * .05), y - .028 + h!, 0] as [number, number, number], rx: r!, ry: r! })), { sides: 8 }))), 'tassel');
  }
  // The stand holds the two sides next to the tassels, clear of the cymbals.
  const cx = a * Math.SQRT1_2, sy = cy - a * Math.SQRT1_2;
  b.add('stand', combine([box([.2, .014, .085], [0, .007, 0]), ...[-1, 1].flatMap(k => [
    box([.012, sy - .012, .012], [k * cx, sy / 2, -D / 2 + .004]), box([.03, .01, D + .012], [0, -.0045, 0]).rotateZ(k * Math.PI / 4).translate(k * cx, sy, 0),
    box([.03, .02, .005], [0, .005, D / 2 + .0055]).rotateZ(k * Math.PI / 4).translate(k * cx, sy, 0),
  ])]), 'stand');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
