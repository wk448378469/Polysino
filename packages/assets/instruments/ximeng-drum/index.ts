/**
 * Ximeng bronze drum (西盟型铜鼓): a thin, slender drum whose face juts out past
 * the body like an eave. Frogs ride on one another at four points of the rim.
 * Sources: ./culture.md
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, lathe, loft, quadMesh, resolveParams, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'ximeng-drum', version: '0.1.0', category: 'instruments', ethnicGroups: ['wa', 'dai'],
  name: { zh: '西盟型铜鼓', en: 'Ximeng bronze drum' },
  summary: {
    zh: '鼓面又宽又薄，像屋檐一样伸出鼓身。鼓沿四处各有一摞青蛙，大的背着小的，朝同一个方向绕着太阳走。这种铜鼓因云南西盟的佤族村寨保存最多而得名，傣族也使用。',
    en: 'The broad, thin face juts out past the body like an eave. At four points of the rim, frogs ride one on another, the small on the large, all circling the sun the same way. The type is named after Ximeng in Yunnan, where Wa villages kept the most of them. The Dai use it too.',
  },
  tags: ['云南', '西盟', '青铜', '太阳纹', '累蹲蛙', 'Yunnan', 'Ximeng', 'bronze', 'percussion', 'sun', 'frog'],
  dimensions: [0.643, 0.481, 0.643], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  frogs: {
    type: 'range', default: 3, min: 1, max: 3, step: 1, affects: 'geometry',
    label: { zh: '每摞蛙数', en: 'Frogs in a stack' },
    describe: { zh: '鼓沿每处叠几只青蛙，常见两三只。', en: 'Frogs at each point of the rim. Two or three is usual.' },
  },
  diameter: {
    type: 'range', default: .643, min: .5, max: .7, step: .001, unit: 'm', affects: 'geometry',
    label: { zh: '鼓面直径', en: 'Face diameter' },
    describe: { zh: '鼓面的宽度，鼓高按比例变化。', en: 'Width of the face. The height follows in proportion.' },
  },
  rays: {
    type: 'choice', options: ['eight', 'twelve'], default: 'twelve', affects: 'geometry',
    label: { zh: '太阳芒数', en: 'Sun rays' },
    optionLabels: { eight: { zh: '八芒', en: 'Eight' }, twelve: { zh: '十二芒', en: 'Twelve' } },
    describe: { zh: '鼓心太阳纹的尖芒，多为八芒或十二芒。', en: 'Points of the sun at the center, usually eight or twelve.' },
  },
  elephants: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '小象', en: 'Elephants' },
    describe: { zh: '有的鼓身一侧铸着一列小象。', en: 'Some drums have a file of small elephants cast on one side.' },
  },
  bronzeColor: { type: 'color', default: '#5d5047', label: { zh: '铜色', en: 'Bronze' }, describe: { zh: '发暗的青铜。', en: 'Darkened bronze.' } },
  faceColor: { type: 'color', default: '#8f8075', label: { zh: '花纹', en: 'Pattern' }, describe: { zh: '鼓面和鼓身的弦纹与太阳纹。', en: 'Rings on the face and body, and the sun.' } },
  ornamentColor: { type: 'color', default: '#75665a', label: { zh: '蛙、象与鼓耳', en: 'Animals and handles' }, describe: { zh: '青蛙、小象和鼓耳。', en: 'Frogs, elephants and handles.' } },
});

export type XimengDrumParams = ParamValues<typeof params>;
export const presets = {
  palace: {},
  pairs: { frogs: 2, rays: 'eight', bronzeColor: '#3f3b34', faceColor: '#6c6353', ornamentColor: '#514a40' },
  elephants: { elephants: true, bronzeColor: '#6b5636', faceColor: '#a88d5c', ornamentColor: '#8a6f45' },
} satisfies Record<string, Partial<XimengDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  palace: { zh: '三蛙相叠', en: 'Frogs in threes' }, pairs: { zh: '双蛙旧铜', en: 'Frogs in pairs, dark' }, elephants: { zh: '带小象', en: 'With elephants' },
};

const N = 20, TAU = Math.PI * 2;
/** Radius over the face radius, and height over the height of the face, foot to rim. */
const BODY: Point2[] = [[.815, 0], [.79, .05], [.728, .2], [.7, .4], [.742, .655], [.772, .67], [.838, .82], [.872, .972], [1, .986], [1, 1]];

/** A flat frog 6 cm long facing +X, feet on y = 0, back at y = .018. */
const frog = (): BufferGeometry => combine([
  loft([[-.028, .012, .006, .003], [-.002, .0135, .0125, .0045], [.02, .0135, .011, .0045], [.031, .0125, .005, .002]]
    .map(([x, y, rx, ry]) => ({ at: [x!, y!, 0] as Vector3Tuple, rx: rx!, ry: ry! })), { rect: true, side: [0, 0, 1] }),
  box([.007, .013, .03], [.017, .0055, 0]), box([.01, .013, .034], [-.017, .0055, 0]),
]);

/** A small elephant 4 cm long walking towards +X, feet on y = 0. */
const elephant = (): BufferGeometry => combine([
  loft([[-.016, .017, .007], [.008, .018, .008]].map(([x, y, r]) => ({ at: [x!, y!, 0] as Vector3Tuple, rx: r!, ry: r! })), { rect: true, side: [0, 0, 1] }),
  loft([[.006, .021, .006], [.019, .018, .004], [.024, .004, .002]].map(([x, y, r]) => ({ at: [x!, y!, 0] as Vector3Tuple, rx: r!, ry: r! })), { rect: true, side: [0, 0, 1] }),
  box([.006, .014, .014], [-.011, .005, 0]), box([.006, .014, .014], [.004, .005, 0]),
]);

