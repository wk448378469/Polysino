/**
 * Miao silver collar: interlaced wire hoops with a hinged clasp, or a set of
 * nested flat crescents closed by a bar, or one broad crescent edged with
 * coiled wire. Sources: ./culture.md
 */
import { Mesh, type BufferGeometry, type Vector3Tuple } from 'three';
import { band, section } from '../silverwork.ts';
import { AssetBuilder, combine, defineParams, lathe, loft, quadMesh, resolveParams, ring, rod, spiral, triMesh, type AssetMeta, type Localized, type ParamValues } from '@polysino/core';

export const meta: AssetMeta = {
  id: 'miao-silver-collar', version: '0.5.0', category: 'adornment', ethnicGroups: ['miao'],
  name: { zh: '苗族银项圈', en: 'Miao silver collar' },
  summary: {
    zh: '苗族盛装中的颈饰。前半圈的银线交错旋扭，两侧逐渐收束成缠丝，在颈后用活扣相接。有的项圈还会和压领、银链、银锁一起佩戴。另有一种是几片月牙形的银片，一片套一片，由小到大排开。还有一种是一片宽月牙，外沿镶着一圈银丝盘成的圆花。这里专门表现项圈本身，不把它做成一套服装。',
    en: 'A neck ornament worn with Miao full dress. Twisted silver strands meet wrapped wire on either side and a clasp at the back. Another kind sets flat silver crescents one outside the next, and a third edges one broad crescent with coils of silver wire. Collars may be worn with chest pieces, chains and locks, while this model keeps the collar itself in view.',
  },
  tags: ['adornment', 'silver', '银饰', 'neck', 'full dress', 'guizhou', 'yunnan'],
  dimensions: [0.278, 0.266, 0.031], triangleBudget: 2000, license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice', default: 'twisted', options: ['twisted', 'crescents', 'spirals'], affects: 'geometry',
    label: { zh: '款式', en: 'Form' },
    optionLabels: { twisted: { zh: '绞丝圈', en: 'Twisted wire' }, crescents: { zh: '月牙排圈', en: 'Nested crescents' }, spirals: { zh: '银丝盘花', en: 'Wire spirals' } },
    describe: { zh: '银线绞成的圆圈，一片套一片的月牙银片，或一片宽月牙外沿镶一圈银丝盘花。', en: 'A hoop of twisted wire, flat crescents nested one outside the next, or one broad crescent edged with coils of wire.' },
  },
  innerCircumference: {
    type: 'range', default: 0.68, min: 0.46, max: 0.82, step: 0.01, unit: 'm', affects: 'geometry',
    label: { zh: '内周长', en: 'Inner circumference' },
    describe: { zh: '内圈周长；绞丝圈的馆藏例约 68 厘米，月牙排圈约 48 厘米，实际佩戴因地区和层数而异。', en: 'Inner circumference; about 68 cm on one twisted museum example and 48 cm on one with crescents, while wear varies by region and layers.' },
  },
  coils: {
    type: 'range', default: 3, min: 1, max: 5, step: 1, affects: 'geometry',
    label: { zh: '股数或片数', en: 'Strands or crescents' },
    describe: { zh: '前半部交错的银线股数。只用一股时，是一根方银条自己绞成螺旋。月牙排圈则是银片的片数。银丝盘花只有一片，不受影响。', en: 'Interlaced wire strands in the front half. A single strand is one square bar twisted on itself. On the nested crescents, the number of plates. The form with wire spirals always has one.' },
  },
  pendant: {
    type: 'choice', default: 'plain', options: ['plain', 'bell'], affects: 'geometry',
    optionLabels: { plain: { zh: '无坠', en: 'No pendant' }, bell: { zh: '带小铃', en: 'With small bell' } },
    label: { zh: '前坠', en: 'Pendant' },
    describe: { zh: '在前半圈中点挂一枚小铃，作为搭配示意。', en: 'Suspend an optional illustrative bell from the front of the collar.' },
  },
  silverColor: {
    type: 'color', default: '#d7dde0', label: { zh: '银色', en: 'Silver' },
    describe: { zh: '银线和活扣的颜色。', en: 'Color of the wire and clasp.' },
  },
  shadowColor: {
    type: 'color', default: '#78848a', label: { zh: '暗部', en: 'Shaded silver' },
    describe: { zh: '交错银线内侧的较暗颜色。', en: 'A darker shade between the interlaced strands.' },
  },
  bellColor: {
    type: 'color', default: '#bf974e', label: { zh: '铃色', en: 'Bell' },
    describe: { zh: '小铃的暖色金属色。', en: 'Warm metal for the small bell.' },
  },
});

