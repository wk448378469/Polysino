/**
 * Roe-deer head hat (狍头皮帽) of the Oroqen: the whole skin of a roe deer’s
 * head, tanned and stretched over the crown so that its face lies above the
 * wearer’s own, with the ears and (for men) the antlers, on a hide band whose
 * fur-lined flaps turn down over the ears in deep cold.
 * Worn for warmth and as hunting disguise. Cultural notes: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the face (and the muzzle) facing +Z.
 * Shown on a neutral display head (`stand`).
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  hash2,
  lathe,
  lerp,
  loft,
  quadMesh,
  resolveParams,
  rod,
  surfaceFrame,
  surfaceRibbon,
  triMesh,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
  type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'roe-deer-hat',
  version: '0.3.1',
  category: 'adornment',
  ethnicGroups: ['oroqen'],
  name: { zh: '狍头皮帽', en: 'Roe-deer head hat' },
  summary: {
    zh: '鄂伦春族用整张狍子头皮做的帽子：保留口鼻、耳朵，男子的帽子还带着狍角，狍脸平贴在帽顶前面，眼窝用皮子补上，帽口一圈毛皮可以放下来护住耳朵和两腮。冬季御寒，打猎时还能伪装成狍子接近猎物。',
    en: 'The Oroqen hat made from the whole skin of a roe deer’s head: its face lies flat over the front of the crown, with the ears and, on men’s hats, the antlers; the eye holes are patched with hide, and a fur band around the rim turns down over the ears and cheeks. It keeps out the winter cold and lets a hunter pass for a roe deer.',
  },
  tags: ['adornment', 'hat', 'roe-deer', 'fur', 'hunting', 'disguise', 'ich'],
  dimensions: [0.248, 0.818, 0.298],
  etiquette: {
    zh: '这是猎人的帽子和鄂伦春族服饰，不要做成怪物的头或滑稽道具。',
    en: 'A hunter’s hat and part of Oroqen dress: do not turn it into a monster’s head or a joke prop.',
  },
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  antlers: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '狍角', en: 'Antlers' },
    describe: {
      zh: '只有公狍长角，角短、三叉、没有眉叉。成年男子多戴带角的，妇女和孩子多戴无角或小角的。',
      en: 'Only bucks grow antlers: short, three-pointed, with no brow tine. Grown men mostly wear antlered hats; women and children wear hats without antlers or with small ones.',
    },
  },
  antlerMaterial: {
    type: 'choice',
    default: 'antler',
    options: ['antler', 'fur'],
    optionLabels: {
      antler: { zh: '真狍角', en: 'Real antlers' },
      fur: { zh: '毛皮软角', en: 'Soft fur horns' },
    },
    affects: 'geometry',
    label: { zh: '角的做法', en: 'Antler material' },
    describe: {
      zh: '多数用真狍角；内蒙古博物院一件用毛皮包成两根短直的软角。关掉狍角时不起作用。',
      en: 'Most hats carry real antlers. One in the Inner Mongolia Museum has two short, straight horns sewn from fur. No effect when antlers are off.',
    },
  },
  flaps: {
    type: 'choice',
    default: 'up',
    options: ['up', 'down'],
    optionLabels: {
      up: { zh: '翻起', en: 'Turned up' },
      down: { zh: '放下', en: 'Down' },
    },
    affects: 'geometry',
    label: { zh: '帽耳', en: 'Ear flaps' },
    describe: {
      zh: '帽口缝一圈 10–15 厘米宽的毛皮，平时翻上去，严寒时放下，护住耳朵、两腮和后颈。',
      en: 'A 10–15 cm fur band sewn around the rim is worn turned up, and let down in hard cold to cover the ears, cheeks and back of the neck.',
    },
  },
  embroidery: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '额前云纹', en: 'Brow scroll' },
    describe: {
      zh: '帽圈正中贴一块黑皮，绣云卷纹。帽耳翻起时被毛皮遮住，放下才看得见。',
      en: 'A black hide patch with a cloud scroll on the middle of the band. The fur hides it while the flaps are turned up.',
    },
  },
  stand: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '展示头模', en: 'Display head' },
    describe: { zh: '中性的展示用头模和底座。用在角色身上时关掉。', en: 'A neutral display head and base. Turn it off to fit the hat on a character.' },
  },
  furColor: {
    type: 'color',
    default: '#a87d50',
    label: { zh: '狍毛', en: 'Fur' },
    describe: {
      zh: '冬毛灰褐、黄褐；夏毛棕红（鄂伦春人叫「红杠子」）。',
      en: 'Winter coat grey-brown to tawny; summer coat reddish brown.',
    },
  },
  darkColor: {
    type: 'color',
    default: '#2b2420',
    label: { zh: '鼻头、眼睛', en: 'Nose and eyes' },
    describe: { zh: '鼻端、眼睛和饰块黑皮的颜色。', en: 'Color of the nose, the eyes and the black appliqué.' },
  },
  brimColor: {
    type: 'color',
    default: '#6f675c',
    label: { zh: '帽耳毛皮', en: 'Fur band' },
    describe: { zh: '帽口那圈毛皮（狍皮或猞猁皮）的颜色。', en: 'Color of the fur band at the rim (roe deer or lynx).' },
  },
  accentColor: {
    type: 'color',
    default: '#9b8b72',
    label: { zh: '云纹线', en: 'Scroll' },
    describe: { zh: '额前云卷纹绣线的颜色。', en: 'Color of the embroidered cloud scroll.' },
  },
  antlerColor: {
    type: 'color',
    default: '#8a6f55',
    label: { zh: '角', en: 'Antlers' },
    describe: { zh: '狍角的颜色。', en: 'Color of the antlers.' },
  },
  standColor: {
    type: 'color',
    default: '#d3ccbf',
    label: { zh: '头模', en: 'Display head' },
    describe: { zh: '展示头模和底座的颜色。', en: 'Color of the display head and base.' },
  },
});

export type RoeDeerHatParams = ParamValues<typeof params>;

export const presets = {
  winter: {},
  deepCold: { antlers: false, flaps: 'down', furColor: '#8b7660', brimColor: '#5c5146' },
  softHorns: { antlerMaterial: 'fur', furColor: '#b58a55', brimColor: '#7b7d7a' },
  summer: { furColor: '#9c5c36', brimColor: '#d9d2c4' },
  child: { antlers: false, furColor: '#a06a42' },
} satisfies Record<string, Partial<RoeDeerHatParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  winter: { zh: '冬毛', en: 'Winter coat' },
  deepCold: { zh: '严寒护耳', en: 'Flaps down' },
  softHorns: { zh: '毛皮软角', en: 'Soft fur horns' },
  summer: { zh: '夏毛', en: 'Summer coat' },
  child: { zh: '儿童款', en: 'Child’s' },
};

// Display head: an ellipsoid centered at HC (same proportions as other headwear).
const HC = 0.46;
const HY = 0.11;
const RX = 0.078;
const RZ = 0.095;
const KZ = RZ / RX;
/** The hat rides a little above the middle of the head. */
const HB = HC + 0.02;

