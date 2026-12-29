/**
 * Bronze drums of Guangxi and its neighbours (铜鼓): a tall drum with four cast
 * frogs, and the later low drum. Both are hollow and open underneath.
 * Sources: ./culture.md
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, lathe, loft, quadMesh, resolveParams, triMesh,
  type AssetMeta, type Localized, type Point2, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'zhuang-bronze-drum', version: '0.4.0', category: 'instruments', ethnicGroups: ['zhuang', 'dong', 'miao', 'shui'],
  name: { zh: '壮族铜鼓', en: 'Zhuang bronze drum' },
  summary: {
    zh: '整面鼓用青铜铸成，底下敞着，敲的是正中那轮太阳。壮族先民在鼓沿铸上四只青蛙，相传与求雨有关。后来又有一种矮身铜鼓，壮、苗、水等民族过年过节至今还敲。',
    en: 'The whole drum is cast in bronze and open underneath. Players strike the sun at its centre. Ancestors of the Zhuang cast four frogs around the rim, which are linked to prayers for rain. A later, lower kind is still played at festivals by Zhuang, Miao, Shui and other peoples.',
  },
  tags: ['广西', '贵州', '青铜', '太阳纹', '蛙', '节庆', 'Guangxi', 'Guizhou', 'bronze', 'percussion', 'sun', 'frog'],
  dimensions: [0.784, 0.598, 0.784], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', options: ['frog', 'low'], default: 'frog', affects: 'geometry',
    label: { zh: '形制', en: 'Form' },
    optionLabels: { frog: { zh: '四蛙高鼓', en: 'Tall, with frogs' }, low: { zh: '矮身鼓', en: 'Low' } },
    describe: { zh: '鼓沿铸四只青蛙的高鼓，或腰间有一道棱的矮鼓。', en: 'A tall drum with four cast frogs, or a low one with a ridge round its waist.' },
  },
  riders: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '骑马人', en: 'Riders' },
    describe: { zh: '四蛙高鼓的蛙与蛙之间，隔着鼓心铸着两个骑马人。', en: 'Two horsemen cast between the frogs on opposite sides of the tall drum.' },
  },
  diameter: {
    type: 'range', default: .77, min: .42, max: .9, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '鼓面直径', en: 'Face diameter' },
    describe: { zh: '鼓面的宽度，鼓高按比例变化。', en: 'Width of the face. The height follows in proportion.' },
  },
  rays: {
    type: 'range', default: 12, min: 8, max: 16, step: 1, affects: 'geometry',
    label: { zh: '太阳芒数', en: 'Sun rays' },
    describe: { zh: '鼓心太阳纹的尖芒，十二芒最常见。', en: 'Points of the sun at the centre. Twelve is the most common.' },
  },
  bronzeColor: { type: 'color', default: '#56655c', label: { zh: '铜色', en: 'Bronze' }, describe: { zh: '带绿锈的青铜。', en: 'Bronze with a green patina.' } },
  faceColor: { type: 'color', default: '#8b9076', label: { zh: '花纹', en: 'Pattern' }, describe: { zh: '鼓面和鼓身上凸起的纹带。', en: 'Raised bands on the face and body.' } },
  ornamentColor: { type: 'color', default: '#6f7d6c', label: { zh: '蛙与鼓耳', en: 'Frogs and handles' }, describe: { zh: '青蛙、骑马人和鼓耳。', en: 'The frogs, the riders and the handles.' } },
});

export type ZhuangBronzeDrumParams = ParamValues<typeof params>;
export const presets = {
  frog: {},
  low: { form: 'low', diameter: .55, bronzeColor: '#4a4238', faceColor: '#80745c', ornamentColor: '#5c5243' },
  newCast: { bronzeColor: '#a2743a', faceColor: '#d3a75a', ornamentColor: '#b98744' },
} satisfies Record<string, Partial<ZhuangBronzeDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  frog: { zh: '四蛙铜鼓', en: 'Four frogs' }, low: { zh: '矮身铜鼓', en: 'Low drum' }, newCast: { zh: '新铸铜色', en: 'Newly cast' },
};

const N = 20;
/** Radius over the face radius, and height over the drum's height, foot to rim. */
const FORMS: Record<'frog' | 'low', { height: number; body: Point2[]; bands: number[]; inside?: number[]; ear: [number, number, number, number] }> = {
  frog: {
    height: .695,
    body: [[.945, 0], [.925, .05], [.868, .19], [.845, .23], [.81, .3], [.775, .46], [.785, .6], [.93, .67], [1.012, .76], [1.016, .88], [.985, .965], [1, .985], [1, 1]],
    bands: [1, 4, 8], inside: [6, 5, 4, 0], ear: [.7, .55, .955, .783],
  },
  low: {
    height: .509,
    body: [[.975, 0], [.965, .06], [.9, .26], [.872, .43], [.888, .45], [.888, .48], [.868, .5], [.9, .62], [1.01, .72], [1.045, .82], [1.01, .93], [.965, .965], [1, .985], [1, 1]],
    bands: [1, 6, 8], ear: [.74, .53, 1.015, .875],
  },
};