export type MiaoSilverCollarParams = ParamValues<typeof params>;

export const presets = {
  three: {},
  rope: { coils: 1, innerCircumference: 0.58 },
  five: { coils: 5, innerCircumference: 0.74 },
  crescents: { form: 'crescents', coils: 5, innerCircumference: 0.48, silverColor: '#a9adae', shadowColor: '#5f6668' },
  spirals: { form: 'spirals', innerCircumference: 0.48, silverColor: '#b9bdbd', shadowColor: '#565d5f' },
  bell: { pendant: 'bell', silverColor: '#c4ccd0' },
} satisfies Record<string, Partial<MiaoSilverCollarParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  three: { zh: '三股', en: 'Three strands' },
  rope: { zh: '绳项圈', en: 'Twisted bar' },
  five: { zh: '五股', en: 'Five strands' },
  crescents: { zh: '月牙排圈', en: 'Nested crescents' },
  spirals: { zh: '银丝盘花', en: 'Wire spirals' },
  bell: { zh: '小铃', en: 'Bell pendant' },
};

/** A small bell on a loop, hung from an edge whose lowest point is at height y. */
function hangBell(b: AssetBuilder, y: number, z: number) {
  b.add('bell_loop', ring(2.6, 4.6, -1.1, 1.1, 10).rotateZ(Math.PI / 2).translate(0, y - 1.2, z), 'polished_silver');
  b.add('bell', lathe([[0, -23], [5, -22], [11, -16], [12, -10], [8, -4], [3, 0], [0, 0]], 8).translate(0, y - 5.2, z), 'bell');
}

