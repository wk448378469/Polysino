/**
 * Hui hanging jar (吊罐): a water vessel hung overhead for the full ablution,
 * either a copper cylinder with an outlet pipe near its foot or an earthen
 * jar with a plugged hole in the middle of its base.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center; the outlet pipe faces +Z.
 */
import { CylinderGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, lathe, loft, resolveParams, rod,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hui-hanging-jar', version: '0.1.0', category: 'household', ethnicGroups: ['hui'],
  name: { zh: '回族吊罐', en: 'Hui hanging jar' },
  summary: {
    zh: '吊罐是回族家庭洗大净时用的水罐，挂在沐浴的地方，水从下面的小孔流下来冲洗全身，用过的水不再回到罐里。小净用汤瓶，大净用吊罐，两样常放在一处。早年多是陶的，也有铜的、铁的，如今多用塑料。',
    en: 'Hui families hang this jar overhead for the full ablution. Water runs from a small outlet below and rinses the whole body, and used water never returns to the jar. The ewer serves the lesser washing and the hanging jar the full one, so the two are often kept together. Older jars were mostly earthenware, with some of copper or iron. Plastic is common today.',
  },
  tags: ['宁夏', '清真', '大净', '沐浴', '铜器', '陶器', 'Ningxia', 'halal', 'copper', 'earthenware'],
  dimensions: [0.283, 0.6, 0.275], triangleBudget: 2000, license: 'CC-BY-4.0',
  etiquette: {
    zh: '吊罐用于净身，与信仰生活相连。请不要拿来盛酒，也不要与污秽的场景放在一起。',
    en: 'The jar serves ritual washing. Please do not show it holding alcohol or place it in scenes of filth.',
  },
};

export const params = defineParams({
  form: {
    type: 'choice', options: ['cylinder', 'jar'], default: 'cylinder', affects: 'geometry',
    label: { zh: '器形', en: 'Form' },
    optionLabels: { cylinder: { zh: '铜筒', en: 'Copper cylinder' }, jar: { zh: '陶罐', en: 'Earthen jar' } },
    describe: {
      zh: '铜筒照宁夏回族风情展的展品做，出水管在靠近底边的一侧。陶罐依据文字描述，水孔在罐底正中。',
      en: 'The cylinder follows a piece shown in an exhibition on Hui life in Ningxia, with an outlet pipe low on one side. The earthen jar follows a written description, with its hole in the middle of the base.',
    },
  },
  height: {
    type: 'range', default: .28, min: .22, max: .36, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '罐高', en: 'Jar height' },
    describe: { zh: '不含吊绳。默认大小约装八升水，相当于一小桶。', en: 'Without the rope. The default holds about eight liters, a small bucketful.' },
  },
  rope: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '吊绳和铁钩', en: 'Rope and hook' },
    describe: { zh: '绳子穿过两边的耳，挂在铁钩上。', en: 'A rope through both ears hangs from an iron hook.' },
  },
  stopper: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '木塞', en: 'Stopper' },
    describe: { zh: '装水时塞住，沐浴时拔掉。', en: 'Plugs the outlet while the jar is filled and is pulled out for washing.' },
  },
  bodyColor: { type: 'color', default: '#8a6650', label: { zh: '罐身', en: 'Body' }, describe: { zh: '旧铜色，或陶土色。', en: 'Aged copper or fired clay.' } },
  ropeColor: { type: 'color', default: '#b59a6a', label: { zh: '绳和木塞', en: 'Rope and stopper' }, describe: { zh: '麻绳和木头。', en: 'Hemp and wood.' } },
});

export type HangingJarParams = ParamValues<typeof params>;
export const presets = {
  copper: {}, clay: { form: 'jar', bodyColor: '#a5694a' }, open: { stopper: false }, standing: { rope: false },
} satisfies Record<string, Partial<HangingJarParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  copper: { zh: '铜筒', en: 'Copper cylinder' }, clay: { zh: '陶罐', en: 'Earthen jar' }, open: { zh: '拔掉塞子', en: 'Unplugged' }, standing: { zh: '不带吊绳', en: 'Without rope' },
};

