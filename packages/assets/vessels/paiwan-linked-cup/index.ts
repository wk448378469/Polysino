import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, loft, quadMesh, resolveParams, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'paiwan-linked-cup', version: '0.2.0', category: 'vessels', ethnicGroups: ['gaoshan'],
  name: { zh: '排湾族连杯', en: 'Paiwan linked cup' },
  summary: {
    zh: '一整块木头刻出两只菱形杯子，中间连着横梁，两头是握把。两个人并肩站，各握一端，得同时举起、同时倾杯，酒才喝得进嘴。婚礼、宴会和祭典上用它共饮。刻着百步蛇的从前属于头目和贵族，平民用素面的。',
    en: 'Two diamond-shaped cups, the bar between them and both grips come from one piece of wood. Two people stand shoulder to shoulder, each holding an end, and must lift and tip together to drink at all. The Paiwan share it at weddings, feasts and rites. Cups carved with the hundred-pacer snake belonged to chiefs and nobles, and commoners used plain ones.',
  },
  tags: ['台湾', '屏东', '台东', '高山族', '百步蛇', '木雕', '共饮', 'Taiwan', 'Pingtung', 'Taitung', 'wood carving', 'cup', 'hundred-pacer'],
  dimensions: [0.7, 0.07, 0.116], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  bar: {
    type: 'choice', options: ['open', 'solid'], default: 'open', affects: 'geometry',
    label: { zh: '横梁', en: 'Bar' },
    optionLabels: { open: { zh: '镂空双梁', en: 'Two open rails' }, solid: { zh: '整根实梁', en: 'One solid bar' } },
    describe: { zh: '上下两根梁中间镂空，握把也是空环；或一整根实梁，两头刻成蛇首。', en: 'Two rails with a gap between and looped grips, or one solid bar ending in snake heads.' },
  },
  length: {
    type: 'range', default: 0.7, min: 0.54, max: 0.78, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '全长', en: 'Length' },
    describe: { zh: '馆藏连杯长 54 至 78 厘米，65 至 75 厘米最常见。', en: 'Museum examples are 54 to 78 cm long, most often 65 to 75 cm.' },
  },
  carving: {
    type: 'choice', options: ['snake', 'plain'], default: 'snake', affects: 'geometry',
    label: { zh: '雕刻', en: 'Carving' },
    optionLabels: { snake: { zh: '百步蛇纹', en: 'Snake' }, plain: { zh: '素面', en: 'Plain' } },
    describe: { zh: '头目和贵族用的百步蛇纹，或平民用的素面。', en: 'The snake of chiefs and nobles, or the plain cup of commoners.' },
  },
  woodColor: { type: 'color', default: '#6f4029', label: { zh: '木色', en: 'Wood' }, describe: { zh: '杯身和握柄。', en: 'Cups and handles.' } },
  darkColor: { type: 'color', default: '#24150e', label: { zh: '刻纹', en: 'Carved pattern' }, describe: { zh: '菱形蛇纹的深色。', en: 'Dark diamonds of the snake.' } },
});

export type PaiwanLinkedCupParams = ParamValues<typeof params>;
export const presets = {
  snake: {},
  solid: { bar: 'solid', woodColor: '#8a5b38' },
  plain: { carving: 'plain', length: .6, woodColor: '#5d3a26' },
} satisfies Record<string, Partial<PaiwanLinkedCupParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  snake: { zh: '百步蛇连杯', en: 'Snake pattern' },
  solid: { zh: '实梁蛇首', en: 'Solid bar, snake heads' },
  plain: { zh: '素面连杯', en: 'Plain' },
};

// Half of each cup's length, its height, and the half width of the bar where it meets the cup.
const A = .066, H = .07, E = .016;

/** A diamond with hollowed sides. Its long points follow the bar, and the short corners are cut flat. */
function outline(tip: Point2, mid: Point2, corner: Point2): Point2[] {
  const q = [tip, mid, corner];
  const back = [...q].reverse();
  return [...q, ...back.map(([x, z]): Point2 => [-x, z]), ...q.map(([x, z]): Point2 => [-x, -z]), ...back.map(([x, z]): Point2 => [x, -z])];
}

