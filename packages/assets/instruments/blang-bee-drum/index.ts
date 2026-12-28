/**
 * Blang bee-barrel drum (布朗族蜂桶鼓): a hollowed log shaped like a log
 * beehive, with hairy cowhide on both ends and rope lacing.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The drum stands on its lower skin.
 */
import { IcosahedronGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, clothBand, combine, defineParams, lathe, lerp, loft, resolveParams, rod,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'blang-bee-drum', version: '0.1.0', category: 'instruments', ethnicGroups: ['blang'],
  name: { zh: '布朗族蜂桶鼓', en: 'Blang bee-barrel drum' },
  summary: {
    zh: '云南双江的布朗人把一段树干掏空，两头蒙上带毛的牛皮，再用绳子来回拉紧。鼓的样子像民间养蜜蜂的木桶，所以叫蜂桶鼓。传说远古发大水时，蜜蜂冒死上天求神救人。跳舞时，鼓手用红布带把鼓挎在身侧，边敲边跳，后面跟着象脚鼓、铓和镲。',
    en: 'The Blang of Shuangjiang, Yunnan, hollow out a log, stretch cowhide with the hair still on over both ends, and lace it tight with rope. It looks like the wooden barrels villagers keep bees in, hence the name. In legend, bees braved a great flood to beg heaven to save people. Drummers sling the drum at the hip on a red sash and dance as they play, followed by elephant-foot drums, gongs and cymbals.',
  },
  tags: ['云南', '双江', '邦丙', '蜂桶鼓舞', '蜜蜂', '牛皮', 'Yunnan', 'Shuangjiang', 'drum', 'dance', 'bee', 'beehive'],
  dimensions: [0.549, 0.492, 0.271], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  finish: {
    type: 'choice', options: ['plain', 'painted'], default: 'plain', affects: 'geometry',
    label: { zh: '鼓身', en: 'Finish' },
    optionLabels: { plain: { zh: '素漆', en: 'Plain' }, painted: { zh: '彩绘', en: 'Painted' } },
    describe: { zh: '素漆只有一种颜色。彩绘在两头各画一圈黄、一圈蓝，还挂上绒球。', en: 'Plain drums have a single color. Painted ones carry a yellow and a blue ring at each end, and pompoms.' },
  },
  length: {
    type: 'range', default: .45, min: .45, max: .8, step: .05, unit: 'm', affects: 'geometry',
    label: { zh: '鼓高', en: 'Height' },
    describe: { zh: '成对使用的大鼓长约 45 厘米，也有高 70 至 80 厘米的。鼓越高，直径也略大。', en: 'The larger drum of a pair is about 45 cm long. Others stand 70 to 80 cm tall. Taller drums are slightly wider.' },
  },
  strap: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '背带', en: 'Sash' },
    describe: { zh: '拴在两头皮耳上的红布带。', en: 'A red cloth sash tied to hide loops at both ends.' },
  },
  mallet: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '鼓棒', en: 'Stick' },
    describe: { zh: '一头包着红布的鼓棒，搁在鼓面上。', en: 'A stick with one end wrapped in red cloth, resting on the skin.' },
  },
  bodyColor: { type: 'color', default: '#4b2b23', label: { zh: '漆色', en: 'Body' }, describe: { zh: '鼓身的颜色；彩绘款是中间那一段。', en: 'The body, or its middle section when painted.' } },
  hideColor: { type: 'color', default: '#9a6338', label: { zh: '牛皮', en: 'Cowhide' }, describe: { zh: '翻下来的带毛牛皮。', en: 'The hairy hide folded over the rims.' } },
  ropeColor: { type: 'color', default: '#b9975f', label: { zh: '绳子', en: 'Rope' }, describe: { zh: '绷鼓的绳子和箍圈。', en: 'The lacing and hoops.' } },
  clothColor: { type: 'color', default: '#cf2a2a', label: { zh: '红布', en: 'Cloth' }, describe: { zh: '背带和鼓棒的布。', en: 'The sash and the cloth on the stick.' } },
});

