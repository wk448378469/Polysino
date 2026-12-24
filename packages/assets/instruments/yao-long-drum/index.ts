import {
  AssetBuilder, box, combine, defineParams, lathe, resolveParams, rod, spiral, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yao-long-drum', version: '0.2.0', category: 'instruments', ethnicGroups: ['yao'],
  name: { zh: '瑶族长鼓', en: 'Yao long drum' },
  summary: {
    zh: '瑶族长鼓两头张开，中间收细，两端蒙皮。广东连南的排瑶把约一米长的鼓斜挎在肩上，右手拍，左手用竹片打。过山瑶的小长鼓短而轻，舞者握着鼓腰翻转腾挪，演出造屋、耕种的情景。',
    en: 'A Yao long drum narrows to a waist and carries a skin at each end. In Liannan it is about a metre long and hangs from the shoulder. The right hand slaps one head while the left strikes the other with a bamboo strip. The small drum of the mountain Yao is held by the waist and turned through the dance.',
  },
  tags: ['广东', '湖南', '广西', '连南', '江华', '富川', '盘王', '长鼓舞', '羊皮', 'Guangdong', 'Hunan', 'Guangxi', 'drum dance', 'hourglass drum'],
  dimensions: [0.9, 0.181, 0.198], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', options: ['corded', 'small'], default: 'corded', affects: 'geometry',
    label: { zh: '鼓式', en: 'Form' },
    optionLabels: { corded: { zh: '排瑶长鼓', en: 'Liannan long drum' }, small: { zh: '小长鼓', en: 'Small long drum' } },
    describe: { zh: '排瑶长鼓用绳索拉紧鼓皮，挎在肩上打。小长鼓用鼓钉钉皮，握在手里舞。', en: 'Cords tighten the skins of the Liannan drum, which hangs from the shoulder. The small drum has pegged skins and is held in the hand.' },
  },
  length: {
    type: 'range', default: .9, min: .7, max: 1.2, step: .05, unit: 'm', affects: 'geometry',
    label: { zh: '鼓长', en: 'Length' },
    describe: { zh: '小长鼓 70 至 90 厘米，排瑶长鼓多在 80 至 120 厘米。', en: 'Small drums are 70 to 90 cm long. Liannan drums are mostly 80 to 120 cm.' },
  },
  trim: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '饰物', en: 'Trimmings' },
    describe: { zh: '排瑶长鼓两头系白布带，小长鼓腰边挂小铜铃。', en: 'White sashes on the Liannan drum, or little brass bells beside the waist of the small one.' },
  },
  bodyColor: { type: 'color', default: '#a92e27', label: { zh: '鼓身', en: 'Body' }, describe: { zh: '鼓身的底漆。', en: 'Ground paint on the wooden body.' } },
  paintColor: { type: 'color', default: '#e4ae3d', label: { zh: '彩绘', en: 'Painting' }, describe: { zh: '波纹、卷云和环带的颜色。', en: 'Painted waves, scrolls and rings.' } },
  skinColor: { type: 'color', default: '#e0cda6', label: { zh: '鼓皮', en: 'Skin' }, describe: { zh: '两端鼓皮的颜色。', en: 'The skin on both ends.' } },
});

export type LongDrumParams = ParamValues<typeof params>;
export const presets = {
  liannan: {}, small: { form: 'small', length: .8 }, black: { form: 'small', length: .8, bodyColor: '#2c2522', paintColor: '#cf4934' },
} satisfies Record<string, Partial<LongDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  liannan: { zh: '排瑶长鼓', en: 'Liannan drum' }, small: { zh: '小长鼓', en: 'Small drum' }, black: { zh: '黑漆小长鼓', en: 'Small, black paint' },
};

const SIDES = 14, TAU = Math.PI * 2;

