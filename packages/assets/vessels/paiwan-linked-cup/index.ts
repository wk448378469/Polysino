import { Quaternion, Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, loft, quadMesh, resolveParams, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'paiwan-linked-cup', version: '0.4.1', category: 'vessels', ethnicGroups: ['gaoshan'],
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
    type: 'choice', options: ['open', 'solid', 'twined'], default: 'open', affects: 'geometry',
    label: { zh: '横梁', en: 'Bar' },
    optionLabels: { open: { zh: '镂空双梁', en: 'Two open rails' }, solid: { zh: '整根实梁', en: 'One solid bar' }, twined: { zh: '双蛇绞缠', en: 'Two twined snakes' } },
    describe: { zh: '上下两根梁中间镂空，握把也是空环；或一整根实梁，两头刻成蛇首；或两条蛇绞在一起，握把刻成人像。', en: 'Two rails with a gap between and looped grips, one solid bar ending in snake heads, or two snakes twined together with grips carved as people.' },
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
  solid: { bar: 'solid', woodColor: '#5a3626' },
  twined: { bar: 'twined', length: .74, woodColor: '#4f382a', darkColor: '#1d1410' },
  plain: { carving: 'plain', length: .6, woodColor: '#5d3a26' },
} satisfies Record<string, Partial<PaiwanLinkedCupParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  snake: { zh: '百步蛇连杯', en: 'Snake pattern' },
  solid: { zh: '实梁蛇首', en: 'Solid bar, snake heads' },
  twined: { zh: '双蛇绞缠', en: 'Twined snakes' },
  plain: { zh: '素面连杯', en: 'Plain' },
};

// Half of each cup's length, its height, and the half width of the bar where it meets the cup.
const A = .066, H = .07, E = .017;

/** A diamond with hollowed sides. Its long points follow the bar, and the short corners are cut flat. */
function outline(...q: Point2[]): Point2[] {
  const back = [...q].reverse();
  return [...q, ...back.map(([x, z]): Point2 => [-x, z]), ...q.map(([x, z]): Point2 => [-x, -z]), ...back.map(([x, z]): Point2 => [x, -z])];
}

