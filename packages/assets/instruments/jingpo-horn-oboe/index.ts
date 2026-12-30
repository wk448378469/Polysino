/**
 * Double-reed pipe of the Jingpo (景颇族洞巴): a conical wooden pipe with a
 * straw reed on a wooden staple and a bell of ox horn or hollowed wood.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The pipe lies along X, bell to +X.
 * It is modeled at its usual 52 cm and scaled to other lengths.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder, combine, defineParams, extrudeFront, flip, loft, pipe, pipeWithHoles, quadMesh, resolveParams, ring,
  type AssetMeta, type Localized, type LoftSection, type ParamValues, type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'jingpo-horn-oboe', version: '0.1.1', category: 'instruments', ethnicGroups: ['jingpo'],
  name: { zh: '景颇族洞巴', en: 'Jingpo horn-bell oboe' },
  summary: {
    zh: '样子像唢呐：木管上细下粗，头上插一枚麦秆或稻秆做的哨子，尾上套一只喇叭口，用牛角做，也用木头掏。景颇语的名字就是「带牛角的管笛」。传说有个守稻田的孩子随手拿稻秆吹出了声，插到竹筒上更好听，洞巴便这样来了。',
    en: 'A cousin of the suona: a wooden pipe that widens toward the foot, with a reed of wheat or rice straw at the top and a bell of ox horn or hollowed wood at the end. Its Jingpo name means “pipe with an ox horn”. In the story of its origin, a boy sent to guard the rice fields blew on a straw, then stuck it into a bamboo tube and liked the sound even better.',
  },
  tags: ['云南', '德宏', '盈江', '陇川', '瑞丽', '双簧', '牛角', '唢呐', 'Yunnan', 'Dehong', 'oboe', 'double reed', 'wind', 'horn'],
  dimensions: [0.535, 0.084, 0.112], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  bell: {
    type: 'choice', options: ['horn', 'wood'], default: 'horn', affects: 'geometry',
    label: { zh: '喇叭口', en: 'Bell' },
    optionLabels: { horn: { zh: '牛角', en: 'Ox horn' }, wood: { zh: '木制', en: 'Wood' } },
    describe: { zh: '牛角的带弯，木制的是直的锥形。', en: 'The horn keeps its bend. The wooden one is a straight cone.' },
  },
  holes: {
    type: 'choice', options: ['six', 'five'], default: 'six', affects: 'geometry',
    label: { zh: '按音孔', en: 'Finger holes' },
    optionLabels: { six: { zh: '六孔', en: 'Six' }, five: { zh: '五孔', en: 'Five' } },
    describe: { zh: '正面五个或六个，背面都另有一个。', en: 'Five or six in front, always with one more behind.' },
  },
  length: {
    type: 'range', default: 0.52, min: 0.45, max: 0.6, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '全长', en: 'Length' },
    describe: { zh: '大小不一，常见的长 52 厘米左右。', en: 'Sizes vary. About 52 cm is usual.' },
  },
  rest: {
    type: 'toggle', default: true, affects: 'geometry',
    label: { zh: '木托', en: 'Rest' },
    describe: { zh: '陈列用的木托，不属于乐器。', en: 'A wooden rest for display, not part of the instrument.' },
  },
  pipeColor: { type: 'color', default: '#a9352c', label: { zh: '管身', en: 'Pipe' }, describe: { zh: '馆藏的有涂红的，也有木头本色的。', en: 'Museum examples are painted red or left bare.' } },
  bellColor: { type: 'color', default: '#2a2624', label: { zh: '喇叭口', en: 'Bell' }, describe: { zh: '牛角或黑漆的颜色。', en: 'Color of the horn or the black lacquer.' } },
});

export type JingpoHornOboeParams = ParamValues<typeof params>;
export const presets = {
  horn: {},
  wood: { bell: 'wood', holes: 'five' },
  bare: { pipeColor: '#a87f52', length: 0.56 },
} satisfies Record<string, Partial<JingpoHornOboeParams>>;
export const presetLabels: Record<keyof typeof presets, Localized> = {
  horn: { zh: '牛角洞巴', en: 'Ox-horn bell' },
  wood: { zh: '木喇叭洞巴', en: 'Wooden bell' },
  bare: { zh: '本色木管', en: 'Bare wood' },
};

const SIDES = 10;
const WALL = 0.0045;
const PIPE = 0.3;
const NECK = 0.288; // the bell is 15 cm long and slips over the foot of the pipe
const END = 0.438; // the bell mouth; the reed tip is at -0.082
const MOUTH = 0.038;
const radius = (x: number) => 0.0125 + 0.0075 * (x / PIPE);

export function createAsset(input: Partial<JingpoHornOboeParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('pipe', p.pipeColor).zone('bell', p.bellColor)
    .zone('straw', '#d9c48c').zone('thread', '#e6dfcd').zone('lining', '#d8b888').zone('rest', '#b8763a');
  const k = p.length / 0.52;

  // The head is raised on the rest, or the pipe lies on its two ends.
  const restX = 0.13, restH = 0.062;
  const arm = END - restX;
  const tilt = p.rest
    ? Math.asin(restH / Math.hypot(arm, MOUTH)) - Math.atan2(MOUTH, arm)
    : Math.atan2(radius(0) - MOUTH, END);
  const ground = -END * Math.sin(tilt) - MOUTH * Math.cos(tilt);
  const place = (g: BufferGeometry) => g.rotateZ(-tilt).translate(0, -ground, 0).scale(k, k, k);

  const at = (x: number, r = radius(x)): LoftSection => ({ at: [x, 0, 0], rx: r, ry: r });
  const h = 0.0042, joint = 0.066;
  // The thumb hole behind sits above the first finger hole.
  const back = pipeWithHoles([0, 0.003, 0.05 - h, 0.05 + h, joint].map((x) => at(x, x === 0 ? radius(0) - 0.0015 : undefined)), WALL, [2], { sides: SIDES, side: [0, -1, 0] });
  const n = p.holes === 'six' ? 6 : 5;
  const spots = Array.from({ length: n }, (_, i) => 0.082 + i * (n === 6 ? 0.03 : 0.0375));
  const front = pipeWithHoles([joint, ...spots.flatMap((x) => [x - h, x + h]), PIPE].map((x) => at(x)), WALL, spots.map((_, i) => 1 + i * 2), { sides: SIDES, side: [0, 1, 0] });
  b.add('pipe', place(combine([back.tube, front.tube])), 'pipe');
  // A dark strip along the middle of the bore, so that the open holes read as black.
  const dark = (x0: number, x1: number, k: number): Vector3Tuple[] => {
    const q = [[x0, 1], [x1, 1], [x1, -1], [x0, -1]].map(([x, s]): Vector3Tuple => { const r = radius(x!) - WALL; return [x!, 0.1 * k * r, 0.95 * s! * r]; });
    return k > 0 ? q : q.reverse();
  };
  b.add('bore_shadow', place(quadMesh([dark(joint + 0.004, spots[n - 1]! + 0.012, 1), dark(0.042, 0.058, -1)])), 'pipe', { shade: 0.16 });
  b.add('hole_reveals', place(combine([back.holes, front.holes])), 'pipe', { shade: 0.45 });

  // Hollow wooden staple, wedged in the bore; the straw reed is pinched flat.
  b.add('staple', place(pipe([at(-0.064, 0.0028), at(-0.004, 0.0062), at(0.012, 0.0084)], 0.0012, { sides: 8, side: [0, 1, 0] })), 'lining');
  b.add('reed', place(loft([[-0.062, 0.0021, 0.0021], [-0.07, 0.0032, 0.0021], [-0.082, 0.0058, 0.0008]].map(([x, rx, ry]) => ({ at: [x!, 0, 0] as Vector3Tuple, rx: rx!, ry: ry! })), { sides: 8, side: [0, 0, 1] })), 'straw');
  b.add('reed_thread', place(ring(0.002, 0.0037, 0.0605, 0.066, 8).rotateZ(Math.PI / 2)), 'thread');

  if (p.bell === 'horn') {
    // The horn keeps its natural bend; three turned grooves mark the narrow end.
    const bend = (x: number) => 0.042 * ((x - NECK) / (END - NECK)) ** 2;
    const sec: [number, number][] = [[NECK, 0.0222], [0.3094, 0.0232], [0.3283, 0.0243], [0.3317, 0.0232], [0.3351, 0.0247], [0.3403, 0.0236], [0.3437, 0.0253], [0.3694, 0.0278], [0.4037, 0.0324], [END, MOUTH]];
    const cone = (rs: [number, number][], less: number): LoftSection[] => rs.map(([x, r]) => ({ at: [x, 0, bend(x)], rx: r - less, ry: r - less }));
    b.add('bell', place(pipe(cone(sec, 0), 0.0028, { sides: 12, side: [0, 1, 0] })), 'bell');
  } else {
    const sec: [number, number][] = [[NECK, 0.0232], [0.2923, 0.024], [0.33, 0.0226], [0.3317, 0.0252], [0.3377, 0.0252], [0.3403, 0.0238], [0.3866, 0.0282], [END - 0.001, MOUTH]];
    const inside: [number, number][] = [[NECK, 0.0196], [0.3866, 0.0244], [END, MOUTH - 0.0032]];
    const line = (rs: [number, number][]) => rs.map(([x, r]) => at(x, r));
    b.add('bell', place(combine([
      loft(line(sec), { sides: 12, side: [0, 1, 0], capStart: false, capEnd: false }),
      ring(0.0196, 0.0232, -NECK - 0.0004, -NECK, 12).rotateZ(Math.PI / 2),
    ])), 'bell');
    b.add('bell_lining', place(combine([
      flip(loft(line(inside), { sides: 12, side: [0, 1, 0], capStart: false, capEnd: false })),
      ring(MOUTH - 0.0034, MOUTH - 0.0002, -END - 0.0004, -END + 0.003, 12).rotateZ(Math.PI / 2),
    ])), 'lining');
  }

  if (p.rest) {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const [x, y] = [restX * c, -restX * s - ground];
    const v = (radius(restX) * Math.SQRT2) / c - 0.0006;
    const half: Point2[] = [[0.036, 0], [0.036, 0.012], [v + 0.007, y + 0.002], [v + 0.002, y + 0.002]];
    const outline: Point2[] = [...half, [0, y - v], ...[...half].reverse().map(([a, q]): Point2 => [-a, q]), [-0.02, 0], [-0.013, 0.014], [0.013, 0.014], [0.02, 0]];
    b.add('rest', extrudeFront(outline, 0.018).rotateY(Math.PI / 2).translate(x, 0, 0).scale(k, k, k), 'rest');
  }
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
