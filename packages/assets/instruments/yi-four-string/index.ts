/**
 * Yi dragon-head four-string lute (彝族龙头四弦): a flat round box on a short neck.
 * Overall size follows a Honghe piece in the Yunnan Nationalities Museum; the layout
 * follows photographs of makers' instruments in Eshan and Xinping. Sources: ./culture.md
 *
 * Meters, Y up, strings face +Z. The front of the soundboard is z = 0.
 */
import { IcosahedronGeometry, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeShape, loft, plate, resolveParams, rod, shapeFrom, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yi-four-string', version: '0.4.0', category: 'instruments', ethnicGroups: ['yi'],
  name: { zh: '彝族龙头四弦', en: 'Yi dragon-head four-string lute' },
  summary: {
    zh: '云南彝族跳舞时弹的琴，也叫月琴：又圆又扁的琴箱，短短的琴颈，顶上一只张着嘴的龙头。新平一带有句话，「听见四弦响，心慌脚板痒」，琴声一起，男女老少就聚拢来跳四弦舞。',
    en: 'The lute that sets Yi people in Yunnan dancing, also called a moon lute: a flat round box, a short neck and an open-mouthed dragon on top. In Xinping they say that the sound of the four strings makes your heart race and your soles itch, and old and young gather to dance.',
  },
  tags: ['云南', '红河', '玉溪', '弹拨', '月琴', '龙头', '四弦舞', 'Yunnan', 'Honghe', 'Yuxi', 'plucked', 'moon lute', 'dragon', 'dance'],
  dimensions: [0.36, 0.809, 0.124], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', default: 'round', options: ['round', 'octagonal'], affects: 'geometry',
    optionLabels: { round: { zh: '圆形', en: 'Round' }, octagonal: { zh: '八角形', en: 'Octagonal' } },
    label: { zh: '琴箱', en: 'Body' },
    describe: { zh: '扁圆形最常见，也有扁八角形。', en: 'A flat round box is the most common. Some are octagonal.' },
  },
  head: {
    type: 'choice', default: 'dragon', options: ['dragon', 'plain'], affects: 'geometry',
    optionLabels: { dragon: { zh: '龙头', en: 'Dragon' }, plain: { zh: '小平头', en: 'Plain' } },
    label: { zh: '琴头', en: 'Head' },
    describe: { zh: '峨山的制琴人把四弦分成龙头四弦和小平头四弦，龙头的在民间更常见。', en: 'Makers in Eshan tell dragon-head lutes from small plain-headed ones. The dragon is the more common.' },
  },
  board: {
    type: 'choice', default: 'flowers', options: ['flowers', 'carved'], affects: 'geometry',
    optionLabels: { flowers: { zh: '花孔素面', en: 'Flower holes' }, carved: { zh: '雕花彩绘', en: 'Carved and painted' } },
    label: { zh: '面板', en: 'Board' },
    describe: { zh: '新平制琴人在面板上开四组花瓣孔。红河有一种满面镂空雕花，中间嵌一面圆镜。', en: 'Makers in Xinping cut four flower-shaped groups of holes. Some lutes from Honghe have openwork carving all over the board, with a round mirror in the middle.' },
  },
  woodColor: { type: 'color', default: '#a5672f', label: { zh: '琴身', en: 'Body wood' }, describe: { zh: '红椿木或香椿木。', en: 'Red or Chinese toon wood.' } },
  faceColor: { type: 'color', default: '#7d4a2b', label: { zh: '面板底色', en: 'Soundboard' }, describe: { zh: '面板可以露木纹，也可以漆成红色。', en: 'The board may show its grain or be painted red.' } },
  accentColor: { type: 'color', default: '#2f8a66', label: { zh: '彩绘', en: 'Paint' }, describe: { zh: '面板边上的彩绘圈。', en: 'The painted ring round the board.' } },
  dragonColor: { type: 'color', default: '#d2a03a', label: { zh: '龙头', en: 'Dragon head' }, describe: { zh: '木雕龙头，常漆成金黄色。', en: 'The carved dragon, often painted golden yellow.' } },
});