export function createAsset(input: Partial<PaiwanLinkedCupParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('dark', p.darkColor).zone('shell', '#e9e2d0');
  const open = p.bar === 'open', L = p.length, cx = L * .26, end = L / 2;
  const outer = outline([A, E], [.034, .031], [.014, .058]), inner = outline([.053, .0035], [.0275, .0235], [.0085, .05]);
  const n = outer.length;
  const walls: Vector3Tuple[][] = [], inside: Vector3Tuple[][] = [], rims: Vector3Tuple[][] = [], floors: Vector3Tuple[][] = [], feet: Vector3Tuple[][] = [];
  for (const k of [-1, 1]) {
    const ring = (pts: Point2[], s: number, y: number) => pts.map(([x, z]): Vector3Tuple => [k * cx + x * s, y, z * s]);
    const rows = [ring(outer, .88, 0), ring(outer, 1, H), ring(inner, 1, H), ring(inner, .8, .012)];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      [walls, rims, inside].forEach((list, r) => list.push([rows[r]![j]!, rows[r]![i]!, rows[r + 1]![i]!, rows[r + 1]![j]!]));
      feet.push([[k * cx, 0, 0], rows[0]![i]!, rows[0]![j]!]);
      floors.push([[k * cx, .012, 0], rows[3]![j]!, rows[3]![i]!]);
    }
  }
  b.add('cups', quadMesh(walls), 'wood');
  b.add('cup_rims', quadMesh(rims), 'wood', { shade: 1.18 });
  b.add('cup_insides', combine([quadMesh(inside), triMesh(floors)]), 'wood', { shade: .72 });
  b.add('cup_feet', triMesh(feet), 'wood', { shade: .8 });
  // Bars and grips end inside the thick points of the cups, so nothing crosses the drink.
  const beam = (list: readonly (readonly [number, number, number, number])[]) => loft(list.map(([x, y, w, t]) => ({ at: [x, y, 0], rx: w, ry: t })), { rect: true, side: [0, 0, 1] });
  const near = cx - A + .008, low = cx - A * .88 + .008, far = cx + A - .008, farLow = cx + A * .88 - .008;
  if (open) {
    b.add('bar', combine([beam([[-near, H - .013, .0145, .011], [near, H - .013, .0145, .011]]), beam([[-low, .012, .012, .008], [low, .012, .012, .008]])]), 'wood');
    // Each grip runs out along the top, turns at the end and comes back below.
    b.add('grips', combine([-1, 1].map(k => beam([[farLow, .017, .0105, .007], [end - .022, .016, .0115, .007], [end - .0068, .024, .012, .0075], [end - .0068, .046, .012, .0075], [end - .022, .055, .0145, .0085], [end - .042, .0555, .013, .0085], [far, .055, .011, .0085]]
      .map(([x, y, w, t]) => [k * x!, y!, w!, t!] as const)))), 'wood');
  } else {
    b.add('bar', beam([[-near, .04, .014, .025], [-near * .6, .04, .0105, .02], [near * .6, .04, .0105, .02], [near, .04, .014, .025]]), 'wood');
    b.add('grips', combine([-1, 1].map(k => beam([[far, .044, .013, .017], [end - .05, .043, .012, .0145], [end - .04, .043, .0165, .0155], [end - .02, .041, .015, .0135], [end - .002, .034, .007, .006]].map(([x, y, w, t]) => [k * x!, y!, w!, t!] as const)))), 'wood');
  }
  if (p.carving === 'snake') {
    // The hundred-pacer is known by the chain of dark diamonds along its body.
    const marks: Vector3Tuple[][] = [], eyes: BufferGeometry[] = [], half = near - .022, m = 9;
    for (let i = 0; i < m; i++) {
      const x = half * (2 * (i + .5) / m - 1), w = half / m * .92;
      if (open) {
        const y = H - .002 + .0007, d = .0125;
        marks.push([[x - w, y, 0], [x, y, d], [x + w, y, 0], [x, y, -d]]);
      } else for (const k of [-1, 1]) {
        // The solid bar tapers towards the middle, so the marks follow its side.
        const side = (at: number) => k * ((Math.abs(at) < near * .6 ? .0105 : .0105 + .0035 * (Math.abs(at) - near * .6) / (near * .4)) + .0007);
        const q: Vector3Tuple[] = [[x - w, .04, side(x - w)], [x, .025, side(x)], [x + w, .04, side(x + w)], [x, .055, side(x)]];
        marks.push(k > 0 ? q : q.reverse());
      }
    }
    b.add('snake_pattern', quadMesh(marks), 'dark');
    for (const k of [-1, 1]) for (const z of [-1, 1]) {
      const eye = lathe([[0, -.0006], [.0034, -.0006], [.0026, .001], [0, .0013]], 6);
      eyes.push(open ? eye.translate(k * (end - .03), .0638, z * .0075) : eye.rotateX(z * Math.PI / 2).translate(k * (end - .031), .046, z * .0157));
    }
    b.add('snake_eyes', combine(eyes), 'shell');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
