/**
 * Mongolian knife set (蒙古刀): knife and chopsticks sharing one sheath, and a
 * fire steel, each hanging on its own chain or cord from a silver hanger on
 * the sash, shown as worn (tip down). Knife-and-chopstick sheaths also exist among the
 * Manchu, Han and Tibetans; what is characteristic is the full set with the
 * fire steel. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at the sheath tip (bottom-center), front faces +Z.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder,
  bladeOutline,
  box,
  combine,
  defineParams,
  extrudeFront,
  extrudeShape,
  lathe,
  lerp,
  loft,
  pipe,
  resolveParams,
  ring,
  rod,
  shapeFrom,
  surfaceRibbon,
  type AssetMeta,
  type Localized,
  type LoftSection,
  type ParamValues,
  type Point2,
  type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'mongolian-knife',
  version: '0.2.0',
  category: 'tools',
  ethnicGroups: ['mongol'],
  name: { zh: '蒙古刀', en: 'Mongolian knife set' },
  nativeName: 'ᠬᠢᠲᠤᠭ᠎ᠠ',
  summary: {
    zh: '刀筷同鞘的刀套与火镰配成一套，各用银链或丝绳垂在腰带的挂牌下，饰以银件；吃手把肉时用来割肉。',
    en: 'A knife-and-chopstick sheath and a fire steel worn as one set, each hanging from its own silver mount on the sash by a chain or silk cord; used to carve meat at meals.',
  },
  tags: ['tool', 'knife', 'chopsticks', 'fire-steel', 'silver', 'belt', 'adornment'],
  dimensions: [0.139, 0.531, 0.03],
  triangleBudget: 2000,
  etiquette: {
    zh: '递刀时刀柄朝向对方；不要用刀尖指人；不要用刀拨火或在火边削砍。',
    en: 'Hand a knife over handle first; never point the blade at anyone; never poke the fire with a knife or cut near the hearth.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 0.3,
    min: 0.24,
    max: 0.36,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '全长', en: 'Overall length' },
    describe: { zh: '从刀鞘底到刀柄顶的长度，馆藏一套为 29.8 厘米。', en: 'From the foot of the sheath to the top of the handle; 29.8 cm on a museum set.' },
  },
  knife: {
    type: 'choice',
    default: 'sheathed',
    options: ['sheathed', 'halfDrawn'],
    optionLabels: {
      sheathed: { zh: '入鞘', en: 'Sheathed' },
      halfDrawn: { zh: '半出鞘', en: 'Half drawn' },
    },
    affects: 'geometry',
    label: { zh: '刀', en: 'Knife' },
    describe: { zh: '刀完全插在鞘里，或拔出一半露出刀身。', en: 'Knife fully in the sheath, or pulled half out to show the blade.' },
  },
  chopsticks: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '筷子', en: 'Chopsticks' },
    describe: { zh: '与刀同插一鞘的一双筷子。', en: 'A pair of chopsticks in the same sheath as the knife.' },
  },
  flintSteel: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '火镰', en: 'Fire steel' },
    describe: {
      zh: '挂在刀旁的火镰：皮夹子底边镶一条弧形钢，里面装火石和火绒。',
      en: 'The fire steel hanging beside the knife: a leather pouch with a bowed steel along its lower edge, holding flint and tinder.',
    },
  },
  fittings: {
    type: 'choice',
    default: 'silver',
    options: ['silver', 'plain'],
    optionLabels: {
      silver: { zh: '银饰', en: 'Silver' },
      plain: { zh: '素面', en: 'Plain' },
    },
    affects: 'geometry',
    label: { zh: '装饰', en: 'Fittings' },
    describe: {
      zh: '银饰款的鞘口和鞘的下半截包錾花银皮，挂牌和火镰镶珊瑚；素面款是骨鞘底和细箍。',
      en: 'Silver sets have chased silver over the mouth and the lower sheath, and coral on the mounts; plain sets have a bone foot and thin bands.',
    },
  },
  hanging: {
    type: 'choice',
    default: 'chain',
    options: ['chain', 'cord'],
    optionLabels: {
      chain: { zh: '银链', en: 'Silver chain' },
      cord: { zh: '丝绳流苏', en: 'Silk cord and tassels' },
    },
    affects: 'geometry',
    label: { zh: '挂法', en: 'Hanging' },
    describe: {
      zh: '用长银链垂挂，或用丝绳垂挂，绳上打结、穿绿珠、坠一对长流苏。',
      en: 'Hung on long silver chains, or on silk cord with a knot, green beads and a pair of long tassels.',
    },
  },
  sheathColor: {
    type: 'color',
    default: '#3a2218',
    label: { zh: '刀鞘颜色', en: 'Sheath' },
    describe: { zh: '木质或皮质刀鞘的颜色。', en: 'Color of the wooden or leather sheath.' },
  },
  silverColor: {
    type: 'color',
    default: '#cfd2d6',
    label: { zh: '饰件颜色', en: 'Fittings' },
    describe: { zh: '银（或铜）饰件的颜色。', en: 'Color of the silver (or brass) fittings.' },
  },
  handleColor: {
    type: 'color',
    default: '#2a1d15',
    label: { zh: '刀柄颜色', en: 'Handle' },
    describe: { zh: '木、角或骨质刀柄的颜色。', en: 'Color of the wood, horn or bone handle.' },
  },
  khetColor: {
    type: 'color',
    default: '#6b4129',
    label: { zh: '火镰颜色', en: 'Fire steel pouch' },
    describe: { zh: '火镰皮夹的颜色。', en: 'Color of the fire steel’s leather pouch.' },
  },
});

export type MongolianKnifeParams = ParamValues<typeof params>;

export const presets = {
  silver: {},
  tasseled: { hanging: 'cord', sheathColor: '#1f1a1a', silverColor: '#a9a9a6' },
  brass: { silverColor: '#d4b25a' },
  ebony: { sheathColor: '#1f1814', handleColor: '#1a1411' },
  boneHandle: { fittings: 'plain', handleColor: '#e3d7bd', sheathColor: '#5a3a24' },
} satisfies Record<string, Partial<MongolianKnifeParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  silver: { zh: '银饰', en: 'Silver' },
  tasseled: { zh: '丝绳流苏', en: 'Cord and tassels' },
  brass: { zh: '黄铜饰', en: 'Brass' },
  ebony: { zh: '乌木', en: 'Ebony' },
  boneHandle: { zh: '骨柄素面', en: 'Bone, plain' },
};

// Laid out in meters for a sheathed knife 0.30 m long, then scaled.
const MOUTH = 0.214;
const RX = 0.0108;
const RZ = 0.0092;
/** The two belt hangers, and the height of the slot their chains leave from. */
const KNIFE_X = -0.0185;
const POUCH_X = 0.058;
const HANG_Y = 0.424;

