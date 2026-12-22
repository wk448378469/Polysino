/**
 * Coin drum of the Bai (白族金钱鼓, also called 八角鼓): a six- or eight-sided
 * frame drum with one goatskin head and two coins nailed in a slot on every
 * side. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, the skin facing +Z.
 */
import type { BufferGeometry } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, extrudeShape, lathe, resolveParams, rod, shapeFrom,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'bai-coin-drum', version: '0.1.0', category: 'instruments', ethnicGroups: ['bai'],
  name: { zh: '白族金钱鼓', en: 'Bai coin drum' },
  summary: {
    zh: '木条围成六角或八角的鼓框，一面绷羊皮，每条边上凿一个长孔，用铁钉穿住两枚铜钱。大理白族过「绕三灵」时，男子捏着鼓角，用手掌和肩膀去碰鼓面，和手持霸王鞭的女子对舞，鼓声里带着铜钱的脆响。',
    en: 'Wooden slats form a frame with six or eight sides, goatskin covers one face, and an iron nail holds two coins in a slot on every side. At the Raosanling festival in Dali, Bai men grip the drum by a corner and strike it with palm and shoulder, dancing opposite women who carry coin-strung bamboo staffs. The coins ring with every beat.',
  },
  tags: ['云南', '大理', '绕三灵', '霸王鞭', '八角鼓', '羊皮', '铜钱', 'Yunnan', 'Dali', 'Raosanling', 'drum', 'frame drum', 'dance', 'percussion'],
  dimensions: [0.182, 0.184, 0.069], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  shape: {
    type: 'choice', options: ['hexagon', 'octagon'], default: 'hexagon', affects: 'geometry',
    label: { zh: '鼓形', en: 'Shape' },
    optionLabels: { hexagon: { zh: '六角', en: 'Six-sided' }, octagon: { zh: '八角', en: 'Eight-sided' } },
    describe: { zh: '两种都有，八角的也叫八角鼓。', en: 'Both are made. The name “octagonal drum” is used too.' },
  },
  diameter: {
    type: 'range', default: 0.18, min: 0.17, max: 0.22, step: 0.005, unit: 'm', affects: 'geometry',
    label: { zh: '鼓面对角', en: 'Head width' },
    describe: { zh: '资料记直径约 18 厘米。', en: 'A written source gives about 18 cm.' },
  },
  stand: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '陈列座', en: 'Display stand' },
    describe: { zh: '立在陈列用的木座上，或取下来平放。木座不属于鼓本身。', en: 'Upright on a display stand, or lying flat without it. The stand is not part of the drum.' },
  },
  frameColor: { type: 'color', default: '#a32622', label: { zh: '鼓框', en: 'Frame' }, describe: { zh: '馆藏的两面都漆成红色。', en: 'Both museum drums are painted red.' } },
  skinColor: { type: 'color', default: '#d3cab4', label: { zh: '羊皮', en: 'Goatskin' }, describe: { zh: '羊皮鼓面的颜色。', en: 'Color of the drum head.' } },
  coinColor: { type: 'color', default: '#a9813f', label: { zh: '铜钱', en: 'Coins' }, describe: { zh: '新铜发亮，旧钱发暗。', en: 'Bright when new, dark with age.' } },
});

export type BaiCoinDrumParams = ParamValues<typeof params>;
export const presets = {
  hexagon: {},
  octagon: { shape: 'octagon' },
  aged: { frameColor: '#6e2a22', skinColor: '#b5a78a', coinColor: '#5a4a30' },
} satisfies Record<string, Partial<BaiCoinDrumParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  hexagon: { zh: '六角鼓', en: 'Six-sided' },
  octagon: { zh: '八角鼓', en: 'Eight-sided' },
  aged: { zh: '旧鼓', en: 'Aged' },
};

const DEPTH = 0.045;
const WALL = 0.01;
const SLOT = 0.033; // one cun, along the side
const SLOT_D = 0.011;
const COIN_R = 0.012;
const HOLE = 0.0032; // half the square hole
const NAIL_R = 0.0013;

