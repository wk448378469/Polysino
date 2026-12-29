import { type Vector3Tuple } from 'three';
import { AssetBuilder, defineParams, combine, lathe, quadMesh, resolveParams, spiral, surfaceDisc, surfaceFrame, surfaceRibbon, triMesh, type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yengisar-pottery-jar', version: '0.2.0', category: 'vessels', ethnicGroups: ['uyghur'],
  name: { zh: '英吉沙土陶盖罐', en: 'Yengisar lidded jar' },
  summary: {
    zh: '新疆喀什地区英吉沙县的维吾尔族陶工制作罐、壶、盘、碗等生活器具，有素陶，也有施釉的琉璃陶。这只盖罐的鼓腹收成细颈，罐盖向上隆起，顶端捏成尖钮。取下盖子，可以顺着罐口看到内壁。轮廓取意于喀什土陶照片，釉色和菱格纹是简化设计。还有一款敞口高颈的绿釉瓶，照一件展出的实物做，瓶身压满花朵和卷草。',
    en: 'Uyghur potters in Yengisar, Xinjiang, make everyday vessels in both unglazed and glazed earthenware. The rounded body narrows into a neck beneath a domed lid and pointed knob. Remove the lid to look inside. The shape draws on photographs of Kashgar pottery, with an illustrative glaze and diamond relief. A second form, a tall green vase with a flared mouth, follows a piece on display, its body covered with raised flowers and scrolls.',
  },
  tags: ['新疆', '喀什', '维吾尔族', '陶器', '琉璃陶', '素陶', '陶罐', 'Yingjisha', 'Kashgar', 'pottery', 'earthenware', 'ceramic'],
  dimensions: [0.15, 0.284, 0.152], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', default: 'jar', options: ['jar', 'vase'], affects: 'geometry',
    optionLabels: { jar: { zh: '盖罐', en: 'Lidded jar' }, vase: { zh: '敞口瓶', en: 'Flared vase' } },
    label: { zh: '器形', en: 'Form' },
    describe: { zh: '鼓腹细颈的盖罐，或敞口高颈、花纹满身的瓶。', en: 'A round jar with a narrow neck and lid, or a tall vase with a flared mouth and ornament all over.' },
  },
  diameter: {
    type: 'range', default: .152, min: .12, max: .24, step: .002, unit: 'm', affects: 'geometry',
    label: { zh: '腹径', en: 'Body diameter' },
    describe: { zh: '按罐腹最宽处缩放，罐盖与罐口同步变化。', en: 'Scale the body and fitted lid together from the widest diameter.' },
  },
  lid: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '尖钮盖', en: 'Pointed lid' },
    describe: { zh: '取下整只罐盖，观察收口和内腔。敞口瓶没有盖。', en: 'Lift away the whole lid to reveal the neck and interior. The vase has none.' },
  },
  glazed: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '施釉', en: 'Glaze' },
    describe: { zh: '切换釉面和素陶，花纹保留在胎体上。', en: 'Compare glazed and bare clay with the same relief.' },
  },
  glazeColor: {
    type: 'color', default: '#39856d', label: { zh: '釉面', en: 'Glaze colour' },
    describe: { zh: '罐身与盖子的主釉色。', en: 'Glaze on the body and lid.' },
  },
  lineColor: {
    type: 'color', default: '#c5a54f', label: { zh: '纹带', en: 'Bands' },
    describe: { zh: '口沿、肩部和菱格边的釉色。', en: 'Accent glaze at the mouth, shoulder and diamond edges.' },
  },
  clayColor: {
    type: 'color', default: '#bb7650', label: { zh: '陶胎', en: 'Clay' },
    describe: { zh: '足底、内壁和素陶器表的颜色。', en: 'Bare clay at the foot, interior and unglazed surface.' },
  },
});

export type JarParams = ParamValues<typeof params>;
export const presets = {
  green: {}, ochre: { glazeColor: '#c08233', lineColor: '#653c26' }, clay: { glazed: false }, open: { lid: false },
  vase: { form: 'vase', diameter: .18, glazeColor: '#4f7a35', lineColor: '#8f9a45' },
} satisfies Record<string, Partial<JarParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  green: { zh: '绿釉', en: 'Green glaze' }, ochre: { zh: '黄釉', en: 'Ochre glaze' },
  clay: { zh: '素陶', en: 'Unglazed clay' }, open: { zh: '开盖', en: 'Open jar' }, vase: { zh: '绿釉瓶', en: 'Green vase' },
};