const oval = (cx: number, cy: number, rx: number, ry: number, n: number): Point2[] =>
  Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Point2; });
/** Lower edge of the tinder pouch: a shallow bow, so that the steel meets the flint on a curve. */
const bow = (x: number, drop: number) => -drop * (1 - (x / 0.037) ** 2);

export function createAsset(input: Partial<MongolianKnifeParams> = {}) {
  const p = resolveParams(params, input);
  const silver = p.fittings === 'silver';
  const b = new AssetBuilder(meta.id)
    .zone('sheath', p.sheathColor)
    .zone('silver', p.silverColor)
    .zone('handle', p.handleColor)
    .zone('khet', p.khetColor)
    .zone('steel', '#8f959b')
    .zone('bone', '#e8dfc8')
    .zone('coral', '#c4472f')
    .zone('green', '#3f7d58')
    .zone('cord', '#8d7a34');

  // Sheath: a slim straight tube with a flat foot, open at the mouth.
  const at = (y: number, d = 0): LoftSection => ({ at: [0, y, 0], rx: RX + d, ry: RZ + d });
  // A metal sleeve gripping the outside of the sheath; its ends turn in to the wood.
  const tube = (y0: number, y1: number, d: number) => loft([at(y0, -0.0002), at(y0 + 0.0002, d), at(y1 - 0.0002, d), at(y1, -0.0002)], { sides: 8, capStart: false, capEnd: false });
  b.add('sheath', combine([pipe([at(0.003), at(MOUTH)], 0.0016, { sides: 8 }), loft([at(0.002), at(0.006)], { sides: 8 })]), 'sheath');
  if (silver) {
    b.add('sheath_chape', tube(0.002, 0.084, 0.0009), 'silver', { shade: 0.9 });
    b.add('sheath_foot', loft([at(0, 0.0014), at(0.0045, 0.0014)], { sides: 8 }), 'silver');
    b.add('sheath_mouth', tube(MOUTH - 0.03, MOUTH, 0.0009), 'silver', { shade: 0.9 });
    b.add('sheath_rims', combine([tube(0.081, 0.085, 0.0016), tube(MOUTH - 0.004, MOUTH + 0.0006, 0.0016)]), 'silver');
    // Leafy scrolls chased into the long chape and the mouth band.
    const skin: SurfacePoint = (u, y) => [Math.sin(u) * (RX + 0.0009), y, Math.cos(u) * (RZ + 0.0009)];
    const curl = (y: number, dir: number, back: number) => surfaceRibbon(skin, Array.from({ length: 7 }, (_, i) => {
      const q = (i / 6) * Math.PI * 1.75, k = 1 - i * 0.09;
      return [back + dir * (0.05 + Math.sin(q) * 0.52 * k), y - Math.cos(q) * 0.0085 * k] as [number, number];
    }), 0.0014, 0.0004);
    b.add('sheath_scrolls', combine([0, Math.PI].flatMap((back) => [
      ...[0.016, 0.033, 0.05, 0.067].map((y, i) => curl(y, i % 2 ? 1 : -1, back)), curl(MOUTH - 0.0165, 1, back),
    ])), 'silver', { shade: 0.62 });
  } else {
    b.add('sheath_foot', loft([at(0, 0.0008), at(0.012, 0.0008)], { sides: 8 }), 'bone');
    b.add('sheath_mouth', tube(MOUTH - 0.006, MOUTH, 0.0009), 'silver');
  }
  b.add('sheath_bands', combine([0.11, 0.146].map((y) => tube(y, y + (silver ? 0.007 : 0.005), 0.0011))), 'silver');
  // The ring sits on a lug at the mouth, on the side away from the cutting edge.
  const ringY = MOUTH - 0.017;
  b.add('sheath_lug', box([0.006, 0.012, 0.005], [-RX - 0.0025, ringY, 0]), 'silver');
  const loop = ring(0.0026, 0.0044, -0.0009, 0.0009, 6);
  loop.rotateX(Math.PI / 2).translate(KNIFE_X, ringY + 0.0035, 0);
  b.add('sheath_ring', loop, 'silver', { shade: 0.85 });

  // Knife: a straight handle as slim as its share of the mouth, partly sunk in the sheath.
  const lift = p.knife === 'halfDrawn' ? 0.1 : 0;
  const kx = -0.0024;
  const grip = (y: number, k = 1): LoftSection => ({ at: [kx, y + lift, 0], rx: 0.0062 * k, ry: 0.0068 * k });
  b.add('handle', loft([grip(0.196, 0.94), grip(0.24), grip(0.28, 1.04)], { sides: 8 }), 'handle');
  b.add('ferrule', loft([grip(0.189, 1), grip(0.197, 1)], { sides: 8 }), 'silver');
  b.add('pommel', loft(silver
    ? [grip(0.275, 1.16), grip(0.294, 1.2), grip(0.298, 0.95), grip(0.3, 0.45)]
    : [grip(0.278, 1.1), grip(0.298, 1.1), grip(0.3, 0.8)], { sides: 8 }), silver ? 'silver' : 'bone');
  if (lift > 0) {
    const blade = extrudeFront(bladeOutline({ length: 0.158, width: 0.0112, backStraight: 0.88, belly: 0.25 }), 0.0022);
    blade.rotateZ(Math.PI); // point down, edge toward +X
    blade.translate(kx, 0.191 + lift, 0);
    b.add('blade', blade, 'steel');
  }

  if (p.chopsticks) {
    b.add('chopsticks', combine([-1, 1].map((s) => rod([0.0064, 0.03, s * 0.0026], [0.0064, 0.284, s * 0.0026], 0.0016, 6, 0.0023))), 'bone');
    b.add('chopstick_caps', combine([-1, 1].map((s) => rod([0.0064, 0.279, s * 0.0026], [0.0064, 0.286, s * 0.0026], 0.0026, 5))), 'silver');
  }

  // A hanger on the sash: a leather strap folded over it, a small plate, a hinge and a slotted plate below.
  const hanger = (x: number, name: string) => {
    const y = HANG_Y;
    b.add(`${name}_strap`, loft([[0.044, 0.0022], [0.099, 0.0022], [0.106, -0.004], [0.106, -0.0115], [0.099, -0.0172], [0.058, -0.0172], [0.047, -0.0005]].map(([dy, z]) => ({
      at: [x, y + dy!, z!] as Vector3Tuple, rx: 0.0105, ry: 0.0011,
    })), { side: [1, 0, 0], rect: true }), 'khet');
    const lower = extrudeShape(shapeFrom(oval(x, y + 0.012, 0.025, 0.0185, 14), [oval(x, y + 0.001, 0.0125, 0.0036, 8).reverse()]), 0.003);
    lower.translate(0, 0, 0.0015);
    const heart: Point2[] = [[0, 0.069], [-0.009, 0.062], [-0.0165, 0.053], [-0.0175, 0.044], [-0.012, 0.037], [0.012, 0.037], [0.0175, 0.044], [0.0165, 0.053], [0.009, 0.062]];
    const upper = extrudeFront(heart.map(([px, py]) => [x + px, y + py] as Point2), 0.003);
    upper.translate(0, 0, 0.0045);
    b.add(`${name}_plates`, combine([lower, upper]), 'silver');
    b.add(`${name}_hinge`, rod([x - 0.014, y + 0.0335, 0.003], [x + 0.014, y + 0.0335, 0.003], 0.0036, 5), 'silver', { shade: 0.75 });
    if (silver) {
      const stone = (py: number, z: number, r0: number) => { const g = lathe([[r0, 0], [r0 * 0.75, 0.0022], [0, 0.003]], 6); return g.rotateX(Math.PI / 2).translate(x, y + py, z); };
      b.add(`${name}_stones`, combine([stone(0.0165, 0.003, 0.0044), stone(0.051, 0.006, 0.0038)]), 'coral');
    }
  };
  // From the slot down to the ring or the pouch: a silver chain, or a silk cord.
  const line = (x: number, y0: number, name: string) => {
    const top = HANG_Y + 0.0012;
    if (p.hanging === 'cord') {
      b.add(`${name}_cord`, loft([[top + 0.001, -0.003], [top, 0.0045], [top - 0.008, 0.005], [lerp(top, y0, 0.5), 0.002], [y0, 0]].map(([y, z]) => ({ at: [x, y!, z!] as Vector3Tuple, rx: 0.0017, ry: 0.0017 })), { sides: 4 }), 'cord');
      return;
    }
    const n = Math.round((top - y0) / 0.0155), step = (top - y0) / n;
    b.add(`${name}_chain`, combine(Array.from({ length: n + 1 }, (_, i) => (i % 2
      ? box([0.0016, step * 1.22, 0.0044], [x, y0 + step * i, 0])
      : box([0.0044, step * 1.22, 0.0016], [x, y0 + step * i, 0])))), 'silver', { shade: 0.88 });
  };
  hanger(KNIFE_X, 'knife_hanger');
  line(KNIFE_X, ringY + 0.006, 'knife');
  if (p.hanging === 'cord') {
    // A knot, two green beads and a pair of long silk tassels beside the sheath.
    const x = KNIFE_X - 0.016;
    b.add('tassel_cord', loft([[KNIFE_X, 0.345, 0.003], [KNIFE_X - 0.009, 0.336, 0.004], [x, 0.318, 0.004], [x, 0.296, 0.004]].map((q) => ({ at: q as Vector3Tuple, rx: 0.0015, ry: 0.0015 })), { sides: 4 }), 'cord');
    b.add('tassel_knot', combine([-1, 1].map((k) => { const g = ring(0.0018, 0.0056, -0.0014, 0.0014, 5); return g.rotateX(Math.PI / 2).translate(x + k * 0.0042, 0.2965, 0.004); })), 'cord');
    const bead = (cx: number, cy: number, r0: number) => lathe([[0, -r0], [r0 * 0.85, -r0 * 0.5], [r0 * 0.85, r0 * 0.5], [0, r0]], 5).translate(cx, cy, 0.004);
    b.add('tassel_beads', combine([bead(x - 0.0055, 0.289, 0.0042), bead(x + 0.0055, 0.289, 0.0042), bead(KNIFE_X, 0.36, 0.0046)]), 'green');
    b.add('tassels', combine([-1, 1].flatMap((s) => {
      const cx = x + s * 0.0055;
      return [
        rod([cx, 0.287, 0.004], [cx, 0.274, 0.004], 0.0022, 5, 0.0047),
        ...Array.from({ length: 5 }, (_, i) => { const q = (i / 5) * Math.PI * 2; return rod([cx + Math.cos(q) * 0.0028, 0.276, 0.004 + Math.sin(q) * 0.0028], [cx + Math.cos(q) * 0.0044, 0.128 + (i % 3) * 0.006, 0.004 + Math.sin(q) * 0.0044], 0.0019, 3, 0.0013); }),
      ];
    })), 'cord');
  }

  if (p.flintSteel) {
    // Tinder pouch: a leather wallet under a metal mount, with the steel let into its bowed lower edge.
    const [x, y] = [POUCH_X, 0.172];
    const xs = [-0.035, -0.0233, -0.0117, 0, 0.0117, 0.0233, 0.035];
    const shift = (pts: Point2[]) => pts.map(([px, py]) => [x + px, y + py] as Point2);
    hanger(x, 'pouch_hanger');
    line(x, y + 0.0422, 'pouch');
    const wallet = extrudeFront(shift([...xs.map((q) => [q, bow(q, 0.008)] as Point2), [0.031, 0.03], [0.015, 0.036], [-0.015, 0.036], [-0.031, 0.03]]), 0.011, { bevel: 0.0015 });
    b.add('khet', wallet, 'khet');
    const steel = extrudeFront(shift([...xs.map((q) => [q * 1.1, bow(q, 0.008) - 0.0075 + Math.abs(q) * 0.05] as Point2), ...xs.slice().reverse().map((q) => [q * 1.04, bow(q, 0.008) + 0.003] as Point2)]), 0.005);
    b.add('khet_striker', steel, 'steel');
    const eye = ring(0.0024, 0.0044, -0.0011, 0.0011, 6);
    b.add('khet_top_ring', eye.rotateX(Math.PI / 2).translate(x, y + 0.0395, 0), 'silver');
    if (silver) {
      const plate = extrudeFront(shift([[-0.03, 0.013], [0, 0.0085], [0.03, 0.013], [0.0275, 0.0285], [0.013, 0.034], [-0.013, 0.034], [-0.0275, 0.0285]]), 0.0018);
      b.add('khet_plate', plate.translate(0, 0, 0.0062), 'silver');
      const set = (q: number) => lathe([[0.0042, 0], [0.0034, 0.003], [0, 0.0045]], 6).rotateX(Math.PI / 2).translate(x + q, y + 0.0215, 0.0068);
      b.add('khet_corals', combine([set(-0.0185), set(0.0185)]), 'coral');
      b.add('khet_turquoise', set(0), 'green');
    }
  }

  b.scale(p.length / 0.3);
  b.centerOnGround({ x: false, z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
