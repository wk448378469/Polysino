import { Box3, Mesh, Raycaster, Vector3, type Group } from 'three';
import { describe, expect, it } from 'vitest';
import { createAsset as bracelet } from '../packages/assets/adornment/miao-silver-bracelet/index.ts';
import { createAsset as collar } from '../packages/assets/adornment/miao-silver-collar/index.ts';
import { checkShell, floatingParts } from './mesh-assertions.ts';

describe('Miao silver bracelet', () => {
  it.each(['fine', 'broad', 'plain'] as const)('forms one unbroken %s band around the wrist', weave => {
    for (const diameter of [.05, .055, .07]) {
      const model = bracelet({ weave, diameter });
      checkShell(model);
      const patterned = weave !== 'plain';
      expect(Boolean(model.getObjectByName('smooth_bridge'))).toBe(patterned);
      expect(Boolean(model.getObjectByName('woven_folds'))).toBe(patterned);
      const centre = new Box3().setFromObject(model).getCenter(new Vector3());
      const down = new Raycaster(centre.clone().add(new Vector3(0, .1, 0)), new Vector3(0, -1, 0));
      expect(down.intersectObjects(model.children)).toHaveLength(0);
      const hits = new Set<string>();
      for (let i = 0; i < 180; i++) {
        const angle = Math.PI * (i + .27) / 90;
        const dir = new Vector3(Math.cos(angle), 0, Math.sin(angle));
        const ray = new Raycaster(centre, dir);
        const hit = ray.intersectObjects(model.children)[0]!;
        expect(hit.distance).toBeGreaterThan(diameter * .44);
        hits.add(hit.object.name);
      }
      expect(hits).toEqual(new Set(model.children.map(m => m.name)));
    }
  });
});

describe('Miao pierced bracelet', () => {
  it('is squarish, smooth inside, closed all round and in one piece', () => {
    for (const diameter of [.05, .058, .07]) expect(floatingParts(bracelet({ weave: 'pierced', diameter }), .001)).toEqual([]);
    const model = bracelet({ weave: 'pierced', diameter: .058 });
    const size = new Box3().setFromObject(model).getSize(new Vector3());
    const mid = new Vector3(0, size.y / 2, 0);
    const inner = Array.from({ length: 72 }, (_, i) => {
      const a = (i + .3) * Math.PI / 36;
      const hit = new Raycaster(mid, new Vector3(Math.sin(a), 0, Math.cos(a))).intersectObjects(model.children)[0]!;
      expect(hit.object.name).toBe('inner_wall');
      return hit.distance;
    });
    // The corners reach farther out than those of an ellipse with the same width and depth.
    const ellipse = Math.SQRT2 / Math.hypot(1 / inner[0]!, 1 / inner[18]!);
    for (const i of [9, 27, 45, 63]) expect(inner[i]!).toBeGreaterThan(ellipse * 1.05);
    // Silver, not the dark ground, fills most of the pierced side.
    const seen = Array.from({ length: 400 }, (_, i) => new Raycaster(new Vector3((i % 20 - 9.5) * .0022, size.y / 2 + (Math.floor(i / 20) - 9.5) * .0009, 1), new Vector3(0, 0, -1)).intersectObjects(model.children)[0]!.object.name);
    expect(seen.filter(name => name === 'ground').length).toBeLessThan(200);
  });
});

describe('Miao dragon bracelet', () => {
  it('has the recorded size, an open front and every piece attached', () => {
    for (const diameter of [.05, .069, .07]) expect(floatingParts(bracelet({ weave: 'dragon', diameter }), .0005)).toEqual([]);
    const model = bracelet({ weave: 'dragon', diameter: .069 });
    const size = new Box3().setFromObject(model).getSize(new Vector3());
    expect(Math.abs(size.x - .0953)).toBeLessThan(.003);
    expect(Math.abs(size.z - .0953)).toBeLessThan(.006);
    expect(Math.abs(size.y - .0191)).toBeLessThan(.001);
    // The gap lies to the front; the band is closed behind.
    const mid = new Vector3(0, size.y / 2, 0);
    expect(new Raycaster(mid, new Vector3(0, 0, 1)).intersectObjects(model.children)).toHaveLength(0);
    expect(new Raycaster(mid, new Vector3(0, 0, -1)).intersectObjects(model.children).length).toBeGreaterThan(0);
  });
});

function box(model: Group, name: string) {
  return new Box3().setFromObject(model.getObjectByName(name)!);
}

