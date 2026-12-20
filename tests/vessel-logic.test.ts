import { Box3, Mesh, Raycaster, Vector3, type Group } from 'three';
import { describe, expect, it } from 'vitest';
import { createAsset } from '../packages/assets/vessels/yi-lacquer-dish/index.ts';

// Colour zones are separate meshes. Weld positions virtually, then require
// each directed triangle edge to have one counterpart in the other direction.
function checkShell(group: Group) {
  const edges = new Set<string>();
  let duplicates = 0;
  for (const mesh of group.children) {
    if (!(mesh instanceof Mesh)) continue;
    const pos = mesh.geometry.getAttribute('position');
    const key = (i: number) => new Vector3().fromBufferAttribute(pos, i).toArray()
      .map(v => Math.round(v * 1e6)).join(',');
    for (let i = 0; i < pos.count; i += 3) {
      const a = key(i), b = key(i + 1), c = key(i + 2);
      for (const e of [a + '/' + b, b + '/' + c, c + '/' + a]) {
        if (edges.has(e)) duplicates++;
        edges.add(e);
      }
    }
  }
  expect(duplicates).toBe(0);
  const unmatched = [...edges].filter(e => !edges.has(e.split('/').reverse().join('/')));
  expect(unmatched).toEqual([]);
}

describe.each(['high', 'low'] as const)('Yi lacquer dish, %s foot', foot => {
  it.each([true, false])('joins the entire shell across the paint boundaries (painted=%s)', painted => {
    const dish = createAsset({ foot, painted });
    checkShell(dish);
    expect(Boolean(dish.getObjectByName('wall_yellow'))).toBe(painted);
    expect(Boolean(dish.getObjectByName('inner_rays'))).toBe(painted);
    if (!painted) expect(dish.children.every(o => o.userData.zone === 'black')).toBe(true);
  });

  it.each([.2, .28, .36])('keeps the food well separate from the hollow foot at %s m', diameter => {
    const dish = createAsset({ foot, diameter });
    const box = (name: string) => new Box3().setFromObject(dish.getObjectByName(name)!);
    const rim = box('rim');
    expect(box('foot_ring').min.y).toBeCloseTo(0, 6);
    expect(box('foot_stem').max.y).toBeCloseTo(box('dish_base').min.y, 6);
    expect(rim.max.y).toBeCloseTo(diameter * (foot === 'high' ? .537 : .358), 3);
    const radius = new Vector3().fromBufferAttribute((dish.getObjectByName('rim') as Mesh).geometry.getAttribute('position'), 0);
    expect(Math.hypot(radius.x, radius.z) * 2).toBeCloseTo(diameter, 6);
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
  });
});
