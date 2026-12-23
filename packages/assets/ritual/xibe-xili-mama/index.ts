import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, loft, resolveParams, ring, rod,
  type AssetMeta, type Localized, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'xibe-xili-mama', version: '0.1.0', category: 'ritual', ethnicGroups: ['xibe'],
  name: { zh: '锡伯族喜利妈妈', en: 'Xibe family cord' },
  summary: {
    zh: '这条长绳是锡伯族人家的家谱。添了男孩系一张小弓，添了女孩系一条布，娶进媳妇挂一只小摇篮。隔一辈人，再穿上一块羊拐骨。平时它收在西北墙角的袋子里，除夕请出来，斜拉过整间屋子。',
    en: 'This long cord is a Xibe family tree. A tiny bow marks the birth of a boy, a strip of cloth a girl, and a small cradle the arrival of a bride. A knucklebone separates one generation from the next. It rests in a pouch in the northwest corner until New Year’s Eve, when it is drawn across the whole room.',
  },
  sacred: true,
  etiquette: {
    zh: '喜利妈妈是锡伯族人家供奉的祖先神，也是保佑子孙的家谱，请勿当作挂饰或道具使用。在世的人家按各自规矩祭拜：腊月十六或除夕由家中男主人请出，到农历二月初二收回袋中。模型里的人口纯属示意，不代表任何一家。',
    en: 'This cord embodies an ancestral guardian honoured in Xibe homes as well as a family record. Do not use it as decoration or a game prop. Families follow their own customs: the cord is brought out on the sixteenth of the twelfth lunar month or on New Year’s Eve and put away on the second of the second month. The births shown here are invented and stand for no real family.',
  },
  tags: ['新疆', '察布查尔', '辽宁', '沈阳', '沈北', '家谱', '结绳记事', '子孙绳', 'Xinjiang', 'Qapqal', 'Liaoning', 'Shenyang', 'genealogy', 'knotted cord', 'ancestor'],
  dimensions: [1.89, 1.48, 0.4], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  generations: {
    type: 'range', default: 4, min: 3, max: 5, step: 1, affects: 'geometry',
    label: { zh: '辈数', en: 'Generations' },
    describe: { zh: '两块羊拐骨之间算一辈人。', en: 'The space between two knucklebones is one generation.' },
  },
  pouch: { type: 'toggle', default: true, affects: 'geometry', label: { zh: '收存袋', en: 'Pouch' }, describe: { zh: '平时收存索绳的袋子和木板。', en: 'The pouch and shelf that hold the cord for most of the year.' } },
  cordColor: { type: 'color', default: '#a8352c', label: { zh: '索绳', en: 'Cord' }, describe: { zh: '丝绳或麻绳。', en: 'Silk or hemp cord.' } },
  clothColor: { type: 'color', default: '#d2454a', label: { zh: '红布条', en: 'Red cloth' }, describe: { zh: '记女孩的布条之一。', en: 'One of the strips that stand for girls.' } },
  woodColor: { type: 'color', default: '#8d623c', label: { zh: '木件', en: 'Wood' }, describe: { zh: '小弓、摇篮和榆木棍。', en: 'Bows, cradles and elm sticks.' } },
});

export type XibeXiliMamaParams = ParamValues<typeof params>;
export const presets = {
  four: {},
  three: { generations: 3, cordColor: '#b99a62' },
  five: { generations: 5, pouch: false },
} satisfies Record<string, Partial<XibeXiliMamaParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  four: { zh: '四辈人', en: 'Four generations' },
  three: { zh: '三辈人', en: 'Three generations' },
  five: { zh: '五辈人', en: 'Five generations' },
};