const sides = 18;
function diamondBand(b: AssetBuilder, body: string, accent: string) {
  // Half a facet offset places a ridge midway between each pair of
  // shoulder vertices. Recessed diamonds are part of the jar wall.
  const at = (i: number, r: number, y: number): Vector3Tuple => {
    const a = i * 2 * Math.PI / sides;
    return [r * Math.sin(a), y, r * Math.cos(a)];
  };
  const borders: Vector3Tuple[][] = [], panels: Vector3Tuple[][] = [];
  for (let i = 0; i < sides; i++) {
    const outer = [at(i, 63, 43), at(i + .5, 71, 65), at(i, 76, 90), at(i - .5, 71, 65)];
    const inner = [at(i, 63, 47), at(i + .42, 69, 65), at(i, 73.5, 86), at(i - .42, 69, 65)];
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      borders.push([outer[j]!, outer[k]!, inner[k]!, inner[j]!]);
    }
    panels.push([inner[1]!, inner[2]!, inner[3]!, inner[0]!]);
    // The repeated corner contracts one half of the quad to a triangle.
    panels.push([outer[0]!, at(i + 1, 63, 43), outer[1]!, outer[1]!],
      [outer[1]!, at(i + 1, 76, 90), outer[2]!, outer[2]!]);
  }
  b.add('diamond_edges', quadMesh(borders), accent, { shade: .84 });
  b.add('diamond_fields', quadMesh(panels), body);
}

/** Outside of the vase from the foot to the lip: radius, height. */
const VASE: Point2[] = [[36, 0], [42, 9], [43, 20], [38, 34], [31, 42], [30, 60], [33, 74], [38, 77], [55, 92], [66, 110], [73, 132], [76, 158], [76, 180], [71, 206], [54, 230], [33, 250]];
function vase(b: AssetBuilder, body: string, accent: string) {
  b.add('foot', lathe([[0, 5], [30, 5], [32, 0], [36, 0]], sides), 'clay', { shade: .82 });
  b.add('body', lathe(VASE, sides), body);
  b.add('neck_bead', lathe([[33, 250], [34.5, 254], [31, 259]], sides), accent);
  b.add('neck', lathe([[31, 259], [25, 280], [23.5, 300], [28, 322], [38, 343], [50, 357]], sides), body);
  b.add('lip', lathe([[50, 357], [50.5, 360], [46.5, 359]], sides), accent);
  b.add('inside', lathe([[46.5, 359], [23, 322], [18.5, 300], [27, 252], [65, 204], [70, 170], [60, 110], [28, 80], [0, 78]], sides), 'clay', { shade: .74 });

  // The pattern is drawn on the wall: u is millimetres round the body, v the height. It keeps to the flat facets.
  const radius = (y: number) => { const i = Math.max(1, VASE.findIndex(q => q[1] >= y)), [r0, y0] = VASE[i - 1]!, [r1, y1] = VASE[i]!; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); };
  const wall: SurfacePoint = (u, v) => {
    const a = u / 76, step = 2 * Math.PI / sides, off = a - (Math.floor(a / step) + .5) * step, r = radius(v) * Math.cos(step / 2) / Math.cos(off);
    return [r * Math.sin(a), v, r * Math.cos(a)];
  };
  const ROUND = 76 * 2 * Math.PI;
  const on = (u: number, v: number, lift = .8): Vector3Tuple => { const { p: q, normal } = surfaceFrame(wall, u, v); return q.addScaledVector(normal, lift).toArray() as Vector3Tuple; };
  // Toothed bands above, below and between the rows of ornament.
  const facet = ROUND / sides, bands: Vector3Tuple[][] = [];
  for (const y of [116, 176, 203]) for (let i = 0; i < sides * 2; i++) {
    const u = i * facet / 2 + .15, w = facet / 2 - .3;
    bands.push([on(u, y), on(u + w, y), on(u + w, y + 1.8)], [on(u, y), on(u + w, y + 1.8), on(u, y + 1.8)]);
    bands.push([on(u + w * .1, y - .6), on(u + w / 2, y - 5), on(u + w * .9, y - .6)]);
  }
  b.add('toothed_bands', triMesh(bands), accent);
  // Four large flowers, with a pair of scrolls between each two.
  const flowers = [], scrolls = [];
  for (let i = 0; i < 4; i++) {
    const u = ROUND * (i + .5 / sides * 4) / 4, m = u + ROUND / 8;
    for (let k = 0; k < 10; k++) {
      const a = k * Math.PI / 5, p = (d: number, e: number) => on(u + Math.cos(a) * d - Math.sin(a) * e, 146 + Math.sin(a) * d + Math.cos(a) * e);
      flowers.push(triMesh([[p(6.5, 0), p(17, -4.2), p(22.5, 0)], [p(6.5, 0), p(22.5, 0), p(17, 4.2)]]));
    }
    flowers.push(surfaceDisc(wall, u, 146, 5, .9, 8));
    for (const k of [-1, 1]) scrolls.push(surfaceRibbon(wall, [[m - k * 20, 146 - k * 16], [m - k * 11, 146 - k * 13], ...spiral(m + k * 9, 146 + k * 8, 11, 2.5, k > 0 ? -2.2 : -2.2 + Math.PI, 1.25, 9)], 2.4, 1.3));
  }
  b.add('flowers', combine(flowers), accent);
  b.add('scrolls', combine(scrolls), accent);
  // Smaller scrolls climb the shoulder.
  b.add('shoulder_scrolls', combine(Array.from({ length: 7 }, (_, i) => {
    const u = ROUND * (i + .5) / 7;
    return surfaceRibbon(wall, [[u - 26, 212], [u - 17, 212], [u - 8, 211.5], ...spiral(u + 6, 220, 10, 2, -2.4, 1.2, 8)], 2.4, 1.3);
  })), accent);
}

