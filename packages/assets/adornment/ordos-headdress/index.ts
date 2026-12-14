/**
 * Ordos headdress (鄂尔多斯头饰), the married woman's headdress of the Ordos
 * Mongols: a headband set with coral mounts, a forehead fringe, long side
 * pendants of beads, silver discs and bells, a back panel, and the two chest
 * pieces (希布阁) that hold the braids. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. Shown on a neutral display head
 * (`stand`); without it, the headdress keeps the same layout around an empty
 * head-sized space. The face points +Z.
 */
import type { BufferGeometry } from 'three';
import { Vector3, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  defineParams,
  extrudeFront,
  extrudeSide,
  lathe,
  lerp,
  resolveParams,
  ring,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'ordos-headdress',
  version: '0.1.0',
  category: 'adornment',
  ethnicGroups: ['mongol'],
  name: { zh: '鄂尔多斯头饰', en: 'Ordos headdress' },
  summary: {
    zh: '鄂尔多斯蒙古族已婚妇女的盛装头饰：额箍上镶珊瑚、松石，额前垂珠帘，两鬓垂下约 40 厘米的珠串、银花环和银铃，脑后有后帘，胸前两侧垂着包住发辫的「希布阁」。重 2–7 公斤，被称为蒙古族「头饰之冠」。',
    en: 'The festive headdress of married Ordos Mongol women: a headband set with coral and turquoise, a beaded forehead fringe, 40 cm side pendants of beads, silver discs and bells, a back panel, and two chest pieces that sheathe the braids. Weighing 2–7 kg, it is called the crown of Mongolian headdresses.',
  },
  tags: ['adornment', 'headdress', 'jewelry', 'silver', 'coral', 'ordos', 'wedding'],
  dimensions: [0.26, 0.6, 0.26],
  etiquette: {
    zh: '只有已婚妇女佩戴，婚礼「分发」后才戴上；不要给未婚少女角色佩戴，也不要做成可拾取、拆卖的战利品。',
    en: 'Worn only by married women, put on after the wedding parting of the hair. Do not put it on unmarried girls, and do not make it loot to be picked up or broken up and sold.',
  },
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  backPanel: {
    type: 'choice',
    default: 'small',
    options: ['none', 'small', 'large'],
    optionLabels: {
      none: { zh: '无后帘', en: 'None' },
      small: { zh: '小后帘', en: 'Small' },
      large: { zh: '大后帘', en: 'Large' },
    },
    affects: 'geometry',
    label: { zh: '后帘', en: 'Back panel' },
    describe: {
      zh: '脑后上窄下宽的珊瑚后帘，各旗不同：没有后帘的、垂到肩上的小后帘、披满后背的大后帘。',
      en: 'The coral panel behind the head, narrow at the top and wide below. It varies by banner: none, a small one to the shoulders, or a large one over the back.',
    },
  },
  pendantLength: {
    type: 'range',
    default: 0.4,
    min: 0.3,
    max: 0.5,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '两鬓垂串长度', en: 'Side pendant length' },
    describe: {
      zh: '从额箍两鬓垂到肩头、胸前的珠串，一般长约 40 厘米。',
      en: 'The strands that hang from the temples to the shoulders and chest, usually about 40 cm long.',
    },
  },
  fringe: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '额前珠帘', en: 'Forehead fringe' },
    describe: {
      zh: '额箍前面中间长、两边短的珠帘，最下面一颗大珠落在眉心。',
      en: 'A fringe of beads in front of the headband, longest at the middle, ending in a large bead between the brows.',
    },
  },
  shibeg: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '希布阁（胸前发套）', en: 'Braid sheaths' },
    describe: {
      zh: '出嫁「分发」后，两束发辫缠在木棒上、套进绣花锥形布套，上段是缀满珊瑚的扁圆垫，垂在胸前左右两侧。',
      en: 'After the wedding parting of the hair, each braid is wound on a wooden rod inside an embroidered conical sleeve below a coral-covered pad, hanging on either side of the chest.',
    },
  },
  cap: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '立檐帽', en: 'Cap' },
    describe: {
      zh: '盛装时头顶不能露着，要在额箍上加戴圆顶立檐帽或包头巾。博物馆常单独陈列头饰，所以默认不戴。',
      en: 'In full dress the crown of the head is never bare: a round cap with an upright brim, or a headscarf, goes on above the band. Museums often show the headdress alone, so it is off by default.',
    },
  },
  stand: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '展示头模', en: 'Display head' },
    describe: {
      zh: '中性的展示用头模和底座。用在角色身上时关掉。',
      en: 'A neutral display head and base. Turn it off to fit the headdress on a character.',
    },
  },
  coralColor: {
    type: 'color',
    default: '#c3443a',
    label: { zh: '珊瑚', en: 'Coral' },
    describe: { zh: '红珊瑚的颜色，是头饰的主色。', en: 'Red coral, the main color of the headdress.' },
  },
  turquoiseColor: {
    type: 'color',
    default: '#3f9e93',
    label: { zh: '绿松石', en: 'Turquoise' },
    describe: { zh: '绿松石的颜色，与珊瑚形成红绿对比。', en: 'Turquoise, set against the red of the coral.' },
  },
  silverColor: {
    type: 'color',
    default: '#c8cbd0',
    label: { zh: '银饰', en: 'Silver' },
    describe: { zh: '银托、银花环、银铃的颜色（也有鎏金的）。', en: 'Color of the silver mounts, discs and bells (some are gilded).' },
  },
  clothColor: {
    type: 'color',
    default: '#24212a',
    label: { zh: '布底', en: 'Cloth' },
    describe: { zh: '额箍和发套的布底颜色。', en: 'Color of the cloth base of the band and the braid sleeves.' },
  },
  capColor: {
    type: 'color',
    default: '#a3322c',
    label: { zh: '帽子', en: 'Cap' },
    describe: { zh: '立檐帽帽顶的颜色。', en: 'Color of the cap crown.' },
  },
  standColor: {
    type: 'color',
    default: '#d3ccbf',
    label: { zh: '头模', en: 'Display head' },
    describe: { zh: '展示头模和底座的颜色。', en: 'Color of the display head and base.' },
  },
});

