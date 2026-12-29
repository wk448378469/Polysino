/**
 * Evenki cradle (额莫贺): a long oval tray bent at the middle so the head end
 * rises at 45 degrees, with embroidered cloth instead of a board under the head.
 * Cultural notes and sources: ./culture.md
 *
 * Meters, Y up, origin at bottom-center. The foot end faces +Z, the raised head
 * end is at -Z. Surfaces are laid out flat as (x, u, h) and folded by `at()`.
 */
import { BufferAttribute, BufferGeometry, OctahedronGeometry, type Vector3Tuple } from 'three';
import {
  AssetBuilder,
  combine,
  defineParams,
  extrudeFront,
  loft,
  resolveParams,
  rod,
  type AssetMeta,
  type Localized,
  type ParamValues,
  type Point2,
} from '@polysino/core';

export const meta: AssetMeta = {
  id: 'evenki-cradle',
  version: '0.2.0',
  category: 'household',
  ethnicGroups: ['evenki'],
  name: { zh: '鄂温克族摇篮', en: 'Evenki cradle' },
  summary: {
    zh: '鄂温克语音译「额莫贺」。长圆形浅槽，从中部折起约 45 度，让婴儿半躺；头枕处不用木板，绷一块绣花布。可以挂在房梁、撮罗子的横杆或树上悠荡，迁徙时由驯鹿驮着走。头部背面挂兽骨、鹰爪和野猪獠牙，两侧垂彩色串珠。',
    en: 'A long oval tray bent upward at about 45 degrees from the middle, so the baby half reclines; under the head there is no board but a panel of embroidered cloth. It hangs from a roof beam, a lodge pole or a tree, and rides on a reindeer when the camp moves. Bones, eagle claws and boar tusks hang behind the head, strings of colored beads at its sides.',
  },
  tags: ['cradle', 'child', 'wood', 'birch-bark', 'hanging', 'nomadic'],
  dimensions: [0.373, 0.334, 0.845],
  triangleBudget: 2000,
  license: 'CC-BY-4.0',
};

