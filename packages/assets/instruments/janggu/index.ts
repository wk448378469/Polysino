/**
 * Janggu (朝鲜族长鼓): an hourglass drum whose two hoop-mounted heads, wider than
 * the body, are laced together by a zigzag rope tuned with sliding leather sleeves.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The drum lies on its hoops along X: the
 * low head (mallet, left hand) at -X, the high head (whip, right hand) at +X.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  lathe,
  lerp,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'janggu',
  version: '0.2.0',
  category: 'instruments',
  ethnicGroups: ['korean'],
  name: { zh: '朝鲜族长鼓', en: 'Janggu (Korean hourglass drum)' },
  nativeName: '장고',
  summary: {
    zh: '朝鲜族歌舞和说唱离不开的细腰鼓。鼓身两端粗、中间细，两面鼓皮绷在比鼓身还宽的铁圈上，用绳来回交叉穿连，绳上的皮套推一推就能调松紧。左手用槌或手掌打低音面，右手用薄竹鞭打高音面。长鼓舞是国家级非遗。',
    en: 'The narrow-waisted drum at the heart of Korean song and dance in China. The body swells at both ends, and the two skins are stretched on iron hoops wider than the body and laced together with a zigzag rope; sliding leather sleeves along it tune the heads. The left hand plays the low head with a mallet or the palm, the right hand the high head with a thin bamboo whip. The janggu dance is on China’s national intangible heritage list.',
  },
  tags: ['instrument', 'drum', 'percussion', 'dance', 'ich'],
  dimensions: [0.494, 0.442, 0.572],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 0.48,
    min: 0.45,
    max: 0.51,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '鼓长', en: 'Length' },
    describe: { zh: '两个鼓面之间的距离；独奏用的约 48 厘米，伴奏用的约 51 厘米。', en: 'Distance between the heads: about 48 cm for solo drums, 51 cm for accompaniment.' },
  },
  headDiameter: {
    type: 'range',
    default: 0.42,
    min: 0.39,
    max: 0.45,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '鼓面直径', en: 'Head diameter' },
    describe: { zh: '铁圈的直径，39–45 厘米，比鼓身宽出一圈。', en: 'Diameter of the hoops, 39–45 cm, well beyond the body.' },
  },
  bodyDiameter: {
    type: 'range',
    default: 0.27,
    min: 0.23,
    max: 0.3,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '鼓身口径', en: 'Body diameter' },
    describe: { zh: '鼓身两端圆口的直径，23–30 厘米。', en: 'Diameter of the body at its mouths, 23–30 cm.' },
  },
  tension: {
    type: 'range',
    default: 0.74,
    min: 0.55,
    max: 0.85,
    step: 0.05,
    affects: 'geometry',
    label: { zh: '皮套位置', en: 'Sleeve position' },
    describe: { zh: '调音皮套在绳上的位置。两股绳在高音面一侧张开，皮套往那边推，就把绳收拢、把鼓皮绷紧。', en: 'Where the tuning sleeves sit. Each pair of ropes spreads toward the high head, so a sleeve pushed that way draws them together and tightens the skins.' },
  },
  sticks: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '鼓槌与鼓鞭', en: 'Mallet and whip' },
    describe: { zh: '放在鼓前的竹柄木头槌（约 33 厘米）和薄竹鞭（约 41 厘米）。', en: 'The wooden-headed mallet (about 33 cm) and thin bamboo whip (about 41 cm) laid in front.' },
  },
  bodyColor: {
    type: 'color',
    default: '#7a2a1e',
    label: { zh: '鼓身', en: 'Body' },
    describe: { zh: '漆色；常见紫红漆或木纹漆。', en: 'Lacquer, usually purplish red or a wood-grain finish.' },
  },
  skinColor: {
    type: 'color',
    default: '#e3cb9c',
    label: { zh: '鼓皮', en: 'Skins' },
    describe: { zh: '牛皮、马皮或狗皮。', en: 'Cow, horse or dog hide.' },
  },
  ropeColor: {
    type: 'color',
    default: '#f2ede0',
    label: { zh: '鼓绳', en: 'Rope' },
    describe: { zh: '连接两面的粗绳；白色或红色常见。', en: 'The lacing rope, often white or red.' },
  },
  sleeveColor: {
    type: 'color',
    default: '#2b3f6b',
    label: { zh: '皮套', en: 'Sleeves' },
    describe: { zh: '绳上活动的调音皮套。', en: 'The sliding leather tuning sleeves.' },
  },
});

export type JangguParams = ParamValues<typeof params>;

export const presets = {
  redLacquer: {},
  woodGrain: { bodyColor: '#a9713f', sleeveColor: '#3a2a20' },
  accompaniment: { length: 0.51, headDiameter: 0.45, bodyColor: '#3a2018', sleeveColor: '#2a211c' },
  redRope: { ropeColor: '#b23a34', sleeveColor: '#2f5f9c' },
} satisfies Record<string, Partial<JangguParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  redLacquer: { zh: '紫红漆', en: 'Red lacquer' },
  woodGrain: { zh: '木纹', en: 'Wood grain' },
  accompaniment: { zh: '伴奏大鼓', en: 'Accompaniment size' },
  redRope: { zh: '红绳', en: 'Red rope' },
};

export function createAsset(input: Partial<JangguParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('body', p.bodyColor)
    .zone('skin', p.skinColor)
    .zone('rope', p.ropeColor)
    .zone('sleeve', p.sleeveColor)
    .zone('metal', '#5d5a52')
    .zone('bamboo', '#c9a262');

  const hl = p.length / 2;
  const R = p.headDiameter / 2;
  const rb = p.bodyDiameter / 2;
  const N = 8;
  const seg = 16;
  const cy = R + 0.012;
  // Lathe around Y, then lay along X: profile y becomes x.
  const lay = (g: BufferGeometry) => {
    g.rotateZ(-Math.PI / 2);
    g.translate(0, cy, 0);
    return g;
  };
  const waist = 0.052;
  // Two deep bowls, full almost to the waist. The low (left) one is slightly larger.
  const side = (k: number, s: number): Point2[] =>
    ([[hl - 0.006, 1], [hl * 0.6, 1.04], [hl * 0.4, 0.97], [hl * 0.26, 0.76], [hl * 0.18, 0.48]] as const).map(([x, r]): Point2 => [rb * r * k, s * x]);
  const profile: Point2[] = [
    [0, -hl + 0.006],
    ...side(1.03, -1),
    [waist, -hl * 0.13],
    [waist * 1.35, -hl * 0.1],
    [waist * 1.35, -hl * 0.04],
    [waist * 0.95, 0],
    [waist * 1.35, hl * 0.04],
    [waist * 1.35, hl * 0.1],
    [waist, hl * 0.13],
    ...side(0.97, 1).reverse(),
    [0, hl - 0.006],
  ];
  b.add('body', lay(lathe(profile, seg)), 'body');

  for (const [name, s, k] of [['low_head', -1, 1.03], ['high_head', 1, 0.97]] as const) {
    // Skin folded over the hoop, with the part over the mouth slightly raised.
    const inner = rb * k * 0.98;
    const pts: Point2[] = [
      [R - 0.02, hl - 0.012],
      [R, hl - 0.008],
      [R, hl],
      [inner, hl + 0.004],
      [inner * 0.94, hl + 0.007],
      [0, hl + 0.007],
    ];
    const back: Point2[] = [[inner, hl - 0.004], [R - 0.02, hl - 0.012]];
    const prof = [...back, ...pts].map(([r, x]): Point2 => [r, s * x]);
    b.add(name, lay(lathe(s > 0 ? prof : prof.reverse(), seg)), 'skin', { shade: s > 0 ? 1 : 0.95 });
  }

  const at = (x: number, a: number, r: number): Vector3Tuple => [x, cy + Math.cos(a) * r, Math.sin(a) * r];
  const hooks: BufferGeometry[] = [];
  const ropes: BufferGeometry[] = [];
  const sleeves: BufferGeometry[] = [];
  const step = (Math.PI * 2) / N;
  const rr = R + 0.005;
  for (let i = 0; i < N; i++) {
    const aL = (i + 0.5) * step;
    hooks.push(rod(at(-hl - 0.004, aL, R - 0.004), at(-hl + 0.026, aL, rr), 0.005, 4));
    hooks.push(rod(at(hl + 0.004, aL + step / 2, R - 0.004), at(hl - 0.026, aL + step / 2, rr), 0.005, 4));
    // Two ropes leave each low-side hook; the sleeve squeezes them together.
    const x0 = -hl + 0.024;
    const x1 = hl - 0.024;
    const xs = lerp(x0, x1, p.tension);
    for (const s of [-1, 1]) {
      // The rope bends where it leaves the wide end of the sleeve.
      const mid = at(xs + 0.0255, aL + s * 0.055, rr * 0.985);
      ropes.push(rod(at(x0, aL, rr), mid, 0.0035, 4), rod(mid, at(x1, aL + (s * step) / 2, rr), 0.0035, 4));
    }
    const w = 0.02;
    const sec = (x: number, k: number) => ({ at: at(x, aL, rr * 0.985), rx: w * k, ry: 0.008 });
    const tangent: Vector3Tuple = [0, -Math.sin(aL), Math.cos(aL)];
    sleeves.push(loft([sec(xs - 0.026, 0.75), sec(xs + 0.026, 1.25)], { side: tangent, rect: true }));
  }
  b.add('hooks', combine(hooks), 'metal');
  b.add('lacing', combine(ropes), 'rope');
  b.add('tuning_sleeves', combine(sleeves), 'sleeve');

  if (p.sticks) {
    const z = R + 0.06;
    b.add(
      'mallet_handle',
      loft([0, 0.07, 0.14, 0.21, 0.3].map((x, i) => ({ at: [-0.19 + x, 0.0085, z + 0.02] as Vector3Tuple, rx: i % 2 ? 0.0055 : 0.0042, ry: i % 2 ? 0.0055 : 0.0042 })), { sides: 5, side: [0, 0, 1] }),
      'bamboo',
    );
    b.add('mallet_head', loft([[0.285, 0.006], [0.295, 0.0125], [0.315, 0.0125], [0.33, 0.006]].map(([x, r]) => ({ at: [-0.19 + x!, 0.0125, z + 0.02] as Vector3Tuple, rx: r!, ry: r! })), { sides: 6, side: [0, 0, 1] }), 'body');
    b.add('whip', loft([[0, 0.006], [0.1, 0.0075], [0.36, 0.007], [0.41, 0.003]].map(([x, r]) => ({ at: [-0.2 + x!, 0.0015, z + 0.075] as Vector3Tuple, rx: r!, ry: 0.0015 })), { rect: true, side: [0, 0, 1] }), 'bamboo', { shade: 1.12 });
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
