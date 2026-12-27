/**
 * Dap (达甫 / 手鼓): a shallow wooden frame drum, skin on one side, with a row
 * of small iron rings hung inside the frame.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. Built with the drum's axis along Z,
 * the skin toward +Z, then posed.
 */
import { BufferAttribute, BufferGeometry, Vector3, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  lathe,
  loft,
  resolveParams,
  ring,
  type AssetMeta,
  type Localized,
  type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'dap',
  version: '0.2.0',
  category: 'instruments',
  ethnicGroups: ['uyghur'],
  name: { zh: '达甫（手鼓）', en: 'Dap (Uyghur frame drum)' },
  nativeName: 'داپ',
  summary: {
    zh: '维吾尔族的手鼓：扁圆的桑木鼓框，单面蒙皮，框内缀着三十多枚小铁环。双手托框、用手指击鼓，铁环随之沙沙作响。歌舞和木卡姆演奏中，由它定节奏、起领头作用。',
    en: 'The Uyghur frame drum: a shallow mulberry-wood hoop with skin on one side and more than thirty small iron rings inside. Held up in both hands and struck with the fingers, it rustles and rings at every stroke. It sets the beat for dances and for the muqam suites.',
  },
  tags: ['instrument', 'percussion', 'drum', 'dance', 'muqam'],
  dimensions: [0.442, 0.444, 0.104],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  diameter: {
    type: 'range',
    default: 44,
    min: 20,
    max: 52,
    step: 1,
    unit: 'cm',
    affects: 'geometry',
    label: { zh: '鼓面直径', en: 'Diameter' },
    describe: { zh: '小型 20–28、中型 32–40、大型 44–52 厘米。', en: 'Small 20–28, medium 32–40 and large 44–52 cm.' },
  },
  rings: {
    type: 'range',
    default: 32,
    min: 16,
    max: 36,
    step: 2,
    affects: 'geometry',
    label: { zh: '铁环数', en: 'Rings' },
    describe: { zh: '鼓框内侧的小铁环，一般三十余枚。', en: 'Small iron rings inside the frame, usually thirty-odd.' },
  },
  skin: {
    type: 'choice',
    default: 'goat',
    options: ['goat', 'python'],
    optionLabels: { goat: { zh: '羊皮', en: 'Goatskin' }, python: { zh: '蟒皮（现代）', en: 'Python (modern)' } },
    affects: 'geometry',
    label: { zh: '鼓皮', en: 'Skin' },
    describe: { zh: '传统蒙羊皮、小马皮或驴皮；20 世纪 50 年代以后也多用蟒皮，这里只做出花纹。', en: 'Goat, colt or donkey skin by tradition; python has been common since the 1950s, shown here only as a pattern.' },
  },
  pose: {
    type: 'choice',
    default: 'upright',
    options: ['upright', 'back', 'lying'],
    optionLabels: {
      upright: { zh: '鼓面朝前', en: 'Skin to the front' },
      back: { zh: '背面朝前', en: 'Back to the front' },
      lying: { zh: '鼓面朝下平放', en: 'Lying on its skin' },
    },
    affects: 'geometry',
    label: { zh: '摆放', en: 'Pose' },
    describe: { zh: '从背面可以看到框内的铁环。', en: 'The rings inside the frame show from the back.' },
  },
  ornament: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '鼓框镶嵌', en: 'Frame inlay' },
    describe: { zh: '鼓框外侧的骨片菱形纹。', en: 'Bone lozenges around the outside of the frame.' },
  },
  woodColor: {
    type: 'color',
    default: '#6f3d22',
    label: { zh: '鼓框', en: 'Frame' },
    describe: { zh: '桑木鼓框的颜色。', en: 'Color of the mulberry-wood frame.' },
  },
  skinColor: {
    type: 'color',
    default: '#dccca6',
    label: { zh: '鼓皮', en: 'Skin' },
    describe: { zh: '鼓面的颜色。', en: 'Color of the skin.' },
  },
  ringColor: {
    type: 'color',
    default: '#8d9094',
    label: { zh: '铁环', en: 'Rings' },
    describe: { zh: '小铁环的颜色。', en: 'Color of the iron rings.' },
  },
  inlayColor: {
    type: 'color',
    default: '#efe6d0',
    label: { zh: '镶嵌', en: 'Inlay' },
    describe: { zh: '骨片的颜色。', en: 'Color of the bone inlay.' },
  },
});

export type DapParams = ParamValues<typeof params>;

export const presets = {
  large: {},
  small: { diameter: 26, rings: 20, ornament: false, woodColor: '#9a6a3c' },
  python: { skin: 'python', woodColor: '#40261b', skinColor: '#b9ac88', diameter: 40 },
  rings: { pose: 'back' },
} satisfies Record<string, Partial<DapParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  large: { zh: '大手鼓', en: 'Large' },
  small: { zh: '小手鼓', en: 'Small' },
  python: { zh: '蟒皮手鼓', en: 'Python skin' },
  rings: { zh: '看铁环', en: 'Rings in view' },
};

