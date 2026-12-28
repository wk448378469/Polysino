/**
 * Tujia bamboo reed pipe (土家族咚咚喹): one thin joint of bamboo with a reed
 * cut from its own wall and three square finger holes.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The pipe lies along X with its
 * mouthpiece toward -X and its holes facing up.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, flip, lerp, quadMesh, resolveParams,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tujia-reed-pipe', version: '0.1.0', category: 'instruments', ethnicGroups: ['tujia'],
  name: { zh: '土家族咚咚喹', en: 'Tujia bamboo reed pipe' },
  summary: {
    zh: '湘西龙山土家人用筷子粗的细竹做的小管，孩子也会吹。上端留着竹节，节下的管壁削出一片薄簧，再开三个方孔，连同全按住的筒音一共四个音。做的时候先把竹皮刮薄，用口水润软，慢慢削簧，越薄声音越清亮。老手能左右手各拿一支，两支齐吹。',
    en: 'A tiny pipe the Tujia of Longshan, Hunan, cut from bamboo no thicker than a chopstick. Children play it too. The top keeps its joint, a thin reed is sliced from the wall just below, and three square holes give it four notes. The maker scrapes the bamboo thin, wets it with saliva and slowly cuts the reed free. The thinner the reed, the clearer the sound. Skilled players blow two pipes at once, one in each hand.',
  },
  tags: ['湖南', '湘西', '龙山', '竹', '簧管', '儿歌', 'Hunan', 'Xiangxi', 'Longshan', 'bamboo', 'reed', 'folk music', 'children'],
  dimensions: [0.12, 0.008, 0.008], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  pipes: {
    type: 'choice', options: ['single', 'double'], default: 'single', affects: 'geometry',
    label: { zh: '支数', en: 'Pipes' },
    optionLabels: { single: { zh: '一支', en: 'One' }, double: { zh: '两支', en: 'Two' } },
    describe: { zh: '平常吹一支；有人能左右手各按一支，同时吹响。', en: 'Most players use one. Some finger one in each hand and sound both together.' },
  },
  length: {
    type: 'range', default: .12, min: .1, max: .14, step: .005, unit: 'm', affects: 'geometry',
    label: { zh: '管长', en: 'Length' },
    describe: { zh: '一般长 10 至 14 厘米。', en: 'Usually 10 to 14 cm.' },
  },
  bambooColor: { type: 'color', default: '#cdb56c', label: { zh: '竹管', en: 'Bamboo' }, describe: { zh: '刮去外皮的竹管，新做的偏青，用久了发黄。', en: 'Scraped bamboo, greenish when new and yellow with use.' } },
  cutColor: { type: 'color', default: '#ece0b8', label: { zh: '切口', en: 'Cuts' }, describe: { zh: '簧片、音孔和管端露出的竹肉。', en: 'Bare wood at the reed, the holes and the ends.' } },
});

export type ReedPipeParams = ParamValues<typeof params>;
export const presets = {
  single: {}, double: { pipes: 'double' }, fresh: { bambooColor: '#a3b25c', cutColor: '#eef0cf' },
} satisfies Record<string, Partial<ReedPipeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  single: { zh: '一支', en: 'One pipe' }, double: { zh: '两支齐吹', en: 'Two pipes' }, fresh: { zh: '新竹', en: 'Fresh bamboo' },
};

const SIDES = 12, TAU = Math.PI * 2;
/** Outer radius and wall. The mouth end is pared a little thinner. */
const R = .004, WALL = .0011;
/** Reed slot and finger holes, as shares of the length, measured on a photograph. */
const SLOT = [.045, .154] as const, HOLES = [.43, .705, .845] as const;

