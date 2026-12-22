import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, hash2, quadMesh, resolveParams, rod, stoneCourses,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'buyei-slab-house', version: '0.1.0', category: 'dwellings', ethnicGroups: ['buyei'],
  name: { zh: '布依族石板房', en: 'Buyei stone-slab house' },
  summary: {
    zh: '贵州镇宁一带的山石能一层层揭开，厚的砌墙，薄的当瓦。布依族人用它盖房，从屋基到屋顶都是石头，里面却立着一副木架，真正承重的是木柱。两侧房间底下关牛养猪，中间堂屋踩着实地，要登石阶才进得了门。',
    en: 'The rock around Zhenning in Guizhou splits into sheets, thick ones for walls and thin ones for roofs. A Buyei house looks like solid stone from footing to ridge, yet a timber frame inside carries the load. Cattle and pigs live under the side rooms. The central hall stands on firm ground, up a flight of stone steps.',
  },
  tags: ['贵州', '镇宁', '安顺', '石头寨', '高荡', '喀斯特', '片石', '石板瓦', 'Guizhou', 'Zhenning', 'Anshun', 'stone', 'slate roof', 'karst', 'house'],
  dimensions: [10.3, 6.35, 9.384], triangleBudget: 5000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  bays: {
    type: 'choice', options: ['three', 'five'], default: 'three', affects: 'geometry',
    label: { zh: '开间', en: 'Bays' },
    optionLabels: { three: { zh: '三间', en: 'Three' }, five: { zh: '五间', en: 'Five' } },
    describe: { zh: '三间或五间一幢。', en: 'Three or five bays.' },
  },
  roof: {
    type: 'choice', options: ['diamond', 'scale'], default: 'diamond', affects: 'geometry',
    label: { zh: '铺顶', en: 'Roof pattern' },
    optionLabels: { diamond: { zh: '菱形', en: 'Diamond' }, scale: { zh: '鳞纹', en: 'Fish scale' } },
    describe: { zh: '石板铺成菱形，或随料铺成鳞纹。', en: 'Slabs laid as diamonds or in fish-scale courses.' },
  },
  pen: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '畜圈门', en: 'Pen doors' }, describe: { zh: '两侧房间下面关牲口的矮门。', en: 'Low doors to the animal pens beneath the side rooms.' } },
  wallColor: { type: 'color', default: '#b3a88f', label: { zh: '墙石', en: 'Wall stone' }, describe: { zh: '浅灰到土黄的石块。', en: 'Pale grey to buff blocks.' } },
  slabColor: { type: 'color', default: '#8b8c86', label: { zh: '石板瓦', en: 'Roof slabs' }, describe: { zh: '薄石板屋顶。', en: 'Thin stone roof slabs.' } },
  woodColor: { type: 'color', default: '#6d4a30', label: { zh: '木件', en: 'Timber' }, describe: { zh: '门窗、檩条和椽子。', en: 'Doors, windows, purlins and rafters.' } },
});

export type BuyeiSlabHouseParams = ParamValues<typeof params>;
export const presets = {
  three: {},
  scale: { roof: 'scale', wallColor: '#9a9689', slabColor: '#74797a' },
  five: { bays: 'five', wallColor: '#beb08e' },
} satisfies Record<string, Partial<BuyeiSlabHouseParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  three: { zh: '三间菱纹', en: 'Three bays, diamonds' },
  scale: { zh: '鳞纹顶', en: 'Fish-scale roof' },
  five: { zh: '五间大屋', en: 'Five bays' },
};

/** Shift, turn and add three lots of stones to matching piles. */
type Piles = [BufferGeometry[], BufferGeometry[], BufferGeometry[]];
function lay(piles: Piles, stones: readonly BufferGeometry[], turn: number, at: Vector3Tuple) {
  stones.forEach((g, i) => { if (g.getAttribute('position').count) piles[i]!.push(g.rotateY(turn).translate(...at)); });
}

