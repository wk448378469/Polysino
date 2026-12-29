import { Box3, Group, Mesh, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { polygonEave } from '@polysino/core';
import { createAsset as bridge } from '../packages/assets/architecture/dong-wind-rain-bridge/index.ts';
import { createAsset as tower } from '../packages/assets/architecture/dong-drum-tower/index.ts';
import { checkShell } from './mesh-assertions.ts';

const bounds = (g: Group, part: string) => new Box3().setFromObject(g.getObjectByName(part)!);

describe('Dong drum loft', () => {
  it.each(['octagon', 'square', 'changing'] as const)('supports the loft and its drum with plan %s', plan => {
    for (const eaves of [5, 11, 15]) for (const honeycomb of [true, false]) {
      const g = tower({ plan, eaves, honeycomb });
      const shell = new Group();
      for (const part of ['left_drumhead', 'drum', 'right_drumhead']) shell.add(g.getObjectByName(part)!.clone());
      checkShell(shell);
      const drum = bounds(g, 'drum');
      const beam = bounds(g, 'drum_beam');
      const floor = bounds(g, 'loft_floor');
      const seat = bounds(g, 'roof_seat');
      expect(floor.min.y).toBeCloseTo(bounds(g, 'tier_walls').max.y, 5);
      expect(drum.min.y).toBeGreaterThan(floor.max.y);
      expect(drum.max.y).toBeLessThan(beam.min.y);
      expect(seat.min.y).toBeCloseTo(bounds(g, honeycomb ? 'honeycomb_a' : 'crown_loft').max.y, 5);
      const underside = new Raycaster(new Vector3(.05, seat.min.y, seat.max.z - .01), new Vector3(0, 1, 0))
        .intersectObject(g.getObjectByName('crown_soffit')!)[0]!;
      expect(underside.point.y).toBeLessThanOrEqual(seat.max.y);
      for (const side of ['left_', 'right_']) {
        const band = bounds(g, side + 'drum_band');
        const strap = bounds(g, side + 'drum_strap');
        expect(band.intersectsBox(strap)).toBe(true);
        expect(beam.intersectsBox(strap)).toBe(true);
        const down = new Raycaster(strap.getCenter(new Vector3()), new Vector3(0, -1, 0));
        const contact = down.intersectObject(g.getObjectByName(side + 'drum_band')!)[0]!;
        expect(contact.point.y).toBeGreaterThan(strap.min.y);
        const wood = down.intersectObject(g.getObjectByName('drum')!)[0]!;
        expect(contact.point.y).toBeGreaterThan(wood.point.y);
        const end = beam.getCenter(new Vector3());
        end.y = beam.min.y - .05;
        const across = new Raycaster(end, new Vector3(side === 'left_' ? -1 : 1, 0, 0));
        const post = across.intersectObject(g.getObjectByName('crown_loft')!)[0]!;
        expect(post.distance).toBeLessThan(beam.max.x);
      }
    }
  });
});

describe('Dong drum tower crown', () => {
  it.each([5, 11, 15])('stays narrower than the eave below it with %i tiers', eaves => {
    for (const honeycomb of [true, false]) {
      const g = tower({ eaves, honeycomb }), width = (part: string) => bounds(g, part).getSize(new Vector3()).x;
      expect(width('crown_roof')).toBeLessThan(width('eave_tiles') * .45);
      // The seat stays hidden under the crown roof.
      const seat = bounds(g, 'roof_seat'), c = seat.getCenter(new Vector3());
      const top = new Raycaster(new Vector3(c.x + .05, 40, seat.max.z - .001), new Vector3(0, -1, 0)).intersectObjects(g.children)[0]!;
      expect(top.object.name).toBe('crown_roof');
      expect(top.point.y).toBeGreaterThan(seat.max.y);
    }
  });
});
describe('Dong tower and bridge eaves', () => {
  it.each([4, 6, 8])('joins the fascia to the soffit under all %s lifted corners', sides => {
    const { board, soffit } = polygonEave({ sides, outer: 3, inner: 2, y0: 1, y1: 1.5, lift: .26, board: .14 });
    const edge = board!.getAttribute('position'), bottom = soffit.getAttribute('position');
    const points = Array.from({ length: bottom.count }, (_, i) => new Vector3().fromBufferAttribute(bottom, i));
    for (let i = 0; i < edge.count; i += 4) {
      for (const index of [i, i + 1]) {
        const v = new Vector3().fromBufferAttribute(edge, index);
        expect(points.some(p => p.distanceTo(v) < 1e-5)).toBe(true);
      }
    }
  });

  it('keeps the painted panels flush with the timber in both plans', () => {
    for (const plan of ['square', 'octagon'] as const) {
      const g = tower({ plan });
      const frieze = bounds(g, 'frieze');
      const center = frieze.getCenter(new Vector3());
      const apothem = frieze.max.z - center.z;
      for (const name of ['frieze_paint_blue', 'frieze_paint_red']) {
        const p = (g.getObjectByName(name) as Mesh).geometry.getAttribute('position');
        for (let i = 0; i < p.count; i++) {
          const x = Math.abs(p.getX(i) - center.x), z = Math.abs(p.getZ(i) - center.z);
          const offset = Math.max(x, z, plan === 'square' ? 0 : (x + z) / Math.SQRT2);
          expect(offset).toBeCloseTo(apothem, 5);
        }
      }
    }
  });
});

describe('Dong bridge supports', () => {
  it.each(['one', 'two', 'three', 'four'] as const)('ends the bridge in two gabled pavilions that hide the gallery roof for %s span(s)', spans => {
    const n = ['one', 'two', 'three', 'four'].indexOf(spans) + 1;
    for (const span of [9, 14, 18]) for (const tiers of [2, 4]) {
      const g = bridge({ span, spans, tiers });
      // Looking in from either end, the gable is wood under white boards.
      for (const s of [-1, 1]) {
        const top = bounds(g, 'pavilion_gables').max.y - .3;
        const seen = new Raycaster(new Vector3(s * 60, top, .02), new Vector3(-s, 0, 0)).intersectObjects(g.children)[0]!;
        expect(seen.object.name).toBe('pavilion_gables');
        // The gallery's own gable never shows below it.
        for (const y of [.05, .4, .8]) {
          const hit = new Raycaster(new Vector3(s * 60, bounds(g, 'gallery_roof').max.y - y, .3), new Vector3(-s, 0, 0)).intersectObjects(g.children)[0];
          expect(hit?.object.name).not.toBe('gallery_gables');
        }
      }
      expect(Boolean(g.getObjectByName('pavilion_tops'))).toBe(n > 1);
      // Neighboring pavilions keep apart.
      if (n > 1) expect(bounds(g, 'pavilion_boards').max.x - n * span / 2).toBeLessThan(span / 2);
    }
    expect(bridge({ spans, whiteTops: false }).getObjectByName('pavilion_tops')).toBeUndefined();
  });

  it.each(['one', 'two', 'three', 'four'] as const)('seats all three log courses between piers and deck for %s span(s)', spans => {
    const n = ['one', 'two', 'three', 'four'].indexOf(spans) + 1;
    for (const span of [9, 14, 18]) {
      const g = bridge({ span, spans });
      const at = (name: string) => g.getObjectByName(name)!;
      const piers = g.children.filter(o => o.name.startsWith('piers_'));
      const shell = new Group();
      for (const part of piers) shell.add(part.clone());
      checkShell(shell);
      for (let k = 0; k <= n; k++) for (const z of [-1.5, -.5, .5, 1.5]) {
        const x = (k - n / 2) * span + .03;
        const down = new Raycaster(new Vector3(x, 20, z), new Vector3(0, -1, 0));
        const up = new Raycaster(new Vector3(x, -1, z), new Vector3(0, 1, 0));
        const top = down.intersectObjects(piers)[0]!;
        const starts = up.intersectObject(at('cantilever_logs'));
        const ends = down.intersectObject(at('cantilever_logs')).reverse();
        expect(starts).toHaveLength(2);
        expect(ends).toHaveLength(2);
        expect(starts[0]!.point.y).toBeCloseTo(top.point.y, 5);
        expect(starts[1]!.point.y).toBeCloseTo(ends[0]!.point.y, 5);
        expect(up.intersectObject(at('span_beams'))[0]!.point.y).toBeCloseTo(ends[1]!.point.y, 5);
        expect(up.intersectObject(at('deck'))[0]!.point.y).toBeCloseTo(down.intersectObject(at('span_beams'))[0]!.point.y, 5);
      }
      expect(bounds(g, 'benches').min.y).toBeCloseTo(bounds(g, 'deck').max.y, 5);
      expect(bounds(g, 'gallery_beams').min.y).toBeCloseTo(bounds(g, 'posts').max.y, 5);
    }
  });
});
