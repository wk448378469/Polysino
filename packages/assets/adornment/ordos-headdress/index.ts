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
  box,
  combine,
  defineParams,
  extrudeFront,
  lathe,
  lerp,
  quadMesh,
  resolveParams,
  rod,
  triMesh,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'ordos-headdress',
  version: '0.3.0',
  category: 'adornment',
  ethnicGroups: ['mongol'],
  name: { zh: '鄂尔多斯头饰', en: 'Ordos headdress' },
  summary: {
    zh: '鄂尔多斯蒙古族已婚妇女的盛装头饰：一圈银箍镶着珊瑚、松石，上下压着珊瑚珠；额前垂珠帘，两鬓垂下约 40 厘米的珠串、银花环和银铃；脑后是“凸”字形的珊瑚后帘，胸前两侧垂着包住发辫的「希布阁」。重 2–7 公斤，被称为蒙古族「头饰之冠」。',
    en: 'The festive headdress of married Ordos Mongol women: a silver headband set with coral and turquoise and edged with coral beads, a beaded forehead fringe, 40 cm side pendants of beads, silver discs and bells, a stepped coral panel behind, and two chest pieces that sheathe the braids. Weighing 2–7 kg, it is called the crown of Mongolian headdresses.',
  },
  tags: ['adornment', 'headdress', 'jewelry', 'silver', 'coral', 'ordos', 'wedding'],
  dimensions: [0.233, 0.57, 0.227],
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
      zh: '额箍前面用小银珠串成的网帘，中间长、两边短，像鹰翅；最下面一颗大松石落在眉心。',
      en: 'A net of small silver beads in front of the headband, longest at the middle like a hawk’s spread wings, ending in a large turquoise between the brows.',
    },
  },
  shibeg: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '希布阁（胸前发套）', en: 'Braid sheaths' },
    describe: {
      zh: '出嫁「分发」后，两束发辫缠在木棒上、套进绣花锥形布套，上段是缀满珊瑚的厚布垫，下沿垂银珠网，末端接一片菱形银饰，垂在胸前左右两侧。',
      en: 'After the wedding parting of the hair, each braid is wound on a wooden rod inside an embroidered conical sleeve below a coral-covered pad with a fringe of silver beads, ending in a pointed silver plate, hanging on either side of the chest.',
    },
  },
  sleeve: {
    type: 'choice',
    default: 'cloth',
    options: ['cloth', 'silver'],
    optionLabels: {
      cloth: { zh: '绣花布套', en: 'Cloth sleeve' },
      silver: { zh: '镂空银筒', en: 'Silver tube' },
    },
    affects: 'geometry',
    label: { zh: '发套下段', en: 'Lower sheath' },
    describe: {
      zh: '希布阁的下段：绣花的锥形布套，或者套在裹布发辫外面的镂空银筒，筒下接一片下宽的尖头银牌。没有希布阁时不起作用。',
      en: 'The lower part of the braid sheath: an embroidered conical cloth sleeve, or an openwork silver tube over the wrapped braid with a pointed plaque, widest near its foot, below it. It has no effect without the braid sheaths.',
    },
  },
  cap: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '立檐帽', en: 'Cap' },
    describe: {
      zh: '盛装时头顶不能露着，要在额箍上加戴立檐帽或包头巾。博物馆常单独陈列头饰，所以默认不戴。',
      en: 'In full dress the crown of the head is never bare: a cap with an upright brim, or a headscarf, goes on above the band. Museums often show the headdress alone, so it is off by default.',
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
    describe: { zh: '额箍衬里、后帘底布和发套的颜色。', en: 'Color of the band’s lining, the back panel’s ground and the braid sleeves.' },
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
  silverTubes: { sleeve: 'silver' },
} satisfies Record<string, Partial<OrdosHeaddressParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典', en: 'Classic' },
  gilt: { zh: '鎏金', en: 'Gilt' },
  fullDress: { zh: '盛装', en: 'Full dress' },
  silverTubes: { zh: '银筒发套', en: 'Silver sheaths' },
};

