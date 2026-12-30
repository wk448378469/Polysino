import { Box3, Mesh, Raycaster, Vector3, type Group } from 'three';
import { describe, expect, it } from 'vitest';
import { createAsset } from '../packages/assets/vessels/yi-lacquer-dish/index.ts';
import { createAsset as bowl } from '../packages/assets/vessels/tibetan-wooden-bowl/index.ts';
import { createAsset as jar } from '../packages/assets/vessels/yengisar-pottery-jar/index.ts';
import { checkShell } from './mesh-assertions.ts';

describe.each(['high', 'low'] as const)('Yi lacquer dish, %s foot', foot => {
  it.each([true, false])('joins the entire shell across the paint boundaries (painted=%s)', painted => {
    const dish = createAsset({ foot, painted });
    checkShell(dish);
    expect(Boolean(dish.getObjectByName('wall_yellow'))).toBe(painted);
    expect(Boolean(dish.getObjectByName('inner_wall_yellow'))).toBe(painted);
    if (!painted) expect(dish.children.every(o => o.userData.zone === 'black')).toBe(true);
  });

  it.each([.2, .28, .36])('keeps the food well separate from the hollow foot at %s m', diameter => {
    const dish = createAsset({ foot, diameter });
    const box = (name: string) => new Box3().setFromObject(dish.getObjectByName(name)!);
    const rim = box('rim');
    expect(box('foot_ring').min.y).toBeCloseTo(0, 6);
    expect(box('foot_stem').max.y).toBeCloseTo(box('dish_base').min.y, 6);
    expect(rim.max.y).toBeCloseTo(diameter * (foot === 'high' ? .467 : .36), 2);
    const edge = (dish.getObjectByName('rim') as Mesh).geometry.getAttribute('position');
    const radius = Math.max(...Array.from({ length: edge.count }, (_, i) => Math.hypot(edge.getX(i), edge.getZ(i))));
    expect(radius * 2).toBeCloseTo(diameter, 6);
    // Shoot off-centre to avoid grazing a shared triangle edge.
    const fromAbove = new Raycaster(new Vector3(.006, 1, .003), new Vector3(0, -1, 0));
    const fromBelow = new Raycaster(new Vector3(.006, -1, .003), new Vector3(0, 1, 0));
    const well = fromAbove.intersectObjects(dish.children)[0]!;
    const footCavity = fromBelow.intersectObjects(dish.children)[0]!;
    expect(well.object.name).toBe('center');
    expect(footCavity.object.name).toBe('foot_hollow');
    expect(footCavity.point.y).toBeGreaterThan(0);
    expect(well.point.y).toBeGreaterThan(footCavity.point.y);
    expect(well.point.y).toBeLessThan(rim.min.y);
    if (foot === 'high') {
      // The Xide dish: foot 6.5 in, flat underside 7 in.
      const wide = (name: string) => (box(name).max.x - box(name).min.x) / diameter * 30;
      expect(wide('foot_ring')).toBeCloseTo(16.5, 0);
      expect(wide('dish_base')).toBeCloseTo(17.8, 0);
      expect(box('dish_base').max.y - box('dish_base').min.y).toBeLessThan(1e-6);
    }
  });
});

describe('Yi lacquer tray', () => {
  it.each([true, false])('is one closed, footless shell with a broad toothed rim (painted=%s)', painted => {
    const tray = createAsset({ foot: 'tray', painted, diameter: .3 });
    checkShell(tray);
    const size = new Box3().setFromObject(tray).getSize(new Vector3());
    expect(size.y / size.x).toBeGreaterThan(.08); expect(size.y / size.x).toBeLessThan(.13);
    const down = (x: number) => new Raycaster(new Vector3(x, 1, .003), new Vector3(0, -1, 0)).intersectObjects(tray.children)[0]!;
    expect(down(.137).point.y - down(.05).point.y).toBeGreaterThan(.01);
    expect(tray.getObjectByName('foot_ring')).toBeUndefined();
    expect(tray.getObjectByName('tray_wall')!.userData.zone).toBe('black');
  });
});

