/**
 * Mongolian knife set (蒙古刀): knife and chopsticks sharing one sheath, with
 * the fire steel (khet) hanging beside it, shown as worn (hanging, tip down).
 * The ensemble, not the blade alone, is what distinguishes it from other
 * groups' knives. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at the sheath tip (bottom-center), front faces +Z.
 */
import type { Vector3Tuple } from 'three';
import {
  AssetBuilder,
  bladeOutline,
  box,
  defineParams,
  extrudeFront,
  loft,
  resolveParams,
  ring,
  rod,
  type AssetMeta,
  type LoftSection,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'mongolian-knife',
  version: '0.1.0',
  category: 'tools',
  ethnicGroups: ['mongol'],
  name: { zh: '蒙古刀', en: 'Mongolian knife set' },
  nativeName: { script: 'ᠬᠤᠲᠤᠭ᠎ᠠ', latin: 'khutga', cyrillic: 'хутга' },
  summary: {
    zh: '刀与筷子同插一鞘，旁挂火镰，用银饰装点，佩在腰带上；吃手把肉时用来割肉。',
    en: 'Knife and chopsticks in one sheath with a fire steel hanging beside it, decorated with silver and worn at the belt; used to carve meat at meals.',
  },
  tags: ['tool', 'knife', 'chopsticks', 'fire-steel', 'silver', 'belt', 'adornment'],
  dimensions: [0.11, 0.29, 0.03],
  triangleBudget: 2000,
  etiquette: {
    zh: '递刀时刀柄朝向对方；不要用刀尖指人；不要用刀拨火或在火边削砍。',
    en: 'Hand a knife over handle first; never point the blade at anyone; never poke the fire with a knife or cut near the hearth.',
  },
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  length: {
    type: 'range',
    default: 0.29,
    min: 0.24,
    max: 0.36,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '全长', en: 'Overall length' },
    describe: { zh: '从刀鞘尖到刀柄顶的长度。', en: 'Length from the sheath tip to the top of the handle.' },
  },
  knife: {
    type: 'choice',
    default: 'sheathed',
    options: ['sheathed', 'halfDrawn'],
    optionLabels: {
      sheathed: { zh: '入鞘', en: 'Sheathed' },
      halfDrawn: { zh: '半出鞘', en: 'Half drawn' },
    },
    affects: 'geometry',
    label: { zh: '刀', en: 'Knife' },
    describe: { zh: '刀完全插在鞘里，或拔出一半露出刀身。', en: 'Knife fully in the sheath, or pulled half out to show the blade.' },
  },
  chopsticks: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '筷子', en: 'Chopsticks' },
    describe: { zh: '与刀同插一鞘的一双筷子。', en: 'A pair of chopsticks in the same sheath as the knife.' },
  },
  flintSteel: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '火镰', en: 'Fire steel (khet)' },
    describe: {
      zh: '挂在刀旁的火镰：皮夹子底边镶钢条，用来打火石取火。',
      en: 'The fire steel hanging beside the knife: a leather pouch with a steel striker along its lower edge, struck against flint to make fire.',
    },
  },
  fittings: {
    type: 'choice',
    default: 'silver',
    options: ['silver', 'plain'],
    optionLabels: {
      silver: { zh: '银饰', en: 'Silver' },
      plain: { zh: '素面', en: 'Plain' },
    },
    affects: 'geometry',
    label: { zh: '装饰', en: 'Fittings' },
    describe: {
      zh: '银饰款有鞘口、鞘箍、鞘尖银件和饰牌；素面款只有简单的箍。',
      en: 'Silver sets have a silver mouth, bands, tip and a front plaque; plain sets only have simple bands.',
    },
  },
  sheathColor: {
    type: 'color',
    default: '#4a2f1e',
    label: { zh: '刀鞘颜色', en: 'Sheath' },
    describe: { zh: '木质或皮质刀鞘的颜色。', en: 'Color of the wooden or leather sheath.' },
  },
  silverColor: {
    type: 'color',
    default: '#cfd2d6',
    label: { zh: '饰件颜色', en: 'Fittings' },
    describe: { zh: '银（或铜）饰件的颜色。', en: 'Color of the silver (or brass) fittings.' },
  },
  handleColor: {
    type: 'color',
    default: '#2a1d15',
    label: { zh: '刀柄颜色', en: 'Handle' },
    describe: { zh: '木、角或骨质刀柄的颜色。', en: 'Color of the wood, horn or bone handle.' },
  },
  khetColor: {
    type: 'color',
    default: '#4a3122',
    label: { zh: '火镰颜色', en: 'Fire steel pouch' },
    describe: { zh: '火镰皮夹的颜色。', en: 'Color of the fire steel’s leather pouch.' },
  },
});

