/**
 * Lele cart (勒勒车), the big-wheeled wooden ox/camel cart of the steppe.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center of the footprint, shafts point +Z.
 */
import { CircleGeometry, CylinderGeometry, type Mesh, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  defineParams,
  extrudeShape,
  lathe,
  lerp,
  loft,
  resolveParams,
  ring,
  rod,
  shapeFrom,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'lele-cart',
  version: '0.2.0',
  category: 'vehicles',
  ethnicGroups: ['mongol'],
  name: { zh: '勒勒车', en: 'Lele cart' },
  nativeName: 'ᠬᠠᠰᠠᠭ ᠲᠡᠷᠭᠡ',
  summary: {
    zh: '高轮木车，以牛或骆驼牵引，用于迁徙时运送蒙古包、家什和水。',
    en: 'High-wheeled wooden cart drawn by oxen or camels, used to move gers, household goods and water between pastures.',
  },
  tags: ['vehicle', 'cart', 'wood', 'nomad', 'migration', 'steppe'],
  dimensions: [1.96, 1.622, 4.044],
  triangleBudget: 3000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  type: {
    type: 'choice',
    default: 'open',
    options: ['open', 'covered', 'water'],
    optionLabels: {
      open: { zh: '敞车', en: 'Open bed' },
      covered: { zh: '篷车', en: 'Covered (hooded)' },
      water: { zh: '水车', en: 'Water barrel' },
    },
    affects: 'geometry',
    label: { zh: '车型', en: 'Cart type' },
    describe: {
      zh: '敞车装载家什；篷车带拱形毡篷，可坐人或存放贵重物品；水车载大木水桶。',
      en: 'Open bed for goods; covered cart with an arched felt hood for people or valuables; water cart with a large wooden barrel.',
    },
  },
  cargo: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '载物', en: 'Cargo' },
    describe: {
      zh: '敞车上捆扎的毡卷和彩绘木箱（只对敞车有效）。',
      en: 'Tied felt bundles and a painted chest on the open bed (open cart only).',
    },
  },
  wheelSize: {
    type: 'range',
    default: 1.5,
    min: 1.2,
    max: 1.6,
    step: 0.05,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '车轮直径', en: 'Wheel diameter' },
    describe: {
      zh: '勒勒车以车轮高大著称，便于过草地、沼泽和雪地。',
      en: 'Lele carts are known for tall wheels that roll over grass, marsh and snow.',
    },
  },
  spokes: {
    type: 'range',
    default: 18,
    min: 16,
    max: 22,
    step: 1,
    affects: 'geometry',
    label: { zh: '辐条数', en: 'Spokes' },
    describe: {
      zh: '每个车轮的木辐条数。传统做法是六段车辋、十八根辐条（「六辋十八辐」），呼伦贝尔一带也有 17–21 根的。',
      en: 'Wooden spokes per wheel. The traditional wheel has six felloes and eighteen spokes; around Hulunbuir 17 to 21 are also found.',
    },
  },
  shafts: {
    type: 'choice',
    default: 'ground',
    options: ['ground', 'propped'],
    optionLabels: {
      ground: { zh: '车辕着地', en: 'Shafts on the ground' },
      propped: { zh: '木棍支起', en: 'Propped level' },
    },
    affects: 'geometry',
    label: { zh: '停放方式', en: 'Parked' },
    describe: {
      zh: '卸套后，车辕前端直接放在地上（车身前倾），或临时用一根木棍支平。',
      en: 'Unhitched, the shaft tips rest on the ground (the cart tilts forward), or a stick props them level.',
    },
  },
  woodColor: {
    type: 'color',
    default: '#a9784a',
    label: { zh: '木色', en: 'Wood' },
    describe: { zh: '车身木料（多为桦木）的颜色。', en: 'Color of the wooden frame, usually birch.' },
  },
  coverColor: {
    type: 'color',
    default: '#e8e0cc',
    label: { zh: '毡篷颜色', en: 'Felt' },
    describe: { zh: '篷车毡篷和毡卷的颜色。', en: 'Color of the felt hood and felt bundles.' },
  },
  accentColor: {
    type: 'color',
    default: '#b8402c',
    label: { zh: '彩绘颜色', en: 'Paint' },
    describe: { zh: '木箱和篷车小门的漆色。', en: 'Paint on the chest and the hood’s small door.' },
  },
  ropeColor: {
    type: 'color',
    default: '#6e5c47',
    label: { zh: '绳索颜色', en: 'Ropes' },
    describe: { zh: '捆货绳和水桶箍的颜色。', en: 'Color of the cargo ropes and barrel hoops.' },
  },
});