export function createAsset(input: Partial<XibeXiliMamaParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('cord', p.cordColor).zone('cloth', p.clothColor).zone('wood', p.woodColor)
    .zone('blue', '#2f4f86').zone('bone', '#eee5d0').zone('copper', '#a9793a').zone('felt', '#4a3a34').zone('stand', '#6b4d35');
  const W = 1.7, top = 1.32, sag = .1, hang = (x: number) => top - sag * (1 - (2 * x / W) ** 2);
  const items: Record<string, BufferGeometry[]> = { bows: [], strings: [], red: [], blue: [], bones: [], cradles: [], boots: [], coins: [], ties: [] };
  const N = 14;
  b.add('cord', combine(Array.from({ length: N }, (_, i) => { const [a, c] = [W * (i / N - .5), W * ((i + 1) / N - .5)]; return rod([a, hang(a), 0], [c, hang(c), 0], .0045, 4); })), 'cord');
  // Every pendant hangs from its own thread, tied round the cord.
  const tie = (x: number, len: number) => { items.ties!.push(rod([x, hang(x), 0], [x, hang(x) - len, 0], .0014, 3)); return hang(x) - len; };
  const bone = (x: number) => { const y = tie(x, .035); items.bones!.push(loft([[-.019, .009, .008], [-.009, .013, .011], [0, .0095, .0075], [.009, .013, .011], [.019, .009, .008]].map(([q, a, c]) => ({ at: [x, y + q! - .017, 0] as Vector3Tuple, rx: a!, ry: c! })), { rect: true })); };
  const bow = (x: number) => {
    const y = tie(x, .03), pts: Vector3Tuple[] = [[-.058, -.036, 0], [-.036, -.01, 0], [0, .002, 0], [.036, -.01, 0], [.058, -.036, 0]].map(([q, h]) => [x + q!, y + h!, 0]);
    items.bows!.push(loft(pts.map((at, i) => ({ at, rx: i % 4 ? .0045 : .003, ry: i % 4 ? .004 : .0025 })), { sides: 4, side: [0, 0, 1] }), loft([[.01, .0022], [-.062, .0022], [-.064, .006], [-.08, .0004]].map(([h, r]) => ({ at: [x, y + h!, .003] as Vector3Tuple, rx: r!, ry: r! })), { sides: 4 }));
    items.strings!.push(rod(pts[0]!, pts[4]!, .001, 3));
  };
  const strip = (x: number, zone: 'red' | 'blue') => { const y = hang(x); items[zone]!.push(loft([[.006, .009, 0], [-.05, .014, .008], [-.17, .016, .002]].map(([h, w, z]) => ({ at: [x, y + h!, z!] as Vector3Tuple, rx: w!, ry: .0014 })), { rect: true })); };
  const cradle = (x: number) => {
    const y = tie(x, .055), o = y - .02;
    items.ties!.push(rod([x, y + .004, 0], [x - .0375, o, 0], .001, 3), rod([x, y + .004, 0], [x + .0375, o, 0], .001, 3));
    items.cradles!.push(box([.078, .004, .032], [x, o - .02, 0]), ...[-1, 1].flatMap(k => [box([.078, .02, .003], [x, o - .009, k * .0155]), box([.003, .022, .034], [x + k * .0375, o - .009, 0])]));
  };
  const boot = (x: number) => { const y = tie(x, .035); items.boots!.push(...[-1, 1].map(k => extrudeFront([[-.007, 0], [-.007, -.05], [.022, -.05], [.022, -.041], [.007, -.032], [.007, 0]], .011).rotateY(k * .5).translate(x, y + .002, k * .007))); };
  const coin = (x: number) => { const y = tie(x, .045); items.coins!.push(ring(.0045, .0135, -.0012, .0012, 6).rotateX(Math.PI / 2).translate(x, y - .009, 0)); };
  // Each generation holds a different household of sons, daughters and brides.
  const story = [['bow', 'girl', 'cradle'], ['bow', 'bow', 'boot', 'girl'], ['girl', 'cradle', 'bow', 'coin'], ['bow', 'girl', 'girl'], ['cradle', 'bow', 'girl']] as const;
  const inner = W * .9, w = inner / p.generations;
  let girls = 0;
  for (let g = 0; g < p.generations; g++) {
    const x0 = -inner / 2 + g * w, row = story[g]!;
    bone(x0);
    row.forEach((kind, i) => { const x = x0 + w * (i + 1) / (row.length + 1); if (kind === 'bow') bow(x); else if (kind === 'girl') strip(x, girls++ % 2 ? 'blue' : 'red'); else if (kind === 'cradle') cradle(x); else if (kind === 'boot') boot(x); else coin(x); });
  }
  bone(inner / 2);
  const add = (name: string, key: string, zone: string, shade = 1) => { if (items[key]!.length) b.add(name, combine(items[key]!), zone, { shade }); };
  add('threads', 'ties', 'cord', .8); add('little_bows', 'bows', 'wood'); add('bow_strings', 'strings', 'bone', .9); add('red_strips', 'red', 'cloth'); add('blue_strips', 'blue', 'blue');
  add('knucklebones', 'bones', 'bone'); add('cradles', 'cradles', 'wood', 1.15); add('little_boots', 'boots', 'felt'); add('coins', 'coins', 'copper');
  // Elm sticks close the cord: the elder stick and the branching stick.
  b.add('elder_stick', rod([-W / 2, top - .15, 0], [-W / 2, top + .09, 0], .0115, 7), 'wood');
  b.add('branching_stick', combine([rod([W / 2, top - .15, 0], [W / 2, top + .03, 0], .0115, 7), rod([W / 2, top + .02, 0], [W / 2 + .035, top + .1, 0], .008, 6), rod([W / 2, top + .02, 0], [W / 2 - .03, top + .09, 0], .007, 6)]), 'wood');
  b.add('display_frame', combine([...[-1, 1].flatMap(k => [box([.04, top + .16, .04], [k * (W / 2 + .06), (top + .16) / 2, 0]), box([.07, .04, .4], [k * (W / 2 + .06), .02, 0]), box([.07, .014, .024], [k * (W / 2 + .025), top - .1, 0])]), box([W + .12, .035, .03], [0, .06, 0])]), 'stand');
  if (p.pouch) {
    const x = -W / 2 + .2, y = .62;
    b.add('shelf', combine([box([.46, .02, .15], [-W / 2 + .185, y - .01, 0]), box([.2, .04, .02], [-W / 2 + .055, y - .04, 0])]), 'stand', { shade: 1.15 });
    b.add('pouch', loft([[0, .075, .035], [.05, .09, .044], [.15, .08, .036], [.185, .034, .018], [.215, .05, .024]].map(([h, a, c]) => ({ at: [x + .02, y + h!, 0] as Vector3Tuple, rx: a!, ry: c! })), { sides: 6 }), 'cloth', { shade: .8 });
    b.add('pouch_tie', ring(.02, .037, y + .178, y + .19, 7).scale(1, 1, .56).translate(x + .02, 0, 0), 'cord');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
