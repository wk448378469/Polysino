/**
 * Mongolian deel (蒙古袍): a long, right-closing robe with a high collar,
 * wide sleeves, a sash, and finished cuffs. Cultural notes and sources:
 * ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The front faces +Z.
 */
import { BufferAttribute, BufferGeometry, Color, IcosahedronGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  loft,
  ring,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'mongolian-deel',
  version: '0.2.0',
  category: 'clothing',
  ethnicGroups: ['mongol'],
  name: { zh: '蒙古袍', en: 'Mongolian deel' },
  nativeName: 'дээл',
  summary: {
    zh: '顺着立领往下看，衣襟斜着扣到穿着者右侧。腰带把宽松的长袍拢在腰间，余下的布料在身前和背后自然垂落。鄂尔多斯男袍可见两侧开裾，也有下摆连成一圈的蒙古袍。',
    en: 'The fastening runs from the standing collar to the wearer’s right. A sash gathers the wide robe and the folds fall away below it. Some Ordos men’s robes have side vents. Other forms of the deel have a continuous hem.',
  },
  tags: ['clothing', 'robe', 'deel', 'steppe', 'sash', 'mongol'],
  dimensions: [1.24, 0.99, 0.37],
  triangleBudget: 2400,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  coatLength: {
    type: 'range', default: 0.92, min: 0.78, max: 1.08, step: 0.02, unit: 'm', affects: 'geometry',
    label: { zh: '袍长', en: 'Robe length' },
    describe: { zh: '从肩线到下摆的长度。长短会随地区、季节、性别和骑乘用途变化。', en: 'Length from shoulder to hem. Regional, seasonal, gendered, and riding forms vary.' },
  },
  hemWidth: {
    type: 'range', default: 0.34, min: 0.28, max: 0.42, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '下摆宽度', en: 'Hem width' },
    describe: { zh: '衣身一侧下摆到中线的宽度，表现长袍宽松、便于骑乘的轮廓。', en: 'Half-width at the hem, keeping the loose silhouette useful for riding.' },
  },
  trimStyle: {
    type: 'choice', default: 'gold', options: ['plain', 'dark', 'gold'],
    optionLabels: { plain: { zh: '素边', en: 'Plain edge' }, dark: { zh: '深色滚边', en: 'Dark trim' }, gold: { zh: '彩色滚边', en: 'Coloured trim' } },
    affects: 'geometry', label: { zh: '滚边样式', en: 'Trim style' },
    describe: { zh: '领口、襟边和袖口的展示配色。不同地区与场合会使用不同的滚边宽度和颜色。', en: 'Display colour for the collar, placket, and cuffs. Trim width and colour vary by region and occasion.' },
  },
  slits: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '两侧开裾', en: 'Side vents' },
    describe: { zh: '开裾参考鄂尔多斯男袍。关闭后可以观察连成一圈的下摆。', en: 'The side vents follow an Ordos example. Turn them off for a continuous hem.' },
  },
  sash: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '腰带', en: 'Sash' },
    describe: { zh: '系在腰间的绸带或布带，既收束衣身，也可在骑乘时固定袍服。', en: 'A cloth or silk sash that gathers the robe and helps secure it while riding.' },
  },
  robeColor: {
    type: 'color', default: '#2e4f59', label: { zh: '袍身', en: 'Robe' },
    describe: { zh: '展示用袍身颜色，不代表某一地区或身份的固定配色。', en: 'Display colour only, not a fixed regional or status colour.' },
  },
  trimColor: {
    type: 'color', default: '#c7a04d', label: { zh: '滚边', en: 'Trim' },
    describe: { zh: '领口、襟边和袖口使用的对比色。', en: 'Contrasting colour for the collar, placket, and cuffs.' },
  },
  sashColor: {
    type: 'color', default: '#9c3d3d', label: { zh: '腰带', en: 'Sash colour' },
    describe: { zh: '绸带或布带的展示颜色。', en: 'Display colour of the silk or cloth sash.' },
  },
});

export type MongolianDeelParams = ParamValues<typeof params>;

export const presets = {
  classic: {},
  winter: { slits: false, trimStyle: 'dark', robeColor: '#4b3d4d', trimColor: '#d2b15a', sashColor: '#294d59' },
  plain: { trimStyle: 'plain', slits: false, sash: false, robeColor: '#806548' },
} satisfies Record<string, Partial<MongolianDeelParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  classic: { zh: '经典滚边', en: 'Classic trim' },
  winter: { zh: '深边连摆', en: 'Dark trim, closed hem' },
  plain: { zh: '素面无带', en: 'Plain, no sash' },
};

// A row runs from the wearer's right (-X) to left (+X). The two halves
// separate only below the vent apex. The opening is visible in side view.
type Row = { y: number; width: number; depth: number; gap?: number; fold?: number };

function point(row: Row, i: number, face = 1): Vector3Tuple {
  const a = (i - 4) * Math.PI / 8;
  const ripple = (i % 2 ? -1 : 1) * (row.fold ?? 0);
  const z = i === 0 || i === 8 ? row.gap ?? 0 : Math.cos(a) * (row.depth + ripple);
  return [Math.sin(a) * row.width, row.y, face * z];
}

function shell(rows: Row[]) {
  const vertices: Vector3Tuple[] = [];
  for (const face of [1, -1]) {
    for (let j = 1; j < rows.length; j++) for (let i = 0; i < 8; i++) {
      const a = point(rows[j - 1]!, i, face), b = point(rows[j - 1]!, i + 1, face);
      const c = point(rows[j]!, i, face), d = point(rows[j]!, i + 1, face);
      // Mirror the diagonal so the two halves drape alike. The lapel
      // uses the same edges on its way down the wearer's right.
      if (i < 4) vertices.push(a, b, d, a, d, c, d, b, a, c, d, a);
      else vertices.push(a, b, c, b, d, c, c, b, a, c, d, b);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(vertices.flat()), 3));
  return geometry;
}

