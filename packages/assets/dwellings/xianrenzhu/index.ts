/**
 * Xianrenzhu (斜仁柱, also 仙人柱 / 撮罗子), the conical pole lodge of the
 * Oroqen (and Evenki): twenty to thirty poles leaning on two or three forked
 * main poles, covered with sewn birch bark in summer and roe-deer hides in
 * winter. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at the center of the floor, the door facing +Z.
 */
import { LatheGeometry, Vector2, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  createRandom,
  defineParams,
  hash2,
  lathe,
  lerp,
  quadMesh,
  resolveParams,
  rock,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'xianrenzhu',
  version: '0.2.1',
  category: 'dwellings',
  ethnicGroups: ['oroqen', 'evenki'],
  name: { zh: '斜仁柱', en: 'Conical pole lodge' },
  summary: {
    zh: '鄂伦春族的圆锥形住所，又写作仙人柱，俗称撮罗子：二三十根木杆斜靠在带杈的主杆上，夏天围桦树皮，冬天围狍皮，顶上留烟口。搬迁时只带走围子，木杆留在原地。鄂温克族也住这种房子。',
    en: 'The conical pole lodge of the Oroqen: twenty to thirty poles leaning on forked main poles, covered with sewn birch bark in summer and roe-deer hides in winter, with a smoke hole at the top. When the camp moves only the covers go; the poles stay. The Evenki live in the same kind of lodge.',
  },
  tags: ['dwelling', 'conical', 'birch-bark', 'hunting', 'forest', 'greater-khingan'],
  dimensions: [4.681, 4.208, 4.616],
  etiquette: {
    zh: '营地里的几座斜仁柱横排成一列，不前后排列（后方树上挂着神盒）；正对门的「玛路」是尊位，不要当作普通角落。',
    en: 'Lodges in a camp stand side by side in one row, never one behind another (spirit boxes hang in the trees behind them). The seat opposite the door is the place of honor, not an ordinary corner.',
  },
  triangleBudget: 5000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range',
    default: 4.5,
    min: 3.5,
    max: 5.5,
    step: 0.1,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '底径', en: 'Diameter' },
    describe: {
      zh: '地面直径，一般 4–5.5 米，高约 3–4 米。',
      en: 'Floor diameter, usually 4–5.5 m, about 3–4 m high.',
    },
  },
  poles: {
    type: 'range',
    default: 26,
    min: 20,
    max: 32,
    step: 1,
    affects: 'geometry',
    label: { zh: '木杆数', en: 'Poles' },
    describe: {
      zh: '先用两三根带杈的主杆互相咬住，再把其余木杆依次搭上去，共二三十根。',
      en: 'Two or three forked main poles lock together first; the rest lean on them, twenty to thirty in all.',
    },
  },
  cover: {
    type: 'choice',
    default: 'birchBark',
    options: ['birchBark', 'roeHide', 'frame'],
    optionLabels: {
      birchBark: { zh: '桦皮围子（夏）', en: 'Birch bark (summer)' },
      roeHide: { zh: '狍皮围子（冬）', en: 'Roe-deer hide (winter)' },
      frame: { zh: '只留骨架', en: 'Bare frame' },
    },
    affects: 'geometry',
    label: { zh: '围子', en: 'Cover' },
    describe: {
      zh: '夏天围蒸软、缝成长条的桦树皮，从下往上一层压一层；冬天围六七十张狍皮缝成的大围子。迁走时只带走围子，留下骨架。',
      en: 'In summer, strips of steamed and sewn birch bark, laid from the bottom up so each row overlaps the one below; in winter, large covers sewn from sixty or seventy roe-deer hides. When the camp moves, the covers go and the bare frame stays.',
    },
  },
  door: {
    type: 'choice',
    default: 'open',
    options: ['open', 'closed'],
    optionLabels: {
      open: { zh: '门帘卷起', en: 'Rolled up' },
      closed: { zh: '门帘放下', en: 'Down' },
    },
    affects: 'geometry',
    label: { zh: '门帘', en: 'Door curtain' },
    describe: {
      zh: '门开在背风向阳的一侧。夏天挂柳条或芦苇编的帘子，冬天挂狍皮帘。',
      en: 'The door faces away from the wind, toward the sun. A woven willow or reed curtain hangs there in summer, a roe-deer hide in winter.',
    },
  },
  poleColor: {
    type: 'color',
    default: '#8c7356',
    label: { zh: '木杆', en: 'Poles' },
    describe: { zh: '桦木、落叶松或柳木杆的颜色。', en: 'Color of the birch, larch or willow poles.' },
  },
  barkColor: {
    type: 'color',
    default: '#cdb78c',
    label: { zh: '桦皮', en: 'Birch bark' },
    describe: { zh: '揭去白色外皮、蒸软后的桦树皮颜色（浅黄褐）。现代展示用的房子也常把白色一面朝外。', en: 'Birch bark with the white outer layer peeled and steamed: a light buff color. Lodges built for display today often show the white side.' },
  },
  hideColor: {
    type: 'color',
    default: '#8a6a4c',
    label: { zh: '狍皮', en: 'Roe-deer hide' },
    describe: { zh: '冬季狍皮围子的颜色。', en: 'Color of the winter roe-deer hide cover.' },
  },
  curtainColor: {
    type: 'color',
    default: '#9c8a5a',
    label: { zh: '门帘', en: 'Curtain' },
    describe: { zh: '柳条、芦苇帘或狍皮帘的颜色。', en: 'Color of the willow, reed or hide curtain.' },
  },
});