const leg = (pts: Vector3Tuple[], r: number, sides = 4) => loft(pts.map((at, i) => ({ at, rx: r - i * .0008, ry: r - i * .0008 })), { sides, side: [1, 0, 0], capStart: false, capEnd: false });

/** A frog 11 cm long on straight legs, head raised to a pointed snout, facing +X, feet on y = 0. */
function frog(): BufferGeometry {
  return combine([
    loft([[-.048, .03, .012, .01], [-.034, .034, .026, .018], [-.006, .036, .021, .014], [.026, .046, .023, .014], [.062, .041, .005, .003]]
      .map(([x, y, rx, ry]) => ({ at: [x!, y!, 0] as Vector3Tuple, rx: rx!, ry: ry! })), { sides: 6, side: [0, 0, 1] }),
    ...[-1, 1].flatMap(k => [
      leg([[.016, .036, k * .014], [.02, -.001, k * .02]], .0095),
      leg([[-.034, .038, k * .017], [-.028, .018, k * .027], [-.034, -.001, k * .024]], .013),
      box([.01, .01, .01], [.032, .058, k * .014]),
    ]),
  ]);
}

/** A short horse with its tail curled up and a rider leaning on its neck, facing +X, hoofs on y = 0. */
function rider(): BufferGeometry {
  const limb = (pts: [number, number, number, number][], sides: number, cap = false) =>
    loft(pts.map(([x, y, z, r]) => ({ at: [x, y, z] as Vector3Tuple, rx: r, ry: r })), { sides, side: [0, 0, 1], capStart: cap, capEnd: cap });
  return combine([
    limb([[-.027, .025, 0, .0085], [0, .023, 0, .008], [.017, .026, 0, .009], [.027, .042, 0, .0065], [.033, .046, 0, .006], [.045, .034, 0, .0035]], 4, true),
    ...[-.022, .016].flatMap(x => [-1, 1].map(k => leg([[x, .024, k * .005], [x + .001, -.001, k * .007]], .0055, 3))),
    limb([[-.029, .026, 0, .0035], [-.036, .037, 0, .0032], [-.043, .025, 0, .002]], 3),
    limb([[-.003, .024, 0, .007], [-.004, .043, 0, .0075], [-.003, .047, 0, .0035], [-.002, .056, 0, .0065]], 4, true),
    ...[-1, 1].map(k => limb([[-.003, .042, k * .006, .003], [.025, .039, k * .003, .0025]], 3)),
  ]);
}