export type MongolianKnifeParams = ParamValues<typeof params>;

export const presets = {
  silver: {},
  brass: { silverColor: '#d4b25a' },
  ebony: { sheathColor: '#1f1814', handleColor: '#1a1411' },
  boneHandle: { handleColor: '#e3d7bd', sheathColor: '#5a3a24' },
} satisfies Record<string, Partial<MongolianKnifeParams>>;

const KHET: Point2[] = [[-0.026, 0], [0.026, 0], [0.03, 0.012], [0.024, 0.04], [0.012, 0.05], [-0.012, 0.05], [-0.024, 0.04], [-0.03, 0.012]];

export function createAsset(input: Partial<MongolianKnifeParams> = {}) {
  const p = resolveParams(params, input);
  const silver = p.fittings === 'silver';
  const b = new AssetBuilder(meta.id)
    .zone('sheath', p.sheathColor)
    .zone('silver', p.silverColor)
    .zone('handle', p.handleColor)
    .zone('khet', p.khetColor)
    .zone('steel', '#b9bec4')
    .zone('bone', '#e8dfc8');

  // Laid out for a 0.29 m set, then scaled.
  const yM = 0.19; // sheath mouth
  const rx = 0.019;
  const rz = 0.011;
  const sheath: LoftSection[] = [
    { at: [0, 0.004, 0], rx: 0.006, ry: 0.005 },
    { at: [0, 0.025, 0], rx: 0.013, ry: 0.009 },
    { at: [0, 0.07, 0], rx: 0.017, ry: 0.0105 },
    { at: [0, yM, 0], rx, ry: rz },
  ];
  b.add('sheath', loft(sheath, { sides: 8 }), 'sheath');
  const band = (name: string, y0: number, y1: number, r0: number, r1: number, zone = 'silver') =>
    b.add(
      name,
      loft(
        [
          { at: [0, y0, 0], rx: r0 + 0.0015, ry: r0 * (rz / rx) + 0.0015 },
          { at: [0, y1, 0], rx: r1 + 0.0015, ry: r1 * (rz / rx) + 0.0015 },
        ],
        { sides: 8, capStart: false, capEnd: false },
      ),
      zone,
    );
  band('sheath_mouth', yM - (silver ? 0.022 : 0.008), yM + 0.002, rx, rx, silver ? 'silver' : 'sheath');
  if (silver) {
    b.add('sheath_tip', loft(sheath.slice(0, 2).map((s) => ({ ...s, rx: s.rx + 0.0015, ry: s.ry + 0.0015 })), { sides: 8 }), 'silver');
    band('sheath_band_0', 0.06, 0.068, 0.0165, 0.017);
    band('sheath_band_1', 0.115, 0.123, 0.0185, 0.0188);
    const plaque = extrudeFront([[0, -0.018], [0.011, 0], [0, 0.018], [-0.011, 0]], 0.002);
    plaque.translate(0, 0.092, rz + 0.001);
    b.add('sheath_plaque', plaque, 'silver');
  } else {
    band('sheath_band_0', 0.1, 0.106, 0.018, 0.018, 'sheath');
  }
  // Side ring for the belt cord
  const loop = ring(0.004, 0.007, -0.0015, 0.0015, 6);
  loop.rotateX(Math.PI / 2);
  loop.translate(-rx - 0.004, yM - 0.012, 0);
  b.add('belt_ring', loop, 'silver');

  // Knife: bolster, handle, pommel; blade only when drawn (it is hidden otherwise)
  const lift = p.knife === 'halfDrawn' ? 0.085 : 0;
  const kx = -0.005;
  const yb = yM + 0.004 + lift; // bolster
  b.add('bolster', loft([{ at: [kx, yb, 0], rx: 0.0115, ry: 0.009 }, { at: [kx, yb + 0.012, 0], rx: 0.0115, ry: 0.009 }], { sides: 8 }), 'silver');
  b.add(
    'handle',
    loft(
      [
        { at: [kx, yb + 0.012, 0], rx: 0.0105, ry: 0.0082 },
        { at: [kx, yb + 0.05, 0], rx: 0.0118, ry: 0.009 },
        { at: [kx, yb + 0.085, 0], rx: 0.0108, ry: 0.0084 },
      ],
      { sides: 8 },
    ),
    'handle',
  );
  b.add(
    'pommel',
    loft(
      [
        { at: [kx, yb + 0.085, 0], rx: 0.0112, ry: 0.0088 },
        { at: [kx, yb + 0.095, 0], rx: 0.0095, ry: 0.0075 },
        { at: [kx, yb + 0.1, 0], rx: 0.005, ry: 0.004 },
      ],
      { sides: 8 },
    ),
    'silver',
  );
  if (lift > 0) {
    const blade = extrudeFront(bladeOutline({ length: 0.15, width: 0.022, backStraight: 0.85, belly: 0.4 }), 0.003);
    blade.rotateZ(Math.PI); // point down, edge toward +X
    blade.translate(kx, yb, 0);
    b.add('blade', blade, 'steel');
  }

  if (p.chopsticks) {
    for (const [i, dx] of [0.0085, 0.0125].entries()) {
      const base: Vector3Tuple = [dx, yM - 0.05, 0.001 * i];
      const top: Vector3Tuple = [dx, yM + 0.075, 0.001 * i];
      b.add(`chopstick_${i}`, rod(base, top, 0.0022, 4, 0.0028), 'bone');
      b.add(`chopstick_cap_${i}`, rod(top, [dx, yM + 0.085, 0.001 * i], 0.003, 4), 'silver');
    }
  }

  if (p.flintSteel) {
    // Chain from the side of the sheath to the fire steel hanging on the right
    const kxh = 0.06;
    const kyh = 0.075;
    const links: Vector3Tuple[] = [
      [rx + 0.001, yM - 0.03, 0],
      [0.035, yM - 0.05, 0],
      [0.05, yM - 0.075, 0],
      [kxh, kyh + 0.052, 0],
    ];
    links.slice(0, -1).forEach((a, i) => b.add(`chain_${i}`, rod(a, links[i + 1]!, 0.0016, 3), 'silver'));
    const pouch = extrudeFront(KHET, 0.012, { bevel: 0.002 });
    pouch.translate(kxh, kyh, 0);
    b.add('khet', pouch, 'khet');
    const striker = loft(
      [
        { at: [kxh - 0.03, kyh + 0.004, 0], rx: 0.0045, ry: 0.0035 },
        { at: [kxh, kyh - 0.004, 0], rx: 0.006, ry: 0.004 },
        { at: [kxh + 0.03, kyh + 0.004, 0], rx: 0.0045, ry: 0.0035 },
      ],
      { rect: true, side: [0, 1, 0] },
    );
    b.add('khet_striker', striker, 'steel');
    if (silver) {
      const plate = extrudeFront([[-0.014, 0], [0.014, 0], [0.016, 0.014], [0, 0.026], [-0.016, 0.014]], 0.002);
      plate.translate(kxh, kyh + 0.014, 0.0075);
      b.add('khet_plate', plate, 'silver');
    }
    b.add('khet_top_ring', box([0.008, 0.006, 0.006], [kxh, kyh + 0.052, 0]), 'silver');
  }

  b.scale(p.length / 0.29);
  // Rest the lowest point on y = 0 (the striker hangs a little below the pouch).
  b.centerOnGround({ x: false, z: false });
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