type Ring = (angle: number) => Vector3Tuple[];
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Angle from the front (+Z), folded so that left and right match. */
const side = (a: number) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
/** A point around the head: angle from the front, radius on the x axis, height. */
const around = (a: number, r: number, y: number): Vector3Tuple => [Math.sin(a) * r, HB + y, Math.cos(a) * r * KZ];
/** Sweep a closed cross-section (listed outward side first, bottom to top) around the head. */
const ringOf = (section: Ring, n: number) => quadMesh(Array.from({ length: n }, (_, i) => {
  const [p, q] = [section((i / n) * Math.PI * 2), section((((i + 1) % n) / n) * Math.PI * 2)];
  return p.map((c, k) => { const m = (k + 1) % p.length; return [c, q[k]!, q[m]!, p[m]!]; });
}).flat());

/**
 * The deer's face lies on the front of the crown: brow between the antlers,
 * cheeks at the sides, and a blunt muzzle that only just clears the wearer's
 * forehead. (u: angle from the front, v: 0 at the edge of the skin, 1 on top.)
 */
const skinAt = (u: number, v: number): Vector3Tuple => {
  const t = (v * Math.PI) / 2, a = side(u);
  const [x, y, z] = around(u, (RX + 0.019) * Math.max(0, Math.cos(t)) ** 0.8, 0.022 + 0.108 * Math.sin(t));
  const snout = (1 - smooth(0.2, 0.75, a)) * (v < 0.22 ? 0.8 + 0.2 * (v / 0.22) : (1 - (v - 0.22) / 0.78) ** 1.4);
  const socket = Math.exp(-(((a - 0.62) / 0.16) ** 2) - ((v - 0.37) / 0.13) ** 2);
  return [x * (1 - 0.05 * socket), y, z + 0.034 * snout - 0.006 * socket];
};