export function createAsset(input: Partial<ReedPipeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('bamboo', p.bambooColor).zone('cut', p.cutColor);
  const L = p.length, half = .0026 / L;
  const cuts: (readonly [number, number])[] = [SLOT, ...HOLES.map(t => [t - half, t + half] as const)];
  const rows = [0, .02, ...cuts.flat(), 1];

  const pipe = (dx: number, dz: number) => {
    // Vertex 0 points straight up, so each cut takes the two facets beside it.
    const at = (t: number, i: number, inner: boolean): Vector3Tuple => {
      const pared = t < .4 ? lerp(.92, 1, t / .4) : 1, r = R * pared - (inner ? WALL * (t < .2 ? .8 : 1) : 0), a = (i / SIDES) * TAU;
      return [(t - .5) * L + dx, R + Math.cos(a) * r, Math.sin(a) * r + dz];
    };
    const out: Vector3Tuple[][] = [], bore: Vector3Tuple[][] = [], bare: Vector3Tuple[][] = [];
    // The joint closes the top of the bore; the wall starts below it.
    for (let k = 1; k < rows.length; k++) {
      const t0 = rows[k - 1]!, t1 = rows[k]!, open = cuts.some(([a]) => Math.abs(a - t0) < 1e-9);
      for (let i = 0; i < SIDES; i++) {
        if (open && (i === 0 || i === SIDES - 1)) continue;
        out.push([at(t0, i, false), at(t0, i + 1, false), at(t1, i + 1, false), at(t1, i, false)].reverse());
        if (k > 1) bore.push([at(t0, i, true), at(t0, i + 1, true), at(t1, i + 1, true), at(t1, i, true)]);
      }
      if (open) for (const s of [-1, 1]) {
        // Side walls, then end walls, of the cut.
        const side = [at(t0, s, false), at(t1, s, false), at(t1, s, true), at(t0, s, true)];
        bare.push(s > 0 ? side.reverse() : side);
        const wall = (t: number, back: boolean) => {
          const q = [at(t, 0, false), at(t, s, false), at(t, s, true), at(t, 0, true)];
          bare.push((s > 0) === back ? q : q.reverse());
        };
        wall(t0, true); wall(t1, false);
      }
    }
    for (let i = 0; i < SIDES; i++) {
      const c0: Vector3Tuple = [-.5 * L + dx, R, dz], c1: Vector3Tuple = [-.48 * L + dx, R, dz];
      bare.push([c0, c0, at(0, i + 1, false), at(0, i, false)].reverse(), [c1, c1, at(.02, i + 1, true), at(.02, i, true)]);
      bare.push([at(1, i, false), at(1, i + 1, false), at(1, i + 1, true), at(1, i, true)].reverse());
    }
    // The reed stays joined at the top and springs up slightly at its free lower tip.
    const reed = (t: number, z: number, lift: number): Vector3Tuple => [(t - .5) * L + dx, R + R * .92 * (z ? .885 : 1) + lift, z * R * .4 + dz];
    const ts = [[SLOT[0] - .003, 0], [.1, .00012], [SLOT[1] - .004, .0006]] as const, thin = .00035;
    const top = ts.map(([t, l]) => [-1, 0, 1].map(z => reed(t, z, l))), low = ts.map(([t, l]) => [-1, 0, 1].map(z => reed(t, z, l - thin)));
    const tongue: Vector3Tuple[][] = [];
    for (const k of [0, 1]) {
      for (const j of [0, 1]) {
        tongue.push([top[k]![j]!, top[k]![j + 1]!, top[k + 1]![j + 1]!, top[k + 1]![j]!], [low[k]![j]!, low[k]![j + 1]!, low[k + 1]![j + 1]!, low[k + 1]![j]!].reverse());
      }
      tongue.push([top[k]![0]!, top[k + 1]![0]!, low[k + 1]![0]!, low[k]![0]!], [top[k]![2]!, top[k + 1]![2]!, low[k + 1]![2]!, low[k]![2]!].reverse());
    }
    for (const j of [0, 1]) tongue.push([top[2]![j]!, top[2]![j + 1]!, low[2]![j + 1]!, low[2]![j]!]);
    return { wall: flip(quadMesh(out)), bore: flip(quadMesh(bore)), bare: flip(quadMesh(bare)), tongue: quadMesh(tongue) };
  };

  const all = p.pipes === 'double' ? [pipe(-.004, -R), pipe(.004, R)] : [pipe(0, 0)];
  b.add('pipe', combine(all.map(q => q.wall)), 'bamboo');
  b.add('bore', combine(all.map(q => q.bore)), 'bamboo', { shade: .55 });
  b.add('cuts', combine(all.map(q => q.bare)), 'cut');
  b.add('reed', combine(all.map(q => q.tongue)), 'cut');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
