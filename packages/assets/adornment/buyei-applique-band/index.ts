/**
 * Appliqué apron band of the Buyei (布依族贴花围裙飘带): a strip of dark cloth
 * with a row of round flowers, each cut as eight fingered leaves and edged
 * with couched cord. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. Laid flat, the flowers face up;
 * hung from the rail, they face +Z.
 */
import { ShapeUtils, Vector2, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, extrudeSide, hash2, quadMesh, rack, resolveParams, rod, triMesh,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'buyei-applique-band', version: '0.1.0', category: 'adornment', ethnicGroups: ['buyei'],
  name: { zh: '布依族贴花围裙飘带', en: 'Buyei appliqué apron band' },
  summary: {
    zh: '贵阳青岩一带布依族围裙上的饰带。青黑土布上排着三朵团花，每朵由八片带指尖的叶子拼成，两片一组，粉、黄、蓝换着颜色。叶子贴在布上，边缘镶着一道浅色细线。',
    en: 'A band from the aprons of the Buyei around Qingyan, near Guiyang. Three round flowers sit in a row on blue-black cloth. Each is made of eight fingered leaves set in pairs of pink, yellow and blue. The leaves are laid on the ground cloth and edged with a fine pale cord.',
  },
  tags: ['贵州', '贵阳', '青岩', '贴花', '刺绣', '围裙', 'Guizhou', 'Guiyang', 'applique', 'embroidery', 'textile'],
  dimensions: [0.5, 0.004, 0.135], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  display: {
    type: 'choice', default: 'laid', options: ['laid', 'hung'], affects: 'geometry',
    label: { zh: '陈列', en: 'Display' },
    optionLabels: { laid: { zh: '平铺', en: 'Laid flat' }, hung: { zh: '垂挂', en: 'Hung' } },
    describe: { zh: '平铺，或竖着挂在陈列架上。', en: 'Laid flat, or hung lengthwise from a display stand.' },
  },
  flowers: {
    type: 'range', default: 3, min: 2, max: 4, step: 1, affects: 'geometry',
    label: { zh: '团花', en: 'Flowers' },
    describe: { zh: '团花的朵数，每朵占 16 厘米。馆藏的一条是三朵。', en: 'Number of flowers, each taking up 16 cm. The museum piece has three.' },
  },
  groundColor: { type: 'color', default: '#1f2a33', label: { zh: '底布', en: 'Ground cloth' }, describe: { zh: '染成青黑色的土布。', en: 'Homespun dyed blue-black.' } },
  colorA: { type: 'color', default: '#c79a86', label: { zh: '花色一', en: 'First color' }, describe: { zh: '左边团花的左右两组叶子。', en: 'The side leaves of the first flower.' } },
  colorB: { type: 'color', default: '#6f8f9c', label: { zh: '花色二', en: 'Second color' }, describe: { zh: '与花色一、花色三相间的叶子。', en: 'Leaves that alternate with the other two colors.' } },
  colorC: { type: 'color', default: '#c2ab72', label: { zh: '花色三', en: 'Third color' }, describe: { zh: '右边团花的左右两组叶子。', en: 'The side leaves of the last flower.' } },
  cordColor: { type: 'color', default: '#dcc9a0', label: { zh: '钉线', en: 'Edging cord' }, describe: { zh: '沿叶子边缘钉的细线。', en: 'The cord couched along the edge of each leaf.' } },
});

export type BuyeiAppliqueBandParams = ParamValues<typeof params>;
export const presets = {
  old: {},
  hung: { display: 'hung' },
  fresh: { groundColor: '#1b2f5c', colorA: '#d9718b', colorB: '#5fa8c4', colorC: '#e4c04a', cordColor: '#f6efdc' },
} satisfies Record<string, Partial<BuyeiAppliqueBandParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  old: { zh: '旧飘带', en: 'Old band' }, hung: { zh: '垂挂', en: 'Hung' }, fresh: { zh: '新布', en: 'Fresh colors' },
};

const WIDTH = 0.135, CELL = 0.16, RADIUS = 0.055, THICK = 0.0014;

/** One leaf, pointing along +u from the heart of the flower, as fractions of its radius. The fingers lean toward +v. */
const LEAF: Point2[] = [
  [0.03, -0.004], [0.3, -0.035], [0.52, -0.075], [0.7, -0.135], [0.86, -0.2], [0.8, -0.095], [0.97, -0.1], [0.85, -0.01],
  [1, 0.03], [0.84, 0.075], [0.95, 0.15], [0.77, 0.135], [0.84, 0.25], [0.66, 0.19], [0.5, 0.12], [0.3, 0.06], [0.03, 0.004],
].map(([u, v]): Point2 => [u!, v! * 1.22]);
/** The same outline pushed out by the width of the cord. */
const CORDED: Point2[] = LEAF.map(([u, v], i) => {
  const [a, c] = [LEAF[(i + LEAF.length - 1) % LEAF.length]!, LEAF[(i + 1) % LEAF.length]!];
  const unit = (x: number, y: number): Point2 => { const l = Math.hypot(x, y); return [y / l, -x / l]; };
  const [n, m] = [unit(u - a[0], v - a[1]), unit(c[0] - u, c[1] - v)];
  const l = Math.hypot(n[0] + m[0], n[1] + m[1]), w = 0.022 * Math.min(1.5, 2 / l);
  return [u + ((n[0] + m[0]) / l) * w, v + ((n[1] + m[1]) / l) * w];
});
const faces = (pts: Point2[]) => ShapeUtils.triangulateShape(pts.map(([x, y]) => new Vector2(x, y)), []);
const LEAF_FACES = faces(LEAF), CORD_FACES = faces(CORDED);

