import { TorusGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, flip, lathe, loft, quadMesh, resolveParams, surfaceRibbon,
  type AssetMeta, type Localized, type ParamValues, type Point2, type SurfacePoint,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'hui-ewer', version: '0.3.0', category: 'household', ethnicGroups: ['hui'],
  name: { zh: '回族汤瓶', en: 'Hui ablution ewer' },
  summary: {
    zh: '汤瓶是回族家庭盛水净身的壶，礼拜前的小净就用它冲洗。壶身上小下大，一侧伸出弯弯的细嘴，另一侧是弧形的把手。壶嘴翘得高，平放时不会漏水。水流细而不断，既省水，又保证用的是活水。汤瓶的图样也常画在清真餐馆的招牌上。',
    en: 'Hui families pour water from this ewer to wash before prayer. The body is narrow above and broad below. A thin curved spout reaches up on one side, so nothing spills while the ewer stands. A rounded handle curves from the other. The thin stream saves water and keeps it running. Its outline also appears on the signs of halal restaurants.',
  },
  tags: ['宁夏', '甘肃', '清真', '铜壶', '洗手壶', '小净', 'Ningxia', 'Gansu', 'halal', 'pitcher', 'copper'],
  dimensions: [0.26, 0.3, 0.176], triangleBudget: 2000, license: 'CC-BY-4.0',
  etiquette: {
    zh: '汤瓶用于净身，与信仰生活相连。请不要画作酒具，也不要与饮酒、污秽的场景放在一起。',
    en: 'The ewer serves ritual washing. Please do not show it as a wine vessel or place it in scenes of drinking or filth.',
  },
};

export const params = defineParams({
  form: {
    type: 'choice', options: ['egg', 'necked', 'chased', 'bail'], default: 'egg', affects: 'geometry',
    label: { zh: '壶形', en: 'Form' },
    optionLabels: {
      egg: { zh: '蛋形，无颈', en: 'Egg-shaped, no neck' }, necked: { zh: '细颈', en: 'Narrow neck' }, chased: { zh: '细颈，花瓣纹', en: 'Narrow neck, petals' },
      bail: { zh: '提梁陶壶', en: 'Clay, handle over the mouth' },
    },
    describe: {
      zh: '蛋形照宁夏回族风情展里的一把铜汤瓶做；细颈、高嘴的一种依据文字描述和汤瓶雕塑的轮廓；提梁的一种照成都市伊斯兰教协会陈列的陶汤瓶做，没有盖。',
      en: 'The egg shape follows a copper ewer shown in an exhibition on Hui life in Ningxia. The one with a narrow neck and tall spout follows written descriptions and the outline of an ewer sculpture. The one with a handle arching over the mouth follows a clay ewer shown by the Chengdu Islamic Association, and has no lid.',
    },
  },
  height: {
    type: 'range', default: .3, min: .22, max: .4, step: .01, unit: 'm', affects: 'geometry',
    label: { zh: '通高', en: 'Height' },
    describe: { zh: '连盖钮的总高，整壶等比缩放。', en: 'Overall height with the lid knob. The whole ewer scales together.' },
  },
  finish: {
    type: 'choice', options: ['metal', 'glaze', 'clay'], default: 'metal',
    label: { zh: '材质', en: 'Finish' },
    optionLabels: { metal: { zh: '金属', en: 'Metal' }, glaze: { zh: '釉陶', en: 'Glazed clay' }, clay: { zh: '素陶', en: 'Bare clay' } },
    describe: { zh: '选择金属光泽、陶釉反光，或不上釉的素陶。', en: 'Choose the sheen of metal, of glazed clay, or bare matte clay.' },
  },
  lid: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '壶盖', en: 'Lid' },
    describe: { zh: '取下盖子，可以看见壶颈内壁。提梁陶壶本来没有盖。', en: 'Take off the lid to look down the neck. The clay form never has one.' },
  },
  metalColor: { type: 'color', default: '#b5693c', label: { zh: '壶身', en: 'Body' }, describe: { zh: '红铜、黄铜或陶釉的颜色。', en: 'Red copper, brass or glazed clay.' } },
  trimColor: { type: 'color', default: '#dba65a', label: { zh: '纹饰', en: 'Trim' }, describe: { zh: '口沿、足沿和纹带。', en: 'Lip, foot and chased bands.' } },
});

export type EwerParams = ParamValues<typeof params>;
export const presets = {
  copper: {}, brass: { form: 'chased', metalColor: '#c79a45', trimColor: '#f0d28a' }, glazed: { form: 'necked', finish: 'glaze', metalColor: '#3f7f6d', trimColor: '#d8cfa8' }, open: { lid: false },
  clay: { form: 'bail', finish: 'clay', height: .28, metalColor: '#b9683a' },
} satisfies Record<string, Partial<EwerParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  copper: { zh: '红铜', en: 'Red copper' }, brass: { zh: '黄铜', en: 'Brass' }, glazed: { zh: '绿釉陶', en: 'Green glaze' }, open: { zh: '开盖', en: 'Open' }, clay: { zh: '提梁红陶', en: 'Red clay' },
};

