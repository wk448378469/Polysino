import { Box3, Mesh, Raycaster, Vector3, type Group } from 'three';
import { describe, expect, it } from 'vitest';
import { createAsset as hat } from '../packages/assets/clothing/she-bamboo-hat/index.ts';
import { createAsset as skirt } from '../packages/assets/clothing/li-tube-skirt/index.ts';
import { checkShell } from './mesh-assertions.ts';

const bounds = (g: Group, name: string) => new Box3().setFromObject(g.getObjectByName(name)!);

describe('Xiapu woven hat', () => {
  it('hangs four points down the crown and lays the star on the brim', () => {
    const g = hat({ trim: 'none' }), down = new Vector3(0, -1, 0);
    const top = (r: number, a: number) => new Raycaster(new Vector3(r * Math.sin(a), 1, r * Math.cos(a)), down).intersectObjects(g.children)[0]!.object.name;
    for (let i = 0; i < 4; i++) {
      expect(top(.045, i * Math.PI / 2 + .02)).toBe('crown_chevron');
      expect(top(.045, i * Math.PI / 2 + Math.PI / 4)).toBe('crown_weave');
    }
    const star = (g.getObjectByName('brim_star') as Mesh).geometry.getAttribute('position');
    const brim = g.children.filter(o => o.name.startsWith('brim_weave') || o.name === 'crown_foot');
    for (let i = 0; i < star.count; i++) {
      const hit = new Raycaster(new Vector3(star.getX(i), 1, star.getZ(i)), down).intersectObjects(brim)[0]!;
      expect(star.getY(i) - hit.point.y).toBeGreaterThan(0);
      expect(star.getY(i) - hit.point.y).toBeLessThan(.0012);
    }
  });
  it.each([.32, .4, .48])('keeps the peak hollow and the rim bound at %s m', diameter => {
    const g = hat({ diameter, trim: 'none' });
    // The star is laid on the brim and is measured by the next test.
    g.remove(g.getObjectByName('brim_star')!);
    checkShell(g);
    const scale = diameter / 400;
    expect(new Box3().setFromObject(g).max.y).toBeCloseTo(137 * scale, 6);
    expect(bounds(g, 'head_hoop').max.x).toBeCloseTo(72.5 * scale, 6);
    expect(bounds(g, 'rim_fold').max.x).toBeCloseTo(diameter / 2, 6);
    expect(g.getObjectByName('left_silk_tie')).toBeUndefined();
    expect(g.getObjectByName('right_silk_tie')).toBeUndefined();
    const up = new Vector3(0, 1, 0);
    const cavity = new Raycaster(new Vector3(.001, -1, .001), up).intersectObjects(g.children);
    expect(cavity[0]!.object.name).toBe('inside_peak');
    // Each vertical ray should pass once through the shell, with the outer
    // covering above the inner one even where the chevrons turn.
    for (const r of [10, 33, 44, 59, 69, 82, 122, 167, 183, 195]) {
      for (let k = 0; k < 24; k++) {
        const angle = (k + .37) * Math.PI / 12;
        const x = scale * r * Math.cos(angle), z = scale * r * Math.sin(angle);
        const inside = new Raycaster(new Vector3(x, -1, z), up).intersectObjects(g.children);
        const outside = new Raycaster(new Vector3(x, 1, z), up.clone().negate()).intersectObjects(g.children);
        expect([inside.length, outside.length], 'radius ' + r).toEqual([1, 1]);
        expect(outside[0]!.point.y - inside[0]!.point.y).toBeGreaterThan(scale);
      }
    }
  });

  it.each(['ties', 'tassels'] as const)('anchors both ribbons to the inner hoop with %s', trim => {
    const g = hat({ trim });
    g.remove(g.getObjectByName('brim_star')!);
    checkShell(g);
    const hoop = bounds(g, 'hoop_edge');
    for (const side of ['left_', 'right_']) {
      const silk = bounds(g, side + 'silk_tie');
      const mesh = g.getObjectByName(side + 'silk_tie') as Mesh;
      const pos = mesh.geometry.getAttribute('position');
      // Keep every embedded corner between the head opening and the
      // inscribed radius of the hoop, including at the edges of a facet.
      let embedded = 0;
      for (let i = 0; i < pos.count; i++) {
        if (pos.getY(i) <= hoop.min.y) continue;
        const r = Math.hypot(pos.getX(i), pos.getZ(i));
        expect(r).toBeGreaterThan(.0725);
        expect(r).toBeLessThan(.079 * Math.cos(Math.PI / 24));
        embedded++;
      }
      expect(embedded).toBeGreaterThan(0);
      expect(silk.max.y).toBeGreaterThan(hoop.min.y);
      expect(silk.min.y).toBeLessThan(hoop.min.y);
      expect(g.getObjectByName(side + 'bead') !== undefined).toBe(trim === 'tassels');
      if (trim !== 'tassels') continue;
      const chain = ['silk_tie', 'bead', 'spacer', 'tassel_knot', 'tassel'].map(name => bounds(g, side + name));
      for (let i = 1; i < chain.length; i++) expect(chain[i]!.intersectsBox(chain[i - 1]!)).toBe(true);
    }
  });
});

