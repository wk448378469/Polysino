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
  createRandom,
  defineParams,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'xianrenzhu',
  version: '0.1.0',
  category: 'dwellings',
  ethnicGroups: ['oroqen', 'evenki'],
  name: { zh: '斜仁柱', en: 'Conical pole lodge' },
  summary: {
    zh: '鄂伦春族的圆锥形住所，又写作仙人柱，俗称撮罗子：二三十根木杆斜靠在带杈的主杆上，夏天围桦树皮，冬天围狍皮，顶上留烟口。搬迁时只带走围子，木杆留在原地。鄂温克族也住这种房子。',
    en: 'The conical pole lodge of the Oroqen: twenty to thirty poles leaning on forked main poles, covered with sewn birch bark in summer and roe-deer hides in winter, with a smoke hole at the top. When the camp moves only the covers go; the poles stay. The Evenki live in the same kind of lodge.',
  },
  tags: ['dwelling', 'conical', 'birch-bark', 'hunting', 'forest', 'greater-khingan'],
  dimensions: [4.5, 4.3, 4.5],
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
    describe: { zh: '揭去白色外皮、蒸软后的桦树皮颜色（浅黄褐）。', en: 'Birch bark with the white outer layer peeled and steamed: a light buff color.' },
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
  winter: { cover: 'roeHide', door: 'closed', curtainColor: '#7a5c40' },
  leftBehind: { cover: 'frame' },
} satisfies Record<string, Partial<XianrenzhuParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  summer: { zh: '夏季', en: 'Summer' },
  winter: { zh: '冬季', en: 'Winter' },
  leftBehind: { zh: '迁走后留下的骨架', en: 'Frame left behind' },
};

/** A band of a cone around Y between y0 and y1, optionally leaving a sector open around +Z. */
function coneBand(r0: number, r1: number, y0: number, y1: number, segments: number, gap = 0): BufferGeometry {
  const pts = [new Vector2(r0, y0), new Vector2(r1, y1)];
  return new LatheGeometry(pts, segments, gap, Math.PI * 2 - 2 * gap);
}

export function createAsset(input: Partial<XianrenzhuParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('poles', p.poleColor)
    .zone('bark', p.barkColor)
    .zone('hide', p.hideColor)
    .zone('curtain', p.curtainColor)
    .zone('shadow', '#2a2018');

  const rng = createRandom(7);
  const R = p.diameter / 2;
  const apexY = p.diameter * 0.76; // where the poles cross
  const rAt = (y: number) => R * (1 - y / apexY); // cone radius of the pole surface
  const doorW = 1.2;
  const doorH = 1.5;
  const gapAt = (y: number) => Math.asin(Math.min(0.95, doorW / 2 / Math.max(0.3, rAt(y)))) * (1 - (0.4 * y) / doorH);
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
    b.add(`pole_${i + 1}`, rod(base, tip, main ? 0.05 : 0.038, 4, main ? 0.03 : 0.02), 'poles', { shade: 0.9 + 0.2 * rng.next() });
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
    const zone = p.cover === 'birchBark' ? 'bark' : 'hide';
    const coverTop = apexY * 0.82; // leave a smoke hole below the crossing
    const off = 0.05; // cover sits outside the poles
    if (p.cover === 'birchBark') {
      // Rows of bark, each lapping over the one below.
      const rows = 5;
      for (let k = 0; k < rows; k++) {
        const y0 = (coverTop * k) / rows - (k ? 0.12 : 0);
        const y1 = (coverTop * (k + 1)) / rows;
        const gap = y1 <= doorH + 0.01 ? gapAt(y0) : y0 < doorH ? gapAt(y0) : 0;
        const band = coneBand(rAt(Math.max(0, y0)) + off + 0.02, rAt(y1) + off, Math.max(0, y0), y1, 16, gap);
        b.add(`bark_row_${k + 1}`, band, zone, { shade: 0.9 + 0.12 * ((k * 7) % 3) / 2 });
      }
    } else {
      // Two large hide covers wrapping from the sides, seam at the back.
      const lower = coneBand(rAt(0) + off, rAt(doorH) + off, 0, doorH, 14, gapAt(0));
      b.add('hide_cover_lower', lower, zone);
      const upper = coneBand(rAt(doorH) + off + 0.01, rAt(coverTop) + off, doorH - 0.05, coverTop, 14);
      b.add('hide_cover_upper', upper, zone, { shade: 0.92 });
    }

    // Door: a dark opening, with the curtain rolled up over it or let down.
    const ga = gapAt(0);
    if (p.door === 'closed') {
      const curtain = new LatheGeometry([new Vector2(rAt(0) + off - 0.02, 0.02), new Vector2(rAt(doorH) + off - 0.02, doorH + 0.05)], 4, -ga - 0.03, 2 * ga + 0.06);
      b.add('door_curtain', curtain, 'curtain');
    } else {
      const ry = doorH + 0.02;
      const r = rAt(ry) + off + 0.06;
      const g = gapAt(ry) + 0.05;
      b.add('door_curtain_rolled', rod([Math.sin(-g) * r, ry, Math.cos(-g) * r], [Math.sin(g) * r, ry, Math.cos(g) * r], 0.07, 6), 'curtain');
      const dark = new LatheGeometry([new Vector2(rAt(0) - 0.15, 0), new Vector2(rAt(doorH) - 0.15, doorH)], 4, -ga, 2 * ga);
      b.add('door_shadow', dark, 'shadow');
    }
  }

  b.centerOnGround({ x: false, z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
