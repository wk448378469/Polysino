import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, extrudeSide, loft, pipe, quadMesh, resolveParams, rod,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'lisu-crossbow', version: '0.3.0', category: 'tools', ethnicGroups: ['lisu'],
  name: { zh: '傈僳族弩', en: 'Lisu crossbow' },
  summary: {
    zh: '怒江、维西的峡谷里，弩是傈僳族男子从前随身的猎具，节日上还要比一比谁射得准。弩身是一条木托，弓片横穿前端，麻弦向后拉，扣进弦槽，扳动骨制的弩机便把弦顶出去。整张弩不用一件金属。',
    en: 'In the gorges of the Nujiang and Weixi, Lisu men once carried crossbows to hunt and still test their aim at festivals. A springy wooden bow passes through the front of the stock. The hemp string catches in a notch and a bone trigger pushes it free. This regional type uses no metal at all.',
  },
  tags: ['云南', '怒江', '维西', '狩猎', '弩弓', '射弩', 'Yunnan', 'Nujiang', 'Weixi', 'hunting', 'archery', 'wood'],
  dimensions: [0.958, 0.157, 0.847], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  string: {
    type: 'choice', options: ['rest', 'drawn'], default: 'rest', affects: 'geometry',
    label: { zh: '弦', en: 'String' },
    optionLabels: { rest: { zh: '松弦', en: 'At rest' }, drawn: { zh: '张弦', en: 'Drawn' } },
    describe: { zh: '松弦存放，或拉开扣在弩机上。', en: 'Resting, or drawn back onto the trigger notch.' },
  },
  length: {
    type: 'range', default: .74, min: .57, max: .8, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '弩身长', en: 'Stock length' },
    describe: { zh: '木托的长度，弩机始终在正中。', en: 'Length of the stock. The trigger stays at its midpoint.' },
  },
  quiver: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '箭筒', en: 'Quiver' },
    describe: { zh: '一旁的竹箭筒和竹箭。', en: 'A bamboo quiver with bolts beside the bow.' },
  },
  basket: {
    type: 'toggle', default: false, affects: 'geometry',
    label: { zh: '竹编小篓', en: 'Woven basket' },
    describe: { zh: '用藤条和箭筒绑在一起的小篓，各带一根编成的提带。箭筒收起时不显示。', en: 'A small basket tied to the quiver with cane, each with its own braided strap. It is shown only with the quiver.' },
  },
  stockColor: { type: 'color', default: '#8a5530', label: { zh: '弩身', en: 'Stock' }, describe: { zh: '木托的颜色。', en: 'Wood of the stock.' } },
  bowColor: { type: 'color', default: '#5a3522', label: { zh: '弓片', en: 'Bow' }, describe: { zh: '横弓的颜色。', en: 'Wood of the bow.' } },
  bambooColor: { type: 'color', default: '#c6a45c', label: { zh: '竹件', en: 'Bamboo' }, describe: { zh: '箭杆、箭羽和箭筒。', en: 'Bolts, vanes and quiver.' } },
});

export type CrossbowParams = ParamValues<typeof params>;
export const presets = {
  rest: {}, drawn: { string: 'drawn' }, bow: { quiver: false, stockColor: '#a87443' }, basket: { basket: true, bowColor: '#8a5530' },
} satisfies Record<string, Partial<CrossbowParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  rest: { zh: '松弦', en: 'At rest' }, drawn: { zh: '张弦', en: 'Drawn' }, bow: { zh: '只看弩', en: 'Crossbow only' }, basket: { zh: '箭筒带小篓', en: 'Quiver with basket' },
};

