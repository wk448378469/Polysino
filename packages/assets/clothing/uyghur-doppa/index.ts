/**
 * Uyghur doppa (花帽 / دوپپا): a four-sided embroidered skullcap with a
 * dark velvet body, narrow edge piping, and a geometric or floral crown motif.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The front panel faces +Z.
 */
import {
  AssetBuilder,
  combine,
  defineParams,
  extrudeFront,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';
import { BufferAttribute, BufferGeometry, OctahedronGeometry, type Vector3Tuple } from 'three';

export const meta: AssetMeta = {
  id: 'uyghur-doppa',
  version: '0.2.0',
  category: 'clothing',
  ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族花帽', en: 'Uyghur doppa cap' },
  nativeName: 'دوپپا',
  summary: {
    zh: '维吾尔族传统朵帕由四片或五片帽坯连缀成帽体，在深色绒面上绣几何或花卉纹样。男帽通常素雅简洁，女帽可以缀珠、亮片或银片，地方纹样各有差异。',
    en: 'A traditional Uyghur doppa is assembled from four or five cap panels. Geometric or floral embroidery sits on a dark velvet ground. Men’s caps are often restrained, while women’s versions may add beads, sequins, or silver pieces.',
  },
  tags: ['clothing', 'cap', 'doppa', 'embroidery', 'velvet', 'xinjiang'],
  dimensions: [0.186, 0.086, 0.186],
  triangleBudget: 1800,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  pattern: {
    type: 'choice',
    default: 'almond',
    options: ['almond', 'flower', 'cross'],
    optionLabels: {
      almond: { zh: '巴旦木', en: 'Almond' },
      flower: { zh: '花卉', en: 'Flower' },
      cross: { zh: '十字对称', en: 'Cross symmetry' },
    },
    affects: 'geometry',
    label: { zh: '帽面纹样', en: 'Crown pattern' },
    describe: {
      zh: '新疆花帽常见的巴旦木、花卉和十字对称纹样。模型保留几何骨架，不复刻某一件帽子。',
      en: 'Common almond, floral, and cross-symmetric families. The model keeps the geometric structure without copying one specific cap.',
    },
  },
  height: {
    type: 'range',
    default: 0.082,
    min: 0.07,
    max: 0.1,
    step: 0.004,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '帽高', en: 'Cap height' },
    describe: {
      zh: '从帽底到帽顶的高度，不同地区和用途会有高低变化。',
      en: 'Height from the lower edge to the crown. Regional and functional variants vary in height.',
    },
  },
  embroidery: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '刺绣纹样', en: 'Embroidery' },
    describe: {
      zh: '显示帽面上的立体刺绣片。关闭后只保留素色帽体和滚边。',
      en: 'Show raised embroidery pieces on the panels. Turn it off for a plain cap with only its piping.',
    },
  },
  beads: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '边缘串珠', en: 'Beaded edge' },
    describe: {
      zh: '部分女帽会在边缘缀珠或亮片，这里作为展示变体。',
      en: 'Some women’s caps add beads or sequins along the edge, shown here as a display variant.',
    },
  },
  velvetColor: {
    type: 'color',
    default: '#202c3f',
    label: { zh: '绒面', en: 'Velvet' },
    describe: { zh: '帽体的深色绒面。', en: 'The dark velvet ground of the cap.' },
  },
  embroideryColor: {
    type: 'color',
    default: '#f0d9a1',
    label: { zh: '刺绣', en: 'Embroidery' },
    describe: { zh: '绣线或贴片的金黄主色。', en: 'The warm gold used for thread or appliqué pieces.' },
  },
  edgeColor: {
    type: 'color',
    default: '#c0553e',
    label: { zh: '滚边', en: 'Piping' },
    describe: { zh: '帽底和四片帽坯连接处的彩色滚边。', en: 'Colourful piping along the lower edge and panel seams.' },
  },
  beadColor: {
    type: 'color',
    default: '#e7d8ac',
    label: { zh: '串珠', en: 'Beads' },
    describe: { zh: '边缘串珠或亮片的浅色。', en: 'Light beads or sequins along the edge.' },
  },
});

export type UyghurDoppaParams = ParamValues<typeof params>;

export const presets = {
  almond: {},
  flower: { pattern: 'flower', velvetColor: '#185347', embroideryColor: '#fee1a3', edgeColor: '#bd523b' },
  cross: { pattern: 'cross', embroideryColor: '#e4d7a2', edgeColor: '#3b6f73' },
  women: { pattern: 'flower', beads: true, embroideryColor: '#d6b052', edgeColor: '#b74146' },
  plain: { embroidery: false, beads: false, velvetColor: '#3c3034' },
} satisfies Record<string, Partial<UyghurDoppaParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  almond: { zh: '巴旦木', en: 'Almond' },
  flower: { zh: '绿地花卉', en: 'Green floral' },
  cross: { zh: '十字对称', en: 'Cross symmetry' },
  women: { zh: '串珠女帽', en: 'Beaded women’s cap' },
  plain: { zh: '素面', en: 'Plain' },
};

