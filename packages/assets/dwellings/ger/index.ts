/**
 * Ger (蒙古包), the felt-covered lattice-wall dwelling of Mongolian herders.
 * Cultural notes and sources: ./culture.md
 *
 * Exterior model. Meters, Y up, origin at bottom-center, door faces +Z
 * (in a scene, +Z should point south or south-east).
 */
import { LatheGeometry, Vector2, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  defineParams,
  lathe,
  resolveParams,
  ring,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'ger',
  version: '0.1.0',
  category: 'dwellings',
  ethnicGroups: ['mongol'],
  name: { zh: '蒙古包', en: 'Ger (Mongolian yurt)' },
  nativeName: 'ᠭᠡᠷ',
  summary: {
    zh: '可拆装的毡包住所：哈那墙架、乌尼椽、陶脑天窗，外覆毛毡与帆布。',
    en: 'Portable felt dwelling: lattice walls, roof poles and a crown ring under felt and canvas.',
  },
  tags: ['dwelling', 'nomad', 'felt', 'steppe', 'yurt', 'unesco-ich'],
  dimensions: [6.3, 3.3, 6.4],
  triangleBudget: 5000,
  etiquette: {
    zh: '门朝南或东南；进门不踩门槛；包内西侧为男、东侧为女，正对门的北侧是尊位。',
    en: 'Door faces south or south-east; never step on the threshold; inside, west is the men’s side, east the women’s, and the north (opposite the door) is the place of honor.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  walls: {
    type: 'range',
    default: 5,
    min: 4,
    max: 12,
    step: 1,
    affects: 'geometry',
    label: { zh: '哈那数', en: 'Wall sections' },
    describe: {
      zh: '哈那（网格墙架）片数决定蒙古包大小：4 片约 5 米直径，5 片约 6 米，8 片以上多为大型包。',
      en: 'Number of lattice wall sections; sets the size: 4 is about 5 m across, 5 about 6 m, 8 or more is a large ger.',
    },
  },
  felt: {
    type: 'choice',
    default: 'down',
    options: ['down', 'rolledUp', 'doubled'],
    optionLabels: {
      down: { zh: '放下', en: 'Down' },
      rolledUp: { zh: '掀起（夏季通风）', en: 'Rolled up (summer)' },
      doubled: { zh: '加厚（冬季）', en: 'Doubled (winter)' },
    },
    affects: 'geometry',
    label: { zh: '围毡', en: 'Wall felt' },
    describe: {
      zh: '夏天把围毡下沿掀起卷好通风，露出哈那；冬天加盖毡层保暖。',
      en: 'In summer the lower edge of the wall felt is rolled up for airflow, showing the lattice; in winter extra felt layers are added.',
    },
  },
  flap: {
    type: 'choice',
    default: 'open',
    options: ['open', 'closed'],
    optionLabels: {
      open: { zh: '掀开', en: 'Open' },
      closed: { zh: '盖上', en: 'Closed' },
    },
    affects: 'geometry',
    label: { zh: '天窗盖毡', en: 'Roof flap' },
    describe: {
      zh: '盖在陶脑上的方形毡（乌日何）：白天掀开采光通风，夜里和雨雪天盖上。',
      en: 'Square felt over the crown ring: pulled open by day for light and smoke, closed at night and in bad weather.',
    },
  },
  chimney: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '烟囱', en: 'Stove pipe' },
    describe: { zh: '炉子的铁皮烟囱从天窗伸出。', en: 'The stove’s metal pipe rising through the crown.' },
  },
  pattern: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '装饰带', en: 'Ornament bands' },
    describe: {
      zh: '围毡上沿和屋顶边缘的彩色装饰带，以及门上的纹样块。',
      en: 'Colored bands along the top of the wall cover and the roof edge, plus panels on the door.',
    },
  },
  coverColor: {
    type: 'color',
    default: '#f2eee3',
    label: { zh: '外罩颜色', en: 'Cover' },
    describe: { zh: '最外层帆布/毡的颜色，传统多为白色。', en: 'Outer canvas/felt; traditionally white.' },
  },
  doorColor: {
    type: 'color',
    default: '#d0582a',
    label: { zh: '门的颜色', en: 'Door' },
    describe: { zh: '木门的漆色，常见橙红色。', en: 'Paint of the wooden door, often orange-red.' },
  },
  woodColor: {
    type: 'color',
    default: '#c8692e',
    label: { zh: '木构颜色', en: 'Woodwork' },
    describe: { zh: '陶脑、哈那、门框等木构件的漆色。', en: 'Paint of the crown ring, lattice and door frame.' },
  },
  patternColor: {
    type: 'color',
    default: '#2f5fa8',
    label: { zh: '纹饰颜色', en: 'Ornament' },
    describe: { zh: '装饰带和门上纹样的颜色。', en: 'Color of the ornament bands and door panels.' },
  },
  ropeColor: {
    type: 'color',
    default: '#7b6851',
    label: { zh: '绳带颜色', en: 'Ropes' },
    describe: { zh: '捆扎围毡的鬃毛绳/布带。', en: 'Horsehair ropes and bands that hold the cover.' },
  },
});

