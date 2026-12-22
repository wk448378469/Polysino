import type { BufferGeometry } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, lathe, loft, resolveParams, spiral, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'jingpo-festival-pillars', version: '0.1.0', category: 'ritual', ethnicGroups: ['jingpo'],
  name: { zh: '景颇族目瑙示栋', en: 'Jingpo festival pillars' },
  summary: {
    zh: '每年正月，云南德宏的景颇族跳起目瑙纵歌，上万人踏着同一个鼓点前行。舞场中央立着示栋：四块竖牌，两道横牌，中间两块高的绘着太阳，两侧矮的绘着月亮。牌上回旋的蕨叶纹和折线，既是祖先迁徙的路，也是舞队要走的路。',
    en: 'Each new year the Jingpo of Dehong, Yunnan, gather in thousands for their great festival dance. Four painted boards and two crosspieces stand at the centre of the ground. Suns mark the tall inner pair and moons the lower outer pair. The fern scrolls and zigzags trace the migration of the ancestors and the path the dancers follow.',
  },
  tags: ['云南', '德宏', '陇川', '目瑙纵歌', '图腾', '蕨纹', '犀鸟', '孔雀', 'Yunnan', 'Dehong', 'festival', 'sacred', 'hornbill', 'Kachin'],
  dimensions: [7.493, 8, 3], triangleBudget: 3000, license: 'CC-BY-4.0', sacred: true,
  etiquette: {
    zh: '示栋是景颇族神圣的象征，舞队由手执长刀的领舞者带领，依固定路线绕行。请不要攀爬、毁坏或戏用它的形象。',
    en: 'These pillars are sacred to the Jingpo. Dancers follow a set route behind leaders carrying long swords. Never make them climbable, destructible or an object of ridicule.',
  },
};

export const params = defineParams({
  height: {
    type: 'range', default: 8, min: 5, max: 14, step: .5, unit: 'm', affects: 'geometry',
    label: { zh: '高牌高度', en: 'Height of the tall boards' },
    describe: { zh: '中间两块竖牌的高度，整组等比缩放。', en: 'Height of the inner boards. The whole group scales with it.' },
  },
  swords: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '交叉长刀', en: 'Crossed swords' },
    describe: { zh: '两块高牌之间的一对长刀，象征勇敢刚强。', en: 'A pair of long swords between the tall boards, standing for courage.' },
  },
  birds: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '犀鸟与孔雀', en: 'Hornbill and peacock' },
    describe: { zh: '横牌两端的木雕鸟，讲述舞蹈向鸟类学来的传说。', en: 'Carved birds on the crosspiece recall the story that people learned the dance from birds.' },
  },
  boardColor: { type: 'color', default: '#efe7d6', label: { zh: '牌底', en: 'Boards' }, describe: { zh: '木牌的白底。', en: 'White ground of the boards.' } },
  redColor: { type: 'color', default: '#b32428', label: { zh: '红纹', en: 'Red' }, describe: { zh: '边框、太阳和部分线条。', en: 'Borders, suns and part of the lines.' } },
  blackColor: { type: 'color', default: '#201d1f', label: { zh: '黑纹', en: 'Black' }, describe: { zh: '蕨叶纹和月亮的底色。', en: 'Fern scrolls and dark lines.' } },
});

export type FestivalPillarsParams = ParamValues<typeof params>;
export const presets = {
  festival: {}, boards: { swords: false, birds: false }, dark: { boardColor: '#2a2325', blackColor: '#e9dfca' },
} satisfies Record<string, Partial<FestivalPillarsParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  festival: { zh: '节日示栋', en: 'Festival ground' }, boards: { zh: '只看牌柱', en: 'Boards only' }, dark: { zh: '黑底', en: 'Dark ground' },
};

