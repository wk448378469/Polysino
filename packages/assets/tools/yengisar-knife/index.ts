/**
 * Yengisar knife (英吉沙小刀): the small hand-forged knife of Yengisar County,
 * known for its inlaid handle and pressed-leather sheath.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The sheath stands on its tip; the blade
 * lies in the X/Y plane with its edge toward +X.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  bladeOutline,
  box,
  combine,
  defineParams,
  extrudeFront,
  lathe,
  lerp,
  loft,
  resolveParams,
  ring,
  type AssetMeta,
  type Localized,
  type LoftSection,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yengisar-knife',
  version: '0.1.0',
  category: 'tools',
  ethnicGroups: ['uyghur'],
  name: { zh: '英吉沙小刀', en: 'Yengisar knife' },
  nativeName: 'پىچاق',
  summary: {
    zh: '新疆英吉沙县维吾尔族工匠手工锻制的小刀，切瓜、割肉都离不开它。刀身有月牙、鱼腹等式样，最讲究的是刀柄：铜、银、牛角的柄上镶彩石和贝壳，柄头有的做成鸟头。刀鞘用牛羊皮压花制成。',
    en: 'The small knife hand-forged by Uyghur smiths in Yengisar County, Xinjiang, used daily for cutting melons and meat. Blades are shaped like a crescent or a fish belly, but the handle is the showpiece: brass, silver or horn set with colored stones and shell, sometimes ending in a bird’s head. The sheath is pressed cowhide or sheepskin.',
  },
  tags: ['tool', 'knife', 'metalwork', 'inlay', 'ich'],
  dimensions: [0.12, 0.25, 0.03],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  bladeLength: {
    type: 'range',
    default: 12,
    min: 7,
    max: 24,
    step: 1,
    unit: 'cm',
    affects: 'geometry',
    label: { zh: '刃长', en: 'Blade length' },
    describe: { zh: '一般 11–12 厘米；最大的小刀可达半米以上，最小的仅两寸左右。', en: 'Usually 11–12 cm; the largest knives exceed half a meter and the smallest are about 7 cm.' },
  },
  blade: {
    type: 'choice',
    default: 'crescent',
    options: ['crescent', 'fishBelly', 'straight'],
    optionLabels: {
      crescent: { zh: '月牙', en: 'Crescent' },
      fishBelly: { zh: '鱼腹', en: 'Fish belly' },
      straight: { zh: '直刃', en: 'Straight' },
    },
    affects: 'geometry',
    label: { zh: '刀身', en: 'Blade' },
    describe: { zh: '月牙形上弯，鱼腹形刃口鼓出。', en: 'The crescent sweeps upward; the fish belly has a full, rounded edge.' },
  },
  handle: {
    type: 'choice',
    default: 'birdHead',
    options: ['birdHead', 'curved', 'straight'],
    optionLabels: {
      birdHead: { zh: '鸟头', en: 'Bird head' },
      curved: { zh: '弯柄', en: 'Curved' },
      straight: { zh: '直柄', en: 'Straight' },
    },
    affects: 'geometry',
    label: { zh: '刀柄', en: 'Handle' },
    describe: { zh: '柄或弯或直，有的柄头像红嘴山鸦或百灵鸟。', en: 'Curved or straight; some end like the head of a chough or a lark.' },
  },
  knife: {
    type: 'choice',
    default: 'beside',
    options: ['beside', 'halfDrawn', 'sheathed'],
    optionLabels: {
      beside: { zh: '刀鞘分开', en: 'Beside the sheath' },
      halfDrawn: { zh: '半出鞘', en: 'Half drawn' },
      sheathed: { zh: '入鞘', en: 'Sheathed' },
    },
    affects: 'geometry',
    label: { zh: '摆放', en: 'Display' },
    describe: { zh: '刀和刀鞘的位置。', en: 'Where the knife is relative to its sheath.' },
  },
  inlay: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '彩石镶嵌', en: 'Inlay' },
    describe: { zh: '刀柄上的彩色石片和圆钉。', en: 'Colored tiles and studs on the handle.' },
  },
  handleColor: {
    type: 'color',
    default: '#c79a3e',
    label: { zh: '刀柄', en: 'Handle' },
    describe: { zh: '黄铜、白银或牛角。', en: 'Brass, silver or horn.' },
  },
  metalColor: {
    type: 'color',
    default: '#d8b765',
    label: { zh: '金属件', en: 'Fittings' },
    describe: { zh: '刀格、柄头边和鞘口。', en: 'Bolster, handle bands and sheath mounts.' },
  },
  stoneColor: {
    type: 'color',
    default: '#b3262e',
    label: { zh: '主石', en: 'Main stones' },
    describe: { zh: '菱形彩石的颜色。', en: 'Color of the lozenge tiles.' },
  },
  accentColor: {
    type: 'color',
    default: '#1f7f6c',
    label: { zh: '配石', en: 'Small stones' },
    describe: { zh: '小圆石的颜色。', en: 'Color of the small studs.' },
  },
  sheathColor: {
    type: 'color',
    default: '#8e2436',
    label: { zh: '刀鞘', en: 'Sheath' },
    describe: { zh: '压花皮鞘，多为红色，也有黑色、褐色。', en: 'Pressed leather, usually red, also black or brown.' },
  },
});

export type YengisarKnifeParams = ParamValues<typeof params>;

export const presets = {
  brass: {},
  silver: { handleColor: '#c3c4c0', metalColor: '#dcdcd6', stoneColor: '#26509a', sheathColor: '#2a2422', handle: 'curved' },
  horn: { handleColor: '#2e2420', stoneColor: '#e9dfc6', accentColor: '#c79a3e', blade: 'fishBelly', handle: 'straight', sheathColor: '#5c3826' },
  worn: { knife: 'sheathed' },
} satisfies Record<string, Partial<YengisarKnifeParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  brass: { zh: '铜柄', en: 'Brass' },
  silver: { zh: '银柄', en: 'Silver' },
  horn: { zh: '牛角柄', en: 'Horn' },
  worn: { zh: '入鞘佩带', en: 'Sheathed' },
};

/** Keep the part of a polygon with y <= limit (Sutherland–Hodgman). */
function below(pts: Point2[], limit: number): Point2[] {
  const out: Point2[] = [];
  pts.forEach((a, i) => {
    const c = pts[(i + 1) % pts.length]!;
    if (a[1] <= limit) out.push(a);
    if (a[1] <= limit !== c[1] <= limit) out.push([lerp(a[0], c[0], (limit - a[1]) / (c[1] - a[1])), limit]);
  });
  return out;
}

