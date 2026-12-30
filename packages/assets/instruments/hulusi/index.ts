/** Gourd pipes of Lianghe. See culture.md for the shared traditions and approximations. */
import type { Vector3Tuple } from 'three';
import { AssetBuilder, combine, defineParams, lathe, loft, pipe, pipeWithHoles, quadMesh, resolveParams, ring, rod, type AssetMeta, type ParamValues } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hulusi', version: '0.1.1', category: 'instruments',
  ethnicGroups: ['dai', 'deang', 'achang'],
  name: { zh: '葫芦丝', en: 'Gourd flute' },
  summary: {
    zh: '在云南梁河，傣族、德昂族和阿昌族都有吹奏葫芦丝的传统。干葫芦做气斗，竹管带簧片的一端插进葫芦里。两支副管只发长音，末端削成竹片，和主管扎在一起。声音颤悠悠的像抖动的丝绸，名字里的「丝」就是这么来的。',
    en: 'Dai, De’ang and Achang musicians in Lianghe, Yunnan, share this reed instrument. A dried gourd holds the air that sets the reeds vibrating. The two side pipes only hold a steady note, and their ends are cut to a strip and tied to the melody pipe. People compared its trembling tone to shaken silk, which gave the instrument its Chinese name.',
  },
  tags: ['music', 'bamboo', 'hulusi', 'lianghe', 'yunnan'],
  dimensions: [0.088, 0.496, 0.088], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  style: {
    type: 'choice', options: ['village', 'stage'], default: 'village', affects: 'geometry',
    label: { zh: '做法', en: 'Style' },
    optionLabels: { village: { zh: '传统', en: 'Traditional' }, stage: { zh: '舞台', en: 'Stage' } },
    describe: { zh: '传统做法直接在葫芦柄上开吹口。舞台上用的另装吹嘴，管端缠线。', en: 'The traditional kind is blown through the gourd’s own stem. Stage instruments add a mouthpiece and bound pipe ends.' },
  },
  pipes: {
    type: 'choice', options: ['one', 'two', 'three'], default: 'three', affects: 'geometry',
    label: { zh: '竹管', en: 'Pipes' },
    optionLabels: {
      one: { zh: '仅主管', en: 'Melody pipe only' },
      two: { zh: '加长副管', en: 'With long drone' },
      three: { zh: '加长短副管', en: 'With both drones' },
    },
    describe: { zh: '保留中间的主管，改变两边的副管数量。', en: 'Add or remove drones beside the melody pipe.' },
  },
  tassel: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '穗子', en: 'Tassel' },
    describe: { zh: '穿在主管末端小孔里的彩穗。', en: 'Hung from a small hole near the end of the melody pipe.' },
  },
  gourdColor: {
    type: 'color', default: '#b8742f', label: { zh: '葫芦', en: 'Gourd' },
    describe: { zh: '干葫芦外壳的颜色。', en: 'The dried shell of the wind chamber.' },
  },
  bambooColor: {
    type: 'color', default: '#b7a25c', label: { zh: '竹色', en: 'Bamboo' },
    describe: { zh: '主管和副管的颜色。', en: 'Bamboo for the melody pipe and drones.' },
  },
  bindingColor: {
    type: 'color', default: '#bc4127', label: { zh: '缠线', en: 'Binding' },
    describe: { zh: '穗头和管端缠线的颜色。', en: 'Thread on the tassel and pipe ends.' },
  },
});
export const presets = {
  village: {}, stage: { style: 'stage', gourdColor: '#d78a35', bambooColor: '#55322d' },
  solo: { pipes: 'one', gourdColor: '#a35825', tassel: false },
} as const;
export const presetLabels = {
  village: { zh: '传统做法', en: 'Traditional' }, stage: { zh: '舞台紫竹', en: 'Stage, black bamboo' }, solo: { zh: '单管', en: 'Single pipe' },
};

