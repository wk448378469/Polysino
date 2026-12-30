import { Box3, Mesh, Raycaster, Triangle, Vector3, type Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { getAsset } from '@polysino/assets';
import { checkShell } from './mesh-assertions.ts';

function bounds(root: Object3D, name: string) {
  const part = root.getObjectByName(name);
  expect(part, name).toBeInstanceOf(Mesh);
  return new Box3().setFromObject(part!);
}

// Parts like fringe combine independent pieces into one draw call. An overall
// bounding box could hide a gap between every single tuft and the fabric.
function vertices(root: Object3D, name: string) {
  const positions = (root.getObjectByName(name) as Mesh).geometry.getAttribute('position');
  return Array.from({ length: positions.count }, (_, i) => new Vector3().fromBufferAttribute(positions, i));
}

for (const [id, ground, main, corners, fringe] of [
  ['uyghur-flower-felt', 'felt_base', 'central_motif', 'corner_motifs', 'fringe_front_back'],
  ['kazakh-syrmak-felt', 'felt_ground', 'central_inlay', 'corner_inlays', 'fringe'],
] as const) {
  const asset = getAsset(id)!;
  const patterns = asset.params.pattern!;
  if (patterns.type !== 'choice') throw new Error(id);
  describe(id, () => {
    it.each(patterns.options.filter(o => o !== 'mosaic'))('seats the %s pattern, four corners and frame on the felt', pattern => {
      const root = asset.createAsset({ pattern, border: true, fringe: true });
      const base = bounds(root, ground);
      expect(base.min.y).toBeCloseTo(0, 6);
      expect(new Box3().setFromObject(root).max.y).toBeLessThan(.04);
      for (const name of [main, corners, 'border_left', 'border_right', 'border_front', 'border_back']) {
        const part = bounds(root, name);
        expect(part.min.y, name).toBeCloseTo(base.max.y, 6);
        expect(part.max.y, name).toBeGreaterThan(base.max.y);
      }
      const innerX = bounds(root, 'border_right').min.x;
      const innerZ = bounds(root, 'border_back').min.z;
      for (const part of root.children) {
        if (part.name === ground || part.name === fringe || part.name.startsWith('border_')) continue;
        const box = bounds(root, part.name);
        expect(Math.max(-box.min.x, box.max.x), part.name).toBeLessThan(innerX);
        expect(Math.max(-box.min.z, box.max.z), part.name).toBeLessThan(innerZ);
      }
      const points = vertices(root, corners);
      for (const x of [-1, 1]) for (const z of [-1, 1]) {
        expect(points.some(v => v.x * x > .35 && v.z * z > .18)).toBe(true);
      }
      if (pattern === 'panel') {
        const size = bounds(root, main).getSize(new Vector3());
        expect(size.x).toBeGreaterThan(1);
        expect(size.z).toBeLessThan(.35);
      }
    });

    it('anchors each tuft inside the edge, including when the border is hidden', () => {
      const root = asset.createAsset({ fringe: true, border: false });
      const base = bounds(root, ground);
      const tips = vertices(root, fringe);
      for (const side of [-1, 1]) {
        const edge = tips.filter(v => v.z * side > 0);
        const anchors = edge.filter(v => base.containsPoint(v));
        expect(anchors.length).toBeGreaterThan(0);
        const ends = edge.filter(v => v.z * side > base.max.z + .02);
        expect(ends.length).toBeGreaterThan(0);
        expect(ends.every(tip => anchors.some(v => Math.abs(v.x - tip.x) < .02))).toBe(true);
      }
      expect(asset.createAsset({ fringe: false }).getObjectByName(fringe)).toBeUndefined();
    });
  });
}

describe('paired-panel syrmak', () => {
  const at = (root: Object3D, x: number, z: number) => new Raycaster(new Vector3(x, 1, z), new Vector3(0, -1, 0)).intersectObjects(root.children)[0]!.object.name;
  it('lies flat at museum size, with every layer a hair above the felt', () => {
    const root = getAsset('kazakh-syrmak-felt')!.createAsset(), all = new Box3().setFromObject(root), ground = bounds(root, 'felt_ground');
    expect(all.max.x - all.min.x).toBeCloseTo(2.02, 1);
    expect(all.max.z - all.min.z).toBeCloseTo(1.3, 1);
    for (const part of root.children) if (part.name !== 'felt_ground') {
      const box = bounds(root, part.name);
      expect(box.min.y - ground.max.y, part.name).toBeGreaterThan(0);
      expect(box.max.y - ground.max.y, part.name).toBeLessThan(.0035);
      expect(ground.max.x - box.max.x, part.name).toBeGreaterThan(-1e-6);
      expect(ground.max.z - box.max.z, part.name).toBeGreaterThan(-1e-6);
    }
  });
  it('exchanges figure and ground between the panels', () => {
    const root = getAsset('kazakh-syrmak-felt')!.createAsset();
    for (const [x, z] of [[0, .17], [0, -.17], [.17, 0], [-.17, 0]] as const) {
      expect(at(root, -.36 + x, z)).toBe('dark_horns');
      expect(at(root, .36 + x, z)).toBe('light_horns');
    }
    // Between the horns: white felt on the left, bare dark felt on the right.
    expect(at(root, -.36 + .002, .34)).toBe('light_fields');
    expect(at(root, .36 + .002, .34)).toBe('felt_ground');
  });
  it('drops only the hooked border when the frame is off', () => {
    const root = getAsset('kazakh-syrmak-felt')!.createAsset({ border: false });
    expect(root.getObjectByName('horn_border')).toBeUndefined();
    expect(root.getObjectByName('bands')).toBeDefined();
  });
});

it('follows every cut edge of the syrmak with raised cord', () => {
  for (const pattern of ['horn', 'floral', 'diamond']) {
    const root = getAsset('kazakh-syrmak-felt')!.createAsset({ pattern });
    const cuts = [...vertices(root, 'central_inlay'), ...vertices(root, 'corner_inlays')];
    const top = bounds(root, 'central_inlay').max.y;
    const crest = vertices(root, 'stitched_cords').filter(v => v.y > top);
    const overlaps = (a: Vector3, b: Vector3) => Math.hypot(a.x - b.x, a.z - b.z) < 1e-6;
    expect(cuts.every(a => crest.some(b => overlaps(a, b))), pattern).toBe(true);
    expect(crest.every(a => cuts.some(b => overlaps(a, b))), pattern).toBe(true);
  }
});

// Measure against the actual triangles. A bounding box cannot tell whether
// embroidery touches a sloped panel or hangs in front of it.
function distanceTo(root: Object3D, name: string) {
  const points = vertices(root, name);
  const faces: Triangle[] = [];
  for (let i = 0; i < points.length; i += 3) {
    faces.push(new Triangle(points[i]!, points[i + 1]!, points[i + 2]!));
  }
  const closest = new Vector3();
  return (v: Vector3) => Math.min(...faces.map(t => t.closestPointToPoint(v, closest).distanceTo(v)));
}

describe('doppa construction', () => {
  it.each([.084, .1, .112])('keeps the pattern on four panels round a head-sized mouth at height %s', height => {
    for (const style of ['badam', 'tent', 'wreath', 'pearl', 'scattered', 'atlas']) {
      const root = getAsset('uyghur-doppa')!.createAsset({ height, style });
      for (const side of ['front', 'back', 'left', 'right']) {
        const cloth = distanceTo(root, 'panel_' + side), d = vertices(root, 'embroidery_' + side).map(cloth);
        expect(Math.max(...d), style + side).toBeLessThan(.0025);
      }
      const mouth = bounds(root, 'mouth_band');
      // The V&A gives 14 cm square for two caps.
      expect(Math.abs(mouth.max.x - mouth.min.x - .141)).toBeLessThan(.002);
      // Hollow, and closed at the crown.
      const up = new Raycaster(new Vector3(.0002, -.1, .0001), new Vector3(0, 1, 0)).intersectObjects(root.children);
      expect(up[0]?.object.name).toBe('lining');
      expect(up[0]!.point.y).toBeGreaterThan(height * .75);
    }
  });
});

it.each([.084, .1, .112])('keeps the dyed bands of the atlas doppa above the cloth and inside the seams at height %s', height => {
  const root = getAsset('uyghur-doppa')!.createAsset({ style: 'atlas', height });
  const dyed = ['embroidery_front', 'dyed_blue', 'dyed_green'], look = new Vector3(0, -.35, -1).normalize();
  for (const name of dyed) {
    // Look at the middle of every front face from outside: nothing but dye may cover it.
    const v = vertices(root, name).filter((_, i, all) => { const k = i - i % 3; return all.slice(k, k + 3).every(q => q.z > Math.abs(q.x) - .002); });
    expect(v.length, name).toBeGreaterThan(30);
    for (let i = 0; i < v.length; i += 3) {
      const mid = v[i]!.clone().add(v[i + 1]!).add(v[i + 2]!).divideScalar(3);
      const hit = new Raycaster(mid.clone().addScaledVector(look, -.2), look).intersectObjects(root.children)[0]!;
      expect(dyed.concat('mouth_band', 'seam_ridges'), `${name} ${mid.toArray()}`).toContain(hit.object.name);
    }
  }
});

it('opens each doppa wreath toward the crown and centers a flower in it', () => {
  const root = getAsset('uyghur-doppa')!.createAsset({ style: 'wreath' });
  const front = vertices(root, 'embroidery_front').filter(v => v.y > .055), box = new Box3().setFromPoints(front);
  const gap = (keep: (v: Vector3) => boolean) => Math.min(...front.filter(keep).map(v => Math.abs(v.x)));
  // The two sprays start side by side below the flower and stay well apart above it.
  expect(gap(v => v.y < box.min.y + .006)).toBeLessThan(.004);
  expect(gap(v => v.y > box.max.y - .002)).toBeGreaterThan(.006);
  expect(box.max.x + box.min.x).toBeCloseTo(0, 3);
  expect(box.max.x - box.min.x).toBeGreaterThan(.045);
});

describe('deel construction', () => {
  it.each([[1.06, .36], [1.24, .27], [1.34, .24]])('closes on the wearer’s right at length %s and half-width %s', (coatLength, hemWidth) => {
    const root = getAsset('mongolian-deel')!.createAsset({ coatLength, hemWidth });
    const lapel = bounds(root, 'right_lapel');
    expect(lapel.min.x).toBeLessThan(-.14);
    expect(lapel.max.x).toBeLessThan(.01);
    expect(lapel.intersectsBox(bounds(root, 'high_collar'))).toBe(true);
    expect(lapel.intersectsBox(bounds(root, 'right_front_edge'))).toBe(true);
    expect(Math.max(...vertices(root, 'right_lapel').map(distanceTo(root, 'deel_body')))).toBeLessThan(.0091);
    for (const side of ['right', 'left']) {
      const cuff = distanceTo(root, 'cuff_' + side);
      const join = vertices(root, 'sleeve_' + side).filter(v => cuff(v) < 1e-5);
      expect(new Set(join.map(v => v.toArray().join(','))).size, side).toBe(12);
      expect(bounds(root, 'side_slit_' + side).max.y).toBeGreaterThan(.25 * coatLength);
    }
    const belt = bounds(root, 'waist_sash');
    expect(belt.min.z).toBeLessThan(-.115);
    expect(belt.max.z).toBeGreaterThan(.115);
    const knot = bounds(root, 'sash_knot');
    expect(knot.max.z).toBeLessThan(0);
    expect(belt.intersectsBox(knot) && knot.intersectsBox(bounds(root, 'sash_tail'))).toBe(true);
  });

  it('keeps the long, narrow proportions of the exhibited robe', () => {
    const root = getAsset('mongolian-deel')!.createAsset();
    const body = bounds(root, 'deel_body'), belt = bounds(root, 'waist_sash');
    const length = 1.24, across = belt.max.x - belt.min.x;
    expect(length / across).toBeGreaterThan(3);
    expect(length / (body.max.x - body.min.x)).toBeGreaterThan(2.2);
    expect((belt.min.y + belt.max.y) / 2 / length).toBeCloseTo(.67, 1);
  });

  it.each([true, false])('lays the square brocade edge on the robe with sash %s', sash => {
    const root = getAsset('mongolian-deel')!.createAsset({ front: 'square', sash });
    const away = distanceTo(root, 'deel_body');
    for (const name of ['right_lapel', 'lapel_borders']) for (const v of vertices(root, name)) {
      expect(away(v), name).toBeLessThan(.0095);
    }
    expect(bounds(root, 'right_lapel').min.x).toBeLessThan(-.14);
    if (sash) expect(bounds(root, 'right_lapel').min.y).toBeLessThan(bounds(root, 'waist_sash').max.y);
  });

  it('opens real vents below the side seams and closes them on the unbelted preset', () => {
    const asset = getAsset('mongolian-deel')!;
    const open = asset.createAsset();
    const closed = asset.createAsset(asset.presets.plain);
    const across = new Raycaster(new Vector3(-1, .1, 0), new Vector3(1, 0, 0));
    expect(across.intersectObject(open.getObjectByName('deel_body')!)).toHaveLength(0);
    expect(across.intersectObject(closed.getObjectByName('deel_body')!).length).toBeGreaterThan(0);
    for (const name of ['side_slit_left', 'side_slit_right', 'waist_sash', 'sash_tail', 'sash_knot', 'hem_trim']) {
      expect(closed.getObjectByName(name), name).toBeUndefined();
    }
  });
});

describe('Jingxi embroidery', () => {
  it.each([.06, .09, .1])('sews each cord into the quilted shell at diameter %s', diameter => {
    const ball = getAsset('jingxi-ball')!;
    for (const sideTassels of [true, false]) {
      const g = ball.createAsset({ diameter, sideTassels });
      checkShell(g);
      const panels = g.children.filter(o => o.name.startsWith('panel_'));
      expect(panels).toHaveLength(12);
      const shell = panels.concat(g.children.filter(o => o.name.endsWith('_flowers') || o.name === 'embroidery'));
      const center = bounds(g, 'embroidery').getCenter(new Vector3());
      const ties = g.children.filter(o => o.name.endsWith('_tie'));
      expect(ties).toHaveLength(sideTassels ? 5 : 1);
      for (const tie of ties) {
        const cord = vertices(g, tie.name);
        // Compare radial distances with the actual sewn surface, not the
        // ball's bounding box, which also encloses air around each cord.
        const depths = cord.map(v => {
          const dir = v.clone().sub(center).normalize();
          const ray = new Raycaster(center.clone().add(dir), dir.negate());
          const hit = ray.intersectObjects(shell)[0]!;
          return hit.point.distanceTo(center) - v.distanceTo(center);
        });
        expect(Math.max(...depths), tie.name).toBeGreaterThan(diameter * .005);
        expect(Math.min(...depths), tie.name).toBeLessThan(-diameter * .04);
        const prefix = tie.name.slice(0, -3);
        const bead = bounds(g, prefix + 'bead');
        expect(cord.some(v => bead.containsPoint(v))).toBe(true);
        for (const [above, below] of [['bead', 'knot'], ['knot', 'binding'], ['binding', 'fringe']] as const) {
          expect(bounds(g, prefix + above).min.y).toBeCloseTo(bounds(g, prefix + below).max.y, 6);
        }
      }
      const knot = bounds(g, 'knot');
      for (const sign of [-1, 1]) {
        expect(vertices(g, 'loop').some(v => v.x * sign > 0 && knot.containsPoint(v))).toBe(true);
      }
    }
  });
});