export function createAsset(input: Partial<YengisarKnifeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('steel', '#bfc4c8')
    .zone('handle', p.handleColor)
    .zone('metal', p.metalColor)
    .zone('stone', p.stoneColor)
    .zone('accent', p.accentColor)
    .zone('sheath', p.sheathColor)
    .zone('shadow', '#1c130d');

  // Modeled for a 12 cm blade, scaled at the end.
  const L = 0.12;
  const W = p.blade === 'fishBelly' ? 0.027 : 0.022;
  const sweep = p.blade === 'crescent' ? -0.017 : 0;
  /** Sideways drift of the blade's center line, d = distance from the bolster. */
  const drift = (d: number) => sweep * (Math.max(0, d) / L) ** 2;

  // --- Knife: bolster at y = 0, handle up, blade down.
  const lift = p.knife === 'sheathed' ? 0 : p.knife === 'halfDrawn' ? L * 0.5 : L;
  const outline = bladeOutline({
    length: L,
    width: W,
    backStraight: p.blade === 'fishBelly' ? 0.62 : 0.78,
    belly: p.blade === 'fishBelly' ? 0.95 : 0.5,
  });
  const dense: Point2[] = outline.flatMap((a, i) => {
    const c = outline[(i + 1) % outline.length]!;
    const m = Math.abs(c[1] - a[1]) > 0.04 ? 4 : 1;
    return Array.from({ length: m }, (_, k) => [lerp(a[0], c[0], k / m), lerp(a[1], c[1], k / m)] as Point2);
  });
  const shown = p.knife === 'beside' ? dense : below(dense, lift + 0.004);
  const knife: [string, BufferGeometry, string, number][] = [];
  if (p.knife !== 'sheathed') {
    // Mirror in y: the winding is restored by reversing the outline.
    const flipped = shown.map(([x, y]) => [x + drift(y), -y] as Point2).reverse();
    knife.push(['blade', extrudeFront(flipped, 0.0028), 'steel', 1]);
    const groove = [[-W * 0.3, 0.012], [-W * 0.18, 0.012], [-W * 0.18, 0.045], [-W * 0.3, 0.045]].map(([x, y]) => [x! + drift(y!), -y!] as Point2).reverse();
    knife.push(['blade_groove', extrudeFront(groove, 0.0032), 'steel', 0.7]);
  }
  knife.push(['bolster', loft([{ at: [0, -0.003, 0], rx: 0.0125, ry: 0.0062 }, { at: [0, 0.004, 0], rx: 0.0135, ry: 0.0078 }, { at: [0, 0.011, 0], rx: 0.0105, ry: 0.0072 }], { sides: 8 }), 'metal', 1]);

  // Handle: a swelling grip along a slightly or clearly bent line
  const HL = 0.098;
  const bend = p.handle === 'straight' ? 0 : p.handle === 'curved' ? 0.02 : 0.011;
  const cx = (t: number) => bend * t * t;
  const gripAt = (t: number): LoftSection => ({
    at: [cx(t), 0.01 + HL * t, 0],
    rx: lerp(0.0098, 0.0122, t) + 0.0016 * Math.sin(t * Math.PI * 2) * -1,
    ry: lerp(0.0068, 0.0084, t),
  });
  knife.push(['handle', loft([0, 0.25, 0.5, 0.75, 1].map(gripAt), { sides: 8 }), 'handle', 1]);
  const end = gripAt(1);
  const [ex, ey] = end.at;
  if (p.handle === 'birdHead') {
    // Head bent toward the edge side, with a short beak
    knife.push(['pommel_head', loft([
      { at: [ex, ey - 0.002, 0], rx: 0.0118, ry: 0.0084 },
      { at: [ex + 0.003, ey + 0.011, 0], rx: 0.0125, ry: 0.0086 },
      { at: [ex + 0.011, ey + 0.0185, 0], rx: 0.0088, ry: 0.0072 },
      { at: [ex + 0.0195, ey + 0.0175, 0], rx: 0.005, ry: 0.0048 },
    ], { sides: 8 }), 'handle', 1.06]);
    knife.push(['pommel_beak', loft([
      { at: [ex + 0.0185, ey + 0.0178, 0], rx: 0.0042, ry: 0.0038 },
      { at: [ex + 0.027, ey + 0.0135, 0], rx: 0.0024, ry: 0.0022 },
      { at: [ex + 0.0315, ey + 0.007, 0], rx: 0.0006, ry: 0.0006 },
    ], { sides: 5 }), 'stone', 1]);
    knife.push(['pommel_eyes', combine([-1, 1].map((s) => {
      const g = lathe([[0.0021, 0], [0, 0.0014]], 6);
      g.rotateX((s * Math.PI) / 2);
      g.translate(ex + 0.008, ey + 0.017, s * 0.0076);
      return g;
    })), 'shadow', 1]);
  } else {
    knife.push(['pommel', loft([
      { at: [ex, ey - 0.001, 0], rx: 0.0135, ry: 0.0094 },
      { at: [ex + bend * 0.12, ey + 0.006, 0], rx: 0.0135, ry: 0.0094 },
      { at: [ex + bend * 0.2, ey + 0.011, 0], rx: 0.0075, ry: 0.0055 },
    ], { sides: 8 }), 'metal', 1]);
  }
  const bandAt = (t: number, w = 0.03) => {
    const grow = (s: LoftSection): LoftSection => ({ ...s, rx: s.rx + 0.0009, ry: s.ry + 0.0009 });
    return loft([grow(gripAt(t)), grow(gripAt(t + w))], { sides: 8, capStart: false, capEnd: false });
  };
  knife.push(['handle_bands', combine([0.06, 0.33, 0.62, 0.92].map((t) => bandAt(t))), 'metal', 0.9]);
  if (p.inlay) {
    const tiles: BufferGeometry[] = [];
    const studs: BufferGeometry[] = [];
    for (const t of [0.21, 0.49, 0.78]) {
      const s = gripAt(t);
      const [x, y] = s.at;
      for (const side of [-1, 1]) {
        const g = extrudeFront([[0, -0.0085], [0.0052, 0], [0, 0.0085], [-0.0052, 0]], 0.0024);
        g.translate(x, y, side * (s.ry + 0.0001));
        tiles.push(g);
        for (const [dx, dy] of [[-0.0062, 0.0068], [0.0062, 0.0068], [-0.0062, -0.0068], [0.0062, -0.0068]] as const) {
          const c = lathe([[0.0017, 0], [0, 0.0016]], 5);
          c.rotateX((side * Math.PI) / 2);
          c.translate(x + dx, y + dy, side * s.ry * 0.79);
          studs.push(c);
        }
      }
    }
    knife.push(['handle_tiles', combine(tiles), 'stone', 1], ['handle_studs', combine(studs), 'accent', 1]);
  }

  // --- Sheath: mouth at y = 0, following the blade down.
  const D = L + 0.012;
  const sec = (d: number, rx: number, ry: number): LoftSection => ({ at: [drift(d), -d, 0], rx, ry });
  const half = W / 2;
  const body = [sec(D, 0.003, 0.003), sec(D * 0.9, half * 0.72, 0.005), sec(D * 0.7, half + 0.0025, 0.0062), sec(D * 0.4, half + 0.0045, 0.007), sec(0, half + 0.005, 0.0078)];
  const sheath: [string, BufferGeometry, string, number][] = [];
  sheath.push(['sheath', loft(body, { sides: 8 }), 'sheath', 1]);
  const wrap = (d0: number, d1: number, r0: number, r1: number, z0: number, z1: number) =>
    loft([sec(d1, r1 + 0.001, z1 + 0.001), sec(d0, r0 + 0.001, z0 + 0.001)], { sides: 8, capStart: false, capEnd: false });
  sheath.push(['sheath_mouth', wrap(-0.001, 0.014, half + 0.005, half + 0.0048, 0.0078, 0.0076), 'metal', 1]);
  sheath.push(['sheath_tip', loft(body.slice(0, 2).map((s) => ({ ...s, rx: s.rx + 0.001, ry: s.ry + 0.001 })), { sides: 8 }), 'metal', 1]);
  sheath.push(['sheath_slot', loft([sec(0.0005, half * 0.92, 0.0035), sec(-0.0016, half * 0.92, 0.0035)], { rect: true }), 'shadow', 1]);
  // Pressed pattern: ribs and lozenges in the leather
  const press: BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    for (const d of [0.032, 0.052, 0.072]) {
      const g = extrudeFront([[0, -0.0075], [half * 0.62, 0], [0, 0.0075], [-half * 0.62, 0]], 0.0016);
      g.translate(drift(d), -d, side * lerp(0.0074, 0.0066, d / 0.072));
      press.push(g);
    }
  }
  sheath.push(['sheath_pattern', combine(press), 'sheath', 1.25]);
  // Belt loop on the back edge
  const loop = ring(0.0045, 0.0065, -0.002, 0.002, 8);
  loop.rotateX(Math.PI / 2);
  loop.translate(-(half + 0.0105), -0.008, 0);
  sheath.push(['sheath_loop', combine([loop, box([0.004, 0.006, 0.005], [-(half + 0.0055), -0.008, 0])]), 'metal', 0.85]);

  const beside = p.knife === 'beside';
  const place = (parts: [string, BufferGeometry, string, number][], o: Vector3Tuple) => {
    for (const [name, g, zone, shade] of parts) {
      g.translate(...o);
      b.add(name, g, zone, { shade });
    }
  };
  place(sheath, [0, D, 0]);
  // Half drawn, the blade's curve is lined up with the mouth of the sheath.
  if (beside) place(knife, [0.056, L, 0]);
  else place(knife, [-drift(lift), D + 0.0035 + lift, 0]);

  b.scale(p.bladeLength / 12);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
