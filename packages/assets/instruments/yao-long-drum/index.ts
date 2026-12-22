import {
  AssetBuilder, combine, defineParams, lathe, resolveParams, rod, spiral, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yao-long-drum', version: '0.1.0', category: 'instruments', ethnicGroups: ['yao'],
  name: { zh: '瑶族长鼓', en: 'Yao long drum' },
  summary: {
    zh: '两只喇叭口对口接起来，中间收成一握粗的细腰，两端蒙上羊皮，便是瑶族长鼓。广东连南、湖南江华、广西富川的舞者握着鼓腰翻转腾挪，用动作讲盘王的故事，也演造屋、耕种的情景。',
    en: 'Two flared cups meet at a waist slim enough to grip, with sheepskin across both ends. Dancers in Liannan, Jianghua and Fuchuan turn the drum in the hand as they move. Their steps honour King Pan and act out house building and farm work.',
  },
  tags: ['广东', '湖南', '广西', '连南', '江华', '富川', '盘王', '长鼓舞', '羊皮', 'Guangdong', 'Hunan', 'Guangxi', 'drum dance', 'hourglass drum'],
  dimensions: [0.82, 0.188, 0.193], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range', default: .82, min: .7, max: 1.1, step: .02, unit: 'm', affects: 'geometry',
    label: { zh: '鼓长', en: 'Length' },
    describe: { zh: '小鼓约 70 厘米，中鼓约 1 米。', en: 'Small drums are about 70 cm long, middle ones about a metre.' },
  },
  waist: {
    type: 'choice', options: ['slender', 'stout'], default: 'slender', affects: 'geometry',
    label: { zh: '鼓腰', en: 'Waist' },
    optionLabels: { slender: { zh: '细长', en: 'Slender' }, stout: { zh: '粗短', en: 'Stout' } },
    describe: { zh: '金秀黄泥鼓的公鼓腰细长，母鼓腰粗短。', en: 'In the clay-tuned drums of Jinxiu, father drums are slender and mother drums are stout.' },
  },
  bells: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '小铃', en: 'Bells' },
    describe: { zh: '系在鼓腰两侧的小铜铃。', en: 'Little brass bells tied beside the waist.' },
  },
  bodyColor: { type: 'color', default: '#a92e27', label: { zh: '鼓身', en: 'Body' }, describe: { zh: '鼓身的底漆。', en: 'Ground paint on the wooden body.' } },
  paintColor: { type: 'color', default: '#e4ae3d', label: { zh: '云纹', en: 'Cloud scrolls' }, describe: { zh: '卷云和环带的颜色。', en: 'Painted scrolls and rings.' } },
  skinColor: { type: 'color', default: '#e8d9b8', label: { zh: '鼓皮', en: 'Skin' }, describe: { zh: '两端羊皮的颜色。', en: 'Sheepskin on both ends.' } },
});

export type LongDrumParams = ParamValues<typeof params>;
export const presets = {
  red: {}, clay: { waist: 'stout', bodyColor: '#7b4b2c', paintColor: '#c99c5c', bells: false }, black: { bodyColor: '#2c2522', paintColor: '#cf4934' },
} satisfies Record<string, Partial<LongDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  red: { zh: '红漆彩绘', en: 'Red paint' }, clay: { zh: '粗腰木色', en: 'Stout, plain wood' }, black: { zh: '黑漆彩绘', en: 'Black paint' },
};

const SIDES = 14;