export type YiFourStringParams = ParamValues<typeof params>;
export const presets = {
  dragon: {},
  red: { woodColor: '#a32b2e', faceColor: '#b5343a', accentColor: '#e3b93f' },
  honghe: { board: 'carved', woodColor: '#9e2a2c', faceColor: '#2f6650', accentColor: '#b8322f' },
  octagon: { body: 'octagonal', faceColor: '#c99a58', accentColor: '#a63a2c' },
  plain: { head: 'plain', faceColor: '#d3b27a', accentColor: '#8a5a34' },
} satisfies Record<string, Partial<YiFourStringParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  dragon: { zh: '龙头四弦', en: 'Dragon head' }, red: { zh: '红漆金龙', en: 'Red with gold dragon' },
  honghe: { zh: '红河雕花', en: 'Honghe, carved' },
  octagon: { zh: '八角琴箱', en: 'Octagonal' }, plain: { zh: '小平头', en: 'Plain head' },
};

const R = .18, NUT = .527, BR = .03, F = .004; // body radius, nut, bridge, front of the neck

export function createAsset(input: Partial<YiFourStringParams> = {}) {
  const p = resolveParams(params, input), dragon = p.head === 'dragon', carved = p.board === 'carved';
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('face', p.faceColor).zone('accent', p.accentColor)
    .zone('dragon', p.dragonColor).zone('bone', '#eadfc6').zone('dark', '#3a2118').zone('mirror', '#cfe0e4').zone('pompon', '#d5304a');
  const outline = (r: number): Point2[] => {
    const n = p.body === 'octagonal' ? 8 : 20, k = n === 8 ? r / Math.cos(Math.PI / 8) : r, off = n === 8 ? Math.PI / 8 : 0;
    return Array.from({ length: n }, (_, i) => { const a = off + i / n * Math.PI * 2; return [Math.cos(a) * k, R + Math.sin(a) * k]; });
  };

  // A hollow box: a bent rim, a back and a board pierced by four flowers of leaf-shaped holes.
  b.add('body', extrudeShape(shapeFrom(outline(R), [outline(R - .008)]), .052).translate(0, 0, -.03), 'wood');
  b.add('back_board', plate(outline(R), -.06, .004), 'wood', { shade: .85 });
  b.add('box_inside', plate(outline(R - .0085), -.0562, .0008), 'dark', { shade: .7 });
  // A point on the board, by angle in degrees and distance from its center.
  const polar = (deg: number, d: number): Point2 => [Math.cos(deg * Math.PI / 180) * d, R + Math.sin(deg * Math.PI / 180) * d];
  const petals = carved ? Array.from({ length: 8 }, (_, i): Point2[] => {
    const a = 22.5 + i * 45;
    return [polar(a - 9, .05), polar(a - 11, .104), polar(a + 11, .104), polar(a + 9, .05)];
  }) : [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([u, v]) => [0, 1, 2, 3].map((k): Point2[] => {
    const a = k * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), x = u! * .086, y = R + v! * .086;
    return ([[.008, 0], [.022, -.0065], [.036, 0], [.022, .0065]] as Point2[]).map(([d, e]) => [x + d * c - e * s, y + d * s + e * c]);
  }));
  b.add('soundboard', extrudeShape(shapeFrom(outline(R), petals), .004).translate(0, 0, -.002), 'face');
  b.add('painted_ring', extrudeShape(shapeFrom(outline(R - .004), [outline(carved ? .118 : R - .0115)]), .0012).translate(0, 0, .0003), 'accent');

  if (carved) {
    // Gilded leaves on the ribs between the openings, flowers and small mirrors round the rim.
    const flat = (q: Point2[], z = .0014) => q.slice(1, -1).map((v, i) => [q[0]!, v, q[i + 2]!].map(([x, y]): Vector3Tuple => [x, y, z]));
    const disc = ([x, y]: Point2, d: number, n: number, z?: number) => flat(Array.from({ length: n }, (_, i): Point2 => [x + d * Math.cos(i / n * Math.PI * 2 + .4), y + d * Math.sin(i / n * Math.PI * 2 + .4)]), z);
    const rim = (n: number, shift: number) => Array.from({ length: n }, (_, i) => shift + i * 360 / n).filter(a => Math.abs(((a % 360) + 360) % 360 - 270) > 18 && Math.abs(((a % 360) + 360) % 360 - 90) > 10);
    const ribs = Array.from({ length: 8 }, (_, i) => i * 45).filter(a => a !== 90);
    b.add('gilding', triMesh([
      ...disc([0, R], .042, 12), ...ribs.flatMap(a => flat([polar(a, .05), polar(a - 7, .08), polar(a, .113), polar(a + 7, .08)])),
      ...rim(16, 0).flatMap(a => disc(polar(a, .143), .0095, 5)),
    ]), 'dragon');
    b.add('mirrors', triMesh([...disc([0, R], .029, 10, .002), ...rim(16, 11.25).flatMap(a => flat([polar(a - 1.8, .149), polar(a + 1.8, .149), polar(a + 2, .137), polar(a - 2, .137)]))]), 'mirror');
  }

  if (carved) {
    // Woollen balls hang in a bunch beside the neck, two larger ones under the jaw, and yarn tails from the lower rim.
    const ball = (x: number, y: number, z: number, d: number) => new IcosahedronGeometry(d, 0).translate(x, y, z);
    b.add('wool_balls_pink', combine([ball(-.028, .478, -.004, .013), ball(.027, .655, .014, .017)]), 'pompon');
    b.add('wool_balls_yellow', combine([ball(-.033, .457, .001, .0125), ball(-.027, .652, .016, .018)]), 'dragon');
    b.add('wool_ball_green', ball(-.027, .437, -.003, .0125), 'face', { shade: 1.4 });
    const [kx, ky] = polar(320, .178);
    const tail = (dx: number, dz: number) => rod([kx, ky, -.028], [kx + dx, .006, -.028 + dz], .0035, 3, .006);
    b.add('yarn_tails_pink', combine([tail(.034, .008), tail(.012, -.006)]), 'pompon');
    b.add('yarn_tail_yellow', tail(.023, .014), 'dragon');
  }

  b.add('neck', loft([{ at: [0, .35, -.011], rx: .0175, ry: .015 }, { at: [0, .53, -.009], rx: .0155, ry: .013 }], { rect: true }), 'wood', { shade: 1.05 });
  b.add('fingerboard', plate([[-.018, .3], [.018, .3], [.0175, .372], [-.0175, .372]], -.0004, F + .0004), 'wood', { shade: 1.05 });

  // Tall bar frets run from the neck down on to the board.
  const scale = NUT - BR;
  b.add('frets', combine([2, 3, 5, 7, 8, 10, 12, 14, 15].map(s => {
    const y = BR + scale * 2 ** (-s / 12), z = y < .303 ? -.0003 : F - .0003;
    return box([.033, .0042, .0112 - z], [0, y, (z + .0112) / 2]);
  })), 'bone');
  b.add('nut', box([.028, .0055, .0119], [0, NUT, F - .0003 + .00595]), 'bone');

  // An open pegbox with two flared pegs on each side.
  b.add('pegbox', extrudeShape(shapeFrom([[-.02, .52], [.02, .52], [.0205, .646], [-.0205, .646]], [[[-.0128, .534], [.0128, .534], [.0128, .63], [-.0128, .63]]]), .036).translate(0, 0, F - .018), 'wood');
  const PZ = -.016, pegs = [[-1, .553], [-1, .598], [1, .575], [1, .616]] as const;
  b.add('tuning_pegs', combine(pegs.flatMap(([k, y]) => [
    rod([-k * .022, y, PZ], [k * .044, y, PZ], .0036, 6, .0046),
    rod([k * .043, y, PZ], [k * .074, y, PZ], .0042, 6, .0105),
    rod([k * .0735, y, PZ], [k * .079, y, PZ], .0105, 6, .004),
  ])), 'dark', { shade: 1.4 });

  if (dragon) {
    // Carved in profile, looking forward: open jaws, brow and swept-back horns.
    const slab = (q: Point2[], width: number): BufferGeometry => extrudeShape(shapeFrom(q), width).rotateY(-Math.PI / 2);
    b.add('dragon_head', combine([
      slab([[-.032, .644], [F, .644], [.005, .668], [.02, .68], [.05, .688], [.055, .7], [.034, .702], [.013, .714], [.034, .723], [.06, .729], [.064, .742], [.052, .753], [.034, .742], [.008, .74], [-.004, .752], [-.024, .746], [-.036, .722], [-.037, .69]], .032),
      slab([[-.034, .66], [-.034, .735], [-.046, .728], [-.041, .712], [-.05, .7], [-.043, .686], [-.047, .672]], .012),
    ]), 'dragon');
    b.add('dragon_horns', combine([-1, 1].flatMap(k => [
      loft([[.0105, .742, -.016, .0062], [.019, .772, -.03, .0048], [.027, .8085, -.034, .0016]].map(([x, y, z, r]) => ({ at: [k * x!, y!, z!] as Vector3Tuple, rx: r!, ry: r! })), { sides: 5 }),
      loft([[.013, .724, -.018, .006], [.03, .722, -.032, .0045], [.04, .714, -.044, .001]].map(([x, y, z, r]) => ({ at: [k * x!, y!, z!] as Vector3Tuple, rx: r!, ry: r! * .6 })), { sides: 5 }),
    ])), 'dragon', { shade: 1.12 });
    b.add('dragon_eyes', combine([-1, 1].map(k => rod([k * .015, .735, -.002], [k * .0195, .735, -.002], .0058, 7, .0045))), 'bone');
    b.add('dragon_pupils', combine([-1, 1].map(k => rod([k * .019, .735, -.001], [k * .0208, .735, -.001], .0024, 6))), 'dark', { shade: .6 });
    b.add('dragon_tongue', loft([[.01, .7125, .008], [.036, .711, .008], [.052, .716, .004]].map(([z, y, w]) => ({ at: [0, y!, z!] as Vector3Tuple, rx: w!, ry: .0016 })), { rect: true }), 'accent', { shade: .9 });
    if (carved) {
      // Painted locks stand up behind the head, and two pompons nod on wires at the nose.
      const lock = (y: number, k: number) => slab([[-.032, y - .013], [-.032, y + .011], [-.064, y + .03]], .009).translate(k * .006, 0, 0);
      b.add('mane_green', combine([lock(.672, 1), lock(.704, 1), lock(.735, 1)]), 'face');
      b.add('mane_red', combine([lock(.688, -1), lock(.72, -1)]), 'accent');
      const wires = [[-1, .782, .104], [1, .757, .112]] as const;
      b.add('pompon_wires', combine(wires.map(([k, y, z]) => rod([k * .008, .745, .054], [k * .02, y, z], .0009, 3))), 'dark');
      b.add('pompons', combine(wires.map(([k, y, z]) => new IcosahedronGeometry(.013, 0).translate(k * .02, y, z))), 'pompon');
    }
  } else {
    b.add('plain_head', loft([[.644, -.014, .0205, .018], [.668, -.016, .023, .013], [.69, -.024, .019, .008]].map(([y, z, w, d]) => ({ at: [0, y!, z!] as Vector3Tuple, rx: w!, ry: d! })), { rect: true }), 'wood', { shade: 1.08 });
  }

  // The strings are tied to a low block at the edge of the board and run in two pairs.
  const r = .0006, TOPZ = .0145;
  b.add('bridge', loft([{ at: [0, BR, -.0004], rx: .034, ry: .0105 }, { at: [0, BR, .007], rx: .03, ry: .0085 }, { at: [0, BR, TOPZ], rx: .026, ry: .003 }], { rect: true }), 'dark', { shade: 1.6 });
  ([[-.0195, -.0105], [-.0135, -.0065], [.0135, .0065], [.0195, .0105]] as const).forEach(([x, n], i) => {
    const peg = pegs[i]!, path: Vector3Tuple[] = [[x, BR, TOPZ + r * .5], [n, NUT, F + .0116 + r * .5], [n, peg[1], PZ + .0042]];
    b.add(`string_${i + 1}`, loft(path.map(at => ({ at, rx: r, ry: r })), { sides: 4 }), 'bone', { shade: 1.05 });
  });

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p, courseLayout: { courses: 2, stringsPerCourse: 2, totalStrings: 4 } });
}

export default createAsset;
