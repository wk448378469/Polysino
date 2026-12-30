import { Box3, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3, type Group } from 'three';
import { describe, expect, it } from 'vitest';
import { assets } from '@polysino/assets';
import { checkShell, copiesOf, touches } from './mesh-assertions.ts';

const make = (id: string, input = {}) => assets.find(a => a.meta.id === id)!.createAsset(input) as Group;
const part = (group: Group, name: string) => {
  const mesh = group.children.find(c => c.name === name);
  if (!(mesh instanceof Mesh)) throw new Error('missing part ' + name);
  return mesh;
};
const box = (group: Group, name: string) => new Box3().setFromObject(part(group, name));
const gap = (a: Box3, b: Box3) => Math.max(...(['x', 'y', 'z'] as const).map(k => Math.max(a.min[k] - b.max[k], b.min[k] - a.max[k])));
const both = new MeshBasicMaterial({ side: DoubleSide });
const firstHit = (group: Group, from: Vector3, to: Vector3) => {
  group.traverse(o => { if (o instanceof Mesh) o.material = both; });
  group.updateMatrixWorld(true);
  return new Raycaster(from, to.clone().normalize()).intersectObjects(group.children)[0];
};
const only = (group: Group, keep: RegExp) => {
  for (const child of [...group.children]) if (!keep.test(child.name)) group.remove(child);
  return group;
};

function checkEachContact(copies: Mesh, count: number, support: Mesh) {
  copiesOf(copies, count).forEach((copy, i) => {
    expect(touches(copy, support), copies.name + ' #' + (i + 1)).toBe(true);
  });
}