export function createAsset(input: Partial<LongDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('paint', p.paintColor).zone('skin', p.skinColor)
    .zone('rope', '#cbb27e').zone('bell', '#c8963b');
  const h = p.length / 2, R = .09, slim = p.waist === 'slender', w = slim ? .021 : .038, g = slim ? .13 : .06;
  // One trumpet, from the grip to the head. Mirrored about the middle.
  const flare: Point2[] = [[w, 0], [w, g * h], [w * 1.2, (g + .06) * h], [R * .48, .42 * h], [R * .74, .64 * h], [R * .93, .85 * h], [R, h - .004]];
  const lay = <T extends { rotateZ(a: number): T; translate(x: number, y: number, z: number): T }>(geo: T) => geo.rotateZ(-Math.PI / 2).translate(0, R + .006, 0);
  const both = (half: Point2[]): Point2[] => half.map(([r, y]): Point2 => [r, -y]).reverse();
  const radius = (y: number) => {
    const t = Math.abs(y);
    const i = Math.max(1, flare.findIndex(([, fy]) => fy >= t));
    const [r0, y0] = flare[i - 1]!, [r1, y1] = flare[i]!;
    return r0 + (r1 - r0) * (t - y0) / (y1 - y0);
  };
  b.add('body', lay(lathe([...both(flare), ...flare.slice(1)], SIDES)), 'body');
  for (const [name, k] of [['left', -1], ['right', 1]] as const) {
    const cap: Point2[] = [[R, h - .02], [R + .003, h - .02], [R + .003, h - .002], [R - .004, h], [0, h]];
    b.add(name + '_head', lay(lathe(k > 0 ? cap : both(cap), SIDES)), 'skin');
    const hoop: Point2[] = [[R + .002, h - .026], [R + .006, h - .022], [R + .006, h - .014], [R + .002, h - .01]];
    b.add(name + '_hoop', lay(lathe(k > 0 ? hoop : both(hoop), SIDES)), 'rope', { shade: .8 });
    const ringY = .4 * h, ringR = radius(ringY);
    const collar: Point2[] = [[ringR - .001, ringY - .007], [ringR + .006, ringY - .004], [ringR + .006, ringY + .004], [ringR + .002, ringY + .008]];
    b.add(name + '_cord_ring', lay(lathe(k > 0 ? collar : both(collar), SIDES)), 'rope');
    // Tension cords zigzag from the hoop down to the ring above the waist.
    const N = 7, tie = (i: number, r: number, y: number): [number, number, number] => [r * Math.sin(i / N * Math.PI), k * y, r * Math.cos(i / N * Math.PI)];
    b.add(name + '_cords', lay(combine(Array.from({ length: 2 * N }, (_, i) =>
      i % 2 ? rod(tie(i, ringR + .005, ringY), tie(i + 1, R + .005, h - .018), .0016, 3) : rod(tie(i, R + .005, h - .018), tie(i + 1, ringR + .005, ringY), .0016, 3)))), 'rope');
    // Reverse both surface axes on the left so the paint lifts outwards on both halves.
    const skin: SurfacePoint = (u, v) => [k * radius(v * h) * Math.sin(u), k * v * h, radius(v * h) * Math.cos(u)];
    const clouds = Array.from({ length: 5 }, (_, i) => {
      const u = (i + .5) / 5 * Math.PI * 2;
      const curl = spiral(0, 0, 1, .28, k * -2.6, k * 1.2, 7).map(([x, y]): [number, number] => [u + x * .34, .68 + y * .11]);
      return surfaceRibbon(skin, curl, .007, .0016);
    });
    b.add(name + '_clouds', lay(combine(clouds)), 'paint');
    const band = (y: number, t: number): Point2[] => [[radius(y - t) - .0005, y - t], [radius(y) + .003, y], [radius(y + t) - .0005, y + t]];
    b.add(name + '_painted_rings', lay(combine([(g + .015) * h, (g + .11) * h].map((y) => lathe(k > 0 ? band(y, .008) : both(band(y, .008)), SIDES)))), 'paint');
    if (p.bells) b.add(name + '_bells', lay(combine([0, 1, 2, 3].flatMap((i) => {
      const y = (g + .17) * h, r = radius(y) + .013, u = i / 4 * Math.PI * 2 + .4;
      const point = (d: number): [number, number, number] => [d * Math.sin(u), k * y, d * Math.cos(u)];
      return [rod(point(radius(y) - .002), point(r - .005), .002, 4),
        lathe([[0, -.011], [.008, -.008], [.01, 0], [.006, .008], [0, .01]], 5).translate(...point(r))];
    }))), 'bell');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