// Display head: an ellipsoid centered at HC.
const HC = 0.46;
const HY = 0.11; // half height
const RX = 0.078; // half width
const RZ = 0.095; // half depth
const KZ = RZ / RX;
// Headband: a tall silver strip between two pairs of coral bead rows.
const BAND_R = 0.082; // outer half width of the silver; depth scaled by KZ
const BAND_Y0 = HC + 0.018;
const BAND_Y1 = HC + 0.07;
const ROWS = 0.012; // height of each pair of coral rows
const SEG = 11;

/** A point outside the band at angle a (0 = front, +PI/2 = +X), and its outward normal. */
function onBand(a: number, y: number, out = 0): [Vector3Tuple, Vector3] {
  const nrm = new Vector3(Math.sin(a) / BAND_R, 0, Math.cos(a) / (BAND_R * KZ)).normalize();
  const p = new Vector3(Math.sin(a) * BAND_R, y, Math.cos(a) * BAND_R * KZ).addScaledVector(nrm, out);
  return [[p.x, p.y, p.z], nrm];
}

const plus = (a: Vector3Tuple, n: Vector3, d: number): Vector3Tuple => [a[0] + n.x * d, a[1] + n.y * d, a[2] + n.z * d];
const mix = (a: Vector3Tuple, b: Vector3Tuple, t: number): Vector3Tuple => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** Beads threaded from a down to b, as one closed ridged shell. */
function beads(a: Vector3Tuple, b: Vector3Tuple, count: number, r: number, sides = 4): BufferGeometry {
  const h = a[1] - b[1];
  const prof: Point2[] = [[0, 0]];
  for (let i = 0; i < count; i++) {
    prof.push([r, ((i + 0.5) / count) * h]);
    if (i < count - 1) prof.push([r * 0.45, ((i + 1) / count) * h]);
  }
  prof.push([0, h]);
  const g = lathe(prof, sides);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) / h;
    pos.setXYZ(i, pos.getX(i) + lerp(b[0], a[0], t), b[1] + pos.getY(i), pos.getZ(i) + lerp(b[2], a[2], t));
  }
  return g;
}

/** A thin chain that opens into a small bell at its lower end; the top is hidden in what it hangs from. */
function dangle(a: Vector3Tuple, e: Vector3Tuple, r: number, bell: number): BufferGeometry {
  const quads: Vector3Tuple[][] = [];
  const rings = [[a, r], [e, r * 0.8], [[e[0], e[1] - bell * 2.4, e[2]], bell]] as [Vector3Tuple, number][];
  const at = (k: number, i: number): Vector3Tuple => {
    const [c, w] = rings[k]!, t = (i / 3) * Math.PI * 2;
    return [c[0] + Math.sin(t) * w, c[1], c[2] + Math.cos(t) * w];
  };
  for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) quads.push([at(k + 1, i), at(k + 1, i + 1), at(k, i + 1), at(k, i)]);
  return combine([quadMesh(quads), triMesh([[at(2, 2), at(2, 1), at(2, 0)]])]);
}

/** A setting (or stone) standing on a face: base polygon, smaller top, open where it meets the face. A hollow one is a frame closed by its stone. */
function stud(at: Vector3Tuple, n: Vector3, w: number, h: number, height: number, top = 0.6, sides = 4, hollow = false): BufferGeometry {
  const u = new Vector3(0, 1, 0).cross(n).normalize();
  const v = n.clone().cross(u);
  const corner = (i: number, k: number, d: number): Vector3Tuple => {
    const a = ((i + 0.5) / sides) * Math.PI * 2;
    const f = sides === 4 ? Math.SQRT2 : 1;
    const q = new Vector3(...at).addScaledVector(u, Math.cos(a) * w * f * k).addScaledVector(v, Math.sin(a) * h * f * k).addScaledVector(n, d);
    return [q.x, q.y, q.z];
  };
  const tris: Vector3Tuple[][] = [];
  const tip = plus(at, n, height);
  for (let i = 0; i < sides; i++) {
    const [a, b, c, d] = [corner(i, 1, -0.001), corner(i + 1, 1, -0.001), corner(i + 1, top, height), corner(i, top, height)];
    tris.push([a, b, c], [a, c, d]);
    if (!hollow && sides !== 4) tris.push([d, c, tip]);
  }
  if (!hollow && sides === 4) tris.push([corner(0, top, height), corner(1, top, height), corner(2, top, height)], [corner(0, top, height), corner(2, top, height), corner(3, top, height)]);
  return triMesh(tris);
}

