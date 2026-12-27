/**
 * Yao ceremonial comb (瑶族红穗插梳): a comb of narrow slats bound side by
 * side, with a woollen ball, a beaded strap and a long red tassel at each end.
 * Cultural notes and sources: ./culture.md
 *
 * Drawn in millimetres with the face toward +Z and the tips of the teeth at
 * y = 0, then laid on its back or stood in a cushion. Origin at bottom-center.
 */
import { ConeGeometry, IcosahedronGeometry, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, hash2, jitter, lathe, loft, resolveParams, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yao-tasselled-comb', version: '0.1.0', category: 'adornment', ethnicGroups: ['yao'],
  name: { zh: '瑶族红穗插梳', en: 'Yao tasselled comb' },
  summary: {
    zh: '一把插在发间的梳子，用十八根细条并排扎成。梳背上，深色小圆点排出一圈套一圈的圆和几朵小花。两端各缀一只红绒球，下面接一截黑白珠子串成的带子，再垂下一大把红线穗。馆藏记录把它归为瑶族的礼仪头饰。',
    en: 'A comb for the hair, made of eighteen narrow slats bound side by side. Small dark dots on its back draw ring within ring and a few little flowers. Each end carries a red woollen ball, a strap of black and white beads and a long fall of red thread. The museum lists it as a ceremonial headpiece of the Yao.',
  },
  tags: ['梳子', '头饰', '绒球', '串珠', '流苏', 'comb', 'headpiece', 'pompon', 'beadwork', 'tassel'],
  dimensions: [0.289, 0.077, 0.447], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  display: {
    type: 'choice', default: 'laid', options: ['laid', 'upright'], affects: 'geometry',
    label: { zh: '陈列', en: 'Display' },
    optionLabels: { laid: { zh: '平放', en: 'Laid flat' }, upright: { zh: '插起', en: 'Upright' } },
    describe: { zh: '平放，或插在软垫上，让红穗垂下来。', en: 'Laid flat, or set in a cushion so that the tassels hang.' },
  },
  tassel: {
    type: 'range', default: 0.33, min: 0.2, max: 0.36, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '穗长', en: 'Tassel length' },
    describe: { zh: '红线穗的长度。馆藏的一件从绒球到穗尾全长约 46 厘米。', en: 'Length of the red thread. The museum piece is about 46 cm from the ball to the ends.' },
  },
  dots: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '圆点纹', en: 'Dotted pattern' },
    describe: { zh: '梳背上用小圆点排出的圆圈和小花。', en: 'Rings and small flowers set out in dots on the back of the comb.' },
  },
  combColor: { type: 'color', default: '#d6a65c', label: { zh: '梳子', en: 'Comb' }, describe: { zh: '细条的浅黄色。', en: 'Pale yellow of the slats.' } },
  threadColor: { type: 'color', default: '#ab1f22', label: { zh: '红线', en: 'Red thread' }, describe: { zh: '绒球和线穗的颜色。', en: 'Color of the balls and tassels.' } },
  beadColor: { type: 'color', default: '#1d1b1f', label: { zh: '深色珠', en: 'Dark beads' }, describe: { zh: '珠带的底色，中间夹着几行白珠。', en: 'Ground of the beaded straps, crossed by rows of white beads.' } },
  dotColor: { type: 'color', default: '#4a4538', label: { zh: '圆点', en: 'Dots' }, describe: { zh: '梳背圆点和扎线的颜色。', en: 'Color of the dots and the binding.' } },
});

export type YaoTasselledCombParams = ParamValues<typeof params>;
export const presets = {
  laid: {}, upright: { display: 'upright' }, plain: { dots: false, combColor: '#b98549' },
} satisfies Record<string, Partial<YaoTasselledCombParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  laid: { zh: '平放', en: 'Laid flat' }, upright: { zh: '插起', en: 'Upright' }, plain: { zh: '素背', en: 'Plain back' },
};

const SLATS = 18, WIDTH = 89, PITCH = WIDTH / SLATS, TOP = 148, NECK = 74, THICK = 4;
const BALL = 37;

