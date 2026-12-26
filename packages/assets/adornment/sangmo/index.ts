/**
 * Sangmo (象帽): the dancer's hat with a swivel on its crown from which a paper
 * ribbon or a bunch of feathers whirls.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center of everything shown. The hat faces +Z.
 */
import { OctahedronGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  lathe,
  lerp,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'sangmo',
  version: '0.1.1',
  category: 'adornment',
  ethnicGroups: ['korean'],
  name: { zh: '象帽', en: 'Sangmo (ribbon hat)' },
  nativeName: '상모',
  summary: {
    zh: '朝鲜族农乐舞里「象帽舞」的帽子。帽顶立一根能转的小柱，上系长飘带，舞者甩动头颈，飘带便在身边画出一圈圈彩环。短的一米多，长的十几米，吉林汪清县做到了 28 米；也有用白鹭羽毛扎成的「羽象帽」。朝鲜族农乐舞 2006 年列入国家级非遗，并已列入联合国教科文组织人类非遗代表作名录。',
    en: 'The hat of the ribbon dance that crowns the Korean farmers’ dance. A small swivel stands on the crown with a long ribbon tied to it, and as the dancer swings head and neck the ribbon draws circles in the air. Short ones are a meter or so, long ones over ten; Wangqing County in Jilin has made one of 28 m. Another kind whirls a bunch of egret feathers. The farmers’ dance is on China’s national heritage list and UNESCO’s Representative List.',
  },
  tags: ['hat', 'dance', 'ribbon', 'festival', 'ich'],
  dimensions: [0.579, 0.542, 0.588],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  type: {
    type: 'choice',
    default: 'ribbon',
    options: ['ribbon', 'feather'],
    optionLabels: { ribbon: { zh: '飘带', en: 'Ribbon' }, feather: { zh: '羽象帽', en: 'Feather' } },
    affects: 'geometry',
    label: { zh: '种类', en: 'Type' },
    describe: { zh: '系飘带的象帽，或扎十根白鹭羽毛的羽象帽。', en: 'A ribbon, or ten egret feathers tied in a bunch.' },
  },
  pose: {
    type: 'choice',
    default: 'whirling',
    options: ['whirling', 'still'],
    optionLabels: { whirling: { zh: '甩动', en: 'Whirling' }, still: { zh: '静止', en: 'Still' } },
    affects: 'geometry',
    label: { zh: '姿态', en: 'Pose' },
    describe: { zh: '飘带在空中画圈，或垂到地上。', en: 'The ribbon circling in the air, or hanging down to the floor.' },
  },
  ribbonLength: {
    type: 'range',
    default: 2,
    min: 1.2,
    max: 12,
    step: 0.2,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '飘带长', en: 'Ribbon length' },
    describe: { zh: '短象帽一米多，长象帽可达 12 米；只对飘带款有效。', en: 'A little over a meter on short hats, up to 12 m on long ones. Ribbon type only.' },
  },
  stand: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '帽架', en: 'Stand' },
    describe: { zh: '展示用的木架，不是象帽的一部分。', en: 'A wooden display stand, not part of the hat.' },
  },
  hatColor: {
    type: 'color',
    default: '#26242a',
    label: { zh: '帽身', en: 'Hat' },
    describe: { zh: '帽顶和帽檐。', en: 'Crown and brim.' },
  },
  trimColor: {
    type: 'color',
    default: '#c23a30',
    label: { zh: '帽箍与系带', en: 'Band and ties' },
    describe: { zh: '帽箍、檐边和下颌系带。', en: 'Band, brim edge and chin ties.' },
  },
  accentColor: {
    type: 'color',
    default: '#e2b23c',
    label: { zh: '点缀', en: 'Accent' },
    describe: { zh: '帽身上的圆饰和帽顶的柱头、串珠。', en: 'Studs on the crown, the swivel and its beads.' },
  },
  ribbonColor: {
    type: 'color',
    default: '#f6f3ea',
    label: { zh: '飘带或羽毛', en: 'Ribbon or feathers' },
    describe: { zh: '白色最常见，表演中也用彩色的。', en: 'White is usual; colored ones are used on stage too.' },
  },
});

