import { TorusGeometry, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, lerp, loft, resolveParams,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'sapayi', version: '0.1.0', category: 'instruments', ethnicGroups: ['uzbek', 'uyghur'],
  name: { zh: '萨巴依', en: 'Iron-ring rattle' },
  summary: {
    zh: '两根硬木棒并在一起，或是用一对羊角，上面挂两个大铁环，大环里又套着一串小环。乌孜别克族和维吾尔族的艺人握住下端摇动，再往肩头、手心一碰，铁环便哗啦啦响成一片。男子跳舞时，它既是乐器也是道具。',
    en: 'Two hardwood rods bound together, or a pair of horns, carry two big iron rings threaded with many small ones. Uzbek and Uyghur musicians shake it by the lower end and tap it on the shoulder or palm so the iron rattles in time. In men’s dances it is both instrument and prop.',
  },
  tags: ['新疆', '打击乐器', '铁环', '羊角', '硬木', '舞蹈', 'Xinjiang', 'rattle', 'percussion', 'iron rings', 'horn'],
  dimensions: [0.5, 0.189, 0.09], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  kind: {
    type: 'choice', options: ['wood', 'horn'], default: 'wood', affects: 'geometry',
    label: { zh: '形制', en: 'Form' },
    optionLabels: { wood: { zh: '木棒', en: 'Wooden' }, horn: { zh: '羊角', en: 'Horn' } },
    describe: { zh: '今天多用硬木，早先用羊角。', en: 'Hardwood is usual today. Older ones used horn.' },
  },
  length: {
    type: 'range', default: 0.5, min: 0.4, max: 0.58, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '长度', en: 'Length' },
    describe: { zh: '木制约 50 厘米，馆藏羊角制 57.8 厘米。', en: 'About 50 cm in wood. A museum horn piece is 57.8 cm.' },
  },
  rings: {
    type: 'range', default: 8, min: 5, max: 9, step: 1, affects: 'geometry',
    label: { zh: '小环数', en: 'Small rings' },
    describe: { zh: '每个大环上的小铁环数。', en: 'Small rings on each big ring.' },
  },
  bodyColor: { type: 'color', default: '#7a3524', label: { zh: '棒身', en: 'Body' }, describe: { zh: '红枣木、檀木或羊角的颜色。', en: 'Jujube, rosewood or horn.' } },
  ironColor: { type: 'color', default: '#8b8f94', label: { zh: '铁环', en: 'Iron' }, describe: { zh: '大小铁环和包铁。', en: 'Rings and iron plates.' } },
});

export type SapayiParams = ParamValues<typeof params>;
export const presets = {
  wood: {},
  horn: { kind: 'horn', length: .57, bodyColor: '#3b332c', rings: 9 },
  pale: { bodyColor: '#a5623a', length: .44, rings: 6 },
} satisfies Record<string, Partial<SapayiParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  wood: { zh: '木萨巴依', en: 'Wooden' },
  horn: { zh: '羊角萨巴依', en: 'Horn' },
  pale: { zh: '枣木', en: 'Jujube wood' },
};

export function createAsset(input: Partial<SapayiParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('iron', p.ironColor).zone('brass', '#c2963d').zone('stand', '#8d6a45');
  const L = p.length, h = L / 2, y = .175, horn = p.kind === 'horn';
  // Sideways bow and thickness along the pair. Horns curve apart and taper.
  const line = (t: number, k: number): [number, number, number, number] => horn
    ? [lerp(-h, h, t), y + .055 * (t - .35) ** 2 * 4 - .006, k * (.013 + .035 * Math.max(0, t - .3) ** 1.6), lerp(.0135, .0045, t)]
    : [lerp(-h, h, t), y, k * .0118, .0105 + .0025 * Math.cos(t * Math.PI * 2) ** 2];
  const ts = [0, .02, .14, .3, .45, .6, .75, .9, 1];
  b.add('rods', combine([-1, 1].map(k => loft(ts.map(t => { const [x, yy, z, r] = line(t, k); return { at: [x, yy, z] as Vector3Tuple, rx: r * (t ? 1 : .8), ry: r * (t ? 1 : .8) }; }), { sides: 8, side: [0, 0, 1] }))), 'body');
  const bind = (t: number, w: number) => { const [x, yy, z, r] = line(t, 1); return loft([-w, w].map(d => ({ at: [x + d, yy, 0] as Vector3Tuple, rx: z + r + .0015, ry: r + .0018 })), { sides: 10, side: [0, 0, 1] }); };
  b.add('bindings', combine([.05, .26].map(t => bind(t, .008))), 'brass');
  // Iron plates take the blows of the rings.
  const spots = [.48, .74];
  b.add('iron_plates', combine(spots.map(t => bind(t, .016))), 'iron', { shade: .7 });
  const big = .052, wire = .0026, small = .0125, rings: BufferGeometry[] = [], staples: BufferGeometry[] = [], little: BufferGeometry[] = [];
  for (const t of spots) {
    const [x, yy, , r] = line(t, 1), eye = yy - r - .008, c = eye - big + wire + .0007;
    staples.push(new TorusGeometry(.0068, .0018, 4, 8).rotateY(Math.PI / 2).translate(x, eye, 0));
    rings.push(new TorusGeometry(big, wire, 5, 18).translate(x, c, 0));
    for (let i = 0; i < p.rings; i++) {
      // Each small ring hangs from the lower arc of the big one, turned across it.
      const a = -Math.PI / 2 + (i - (p.rings - 1) / 2) * .245;
      const px = x + Math.cos(a) * big, py = c + Math.sin(a) * big;
      little.push(new TorusGeometry(small, .0019, 3, 8).rotateY(Math.PI / 2 + (i % 2 ? .35 : -.35)).translate(px, py - small + wire + .0012, 0));
    }
  }
  b.add('staples', combine(staples), 'iron', { shade: .8 });
  b.add('big_rings', combine(rings), 'iron');
  b.add('small_rings', combine(little), 'iron', { shade: 1.12 });
  // Two notched rests keep the rings clear of the ground.
  const rests = [.1, .96].map(t => { const [x, yy, z, r] = line(t, 1), w = z + r + .008; return combine([
    box([.014, yy - r - .012, .02], [x, (yy - r) / 2, 0]), box([.014, .012, w * 2], [x, yy - r - .0055, 0]),
    ...[-1, 1].map(k => box([.014, .018, .004], [x, yy - r + .003, k * (w - .002)])),
  ]); });
  b.add('stand', combine([...rests, box([L * .94, .012, .09], [L * .03, .006, 0])]), 'stand');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