export function createAsset(input: Partial<BaiCoinDrumParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('frame', p.frameColor).zone('skin', p.skinColor).zone('coin', p.coinColor).zone('iron', '#35302c').zone('stand', '#6f4a30');
  const n = p.shape === 'hexagon' ? 6 : 8;
  const half = Math.PI / n;
  const a = (p.diameter / 2) * Math.cos(half); // centre to the middle of a side
  const side = 2 * a * Math.tan(half);
  const inner = side - 2 * WALL * Math.tan(half);
  const base = 0.024;
  const cy = a + base;
  const turn = (g: BufferGeometry, i: number) => g.rotateZ(i * 2 * half).translate(0, cy, 0);
  const poly = (r: number): Point2[] => Array.from({ length: n }, (_, i) => {
    const q = -(i + 0.5) * 2 * half, c = r / Math.cos(half);
    return [Math.sin(q) * c, cy - Math.cos(q) * c] as Point2;
  }).reverse();
  const ccw = (pts: Point2[]) => {
    const area = pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]!; return s + x * v - u * y; }, 0);
    return area > 0 ? pts : [...pts].reverse();
  };

  const boards: BufferGeometry[] = [], nails: BufferGeometry[] = [], coins: BufferGeometry[] = [], studs: BufferGeometry[] = [];
  const cheek = (DEPTH - SLOT_D) / 2;
  const wrap = a + 0.0009;
  for (let i = 0; i < n; i++) {
    // Mitred slats, each with a slot cut right through.
    const slat = ccw([[-side / 2, -a], [side / 2, -a], [inner / 2, -a + WALL], [-inner / 2, -a + WALL]]);
    const t = i * 2 * half, r = a - WALL / 2;
    const [nx, ny] = [Math.sin(t) * r, cy - Math.cos(t) * r];
    const nail = rod([nx, ny, -SLOT_D / 2 - 0.002], [nx, ny, SLOT_D / 2 + 0.002], NAIL_R, 4, NAIL_R);
    nail.computeBoundingBox();
    nails.push(nail);
    // Upright, the coins hang from the nail whichever way their side is turned;
    // lying flat, they slide down it and stack on the wood.
    const hang = nail.boundingBox!.max.y - HOLE - 0.00005;
    for (const k of [-1, 1]) {
      boards.push(turn(extrudeFront(slat, cheek).translate(0, 0, k * (DEPTH - cheek) / 2), i));
      const s = (k * SLOT) / 2;
      boards.push(turn(extrudeFront(ccw([[s, -a], [(k * side) / 2, -a], [(k * inner) / 2, -a + WALL], [s, -a + WALL]]), SLOT_D), i));
      const coin = shapeFrom(
        Array.from({ length: 10 }, (_, j) => [Math.cos((j / 10) * 2 * Math.PI) * COIN_R, Math.sin((j / 10) * 2 * Math.PI) * COIN_R] as Point2),
        [[[-HOLE, -HOLE], [HOLE, -HOLE], [HOLE, HOLE], [-HOLE, HOLE]]],
      );
      coins.push(extrudeShape(coin, 0.0016).translate(nx, hang, p.stand ? k * 0.0022 : -SLOT_D / 2 + (k < 0 ? 0.0008 : 0.0024)));
    }
    for (let j = 0; j < 6; j++) studs.push(turn(lathe([[0.0021, 0], [0, 0.0015]], 5).rotateX(Math.PI).translate(side * ((j + 0.5) / 6 - 0.5), -wrap, DEPTH / 2 - 0.0045), i));
  }
  // Without the stand the drum lies on its open back, skin up.
  const lay = (g: BufferGeometry) => (p.stand ? g : g.rotateX(-Math.PI / 2));
  b.add('frame', lay(combine(boards)), 'frame');
  b.add('coin_nails', lay(combine(nails)), 'iron');
  b.add('coins', lay(combine(coins)), 'coin');
  // Goatskin stretched over the front and tacked down round the edge.
  b.add('skin', lay(extrudeFront(ccw(poly(wrap)), 0.0014).translate(0, 0, DEPTH / 2 + 0.0007)), 'skin');
  b.add('skin_edge', lay(extrudeShape(shapeFrom(ccw(poly(wrap)), [ccw(poly(a - 0.0002))]), 0.009).translate(0, 0, DEPTH / 2 - 0.0045)), 'skin', { shade: 0.86 });
  b.add('studs', lay(combine(studs)), 'iron');

  if (p.stand) {
    // Two rails carry the lowest side, clear of its coins and of the skin.
    const x = side / 2 - 0.0065, len = DEPTH - 0.0095;
    b.add('stand', combine([
      box([side + 0.02, 0.01, DEPTH + 0.024], [0, 0.005, 0]),
      ...[-1, 1].flatMap((k) => [
        box([0.008, base - 0.009, len], [k * x, (base + 0.009) / 2, -DEPTH / 2 + len / 2]),
        box([0.008, base + 0.004, 0.006], [k * x, (base + 0.004) / 2 + 0.005, -DEPTH / 2 - 0.003]),
        box([0.008, base + 0.004, 0.006], [k * x, (base + 0.004) / 2 + 0.005, DEPTH / 2 + 0.0054]),
      ]),
    ]), 'stand');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