const bounds = (model: Group, name: string) => new Box3().setFromObject(model.getObjectByName(name)!);

// From inside a vessel the inner face is front-facing. Cast back
// from outside to measure the other side independently.
function wallThickness(model: Group, y: number, angle: number) {
  const dir = new Vector3(Math.cos(angle), 0, Math.sin(angle));
  const origin = new Vector3(0, y, 0);
  const outward = new Raycaster(origin, dir).intersectObjects(model.children);
  const inward = new Raycaster(origin.clone().add(dir), dir.clone().negate()).intersectObjects(model.children);
  const outside = inward[0]!;
  const inside = outward[0]!;
  return outside.point.clone().sub(inside.point).dot(dir);
}

describe('Tibetan burl bowl', () => {
  it.each(['rim', 'none'] as const)('keeps the recorded dimensions across rim treatments (silver=%s)', silver => {
    for (const grain of [true, false]) {
      const model = bowl({ silver, grain });
      checkShell(model);
      const lip = bounds(model, silver === 'rim' ? 'silver_rim' : 'wood_rim');
      expect(lip.max.y).toBeCloseTo(.043, 6);
      expect(lip.max.x - lip.min.x).toBeCloseTo(.144, 6);
      expect(bounds(model, 'foot_ring').max.x).toBeCloseTo(.051, 6);
      expect(bounds(model, 'well').min.y).toBeGreaterThan(bounds(model, 'recessed_base').max.y);
      expect(Boolean(model.getObjectByName('inner_grain'))).toBe(grain);
      for (const y of [.0101, .0152, .0231, .0301, .0368, .0391, .0426]) {
        for (let i = 0; i < 28; i++) {
          expect(wallThickness(model, y, (i + .37) * Math.PI / 14)).toBeGreaterThan(.001);
        }
      }
    }
  });
});

describe('Tibetan silver-lined tea bowl', () => {
  it.each([true, false])('lines the deeper bowl and seats the boss in its well (grain=%s)', grain => {
    const model = bowl({ silver: 'lined', diameter: .14, grain });
    checkShell(model);
    const lip = bounds(model, 'silver_rim');
    expect(lip.max.y).toBeCloseTo(.055, 5);
    expect(lip.max.x - lip.min.x).toBeCloseTo(.14, 6);
    const down = (x: number) => new Raycaster(new Vector3(x, 1, .0007), new Vector3(0, -1, 0)).intersectObjects(model.children)[0]!.object.name;
    expect(down(.002)).toBe('gilt_boss');
    expect(down(.03)).toBe('silver_lining');
    expect(bounds(model, 'gilt_boss').min.y).toBeLessThan(bounds(model, 'well').min.y);
    expect(bounds(model, 'gilt_boss').min.y).toBeGreaterThan(bounds(model, 'recessed_base').max.y);
    for (const y of [.014, .025, .035, .045, .053]) for (let i = 0; i < 28; i++) expect(wallThickness(model, y, (i + .37) * Math.PI / 14)).toBeGreaterThan(.001);
  });
});

describe('Tibetan covered butter bowl', () => {
  it.each([[true, .12], [false, .144], [true, .18]])('closes over a hollow bowl under a lid that rests on the rim (grain=%s, %s m)', (grain, diameter) => {
    const model = bowl({ silver: 'covered', grain, diameter }), k = diameter / 144;
    const total = new Box3().setFromObject(model).getSize(new Vector3());
    expect(total.y / total.x).toBeGreaterThan(1.15); expect(total.y / total.x).toBeLessThan(1.35);
    expect(bounds(model, 'lid').min.y).toBeCloseTo(bounds(model, 'silver_rim').max.y, 6);
    expect(bounds(model, 'red_bead').min.y).toBeLessThan(bounds(model, 'knob_cups').max.y);
    // The cloud heads lean on the wood without cutting through to the inside.
    const wood = new Raycaster(new Vector3(0, 71 * k, 0), new Vector3(Math.sin(.13), 0, Math.cos(.13)));
    const names = wood.intersectObjects(model.children).map(h => h.object.name);
    expect(names[0]).toBe('inner_wood');
    // Without the lid and the applied heads, the bowl is one closed shell, and so is the lid.
    const lid = ['lid', 'lid_flutes'], extra = ['mount_scallops', 'knob_cups', 'red_bead'];
    for (const keep of [(n: string) => lid.includes(n), (n: string) => !lid.includes(n) && !extra.includes(n)]) {
      const g = bowl({ silver: 'covered', grain, diameter });
      g.remove(...g.children.filter(c => !keep(c.name)));
      checkShell(g);
    }
  });
});