const S = 16;
type Spout = readonly (readonly [number, number, number])[];
const neckedWall: Point2[] = [[50, 10], [70, 28], [82, 56], [84, 78], [77, 104], [60, 136], [40, 164], [28, 188], [26, 206], [31, 226], [37, 238]];
const neckedInner: Point2[] = [[0, 16], [65, 32], [75, 56], [79, 78], [70, 104], [56, 134], [24, 188], [22, 206], [32, 243]];
const neckedSpout: Spout = [[-85, 78, 18], [-96, 84, 16], [-112, 104, 12.5], [-122, 138, 10], [-126, 178, 8.5], [-132, 220, 7.5], [-146, 254, 7], [-165, 268, 7.5], [-179, 262, 8.5]];
// Proportions measured on the exhibition photograph, with the overall height set to 300.
const eggWall: Point2[] = [[53, 28], [68, 52], [78, 78], [86, 106], [88, 137], [84, 160], [75, 183], [63, 206], [51, 228], [45, 238]];
const eggInner: Point2[] = [[0, 32], [50, 35], [74, 78], [82, 106], [84, 137], [80, 160], [71, 183], [47, 228], [40, 243]];
const eggSpout: Spout = [[-89, 159, 17.5], [-95.5, 164, 13], [-96, 175, 10.5], [-94.5, 189, 9.8], [-93, 206, 9], [-98, 224, 7.5], [-109, 234, 6.3], [-123, 235, 5.8]];

// A squat clay ewer, measured the same way: a wide mouth, a straight spout and a handle over the top.
const bailWall: Point2[] = [[67, 8], [90, 38], [112, 68], [126, 92], [131, 112], [124, 138], [106, 158], [86, 172]];
const bailInner: Point2[] = [[0, 12], [84, 40], [106, 68], [120, 92], [125, 112], [118, 138], [100, 156], [78, 172]];
const bailSpout: Spout = [[-133, 113, 23], [-146, 119, 19], [-172, 132, 17], [-199, 146, 16]];

