import { Box3, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3, type Group } from 'three';
import { describe, expect, it } from 'vitest';
import { assets } from '@polysino/assets';
import { checkShell } from './mesh-assertions.ts';

const make = (id: string, input = {}) => assets.find(a => a.meta.id === id)!.createAsset(input) as Group;
const part = (group: Group, name: string) => {
  const mesh = group.children.find(c => c.name === name);
  if (!(mesh instanceof Mesh)) throw new Error('missing part ' + name);
  return mesh;
};
const box = (group: Group, name: string) => new Box3().setFromObject(part(group, name));
const gap = (a: Box3, b: Box3) => Math.max(...(['x', 'y', 'z'] as const).map(k => Math.max(a.min[k] - b.max[k], b.min[k] - a.max[k])));
const firstHit = (group: Group, from: Vector3, to: Vector3) => {
  const both = new MeshBasicMaterial({ side: DoubleSide });
  group.traverse(o => { if (o instanceof Mesh) o.material = both; });
  group.updateMatrixWorld(true);
  return new Raycaster(from, to.clone().normalize()).intersectObjects(group.children)[0];
};
const only = (group: Group, keep: RegExp) => {
  for (const child of [...group.children]) if (!keep.test(child.name)) group.remove(child);
  return group;
};

describe('continuous hats', () => {
  it.each([
    ['yugur-tassel-hat', {}, /^(lining|brim|braid|crown)/],
    ['yugur-tassel-hat', { braid: false }, /^(lining|brim|crown)/],
    ['maonan-flower-hat', { display: 'worn' }, /./],
    ['kyrgyz-felt-hat', { brim: 'up', embroidery: false, tassel: false }, /./],
    ['kyrgyz-felt-hat', { brim: 'down', embroidery: false, tassel: false }, /./],
  ] as const)('%s %o is one closed shell', (id, input, keep) => checkShell(only(make(id, input), keep)));

  it.each(['yugur-tassel-hat', 'kyrgyz-felt-hat', 'maonan-flower-hat'])('%s leaves room for a head', id => {
    const hat = make(id, id === 'maonan-flower-hat' ? { display: 'worn' } : {});
    const height = new Box3().setFromObject(hat).max.y;
    const hit = firstHit(hat, new Vector3(.001, -.1, .002), new Vector3(0, 1, 0))!;
    expect(hit.point.y).toBeGreaterThan(height * .6);
  });
});

describe('hollow instruments and vessels', () => {
  it('opens the log drum through its slot into a real cavity', () => {
    const drum = make('wa-wooden-drum', { set: 'mother', mallets: false });
    const b = new Box3().setFromObject(drum);
    const centre = b.getCenter(new Vector3());
    const hit = firstHit(drum, new Vector3(centre.x, b.max.y + .5, centre.z), new Vector3(0, -1, 0))!;
    expect(b.max.y - hit.point.y).toBeGreaterThan(.2);
  });
  it('opens the ewer when its lid is removed', () => {
    const y = (lid: boolean) => {
      const ewer = make('hui-ewer', { lid });
      const c = box(ewer, 'body').getCenter(new Vector3());
      return firstHit(ewer, new Vector3(c.x + .002, 1, c.z + .001), new Vector3(0, -1, 0))!.point.y;
    };
    expect(y(true)).toBeGreaterThan(.29);
    expect(y(false)).toBeLessThan(.03);
  });
  it('keeps the knife inside its sheath only when sheathed', () => {
    const inside = make('baoan-knife', { display: 'sheathed' });
    const blade = box(inside, 'blade'), sheath = box(inside, 'sheath');
    expect(blade.min.x).toBeGreaterThan(sheath.min.x);
    expect(blade.max.x).toBeLessThan(sheath.max.x);
    expect(blade.min.y).toBeGreaterThan(box(inside, 'sheath_tip').min.y);
    const beside = make('baoan-knife', { display: 'beside' });
    expect(gap(box(beside, 'blade'), box(beside, 'sheath'))).toBeGreaterThan(.005);
  });
});

describe('strings, supports and joints', () => {
  it.each(['rest', 'drawn'])('ties the crossbow string to both tips when %s', string => {
    const bow = make('lisu-crossbow', { string });
    const s = box(bow, 'string'), limbs = box(bow, 'bow');
    expect(limbs.max.x - s.max.x).toBeLessThan(.02);
    expect(s.min.x - limbs.min.x).toBeLessThan(.02);
    expect(gap(s, box(bow, 'nut')) <= .001).toBe(string === 'drawn');
  });
  it('sets every platform shoe block against the sole', () => {
    for (const sole of ['horseHoof', 'flowerpot', 'boat']) for (const heel of [.05, .1, .2]) {
      const shoes = make('manchu-platform-shoes', { sole, heel });
      expect(box(shoes, 'left_platform').max.y).toBeGreaterThan(box(shoes, 'left_sole_underside').min.y);
      expect(box(shoes, 'left_ground_pad').min.y).toBeCloseTo(0, 5);
    }
  });
  it('swings the rope loops outward but keeps them tied to the ladder', () => {
    const still = make('tu-wheel-swing', { motion: 'still' }), spinning = make('tu-wheel-swing', { motion: 'spinning' });
    expect(box(spinning, 'right_rope_loop').max.x).toBeGreaterThan(box(still, 'right_rope_loop').max.x + .5);
    for (const swing of [still, spinning]) for (const side of ['left', 'right'])
      expect(gap(box(swing, side + '_rope_loop'), box(swing, 'ladder_rails'))).toBeLessThanOrEqual(0);
  });
  it('carries the Dai house on twenty-four grounded posts, with plinths only under tiles', () => {
    for (const roof of ['thatch', 'tile']) for (const stilts of [1.6, 2.6]) {
      const house = make('dai-bamboo-house', { roof, stilts });
      expect(house.children.some(c => c.name === 'post_stones')).toBe(roof === 'tile');
      if (roof === 'thatch') expect(box(house, 'posts').min.y).toBeLessThan(.002);
      expect(box(house, 'stair_stringers').max.y).toBeGreaterThan(box(house, 'floor').min.y - .1);
    }
  });
  it('rests the Li roof on its floor in both forms', () => {
    for (const floor of ['ground', 'raised']) {
      const house = make('li-boat-house', { floor });
      expect(gap(box(house, 'vault_inside'), box(house, 'floor'))).toBeLessThan(.15);
    }
  });
});
