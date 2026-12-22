import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, lerp, loft, pipe, resolveParams, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'mulao-coal-pot', version: '0.1.0', category: 'vessels', ethnicGroups: ['mulao'],
  name: { zh: '仫佬族煤砂罐', en: 'Mulao coal-grit pot' },
  summary: {
    zh: '广西罗城出煤，仫佬族人把煤矸石舂碎，拌进白泥做成罐子。烧红的罐子趁热埋进松枝，松烟一熏，表面便结出一层黑亮的釉。铁锅怕煤里的硫，它不怕。敞口罐煮饭存粮，横柄扁罐炒菜，从前家家灶头都有几只。',
    en: 'Luocheng in Guangxi is coal country, and the Mulao mix crushed coal gangue with white clay to make their pots. Pulled red-hot from the kiln and buried in pine boughs, they take on a glossy black skin from the smoke. Coal sulphur eats iron but not these. Wide-mouthed pots cook rice and store grain. Flat ones with a handle fry food.',
  },
  tags: ['广西', '罗城', '煤矸石', '白泥', '松烟', '黑釉', '炊具', 'Guangxi', 'Luocheng', 'pottery', 'cooking pot', 'black glaze'],
  dimensions: [0.266, 0.293, 0.266], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', options: ['jar', 'pan'], default: 'jar', affects: 'geometry',
    label: { zh: '款式', en: 'Form' },
    optionLabels: { jar: { zh: '敞口罐', en: 'Wide-mouthed pot' }, pan: { zh: '横柄扁罐', en: 'Handled pan' } },
    describe: { zh: '敞口罐煮饭存粮，横柄扁罐炒菜。', en: 'A wide-mouthed pot for rice or grain, a flat one with a handle for frying.' },
  },
  lid: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '盖子', en: 'Lid' }, describe: { zh: '取下可见罐内。', en: 'Remove it to see inside.' } },
  engraving: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '刻纹', en: 'Engraving' }, describe: { zh: '颈下的弦纹和水波纹。', en: 'Lines and a wave scratched below the neck.' } },
  height: {
    type: 'range', default: 0.24, min: 0.16, max: 0.32, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '罐高', en: 'Pot height' },
    describe: { zh: '按照片里的人估计，扁罐同比变化。', en: 'Judged against people in photographs. The pan scales with it.' },
  },
  glazeColor: { type: 'color', default: '#34383c', label: { zh: '罐身', en: 'Glaze' }, describe: { zh: '松烟熏出的青黑色。', en: 'Blue-black from pine smoke.' } },
  clayColor: { type: 'color', default: '#8f7f6c', label: { zh: '露胎', en: 'Bare clay' }, describe: { zh: '刻痕和罐底的胎色。', en: 'Clay showing in cuts and on the base.' } },
});

export type MulaoCoalPotParams = ParamValues<typeof params>;
export const presets = {
  jar: {},
  pan: { form: 'pan' },
  open: { lid: false, engraving: false, glazeColor: '#45474a' },
} satisfies Record<string, Partial<MulaoCoalPotParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  jar: { zh: '敞口罐', en: 'Wide-mouthed pot' },
  pan: { zh: '横柄扁罐', en: 'Handled pan' },
  open: { zh: '开盖素罐', en: 'Open and plain' },
};

export function createAsset(input: Partial<MulaoCoalPotParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('glaze', p.glazeColor).zone('clay', p.clayColor);
  const k = p.height / .24, jar = p.form === 'jar', SEG = 20;
  const out: Point2[] = jar
    ? [[.055, .004], [.088, .018], [.121, .06], [.133, .105], [.129, .15], [.113, .186], [.107, .2], [.112, .214], [.128, .234]]
    : [[.075, .004], [.095, .012], [.136, .045], [.142, .07], [.136, .084], [.146, .095]];
  const top = out[out.length - 1]!, wall = .0075;
  const inner: Point2[] = [...out].reverse().slice(1, -1).map(([r, y]) => [r - wall, Math.max(y, .014)]);
  b.add('body', lathe([...out.slice(0), [top[0] - .003, top[1] + .004]], SEG), 'glaze');
  b.add('inside', lathe([[top[0] - .003, top[1] + .004], ...inner, [0, .013]], SEG), 'glaze', { shade: .7 });
  b.add('base', lathe([[0, 0], [out[0]![0] - .004, 0], out[0]!], SEG), 'clay');
  const at = (y: number) => { for (let i = 1; i < out.length; i++) if (y <= out[i]![1]) { const [a, c] = [out[i - 1]!, out[i]!]; return lerp(a[0], c[0], (y - a[1]) / (c[1] - a[1])); } return top[0]; };
  const round: SurfacePoint = (u, y) => [at(y) * Math.sin(u), y, at(y) * Math.cos(u)];
  if (!jar) {
    // The side handle is a hollow socket for a wooden grip.
    b.add('handle', pipe([[.13, .062, .017], [.17, .068, .0145], [.25, .08, .0165], [.256, .081, .018]].map(([x, y, r]) => ({ at: [x!, y!, 0] as Vector3Tuple, rx: r!, ry: r! })), .005, { sides: 10, side: [0, 0, 1] }), 'glaze', { shade: 1.1 });
    b.add('pouring_lip', loft([{ at: [0, .086, .128], rx: .02, ry: .006 }, { at: [0, .096, .15], rx: .013, ry: .0045 }, { at: [0, .099, .162], rx: .006, ry: .003 }], { sides: 6 }), 'glaze', { shade: 1.05 });
  }
  if (p.engraving) {
    // Two scratched lines hold a wave, turned while the clay was still soft.
    const [lo, hi] = jar ? [.156, .184] : [.05, .066], turn = (n: number, y: (i: number) => number) => surfaceRibbon(round, Array.from({ length: n + 1 }, (_, i) => [i / n * Math.PI * 2, y(i)] as const), .0024, .0009);
    b.add('engraved_lines', combine([turn(SEG * 2, () => lo), turn(SEG * 2, () => hi)]), 'clay');
    b.add('engraved_wave', turn(72, i => (lo + hi) / 2 + (hi - lo) * .3 * Math.sin(i * Math.PI / 2 + Math.PI / 4) * Math.SQRT2), 'clay');
  }
  if (p.lid) {
    const r = top[0], y = top[1] + .003;
    b.add('lid', lathe([[0, y - .002], [r - .012, y - .002], [r - .01, y + .001], [r + .002, y + .002], [r + .001, y + .008], [r * .55, y + .024], [.018, y + .03], [.0125, y + .036], [.019, y + .047], [.013, y + .054], [0, y + .056]], SEG), 'glaze', { shade: 1.14 });
  }
  b.scale(k);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
