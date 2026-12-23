import type { Vector3Tuple } from 'three';
import {
  AssetBuilder, box, combine, defineParams, extrudeFront, extrudeSide, lathe, loft, quadMesh, resolveParams, ring, rod,
  type AssetMeta, type Localized, type LoftSection, type ParamValues,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'jing-monochord', version: '0.1.0', category: 'instruments', ethnicGroups: ['jing'],
  name: { zh: '京族独弦琴', en: 'Jing monochord' },
  summary: {
    zh: '广西东兴的京族渔村里，一张长琴只张一根弦。右手持竹签挑出泛音，左手握住琴头的摇杆，推近或拉远，弦便松紧变化，滑出连绵的音。琴身有竹制和木制两种，古朴的做法是把粗竹剖去三分之一作琴身，摇杆上再套一只小葫芦。',
    en: 'In the Jing fishing villages of Dongxing, Guangxi, a long zither carries a single string. The right hand picks harmonics with a bamboo stick. The left bends a flexible rod to tighten or slacken the string, gliding from note to note. Bodies are wooden boxes or thick bamboo with a third split away, and a small gourd sits on the rod.',
  },
  tags: ['广西', '东兴', '京族三岛', '竹琴', '葫芦', '泛音', 'Guangxi', 'Dongxing', 'dan bau', 'zither', 'string'],
  dimensions: [1.124, 0.345, 0.192], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', options: ['wood', 'bamboo'], default: 'wood', affects: 'geometry',
    label: { zh: '琴身', en: 'Body' },
    optionLabels: { wood: { zh: '木制长箱', en: 'Wooden box' }, bamboo: { zh: '竹筒', en: 'Split bamboo' } },
    describe: { zh: '木板拼成的长箱，或剖去三分之一、留着竹节的粗竹筒。', en: 'A long box of boards, or thick bamboo with its nodes and a third of its round split away.' },
  },
  length: {
    type: 'range', default: 1.01, min: .8, max: 1.2, step: .01, unit: 'm', affects: 'geometry',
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
  bodyColor: { type: 'color', default: '#4a261c', label: { zh: '琴身', en: 'Body colour' }, describe: { zh: '木箱或竹筒的颜色。', en: 'Colour of the box or tube.' } },
  topColor: { type: 'color', default: '#a98560', label: { zh: '琴面', en: 'Top' }, describe: { zh: '面板、竹签的浅木色。', en: 'Pale wood of the top board and stick.' } },
  gourdColor: { type: 'color', default: '#4d271d', label: { zh: '葫芦', en: 'Gourd' }, describe: { zh: '摇杆下端的小葫芦，也有用木头旋成的。', en: 'The small gourd at the foot of the rod, sometimes turned from wood.' } },
});

export type MonochordParams = ParamValues<typeof params>;
export const presets = {
  wood: {},
  bamboo: { body: 'bamboo', length: 1.2, bodyColor: '#b7a05a', gourdColor: '#c0833a', marks: false },
  plain: { bodyColor: '#a06c38', topColor: '#c99a5b', gourdColor: '#b98a58' },
} satisfies Record<string, Partial<MonochordParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  wood: { zh: '漆木琴', en: 'Lacquered wood' }, bamboo: { zh: '竹筒琴', en: 'Split bamboo' }, plain: { zh: '原木琴', en: 'Plain wood' },
};