export type BeeDrumParams = ParamValues<typeof params>;
export const presets = {
  plain: {}, painted: { finish: 'painted', bodyColor: '#b63c48', hideColor: '#c9ae86' }, tall: { length: .75 },
} satisfies Record<string, Partial<BeeDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  plain: { zh: '素漆', en: 'Plain' }, painted: { zh: '彩绘', en: 'Painted' }, tall: { zh: '高鼓', en: 'Tall' },
};

const TAU = Math.PI * 2, SIDES = 16;

export function createAsset(input: Partial<BeeDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('hide', p.hideColor).zone('rope', p.ropeColor)
    .zone('cloth', p.clothColor).zone('skin', '#b98a68').zone('yellow', '#dda62c').zone('blue', '#5aa9b5')
    .zone('pompom', '#8a2f9a').zone('wood', '#8f5f3a');
  const H = p.length, painted = p.finish === 'painted';
  // 25 cm across at 45 cm, 28 cm at 75; a little wider at the foot.
  const R = lerp(.125, .14, (H - .45) / .3), taper = .93, fold = .042;
  const radius = (t: number) => R * lerp(1, taper, t);
  const at = (y: number, a: number, lift = 0): Vector3Tuple => {
    const step = TAU / SIDES, off = ((a % step) + step) % step - step / 2;
    const r = radius(y / H) * Math.cos(step / 2) / Math.cos(off) + lift;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  };
  const wall = (t0: number, t1: number) => lathe([[radius(t0), t0 * H], [radius(t1), t1 * H]], SIDES);
  const y0 = fold * .8, y1 = H - fold * .8, f0 = y0 / H, f1 = y1 / H;
  if (painted) {
    b.add('body', wall(.27, .73), 'body');
    b.add('blue_rings', combine([wall(.18, .27), wall(.73, .82)]), 'blue');
    b.add('yellow_rings', combine([wall(f0, .18), wall(.82, f1)]), 'yellow');
  } else b.add('body', wall(f0, f1), 'body');

  // Hide folded over each rim. The worn skin itself has lost its hair.
  const cap = (top: boolean) => {
    const s = (y: number) => top ? H - y : y, r = (y: number) => radius(s(y) / H);
    const pts: Point2[] = [[r(fold) - .002, s(fold)], [r(fold) + .006, s(fold)], [r(.02) + .007, s(.016)], [r(0) + .001, s(.002)], [r(0) - .012, s(0)]];
    return lathe(top ? pts : pts.reverse(), SIDES);
  };
  b.add('hide', combine([cap(true), cap(false)]), 'hide');
  b.add('skins', combine([lathe([[radius(1) - .012, H], [0, H]], SIDES), lathe([[0, 0], [radius(0) - .012, 0]], SIDES)]), 'skin');
  const hoop = (y: number) => {
    const r = radius(y / H) + .006, k = .0062;
    return lathe([[r - k * .6, y - k], [r + k * .9, y - k * .7], [r + k * .9, y + k * .7], [r - k * .6, y + k]], SIDES);
  };
  const h0 = fold + .002, h1 = H - h0;
  b.add('hoops', combine([hoop(h0), hoop(h1)]), 'rope', { shade: .85 });
  // Rope runs up and down between the hoops and pairs up at both ends.
  const n = 9, rope = .0032;
  const point = (k: number, high: boolean) => ((k + (high ? -.36 : .36) * (k % 2 ? -1 : 1)) / (2 * n)) * TAU;
  const strands = Array.from({ length: 2 * n }, (_, i) => {
    const bottom = point(i, false), top = point(i, true);
    return loft([0, 1 / 3, 2 / 3, 1].map(t => ({ at: at(lerp(h0, h1, t), lerp(bottom, top, t), .002), rx: rope, ry: rope })), { sides: 3, side: [Math.cos(top), 0, -Math.sin(top)], capStart: false, capEnd: false });
  });
  b.add('lacing', combine(strands), 'rope');
  // A cross rope near each end hitches the strands together, sagging between them.
  const hitch = (y: number, sag: number) => {
    const m = 18, pts = Array.from({ length: m + 1 }, (_, i) => at(y + (i % 2 ? sag : 0), (i % m) / m * TAU + .05, .0045));
    return loft(pts.map(q => ({ at: q, rx: rope, ry: rope })), { sides: 3, side: [0, 1, 0], capStart: false, capEnd: false });
  };
  const inset = Math.min(.035, H * .08);
  b.add('hitch_ropes', combine([hitch(h0 + inset, .006), hitch(h1 - inset, -.006)]), 'rope', { shade: .92 });

  if (painted) b.add('pompoms', combine([h0, h1].flatMap((y, j) => [0, 1, 2, 3].map(i => {
    const a = (i + .5 * j) / 4 * TAU + .4, r = radius(y / H) + .024;
    return new IcosahedronGeometry(.018, 0).rotateX(i + j).translate(Math.sin(a) * r, y, Math.cos(a) * r);
  }))), 'pompom');
  if (p.strap) {
    // Hide loops stick out at both rims; the sash hangs from the upper one and trails on the ground.
    const rt = radius(1), rb = radius(0), y = h1 + .008, z = .02;
    const out: Vector3Tuple = [-(rt + .05), y + .012, z], low: Vector3Tuple = [-(rb + .05), .016, z];
    b.add('strap_loops', combine([
      clothBand([[[-(rt + .001), y, z], [0, 1, 0]], [out, [0, 1, 0]]], .009, .0022),
      clothBand([[[-(rb + .001), h0 * .7, z], [0, 1, 0]], [low, [0, 1, 0]]], .009, .0022),
    ]), 'hide', { shade: .9 });
    const x = rb + .1;
    const line: [Vector3Tuple, Vector3Tuple][] = [
      [[out[0] + .004, out[1] + .006, z], [0, 0, 1]], [[out[0] - .016, out[1] - .03, z], [0, 0, 1]], [[-(x - .005), H * .5, z + .01], [0, 0, 1]], [[-(x + .01), H * .16, z + .02], [0, 0, 1]],
      [[-(x + .03), .012, z + .045], [.5, 0, 1]], [[-(x + .085), .0035, z + .06], [.6, 0, 1]], [[-(x + .12), .0035, z + .01], [1, 0, 0]], [[-(x + .08), .0035, z - .045], [.6, 0, -1]], [[-(x + .01), .005, z - .035], [-.4, 0, -1]], [[low[0] - .002, low[1] + .002, z], [-.2, .5, -1]],
    ];
    b.add('strap', clothBand(line, .013, .003), 'cloth');
    // Knots where the sash meets the loops.
    b.add('strap_knots', combine([out, low].map(q => new IcosahedronGeometry(.0155, 0).translate(q[0], Math.max(q[1], .0145), q[2]))), 'cloth', { shade: .85 });
  }
  if (p.mallet) {
    // The stick measures 40 to 50 cm in the source; it lies across the upper skin.
    const m = .42, r = .013, y = H + r - .001, a = .5, dir: Point2 = [Math.cos(a), Math.sin(a)];
    const q = (d: number, h: number, s = 0): Vector3Tuple => [dir[0] * d - dir[1] * s, h, dir[1] * d + dir[0] * s];
    b.add('stick', rod(q(-m * .5, y), q(m * .5, y), r, 7), 'wood');
    b.add('stick_cloth', combine([
      loft([[.3, .012], [.33, .024], [.41, .027], [.47, .02], [.5, .008]].map(([d, k]) => ({ at: q((d as number) * m, y + .003), rx: k as number, ry: k as number })), { sides: 7 }),
      // Loose strips hang from the wrapped end.
      ...[-1, 0, 1].map(k => clothBand([[q(m * .33, y, k * .012), [0, 1, 0]], [q(m * .345, y - .03, k * .026), [dir[0], 0, dir[1]]], [q(m * (.34 + .03 * k), y - .085 - .015 * Math.abs(k), k * .034), [dir[0], 0, dir[1]]]], .007, .0016)),
    ]), 'cloth');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
