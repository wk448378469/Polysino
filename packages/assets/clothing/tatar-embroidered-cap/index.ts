import { OctahedronGeometry, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, lerp, loft, quadMesh, resolveParams, ring, rod, surfaceDisc, surfaceFrame, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tatar-embroidered-cap', version: '0.2.0', category: 'clothing', ethnicGroups: ['tatar'],
  name: { zh: '塔塔尔族绣花小帽', en: 'Tatar embroidered cap' },
  summary: {
    zh: '塔塔尔族人讲究戴帽，做客、迎客、过节各有各的样式。这种平顶圆筒的绒帽最常见，女帽帽身约 7 厘米高，男帽矮一些，只有 5 厘米。深色绒面上有的用线绣花草，有的钉一簇簇白珠，还有的在花瓣里垫棉花，让花鼓起来。',
    en: 'Tatars have a cap for visiting, one for receiving guests and others for festivals. The commonest is a flat-topped velvet drum. A woman’s stands about 7 cm high and a man’s only 5. Some have flowers and scrolls stitched on the dark pile, some are sewn with clusters of white beads, and some have petals stuffed with cotton so they stand proud.',
  },
  tags: ['新疆', '塔城', '伊犁', '奇台', '撒班节', '绒帽', '刺绣', '珠绣', 'Xinjiang', 'Tacheng', 'velvet', 'embroidery', 'hat', 'headwear'],
  dimensions: [0.188, 0.072, 0.189], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  style: {
    type: 'choice', options: ['women', 'men'], default: 'women', affects: 'geometry',
    label: { zh: '帽式', en: 'Style' },
    optionLabels: { women: { zh: '女帽', en: 'Women’s' }, men: { zh: '男帽', en: 'Men’s' } },
    describe: { zh: '女帽高约 7 厘米，男帽约 5 厘米。', en: 'About 7 cm high for women and 5 for men.' },
  },
  decoration: {
    type: 'choice', options: ['vine', 'beads', 'padded'], default: 'vine', affects: 'geometry',
    label: { zh: '装饰', en: 'Decoration' },
    optionLabels: { vine: { zh: '绣卷草', en: 'Embroidered vine' }, beads: { zh: '珠绣', en: 'Beads' }, padded: { zh: '垫花', en: 'Padded flowers' } },
    describe: { zh: '线绣、钉珠或垫棉的花朵。', en: 'Stitched thread, beads or cotton-padded flowers.' },
  },
  scarf: { type: 'toggle', default: false, affects: 'geometry', label: { zh: '披巾', en: 'Veil' }, describe: { zh: '女帽后可缀白色长巾。', en: 'A white veil may hang from the back.' } },
  velvetColor: { type: 'color', default: '#1f2030', label: { zh: '绒面', en: 'Velvet' }, describe: { zh: '黑、墨绿、紫红、蓝等。', en: 'Black, dark green, wine or blue.' } },
  threadColor: { type: 'color', default: '#dcb24a', label: { zh: '绣线', en: 'Thread' }, describe: { zh: '线绣花草的颜色。', en: 'Colour of the stitched scrolls.' } },
  flowerColor: { type: 'color', default: '#d8527c', label: { zh: '花朵', en: 'Flowers' }, describe: { zh: '花心和垫花的颜色，垫花另有一半是蓝花。', en: 'Flower centres and padded blooms. Every other padded bloom is blue.' } },
});

export type TatarEmbroideredCapParams = ParamValues<typeof params>;
export const presets = {
  women: {},
  beads: { decoration: 'beads', velvetColor: '#5c1626', threadColor: '#e8dfc8' },
  padded: { decoration: 'padded', velvetColor: '#17171c' },
  men: { style: 'men', velvetColor: '#1d3a2c', threadColor: '#d9d6c6' },
} satisfies Record<string, Partial<TatarEmbroideredCapParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  women: { zh: '黑绒女帽', en: 'Black velvet' },
  beads: { zh: '紫红珠绣', en: 'Wine with beads' },
  padded: { zh: '垫花女帽', en: 'Padded flowers' },
  men: { zh: '墨绿男帽', en: 'Men’s green' },
};

