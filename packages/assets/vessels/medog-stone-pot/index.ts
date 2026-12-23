import type { BufferGeometry } from 'three';
import {
  AssetBuilder, box, combine, defineParams, hash2, jitter, lathe, loft, resolveParams, rock, rod,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'medog-stone-pot', version: '0.1.0', category: 'vessels', ethnicGroups: ['monpa', 'lhoba'],
  name: { zh: '墨脱石锅', en: 'Medog stone pot' },
  summary: {
    zh: '皂石软得指甲能划出痕迹，门巴族和珞巴族的匠人上到雅鲁藏布大峡谷的崖壁取石，再拿钢刀一下一下凿成锅。锅耳没有拼接，和锅身出自同一块石头。它热得慢，凉得也慢，最宜小火炖汤。',
    en: 'Soapstone is soft enough to scratch with a fingernail. Monpa and Lhoba makers fetch it from cliffs above the Yarlung Tsangpo gorge and chip out each pot with steel blades. The lugs are not joined on. They belong to the same block. It heats slowly, cools slowly and suits a long simmer.',
  },
  tags: ['西藏', '墨脱', '帮辛', '雅鲁藏布江', '皂石', '石锅', '炖煮', 'Tibet', 'Medog', 'soapstone', 'cooking pot', 'stone carving'],
  dimensions: [0.385, 0.271, 0.362], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range', default: 0.3, min: 0.1, max: 0.32, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '口径', en: 'Diameter' },
    describe: { zh: '大锅约 30 厘米，中等 20，小的 10。', en: 'About 30 cm for a large pot, 20 for a medium one and 10 for a small one.' },
  },
  base: {
    type: 'choice', options: ['flat', 'round'], default: 'flat', affects: 'geometry',
    label: { zh: '锅底', en: 'Base' },
    optionLabels: { flat: { zh: '平底', en: 'Flat' }, round: { zh: '弧底', en: 'Rounded' } },
    describe: { zh: '有平底和弧底两类。', en: 'Flat and rounded bases are both made.' },
  },
  hearth: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '三石灶', en: 'Hearth' }, describe: { zh: '三块石头架锅，中间生火。示意性陈设。', en: 'Three stones hold the pot over a fire. A display setting.' } },
  stoneColor: { type: 'color', default: '#8c857b', label: { zh: '皂石', en: 'Soapstone' }, describe: { zh: '灰白或灰褐色。', en: 'Pale grey to grey-brown.' } },
});

export type MedogStonePotParams = ParamValues<typeof params>;
export const presets = {
  large: {},
  small: { diameter: .12, hearth: false, stoneColor: '#a39b8d' },
  round: { base: 'round', diameter: .24, stoneColor: '#756d63' },
} satisfies Record<string, Partial<MedogStonePotParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  large: { zh: '大锅', en: 'Large' },
  small: { zh: '小锅', en: 'Small' },
  round: { zh: '弧底锅', en: 'Rounded base' },
};

export function createAsset(input: Partial<MedogStonePotParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('stone', p.stoneColor).zone('rock', '#6e6f6b').zone('wood', '#5a3d28').zone('ember', '#d5622c');
  const R = p.diameter / 2, H = R * 1.05 + .02, SEG = 18, wall = Math.min(.024, R * .16 + .003), y0 = p.hearth ? R * .62 : 0;
  // Thin at the lip and heavier below, so the pot seems narrower at the top.
  const out: Point2[] = p.base === 'flat' ? [[R * .84, 0], [R * .95, H * .08], [R, H * .3], [R * .985, H * .6], [R * .95, H]]
    : [[R * .28, 0], [R * .62, H * .07], [R * .88, H * .24], [R, H * .46], [R * .985, H * .7], [R * .95, H]];
  // The chisel leaves shallow flats: every other rib is cut back a little.
  const chip = (g: BufferGeometry, amount: number, seed: number) => {
    const q = g.getAttribute('position'), row = out.length;
    for (let i = 0; i < q.count; i++) {
      const j = Math.floor(i / row) % SEG, r = i % row;
      if (r === 0 || r === row - 1) continue;
      const s = 1 - amount * hash2(j, r, seed); q.setXYZ(i, q.getX(i) * s, q.getY(i), q.getZ(i) * s);
    }
    return g;
  };
  b.add('body', chip(lathe(out, SEG), .035, 4).translate(0, y0, 0), 'stone');
  b.add('base', lathe([[0, 0], out[0]!], SEG).translate(0, y0, 0), 'stone', { shade: .72 });
  const lip = out[out.length - 1]![0] - wall * .8, floor = wall * 1.35;
  b.add('rim', lathe([[out[out.length - 1]![0], H], [lip, H]], SEG).translate(0, y0, 0), 'stone', { shade: 1.16 });
  b.add('inside', lathe([[lip, H], [R * .985 - wall, H * .6], [R * .93 - wall, H * .28], [R * .7 - wall * .6, floor], [0, floor]], SEG).translate(0, y0, 0), 'stone', { shade: .84 });
  // Lugs grow out of the wall just under the lip.
  b.add('lugs', combine([-1, 1].map(k => loft([
    { at: [k * R * .9, y0 + H * .79, 0], rx: R * .34, ry: H * .105 }, { at: [k * (R * 1.06), y0 + H * .8, 0], rx: R * .27, ry: H * .085 }, { at: [k * (R * 1.2), y0 + H * .82, 0], rx: R * .18, ry: H * .062 },
  ], { sides: 8, side: [0, 0, 1] }))), 'stone', { shade: 1.06 });
  if (p.hearth) {
    const seat = p.base === 'flat' ? R * .7 : R * .62;
    b.add('hearth_stones', combine([0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3 + .5; return box([R * .5, y0 + .012, R * .42]).rotateY(a + .3 * i).translate(Math.sin(a) * seat, (y0 + .012) / 2, Math.cos(a) * seat); }).map((g, i) => jitter(g, [R * .05, 0, R * .05], i + 8))), 'rock');
    const onGround = (g: BufferGeometry) => {
      g.computeBoundingBox();
      return g.translate(0, -g.boundingBox!.min.y, 0);
    };
    b.add('firewood', combine([0, 1, 2].map(i => {
      const a = i * Math.PI * 2 / 3 + .5 + Math.PI / 3;
      return onGround(rod([Math.sin(a) * R * .12, R * .13, Math.cos(a) * R * .12], [Math.sin(a) * R * 1.35, R * .068, Math.cos(a) * R * 1.35], R * .075, 6));
    })), 'wood');
    b.add('embers', combine([0, 1, 2, 3, 4].map(i => onGround(rock(R * .09, i + 20, .6)).translate(Math.sin(i * 1.26) * R * .17, 0, Math.cos(i * 1.26) * R * .17))), 'ember');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