export type XianrenzhuParams = ParamValues<typeof params>;

export const presets = {
  summer: {},
  whiteBark: { barkColor: '#dcd8cc' },
  winter: { cover: 'roeHide', door: 'closed', curtainColor: '#7a5c40' },
  leftBehind: { cover: 'frame' },
} satisfies Record<string, Partial<XianrenzhuParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  summer: { zh: '夏季', en: 'Summer' },
  whiteBark: { zh: '白桦皮', en: 'White bark' },
  winter: { zh: '冬季', en: 'Winter' },
  leftBehind: { zh: '迁走后留下的骨架', en: 'Frame left behind' },
};

/** A thin sheet lying on the cone between two angles: outside, inside and all four edges. */
function sheet(rAt: (y: number) => number, a0: number, a1: number, y0: number, y1: number, segs: number, off0: number, off1: number, sag: number): BufferGeometry {
  // The chords of the sheet must clear the round frame beneath them.
  const chord = 1 / Math.cos((a1 - a0) / segs / 2);
  const at = (i: number, up: boolean, out: number): Vector3Tuple => {
    const a = lerp(a0, a1, i / segs), y = up ? y1 : Math.max(0.01, y0 + (i % 2 ? -sag : sag));
    const r = (rAt(y) + (up ? off1 : off0)) * chord + out;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  };
  const t = 0.018, quads: Vector3Tuple[][] = [];
  for (let i = 0; i < segs; i++) {
    const [a, b, c, d] = [at(i, false, t), at(i + 1, false, t), at(i + 1, true, t), at(i, true, t)];
    const [e, f, g, h] = [at(i, false, 0), at(i + 1, false, 0), at(i + 1, true, 0), at(i, true, 0)];
    quads.push([a, b, c, d], [f, e, h, g], [e, f, b, a], [d, c, g, h]);
    if (i === 0) quads.push([e, a, d, h]);
    if (i === segs - 1) quads.push([b, f, g, c]);
  }
  return quadMesh(quads);
}