describe('continuous hats', () => {
  it.each([
    ['yugur-tassel-hat', {}, /^(lining_|brim_(?!zigzag|flowers)|braid|crown_)/],
    ['yugur-tassel-hat', { braid: false }, /^(lining_|brim_(?!zigzag|flowers)|crown_)/],
    ['yugur-tassel-hat', { crown: 'flat' }, /^(lining_|brim_|braid|crown_(?!rim))/],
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
  it.each(['egg', 'necked', 'chased'])('opens the %s ewer when its lid is removed', form => {
    const y = (lid: boolean) => {
      const ewer = make('hui-ewer', { lid, form });
      // Upright and full, it must not run over through the spout.
      const outlet = new Box3().setFromObject(part(ewer, 'spout_rim')), lip = new Box3().setFromObject(part(ewer, 'lip'));
      // On the exhibited egg-shaped ewer the outlet is about level with the mouth.
      if (form === 'egg') expect(Math.abs(outlet.max.y - lip.max.y)).toBeLessThan(.006);
      else expect(outlet.min.y).toBeGreaterThan(lip.max.y);
      const c = box(ewer, 'body').getCenter(new Vector3());
      return firstHit(ewer, new Vector3(c.x + .002, 1, c.z + .001), new Vector3(0, -1, 0))!.point.y;
    };
    expect(y(true)).toBeGreaterThan(.29);
    expect(y(false)).toBeLessThan(.04);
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
  it('keeps the crossbow string the same length when it is drawn', () => {
    const half = (string: string, length: number) => {
      const s = box(make('lisu-crossbow', { string, length }), 'string');
      return Math.hypot(s.max.x, s.max.z - s.min.z);
    };
    for (const length of [.57, .74, .8]) expect(Math.abs(half('drawn', length) - half('rest', length))).toBeLessThan(.012);
  });
  it('sets every platform shoe block against the sole', () => {
    for (const sole of ['horseHoof', 'flowerpot', 'boat']) for (const heel of [.05, .1, .15]) {
      const shoes = make('manchu-platform-shoes', { sole, heel });
      const block = Math.max(...shoes.children.filter(c => /^left_block_/.test(c.name)).map(c => box(shoes, c.name).max.y));
      expect(block).toBeGreaterThanOrEqual(box(shoes, 'left_welt').min.y - 1e-6);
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
  it('holds the Li roof on three tall and six short posts in both forms', () => {
    for (const floor of ['ground', 'raised']) for (const length of [7, 14]) {
      const house = make('li-boat-house', { floor, length }), ground = box(house, 'floor').max.y, beams = box(house, 'roof_beams');
      const tall = box(house, 'tall_posts'), short = box(house, 'short_posts');
      for (const posts of [tall, short]) expect(posts.min.y).toBeCloseTo(ground, 3);
      expect(tall.max.y).toBeGreaterThan(beams.max.y - .15);
      expect(short.max.y).toBeLessThan(tall.max.y - .5);
      expect(tall.max.x - tall.min.x).toBeLessThan(.2);
      // The grass reaches well below the top of the side walls and past both gables.
      const grass = box(house, 'thatch_courses');
      expect(box(house, 'thatch_fringe').min.y).toBeLessThan(box(house, 'side_walls').max.y - .4);
      expect(grass.max.z).toBeGreaterThan(box(house, 'gable_walls').max.z + .5);
      // Both doors line up, so a level ray passes through the house.
      expect(firstHit(house, new Vector3(1, ground + 1.2, length), new Vector3(0, 0, -1))).toBeUndefined();
      // No daylight through the roof.
      for (let i = -9; i <= 9; i++) expect(firstHit(house, new Vector3(i * .29, 9, .37), new Vector3(0, -1, 0))?.object.name).toMatch(/^thatch/);
    }
    expect(make('li-boat-house', { openRoof: true }).children.some(c => /thatch|vault/.test(c.name))).toBe(false);
  });
});

describe('open wind instruments and vessels', () => {
  it.each(['single', 'pair'])('keeps the %s eagle flute open with and without its trim', set => {
    for (const engraving of [false, true]) for (const cord of [false, true]) {
      const g = make('tajik-eagle-flute', { set, engraving, cord });
      const names = set === 'single' ? ['single'] : ['left', 'right'];
      for (const name of names) {
        // Average the near end ring to recover its centre after centring the model.
        const tube = part(g, name + '_flute'), pos = tube.geometry.getAttribute('position');
        const start = new Vector3(), p = new Vector3();
        const ring = new Map<string, Vector3>();
        const min = box(g, tube.name).min.x;
        for (let i = 0; i < pos.count; i++) {
          p.fromBufferAttribute(pos, i);
          if (p.x < min + .004) ring.set(p.toArray().join(','), p.clone());
        }
        for (const v of ring.values()) start.add(v);
        start.divideScalar(ring.size);
        const at = (t: number) => start.clone().add(new Vector3(.25 * t, 0, (name === 'right' ? -1 : 1) * .004 * Math.sin(Math.PI * t)));
        for (let i = 0; i < 20; i++) {
          const from = at(i / 20), to = at((i + 1) / 20);
          const hit = firstHit(g, from, to.clone().sub(from));
          expect(hit?.distance ?? Infinity).toBeGreaterThan(from.distanceTo(to));
        }
        // Holes sit 22 mm apart, counted from the far end.
        for (const t of [3, 2, 1].map(i => 1 - i * .022 / .25)) {
          const from = at(t);
          expect(firstHit(g, from, new Vector3(0, 1, 0))).toBeUndefined();
          expect(firstHit(g, from, new Vector3(0, -1, 0))?.object.name).toBe(tube.name);
        }
      }
    }
  });

  it('joins tone hole walls to both sides of each pipe', () => {
    checkShell(only(make('tajik-eagle-flute', { set: 'single' }), /^single_(flute|finger_holes)$/));
    for (const gourd of ['round', 'long']) checkShell(only(make('lahu-gourd-sheng', { gourd }), /^(bamboo_pipes|finger_holes)$/));
    const organ = make('lahu-gourd-sheng', { gourd: 'long', height: .43 });
    // The ring of pipes stands 35 mm in from the back of the gourd.
    const ringX = box(organ, 'gourd').min.x + .035;
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * 2 * Math.PI + .3, out = new Vector3(Math.sin(a), 0, Math.cos(a));
      const from = new Vector3(ringX, .138, 0).addScaledVector(out, .017);
      expect(firstHit(organ, from, out)).toBeUndefined();
      expect(firstHit(organ, from, out.clone().negate())?.object.name).toBe('bamboo_pipes');
    }
    const mouth = box(organ, 'mouth_rim').getCenter(new Vector3());
    const inward = new Vector3(-1, 2.5 / 19, 0).normalize();
    expect(firstHit(organ, mouth.addScaledVector(inward, -.002), inward)?.distance ?? Infinity).toBeGreaterThan(.025);
  });

  it('leaves the clay ewer open under its arched handle', () => {
    const ewer = make('hui-ewer', { form: 'bail', finish: 'clay' });
    expect(part(ewer, 'body').userData.zone).toBe('clay');
    checkShell(only(make('hui-ewer', { form: 'bail', finish: 'clay' }), /^(body|inside|lip|spout.*|foot)$/));
    const c = box(ewer, 'body').getCenter(new Vector3()), handle = box(ewer, 'handle');
    // The handle crosses above the mouth; beside it one looks straight down to the floor.
    expect(firstHit(ewer, new Vector3(c.x + .002, 1, c.z + .001), new Vector3(0, -1, 0))!.object.name).toBe('handle');
    expect(firstHit(ewer, new Vector3(c.x + .002, 1, c.z + .04), new Vector3(0, -1, 0))!.object.name).toBe('inside');
    expect(handle.max.y).toBeCloseTo(.3, 3);
    // Its feet stay in the thickness of the wall.
    expect(handle.min.y).toBeGreaterThan(.14);
  });

  it('joins the hollow spout to both ewer walls and uses glaze on the ceramic version', () => {
    const ewer = make('hui-ewer', { form: 'necked', finish: 'glaze' });
    expect(part(ewer, 'body').userData.zone).toBe('glaze');
    expect(part(make('hui-ewer'), 'body').userData.zone).toBe('metal');
    checkShell(only(ewer, /^(body|inside|lip|spout.*|foot)$/));
    const origin = box(ewer, 'body').getCenter(new Vector3());
    origin.y = .078;
    const hit = firstHit(ewer, origin, new Vector3(-1, 0, 0))!;
    expect(hit.distance).toBeGreaterThan(.09);
    expect(hit.object.name).toBe('spout_hole');
    const rim = box(ewer, 'spout_rim').getCenter(new Vector3());
    expect(firstHit(ewer, rim, new Vector3(1, .5, 0))!.distance).toBeGreaterThan(.01);
  });
});

describe('visible surfaces and supports', () => {
  it.each(['up', 'down'])('keeps the lining below the felt crown with the brim %s', brim => {
    for (const height of [.2, .26, .32]) {
      const hat = make('kyrgyz-felt-hat', { brim, height, tassel: false });
      const hit = firstHit(hat, new Vector3(.0007, 1, .0003), new Vector3(0, -1, 0))!;
      expect(hit.object.name).toMatch(/^crown_/);
      expect(hit.point.y).toBeCloseTo(height, 3);
      expect(box(hat, 'lining_peak').max.y).toBeLessThan(hit.point.y);
    }
  });

  it.each([['corded', '_waves'], ['small', '_clouds']] as const)('faces the painting outwards on the %s drum', (form, paint) => {
    const drum = make('yao-long-drum', { form });
    const c = box(drum, 'body').getCenter(new Vector3());
    const shell = part(drum, 'body');
    shell.material = both;
    for (const side of ['left', 'right']) {
      const g = part(drum, side + paint).geometry;
      const pos = g.getAttribute('position'), normal = g.getAttribute('normal');
      for (let i = 0; i < pos.count; i += 3) {
        const mid = new Vector3();
        for (let j = 0; j < 3; j++) mid.add(new Vector3().fromBufferAttribute(pos, i + j));
        mid.divideScalar(3);
        const origin = new Vector3(mid.x, c.y, c.z), radial = mid.clone().sub(origin);
        expect(new Vector3().fromBufferAttribute(normal, i).dot(radial)).toBeGreaterThan(0);
        const radius = new Raycaster(origin, radial.clone().normalize()).intersectObject(shell)[0]!.distance;
        expect(radial.length()).toBeGreaterThan(radius);
      }
    }
  });

  it.each(['four', 'six', 'eight'])('grounds the %s corner tower ladder against the sill', corners => {
    for (const height of [12, 20, 30]) {
      const tower = make('qiang-watchtower', { corners, height });
      expect(box(tower, 'log_ladder').min.y).toBeCloseTo(0, 5);
      expect(touches(part(tower, 'log_ladder'), part(tower, 'door_frame'))).toBe(true);
    }
  });

  it.each(['four', 'six', 'eight'])('fixes the balcony, raised back and white stones to the %s corner tower', corners => {
    for (const height of [12, 20, 30]) {
      const tower = make('qiang-watchtower', { corners, height }), rim = part(tower, 'parapet_top');
      const walls = ['stone_light', 'stone_mid', 'stone_dark'].map(name => part(tower, name));
      expect(walls.some(wall => touches(part(tower, 'balcony'), wall))).toBe(true);
      expect(touches(part(tower, 'balcony_roof'), part(tower, 'balcony'))).toBe(true);
      expect(touches(part(tower, 'raised_back'), rim)).toBe(true);
      expect(touches(part(tower, 'raised_back_roof'), part(tower, 'raised_back_lintel'))).toBe(true);
      // The raised part covers only the rear half of the terrace.
      expect(box(tower, 'raised_back').max.z).toBeLessThan(.001);
      expect(box(tower, 'balcony').min.y).toBeGreaterThan(box(tower, 'door_frame').max.y - .5);
    }
  });

  it.each(['large', 'small'])('rests the oars and projects the eyes on the %s hull', size => {
    const boat = make('tao-plank-boat', { size });
    const rail = part(boat, 'gunwales'), oars = part(boat, 'oars');
    checkEachContact(oars, size === 'large' ? 10 : 2, rail);
    const eye = part(boat, 'eye_ring_1').geometry.getAttribute('position');
    only(boat, /^hull_(white|red|black)$/);
    for (let i = 0; i < eye.count; i += 3) {
      const p = new Vector3().fromBufferAttribute(eye, i);
      const hit = firstHit(boat, p, new Vector3(0, 0, -Math.sign(p.z)))!;
      expect(hit.distance).toBeCloseTo(.0006, 5);
    }
  });

  it('rests both beaters on the drum across the depth range', () => {
    for (const depth of [1.1, 1.3, 1.5]) {
      const drum = make('jino-sun-drum', { depth });
      checkEachContact(part(drum, 'mallets'), 2, part(drum, 'shell'));
    }
  });

  it('seats the deck rails, display stand, sword pin and bolts', () => {
    for (const [id, a, b] of [
      ['dai-bamboo-house', 'railings', 'deck_floor'],
      ['maonan-flower-hat', 'display_stand', 'top_mesh_middle'],
      ['jingpo-festival-pillars', 'crossing_pin', 'right_sword_blade'],
      ['lisu-crossbow', 'spare_bolts', 'quiver_base'],
    ] as const) {
      const model = make(id);
      expect(touches(part(model, a), part(model, b)), id).toBe(true);
    }
  });

  it('raises the sun boards above the moon boards, over one long hornbill crosspiece', () => {
    const g = make('jingpo-festival-pillars'), beam = box(g, 'crosspiece');
    for (const side of ['left', 'right']) {
      const tall = box(g, `inner_${side}_board`), low = box(g, `outer_${side}_board`);
      expect(tall.max.y - low.max.y).toBeGreaterThan(.5);
      for (const post of [tall, low]) {
        expect(post.max.x - post.min.x).toBeLessThan(1);
        expect(beam.min.x).toBeLessThan(post.min.x - 2);
        expect(beam.max.x).toBeGreaterThan(post.max.x + 2);
      }
      // The blades cross, so each hilt rests against the board opposite its tip.
      const hilt = part(g, side + '_sword_hilt'), other = side === 'left' ? 'inner_right_board' : 'inner_left_board';
      expect(touches(hilt, part(g, other))).toBe(true);
    }
    expect(new Box3().setFromObject(g).max.y).toBeCloseTo(13, 1);
    expect(g.children.some(c => c.name === 'hornbill')).toBe(false);
    const carved = make('jingpo-festival-pillars', { birds: true });
    for (const bird of ['hornbill', 'peacock']) expect(touches(part(carved, bird), part(carved, 'crosspiece'))).toBe(true);
  });

  it('ties the woven basket to the Lisu quiver and hangs a strap from each', () => {
    for (const length of [.57, .8]) {
      const g = make('lisu-crossbow', { basket: true, length });
      expect(touches(part(g, 'basket_bindings'), part(g, 'quiver_bindings'), .001)).toBe(true);
      for (const name of ['basket_bindings', 'quiver_bindings']) expect(touches(part(g, 'straps'), part(g, name), .001), name).toBe(true);
      expect(touches(part(g, 'basket'), part(g, 'display_rests'))).toBe(false);
      expect(g.children.some(c => c.name === 'quiver_strap')).toBe(false);
    }
    expect(make('lisu-crossbow', { basket: true, quiver: false }).children.some(c => c.name.startsWith('basket'))).toBe(false);
  });

  it('ends the Nongqiu crosspiece in a hornbill head, joined piece to piece', () => {
    for (const birds of [false, true]) {
      const g = make('jingpo-festival-pillars', { style: 'nongqiu', birds });
      expect(touches(part(g, 'head_neck'), part(g, 'crosspiece'))).toBe(true);
      for (const name of ['head_casque', 'head_beak']) expect(touches(part(g, name), part(g, 'head_neck')), name).toBe(true);
      expect(box(g, 'head_beak').max.x).toBeGreaterThan(box(g, 'crosspiece').max.x + 1);
      if (birds) expect(touches(part(g, 'peacock'), part(g, 'crosspiece'))).toBe(true);
    }
  });

  it('keeps the blade clear of the sheath wall when seated', () => {
    const knife = make('baoan-knife', { display: 'sheathed' });
    const blade = part(knife, 'blade'), sheath = part(knife, 'sheath');
    expect(touches(blade, sheath)).toBe(false);
    expect(touches(part(knife, 'bolster'), part(knife, 'sheath_mouth'))).toBe(true);
  });
});

describe('Wa log drum slot', () => {
  it('lays each log in two grounded trestles', () => {
    const g = make('wa-wooden-drum', { mallets: false });
    for (const name of ['mother', 'father']) {
      expect(box(g, name + '_trestles').min.y).toBeCloseTo(0, 5);
      expect(touches(part(g, name + '_trestles'), part(g, name + '_log'))).toBe(true);
      expect(box(g, name + '_log').min.y).toBeGreaterThan(.3);
    }
    expect(box(g, 'mother_trestles').max.x).toBeLessThan(box(g, 'father_trestles').min.x);
  });
  it('shelters the drums under an open house at every drum size', () => {
    for (const length of [1.5, 2]) {
      const g = make('wa-wooden-drum', { house: true, length }), posts = box(g, 'house_posts'), roof = box(g, 'house_thatch');
      expect(box(g, 'house_footings').min.y).toBeCloseTo(0, 5);
      expect(touches(part(g, 'house_posts'), part(g, 'house_footings'))).toBe(true);
      expect(touches(part(g, 'house_beams'), part(g, 'house_posts'))).toBe(true);
      expect(touches(part(g, 'house_beams'), part(g, 'house_thatch_under'))).toBe(true);
      for (const name of ['mother_log', 'father_log', 'mother_trestles', 'mallet_2']) {
        const b = box(g, name);
        expect(Math.max(-b.min.x, b.max.x)).toBeLessThan(posts.max.x - .3);
        expect(Math.max(-b.min.z, b.max.z)).toBeLessThan(roof.max.z - 1);
      }
      // The timbers stay under the grass.
      for (let x = -2.4; x <= 2.4; x += .24) for (const z of [-2.05, .1, 2.05])
        expect(firstHit(g, new Vector3(x, 9, z), new Vector3(0, -1, 0))?.object.name).toMatch(/^house_thatch/);
    }
  });
  it.each(['plain', 'triangles'] as const)('follows the recorded slot and a chamber deepest in the middle (%s)', carving => {
    const drum = make('wa-wooden-drum', { set: 'father', mallets: false, carving });
    checkShell(only(make('wa-wooden-drum', { set: 'father', mallets: false, carving }), /^father_(log|triangles|slot_lips|chamber|cut_ends)$/));
    const lips = box(drum, 'father_slot_lips'), log = box(drum, 'father_log'), c = log.getCenter(new Vector3());
    expect(lips.max.z - lips.min.z).toBeCloseTo(1.1, 4);
    expect(log.max.z - log.min.z).toBeCloseTo(1.5, 4);
    expect(lips.max.x - lips.min.x).toBeCloseTo(.11, 3);
    const depth = (z: number) => log.max.y - firstHit(drum, new Vector3(c.x + .003, 2, c.z + z), new Vector3(0, -1, 0))!.point.y;
    expect(depth(0)).toBeGreaterThan(depth(.45) + .1);
    expect(depth(.45)).toBeGreaterThan(depth(.53));
    expect(depth(0)).toBeLessThan(log.max.y - log.min.y - .04);
    // 6 cm across the middle: open at 2.5 cm off centre, solid at 3.5 cm.
    const top = (x: number) => log.max.y - firstHit(drum, new Vector3(c.x + x, 2, c.z), new Vector3(0, -1, 0))!.point.y;
    expect(top(.025)).toBeGreaterThan(.2);
    expect(top(.035)).toBeLessThan(.02);
  });
});
