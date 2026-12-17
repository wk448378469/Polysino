/**
 * Hani mushroom house (哈尼族蘑菇房): a compact earthen dwelling with a
 * broad four-slope roof, a warm middle hearth and a raised grain loft.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, entrance faces +Z.
 */
import { BufferAttribute, BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  lathe,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hani-mushroom-house',
  version: '0.1.0',
  category: 'dwellings',
  ethnicGroups: ['hani'],
  name: { zh: '哈尼族蘑菇房', en: 'Hani mushroom house' },
  summary: {
    zh: '红河南部山地常见的土掌房，屋身近方形，底层圈养牲畜和堆放农具，中层起居，顶层储粮。厚实的土墙和四坡屋顶把房子压成一朵蘑菇，堂屋中央的火塘是日常生活的中心。',
    en: 'The earthen house of the Hani highlands in southern Yunnan. Its nearly square body keeps animals and tools below, the family lives in the middle storey and grain is stored above. Thick walls and a broad four-slope roof press the house into a mushroom-like silhouette, with the hearth at the centre of daily life.',
  },
  tags: ['dwelling', 'earthen', 'roof', 'hearth', 'grain', 'yunnan', 'honghe'],
  dimensions: [8.6, 7.2, 8.6],
  triangleBudget: 3500,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  stories: {
    type: 'choice', default: 'three', options: ['two', 'three'],
    optionLabels: { two: { zh: '两层', en: 'Two storeys' }, three: { zh: '三层', en: 'Three storeys' } },
    affects: 'geometry', label: { zh: '楼层', en: 'Storeys' },
    describe: { zh: '传统房屋常见两到三层，底层、居住层和储粮层的关系随地区变化。', en: 'Traditional houses commonly have two or three storeys, with the lower, living and grain levels varying by locality.' },
  },
  roof: {
    type: 'choice', default: 'thatch', options: ['thatch', 'earth'],
    optionLabels: { thatch: { zh: '茅草', en: 'Thatch' }, earth: { zh: '土掌顶', en: 'Earthen roof' } },
    affects: 'geometry', label: { zh: '屋顶', en: 'Roof' },
    describe: { zh: '四坡顶可以覆草，也可以在厚土层上形成平缓的土掌面。', en: 'The four slopes may be thatched or covered with a thick earthen layer.' },
  },
  hearth: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '火塘', en: 'Hearth' },
    describe: { zh: '堂屋中央的低矮火塘，表示起居层的生活中心。', en: 'A low hearth at the centre of the living level, the social focus of the house.' },
  },
  grain: {
    type: 'toggle', default: true, affects: 'geometry', label: { zh: '粮仓', en: 'Grain store' },
    describe: { zh: '屋顶下方用小粮囤提示储粮层。', en: 'Small grain bins suggest the storage level beneath the roof.' },
  },
  wallColor: {
    type: 'color', default: '#a97849', label: { zh: '土墙', en: 'Earthen wall' },
    describe: { zh: '夯土或土坯墙的暖色。', en: 'Warm earthen walls.' },
  },
  roofColor: {
    type: 'color', default: '#8d6b43', label: { zh: '屋顶', en: 'Roof' },
    describe: { zh: '茅草或土掌屋面的颜色。', en: 'Thatch or packed-earth roof.' },
  },
  woodColor: {
    type: 'color', default: '#5f3d25', label: { zh: '木构', en: 'Timber' },
    describe: { zh: '门框、檩条和晾晒架的颜色。', en: 'Door frames, rafters and drying racks.' },
  },
});

export type HaniMushroomHouseParams = ParamValues<typeof params>;

export const presets = {
  three: {},
  two: { stories: 'two', hearth: false },
  earth: { roof: 'earth', roofColor: '#9d744a' },
  harvest: { grain: true, wallColor: '#a56d3f', roofColor: '#7b5b3d' },
} satisfies Record<string, Partial<HaniMushroomHouseParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  three: { zh: '三层蘑菇房', en: 'Three storeys' },
  two: { zh: '两层土掌房', en: 'Two storeys' },
  earth: { zh: '土掌屋顶', en: 'Earthen roof' },
  harvest: { zh: '收粮时节', en: 'Harvest season' },
};