export function createAsset(input: Partial<YaoTasselledCombParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('comb', p.combColor).zone('thread', p.threadColor).zone('bead', p.beadColor)
    .zone('dot', p.dotColor).zone('white', '#ece7dc').zone('wood', '#7a5a3c').zone('cushion', '#2b2724');
  const upright = p.display === 'upright';

  // Slats run the full height; each ends in a pointed tooth. The top edge dips a little in the middle.
  const slat = (i: number) => {
    const x = (i + .5) * PITCH - WIDTH / 2, w = PITCH / 2 - .25, top = TOP - 3 * (1 - (x / 44) ** 2);
    return extrudeFront([[x, 0], [x + w, 9], [x + w, top], [x - w, top], [x - w, 9]], THICK).translate(0, 0, THICK / 2);
  };
  for (const odd of [0, 1]) b.add(odd ? 'slats_alternate' : 'slats', combine(Array.from({ length: SLATS / 2 }, (_, i) => slat(i * 2 + odd))), 'comb', { shade: odd ? .93 : 1 });
  b.add('binding', combine([box([WIDTH + 2, 3, THICK + 2], [0, NECK, THICK / 2]), box([WIDTH, 2, 2], [0, TOP - 12, -.6])]), 'dot', { shade: .85 });

  if (p.dots) {
    const dots: Vector3Tuple[][] = [];
    const dot = (x: number, y: number, r = 1.75) => {
      const c = Array.from({ length: 5 }, (_, k): Vector3Tuple => [x + Math.cos(k * 1.2566 + .3) * r, y + Math.sin(k * 1.2566 + .3) * r, THICK + .35]);
      dots.push([c[0]!, c[1]!, c[2]!], [c[0]!, c[2]!, c[3]!], [c[0]!, c[3]!, c[4]!]);
    };
    const mid = 107;
    for (let i = 0; i < SLATS; i++) {
      const x = (i + .5) * PITCH - WIDTH / 2, dip = 3 * (1 - (x / 44) ** 2);
      for (const y of [TOP - 4, TOP - 9, TOP - 14]) dot(x, y - dip);
      dot(x, NECK + 5);
    }
    for (const [n, r] of [[20, 18.5], [11, 10]] as const) for (let k = 0; k < n; k++) dot(Math.cos(k / n * Math.PI * 2) * r, mid + Math.sin(k / n * Math.PI * 2) * r);
    const flower = (x: number, y: number) => { for (const [u, v] of [[0, 2.6], [2.6, 0], [0, -2.6], [-2.6, 0]] as const) dot(x + u, y + v); };
    flower(0, mid);
    for (const k of [-1, 1]) { flower(k * 32, mid); flower(k * 25, mid + 17); flower(k * 25, mid - 18); }
    b.add('dots', triMesh(dots), 'dot');
  }

  const balls: BufferGeometry[] = [], ties: BufferGeometry[] = [], straps: BufferGeometry[] = [], white: BufferGeometry[] = [], red: BufferGeometry[] = [], strands: BufferGeometry[] = [];
  const length = p.tassel * 1000, H = 54, W = 30;
  for (const k of [-1, 1]) {
    balls.push(jitter(new IcosahedronGeometry(BALL, 2), 1.4, 90 + k).translate(k * 66, 150, 38.6));
    // The strap leans out when the comb lies flat and hangs straight when it stands.
    const lean = upright ? 0 : .16, from: Point2 = [k * 62, 120];
    const on = (u: number, v: number): Point2 => [from[0] + k * (u * Math.cos(lean) + v * Math.sin(lean)), from[1] - v * Math.cos(lean) + u * Math.sin(lean)];
    const place = (g: BufferGeometry, u: number, v: number, z: number) => { const [x, y] = on(u, v); return g.rotateZ(k * lean).translate(x, y, z); };
    ties.push(rod([k * 41, TOP - 8, 3], [k * 58, 146, 14], 1.1, 4), rod([k * 62, 119, 2.5], [k * 65, 134, 18], 1.6, 4), rod([k * 42, 112, 2.2], [k * 52, 114, 2.2], 1.1, 4));
    straps.push(place(box([W, H, 3.4]), 0, H / 2, 2.2));
    for (const v of [12, 27, 42]) for (let i = 0; i < 6; i++) white.push(place(new ConeGeometry(2.7, 2.6, 4, 1, true).rotateX(Math.PI / 2), (i - 2.5) * 5, v, 5));
    red.push(place(box([W + 1, 4, 4.4]), 0, H, 2.4));
    const n = 13;
    for (let i = 0; i < n; i++) {
      const h = (s: number) => hash2(i, k * 3 + s, 95), u = (i / (n - 1) - .5) * (W - 3);
      const reach = length * (.93 + .07 * h(1)), spread = u * 1.5 + (h(2) - .5) * 14;
      const depth = (q: number) => upright ? 2.4 + (h(3) - .5) * q * 18 : 2.4 + h(3) * q * 7;
      const [a, c, e] = [on(u, H), on((u + spread) / 2 + (h(4) - .5) * 9, H + reach * .5), on(spread, H + reach)];
      strands.push(loft([{ at: [a[0], a[1], depth(0)], rx: 1.7, ry: 1.5 }, { at: [c[0], c[1], depth(.7)], rx: 2.3, ry: 1.7 }, { at: [e[0], e[1], depth(1)], rx: 2, ry: 1.4 }], { sides: 3 }));
    }
  }
  b.add('wool_balls', combine(balls), 'thread', { shade: 1.12 });
  b.add('ties', combine(ties), 'dot');
  b.add('bead_straps', combine(straps), 'bead');
  b.add('white_beads', combine(white), 'white');
  b.add('strap_ends', combine(red), 'thread', { shade: .7 });
  b.add('tassels', combine(strands), 'thread');

  if (upright) {
    // Teeth sink into a padded roll narrow enough for the straps to hang clear of it.
    const foot = 66 - length - 24;
    b.add('cushion', rod([-45.5, 18, 2], [45.5, 18, 2], 25, 10), 'cushion');
    b.add('stand', combine([rod([0, foot + 8, 2], [0, 4, 2], 7, 8), lathe([[0, 0], [62, 0], [62, 7], [54, 12], [0, 12]], 14).translate(0, foot, 2)]), 'wood');
  } else for (const child of b.group.children) (child as unknown as { geometry: BufferGeometry }).geometry.rotateX(-Math.PI / 2);
  b.scale(.001);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
