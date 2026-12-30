import { type Vector3Tuple } from 'three';
import { AssetBuilder, combine, defineParams, lathe, quadMesh, resolveParams, type AssetMeta, type Localized, type ParamValues, type Point2 } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tibetan-wooden-bowl', version: '0.3.0', category: 'vessels', ethnicGroups: ['tibetan'],
  name: { zh: '藏族瘿木碗', en: 'Tibetan burl bowl' },
  summary: {
    zh: '木碗既是藏族日常食器，也有用珍贵树瘤制成的品种。这件模型参考台北故宫博物院的清代札古札雅木碗。碗口向外舒展，碗腹低而圆，底下藏着浅浅的凹足。转到上方，能看见树瘤细密的纹理。讲究的人家还会给碗包银，有的只包碗沿，有的连里子和碗足一起包，碗心再嵌一枚鎏金小钮，还有的配上高银足和银盖。',
    en: 'Wooden bowls are part of Tibetan daily life. Some special examples use the richly figured burl of a walnut tree. This study follows the proportions of a Qing Tsaku-tsaya bowl in the National Palace Museum, Taipei. Look across the shallow well to see the flared lip, or turn it over to see the recessed foot. Better-off owners had their bowls dressed in silver: a strip along the lip, or a full lining and foot ring with a small gilt boss in the well. The grandest stand on a tall silver foot under a silver lid.',
  },
  tags: ['西藏', '木碗', '札古札雅', '树瘤', '核桃木', '茶碗', 'walnut', 'wooden bowl', 'tsaku-tsaya', 'tea'],
  dimensions: [0.144, 0.043, 0.144], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: .144, min: .12, max: .18, step: .001, unit: 'm', affects: 'geometry',
    label: { zh: '口径', en: 'Rim diameter' },
    describe: { zh: '默认口径 14.4 厘米，随口径等比缩放碗高和足径。', en: 'Scale the bowl and its foot from the recorded 14.4 cm rim diameter.' },
  },
  silver: {
    type: 'choice', default: 'none', options: ['none', 'rim', 'lined', 'covered'], affects: 'geometry',
    optionLabels: { none: { zh: '不包银', en: 'None' }, rim: { zh: '镶银边', en: 'Silver edging' }, lined: { zh: '包银里和银足', en: 'Silver lining and foot' }, covered: { zh: '银座带盖', en: 'Silver mount and lid' } },
    label: { zh: '包银', en: 'Silver' },
    describe: { zh: '包银里的是一种更深的茶碗，口径 14 厘米时高 5.5 厘米。银座带盖的连盖比口径还高。', en: 'The lined bowl is a deeper tea bowl, 5.5 cm high at 14 cm across. With its mount and lid, the covered bowl stands taller than it is wide.' },
  },
  grain: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '瘿木纹理', en: 'Burl figure' },
    describe: { zh: '显示简化的木纹色带，关闭后可观察碗腹曲线。', en: 'Show stylised grain bands or hide them to study the profile.' },
  },
  woodColor: {
    type: 'color', default: '#b98350', label: { zh: '木色', en: 'Wood' },
    describe: { zh: '碗身与浅圈足的木色。', en: 'Wood of the body and foot.' },
  },
  grainColor: {
    type: 'color', default: '#9a6539', label: { zh: '深纹', en: 'Dark grain' },
    describe: { zh: '树瘤的细纹，比木色略深。', en: 'Fine burl figure, a little darker than the wood.' },
  },
  silverColor: {
    type: 'color', default: '#c6c8c9', label: { zh: '银色', en: 'Silver' },
    describe: { zh: '碗沿、碗里和碗足的银皮颜色。', en: 'Silver of the edging, lining and foot.' },
  },
});

export type WoodenBowlParams = ParamValues<typeof params>;
export const presets = {
  walnut: {}, edged: { silver: 'rim', woodColor: '#9a5a36', grainColor: '#7b4327' }, lined: { silver: 'lined', diameter: .14, woodColor: '#a85a30', grainColor: '#7d3d20' }, covered: { silver: 'covered', woodColor: '#ab3d1d', grainColor: '#7f2714', silverColor: '#96918f' }, plain: { grain: false },
} satisfies Record<string, Partial<WoodenBowlParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  walnut: { zh: '瘿木本色', en: 'Walnut burl' }, edged: { zh: '镶银碗口', en: 'Silver edge' }, lined: { zh: '银里茶碗', en: 'Silver-lined tea bowl' }, covered: { zh: '带盖酥油碗', en: 'Covered butter bowl' }, plain: { zh: '素木轮廓', en: 'Plain profile' },
};

