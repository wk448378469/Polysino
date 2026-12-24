import { TorusGeometry, type BufferGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, lathe, lerp, loft, resolveParams,
  type AssetMeta, type Localized, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'sapayi', version: '0.2.0', category: 'instruments', ethnicGroups: ['uzbek', 'uyghur'],
  name: { zh: '萨巴依', en: 'Iron-ring rattle' },
  summary: {
    zh: '两根车旋的硬木棒并在一起，或是用一支羊角，外面套着两个大铁环，大环上又串着许多小环。乌孜别克族和维吾尔族的艺人握住下端摇动，再往肩头、手心一碰，铁环便哗啦啦响成一片。男子跳舞时，它既是乐器也是道具。',
    en: 'Two turned hardwood rods side by side, or a single horn, wear two big iron rings strung with many small ones. Uzbek and Uyghur musicians shake it by the lower end and tap it on the shoulder or palm so the iron rattles in time. In men’s dances it is both instrument and prop.',
  },
  tags: ['新疆', '打击乐器', '铁环', '羊角', '硬木', '舞蹈', 'Xinjiang', 'rattle', 'percussion', 'iron rings', 'horn'],
  dimensions: [0.36, 0.153, 0.107], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  kind: {
    type: 'choice', options: ['wood', 'horn'], default: 'wood', affects: 'geometry',
    label: { zh: '形制', en: 'Form' },
    optionLabels: { wood: { zh: '木棒', en: 'Wooden' }, horn: { zh: '羊角', en: 'Horn' } },
    describe: { zh: '今天多用硬木，早先用羊角。', en: 'Hardwood is usual today. Older ones used horn.' },
  },
  length: {
    type: 'range', default: 0.36, min: 0.34, max: 0.58, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '长度', en: 'Length' },
    describe: { zh: '木制 35 至 50 厘米，馆藏羊角制 57.8 厘米。', en: 'Wooden ones are 35 to 50 cm. A museum horn piece is 57.8 cm.' },
  },
  rings: {
    type: 'range', default: 8, min: 5, max: 10, step: 1, affects: 'geometry',
    label: { zh: '小环数', en: 'Small rings' },
    describe: { zh: '每个大环上的小铁环数。', en: 'Small rings on each big ring.' },
  },
  bodyColor: { type: 'color', default: '#a8743f', label: { zh: '棒身', en: 'Body' }, describe: { zh: '枣木、檀木或羊角的颜色。', en: 'Jujube, rosewood or horn.' } },
  ironColor: { type: 'color', default: '#5d5a57', label: { zh: '铁环', en: 'Iron' }, describe: { zh: '大小铁环和环扣。', en: 'Rings and staples.' } },
});

export type SapayiParams = ParamValues<typeof params>;
export const presets = {
  wood: {},
  horn: { kind: 'horn', length: .57, bodyColor: '#3b332c', rings: 6 },
  rosewood: { bodyColor: '#6e2f22', length: .5, rings: 10 },
} satisfies Record<string, Partial<SapayiParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  wood: { zh: '木萨巴依', en: 'Wooden' },
  horn: { zh: '羊角萨巴依', en: 'Horn' },
  rosewood: { zh: '檀木', en: 'Rosewood' },
};

// Radius along a turned rod, from the end of the grip to the pointed tip.
const TURNED: Point2[] = [[0, .0085], [.008, .0105], [.022, .0105], [.032, .0076], [.046, .0104], [.15, .0114], [.25, .0104],
  [.262, .0084], [.274, .0102], [.286, .0084], [.298, .0102], [.31, .0084], [.325, .0109], [.62, .0112], [.93, .0092], [.948, .0056], [.968, .0084], [1, .002]];