function roofMesh(base: number, top: number, y0: number, y1: number): BufferGeometry {
  const b = base / 2;
  const t = top / 2;
  const verts: number[] = [];
  const idx: number[] = [];
  const corners = [[-b, y0, -b], [b, y0, -b], [b, y0, b], [-b, y0, b]] as Vector3Tuple[];
  const crown = [[-t, y1, -t], [t, y1, -t], [t, y1, t], [-t, y1, t]] as Vector3Tuple[];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const start = verts.length / 3;
    verts.push(...corners[i]!, ...corners[j]!, ...crown[j]!, ...crown[i]!);
    idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  // A shallow top makes the roof read as a solid cap from above.
  const topStart = verts.length / 3;
  verts.push(...crown[0]!, ...crown[1]!, ...crown[2]!, ...crown[3]!);
  idx.push(topStart, topStart + 1, topStart + 2, topStart, topStart + 2, topStart + 3);
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(verts), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function createAsset(input: Partial<HaniMushroomHouseParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wall', p.wallColor).zone('roof', p.roofColor).zone('wood', p.woodColor)
    .zone('shadow', '#2b2118').zone('fire', '#cf6f2e').zone('grain', '#c28c3e');

  const width = 5.9;
  const depth = 5.5;
  const lower = 1.9;
  const middle = p.stories === 'three' ? 2.25 : 2.05;
  const upper = p.stories === 'three' ? 1.35 : 0;
  const y1 = lower;
  const y2 = y1 + middle;
  const y3 = y2 + upper;
  const roofY = y3 + 0.12;
  const wallParts: BufferGeometry[] = [];
  const sideWall = (z: number, y: number, h: number) => wallParts.push(box([width, h, 0.22], [0, y + h / 2, z]));
  const endWall = (x: number, y: number, h: number) => wallParts.push(box([0.22, h, depth], [x, y + h / 2, 0]));
  // Door opening on the entrance side, with a lintel and two solid wings.
  const doorW = 1.1;
  sideWall(-depth / 2, 0, lower);
  wallParts.push(box([(width - doorW) / 2, lower, 0.22], [-(width + doorW) / 4, lower / 2, depth / 2]));
  wallParts.push(box([(width - doorW) / 2, lower, 0.22], [(width + doorW) / 4, lower / 2, depth / 2]));
  wallParts.push(box([doorW, 0.4, 0.22], [0, lower - 0.2, depth / 2]));
  endWall(-width / 2, 0, lower); endWall(width / 2, 0, lower);
  sideWall(-depth / 2, y1, middle); sideWall(depth / 2, y1, middle);
  endWall(-width / 2, y1, middle); endWall(width / 2, y1, middle);
  if (upper) {
    sideWall(-depth / 2, y2, upper); sideWall(depth / 2, y2, upper);
    endWall(-width / 2, y2, upper); endWall(width / 2, y2, upper);
  }
  b.add('earthen_walls', combine(wallParts), 'wall', { shade: 0.96 });

  // Dark openings, wooden lintels and a simple balcony ladder make the scale legible.
  const openings: BufferGeometry[] = [
    box([0.78, 1.05, 0.03], [0, 1.2, depth / 2 + 0.13]),
    box([0.7, 0.55, 0.03], [-1.65, y1 + 1.22, depth / 2 + 0.13]),
    box([0.7, 0.55, 0.03], [1.65, y1 + 1.22, depth / 2 + 0.13]),
  ];
  b.add('openings', combine(openings), 'shadow');
  const frames: BufferGeometry[] = [
    box([1.02, 0.1, 0.12], [0, 1.75, depth / 2 + 0.16]),
    box([1.02, 0.1, 0.12], [0, 0.67, depth / 2 + 0.16]),
  ];
  for (const x of [-0.46, 0.46]) frames.push(box([0.1, 1.15, 0.12], [x, 1.2, depth / 2 + 0.16]));
  b.add('door_frames', combine(frames), 'wood');

  const beams: BufferGeometry[] = [];
  for (const y of [y1, y2, roofY]) {
    beams.push(box([width + 0.36, 0.14, 0.16], [0, y, -depth / 2 - 0.02]));
    beams.push(box([width + 0.36, 0.14, 0.16], [0, y, depth / 2 + 0.02]));
    beams.push(box([0.16, 0.14, depth + 0.36], [-width / 2 - 0.02, y, 0]));
    beams.push(box([0.16, 0.14, depth + 0.36], [width / 2 + 0.02, y, 0]));
  }
  b.add('timber_bands', combine(beams), 'wood', { shade: 0.82 });

  b.add('roof', roofMesh(width + 1.05, 1.1, roofY, roofY + 2.25), 'roof', { shade: p.roof === 'thatch' ? 1 : 0.9 });
  const eaves = [
    box([width + 1.08, 0.13, 0.18], [0, roofY, -(depth + 1.05) / 2]),
    box([width + 1.08, 0.13, 0.18], [0, roofY, (depth + 1.05) / 2]),
    box([0.18, 0.13, depth + 1.08], [-(width + 1.05) / 2, roofY, 0]),
    box([0.18, 0.13, depth + 1.08], [(width + 1.05) / 2, roofY, 0]),
  ];
  b.add('roof_eaves', combine(eaves), 'wood', { shade: 0.92 });

  if (p.hearth) {
    b.add('hearth', combine([
      lathe([[0, y1 + 0.02], [0.5, y1 + 0.02], [0.55, y1 + 0.12], [0.4, y1 + 0.18], [0, y1 + 0.18]], 10),
      lathe([[0, y1 + 0.19], [0.28, y1 + 0.19], [0.18, y1 + 0.24], [0, y1 + 0.24]], 8),
    ]), 'fire');
  }
  if (p.grain && upper) {
    const bins: BufferGeometry[] = [];
    for (const x of [-1.35, 0, 1.35]) {
      const bin = lathe([[0, y2 + 0.14], [0.38, y2 + 0.14], [0.42, y2 + 0.72], [0.34, y2 + 0.82], [0, y2 + 0.82]], 9);
      bin.translate(x, 0, 0);
      bins.push(bin);
    }
    b.add('grain_bins', combine(bins), 'grain');
  }

  // A short ladder and drying rail keep the lower level from reading as a sealed box.
  b.add('ladder', combine([
    rod([-0.7, 0.03, depth / 2 + 0.65], [-0.7, y1 + 0.2, depth / 2 + 0.65], 0.055, 5),
    rod([0.7, 0.03, depth / 2 + 0.65], [0.7, y1 + 0.2, depth / 2 + 0.65], 0.055, 5),
    ...Array.from({ length: 5 }, (_, i) => box([1.55, 0.06, 0.08], [-0, 0.22 + i * 0.32, depth / 2 + 0.65])),
  ]), 'wood');

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