export function createAsset(input: Partial<MonochordParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('body', p.bodyColor).zone('top', p.topColor).zone('gourd', p.gourdColor)
    .zone('horn', '#2b2420').zone('shell', '#e6e0d0').zone('string', '#d9d9d4').zone('shadow', '#1d1512').zone('brass', '#a87a4c');
  const half = p.length / 2;
  const wood = p.body === 'wood';
  // Bamboo: 240 degrees of a culm, standing on its two cut edges.
  const FACETS = 11, R = .047, CY = .0255, WALL = .007, HALF_FACET = Math.PI * 2 / 3 / FACETS;
  const pegX = half - .045, pegY = wood ? .055 : .042, pegR = .006;
  const holeX = pegX + pegR, slot = [holeX - .003, holeX + .003] as const, S = .003;
  const deck = wood ? .096 : CY + R * Math.cos(HALF_FACET);
  // The box is narrower at the rod and widest at the peg.
  const widthAt = (x: number) => .046 + .0165 * (x + half) / p.length;
  const x1 = half - .09;

  if (wood) {
    // Stations: x along the top, x along the bottom, height of the bottom.
    // The head is undercut, and only the two ends touch the ground.
    const st = [[-half, -half + .028, 0], [-half + .1, -half + .1, 0], [-half + .112, -half + .112, .012], [half - .142, half - .142, .012],
      [half - .13, half - .13, 0], [slot[0], slot[0], 0], [slot[1], slot[1], 0], [half - .016, half, 0]] as const;
    const T = .088, quads: Vector3Tuple[][] = [];
    st.slice(1).forEach(([bt, bb, by], i) => {
      const [at, ab, ay] = st[i]!, wa = widthAt(at), wb = widthAt(bt);
      if (i === 5) for (const [z0, z1] of [[-wa, -S], [S, wa]] as const) quads.push([[at, T, z0], [at, T, z1], [bt, T, z1], [bt, T, z0]]);
      else quads.push([[at, T, -wa], [at, T, wa], [bt, T, wb], [bt, T, -wb]]);
      quads.push([[ab, ay, wa], [ab, ay, -wa], [bb, by, -wb], [bb, by, wb]],
        [[ab, ay, wa], [bb, by, wb], [bt, T, wb], [at, T, wa]], [[bb, by, -wb], [ab, ay, -wa], [at, T, -wa], [bt, T, -wb]]);
    });
    const w0 = widthAt(-half), w1 = widthAt(half - .016);
    quads.push([[-half + .028, 0, -w0], [-half + .028, 0, w0], [-half, T, w0], [-half, T, -w0]], [[half, 0, w1], [half, 0, -w1], [half - .016, T, -w1], [half - .016, T, w1]]);
    b.add('soundbox', quadMesh(quads), 'body');
    const board = (x: number): LoftSection => ({ at: [x, .092, 0], rx: widthAt(x) - .005, ry: .004 });
    b.add('top_board', loft([board(-half + .006), board(x1 - .009)], { rect: true, side: [0, 0, 1] }), 'top');
    // Behind the nut a dark cap closes the tail around the string hole.
    const a = x1 - .009, e = half - .02, wa = widthAt(a) - .005, we = widthAt(e) - .005, [s0, s1] = slot;
    const cap: Vector3Tuple[][] = [];
    for (const [x, u, y, v] of [[a, wa, s0, wa], [s1, we, e, we]] as const) cap.push([[x, deck, -u], [x, deck, u], [y, deck, v], [y, deck, -v]]);
    for (const k of [-1, 1]) {
      const q: Vector3Tuple[] = [[s0, deck, k * wa], [s0, deck, k * S], [s1, deck, k * S], [s1, deck, k * we]];
      const side: Vector3Tuple[][] = [[[a, T, k * wa], [s0, T, k * wa], [s0, deck, k * wa], [a, deck, k * wa]], [[s0, T, k * wa], [s1, T, k * we], [s1, deck, k * we], [s0, deck, k * wa]],
        [[s1, T, k * we], [e, T, k * we], [e, deck, k * we], [s1, deck, k * we]], [[s0, deck, k * S], [s0, T, k * S], [s1, T, k * S], [s1, deck, k * S]].reverse() as Vector3Tuple[]];
      cap.push(k < 0 ? q : q.reverse(), ...side.map(f => k > 0 ? f : [...f].reverse()));
    }
    cap.push([[e, T, we], [e, T, -we], [e, deck, -we], [e, deck, we]], [[a, T, -wa], [a, T, wa], [a, deck, wa], [a, deck, -wa]],
      [[s0, T, S], [s0, T, -S], [s0, deck, -S], [s0, deck, S]], [[s1, T, -S], [s1, T, S], [s1, deck, S], [s1, deck, -S]]);
    b.add('tail_cap', quadMesh(cap), 'body', { shade: .8 });
    // Dark cloud edging runs back along both sides of the pale top.
    const edge: [number, number][] = [[.17, .97], [.145, .8], [.125, .82], [.108, .6], [.09, .62], [.076, .38], [.062, .32], [.056, .1]];
    const pt = ([x, k]: [number, number], s: number): [number, number] => [-half + x, s * k * (widthAt(-half + x) - .005)];
    b.add('cloud_edging', extrudeFront([pt([.007, 1], -1), pt([.17, 1], -1), ...edge.map(q => pt(q, -1)), ...[...edge].reverse().map(q => pt(q, 1)), pt([.17, 1], 1), pt([.007, 1], 1)], .0018)
      .rotateX(-Math.PI / 2).translate(0, deck, 0), 'body', { shade: .8 });
    b.add('peg_plate', extrudeFront([[-.03, -.026], [.024, -.026], [.026, -.004], [.034, .004], [.032, .016], [.022, .02], [.012, .01], [0, .014], [-.008, .022], [-.022, .022], [-.034, .014], [-.034, 0], [-.026, -.008]], .003)
      .translate(pegX, pegY, widthAt(pegX) + .0005), 'brass');
  } else {
    const st: [number, number][] = [[-half, R - .001]];
    for (let i = 0; i < 4; i++) {
      const x = -half + p.length * (i + .5) / 4;
      st.push([x - .012, R], [x, R + .004], [x + .012, R]);
    }
    const cut = st.length;
    st.push([slot[0], R], [slot[1], R], [half, R - .001]);
    // Angles run from the back edge over the top to the front edge.
    const at = (x: number, r: number, i: number): Vector3Tuple => {
      const a = (2 * i - FACETS) * HALF_FACET;
      return [x, CY + r * Math.cos(a), r * Math.sin(a)];
    };
    const quads: Vector3Tuple[][] = [], inner = R - WALL, mid = (FACETS - 1) / 2;
    const iy = CY + inner * Math.cos(HALF_FACET), [s0, s1] = slot;
    for (let i = 0; i < FACETS; i++) {
      st.slice(1).forEach(([x, q], n) => {
        const [w, r] = st[n]!;
        if (n === cut && i === mid) {
          const o = R * Math.sin(HALF_FACET);
          for (const [z0, z1] of [[-o, -S], [S, o]] as const) quads.push([[w, deck, z0], [w, deck, z1], [x, deck, z1], [x, deck, z0]]);
        } else quads.push([at(w, r, i), at(w, r, i + 1), at(x, q, i + 1), at(x, q, i)]);
      });
      const spans = i === mid ? [[-half, s0], [s1, half]] : [[-half, half]];
      for (const [x, y] of spans) quads.push([at(x!, inner, i + 1), at(x!, inner, i), at(y!, inner, i), at(y!, inner, i + 1)]);
      quads.push([at(-half, inner, i), at(-half, inner, i + 1), at(-half, R - .001, i + 1), at(-half, R - .001, i)],
        [at(half, inner, i + 1), at(half, inner, i), at(half, R - .001, i), at(half, R - .001, i + 1)]);
    }
    const v = inner * Math.sin(HALF_FACET);
    for (const [z0, z1] of [[-v, -S], [S, v]] as const) quads.push([[s0, iy, z1], [s0, iy, z0], [s1, iy, z0], [s1, iy, z1]]);
    quads.push([[s0, deck, -S], [s0, iy, -S], [s1, iy, -S], [s1, deck, -S]], [[s0, iy, S], [s0, deck, S], [s1, deck, S], [s1, iy, S]],
      [[s0, iy, -S], [s0, deck, -S], [s0, deck, S], [s0, iy, S]], [[s1, iy, S], [s1, deck, S], [s1, deck, -S], [s1, iy, -S]]);
    st.slice(1).forEach(([x, q], n) => {
      const [w, r] = st[n]!;
      quads.push([at(w, inner, 0), at(w, r, 0), at(x, q, 0), at(x, inner, 0)], [at(w, r, FACETS), at(w, inner, FACETS), at(x, inner, FACETS), at(x, q, FACETS)]);
    });
    b.add('soundbox', quadMesh(quads), 'body');
  }

  // The rod stands upright through the gourd, then curls over away from the body.
  const rodX = -half + .045, x0 = rodX, gy = deck + .05;
  const bend: LoftSection[] = [[0, -.006, .0062], [0, .05, .006], [-.01, .11, .0055], [-.038, .18, .0048], [-.066, .224, .0042], [-.098, .246, .0037], [-.13, .24, .0033], [-.15, .21, .003], [-.157, .172, .0026]]
    .map(([x, y, r]) => ({ at: [rodX + x!, deck + y!, 0], rx: r!, ry: r! }));
  b.add('rod_socket', combine([box([.032, .008, .032], [rodX, deck + .003, 0]), box([.022, .008, .022], [rodX, deck + .011, 0])]), 'shell');
  b.add('rod', loft(bend, { sides: 6, side: [0, 0, 1] }), 'horn');
  // Knob, round bulb and wide bell. The tie is visible down the throat.
  b.add('gourd', lathe([[0, -.052], [.006, -.052], [.008, -.046], [.004, -.041], [.01, -.035], [.026, -.025], [.036, 0], [.028, .022], [.017, .032],
    [.024, .043], [.038, .057], [.044, .068], [.041, .068], [.021, .046], [.012, .032], [.023, .018], [.029, 0], [0, -.024]], 12)
    .rotateZ(-Math.PI / 2).translate(x0, gy, 0), 'gourd');
  b.add('string_tie', ring(.005, .008, gy - .003, gy + .003, 10).translate(x0, 0, 0), 'string');

  // A shared path keeps both bends continuous, even when the deck height changes.
  const string: Vector3Tuple[] = [[x0 + .004, gy, 0], [x1, deck + .0145, 0], [holeX, deck, 0]];
  for (let i = 0; i <= 12; i++) {
    const a = i * Math.PI / 4;
    string.push([pegX + pegR * Math.cos(a), pegY - pegR * Math.sin(a), i * .00035]);
  }
  const nw = widthAt(x1 - .02) - .005;
  // The wooden box has a broad white nut; the culm takes a small bridge.
  b.add('bridge', wood ? extrudeSide([[-nw, deck - .003], [nw, deck - .003], [nw, deck + .003], [nw * .55, deck + .0105], [.01, deck + .0138], [-.01, deck + .0138], [-nw * .55, deck + .0105], [-nw, deck + .003]], .022).translate(x1 - .009, 0, 0)
    : loft([{ at: [x1, deck - .004, 0], rx: .006, ry: .017 }, { at: [x1, deck + .014, 0], rx: .0015, ry: .014 }], { rect: true }), 'shell');
  b.add('string', combine(string.slice(1).map((end, i) => rod(string[i]!, end, .0011, 5))), 'string');
  b.add('string_hole', ring(.0025, .0055, deck - .002, deck + .0004, 12).translate(holeX, 0, 0), 'shadow');
  b.add('tuning_peg', combine([rod([pegX, pegY, -.02], [pegX, pegY, .088], pegR, 10),
    box([.026, .012, .02], [pegX, pegY, .096])]), 'horn');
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