export function createAsset(input: Partial<SapayiParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('iron', p.ironColor).zone('washer', '#c9ccce').zone('stand', '#8d6a45');
  const L = p.length, h = L / 2, y = .135, horn = p.kind === 'horn';
  // Centre height and radius along the instrument. A horn tapers and curves up; it is used singly.
  const line = (t: number): [number, number, number] => {
    if (horn) return [lerp(-h, h, t), y + .06 * t * t - .008 * t, lerp(.0185, .0055, t)];
    const i = Math.max(1, TURNED.findIndex(([at]) => at >= t)), [t0, r0] = TURNED[i - 1]!, [t1, r1] = TURNED[i]!;
    return [lerp(-h, h, t), y, r0 + (r1 - r0) * (t - t0) / (t1 - t0)];
  };
  const seats = horn ? [0] : [-1, 1], apart = .0108;
  const ts = horn ? [0, .02, .2, .4, .6, .8, 1] : TURNED.map(([t]) => t);
  b.add('rods', combine(seats.map(k => loft(ts.map(t => { const [x, yy, r] = line(t); return { at: [x, yy, k * apart] as Vector3Tuple, rx: r, ry: r }; }), { sides: horn ? 9 : 7, side: [0, 0, 1] }))), 'body');
  const spots = horn ? [.42, .56] : [.6, .69];
  if (horn) {
    // Sheet iron guards the horn where the big rings strike it.
    b.add('iron_plates', combine(spots.map(t => loft([-.016, -.015, .015, .016].map((d, i) => {
      const [x, yy, r] = line(t + d / L), out = i % 3 ? .0009 : -.0006;
      return { at: [x, yy, 0] as Vector3Tuple, rx: r + out, ry: r + out };
    }), { sides: 9, side: [0, 0, 1] }))), 'washer', { shade: .8 });
  }
  const big = .052, wire = .0025, small = .011, thin = .0017;
  // Height of the opening above the centre of a seven-sided ring with a three-sided wire.
  const inside = (small - thin / 2) * .924;
  const rings: BufferGeometry[] = [], staples: BufferGeometry[] = [], washers: BufferGeometry[] = [], little: BufferGeometry[] = [];
  for (const t of spots) {
    const [x, yy, r] = line(t), top = yy + r + (horn ? .0009 : 0);
    // Each big ring goes right round the rods. It lies across their upper side, held under a staple on each, and hangs below.
    // One straight side of the sixteen-sided ring lies across the top, and another is at the bottom.
    const step = Math.PI / 8, reach = (a: number) => big * Math.cos(step / 2) / Math.cos(a - Math.round(a / step) * step);
    const c = top + wire - .0003 - reach(0);
    rings.push(new TorusGeometry(big, wire, 4, 16).rotateZ(step / 2).rotateY(Math.PI / 2).translate(x, c, 0));
    for (const k of seats) {
      staples.push(loft([[-.0058, -.003], [-.0052, .0032], [0, .0053], [.0052, .0032], [.0058, -.003]].map(([dx, dy]) => ({ at: [x + dx!, top + dy!, k * apart] as Vector3Tuple, rx: .0014, ry: .0012 })), { sides: 4, side: [0, 0, 1] }));
      if (!horn) washers.push(lathe([[0, -.003], [.0078, -.003], [.0078, .0002], [0, .0006]], 8).translate(x, top, k * apart));
    }
    for (let i = 0; i < p.rings; i++) {
      // The small rings sit side by side along the bottom of the big one.
      const a = (i - (p.rings - 1) / 2) * .115;
      little.push(new TorusGeometry(small, thin, 3, 7).rotateY(.22).translate(x, c - Math.cos(a) * reach(a) + wire - inside - .0003, Math.sin(a) * reach(a)));
    }
  }
  b.add('staples', combine(staples), 'iron', { shade: .8 });
  if (!horn) b.add('washers', combine(washers), 'washer');
  b.add('big_rings', combine(rings), 'iron');
  b.add('small_rings', combine(little), 'iron', { shade: 1.25 });
  // Two notched rests keep the rings clear of the ground.
  const rests = [.12, .88].map(t => { const [x, yy, r] = line(t), w = (horn ? 0 : apart) + r + .006; return combine([
    box([.012, yy - r - .012, .02], [x, (yy - r) / 2, 0]), box([.012, .012, w * 2], [x, yy - r - .0055, 0]),
    ...[-1, 1].map(k => box([.012, .018, .004], [x, yy - r + .003, k * (w - .002)])),
  ]); });
  b.add('stand', combine([...rests, box([L * .86, .012, .09], [0, .006, 0])]), 'stand');
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