const S = 24;
const HOLE = 9;
// Profiles are for a height of 280 and run up the outside, over the rim and down inside.
const cylinder: Point2[] = [[0, 0], [110, 0], [113, 4], [112, 40], [107, 120], [101, 200], [96, 262], [99, 264], [99, 270], [97, 272], [99, 274], [98, 280], [93, 280], [92, 262], [103, 120], [108, 8], [0, 8]];
const jar: Point2[] = [[HOLE, 14], [58, 14], [62, 0], [72, 0], [76, 12], [101, 60], [119, 112], [125, 152], [119, 192], [101, 228], [88, 246], [87, 258], [98, 270], [97, 279], [90, 280], [79, 262], [80, 246], [94, 224], [111, 190], [117, 152], [111, 114], [94, 64], [68, 24], [HOLE, 24], [HOLE, 14]];

export function createAsset(input: Partial<HangingJarParams> = {}) {
  const p = resolveParams(params, input);
  const copper = p.form === 'cylinder';
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('rope', p.ropeColor).zone('iron', '#45474a').zone('shadow', '#2b211c');
  b.add('body', lathe(copper ? cylinder : jar, S), 'body');

  // Ears: flat straps bent into a loop, open from above so a rope can pass through.
  const earY = copper ? 188 : 238, root = copper ? 100 : 92, reach = copper ? 31 : 36;
  const strap = copper ? 9 : 7;
  const ear = (s: number) => loft(([[-4, 20], [reach * .55, 18], [reach, 9], [reach, -9], [reach * .55, -18], [-4, -20]] as const)
    .map(([x, z]) => ({ at: [s * (root + x), earY, z] as Vector3Tuple, rx: strap, ry: 3.2 })), { sides: 6, side: [0, 1, 0] });
  b.add('ears', combine([ear(-1), ear(1)]), 'body', { shade: .92 });

  if (copper) {
    // An outlet pipe on an oval plate, just above the foot.
    const y = 32, wall = 111;
    const plate = new CylinderGeometry(1, 1, 7, 12).rotateX(Math.PI / 2).scale(25, 17, 1).translate(0, y, wall);
    b.add('outlet_plate', plate, 'body', { shade: .85 });
    const pipe = lathe([[14, 0], [14, 26], [16, 27], [16, 32], [HOLE, 32], [HOLE, 6], [14, 0]], 10).rotateX(Math.PI / 2).translate(0, y, wall);
    b.add('outlet', pipe, 'body', { shade: 1.1 });
    b.add('outlet_bore', new CylinderGeometry(HOLE + 1, HOLE + 1, 2, 10).rotateX(Math.PI / 2).translate(0, y, wall + 6), 'shadow');
    if (p.stopper) b.add('stopper', new CylinderGeometry(11, 7.6, 34, 8).rotateX(Math.PI / 2).translate(0, y, wall + 34), 'rope', { shade: .9 });
  } else if (p.stopper) {
    b.add('stopper', new CylinderGeometry(7.5, 11, 24, 8).translate(0, 13, 0), 'rope', { shade: .9 });
  }

  if (p.rope) {
    const r = 4, top = 540, bar = root + reach;
    const side = (s: number) => {
      const x = s * bar, lean = copper ? 106 : 104;
      const rim: Vector3Tuple = [s * lean, 282, 0];
      return combine([
        rod([x, earY + 13, 0], rim, r, 5),
        rod(rim, [0, top, 0], r, 5),
      ]);
    };
    // Each strand ends in a noose round the outer bar of its ear.
    const noose = (s: number) => new TorusGeometry(10, r, 4, 8).scale(.75, 1.2, 1).translate(s * bar, earY, 0);
    b.add('ropes', combine([side(-1), side(1)]), 'rope');
    b.add('nooses', combine([noose(-1), noose(1)]), 'rope', { shade: .92 });
    b.add('knot', combine([new CylinderGeometry(6, 9, 14, 6).translate(0, top - 6, 0)]), 'rope', { shade: .85 });
    const hook = ([[-9, top + 12], [-7, top + 2], [0, top - 2], [8, top + 2], [11, top + 12], [6, top + 24], [0, top + 32], [0, top + 60]] as const)
      .map(([x, y]) => ({ at: [x, y, 0] as Vector3Tuple, rx: 3, ry: 3 }));
    b.add('hook', loft(hook, { sides: 5, side: [0, 0, 1] }), 'iron');
  }
  b.scale(p.height / 280);
  b.centerOnGround({ x: false, z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