describe('Miao silver collar', () => {
  it.each([1, 2, 3, 4, 5])('anchors both ends and suspends the front bell on %i strands', coils => {
    for (const innerCircumference of [.58, .68, .82]) {
      const model = collar({ coils, innerCircumference, pendant: 'bell' });
      const wire = box(model, 'interlaced_hoops');
      const pin = box(model, 'clasp_pin');
      const lugs = box(model, 'rear_clasp');
      expect(pin.intersectsBox(lugs)).toBe(true);
      expect(lugs.min.y).toBeGreaterThan(wire.max.y);
      const claspY = pin.getCenter(new Vector3()).y;
      for (const side of ['left', 'right']) {
        const binding = box(model, side + '_binding');
        expect(binding.intersectsBox(wire)).toBe(true);
        expect(binding.intersectsBox(lugs)).toBe(true);
        const sign = side === 'left' ? -1 : 1;
        const ray = new Raycaster(new Vector3(sign * .013, claspY, .03), new Vector3(0, 0, -1));
        const hits = ray.intersectObjects(model.children).map(hit => hit.object.name);
        expect(hits).toContain(side + '_binding');
        expect(hits).toContain('rear_clasp');
        const pos = (model.getObjectByName('interlaced_hoops') as Mesh).geometry.getAttribute('position');
        // All front wire ends must be inside their binding sleeves.
        let count = 0;
        for (let i = 0; i < pos.count; i++) {
          const v = new Vector3().fromBufferAttribute(pos, i);
          if (Math.abs(v.y - wire.max.y) < .000001 && sign * v.x > 0) {
            expect(binding.containsPoint(v)).toBe(true);
            count++;
          }
        }
        expect(count).toBeGreaterThanOrEqual(6 * coils);
      }
      const bell = box(model, 'bell');
      const loop = box(model, 'bell_loop');
      expect(bell.intersectsBox(loop)).toBe(true);
      expect(bell.max.y).toBeLessThan(wire.min.y);
      const cast = new Raycaster(new Vector3(.0001, 0, .0001), new Vector3(0, 1, 0));
      const order = cast.intersectObjects(model.children).map(hit => hit.object.name);
      expect(order.slice(0, 3)).toEqual(['bell', 'bell_loop', 'interlaced_hoops']);
      expect(order.lastIndexOf('bell_loop')).toBeGreaterThan(order.lastIndexOf('interlaced_hoops'));
    }
  });

  it.each([2, 3, 4, 5])('keeps the recorded inner and outer circumference on %i strands', coils => {
    const model = collar({ coils });
    const p = (model.getObjectByName('interlaced_hoops') as Mesh).geometry.getAttribute('position');
    // The ends of the front half lie level with the middle of the ring.
    const wire = box(model, 'interlaced_hoops');
    const r = Array.from({ length: p.count }, (_, i) => Math.hypot(p.getX(i), p.getY(i) - wire.max.y));
    expect(2 * Math.PI * Math.min(...r)).toBeGreaterThan(.675);
    expect(2 * Math.PI * Math.min(...r)).toBeLessThan(.70);
    expect(2 * Math.PI * Math.max(...r)).toBeGreaterThan(.85);
    expect(2 * Math.PI * Math.max(...r)).toBeLessThan(.875);
  });

  it('twists one square bar for the single strand', () => {
    for (const child of collar({ coils: 1 }).children) if (child.name === 'interlaced_hoops') checkShell(child.parent!.clone().clear().add(child) as Group);
  });

  it('removes the suspension loop together with the bell', () => {
    const model = collar({ pendant: 'plain' });
    expect(model.getObjectByName('bell')).toBeUndefined();
    expect(model.getObjectByName('bell_loop')).toBeUndefined();
  });
});

describe('Miao collar edged with wire spirals', () => {
  it('fixes every coil to the crescent and the bar to its tips', () => {
    for (const innerCircumference of [.46, .82]) for (const pendant of ['plain', 'bell'] as const)
      expect(floatingParts(collar({ form: 'spirals', innerCircumference, pendant }), .0016)).toEqual([]);
  });
  it('sets eleven coils round a crescent that is broadest at the breast', () => {
    const model = collar({ form: 'spirals', innerCircumference: .48 }), plate = box(model, 'crescent'), discs = box(model, 'wire_discs');
    expect(discs.min.y).toBeLessThan(plate.min.y - .05);
    expect(discs.max.x).toBeGreaterThan(plate.max.x + .04);
    const front = (x: number, y: number) => new Raycaster(new Vector3(x, y, 1), new Vector3(0, 0, -1)).intersectObjects(model.children)[0]?.object.name;
    // A line up the middle meets a coil, the plate and then the open neck.
    const c = (plate.min.x + plate.max.x) / 2;
    expect(['wire_discs', 'disc_coils']).toContain(front(c + .001, discs.min.y + .02));
    expect(front(c + .02, plate.min.y + .035)).toBe('crescent');
    expect(front(c + .001, plate.min.y + .1)).toBeUndefined();
  });
});

describe('Miao crescent collar', () => {
  it.each([1, 2, 3, 4, 5])('gathers %i plates at the neck with nothing loose', coils => {
    for (const innerCircumference of [.46, .82]) for (const pendant of ['plain', 'bell'] as const)
      expect(floatingParts(collar({ form: 'crescents', coils, innerCircumference, pendant }), .0016)).toEqual([]);
  });

  it('matches the recorded size and faces outward', () => {
    const model = collar({ form: 'crescents', coils: 5, innerCircumference: .48 });
    const size = new Box3().setFromObject(model).getSize(new Vector3());
    expect(Math.abs(size.x - .254)).toBeLessThan(.01);
    expect(Math.abs(size.y - .254)).toBeLessThan(.015);
    expect(size.z).toBeLessThan(.0254);
    // From the front, each plate shows its face, and the flower lies on it.
    const low = box(model, 'crescents').min.y, seen = new Set<string>();
    for (let y = low + .001; y < low + .084; y += .0007) seen.add(new Raycaster(new Vector3(0, y, 1), new Vector3(0, 0, -1)).intersectObjects(model.children)[0]?.object.name ?? 'gap');
    expect(seen).toEqual(new Set(['crescents', 'crescents_alternate', 'chased_marks']));
  });
});