export const params = defineParams({
  form: {
    type: 'choice',
    default: 'wood',
    options: ['wood', 'birch'],
    optionLabels: {
      wood: { zh: '木摇篮', en: 'Wooden' },
      birch: { zh: '桦皮摇篮', en: 'Birch bark' },
    },
    affects: 'geometry',
    label: { zh: '形制', en: 'Type' },
    describe: {
      zh: '木摇篮用山丁树或红柳木制成，头枕处绷绣花布；使鹿鄂温克人用桦树皮折成，里面蒙涂有红、褐、黑色的驯鹿皮。',
      en: 'Wooden ones are made of crab apple or willow, with embroidered cloth at the head; the reindeer-herding Evenki fold theirs from birch bark and line it with reindeer hide painted red, brown and black.',
    },
  },
  width: {
    type: 'range',
    default: 0.35,
    min: 0.26,
    max: 0.36,
    step: 0.01,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '宽', en: 'Width' },
    describe: {
      zh: '地方志记为约 35 厘米；鄂温克博物馆的一件农区摇篮宽 26 厘米。',
      en: 'The regional gazetteer gives about 35 cm; a farming-area cradle in the Ewenki Museum is 26 cm wide.',
    },
  },
  wall: {
    type: 'range',
    default: 0.08,
    min: 0.055,
    max: 0.09,
    step: 0.005,
    unit: 'm',
    affects: 'geometry',
    label: { zh: '边高', en: 'Side height' },
    describe: { zh: '四周边框的高度；地方志记为约 8 厘米，博物馆的一件为 5.5 厘米。', en: 'Height of the rim: about 8 cm in the gazetteer, 5.5 cm on the museum piece.' },
  },
  angle: {
    type: 'range',
    default: 45,
    min: 30,
    max: 50,
    step: 1,
    unit: '°',
    affects: 'geometry',
    label: { zh: '折起角度', en: 'Bend angle' },
    describe: { zh: '头部一段抬起的角度；记载为 45 度。', en: 'How steeply the head section rises; recorded as 45 degrees.' },
  },
  hoop: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '半圆撑杆', en: 'Hoop' },
    describe: { zh: '装在上半部的半圆形细木杆，把夏天的薄布或冬天的皮子撑离婴儿的脸。', en: 'A thin half-round rod that keeps the summer cloth or winter hide off the baby’s face.' },
  },
  charms: {
    type: 'toggle',
    default: true,
    affects: 'geometry',
    label: { zh: '骨饰与串珠', en: 'Bones and beads' },
    describe: { zh: '头部背面挂的鸡腿骨、鹰爪、野猪獠牙，和左右各三条彩色串珠。', en: 'Fowl leg bones, eagle claws and boar tusks behind the head, with three bead strings on each side.' },
  },
  rope: {
    type: 'toggle',
    default: false,
    affects: 'geometry',
    label: { zh: '挂绳', en: 'Hanging rope' },
    describe: { zh: '房梁上垂下的狍脖皮绳，两端的铜环钩住摇篮头尾的皮绳环。', en: 'The roe-deer hide rope from the roof beam; brass rings at its ends hook the loops at the head and foot.' },
  },
  woodColor: {
    type: 'color',
    default: '#a9713f',
    label: { zh: '木料', en: 'Wood' },
    describe: { zh: '木摇篮的槽身和撑杆。', en: 'Body of the wooden cradle, and the hoop.' },
  },
  barkColor: {
    type: 'color',
    default: '#cda873',
    label: { zh: '桦树皮', en: 'Birch bark' },
    describe: { zh: '桦皮摇篮的槽身。', en: 'Body of the birch-bark cradle.' },
  },
  clothColor: {
    type: 'color',
    default: '#e6dcc4',
    label: { zh: '布与驯鹿皮', en: 'Cloth and hide' },
    describe: { zh: '头枕处的绣花布、绑带；桦皮摇篮里蒙的驯鹿皮。', en: 'Embroidered head panel and swaddling band; the reindeer-hide lining of the bark cradle.' },
  },
  redColor: {
    type: 'color',
    default: '#b4382c',
    label: { zh: '红色', en: 'Red' },
    describe: { zh: '绣线、彩绘和串珠里的红色。', en: 'Red of the embroidery, painting and beads.' },
  },
  greenColor: {
    type: 'color',
    default: '#3f7a55',
    label: { zh: '绿色', en: 'Green' },
    describe: { zh: '绣线和串珠里的绿色。', en: 'Green of the embroidery and beads.' },
  },
  leatherColor: {
    type: 'color',
    default: '#6b4a30',
    label: { zh: '皮绳', en: 'Thongs' },
    describe: { zh: '皮绳、挂绳，以及彩绘里的褐色。', en: 'Hide thongs and rope, and the brown of the painting.' },
  },
});

export type EvenkiCradleParams = ParamValues<typeof params>;

export const presets = {
  wooden: {},
  birchBark: { form: 'birch', charms: false },
  hanging: { rope: true },
  narrow: { width: 0.26, wall: 0.055, woodColor: '#8a5a35' },
} satisfies Record<string, Partial<EvenkiCradleParams>>;

export const presetLabels: Record<keyof typeof presets, Localized> = {
  wooden: { zh: '木摇篮', en: 'Wooden' },
  birchBark: { zh: '桦皮摇篮', en: 'Birch bark' },
  hanging: { zh: '挂起来', en: 'Hanging' },
  narrow: { zh: '农区窄式', en: 'Narrow farm type' },
};