export function createAsset(input: Partial<XianrenzhuParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('poles', p.poleColor)
    .zone('bark', p.barkColor)
    .zone('hide', p.hideColor)
    .zone('curtain', p.curtainColor)
    .zone('hearth', '#77716a');

  const rng = createRandom(7);
  const R = p.diameter / 2;
  const apexY = p.diameter * 0.76; // where the poles cross
  const rAt = (y: number) => R * (1 - y / apexY); // cone radius of the pole surface
  const doorW = 1.3;
  const doorH = 1.5;
  const gap0 = Math.asin(doorW / 2 / R);

  // Poles: door posts either side of the door, the forked main poles, then the rest evenly around.
  const n = p.poles;
  for (let i = 0; i < n; i++) {
    const isDoorPost = i === 0 || i === n - 1;
    const a = isDoorPost ? (i === 0 ? gap0 : -gap0) : gap0 + ((Math.PI * 2 - 2 * gap0) * i) / (n - 1);
    const base: Vector3Tuple = [Math.sin(a) * R, 0, Math.cos(a) * R];
    // Poles cross near the axis, slightly scattered, then run on past the crossing.
    const ca = rng.range(0, Math.PI * 2);
    const cr = rng.range(0.03, 0.1);
    const cross: Vector3Tuple = [Math.cos(ca) * cr, apexY + rng.range(-0.08, 0.08), Math.sin(ca) * cr];
    const ext = rng.range(0.35, 0.9) / Math.hypot(R, apexY);
    const tip: Vector3Tuple = [
      cross[0] + (cross[0] - base[0]) * ext,
      cross[1] + (cross[1] - base[1]) * ext,
      cross[2] + (cross[2] - base[2]) * ext,
    ];
    const main = i % Math.floor(n / 3) === 1 && i < n - 1; // three forked main poles
    // Cut the slanting foot level, so the lodge and what is inside share one ground.
    const pole = rod(base, tip, main ? 0.05 : 0.038, 4, main ? 0.03 : 0.02);
    const foot = pole.getAttribute('position');
    for (let j = 0; j < foot.count; j++) if (foot.getY(j) < 0) foot.setY(j, 0);
    b.add(`pole_${i + 1}`, pole, 'poles', { shade: 0.9 + 0.2 * rng.next() });
    if (main) {
      // The fork that locks the main poles together at the top.
      const fork: Vector3Tuple = [tip[0] + rng.range(-0.25, 0.25), tip[1] - 0.1, tip[2] + rng.range(-0.25, 0.25)];
      b.add(`pole_${i + 1}_fork`, rod(cross, fork, 0.025, 4, 0.012), 'poles', { shade: 0.85 });
    }
  }
  // Willow hoop binding the crossing.
  const hoop = new LatheGeometry([new Vector2(0.13, apexY - 0.16), new Vector2(0.15, apexY - 0.1), new Vector2(0.13, apexY - 0.04)], 8);
  b.add('willow_hoop', hoop, 'poles', { shade: 0.7 });

  if (p.cover !== 'frame') {
    const bark = p.cover === 'birchBark';
    const coverTop = apexY * 0.82; // leave a smoke hole below the crossing
    const clear = (y: number) => 0.045 + 0.1 * (y / apexY); // outside the poles, which scatter toward the top
    const lots: BufferGeometry[][] = [[], [], []];
    // Three rows stand beside the door and the rest close over it. Each row laps over the one below.
    const above = Math.max(2, Math.round((coverTop - doorH) / 0.45));
    const levels = [0, 0.5, 1, ...Array.from({ length: above + 1 }, (_, i) => lerp(doorH, coverTop, i / above))];
    const jamb = gap0 - 0.006;
    for (let k = 0; k + 1 < levels.length; k++) {
      const [y0, y1] = [levels[k]!, levels[k + 1]!];
      const open = y0 < doorH - 0.01;
      const start = open ? jamb : (k % 2) * 0.35, sweep = Math.PI * 2 - (open ? 2 * jamb : 0);
      const n = Math.max(5, Math.round((sweep * rAt(y0)) / (bark ? 1.05 : 0.85)));
      const cut = (j: number) => start + (sweep * (j + (open && (j === 0 || j === n) ? 0 : 0.28 * (hash2(j % n, k, 3) - 0.5)))) / n;
      for (let j = 0; j < n; j++) {
        // Neighbouring sheets lie at two heights, so their ends overlap instead of meeting in a gap.
        const layer = (j % 2) * 0.034, tuck = 0.05 / rAt(y0);
        const lap = k ? (bark ? 0.13 : 0.06) : 0;
        const a0 = cut(j) - (open && j === 0 ? 0 : tuck), a1 = cut(j + 1) + (open && j === n - 1 ? 0 : tuck);
        const lift = bark ? 0.05 + 0.05 * hash2(j, k, 5) : 0.03;
        lots[Math.floor(hash2(j, k, 9) * 2.999)]!.push(sheet(rAt, a0, a1, y0 - lap, y1, 2, clear(y0) + layer + (k ? lift : 0), clear(y1) + layer, k && bark ? 0.03 : 0));
      }
    }
    lots.forEach((g, i) => b.add(`${bark ? 'bark_sheets' : 'hide_patches'}_${i + 1}`, combine(g), bark ? 'bark' : 'hide', { shade: [0.88, 0.98, 1.07][i]! }));

    // Inside: a hearth in the middle, the seat of honor opposite the door and a bed along each side.
    const bed = (w: number, d: number, turn: number, out: number) => {
      const logs = [0, 1, 2, 3].map((i) => rod([-w / 2, 0.07, -d / 2 + (d * (i + 0.5)) / 4], [w / 2, 0.07, -d / 2 + (d * (i + 0.5)) / 4], d / 7.6, 6));
      return combine(logs).translate(0, 0, -out).rotateY(turn);
    };
    b.add('seat_of_honor', bed(R * 0.84, 0.6, 0, R * 0.62), 'poles', { shade: 1.12 });
    for (const s of [-1, 1] as const) b.add(s < 0 ? 'bed_l' : 'bed_r', bed(R * 0.84, 0.6, (-s * Math.PI) / 2, R * 0.6), 'poles', { shade: 1.05 });
    const stones = Array.from({ length: 7 }, (_, i) => {
      const g = rock(0.1, 40 + i);
      g.computeBoundingBox();
      return g.translate(Math.sin((i / 7) * Math.PI * 2) * 0.3, -g.boundingBox!.min.y, Math.cos((i / 7) * Math.PI * 2) * 0.3);
    });
    b.add('hearth_stones', combine(stones), 'hearth');
    b.add('hearth_ash', lathe([[0, 0], [0.27, 0], [0.24, 0.025], [0, 0.04]], 8), 'hearth', { shade: 0.45 });

    // The doorway stays open between its two posts, with the curtain rolled above it or let down.
    if (p.door === 'closed') {
      b.add('door_curtain', sheet(rAt, -gap0 - 0.05, gap0 + 0.05, 0.02, doorH + 0.02, 4, 0.1, 0.12, 0), 'curtain');
    } else {
      // Tied across the front of both posts, just under the lip of the row above.
      const y = doorH - 0.23, half = Math.sin(gap0) * rAt(y) + 0.09, z = Math.cos(gap0) * rAt(y) + 0.09;
      b.add('door_curtain_rolled', rod([-half, y, z], [half, y, z], 0.075, 7), 'curtain');
    }
  }

  b.centerOnGround({ x: false, z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