export function createAsset(input: Partial<BuyeiAppliqueBandParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('ground', p.groundColor).zone('first', p.colorA).zone('second', p.colorB).zone('third', p.colorC).zone('cord', p.cordColor).zone('wood', '#805a38');
  const hung = p.display === 'hung', L = p.flowers * CELL, BAR = L + 0.1, r = 0.0125;

  // s runs along the band from its left (or lower) end, w across it, d out of its face.
  const at = (s: number, w: number, d: number): Vector3Tuple => hung
    ? [w, BAR - L + s, r + d + 0.006 * Math.sin((s / L) * Math.PI * 2) * (1 - s / L)]
    : [s - L / 2, 0.001 + d + 0.0008 * (1 + Math.sin(s * 40)), -w];

  const n = p.flowers * 6, H = WIDTH / 2;
  const cloth: Vector3Tuple[][] = [];
  for (let i = 0; i < n; i++) {
    const [s0, s1] = [(i / n) * L, ((i + 1) / n) * L];
    const q = (s: number, w: number, d: number) => at(s, w, d);
    cloth.push(
      [q(s0, -H, THICK), q(s0, H, THICK), q(s1, H, THICK), q(s1, -H, THICK)],
      [q(s0, H, 0), q(s0, -H, 0), q(s1, -H, 0), q(s1, H, 0)],
      [q(s0, H, THICK), q(s0, H, 0), q(s1, H, 0), q(s1, H, THICK)],
      [q(s0, -H, 0), q(s0, -H, THICK), q(s1, -H, THICK), q(s1, -H, 0)],
    );
  }
  cloth.push([at(0, -H, 0), at(0, H, 0), at(0, H, THICK), at(0, -H, THICK)], [at(L, H, 0), at(L, -H, 0), at(L, -H, THICK), at(L, H, THICK)]);
  // In the (s, w) plane the face is seen the same way round in both displays; only the hung one turns by a quarter.
  const wind = <T,>(q: T[]) => (hung ? q : q.slice().reverse());
  b.add('cloth', quadMesh(cloth.map(wind)), 'ground');

  const petals: Record<'first' | 'second' | 'third', Vector3Tuple[][]> = { first: [], second: [], third: [] };
  const cords: Vector3Tuple[][] = [];
  for (let f = 0; f < p.flowers; f++) {
    const c = (f + 0.5) * CELL;
    // Leaves stand in mirrored pairs on the four axes; each flower turns the colors on by one.
    const pairs = [(['first', 'second'] as const), (['second', 'first'] as const), (['third', 'second'] as const)][f % 3]!;
    for (let k = 0; k < 8; k++) {
      const axis = Math.floor(k / 2), e = k % 2 ? 1 : -1, a = (axis * Math.PI) / 2 + e * (Math.PI / 8);
      const lay = (pts: Point2[], list: number[][], d: number, out: Vector3Tuple[][]) => {
        const v3 = pts.map(([u, v]) => {
          const [x, y] = [u * Math.cos(a) - v * e * Math.sin(a), u * Math.sin(a) + v * e * Math.cos(a)];
          return at(c + x * RADIUS, y * RADIUS, THICK + d);
        });
        for (const t of list) {
          const [i, j, m] = e > 0 ? t : [t[0], t[2], t[1]];
          out.push(wind([v3[i!]!, v3[m!]!, v3[j!]!]));
        }
      };
      lay(CORDED, CORD_FACES, 0.0005, cords);
      lay(LEAF, LEAF_FACES, 0.001, petals[pairs[axis % 2]!]);
    }
  }
  b.add('cord_edges', triMesh(cords), 'cord');
  for (const z of ['first', 'second', 'third'] as const) if (petals[z].length) b.add(`leaves_${z}`, triMesh(petals[z]), z);

  // Raw edges: a few warp threads hang from the open ends.
  const threads: BufferGeometry[] = [];
  for (const end of hung ? [0] : [0, 1]) for (let i = 0; i < 12; i++) {
    const w = -H + 0.006 + (i * (WIDTH - 0.012)) / 11, out = 0.004 + hash2(i, end, 39) * 0.008;
    const s = end ? L - 0.001 : 0.001, t = end ? L + out : -out;
    threads.push(rod(at(s, w, THICK / 2), at(t, w + (hash2(i, end + 5, 39) - 0.5) * 0.006, THICK / 2), 0.0005, 3));
  }
  b.add('loose_threads', combine(threads), 'ground', { shade: 1.5 });

  if (hung) {
    const ring = (q: number): Point2[] => Array.from({ length: 9 }, (_, i) => [Math.cos((i / 8) * Math.PI) * q, BAR + Math.sin((i / 8) * Math.PI) * q]);
    b.add('cloth_over_rail', extrudeSide([...ring(r + THICK), [-r - THICK, BAR - 0.05], [-r, BAR - 0.05], ...ring(r).reverse()], WIDTH), 'ground');
    b.add('stand', rack(WIDTH + 0.12, BAR, 0.18), 'wood');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