describe('Yengisar pottery jar', () => {
  it.each([.12, .152, .24])('seats the lid over an open neck at %s m body diameter', diameter => {
    const open = jar({ diameter, lid: false }), closed = jar({ diameter });
    checkShell(open);
    checkShell(closed);
    const lip = bounds(closed, 'lip');
    const flange = bounds(closed, 'lid_flange');
    const band = bounds(closed, 'lid_band');
    expect(band.min.y).toBeCloseTo(lip.max.y, 6);
    expect(flange.min.y).toBeLessThan(lip.max.y);
    const plug = closed.getObjectByName('lid_flange') as Mesh;
    const pos = plug.geometry.getAttribute('position');
    const scale = diameter / 152;
    let inserted = 0;
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) >= lip.max.y - 1e-6) continue;
      const r = Math.hypot(pos.getX(i), pos.getZ(i));
      // Probe just inside a facet, away from the lathe's 0/2π seam.
      const a = Math.atan2(pos.getZ(i), pos.getX(i)) + .001;
      const probe = new Raycaster(new Vector3(0, pos.getY(i), 0), new Vector3(Math.cos(a), 0, Math.sin(a)));
      const wall = probe.intersectObject(open.getObjectByName('inside')!)[0]!;
      expect(wall.distance - r).toBeGreaterThan(.8 * scale);
      inserted++;
    }
    expect(inserted).toBeGreaterThan(0);
    const ray = new Raycaster(new Vector3(.002, 1, .003), new Vector3(0, -1, 0));
    const hit = ray.intersectObjects(open.children)[0]!;
    expect(hit.object.name).toBe('inside');
    expect(hit.point.y).toBeCloseTo(15 * scale, 6);
    expect(ray.intersectObjects(closed.children)[0]!.object.name).toBe('knob');
  });

  it('closes the vase, keeps its wall whole and lays the pattern on the outside', () => {
    const vase = jar({ form: 'vase' }), plain = vase.clone();
    for (const name of ['toothed_bands', 'flowers', 'scrolls', 'shoulder_scrolls']) {
      const relief = plain.getObjectByName(name) as Mesh, inside = bounds(vase, 'inside');
      expect(bounds(vase, name).max.x, name).toBeGreaterThan(inside.max.x - .012);
      plain.remove(relief);
    }
    checkShell(plain);
    const size = new Box3().setFromObject(vase).getSize(new Vector3());
    expect(size.y / size.x).toBeGreaterThan(2.2);
    for (const y of [84.3, 100.2, 121.3, 150.4, 190.3, 215.2, 240.3, 270.2, 295.3, 330.2, 350.1]) for (const f of [.01, .25, .499, .77])
      expect(wallThickness(plain, .001 * y, Math.PI * f / 9), String(y)).toBeGreaterThan(.002);
    expect(vase.getObjectByName('knob')).toBeUndefined();
  });

  it('keeps the carved diamonds outside the cavity even without glaze', () => {
    const model = jar({ glazed: false, lid: false });
    expect(model.children.every(child => child.userData.zone === 'clay')).toBe(true);
    for (const y of [23.4, 44.1, 47.5, 59.1, 65.2, 86.5, 91.3, 126.4, 151.2, 181.3, 201.2]) {
      for (const f of [.01, .25, .42, .499, .6, .77]) {
        expect(wallThickness(model, .001 * y, Math.PI * f / 9), String(y)).toBeGreaterThan(.002);
      }
    }
  });
});