export function createAsset(input: Partial<ParamValues<typeof params>> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('gourdColor', p.gourdColor).zone('bambooColor', p.bambooColor)
    .zone('bindingColor', p.bindingColor).zone('trim', '#e9bd73');
  const stage = p.style === 'stage';
  /** A band of thread: a shallow bulge whose edges sink into the surface. */
  const sleeve = (r: number, y0: number, y1: number, grow: number, segs: number) => lathe([[r - .0006, y0], [r + grow, y0 + .0004], [r + grow, y1 - .0004], [r - .0006, y1]], segs);
  // The bore runs down the stem; the traditional gourd is its own mouthpiece.
  const stem: [number, number][] = stage ? [[.009, .356], [.0085, .366], [.003, .366]] : [[.009, .356], [.0065, .368], [.0062, .376], [.003, .376]];
  b.add('gourd', lathe([
    [0, .213], [.018, .214], [.032, .221], [.041, .235], [.044, .252], [.041, .269],
    [.032, .284], [.024, .294], [.024, .313], [.015, .343], ...stem, [.003, .345], [0, .345],
  ], 12), 'gourdColor');
  if (stage) {
    b.add('mouthpiece', lathe([[.0085, .3655], [.0085, .378], [.006, .394], [.0068, .4], [.003, .4], [.003, .3655], [.0085, .3655]], 8), 'bambooColor');
    b.add('collar', sleeve(.0085, .366, .372, .0018, 10), 'trim');
  }

  const R = .0085, WALL = .0017, H = .0037, joint = .1815;
  const at = (y: number) => ({ at: [0, y, 0] as Vector3Tuple, rx: R, ry: R });
  // Six holes in front, one for the thumb behind, and one for the tassel cord.
  const cordHole = .022;
  const spots = [cordHole, .08, .097, .109, .129, .147, .1705];
  const front = pipeWithHoles([0, ...spots.flatMap((y) => [y - H, y + H]), joint].map(at), WALL, spots.map((_, i) => 1 + i * 2), { sides: 10, side: [0, 0, 1] });
  const back = pipeWithHoles([joint, .191 - H, .191 + H, .228].map(at), WALL, [1], { sides: 10, side: [0, 0, -1] });
  b.add('melody', combine([front.tube, back.tube]), 'bambooColor');
  b.add('finger_holes', front.holes, 'bambooColor', { shade: .45 });
  b.add('thumb_hole', back.holes, 'bambooColor', { shade: .45 });
  // The far wall of the bore is dark, so the open holes read as black.
  const dark = (y0: number, y1: number, k: number) => { const q: Vector3Tuple[] = [[-.0057, y0, -.004 * k], [.0057, y0, -.004 * k], [.0057, y1, -.004 * k], [-.0057, y1, -.004 * k]]; return k > 0 ? q : q.reverse(); };
  b.add('bore_shadow', quadMesh([dark(.07, .18, 1), dark(.1835, .1985, -1)]), 'bambooColor', { shade: .16 });

  // A drone is cut away at the end, leaving a strip beside the melody pipe.
  const drone = (k: number, cut: number, r: number) => {
    const n = 12, x = k * (R + r + .0004);
    const point = (i: number, y: number, q: number): Vector3Tuple => { const a = i / n * Math.PI * 2; return [x - k * Math.cos(a) * q, y, Math.sin(a) * q]; };
    const foot = (i: number) => {
      const c = Math.cos(i / n * Math.PI * 2);
      return stage ? cut : c > .8 ? .045 : cut + (1 - c) * .011;
    };
    const faces = Array.from({ length: n }, (_, i) => {
      const j = i + 1, [a, c, q] = [foot(i), foot(j), r - .0014];
      return [
        [point(i, a, r), point(j, c, r), point(j, .228, r), point(i, .228, r)],
        [point(j, c, q), point(i, a, q), point(i, .228, q), point(j, .228, q)],
        [point(j, c, r), point(i, a, r), point(i, a, q), point(j, c, q)],
      ];
    }).flat();
    // Angles run the other way round on the left-hand pipe.
    return quadMesh(k > 0 ? faces : faces.map((f) => [...f].reverse()));
  };
  const drones: [string, number, number, number][] = [];
  if (p.pipes !== 'one') drones.push(['long_drone', -1, .085, .0068]);
  if (p.pipes === 'three') drones.push(['short_drone', 1, .115, .0065]);
  for (const [name, k, cut, r] of drones) b.add(name, drone(k, cut, r), 'bambooColor', { shade: .94 });
  if (stage) {
    const bind = (x: number, y: number, r: number) => sleeve(r, y + .005, y + .02, .0007, 8).translate(x, 0, 0);
    b.add('threads', combine([bind(0, .03, R), ...drones.map(([, k, cut, r]) => bind(k * (R + r + .0004), cut, r))]), 'bindingColor');
  } else if (drones.length) {
    // Fine bamboo binds the strips to the melody pipe.
    const right = drones.length > 1 ? .0109 : .0087, cx = (right - .0109) / 2, rx = (right + .0109) / 2;
    b.add('strip_binding', pipe([.047, .0515].map((q) => ({ at: [cx, q, 0] as Vector3Tuple, rx, ry: .0092 })), .0009, { sides: 12 }), 'trim', { shade: .8 });
  }
  if (p.tassel) {
    const lip = cordHole - .0017, z = .0135;
    b.add('tassel_cord', loft(([[0, lip + .001, 0], [0, lip, R], [0, lip - .004, z], [0, -.03, z]] as Vector3Tuple[]).map((q) => ({ at: q, rx: .0012, ry: .0012 })), { sides: 4, side: [1, 0, 0] }), 'trim');
    b.add('tassel_head', lathe([[0, -.05], [.0042, -.049], [.0042, -.029], [0, -.027]], 7).translate(0, 0, z), 'bindingColor');
    b.add('tassel_ring', sleeve(.0042, -.042, -.036, .0006, 7).translate(0, 0, z), 'trim');
    b.add('tassel', lathe([[0, -.12], [.0085, -.12], [.0072, -.085], [.004, -.05], [0, -.0485]], 7).translate(0, 0, z), 'bindingColor', { shade: 1.12 });
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}
export default createAsset;