/** One broad crescent edged with eleven flat coils of wire, drawn standing up in millimetres. */
function spirals(b: AssetBuilder, bell: boolean, circumference: number) {
  const END = 134, D = Math.PI / 180, STEPS = 22, R = 74, DROP = 26, OUT = 115.5;
  // The outer edge is a larger circle set lower, so the plate is broad at the breast and narrow at the neck.
  const width = (deg: number) => {
    const c = Math.cos(deg * D), far = DROP * c + Math.sqrt(DROP * DROP * c * c + OUT * OUT - DROP * DROP), t = Math.max(0, (Math.abs(deg) - 108) / (END - 108));
    return (far - R) * (1 - t) + 9 * t;
  };
  const at = (deg: number, v: number, z: number): Vector3Tuple => { const r = R + width(deg) * v; return [Math.sin(deg * D) * r, -Math.cos(deg * D) * r, z]; };
  // A raised rim, a hollow inside it and a flat, lifted middle that carries the chasing.
  const TOP = 5, cross = [[0, 0], [.03, 3], [.1, 1.8], [.24, TOP], [.76, TOP], [.9, 1.8], [.97, 3], [1, 0], [.5, -.8]] as const, n = cross.length;
  const rows = Array.from({ length: STEPS + 1 }, (_, i) => cross.map(([v, z]) => at(END * (2 * i / STEPS - 1), v, z)));
  const cap = (q: Vector3Tuple[]) => q.map((a, j) => [[0, 0, 0].map((_, k) => q.reduce((m, e) => m + e[k]! / n, 0)) as Vector3Tuple, a, q[(j + 1) % n]!]);
  b.add('crescent', combine([
    quadMesh(rows.slice(1).flatMap((next, i) => next.map((_, j) => { const m = (j + 1) % n; return [rows[i]![j]!, rows[i]![m]!, next[m]!, next[j]!]; }))),
    triMesh([...cap(rows[STEPS]!), ...cap([...rows[0]!].reverse())]),
  ]), 'polished_silver');

  // Coils of wire, largest at the bottom, each caught on the outer rim.
  const sizes = [[0, 34], [27, 33.5], [54, 32], [79, 29.5], [102.5, 27.5], [124.5, 24]] as const;
  const discs: BufferGeometry[] = [], wires: BufferGeometry[] = [];
  for (const [deg, r] of sizes) for (const s of deg ? [-1, 1] : [1]) {
    const far = OUT + r - 2.4, x = s * Math.sin(deg * D) * far, y = -DROP - Math.cos(deg * D) * far;
    // A corner points at the crescent.
    discs.push(lathe([[0, 0], [r, 0], [r, 2.4], [0, 2.4]], 10).rotateX(Math.PI / 2).rotateZ(Math.PI / 2 + s * deg * D).translate(x, y, 0));
    const path = spiral(0, 0, 1.5, r - 2.6, s * deg * D, 2.7, 23).map(([a, c]) => [s * a, c] as const);
    wires.push(quadMesh(path.slice(1).map(([a, c], i) => {
      const [a0, c0] = path[i]!, l0 = Math.hypot(a0, c0), l1 = Math.hypot(a, c), w = 1.15, p = (u: number, v: number, l: number, k: number): Vector3Tuple => [x + u * (1 + k * w / l), y + v * (1 + k * w / l), 2.7];
      const q = [p(a0, c0, l0, -1), p(a0, c0, l0, 1), p(a, c, l1, 1), p(a, c, l1, -1)];
      return s > 0 ? q : q.reverse();
    })));
  }
  b.add('wire_discs', combine(discs), 'polished_silver', { shade: .94 });
  b.add('disc_coils', combine(wires), 'shadow');

  // Chasing: a round boss with flames in the middle and rows of scales on both sides.
  const marks: Vector3Tuple[][] = [], c = -R - width(0) / 2, z = TOP + .35;
  const dot = (a: number, r: number): Vector3Tuple => [Math.cos(a) * r, c + Math.sin(a) * r, z];
  for (let i = 0; i < 14; i++) { const [a, e] = [i * Math.PI / 7, (i + 1) * Math.PI / 7]; marks.push([dot(a, 9.6), dot(a, 11.4), dot(e, 11.4)], [dot(a, 9.6), dot(e, 11.4), dot(e, 9.6)]); }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; marks.push([dot(a, 0), dot(a, 7.2), dot(a + Math.PI / 4, 3)], [dot(a, 0), dot(a + Math.PI / 4, 3), dot(a + Math.PI / 2, 7.2)]); }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; marks.push([dot(a - .2, 12.6), dot(a + .14, 17), dot(a + .2, 12.6)]); }
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) for (const row of i % 2 ? [.38, .62] : [.5]) {
    const deg = 22 + i * 7.5, q = (e: number, v: number): Vector3Tuple => at(s * (deg + e), row + v, z);
    const [a, m, d, h] = [q(5, -.11), q(0, 0), q(5, .11), q(2.4, 0)];
    marks.push(s < 0 ? [a, h, m] : [a, m, h], s < 0 ? [m, h, d] : [m, d, h]);
  }
  b.add('chased_marks', triMesh(marks), 'shadow');

  // Behind the neck a flat strip with three cones hooks onto a stud at each tip.
  const [ex, ey] = at(END - 2.5, .5, 0);
  b.add('end_studs', combine([-1, 1].map(s => rod([s * ex, ey, -5], [s * ex, ey, 8], 2.6, 7))), 'polished_silver', { shade: .85 });
  const strip = ([[-ex, 0], [-ex * .8, 11], [-ex * .4, 19], [0, 21.5], [ex * .4, 19], [ex * .8, 11], [ex, 0]] as const).map(([x, y]): Vector3Tuple => [x, ey + y, 1.5]);
  b.add('closing_bar', loft(strip.map(q => ({ at: q, rx: 4.6, ry: .9 })), { rect: true, side: [0, 0, 1] }), 'polished_silver', { shade: .88 });
  b.add('spiral_cones', combine([-1, 0, 1].map(k => lathe([[0, 0], [6, 0], [4, 4], [3.6, 6.6], [0, 13]], 6).rotateZ(-k * .5).translate(k * ex * .58, ey + (k ? 14.6 : 21.4), 1.5))), 'polished_silver');
  b.add('wire_scrolls', combine([-1, 1].flatMap(s => [
    rod([s * ex, ey, 6.5], [s * (ex + 12), ey + 2, 6.5], 1, 5),
    ring(1.8, 4, -1, 1, 6).rotateX(Math.PI / 2).translate(s * (ex + 14.5), ey + 3.5, 6.5),
  ])), 'polished_silver', { shade: .9 });
  if (bell) hangBell(b, -DROP - OUT - 65.6, 1.2);
  let girth = 2 * ex;
  for (let i = 0; i < STEPS; i++) { const [a, e] = [rows[i]![0]!, rows[i + 1]![0]!]; girth += Math.hypot(a[0] - e[0], a[1] - e[1]); }
  b.scale(circumference / girth);
}

