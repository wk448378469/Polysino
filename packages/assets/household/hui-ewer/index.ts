import {
  AssetBuilder, combine, defineParams, lathe, loft, resolveParams, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hui-ewer', version: '0.1.0', category: 'household', ethnicGroups: ['hui'],
  name: { zh: '回族汤瓶', en: 'Hui ablution ewer' },
  summary: {
    zh: '汤瓶是回族家庭盛水净身的壶，礼拜前的小净就用它冲洗。壶身上小下大，一侧伸出鹅颈般的细嘴，另一侧是耳朵形的把手。水流细而不断，既省水，又保证用的是活水。汤瓶的图样也常画在清真餐馆的招牌上。',
    en: 'Hui families pour water from this ewer to wash before prayer. The body is narrow above and broad below. A goose-neck spout curves from one side and an ear-shaped handle from the other. The thin stream saves water and keeps it running. Its outline also appears on the signs of halal restaurants.',
  },
  tags: ['宁夏', '甘肃', '清真', '铜壶', '洗手壶', '小净', 'Ningxia', 'Gansu', 'halal', 'pitcher', 'copper'],
  dimensions: [0.298, 0.3, 0.168], triangleBudget: 2000, license: 'CC-BY-4.0',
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
  copper: {}, brass: { metalColor: '#c79a45', trimColor: '#f0d28a' }, glazed: { metalColor: '#3f7f6d', trimColor: '#d8cfa8', bands: false }, open: { lid: false },
} satisfies Record<string, Partial<EwerParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  copper: { zh: '红铜', en: 'Red copper' }, brass: { zh: '黄铜', en: 'Brass' }, glazed: { zh: '绿釉陶', en: 'Green glaze' }, open: { zh: '开盖', en: 'Open' },
};

const S = 16;
const wall: Point2[] = [[50, 10], [70, 28], [82, 56], [84, 78], [77, 104], [60, 136], [40, 164], [28, 188], [26, 206], [31, 226], [37, 238]];

export function createAsset(input: Partial<EwerParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('metal', p.metalColor).zone('trim', p.trimColor).zone('shadow', '#2a1a14');
  b.add('foot', lathe([[0, 5], [44, 5], [46, 0], [55, 0], [55, 5], [50, 10]], S), 'trim', { shade: .8 });
  b.add('body', lathe(wall, S), 'metal');
  b.add('lip', lathe([[37, 238], [40, 241], [37, 244], [32, 243]], S), 'trim');
  b.add('inside', lathe([[32, 243], [22, 206], [24, 188], [56, 134], [79, 78], [65, 32], [44, 16], [0, 16]], S), 'metal', { shade: .5 });
  // Swan-neck spout: broad at the belly, rising level with the lip.
  const spout = [[-68, 74, 19], [-92, 84, 16], [-112, 104, 12.5], [-122, 134, 10], [-125, 166, 8.5], [-131, 196, 7.5], [-146, 217, 7], [-164, 222, 7.5], [-176, 216, 8.5]];
  b.add('spout', loft(spout.map(([x, y, r]) => ({ at: [x!, y!, 0], rx: r!, ry: r! })), { sides: 8, side: [0, 0, 1] }), 'metal');
  const [ex, ey] = [-176, 216], [nx, ny] = [-.894, -.447];
  b.add('spout_hole', loft([{ at: [ex + nx * .2, ey + ny * .2, 0], rx: 5, ry: 5 }, { at: [ex + nx * .8, ey + ny * .8, 0], rx: 5, ry: 5 }], { sides: 8, side: [0, 0, 1] }), 'shadow');
  b.add('spout_collar', loft([{ at: [-72, 76, 0], rx: 23, ry: 23 }, { at: [-82, 80, 0], rx: 19, ry: 19 }], { sides: 10, side: [0, 0, 1] }), 'trim');
  const ear = [[25, 208, 7, 5], [50, 226, 7, 5], [82, 230, 7, 5], [107, 214, 7.5, 5], [114, 184, 8, 5], [106, 150, 7.5, 5], [90, 122, 7, 5], [70, 104, 9, 5]];
  b.add('handle', loft(ear.map(([x, y, rx, ry]) => ({ at: [x!, y!, 0], rx: rx!, ry: ry! })), { sides: 6, side: [0, 0, 1] }), 'metal', { shade: .92 });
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
    const petals = [];
    for (let i = 0; i < 10; i++) {
      const c = i / 10 * Math.PI * 2 + .001, w = Math.PI / 10;
      petals.push(surfaceRibbon(belly, [[c - w, 62], [c - w * .9, 82], [c - w * .5, 95], [c, 102], [c + w * .5, 95], [c + w * .9, 82], [c + w, 62]], 2.6, .9));
    }
    b.add('petal_band', combine(petals), 'trim');
    b.add('belly_rings', combine([ring(56, 82.4, 2), ring(110, 74, 2), ring(136, 60.4, 2)]), 'trim');
  }
  if (p.lid) {
    b.add('lid', lathe([[0, 236], [25, 236], [27, 242], [38, 244.2], [36, 250], [25, 260], [12, 268], [6, 271]], S), 'metal', { shade: 1.06 });
    b.add('lid_knob', lathe([[6, 271], [5, 276], [10, 284], [8, 292], [3, 296], [0, 300]], 12), 'trim');
  }
  b.scale(p.height / 300);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