export function createAsset(input: Partial<JarParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('clay', p.clayColor).zone('glaze', p.glazeColor).zone('glaze_line', p.lineColor);
  const body = p.glazed ? 'glaze' : 'clay';
  const accent = p.glazed ? 'glaze_line' : 'clay';
  if (p.form === 'vase') {
    vase(b, body, accent);
    b.scale(p.diameter / 152);
    b.centerOnGround();
    return b.finish({ assetId: meta.id, params: p });
  }
  b.add('foot', lathe([[0, 7], [31, 7], [33, 0], [42, 0], [44, 6]], sides), 'clay', { shade: .82 });
  b.add('foot_band', lathe([[44, 6], [39, 13]], sides), accent);
  b.add('lower_body', lathe([[39, 13], [49, 22], [63, 43]], sides), body);
  diamondBand(b, body, accent);
  b.add('belly', lathe([[76, 90], [76, 104], [75, 109]], sides), body);
  b.add('shoulder_band', lathe([[75, 109], [76, 112], [74, 116]], sides), accent);
  b.add('shoulder', lathe([[74, 116], [65, 136], [47, 151], [26, 161]], sides), body);
  b.add('neck_bead', lathe([[26, 161], [30, 164], [30, 169]], sides), accent);
  b.add('neck', lathe([[30, 169], [23, 174], [21, 189], [24, 196], [30, 200]], sides), body);
  b.add('lip', lathe([[30, 200], [30, 204], [19, 204]], sides), accent);
  b.add('inside', lathe([[19, 204], [16, 176], [20, 157], [45, 146], [61, 131], [69, 114],
    [70, 90], [65, 65], [57, 43], [36, 22], [25, 15], [0, 15]], sides), 'clay', { shade: .74 });
  if (p.lid) {
    // A short inner flange centres the lid without filling the throat.
    b.add('lid_flange', lathe([[0, 242], [21, 232], [23, 215], [14, 206], [14, 197], [17, 197],
      [17, 204], [29, 204]], sides), 'clay');
    b.add('lid_band', lathe([[29, 204], [33, 207], [33, 211]], sides), accent);
    b.add('lid_dome', lathe([[33, 211], [34, 223], [29, 237], [16, 248], [8, 251]], sides), body);
    b.add('knob_ring', lathe([[8, 251], [11, 254], [8, 258]], sides), accent);
    b.add('knob', lathe([[8, 258], [10, 266], [7, 275], [0, 284]], sides), body);
  }
  b.scale(p.diameter / 152);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
