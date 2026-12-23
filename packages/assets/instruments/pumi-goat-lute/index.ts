import type { Vector3Tuple } from 'three';
import {
  addLute, AssetBuilder, box, combine, defineParams, loft, luteStrap, resolveParams, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'pumi-goat-lute', version: '0.2.0', category: 'instruments', ethnicGroups: ['pumi'],
  name: { zh: '普米族羊头四弦琴', en: 'Pumi ram-head lute' },
  summary: {
    zh: '兰坪的普米族跳“搓蹉”时，领舞的人边弹边跳，手里就是这把四弦琴。普米语叫“比柏”。琴箱蒙羊皮，四周钉一圈泡钉。琴头早先是平的，如今多雕成卷角的绵羊。十二种舞步各有一支曲调。',
    en: 'When the Pumi of Lanping dance in a circle, the leader plays this four-string lute without missing a step. Sheepskin is nailed over the box. Heads were once flat and are now mostly carved as a ram with curling horns. Each of the twelve dance steps has its own tune.',
  },
  tags: ['云南', '兰坪', '怒江', '比柏', '搓蹉', '羊皮', '十二调', 'Yunnan', 'Lanping', 'Nujiang', 'lute', 'string', 'dance', 'goat'],
  dimensions: [0.295, 0.914, 0.184], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', options: ['hexagon', 'round'], default: 'hexagon', affects: 'geometry',
    label: { zh: '琴箱', en: 'Body' },
    optionLabels: { hexagon: { zh: '六角形', en: 'Hexagonal' }, round: { zh: '圆形', en: 'Round' } },
    describe: { zh: '有六角形和圆形两种。', en: 'Both six-sided and round boxes are made.' },
  },
  head: {
    type: 'choice', options: ['goat', 'flat'], default: 'goat', affects: 'geometry',
    label: { zh: '琴头', en: 'Head' },
    optionLabels: { goat: { zh: '羊头', en: 'Ram' }, flat: { zh: '平头', en: 'Flat' } },
    describe: { zh: '旧式平头，或今天常见的羊头。', en: 'The older flat head, or the carved ram common today.' },
  },
  length: {
    type: 'range', default: 0.91, min: 0.9, max: 1.3, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '全长', en: 'Length' },
    describe: { zh: '馆藏一件长 91 厘米，也有约 1.3 米的说法。', en: 'One museum piece is 91 cm long. Other accounts give about 1.3 m.' },
  },
  strap: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '背带', en: 'Strap' }, describe: { zh: '边弹边跳时用的背带。', en: 'Worn so the player can dance.' } },
  woodColor: { type: 'color', default: '#b8742f', label: { zh: '木色', en: 'Wood' }, describe: { zh: '琴身、琴杆和琴头。', en: 'Body, neck and head.' } },
  skinColor: { type: 'color', default: '#d3b48e', label: { zh: '皮面', en: 'Skin' }, describe: { zh: '羊皮或羊肚蒙面。', en: 'Sheepskin or stomach lining.' } },
  strapColor: { type: 'color', default: '#c23b4e', label: { zh: '背带色', en: 'Strap colour' }, describe: { zh: '背带的颜色。', en: 'Colour of the strap.' } },
});

export type PumiGoatLuteParams = ParamValues<typeof params>;
export const presets = {
  goat: {},
  round: { body: 'round', woodColor: '#7d3f22' },
  flat: { head: 'flat', strap: false, woodColor: '#8f6a43' },
} satisfies Record<string, Partial<PumiGoatLuteParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  goat: { zh: '羊头琴', en: 'Ram head' },
  round: { zh: '圆箱羊头', en: 'Round box' },
  flat: { zh: '旧式平头', en: 'Older flat head' },
};

