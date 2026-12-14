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
  version: '0.1.0',
  category: 'vehicles',
  ethnicGroups: ['mongol'],
  name: { zh: '勒勒车', en: 'Lele cart' },
  nativeName: 'ᠬᠠᠰᠠᠭ ᠲᠡᠷᠭᠡ',
  summary: {
    zh: '高轮木车，以牛或骆驼牵引，用于迁徙时运送蒙古包、家什和水。',
    en: 'High-wheeled wooden cart drawn by oxen or camels, used to move gers, household goods and water between pastures.',
  },
  tags: ['vehicle', 'cart', 'wood', 'nomad', 'migration', 'steppe'],
  dimensions: [1.75, 1.75, 3.9],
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
    default: 1.4,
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

function circle(r: number, n: number): Point2[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [r * Math.cos(a), r * Math.sin(a)] as Point2;
  });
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
  const bedY = Rw + 0.08; // top of the axle / underside of the rails
  const railX = 0.45;
  const wheelX = 0.7;
  const zBack = -1.1;
  const zBed = 0.9;
  const zTip = 2.6;

  // Wheels: rim (annulus extruded along X), hub, spokes
  for (const side of [-1, 1] as const) {
    const s = side < 0 ? 'l' : 'r';
    const sides = Math.max(16, spokes + 4);
    const rim = extrudeShape(shapeFrom(circle(Rw, sides), [circle(Rw - 0.08, sides).reverse()]), 0.08);
    rim.rotateY(Math.PI / 2);
    rim.translate(side * wheelX, Rw, 0);
    b.add(`wheel_rim_${s}`, rim, 'wood', { shade: 0.85 });
    b.add(`wheel_hub_${s}`, rod([side * (wheelX - 0.16), Rw, 0], [side * (wheelX + 0.14), Rw, 0], 0.12, 8), 'wood', {
      shade: 0.75,
    });
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      const inner: Vector3Tuple = [side * wheelX, Rw + 0.11 * Math.sin(a), 0.11 * Math.cos(a)];
      const outer: Vector3Tuple = [side * wheelX, Rw + (Rw - 0.07) * Math.sin(a), (Rw - 0.07) * Math.cos(a)];
      b.add(`wheel_spoke_${s}${i}`, rod(inner, outer, 0.022, 4), 'wood', { shade: 0.9 });
    }
  }
  b.add('axle', rod([-wheelX - 0.18, Rw, 0], [wheelX + 0.18, Rw, 0], 0.05, 6), 'wood', { shade: 0.7 });

  // Two long rails that run the full bed and continue forward as shafts
  for (const side of [-1, 1] as const) {
    const s = side < 0 ? 'l' : 'r';
    const back: Vector3Tuple = [side * railX, bedY + 0.05, zBack];
    const front: Vector3Tuple = [side * railX, bedY + 0.05, zBed];
    const tip: Vector3Tuple = [side * 0.3, bedY + 0.05, zTip];
    b.add(`rail_${s}`, rod(back, front, 0.05, 4), 'wood');
    b.add(`shaft_${s}`, rod(front, tip, 0.045, 4, 0.035), 'wood');
  }
  [zBack + 0.05, -0.6, -0.1, 0.4, zBed - 0.05].forEach((z, i) =>
    b.add(`crossbar_${i}`, box([2 * railX + 0.1, 0.07, 0.07], [0, bedY + 0.05, z]), 'wood', { shade: 0.85 }),
  );
  // Yoke bar at the shaft tips, and a prop stick so the cart stands level unhitched
  b.add('yoke', box([0.9, 0.06, 0.08], [0, bedY + 0.1, zTip - 0.12]), 'wood', { shade: 0.8 });
  if (p.shafts === 'propped') {
    b.add('prop', rod([0, 0, zTip - 0.45], [0, bedY + 0.08, zTip - 0.15], 0.03, 4), 'wood', { shade: 0.7 });
  }

  const deckY = bedY + 0.1;
  const bedLen = zBed - zBack;
  const bedZ = (zBed + zBack) / 2;

  if (p.type !== 'covered') {
    // Slatted deck
    for (let i = 0; i < 5; i++) {
      const x = -railX + 0.05 + (i * (2 * railX - 0.1)) / 4;
      b.add(`deck_${i}`, box([0.14, 0.03, bedLen], [x, deckY + 0.015, bedZ]), 'wood', { shade: 0.95 });
    }
  }

  if (p.type === 'open') {
    // Low side ladders
    for (const side of [-1, 1] as const) {
      const s = side < 0 ? 'l' : 'r';
      [zBack + 0.1, bedZ, zBed - 0.1].forEach((z, i) =>
        b.add(`stake_${s}${i}`, rod([side * railX, deckY, z], [side * railX, deckY + 0.35, z], 0.025, 4), 'wood'),
      );
      b.add(`side_rail_${s}`, rod([side * railX, deckY + 0.35, zBack + 0.05], [side * railX, deckY + 0.35, zBed - 0.05], 0.025, 4), 'wood');
    }
    if (p.cargo) {
      const top = deckY + 0.03;
      const roll = new CylinderGeometry(0.22, 0.22, 0.8, 7);
      roll.rotateZ(Math.PI / 2);
      roll.translate(0, top + 0.22, -0.6);
      b.add('felt_roll', roll, 'felt', { shade: 0.95 });
      b.add('felt_bundle', box([0.8, 0.35, 0.55], [0, top + 0.175, -0.05]), 'felt', { shade: 0.88 });
      b.add('chest', box([0.62, 0.38, 0.4], [0, top + 0.19, 0.55]), 'paint');
      b.add('chest_lid', box([0.66, 0.05, 0.44], [0, top + 0.405, 0.55]), 'paint', { shade: 0.8 });
      for (const [i, z] of [-0.6, -0.05].entries()) {
        b.add(`cargo_rope_${i}`, box([0.84, 0.025, 0.03], [0, top + (i === 0 ? 0.445 : 0.355), z]), 'rope');
      }
    }
  }

  if (p.type === 'covered') {
    // Floor, arched felt hood along Z, closed back, small painted door at the front
    b.add('floor', box([2 * railX + 0.1, 0.04, bedLen], [0, deckY + 0.02, bedZ]), 'wood', { shade: 0.9 });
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
      b.add(`hood_band_${i}`, ring(r, r + 0.015, z - 0.025, z + 0.025, 8, 0).rotateX(Math.PI / 2).translate(0, hoodY, 0), 'rope'),
    );
  }

  if (p.type === 'water') {
    const barrel = lathe(
      [[0.001, -0.62], [0.36, -0.62], [0.43, -0.3], [0.45, 0], [0.43, 0.3], [0.36, 0.62], [0.001, 0.62]],
      10,
    );
    barrel.rotateX(Math.PI / 2);
    const by = deckY + 0.03 + 0.45;
    barrel.translate(0, by, bedZ);
    b.add('barrel', barrel, 'wood', { shade: 0.8 });
    [-0.42, 0, 0.42].forEach((z, i) => {
      const hoop = ring(0.43, 0.465, z - 0.025, z + 0.025, 10);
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
    const a = bedY + 0.05 - 0.035 - Rw; // underside of the shaft tip, relative to the axle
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
