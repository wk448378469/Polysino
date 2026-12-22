import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, lerp, loft, pipe, resolveParams, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'mulao-coal-pot', version: '0.1.0', category: 'vessels', ethnicGroups: ['mulao'],
  name: { zh: '仫佬族煤砂罐', en: 'Mulao coal-grit pot' },
  summary: {
    zh: '广西罗城出煤，仫佬族人把煤矸石舂碎，拌进白泥做成罐子。烧红的罐子趁热埋进松枝，松烟一熏，表面便结出一层黑亮的釉。铁锅怕煤里的硫，它不怕。高罐烧水，横柄扁罐炒菜，家家灶头都有几只。',
    en: 'Luocheng in Guangxi is coal country, and the Mulao mix crushed coal gangue with white clay to make their pots. Pulled red-hot from the kiln and buried in pine boughs, they take on a glossy black skin from the smoke. Coal sulphur eats iron but not these. Tall ones boil water and flat ones with a handle fry food.',
  },
  tags: ['广西', '罗城', '煤矸石', '白泥', '松烟', '黑釉', '炊具', 'Guangxi', 'Luocheng', 'pottery', 'cooking pot', 'black glaze'],
  dimensions: [0.252, 0.297, 0.224], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', options: ['tall', 'pan'], default: 'tall', affects: 'geometry',
    label: { zh: '款式', en: 'Form' },
    optionLabels: { tall: { zh: '高罐', en: 'Tall pot' }, pan: { zh: '横柄扁罐', en: 'Handled pan' } },
    describe: { zh: '高罐烧水，横柄扁罐炒菜。', en: 'A tall pot for boiling, a flat one with a handle for frying.' },
  },
  lid: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '盖子', en: 'Lid' }, describe: { zh: '取下可见罐内。', en: 'Remove it to see inside.' } },
  engraving: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '刻花', en: 'Engraving' }, describe: { zh: '有时在罐身刻画花草。', en: 'Plants are sometimes scratched into the wall.' } },
  height: {
    type: 'range', default: 0.26, min: 0.18, max: 0.34, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '高罐高', en: 'Tall pot height' },
    describe: { zh: '估计范围，扁罐按比例变化。', en: 'An estimated range. The pan scales with it.' },
  },
  glazeColor: { type: 'color', default: '#34383c', label: { zh: '罐身', en: 'Glaze' }, describe: { zh: '松烟熏出的青黑色。', en: 'Blue-black from pine smoke.' } },
  clayColor: { type: 'color', default: '#8f7f6c', label: { zh: '露胎', en: 'Bare clay' }, describe: { zh: '刻痕和罐底的胎色。', en: 'Clay showing in cuts and on the base.' } },
});

export type MulaoCoalPotParams = ParamValues<typeof params>;
export const presets = {
  tall: {},
  pan: { form: 'pan' },
  open: { lid: false, engraving: false, glazeColor: '#45474a' },
} satisfies Record<string, Partial<MulaoCoalPotParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  tall: { zh: '高罐', en: 'Tall pot' },
  pan: { zh: '横柄扁罐', en: 'Handled pan' },
  open: { zh: '开盖素罐', en: 'Open and plain' },
};

export function createAsset(input: Partial<MulaoCoalPotParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('glaze', p.glazeColor).zone('clay', p.clayColor);
  const k = p.height / .26, tall = p.form === 'tall', SEG = 20;
  const out: Point2[] = tall
    ? [[.07, .004], [.082, .02], [.108, .085], [.112, .135], [.098, .185], [.078, .21], [.076, .222], [.09, .238]]
    : [[.075, .004], [.095, .012], [.136, .045], [.142, .07], [.136, .084], [.146, .095]];
  const top = out[out.length - 1]!, wall = .0075;
  const inner: Point2[] = [...out].reverse().slice(1, -1).map(([r, y]) => [r - wall, Math.max(y, .014)]);
  b.add('body', lathe([...out.slice(0), [top[0] - .003, top[1] + .004]], SEG), 'glaze');
  b.add('inside', lathe([[top[0] - .003, top[1] + .004], ...inner, [0, .013]], SEG), 'glaze', { shade: .7 });
  b.add('base', lathe([[0, 0], [out[0]![0] - .004, 0], out[0]!], SEG), 'clay');
  const at = (y: number) => { for (let i = 1; i < out.length; i++) if (y <= out[i]![1]) { const [a, c] = [out[i - 1]!, out[i]!]; return lerp(a[0], c[0], (y - a[1]) / (c[1] - a[1])); } return top[0]; };
  const round: SurfacePoint = (u, y) => [at(y) * Math.sin(u), y, at(y) * Math.cos(u)];
  if (tall) {
    // Two upright loops sit on the shoulder, where a cord or hook can pass.
    b.add('ears', combine([-1, 1].map(s => loft([[.094, .19], [.114, .197], [.122, .214], [.112, .23], [.086, .234]].map(([x, y]) => ({ at: [s * x!, y!, 0] as Vector3Tuple, rx: .0095, ry: .0045 })), { sides: 6, side: [0, 0, 1] }))), 'glaze', { shade: 1.12 });
  } else {
    // The side handle is a hollow socket for a wooden grip.
    b.add('handle', pipe([[.13, .062, .017], [.17, .068, .0145], [.25, .08, .0165], [.256, .081, .018]].map(([x, y, r]) => ({ at: [x!, y!, 0] as Vector3Tuple, rx: r!, ry: r! })), .005, { sides: 10, side: [0, 0, 1] }), 'glaze', { shade: 1.1 });
    b.add('pouring_lip', loft([{ at: [0, .086, .128], rx: .02, ry: .006 }, { at: [0, .096, .15], rx: .013, ry: .0045 }, { at: [0, .099, .162], rx: .006, ry: .003 }], { sides: 6 }), 'glaze', { shade: 1.05 });
  }
  if (p.engraving) {
    const stems: BufferGeometry[] = [], y0 = tall ? .085 : .036, h = tall ? .085 : .036;
    for (let i = 0; i < 6; i++) {
      const u = i * Math.PI / 3 + .3;
      stems.push(surfaceRibbon(round, [0, .33, .66, 1].map(t => [u + .1 * Math.sin(t * 3), y0 + h * t]), .0026, .0007));
      for (const [t, s] of [[.25, 1], [.45, -1], [.65, 1], [.85, -1]] as const) stems.push(surfaceRibbon(round, [[u + .1 * Math.sin(t * 3), y0 + h * t], [u + s * .11, y0 + h * (t + .12)], [u + s * .19, y0 + h * (t + .1)]], .0032, .0007));
    }
    b.add('engraved_plants', combine(stems), 'clay');
    if (tall) b.add('engraved_rings', combine([.074, .18].map(y => surfaceRibbon(round, Array.from({ length: SEG + 1 }, (_, i) => [i / SEG * Math.PI * 2, y] as const), .002, .0007))), 'clay');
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