/** Single-sided lozenge facing +Z; far cheaper than an extrusion for flat inlay. */
function lozenge(w: number, h: number): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([0, -h, 0, w, 0, 0, 0, h, 0, -w, 0, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

export function createAsset(input: Partial<DapParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('skin', p.skinColor)
    .zone('rings', p.ringColor)
    .zone('inlay', p.inlayColor);

  const R = p.diameter / 200;
  const H = R * 0.14 + 0.02; // 3.4 cm on the smallest, 5.6 cm on the largest
  const t = 0.009;
  const N = 32;
  const step = (Math.PI * 2) / N;

  // Everything is modeled axis-up (skin on top), then turned as one.
  const tilt = p.pose === 'lying' ? Math.PI : p.pose === 'back' ? -Math.PI / 2 + 0.12 : Math.PI / 2 - 0.12;
  const put = (name: string, g: BufferGeometry, zone: string, shade = 1) => {
    g.rotateX(tilt);
    b.add(name, g, zone, { shade });
  };

  put('frame', ring(R - t, R, 0, H, N), 'wood');
  // Skin: the head, and the edge glued down over the frame
  put('skin', lathe([[R + 0.0012, H * 0.8], [R + 0.0012, H - 0.001], [R - 0.004, H + 0.0015], [0, H + 0.001]], N), 'skin');
  put('skin_inside', lathe([[0, H - 0.001], [R - t, H - 0.001]], N), 'skin', 0.75);

  if (p.skin === 'python') {
    const scales: BufferGeometry[] = [];
    const s = R * 0.17;
    for (let i = -6; i <= 6; i++) {
      for (let j = -6; j <= 6; j++) {
        if ((i + j) % 2) continue;
        const [x, z] = [i * s, j * s * 0.75];
        if (Math.hypot(x, z) > R * 0.88) continue;
        const g = lozenge(s * 0.72, s * 0.48);
        g.rotateX(-Math.PI / 2);
        g.translate(x, H + 0.0022, z);
        scales.push(g);
      }
    }
    put('python_scales', combine(scales), 'skin', 0.5);
  }

  if (p.ornament) {
    const diamonds: BufferGeometry[] = [];
    const h = H * 0.26;
    for (let i = 0; i < N; i++) {
      // Flat tiles on the faces of the 32-sided frame
      const g = lozenge(R * 0.065, h);
      g.translate(0, H * 0.4, R * Math.cos(step / 2) + 0.0008);
      g.rotateY((i + 0.5) * step);
      diamonds.push(g);
    }
    put('frame_inlay', combine(diamonds), 'inlay');
  }

  // Iron rings on staples inside the frame, near the open side
  const r = Math.min(0.0095, ((R - t) * Math.PI) / p.rings * 0.62, H * 0.2);
  // Which way is down once the drum has been turned into its pose
  const down = new Vector3(0, -Math.cos(tilt), Math.sin(tilt));
  const rings: BufferGeometry[] = [];
  const staples: BufferGeometry[] = [];
  for (let i = 0; i < p.rings; i++) {
    const a = ((i + 0.5) / p.rings) * Math.PI * 2;
    const ri = (R - t) * Math.cos(step / 2);
    const y = H * 0.42;
    const staple = loft([[ri - 0.004, y, 0], [ri + 0.002, y, 0]].map((at) => ({ at: at as Vector3Tuple, rx: 0.0014, ry: 0.0014 })), { sides: 3, side: [0, 1, 0], capStart: false, capEnd: false });
    staple.rotateY(a);
    staples.push(staple);
    // Each ring hangs from its staple; where the frame is underneath, it rests along the wood instead.
    const out = new Vector3(Math.cos(a), 0, -Math.sin(a));
    const along = new Vector3(Math.sin(a), 0, Math.cos(a));
    const hang = down.clone().addScaledVector(out, -Math.max(0, down.dot(out)));
    hang.normalize().addScaledVector(out, -Math.max(0, 0.22 + hang.dot(out))).normalize();
    // Under the top of the frame a ring hangs clear and shows its face; down the sides it turns flat to the wood.
    const clear = -hang.dot(out), face = Math.min(1, (0.9 * clear) / Math.sqrt(Math.max(1e-6, 1 - clear * clear)));
    const across = Math.abs(hang.y) > 0.75 ? along.clone()
      : new Vector3(0, 1, 0).cross(hang).normalize().multiplyScalar(face).setY(Math.sqrt(1 - face * face));
    across.addScaledVector(hang, -across.dot(hang)).normalize();
    const top = out.clone().multiplyScalar(ri - 0.003).setY(y);
    const pts = [0, 1, 2, 3, 4, 5].map((k) => {
      const u = (k / 5) * Math.PI * 2;
      return top.clone().addScaledVector(hang, r - r * Math.cos(u)).addScaledVector(across, r * Math.sin(u)).toArray();
    });
    const g = loft(pts.map((at) => ({ at, rx: 0.0014, ry: 0.0014 })), { sides: 3, side: hang.clone().cross(across).toArray(), capStart: false, capEnd: false });
    rings.push(g);
  }
  put('rings', combine(rings), 'rings');
  put('staples', combine(staples), 'rings', 0.75);

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