export type LeleCartParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  weathered: { woodColor: '#8a7058', coverColor: '#cfc4ad', accentColor: '#8a3a2a', ropeColor: '#4f4334' },
  painted: { woodColor: '#c0562d', accentColor: '#2f5fa8' },
} satisfies Record<string, Partial<LeleCartParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  weathered: { zh: '旧车', en: 'Weathered' },
  painted: { zh: '彩漆', en: 'Painted' },
};

/** One of the six bent felloes of a wheel, centered on angle zero. */
function felloe(rOut: number, rIn: number): Point2[] {
  const N = 4;
  const arc = (r: number) => Array.from({ length: N + 1 }, (_, i) => {
    const a = ((i / N - 0.5) * Math.PI) / 3;
    return [r * Math.cos(a), r * Math.sin(a)] as Point2;
  });
  return [...arc(rOut), ...arc(rIn).reverse()];
}

export function createAsset(input: Partial<LeleCartParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('felt', p.coverColor)
    .zone('paint', p.accentColor)
    .zone('rope', p.ropeColor)
    .zone('shadow', '#2a221b');

  const Rw = p.wheelSize / 2;
  const spokes = Math.round(p.spokes);
  const railX = 0.42;
  const hubIn = 0.49; // inner end of the hub, just clear of the axle saddle
  const hubLen = 0.4;
  const wheelX = hubIn + hubLen / 2;
  const zBack = -1.1;
  const zBed = 0.9;
  const zTip = 3.1; // each shaft is one 4.2 m pole from tail to tip
  const railY = Rw + 0.2;
  const shaftX = (z: number) => lerp(railX, 0.34, (z - zBack) / (zTip - zBack));

  // Wheels: six felloes, eighteen spokes and a barrel-shaped hub, thicker inside.
  for (const side of [-1, 1] as const) {
    const s = side < 0 ? 'l' : 'r';
    for (let k = 0; k < 6; k++) {
      const g = extrudeShape(shapeFrom(felloe(Rw, Rw - 0.085)), 0.065);
      g.rotateZ(((k + 0.5) * Math.PI) / 3).rotateY(Math.PI / 2).translate(side * wheelX, Rw, 0);
      b.add(`felloe_${s}${k}`, g, 'wood', { shade: k % 2 ? 0.8 : 0.88 });
    }
    const hub = lathe([[0, 0], [0.147, 0], [0.147, 0.05], [0.155, 0.2], [0.12, hubLen], [0, hubLen]], 10);
    hub.rotateZ(-side * Math.PI / 2).translate(side * hubIn, Rw, 0);
    b.add(`wheel_hub_${s}`, hub, 'wood', { shade: 0.75 });
    for (let i = 0; i < spokes; i++) {
      const a = ((i + 0.5) / spokes) * Math.PI * 2;
      const at = (r: number): Vector3Tuple => [side * wheelX, Rw + r * Math.sin(a), r * Math.cos(a)];
      b.add(`wheel_spoke_${s}${i}`, rod(at(0.14), at(Rw - 0.075), 0.022, 4), 'wood', { shade: 0.95 });
    }
    const end = side * (hubIn + hubLen + 0.09);
    b.add(`linchpin_${s}`, box([0.025, 0.17, 0.025], [side * (hubIn + hubLen + 0.0125), Rw, 0]), 'wood', { shade: 0.6 });
    b.add(`axle_end_${s}`, rod([side * (hubIn + hubLen - 0.02), Rw, 0], [end, Rw, 0], 0.04, 6), 'wood', { shade: 0.7 });
    // Saddle block that joins the axle to the cart frame.
    b.add(`axle_saddle_${s}`, box([0.1, 0.16, 0.34], [side * shaftX(0), Rw + 0.085, 0]), 'wood', { shade: 0.78 });
  }
  b.add('axle', box([2 * hubIn + 0.02, 0.1, 0.1], [0, Rw, 0]), 'wood', { shade: 0.7 });

  // Two long poles: bed frame and shafts in one, tied by nine through-tenoned crossbars.
  for (const side of [-1, 1] as const) {
    const s = side < 0 ? 'l' : 'r';
    const at = (z: number): Vector3Tuple => [side * shaftX(z), railY, z];
    b.add(`shaft_${s}`, rod(at(zBack), at(zTip), 0.052, 6, 0.036), 'wood');
  }
  for (let i = 0; i < 9; i++) {
    const z = lerp(zBack + 0.08, zBed + 0.12, i / 8);
    b.add(`crossbar_${i}`, box([2 * shaftX(z) + 0.15, 0.045, 0.05], [0, railY, z]), 'wood', { shade: 0.85 });
  }

  // Curved ox yoke, laid over the shaft tips and tied on with hide thongs.
  const zYoke = zTip - 0.14;
  const yx = shaftX(zYoke);
  b.add('yoke', loft(([-1.22, -1, -0.5, 0, 0.5, 1, 1.22] as const).map((t) => ({
    at: [t * yx, railY + 0.068 + 0.13 * Math.max(0, 1 - t * t), zYoke] as Vector3Tuple, rx: 0.034, ry: 0.036,
  })), { sides: 6, side: [0, 0, 1] }), 'wood', { shade: 0.8 });
  for (const side of [-1, 1] as const) {
    b.add(`yoke_thong_${side < 0 ? 'l' : 'r'}`, box([0.05, 0.15, 0.09], [side * yx, railY + 0.034, zYoke]), 'rope');
  }
  if (p.shafts === 'propped') {
    b.add('prop', rod([0, 0, zTip - 0.7], [0, railY + 0.18, zYoke - 0.01], 0.028, 5), 'wood', { shade: 0.7 });
  }

  const deckY = railY + 0.042;
  const bedLen = zBed - zBack;
  const bedZ = (zBed + zBack) / 2;

  if (p.type !== 'covered') {
    // Slatted deck
    for (let i = 0; i < 5; i++) {
      b.add(`deck_${i}`, box([0.13, 0.036, bedLen], [(i - 2) * 0.15, railY + 0.038, bedZ]), 'wood', { shade: 0.95 });
    }
  }

  if (p.type === 'open') {
    // Eight uprights carry the two side rails.
    for (const side of [-1, 1] as const) {
      const s = side < 0 ? 'l' : 'r';
      const top = (z: number): Vector3Tuple => [side * (shaftX(z) + 0.04), railY + 0.36, z];
      for (let i = 0; i < 4; i++) {
        const z = lerp(zBack + 0.18, zBed - 0.12, i / 3);
        b.add(`stake_${s}${i}`, rod([side * shaftX(z), railY, z], top(z), 0.022, 4), 'wood', { shade: 0.92 });
      }
      b.add(`side_rail_${s}`, rod(top(zBack + 0.02), top(zBed + 0.04), 0.028, 5), 'wood');
    }
    if (p.cargo) {
      const top = railY + 0.055;
      const roll = lathe([[0, -0.33], [0.22, -0.33], [0.22, 0.33], [0, 0.33]], 8).rotateZ(Math.PI / 2).translate(0, top + 0.2, -0.62);
      b.add('felt_roll', roll, 'felt', { shade: 0.95 });
      b.add('felt_bundle', box([0.66, 0.35, 0.55], [0, top + 0.174, -0.05]), 'felt', { shade: 0.88 });
      b.add('chest', box([0.6, 0.38, 0.4], [0, top + 0.189, 0.55]), 'paint');
      b.add('chest_lid', box([0.64, 0.05, 0.44], [0, top + 0.404, 0.55]), 'paint', { shade: 0.8 });
      [-0.18, 0.18].forEach((x, i) => {
        b.add(`roll_rope_${i}`, ring(0.21, 0.232, -0.014, 0.014, 8).rotateZ(Math.PI / 2).translate(x, top + 0.2, -0.62), 'rope');
        b.add(`bundle_rope_${i}`, box([0.028, 0.362, 0.574], [x, top + 0.18, -0.05]), 'rope');
      });
    }
  }

  if (p.type === 'covered') {
    // Floor, arched felt hood along Z, closed back, small painted door at the front
    b.add('floor', box([2 * railX + 0.2, 0.04, bedLen], [0, deckY + 0.02, bedZ]), 'wood', { shade: 0.9 });
    const r = railX + 0.08;
    const hoodY = deckY + 0.35;
    const hood = new CylinderGeometry(r, r, bedLen - 0.1, 8, 1, true, Math.PI / 2, Math.PI);
    hood.rotateX(Math.PI / 2);
    hood.translate(0, hoodY, bedZ);
    b.add('hood', hood, 'felt');
    b.add('hood_wall_l', box([0.03, 0.35, bedLen - 0.1], [-r + 0.015, deckY + 0.175, bedZ]), 'felt', { shade: 0.9 });
    b.add('hood_wall_r', box([0.03, 0.35, bedLen - 0.1], [r - 0.015, deckY + 0.175, bedZ]), 'felt', { shade: 0.9 });
    const endBack = new CircleGeometry(r, 8, 0, Math.PI);
    endBack.rotateY(Math.PI);
    endBack.translate(0, hoodY, zBack + 0.05);
    b.add('hood_back', endBack, 'felt', { shade: 0.85 });
    b.add('hood_back_low', box([2 * r, 0.35, 0.03], [0, deckY + 0.175, zBack + 0.05]), 'felt', { shade: 0.85 });
    const endFront = new CircleGeometry(r, 8, 0, Math.PI);
    endFront.translate(0, hoodY, zBed - 0.05);
    b.add('hood_front', endFront, 'felt', { shade: 0.85 });
    b.add('hood_front_low', box([2 * r, 0.35, 0.03], [0, deckY + 0.175, zBed - 0.05]), 'felt', { shade: 0.85 });
    b.add('hood_door', box([0.4, 0.55, 0.02], [0, deckY + 0.3, zBed - 0.03]), 'paint');
    [-0.5, 0.1].forEach((z, i) =>
      b.add(`hood_band_${i}`, loft(Array.from({ length: 9 }, (_, k) => {
        const a = (k / 8) * Math.PI; // same facets as the hood
        return { at: [(r + 0.004) * Math.cos(a), hoodY + (r + 0.004) * Math.sin(a), z] as Vector3Tuple, rx: 0.025, ry: 0.008 };
      }), { rect: true, side: [0, 0, 1] }), 'rope'),
    );
  }

  if (p.type === 'water') {
    const barrel = lathe(
      [[0.001, -0.62], [0.36, -0.62], [0.43, -0.3], [0.45, 0], [0.43, 0.3], [0.36, 0.62], [0.001, 0.62]],
      10,
    );
    barrel.rotateX(Math.PI / 2);
    const by = railY + 0.055 + 0.46;
    barrel.translate(0, by, bedZ);
    b.add('barrel', barrel, 'wood', { shade: 0.8 });
    [-0.42, 0, 0.42].forEach((z, i) => {
      const br = z ? 0.404 : 0.45; // barrel radius under this hoop
      const hoop = ring(br - 0.012, br + 0.014, z - 0.025, z + 0.025, 10);
      hoop.rotateX(Math.PI / 2);
      hoop.translate(0, by, bedZ);
      b.add(`barrel_hoop_${i}`, hoop, 'rope');
    });
    b.add('barrel_bung', rod([0, by + 0.44, bedZ], [0, by + 0.52, bedZ], 0.05, 6), 'wood', { shade: 0.6 });
    b.add('barrel_tap', rod([0, by - 0.2, bedZ - 0.6], [0, by - 0.2, bedZ - 0.72], 0.025, 5), 'wood', { shade: 0.6 });
  }

  if (p.shafts === 'ground') {
    // Tip the whole cart forward about the axle until the shaft tips touch
    // the ground. Wheels are circles around the axle, so they stay planted.
    const a = railY - 0.036 - Rw; // underside of the shaft tip, relative to the axle
    const r0 = Math.hypot(a, zTip);
    const tilt = Math.acos((-Rw + 0.004) / r0) - Math.atan2(zTip, a);
    for (const c of b.group.children) {
      const g = (c as Mesh).geometry;
      g.translate(0, -Rw, 0).rotateX(tilt).translate(0, Rw, 0);
    }
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