describe('Li tube skirt', () => {
  it.each([0, .68, 1])('joins the three cloths of the Run skirt without a gap at opening %s', drape => {
    for (const figures of [true, false]) {
      const g = skirt({ form: 'run', drape, figures });
      // Same-facing area outside must equal the plain tube: nothing is missing and nothing overlaps.
      const area = (keep: (name: string) => boolean) => g.children.filter(o => keep(o.name)).reduce((sum, o) => {
        const p = (o as Mesh).geometry.getAttribute('position'), v = [0, 1, 2].map(() => new Vector3());
        for (let i = 0; i < p.count; i += 3) { v.forEach((q, k) => q.fromBufferAttribute(p, i + k)); sum += v[1]!.clone().sub(v[0]!).cross(v[2]!.clone().sub(v[0]!)).length() / 2; }
        return sum;
      }, 0);
      const outside = area(n => !['inside_cloth', 'hem_fold', 'waist_fold'].includes(n));
      expect(outside).toBeGreaterThan(.72 * .295 * .999); expect(outside).toBeLessThan(.72 * .295 * 1.004);
      expect(Boolean(g.getObjectByName('woven_figures'))).toBe(figures);
      const joins = bounds(g, 'cloth_joins'), plain = bounds(g, 'plain_cloth');
      expect(plain.min.y).toBeGreaterThan(joins.min.y);
      for (let y = .012; y < .28; y += .0037) for (const x of [-.05, .01, .06]) {
        expect(new Raycaster(new Vector3(x, y, 1), new Vector3(0, 0, -1)).intersectObjects(g.children)[0]!.object.name).not.toBe('inside_cloth');
      }
    }
  });
  it.each([0, .25, .68, 1])('keeps both ends open and the woven panels joined at opening %s', drape => {
    for (const figures of [true, false]) {
      const g = skirt({ drape, figures });
      checkShell(g);
      expect(Boolean(g.getObjectByName('woven_figures'))).toBe(figures);
      for (const row of ['lower_checks', 'upper_checks']) {
        const fields = g.children.filter(o => o.name.startsWith(row) && o.name.endsWith('_ground'));
        expect(fields.map(o => o.userData.zone).sort()).toEqual(['cloth', 'ochre']);
      }
      expect(g.getObjectByName('waist_lozenges_eye')!.userData.zone).toBe('yarn');
      const through = new Raycaster(new Vector3(0, 1, 0), new Vector3(0, -1, 0));
      expect(through.intersectObjects(g.children)).toEqual([]);
      for (const name of ['hem_fold', 'waist_fold']) {
        const pos = (g.getObjectByName(name) as Mesh).geometry.getAttribute('position');
        let length = 0;
        for (let i = 0; i < pos.count; i += 6) {
          const start = i + (name === 'hem_fold' ? 4 : 0);
          length += Math.hypot(pos.getX(start) - pos.getX(start + 1), pos.getZ(start) - pos.getZ(start + 1));
        }
        expect(length).toBeCloseTo(.72, 6);
      }
    }
  });
});