export function createAsset(input: Partial<EwerParams> = {}) {
  const p = resolveParams(params, input);
  const body = p.finish;
  const b = new AssetBuilder(meta.id).zone(body, p.metalColor).zone('trim', p.trimColor);
  const egg = p.form === 'egg', bail = p.form === 'bail';
  const wall = egg ? eggWall : bail ? bailWall : neckedWall, spout = egg ? eggSpout : bail ? bailSpout : neckedSpout;
  const cut = egg ? 4 : bail ? 3 : 2; // first of the two wall rows the spout opens through
  if (egg) {
    b.add('foot', lathe([[0, 14], [50, 14], [56, 0], [62, 0], [61, 8], [55, 26], [53, 28]], S), body, { shade: .86 });
    b.add('lip', lathe([[45, 238], [47.5, 241], [45, 244], [40, 243]], S), body, { shade: .9 });
  } else if (bail) {
    b.add('foot', lathe([[0, 4], [56, 4], [59, 0], [66, 0], [67, 8]], S), body, { shade: .86 });
    b.add('lip', lathe([[86, 172], [87, 177], [82, 179], [78, 172]], S), body, { shade: 1.08 });
  } else {
    b.add('foot', lathe([[0, 5], [44, 5], [46, 0], [55, 0], [55, 5], [50, 10]], S), 'trim', { shade: .8 });
    b.add('lip', lathe([[37, 238], [40, 241], [37, 244], [32, 243]], S), 'trim');
  }
  // Leave two facets on either side of the spout axis open over two rows of the wall.
  // Join each cut perimeter to its matching octagon on the neck.
  const skin = (profile: Point2[], inset: number) => {
    const tube = loft(spout.map(([x, y, r]) => ({ at: [x, y, 0], rx: r - inset, ry: r - inset })),
      { sides: 8, side: [0, 0, 1], capStart: false, capEnd: false });
    const vertex = (row: number, j: number): Vector3Tuple => {
      const [r, y] = profile[row]!, angle = j * Math.PI * 2 / S;
      return [r * Math.sin(angle), y, r * Math.cos(angle)];
    };
    const faces: Vector3Tuple[][] = [];
    for (let i = 0; i < profile.length - 1; i++) for (let j = 0; j < S; j++) {
      if ((i === cut || i === cut + 1) && (j === 11 || j === 12)) continue;
      faces.push([vertex(i, j), vertex(i, j + 1), vertex(i + 1, j + 1), vertex(i + 1, j)]);
    }
    const edge = [vertex(cut + 1, 13), vertex(cut + 2, 13), vertex(cut + 2, 12), vertex(cut + 2, 11),
      vertex(cut + 1, 11), vertex(cut, 11), vertex(cut, 12), vertex(cut, 13)];
    const position = tube.getAttribute('position');
    const at = (i: number): Vector3Tuple => [position.getX(i), position.getY(i), position.getZ(i)];
    const collar = edge.map((p, i) => [p, edge[(i + 1) % 8]!, at((i + 1) % 8), at(i)]);
    const end = spout.length * 8 - 8;
    return { shell: quadMesh(faces), collar: quadMesh(collar), tube, rim: edge.map((_, i) => at(end + i)) };
  };
  const outer = skin(wall, 0);
  const inner = skin(egg ? eggInner : bail ? bailInner : neckedInner, egg ? 3 : bail ? 5 : 3.5);
  b.add('body', outer.shell, body);
  b.add('spout_collar', outer.collar, egg || bail ? body : 'trim');
  b.add('spout', outer.tube, body);
  b.add('inside', flip(inner.shell), body, { shade: .5 });
  b.add('spout_hole', flip(combine([inner.collar, inner.tube])), body, { shade: .42 });
  b.add('spout_rim', quadMesh(outer.rim.map((p, i) => [p, outer.rim[(i + 1) % 8]!, inner.rim[(i + 1) % 8]!, inner.rim[i]!])), bail ? body : 'trim');
  // The arched handle leaves the shoulder at right angles, then turns up and over the mouth.
  const arch = [[106.8, 150.4, 13, 11], [111.5, 160, 13, 11.5], [111.5, 180, 12.5, 12], [103, 214, 12.5, 12], [79, 250, 13, 12.5], [42, 277, 13, 13]];
  const ear = bail ? [...arch.map(([x, ...rest]) => [-x!, ...rest]), [0, 288.74, 13, 13], ...arch.reverse()] : egg
    ? [[50, 225, 5, 4], [66, 236, 6, 5.5], [84, 238, 6, 6], [106, 229, 6, 6], [124, 209, 6, 6], [131, 187, 6, 6], [125, 165, 6, 5.5], [107, 143, 6, 4], [84, 124, 7, 3]]
    : [[25, 208, 7, 5], [50, 226, 7, 5], [82, 230, 7, 5], [107, 214, 7.5, 5], [114, 184, 8, 5], [106, 150, 7.5, 5], [90, 122, 7, 5], [70, 104, 9, 5]];
  b.add('handle', loft(ear.map(([x, y, rx, ry]) => ({ at: [x!, y!, 0], rx: rx!, ry: ry! })), { sides: 6, side: [0, 0, 1] }), body, { shade: .92 });
  const ring = (y: number, r: number, t = 2.4) => lathe([[r - 1, y - t], [r + 1.6, y], [r - 1, y + t]], S);
  if (egg) {
    b.add('shoulder_seam', ring(228, 51, 1.6), body, { shade: .8 });
    // An eye on top of the handle, for a chain to the lid.
    b.add('handle_eye', new TorusGeometry(5.5, 1.4, 4, 8).translate(75, 248, 0), body, { shade: .8 });
  } else if (!bail) b.add('neck_rings', combine([ring(188, 28.6), ring(206, 26.6)]), 'trim');
  if (p.form === 'chased') {
    // v is the height; the surface follows the turned wall facet by facet.
    const belly: SurfacePoint = (u, v) => {
      const i = Math.max(1, wall.findIndex(([, y]) => y >= v)), [r0, y0] = wall[i - 1]!, [r1, y1] = wall[i]!;
      const r = r0 + (r1 - r0) * (v - y0) / (y1 - y0);
      const step = Math.PI * 2 / S, m = (Math.floor(u / step) + .5) * step;
      const k = r * Math.cos(step / 2) / Math.cos(u - m);
      return [k * Math.sin(u), v, k * Math.cos(u)];
    };
    // Each petal spans two facets of the wall and turns where the wall does, so no line dips under the surface.
    const petals = [], w = Math.PI / 8;
    for (let i = 0; i < 8; i++) {
      if (i === 6) continue; // the spout
      const c = i * Math.PI / 4;
      for (const k of [-1, 1]) petals.push(surfaceRibbon(belly, [[c + k * w * .95, 58], [c + k * w * .95, 78], [c + k * w * .55, 94], [c + k * .004, 102]], 2.6, .9));
    }
    b.add('petal_band', combine(petals), 'trim');
    b.add('belly_rings', combine([ring(56, 82.4, 2), ring(110, 74, 2), ring(136, 60.4, 2)]), 'trim');
  }
  if (p.lid && egg) {
    // A cone of raised rings, one above another.
    const cone: Point2[] = [[0, 236], [36, 236], [38, 242]];
    for (let i = 0; i < 6; i++) {
      const r = 45 - i * 5.8, y = 244.3 + i * 7.4;
      cone.push([r, y], [r - 1, y + 4.6], [r - 4.4, y + 6.6]);
    }
    b.add('lid', lathe([...cone, [9, 289]], S), body, { shade: 1.06 });
    b.add('lid_knob', lathe([[9, 288], [8.5, 294], [5, 298.6], [0, 300]], 10), 'trim');
  } else if (p.lid && !bail) {
    b.add('lid', lathe([[0, 236], [25, 236], [27, 242], [38, 244.2], [36, 250], [25, 260], [12, 268], [6, 271]], S), body, { shade: 1.06 });
    b.add('lid_knob', lathe([[6, 271], [5, 276], [10, 284], [8, 292], [3, 296], [0, 300]], 12), 'trim');
  }
  b.scale(p.height / 300);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
