import { OctahedronGeometry, Vector3, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, lerp, loft, quadMesh, resolveParams, ring, rod, surfaceDisc, surfaceFrame, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'tatar-embroidered-cap', version: '0.1.0', category: 'clothing', ethnicGroups: ['tatar'],
  name: { zh: '塔塔尔族绣花小帽', en: 'Tatar embroidered cap' },
  summary: {
    zh: '塔塔尔族人讲究戴帽，做客、迎客、过节各有各的样式。这种平顶圆筒的绒帽最常见，女帽帽身约 7 厘米高，男帽矮一些，只有 5 厘米。深色绒面上绣着花草，有的钉珠子，有的把花瓣垫得鼓起来。',
    en: 'Tatars have a cap for visiting, one for receiving guests and others for festivals. The commonest is a flat-topped velvet drum. A woman’s stands about 7 cm high and a man’s only 5. Flowers and vines are embroidered on the dark pile. Some are beaded and some have petals padded to stand proud.',
  },
  tags: ['新疆', '塔城', '伊犁', '奇台', '撒班节', '绒帽', '刺绣', '珠绣', 'Xinjiang', 'Tacheng', 'velvet', 'embroidery', 'hat', 'headwear'],
  dimensions: [0.188, 0.073, 0.188], triangleBudget: 2000, license: 'CC-BY-4.0',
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
    describe: { zh: '金线绣、珠绣或垫高的花朵。', en: 'Gold thread, beads or padded flowers.' },
  },
  scarf: { type: 'toggle', default: false, affects: 'geometry', label: { zh: '披巾', en: 'Veil' }, describe: { zh: '女帽后可缀白色长巾。', en: 'A white veil may hang from the back.' } },
  velvetColor: { type: 'color', default: '#1f2030', label: { zh: '绒面', en: 'Velvet' }, describe: { zh: '黑、墨绿、紫红、蓝等。', en: 'Black, dark green, wine or blue.' } },
  threadColor: { type: 'color', default: '#dcb24a', label: { zh: '绣线', en: 'Thread' }, describe: { zh: '金银线或彩线。', en: 'Gold, silver or coloured thread.' } },
  flowerColor: { type: 'color', default: '#d8527c', label: { zh: '花朵', en: 'Flowers' }, describe: { zh: '花瓣的颜色。', en: 'Colour of the petals.' } },
});

export type TatarEmbroideredCapParams = ParamValues<typeof params>;
export const presets = {
  women: {},
  beads: { decoration: 'beads', velvetColor: '#5c1626', threadColor: '#e8dfc8' },
  padded: { decoration: 'padded', scarf: true, flowerColor: '#4f86d6' },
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
    .zone('lining', '#8c2f35').zone('bead', '#f1ebdd').zone('veil', '#f3efe6').zone('leaf', '#5d9a5a').zone('stand', '#80603f');
  const H = p.style === 'women' ? .07 : .05, R = .092, RT = .087, SEG = 24, t = .004, vary = p.scarf ? .16 : 0;
  // One closed shell: outside wall, flat crown, lining and the turned hem.
  b.add('side', lathe([[R, .0], [R + .0008, H * .5], [RT, H - .003]], SEG), 'velvet');
  b.add('crown', lathe([[RT, H - .003], [RT - .003, H], [RT * .5, H + .0015], [0, H + .002]], SEG), 'velvet', { shade: 1.12 });
  b.add('lining', lathe([[0, H - t], [RT - t - .003, H - t], [R - t, 0]], SEG), 'lining');
  b.add('hem', lathe([[R - t, 0], [R, 0]], SEG), 'velvet', { shade: .7 });
  b.add('crown_piping', ring(RT - .002, RT + .0015, H - .0045, H - .0015, SEG), 'thread');
  b.add('hem_piping', ring(R - .001, R + .002, .001, .004, SEG), 'thread');
  const wall: SurfacePoint = (u, v) => { const q = v * H, r = (q < H * .5 ? lerp(R, R + .0008, q / (H * .5)) : lerp(R + .0008, RT, (q - H * .5) / (H * .5 - .003))) + .0006; return [r * Math.sin(u), H * v, r * Math.cos(u)]; };
  const lines: BufferGeometry[] = [], petals: BufferGeometry[] = [], leaves: BufferGeometry[] = [], beads: BufferGeometry[] = [];
  const bead = (u: number, v: number, r = .0022) => { const f = surfaceFrame(wall, u, v); beads.push(new OctahedronGeometry(r).translate(f.p.x, f.p.y, f.p.z)); };
  const w = .55;
  for (let i = 0; i < 6; i++) {
    const u = i * Math.PI / 3;
    if (p.scarf && i === 3) continue; // hidden under the veil
    if (p.decoration === 'vine') {
      // A palmette between two scrolls, repeated round the side.
      for (const k of [-1, 1]) {
        lines.push(surfaceRibbon(wall, [[u, .16], [u + k * .1, .2], [u + k * .2, .38], [u + k * .3, .58], [u + k * .4, .6], [u + k * .44, .44], [u + k * .38, .34], [u + k * .33, .42]], .0018, .0006));
        leaves.push(surfaceDisc(wall, u + k * .17, .2, .0055, .0008, 6, .45));
      }
      for (const k of [-1, 0, 1]) lines.push(surfaceRibbon(wall, [[u, .3], [u + k * .1, .52], [u + k * .05, .8]], .0022, .0009));
      petals.push(surfaceDisc(wall, u, .42, .0085, .0007, 10, .55));
    } else if (p.decoration === 'padded') {
      const f = surfaceFrame(wall, u, .48), up = new Vector3(0, 1, 0), x = new Vector3().crossVectors(up, f.normal).normalize(), y = new Vector3().crossVectors(f.normal, x);
      for (let j = 0; j < 5; j++) {
        const a = Math.PI / 2 + j * Math.PI * .4, d = x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a)), s = H * .16, at = (q: number, h: number): Vector3Tuple => f.p.clone().addScaledVector(d, s * q).addScaledVector(f.normal, h).toArray();
        petals.push(loft([{ at: at(.35, .001), rx: s * .18, ry: .002 }, { at: at(1.15, .0015), rx: s * .5, ry: .0042 }, { at: at(2.05, .0005), rx: s * .22, ry: .002 }], { sides: 5, side: x.clone().multiplyScalar(-Math.sin(a)).addScaledVector(y, Math.cos(a)).toArray() }));
      }
      bead(u, .48, .0045);
      leaves.push(surfaceDisc(wall, u + Math.PI / 6, .3, .0065, .0008, 6, .45));
    } else {
      for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) bead(u + w * (k + (j % 2) / 2), .16 + j * .22);
      petals.push(surfaceDisc(wall, u + w / 2, .49, .007, .0008, 10, .5));
      lines.push(surfaceRibbon(wall, [[u + w * .22, .49], [u + w / 2, .86], [u + w * .78, .49], [u + w / 2, .13], [u + w * .22, .49]], .0014, .0006));
    }
  }
  if (lines.length) b.add('embroidery', combine(lines), 'thread');
  if (petals.length) b.add('flowers', combine(petals), 'flower');
  if (leaves.length) b.add('leaves', combine(leaves), 'leaf');
  const crown: SurfacePoint = (x, z) => [x, H + .002 - .0015 * Math.min(1, Math.hypot(x, z) / (RT * .5)), -z];
  b.add('crown_flower', combine([surfaceDisc(crown, 0, 0, .03, .0009, 16, .55), surfaceDisc(crown, 0, 0, .0125, .0014, 12, .6)]), p.decoration === 'padded' ? 'flower' : 'thread');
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
