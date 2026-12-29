import { type Vector3Tuple } from 'three';
import { AssetBuilder, defineParams, lathe, quadMesh, resolveParams, type AssetMeta, type Localized, type ParamValues } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'yengisar-pottery-jar', version: '0.1.0', category: 'vessels', ethnicGroups: ['uyghur'],
  name: { zh: '英吉沙土陶盖罐', en: 'Yengisar lidded jar' },
  summary: {
    zh: '新疆喀什地区英吉沙县的维吾尔族陶工制作罐、壶、盘、碗等生活器具，有素陶，也有施釉的琉璃陶。这只盖罐的鼓腹收成细颈，罐盖向上隆起，顶端捏成尖钮。取下盖子，可以顺着罐口看到内壁。轮廓取意于喀什土陶照片，釉色和菱格纹是简化设计。',
    en: 'Uyghur potters in Yengisar, Xinjiang, make everyday vessels in both unglazed and glazed earthenware. The rounded body narrows into a neck beneath a domed lid and pointed knob. Remove the lid to look inside. The shape draws on photographs of Kashgar pottery, with an illustrative glaze and diamond relief.',
  },
  tags: ['新疆', '喀什', '维吾尔族', '陶器', '琉璃陶', '素陶', '陶罐', 'Yingjisha', 'Kashgar', 'pottery', 'earthenware', 'ceramic'],
  dimensions: [0.15, 0.284, 0.152], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: .152, min: .12, max: .24, step: .002, unit: 'm', affects: 'geometry',
    label: { zh: '腹径', en: 'Body diameter' },
    describe: { zh: '按罐腹最宽处缩放，罐盖与罐口同步变化。', en: 'Scale the body and fitted lid together from the widest diameter.' },
  },
  lid: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '尖钮盖', en: 'Pointed lid' },
    describe: { zh: '取下整只罐盖，观察收口和内腔。', en: 'Lift away the whole lid to reveal the neck and interior.' },
  },
  glazed: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '施釉', en: 'Glaze' },
    describe: { zh: '切换釉面和素陶，凹刻的菱格保留在胎体上。', en: 'Compare glazed and bare clay with the same diamond relief.' },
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
} satisfies Record<string, Partial<JarParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  green: { zh: '绿釉', en: 'Green glaze' }, ochre: { zh: '黄釉', en: 'Ochre glaze' },
  clay: { zh: '素陶', en: 'Unglazed clay' }, open: { zh: '开盖', en: 'Open jar' },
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

export function createAsset(input: Partial<JarParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('clay', p.clayColor).zone('glaze', p.glazeColor).zone('glaze_line', p.lineColor);
  const body = p.glazed ? 'glaze' : 'clay';
  const accent = p.glazed ? 'glaze_line' : 'clay';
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