const sides = 28;
type Zone = 'wood' | 'polished_silver';

// Fine grain lines wander along the curved profile. The endpoints stay
// circular and neighbouring bands share actual vertices.
function wall(b: AssetBuilder, inside: boolean, grain: boolean, foot: number, rise: number, zone: Zone) {
  const rows = (grain && inside ? [0, .16, .178, .36, .38, .56, .58, .78, .797, 1] : grain ? [0, .1, .115, .22, .235, .36, .38, .5, .515, .66, .68, .82, .835, 1] : [0, .12, .26, .42, .6, .8, 1]).map(t =>
    Array.from({ length: sides }, (_, i): Vector3Tuple => {
      const a = i * Math.PI * 2 / sides;
      const figure = .52 * Math.sin(3 * a + t * 4) + .24 * Math.sin(7 * a - t * 5) + .18 * Math.cos(2 * a + t * 8);
      const u = t + (grain ? .43 * t * (1 - t) * figure : 0);
      const r = inside ? 66 - 59 * u : foot + (68 - foot) * (1 - (1 - u) ** 3);
      const y = inside ? 9 + 28 * (1 - u) ** 4 : 6 + 31 * u;
      return [r * Math.sin(a), y * rise, r * Math.cos(a)];
    }));
  const field: Vector3Tuple[][] = [], streaks: Vector3Tuple[][] = [];
  for (let i = 1; i < rows.length; i++) {
    const lower = rows[i - 1]!, upper = rows[i]!;
    const out = grain && i % 2 === 0 ? streaks : field;
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides;
      out.push([lower[j]!, lower[k]!, upper[k]!, upper[j]!]);
    }
  }
  const name = inside ? 'inner' : 'outer';
  b.add(zone === 'wood' ? name + '_wood' : 'silver_lining', quadMesh(field), zone);
  if (streaks.length) b.add(name + '_grain', quadMesh(streaks), 'grain');
}

/**
 * A wooden bowl in a silver mount with a silver lid, measured from the photograph
 * in refs/ for a rim 144 mm across. It is hollow under the lid.
 */