export function createAsset(input: Partial<TatarEmbroideredCapParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('velvet', p.velvetColor).zone('thread', p.threadColor).zone('flower', p.flowerColor)
    .zone('lining', '#8c2f35').zone('bead', '#f1ebdd').zone('veil', '#f3efe6').zone('blue', '#3d93d8').zone('stand', '#80603f');
  const H = p.style === 'women' ? .07 : .05, R = .092, RT = .087, SEG = 24, t = .004, vary = p.scarf ? .16 : 0;
  // One closed shell: outside wall, flat crown, lining and the turned hem.
  b.add('side', lathe([[R, .0], [R + .0008, H * .5], [RT, H - .003]], SEG), 'velvet');
  b.add('crown', lathe([[RT, H - .003], [RT - .003, H], [RT * .5, H + .0015], [0, H + .002]], SEG), 'velvet', { shade: 1.12 });
  b.add('lining', lathe([[0, H - t], [RT - t - .003, H - t], [R - t, 0]], SEG), 'lining');
  b.add('hem', lathe([[R - t, 0], [R, 0]], SEG), 'velvet', { shade: .7 });
  b.add('crown_piping', ring(RT - .002, RT + .0015, H - .0045, H - .0015, SEG), 'velvet', { shade: .75 });
  b.add('hem_piping', ring(R - .001, R + .002, .001, .004, SEG), 'velvet', { shade: .75 });
  const wall: SurfacePoint = (u, v) => { const q = v * H, r = (q < H * .5 ? lerp(R, R + .0008, q / (H * .5)) : lerp(R + .0008, RT, (q - H * .5) / (H * .5 - .003))) + .0006; return [r * Math.sin(u), H * v, r * Math.cos(u)]; };
  const crown: SurfacePoint = (x, z) => [x, H + .002 - .0015 * Math.min(1, Math.hypot(x, z) / (RT * .5)), -z];
  const lines: BufferGeometry[] = [], hearts: BufferGeometry[] = [], beads: BufferGeometry[] = [];
  const petals = { flower: [] as BufferGeometry[], blue: [] as BufferGeometry[] };
  const bead = (surface: SurfacePoint, u: number, v: number) => { const f = surfaceFrame(surface, u, v); beads.push(new OctahedronGeometry(.0027).translate(f.p.x, f.p.y, f.p.z)); };
  for (let i = 0; i < 6; i++) {
    const u = i * Math.PI / 3;
    if (p.scarf && i === 3) continue; // hidden under the veil
    if (p.decoration === 'vine') {
      // Three outlined petals between two scrolls, repeated round the side.
      for (const k of [-1, 0, 1]) {
        const a = k * 1.05, spot = (along: number, across: number): [number, number] => [
          u + (Math.sin(a) * along + Math.cos(a) * across) * H / R, .42 + Math.cos(a) * along - Math.sin(a) * across];
        lines.push(surfaceRibbon(wall, [spot(.05, 0), spot(.24, .11), spot(.4, .07), spot(.4, -.07), spot(.24, -.11), spot(.05, 0)], .0017, .0007));
      }
      for (const k of [-1, 1]) lines.push(surfaceRibbon(wall, [[u, .4], [u + k * .1, .18], [u + k * .24, .14], [u + k * .38, .34], [u + k * .46, .62], [u + k * .38, .74], [u + k * .33, .6]], .0018, .0007));
      hearts.push(surfaceDisc(wall, u, .42, .0045, .0009, 8));
    } else if (p.decoration === 'padded') {
      // Six stuffed petals round a stuffed heart. Each follows the curve of the cap.
      const zone = petals[i % 2 ? 'blue' : 'flower'];
      for (let j = 0; j < 6; j++) {
        const a = Math.PI / 6 + j * Math.PI / 3, across = Math.cos(a) * H / R;
        const at = (q: number, h: number): Vector3Tuple => { const f = surfaceFrame(wall, u + across * q, .5 + Math.sin(a) * q); return f.p.addScaledVector(f.normal, h).toArray(); };
        const side: Vector3Tuple = [-Math.sin(a) * Math.cos(u), Math.cos(a), Math.sin(a) * Math.sin(u)];
        zone.push(loft([{ at: at(.1, .001), rx: H * .06, ry: .002 }, { at: at(.29, .001), rx: H * .155, ry: .006 }, { at: at(.42, .0005), rx: H * .085, ry: .002 }], { sides: 5, side }));
      }
      const f = surfaceFrame(wall, u, .5);
      zone.push(new OctahedronGeometry(H * .12).translate(f.p.x, f.p.y, f.p.z));
    } else {
      // Clusters of three alternate with scattered single beads, on the crown as well.
      for (const v of [.24, .72]) for (const [dx, dy] of [[-.0029, 0], [.0029, 0], [0, .005]] as const) bead(wall, u + dx / R, v + dy / H);
      for (const [du, v] of [[.32, .7], [.32, .3], [.52, .5], [.72, .7], [.72, .3]] as const) bead(wall, u + du, v);
      for (const [dx, dy] of [[-.0029, 0], [.0029, 0], [0, .005]] as const) bead(crown, .058 * Math.sin(u) + dx, .058 * Math.cos(u) + dy);
      bead(crown, .03 * Math.sin(u + .52), .03 * Math.cos(u + .52));
    }
  }
  if (lines.length) b.add('embroidery', combine(lines), 'thread');
  if (hearts.length) b.add('flower_hearts', combine(hearts), 'flower');
  if (petals.flower.length) b.add('padded_flowers', combine(petals.flower), 'flower');
  if (petals.blue.length) b.add('padded_blue_flowers', combine(petals.blue), 'blue');
  if (beads.length) b.add('beads', combine(beads), 'bead');
  if (p.scarf) {
    // The veil is gathered under the crown piping and falls behind the wearer.
    const cloth: Vector3Tuple[][] = [], N = 12, rows = [[H - .002, RT + .0005], [H * .4, R + .012], [-.04, R + .02], [-vary, R + .026]] as const;
    const at = (i: number, j: number, o: number): Vector3Tuple => { const u = Math.PI + (i / N - .5) * 1.7, [y, r] = rows[j]!, q = r + o + (j ? (i % 2 ? .006 : -.003) * j / 2 : 0); return [q * Math.sin(u), y, q * Math.cos(u)]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { cloth.push([at(i, j + 1, .0012), at(i + 1, j + 1, .0012), at(i + 1, j, .0012), at(i, j, .0012)], [at(i + 1, j + 1, 0), at(i, j + 1, 0), at(i, j, 0), at(i + 1, j, 0)]); }
    b.add('veil', quadMesh(cloth), 'veil');
    b.add('hat_stand', combine([rod([0, -vary + .012, 0], [0, H - t, 0], .009, 8), lathe([[0, -vary], [.06, -vary], [.055, -vary + .012], [0, -vary + .014]], 10), lathe([[0, H - t - .01], [.05, H - t - .006], [.05, H - t], [0, H - t]], 8)]), 'stand');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