export function createAsset(input: Partial<PumiGoatLuteParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('skin', p.skinColor).zone('strap', p.strapColor)
    .zone('trim', '#3a2519').zone('string', '#d6d4cc').zone('stud', '#8d8468').zone('peg', '#7d4324').zone('eye', '#17110d');
  const goat = p.head === 'goat', L = p.length, n = p.body === 'round' ? 18 : 6, R = p.body === 'round' ? .1 : .112;
  const low = p.body === 'round' ? R : R * Math.cos(Math.PI / 6);
  const at = (k: number): Point2[] => Array.from({ length: n }, (_, i) => {
    const a = (i + (n === 6 ? 0 : .5)) / n * Math.PI * 2; return [Math.cos(a) * R * k, low + Math.sin(a) * R * k];
  });
  const nut = L - (goat ? .236 : .19), top = low * 2, end = goat ? .115 : .19;
  // The back is pierced with an openwork medallion.
  const medallion = [[0, low, .009], ...Array.from({ length: 6 }, (_, i) => [.034 * Math.cos(i * Math.PI / 3), low + .034 * Math.sin(i * Math.PI / 3), .0125])] as [number, number, number][];
  addLute(b, {
    outline: at(1), depth: .09, shoulder: top, nut, neck: [.024, .018], neckDepth: .034, backHoles: medallion,
    head: [[-.018, 0], [.018, 0], [.019, .1], [goat ? .018 : .026, end], [goat ? -.018 : -.026, end], [-.019, .1]], headDepth: .036, slot: [.009, .1],
    bridge: low * .62, tail: low * .2, pegLength: .058, plumpPegs: true,
    zones: { wood: 'wood', face: 'skin', peg: 'peg', string: 'string', trim: 'trim' },
  });
  // The skin is nailed to the front edge with a row of domed studs.
  const rim = at(.94), studs = Array.from({ length: 36 }, (_, i) => {
    const t = i / 36 * n, k = Math.floor(t), [u, v] = [rim[k]!, rim[(k + 1) % n]!];
    return [u[0] + (v[0] - u[0]) * (t - k), u[1] + (v[1] - u[1]) * (t - k)] as const;
  });
  b.add('skin_studs', triMesh(studs.flatMap(([x, y]) => {
    const r = .0042, q: Vector3Tuple[] = [[x + r, y, -.0004], [x, y + r, -.0004], [x - r, y, -.0004], [x, y - r, -.0004]], tip: Vector3Tuple = [x, y, .0028];
    return [...q.map((c, m) => [c, q[(m + 1) % 4]!, tip]), [q[2]!, q[1]!, q[0]!], [q[3]!, q[2]!, q[0]!]];
  })), 'stud');
  if (goat) {
    const y = nut + end, z = -.012;
    b.add('ram_neck', loft([{ at: [0, y - .006, z], rx: .0175, ry: .0175 }, { at: [0, y + .03, z - .002], rx: .018, ry: .019 }, { at: [0, y + .06, z], rx: .019, ry: .02 }], { rect: true }), 'wood');
    // From the crown down the long nose to the muzzle.
    b.add('ram_head', loft([
      { at: [0, y + .092, z - .022], rx: .017, ry: .016 }, { at: [0, y + .088, z + .002], rx: .026, ry: .025 },
      { at: [0, y + .07, z + .03], rx: .0225, ry: .023 }, { at: [0, y + .044, z + .055], rx: .015, ry: .016 }, { at: [0, y + .029, z + .067], rx: .0115, ry: .011 },
    ], { sides: 8, side: [1, 0, 0] }), 'wood', { shade: 1.05 });
    // Each horn springs from the brow, sweeps back and curls round to the cheek.
    b.add('ram_horns', combine([-1, 1].map(k => loft(Array.from({ length: 11 }, (_, i) => {
      const t = i / 10, a = (.36 + 1.62 * t) * Math.PI, r = .036 - .013 * t, w = .0145 - .0095 * t ** 1.5;
      return { at: [k * (.016 + .031 * Math.min(1, t * 1.6)), y + .078 + r * Math.sin(a), z - .021 + r * Math.cos(a)] as Vector3Tuple, rx: w, ry: w };
    }), { sides: 6, side: [1, 0, 0] }))), 'wood', { shade: .84 });
    b.add('ram_ears', combine([-1, 1].map(k => loft([{ at: [k * .019, y + .08, z + .014], rx: .005, ry: .003 }, { at: [k * .036, y + .074, z + .02], rx: .007, ry: .0026 }, { at: [k * .053, y + .062, z + .02], rx: .0014, ry: .001 }], { sides: 5, side: [0, 1, 0] }))), 'wood', { shade: .92 });
    b.add('ram_eyes', combine([-1, 1].map(k => box([.004, .006, .008], [k * .0225, y + .078, z + .033]))), 'eye');
  }
  if (p.strap) b.add('strap', luteStrap(nut + .06, .018, .09, .17), 'strap');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