export function createAsset(input: Partial<EvenkiCradleParams> = {}) {
  const p = resolveParams(params, input);
  const wood = p.form === 'wood';
  const b = new AssetBuilder(meta.id)
    .zone('wood', p.woodColor)
    .zone('bark', p.barkColor)
    .zone('cloth', p.clothColor)
    .zone('red', p.redColor)
    .zone('green', p.greenColor)
    .zone('leather', p.leatherColor)
    .zone('bone', '#e9e1cd')
    .zone('metal', '#b08a3e');
  const body = wood ? 'wood' : 'bark';

  const L = 0.9; // measured along the floor
  const HEAD = 0.33; // raised section
  const F = L - HEAD;
  const hw = p.width / 2;
  const T = 0.01;
  const th = (p.angle * Math.PI) / 180;
  const [c, s] = [Math.cos(th), Math.sin(th)];
  const k = Math.tan(th / 2);
  /** Fold the flat layout: x across, u from foot to head, h above the floor. */
  const at = (x: number, u: number, h: number): Vector3Tuple => {
    const d = u - F;
    if (Math.abs(d) < 1e-6) return [x, h, h * k]; // miter at the bend
    if (d < 0) return [x, h, -d + 0];
    return [x, d * s + h * c, -d * c + h * s];
  };
  const fold = (g: BufferGeometry, h: number) => {
    const pos = g.getAttribute('position');
    for (let i = 0; i < pos.count; i++) pos.setXYZ(i, ...at(pos.getX(i), pos.getY(i), h + pos.getZ(i)));
    return g;
  };
  const panel = (pts: readonly Point2[], t: number, h: number) => fold(extrudeFront(pts, t), h);

  // Plan outline: an oval with long straight sides, foot end narrower.
  const half: Point2[] = [
    [0, 0],
    [hw * 0.5, 0.018],
    [hw * 0.84, 0.085],
    [hw * 0.95, 0.2],
    [hw, F],
    [hw, L - 0.13],
    [hw * 0.82, L - 0.045],
    [hw * 0.45, L - 0.006],
    [0, L],
  ];
  const outline: Point2[] = [...half, ...half.slice(1, -1).reverse().map(([x, u]): Point2 => [-x, u])];
  // Rim: inner and outer walls, joined top and bottom, folded with the floor.
  {
    const n = outline.length;
    const verts: number[] = [];
    const idx: number[] = [];
    const shrink = ([x, u]: Point2): Point2 => [x * (1 - T / hw), F + (u - F) * (u < F ? 1 - T / F : 1 - T / HEAD)];
    for (const q of outline) {
      const i = shrink(q);
      for (const [v, h] of [[q, 0], [q, p.wall], [i, p.wall], [i, 0]] as const) verts.push(...at(v[0], v[1], h));
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      for (let e = 0; e < 4; e++) {
        const f = (e + 1) % 4;
        const [a, d, g, h] = [i * 4 + e, j * 4 + e, j * 4 + f, i * 4 + f];
        idx.push(a, d, g, a, g, h);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(verts), 3));
    g.setIndex(idx);
    b.add('rim', g, body);
  }
  const within = (u0: number, u1: number): Point2[] => {
    const xAt = (u: number) => {
      for (let i = 1; i < half.length; i++) {
        const [[xa, ua], [xb, ub]] = [half[i - 1]!, half[i]!];
        if (u <= ub) return xa + ((xb - xa) * (u - ua)) / (ub - ua);
      }
      return 0;
    };
    const us = [u0, ...half.map(([, u]) => u).filter((u) => u > u0 + 1e-6 && u < u1 - 1e-6), u1];
    const right = us.map((u): Point2 => [Math.max(0, xAt(u) - T * 0.5), u]);
    return [...right, ...[...right].reverse().filter(([x]) => x > 0).map(([x, u]): Point2 => [-x, u])];
  };
  const e = 0.0005;
  const headU = wood ? F + 0.12 : L - 0.004; // where the board stops and the cloth begins
  b.add('floor_board', panel(within(0.004, F - e), T, T / 2), body, { shade: 0.9 });
  b.add('back_board', panel(within(F + e, headU), T, T / 2), body, { shade: 0.95 });

  if (wood) {
    b.add('head_cloth', panel(within(headU + e, L - 0.004), 0.005, 0.005), 'cloth');
    // Embroidery: a butterfly between cloud scrolls, in red, green and black.
    const m = headU + (L - headU) * 0.5;
    const leaf = (x: number, u: number, a: number, r: number, w: number) =>
      panel(
        ([[0, 0], [r * 0.6, -w], [r, 0], [r * 0.6, w]] as const).map(([i, j]): Point2 => [
          x + i * Math.cos(a) - j * Math.sin(a),
          u + i * Math.sin(a) + j * Math.cos(a),
        ]),
        0.002,
        0.0085,
      );
    b.add('embroidery_wings', combine([0.5, Math.PI - 0.5].map((a) => leaf(0, m, a, 0.062, 0.02))), 'red');
    b.add(
      'embroidery_lower_wings',
      combine([-0.6, Math.PI + 0.6].map((a) => leaf(0, m, a, 0.045, 0.014))),
      'green',
    );
    b.add('embroidery_body', leaf(0, m - 0.028, Math.PI / 2, 0.062, 0.005), 'leather', { shade: 0.4 });
    b.add(
      'embroidery_clouds',
      combine([-1, 1].flatMap((sx) => [0, 1, 2].map((i) => leaf(sx * hw * 0.62, m - 0.02, Math.PI / 2 + (i - 1) * 0.9, 0.036, 0.008)))),
      'green',
      { shade: 0.85 },
    );
  } else {
    // Reindeer-hide lining with painted bands.
    b.add('hide_lining_floor', panel(within(0.02, F - e).map(([x, u]): Point2 => [x * 0.93, u]), 0.006, T + 0.003), 'cloth');
    b.add('hide_lining_back', panel(within(F + e, L - 0.02).map(([x, u]): Point2 => [x * 0.93, u]), 0.006, T + 0.003), 'cloth');
    (['red', 'leather', 'leather'] as const).forEach((z, i) => {
      const u = F + 0.2 + i * 0.026;
      const w = hw * 0.8;
      b.add(`painted_band_${i + 1}`, panel([[-w, u], [w, u], [w, u + 0.014], [-w, u + 0.014]], 0.002, T + 0.0068), z, {
        shade: i === 2 ? 0.4 : 1,
      });
    });
  }

  // Swaddling: a thong threaded through holes along each side hangs inside in
  // slack loops, and wide cloth bands are tied from loop to loop.
  const holes = [0.15, 0.26, 0.37, 0.48];
  const sideX = (u: number) => {
    const i = Math.max(1, half.findIndex(([, v]) => v >= u));
    const [[xa, ua], [xb, ub]] = [half[i - 1]!, half[i]!];
    return xa + ((xb - xa) * (u - ua)) / (ub - ua) - T / 2;
  };
  const loops = holes.slice(1).map((u, i) => (u + holes[i]!) / 2);
  const slack = 0.032;
  b.add(
    'thongs',
    combine([-1, 1].map((sx) => loft(
      holes.flatMap((u, i): Vector3Tuple[] => {
        const hole = at(sx * sideX(u), u, p.wall * 0.8);
        const m = loops[i];
        if (m === undefined) return [hole];
        const x = sx * (sideX(m) - slack);
        return [hole, at(x, m - 0.028, p.wall * 0.62), at(x, m + 0.028, p.wall * 0.62)];
      }).map((q) => ({ at: q, rx: 0.0035, ry: 0.0035 })),
      { sides: 4, side: [0, 1, 0] },
    ))),
    'leather',
  );
  b.add(
    'swaddling_band',
    combine(loops.map((u) => {
      const w = sideX(u) - slack + 0.004;
      return loft(
        [-1, -0.8, -0.45, 0, 0.45, 0.8, 1].map((x) => ({ at: at(x * w, u, p.wall * 0.62 + 0.034 * (1 - x * x)), rx: Math.abs(x) === 1 ? 0.014 : 0.023, ry: 0.0016 })),
        { side: [0, 0, 1], rect: true },
      );
    })),
    'cloth',
    { shade: 0.92 },
  );

  // Loops at the head and foot ends, for hanging.
  const loop = (u: number, out: number, up: number) => {
    const pts: Vector3Tuple[] = [];
    const base = at(0, u, p.wall * 0.7);
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI;
      pts.push([Math.cos(a) * 0.04, base[1] + Math.sin(a) * up, base[2] + Math.sin(a) * out]);
    }
    return loft(pts.map((q) => ({ at: q, rx: 0.004, ry: 0.004 })), { sides: 4, side: [0, 0, 1] });
  };
  b.add('end_loops', combine([loop(0.004, 0.03, 0.06), loop(L - 0.004, -0.05, 0.06)]), 'leather');

  if (p.hoop) {
    const u = F + 0.06;
    const R = hw - T * 0.5;
    const pts = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 8) * Math.PI;
      return at(R * Math.cos(a), u, p.wall * 0.5 + Math.sin(a) * (R * 0.95 + p.wall * 0.5));
    });
    b.add('hoop', loft(pts.map((q) => ({ at: q, rx: 0.005, ry: 0.005 })), { sides: 5, side: [0, 0, 1] }), 'wood', { shade: 0.85 });
  }

  if (p.charms) {
    const bones: BufferGeometry[] = [];
    const tusks: BufferGeometry[] = [];
    // Strung across the back from side to side of the rim.
    const y = at(0, L - 0.05, 0.0005);
    const reach = hw * 0.8;
    b.add('charm_cord', rod([-reach, y[1], y[2]], [reach, y[1], y[2]], 0.003, 4), 'leather');
    for (let i = 0; i < 7; i++) {
      const x = ((i - 3) / 3) * hw * 0.5;
      const z = y[2] - 0.004;
      if (i === 1 || i === 5) {
        const dir = i === 1 ? 1 : -1;
        tusks.push(
          loft(
            [[0, 0, 0.006], [0.004, -0.03, 0.0055], [0.014, -0.055, 0.004], [0.028, -0.07, 0.0008]].map(([dx, dy, r]) => ({
              at: [x + dir * dx!, y[1] + dy!, z],
              rx: r!,
              ry: r!,
            })),
            { sides: 5, side: [0, 0, 1] },
          ),
        );
      } else if (i === 3) {
        for (const t of [-1, 0, 1]) tusks.push(rod([x, y[1], z], [x + t * 0.014, y[1] - 0.045, z + (t ? 0 : -0.006)], 0.004, 4, 0.0006));
      } else {
        bones.push(rod([x, y[1], z], [x, y[1] - 0.055, z], 0.0032, 5));
        bones.push(rod([x, y[1] - 0.052, z], [x, y[1] - 0.064, z], 0.0052, 5));
      }
    }
    b.add('leg_bones', combine(bones), 'bone');
    b.add('claws_and_tusks', combine(tusks), 'bone', { shade: 0.72 });
    const beads: Record<'red' | 'green' | 'bone', BufferGeometry[]> = { red: [], green: [], bone: [] };
    const zones = ['red', 'bone', 'green'] as const;
    for (const sx of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const o = at(sx * (hw + 0.005), L - 0.2 + j * 0.026, p.wall * 0.5);
        for (let i = 0; i < 6; i++) {
          const g = new OctahedronGeometry(0.0065, 0);
          g.translate(o[0], o[1] - i * 0.0115, o[2]);
          beads[zones[(i + j) % 3]!].push(g);
        }
      }
    }
    for (const z of zones) b.add(`beads_${z}`, combine(beads[z]), z);
  }

  if (p.rope) {
    const foot = at(0, 0.004, p.wall * 0.7);
    const head = at(0, L - 0.004, p.wall * 0.7);
    const a: Vector3Tuple = [0, foot[1] + 0.06, foot[2] + 0.03];
    const z: Vector3Tuple = [0, head[1] + 0.06, head[2] - 0.05];
    const top: Vector3Tuple = [0, 1.15, (a[2] + z[2]) / 2];
    const rings: BufferGeometry[] = [];
    for (const q of [a, z]) {
      const pts = Array.from({ length: 9 }, (_, i): Vector3Tuple => {
        const t = (i / 8) * Math.PI * 2;
        return [0, q[1] + 0.018 + Math.cos(t) * 0.02, q[2] + Math.sin(t) * 0.02];
      });
      rings.push(loft(pts.map((v) => ({ at: v, rx: 0.0035, ry: 0.0035 })), { sides: 4, side: [1, 0, 0] }));
    }
    b.add('hook_rings', combine(rings), 'metal');
    b.add(
      'hanging_rope',
      combine([a, z].map((q) => rod([0, q[1] + 0.036, q[2]], top, 0.006, 5))),
      'leather',
      { shade: 1.2 },
    );
  }

  b.centerOnGround();
  return b.finish({ assetId: meta.id, params: p });
}

export default createAsset;