export function createAsset(input: Partial<XimengDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('bronze', p.bronzeColor).zone('face', p.faceColor).zone('ornament', p.ornamentColor);
  const R = p.diameter / 2, s = p.diameter / .643, H = .437 * s, WALL = .005 * s;
  const body = BODY.map(([r, y]): Point2 => [r * R, y * H]);
  // The lining is simpler than the outside and stays within it at every height.
  const inside: Point2[] = [[.85 * R, H - WALL * 1.4], [.675 * R, .6 * H], [.675 * R, .22 * H], [.815 * R - WALL, 0]];
  b.add('body', lathe([...body, [0, H], [0, H - WALL * 1.4], ...inside, body[0]!], N), 'bronze');

  const lift = .001 * s;
  const pt = (r: number, a: number, h = H + lift): Vector3Tuple => [Math.sin(a) * r * R, h, Math.cos(a) * r * R];
  const flat: Vector3Tuple[][] = [];
  for (const [r0, r1] of [[.27, .29], [.47, .5], [.7, .73], [.95, .975]] as const)
    for (let i = 0; i < N; i++) flat.push([pt(r0, i / N * TAU), pt(r1, i / N * TAU), pt(r1, (i + 1) / N * TAU), pt(r0, (i + 1) / N * TAU)]);
  b.add('face_rings', quadMesh(flat), 'face');
  const n = p.rays === 'eight' ? 8 : 12, step = TAU / n;
  b.add('sun', triMesh(Array.from({ length: n }, (_, i) => [[pt(0, 0, H + lift * 2), pt(.05, (i - .5) * step), pt(.05, (i + .5) * step)], [pt(.05, (i - .5) * step), pt(.23, i * step), pt(.05, (i + .5) * step)]]).flat()), 'face', { shade: 1.12 });

  // Bands on the flat facets of the chest, waist and foot.
  const on = (i: number, k: number, u: number, v: number): Vector3Tuple => {
    const [r0, y0] = body[k]!, [r1, y1] = body[k + 1]!, d = Math.hypot(r1 - r0, y1 - y0), r = r0 + (r1 - r0) * v;
    const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, m = (a0 + a1) / 2, o = (y1 - y0) / d * lift;
    return [r * (Math.sin(a0) * (1 - u) + Math.sin(a1) * u) + Math.sin(m) * o, y0 + (y1 - y0) * v - (r1 - r0) / d * lift, r * (Math.cos(a0) * (1 - u) + Math.cos(a1) * u) + Math.cos(m) * o];
  };
  const bands: Vector3Tuple[][] = [];
  for (const [k, v0, v1] of [[6, .3, .55], [3, .2, .42], [1, .3, .5]] as const)
    for (let i = 0; i < N; i++) bands.push([on(i, k, 0, v0), on(i, k, 1, v0), on(i, k, 1, v1), on(i, k, 0, v1)]);
  b.add('body_bands', quadMesh(bands), 'face', { shade: .88 });

  // Two pairs of flat handles. Each forks towards the chest and leaves a triangular hole.
  b.add('handles', combine([-1, 1].flatMap(k => [-1, 1].flatMap(j => {
    const a = k * Math.PI / 2 + j * .3, side: Vector3Tuple = [Math.cos(a), 0, -Math.sin(a)];
    const at = (r: number, y: number, t: number, w: number) => ({ at: [Math.sin(a) * r + side[0] * t, y, Math.cos(a) * r + side[2] * t] as Vector3Tuple, rx: w * s, ry: .0022 * s });
    const knee = [.89 * R + .006 * s, .7 * H] as const;
    return [
      ...[-1, 1].map(q => loft([at(.835 * R, .86 * H, q * .022 * s, .0045), at(.9 * R + .003 * s, .83 * H, q * .017 * s, .0045), at(...knee, q * .003 * s, .0045)], { rect: true, side })),
      loft([at(knee[0], knee[1] + .004 * s, 0, .008), at(.73 * R - .004 * s, .585 * H, 0, .008)], { rect: true, side }),
    ];
  }))), 'ornament');

  // The stacks circle the face counterclockwise, each rider smaller than its mount.
  const pile: BufferGeometry[] = [];
  for (let i = 0, y = 0, k = 1; i < p.frogs; i++, k *= .86) { pile.push(frog().scale(k, k, k).translate(0, y, 0)); y += .0165 * k; }
  b.add('frogs', combine([0, 1, 2, 3].map(i => {
    const a = i * Math.PI / 2 + Math.PI / 4;
    return combine(pile.map(g => g.clone())).scale(s, s, s).rotateY(a).translate(Math.sin(a) * R * .87, H, Math.cos(a) * R * .87);
  })), 'ornament');

  if (p.elephants) b.add('elephants', combine([.5, .36, .22].map(v => {
    const k = BODY.findIndex(([, y]) => y > v) - 1, [r0, y0] = BODY[k]!, [r1, y1] = BODY[k + 1]!;
    const r = (r0 + (r1 - r0) * (v - y0) / (y1 - y0)) * R, tilt = Math.atan2((r1 - r0) * R, (y1 - y0) * H);
    // Nose down the wall, feet on it, just below the handles on the +X side.
    return elephant().scale(s * 1.3, s * 1.3, s * 1.3).rotateZ(-Math.PI / 2 - tilt).translate(r - .001 * s, v * H, 0);
  })), 'ornament');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
