import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, hash3, polygonCap, polygonSide, polygonWall, quadMesh, resolveParams, rock, rod,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'qiang-watchtower', version: '0.2.0', category: 'architecture', ethnicGroups: ['qiang'],
  name: { zh: '羌族碉楼', en: 'Qiang stone watchtower' },
  summary: {
    zh: '岷江上游的羌寨旁，碉楼用片石和黄泥一层层垒起，平面有四角、六角、八角。工匠不画图、不吊线，墙的内面直立，外面却逐渐内收。底层封死，小门开在二层，用独木梯上下，撤走梯子便无从进入。',
    en: 'Beside the Qiang villages of the upper Min River, towers rise in courses of split stone and yellow clay. Plans have four, six or eight corners. Masons work by eye. The inner face stays upright while the outside leans gently inward. The ground floor is sealed. A log ladder leads to a small door on the second level.',
  },
  tags: ['四川', '汶川', '茂县', '理县', '石砌', '片石', '独木梯', '瞭望', 'Sichuan', 'Wenchuan', 'tower', 'stone', 'defense'],
  dimensions: [5.871, 22.223, 6.971], triangleBudget: 5000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  corners: {
    type: 'choice', options: ['four', 'six', 'eight'], default: 'four', affects: 'geometry',
    label: { zh: '平面', en: 'Plan' },
    optionLabels: { four: { zh: '四角', en: 'Four corners' }, six: { zh: '六角', en: 'Six corners' }, eight: { zh: '八角', en: 'Eight corners' } },
    describe: { zh: '碉楼平面的角数。', en: 'Number of corners in the plan.' },
  },
  height: {
    type: 'range', default: 20, min: 12, max: 30, step: 1, unit: 'm', affects: 'geometry',
    label: { zh: '墙高', en: 'Wall height' },
    describe: { zh: '墙体高度，楼层和射孔随之增减。', en: 'Height of the walls. Storeys and window slits follow it.' },
  },
  crown: {
    type: 'choice', options: ['room', 'flat'], default: 'room', affects: 'geometry',
    label: { zh: '碉顶', en: 'Top' },
    optionLabels: { room: { zh: '后墙升高', en: 'Raised back' }, flat: { zh: '平顶', en: 'Flat' } },
    describe: { zh: '平台后半的墙再升高一截，盖上顶，前面敞开；或只留一圈矮墙。', en: 'The back walls rise again under a roof and stay open in front, or only a parapet runs round the terrace.' },
  },
  balcony: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '木挑台', en: 'Balcony' },
    describe: { zh: '高处挑出的带顶小木台，见于桃坪的碉楼。', en: 'A small roofed timber balcony high on one side, as at Taoping.' },
  },
  ladder: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '独木梯', en: 'Log ladder' },
    describe: { zh: '架在二层门口的砍槽独木梯，可以撤走。', en: 'The notched log at the second-level door can be drawn away.' },
  },
  stoneColor: { type: 'color', default: '#a08c70', label: { zh: '片石', en: 'Stone' }, describe: { zh: '墙体石色，深浅自动错落。', en: 'Wall stone, with automatic variation.' } },
  woodColor: { type: 'color', default: '#6b4a30', label: { zh: '木构', en: 'Timber' }, describe: { zh: '门框、挑台和独木梯。', en: 'Door frame, balcony and ladder.' } },
});

export type WatchtowerParams = ParamValues<typeof params>;
export const presets = {
  four: {}, six: { corners: 'six', height: 22 }, eight: { corners: 'eight', height: 26, stoneColor: '#93836d' }, sealed: { ladder: false, crown: 'flat', balcony: false },
} satisfies Record<string, Partial<WatchtowerParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  four: { zh: '四角碉', en: 'Four corners' }, six: { zh: '六角碉', en: 'Six corners' }, eight: { zh: '八角碉', en: 'Eight corners' }, sealed: { zh: '撤去木梯', en: 'Ladder withdrawn' },
};

