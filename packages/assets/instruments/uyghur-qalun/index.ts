/**
 * Uyghur qalun (维吾尔族卡龙琴): a horizontal trapezoidal zither with
 * paired metal strings, a left nut and peg bank, a fixed bridge and right-side
 * string posts. Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at the center of the soundboard. The strings run along
 * X, with the paired courses distributed across Z.
 */
import type { BufferGeometry, Vector3Tuple } from 'three';
import {
  AssetBuilder,
  box,
  combine,
  defineParams,
  extrudeFront,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'uyghur-qalun',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['uyghur'],
  name: { zh: '维吾尔族卡龙琴', en: 'Uyghur qalun' },
  summary: {
    zh: '维吾尔族木卡姆传统中的横置拨弦乐器，桑木扁梯形琴箱一侧弯曲，琴弦按两根一组排列。模型默认十六组双弦，左侧设置琴枕和双层弦轴，弦线经过右侧固定琴码并连接右侧弦栓，同时保留十八组地方变体。',
    en: 'The Uyghur qalun is a horizontal zither used in muqam traditions. Its mulberry-wood box is a flat trapezoid with one curved side, and strings are arranged in paired courses. The default model has sixteen paired courses, a left nut and two-tier peg bank, a fixed bridge and right-side string posts, with an eighteen-course variant.',
  },
  tags: ['instrument', 'zither', 'plucked', 'qalun', 'kalon', 'uyghur', 'xinjiang', 'muqam', 'paired-strings'],
  dimensions: [0.96, 0.18, 0.62],
  triangleBudget: 4000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  courses: {
    type: 'choice', default: 'sixteen', options: ['sixteen', 'eighteen'],
    optionLabels: { sixteen: { zh: '十六组双弦', en: 'Sixteen paired courses' }, eighteen: { zh: '十八组双弦', en: 'Eighteen paired courses' } },
    affects: 'geometry', label: { zh: '弦组数量', en: 'String courses' },
    describe: { zh: '资料中常见十六至十八组弦，每组两根同音弦。', en: 'Sources commonly describe sixteen to eighteen courses, with two unison strings in each course.' },
  },
  body: {
    type: 'choice', default: 'curved', options: ['curved', 'straight'],
    optionLabels: { curved: { zh: '左曲右直', en: 'Curved left side' }, straight: { zh: '简化直边', en: 'Simplified straight sides' } },
    affects: 'geometry', label: { zh: '琴箱轮廓', en: 'Box outline' },
    describe: { zh: '传统卡龙琴多为左曲右直、前宽后窄的扁梯形，直边为便于观察结构的简化变体。', en: 'Traditional qaluns often have a curved left side and straight right side. Straight sides are a simplified visual variant.' },
  },
  bodyColor: {
    type: 'color', default: '#5a321f', label: { zh: '琴箱木色', en: 'Box wood' },
    describe: { zh: '桑木琴框、底板和弦轴的颜色。', en: 'Mulberry wood color for the frame, base and tuning pegs.' },
  },
  topColor: {
    type: 'color', default: '#bd8148', label: { zh: '面板', en: 'Soundboard' },
    describe: { zh: '琴箱上部薄木面板的颜色。', en: 'Color of the thin wooden soundboard.' },
  },
  stringColor: {
    type: 'color', default: '#ded4b9', label: { zh: '钢丝弦', en: 'Metal strings' },
    describe: { zh: '成组钢丝弦和弦路接触点的颜色。', en: 'Color of the paired metal strings and their contact points.' },
  },
  hardwareColor: {
    type: 'color', default: '#d1a16a', label: { zh: '琴枕与琴码', en: 'Nut and bridge' },
    describe: { zh: '左侧琴枕、右侧固定琴码和弦栓的颜色。', en: 'Color of the left nut, fixed right bridge and string posts.' },
  },
});

export type UyghurQalunParams = ParamValues<typeof params>;

export const presets = {
  sixteen: {},
  eighteen: { courses: 'eighteen' },
  curved: {},
  straight: { body: 'straight', bodyColor: '#754329' },
} satisfies Record<string, Partial<UyghurQalunParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  sixteen: { zh: '十六组双弦', en: 'Sixteen courses' },
  eighteen: { zh: '十八组双弦', en: 'Eighteen courses' },
  curved: { zh: '左曲右直', en: 'Curved side' },
  straight: { zh: '直边简化', en: 'Straight-sided' },
};

function outline(kind: UyghurQalunParams['body']): Point2[] {
  if (kind === 'straight') return [
    [-0.49, -0.26], [0.49, -0.21], [0.49, 0.21], [-0.49, 0.26],
  ];
  return [
    [-0.49, -0.26], [-0.35, -0.285], [0.49, -0.21], [0.49, 0.21], [-0.35, 0.285], [-0.44, 0.24], [-0.49, 0.12],
  ];
}

