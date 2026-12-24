import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, flip, lathe, loft, quadMesh, resolveParams, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hui-ewer', version: '0.1.2', category: 'household', ethnicGroups: ['hui'],
  name: { zh: '回族汤瓶', en: 'Hui ablution ewer' },
  summary: {
    zh: '汤瓶是回族家庭盛水净身的壶，礼拜前的小净就用它冲洗。壶身上小下大，一侧高高伸出鹅颈般的细嘴，另一侧是耳朵形的把手。壶嘴比壶盖还高，平放时不会漏水。水流细而不断，既省水，又保证用的是活水。汤瓶的图样也常画在清真餐馆的招牌上。',
    en: 'Hui families pour water from this ewer to wash before prayer. The body is narrow above and broad below. A goose-neck spout rises above the lid on one side, so nothing spills while the ewer stands. An ear-shaped handle curves from the other. The thin stream saves water and keeps it running. Its outline also appears on the signs of halal restaurants.',
  },
  tags: ['宁夏', '甘肃', '清真', '铜壶', '洗手壶', '小净', 'Ningxia', 'Gansu', 'halal', 'pitcher', 'copper'],
  dimensions: [0.301, 0.3, 0.168], triangleBudget: 2000, license: 'CC-BY-4.0',
  etiquette: {
    zh: '汤瓶用于净身，与信仰生活相连。请不要画作酒具，也不要与饮酒、污秽的场景放在一起。',
    en: 'The ewer serves ritual washing. Please do not show it as a wine vessel or place it in scenes of drinking or filth.',
  },
};

export const params = defineParams({
  height: {
    type: 'range', default: .3, min: .22, max: .4, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '通高', en: 'Height' },
    describe: { zh: '连盖钮的总高，整壶等比缩放。', en: 'Overall height with the lid knob. The whole ewer scales together.' },
  },
  finish: {
    type: 'choice', options: ['metal', 'glaze'], default: 'metal',
    label: { zh: '材质', en: 'Finish' },
    optionLabels: { metal: { zh: '金属', en: 'Metal' }, glaze: { zh: '釉陶', en: 'Glazed clay' } },
    describe: { zh: '选择金属光泽或陶釉反光。', en: 'Choose the sheen of metal or glazed clay.' },
  },
  lid: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '壶盖', en: 'Lid' },
    describe: { zh: '取下盖子，可以看见壶颈内壁。', en: 'Take off the lid to look down the neck.' },
  },
  bands: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '花瓣纹', en: 'Petal bands' },
    describe: { zh: '壶腹上錾刻的一圈花瓣和弦纹。', en: 'A ring of petals and lines chased into the body.' },
  },
  metalColor: { type: 'color', default: '#b5693c', label: { zh: '壶身', en: 'Body' }, describe: { zh: '红铜、黄铜或陶釉的颜色。', en: 'Red copper, brass or glazed clay.' } },
  trimColor: { type: 'color', default: '#dba65a', label: { zh: '纹饰', en: 'Trim' }, describe: { zh: '口沿、足沿和纹带。', en: 'Lip, foot and chased bands.' } },
});

export type EwerParams = ParamValues<typeof params>;
export const presets = {
  copper: {}, brass: { metalColor: '#c79a45', trimColor: '#f0d28a' }, glazed: { finish: 'glaze', metalColor: '#3f7f6d', trimColor: '#d8cfa8', bands: false }, open: { lid: false },
} satisfies Record<string, Partial<EwerParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  copper: { zh: '红铜', en: 'Red copper' }, brass: { zh: '黄铜', en: 'Brass' }, glazed: { zh: '绿釉陶', en: 'Green glaze' }, open: { zh: '开盖', en: 'Open' },
};

const S = 16;
const wall: Point2[] = [[50, 10], [70, 28], [82, 56], [84, 78], [77, 104], [60, 136], [40, 164], [28, 188], [26, 206], [31, 226], [37, 238]];