export function createAsset(input: Partial<WatchtowerParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('stone', p.stoneColor).zone('wood', p.woodColor).zone('earth', '#8d7655').zone('shadow', '#241f1a').zone('slate', '#5b5852').zone('quartz', '#e9e5da');
  const n = { four: 4, six: 6, eight: 8 }[p.corners];
  const H = p.height;
  const top = 1.3, base = top + H * .075;
  const a = (y: number) => base + (top - base) * y / H;

  // Staggered blocks stay in the plane of each wall, so the joints never gap.
  const courses = Math.round(H / .9), per = n === 4 ? 5 : n === 6 ? 3 : 2;
  const tones: Vector3Tuple[][][] = [[], [], []];
  for (let c = 0; c < courses; c++) {
    const y0 = H * c / courses, y1 = H * (c + 1) / courses;
    for (let i = 0; i < n; i++) {
      const cuts = [0, ...Array.from({ length: per - 1 }, (_, k) => (k + (c % 2 ? .75 : 1.25)) / per), 1];
      for (let k = 0; k < per; k++) {
        const [t0, t1] = [cuts[k]!, cuts[k + 1]!];
        tones[Math.floor(hash3(c, i, k, 7) * 3)]!.push([
          polygonSide(n, i, t0, a(y0), y0), polygonSide(n, i, t1, a(y0), y0), polygonSide(n, i, t1, a(y1), y1), polygonSide(n, i, t0, a(y1), y1)]);
      }
    }
  }
  ['stone_light', 'stone_mid', 'stone_dark'].forEach((name, i) => b.add(name, quadMesh(tones[i]!), 'stone', { shade: [1.12, 1, .84][i] }));

  const inTop = top - .3, deck = H - 1;
  b.add('parapet_top', combine([polygonWall(n, top + .07, inTop - .03, H + .06, H + .06), polygonWall(n, inTop - .03, top + .07, H - .01, H - .01), polygonWall(n, top + .07, top + .07, H - .01, H + .06), polygonWall(n, inTop - .03, inTop - .03, H - .01, H + .06, { inward: true })]), 'slate');
  b.add('parapet_inside', polygonWall(n, inTop, inTop, deck, H, { inward: true }), 'stone', { shade: .8 });
  b.add('terrace', polygonCap(n, inTop, deck), 'earth');

  // Everything set into a wall is built facing +Z and turned to its side.
  const onSide = (i: number, w: number, h: number, d: number, x: number, y: number, out: number) =>
    box([w, h, d], [x, y, a(y) + out - d / 2]).rotateY(i / n * Math.PI * 2);
  const slits = [], lintels = [];
  const floors = Math.floor((H - 2.2) / 2.7);
  const perch = p.balcony ? Math.max(2, Math.round(floors * .7)) : -1, side = 1;
  for (let f = 1; f <= floors; f++) {
    const y = f * 2.7 + 1.4;
    for (let i = 0; i < n; i++) {
      if (f === 1 && i === 0) continue;
      if ((i + f) % 2 || (i === side && Math.abs(f - perch) < 2)) continue;
      slits.push(onSide(i, .2, .62, .2, 0, y, .035));
      lintels.push(onSide(i, .62, .13, .2, 0, y + .375, .07));
    }
  }
  b.add('window_slits', combine(slits), 'shadow');
  b.add('window_lintels', combine(lintels), 'stone', { shade: .72 });
  const sill = 2.8;
  b.add('door_opening', onSide(0, .74, 1.5, .25, 0, sill + .75, .06), 'shadow');
  b.add('door_frame', combine([onSide(0, .14, 1.5, .3, -.44, sill + .75, .12), onSide(0, .14, 1.5, .3, .44, sill + .75, .12),
    onSide(0, 1.3, .18, .3, 0, sill + 1.58, .12), onSide(0, 1.2, .14, .45, 0, sill - .06, .3)]), 'wood');
  if (p.ladder) {
    const foot: Vector3Tuple = [0, 0, base + 1.25], head: Vector3Tuple = [0, sill + .3, a(sill) + .26];
    const ladder = rod(foot, head, .13, 7, .11);
    // Cut the foot level with the ground, preserving the angle at the sill.
    const pos = ladder.getAttribute('position');
    for (let i = 0; i < pos.count; i++) if (pos.getY(i) < .13) pos.setY(i, 0);
    b.add('log_ladder', ladder, 'wood', { shade: 1.25 });
    b.add('ladder_notches', combine(Array.from({ length: 8 }, (_, i) => {
      const t = (i + .8) / 9;
      return box([.22, .05, .12], [0, foot[1] + (head[1] - foot[1]) * t, foot[2] + (head[2] - foot[2]) * t + .1]);
    })), 'wood', { shade: .7 });
  }
  if (p.balcony) {
    // A roofed platform on two brackets, with its doorway in the wall behind.
    const y = perch * 2.7 + .1, w = Math.min(1.8, 2 * a(y + 2) * Math.tan(Math.PI / n) * .78), d = .85, wall = a(y), lean = .075;
    const turn = (g: BufferGeometry) => g.rotateY(side / n * Math.PI * 2);
    b.add('balcony_door', turn(box([w * .42, 1.5, .3], [0, y + .8, a(y + .8) - .02])), 'shadow');
    const bars = Array.from({ length: 6 }, (_, i) => box([.05, .62, .05], [-w / 2 + .1 + (w - .2) * i / 5, y + .38, wall + d - .06]));
    b.add('balcony', turn(combine([
      box([w, .1, d + .15], [0, y, wall + d / 2 - .075]),
      ...[-1, 1].flatMap(k => [
        box([.12, .14, d + .4], [k * w * .36, y - .11, wall + d / 2 - .22]),
        rod([k * w * .36, y - .8, a(y - .8) - .05], [k * w * .36, y - .14, wall + d - .15], .05, 5),
        box([.09, 1.9, .09], [k * (w / 2 - .06), y + .98, wall + d - .06]),
        box([.06, .07, d + .1], [k * (w / 2 - .06), y + .7, wall + d / 2 - .06]),
      ]),
      box([w, .08, .07], [0, y + .72, wall + d - .06]), box([w + .1, .1, .1], [0, y + 1.92, wall + d - .06]), ...bars,
    ])), 'wood');
    b.add('balcony_roof', turn(box([w + .4, .09, d + .6], [0, 0, 0]).rotateX(.16).translate(0, y + 2.06, a(y + 2.06) + (d + lean * 2) / 2 + .02)), 'slate');
  }
  // White stones stand on the corners of the walls.
  const whites: BufferGeometry[] = [];
  const corner = (i: number, r: number, y: number) => { const [x, , z] = polygonSide(n, i, 0, r, y); return whites.push(rock(.17, i + 5, 1.35).translate(x, y + .17, z)); };
  if (p.crown === 'room') {
    // The back half of the wall simply goes on up, open toward the front.
    const h = 1.7, t = .3;
    const back = (r: number): Point2[] => {
      const ring = Array.from({ length: n }, (_, i): Point2 => { const [x, , z] = polygonSide(n, i, 0, r, 0); return [x, -z]; });
      const reach = Math.max(...ring.map(([x]) => x));
      return [[reach, 0], ...ring.filter(([, v]) => v > .01).sort((m, k) => Math.atan2(m[1], m[0]) - Math.atan2(k[1], k[0])), [-reach, 0]];
    };
    const outer = back(top), inner = back(top - t);
    const up = (q: Point2[], y: number, thick: number) => extrudeFront(q, thick).rotateX(-Math.PI / 2).translate(0, y + thick / 2, 0);
    b.add('raised_back', up([...outer, ...inner.reverse()], H, h), 'stone', { shade: .95 });
    const X = outer[0]![0];
    b.add('raised_back_lintel', box([2 * X - .02, .2, .22], [0, H + h - .09, -.12]), 'wood');
    b.add('raised_back_roof', up(back(top + .1).map(([x, v]): Point2 => [x, v < .01 ? -.12 : v]), H + h, .12), 'slate');
    for (let i = 0; i < n; i++) { const [, , z] = polygonSide(n, i, 0, top, 0); if (z < -.3) corner(i, top - .16, H + h + .1); else if (z > .3) corner(i, top - .16, H + .04); }
  } else for (let i = 0; i < n; i++) corner(i, top - .16, H + .04);
  b.add('white_stones', combine(whites), 'quartz');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
