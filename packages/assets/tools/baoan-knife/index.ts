import {
  AssetBuilder, bladeOutline, box, combine, defineParams, extrudeFront, lathe, loft, pipe, resolveParams, ring, surfaceDisc, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'baoan-knife', version: '0.1.0', category: 'tools', ethnicGroups: ['bonan'],
  name: { zh: '保安族腰刀', en: 'Bonan belt knife' },
  summary: {
    zh: '甘肃积石山下的大河家，保安族铁匠世代打刀。一把好刀要经过四十到八十道工序，坯料夹钢，再反复烧炼淬水。「什样锦」的刀柄把铜、牛角、骨片和彩料一层层叠起来磨平，转动时一道道颜色露在外面。',
    en: 'In Dahejia, below the Jishi Mountains of Gansu, Bonan smiths have forged knives for generations. A fine one takes forty to eighty steps, with steel set into the blank and careful quenching. The many-coloured handle stacks copper, horn, bone and dyed layers, then grinds them flush.',
  },
  tags: ['甘肃', '积石山', '大河家', '什样锦', '锻制', '铜鞘', 'Gansu', 'Jishishan', 'Dahejia', 'Baoan', 'blade', 'metalwork'],
  dimensions: [0.114, 0.288, 0.022], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  display: {
    type: 'choice', options: ['beside', 'sheathed'], default: 'beside', affects: 'geometry',
    label: { zh: '摆放', en: 'Display' },
    optionLabels: { beside: { zh: '刀鞘分开', en: 'Beside the sheath' }, sheathed: { zh: '入鞘', en: 'Sheathed' } },
    describe: { zh: '刀与鞘并排，或插入鞘中。', en: 'Knife and sheath side by side, or together.' },
  },
  handle: {
    type: 'choice', options: ['layered', 'horn'], default: 'layered', affects: 'geometry',
    label: { zh: '刀柄', en: 'Handle' },
    optionLabels: { layered: { zh: '什样锦', en: 'Many-coloured layers' }, horn: { zh: '牛角柄', en: 'Horn' } },
    describe: { zh: '多层彩料叠成的柄，或两端包铜的牛角柄。', en: 'A stack of coloured layers, or horn between copper ends.' },
  },
  length: {
    type: 'range', default: .27, min: .2, max: .36, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '刀长', en: 'Knife length' },
    describe: { zh: '连柄的总长，刀鞘随之缩放。', en: 'Overall length with the handle. The sheath follows it.' },
  },
  chain: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '佩链', en: 'Chain' },
    describe: { zh: '鞘口一侧用来挂在腰带上的链环。', en: 'Links that hang the sheath from a belt.' },
  },
  copperColor: { type: 'color', default: '#c07a3e', label: { zh: '红铜', en: 'Copper' }, describe: { zh: '刀鞘的铜皮和柄端。', en: 'Copper sheet on the sheath and handle.' } },
  silverColor: { type: 'color', default: '#cfd0cb', label: { zh: '白铜', en: 'White metal' }, describe: { zh: '鞘箍、链环和护手。', en: 'Sheath bands, chain and bolster.' } },
  hornColor: { type: 'color', default: '#3a2a24', label: { zh: '牛角', en: 'Horn' }, describe: { zh: '柄上牛角层的颜色。', en: 'Horn parts of the handle.' } },
  accentColor: { type: 'color', default: '#b32a34', label: { zh: '彩层', en: 'Coloured layers' }, describe: { zh: '什样锦里最亮的一层。', en: 'The brightest layers in the stack.' } },
});

export type BonanKnifeParams = ParamValues<typeof params>;
export const presets = {
  layered: {}, horn: { handle: 'horn', copperColor: '#b9a06a' }, sheathed: { display: 'sheathed' }, green: { accentColor: '#2b7f62', silverColor: '#dfc98a' },
} satisfies Record<string, Partial<BonanKnifeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  layered: { zh: '什样锦', en: 'Many colours' }, horn: { zh: '牛角柄', en: 'Horn handle' }, sheathed: { zh: '入鞘', en: 'Sheathed' }, green: { zh: '绿层黄铜', en: 'Green and brass' },
};

