import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, lathe, loft, quadMesh, resolveParams, ring, rod,
  type AssetMeta, type Localized, type LoftSection, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'jing-monochord', version: '0.1.0', category: 'instruments', ethnicGroups: ['jing'],
  name: { zh: '京族独弦琴', en: 'Jing monochord' },
  summary: {
    zh: '广西东兴的京族渔村里，一张长琴只张一根弦。右手持竹签挑出泛音，左手握住琴头的摇杆，推近或拉远，弦便松紧变化，滑出连绵的音。琴身有竹制和木制两种，古朴的做法是取一段粗竹作琴身，摇杆上再套一只小葫芦。',
    en: 'In the Jing fishing villages of Dongxing, Guangxi, a long zither carries a single string. The right hand picks harmonics with a bamboo stick. The left bends a flexible rod to tighten or slacken the string, gliding from note to note. Bodies are made of bamboo or wood, and a small gourd sits on the rod.',
  },
  tags: ['广西', '东兴', '京族三岛', '竹琴', '葫芦', '泛音', 'Guangxi', 'Dongxing', 'dan bau', 'zither', 'string'],
  dimensions: [1.112, 0.468, 0.186], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', options: ['wood', 'bamboo'], default: 'wood', affects: 'geometry',
    label: { zh: '琴身', en: 'Body' },
    optionLabels: { wood: { zh: '木制长箱', en: 'Wooden box' }, bamboo: { zh: '竹筒', en: 'Bamboo tube' } },
    describe: { zh: '长箱形木琴，或保留竹节的竹筒琴。', en: 'A long wooden box, or a bamboo tube with its nodes.' },
  },
  length: {
    type: 'range', default: 1.05, min: .8, max: 1.2, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '琴身长', en: 'Body length' },
    describe: { zh: '琴身长度，弦和泛音位置随之移动。', en: 'Length of the body. The string and harmonic marks move with it.' },
  },
  marks: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '泛音标记', en: 'Harmonic marks' },
    describe: { zh: '琴面上标出二分之一到六分之一弦长的泛音点。', en: 'Dots at one half to one sixth of the string length.' },
  },
  pick: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '挑棒', en: 'Plucking stick' },
    describe: { zh: '放在琴前的细竹签。', en: 'The thin bamboo stick laid in front of the instrument.' },
  },
  bodyColor: { type: 'color', default: '#7a3b22', label: { zh: '琴身', en: 'Body colour' }, describe: { zh: '木箱或竹筒的颜色。', en: 'Colour of the box or tube.' } },
  topColor: { type: 'color', default: '#c99a5b', label: { zh: '琴面', en: 'Top' }, describe: { zh: '面板、竹签的浅木色。', en: 'Pale wood of the top board and stick.' } },
  gourdColor: { type: 'color', default: '#c0833a', label: { zh: '葫芦', en: 'Gourd' }, describe: { zh: '摇杆上的小葫芦。', en: 'The small gourd on the rod.' } },
});

export type MonochordParams = ParamValues<typeof params>;
export const presets = {
  wood: {}, bamboo: { body: 'bamboo', bodyColor: '#b7a05a', marks: false }, dark: { bodyColor: '#3a211b', topColor: '#a8703f' },
} satisfies Record<string, Partial<MonochordParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  wood: { zh: '木琴', en: 'Wooden box' }, bamboo: { zh: '竹筒琴', en: 'Bamboo tube' }, dark: { zh: '深漆木琴', en: 'Dark lacquer' },
};