export function createAsset(input: Partial<EwerParams> = {}) {
  const p = resolveParams(params, input);
  const body = p.finish;
  const b = new AssetBuilder(meta.id).zone(body, p.metalColor).zone('trim', p.trimColor);
  b.add('foot', lathe([[0, 5], [44, 5], [46, 0], [55, 0], [55, 5], [50, 10]], S), 'trim', { shade: .8 });
  b.add('lip', lathe([[37, 238], [40, 241], [37, 244], [32, 243]], S), 'trim');
  // The outlet stands above the mouth, so a full ewer does not run over while it is upright.
  const spout = [[-85, 78, 18], [-96, 84, 16], [-112, 104, 12.5], [-122, 138, 10], [-126, 178, 8.5], [-132, 220, 7.5], [-146, 254, 7], [-165, 268, 7.5], [-179, 262, 8.5]] as const;
  // Leave two facets on either side of the spout axis open between y=56 and 104.
  // Join each cut perimeter to its matching octagon on the neck.
  const skin = (profile: Point2[], inset: number) => {
    const tube = loft(spout.map(([x, y, r]) => ({ at: [x, y, 0], rx: r - inset, ry: r - inset })),
      { sides: 8, side: [0, 0, 1], capStart: false, capEnd: false });
    const vertex = (row: number, j: number): Vector3Tuple => {
      const [r, y] = profile[row]!, angle = j * Math.PI * 2 / S;
      return [r * Math.sin(angle), y, r * Math.cos(angle)];
    };
    const faces: Vector3Tuple[][] = [];
    for (let i = 0; i < profile.length - 1; i++) for (let j = 0; j < S; j++) {
      if ((i === 2 || i === 3) && (j === 11 || j === 12)) continue;
      faces.push([vertex(i, j), vertex(i, j + 1), vertex(i + 1, j + 1), vertex(i + 1, j)]);
    }
    const edge = [vertex(3, 13), vertex(4, 13), vertex(4, 12), vertex(4, 11),
      vertex(3, 11), vertex(2, 11), vertex(2, 12), vertex(2, 13)];
    const position = tube.getAttribute('position');
    const at = (i: number): Vector3Tuple => [position.getX(i), position.getY(i), position.getZ(i)];
    const collar = edge.map((p, i) => [p, edge[(i + 1) % 8]!, at((i + 1) % 8), at(i)]);
    const end = spout.length * 8 - 8;
    return { shell: quadMesh(faces), collar: quadMesh(collar), tube, rim: edge.map((_, i) => at(end + i)) };
  };
  const outer = skin(wall, 0);
  const inner = skin([[0, 16], [65, 32], [75, 56], [79, 78], [70, 104], [56, 134], [24, 188], [22, 206], [32, 243]], 3.5);
  b.add('body', outer.shell, body);
  b.add('spout_collar', outer.collar, 'trim');
  b.add('spout', outer.tube, body);
  b.add('inside', flip(inner.shell), body, { shade: .5 });
  b.add('spout_hole', flip(combine([inner.collar, inner.tube])), body, { shade: .42 });
  b.add('spout_rim', quadMesh(outer.rim.map((p, i) => [p, outer.rim[(i + 1) % 8]!, inner.rim[(i + 1) % 8]!, inner.rim[i]!])), 'trim');
  const ear = [[25, 208, 7, 5], [50, 226, 7, 5], [82, 230, 7, 5], [107, 214, 7.5, 5], [114, 184, 8, 5], [106, 150, 7.5, 5], [90, 122, 7, 5], [70, 104, 9, 5]];
  b.add('handle', loft(ear.map(([x, y, rx, ry]) => ({ at: [x!, y!, 0], rx: rx!, ry: ry! })), { sides: 6, side: [0, 0, 1] }), body, { shade: .92 });
  const ring = (y: number, r: number, t = 2.4) => lathe([[r - 1, y - t], [r + 1.6, y], [r - 1, y + t]], S);
  b.add('neck_rings', combine([ring(188, 28.6), ring(206, 26.6)]), 'trim');
  if (p.bands) {
    // v is the height; the surface follows the turned wall facet by facet.
    const belly: SurfacePoint = (u, v) => {
      const i = Math.max(1, wall.findIndex(([, y]) => y >= v)), [r0, y0] = wall[i - 1]!, [r1, y1] = wall[i]!;
      const r = r0 + (r1 - r0) * (v - y0) / (y1 - y0);
      const step = Math.PI * 2 / S, m = (Math.floor(u / step) + .5) * step;
      const k = r * Math.cos(step / 2) / Math.cos(u - m);
      return [k * Math.sin(u), v, k * Math.cos(u)];
    };
    // Each petal spans two facets of the wall and turns where the wall does, so no line dips under the surface.
    const petals = [], w = Math.PI / 8;
    for (let i = 0; i < 8; i++) {
      if (i === 6) continue; // the spout
      const c = i * Math.PI / 4;
      for (const k of [-1, 1]) petals.push(surfaceRibbon(belly, [[c + k * w * .95, 58], [c + k * w * .95, 78], [c + k * w * .55, 94], [c + k * .004, 102]], 2.6, .9));
    }
    b.add('petal_band', combine(petals), 'trim');
    b.add('belly_rings', combine([ring(56, 82.4, 2), ring(110, 74, 2), ring(136, 60.4, 2)]), 'trim');
  }
  if (p.lid) {
    b.add('lid', lathe([[0, 236], [25, 236], [27, 242], [38, 244.2], [36, 250], [25, 260], [12, 268], [6, 271]], S), body, { shade: 1.06 });
    b.add('lid_knob', lathe([[6, 271], [5, 276], [10, 284], [8, 292], [3, 296], [0, 300]], 12), 'trim');
  }
  b.scale(p.height / 300);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