/** Rows of beads laid side by side on a face: a corrugated sheet from edge to edge. */
function beadRows(corner: (u: number, v: number) => Vector3Tuple, n: Vector3, rows: number, depth: number): BufferGeometry {
  const quads: Vector3Tuple[][] = [];
  for (let i = 0; i < rows * 2; i++) {
    const [v0, v1] = [i / (rows * 2), (i + 1) / (rows * 2)];
    const [d0, d1] = i % 2 ? [depth, 0] : [0, depth];
    quads.push([plus(corner(0, v0), n, d0), plus(corner(1, v0), n, d0), plus(corner(1, v1), n, d1), plus(corner(0, v1), n, d1)]);
  }
  return quadMesh(quads);
}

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
    const prof: Point2[] = [0, 1, 2, 3, 4].map((i) => {
      const t = -Math.PI / 2 + (i / 4) * Math.PI;
      // Keep the widest ring level with the lining of the headband.
      return [RX * Math.cos(t), i === 2 ? BAND_Y0 + 0.005 : HC + HY * Math.sin(t)] as Point2;
    });
    const head = lathe(prof, 8);
    head.translate(0, -HC, 0).scale(1, 1, KZ).translate(0, HC, 0);
    b.add('display_head', head, 'stand');
    b.add('display_neck', lathe([[0, HC - 0.17], [0.034, HC - 0.17], [0.034, HC - 0.07]], 6), 'stand', { shade: 0.92 });
    b.add('display_post', lathe([[0.012, 0.012], [0.012, HC - 0.17]], 5), 'stand', { shade: 0.8 });
    b.add('display_base', lathe([[0, 0], [0.075, 0], [0.075, 0.012], [0, 0.02]], 6), 'stand', { shade: 0.85 });
  }

  // Headband: silver all round, edged above and below with two rows of coral beads.
  const around = (g: BufferGeometry) => g.scale(1, 1, KZ);
  const rows = (y: number) => around(lathe([[BAND_R - 0.004, y], [BAND_R + 0.004, y + ROWS / 4], [BAND_R + 0.0005, y + ROWS / 2], [BAND_R + 0.004, y + (ROWS * 3) / 4], [BAND_R - 0.004, y + ROWS]], SEG));
  b.add('headband', around(lathe([[BAND_R, BAND_Y0 + ROWS / 2], [BAND_R, BAND_Y1 - ROWS / 2]], SEG)), 'silver', { shade: 0.82 });
  b.add('headband_lining', around(lathe([[BAND_R - 0.004, BAND_Y1], [BAND_R - 0.004, BAND_Y0]], SEG)), 'cloth');
  b.add('headband_beads_lower', rows(BAND_Y0), 'coral');
  b.add('headband_beads_upper', rows(BAND_Y1 - ROWS), 'coral');
  const mid = (BAND_Y0 + BAND_Y1) / 2;
  const settings: BufferGeometry[] = [], corals: BufferGeometry[] = [], greens: BufferGeometry[] = [];
  const mounts = 10;
  for (let i = 0; i < mounts; i++) {
    const a = (i / mounts) * Math.PI * 2;
    // Sink the setting by the chord error of the low-poly band.
    const [at, nrm] = onBand(a, mid, -0.0025);
    settings.push(stud(at, nrm, 0.0135, 0.0135, 0.006, 0.7, 5, true));
    (i % 2 ? greens : corals).push(stud(plus(at, nrm, 0.0055), nrm, 0.0098, 0.0098, 0.0085, 0.6, 5));
  }
  b.add('mounts', combine(settings), 'silver');
  b.add('mount_corals', combine(corals), 'coral', { shade: 1.08 });
  b.add('mount_turquoises', combine(greens), 'turquoise');

  // Forehead curtain: a net of small silver beads cut like a hawk's wings, ending in stones.
  if (p.fringe) {
    const n = 7;
    const net: BufferGeometry[] = [], drops: BufferGeometry[] = [];
    const len = (i: number) => lerp(0.042, 0.022, Math.abs(i / (n - 1) - 0.5) * 2);
    const top = (i: number, out: number) => onBand((i / (n - 1) - 0.5) * 1.05, BAND_Y0 + 0.003, out)[0];
    const front: Vector3Tuple[][] = [];
    for (let i = 0; i < n * 2 - 2; i++) {
      const [a, c] = [i / 2, (i + 1) / 2];
      const [oa, oc] = i % 2 ? [0.0015, 0.004] : [0.004, 0.0015];
      const [ta, tc] = [top(a, oa), top(c, oc)];
      front.push([[ta[0], ta[1] - len(a), ta[2]], [tc[0], tc[1] - len(c), tc[2]], tc, ta]);
    }
    net.push(quadMesh(front), quadMesh(front.map((q) => [...q].reverse())));
    for (let i = 0; i < n; i++) {
      const t = top(i, 0.003), big = i === (n - 1) / 2, y = t[1] - len(i) + 0.002;
      drops.push(beads([t[0], y, t[2]], [t[0], y - (big ? 0.016 : 0.01), t[2]], 1, big ? 0.006 : 0.0045, 3));
    }
    b.add('fringe_net', combine(net), 'silver', { shade: 0.9 });
    b.add('fringe_drops', combine(drops), 'turquoise');
  }

  // Side pendants in three stages: large beads, three silver flowers, bead-and-chain strings with bells.
  const PL = p.pendantLength;
  for (const s of [-1, 1] as const) {
    const side = s < 0 ? 'l' : 'r';
    const coral: BufferGeometry[] = [], green: BufferGeometry[] = [], strings: BufferGeometry[] = [], flowers: BufferGeometry[] = [];
    const out = new Vector3(s * 0.8, 0, 0.6);
    for (let i = 0; i < 3; i++) {
      const [top] = onBand(s * lerp(0.92, 1.6, i / 2), BAND_Y0 + 0.012, -0.005); // threaded through the band
      const x = s * 0.103, z = lerp(0.07, -0.004, i / 2);
      const disc: Vector3Tuple = [x, BAND_Y0 - PL * 0.4 - (i === 1 ? 0.012 : 0), z];
      const head: Vector3Tuple = [x, disc[1] + 0.013, z];
      coral.push(beads(top, mix(top, head, 0.41), 2, 0.0105), beads(mix(top, head, 0.59), head, 2, 0.0105));
      green.push(beads(mix(top, head, 0.38), mix(top, head, 0.62), 1, 0.0125));
      flowers.push(rod(plus(disc, out, -0.0025), plus(disc, out, 0.0025), 0.019, 5));
      coral.push(stud(plus(disc, out, 0.0025), out, 0.0085, 0.0085, 0.005, 0.6, 3));
      for (let k = 0; k < 2; k++) {
        const w = k ? 1 : -1;
        const a: Vector3Tuple = [x, disc[1] - 0.012, z + w * 0.0075];
        const e: Vector3Tuple = [x + s * 0.006, BAND_Y0 - PL + 0.012 + (k ? 0 : 0.012), z + w * 0.012];
        strings.push(dangle(a, e, 0.0024, 0.006));
        (k ? green : coral).push(beads(mix(a, e, 0.14), mix(a, e, 0.27), 1, 0.0065, 3));
      }
    }
    b.add(`pendant_${side}_corals`, combine(coral), 'coral');
    b.add(`pendant_${side}_turquoises`, combine(green), 'turquoise');
    b.add(`pendant_${side}_flowers`, combine(flowers), 'silver');
    b.add(`pendant_${side}_strings`, combine(strings), 'silver', { shade: 0.85 });

    // Tongue-shaped plate behind the ear, covered in coral, with one stone.
    const ea = s * 2.02;
    const [eTop, eN] = onBand(ea, BAND_Y0 + 0.004, 0.001);
    const plate = extrudeFront([[-0.02, -0.055], [-0.01, -0.07], [0.01, -0.07], [0.02, -0.055], [0.02, 0], [-0.02, 0]], 0.006);
    plate.rotateY(Math.atan2(eN.x, eN.z)).translate(...eTop);
    b.add(`ear_plate_${side}`, plate, 'coral', { shade: 0.95 });
    const face = plus([eTop[0], eTop[1] - 0.045, eTop[2]], eN, 0.003);
    b.add(`ear_plate_stone_${side}`, stud(face, eN, 0.009, 0.009, 0.005), 'turquoise');

    if (p.shibeg) {
      // Braid from the band, then the coral pad, bead net, cloth sleeve and silver tip.
      const n = new Vector3(s * 0.55, 0, 0.835).normalize();
      const u = new Vector3(0, 1, 0).cross(n).normalize();
      const c: Vector3Tuple = [s * 0.066, HC - 0.112, 0.066];
      const at = (x: number, y: number, d = 0): Vector3Tuple => [c[0] + u.x * x + n.x * d, c[1] + y, c[2] + u.z * x + n.z * d];
      const [c0] = onBand(s * 1.12, BAND_Y0 + 0.006, -0.004);
      b.add(`braid_${side}`, rod(at(0, -0.006), c0, 0.009, 3, 0.005), 'cloth');
      const pad = box([0.072, 0.07, 0.018], [0, -0.035, 0]);
      pad.rotateY(Math.atan2(n.x, n.z)).translate(...c);
      b.add(`shibeg_pad_${side}`, pad, 'cloth');
      b.add(`shibeg_corals_${side}`, beadRows((x, y) => at(lerp(-0.032, 0.032, x), lerp(-0.066, -0.004, y), 0.009), n, 5, 0.0035), 'coral');
      b.add(`shibeg_setting_${side}`, stud(at(0, -0.035, 0.0095), n, 0.0135, 0.0175, 0.005, 0.7, 4, true), 'silver');
      b.add(`shibeg_stone_${side}`, stud(at(0, -0.035, 0.0135), n, 0.0098, 0.0127, 0.004, 0.75), 'turquoise');
      // The sleeve holds the braid's end wound round its rod.
      const silver = p.sleeve === 'silver';
      const ring = (y: number, r: number) => (i: number): Vector3Tuple => {
        const a = (i / 5) * Math.PI * 2;
        return at(Math.sin(a) * r, y, Math.cos(a) * r);
      };
      const tube = (lo: (i: number) => Vector3Tuple, hi: (i: number) => Vector3Tuple) =>
        quadMesh([0, 1, 2, 3, 4].map((i) => [lo(i), lo(i + 1), hi(i + 1), hi(i)]));
      // Open at the top, inside the pad.
      const foot = ring(-0.22, 0.011);
      b.add(`shibeg_sleeve_${side}`, combine([
        tube(foot, ring(-0.064, 0.0215)),
        triMesh([1, 2, 3].map((i) => [foot(0), foot(i + 1), foot(i)])),
      ]), 'cloth', { shade: 1.25 });
      // The silver tube slips over the wrapped braid, which shows above it.
      if (silver) b.add(`shibeg_tube_${side}`, tube(ring(-0.212, 0.0135), ring(-0.112, 0.0195)), 'silver', { shade: 0.95 });
      const tip = extrudeFront(silver
        ? [[0, -0.066], [0.0205, -0.04], [0.008, 0], [-0.008, 0], [-0.0205, -0.04]]
        : [[0, -0.062], [0.017, -0.026], [0.009, 0], [-0.009, 0], [-0.017, -0.026]], 0.004);
      tip.rotateY(Math.atan2(n.x, n.z)).translate(...at(0, -0.215));
      b.add(`shibeg_tip_${side}`, tip, 'silver', { shade: 0.9 });
      const net: BufferGeometry[] = [];
      for (let k = 0; k < 4; k++) {
        const x = lerp(-0.03, 0.03, k / 3);
        net.push(dangle(at(x, -0.066, 0.006), at(x * 1.05, -0.125 - (k % 3 ? 0.012 : 0), 0.016), 0.0032, 0.0062));
      }
      b.add(`shibeg_net_${side}`, combine(net), 'silver', { shade: 0.82 });
    }
  }

  // Back panel: strings of coral run down the narrow top and across the wide foot.
  if (p.backPanel !== 'none') {
    const h = p.backPanel === 'large' ? 0.36 : 0.22;
    const y0 = BAND_Y0 + 0.006, yn = y0 - h * 0.46, y1 = y0 - h;
    const zb = -(BAND_R * KZ + 0.003), n = new Vector3(0, 0, -1);
    const wt = 0.04, wf = p.backPanel === 'large' ? 0.1 : 0.082, ws = wf * 0.82;
    const cloth = extrudeFront([[-wt, y0], [-wt, yn], [-ws, yn], [-wf, y1], [wf, y1], [ws, yn], [wt, yn], [wt, y0]], 0.006);
    cloth.translate(0, 0, zb);
    b.add('back_panel', cloth, 'cloth');
    const zf = zb - 0.003;
    b.add('back_corals_upper', beadRows((u, v) => [lerp(-wt, wt, v) * 0.95, lerp(yn, y0 - 0.004, u), zf], n, 6, 0.004), 'coral');
    b.add('back_corals_lower', beadRows((u, v) => [lerp(1, -1, u) * lerp(wf, ws, v) * 0.96, lerp(y1 + 0.004, yn - 0.004, v), zf], n, 6, 0.004), 'coral');
    const spots: [number, number][] = [[0, (y0 + yn) / 2], [-wf * 0.42, (y1 + yn) / 2], [wf * 0.42, (y1 + yn) / 2]];
    b.add('back_mounts', combine(spots.map(([x, y]) => stud([x, y, zf], n, 0.018, 0.022, 0.006, 0.7, 4, true))), 'silver');
    b.add('back_stones', combine(spots.map(([x, y]) => stud([x, y, zf - 0.005], n, 0.0132, 0.0162, 0.005, 0.75))), 'turquoise');
    const drops: BufferGeometry[] = [];
    for (let k = 0; k < 6; k++) drops.push(beads([lerp(-wf, wf, k / 5) * 0.88, y1 + 0.005, zb], [lerp(-wf, wf, k / 5) * 0.88, y1 - 0.014, zb], 1, 0.009, 3));
    b.add('back_drops', combine(drops), 'turquoise');
  }

  // Cap with an upright, slightly flaring brim, a red crown and a knob.
  if (p.cap) {
    const y = BAND_Y1 - 0.002;
    b.add('cap_brim', around(lathe([[0.083, y], [0.095, y + 0.05], [0.083, y + 0.05]], 8)), 'cloth', { shade: 1.1 });
    b.add('cap_crown', around(lathe([[0.084, y + 0.049], [0.055, y + 0.066], [0, y + 0.073]], 8)), 'cap');
    b.add('cap_knob', beads([0, y + 0.092, 0], [0, y + 0.068, 0], 1, 0.011, 4), 'coral', { shade: 1.1 });
  }

  b.centerOnGround({ z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
