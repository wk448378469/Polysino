/** Miao silver collar, modeled as interlaced wire hoops with a hinged clasp. */
import { Mesh, type Vector3Tuple } from 'three';
import { band, section } from '../silverwork.ts';
import { AssetBuilder, combine, defineParams, lathe, resolveParams, ring, rod, type AssetMeta, type Localized, type ParamValues } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'miao-silver-collar', version: '0.3.0', category: 'adornment', ethnicGroups: ['miao'],
  name: { zh: '苗族银项圈', en: 'Miao silver collar' },
  summary: {
    zh: '苗族盛装中的颈饰。前半圈的银线交错旋扭，两侧逐渐收束成缠丝，在颈后用活扣相接。有的项圈还会和压领、银链、银锁一起佩戴。这里专门表现项圈本身，不把它做成一套服装。',
    en: 'A neck ornament worn with Miao full dress. Twisted silver strands meet wrapped wire on either side and a clasp at the back. Collars may be worn with chest pieces, chains and locks, while this model keeps the collar itself in view.',
  },
  tags: ['adornment', 'silver', '银饰', 'neck', 'full dress', 'guizhou', 'yunnan'],
  dimensions: [0.278, 0.266, 0.031], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  innerCircumference: {
    type: 'range', default: 0.68, min: 0.58, max: 0.82, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '内周长', en: 'Inner circumference' },
    describe: { zh: '内圈周长；馆藏例约 68 厘米，实际佩戴因地区和层数而异。', en: 'Inner circumference; one museum example is about 68 cm, while wear varies by region and layers.' },
  },
  coils: {
    type: 'range', default: 3, min: 1, max: 5, step: 1, affects: 'geometry',
    label: { zh: '银线股数', en: 'Wire strands' },
    describe: { zh: '前半部交错的银线股数。只用一股时，是一根方银条自己绞成螺旋。', en: 'Interlaced wire strands in the front half. A single strand is one square bar twisted on itself.' },
  },
  pendant: {
    type: 'choice', default: 'plain', options: ['plain', 'bell'], affects: 'geometry',
    optionLabels: { plain: { zh: '无坠', en: 'No pendant' }, bell: { zh: '带小铃', en: 'With small bell' } },
    label: { zh: '前坠', en: 'Pendant' },
    describe: { zh: '在前半圈中点挂一枚小铃，作为搭配示意。', en: 'Suspend an optional illustrative bell from the front of the collar.' },
  },
  silverColor: {
    type: 'color', default: '#d7dde0', label: { zh: '银色', en: 'Silver' },
    describe: { zh: '银线和活扣的颜色。', en: 'Color of the wire and clasp.' },
  },
  shadowColor: {
    type: 'color', default: '#78848a', label: { zh: '暗部', en: 'Shaded silver' },
    describe: { zh: '交错银线内侧的较暗颜色。', en: 'A darker shade between the interlaced strands.' },
  },
  bellColor: {
    type: 'color', default: '#bf974e', label: { zh: '铃色', en: 'Bell' },
    describe: { zh: '小铃的暖色金属色。', en: 'Warm metal for the small bell.' },
  },
});

export type MiaoSilverCollarParams = ParamValues<typeof params>;

export const presets = {
  three: {},
  rope: { coils: 1, innerCircumference: 0.58 },
  five: { coils: 5, innerCircumference: 0.74 },
  bell: { pendant: 'bell', silverColor: '#c4ccd0' },
} satisfies Record<string, Partial<MiaoSilverCollarParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  three: { zh: '三股', en: 'Three strands' },
  rope: { zh: '绳项圈', en: 'Twisted bar' },
  five: { zh: '五股', en: 'Five strands' },
  bell: { zh: '小铃', en: 'Bell pendant' },
};