const almond: Point2[] = [
  [0, 1], [.23, .65], [.52, .14], [.54, -.42], [.36, -.82],
  [0, -1], [-.36, -.82], [-.54, -.42], [-.52, .14], [-.23, .65],
];
const cross: Point2[] = [
  [-.28, 1], [.28, 1], [.28, .28], [1, .28], [1, -.28], [.28, -.28],
  [.28, -1], [-.28, -1], [-.28, -.28], [-1, -.28], [-1, .28], [-.28, .28],
];
const flower: Point2[] = Array.from({ length: 12 }, (_, i) => {
  const r = i % 2 ? .44 : 1;
  return [Math.sin(i * Math.PI / 6) * r, Math.cos(i * Math.PI / 6) * r];
});
const lozenge: Point2[] = [[0, 1], [1, 0], [0, -1], [-1, 0]];

function stitch(shape: Point2[], size: number, angle = 0) {
  return extrudeFront(shape.map(([x, y]) => [x * size, y * size]), .0016).rotateZ(angle);
}

// One quarter of a softened square in plan. Split each corner on the
// diagonal so the four sloping facets meet exactly at their shared seams.
const outline: Point2[] = [[-.935, .935], [-.76, 1], [.76, 1], [.935, .935]];
const half = .09, inset = .008;
const sides = ['front', 'right', 'back', 'left'] as const;

function fabric(bottom: Vector3Tuple[], top: Vector3Tuple[]) {
  const faces: Vector3Tuple[] = [];
  for (let i = 1; i < bottom.length; i++) {
    const a = bottom[i - 1]!, b = bottom[i]!, c = top[i - 1]!, d = top[i]!;
    faces.push(a, b, c, b, d, c, c, b, a, c, d, b);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(faces.flat()), 3));
  return geometry;
}

export function createAsset(input: Partial<UyghurDoppaParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('velvet', p.velvetColor).zone('embroidery', p.embroideryColor)
    .zone('edge', p.edgeColor).zone('bead', p.beadColor);
  const band = p.height * .73, rise = p.height - band;
  const pitch = Math.atan2(inset, band);
  const slope = Math.atan2(rise, half - inset);
  const pattern = { almond, flower, cross }[p.pattern];
  const rim = (y: number) => half - inset * y / band;
  const row = (y: number): Vector3Tuple[] => outline.map(([x, z]) => [x * rim(y), y, z * rim(y)]);
  const crowns: BufferGeometry[] = [], crownThread: BufferGeometry[] = [];
  const highlights: BufferGeometry[] = [], beads: BufferGeometry[] = [], seams: BufferGeometry[] = [];

  sides.forEach((side, i) => {
    const yaw = i * Math.PI / 2;
    const bottom = row(0), upper = row(band);
    const eaves = upper.map(([x, , z]): Vector3Tuple => [x, p.height - z * Math.tan(slope), z]);
    const center: Vector3Tuple = [0, p.height, 0];
    b.add('panel_' + side, fabric(bottom, eaves).rotateY(yaw), 'velvet');
    crowns.push(fabric(eaves, eaves.map(() => center)).rotateY(yaw));
    const piping = bottom.slice(1).map((point, j) => rod(bottom[j]!, point, .0028, 5));
    b.add('edge_' + side, combine(piping).rotateY(yaw), 'edge');
    const corner = eaves[0]!;
    b.add('seam_' + side, rod(bottom[0]!, corner, .0014, 4).rotateY(yaw), 'edge');
    seams.push(rod(corner, center, .0012, 4).rotateY(yaw));
    for (let j = 1; j < eaves.length; j++) {
      seams.push(rod(eaves[j - 1]!, eaves[j]!, .0013, 4).rotateY(yaw));
    }

    // Stitch in the plane of the fabric. Raise the second colour by just
    // one thread thickness. Changing the height also changes both slopes.
    const onBand = (g: BufferGeometry, x: number, y: number, offset = .00065) =>
      g.translate(x, 0, offset).rotateX(-pitch).translate(0, y, rim(y)).rotateY(yaw);
    const onCrown = (g: BufferGeometry, offset = .00065) =>
      g.translate(0, 0, offset).rotateX(-Math.PI / 2 + slope)
        .translate(0, p.height - .046 * Math.tan(slope), .046).rotateY(yaw);
    if (p.embroidery) {
      const thread = [onBand(stitch(pattern, band * .36), 0, band * .5)];
      highlights.push(onBand(stitch(lozenge, band * .116), 0, band * .46, .0021));
      for (const sign of [-1, 1]) {
        thread.push(onBand(stitch(almond, band * .28, sign * .56), sign * .038, band * .49));
        thread.push(onBand(stitch(lozenge, .005), sign * .055, band * .69));
      }
      b.add('embroidery_' + side, combine(thread), 'embroidery');
      crownThread.push(onCrown(stitch(pattern, .031)));
      highlights.push(onCrown(stitch(lozenge, .009), .0021));
    }
    if (p.beads) {
      for (let j = -4; j <= 4; j++) {
        beads.push(new OctahedronGeometry(.0038).translate(j * .015, .002, half + .002).rotateY(yaw));
      }
    }
  });
  b.add('crown_top', combine(crowns), 'velvet', { shade: 1.14 });
  b.add('crown_piping', combine(seams), 'edge');
  if (p.embroidery) {
    b.add('embroidery_crown', combine(crownThread), 'embroidery');
    b.add('thread_centers', combine(highlights), 'edge');
  }
  if (p.beads) b.add('edge_beads', combine(beads), 'bead');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
