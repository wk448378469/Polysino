/** Twelve padded leaves of a Jingxi embroidered ball. See culture.md for the abstractions. */
import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';
import { AssetBuilder, combine, defineParams, lathe, loft, resolveParams, type AssetMeta, type ParamValues } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'jingxi-ball', version: '0.2.0', category: 'adornment', ethnicGroups: ['zhuang'],
  name: { zh: '靖西绣球', en: 'Jingxi embroidered ball' },
  summary: {
    zh: '在广西靖西，壮族绣娘把绣好的布瓣填实，再将叶尖相对缝合。常见的十二瓣，寄托着一年十二个月的祝福。过去对歌时传情的绣球，如今也做成小巧的挂饰。',
    en: 'In Jingxi, Guangxi, Zhuang embroiderers stuff individual leaves of cloth and sew them together tip to tip. The twelve panels carry wishes for the twelve months. Once exchanged during courtship songs, embroidered balls also hang as ornaments today.',
  },
  tags: ['广西', '壮绣', '刺绣', '流苏', '旧州', 'guangxi', 'jingxi', 'embroidery', 'textiles'],
  dimensions: [.09, .09, .09], triangleBudget: 2000, license: 'CC-BY-4.0',
};
export const params = defineParams({
  diameter: {
    type: 'range', min: .06, max: .10, step: .005, default: .09, unit: 'm', affects: 'geometry',
    label: { zh: '球径', en: 'Diameter' },
    describe: { zh: '球身直径，挂绳和穗子按比例缩放。', en: 'Size of the ball, with loop and tassels scaled to match.' },
  },
  sideTassels: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '侧穗', en: 'Side tassels' },
    describe: { zh: '在四周接缝处加四束短穗。', en: 'Hang four short tassels from the side seams.' },
  },
  silkColor: {
    type: 'color', default: '#d62b39', label: { zh: '主色', en: 'Silk' },
    describe: { zh: '绣瓣、挂绳与底穗的颜色。', en: 'Color of the main panels, loop and pendant tassel.' },
  },
  contrastColor: {
    type: 'color', default: '#027773', label: { zh: '配色', en: 'Contrast' },
    describe: { zh: '与主色交错的绣瓣和侧穗。', en: 'Alternating panels and side tassels.' },
  },
  threadColor: {
    type: 'color', default: '#ffbd38', label: { zh: '绣线', en: 'Thread' },
    describe: { zh: '瓣缘滚边与简化花纹。', en: 'Piping and stylized stitched motifs.' },
  },
});
export const presets = {
  festival: {}, blue: { silkColor: '#284685', contrastColor: '#d64432', threadColor: '#ffe1a0' },
  simple: { sideTassels: false, contrastColor: '#90213a' },
};
export const presetLabels = {
  festival: { zh: '红绿', en: 'Red and green' }, blue: { zh: '靛蓝', en: 'Indigo' }, simple: { zh: '单穗', en: 'Single tassel' },
};

// Project a rhombic dodecahedron onto a sphere. Each face shares all four
// boundaries with its neighbors, but rises independently towards its center.
const seamRadius = .946;
function leaf(a: Vector3, b: Vector3) {
  const normal = a.clone().add(b).normalize();
  const side = a.clone().cross(b);
  const corners = [a, a.clone().add(b).add(side).normalize(), b, a.clone().add(b).sub(side).normalize()];
  const edge: Vector3[] = [];
  corners.forEach((point, i) => {
    edge.push(point, point.clone().lerp(corners[(i + 1) % 4]!, .5).normalize());
  });
  const inset = (t: number, radius: number) => edge.map(v => v.clone().lerp(normal, t).normalize().multiplyScalar(radius));
  const seam = inset(0, seamRadius);
  const piping = inset(.075, .958);
  const petals = edge.map((v, i) => v.clone().lerp(normal, i % 2 ? .78 : .46).normalize().multiplyScalar(1.016));
  const inner = edge.map((v, i) => v.clone().lerp(normal, i % 2 ? .84 : .63).normalize().multiplyScalar(1.031));
  const center = inset(.91, 1.042);
  const strip = (outer: Vector3[], inner: Vector3[]) => {
    const positions: number[] = [];
    outer.forEach((v, i) => {
      const j = (i + 1) % outer.length;
      for (const p of [v, inner[i]!, outer[j]!, inner[i]!, inner[j]!, outer[j]!]) positions.push(...p.toArray());
    });
    return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(positions, 3));
  };
  return {
    cloth: strip(piping, petals),
    flower: strip(inner, center),
    stitch: combine([strip(seam, piping), strip(petals, inner), strip(center, center.map(() => normal.clone().multiplyScalar(1.048)))]),
  };
}