/** Flat crescents that meet at a stud on each side of the neck, drawn standing up in millimetres. */
function crescents(b: AssetBuilder, count: number, bell: boolean, circumference: number) {
  const END = 150, D = Math.PI / 180, STEPS = 20, smooth = (t: number) => t * t * (3 - 2 * t), mix = (a: number, c: number, t: number) => a + (c - a) * t;
  // Distance of edge k from the centre: wide apart at the breast, together at the ends.
  const edge = (k: number, deg: number) => {
    const a = Math.abs(deg), side = 77 + 10 * k;
    return a < 90 ? mix(67 + 16.6 * k, side, Math.sin(a * D) ** 2) : mix(side, 80, smooth((a - 90) / (END - 90)));
  };
  const width = (deg: number) => { const a = Math.abs(deg); return a < 90 ? mix(17.4, 10.2, Math.sin(a * D) ** 2) : mix(10.2, 3.4, Math.min(1, (a - 90) / 32) ** .7); };
  const depth = (k: number, deg: number) => mix(-k, ((count - 1) / 2 - k) * 3, smooth(Math.max(0, Math.abs(deg) - 80) / (END - 80)));
  const at = (deg: number, r: number, z: number): Vector3Tuple => [Math.sin(deg * D) * r, -Math.cos(deg * D) * r, z];
  const face = (k: number, deg: number, v: number, lift = 0) => at(deg, edge(k, deg) + width(deg) * v, depth(k, deg) + mix(1.7, 2.6, width(deg) / 17.4) + lift);
  for (const odd of [0, 1]) {
    const plates = [];
    for (let k = odd; k < count; k += 2) {
      const rows = Array.from({ length: STEPS + 1 }, (_, i) => {
        const deg = END * (2 * i / STEPS - 1), r = edge(k, deg), w = width(deg), z = depth(k, deg);
        return [at(deg, r, z), face(k, deg, .22), face(k, deg, .78), at(deg, r + w, z), at(deg, r + w / 2, z - 1)];
      });
      const cap = (q: Vector3Tuple[]) => [1, 2, 3].map(j => [q[0]!, q[j]!, q[j + 1]!]);
      plates.push(quadMesh(rows.slice(1).flatMap((next, i) => next.map((_, j) => { const m = (j + 1) % 5; return [rows[i]![j]!, rows[i]![m]!, next[m]!, next[j]!]; }))));
      plates.push(triMesh([...cap(rows[STEPS]!), ...cap([...rows[0]!].reverse())]));
    }
    if (plates.length) b.add(odd ? 'crescents_alternate' : 'crescents', combine(plates), 'polished_silver', { shade: odd ? .92 : 1 });
  }
  // Chased marks: a small flower in the middle of each plate and a pair of bars on either side.
  const marks: Vector3Tuple[][] = [];
  for (let k = 0; k < count; k++) {
    const r = edge(k, 0) + 8.7, z = depth(k, 0) + 2.75;
    for (let i = 0; i < 4; i++) {
      const [c, d] = [Math.round(Math.cos(i * Math.PI / 2)), Math.round(Math.sin(i * Math.PI / 2))];
      const petal = ([[.5, 0], [2.6, -1.7], [4.8, 0], [2.6, 1.7]] as const).map(([u, v]): Vector3Tuple => [u * c - v * d, -r + u * d + v * c, z]);
      marks.push([petal[0]!, petal[1]!, petal[2]!], [petal[0]!, petal[2]!, petal[3]!]);
    }
    // Laid on the row of vertices at each side, so that they follow the plate.
    for (const s of [-1, 1]) for (const deg of [46, 51]) {
      const lo = (v: number): Vector3Tuple => face(k, s * deg, v, .3), hi = (v: number): Vector3Tuple => face(k, s * deg + 1.2, v, .3);
      marks.push([lo(.25), lo(.75), hi(.75)], [lo(.25), hi(.75), hi(.25)]);
    }
  }
  b.add('chased_marks', triMesh(marks), 'shadow');

  // A stud gathers the ends on each side; wire scrolls curl round it, and the bar hooks on between.
  const [ex, ey] = at(END - 1.5, 81.7, 0), deep = count * 1.5 + 2.5;
  b.add('end_studs', combine([-1, 1].map(s => rod([s * ex, ey, -deep], [s * ex, ey, deep], 2.6, 7))), 'polished_silver', { shade: .85 });
  b.add('wire_scrolls', combine([-1, 1].flatMap(s => ([[7, 3.5, 1], [4, -6.5, -1]] as const).map(([x, y, z]) =>
    ring(3.2, 5.8, -1.1, 1.1, 8).rotateX(Math.PI / 2).translate(s * (ex + x), ey + y, z * (deep - 1.2))))), 'polished_silver', { shade: .9 });
  const bar: Vector3Tuple[] = [[-ex, ey, deep - 1], [-ex * .6, ey + 3.5, 0], [0, ey + 1.5, 0], [ex * .6, ey + 3.5, 0], [ex, ey, deep - 1]];
  b.add('closing_bar', combine(bar.slice(1).map((q, i) => rod(bar[i]!, q, 1.7, 5))), 'polished_silver', { shade: .88 });
  b.add('spiral_cones', combine([-1, 0, 1].map(k => lathe([[0, 0], [6.6, 0], [6.6, 2.6], [4.9, 3.4], [4.9, 6], [3.2, 6.8], [3.2, 9.4], [1.6, 10.2], [0, 15]], 7)
    .translate(k * ex * .6, ey + (k ? 3 : 1), 0))), 'polished_silver');
  if (bell) {
    hangBell(b, -edge(count - 1, 0) - 17.4, depth(count - 1, 0));
  }
  let girth = 2 * ex;
  for (let i = 0; i < 60; i++) { const [a, c] = [at(i * 5 - END, edge(0, i * 5 - END), 0), at(i * 5 + 5 - END, edge(0, i * 5 + 5 - END), 0)]; girth += Math.hypot(a[0] - c[0], a[1] - c[1]); }
  b.scale(circumference / girth);
}