export function createAsset(input: Partial<MiaoSilverCollarParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('polished_silver', p.silverColor).zone('shadow', p.shadowColor).zone('bell', p.bellColor);
  // Work in the XZ plane, then stand the whole assembly up together.
  const strands = Math.round(p.coils);
  // Inner and outer circumferences of 68 and 87 cm leave a band 30 mm thick.
  const spread = strands === 1 ? 0 : Math.sin(Math.PI / strands) * 1.06;
  const core = strands === 1 ? 0 : 15.1 / (1 + spread);
  const wire = strands === 1 ? 8 : core * spread;
  const outer = core + wire;
  const radius = p.innerCircumference * 1000 / (2 * Math.PI) + outer;
  const join = Math.PI / 2;
  const steps = strands === 5 ? 18 : strands === 4 ? 22 : strands === 1 ? 72 : 30;
  const wires = Array.from({ length: strands }, (_, k) => {
    // Keep an inward-facing vertex at the centre, where the loop bears
    // on the wire. Both end caps sit inside the binding sleeves.
    const strand = (a: number, r: number) => {
      if (strands === 1) return Array.from({ length: 4 }, (_, j): Vector3Tuple => {
        const turn = Math.PI - 10 * a - j * Math.PI / 2, d = radius + r * Math.cos(turn);
        return [d * Math.sin(a), r * Math.sin(turn), d * Math.cos(a)];
      });
      const phase = Math.PI + 6 * a + 2 * Math.PI * k / strands;
      const row = section(radius + core * Math.cos(phase), a, r, 6);
      for (const point of row) point[1] += core * Math.sin(phase);
      return row;
    };
    const rows = Array.from({ length: steps + 1 }, (_, i) => strand((i / steps - .5) * Math.PI, wire));
    return band(strand(-join, 0), ...rows, strand(join, 0));
  });
  b.add('interlaced_hoops', combine(wires), 'polished_silver');
  const row = (a: number, r: number) => section(radius, a, r, 7);
  const gap = Math.asin(12 / radius);
  for (const sign of [-1, 1]) {
    const part = sign === 1 ? 'right' : 'left';
    const rows = [
      row(join - .055, 0), row(join - .055, outer + .8), row(join + .04, outer + .8),
      ...Array.from({ length: 19 }, (_, i) => {
        const a = join + .065 + (join - gap - .065) * i / 18;
        return row(a, outer * .72 + (5 - outer * .72) * i / 18 + (i % 2) * 2);
      }),
      row(Math.PI - gap, 0),
    ];
    const wrap = band(...rows);
    if (sign < 0) wrap.rotateZ(Math.PI);
    b.add(part + '_binding', wrap, 'polished_silver', { shade: .92 });
  }
  // The two end lugs meet at different heights on one transverse pin.
  const back = -Math.cos(gap) * radius;
  b.add('rear_clasp', combine([
    rod([-14, 0, back], [0, -2.1, back], 3, 6, 2.1),
    rod([14, 0, back], [0, 2.1, back], 3, 6, 2.1),
  ]), 'shadow');
  b.add('clasp_pin', rod([0, -5, back], [0, 5, back], 2.6, 8), 'polished_silver');
  if (p.pendant === 'bell') {
    // Use the apothem for the bearing surface. A flat inner facet rests
    // against the innermost strand while the rest of the loop hangs free.
    const bore = (outer + 2) / Math.cos(Math.PI / 10);
    const z = radius + 2;
    b.add('bell_loop', ring(bore, bore + 2.6, -1.6, 1.6, 10, Math.PI / 10).rotateZ(Math.PI / 2).translate(0, 0, z), 'polished_silver');
    b.add('bell', lathe([[0, -23], [5, -22], [11, -16], [12, -10], [8, -4], [3, 0], [0, 0]], 8)
      .rotateX(-Math.PI / 2).translate(0, 0, z + outer + 3), 'bell');
  }
  for (const obj of b.group.children) {
    if (obj instanceof Mesh) obj.geometry.rotateX(Math.PI / 2);
  }
  b.scale(.001);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