export function createAsset(input: Partial<LongDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('paint', p.paintColor).zone('skin', p.skinColor);
  const h = p.length / 2, corded = p.form === 'corded';
  // One half of the shell, from the middle to the mouth. Mirrored about the middle.
  const flare: Point2[] = corded
    ? [[.035, 0], [.035, .42 * h], [.041, .58 * h], [.052, .76 * h], [.06, .9 * h], [.062, h - .006]]
    : [[.0225, 0], [.0225, .13 * h], [.026, .19 * h], [.0275, .42 * h], [.034, .64 * h], [.042, .85 * h], [.045, h - .004]];
  // The widest ring rests on the ground: the skin hoop, or the lapped skin.
  const R = corded ? .09 : .048;
  // Built upright, then laid down so that +y becomes +x and +x points to the ground.
  const lay = <T extends { rotateZ(a: number): T; translate(x: number, y: number, z: number): T }>(geo: T) => geo.rotateZ(-Math.PI / 2).translate(0, R, 0);
  const both = (half: Point2[]): Point2[] => half.map(([r, y]): Point2 => [r, -y]).reverse();
  const at = (u: number, r: number, y: number): [number, number, number] => [r * Math.sin(u), y, r * Math.cos(u)];
  const radius = (y: number) => {
    const t = Math.abs(y), i = Math.max(1, flare.findIndex(([, fy]) => fy >= t));
    const [r0, y0] = flare[i - 1]!, [r1, y1] = flare[i]!;
    return r0 + (r1 - r0) * (t - y0) / (y1 - y0);
  };
  b.add('body', lay(lathe([...both(flare), ...flare.slice(1)], SIDES)), 'body');

  for (const [name, k] of [['left', -1], ['right', 1]] as const) {
    const turn = (half: Point2[]) => lathe(k > 0 ? half : both(half), SIDES);
    // Reverse both surface axes on the left so the paint lifts outwards on both halves.
    const skin: SurfacePoint = (u, v) => at(k * u, radius(v * h), k * v * h);
    const band = (v: number, t: number): Point2[] => [[radius(v * h - t) - .0005, v * h - t], [radius(v * h) + .002, v * h], [radius(v * h + t) - .0005, v * h + t]];
    if (corded) {
      // The skin is lapped over a hoop much wider than the mouth of the shell.
      b.add(name + '_head', lay(turn([[.05, h - .014], [R - .004, h - .014], [R - .003, h - .002], [R - .012, h], [0, h]])), 'skin');
      b.zone('hoop', '#a9794a').add(name + '_hoop', lay(turn([[R - .006, h - .016], [R, h - .013], [R, h - .006], [R - .006, h - .003]])), 'hoop');
      const wave = (v: number, a: number, n: number) => surfaceRibbon(skin,
        Array.from({ length: n * 2 + 1 }, (_, i): [number, number] => [i / n * Math.PI, v + (i % 2 ? a : -a)]), .0045, .0014);
      b.add(name + '_waves', lay(combine([wave(.79, .03, 9), wave(.3, .016, 7)])), 'paint');
      b.add(name + '_painted_rings', lay(turn(band(.9, .006))), 'paint');
      if (p.trim) {
        // A sash knotted round the neck comes out between the cords and hangs over the side.
        const v = .6 * h, r = radius(v), out = .108, u = -Math.PI / 6, z = out * Math.cos(u), top = out * Math.sin(u);
        const tails = [-1, 1].flatMap(d => {
          // Each tail swings a little away from the knot and ends in a fringe just above the ground.
          const lean = .2, w = .032, drop = (R - .002 - (d > 0 ? .02 : 0) - top - w / 2 * Math.sin(lean)) / Math.cos(lean), cut = drop - .034;
          return [box([cut, w, .003], [cut / 2, 0, 0]), ...[-1, 0, 1].map(j => box([drop - cut + .002, .0075, .002], [(drop + cut) / 2 - .001, j * .0115, 0]))]
            .map(g => g.rotateZ(d * lean).translate(top, k * v + d * .008, z + d * .0012));
        });
        b.zone('sash', '#f0ede4').add(name + '_sash', lay(combine([
          turn([[radius(v - .024) - .001, v - .024], [r + .005, v - .016], [r + .006, v + .014], [radius(v + .022) - .001, v + .022]]),
          rod(at(u, r, k * v), at(u, out, k * v), .009, 5),
          lathe([[0, -.021], [.011, -.014], [.009, 0], [.011, .014], [0, .021]], 6).translate(top, k * v, z), ...tails])), 'sash');
      }
    } else {
      // The skin laps the rim and is held by a row of pegs.
      b.add(name + '_head', lay(turn([[.0425, h - .022], [R - .001, h - .021], [R, h - .003], [R - .003, h], [0, h]])), 'skin');
      b.zone('peg', '#6d4a2c').add(name + '_pegs', lay(combine(Array.from({ length: SIDES }, (_, i) => {
        const u = (i + .5) / SIDES * TAU, y = k * (h - .013), r = R * Math.cos(Math.PI / SIDES);
        return rod(at(u, r - .003, y), at(u, r + .001, y), .0024, 4);
      }))), 'peg');
      const clouds = Array.from({ length: 4 }, (_, i) => surfaceRibbon(skin,
        spiral(0, 0, 1, .28, k * -2.6, k * 1.2, 7).map(([x, y]): [number, number] => [(i + .5) / 4 * TAU + x * .42, .7 + y * .07]), .0045, .0012));
      b.add(name + '_clouds', lay(combine(clouds)), 'paint');
      b.add(name + '_painted_rings', lay(combine([.17, .5, .88].map(v => turn(band(v, .006))))), 'paint');
      if (p.trim) b.zone('bell', '#c8963b').add(name + '_bells', lay(combine([0, 1, 2, 3].flatMap(i => {
        const y = .3 * h, r = radius(y), u = i / 4 * TAU + .4;
        return [rod(at(u, r - .002, k * y), at(u, r + .006, k * y), .0014, 4),
          lathe([[0, -.009], [.0065, -.006], [.008, 0], [.005, .006], [0, .008]], 5).translate(...at(u, r + .0105, k * y))];
      }))), 'bell');
    }
  }

  if (corded) {
    // Six pairs of cords run the whole length. Each pair leaves one knot, passes
    // through a sliding tube, then parts to the two neighbouring knots.
    const N = 6, r = R - .003, end = h - .01, near = .44 * h, cords = [], knots = [], tubes = [];
    for (let i = 0; i < N; i++) {
      const u = i / N * TAU, half = Math.PI / N;
      for (const d of [-1, 1]) {
        cords.push(rod(at(u + d * .02, r, -end), at(u + d * .04, r, near), .0022, 3), rod(at(u + d * .04, r, near), at(u + d * half * .97, r, end), .0022, 3));
      }
      tubes.push(rod(at(u, r, near - .016), at(u, r, near + .016), .0062, 6));
      for (const [v, y] of [[u, -h + .022], [u + half, h - .022]] as const) knots.push(rod(at(v, r - .001, y - .008), at(v, r - .001, y + .008), .0045, 4));
    }
    b.zone('cord', '#e9e2d2').add('cords', lay(combine(cords)), 'cord');
    b.zone('tube', '#2f8fa6').add('tuning_tubes', lay(combine(tubes)), 'tube');
    b.zone('knot', '#d9cf3f').add('cord_knots', lay(combine(knots)), 'knot');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