export function createAsset(input: Partial<MiaoSilverCollarParams> = {}) {
  const p = resolveParams(params, input);
  const b = new AssetBuilder(meta.id).zone('polished_silver', p.silverColor).zone('shadow', p.shadowColor).zone('bell', p.bellColor);
  if (p.form === 'crescents') {
    crescents(b, Math.round(p.coils), p.pendant === 'bell', p.innerCircumference);
    b.centerOnGround();
    return b.finish({ assetId: meta.id, params: p });
  }
  if (p.form === 'spirals') {
    spirals(b, p.pendant === 'bell', p.innerCircumference);
    b.centerOnGround();
    return b.finish({ assetId: meta.id, params: p });
  }
  // Work in the XZ plane, then stand the whole assembly up together.
  const strands = Math.round(p.coils);
  // Inner and outer circumferences of 68 and 87 cm leave a band 30 mm thick.
  const spread = strands === 1 ? 0 : Math.sin(Math.PI / strands) * 1.06;
  const core = strands === 1 ? 0 : 15.1 / (1 + spread);
  const wire = strands === 1 ? 8 : core * spread;
  const outer = core + wire;
  const radius = p.innerCircumference * 1000 / (2 * Math.PI) + outer;
  const join = Math.PI / 2;
  const steps = strands === 5 ? 18 : strands === 4 ? 22 : strands === 1 ? 72 : 30;
  const wires = Array.from({ length: strands }, (_, k) => {
    // Keep an inward-facing vertex at the centre, where the loop bears
    // on the wire. Both end caps sit inside the binding sleeves.
    const strand = (a: number, r: number) => {
      if (strands === 1) return Array.from({ length: 4 }, (_, j): Vector3Tuple => {
        const turn = Math.PI - 10 * a - j * Math.PI / 2, d = radius + r * Math.cos(turn);
        return [d * Math.sin(a), r * Math.sin(turn), d * Math.cos(a)];
      });
      const phase = Math.PI + 6 * a + 2 * Math.PI * k / strands;
      const row = section(radius + core * Math.cos(phase), a, r, 6);
      for (const point of row) point[1] += core * Math.sin(phase);
      return row;
    };
    const rows = Array.from({ length: steps + 1 }, (_, i) => strand((i / steps - .5) * Math.PI, wire));
    return band(strand(-join, 0), ...rows, strand(join, 0));
  });
  b.add('interlaced_hoops', combine(wires), 'polished_silver');
  const row = (a: number, r: number) => section(radius, a, r, 7);
  const gap = Math.asin(12 / radius);
  for (const sign of [-1, 1]) {
    const part = sign === 1 ? 'right' : 'left';
    const rows = [
      row(join - .055, 0), row(join - .055, outer + .8), row(join + .04, outer + .8),
      ...Array.from({ length: 19 }, (_, i) => {
        const a = join + .065 + (join - gap - .065) * i / 18;
        return row(a, outer * .72 + (5 - outer * .72) * i / 18 + (i % 2) * 2);
      }),
      row(Math.PI - gap, 0),
    ];
    const wrap = band(...rows);
    if (sign < 0) wrap.rotateZ(Math.PI);
    b.add(part + '_binding', wrap, 'polished_silver', { shade: .92 });
  }
  // The two end lugs meet at different heights on one transverse pin.
  const back = -Math.cos(gap) * radius;
  b.add('rear_clasp', combine([
    rod([-14, 0, back], [0, -2.1, back], 3, 6, 2.1),
    rod([14, 0, back], [0, 2.1, back], 3, 6, 2.1),
  ]), 'shadow');
  b.add('clasp_pin', rod([0, -5, back], [0, 5, back], 2.6, 8), 'polished_silver');
  if (p.pendant === 'bell') {
    // Use the apothem for the bearing surface. A flat inner facet rests
    // against the innermost strand while the rest of the loop hangs free.
    const bore = (outer + 2) / Math.cos(Math.PI / 10);
    const z = radius + 2;
    b.add('bell_loop', ring(bore, bore + 2.6, -1.6, 1.6, 10, Math.PI / 10).rotateZ(Math.PI / 2).translate(0, 0, z), 'polished_silver');
    b.add('bell', lathe([[0, -23], [5, -22], [11, -16], [12, -10], [8, -4], [3, 0], [0, 0]], 8)
      .rotateX(-Math.PI / 2).translate(0, 0, z + outer + 3), 'bell');
  }
  for (const obj of b.group.children) {
    if (obj instanceof Mesh) obj.geometry.rotateX(Math.PI / 2);
  }
  b.scale(.001);
  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