export type OrdosHeaddressParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  gilt: { silverColor: '#d2ad58' },
  fullDress: { cap: true, backPanel: 'large' },
} satisfies Record<string, Partial<OrdosHeaddressParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  gilt: { zh: '鎏金', en: 'Gilt' },
  fullDress: { zh: '盛装', en: 'Full dress' },
};

// Display head: an ellipsoid centered at HC.
const HC = 0.46;
const HY = 0.11; // half height
const RX = 0.078; // half width
const RZ = 0.095; // half depth
const KZ = RZ / RX;
// Headband
const BAND_Y0 = HC + 0.025;
const BAND_Y1 = HC + 0.055;
const BAND_R = 0.08; // outer half width; depth scaled by KZ

/** A point on the outside of the band at angle a (0 = front, +PI/2 = +X), and its outward normal. */
function onBand(a: number, y: number, out = 0): [Vector3Tuple, Vector3] {
  const nrm = new Vector3(Math.sin(a) / BAND_R, 0, Math.cos(a) / (BAND_R * KZ)).normalize();
  const p = new Vector3(Math.sin(a) * BAND_R, y, Math.cos(a) * BAND_R * KZ).addScaledVector(nrm, out);
  return [[p.x, p.y, p.z], nrm];
}

/** A small double cone (bead), pointing along Y. */
function bead(r: number, at: Vector3Tuple, sides = 4): BufferGeometry {
  const g = lathe([[0, -r], [r, 0], [0, r]], sides);
  g.translate(...at);
  return g;
}

