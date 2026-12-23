import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, hash2, jitter, lathe, loft, resolveParams, rock, rod,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'medog-stone-pot', version: '0.2.0', category: 'vessels', ethnicGroups: ['monpa', 'lhoba'],
  name: { zh: '墨脱石锅', en: 'Medog stone pot' },
  summary: {
    zh: '皂石软得指甲能划出痕迹，门巴族和珞巴族的匠人上到雅鲁藏布大峡谷的崖壁取石，再拿钢刀一下一下凿成锅。锅身直上直下，像一只石桶，锅耳和它出自同一块石头。内壁一道道竖纹，是凿子留下的。',
    en: 'Soapstone is soft enough to scratch with a fingernail. Monpa and Lhoba makers fetch it from cliffs above the Yarlung Tsangpo gorge and chip out each pot with steel blades. The pot stands straight-sided like a stone tub, and its lugs belong to the same block. The upright grooves inside are the marks of the chisel.',
  },
  tags: ['西藏', '墨脱', '帮辛', '雅鲁藏布江', '皂石', '石锅', '炖煮', 'Tibet', 'Medog', 'soapstone', 'cooking pot', 'stone carving'],
  dimensions: [0.382, 0.377, 0.362], triangleBudget: 2000, license: 'CC-BY-4.0',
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
  lid: {
    type: 'choice', options: ['arch', 'knob', 'none'], default: 'arch', affects: 'geometry',
    label: { zh: '石盖', en: 'Lid' },
    optionLabels: { arch: { zh: '拱形提手', en: 'Arched handle' }, knob: { zh: '圆钮', en: 'Round knob' }, none: { zh: '不盖', en: 'No lid' } },
    describe: { zh: '盖子也是石头凿的，提手有拱形和圆钮两种。揭开能看见内壁的凿痕。', en: 'The lid is stone too, with an arched handle or a round knob. Lift it to see the chisel marks inside.' },
  },
  surface: {
    type: 'choice', options: ['smooth', 'chiselled'], default: 'smooth', affects: 'geometry',
    label: { zh: '外壁', en: 'Outside' },
    optionLabels: { smooth: { zh: '磨平', en: 'Rubbed smooth' }, chiselled: { zh: '留凿痕', en: 'Chisel-marked' } },
    describe: { zh: '外壁可以磨平，也有留着粗凿痕的。', en: 'The outside may be rubbed smooth or left with its coarse chisel marks.' },
  },
  hearth: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '三石灶', en: 'Hearth' }, describe: { zh: '三块石头架锅，中间生火。示意性陈设。', en: 'Three stones hold the pot over a fire. A display setting.' } },
  stoneColor: { type: 'color', default: '#9b9b94', label: { zh: '皂石', en: 'Soapstone' }, describe: { zh: '灰白或灰褐色。', en: 'Pale grey to grey-brown.' } },
});

export type MedogStonePotParams = ParamValues<typeof params>;
export const presets = {
  large: {},
  small: { diameter: .12, hearth: false, lid: 'knob', stoneColor: '#a9a79c' },
  round: { base: 'round', diameter: .24, lid: 'none', surface: 'chiselled', stoneColor: '#858279' },
} satisfies Record<string, Partial<MedogStonePotParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  large: { zh: '大锅', en: 'Large' },
  small: { zh: '小锅', en: 'Small' },
  round: { zh: '带凿痕的弧底锅', en: 'Rounded base, chisel-marked' },
};

export function createAsset(input: Partial<MedogStonePotParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('stone', p.stoneColor).zone('rock', '#6e6f6b').zone('wood', '#5a3d28').zone('ember', '#d5622c');
  const R = p.diameter / 2, H = p.diameter * .72, SEG = 36, wall = Math.min(.024, R * .16 + .003), y0 = p.hearth ? R * .62 : 0;
  // A straight tub: as wide at the lip as below, with a flat or eased base.
  const out: Point2[] = p.base === 'flat' ? [[R * .94, 0], [R * .985, H * .06], [R, H * .3], [R * .995, H * .7], [R * .975, H]]
    : [[R * .42, 0], [R * .72, H * .06], [R * .91, H * .17], [R * .99, H * .38], [R * .995, H * .7], [R * .975, H]];
  // Upright chisel marks: every other rib is cut back, unevenly, between the two ends.
  const chip = (g: BufferGeometry, rows: number, depth: number, seed: number) => {
    const q = g.getAttribute('position');
    for (let i = 0; i < q.count; i++) {
      const j = Math.floor(i / rows) % SEG, r = i % rows;
      if (r === 0 || r === rows - 1) continue;
      const s = 1 + depth * ((j % 2 ? -.5 : .5) + (hash2(j, r, seed) - .5) * .6); q.setXYZ(i, q.getX(i) * s, q.getY(i), q.getZ(i) * s);
    }
    return g;
  };
  const rough = p.surface === 'chiselled';
  b.add('body', chip(lathe(out, SEG), out.length, rough ? .034 : 0, 4).translate(0, y0, 0), 'stone');
  b.add('base', lathe([[0, 0], out[0]!], SEG).translate(0, y0, 0), 'stone', { shade: .72 });
  const mouth = R * .975, lip = mouth - wall * .85, floor = wall * 1.3;
  b.add('rim', lathe([[mouth, H], [lip, H]], SEG).translate(0, y0, 0), 'stone', { shade: 1.12 });
  // The inside keeps its grooves even when the outside is rubbed smooth.
  b.add('inside', chip(lathe([[lip, H], [R * .985 - wall, H * .85], [R * .98 - wall, H * .3], [R * .8 - wall, floor], [0, floor]], SEG), 5, .045, 9).translate(0, y0, 0), 'stone', { shade: .84 });
  // Two low ledges that follow the curve of the wall, cut from the same block.
  b.add('lugs', combine([0, Math.PI].map(turn => loft([-.52, -.4, -.2, 0, .2, .4, .52].map((t, i) => {
    const deep = R * [.05, .1, .125, .13, .125, .1, .05][i]!, c = R * .93 + deep;
    return { at: [Math.cos(turn + t) * c, y0 + H * .68, Math.sin(turn + t) * c] as Vector3Tuple, rx: H * .055, ry: deep };
  }), { rect: true, side: [0, 1, 0] }))), 'stone', { shade: 1.05 });
  if (p.lid !== 'none') {
    const t = Math.min(.018, R * .13), edge = R * 1.01, crown = t * 1.7, top = y0 + H;
    b.add('lid', lathe([[0, 0], [edge, 0], [edge, t], [R * .55, t * 1.5], [0, crown]], SEG / 2).translate(0, top, 0), 'stone', { shade: 1.08 });
    b.add('lid_handle', p.lid === 'knob'
      ? lathe([[R * .1, crown - t * .4], [R * .09, crown + R * .05], [R * .15, crown + R * .1], [R * .13, crown + R * .17], [0, crown + R * .19]], 10).translate(0, top, 0)
      : loft(Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * i / 8;
        return { at: [0, top + crown - t * .6 + Math.sin(a) * R * .27, Math.cos(a) * R * .33] as Vector3Tuple, rx: R * .085, ry: R * .05 };
      }), { rect: true, side: [1, 0, 0] }), 'stone');
  }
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