function covered(b: AssetBuilder, grain: boolean) {
  const n = 24, spin = (q: Point2[], m = n) => lathe(q, m), silver = 'polished_silver';
  const ring = (r: number, y: number, vary: (i: number) => [r: number, y: number] = () => [1, 0]) => Array.from({ length: n }, (_, i): Vector3Tuple => {
    const a = i * Math.PI * 2 / n, [k, dy] = vary(i); return [r * k * Math.sin(a), y + dy, r * k * Math.cos(a)];
  });
  const bands = (rows: Vector3Tuple[][]) => rows.slice(1).map((up, i) => up.map((_, j): Vector3Tuple[] => { const k = (j + 1) % n, low = rows[i]!; return [low[j]!, low[k]!, up[k]!, up[j]!]; }));
  b.add('recessed_base', spin([[0, 6], [30, 5], [33, 0]]), silver, { shade: .7 });
  b.add('foot_ring', spin([[33, 0], [37.4, 0], [37.4, 3], [34.6, 9]]), silver, { shade: .85 });
  b.add('tall_foot', spin([[34.6, 9], [34.6, 34], [36, 37]]), silver);
  b.add('silver_mount', spin([[36, 37], [45, 42], [59.5, 50], [61.5, 57], [61.5, 66], [57.5, 67]]), silver);
  // Little cloud heads stand up round the edge of the mount, against the wood.
  b.add('mount_scallops', quadMesh(Array.from({ length: n }, (_, i) => {
    const at = (t: number, r: number, y: number): Vector3Tuple => { const a = (i + t) * Math.PI * 2 / n; return [r * Math.sin(a), y, r * Math.cos(a)]; };
    const front = [at(.06, 61.6, 65), at(.94, 61.6, 65), at(.78, 61.2, 72), at(.22, 61.2, 72)], back = [at(.06, 56.5, 65), at(.94, 56.5, 65), at(.78, 56.5, 72), at(.22, 56.5, 72)];
    return [front, ...[1, 2, 3].map(j => [front[j]!, back[j]!, back[(j + 1) % 4]!, front[(j + 1) % 4]!])];
  }).flat()), silver, { shade: 1.08 });
  // The bare wood flares to the rim, its figure showing between the two silver parts.
  const wander = (t: number) => (i: number): [number, number] => [1, grain ? 7 * t * (1 - t) * Math.sin(3 * i * Math.PI * 2 / n + t * 4) : 0];
  const wood = bands(([[57.5, 67, 0], [57.7, 76, .3], [57.8, 78, .37], [59.6, 88, .7], [60.1, 90, .77], [63.6, 96, 1]] as const).map(([r, y, t]) => ring(r, y, wander(t))));
  b.add('outer_wood', quadMesh(wood.filter((_, i) => !grain || i % 2 === 0).flat()), 'wood');
  if (grain) b.add('outer_grain', quadMesh([wood[1]!, wood[3]!].flat()), 'grain');
  b.add('silver_rim', spin([[63.6, 96], [72, 101], [72, 104], [68, 104], [61, 95]]), silver, { shade: .72 });
  b.add('inner_wood', spin([[61, 95], [48, 52], [0, 46]]), 'wood', { shade: .9 });

  // The lid: a broad flange, an upright drum, then a fluted cone that carries a red bead.
  b.add('lid', spin([[0, 104], [74, 104], [74, 107.5], [49, 108.5], [49, 126], [43, 133], [31.5, 138.5], [31.5, 141]]), silver);
  const flute = (i: number): [number, number] => [i % 2 ? .87 : 1, 0];
  b.add('lid_flutes', quadMesh([...bands([ring(31.5, 141), ring(30.4, 141.3, flute), ring(20.5, 147, flute), ring(12.5, 153.5, flute), ring(7.4, 161.5)]).flat(), ...[ring(7.4, 161.5)].flatMap(q => Array.from({ length: n / 2 - 1 }, (_, i) => [q[0]!, q[2 * i + 1]!, q[2 * i + 2]!, q[(2 * i + 3) % n]!]))]), silver);
  b.add('knob_cups', combine([spin([[0, 160], [6, 160], [9.8, 167], [0, 168]], 12), spin([[0, 179], [6.6, 180.2], [0, 184]], 12)]), silver, { shade: .85 });
  b.add('red_bead', spin([[0, 161.4], [7.7, 164.6], [10.9, 172.3], [7.7, 180], [0, 183.2]], 12), 'coral');
}

export function createAsset(input: Partial<WoodenBowlParams> = {}) {
  const p = resolveParams(params, input), lined = p.silver === 'lined', lining: Zone = lined ? 'polished_silver' : 'wood';
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('grain', p.grainColor).zone('polished_silver', p.silverColor).zone('gilt', '#cf9f3f').zone('coral', '#e0452f');
  if (p.silver === 'covered') {
    covered(b, p.grain);
    b.scale(p.diameter / 144);
    b.centerOnGround();
    return b.finish({ assetId: meta.id, params: p });
  }
  // The tea bowl stands on a narrower foot.
  const foot = lined ? 40 : 48, k = foot / 48;
  const rise = lined ? (55 / 140) / (43 / 144) : 1;
  const spin = (q: Point2[], n = sides) => lathe(q.map(([r, y]): Point2 => [r, y * rise]), n);
  b.add('recessed_base', spin([[0, 5], [30 * k, 4], [44 * k, 2], [46 * k, 0]]), 'wood', { shade: .78 });
  b.add('foot_ring', spin([[46 * k, 0], [51 * k, 0], [51 * k, 2], [foot, 6]]), lining);
  wall(b, false, p.grain, foot, rise, 'wood');
  const silver = p.silver !== 'none';
  b.add(silver ? 'silver_rim' : 'wood_rim', spin(silver
    ? [[68, 37], [68.6, 37], [72, 42], [72, 43], [69, 43], [65.5, 37], [66, 37]]
    : [[68, 37], [72, 42], [72, 43], [70, 43], [66, 37]]), silver ? 'polished_silver' : 'wood');
  wall(b, true, p.grain && !lined, foot, rise, lining);
  b.add('well', spin([[7, 9], [0, 9]]), lining);
  if (lined) b.add('gilt_boss', spin([[0, 8.7], [11, 8.7], [11, 9.6], [9.6, 10.3], [8.4, 9.8], [6.6, 10.9], [5.2, 10.5], [3, 11.7], [0, 12]], 16), 'gilt');
  b.scale(p.diameter / 144);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