export function createAsset(input: Partial<CrossbowParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('stock', p.stockColor).zone('bow', p.bowColor).zone('bamboo', p.bambooColor)
    .zone('bone', '#eadfc3').zone('hemp', '#cdbb90').zone('shadow', '#21170f').zone('rest', '#8b8375');
  const h = p.length / 2, y0 = .085, top = y0 + .065, bowZ = h - .075, bowY = y0 + .034;
  // The stock is deepest where the bow passes through and slims behind the trigger.
  b.add('stock', extrudeSide([[h, y0 + .026], [h, top], [-.05, top], [-h * .45, top - .006], [-h, top - .014], [-h, y0 + .016], [-h * .55, y0 + .026],
    [-.04, y0 + .022], [.03, y0 + .024], [bowZ - .08, y0 + .012], [bowZ - .03, y0], [bowZ + .03, y0]], .021, { bevel: .003 }), 'stock');
  b.add('bolt_groove', box([.005, .002, .25], [0, top + .0002, h - .127]), 'shadow');
  b.add('nut', box([.0165, .008, .07], [0, top, -.004]), 'bone');
  b.add('nut_notch', box([.017, .004, .005], [0, top + .0035, -.001]), 'shadow');
  b.add('trigger', extrudeSide([[-.004, top + .003], [.004, top + .003], [.006, y0 + .02], [.016, y0 - .035], [.008, y0 - .04], [-.006, y0 + .018]], .008), 'bone');
  b.add('trigger_pin', rod([-.0145, y0 + .034, .001], [.0145, y0 + .034, .001], .003, 6), 'bamboo');
  const drawn = p.string === 'drawn';
  // Drawing pulls the tips back until the string, whose length is fixed, reaches the notch.
  const span = .478, set = .11, arm = Math.hypot(span, set);
  let back = set;
  if (drawn) {
    let hi = .3;
    for (let i = 0; i < 30; i++) {
      const d = (back + hi) / 2;
      if (Math.hypot(.97 * Math.sqrt(arm ** 2 - d ** 2), bowZ - d) > .97 * span) back = d; else hi = d;
    }
  }
  const tipX = Math.sqrt(arm ** 2 - back ** 2), tipZ = bowZ - back;
  // The bow bends near the stock; its arms run out nearly straight.
  const curve = (t: number) => bowZ + (tipZ - bowZ) * t ** (drawn ? 1.45 : 1.25);
  const limb = (k: number) => Array.from({ length: 7 }, (_, i) => {
    const t = i / 6;
    return { at: [k * tipX * t, bowY, curve(t)] as Vector3Tuple, rx: .019 - .01 * t, ry: .009 - .004 * t };
  });
  b.add('bow', combine([1, -1].map((k) => loft(limb(k), { sides: 6, side: [0, 1, 0] }))), 'bow');
  const wrap = (k: number, t: number) => loft([t - .012, t + .012].map((s) => ({ at: [k * tipX * s, bowY, curve(s)] as Vector3Tuple, rx: .021 - .01 * s, ry: .011 - .004 * s })), { sides: 6, side: [0, 1, 0] });
  b.add('bow_bindings', combine([1, -1].flatMap((k) => [wrap(k, .06), wrap(k, .97)])), 'hemp', { shade: .75 });
  // Over the stock the string rides just above the groove.
  const mid: Vector3Tuple = [0, top + (drawn ? .0055 : .0025), drawn ? -.001 : tipZ - .004];
  const tips = [-1, 1].map((k): Vector3Tuple => [k * tipX * .97, bowY, tipZ + .004]);
  const over = [-1, 1].map((k): Vector3Tuple => [k * .0095, mid[1], mid[2]]);
  b.add('string', combine([rod(tips[0]!, over[0]!, .0018, 4), rod(over[0]!, over[1]!, .0018, 4), rod(over[1]!, tips[1]!, .0018, 4)]), 'hemp');
  const bolt = (x: number, y: number, z: number, len: number) => [
    rod([x, y, z], [x, y, z + len - .025], .0026, 5), rod([x, y, z + len - .025], [x, y, z + len], .0032, 5, .0004),
    extrudeFront([[-.014, 0], [.014, 0], [.004, .045], [-.004, .045]], .0012).rotateX(Math.PI / 2).translate(x, y, z + .012)];
  b.add('bolt', combine(bolt(0, top + (drawn ? .0064 : .0042), drawn ? .012 : tipZ + .004, drawn ? .33 : Math.min(.3, h - tipZ + .1))), 'bamboo');
  b.add('display_rests', combine([bowZ - .16, -h * .7].map((z) => box([.1, z > 0 ? y0 + .02 : y0 + .024, .03], [0, (z > 0 ? y0 + .02 : y0 + .024) / 2, z]))), 'rest');
  if (p.quiver) {
    const x = .24, y = .034, a = -h + .02, e = a + .3;
    const s = (z: number, r: number) => ({ at: [x, y, z] as Vector3Tuple, rx: r, ry: r });
    b.add('quiver', pipe([s(a, .03), s(a + .1, .029), s(a + .105, .0315), s(a + .11, .029), s(e, .029)], .004, { sides: 10 }), 'bamboo');
    b.add('quiver_base', loft([s(a + .002, .027), s(a + .01, .027)], { sides: 10 }), 'bamboo', { shade: .7 });
    b.add('quiver_bindings', combine((p.basket ? [e - .05] : [a + .03, e - .03]).map((z) => loft([s(z - .012, .0312), s(z + .012, .0312)], { sides: 10 , capStart: false, capEnd: false }))), 'hemp', { shade: .7 });
    b.add('spare_bolts', combine([[0, .01], [.012, -.004], [-.012, -.004], [.002, -.014]].map(([dx, dy], i) => rod([x + dx!, y + dy!, a + .01], [x + dx!, y + dy!, e + .035 + i * .006], .0026, 5))), 'bamboo', { shade: .88 });
    if (p.basket) {
      // The basket narrows toward its foot. Cane rings near the mouth tie it to the bamboo.
      const xb = x - .0594, z0 = a + .02, z1 = e - .015, zt = e - .05, ROWS = 11, N = 12;
      const size = (z: number) => .021 + .007 * Math.min(1, (z - z0) / .1);
      const at = (z: number, more = 0) => { const r = size(z); return { at: [xb, r * 1.08 + .001, z] as Vector3Tuple, rx: r + more, ry: r * 1.08 + more }; };
      b.add('basket', pipe([at(z0), at(z0 + .05), at(z0 + .1), at(z1)], .0025, { sides: N }), 'bamboo', { shade: .78 });
      b.add('basket_base', loft([at(z0 + .001, -.0015), at(z0 + .006, -.0015)], { sides: N }), 'bamboo', { shade: .7 });
      const point = (i: number, z: number): Vector3Tuple => { const { at: c, rx, ry } = at(z, .0008), q = i / N * Math.PI * 2; return [c[0] + rx * Math.cos(q), c[1] + ry * Math.sin(q), z]; };
      const row = (j: number) => z0 + (z1 - z0) * j / ROWS;
      b.add('basket_weave', quadMesh(Array.from({ length: ROWS * N }, (_, n) => [Math.floor(n / N), n % N] as const).filter(([j, i]) => (i + j) % 2)
        .map(([j, i]) => [point(i, row(j)), point(i + 1, row(j)), point(i + 1, row(j + 1)), point(i, row(j + 1))])), 'bamboo', { shade: 1.06 });
      b.add('basket_bindings', loft([at(zt - .012, .0018), at(zt + .012, .0018)], { sides: N, capStart: false, capEnd: false }), 'hemp', { shade: .7 });
      const braid = (pts: number[][]) => loft(pts.map((q) => ({ at: q as Vector3Tuple, rx: .0016, ry: .005 })), { rect: true, side: [0, 1, 0] });
      const l = xb - .0292;
      b.add('straps', combine([
        braid([[x + .029, y, zt + .006], [x + .07, .007, zt + .035], [x + .15, .005, zt + .015], [x + .17, .005, zt - .035], [x + .12, .006, zt - .06], [x + .029, y, zt - .008]]),
        braid([[l, .03, zt + .008], [l - .012, .007, zt + .07], [l - .025, .005, zt + .13], [l - .055, .005, zt + .13], [l - .055, .006, zt + .06], [l, .03, zt - .008]]),
      ]), 'hemp');
    } else b.add('quiver_strap', loft([[x + .031, y, a + .03], [x + .07, .006, a + .06], [x + .105, .005, a + .15], [x + .07, .006, e - .06], [x + .031, y, e - .03]].map((q) => ({ at: q as Vector3Tuple, rx: .007, ry: .0016 })), { rect: true, side: [0, 0, 1] }), 'hemp');
  }
  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