export function createAsset(input: Partial<MonochordParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('top', p.topColor).zone('gourd', p.gourdColor)
    .zone('horn', '#2b2420').zone('shell', '#e6e0d0').zone('string', '#d9d9d4').zone('shadow', '#1d1512');
  const half = p.length / 2;
  const wood = p.body === 'wood';
  const pegX = half - .045, pegY = wood ? .06 : .07, pegR = .006;
  const holeX = pegX + pegR;
  const deck = wood ? .096 : .117;
  // The tail slot is part of the loft. Split the top facet on both sides of
  // the string so the visible eyelet opens into the body on either model.
  const slotted = (rows: LoftSection[], slot: number, kind: 'board' | 'box' | 'tube') => {
    const tube = kind === 'tube', sides = tube ? 12 : 4;
    const geo = loft(rows, { rect: !tube, sides, side: [0, 0, 1] });
    const idx = geo.getIndex()!, pos = geo.getAttribute('position');
    // The sweep starts on +Z and turns towards -Y. Open the board's underside too.
    const top = tube ? 8 : 2;
    const cut = tube ? [8, 9] : kind === 'board' ? [0, 2] : [2];
    const keep: number[] = [];
    for (let i = 0; i < idx.count; i++) {
      if (!cut.includes(Math.floor(i / 6) - slot * sides)) keep.push(idx.getX(i));
    }
    geo.setIndex(keep);
    const strips: Vector3Tuple[][] = [];
    for (const k of [-1, 1]) {
      const edge = (row: number, inner: boolean): Vector3Tuple => {
        const i = row * sides + (k < 0 ? top : sides - (tube ? 2 : 1));
        const z = inner ? k * .003 : pos.getZ(i);
        const y = inner && tube ? .117 - Math.abs(z) * Math.tan(Math.PI / 12) : pos.getY(i);
        return [pos.getX(i), y, z];
      };
      const q = [edge(slot, false), edge(slot, true), edge(slot + 1, true), edge(slot + 1, false)];
      if (k > 0) q.reverse();
      strips.push(q);
      if (kind === 'board') strips.push(q.map(([x, , z]): Vector3Tuple => [x, .088, z]).reverse());
    }
    return combine([geo, quadMesh(strips)]);
  };
  const widthAt = (x: number) => .056 - .014 * (x + half) / p.length;

  if (wood) {
    const s = (x: number, k = 1): LoftSection => ({ at: [x, .055, 0], rx: widthAt(x) * k, ry: .035 * k });
    const tail = [holeX - .003, holeX + .003];
    b.add('soundbox', slotted([s(-half, .9), s(-half + .012), ...tail.map(x => s(x)), s(half - .012), s(half, .9)], 2, 'box'), 'body');
    b.add('top_board', slotted([-half + .01, ...tail, half - .01].map(x => ({
      at: [x, .092, 0], rx: widthAt(x) - .006, ry: .004,
    })), 1, 'board'), 'top');
    b.add('feet', combine([-half + .09, half - .09].flatMap((x) => [-1, 1].map((k) => box([.03, .022, .02], [x, .011, k * (widthAt(x) - .014)])))), 'body', { shade: .6 });
  } else {
    const at: LoftSection[] = [];
    const nodes = 4;
    const tube = (x: number, r: number) => at.push({ at: [x, .07, 0], rx: r, ry: r });
    tube(-half, .046);
    for (let i = 0; i < nodes; i++) {
      const x = -half + p.length * (i + .5) / nodes;
      tube(x - .012, .047); tube(x, .051); tube(x + .012, .047);
    }
    const slot = at.length;
    tube(holeX - .003, .047); tube(holeX + .003, .047); tube(half, .046);
    b.add('soundbox', slotted(at, slot, 'tube'), 'body');
    b.add('tube_ends', combine([-1, 1].map((k) => rod([k * half, .07, 0], [k * (half + .002), .07, 0], .036, 12))), 'shadow');
    b.add('feet', combine([-half + .1, half - .1].map((x) => box([.03, .03, .1], [x, .015, 0]))), 'top', { shade: .7 });
  }

  // The rod stands at the player's left and leans away from the body.
  const rodX = -half + .055;
  const bend: LoftSection[] = [[0, -.02, .0085], [.003, .08, .0075], [0, .17, .0062], [-.022, .26, .005], [-.066, .335, .0038], [-.115, .37, .003]]
    .map(([x, y, r]) => ({ at: [rodX + x!, deck + y!, 0], rx: r!, ry: r! }));
  b.add('rod_socket', lathe([[0, deck - .004], [.02, deck - .004], [.018, deck + .008], [0, deck + .008]], 10).translate(rodX, 0, 0), 'shell');
  b.add('rod', loft(bend, { sides: 6, side: [0, 0, 1] }), 'horn');
  // The gourd opens towards the bridge. The tie is visible inside the flared mouth.
  const gy = deck + .113;
  const x0 = rodX + .0019, x1 = half - .09;
  b.add('gourd', lathe([[0, -.023], [.014, -.021], [.022, -.01], [.024, .005], [.021, .015],
    [.031, .031], [.036, .036], [.032, .036], [.017, .017], [.018, .002], [.012, -.012], [0, -.014]], 12)
    .rotateZ(-Math.PI / 2).translate(x0, gy, 0), 'gourd');
  b.add('string_tie', ring(.005, .008, gy - .003, gy + .003, 10).translate(x0, 0, 0), 'string');

  // A shared path keeps both bends continuous, even when the deck height changes.
  const string: Vector3Tuple[] = [[x0 + .004, gy, 0], [x1, deck + .0145, 0], [holeX, deck, 0]];
  for (let i = 0; i <= 12; i++) {
    const a = i * Math.PI / 4;
    string.push([pegX + pegR * Math.cos(a), pegY - pegR * Math.sin(a), i * .00035]);
  }
  b.add('bridge', loft([{ at: [x1, deck - .004, 0], rx: .006, ry: .017 },
    { at: [x1, deck + .014, 0], rx: .0015, ry: .014 }], { rect: true }), 'shell');
  b.add('string', combine(string.slice(1).map((end, i) => rod(string[i]!, end, .0011, 5))), 'string');
  b.add('string_hole', ring(.0025, .0055, deck - .002, deck + .0004, 12).translate(holeX, 0, 0), 'shadow');
  b.add('tuning_peg', combine([rod([pegX, pegY, -.02], [pegX, pegY, .078], pegR, 10),
    box([.026, .012, .02], [pegX, pegY, .086])]), 'horn');
  if (p.marks) {
    b.add('harmonic_marks', combine([2, 3, 4, 5, 6].map((n) =>
      lathe([[0, deck - .001], [.0048, deck - .001], [.0048, deck + .0012], [0, deck + .0012]], 6).translate(x1 - (x1 - x0) / n, 0, wood ? .024 : 0))), 'shell');
  }
  if (p.pick) b.add('plucking_stick', loft([
    { at: [.04, .005, .115], rx: .004, ry: .003 }, { at: [.2, .005, .125], rx: .005, ry: .005 }, { at: [.24, .004, .1275], rx: .0015, ry: .0015 },
  ], { sides: 5, side: [0, 0, 1] }), 'top', { shade: 1.05 });
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