export function createAsset(input: Partial<RoeDeerHatParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('fur', p.furColor)
    .zone('dark', p.darkColor)
    .zone('brim', p.brimColor)
    .zone('accent', p.accentColor)
    .zone('antler', p.antlerColor)
    .zone('white', '#e9e3d6')
    .zone('stand', p.standColor);

  const lifted = (u: number, v: number, lift: number): Vector3Tuple => {
    const { p: q, normal } = surfaceFrame(skinAt, u, v);
    return [q.x + normal.x * lift, q.y + normal.y * lift, q.z + normal.z * lift];
  };
  /** A patch down the middle of the face; each row gives v and its half width in radians. */
  const surfaceStrip = (rows: [number, number][], lift: number) => quadMesh(rows.slice(1).flatMap(([v1, w1], i) => {
    const [v0, w0] = rows[i]!;
    return [-1, 0].map((k) => [lifted(k * w1, v1, lift), lifted((k + 1) * w1, v1, lift), lifted((k + 1) * w0, v0, lift), lifted(k * w0, v0, lift)]);
  }));

  if (p.stand) {
    const prof: Point2[] = [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const t = -Math.PI / 2 + (i / 6) * Math.PI;
      // The wider upper head supports the inside of the hide band.
      const radius = i >= 3 ? RX + 0.008 : RX;
      return [radius * Math.cos(t), HC + HY * Math.sin(t)] as Point2;
    });
    const head = lathe(prof, 8);
    head.translate(0, -HC, 0).scale(1, 1, KZ).translate(0, HC, 0);
    b.add('display_head', head, 'stand');
    b.add('display_neck', lathe([[0, HC - 0.17], [0.034, HC - 0.17], [0.032, HC - 0.08]], 8), 'stand', { shade: 0.92 });
    b.add('display_post', lathe([[0.012, 0.02], [0.012, HC - 0.17]], 6), 'stand', { shade: 0.8 });
    b.add('display_base', lathe([[0, 0], [0.075, 0], [0.075, 0.012], [0.05, 0.02], [0, 0.021]], 10), 'stand', { shade: 0.85 });
  }

  // The head skin: an outer face, a lining a little inside it, and the turned edge between them.
  const N = 24, V = [0, 0.1, 0.22, 0.36, 0.5, 0.66, 0.82, 1];
  const ang = (i: number) => ((i % N) / N) * Math.PI * 2;
  const lining = (u: number, v: number): Vector3Tuple => { const t = (v * Math.PI) / 2; return around(u, (RX + 0.009) * Math.max(0, Math.cos(t)) ** 0.8, 0.022 + 0.1 * Math.sin(t)); };
  const shell: Vector3Tuple[][] = [];
  for (let i = 0; i < N; i++) {
    const [a, c] = [ang(i), ang(i + 1)];
    for (let k = 1; k < V.length; k++) shell.push([skinAt(a, V[k - 1]!), skinAt(c, V[k - 1]!), skinAt(c, V[k]!), skinAt(a, V[k]!)]);
    shell.push([lining(a, 0), lining(c, 0), skinAt(c, 0), skinAt(a, 0)]);
  }
  for (let i = 0; i < N; i += 2) {
    const [a, m, c] = [ang(i), ang(i + 1), ang(i + 2)];
    shell.push([lining(a, 0), lining(a, 0.5), lining(m, 0.5), lining(m, 0)], [lining(m, 0), lining(m, 0.5), lining(c, 0.5), lining(c, 0)]);
    shell.push([lining(a, 0.5), lining(a, 1), lining(m, 1), lining(m, 0.5)], [lining(m, 0.5), lining(m, 1), lining(c, 1), lining(c, 0.5)]);
  }
  b.add('head_skin', quadMesh(shell), 'fur');
  b.add('face_blaze', surfaceStrip([[0.93, 0.2], [0.72, 0.26], [0.5, 0.21], [0.34, 0.15], [0.24, 0.12]], 0.0012), 'fur', { shade: 0.8 });
  b.add('nose', surfaceStrip([[0.235, 0.12], [0.16, 0.15], [0.07, 0.1], [0.015, 0.05]], 0.0012), 'dark');

  // The eye holes are filled from behind: a long dark slot that slants down
  // toward the nose, with a pale edge showing most at its lower end.
  for (const s of [-1, 1] as const) {
    const name = s < 0 ? 'l' : 'r';
    const oval = (k: number, slip: number, lift: number) => {
      const at = (i: number): Vector3Tuple => {
        const q = (i / 10) * Math.PI * 2, [x, y] = [Math.cos(q) * k - slip, Math.sin(q) * k];
        return lifted(s * (0.6 + x * 0.125 - y * 0.054), 0.37 + x * 0.055 + y * 0.045, lift);
      };
      const mid = lifted(s * 0.6, 0.37, lift + 0.0014);
      return triMesh(Array.from({ length: 10 }, (_, i) => (s > 0 ? [mid, at(i), at((i + 1) % 10)] : [mid, at((i + 1) % 10), at(i)])));
    };
    b.add(`eye_patch_${name}`, oval(1.1, 0.1, 0.002), 'white');
    b.add(`eye_${name}`, oval(1, 0, 0.0032), 'dark');
  }

  // Ears: a narrow root, a cupped leaf leaning out, a pale inside and a dark tip.
  for (const s of [-1, 1] as const) {
    const name = s < 0 ? 'l' : 'r';
    const rows: [number, number, number][] = [[-0.012, 0.012, 0.004], [0.022, 0.019, 0.011], [0.06, 0.026, 0.012], [0.095, 0.02, 0.008], [0.118, 0.01, 0.003], [0.13, 0.002, 0]];
    const place = (g: BufferGeometry) => g.rotateX(-0.12).rotateY(s * 0.3).rotateZ(-s * 0.5).translate(s * 0.063, HB + 0.092, -0.012);
    const leaf = (k: number, z: number, from: number, to: number, back: boolean) => quadMesh(rows.slice(from, to).flatMap(([y0, w0, c0], i) => {
      const [y1, w1, c1] = rows[from + i + 1]!;
      const p = (x: number, y: number, c: number): Vector3Tuple => [x * k, y, z + (x === 0 ? -c : 0)];
      const quads = [[p(-w0, y0, c0), p(0, y0, c0), p(0, y1, c1), p(-w1, y1, c1)], [p(0, y0, c0), p(w0, y0, c0), p(w1, y1, c1), p(0, y1, c1)]];
      return back ? quads.map((q) => q.reverse()) : quads;
    }));
    const edge = (from: number, to: number) => quadMesh(rows.slice(from, to).flatMap(([y0, w0], i) => {
      const [y1, w1] = rows[from + i + 1]!;
      return [1, -1].map((e) => { const q: Vector3Tuple[] = [[e * w0, y0, 0], [e * w0, y0, -0.004], [e * w1, y1, -0.004], [e * w1, y1, 0]]; return e > 0 ? q : q.reverse(); });
    }));
    b.add(`ear_${name}`, place(combine([leaf(1, 0, 0, 3, false), leaf(1, -0.004, 0, 3, true), edge(0, 3)])), 'fur', { shade: 0.95 });
    b.add(`ear_tip_${name}`, place(combine([leaf(1, 0, 3, 5, false), leaf(1, -0.004, 3, 5, true), edge(3, 5)])), 'fur', { shade: 0.45 });
    b.add(`ear_inside_${name}`, place(leaf(0.62, 0.0006, 1, 3, false)), 'white', { shade: 0.85 });
  }

  // Antlers: three points and no brow tine. They stand on the brow in front of the ears and spread like a lyre.
  if (p.antlers && p.antlerMaterial === 'fur') {
    // Two rolls of fur, close together and blunt at the tip.
    for (const s of [-1, 1] as const) b.add(`fur_horn_${s < 0 ? 'l' : 'r'}`, loft(([[0.02, 0.104, 0.036, 0.0105], [0.023, 0.14, 0.03, 0.0115], [0.026, 0.185, 0.024, 0.011], [0.032, 0.222, 0.02, 0.0105], [0.034, 0.23, 0.019, 0.006]] as const).map(([x, y, z, r]) => ({
      at: [s * x, HB + y, z] as Vector3Tuple, rx: r, ry: r,
    })), { sides: 7 }), 'fur', { shade: 0.88 });
  } else if (p.antlers) {
    for (const s of [-1, 1] as const) {
      const name = s < 0 ? 'l' : 'r';
      const at = (x: number, y: number, z: number): Vector3Tuple => [s * x, HB + y, z];
      b.add(`antler_burr_${name}`, rod(at(0.028, 0.108, 0.042), at(0.03, 0.128, 0.04), 0.017, 7, 0.0145), 'antler', { shade: 0.8 });
      const beam = loft([
        { at: at(0.029, 0.118, 0.041), rx: 0.012, ry: 0.012 }, { at: at(0.036, 0.165, 0.034), rx: 0.0105, ry: 0.0105 },
        { at: at(0.05, 0.225, 0.02), rx: 0.0092, ry: 0.0092 }, { at: at(0.066, 0.27, 0.008), rx: 0.0082, ry: 0.0082 },
        { at: at(0.07, 0.305, 0.004), rx: 0.006, ry: 0.006 }, { at: at(0.064, 0.338, 0.006), rx: 0.002, ry: 0.002 },
      ], { sides: 6 });
      b.add(`antler_beam_${name}`, beam, 'antler');
      const tine = (pts: Vector3Tuple[], r0: number) => loft(pts.map((q, i) => ({ at: q, rx: lerp(r0, 0.0018, i / (pts.length - 1)), ry: lerp(r0, 0.0018, i / (pts.length - 1)) })), { sides: 5 });
      b.add(`antler_front_tine_${name}`, tine([at(0.049, 0.222, 0.021), at(0.056, 0.248, 0.045), at(0.06, 0.285, 0.06)], 0.0078), 'antler');
      b.add(`antler_back_tine_${name}`, tine([at(0.066, 0.268, 0.009), at(0.058, 0.28, -0.014), at(0.046, 0.292, -0.03)], 0.0068), 'antler');
      // Rough beads around the lower beam.
      b.add(`antler_beads_${name}`, combine(Array.from({ length: 5 }, (_, i) => {
        const k = i / 4, q = i * 2.4, r = 0.0105 - 0.001 * k;
        const c = at(lerp(0.031, 0.044, k) + Math.cos(q) * r, lerp(0.135, 0.2, k), lerp(0.039, 0.026, k) + Math.sin(q) * r);
        return box([0.005, 0.008, 0.005], c);
      })), 'antler', { shade: 0.85 });
    }
  }

  // The hide band that carries the skin. Let down, it arches over the face and hangs past the ears and nape.
  const down = p.flaps === 'down';
  const hem = (u: number) => {
    const a = side(u);
    if (!down) return -0.012 - 0.022 * smooth(0.5, 1.3, a);
    return -0.028 - 0.122 * smooth(0.72, 1.15, a) + 0.05 * smooth(1.75, 2.5, a);
  };
  const flare = (u: number, y: number) => RX + 0.013 + (down ? 0.012 * smooth(0, 0.14, -y) : 0);
  const bandAt = (u: number, y: number) => around(u, flare(u, y), y);
  const M = 28;
  b.add('hide_band', ringOf((a) => {
    const y = hem(a), mid = (y + 0.03) / 2;
    const inner = (h: number) => around(a, flare(a, h) - 0.006, h);
    return [bandAt(a, y), bandAt(a, mid), bandAt(a, 0.03), inner(0.03), inner(mid), inner(y)];
  }, M), 'brim', { shade: 1.12 });

  // Fur: a deep ruff wrapped around the face when turned up, a narrow edging when let down.
  const tuft = (a: number, k: number) => (hash2(Math.round((a / (Math.PI * 2)) * M) % M, k, 17) - 0.5);
  b.add('fur_band', ringOf((a) => {
    const w = side(a);
    const [y, r, h] = down ? [hem(a) - 0.002, 0.009, 0.011] : [0.012 + 0.022 * smooth(0.45, 1.2, w), 0.017 + 0.007 * smooth(0.3, 1, w), 0.021 + 0.012 * smooth(0.45, 1.2, w)];
    const base = flare(a, y) + (down ? -0.003 : 0.006);
    return Array.from({ length: 6 }, (_, k) => {
      const q = -Math.PI / 2 + (k / 6) * Math.PI * 2, rough = k > 0 && k < 5 ? 1 + tuft(a, k) * 0.6 : 1;
      return around(a, base + Math.cos(q) * r * rough, y + Math.sin(q) * h * rough);
    });
  }, M), 'brim');

  // Black hide cut into a cloud scroll, sewn to the middle of the band above the wearer's brow.
  if (p.embroidery && down) {
    const band: SurfacePoint = (a, y) => bandAt(a, y);
    const U = [-0.56, -0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42];
    const low = (a: number) => -0.02 + 0.014 * (Math.abs(a) / 0.56) ** 2;
    const on = (a: number, y: number) => around(a, flare(a, y) + 0.0014, y);
    const patch = U.map((a): Vector3Tuple[] => [on(a, low(a)), on(a + 0.14, low(a + 0.14)), on(a + 0.14, 0.02), on(a, 0.02)]);
    const scroll = [-1, 1].flatMap((s) => [
      surfaceRibbon(band, Array.from({ length: 10 }, (_, i) => {
        const q = Math.PI * (1.5 - i * 0.22), k = 1 - i * 0.07;
        return [s * (0.2 + Math.cos(q) * 0.125 * k), 0.003 + Math.sin(q) * 0.0125 * k] as [number, number];
      }), 0.0028, 0.0026),
      surfaceRibbon(band, [[s * 0.2, -0.0095], [s * 0.1, -0.012], [0, -0.0155]], 0.0028, 0.0026),
      surfaceRibbon(band, [[s * 0.34, 0.013], [s * 0.42, 0.005], [s * 0.49, 0.009]], 0.0028, 0.0026),
    ]);
    b.add('brow_scroll', combine(scroll), 'accent');
    b.add('brow_patch', quadMesh(patch), 'dark');
  }

  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