export function createAsset(input: Partial<BonanKnifeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('copper', p.copperColor).zone('silver', p.silverColor).zone('horn', p.hornColor).zone('accent', p.accentColor)
    .zone('bone', '#e9dfc6').zone('teal', '#2c7c86').zone('steel', '#bfc6ca').zone('shadow', '#1d1714');
  // Millimetres, point down. The knife is 270 long: 160 of blade, 110 of handle.
  const beside = p.display === 'beside';
  const kx = beside ? -36 : 0, sx = beside ? 30 : 0, mouth = 178;
  // Side by side they hang level at the bolster; sheathed, the bolster meets the mouth.
  const bolster = beside ? 178 : mouth + 1;
  const outline = bladeOutline({ length: 158, width: 25, backStraight: .74, belly: .55, heel: .94 }).map(([x, y]): Point2 => [-x, -y]);
  const place = <T extends { translate(x: number, y: number, z: number): T }>(g: T) => g.translate(kx, bolster, 0);
  b.add('blade', place(extrudeFront(outline, 3.4, { bevel: .8 })), 'steel');
  const face = (k: number): SurfacePoint => (u, v) => [k * u, v, k * 1.7];
  if (beside) {
    b.add('blade_groove', place(combine([1, -1].map((k) => surfaceRibbon(face(k), [[k * 6, -8], [k * 6, -60], [k * 6, -112]], 2.2, .25)))), 'shadow');
    b.add('blade_inlay', place(combine([1, -1].flatMap((k) => [-22, -34, -46].map((y) => surfaceDisc(face(k), k * -1.5, y, 2.9, .3, 10, .5))))), 'copper');
  }
  const sec = (y: number, rx: number, rz: number) => ({ at: [0, y, 0] as [number, number, number], rx, ry: rz });
  b.add('bolster', place(loft([sec(-1, 16, 7.8), sec(2, 14.5, 7.5), sec(8, 13, 7.5)], { sides: 10 })), 'silver');
  // The grip swells in the palm; every layer is a slice of that one form.
  const grip = (y: number) => { const t = (y - 8) / 88; return sec(y, 11.4 + 2.4 * Math.sin(t * Math.PI) + 1.6 * t, 7.4 + 1.5 * Math.sin(t * Math.PI) + .6 * t); };
  const layers: Record<string, ReturnType<typeof loft>[]> = {};
  const slice = (zone: string, y0: number, y1: number) => {
    const cuts = Math.max(1, Math.round((y1 - y0) / 16));
    (layers[zone] ??= []).push(loft(Array.from({ length: cuts + 1 }, (_, i) => grip(y0 + (y1 - y0) * i / cuts)), { sides: 10, capStart: false, capEnd: false }));
  };
  if (p.handle === 'layered') {
    const stack: [string, number][] = [['copper', 3], ['accent', 7], ['bone', 3], ['horn', 9], ['copper', 2], ['teal', 7], ['bone', 3], ['accent', 6], ['horn', 8], ['bone', 3],
      ['teal', 7], ['copper', 2], ['horn', 9], ['bone', 3], ['accent', 7], ['copper', 3], ['horn', 6]];
    let y = 8;
    for (const [zone, h] of stack) { slice(zone, y, y + h); y += h; }
  } else { slice('copper', 8, 18); slice('horn', 18, 84); slice('copper', 84, 96); }
  for (const [zone, parts] of Object.entries(layers)) b.add('grip_' + zone, place(combine(parts)), zone);
  const end = grip(96);
  b.add('pommel', place(loft([end, sec(100, end.rx + 1.6, end.ry + 1), sec(106, end.rx, end.ry), sec(110, 7, 4.5)], { sides: 10, capStart: false })), 'copper');
  b.add('grip_rivets', place(combine([30, 74].map((y) => { const s = grip(y); return lathe([[0, -s.ry - .6], [2, -s.ry - .6], [2, s.ry + .6], [0, s.ry + .6]], 7).rotateX(Math.PI / 2).translate(0, y, 0); }))), 'silver');

  const S = (y: number, rx: number, rz: number) => ({ at: [sx, y, 0] as [number, number, number], rx, ry: rz });
  const width = (y: number) => 13.5 + 4 * Math.min(1, y / 84), depth = (y: number) => 7.2 + 2 * Math.min(1, y / 120);
  b.add('sheath', pipe([S(8, width(8), depth(8)), S(60, width(60), depth(60)), S(84, width(84), depth(84)), S(120, width(120), depth(120)), S(mouth - 4, width(mouth), depth(mouth))], 2.2, { sides: 12 }), 'copper');
  const band = (y0: number, y1: number, k = 1.4) => loft([S(y0, width(y0) - .15, depth(y0) - .15), S(y0 + 1.5, width(y0) + k, depth(y0) + k), S(y1 - 1.5, width(y1) + k, depth(y1) + k), S(y1, width(y1) - .15, depth(y1) - .15)], { sides: 12, capStart: false, capEnd: false });
  b.add('sheath_bands', combine([band(28, 38), band(84, 96), band(138, 150)]), 'silver');
  b.add('sheath_mouth', pipe([S(mouth - 9, width(mouth) + 1.6, depth(mouth) + 1.6), S(mouth, width(mouth) + 1.6, depth(mouth) + 1.6)], 3.6, { sides: 12 }), 'silver');
  b.add('sheath_tip', loft([S(0, 5, 4), S(4, 10, 6.6), S(12, width(12) + 1.4, depth(12) + 1.4), S(14, width(14) + .2, depth(14) + .2)], { sides: 12, capEnd: false }), 'silver');
  const front: SurfacePoint = (u, v) => [sx + u, v, depth(v) * Math.sqrt(Math.max(.01, 1 - (u / width(v)) ** 2))];
  const lozenge = (y: number) => surfaceRibbon(front, [[0, y - 15], [6, y], [0, y + 15], [-6, y], [0, y - 15]], 1.5, .8);
  b.add('sheath_chasing', combine([lozenge(61), lozenge(117), ...[61, 117].map((y) => surfaceDisc(front, 0, y, 3, .7, 8))]), 'silver', { shade: .92 });
  if (p.chain) {
    const link = (x: number, y: number, flat: boolean) => { const g = ring(3.6, 5.6, -.9, .9, 8).rotateX(Math.PI / 2); if (!flat) g.rotateY(Math.PI / 2); return g.scale(1, 1.25, 1).translate(x, y, 0); };
    const x = sx + 24.5;
    b.add('chain', combine([box([9, 5, 4], [sx + 20.5, 144, 0]), ...[0, 1, 2, 3, 4].map((i) => link(x + .4 * i, 139 - i * 10.4, i % 2 === 0))]), 'silver', { shade: .9 });
  }
  b.scale(p.length / 270);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