export function createAsset(input: Partial<ParamValues<typeof params>> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('silkColor', p.silkColor).zone('contrastColor', p.contrastColor).zone('threadColor', p.threadColor);
  const stitches: BufferGeometry[] = [], mainFlowers: BufferGeometry[] = [], contrastFlowers: BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2;
    const axis = new Vector3(Math.sin(angle), 0, Math.cos(angle));
    const next = new Vector3(Math.cos(angle), 0, -Math.sin(angle));
    for (const [j, tip] of [new Vector3(0, 1, 0), next, new Vector3(0, -1, 0)].entries()) {
      const panel = leaf(axis, tip);
      b.add('panel_' + j + '_' + i, panel.cloth, (i + j) % 2 ? 'contrastColor' : 'silkColor');
      ((i + j) % 2 ? mainFlowers : contrastFlowers).push(panel.flower);
      stitches.push(panel.stitch);
    }
  }
  b.add('main_flowers', combine(mainFlowers), 'silkColor');
  b.add('contrast_flowers', combine(contrastFlowers), 'contrastColor');
  b.add('embroidery', combine(stitches), 'threadColor');
  b.add('loop', loft(Array.from({ length: 15 }, (_, i) => {
    const angle = .25 + i * (2 * Math.PI - .5) / 14;
    return { at: [.22 * Math.sin(angle), 1.47 - .46 * Math.cos(angle), 0], rx: .031, ry: .031 };
  }), { side: [0, 0, 1], sides: 5 }), 'silkColor');
  b.add('knot', lathe([[0, .89], [.115, .98], [.085, 1.08], [0, 1.11]], 8), 'threadColor');
  function tassel(name: string, x: number, y: number, z: number, size: number) {
    const at = (shape: BufferGeometry) => shape.scale(size, size, size).translate(x, y, z);
    const yarn = x ? 'contrastColor' : 'silkColor';
    // Leave the three-way seam diagonally before hanging vertically, so
    // the cord clears the stuffed petals and enters the bead from above.
    const dx = Math.sign(x), dz = Math.sign(z);
    b.add(name + '_tie', at(loft([
      { at: [-dx * .04, .04, -dz * .04], rx: .021, ry: .021 },
      { at: [dx * .08, -.08, dz * .08], rx: .021, ry: .021 },
      { at: [dx * .08, -.21, dz * .08], rx: .021, ry: .021 },
    ], { sides: 5 })), 'silkColor');
    const drop = (shape: BufferGeometry) => at(shape.translate(dx * .08, 0, dz * .08));
    b.add(name + '_bead', drop(lathe([[.05, -.35], [.103, -.29], [.102, -.24], [.062, -.18], [0, -.18]], 8)), 'threadColor');
    b.add(name + '_knot', drop(lathe([[.073, -.44], [.085, -.41], [.05, -.35]], 8)), yarn);
    b.add(name + '_binding', drop(lathe([[.08, -.48], [.073, -.44]], 8)), 'threadColor');
    b.add(name + '_fringe', drop(lathe([[0, -1.014], [.155, -1.05], [.111, -.64], [.08, -.48]], 8)), yarn);
  }
  tassel('pendant', 0, -seamRadius, 0, 1);
  const joint = seamRadius / Math.sqrt(3);
  if (p.sideTassels) for (const x of [-joint, joint]) for (const z of [-joint, joint]) {
    tassel('side_' + (x > 0 ? 'r' : 'l') + (z > 0 ? 'f' : 'b'), x, -joint, z, .65);
  }
  b.scale(p.diameter / 2);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}
export default createAsset;