function cord(path: Vector3Tuple[], radius: number) {
  return combine(path.slice(1).map((v, i) => rod(path[i]!, v, radius, 4)));
}

export function createAsset(input: Partial<MongolianDeelParams> = {}) {
  const p = resolveParams(params, input);
  const trim = p.trimStyle === 'dark' ? new Color(p.robeColor).multiplyScalar(.28) :
    new Color(p.trimStyle === 'plain' ? p.robeColor : p.trimColor);
  const b = new AssetBuilder(meta.id).zone('robe', p.robeColor)
    .zone('trim', '#' + trim.getHexString()).zone('sash', p.sashColor);
  const top = p.coatLength, waist = top * .55;
  const neck = { y: top, width: .095, depth: .075 };
  const shoulders = { y: top - .039, width: .226, depth: .113 };
  const chest = { y: top - .109, width: .254, depth: .14 };
  const ribs = { y: top - .19, width: .245, depth: .148 };
  const upperWaist = { y: waist + .046, width: p.sash ? .206 : .241, depth: p.sash ? .115 : .143 };
  const lowerWaist = { ...upperWaist, y: waist - .046 };
  const vent = { y: .29 * top, width: .244 + (p.hemWidth - .28) * .53, depth: .14, fold: .011 };
  const hem = { y: 0, width: p.hemWidth, depth: .163, fold: .021, gap: p.slits ? .031 : 0 };
  const hemTop = { ...hem, y: .025, gap: hem.gap * (1 - .025 / vent.y) };
  const rows = [hem, hemTop, vent, lowerWaist, upperWaist, ribs, chest, shoulders, neck];
  b.add('deel_body', shell(p.trimStyle === 'plain' ? rows : rows.slice(1)), 'robe');

  // Fasten the front on the wearer’s right (-X), following the cloth edges.
  const lapel = [point(neck, 4), point(shoulders, 3), point(chest, 2), point(ribs, 2)];
  b.add('right_lapel', cord(lapel, .009), 'trim');
  b.add('right_front_edge', cord(rows.slice(0, 6).map(row => point(row, 2)), .006), 'trim');
  const fasteners: BufferGeometry[] = [];
  for (const [x, y, z] of lapel) {
    fasteners.push(new IcosahedronGeometry(.011).translate(x, y, z + .008));
    fasteners.push(rod([x, y, z + .007], [x + .023, y, z + (x < -.1 ? .013 : .003)], .004, 4));
  }
  b.add('lapel_buttons', combine(fasteners), 'trim');
  const collar = (lo: number, hi: number) => ring(.087, .095, top + lo, top + hi, 16).scale(1, 1, .075 / .095);
  b.add('high_collar', collar(0, .062), 'robe');
  b.add('collar_piping', collar(.062, .071), 'trim');

  if (p.trimStyle !== 'plain') {
    b.add('hem_trim', shell([hem, hemTop]), 'trim');
  }
  for (const sign of [-1, 1]) {
    const side = sign < 0 ? 'right' : 'left';
    const at = (x: number, drop: number, rx: number, ry: number) =>
      ({ at: [x * sign, top - drop, 0] as Vector3Tuple, rx, ry });
    const sleeve = [at(.155, .139, .082, .113), at(.262, .159, .107, .125),
      at(.385, .282, .091, .108), at(.474, .441, .076, .094), at(.525, .54, .069, .087)];
    // Carry the sleeve direction through the cuff so the shared ring matches.
    const last = sleeve[4]!;
    const sweep = { sides: 12, side: [0, 0, 1] as Vector3Tuple, capStart: false, capEnd: false };
    b.add('sleeve_' + side, loft(sleeve, sweep), 'robe');
    // The rolled cuff is open at the wrist. A single annular profile
    // avoids twisting the fabric as the inner wall returns up the sleeve.
    const cuff = ring(.059, .069, 0, Math.hypot(.017, .033), 12)
      .scale(.087 / .069, 1, 1).rotateZ(Math.atan2(-.017 * sign, -.033)).translate(...last.at);
    b.add('cuff_' + side, cuff, 'trim');
    if (p.slits) {
      const i = sign < 0 ? 0 : 8;
      b.add('side_slit_' + side, cord([point(hem, i), point(vent, i), point(hem, i, -1)], .004), 'trim');
    }
  }
  if (p.sash) {
    // The closed wrap covers the full waist, with enough clearance for the lapel.
    const wrap = (lo: number, hi: number, r: number) =>
      ring(.201, r, waist + lo, waist + hi, 16).scale(1, 1, .115 / .206);
    b.add('waist_sash', wrap(-.045, .045, .218), 'sash');
    b.add('sash_folds', combine([wrap(-.035, -.027, .222), wrap(.007, .021, .221)]), 'sash', { shade: .74 });
    b.add('sash_knot', new IcosahedronGeometry(.045).scale(1.32, 1, .67).translate(0, waist, -.13), 'sash');
    b.add('sash_tail', combine([-1, 1].map(sign => loft([
      { at: [0, waist, -.133], rx: .024, ry: .006 },
      { at: [sign * .042, waist - .088, -.147], rx: .027, ry: .006 },
      { at: [sign * .073, waist - (sign < 0 ? .235 : .18), -.166], rx: .029, ry: .006 },
    ], { rect: true }))), 'sash');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
