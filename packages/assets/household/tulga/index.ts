/**
 * Hearth stand (火撑子, id `tulga`): the iron hearth stand at the center of the ger, which holds
 * the cauldron over the fire. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  createRandom,
  defineParams,
  extrudeShape,
  jitter,
  lathe,
  lerp,
  loft,
  resolveParams,
  ring,
  rock,
  rod,
  shapeFrom,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tulga',
  version: '0.2.0',
  category: 'household',
  ethnicGroups: ['mongol'],
  name: { zh: '火撑子', en: 'Hearth stand' },
  nativeName: 'ᠲᠤᠯᠭ᠎ᠠ',
  summary: {
    zh: '蒙古包正中的铁制火撑子，下面烧火，上面架锅煮茶做饭；火撑子和火是家庭延续的象征。',
    en: 'The iron hearth stand at the center of the ger, with the fire below and the cauldron on top; the hearth and its fire stand for the continuity of the family.',
  },
  tags: ['household', 'hearth', 'fire', 'iron', 'cauldron', 'ger-interior'],
  dimensions: [0.453, 0.618, 0.42],
  triangleBudget: 2000,
  etiquette: {
    zh: '敬火：不跨过火撑子和火，不用刀等尖物拨火，不往火里扔脏东西、不泼水，不把脚伸向火。',
    en: 'Respect the fire: never step over the hearth or the fire, never poke it with a knife or other blade, never throw rubbish or pour water into it, never point your feet at it.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  style: {
    type: 'choice',
    default: 'plain',
    options: ['plain', 'openwork'],
    optionLabels: {
      plain: { zh: '扁铁圈', en: 'Plain hoops' },
      openwork: { zh: '镂花', en: 'Openwork' },
    },
    affects: 'geometry',
    label: { zh: '式样', en: 'Style' },
    describe: {
      zh: '日常用的由扁铁圈和铁腿铆成；讲究的一种筒身镂花，下面带接灰的火撑台。',
      en: 'The everyday stand is flat iron hoops riveted to bars; finer ones have a pierced drum and stand in a footed tray that catches the ash.',
    },
  },
  rings: {
    type: 'range',
    default: 3,
    min: 1,
    max: 5,
    step: 1,
    affects: 'geometry',
    label: { zh: '铁圈数', en: 'Rings' },
    describe: {
      zh: '水平铁圈的道数。早期只有一道，后来多为三道，实物有一到六道。镂花式样固定为上下两道，这一项不起作用。',
      en: 'Number of horizontal iron rings. Early stands had one; three became the most typical, and surviving pieces have one to six. The openwork style always has two, so this has no effect on it.',
    },
  },
  legs: {
    type: 'range',
    default: 4,
    min: 3,
    max: 6,
    step: 1,
    affects: 'geometry',
    label: { zh: '支腿数', en: 'Legs' },
    describe: {
      zh: '连接铁圈、托住锅的支腿数。早期多为三腿，日常最常见四腿，六腿多见于富户。',
      en: 'Number of legs joining the rings and holding the cauldron. Early stands had three, four is the everyday norm, six belonged to wealthy households.',
    },
  },
  cauldron: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '铁锅', en: 'Cauldron' },
    describe: { zh: '架上一口盛着奶茶的圆肚大锅，锅肩挂着两只提环。', en: 'A round-bellied cauldron of milk tea on top, with two rings to lift it by.' },
  },
  fire: {
    type: 'choice',
    default: 'argal',
    options: ['argal', 'wood', 'none'],
    optionLabels: {
      argal: { zh: '牛粪火', en: 'Dung fire' },
      wood: { zh: '木柴火', en: 'Wood fire' },
      none: { zh: '无火', en: 'No fire' },
    },
    affects: 'geometry',
    label: { zh: '火', en: 'Fire' },
    describe: {
      zh: '草原上常用晒干的牛粪（阿日嘎拉）作燃料，也烧木柴。',
      en: 'On the steppe the usual fuel is dried cow dung; wood is also burned.',
    },
  },
  ironColor: {
    type: 'color',
    default: '#3b3936',
    label: { zh: '铁色', en: 'Iron' },
    describe: { zh: '火撑子铁件的颜色。', en: 'Color of the iron stand.' },
  },
  cauldronColor: {
    type: 'color',
    default: '#2c2a28',
    label: { zh: '锅的颜色', en: 'Cauldron' },
    describe: { zh: '铁锅的颜色（也可以是铜锅）。', en: 'Color of the cauldron (iron, or copper).' },
  },
});

export type TulgaParams = ParamValues<typeof params>;

export const presets = {
  iron: {},
  openwork: { style: 'openwork', ironColor: '#2f2d2b', cauldronColor: '#8a6a3c' },
  copperCauldron: { cauldronColor: '#a8643a' },
  rusty: { ironColor: '#5a3c2c' },
} satisfies Record<string, Partial<TulgaParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  iron: { zh: '铁', en: 'Iron' },
  openwork: { zh: '镂花火撑', en: 'Openwork' },
  copperCauldron: { zh: '铜锅', en: 'Copper cauldron' },
  rusty: { zh: '旧铁', en: 'Rusty' },
};

export function createAsset(input: Partial<TulgaParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('iron', p.ironColor)
    .zone('cauldron', p.cauldronColor)
    .zone('tea', '#e6d6b4')
    .zone('ash', '#4a4643')
    .zone('fuel', '#6b5233')
    .zone('flame_outer', '#e8742a')
    .zone('flame_inner', '#f6c343');
  const rng = createRandom(41);

  const H = 0.44; // top of the legs, where the pot rests
  const R = 0.17; // outside of the rings
  const T = 0.006;
  const nLegs = Math.round(p.legs);
  const S = nLegs === 5 ? 10 : nLegs === 4 ? 16 : 12; // so that every leg meets a corner of the rings
  const openwork = p.style === 'openwork';
  const base = openwork ? 0.15 : 0; // the ornate stand sits in a footed tray
  const angle = (k: number) => (k / nLegs) * Math.PI * 2 + Math.PI / nLegs;
  const polar = (a: number, r: number, y: number): Vector3Tuple => [r * Math.sin(a), y, r * Math.cos(a)];
  const tangent = (a: number): Vector3Tuple => [Math.cos(a), 0, -Math.sin(a)];

  // Legs: flat bars inside the rings, a curled foot below and an arm rising clear of the top ring.
  const rl = R - T - 0.0035;
  for (let k = 0; k < nLegs; k++) {
    const a = angle(k);
    const path: [number, number][] = openwork
      ? [[rl + 0.05, base + 0.004], [rl + 0.03, base + 0.01], [rl, base + 0.062], [rl, H + 0.002], [rl + 0.022, H + 0.034], [rl + 0.045, H + 0.038]]
      : [[rl + 0.04, 0.0012], [rl + 0.034, 0.022], [rl + 0.012, 0.052], [rl, 0.072], [rl, H + 0.004]];
    b.add(`leg_${k}`, loft(path.map(([r, y]) => ({ at: polar(a, r, y), rx: 0.0125, ry: 0.0035 })), { rect: true, side: tangent(a) }), 'iron', { shade: 1.08 });
  }

  const rivet = (a: number, y: number) => lathe([[0.0055, 0], [0, 0.0035]], 5).rotateX(Math.PI / 2).translate(0, y, R - 0.0004).rotateY(a);
  if (openwork) {
    // A drum of iron plates, each pierced with a leaf; solid margins run around it above and below.
    const [y0, y1] = [base + 0.045, base + 0.205];
    const half = R * Math.sin(Math.PI / S), depth = R * Math.cos(Math.PI / S) - T / 2, hh = (y1 - y0) / 2;
    const leaf: Point2[] = [[0, -0.05], [half * 0.62, -0.02], [half * 0.62, 0.02], [0, 0.05], [-half * 0.62, 0.02], [-half * 0.62, -0.02]];
    b.add('openwork', combine(Array.from({ length: S }, (_, i) => extrudeShape(shapeFrom([[-half, -hh], [half, -hh], [half, hh], [-half, hh]], [leaf.slice().reverse()]), T)
      .translate(0, (y0 + y1) / 2, depth).rotateY(((i + 0.5) / S) * Math.PI * 2))), 'iron', { shade: 0.95 });
    // Tray on four feet: it catches the ash and lifts the fire off the floor.
    b.add('tray', lathe([[0, base - 0.006], [0.2, base - 0.006], [0.264, base + 0.013], [0.26, base + 0.017], [0.198, base], [0, base]], 16), 'iron', { shade: 1.15 });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      b.add(`tray_leg_${k}`, loft([[0.196, base - 0.004], [0.204, 0.022], [0.224, 0.0034]].map(([r, y]) => ({ at: polar(a, r!, y!), rx: 0.011, ry: 0.0045 })), { rect: true, side: tangent(a) }), 'iron');
    }
  } else {
    // Narrow flat hoops, riveted to the outside of every leg.
    const nRings = Math.round(p.rings);
    const rivets: BufferGeometry[] = [];
    for (let i = 0; i < nRings; i++) {
      const y = nRings === 1 ? 0.31 : lerp(0.095, 0.32, i / (nRings - 1));
      b.add(`ring_${i}`, ring(R - T, R, y - 0.0115, y + 0.0115, S), 'iron', { shade: 0.92 });
      for (let k = 0; k < nLegs; k++) rivets.push(rivet(angle(k), y));
    }
    b.add('rivets', combine(rivets), 'iron', { shade: 1.35 });
  }

  // Ash bed
  const bed = base + (openwork ? 0.0002 : 0);
  b.add('ash', lathe([[0.146, bed], [0.12, bed + 0.012], [0.001, bed + 0.016]], 10), 'ash');

  if (p.fire !== 'none') {
    if (p.fire === 'argal') {
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + rng.range(-0.2, 0.2);
        const r = i === 6 ? 0.01 : rng.range(0.06, 0.082);
        const piece = rock(rng.range(0.036, 0.046), 70 + i, 0.4);
        piece.computeBoundingBox();
        piece.translate(r * Math.sin(a), bed + 0.008 - piece.boundingBox!.min.y, r * Math.cos(a));
        b.add(`argal_${i}`, piece, 'fuel', { shade: rng.range(0.8, 1.05) });
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI + 0.2;
        const [dx, dz] = [0.115 * Math.sin(a), 0.115 * Math.cos(a)];
        const y = bed + 0.028 + i * 0.022;
        b.add(`log_${i}`, rod([-dx, y, -dz], [dx, y, dz], 0.018, 6), 'fuel', { shade: 0.8 + 0.06 * i });
      }
    }
    // Flames: jittered cones, an outer orange layer and an inner yellow core
    const tall = (openwork ? 0.19 : 0.27) * (p.cauldron ? 1 : 1.25);
    const flames: [number, number, number, number][] = [
      [0, 0, 1, 0.055],
      [0.045, 0.025, 0.74, 0.042],
      [-0.042, 0.032, 0.66, 0.04],
      [0.016, -0.05, 0.78, 0.042],
      [-0.034, -0.032, 0.6, 0.036],
    ];
    flames.slice(0, openwork ? 3 : 5).forEach(([x, z, k, r], i) => {
      const h = k * tall, y = bed + 0.03;
      const outer = jitter(lathe([[r, y], [r * 0.8, y + h * 0.35], [r * 0.35, y + h * 0.7], [0.001, y + h]], 6), [0.008, 0.01, 0.008], 90 + i);
      outer.translate(x, 0, z);
      b.add(`flame_${i}`, outer, 'flame_outer');
      if (i < 3) {
        const inner = lathe([[r * 0.7, y], [r * 0.5, y + h * 0.3], [0.001, y + h * 0.62]], 5);
        inner.translate(x * 1.25, 0.004, z * 1.25 + (i ? 0.012 : 0.03));
        b.add(`flame_core_${i}`, inner, 'flame_inner');
      }
    });
  }

  if (p.cauldron) {
    // A round-bellied pot settles between the arms until its sides rest on them.
    const y = H;
    const seat = R - T - 0.004;
    b.add('cauldron', lathe([
      [0, y - 0.052], [0.1, y - 0.042], [seat, y], [0.204, y + 0.054], [0.21, y + 0.095], [0.168, y + 0.152], [0.196, y + 0.172], [0.194, y + 0.178],
      [0.158, y + 0.158], [0.2, y + 0.095], [0.193, y + 0.056], [0.094, y - 0.032], [0, y - 0.04],
    ], 16), 'cauldron');
    b.add('tea', lathe([[0.188, y + 0.112], [0, y + 0.114]], 16), 'tea');
    // Loose rings to lift it by, hanging from an eye on each shoulder.
    for (const s of [-1, 1] as const) {
      const name = s < 0 ? 'l' : 'r';
      b.add(`cauldron_eye_${name}`, box([0.016, 0.014, 0.014], [s * 0.21, y + 0.1, 0]), 'cauldron', { shade: 1.25 });
      const lug = ring(0.026, 0.033, -0.0032, 0.0032, 8);
      lug.rotateZ(Math.PI / 2 + s * 0.12).translate(s * 0.2195, y + 0.0705, 0);
      b.add(`cauldron_ring_${name}`, lug, 'cauldron', { shade: 1.4 });
    }
  }

  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