export function createAsset(input: Partial<ZhuangBronzeDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('bronze', p.bronzeColor).zone('face', p.faceColor).zone('ornament', p.ornamentColor);
  const form = FORMS[p.form], R = p.diameter / 2, H = p.diameter * form.height, s = R / .385;
  const body = form.body.map(([r, y]): Point2 => [r * R, y * H]);
  // One closed shell with an even wall: up the outside, over the face, down the inside.
  const WALL = .008 * s;
  const kept = form.inside ? form.inside.map(i => body[i]!) : [...body].reverse().filter(([, y], i) => y < H * .96 && (i % 2 === 0 || y === 0));
  const inside = kept.map(([r, y]): Point2 => [r - WALL, y]);
  b.add('body', lathe([...body, [0, H], [0, H - WALL], [body.at(-1)![0] - WALL * 2, H - WALL], ...inside, body[0]!], N), 'bronze');

  // Flat relief on the face, a hair above the metal.
  const lift = .0012 * s, y = H + lift, TAU = Math.PI * 2;
  const pt = (r: number, a: number, h = y): Vector3Tuple => [Math.sin(a) * r * R, h, Math.cos(a) * r * R];
  const flat: Vector3Tuple[][] = [];
  const annulus = (r0: number, r1: number) => { for (let i = 0; i < N; i++) flat.push([pt(r0, i / N * TAU), pt(r1, i / N * TAU), pt(r1, (i + 1) / N * TAU), pt(r0, (i + 1) / N * TAU)]); };
  annulus(.3, .32); annulus(.62, .645); annulus(.93, .955);
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * TAU, w = .05;
    flat.push([pt(.4, a), pt(.55, a + w), pt(.55, a + w * 2.4), pt(.4, a + w * 2)]);
  }
  b.add('face_bands', quadMesh(flat), 'face');
  const sun: Vector3Tuple[][] = [], step = TAU / p.rays;
  for (let i = 0; i < p.rays; i++) {
    const a = i * step;
    sun.push([[0, H + lift * 2.5, 0], pt(.085, a - step / 2), pt(.085, a + step / 2)], [pt(.085, a - step / 2), pt(.25, a), pt(.085, a + step / 2)]);
  }
  b.add('sun', triMesh(sun), 'face', { shade: 1.12 });

  // Bands and hanging leaves lie on the flat facets of the body.
  const on = (i: number, k: number, u: number, v: number): Vector3Tuple => {
    const [r0, y0] = body[k]!, [r1, y1] = body[k + 1]!, d = Math.hypot(r1 - r0, y1 - y0);
    const r = r0 + (r1 - r0) * v, a0 = i / N * TAU, a1 = (i + 1) / N * TAU, m = (a0 + a1) / 2;
    const n = (y1 - y0) / d * lift, up = -(r1 - r0) / d * lift;
    return [r * (Math.sin(a0) * (1 - u) + Math.sin(a1) * u) + Math.sin(m) * n, y0 + (y1 - y0) * v + up, r * (Math.cos(a0) * (1 - u) + Math.cos(a1) * u) + Math.cos(m) * n];
  };
  const strips: Vector3Tuple[][] = [], leaves: Vector3Tuple[][] = [];
  const [foot, waist, chest] = form.bands as [number, number, number];
  for (let i = 0; i < N; i++) {
    for (const [v0, v1] of [[.12, .3], [.7, .88]] as const) strips.push([on(i, chest, 0, v0), on(i, chest, 1, v0), on(i, chest, 1, v1), on(i, chest, 0, v1)]);
    strips.push([on(i, waist, .3, .12), on(i, waist, .7, .12), on(i, waist, .7, .88), on(i, waist, .3, .88)]);
    leaves.push([on(i, foot, .5, .08), on(i, foot, .85, .9), on(i, foot, .15, .9)]);
  }
  b.add('body_bands', quadMesh(strips), 'face', { shade: .86 });
  b.add('foot_leaves', triMesh(leaves), 'face', { shade: .86 });

  // Two pairs of broad strap handles sit in the hollow under the chest, hardly wider than the drum.
  const [ty, by, tr, br] = form.ear, low = p.form === 'low', sink = .012 * s, reach = (low ? 1.09 : 1.03) * R;
  b.add('handles', combine([-1, 1].flatMap(k => [-1, 1].map(j => {
    const a = k * Math.PI / 2 + j * .33, mid = (ty + by) / 2 * H;
    const at = ([r, h]: readonly [number, number]) => ({ at: [Math.sin(a) * r, h, Math.cos(a) * r] as Vector3Tuple, rx: .021 * s, ry: .003 * s });
    return loft(([[tr * R - sink, ty * H], [reach - .01 * s, ty * H - .008 * s], [reach, mid], [reach - .02 * s, by * H + .012 * s], [br * R - sink, by * H]] as const).map(at),
      { rect: true, side: [Math.cos(a), 0, -Math.sin(a)], capStart: false, capEnd: false });
  }))), 'ornament');
  if (!low) b.add('frogs', combine([0, 1, 2, 3].map(i => {
    const a = Math.PI / 4 + i * Math.PI / 2;
    return frog().scale(s, s, s).rotateY(a).translate(Math.sin(a) * R * .83, H, Math.cos(a) * R * .83);
  })), 'ornament');
  if (!low && p.riders) b.add('riders', combine([0, Math.PI].map(a =>
    rider().scale(s, s, s).rotateY(a).translate(Math.sin(a) * R * .85, H, Math.cos(a) * R * .85))), 'ornament');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