export function createAsset(input: Partial<BuyeiSlabHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('wall', p.wallColor).zone('slab', p.slabColor).zone('wood', p.woodColor).zone('shadow', '#1f1a16');
  const five = p.bays === 'five', L = five ? 14.4 : 9.6, D = 6.8, eave = 4.1, ridge = 6.05, sill = 1.25, hx = L / 2, hz = D / 2, slope = (ridge - eave) / hz;
  const piles: Piles = [[], [], []];
  const st = five ? .92 : .72;
  lay(piles, stoneCourses({ edges: () => [-hx, hx], y0: 0, y1: eave, rows: 11, stone: st, seed: 1 }), 0, [0, 0, hz]);
  lay(piles, stoneCourses({ edges: () => [-hx, hx], y0: 0, y1: eave, rows: 8, stone: st * 1.25, seed: 2 }), Math.PI, [0, 0, -hz]);
  for (const k of [-1, 1]) {
    lay(piles, stoneCourses({ edges: () => [-hz, hz], y0: 0, y1: eave, rows: 11, stone: st, seed: 4 + k }), k * Math.PI / 2, [k * hx, 0, 0]);
    lay(piles, stoneCourses({ edges: y => { const w = Math.max(0, (ridge - y) / slope); return [-w, w]; }, y0: eave, y1: ridge, rows: 5, stone: st, seed: 8 + k }), k * Math.PI / 2, [k * hx, 0, 0]);
  }
  piles.forEach((g, i) => b.add('wall_stones_' + ['light', 'middle', 'dark'][i]!, combine(g), 'wall', { shade: [1.08, .94, .8][i]! }));
  // Roof deck, then loose slabs lapped down each slope.
  const over = .5, gx = hx + .35, R = Math.hypot(1, slope), run = (hz + over) * R;
  const up = (x: number, s: number, k: number, o: number): Vector3Tuple => { const z = s / R; return [x * k, ridge + .16 - z * slope + o / R, (z + o * slope / R) * k]; };
  b.add('roof_deck', combine([-1, 1].map(k => quadMesh([
    [up(-gx, 0, k, 0), up(-gx, run, k, 0), up(gx, run, k, 0), up(gx, 0, k, 0)], [up(gx, 0, k, -.12), up(gx, run, k, -.12), up(-gx, run, k, -.12), up(-gx, 0, k, -.12)],
    [up(-gx, run, k, -.12), up(gx, run, k, -.12), up(gx, run, k, 0), up(-gx, run, k, 0)],
    [up(gx, 0, k, -.12), up(gx, 0, k, 0), up(gx, run, k, 0), up(gx, run, k, -.12)], [up(-gx, 0, k, 0), up(-gx, 0, k, -.12), up(-gx, run, k, -.12), up(-gx, run, k, 0)],
  ]))), 'slab', { shade: .55 });
  const lots: Vector3Tuple[][][] = [[], [], []];
  const slab = (k: number, seed: number, pts: [number, number, number][], low: number[]) => {
    const lot = lots[Math.floor(hash2(seed, k + 2, 9) * 2.999)]!, q = pts.map(([x, s, o]) => up(Math.max(-gx, Math.min(gx, x)), s, k, o));
    lot.push(q);
    for (const i of low) { const [x, s] = pts[i]!, [x1, s1] = pts[(i + 1) % pts.length]!, c = (v: number) => Math.max(-gx, Math.min(gx, v)); if (Math.abs(c(x) - c(x1)) > .02) lot.push([up(c(x), s, k, 0), up(c(x1), s1, k, 0), q[(i + 1) % pts.length]!, q[i]!]); }
  };
  for (const k of [-1, 1]) {
    if (p.roof === 'diamond') {
      const n = Math.round(2 * gx / (five ? 1.25 : .98)), w = 2 * gx / n, rows = five ? 7 : 8, h = run / rows;
      for (let r = 0; r <= rows; r++) for (let i = 0; i <= n; i++) {
        const x = -gx + (i + (r % 2 ? .5 : 0)) * w, s = r * h; if (x - w / 2 >= gx - .01) continue;
        const o = .02 * hash2(i, r, 3);
        // Upper corners tuck under the row above; the free corner sits proud.
        slab(k, i * 31 + r, [[x - w / 2, Math.min(run, s), .045 + o], [x, Math.min(run + .06, s + h), .085 + o], [x + w / 2, Math.min(run, s), .045 + o], [x, Math.max(0, s - h), .015]], [0, 1]);
      }
    } else {
      const rows = 9, h = run / rows;
      for (let r = 0; r < rows; r++) { const n = Math.round(2 * gx / (five ? 1.05 : .82)), cut = (i: number) => i <= 0 ? -gx : i >= n ? gx : -gx + 2 * gx * (i + (r % 2 ? .3 : -.1) + (hash2(i, r, 6) - .5) * .4) / n;
        for (let i = 0; i < n; i++) { const o = .02 * hash2(i, r, 3), e = .07 * (hash2(i, r, 8) - .3); slab(k, i * 31 + r, [[cut(i), (r + 1) * h + e, .075 + o], [cut(i + 1), (r + 1) * h + e, .075 + o], [cut(i + 1), r * h, .02], [cut(i), r * h, .02]], [0]); } }
    }
  }
  lots.forEach((q, i) => b.add('roof_slabs_' + ['light', 'middle', 'dark'][i]!, quadMesh(q), 'slab', { shade: [1.12, .97, .84][i]! }));
  const caps = Math.round(2 * gx / 1.05);
  b.add('ridge_slabs', combine(Array.from({ length: caps }, (_, i) => [-1, 1].map(k => box([2 * gx / caps - .03, .07, .42], [0, 0, 0]).rotateX(k * Math.atan(slope)).translate(-gx + (i + .5) * 2 * gx / caps, ridge + .15 + (i % 2) * .015, k * .17))).flat()), 'slab', { shade: 1.05 });
  b.add('purlin_ends', combine([-1, 1].flatMap(k => [0, 1, 2, 3].map(i => { const z = hz * i / 3.2; return [z, -z].slice(0, i ? 2 : 1).map(q => rod([k * hx, ridge - .06 - Math.abs(q) * slope, q], [k * (gx - .02), ridge - .06 - Math.abs(q) * slope, q], .085, 6)); }).flat())), 'wood');
  // Openings. One long stone spans the head of each.
  const f = hz + .001, dark: BufferGeometry[] = [], wood: BufferGeometry[] = [], heads: BufferGeometry[] = [], leaves: BufferGeometry[] = [];
  dark.push(box([1.25, 2.05, .04], [0, sill + 1.025, f + .01]));
  wood.push(...[-1, 1].map(k => box([.12, 2.05, .14], [k * .63, sill + 1.025, f + .03])), box([1.5, .12, .16], [0, sill + 2.08, f + .04]), box([1.5, .12, .2], [0, sill + .06, f + .05]));
  leaves.push(...[-1, 1].map(k => box([.53, 1.9, .05], [k * .285, sill + 1.07, f + .04])));
  heads.push(box([1.95, .24, .18], [0, sill + 2.27, f + .02]));
  const wins = five ? [-5.6, -2.9, 2.9, 5.6] : [-3.1, 3.1];
  for (const x of wins) {
    dark.push(box([.8, .8, .04], [x, 2.75, f + .01]));
    wood.push(box([.92, .07, .1], [x, 3.17, f + .03]), box([.92, .07, .1], [x, 2.33, f + .03]), ...[-.43, -.21, 0, .21, .43].map(d => box([d % .43 ? .04 : .07, .8, .07], [x + d, 2.75, f + .03])));
    heads.push(box([1.25, .2, .15], [x, 3.31, f + .02]));
    if (p.pen) {
      dark.push(box([1.05, 1.15, .04], [x, .575, f + .01])); heads.push(box([1.5, .2, .16], [x, 1.25, f + .02]));
      wood.push(...[-.4, 0, .4].map(d => box([.07, 1.15, .05], [x + d, .575, f + .05])), ...[.3, .85].map(y => box([1.05, .07, .05], [x, y, f + .09])));
    }
  }
  for (const k of [-1, 1]) { dark.push(box([.04, .5, .5], [k * (hx + .01), 4.35, 0])); heads.push(box([.14, .16, .85], [k * (hx + .02), 4.68, 0])); }
  b.add('openings', combine(dark), 'shadow'); b.add('timber', combine(wood), 'wood'); b.add('door_leaves', combine(leaves), 'wood', { shade: 1.3 }); b.add('lintels', combine(heads), 'wall', { shade: 1.2 });
  const steps = 6;
  b.add('steps', combine(Array.from({ length: steps }, (_, i) => { const h = sill * (steps - i) / steps; return box([2.1 + (i % 2) * .08, h, .33], [0, h / 2, hz + .165 + i * .33]); })), 'wall', { shade: 1.02 });
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