export type SangmoParams = ParamValues<typeof params>;

export const presets = {
  short: {},
  long: { ribbonLength: 9 },
  feather: { type: 'feather' },
  still: { pose: 'still', ribbonColor: '#e8c23e' },
} satisfies Record<string, Partial<SangmoParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  short: { zh: '短象帽', en: 'Short ribbon' },
  long: { zh: '长象帽', en: 'Long ribbon' },
  feather: { zh: '羽象帽', en: 'Feather' },
  still: { zh: '静置', en: 'At rest' },
};

export function createAsset(input: Partial<SangmoParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('hat', p.hatColor)
    .zone('trim', p.trimColor)
    .zone('accent', p.accentColor)
    .zone('ribbon', p.ribbonColor)
    .zone('stand', '#a77c4e');

  const y0 = p.stand ? 0.3 : 0.004; // brim underside
  const R = 0.1; // crown radius
  const B = 0.165; // brim radius
  const seg = 18;
  b.add(
    'crown',
    lathe([[R * 0.94, y0 + 0.004], [R, y0 + 0.012], [R * 0.99, y0 + 0.05], [R * 0.88, y0 + 0.085], [R * 0.62, y0 + 0.113], [R * 0.3, y0 + 0.126], [0, y0 + 0.129]], seg),
    'hat',
  );
  b.add('brim', lathe([[R * 0.9, y0 + 0.004], [B, y0], [B + 0.004, y0 + 0.004], [B, y0 + 0.008], [R * 0.98, y0 + 0.014]], seg), 'hat', { shade: 1.25 });
  b.add('crown_lining', lathe([[R * 0.9, y0 + 0.004], [R * 0.8, y0 + 0.06], [0, y0 + 0.1]].reverse() as [number, number][], 12), 'trim', { shade: 0.55 });
  b.add('brim_edge', lathe([[B - 0.004, y0 - 0.001], [B + 0.006, y0 - 0.001], [B + 0.006, y0 + 0.0095], [B - 0.004, y0 + 0.0095]], seg), 'trim');
  b.add('band', lathe([[R + 0.001, y0 + 0.012], [R + 0.004, y0 + 0.014], [R + 0.003, y0 + 0.036], [R, y0 + 0.037]], seg), 'trim');
  b.add(
    'studs',
    combine(Array.from({ length: 6 }, (_, i) => {
      const a = ((i + 0.5) / 6) * Math.PI * 2;
      return rod([Math.sin(a) * R * 0.9, y0 + 0.064, Math.cos(a) * R * 0.9], [Math.sin(a) * (R + 0.002), y0 + 0.067, Math.cos(a) * (R + 0.002)], 0.013, 8);
    })),
    'accent',
  );
  // Chin ties: two tapes from each side of the brim.
  const drop = p.stand ? 0.2 : 0.002;
  b.add(
    'chin_ties',
    combine([-1, 1].map((s) =>
      loft(
        p.stand
          ? [[0.094, y0 + 0.004], [0.1, y0 - 0.07], [0.092, y0 - 0.14], [0.098, y0 - drop]].map(([x, y]) => ({ at: [s * x!, y!, 0.01] as Vector3Tuple, rx: 0.011, ry: 0.0012 }))
          : [[0.12, 0.0013], [0.2, 0.0013], [0.27, 0.0013]].map(([x, y], i) => ({ at: [s * x!, y!, 0.02 + i * 0.03] as Vector3Tuple, rx: 0.011, ry: 0.0012 })),
        { side: [0, 0, 1], rect: true },
      ),
    )),
    'trim',
  );

  // Swivel: a post with a ball head, beads, then the short stick.
  const top = y0 + 0.129;
  b.add('swivel_post', lathe([[0.021, top - 0.005], [0.019, top + 0.004], [0.01, top + 0.007], [0.008, top + 0.011], [0.013, top + 0.016], [0.013, top + 0.023], [0, top + 0.029]], 8), 'accent');
  const whirl = p.pose === 'whirling';
  const pivot: Vector3Tuple = [0, top + 0.0195, 0];
  // Direction in which the linkage leaves the post.
  const dir: Vector3Tuple = whirl ? [0.96, 0.28, 0] : [0.12, -0.02, -0.99];
  const along = (d: number, sag = 0): Vector3Tuple => [pivot[0] + dir[0] * d, pivot[1] + dir[1] * d - sag, pivot[2] + dir[2] * d];
  b.add(
    'swivel_beads',
    combine([0, 1, 2, 3, 4, 5, 6].map((i) => {
      const g = new OctahedronGeometry(0.0062, 0);
      g.translate(...along(0.017 + i * 0.0105));
      return g;
    })),
    'accent',
    { shade: 1.1 },
  );
  const tip = along(0.2, whirl ? 0 : 0.012);
  b.add('swivel_stick', rod(along(0.082), tip, 0.0035, 5), 'trim');

  if (p.type === 'feather') {
    const n = 10;
    const fl = 0.3;
    const base = along(0.17, whirl ? 0 : 0.01);
    b.add(
      'feathers',
      combine(Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const spread = 0.1 + (i % 2) * 0.045;
        // A plume opening around the stick's direction and drooping at the tips.
        const side: Vector3Tuple = whirl ? [0, 0, 1] : [1, 0, 0];
        const pt = (k: number): Vector3Tuple => {
          const r = spread * Math.sin(k * 1.7);
          const c = Math.cos(a) * r;
          const u = Math.sin(a) * r;
          return [base[0] + dir[0] * fl * k + side[0] * c, base[1] + dir[1] * fl * k + u - k * k * 0.06, base[2] + dir[2] * fl * k + side[2] * c];
        };
        return loft([[0, 0.003], [0.35, 0.02], [0.7, 0.028], [0.92, 0.018], [1, 0.003]].map(([k, w]) => ({ at: pt(k!), rx: w!, ry: 0.0015 })), { side: [-Math.sin(a) * side[0], Math.cos(a), -Math.sin(a) * side[2]], sides: 4 });
      })),
      'ribbon',
    );
  } else {
    const L = p.ribbonLength;
    const w = 0.02;
    const pts: Vector3Tuple[] = [];
    if (whirl) {
      // About one and a quarter turns of a widening circle around the dancer.
      const turns = 1.25;
      const r1 = L / (turns * Math.PI * 2);
      const rs = Math.hypot(tip[0], tip[2]);
      const n = Math.min(56, Math.round(30 + L * 3));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        const a = k * turns * Math.PI * 2;
        const r = lerp(rs, Math.max(rs * 1.15, r1 * 1.15), Math.min(1, k * 2.2) ** 0.7);
        const y = tip[1] + Math.sin(k * Math.PI) * 0.06 - k * 0.16 + Math.sin(a * 2) * 0.015;
        pts.push([Math.cos(a) * r, Math.max(0.03, y), -Math.sin(a) * r]);
      }
    } else {
      // Down behind the hat, then folded back and forth on the floor.
      const z1 = tip[2] - 0.05;
      pts.push(tip, [tip[0], tip[1] - 0.02, z1], [tip[0], Math.max(0.03, tip[1] * 0.4), z1 - 0.02], [tip[0], 0.004, z1 - 0.05]);
      let left = Math.max(0.3, L - tip[1]);
      const run = Math.min(0.9, Math.max(0.3, L * 0.12));
      let z = z1 - 0.09;
      for (let i = 0; i < 18 && left > 0; i++) {
        const s = i % 2 ? -1 : 1;
        const d = Math.min(run, left);
        pts.push([s * d * 0.35, 0.004, z], [s * d * 0.5, 0.004, z - 0.03]);
        z -= 0.06;
        left -= run;
      }
    }
    b.add(
      'ribbon',
      loft(pts.map((at) => ({ at, rx: w, ry: 0.0012 })), { side: whirl ? [0, 1, 0] : [0.5, 0, -1], rect: true }),
      'ribbon',
    );
  }

  if (p.stand) {
    b.add('stand', lathe([[0, 0], [0.085, 0], [0.08, 0.016], [0.02, 0.026], [0.013, 0.05], [0.013, y0 - 0.02], [0.06, y0 + 0.03], [0.07, y0 + 0.06], [0.04, y0 + 0.088], [0, y0 + 0.094]], 10), 'stand');
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