export function createAsset(input: Partial<PaiwanLinkedCupParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wood', p.woodColor).zone('dark', p.darkColor).zone('shell', '#e9e2d0');
  const open = p.bar === 'open', L = p.length, cx = L * .26, end = L / 2;
  const outer = outline([A, E], [.041, .0205], [.022, .034], [.0145, .058]), inner = outline([.0605, .0118], [.0385, .015], [.0165, .0302], [.0095, .0525]);
  const n = outer.length;
  const walls: Vector3Tuple[][] = [], inside: Vector3Tuple[][] = [], rims: Vector3Tuple[][] = [], floors: Vector3Tuple[][] = [], feet: Vector3Tuple[][] = [];
  for (const k of [-1, 1]) {
    const ring = (pts: Point2[], s: number, y: number) => pts.map(([x, z]): Vector3Tuple => [k * cx + x * s, y, z * s]);
    const rows = [ring(outer, .9, 0), ring(outer, 1, H), ring(inner, 1, H), ring(inner, .86, .009)];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      [walls, rims, inside].forEach((list, r) => list.push([rows[r]![j]!, rows[r]![i]!, rows[r + 1]![i]!, rows[r + 1]![j]!]));
      feet.push([[k * cx, 0, 0], rows[0]![i]!, rows[0]![j]!]);
      floors.push([[k * cx, .009, 0], rows[3]![j]!, rows[3]![i]!]);
    }
  }
  b.add('cups', quadMesh(walls), 'wood');
  b.add('cup_rims', quadMesh(rims), 'wood', { shade: 1.18 });
  b.add('cup_insides', combine([quadMesh(inside), triMesh(floors)]), 'wood', { shade: .72 });
  b.add('cup_feet', triMesh(feet), 'wood', { shade: .8 });
  // Bars and grips end inside the thick points of the cups, so nothing crosses the drink.
  const beam = (list: readonly (readonly [number, number, number, number])[]) => loft(list.map(([x, y, w, t]) => ({ at: [x, y, 0], rx: w, ry: t })), { rect: true, side: [0, 0, 1] });
  const near = cx - A + .0055, low = cx - A * .9 + .004, far = cx + A - .0055, farLow = cx + A * .9 - .004;
  if (open) {
    b.add('bar', combine([beam([[-near, H - .013, .0145, .011], [near, H - .013, .0145, .011]]), beam([[-low, .012, .012, .008], [low, .012, .012, .008]])]), 'wood');
    // Each grip runs out along the top, turns at the end and comes back below.
    b.add('grips', combine([-1, 1].map(k => beam([[farLow, .017, .0105, .007], [end - .022, .016, .0115, .007], [end - .0068, .024, .012, .0075], [end - .0068, .046, .012, .0075], [end - .022, .055, .0145, .0085], [end - .042, .0555, .013, .0085], [far, .055, .011, .0085]]
      .map(([x, y, w, t]) => [k * x!, y!, w!, t!] as const)))), 'wood');
  } else if (p.bar === 'solid') {
    b.add('bar', beam([[-near, .038, .0145, .024], [near, .038, .0145, .024]]), 'wood');
    // The grip runs level, then the top is cut down at a slant to the snake's snout.
    b.add('grips', combine([-1, 1].map(k => beam([[far, .044, .0145, .018], [end - .052, .045, .0135, .0165], [end - .046, .045, .0155, .0175], [end - .012, .029, .0115, .011], [end - .0038, .021, .0065, .0055]].map(([x, y, w, t]) => [k * x!, y!, w!, t!] as const)))), 'wood');
  }
  if (p.bar === 'twined') {
    // One snake: its head lies on the flank of the left cup, the body winds once
    // around its twin and the tail runs into the point of the right cup.
    const reach = near - .012, turns = 12;
    const body: [Vector3Tuple, number, number][] = [
      [[-cx + .0235, .05, .0455], .0045, .0035], [[-cx + .031, .0505, .0385], .0095, .0065], [[-cx + .0425, .049, .0315], .0112, .0085], [[-cx + .054, .046, .0265], .0085, .0085],
      ...Array.from({ length: turns + 1 }, (_, i): [Vector3Tuple, number, number] => {
        const x = reach * (2 * i / turns - 1), q = Math.PI * x / reach, w = i < 2 ? .0115 + i * .0014 : i > turns - 3 ? .0145 - (i - turns + 3) * .0022 : .0145;
        return [[x, .037 - .014 * Math.sin(q), -.0172 * Math.cos(q)], w, w];
      }),
      [[near - .0005, .037, .0085], .0052, .0052],
    ];
    const at = body.map(([q]) => new Vector3(...q));
    /** Point j of the eight around ring i, lifted by g. The top is 6, the front 0 and the back 4. */
    const skin = (i: number, j: number, g = 1) => {
      const t = at[Math.min(at.length - 1, i + 1)]!.clone().sub(at[Math.max(0, i - 1)]!).normalize();
      const side = new Vector3(0, 0, 1).addScaledVector(t, -t.z).normalize(), up = t.clone().cross(side), c = j * Math.PI / 4;
      return at[i]!.clone().addScaledVector(side, body[i]![1] * g * Math.cos(c)).addScaledVector(up, body[i]![2] * g * Math.sin(c));
    };
    const pair = (make: () => BufferGeometry) => combine([make(), make().rotateY(Math.PI)]);
    b.add('bar', pair(() => loft(body.map(([q, rx, ry]) => ({ at: q, rx, ry })), { sides: 8, side: [0, 0, 1] })), 'wood');
    if (p.carving === 'snake') {
      const net: Vector3Tuple[][] = [];
      for (let i = 3; i < body.length - 2; i++) for (const j of [0, 4, 6]) {
        const lift = 1.05, a0 = skin(i, j, lift), a1 = skin(i + 1, j, lift), mid = at[i]!.clone().add(at[i + 1]!).multiplyScalar(.5);
        for (const k of [-1, 1]) {
          const w = skin(i, j + k, lift).add(skin(i + 1, j + k, lift)).multiplyScalar(.5);
          // Pulled in a little, so the wood shows as lines between the scales.
          const c = a0.clone().add(a1).add(w).divideScalar(3), tri = [a0, a1, w].map(v => v.clone().lerp(c, .14));
          const out = tri[1]!.clone().sub(tri[0]!).cross(tri[2]!.clone().sub(tri[0]!)).dot(c.clone().sub(mid)) > 0;
          net.push((out ? tri : tri.reverse()).map((v): Vector3Tuple => [v.x, v.y, v.z]));
        }
      }
      b.add('snake_pattern', pair(() => triMesh(net)), 'dark');
      b.add('snake_eyes', pair(() => combine([5, 7].map(j => {
        const v = skin(2, j, .93).lerp(skin(1, j, .93), .4), n = v.clone().sub(at[2]!.clone().lerp(at[1]!, .4)).normalize();
        return lathe([[0, -.001], [.0024, -.001], [.0018, .0008], [0, .0011]], 6).applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), n)).translate(v.x, v.y, v.z);
      }))), 'shell');
    }
    // Each grip is a person lying face up: legs at the cup, then folded arms and the head.
    const span = end - far, along = (f: number) => far + span * f;
    b.add('grips', pair(() => combine([
      loft(([[0, .013, .011], [.36, .0145, .0115], [.42, .0175, .013], [.52, .0145, .0115], [.66, .0205, .014], [.71, .0185, .013], [.745, .0085, .0085], [.79, .0095, .009], [.84, .0145, .0125], [.94, .0135, .012], [1, .007, .0065]] as const)
        .map(([f, w, t]) => ({ at: [along(f), .037, 0] as Vector3Tuple, rx: w, ry: t })), { sides: 8, side: [0, 0, 1] }),
      ...[-1, 1].map(k => loft([[.69, .0185, .040, .0048], [.55, .0165, .0445, .0042], [.59, .003, .0508, .0034]].map(([f, z, y, w]) => ({ at: [along(f!), y!, k * z!] as Vector3Tuple, rx: w!, ry: w! })), { sides: 5, side: [0, 1, 0] })),
      loft([[.95, .0485, .0016], [.875, .0505, .003]].map(([f, y, w]) => ({ at: [along(f!), y!, 0] as Vector3Tuple, rx: w!, ry: .0028 })), { sides: 4, side: [0, 0, 1] }),
    ])), 'wood');
    const line = (f0: number, f1: number, z0: number, z1: number, y0: number, y1 = y0): Vector3Tuple[] => [[along(f0), y0, z1], [along(f1), y1, z1], [along(f1), y1, z0], [along(f0), y0, z0]];
    // Eyes and mouth follow the slope of the face on either side of the nose.
    const face = (f0: number, f1: number, z0: number, z1: number, top: number) => line(f0, f1, z0, z1, top).map(([x, y, z]): Vector3Tuple => [x, y - .363 * Math.abs(z), z]);
    b.add('grip_lines', pair(() => quadMesh([line(.05, .37, -.0011, .0011, .0484, .0488), ...[-1, 1].flatMap(k => [face(.905, .925, k * .0055 - .002, k * .0055 + .002, .0495), face(.855, .866, Math.min(0, k * .0035), Math.max(0, k * .0035), .0498)])])), 'dark');
  } else if (p.carving === 'snake') {
    // The hundred-pacer is known by the chain of dark diamonds along its body.
    const marks: Vector3Tuple[][] = [], eyes: BufferGeometry[] = [], half = near - .022, m = 9;
    for (let i = 0; i < m; i++) {
      const x = half * (2 * (i + .5) / m - 1), w = half / m * .92;
      if (open) {
        const y = H - .002 + .0007, d = .0125;
        marks.push([[x - w, y, 0], [x, y, d], [x + w, y, 0], [x, y, -d]]);
      } else for (const k of [-1, 1]) {
        const side = k * .0152;
        const q: Vector3Tuple[] = [[x - w, .038, side], [x, .02, side], [x + w, .038, side], [x, .056, side]];
        marks.push(k > 0 ? q : q.reverse());
      }
    }
    b.add('snake_pattern', quadMesh(marks), 'dark');
    for (const k of [-1, 1]) for (const z of [-1, 1]) {
      const eye = lathe([[0, -.0006], [.0034, -.0006], [.0026, .001], [0, .0013]], 6);
      eyes.push(open ? eye.translate(k * (end - .03), .0638, z * .0075) : eye.rotateX(z * Math.PI / 2).translate(k * (end - .037), .044, z * .0145));
    }
    b.add('snake_eyes', combine(eyes), 'shell');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
