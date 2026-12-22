import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, hash3, polygonCap, polygonSide, polygonWall, quadMesh, resolveParams, rod,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'qiang-watchtower', version: '0.1.0', category: 'architecture', ethnicGroups: ['qiang'],
  name: { zh: '羌族碉楼', en: 'Qiang stone watchtower' },
  summary: {
    zh: '岷江上游的羌寨旁，碉楼用片石和黄泥一层层垒起，平面有四角、六角、八角。工匠不画图、不吊线，墙的内面直立，外面却逐渐内收。底层封死，小门开在二层，用独木梯上下，撤走梯子便无从进入。',
    en: 'Beside the Qiang villages of the upper Min River, towers rise in courses of split stone and yellow clay. Plans have four, six or eight corners. Masons work by eye. The inner face stays upright while the outside leans gently inward. The ground floor is sealed. A log ladder leads to a small door on the second level.',
  },
  tags: ['四川', '汶川', '茂县', '理县', '石砌', '片石', '独木梯', '瞭望', 'Sichuan', 'Wenchuan', 'tower', 'stone', 'defense'],
  dimensions: [6.4, 21.66, 7.826], triangleBudget: 5000, license: 'CC-BY-4.0',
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
    optionLabels: { room: { zh: '带小屋', en: 'With rear room' }, flat: { zh: '平顶', en: 'Flat' } },
    describe: { zh: '平台后侧加一间小屋，或只留一圈矮墙。', en: 'A small room at the rear of the terrace, or a plain parapet.' },
  },
  ladder: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '独木梯', en: 'Log ladder' },
    describe: { zh: '架在二层门口的砍槽独木梯，可以撤走。', en: 'The notched log at the second-level door can be drawn away.' },
  },
  stoneColor: { type: 'color', default: '#a08c70', label: { zh: '片石', en: 'Stone' }, describe: { zh: '墙体石色，深浅自动错落。', en: 'Wall stone, with automatic variation.' } },
  woodColor: { type: 'color', default: '#6b4a30', label: { zh: '木构', en: 'Timber' }, describe: { zh: '梁头、门框和独木梯。', en: 'Beam ends, door frame and ladder.' } },
});

export type WatchtowerParams = ParamValues<typeof params>;
export const presets = {
  four: {}, six: { corners: 'six', height: 22 }, eight: { corners: 'eight', height: 26, stoneColor: '#93836d' }, sealed: { ladder: false, crown: 'flat' },
} satisfies Record<string, Partial<WatchtowerParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  four: { zh: '四角碉', en: 'Four corners' }, six: { zh: '六角碉', en: 'Six corners' }, eight: { zh: '八角碉', en: 'Eight corners' }, sealed: { zh: '撤去木梯', en: 'Ladder withdrawn' },
};

export function createAsset(input: Partial<WatchtowerParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('stone', p.stoneColor).zone('wood', p.woodColor).zone('earth', '#8d7655').zone('shadow', '#241f1a');
  const n = { four: 4, six: 6, eight: 8 }[p.corners];
  const H = p.height;
  const base = 1.7 + H * .075, top = base - H * .052;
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

  const inTop = top - .4, deck = H - 1;
  b.add('parapet_top', polygonWall(n, top, inTop, H, H), 'stone', { shade: 1.15 });
  b.add('parapet_inside', polygonWall(n, inTop, inTop, deck, H, { inward: true }), 'stone', { shade: .8 });
  b.add('terrace', polygonCap(n, inTop, deck), 'earth');

  // Everything set into a wall is built facing +Z and turned to its side.
  const onSide = (i: number, w: number, h: number, d: number, x: number, y: number, out: number) =>
    box([w, h, d], [x, y, a(y) + out - d / 2]).rotateY(i / n * Math.PI * 2);
  const slits = [], lintels = [], beams = [];
  const floors = Math.floor((H - 2.2) / 2.7);
  for (let f = 1; f <= floors; f++) {
    const y = f * 2.7 + 1.4;
    for (let i = 0; i < n; i++) {
      if (f === 1 && i === 0) continue;
      if (n > 4 && (i + f) % 2) continue;
      slits.push(onSide(i, .2, .62, .2, 0, y, .035));
      lintels.push(onSide(i, .62, .13, .2, 0, y + .375, .07));
    }
    for (const i of [0, n / 2]) for (const x of [-.45, .45]) {
      if (f === 1 && i === 0) continue;
      beams.push(onSide(i, .18, .18, .4, x * a(y) * (n === 4 ? 1 : .55), f * 2.7 + .1, .2));
    }
  }
  b.add('window_slits', combine(slits), 'shadow');
  b.add('window_lintels', combine(lintels), 'stone', { shade: .72 });
  b.add('beam_ends', combine(beams), 'wood');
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
  if (p.crown === 'room') {
    const w = inTop * (n === 4 ? 2 : n === 6 ? 1.15 : .82), d = inTop * .85, z = -inTop + d / 2, h = 2.4;
    b.add('rear_room', box([w, h, d], [0, deck + h / 2, z]), 'stone', { shade: .95 });
    b.add('rear_room_door', box([.7, 1.5, .1], [0, deck + .75, z + d / 2]), 'shadow');
    b.add('rear_room_eave', box([w + .3, .12, d + .3], [0, deck + h + .06, z]), 'wood');
    b.add('rear_room_roof', box([w + .16, .14, d + .16], [0, deck + h + .19, z]), 'earth');
  }
  b.centerOnGround({ x: false, z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