export type GerParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  innerMongoliaBlue: { coverColor: '#f4f2ec', patternColor: '#1f5fb0', doorColor: '#2f6db5', woodColor: '#d27a2c' },
  weathered: { coverColor: '#ddd3bf', doorColor: '#a8552f', woodColor: '#9a5a32', patternColor: '#7a3a2a', ropeColor: '#5a4a3a' },
  redDoor: { doorColor: '#b3262c', woodColor: '#b3262c', patternColor: '#d9a520' },
} satisfies Record<string, Partial<GerParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  innerMongoliaBlue: { zh: '内蒙古蓝', en: 'Inner Mongolia blue' },
  weathered: { zh: '旧毡', en: 'Weathered' },
  redDoor: { zh: '红门', en: 'Red door' },
};

export function createAsset(input: Partial<GerParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('cover', p.coverColor)
    .zone('door', p.doorColor)
    .zone('wood', p.woodColor)
    .zone('pattern', p.patternColor)
    .zone('rope', p.ropeColor)
    .zone('metal', '#55595e')
    .zone('shadow', '#2a221b');

  const walls = Math.round(p.walls);
  const S = Math.min(40, Math.max(16, walls * 4)); // facets around
  const phi = Math.PI / S; // center a flat facet on +Z for the door
  const R = (2.4 + 0.72 * walls) / 2; // lattice radius
  const H = 1.6; // wall height
  const winter = p.felt === 'doubled';
  const summer = p.felt === 'rolledUp';
  const Rc = R + (winter ? 0.09 : 0.04); // outer cover radius
  const rt = 0.45 + 0.05 * walls; // crown (toono) radius
  // Measured 5-wall gers: ~5.8 m across, 1.5 m walls, ~2.35 m at the centre.
  const rise = (R - rt) * 0.36;
  const Ht = H + rise; // crown height
  const slope = rise / (R - rt);
  const roofY = (r: number) => Ht - (r - rt) * slope;
  const apothem = Rc * Math.cos(phi);
  const y0 = summer ? 0.45 : 0; // bottom of the wall felt

  // Wall cover (open cylinder) and, in summer, the rolled-up felt + lattice
  b.add('wall_cover', lathe([[Rc, y0], [Rc, H]], S, phi), 'cover', { shade: 0.96 });
  if (summer) {
    b.add('felt_roll', ring(Rc - 0.02, Rc + 0.07, y0 - 0.09, y0 + 0.01, S, phi), 'cover', { shade: 0.88 });
    const at = (i: number, y: number): Vector3Tuple => {
      const a = (i / S) * Math.PI * 2 + phi;
      return [R * Math.sin(a), y, R * Math.cos(a)];
    };
    for (let i = 0; i < S; i++) {
      b.add(`khana_${i}_a`, rod(at(i, 0.015), at(i + 1, y0), 0.014, 3), 'wood');
      b.add(`khana_${i}_b`, rod(at(i + 1, 0.015), at(i, y0), 0.014, 3), 'wood');
    }
    b.add('khana_inner', lathe([[R - 0.01, 0], [R - 0.01, y0]], S, phi), 'shadow');
  }

  // Ropes around the wall
  const ropeYs = summer ? [0.6, 0.88] : [0.35, 0.62, 0.88];
  ropeYs.forEach((t, i) =>
    b.add(`belt_${i}`, ring(Rc - 0.005, Rc + 0.02, H * t - 0.025, H * t + 0.025, S, phi), 'rope'),
  );

  // Roof: one closed lathe loop (top surface, crown edge, underside, eave edge)
  const eave = Rc + 0.15;
  b.add(
    'roof',
    lathe(
      [
        [eave, H - 0.14],
        [eave, H - 0.08],
        [rt + 0.04, Ht],
        [rt + 0.04, Ht - 0.06],
        [eave, H - 0.14],
      ],
      S,
      phi,
    ),
    'cover',
  );

  if (p.pattern) {
    b.add('wall_band', ring(Rc, Rc + 0.012, H - 0.36, H - 0.18, S, phi), 'pattern');
    const r0 = eave - 0.42;
    const r1 = eave - 0.18;
    b.add('roof_band', lathe([[r1, roofY(r1) + 0.012], [r0, roofY(r0) + 0.012]], S, phi), 'pattern');
  }

  // Crown ring and its arched cross bars
  b.add('toono', ring(rt - 0.07, rt + 0.06, Ht - 0.04, Ht + 0.1, S, phi), 'wood');
  const arch = Ht + 0.3;
  for (const axis of ['x', 'z'] as const) {
    const pts: Vector3Tuple[] = [-1, -0.55, 0, 0.55, 1].map((t) => {
      const y = Ht + 0.06 + (arch - Ht - 0.06) * (1 - t * t);
      return axis === 'x' ? [t * rt, y, 0] : [0, y, t * rt];
    });
    pts.slice(0, -1).forEach((a, i) => b.add(`toono_bar_${axis}${i}`, rod(a, pts[i + 1]!, 0.025, 4), 'wood'));
  }

  // Roof flap (örkh)
  const half = rt + 0.32;
  if (p.flap === 'closed') {
    b.add('roof_flap', lathe([[half * Math.SQRT2, Ht + 0.02], [0.001, arch + 0.06]], 4, Math.PI / 4), 'cover', {
      shade: 0.93,
    });
  } else {
    // Pulled back onto the north (-Z) slope: a sector that follows the cone
    const r0 = rt + 0.08;
    const r1 = Math.min(eave - 0.1, r0 + 2 * half * 0.8);
    const width = (2 * half) / ((r0 + r1) / 2);
    const flap = new LatheGeometry(
      [new Vector2(r1, roofY(r1) + 0.03), new Vector2(r0, roofY(r0) + 0.03)],
      4,
      Math.PI - width / 2,
      width,
    );
    b.add('roof_flap', flap, 'cover', { shade: 0.93 });
  }

  if (p.chimney) {
    b.add('chimney', rod([0, Ht - 0.4, rt * 0.45], [0, Ht + 0.95, rt * 0.45], 0.06, 6), 'metal');
    b.add('chimney_cap', rod([0, Ht + 0.95, rt * 0.45], [0, Ht + 1.02, rt * 0.45], 0.1, 6, 0.04), 'metal');
  }

  // Door (+Z): frame, two leaves, threshold
  const dz = apothem;
  const doorH = 1.35;
  const doorW = 0.86;
  b.add('door_frame', box([doorW + 0.16, doorH + 0.1, 0.12], [0, (doorH + 0.1) / 2, dz + 0.02]), 'wood');
  b.add('door_left', box([doorW / 2 - 0.01, doorH - 0.1, 0.05], [-doorW / 4, doorH / 2, dz + 0.09]), 'door');
  b.add('door_right', box([doorW / 2 - 0.01, doorH - 0.1, 0.05], [doorW / 4, doorH / 2, dz + 0.09]), 'door');
  b.add('threshold', box([doorW + 0.2, 0.1, 0.2], [0, 0.05, dz + 0.06]), 'wood', { shade: 0.85 });
  if (p.pattern) {
    for (const side of [-1, 1] as const) {
      for (const [i, y] of [0.42, 0.98].entries()) {
        const panel = box([doorW / 2 - 0.14, 0.3, 0.015], [side * (doorW / 4), y, dz + 0.12]);
        b.add(`door_panel_${side < 0 ? 'l' : 'r'}${i}`, panel, 'pattern');
      }
    }
    b.add('door_lintel', box([doorW + 0.24, 0.12, 0.03], [0, doorH + 0.04, dz + 0.09]), 'pattern');
  }

  // Origin is already the center of the floor circle, at ground level.
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