export function createAsset(input: Partial<FestivalPillarsParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('board', p.boardColor).zone('red', p.redColor).zone('black', p.blackColor)
    .zone('gold', '#dda63a').zone('green', '#2f7d58').zone('steel', '#c9cdd0').zone('stone', '#a39a8c');
  const D = .24, base = .6;
  b.add('platform', combine([box([7.4, .3, 3], [0, .15, 0]), box([6.6, .3, 2.2], [0, .45, 0])]), 'stone');
  const boards: [string, number, number, number, 'sun' | 'moon'][] = [
    ['outer_left', -2.35, .8, 6.1, 'moon'], ['inner_left', -.95, .92, 8, 'sun'], ['inner_right', .95, .92, 8, 'sun'], ['outer_right', 2.35, .8, 6.1, 'moon']];
  for (const [name, x, w, H, sign] of boards) {
    const h = w / 2, cx = Math.sign(x);
    // Shoulders sweep up to a point leaning towards the centre of the group.
    const shape = (k: number, y0: number): Point2[] => [[x - h * k, y0], [x + h * k, y0], [x + h * k, H - .95], [x + h * k * .8, H - .5], [x - cx * h * .25 + h * .35 * k, H - .12],
      [x - cx * h * .25, H - (1 - k) * .5], [x - cx * h * .25 - h * .35 * k, H - .12], [x - h * k * .8, H - .5], [x - h * k, H - .95]];
    b.add(name + '_frame', extrudeFront(shape(1, base - .02), D), 'red');
    b.add(name + '_board', extrudeFront(shape(.82, base + .1), D + .04), 'board');
    const z = D / 2 + .02;
    const faces: SurfacePoint[] = [(u, v) => [x + u, v, z], (u, v) => [x - u, v, -z]];
    const lines: ReturnType<typeof surfaceRibbon>[] = [], second: ReturnType<typeof surfaceRibbon>[] = [];
    const y0 = 2.95, y1 = H - 1.9;
    for (const face of faces) {
      if (sign === 'sun') {
        const n = 4, step = (y1 - y0) / n;
        for (let i = 0; i < n; i++) {
          const y = y0 + step * (i + .5), m = i % 2 ? 1 : -1;
          (i % 2 ? second : lines).push(surfaceRibbon(face, spiral(0, y, .31, .05, m * Math.PI / 2, m * 1.55, 14), .1, .012));
          if (i < n - 1) lines.push(surfaceRibbon(face, [[0, y + .3], [m * .16, y + step / 2], [0, y + step - .31]], .09, .014));
        }
      } else {
        const n = 7, step = (y1 - y0) / n;
        const zig = (dx: number) => Array.from({ length: n + 1 }, (_, i): [number, number] => [dx + (i % 2 ? .1 : -.1), y0 + step * i]);
        lines.push(surfaceRibbon(face, zig(-.14), .1, .012));
        second.push(surfaceRibbon(face, zig(.14), .1, .012));
      }
    }
    b.add(name + '_path', combine(lines), 'black');
    b.add(name + '_second_path', combine(second), 'red');
    const cy = H - 1.35;
    const both = (g: () => ReturnType<typeof lathe>) => combine([g().rotateX(Math.PI / 2).translate(x, cy, z - .01), g().rotateX(-Math.PI / 2).translate(x, cy, -z + .01)]);
    if (sign === 'sun') {
      const rays = Array.from({ length: 20 }, (_, i): Point2 => {
        const a = i / 20 * Math.PI * 2, r = i % 2 ? .2 : .32; return [x + r * Math.sin(a), cy + r * Math.cos(a)];
      });
      b.add(name + '_sun_rays', extrudeFront(rays, D + .07), 'red');
      b.add(name + '_sun', both(() => lathe([[0, 0], [.17, 0], [.17, .045], [0, .045]], 14)), 'gold');
    } else {
      const arc = (r: number, dx: number, from: number, to: number) => Array.from({ length: 9 }, (_, i): Point2 => {
        const a = from + (to - from) * i / 8; return [x + dx + r * Math.cos(a), cy + r * Math.sin(a)];
      });
      b.add(name + '_moon', extrudeFront([...arc(.27, 0, Math.PI * .3, Math.PI * 1.7), ...arc(.25, .13, Math.PI * 1.62, Math.PI * .38)], D + .08), 'gold');
    }
  }
  for (const [name, y, h, w] of [['lower', 1.15, .7, 6.1], ['upper', 2.28, .5, 6.3]] as const) {
    b.add(name + '_crosspiece', box([w, h, D + .12], [0, y, 0]), 'red', { shade: .92 });
    b.add(name + '_crosspiece_panel', box([w - .2, h - .18, D + .17], [0, y, 0]), 'board');
    const z = D / 2 + .088;
    const n = name === 'lower' ? 12 : 16, span = w - .5;
    b.add(name + '_crosspiece_path', combine([1, -1].map((k) => surfaceRibbon((u, v) => [k * u, v, k * z],
      Array.from({ length: n + 1 }, (_, i): [number, number] => [-span / 2 + span * i / n, y + (i % 2 ? 1 : -1) * (h / 2 - .2)]), .1, .008))), name === 'lower' ? 'green' : 'black');
  }
  if (p.swords) for (const k of [-1, 1]) {
    const name = k < 0 ? 'left' : 'right', a = k * .4;
    const put = (g: BufferGeometry) => g.rotateZ(a).translate(0, 4.55, k * .035);
    b.add(name + '_sword_blade', put(extrudeFront([[-.05, -.75], [.05, -.75], [.06, .95], [.05, 1.15], [-.05, 1.05]], .04)), 'steel');
    b.add(name + '_sword_hilt', put(combine([box([.17, .06, .09], [0, -.76, 0]), loft([{ at: [0, -.76, 0], rx: .035, ry: .035 }, { at: [0, -1.15, 0], rx: .045, ry: .04 }], { sides: 6 })])), 'gold', { shade: .8 });
  }
  // A small pin links both blades at the crossing.
  if (p.swords) b.add('crossing_pin', lathe([[0, -.07], [.045, -.07], [.045, .07], [0, .07]], 8)
    .rotateX(Math.PI / 2).translate(0, 4.55, 0), 'gold');
  if (p.birds) {
    const y = 2.53;
    const bird = (k: number, pts: Point2[]) => extrudeFront(k > 0 ? pts.map(([x, v]): Point2 => [3.05 + x, y + v]) : pts.map(([x, v]): Point2 => [-3.05 - x, y + v]).reverse(), .14, { bevel: .02 });
    b.add('hornbill', bird(-1, [[-.42, .1], [-.1, 0], [.12, 0], [.28, .2], [.3, .42], [.42, .5], [.72, .42], [.6, .58], [.4, .74], [.2, .72], [.12, .56], [.05, .4], [-.2, .3], [-.62, .3], [-.66, .18]]), 'black');
    b.add('hornbill_casque', bird(-1, [[.36, .7], [.62, .58], [.66, .68], [.46, .82]]), 'gold');
    b.add('peacock', bird(1, [[-.1, 0], [.12, 0], [.24, .2], [.24, .46], [.36, .52], [.26, .6], [.22, .7], [.12, .62], [.1, .42], [-.1, .3]]), 'green');
    b.add('peacock_tail', bird(1, [[-.06, .06], [0, .3], [-.12, .72], [-.32, .84], [-.5, .74], [-.62, .54], [-.66, .3], [-.5, .12]]), 'green', { shade: 1.35 });
    b.add('peacock_eyes', combine([[-.2, .64], [-.38, .66], [-.5, .5], [-.52, .32]].map(([x, v]) => lathe([[0, -.085], [.055, -.085], [.055, .085], [0, .085]], 6).rotateX(Math.PI / 2).translate(3.05 + x!, y + v!, 0))), 'gold');
  }
  b.scale(p.height / 8);
  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
