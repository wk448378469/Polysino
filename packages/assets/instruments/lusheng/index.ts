/**
 * Lusheng (芦笙): a free-reed mouth organ; bamboo pipes in two rows pass through
 * a spindle-shaped wooden wind chest with a long blowpipe.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The pipes stand upright on their feet;
 * the blowpipe points toward -X, the two rows lie on either side of it.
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
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'lusheng',
  version: '0.2.0',
  category: 'instruments',
  ethnicGroups: ['miao', 'dong'],
  name: { zh: '芦笙', en: 'Lusheng (bamboo mouth organ)' },
  summary: {
    zh: '苗族、侗族等民族的簧管乐器。六根竹管分两排插进纺锤形的木笙斗，入斗处装铜簧片，吹气、吸气都能发声；管端套竹筒或竹篾喇叭来扩音。男子边吹边舞，几十上百把大小芦笙合奏，是芦笙会上的主角。',
    en: 'A reed-pipe instrument of the Miao, the Dong and their neighbors. Six bamboo pipes in two rows pass through a spindle-shaped wooden wind chest, each with a bronze reed that sounds on both the in and the out breath; bamboo tubes or cones on the pipe ends make them louder. Men dance as they play, and dozens of lusheng of all sizes sound together at festivals.',
  },
  tags: ['instrument', 'wind', 'reed', 'bamboo', 'festival', 'ich'],
  dimensions: [0.675, 1.156, 0.079],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  height: {
    type: 'range',
    default: 1.05,
    min: 0.5,
    max: 1.6,
    step: 0.05,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '高度', en: 'Height' },
    describe: { zh: '最长笙管连同管脚的高度。芦笙成套制作，从十几厘米到两米多都有。', en: 'The longest pipe including its foot. Lusheng are made in sets, from a hand’s length to over two meters.' },
  },
  pipes: {
    type: 'choice',
    default: 'six',
    options: ['four', 'six', 'eight'],
    optionLabels: { four: { zh: '四管', en: 'Four' }, six: { zh: '六管', en: 'Six' }, eight: { zh: '八管', en: 'Eight' } },
    affects: 'geometry',
    label: { zh: '管数', en: 'Pipes' },
    describe: { zh: '以六管最常见，也有四管、八管的。', en: 'Six is most common; four and eight also occur.' },
  },
  resonator: {
    type: 'choice',
    default: 'tube',
    options: ['tube', 'cone', 'none'],
    optionLabels: {
      tube: { zh: '竹筒', en: 'Bamboo tube' },
      cone: { zh: '竹篾喇叭', en: 'Woven cone' },
      none: { zh: '不套', en: 'None' },
    },
    affects: 'geometry',
    label: { zh: '共鸣筒', en: 'Resonator' },
    describe: { zh: '套在主要笙管上端，用来扩大音量。', en: 'Fitted over the upper ends of the main pipes to make them louder.' },
  },
  ribbon: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '彩带', en: 'Ribbon' },
    describe: { zh: '系在笙管上段的彩绸。', en: 'Colored silk tied around the upper pipes.' },
  },
  pipeColor: {
    type: 'color',
    default: '#cda85a',
    label: { zh: '笙管', en: 'Pipes' },
    describe: { zh: '白竹笙管的颜色。', en: 'Color of the bamboo pipes.' },
  },
  chestColor: {
    type: 'color',
    default: '#b5803c',
    label: { zh: '笙斗', en: 'Wind chest' },
    describe: { zh: '涂桐油的杉木笙斗。', en: 'Fir-wood chest finished with tung oil.' },
  },
  bindingColor: {
    type: 'color',
    default: '#5a3a22',
    label: { zh: '箍', en: 'Bindings' },
    describe: { zh: '笙斗和笙管上的篾箍。', en: 'Split-bamboo hoops on the chest and pipes.' },
  },
  ribbonColor: {
    type: 'color',
    default: '#b3262e',
    label: { zh: '彩带', en: 'Ribbon' },
    describe: { zh: '绸带的颜色。', en: 'Color of the silk.' },
  },
});

export type LushengParams = ParamValues<typeof params>;

export const presets = {
  festival: {},
  cone: { resonator: 'cone', height: 1.3, ribbonColor: '#c4489a' },
  small: { height: 0.6, ribbon: false, resonator: 'none' },
  old: { pipeColor: '#8d6a38', chestColor: '#6e4726', ribbon: false },
} satisfies Record<string, Partial<LushengParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  festival: { zh: '节日', en: 'Festival' },
  cone: { zh: '竹篾喇叭', en: 'Woven cone' },
  small: { zh: '小芦笙', en: 'Small' },
  old: { zh: '旧竹色', en: 'Aged bamboo' },
};

export function createAsset(input: Partial<LushengParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('pipes', p.pipeColor)
    .zone('chest', p.chestColor)
    .zone('bindings', p.bindingColor)
    .zone('ribbon', p.ribbonColor)
    .zone('shadow', '#1c130d');

  const H = p.height;
  const n = p.pipes === 'four' ? 2 : p.pipes === 'six' ? 3 : 4; // per row
  const s = lerp(0.8, 1.15, (H - 0.5) / 1.1); // the chest grows far less than the pipes
  const foot = H * 0.13;
  const r = 0.0085 * s;
  const gap = r * 4; // a pipe's width of air between neighbors in a row
  const tilt = 0.12; // the chest rises a little toward the mouth
  const chestAt = (x: number): Vector3Tuple => [x, foot + 0.02 * s - x * tilt, 0];

  // Chest: a shouldered bulb round the pipes, a stub behind it and a long neck toward the blowpipe
  const cs = (x: number, ry: number, rz: number) => ({ at: chestAt(x * s), rx: rz * s, ry: ry * s });
  const sections = [cs(0.19, 0.0085, 0.0085), cs(0.158, 0.011, 0.011), cs(0.15, 0.021, 0.023), cs(0.09, 0.033, 0.039), cs(-0.02, 0.034, 0.04), cs(-0.062, 0.025, 0.028), cs(-0.078, 0.0175, 0.018), cs(-0.36, 0.0112, 0.0112)];
  b.add('wind_chest', loft(sections, { sides: 10, side: [0, 0, 1] }), 'chest');
  const at = (x: number) => {
    const i = sections.findIndex((q, k) => k > 0 && q.at[0] <= x * s);
    const [a, c] = [sections[i - 1]!, sections[i]!];
    const t = (a.at[0] - x * s) / (a.at[0] - c.at[0]);
    return { at: chestAt(x * s), rx: lerp(a.rx, c.rx, t) + 0.0016, ry: lerp(a.ry, c.ry, t) + 0.0016 };
  };
  b.add(
    'chest_hoops',
    combine([0.177, 0.128, -0.024, -0.054, -0.09, -0.135, -0.18, -0.225, -0.27, -0.32].map((x) => loft([at(x), at(x - 0.009)], { sides: 10, side: [0, 0, 1], capStart: false, capEnd: false }))),
    'bindings',
  );
  b.add('blowpipe', rod(chestAt(-0.355 * s), chestAt(-0.5 * s), 0.009 * s, 7), 'pipes', { shade: 1.1 });
  b.add('blowpipe_bore', rod(chestAt(-0.499 * s), chestAt(-0.501 * s), 0.0055 * s, 7), 'shadow');

  // Pipes: the far end of each row is longest, so that the tops step down.
  const heights = [1, 0.8, 0.66, 0.56];
  const tops: { x: number; z: number; y: number }[] = [];
  const tubes: BufferGeometry[] = [];
  const nodes: BufferGeometry[] = [];
  const holes: BufferGeometry[] = [];
  const row = r * 1.95;
  for (let i = 0; i < n; i++) {
    for (const side of [-1, 1]) {
      const x = (0.045 + ((n - 1) / 2 - i) * 0) * s + ((n - 1) / 2 - i) * gap;
      const z = side * row;
      const top = H * (heights[i]! - (side > 0 ? 0.07 : 0));
      tops.push({ x, z, y: top });
      tubes.push(rod([x, 0, z], [x, top, z], r, 6));
      const step = 0.2 * H ** 0.5;
      for (let y = step * (0.7 + 0.12 * i); y < top - 0.03; y += step) {
        if (Math.abs(y - chestAt(x)[1]) < 0.05 * s) continue;
        nodes.push(loft([{ at: [x, y - 0.0025, z], rx: r * 1.16, ry: r * 1.16 }, { at: [x, y + 0.0025, z], rx: r * 1.16, ry: r * 1.16 }], { sides: 6, capStart: false, capEnd: false }));
      }
      const hy = chestAt(x)[1] + 0.062 * s;
      const h = lathe([[r * 0.36, 0], [0, 0.0006]], 5);
      h.rotateX((side * Math.PI) / 2);
      h.translate(x, hy, z + side * r * 0.9);
      holes.push(h);
    }
  }
  b.add('pipes', combine(tubes), 'pipes');
  b.add('pipe_nodes', combine(nodes), 'pipes', { shade: 0.78 });
  b.add('finger_holes', combine(holes), 'shadow');

  // Hoops holding the two rows together
  const low = Math.min(...tops.map((t) => t.y));
  const x0 = 0.045 * s;
  const hoop = (y: number, h: number, grow = 0.0015) =>
    loft([y, y + h].map((v) => ({ at: [x0, v, 0] as Vector3Tuple, rx: ((n - 1) / 2) * gap + r + grow, ry: row + r + grow })), { rect: true, capStart: false, capEnd: false });
  const bound = [lerp(foot, low, 0.52), low - 0.035];
  b.add('pipe_hoops', combine(bound.map((y) => hoop(y, 0.012 * s))), 'bindings');

  // Resonators over the two longest pipes
  const main = tops.slice(0, 2);
  if (p.resonator === 'tube') {
    const len = H * 0.36;
    const R = r * 1.75;
    const longest = main[0]!;
    const y0 = longest.y - len * 0.72;
    const y1 = y0 + len;
    b.add('resonator', lathe([[r * 1.02, y0], [R, y0], [R, y1], [R * 0.8, y1], [R * 0.8, y1 - 0.03]], 8).translate(longest.x + R - r, 0, longest.z), 'pipes', { shade: 0.9 });
    b.add('resonator_bore', lathe([[R * 0.82, y1 - 0.012], [0, y1 - 0.012]], 8).translate(longest.x + R - r, 0, longest.z), 'shadow');
    b.add('resonator_hoops', combine([y0 + 0.012, y0 + len * 0.5, y1 - 0.02].map((y) => lathe([[R, y], [R + 0.0016, y], [R + 0.0016, y + 0.007], [R, y + 0.007]], 8).translate(longest.x + R - r, 0, longest.z))), 'bindings');
  } else if (p.resonator === 'cone') {
    const L = 0.16 * s;
    b.add('resonators', combine(main.map((t, i) => {
      const g = lathe([[r * 1.05, -0.02], [r * 1.3, 0], [0.045 * s, L], [0.041 * s, L], [r * 0.9, 0.006]], 8);
      g.rotateZ(i ? 0.5 : -0.35);
      g.rotateX(i ? 0.3 : -0.3);
      g.translate(t.x, t.y, t.z);
      return g;
    })), 'bindings', { shade: 1.9 });
  }

  if (p.ribbon) {
    const y = bound[1]! - 0.05 * s;
    b.add('ribbon_band', hoop(y, 0.026 * s, 0.003), 'ribbon');
    const tail = (z: number, len: number, sway: number) =>
      loft(
        [0, 0.3, 0.65, 1].map((t) => ({ at: [x0 + ((n - 1) / 2) * gap + r + 0.006 + sway * Math.sin(t * 2.6), y + 0.012 - len * t, z + sway * 0.5 * t] as Vector3Tuple, rx: lerp(0.008, 0.013, t) * s, ry: 0.0012 })),
        { rect: true, side: [0, 0, 1] },
      );
    b.add('ribbon_tails', combine([tail(0.008, 0.2 * s, 0.022), tail(-0.01, 0.155 * s, 0.034)]), 'ribbon', { shade: 1.1 });
    const knot = lathe([[0, -0.011], [0.011, 0], [0, 0.011]], 5);
    knot.translate(x0 + ((n - 1) / 2) * gap + r + 0.007, y + 0.013, 0);
    b.add('ribbon_knot', knot, 'ribbon', { shade: 0.85 });
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
