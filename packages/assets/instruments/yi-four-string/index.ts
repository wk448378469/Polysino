/**
 * Yi four-string lute (彝族龙头四弦): a round or polygonal moon-lute body,
 * four strings and a carved dragon-head pegbox.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center, soundboard faces +Z.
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
  id: 'yi-four-string',
  version: '0.1.0',
  category: 'instruments',
  ethnicGroups: ['yi'],
  name: { zh: '彝族龙头四弦', en: 'Yi dragon-head four-string lute' },
  summary: {
    zh: '云南彝族地区常见的四弦琴又称弦子、月琴，琴身可见圆形、六角形和八角形等形制。模型取滇南龙头四弦的圆角琴箱、四根弦和雕刻龙头作简化表现，用于独奏、伴奏和歌舞场合。',
    en: 'The four-string lute of Yi communities in Yunnan is also called xianzi or a moon lute, with round, hexagonal and octagonal bodies in different places. This simplified southern-Yunnan form has a rounded box, four strings and a carved dragon-head pegbox, used for solo playing, accompaniment and song-and-dance gatherings.',
  },
  tags: ['instrument', 'lute', 'four-string', 'dragon', 'yunnan', 'chuxiong', 'yuxi'],
  dimensions: [0.46, 1.4, 0.12],
  triangleBudget: 2600,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  body: {
    type: 'choice', default: 'round', options: ['round', 'octagonal'],
    optionLabels: { round: { zh: '圆琴箱', en: 'Round body' }, octagonal: { zh: '八角琴箱', en: 'Octagonal body' } },
    affects: 'geometry', label: { zh: '琴箱', en: 'Body' },
    describe: { zh: '四弦琴在不同地区可见圆形、六角形和八角形琴箱。', en: 'Four-string lutes vary between round, hexagonal and octagonal bodies.' },
  },
  head: {
    type: 'choice', default: 'dragon', options: ['dragon', 'plain'],
    optionLabels: { dragon: { zh: '龙头', en: 'Dragon head' }, plain: { zh: '素琴头', en: 'Plain pegbox' } },
    affects: 'geometry', label: { zh: '琴首', en: 'Pegbox' },
    describe: { zh: '龙头是滇南部分四弦的装饰性琴首，不代表所有四弦。', en: 'A dragon head is a decorative pegbox on some southern-Yunnan lutes, not all four-string instruments.' },
  },
  strings: {
    type: 'choice', default: 'four', options: ['two', 'four'],
    optionLabels: { two: { zh: '二弦', en: 'Two strings' }, four: { zh: '四弦', en: 'Four strings' } },
    affects: 'geometry', label: { zh: '弦数', en: 'Strings' },
    describe: { zh: '不同地区与年代有二、三、四弦等变体，默认取四弦。', en: 'Regional and historical variants have two, three or four strings. Four is the default here.' },
  },
  woodColor: {
    type: 'color', default: '#6e3d22', label: { zh: '木色', en: 'Wood' }, describe: { zh: '琴箱、琴杆和琴首的颜色。', en: 'Body, neck and pegbox.' },
  },
  faceColor: {
    type: 'color', default: '#bc8a4c', label: { zh: '面板', en: 'Soundboard' }, describe: { zh: '面板和琴桥的颜色。', en: 'Soundboard and bridge.' },
  },
  accentColor: {
    type: 'color', default: '#b63b2f', label: { zh: '彩绘', en: 'Paint' }, describe: { zh: '龙头、琴箱边缘的彩绘色。', en: 'Paint on the dragon head and body rim.' },
  },
  stringColor: {
    type: 'color', default: '#ded2b8', label: { zh: '琴弦', en: 'Strings' }, describe: { zh: '弦线与品位标记的颜色。', en: 'Strings and fret markers.' },
  },
});

export type YiFourStringParams = ParamValues<typeof params>;

export const presets = {
  dragon: {},
  octagon: { body: 'octagonal' },
  plain: { head: 'plain', accentColor: '#7e5635' },
  twoString: { strings: 'two', body: 'round' },
} satisfies Record<string, Partial<YiFourStringParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  dragon: { zh: '龙头四弦', en: 'Dragon head' },
  octagon: { zh: '八角琴箱', en: 'Octagonal' },
  plain: { zh: '素琴头', en: 'Plain head' },
  twoString: { zh: '二弦琴', en: 'Two strings' },
};

function bodyOutline(kind: YiFourStringParams['body']): Point2[] {
  if (kind === 'octagonal') {
    return Array.from({ length: 8 }, (_, i) => {
      const a = -Math.PI / 8 + (i / 8) * Math.PI * 2;
      return [Math.cos(a) * 0.225, 0.22 + Math.sin(a) * 0.225] as Point2;
    });
  }
  return Array.from({ length: 18 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 18) * Math.PI * 2;
    return [Math.cos(a) * 0.225, 0.22 + Math.sin(a) * 0.225] as Point2;
  });
}

export function createAsset(input: Partial<YiFourStringParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor).zone('face', p.faceColor).zone('accent', p.accentColor)
    .zone('strings', p.stringColor).zone('shadow', '#1d130d');
  const outline = bodyOutline(p.body);
  const back = extrudeFront(outline, 0.085);
  b.add('body', back, 'wood');
  const face = extrudeFront(outline.map(([x, y]) => [x * 0.94, 0.22 + (y - 0.22) * 0.94] as Point2), 0.006);
  face.translate(0, 0, 0.044);
  b.add('soundboard', face, 'face');

  // A small round rosette and a bridge make the soundboard read at gallery scale.
  const rosette = extrudeFront(Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return [Math.cos(a) * 0.06, 0.2 + Math.sin(a) * 0.06] as Point2;
  }), 0.003);
  rosette.translate(0, 0, 0.049);
  b.add('rosette', rosette, 'shadow', { shade: 0.76 });
  b.add('bridge', box([0.24, 0.018, 0.018], [0, 0.1, 0.056]), 'face', { shade: 1.16 });
  b.add('tailpiece', box([0.14, 0.05, 0.018], [0, 0.018, 0.055]), 'wood', { shade: 0.72 });

  const neckBottom = 0.4;
  const headBottom = 1.02;
  const n = p.strings === 'two' ? 2 : 4;
  // Keep the neck and pegbox on the same +Z playing plane as the soundboard.
  // The old neck sat behind the face, which made the strings look suspended
  // above the fingerboard at gallery scale.
  const neckZ = 0.045;
  b.add('neck', box([0.07, headBottom - neckBottom, 0.045], [0, (headBottom + neckBottom) / 2, neckZ]), 'wood', { shade: 1.05 });
  const fretMarks: BufferGeometry[] = [];
  for (const t of [0.22, 0.34, 0.46, 0.58, 0.7, 0.82]) fretMarks.push(box([0.085, 0.009, 0.008], [0, neckBottom + t * (headBottom - neckBottom), 0.053]));
  b.add('frets', combine(fretMarks), 'strings', { shade: 0.9 });

  const headShape: Point2[] = p.head === 'dragon'
    ? [[-0.045, 0], [0.045, 0], [0.075, 0.08], [0.12, 0.12], [0.085, 0.18], [0.03, 0.23], [0.06, 0.31], [0, 0.35], [-0.06, 0.31], [-0.03, 0.23], [-0.085, 0.18], [-0.12, 0.12], [-0.075, 0.08]]
    : [[-0.055, 0], [0.055, 0], [0.06, 0.28], [-0.07, 0.31]];
  const head = extrudeFront(headShape, 0.06);
  head.translate(0, headBottom, 0.04);
  b.add('pegbox', head, p.head === 'dragon' ? 'accent' : 'wood', { shade: 0.92 });
  if (p.head === 'dragon') {
    const horns = [rod([-0.04, headBottom + 0.26, 0.04], [-0.095, headBottom + 0.38, 0.04], 0.012, 5), rod([0.04, headBottom + 0.26, 0.04], [0.095, headBottom + 0.38, 0.04], 0.012, 5)];
    b.add('dragon_horns', combine(horns), 'accent');
    b.add('dragon_eye', combine([box([0.018, 0.018, 0.01], [-0.035, headBottom + 0.21, 0.039]), box([0.018, 0.018, 0.01], [0.035, headBottom + 0.21, 0.039])]), 'face');
  }

  // Four side pegs give each string a visible termination on the pegbox.
  // The alternating layout keeps the two pairs readable from the front.
  const pegs: BufferGeometry[] = [];
  const pegPoints: Vector3Tuple[] = [];
  for (let i = 0; i < n; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const y = headBottom + 0.1 + Math.floor(i / 2) * 0.14;
    const pegZ = 0.062;
    const base: Vector3Tuple = [side * 0.052, y, pegZ];
    const tip: Vector3Tuple = [side * 0.108, y, pegZ];
    pegs.push(rod(base, tip, 0.0045, 5, 0.006));
    pegs.push(box([0.024, 0.032, 0.012], [side * 0.116, y, pegZ]));
    pegPoints.push([side * 0.052, y, pegZ]);
  }
  b.add('tuning_pegs', combine(pegs), 'wood', { shade: 0.82 });
  b.add('nut', box([0.11, 0.012, 0.012], [0, headBottom + 0.17, 0.061]), 'face', { shade: 1.05 });

  const tailPins: BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const u = n === 2 ? i - 0.5 : i / (n - 1) - 0.5;
    const x = u * 0.13;
    const tail: Vector3Tuple = [x, 0.04, 0.068];
    const neck: Vector3Tuple = [x * 0.9, neckBottom, 0.065];
    const nut: Vector3Tuple = [x * 0.75, headBottom + 0.17, 0.065];
    const peg = pegPoints[Math.min(i, pegPoints.length - 1)]!;
    const stringName = `string_${i + 1}`;
    b.add(`${stringName}_tail`, rod(tail, neck, 0.0018, 4), 'strings');
    b.add(`${stringName}_neck`, rod(neck, nut, 0.0018, 4), 'strings');
    b.add(`${stringName}_peg`, rod(nut, peg, 0.0018, 4), 'strings');
    tailPins.push(rod([x, 0.04, 0.06], [x, 0.04, 0.072], 0.0035, 4));
  }
  b.add('tail_pins', combine(tailPins), 'strings', { shade: 0.82 });
  b.centerOnGround({ x: false, z: false });
  return b.finish({
    assetId: meta.id,
    params: p,
    courseLayout: { courses: n, stringsPerCourse: 1, totalStrings: n },
  });
}

export default createAsset;