function topGeometry(points: Point2[], depth: number, y: number): BufferGeometry {
  const g = extrudeFront(points, depth);
  g.rotateX(Math.PI / 2);
  g.translate(0, y, 0);
  return g;
}

export function createAsset(input: Partial<UyghurQalunParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('body', p.bodyColor).zone('top', p.topColor).zone('strings', p.stringColor)
    .zone('hardware', p.hardwareColor).zone('shadow', '#20140e');
  const body = outline(p.body);
  const boxTop = 0.095;
  const soundboardY = 0.103;
  const courses = p.courses === 'eighteen' ? 18 : 16;
  const pairGap = 0.010;
  const zMin = -0.205;
  const zMax = 0.205;
  const zAt = (i: number) => zMin + (zMax - zMin) * i / (courses - 1);

  b.add('resonator', topGeometry(body, 0.10, 0.05), 'body');
  b.add('soundboard', topGeometry(body.map(([x, z]) => [x * 0.965, z * 0.93] as Point2), 0.006, soundboardY), 'top');

  // A dark sound opening keeps the shallow box readable without hiding the
  // individual string routes.
  b.add('sound_hole', topGeometry([[-0.12, -0.09], [0.18, -0.07], [0.18, 0.07], [-0.12, 0.09]], 0.001, soundboardY + 0.004), 'shadow', { shade: 0.7 });

  const nutX = -0.355;
  const bridgeX = 0.31;
  const tailX = 0.455;
  const pegX = -0.475;
  b.add('nut', box([0.014, 0.018, 0.47], [nutX, soundboardY + 0.004, 0]), 'hardware', { shade: 1.08 });
  b.add('bridge', box([0.016, 0.032, 0.47], [bridgeX, soundboardY + 0.010, 0]), 'hardware', { shade: 1.12 });

  const pegs: BufferGeometry[] = [];
  const posts: BufferGeometry[] = [];
  const strings: BufferGeometry[] = [];
  const tailAnchors: BufferGeometry[] = [];
  for (let i = 0; i < courses; i++) {
    const z = zAt(i);
    for (const layer of [-1, 1] as const) {
      const zz = z + layer * pairGap / 2;
      const pegY = soundboardY + 0.008 + (layer === -1 ? 0 : 0.012);
      const peg: Vector3Tuple = [pegX, pegY, zz];
      pegs.push(rod([pegX - 0.018, pegY, zz], [pegX + 0.012, pegY, zz], 0.0032, 4));
      pegs.push(box([0.024, 0.014, 0.012], [pegX - 0.025, pegY, zz]));
      const nutPoint: Vector3Tuple = [nutX, soundboardY + 0.006, zz];
      const bridgePoint: Vector3Tuple = [bridgeX, soundboardY + 0.022, zz];
      const postPoint: Vector3Tuple = [tailX, soundboardY + 0.010, zz];
      strings.push(rod(peg, nutPoint, 0.0012, 3), rod(nutPoint, bridgePoint, 0.0012, 3), rod(bridgePoint, postPoint, 0.0012, 3));
      posts.push(rod([tailX, soundboardY + 0.008, zz], [tailX, soundboardY + 0.034, zz], 0.0028, 4));
      tailAnchors.push(box([0.022, 0.012, 0.010], [tailX + 0.005, soundboardY + 0.014, zz]));
    }
  }
  b.add('tuning_pegs', combine(pegs), 'body', { shade: 0.78 });
  b.add('strings', combine(strings), 'strings');
  b.add('tail_posts', combine(posts), 'hardware', { shade: 0.92 });
  b.add('tail_anchors', combine(tailAnchors), 'hardware', { shade: 0.82 });

  // The two-layer left peg bank and the small bridge-side rails are visible
  // supports, rather than decorative lines floating beside the strings.
  b.add('left_peg_rail', box([0.035, 0.018, 0.49], [pegX - 0.008, soundboardY + 0.008, 0]), 'body', { shade: 0.72 });
  b.add('right_string_rail', box([0.03, 0.018, 0.49], [tailX + 0.014, soundboardY + 0.008, 0]), 'body', { shade: 0.72 });
  b.add('course_markers', combine(Array.from({ length: courses }, (_, i) => {
    const z = zAt(i);
    return box([0.018, 0.004, 0.003], [0.02, soundboardY + 0.005, z]);
  })), 'hardware', { shade: 0.82 });

  // A metal guxitat slide and a horn or wooden pick clarify the playing
  // technique while staying above the string plane.
  b.add('guxitat', box([0.055, 0.012, 0.09], [0.04, soundboardY + 0.062, 0.02]), 'hardware', { shade: 0.74 });
  b.add('pick', rod([0.20, soundboardY + 0.056, -0.16], [0.24, soundboardY + 0.056, -0.11], 0.004, 5), 'hardware', { shade: 0.72 });

  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses, stringsPerCourse: 2, totalStrings: courses * 2 },
  });
}

export default createAsset;