const plus = (a: Vector3Tuple, n: Vector3, d: number): Vector3Tuple => [a[0] + n.x * d, a[1] + n.y * d, a[2] + n.z * d];

export function createAsset(input: Partial<OrdosHeaddressParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('coral', p.coralColor)
    .zone('turquoise', p.turquoiseColor)
    .zone('silver', p.silverColor)
    .zone('cloth', p.clothColor)
    .zone('cap', p.capColor)
    .zone('stand', p.standColor);

  // Display head on a neck and round base.
  if (p.stand) {
    const prof: Point2[] = [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const t = -Math.PI / 2 + (i / 6) * Math.PI;
      return [RX * Math.cos(t), HC + HY * Math.sin(t)] as Point2;
    });
    const head = lathe(prof, 8);
    head.translate(0, -HC, 0).scale(1, 1, KZ).translate(0, HC, 0);
    b.add('display_head', head, 'stand');
    b.add('display_neck', lathe([[0.034, HC - 0.17], [0.032, HC - 0.08]], 8), 'stand', { shade: 0.92 });
    b.add('display_post', lathe([[0.012, 0.02], [0.012, HC - 0.17]], 6), 'stand', { shade: 0.8 });
    b.add('display_base', lathe([[0.075, 0], [0.075, 0.012], [0.05, 0.02], [0, 0.021]], 10), 'stand', { shade: 0.85 });
  }

  // Headband: cloth base with silver-set coral and turquoise mounts across the front.
  const band = ring(BAND_R - 0.008, BAND_R, BAND_Y0, BAND_Y1, 12);
  band.scale(1, 1, KZ);
  b.add('headband', band, 'cloth');
  const mounts = 9;
  const bandMid = (BAND_Y0 + BAND_Y1) / 2;
  for (let i = 0; i < mounts; i++) {
    const a = lerp(-1.45, 1.45, i / (mounts - 1));
    const [at, nrm] = onBand(a, bandMid);
    const big = i === 4;
    b.add(`mount_${i + 1}`, rod(at, plus(at, nrm, 0.005), big ? 0.013 : 0.011, 4), 'silver');
    const stone = rod(plus(at, nrm, 0.005), plus(at, nrm, big ? 0.014 : 0.012), big ? 0.009 : 0.0075, 3, 0.003);
    b.add(`mount_stone_${i + 1}`, stone, i === 0 || i === 4 || i === mounts - 1 ? 'turquoise' : 'coral');
  }

  // Forehead fringe: longest at the middle, a large bead between the brows.
  if (p.fringe) {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) - 0.5; // -0.5 .. 0.5
      const [top] = onBand(t * 0.75, BAND_Y0, 0.003);
      const len = lerp(0.045, 0.016, Math.abs(t) * 2);
      const bot: Vector3Tuple = [top[0], top[1] - len, top[2] + 0.002];
      b.add(`fringe_${i + 1}`, rod(top, bot, 0.0016, 3), 'coral');
      b.add(`fringe_bead_${i + 1}`, bead(i === 2 ? 0.0065 : 0.004, bot), i === 2 ? 'turquoise' : 'coral');
    }
  }

  // Side pendants from the temples: bead strands -> three silver discs -> tassels with bells.
  const PL = p.pendantLength;
  const upper = PL * 0.42;
  const lower = PL * 0.5;
  for (const s of [-1, 1] as const) {
    const side = s < 0 ? 'l' : 'r';
    const x0 = s * (BAND_R + 0.006);
    const top = BAND_Y0 + 0.004;
    const discY = top - upper;
    for (let i = 0; i < 4; i++) {
      const z = lerp(-0.026, 0.026, i / 3);
      const zd = lerp(-0.032, 0.032, Math.round((i / 3) * 2) / 2);
      const a: Vector3Tuple = [x0, top, z * 0.6];
      const c: Vector3Tuple = [x0 + s * 0.004, discY + 0.014, zd];
      b.add(`pendant_${side}_strand_${i + 1}`, rod(a, c, 0.0018, 3), i % 2 ? 'turquoise' : 'coral');
      if (i % 3 === 0) b.add(`pendant_${side}_bead_${i + 1}`, bead(0.0045, [lerp(a[0], c[0], 0.5), lerp(a[1], c[1], 0.5), lerp(a[2], c[2], 0.5)]), i % 2 ? 'coral' : 'turquoise');
    }
    [-0.032, 0, 0.032].forEach((z, d) => {
      const cx = x0 + s * 0.004;
      b.add(`pendant_${side}_disc_${d + 1}`, rod([cx - 0.002, discY, z], [cx + 0.002, discY, z], 0.014, 5), 'silver');
      b.add(`pendant_${side}_disc_stone_${d + 1}`, rod([cx + s * 0.002, discY, z], [cx + s * 0.005, discY, z], 0.006, 3), 'coral');
      [-0.006, 0.006].forEach((dz, k) => {
        const a: Vector3Tuple = [cx, discY - 0.013, z + dz];
        const e: Vector3Tuple = [cx, discY - 0.013 - lower * (k === 1 ? 1 : 0.88), z + dz * 1.4];
        b.add(`pendant_${side}_tassel_${d + 1}_${k + 1}`, rod(a, e, 0.0014, 3), k === 1 ? 'coral' : 'turquoise');
        b.add(`pendant_${side}_bell_${d + 1}_${k + 1}`, rod([e[0], e[1] - 0.008, e[2]], [e[0], e[1] + 0.002, e[2]], 0.0045, 3, 0.0015), 'silver');
      });
    });

    // Tongue-shaped coral plates behind the ears, each with one silver-set stone.
    const tongue = extrudeSide([[-0.02, 0], [0.02, 0], [0.022, -0.045], [0.012, -0.068], [-0.012, -0.068], [-0.022, -0.045]], 0.005);
    tongue.translate(s * (BAND_R + 0.004), BAND_Y0 + 0.004, -0.05);
    b.add(`ear_plate_${side}`, tongue, 'coral', { shade: 0.95 });
    const ex = s * (BAND_R + 0.0065);
    b.add(`ear_plate_mount_${side}`, rod([ex, BAND_Y0 - 0.03, -0.05], [ex + s * 0.005, BAND_Y0 - 0.03, -0.05], 0.009, 5), 'silver');
    b.add(`ear_plate_stone_${side}`, rod([ex + s * 0.005, BAND_Y0 - 0.03, -0.05], [ex + s * 0.009, BAND_Y0 - 0.03, -0.05], 0.006, 4, 0.002), 'turquoise');

    if (p.shibeg) {
      // Braid cord from the band, then the coral pad and the conical sleeve.
      const [c0] = onBand(s * 1.05, BAND_Y0, 0.002);
      const c1: Vector3Tuple = [s * 0.09, HC - 0.06, 0.06];
      const padTop = HC - 0.125;
      const c2: Vector3Tuple = [s * 0.08, padTop, 0.07];
      b.add(`braid_${side}_upper`, rod(c0, c1, 0.004, 4), 'cloth');
      b.add(`braid_${side}`, rod(c1, c2, 0.004, 4), 'cloth');
      const pad = extrudeFront([[-0.026, 0], [0.026, 0], [0.032, -0.03], [0.026, -0.065], [0.012, -0.08], [-0.012, -0.08], [-0.026, -0.065], [-0.032, -0.03]], 0.022);
      pad.translate(c2[0], padTop, c2[2]);
      b.add(`shibeg_pad_${side}`, pad, 'coral');
      b.add(`shibeg_pad_stone_${side}`, rod([c2[0], padTop - 0.04, c2[2] + 0.011], [c2[0], padTop - 0.04, c2[2] + 0.017], 0.01, 5, 0.006), 'silver');
      const sleeveTop = padTop - 0.08;
      b.add(`shibeg_sleeve_${side}`, rod([c2[0], sleeveTop - 0.17, c2[2]], [c2[0], sleeveTop, c2[2]], 0.009, 6, 0.019), 'cloth');
      b.add(`shibeg_sleeve_band_${side}`, rod([c2[0], sleeveTop - 0.03, c2[2]], [c2[0], sleeveTop - 0.015, c2[2]], 0.0175, 6, 0.0185), 'silver', { shade: 0.9 });
      // Silver tassels with bells along the bottom of the pad.
      for (let k = 0; k < 3; k++) {
        const x = c2[0] + lerp(-0.022, 0.022, k / 2);
        const a: Vector3Tuple = [x, sleeveTop + 0.004, c2[2] + 0.014];
        const e: Vector3Tuple = [x * (1 + 0.04 * s * (k - 1)), sleeveTop - 0.06, c2[2] + 0.022];
        b.add(`shibeg_tassel_${side}_${k + 1}`, rod(a, e, 0.0013, 3), 'silver');
        b.add(`shibeg_bell_${side}_${k + 1}`, rod([e[0], e[1] - 0.008, e[2]], [e[0], e[1] + 0.002, e[2]], 0.004, 3, 0.0015), 'silver', { shade: 0.85 });
      }
    }
  }

  // Back panel: narrow upper part, wide lower part, set with turquoise mounts.
  if (p.backPanel !== 'none') {
    const h = p.backPanel === 'large' ? 0.36 : 0.22;
    const pts: Point2[] = [
      [-0.045, 0], [0.045, 0], [0.045, -h * 0.35], [0.08, -h * 0.42], [0.08, -h], [-0.08, -h], [-0.08, -h * 0.42], [-0.045, -h * 0.35],
    ];
    const panel = extrudeFront(pts, 0.006);
    const zb = -(BAND_R * KZ + 0.006);
    panel.translate(0, BAND_Y1, zb);
    b.add('back_panel', panel, 'coral', { shade: 0.92 });
    [[0, -h * 0.18], [-0.042, -h * 0.65], [0.042, -h * 0.65]].forEach(([x, dy], i) => {
      const y = BAND_Y1 + dy!;
      b.add(`back_mount_${i + 1}`, rod([x!, y, zb - 0.003], [x!, y, zb - 0.008], 0.013, 4), 'silver');
      b.add(`back_stone_${i + 1}`, rod([x!, y, zb - 0.008], [x!, y, zb - 0.013], 0.008, 3, 0.003), 'turquoise');
    });
    // A row of short strands along the bottom edge.
    for (let k = 0; k < 3; k++) {
      const x = lerp(-0.06, 0.06, k / 2);
      const y = BAND_Y1 - h;
      b.add(`back_tassel_${k + 1}`, rod([x, y, zb], [x, y - 0.05, zb], 0.0015, 3), k % 2 ? 'turquoise' : 'coral');
    }
  }

  // Round cap with an upright brim above the band.
  if (p.cap) {
    // Open band: the crown hides its inside.
    const brim = lathe([[BAND_R + 0.006, BAND_Y1], [BAND_R + 0.006, BAND_Y1 + 0.035], [0.072, BAND_Y1 + 0.035]], 10);
    brim.scale(1, 1, KZ);
    b.add('cap_brim', brim, 'cloth', { shade: 1.1 });
    const crown = lathe([[0.075, BAND_Y1], [0.074, BAND_Y1 + 0.04], [0.06, BAND_Y1 + 0.07], [0.03, BAND_Y1 + 0.088], [0, BAND_Y1 + 0.092]], 10);
    crown.translate(0, -BAND_Y1, 0).scale(1, 1, KZ).translate(0, BAND_Y1, 0);
    b.add('cap_crown', crown, 'cap');
    b.add('cap_knot', bead(0.012, [0, BAND_Y1 + 0.1, 0], 5), 'coral');
  }

  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
