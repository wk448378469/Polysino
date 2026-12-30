import { Box3, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3, type Group } from 'three';
import { describe, expect, it } from 'vitest';
import { assets } from '@polysino/assets';
import { checkShell, copiesOf, floatingParts, touches } from './mesh-assertions.ts';

const ids = ['blang-ding', 'pumi-goat-lute', 'nu-dabiya', 'qiang-flute', 'manchu-octagonal-drum', 'sapayi', 'gelao-bamboo-ball',
  'mulao-coal-pot', 'medog-stone-pot', 'paiwan-linked-cup', 'tatar-embroidered-cap', 'naxi-star-cape', 'shui-baby-carrier',
  'derung-blanket', 'dongxiang-felt-bow', 'xibe-xili-mama', 'buyei-slab-house', 'salar-wattle-house', 'russian-log-house', 'medog-rattan-bridge'];
const asset = (id: string) => assets.find(a => a.meta.id === id)!;
const make = (id: string, input = {}) => asset(id).createAsset(input) as Group;
const part = (group: Group, name: string) => {
  const mesh = group.children.find(c => c.name === name);
  if (!(mesh instanceof Mesh)) throw new Error('missing part ' + name);
  return mesh;
};
const only = (group: Group, ...names: string[]) => {
  for (const child of [...group.children]) if (!names.includes(child.name)) group.remove(child);
  expect(group.children).toHaveLength(names.length);
  return group;
};
const solid = new MeshBasicMaterial({ side: DoubleSide });
const hits = (group: Group, from: [number, number, number], to: [number, number, number]) => {
  for (const o of group.children) if (o instanceof Mesh) o.material = solid;
  group.updateMatrixWorld(true);
  return new Raycaster(new Vector3(...from), new Vector3(...to).normalize()).intersectObjects(group.children);
};

describe('every loose piece is held by something', () => {
  // The default, each other choice or toggle, and both ends of each range.
  const cases = ids.flatMap(id => [{}, ...Object.entries(asset(id).params).flatMap(([key, p]) => {
    const values = p.type === 'choice' ? p.options! : p.type === 'toggle' ? [true, false] : p.type === 'range' ? [p.min!, p.max!] : [];
    return values.filter(v => v !== p.default).map(v => ({ [key]: v }));
  })].map(input => [id, input] as const));
  it.each(cases)('%s %j', (id, input) => {
    expect(floatingParts(make(id, input), asset(id).meta.triangleBudget > 2000 ? .012 : .0016)).toEqual([]);
  });
});

describe('strings and sound chambers', () => {
  it.each([
    ['blang-ding', {}, 4], ['pumi-goat-lute', {}, 4], ['nu-dabiya', {}, 4],
    ['lisu-waist-fiddle', { length: .3 }, 2], ['lisu-waist-fiddle', { length: .6 }, 2],
    ['tibetan-lute', {}, 6], ['tibetan-lute', { head: 'plain', ornament: false }, 6],
    ['rawap', { pegbox: 'bent' }, 5], ['rawap', { pegbox: 'straight' }, 5],
    ['rawap', { pegbox: 'bent', resonators: 'six' }, 7], ['rawap', { pegbox: 'straight', resonators: 'six' }, 7],
  ] as const)('routes each %s string to its own shaft without crossing the head or another string on %j', (id, input, count) => {
    const g = make(id, input);
    const rawap = id === 'rawap', fiddle = id === 'lisu-waist-fiddle';
    const strings = rawap
      ? [part(g, 'main_string'), ...copiesOf(part(g, 'sympathetic_strings'), count - 1)]
      : copiesOf(part(g, 'strings'), count);
    const pegs = copiesOf(part(g, 'pegs'), count);
    const anchors = ['bridge', 'nut', rawap ? 'string_holder' : fiddle ? 'tail_loop' : 'tailpiece'];
    if (fiddle) anchors.push('bow_hair');
    if ('pegbox' in input && input.pegbox === 'bent') {
      anchors.push('string_guide');
      expect(touches(part(g, 'string_guide'), part(g, 'peg_box'))).toBe(true);
    }
    const assigned = new Set<number>();
    strings.forEach((string, i) => {
      for (const name of anchors) expect(touches(string, part(g, name)), name + ' at ' + i).toBe(true);
      for (const name of ['head', 'head_arc', 'peg_tips', 'peg_box', 'neck']) {
        if (g.getObjectByName(name)) expect(touches(string, part(g, name)), name + ' at ' + i).toBe(false);
      }
      for (const other of strings.slice(i + 1)) expect(touches(string, other)).toBe(false);
      const hits = pegs.flatMap((peg, j) => touches(string, peg) ? [j] : []);
      expect(hits, 'peg contacts for string ' + i).toHaveLength(1);
      assigned.add(hits[0]!);
    });
    expect(assigned.size).toBe(count);
  });

  it('keeps both tovshuur strings clear of the foot of the peg box', () => {
    const g = make('tovshuur');
    for (const [name, peg] of [['string_low_peg', 'peg_l'], ['string_high_peg', 'peg_r']] as const) {
      const span = part(g, name);
      expect(touches(span, part(g, 'nut'))).toBe(true);
      expect(touches(span, part(g, peg))).toBe(true);
      expect(touches(span, part(g, 'peg_box'))).toBe(false);
    }
  });

  it.each(['blang-ding', 'nu-dabiya'])('opens the sound holes of %s into the body', id => {
    const g = only(make(id), 'soundboard', 'body_back');
    const box = new Box3().setFromObject(part(g, 'soundboard'));
    let through = 0;
    for (let i = 1; i < 60; i++) for (let j = 1; j < 60; j++) {
      const x = box.min.x + (box.max.x - box.min.x) * i / 60, y = box.min.y + (box.max.y - box.min.y) * j / 60;
      if (hits(g, [x, y, 1], [0, 0, -1])[0]?.object.name === 'body_back') through++;
    }
    expect(through).toBeGreaterThan(3);
  });

  it('leaves both flute pipes clear from reed to foot', () => {
    const g = only(make('qiang-flute', { tassel: false }), 'pipes', 'reeds');
    const box = new Box3().setFromObject(part(g, 'pipes')), y = (box.min.y + box.max.y) / 2;
    for (const k of [-1, 1]) expect(hits(g, [-1, y, k * (box.max.z - box.min.z) / 4], [1, 0, 0])).toEqual([]);
  });
});

describe('supports and fittings', () => {
  it.each(['up', 'down'])('rests the deer hat on a continuous display stand with flaps %s', flaps => {
    const g = make('roe-deer-hat', { flaps });
    const chain = ['display_base', 'display_post', 'display_neck', 'display_head', 'hide_band'];
    for (let i = 1; i < chain.length; i++) expect(touches(part(g, chain[i - 1]!), part(g, chain[i]!)), chain[i]).toBe(true);
  });

  it('seats the Ordos band on the display head', () => {
    const g = make('ordos-headdress');
    expect(touches(part(g, 'display_head'), part(g, 'headband_lining'))).toBe(true);
  });

  it.each(['open', 'closed'])('fastens the window surrounds and %s shutters to the logs', shutters => {
    for (const layers of [15, 16, 17, 18]) {
      expect(floatingParts(make('russian-log-house', { layers, shutters }), .0001)).toEqual([]);
    }
  });

  it('supports both reeds and both rings, including the horn rattle', () => {
    for (const [id, input, name, seat] of [
      ['qiang-flute', {}, 'reeds', 'pipes'],
      ['sapayi', { kind: 'horn' }, 'big_rings', 'staples'],
      ['sapayi', { kind: 'wood' }, 'big_rings', 'staples'],
    ] as const) {
      const g = make(id, input);
      for (const piece of copiesOf(part(g, name), 2)) expect(touches(piece, part(g, seat)), name).toBe(true);
    }
  });

  it('attaches every miniature cradle to its thread', () => {
    for (const generations of [3, 4, 5]) {
      const g = make('xibe-xili-mama', { generations });
      for (const piece of copiesOf(part(g, 'cradles'), generations === 5 ? 3 : 2)) {
        expect(touches(piece, part(g, 'threads'))).toBe(true);
      }
    }
  });

  it('rests both coal pot lids on the lip and the basket floor on its lining', () => {
    for (const form of ['jar', 'pan']) {
      const g = make('mulao-coal-pot', { form, lid: true });
      expect(touches(part(g, 'lid'), part(g, 'body'))).toBe(true);
    }
    const bag = make('derung-bamboo-bag');
    for (const name of ['lining_light', 'lining_dark']) expect(touches(part(bag, 'floor'), part(bag, name))).toBe(true);
  });

  it('grounds each log and ember under the Medog pot', () => {
    const g = make('medog-stone-pot');
    for (const [name, count] of [['firewood', 3], ['embers', 5]] as const) {
      for (const piece of copiesOf(part(g, name), count)) expect(new Box3().setFromObject(piece).min.y).toBeCloseTo(0, 6);
    }
  });
});

describe('hollow vessels and shells', () => {
  it.each([['jar'], ['pan']])('closes the %s pot wall around a real cavity', form => {
    const g = only(make('mulao-coal-pot', { form, lid: false }), 'body', 'inside', 'base');
    checkShell(g);
    expect(hits(g, [0, 1, 0], [0, -1, 0])[0]!.object.name).toBe('inside');
  });

  it.each(['open', 'solid'])('keeps both cups empty, with no %s bar crossing the drink', bar => {
    for (const length of [.54, .7, .78]) {
      const g = make('paiwan-linked-cup', { bar, length });
      for (const k of [-1, 1]) for (const x of [-.045, 0, .045]) expect(hits(g, [k * length * .26 + x, 1, 0], [0, -1, 0])[0]!.object.name).toBe('cup_insides');
      for (const name of ['bar', 'grips']) for (const piece of copiesOf(part(g, name), name === 'grips' || bar === 'open' ? 2 : 1)) expect(touches(part(g, 'cups'), piece), name).toBe(true);
      const size = new Box3().setFromObject(g).getSize(new Vector3());
      expect(size.x).toBeCloseTo(length, 3);
      expect(size.z).toBeCloseTo(.116, 3);
      // Only the open form lets you see between the rails.
      expect(hits(g, [0, .035, 1], [0, 0, -1]).length === 0).toBe(bar === 'open');
      checkShell(only(g, 'cups', 'cup_rims', 'cup_insides', 'cup_feet'));
    }
  });

  it.each([.54, .7, .78].flatMap(length => ['snake', 'plain'].map(carving => ({ length, carving }))))('twines two snakes between empty cups on %j', input => {
    const g = make('paiwan-linked-cup', { bar: 'twined', ...input }), cups = part(g, 'cups');
    expect(floatingParts(g, .0016)).toEqual([]);
    for (const k of [-1, 1]) for (const x of [-.045, 0, .045]) expect(hits(g, [k * input.length * .26 + x, 1, 0], [0, -1, 0])[0]!.object.name).toBe('cup_insides');
    // Nothing breaks through the walls into the drink.
    for (const k of [-1, 1]) for (const x of [-.05, -.03, .03, .05]) for (const y of [.03, .04, .05]) for (const z of [-1, 1])
      expect(hits(g, [k * input.length * .26 + x, y, 0], [0, 0, z])[0]!.object.name).toBe('cup_insides');
    // Every line cut into the figures lies on the wood.
    const lines = part(g, 'grip_lines').geometry.getAttribute('position'), wood = only(make('paiwan-linked-cup', { bar: 'twined', ...input }), 'grips', 'cups');
    for (let i = 0; i < lines.count; i++) expect(lines.getY(i) - hits(wood, [lines.getX(i), 1, lines.getZ(i)], [0, -1, 0])[0]!.point.y).toBeLessThan(.0009);
    const snakes = copiesOf(part(g, 'bar'), 2);
    for (const snake of snakes) expect(touches(cups, snake)).toBe(true);
    expect(touches(snakes[0]!, snakes[1]!)).toBe(true);
    const size = new Box3().setFromObject(g).getSize(new Vector3());
    expect(size.x).toBeCloseTo(input.length, 3); expect(size.z).toBeCloseTo(.116, 3);
    expect(new Box3().setFromObject(part(g, 'bar')).min.y).toBeGreaterThan(.004);
  });

  it.each([['women'], ['men']])('closes the %s cap with its lining under the crown', style => {
    const g = only(make('tatar-embroidered-cap', { style }), 'side', 'crown', 'lining', 'hem');
    checkShell(g);
    expect(hits(g, [.02, 1, .01], [0, -1, 0]).map(h => h.object.name)).toEqual(['crown', 'lining']);
  });

  it.each([['women'], ['men']])('stitches the padded flowers and beads onto the %s cap', style => {
    const padded = make('tatar-embroidered-cap', { style, decoration: 'padded' });
    for (const name of ['padded_flowers', 'padded_blue_flowers']) {
      for (const flower of copiesOf(part(padded, name), 3)) {
        expect(touches(flower, part(padded, 'side'))).toBe(true);
        const box = new Box3().setFromObject(flower);
        expect(box.min.y).toBeGreaterThan(0);
        expect(box.max.y).toBeLessThan(style === 'men' ? .05 : .07);
      }
    }
    const beaded = make('tatar-embroidered-cap', { style, decoration: 'beads' });
    const beads = copiesOf(part(beaded, 'beads'), 90);
    expect(beads.filter(o => touches(o, part(beaded, 'crown')))).toHaveLength(24);
    expect(beads.filter(o => touches(o, part(beaded, 'side')))).toHaveLength(66);
  });

  it('winds the bamboo ball closed on every side', () => {
    const g = make('gelao-bamboo-ball'), c = new Box3().setFromObject(part(g, 'strips')).getCenter(new Vector3());
    for (let i = 0; i < 200; i++) {
      const y = 1 - (i + .5) / 100, a = i * 2.39996, r = Math.sqrt(1 - y * y), out = new Vector3(r * Math.cos(a), y, r * Math.sin(a));
      const first = hits(g, c.clone().add(out).toArray(), out.negate().toArray())[0];
      // Whatever a ray meets first lies near the surface, so no gap opens onto the hollow.
      expect(first!.point.distanceTo(c)).toBeGreaterThan(.075 * .9);
    }
  });

  it('faces the outer side of each bamboo strip outward', () => {
    const g = make('gelao-bamboo-ball'), mesh = part(g, 'strip_lines');
    const p = mesh.geometry.getAttribute('position'), n = mesh.geometry.getAttribute('normal');
    const c = new Box3().setFromObject(part(g, 'strips')).getCenter(new Vector3());
    for (let i = 0; i < p.count; i++) expect(new Vector3().fromBufferAttribute(p, i).sub(c).dot(new Vector3().fromBufferAttribute(n, i))).toBeGreaterThan(0);
  });
});

describe('records and routes', () => {
  it('separates the generations of the Xibe cord with one more knucklebone than there are generations', () => {
    const count = (generations: number) => part(make('xibe-xili-mama', { generations }), 'knucklebones').geometry.getAttribute('position').count;
    expect(count(5) / 6).toBe(count(3) / 4);
  });

  it('leaves a walking space through the rattan bridge', () => {
    const g = make('medog-rattan-bridge', { sag: .8 });
    const floor = new Box3().setFromObject(part(g, 'woven_floor'));
    // At mid-span a walker sees no crosspiece between the floor and the hoops.
    const seen = hits(only(g, 'hoops', 'net', 'side_cables', 'main_cables'), [-1.5, floor.min.y + .9, 0], [1, 0, 0]);
    expect(seen.filter(h => h.distance < 3)).toEqual([]);
  });

  it('stops the Salar gallery floor where the stair comes up', () => {
    const g = make('salar-wattle-house'), stair = new Box3().setFromObject(part(g, 'plank_stair')), mid = stair.getCenter(new Vector3());
    expect(touches(part(g, 'plank_stair'), part(g, 'gallery_floor'), .02)).toBe(true);
    expect(hits(only(g, 'gallery_floor'), [mid.x, mid.y, mid.z], [0, 1, 0])).toEqual([]);
  });
});

describe('Mongolian tea jug', () => {
  it('opens the raised collar into the body, lowest over the handle', () => {
    const g = make('milk-tea-pot');
    expect(hits(g, [0, 1, 0], [0, -1, 0])[0]!.object.name).toBe('inside');
    const edge = part(g, 'collar_edge').geometry.getAttribute('position');
    let front = 0, back = 1;
    for (let i = 0; i < edge.count; i++) edge.getZ(i) > .05 ? front = Math.max(front, edge.getY(i)) : edge.getZ(i) < -.05 && (back = Math.min(back, edge.getY(i)));
    expect(front - back).toBeGreaterThan(.09);
    for (const name of ['spout', 'handle_lugs', 'rim_band']) expect(touches(part(g, name), part(g, 'body')), name).toBe(true);
  });

  it.each([{ mouth: 'crest' }, { mouth: 'collar', bands: 3 }, { mouth: 'collar', spout: 'none', handle: 'chain' }, { mouth: 'lid', spout: 'none' }, { shape: 'kettle' }, { handle: 'chain', bands: 0 }, { handle: 'chain', bands: 4 }, { handle: 'chain', mouth: 'lid', bands: 4 }])('holds every fitting on %j', input => {
    expect(floatingParts(make('milk-tea-pot', input), .0016)).toEqual([]);
  });

  it.each(['crest', 'collar', 'lid'])('hangs the chain from both lugs, clear of the body and hoops, with the %s mouth', mouth => {
    const g = make('milk-tea-pot', { handle: 'chain', mouth, bands: 4 });
    expect(touches(part(g, 'handle_chain'), part(g, 'handle_lugs'))).toBe(true);
    for (const c of g.children) if (/^(body|band_|foot_band)/.test(c.name)) expect(touches(part(g, 'handle_chain'), part(g, c.name)), c.name).toBe(false);
    expect(g.getObjectByName('handle')).toBeUndefined();
  });

  it('sets the spout just above a hoop, half way up the jug', () => {
    for (const bands of [2, 3, 4]) {
      const g = make('milk-tea-pot', { bands }), all = new Box3().setFromObject(g).getSize(new Vector3()).y;
      const root = new Box3().setFromObject(part(g, 'spout')).min.y, hoop = new Box3().setFromObject(part(g, `band_${bands - 1}`)).max.y;
      expect(root - hoop).toBeGreaterThan(0); expect(root - hoop).toBeLessThan(.012);
      expect(root / all).toBeGreaterThan(.45); expect(root / all).toBeLessThan(.55);
    }
  });

  it('rivets a chased brass strip along each straight edge of the upright collar', () => {
    const g = make('milk-tea-pot', { mouth: 'collar', spout: 'none' });
    for (const k of [-1, 1]) {
      const seen = Array.from({ length: 30 }, (_, i) => hits(g, [k, .31 + i * .0025, -.012], [-k, 0, 0])[0]!.object.name);
      expect(seen).toContain('collar_strips');
      expect(seen).toContain('collar_scrolls');
    }
    // Both edges stand upright, so the wall reaches as far back at the foot as at the rim.
    const open = (y: number) => hits(only(make('milk-tea-pot', { mouth: 'collar', spout: 'none' }), 'collar'), [1, y, -.034], [-1, 0, 0]).length;
    expect(open(.32)).toBe(open(.38));
    expect(touches(part(g, 'collar_strips'), part(g, 'collar_scrolls'))).toBe(true);
  });

  it('opens the upright collar behind and binds its whole rim', () => {
    const g = make('milk-tea-pot', { mouth: 'collar', spout: 'none' });
    expect(hits(only(g, 'collar', 'body'), [0, .36, -1], [0, 0, 1])[0]!.point.z).toBeGreaterThan(0);
    const h = make('milk-tea-pot', { mouth: 'collar', spout: 'none' }), rim = part(h, 'collar').geometry.getAttribute('position'), edge = part(h, 'collar_edge').geometry.getAttribute('position');
    for (let i = 0; i < rim.count; i++) {
      const v = new Vector3().fromBufferAttribute(rim, i);
      if (v.y < .296) continue;
      let near = 1;
      for (let k = 0; k < edge.count; k++) near = Math.min(near, v.distanceTo(new Vector3().fromBufferAttribute(edge, k)));
      expect(near).toBeLessThan(.0055);
    }
  });

  for (const input of [{ mouth: 'crest' }, { mouth: 'collar' }, { mouth: 'lid' }, { shape: 'kettle' }]) {
    it.each(['curved', 'straight', 'none'])('seals the vessel around the %s outlet ' + JSON.stringify(input), spout => {
      const g = make('milk-tea-pot', { ...input, spout });
      const collar = input.mouth === 'crest' || input.mouth === 'collar' ? ['collar', 'collar_inside'] : [];
      const shell = only(g, 'body', 'inside', ...collar, ...(spout === 'none' ? [] : ['spout']));
      checkShell(shell);
      const y = input.shape === 'kettle' ? .055 : .222;
      const first = hits(shell, [0, y, 0], [0, 0, 1])[0]!;
      expect(first.object.name).toBe(spout === 'none' ? 'inside' : 'spout');
    });
    it.each([0, 1, 2, 3, 4])('fits %i bands clear of the straight spout ' + JSON.stringify(input), bands => {
      const g = make('milk-tea-pot', { ...input, spout: 'straight', bands });
      const hoops = g.children.filter(m => m.name.startsWith('band_'));
      expect(hoops).toHaveLength(bands);
      for (const hoop of hoops) {
        expect(touches(part(g, hoop.name), part(g, 'body'))).toBe(true);
        expect(touches(part(g, hoop.name), part(g, 'spout'))).toBe(false);
      }
    });
  }
});

describe('Naxi seven-star cape', () => {
  it.each([.6, .67, .8])('measures the museum width and the chosen length at %s m', height => {
    const g = make('naxi-star-cape', { height });
    const band = new Box3().setFromObject(part(g, 'wool_band')), fleece = new Box3().setFromObject(part(g, 'fleece'));
    expect(band.max.x - band.min.x).toBeCloseTo(.79, 3);
    expect(Math.abs(band.max.y - fleece.min.y - height)).toBeLessThan(.002);
  });
});

describe('Ordos headdress', () => {
  it.each([{}, { backPanel: 'none' }, { backPanel: 'large', cap: true }, { stand: false }, { pendantLength: .3 }, { pendantLength: .5 }, { sleeve: 'silver' }])('hangs every bead and plate from the band on %j', input => {
    const g = make('ordos-headdress', { stand: false, ...input });
    expect(floatingParts(g, .0025)).toEqual([]);
  });

  it.each([['l', -1], ['r', 1]] as const)('slips the silver tube over the wrapped braid on side %s', (side, sign) => {
    expect(make('ordos-headdress').getObjectByName(`shibeg_tube_${side}`)).toBeUndefined();
    const g = only(make('ordos-headdress', { stand: false, sleeve: 'silver' }), `shibeg_tube_${side}`, `shibeg_sleeve_${side}`);
    const tube = new Box3().setFromObject(part(g, `shibeg_tube_${side}`)), cloth = new Box3().setFromObject(part(g, `shibeg_sleeve_${side}`));
    // Cloth shows between the pad and the tube.
    expect(cloth.max.y - tube.max.y).toBeGreaterThan(.03);
    const mid = tube.getCenter(new Vector3());
    expect(Math.sign(mid.x)).toBe(sign);
    // From every side the silver covers the cloth.
    for (const k of [.1, .5, .9]) for (let i = 0; i < 20; i++) {
      const a = (i + .3) * Math.PI / 10, x = Math.sin(a), z = Math.cos(a);
      const y = tube.min.y + k * (tube.max.y - tube.min.y);
      expect(hits(g, [mid.x + x, y, mid.z + z], [-x, 0, -z])[0]!.object.name).toBe(`shibeg_tube_${side}`);
    }
  });

  it('drapes the pendants from the temples and faces the coral rows outward', () => {
    const g = make('ordos-headdress', { stand: false });
    for (const side of ['l', 'r']) expect(touches(part(g, `pendant_${side}_corals`), part(g, 'headband_beads_lower')), side).toBe(true);
    for (const name of ['back_corals_upper', 'back_corals_lower']) {
      const n = part(g, name).geometry.getAttribute('normal');
      for (let i = 0; i < n.count; i++) expect(n.getZ(i), name).toBeLessThan(0);
    }
  });
});

describe('Ovoo', () => {
  it.each([{}, { tiers: 3 }, { center: 'pole' }, { tiers: 2, seed: 42 }])('keeps every stone on the heap and every scarf tied on %j', input => {
    expect(floatingParts(make('ovoo', input), .012)).toEqual([]);
  });

  it('is a single low cone by default', () => {
    const size = new Box3().setFromObject(part(make('ovoo'), 'heap')).getSize(new Vector3());
    expect(size.y / size.x).toBeGreaterThan(.28);
    expect(size.y / size.x).toBeLessThan(.4);
  });
});

describe('Tao plank boat', () => {
  it.each([{}, { size: 'small' }, { painted: false }])('keeps fittings attached and thwarts inside the hull on %j', input => {
    const g = make('tao-plank-boat', input);
    expect(floatingParts(g, .004)).toEqual([]);
    const seats = part(g, 'thwarts').geometry.getAttribute('position'), hulls = g.children.filter(m => /^hull_(white|red|black)$/.test(m.name));
    for (const m of hulls) ((m as Mesh).material as MeshBasicMaterial).side = DoubleSide;
    for (let i = 0; i < seats.count; i++) {
      const p = new Vector3().fromBufferAttribute(seats, i), out = new Vector3(0, 0, Math.sign(p.z));
      expect(new Raycaster(p, out).intersectObjects(hulls).length, `corner ${i}`).toBeGreaterThan(0);
    }
  });

  it.each([['large', ['zigzag']], ['small', ['figures', 'figure_bodies']]] as const)('paints the field between the eyes on both sides of the %s boat', (size, names) => {
    const g = make('tao-plank-boat', { size }), eye = part(g, 'eye_ring_1').geometry.getAttribute('position');
    let inner = Infinity;
    for (let i = 0; i < eye.count; i++) inner = Math.min(inner, Math.abs(eye.getX(i)));
    const marks = names.map(n => part(g, n)), hulls = only(g, 'hull_white', 'hull_red', 'hull_black');
    for (const m of marks) {
      const q = m.geometry.getAttribute('position'), sides = [0, 0];
      for (let i = 0; i < q.count; i += 3) {
        const c = new Vector3();
        for (let j = 0; j < 3; j++) c.add(new Vector3().fromBufferAttribute(q, i + j));
        c.divideScalar(3);
        const s = Math.sign(c.z);
        sides[s > 0 ? 0 : 1]!++;
        expect(Math.abs(c.x)).toBeLessThan(inner);
        // Just outside the white planks, facing out.
        const first = hits(hulls, [c.x, c.y, s * 5], [0, 0, -s])[0]!;
        expect(first.object.name).toBe('hull_white');
        expect(Math.abs(c.z) - Math.abs(first.point.z)).toBeGreaterThan(0);
        expect(Math.abs(c.z) - Math.abs(first.point.z)).toBeLessThan(.015);
      }
      expect(sides[0]).toBe(sides[1]);
    }
  });

  it('lifts both ends far above the middle of the gunwale', () => {
    const rail = part(make('tao-plank-boat'), 'gunwales').geometry.getAttribute('position');
    let end = 0, middle = Infinity;
    for (let i = 0; i < rail.count; i++) { end = Math.max(end, rail.getY(i)); middle = Math.min(middle, rail.getY(i)); }
    expect(end / middle).toBeGreaterThan(2.2);
  });
});

describe('Conical pole lodge', () => {
  it.each(['birchBark', 'roeHide'])('keeps the frame behind the %s cover', cover => {
    for (const diameter of [3.5, 4.5, 5.5]) for (const poles of [20, 32]) {
      const g = make('xianrenzhu', { cover, diameter, poles });
      const covers = g.children.filter(m => /^(bark_sheets|hide_patches)/.test(m.name));
      for (const m of covers) ((m as Mesh).material as MeshBasicMaterial).side = DoubleSide;
      // Look inward at each pole from outside: the cover must come first, except in the doorway.
      for (const pole of g.children.filter(m => /^pole_\d+$/.test(m.name))) {
        const pos = (pole as Mesh).geometry.getAttribute('position');
        const foot = new Vector3(), tip = new Vector3();
        let nf = 0, nt = 0;
        for (let i = 0; i < pos.count; i++) {
          const p = new Vector3().fromBufferAttribute(pos, i);
          if (p.y < .2) { foot.add(p); nf++; } else { tip.add(p); nt++; }
        }
        foot.divideScalar(nf); tip.divideScalar(nt);
        for (const y of [.7, 1.2, 1.9]) {
          const q = foot.clone().lerp(tip, (y - foot.y) / (tip.y - foot.y));
          const out = new Vector3(q.x, 0, q.z).normalize();
          if (out.z > .8 && y < 1.6) continue;
          expect(new Raycaster(q.addScaledVector(out, .03), out).intersectObjects(covers).length, `${pole.name} at ${y}, ${diameter} m`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('opens the doorway into the room', () => {
    const g = make('xianrenzhu');
    expect(hits(g, [0, .5, 5], [0, 0, -1])[0]!.point.z).toBeLessThan(0);
  });
});

describe('Tibetan six-string lute', () => {
  it('keeps the painting on the neck of the Tibetan lute at every size', () => {
    for (const length of [.86, 1.08, 1.3]) for (const soundbox of [.26, .29, .48]) {
      const g = make('tibetan-lute', { length, soundbox });
      const neck = new Box3().setFromObject(part(g, 'neck'));
      for (const name of ['neck_jewels', 'neck_petals_blue', 'neck_petals_green']) {
        const paint = new Box3().setFromObject(part(g, name));
        expect(paint.max.x, `${name} ${length} ${soundbox}`).toBeLessThan(neck.max.x);
        expect(paint.max.y).toBeLessThan(neck.max.y);
      }
    }
  });
  it.each([{}, { head: 'plain', ornament: false }, { length: 1, soundbox: .48 }, { length: 1.3, soundbox: .26 }])('holds its carving, paint and strings together on %j', input => {
    const g = make('tibetan-lute', input);
    expect(floatingParts(g, .0016)).toEqual([]);
  });

  it('hangs the strap clear of the body, strings and pegs at every size, and removes it on request', () => {
    for (const length of [.86, 1.08, 1.3]) for (const soundbox of [.26, .29, .48]) {
      const g = make('tibetan-lute', { length, soundbox });
      expect(floatingParts(g, .0016)).toEqual([]);
      expect(touches(part(g, 'strap_red'), part(g, 'neck')), `${length} ${soundbox}`).toBe(true);
      for (const strip of ['strap_red', 'strap_green']) for (const n of ['body', 'strings', 'pegs']) expect(touches(part(g, strip), part(g, n)), `${strip} ${n} ${length} ${soundbox}`).toBe(false);
    }
    expect(make('tibetan-lute', { strap: false }).children.filter(c => c.name.startsWith('strap'))).toEqual([]);
  });
  it('flares the neck into the body and hangs the dragon in front of the pegs', () => {
    const g = make('tibetan-lute');
    const width = (y: number) => { return -2 * hits(g, [-1, y, .02], [1, 0, 0]).find(h => h.object.name === 'neck')!.point.x; };
    expect(width(.33)).toBeGreaterThan(width(.8) * 1.7);
    const dragon = new Box3().setFromObject(part(g, 'dragon_head')), pegs = new Box3().setFromObject(part(g, 'pegs'));
    expect(dragon.min.z).toBeGreaterThan(pegs.max.z);
  });
});

describe('roe-deer head hat', () => {
  it.each([{}, { antlerMaterial: 'fur' }, { flaps: 'down' }, { antlers: false, stand: false }])('sews every piece to the hat on %j', input => {
    expect(floatingParts(make('roe-deer-hat', { stand: false, ...input }), .0016)).toEqual([]);
  });
  it('swaps the antlers for two short fur horns, and drops both when antlers are off', () => {
    const soft = make('roe-deer-hat', { antlerMaterial: 'fur' }), names = soft.children.map(c => c.name);
    expect(names).toEqual(expect.arrayContaining(['fur_horn_l', 'fur_horn_r']));
    expect(names.filter(n => n.startsWith('antler'))).toEqual([]);
    const top = (g: Group, name: string) => new Box3().setFromObject(part(g, name)).max.y;
    expect(top(soft, 'fur_horn_l')).toBeLessThan(top(make('roe-deer-hat'), 'antler_beam_l') - .08);
    expect(make('roe-deer-hat', { antlers: false, antlerMaterial: 'fur' }).children.some(c => /horn|antler/.test(c.name))).toBe(false);
  });

  it('gives the roe-deer hat long eyes that slant down toward the nose', () => {
    const g = make('roe-deer-hat');
    for (const s of ['l', 'r']) {
      const p = part(g, `eye_${s}`).geometry.getAttribute('position');
      const pts = Array.from({ length: p.count }, (_, i) => new Vector3().fromBufferAttribute(p, i));
      const front = pts.reduce((a, q) => q.z > a.z ? q : a), back = pts.reduce((a, q) => q.z < a.z ? q : a);
      expect(back.y - front.y).toBeGreaterThan(.008);
      const axis = back.clone().sub(front), long = axis.length(), dir = axis.normalize();
      const off = Math.max(...pts.map(q => { const d = q.clone().sub(front); return d.addScaledVector(dir, -d.dot(dir)).length(); }));
      expect(long / (2 * off)).toBeGreaterThan(1.5);
    }
  });

  it('lays a blunt deer face on the crown instead of a long snout', () => {
    const g = make('roe-deer-hat', { stand: false });
    const skin = new Box3().setFromObject(part(g, 'head_skin')), nose = new Box3().setFromObject(part(g, 'nose'));
    const depth = skin.max.z - skin.min.z, width = skin.max.x - skin.min.x;
    expect(depth / width).toBeLessThan(1.5);
    expect(nose.max.z - skin.max.z).toBeLessThan(.004);
  });

  it('stays open underneath and clears the wearer face when the flaps are down', () => {
    const g = only(make('roe-deer-hat', { flaps: 'down', stand: false }), 'head_skin', 'hide_band', 'fur_band');
    const box = new Box3().setFromObject(g), y = box.min.y + .06;
    expect(hits(g, [.004, box.min.y - .1, .007], [0, 1, 0])[0]!.point.y).toBeGreaterThan(box.max.y - .05);
    expect(hits(g, [0, y, 1], [0, 0, -1]).filter(h => h.point.z > 0)).toHaveLength(0);
    expect(hits(g, [1, y, 0], [-1, 0, 0]).filter(h => h.point.x > 0).length).toBeGreaterThan(0);
  });
});

describe('Mongolian knife set', () => {
  it.each([{}, { hanging: 'cord' }, { fittings: 'plain' }, { knife: 'halfDrawn', hanging: 'cord' }])('hangs the sheath and the fire steel from two separate mounts on %j', input => {
    const g = make('mongolian-knife', input);
    // The two groups meet only on the sash, so one hangs clear of the other.
    expect(floatingParts(g, .0012).filter(n => !/^(pouch_|khet)/.test(n))).toEqual([]);
    const line = input.hanging === 'cord' ? 'cord' : 'chain';
    expect(touches(part(g, 'knife_' + line), part(g, 'sheath_ring'))).toBe(true);
    expect(touches(part(g, 'pouch_' + line), part(g, 'khet_top_ring'))).toBe(true);
    expect(touches(part(g, 'khet_top_ring'), part(g, 'khet'))).toBe(true);
  });

  it('keeps the sheath slim, straight and hollow', () => {
    const g = only(make('mongolian-knife'), 'sheath'), box = new Box3().setFromObject(g), size = box.getSize(new Vector3());
    expect(size.y / size.x).toBeGreaterThan(8);
    const wide = (y: number) => hits(g, [-1, y, .0001], [1, 0, 0])[0]!.point.x;
    expect(wide(.02)).toBeCloseTo(wide(.19), 4);
    expect(hits(g, [.0004, 1, .0003], [0, -1, 0])[0]!.point.y).toBeLessThan(.02);
  });
});

describe('birch-bark vessels', () => {
  const forms = ['bucket', 'box', 'bowl', 'basket'];
  it.each(forms.flatMap(form => [{ form }, { form, lid: false }]))('sews every strip and thong to the bark on %j', input => {
    expect(floatingParts(make('birch-bark-vessel', input), .0016)).toEqual([]);
  });

  it.each(forms)('opens down to the floor when the %s has no lid', form => {
    const g = make('birch-bark-vessel', { form, lid: false }), top = new Box3().setFromObject(g).max.y;
    expect(hits(g, [.003, top + .1, .002], [0, -1, 0])[0]!.point.y).toBeLessThan(.006);
  });

  it('folds the bowl from a square base to a round mouth', () => {
    const g = only(make('birch-bark-vessel', { form: 'bowl' }), 'body');
    const reach = (y: number, a: number) => { const h = hits(g, [Math.sin(a), y, Math.cos(a)], [-Math.sin(a), 0, -Math.cos(a)])[0]!.point; return Math.hypot(h.x, h.z); };
    expect(reach(.002, Math.PI / 4 + .001) / reach(.002, .001)).toBeGreaterThan(1.3);
    expect(reach(.05, Math.PI / 4 + .001) / reach(.05, .001)).toBeLessThan(1.05);
  });
});

describe('Mongolian hearth stand', () => {
  const stands = ['plain', 'openwork'].flatMap(style => [3, 4, 5, 6].map(legs => ({ style, legs })));
  it.each(stands)('rests the pot on every leg of %j', input => {
    const g = make('tulga', input);
    for (let k = 0; k < input.legs; k++) expect(touches(part(g, 'leg_' + k), part(g, 'cauldron')), 'leg_' + k).toBe(true);
  });

  it.each(stands.flatMap(s => ['argal', 'wood', 'none'].map(fire => ({ ...s, fire, rings: 5 }))))('joins all the ironwork of %j', input => {
    const iron = /^(leg_|ring_|rivets|openwork|tray|cauldron)/;
    expect(floatingParts(make('tulga', input), .0016).filter(n => iron.test(n))).toEqual([]);
  });

  it('lifts the arms clear of the top hoop and leaves the drum open to the fire', () => {
    const g = make('tulga', { cauldron: false, fire: 'none' });
    const top = (name: string) => new Box3().setFromObject(part(g, name)).max.y;
    expect(top('leg_0') - top('ring_2')).toBeGreaterThan(.09);
    expect(hits(g, [.003, 1, .002], [0, -1, 0])[0]!.point.y).toBeLessThan(.02);
    const drum = only(make('tulga', { style: 'openwork' }), 'openwork'), box = new Box3().setFromObject(drum), a = Math.PI / 16;
    // Straight through the middle of one leaf and out of the one opposite.
    expect(hits(drum, [Math.sin(a), (box.min.y + box.max.y) / 2, Math.cos(a)], [-Math.sin(a), 0, -Math.cos(a)])).toHaveLength(0);
  });
});

describe('Mongolian horse-head fiddle', () => {
  it.each([{}, { headStyle: 'abstract', soundboard: 'skin', bow: true }, { ornament: false, taper: .62, length: 1.25 }])('fits every part and string on %j', input => {
    const g = make('morin-khuur', input);
    expect(floatingParts(g, .0016)).toEqual([]);
    for (const [string, peg] of [['string_thick', 'peg_l'], ['string_thin', 'peg_r']] as const) {
      expect(touches(part(g, string + '_lower'), part(g, 'tailpiece'))).toBe(true);
      expect(touches(part(g, string), part(g, 'bridge'))).toBe(true);
      expect(touches(part(g, string), part(g, 'nut'))).toBe(true);
      expect(touches(part(g, string + '_peg'), part(g, peg))).toBe(true);
      expect(touches(part(g, string), part(g, 'fingerboard'))).toBe(false);
    }
  });

  it.each([{}, { ornament: false, taper: .62 }, { bow: true, taper: 1 }])('fits the painted skin form to its recorded sizes on %j', input => {
    const g = make('morin-khuur', { soundboard: 'painted', length: 1.12, ...input });
    expect(floatingParts(g, .0016)).toEqual([]);
    const size = (n: string) => new Box3().setFromObject(part(g, n)).getSize(new Vector3());
    expect(size('box_lips').x).toBeCloseTo(.31, 2);
    if ('bow' in input) expect(size('bow_stick').x).toBeCloseTo(.795, 2);
    for (const string of ['string_thick', 'string_thin']) {
      expect(touches(part(g, string), part(g, 'bridge'))).toBe(true);
      expect(touches(part(g, string + '_lower'), part(g, 'soundboard'))).toBe(true);
    }
  });

  it('opens the sound holes of the wooden face into a hollow box', () => {
    const depthAt = (soundboard: string) => hits(make('morin-khuur', { soundboard }), [.0677, .2215, 1], [0, 0, -1])[0]!.point.z;
    expect(depthAt('wood')).toBeLessThan(-.03);
    expect(depthAt('skin')).toBeGreaterThan(.04);
  });

  it.each([{}, { taper: .62 }, { taper: 1, bow: true }, { ornament: false }])('cuts scroll holes through the face, clear of the bridge and corner scrolls, on %j', input => {
    const g = make('morin-khuur', { soundboard: 'scroll', ...input });
    expect(floatingParts(g, .0016)).toEqual([]);
    const taper = 'taper' in input ? input.taper! : .78, x = .26 * (1 + (taper - 1) * .58) * .27;
    const foot = new Box3().setFromObject(part(g, 'bridge')), corners = g.getObjectByName('corner_scrolls');
    expect(corners === undefined).toBe('ornament' in input);
    const face = only(g, 'soundboard', 'lining', ...(corners ? ['corner_scrolls'] : []));
    for (const side of [-1, 1]) for (const [hx, hy] of [[.001, -.031], [-.015, .039], [.0032, .0046], [-.02, .01]] as const) {
      expect(hits(face, [side * (x + hx), .2214 + hy, 1], [0, 0, -1])[0]!.object.name, `${side} ${hx}`).toBe('lining');
    }
    for (const side of [-1, 1]) expect(hits(face, [side * (foot.max.x - .008), .2214, 1], [0, 0, -1])[0]!.object.name).toBe('soundboard');
  });

  it('hangs the face in front of an arched neck', () => {
    const g = only(make('morin-khuur'), 'horse_head');
    // Level with the muzzle: face, open air, then the neck behind it.
    const z = hits(g, [.0004, 1.02, 1], [0, 0, -1]).map(h => h.point.z);
    expect(z).toHaveLength(4);
    expect(z[1]! - z[2]!).toBeGreaterThan(.03);
  });
});

describe('Lahu gourd organ with a gourd on top', () => {
  it.each(['round', 'long'])('sets it over the longest pipe alone and bands all five with the %s gourd', gourd => {
    const g = make('lahu-gourd-sheng', { gourd, topGourd: true }), top = new Box3().setFromObject(part(g, 'top_gourd')), pipes = new Box3().setFromObject(part(g, 'bamboo_pipes'));
    expect(top.min.y).toBeLessThan(pipes.max.y);
    expect(top.max.y - pipes.max.y).toBeGreaterThan(.08);
    expect(touches(part(g, 'top_gourd'), part(g, 'bamboo_pipes'))).toBe(true);
    expect(floatingParts(g, .0016)).toEqual([]);
    // Coming in level at the band, every pipe lies behind it.
    const y = new Box3().setFromObject(part(g, 'pipe_band')).getCenter(new Vector3()), c = pipes.getCenter(new Vector3());
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + .3, d = [Math.sin(a), Math.cos(a)] as const;
      expect(hits(g, [y.x + d[0], y.y, c.z + d[1]], [-d[0], 0, -d[1]])[0]!.object.name).toBe('pipe_band');
    }
  });
});

describe('Kyrgyz felt hat', () => {
  it.each([.2, .26, .32].flatMap(height => ['up', 'down'].map(brim => ({ height, brim, tassel: true }))))('hangs the tassel outside the felt on %j', input => {
    const g = make('kyrgyz-felt-hat', input), tassel = new Box3().setFromObject(part(g, 'tassel'));
    // Looking in along the cord, the tassel is met before the felt all the way down.
    for (const t of [.15, .4, .65]) {
      const y = tassel.min.y + (tassel.max.y - tassel.min.y) * t, a = Math.atan2(Math.sin(.62), Math.cos(.62) * 1.09);
      expect(hits(g, [Math.sin(a), y, Math.cos(a)], [-Math.sin(a), 0, -Math.cos(a)])[0]!.object.name).toBe('tassel');
    }
    expect(floatingParts(g, .0016)).toEqual([]);
  });

  it.each(['up', 'down'])('narrows the crown towards the top with the brim %s', brim => {
    const g = make('kyrgyz-felt-hat', { brim, embroidery: false });
    const half = (y: number) => 1 - hits(g, [1, y, .02], [-1, 0, 0])[0]!.distance;
    const [low, middle, high] = [half(.1), half(.16), half(.21)];
    expect(middle).toBeLessThan(low - .004);
    expect(high).toBeLessThan(middle - .008);
  });

  it('slits only the black-faced brim, at the sides', () => {
    const edge = (facing: string, x: number, z: number) => {
      const g = make('kyrgyz-felt-hat', { facing });
      for (const c of [...g.children]) if (!/^brim_/.test(c.name)) g.remove(c);
      let top = 0;
      for (let y = .005; y < .08; y += .001) if (hits(g, [x, y, z], [-x, 0, -z]).length) top = y;
      return top;
    };
    expect(edge('black', .0003, 1) - edge('black', 1, .0003)).toBeGreaterThan(.015);
    expect(edge('white', .0003, 1) - edge('white', 1, .0003)).toBeLessThan(.003);
  });
});

describe('Kyrgyz felt hat after the photographs', () => {
  it('hangs the lowered hem in a point at every seam', () => {
    const g = make('kyrgyz-felt-hat', { brim: 'down' });
    const foot = (a: number) => {
      const from = new Vector3(Math.sin(a), 0, Math.cos(a));
      for (let y = .0005; y < .04; y += .0005) if (hits(g, [from.x, y, from.z], [-from.x, 0, -from.z]).some(h => h.distance < 1)) return y;
      return 1;
    };
    for (let q = 0; q < 4; q++) expect(foot((q + .5) * Math.PI / 2) - foot(q * Math.PI / 2 + .001)).toBeGreaterThan(.007);
  });
  it('fills the ram’s horns with thread and leaves the curls open', () => {
    const g = make('kyrgyz-felt-hat'), a = Math.PI / 4;
    const box = new Box3().setFromObject(part(g, 'embroidery_1')), y = (box.min.y + box.max.y) / 2;
    // Look straight at the middle of the front right panel, x along the felt.
    const name = (x: number, dy: number) => hits(g, [Math.sin(a) + x * Math.cos(a), y + dy, Math.cos(a) - x * Math.sin(a)], [-Math.sin(a), 0, -Math.cos(a)])[0]!.object.name;
    for (const dy of [-.02, -.01, 0, .01, .02]) expect(name(0, dy), String(dy)).toBe('embroidery_1');
    const row = Array.from({ length: 41 }, (_, i) => name(i * .001, 0) === 'embroidery_1');
    // Stem, felt, curl, felt, horn: thread starts at least three times going outward.
    expect(row.filter((on, i) => on && !row[i - 1]).length).toBeGreaterThanOrEqual(3);
  });
  it('mirrors the tall scrolls across the front seam and keeps them on the felt', () => {
    for (const height of [.2, .32]) for (const brim of ['up', 'down']) {
      const g = make('kyrgyz-felt-hat', { motif: 'tall', brim, height, tassel: true });
      const a = new Box3().setFromObject(part(g, 'embroidery_1')), b = new Box3().setFromObject(part(g, 'embroidery_4'));
      expect(a.min.x).toBeCloseTo(-b.max.x, 3); expect(a.max.x).toBeCloseTo(-b.min.x, 3);
      expect(floatingParts(g, .0016)).toEqual([]);
    }
  });
});

describe('Manchu platform shoes', () => {
  it.each(['horseHoof', 'flowerpot', 'boat'].flatMap(sole => [.05, .15].flatMap(heel => ['ridged', 'applique'].map(upper => ({ sole, heel, upper })))))('fixes every ridge and flower to the shoe on %j', input => {
    const g = make('manchu-platform-shoes', input);
    expect(floatingParts(g, .0016)).toEqual([]);
    // Straight down through the opening on to the footbed.
    expect(hits(g, [.0541, 1, -.02], [0, -1, 0])[0]!.object.name).toBe('right_insole');
  });

  it('keeps to the size of the museum pairs', () => {
    const size = new Box3().setFromObject(only(make('manchu-platform-shoes'), ...make('manchu-platform-shoes').children.map(c => c.name).filter(n => /^left_/.test(n)))).getSize(new Vector3());
    expect(size.z).toBeGreaterThan(.205); expect(size.z).toBeLessThan(.229);
    expect(size.x).toBeGreaterThan(.067); expect(size.x).toBeLessThan(.09);
    expect(size.y).toBeGreaterThan(.12); expect(size.y).toBeLessThan(.17);
  });

  it('sets the appliquéd panel between a cloud at the heel and waves at the toe', () => {
    const g = make('manchu-platform-shoes', { upper: 'applique', heel: .05 }), box = (n: string) => new Box3().setFromObject(part(g, n));
    const panel = box('left_upper_1');
    expect(box('left_clouds').max.z).toBeLessThan(panel.min.z + .001);
    expect(box('left_waves').min.z).toBeGreaterThan(panel.max.z - .003); // the front edge of the panel slants
    for (const n of ['left_blossoms', 'left_leaves']) { expect(box(n).min.z).toBeGreaterThan(panel.min.z); expect(box(n).max.z).toBeLessThan(panel.max.z); }
    // The Met's shoe is 10.2 cm high.
    const y = new Box3().setFromObject(g).getSize(new Vector3()).y;
    expect(y).toBeGreaterThan(.098); expect(y).toBeLessThan(.112);
  });

  it('spreads the hoof wider than the shoe and tapers the flowerpot', () => {
    const wide = (sole: string, name: string) => new Box3().setFromObject(part(make('manchu-platform-shoes', { sole }), name)).getSize(new Vector3()).x;
    expect(wide('horseHoof', 'left_ground_pad')).toBeGreaterThan(wide('horseHoof', 'left_upper_1') + .008);
    expect(wide('flowerpot', 'left_ground_pad')).toBeLessThan(wide('flowerpot', 'left_upper_1') - .008);
  });
});

describe('Miao silver horns', () => {
  it.each([{}, { crown: false }, { crown: false }, { stand: false }, { crown: false, stand: false, fan: false }, { width: 40, height: 90 }, { width: 95, height: 40 }])('carries every silver piece on %j', input => {
    expect(floatingParts(make('miao-silver-horns', input), .0016)).toEqual([]);
  });

  it('holds the horns above the flowers on their pins', () => {
    const g = make('miao-silver-horns'), low = (n: string) => new Box3().setFromObject(part(g, n));
    expect(low('horns').min.y - low('crown').max.y).toBeGreaterThan(.03);
    expect(touches(part(g, 'horn_pins'), part(g, 'horns'))).toBe(true);
    expect(touches(part(g, 'horn_pins'), part(g, 'crown_cloth'))).toBe(true);
    expect(touches(part(g, 'fan_pin'), part(g, 'fan_plate'))).toBe(true);
  });

  it('keeps the sheet broad well up each horn before it comes to a point', () => {
    const horns = only(make('miao-silver-horns'), 'horns'), size = new Box3().setFromObject(horns);
    const across = (k: number) => {
      const y = size.min.y + (size.max.y - size.min.y) * k;
      let n = 0;
      for (let x = 0; x < .45; x += .002) if (hits(horns, [x, y, 1], [0, 0, -1]).length) n++;
      return n * .002 / (size.max.x - size.min.x);
    };
    expect(across(.65)).toBeGreaterThan(.07);
    expect(across(.65)).toBeLessThan(.12);
    expect(across(.985)).toBeLessThan(.03);
  });

  it.each([{}, { width: 50, height: 45 }, { width: 95, height: 40 }, { width: 40, height: 90 }, { crown: false }, { crown: false, stand: false }, { fan: false }, { dragons: false }])('joins the strips, birds and wheels to the horns on %j', input => {
    const g = make('miao-silver-horns', { style: 'phoenix', ...input });
    expect(floatingParts(g, .0016)).toEqual([]);
    expect(touches(part(g, 'horn_wheels'), part(g, 'horns'))).toBe(true);
    expect(touches(part(g, 'horn_pins'), part(g, 'horns'))).toBe(true);
  });

  it('raises four strips above blunt horns', () => {
    const g = make('miao-silver-horns', { style: 'phoenix', width: 50, height: 45 }), box = (n: string) => new Box3().setFromObject(part(g, n));
    const horns = box('horns'), strips = only(make('miao-silver-horns', { style: 'phoenix', width: 50, height: 45 }), 'strips');
    expect(horns.max.x - horns.min.x).toBeCloseTo(.5, 2);
    expect(box('horn_wheels').max.y - horns.min.y).toBeCloseTo(.45, 1);
    expect(box('strips').max.y).toBeGreaterThan(box('horn_wheels').max.y + .04);
    let runs = 0, inside = false;
    for (let x = -.3; x < .3; x += .002) {
      const hit = hits(strips, [x, horns.max.y, 1], [0, 0, -1]).length > 0;
      if (hit && !inside) runs++;
      inside = hit;
    }
    expect(runs).toBe(4);
  });

  it('keeps to the chosen size, and the fan inside the horns', () => {
    for (const [width, height] of [[85, 80], [45, 45]] as const) {
      const g = make('miao-silver-horns', { width, height }), horns = new Box3().setFromObject(part(g, 'horns')).getSize(new Vector3());
      expect(Math.abs(horns.x - width / 100)).toBeLessThan(.03);
      expect(Math.abs(horns.y - height / 100)).toBeLessThan(.03);
      expect(new Box3().setFromObject(part(g, 'fan_blades')).max.x).toBeLessThan(width / 200 * .85);
    }
  });
});

describe('Tovshuur', () => {
  it.each([{}, { soundboard: 'skin', body: 'oval', head: 'swan' }, { body: 'pear', head: 'horse', length: 1.15 }, { body: 'trapezoid', head: 'scroll', length: .78 }])('joins every part on %j', input => {
    expect(floatingParts(make('tovshuur', input), .0012)).toEqual([]);
  });

  it('is as long as asked, with four ninths of it in the body', () => {
    for (const head of ['flared', 'swan', 'scroll', 'horse']) for (const length of [.78, .9, 1.15]) {
      const g = make('tovshuur', { head, length }), size = (o: Parameters<Box3['setFromObject']>[0]) => new Box3().setFromObject(o).getSize(new Vector3());
      expect(Math.abs(size(g).y - length)).toBeLessThan(.004);
      expect(size(part(g, 'body')).y / length).toBeCloseTo(.4 / .9, 2);
    }
  });

  it('opens the wooden face in front and the goatskin body behind', () => {
    const first = (g: ReturnType<typeof make>, x: number, y: number, dir: number) => hits(g, [x, y, dir], [0, 0, -dir])[0]!.point.z;
    // A ray through each hole lands on the far inner wall, not on the near one.
    expect(first(only(make('tovshuur'), 'soundboard', 'body'), .003, .281, 1)).toBeLessThan(-.03);
    // The waisted body has one hole in the middle and four slots round it, all open to the inside.
    const waisted = only(make('tovshuur', { body: 'waisted' }), 'soundboard', 'body');
    for (const [x, y] of [[0, 0], [.018, 0], [-.018, 0], [0, .018], [0, -.018]] as const) expect(first(waisted, x + .0003, .22 + y, 1)).toBeLessThan(-.03);
    expect(floatingParts(make('tovshuur', { body: 'waisted' }), .0012)).toEqual([]);
    // The nodding horse head stays clear of the strings and pegs.
    const horse = make('tovshuur', { body: 'waisted', head: 'horse' });
    for (const n of ['string_low_peg', 'string_high_peg', 'peg_l', 'peg_r']) expect(touches(part(horse, 'head'), part(horse, n)), n).toBe(false);
    const skin = only(make('tovshuur', { soundboard: 'skin' }), 'soundboard', 'body');
    expect(first(skin, .003, .281, 1)).toBeGreaterThan(.03);
    for (const x of [-.034, .034]) for (const y of [.146, .214]) expect(first(skin, x, y, -1)).toBeGreaterThan(.03);
  });

  it('winds each string on its own peg', () => {
    const g = make('tovshuur');
    expect(touches(part(g, 'string_low_peg'), part(g, 'peg_l'))).toBe(true);
    expect(touches(part(g, 'string_high_peg'), part(g, 'peg_r'))).toBe(true);
  });
});

describe('Sihu', () => {
  const box = (g: ReturnType<typeof make>, n: string) => new Box3().setFromObject(part(g, n));

  it.each([{}, { foot: false }, { size: 'bass', foot: false, body: 'round', head: 'flat' }, { size: 'middle', body: 'hexagonal', inlay: false }])('joins every part on %j', input => {
    expect(floatingParts(make('sihu', input), .0014)).toEqual([]);
  });

  it('passes the neck through the front half of an open tube', () => {
    for (const size of ['treble', 'middle', 'bass']) {
      const g = make('sihu', { size }), tube = box(g, 'resonator'), neck = box(g, 'neck');
      const back = (tube.max.z - (neck.min.z + neck.max.z) / 2) / (tube.max.z - tube.min.z);
      expect(back).toBeGreaterThan(.33);
      expect(back).toBeLessThan(.43);
    }
    // From behind, a ray enters the open tube and stops at the skin.
    const g = make('sihu', { bow: false }), tube = box(g, 'resonator'), y = (tube.min.y + tube.max.y) / 2, x = (tube.min.x + tube.max.x) / 2 + .025;
    expect(hits(only(g, 'resonator', 'resonator_inside'), [x, y, -1], [0, 0, 1])[0]!.point.z).toBeGreaterThan(tube.max.z - .01);
  });

  it('winds every string on its own 17 cm peg, clear of the pegs it passes', () => {
    const g = make('sihu'), pegs = [1, 2, 3, 4].map(n => `peg_${n}`);
    for (const n of pegs) { const b = box(g, n); expect(b.max.z - b.min.z).toBeCloseTo(.17, 3); }
    const wound = [1, 2, 3, 4].map(i => pegs.filter(n => touches(part(g, `string_${i}_upper`), part(g, n))));
    expect(wound.every(w => w.length === 1)).toBe(true);
    expect(new Set(wound.flat()).size).toBe(4);
  });

  it('threads the hair between the strings without cutting them', () => {
    for (const size of ['treble', 'middle', 'bass']) {
      const g = make('sihu', { size });
      for (const h of ['a', 'b']) {
        expect(touches(part(g, `bow_hair_${h}`), part(g, 'bow_stick'))).toBe(true);
        for (const i of [1, 2, 3, 4]) expect(touches(part(g, `bow_hair_${h}`), part(g, `string_${i}`)), `${size} ${h}${i}`).toBe(false);
      }
    }
  });
});

describe('Rawap', () => {
  const box = (g: ReturnType<typeof make>, n: string) => new Box3().setFromObject(part(g, n));

  it.each([{}, { pegbox: 'straight', resonators: 'six' }, { length: 1.4, inlay: false }, { length: .8, resonators: 'six' }])('joins every part on %j', input => {
    expect(floatingParts(make('rawap', input), .0012)).toEqual([]);
  });

  it('keeps the photographed proportion of face to length', () => {
    const g = make('rawap', { pegbox: 'straight' }), all = new Box3().setFromObject(g), skin = box(g, 'skin');
    expect(all.max.y - all.min.y).toBeCloseTo(1, 2);
    expect(skin.max.x - skin.min.x).toBeCloseTo(.179, 2);
    // Horns spread almost as wide as the bowl, and curl back past its shoulder.
    const horns = box(g, 'horns');
    expect((horns.max.x - horns.min.x) / (skin.max.x - skin.min.x)).toBeGreaterThan(.8);
    expect(horns.min.y).toBeLessThan(skin.max.y - .03);
  });

  it('faces the horns with bone inside their edge, and leaves the plain one bare', () => {
    const g = make('rawap'), horns = box(g, 'horns'), bone = box(g, 'horn_facing');
    expect(bone.max.x).toBeLessThan(horns.max.x);
    expect(bone.min.y).toBeGreaterThan(horns.min.y);
    for (const side of [-1, 1]) expect(hits(g, [side * .0655, .19, 1], [0, 0, -1])[0]!.object.name).toBe('horn_facing');
    expect((bone.max.x - bone.min.x) / (horns.max.x - horns.min.x)).toBeGreaterThan(.9);
    expect(part(g, 'horn_inlay').userData.zone).toBe('shadow');
    expect(make('rawap', { inlay: false }).getObjectByName('horn_facing')).toBeUndefined();
  });

  it('ends every string on a peg inside the peg box, not on a grip', () => {
    for (const pegbox of ['bent', 'straight']) for (const resonators of ['four', 'six']) {
      const g = make('rawap', { pegbox, resonators }), cheeks = box(g, 'peg_box');
      for (const n of ['main_string', 'sympathetic_strings']) {
        expect(touches(part(g, n), part(g, 'pegs'))).toBe(true);
        const p = part(g, n).geometry.getAttribute('position');
        for (let i = 0; i < p.count; i++) if (p.getY(i) > .84) expect(Math.abs(p.getX(i))).toBeLessThan(cheeks.max.x);
      }
    }
  });
});

describe('Sülde', () => {
  const box = (g: ReturnType<typeof make>, n: string) => new Box3().setFromObject(part(g, n));

  it.each([{}, { tip: 'trident' }, { base: 'platform', height: 2.4 }, { base: 'none', straps: false, khadag: false, height: 4.5 }])('joins every part on %j', input => {
    expect(floatingParts(make('sulde', input), .001)).toEqual([]);
  });

  it('measures the spear and the whole banner', () => {
    for (const height of [2.4, 3.6, 4.5]) for (const tip of ['single', 'trident']) {
      const all = new Box3().setFromObject(make('sulde', { height, tip }));
      expect(Math.abs(all.max.y - height)).toBeLessThan(.01);
    }
    const spear = box(make('sulde'), 'blade').getSize(new Vector3());
    expect(spear.y).toBeCloseTo(.39, 3);
    expect(spear.x).toBeCloseTo(.039, 3);
  });

  it('lets the horsehair fall straight from the cap', () => {
    const g = make('sulde'), cap = box(g, 'disc'), hair = box(g, 'horsehair');
    expect(hair.max.x - hair.min.x).toBeLessThan((cap.max.x - cap.min.x) * 1.1);
    expect(hair.max.y - hair.min.y).toBeGreaterThan((cap.max.x - cap.min.x) * 1.8);
    expect(touches(part(g, 'horsehair'), part(g, 'disc'))).toBe(true);
  });

  it('keeps the scarf clear of the base', () => {
    for (const base of ['pier', 'platform', 'none']) {
      const g = make('sulde', { base, height: 2.4 });
      expect(box(g, 'khadag_tail').min.y).toBeGreaterThan(base === 'none' ? .05 : base === 'pier' ? .34 : .44);
    }
  });
});

describe('Birch-bark canoe', () => {
  it.each([{}, { length: 3, tipRise: .35 }, { length: 7.7 }, { length: 8, width: 1, tipRise: .08 }, { length: 3, width: .6 }])('fastens every part on %j', input => {
    expect(floatingParts(make('birch-bark-canoe', input), .001)).toEqual([]);
  });

  it('has close ribs, four thwarts and three bark joins', () => {
    const names: string[] = [];
    make('birch-bark-canoe').traverse(o => names.push(o.name));
    const count = (re: RegExp) => names.filter(n => re.test(n)).length;
    expect(count(/^rib_/)).toBe(17);
    expect(count(/^floor_strip_/)).toBe(4);
    expect(count(/^thwart_/)).toBe(4);
    expect(count(/^seam_/)).toBe(3);
  });

  it('lays the paddle and pole on the middle thwarts, clear of the outer ones', () => {
    for (const length of [3, 5, 8]) for (const tipRise of [.08, .35]) {
      const g = make('birch-bark-canoe', { length, tipRise });
      for (const n of ['paddle_shaft', 'push_pole']) {
        for (const t of ['thwart_2', 'thwart_3']) expect(touches(part(g, n), part(g, t))).toBe(true);
        for (const t of ['thwart_1', 'thwart_4']) expect(touches(part(g, n), part(g, t))).toBe(false);
      }
    }
  });
});

describe('Lele cart', () => {
  it.each([{}, { type: 'covered', shafts: 'propped' }, { type: 'water', wheelSize: 1.2 }, { cargo: false, wheelSize: 1.6, spokes: 22 }, { shafts: 'propped', wheelSize: 1.2 }])('fastens every part on %j', input => {
    expect(floatingParts(make('lele-cart', input), .001)).toEqual([]);
  });

  it('follows the parts list of the listed craft', () => {
    const names: string[] = [];
    make('lele-cart').traverse(o => names.push(o.name));
    const count = (re: RegExp) => names.filter(n => re.test(n)).length;
    expect([/^shaft_/, /^crossbar_/, /^stake_/, /^side_rail_/, /^felloe_/, /^wheel_spoke_/, /^axle_saddle_/].map(count)).toEqual([2, 9, 8, 2, 12, 36, 2]);
  });

  it('rests on its wheels and both shaft tips', () => {
    for (const wheelSize of [1.2, 1.5, 1.6]) {
      const g = make('lele-cart', { wheelSize });
      for (const n of ['shaft_l', 'shaft_r']) expect(new Box3().setFromObject(part(g, n)).min.y).toBeLessThan(.012);
    }
  });

  it('keeps the load clear of the wheels', () => {
    for (const type of ['open', 'covered', 'water']) {
      const g = make('lele-cart', { type });
      const rim = new Box3().setFromObject(part(g, 'felloe_r0')).min.x;
      for (const n of type === 'open' ? ['side_rail_r', 'chest_lid'] : type === 'covered' ? ['hood', 'floor', 'hood_band_0'] : ['barrel', 'barrel_hoop_1'])
        expect(new Box3().setFromObject(part(g, n)).max.x).toBeLessThan(rim);
    }
  });
});

describe('Ger', () => {
  const size = (g: ReturnType<typeof make>, n: string) => new Box3().setFromObject(part(g, n)).getSize(new Vector3());

  it.each([{}, { felt: 'rolledUp' }, { felt: 'doubled', flap: 'closed' }, { walls: 12, flap: 'closed' }, { walls: 4, pattern: false }])('joins every part on %j', input => {
    expect(floatingParts(make('ger', input), .002)).toEqual([]);
  });

  it('keeps the traditional proportions', () => {
    const five = make('ger');
    // 81 lattice cells of 21.21 cm make a wall 5.47 m across.
    expect(size(five, 'floor').x).toBeGreaterThan(5.3);
    expect(size(five, 'floor').x).toBeLessThan(5.5);
    for (const walls of [4, 5, 8, 12]) {
      const g = make('ger', { walls });
      const ratio = size(g, 'floor').x / size(g, 'toono').x;
      expect(ratio).toBeGreaterThan(3.4);
      expect(ratio).toBeLessThan(4.1);
    }
  });

  it('brings the roof felt down the wall without a brim', () => {
    for (const felt of ['down', 'doubled']) {
      const g = make('ger', { felt });
      expect(size(g, 'roof').x - size(g, 'wall_cover').x).toBeLessThan(.06);
      expect(new Box3().setFromObject(part(g, 'roof')).min.y).toBeLessThan(new Box3().setFromObject(part(g, 'wall_cover')).max.y - .1);
    }
  });

  it('covers the whole crown when the flap is closed', () => {
    for (const walls of [4, 5, 12]) {
      const g = make('ger', { walls, flap: 'closed' });
      for (const n of ['toono_inner', 'toono_spoke_0', 'toono_spoke_3', 'toono']) expect(touches(part(g, 'roof_flap'), part(g, n))).toBe(false);
    }
  });

  it('stands the stove pipe on the stove', () => {
    expect(touches(part(make('ger'), 'chimney'), part(make('ger'), 'stove'))).toBe(true);
  });
});

describe('Daur farmhouse', () => {
  const papers = (input: Record<string, unknown>) => {
    const names: string[] = [];
    make('daur-house', input).traverse(o => { if (/^window_.*_paper$/.test(o.name)) names.push(o.name); });
    return names.length;
  };

  it('has the recorded number of windows', () => {
    expect(papers({})).toBe(11);
    expect(papers({ eastRoom: 'south' })).toBe(10);
    expect(papers({ bays: 'two' })).toBe(7);
  });

  it.each(['fret', 'bars', 'grid', 'diamond'])('fixes every %s window into its frame', lattice => {
    for (const bays of ['two', 'three']) expect(floatingParts(make('daur-house', { lattice, bays }), .002)).toEqual([]);
  });

  it('sets the windows and door back inside the wall', () => {
    for (const bays of ['two', 'three']) {
      const g = make('daur-house', { bays });
      const face = new Box3().setFromObject(part(g, 'wall_south')).max.z;
      for (const n of ['window_west_room_1_frame', 'window_west_room_1_lattice', 'window_door_w_frame', 'door', 'door_frame'])
        expect(new Box3().setFromObject(part(g, n)).max.z).toBeLessThan(face - .01);
      const gable = new Box3().setFromObject(part(g, 'wall_gable_w')).min.x;
      expect(new Box3().setFromObject(part(g, 'window_west_gable_1_frame')).min.x).toBeGreaterThan(gable + .01);
    }
  });
});

describe('Nu bamboo cup', () => {
  it.each([{}, { height: .12, diameter: .12 }, { height: .2, diameter: .08, liquor: true }])('ties the braid and handles to the cup on %j', input => {
    const g = make('nu-bamboo-cup', input);
    for (const n of ['braid', 'handle_l', 'handle_r']) expect(touches(part(g, n), part(g, 'body'))).toBe(true);
    for (const s of ['l', 'r']) expect(touches(part(g, `handle_${s}`), part(g, 'foot'))).toBe(true);
    for (const n of ['handle_l', 'handle_r', 'braid']) expect(touches(part(g, n), part(g, 'inside'))).toBe(false);
    expect(floatingParts(g, .001)).toEqual([]);
  });

  it('is open at the top and closed by the joint below', () => {
    const g = make('nu-bamboo-cup');
    const inside = new Box3().setFromObject(part(g, 'inside'));
    expect(inside.max.y).toBeGreaterThan(.14);
    expect(inside.min.y).toBeGreaterThan(.01);
    expect(hits(g, [.01, .3, .012], [0, -1, 0])[0]!.object.name).toBe('inside');
  });
});

describe('Russian log house', () => {
  it.each([15, 16, 17, 18])('keeps every log under the tin roof with %i courses', layers => {
    const g = make('russian-log-house', { layers, porch: false });
    for (const x of [-3.95, -3.8, -3.65, 3.65, 3.8, 3.95]) for (let z = -3.12; z <= 3.13; z += .04) {
      expect(hits(g, [x, 12, z], [0, -1, 0])[0]!.object.name, `${x}, ${z}`).toMatch(/^(tin_roof|roof_seams|ridge_cap)$/);
    }
  });
});

describe('Li long skirt', () => {
  it.each([0, .68, 1])('keeps its girth and has no gap between the bands at opening %f', drape => {
    const g = make('li-tube-skirt', { form: 'long', drape }), size = new Box3().setFromObject(g).getSize(new Vector3());
    expect(size.y).toBeCloseTo(.864, 1);
    if (drape === 0) expect(size.x).toBeGreaterThan(.64);
    if (drape === 0) expect(size.x).toBeLessThan(.661);
    // Every band covers the lining when seen from outside.
    for (let y = .012; y < .85; y += .0037) for (const x of [-.05, .01, .06]) {
      expect(hits(g, [x, y, 1], [0, 0, -1])[0]!.object.name, `${x}, ${y}`).not.toBe('inside_cloth');
    }
  });
});

describe('Tujia bed cover', () => {
  it('weaves three bands of arrowheads, the middle one reversed', () => {
    const g = make('tujia-brocade', { drape: 0 }), cloth = new Box3().setFromObject(part(g, 'reverse')), cell = .0225;
    const yarn = (x: number, y: number) => hits(g, [cloth.min.x + (x + .5) * cell, cloth.min.y + (y + .5) * cell, 1], [0, 0, -1])[0]!.object.name;
    // The arrow tip sits in the middle row of each band, its tails in the outer rows.
    for (const [band, tip, tail] of [[0, 5, 3], [1, 22, 24], [2, 5, 3]] as const) {
      const row = 2 + band * 6;
      expect(yarn(tip, row + 2)).toBe('weft_hook');
      for (const r of [0, 4]) expect(yarn(tail, row + r)).toBe('weft_hook');
      expect(yarn(tail, row + 2)).not.toBe('weft_hook');
      expect(yarn(band === 1 ? 27 : 0, row + 2)).toBe('weft_ground');
    }
  });

  it.each([0, .3, 1])('sews three even panels with the twigs lying on the cloth at drape %f', drape => {
    const g = make('tujia-brocade', { form: 'cover', drape }), box = (n: string) => new Box3().setFromObject(part(g, n));
    expect(floatingParts(g, .0016)).toEqual([]);
    const seams = copiesOf(part(g, 'seams'), 2).map(s => new Box3().setFromObject(s).getCenter(new Vector3()).x);
    const cloth = box('reverse');
    expect(cloth.max.x - cloth.min.x).toBeCloseTo(.936, 3);
    expect(seams[0]! - cloth.min.x).toBeCloseTo(.312, 3);
    expect(cloth.max.x - seams[1]!).toBeCloseTo(.312, 3);
    // No gaps in the weave: something colored covers the back everywhere.
    for (let x = cloth.min.x + .004; x < cloth.max.x; x += .0171) for (let y = cloth.min.y + .004; y < cloth.max.y - .03; y += .0193) {
      expect(hits(g, [x, y, 1], [0, 0, -1])[0]!.object.name, `${x}, ${y}`).toMatch(/^(weft_|twigs|seams)/);
    }
  });
});

describe('Dap', () => {
  it.each([{}, { pose: 'back' }, { pose: 'lying' }, { diameter: 20, rings: 36 }, { diameter: 26, pose: 'back' }, { diameter: 52, pose: 'lying' }])('lets the iron rings hang from the staples on %j', input => {
    const g = make('dap', input), n = (input as { rings?: number }).rings ?? 32;
    const rings = copiesOf(part(g, 'rings'), n), staples = copiesOf(part(g, 'staples'), n);
    const middle = (m: Mesh) => new Box3().setFromObject(m).getCenter(new Vector3());
    const drum = middle(part(g, 'frame')), radius = ((input as { diameter?: number }).diameter ?? 44) / 200;
    rings.forEach((ring, i) => {
      expect(touches(ring, part(g, 'staples'))).toBe(true);
      const at = middle(ring), hook = middle(staples[i]!);
      // Only the rings along the bottom have wood under them.
      if (hook.y > drum.y - radius * .5) expect(at.y).toBeLessThan(hook.y - .002);
      const v = ring.geometry.getAttribute('position'), tilt = input.pose === 'lying' ? Math.PI : input.pose === 'back' ? -Math.PI / 2 + .12 : Math.PI / 2 - .12;
      for (let k = 0; k < v.count; k++) {
        const q = new Vector3().fromBufferAttribute(v, k).sub(drum).applyAxisAngle(new Vector3(1, 0, 0), -tilt);
        expect(Math.hypot(q.x, q.z)).toBeLessThan(radius - .009 + .0005);
      }
    });
  });
});

describe('Buyei applique band', () => {
  const box = (g: Group, n: string) => new Box3().setFromObject(part(g, n));
  it.each([{}, { flowers: 2 }, { flowers: 4 }, { display: 'hung' }, { display: 'hung', flowers: 4 }])('lays the leaves on the cord and the cord on the cloth on %j', input => {
    const g = make('buyei-applique-band', input), hung = input.display === 'hung';
    expect(floatingParts(g, .0016)).toEqual([]);
    const cloth = box(g, 'cloth').getSize(new Vector3()), n = input.flowers ?? 3;
    expect(hung ? cloth.y : cloth.x).toBeCloseTo(n * .16, 3);
    expect(hung ? cloth.x : cloth.z).toBeCloseTo(.135, 3);
    // Look at a leaf from its face: color first, then cord, then ground.
    const order = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const o: [number, number, number] = hung ? [.013 + i * .0008, box(g, 'cloth').min.y + .08 + .0055, 1] : [box(g, 'cloth').min.x + .08 + .0055 + i * .0008, 1, .004 + i * .0003];
      order.add(hits(g, o, hung ? [0, 0, -1] : [0, -1, 0]).map(h => h.object.name.replace(/_(first|second|third)$/, '')).slice(0, 3).join('>'));
    }
    expect([...order].some(s => s.startsWith('leaves>cord_edges>cloth')), [...order].join(' | ')).toBe(true);
  });
});

describe('Hani cowrie belt', () => {
  it.each([{}, { length: .45 }, { length: .7 }, { display: 'tied' }, { display: 'tied', length: .45 }, { display: 'tied', length: .7 }])('sews every shell and tie to the strap on %j', input => {
    expect(floatingParts(make('hani-cowrie-belt', input), .0016)).toEqual([]);
  });

  it('faces the shells up on the table and outward in the ring', () => {
    const laid = make('hani-cowrie-belt'), strap = new Box3().setFromObject(part(laid, 'strap'));
    expect(new Box3().setFromObject(part(laid, 'shells')).max.y).toBeGreaterThan(strap.max.y + .004);
    expect(new Box3().setFromObject(laid).getSize(new Vector3()).x).toBeCloseTo(.5, 2);
    const ring = make('hani-cowrie-belt', { display: 'tied' });
    expect(new Box3().setFromObject(part(ring, 'shells')).max.z).toBeGreaterThan(new Box3().setFromObject(part(ring, 'strap')).max.z + .004);
  });
});

describe('Wa and Dai silver box', () => {
  it.each(['betel', 'menghai'])('gives the %s box the height and base of the one from Menghai', preset => {
    const g = make('wa-silver-box', asset('wa-silver-box').presets[preset]);
    const all = new Box3().setFromObject(g);
    expect(all.max.y - all.min.y).toBeCloseTo(.094, 3);
    const foot = g.children.flatMap(o => {
      const p = (o as Mesh).geometry.getAttribute('position');
      return Array.from({ length: p.count }, (_, i) => p.getY(i) < .004 ? p.getX(i) : 0);
    });
    expect(Math.abs(Math.max(...foot) - Math.min(...foot) - .1)).toBeLessThan(.0015);
  });

  it.each([{}, { lid: 'dome', diameter: .128, proportion: 1.1 }, { diameter: .07, proportion: .8 }, { diameter: .13, proportion: 1.15 }, { lid: 'bosses', diameter: .12, proportion: .74 }, { lid: 'bosses', diameter: .07, proportion: .65 }])('keeps its ornament on the silver on %j', input => {
    const g = make('wa-silver-box', input);
    expect(floatingParts(g, .0016)).toEqual([]);
    const size = new Box3().setFromObject(g).getSize(new Vector3());
    const p = { diameter: .075, proportion: .87, ...input };
    expect(size.y).toBeCloseTo(p.diameter * p.proportion, 2);
  });

  it('nests the tray in the cylinder and the cylinder in the cover', () => {
    for (const lid of ['knob', 'dome', 'bosses']) for (const proportion of [.65, .8, 1.15]) {
      const g = make('wa-silver-box', { display: 'open', lid, proportion });
      const size = (n: string) => new Box3().setFromObject(part(g, n)).getSize(new Vector3());
      expect(size('tray').x).toBeLessThan(size('inner_cylinder').x);
      expect(size('cover_inside').x).toBeGreaterThan(size('inner_cylinder').x * .94);
      const base = new Box3().setFromObject(part(g, 'inner_cylinder')), cover = new Box3().setFromObject(part(g, 'cover_inside'));
      expect(cover.min.y).toBeCloseTo(0, 4);
      expect(base.max.y).toBeGreaterThan(cover.max.y);
    }
  });
});

describe('Bai coin drum', () => {
  it.each([{}, { shape: 'octagon' }, { shape: 'octagon', diameter: .17 }, { diameter: .22, stand: false }])('hangs every coin on its nail on %j', input => {
    const g = make('bai-coin-drum', input);
    expect(touches(part(g, 'coins'), part(g, 'coin_nails'))).toBe(true);
    expect(touches(part(g, 'coin_nails'), part(g, 'frame'))).toBe(true);
    if (!('stand' in input)) expect(touches(part(g, 'coins'), part(g, 'frame'))).toBe(false);
    expect(floatingParts(g, .001)).toEqual([]);
  });

  it('lies on its open back without the stand', () => {
    const g = make('bai-coin-drum', { stand: false });
    const y = (n: string) => new Box3().setFromObject(part(g, n));
    expect(y('frame').min.y).toBeCloseTo(0, 5);
    expect(y('coins').min.y).toBeGreaterThan(.01);
    expect(y('skin').min.y).toBeGreaterThan(.04);
  });

  it.each(['hexagon', 'octagon'])('rests the %s on its stand clear of the coins and the skin', shape => {
    const g = make('bai-coin-drum', { shape, diameter: .17 });
    expect(touches(part(g, 'stand'), part(g, 'frame'))).toBe(true);
    for (const n of ['coins', 'skin', 'skin_edge', 'studs']) expect(touches(part(g, 'stand'), part(g, n))).toBe(false);
  });

  it('covers one face only', () => {
    const g = make('bai-coin-drum');
    const y = new Box3().setFromObject(part(g, 'skin')).getCenter(new Vector3()).y;
    expect(hits(g, [.02, y, 1], [0, 0, -1])[0]!.object.name).toBe('skin');
    const back = hits(g, [.02, y, -1], [0, 0, 1])[0]!;
    expect(back.object.name).toBe('skin');
    expect(back.point.z).toBeGreaterThan(.01);
  });
});

describe('Lisu waist fiddle', () => {
  it.each([{}, { length: .3 }, { length: .6, holes: 'triangle' }])('runs both strings from the tail post to the pegs on %j', input => {
    const g = make('lisu-waist-fiddle', input);
    for (const n of ['tail_loop', 'bridge', 'nut', 'pegs', 'bow_hair']) expect(touches(part(g, 'strings'), part(g, n)), n).toBe(true);
    for (const n of ['head', 'neck', 'bow_stick']) expect(touches(part(g, 'strings'), part(g, n)), n).toBe(false);
    expect(floatingParts(g, .001)).toEqual([]);
  });

  it('bows the sides of the body outward', () => {
    const g = only(make('lisu-waist-fiddle'), 'soundboard'), L = .45;
    const half = (y: number) => {
      let x = 0;
      while (hits(g, [x, y * L, 1], [0, 0, -1]).length) x += .0005;
      return x / L;
    };
    const [foot, mid, top] = [half(.192), half(.39), half(.588)];
    expect(top / foot).toBeCloseTo(.5, 1);
    expect(mid - (foot + top) / 2).toBeGreaterThan(.005);
  });

  it('is hollow behind the sound holes', () => {
    const g = only(make('lisu-waist-fiddle'), 'soundboard', 'body_hollow');
    const y = .455 * .45, step = .0135 * .45;
    expect(hits(g, [step, y + step, 1], [0, 0, -1])[0]!.object.name).toBe('body_hollow');
  });

  it.each([['body', -1], ['neck', -1], ['body_hollow', 1]])('turns both ends of the %s the right way', (n, foot) => {
    const mesh = part(make('lisu-waist-fiddle'), n as string), box = new Box3().setFromObject(mesh);
    const pos = mesh.geometry.getAttribute('position'), normal = mesh.geometry.getAttribute('normal');
    let ends = 0;
    for (let i = 0; i < pos.count; i++) {
      if (Math.abs(normal.getY(i)) < .99) continue;
      const low = pos.getY(i) - box.min.y < box.max.y - pos.getY(i);
      expect(Math.sign(normal.getY(i))).toBe(low ? foot : -(foot as number));
      ends++;
    }
    expect(ends).toBeGreaterThan(20);
  });
});

describe('Naxi hand drum', () => {
  it.each([{}, { painting: 'flower', depth: .12 }, { painting: 'none', depth: .07 }, { handle: 'long' }])('ties the pellets, handle and loop to the drum on %j', input => {
    const g = make('naxi-hand-drum', input);
    for (const n of ['handle', 'thongs', 'hanging_loop', 'seam_thong']) expect(touches(part(g, n), part(g, 'drum')), n).toBe(true);
    expect(touches(part(g, 'thongs'), part(g, 'pellets'))).toBe(true);
    expect(touches(part(g, 'handle'), part(g, 'seam_thong'))).toBe(false);
    expect(floatingParts(g, .001)).toEqual([]);
    for (const n of ['drum', 'pellets']) expect(new Box3().setFromObject(part(g, n)).min.y, n).toBeCloseTo(0, 4);
  });
});

describe('Jingpo horn-bell oboe', () => {
  it.each([{}, { bell: 'wood', holes: 'five' }, { rest: false, length: .45 }, { bell: 'wood', rest: false, length: .6 }])('joins reed, staple, pipe and bell on %j', input => {
    const g = make('jingpo-horn-oboe', input);
    for (const [a, z] of [['reed', 'staple'], ['staple', 'pipe'], ['pipe', input.bell === 'wood' ? 'bell_lining' : 'bell']]) expect(touches(part(g, a!), part(g, z!)), a).toBe(true);
    if (input.rest !== false) expect(touches(part(g, 'rest'), part(g, 'pipe'))).toBe(true);
    expect(floatingParts(g, .001)).toEqual([]);
  });

  it.each([['six', 6], ['five', 5]])('opens %s finger holes and the thumb hole into the bore', (holes, count) => {
    const g = only(make('jingpo-horn-oboe', { holes }), 'pipe'), box = new Box3().setFromObject(part(g, 'pipe'));
    // A ray through an open hole meets one wall of the pipe instead of two.
    let runs = 0, was = false;
    for (let i = 20; i < 580; i++) {
      const lit = hits(g, [box.min.x + (box.max.x - box.min.x) * i / 600, 1, (box.min.z + box.max.z) / 2 + .0007], [0, -1, 0]).length === 2;
      if (lit && !was) runs++;
      was = lit;
    }
    expect(runs).toBe(count as number + 1);
  });
});

describe('Buyei slab house', () => {
  const bounds = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  it.each(['three', 'five'])('leans the ridge slabs in one unbroken row on the roof of %s bays', bays => {
    for (const roof of ['scale', 'diamond']) {
      const g = make('buyei-slab-house', { bays, roof }), ridge = bounds(g, 'ridge_slabs'), deck = bounds(g, 'roof_deck');
      expect(touches(part(g, 'ridge_slabs'), part(g, 'roof_deck'))).toBe(true);
      expect(ridge.max.x - ridge.min.x).toBeGreaterThan((deck.max.x - deck.min.x) * .95);
      const top = (x: number) => hits(g, [x, 9, (ridge.min.z + ridge.max.z) / 2 + .02], [0, -1, 0])[0]!;
      for (let x = ridge.min.x + .4; x < ridge.max.x - .4; x += .11) expect(top(x).object.name).toBe('ridge_slabs');
      expect(top(ridge.max.x - .1).point.y).toBeGreaterThan(top(.02).point.y + .15);
      // The roof ends almost flush with the gables.
      expect(deck.max.x - bounds(g, 'wall_stones_middle').max.x).toBeLessThan(.15);
    }
  });
});

describe('Ximeng bronze drum', () => {
  const bounds = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  it.each([1, 2, 3])('keeps every piece attached with %i frogs in a stack', frogs => {
    expect(floatingParts(make('ximeng-drum', { frogs, elephants: true }), .0016)).toEqual([]);
  });
  it('matches the Palace Museum drum and lets the face overhang body and handles', () => {
    const g = make('ximeng-drum'), all = new Box3().setFromObject(g), foot = bounds(g, 'body_bands');
    expect(all.max.y - all.min.y).toBeCloseTo(.481, 1);
    expect(Math.abs(all.max.y - all.min.y - .481)).toBeLessThan(.006);
    expect(all.max.x - all.min.x).toBeCloseTo(.643, 2);
    expect(foot.max.x).toBeLessThan(all.max.x * .92);
    expect(bounds(g, 'handles').max.x).toBeLessThan(all.max.x);
  });
  it('keeps its lining inside the wall from foot to rim', () => {
    const g = only(make('ximeng-drum'), 'body');
    for (let y = .01; y < .41; y += .02) {
      const [outer, inner] = hits(g, [Math.sin(.1) * 2, y, Math.cos(.1) * 2], [-Math.sin(.1), 0, -Math.cos(.1)]);
      expect(outer!.face!.normal.z, `height ${y}`).toBeGreaterThan(0);
      expect(inner!.face!.normal.z, `height ${y}`).toBeLessThan(0);
      expect(inner!.distance - outer!.distance).toBeGreaterThan(.002);
    }
  });
  it('stacks each frog on a larger one', () => {
    const top = (frogs: number) => bounds(make('ximeng-drum', { frogs }), 'frogs').max.y;
    const [a, b, c] = [top(1), top(2), top(3)];
    expect(b - a).toBeGreaterThan(.01);
    expect(c - b).toBeGreaterThan(.01);
    expect(c - b).toBeLessThan(b - a);
  });
});

describe('Achang Husa knife', () => {
  const bounds = (g: Group, n: string) => new Box3().setFromObject(part(g, n));
  it.each(['silver', 'wooden'])('keeps the %s blade inside its sheath and ties the cords on', style => {
    const g = make('achang-husa-knife', { style }), blade = bounds(g, 'blade'), sheath = bounds(g, 'sheath');
    expect(blade.min.x).toBeGreaterThan(sheath.min.x);
    expect(blade.max.x).toBeLessThan(sheath.max.x);
    expect(blade.min.y).toBeGreaterThan(sheath.min.y);
    if (style === 'silver') expect(touches(part(g, 'blade'), part(g, 'sheath'))).toBe(false);
    expect(touches(part(g, 'cord_binding'), part(g, style === 'silver' ? 'cord_loop' : 'sling'))).toBe(true);
    expect(floatingParts(g, .001)).toEqual([]);
  });

  it('keeps the dagger blade inside its sheath, with the embossing on both faces', () => {
    const g = make('achang-husa-knife', { style: 'short' }), blade = bounds(g, 'blade'), sheath = bounds(g, 'sheath'), all = new Box3().setFromObject(g);
    expect(all.max.y - all.min.y).toBeCloseTo(.3, 2);
    expect(sheath.containsBox(blade.intersect(new Box3(new Vector3(-1, -1, -1), new Vector3(1, sheath.max.y, 1))))).toBe(true);
    expect(touches(part(g, 'blade'), part(g, 'sheath'))).toBe(false);
    const c = sheath.getCenter(new Vector3());
    for (const k of [-1, 1]) {
      const seen = Array.from({ length: 60 }, (_, i) => hits(make('achang-husa-knife', { style: 'short' }), [c.x + .0003, .02 + i * .003, k], [0, 0, -k])[0]!.object.name);
      expect(seen).toContain('embossing');
      expect(seen).toContain('sheath');
    }
    for (const style of ['short', 'enamel', 'wooden', 'small']) for (const display of ['sheathed', 'beside']) expect(floatingParts(make('achang-husa-knife', { style, display }), .001)).toEqual([]);
  });

  it('keeps the small knife to the proportions of the photograph', () => {
    const g = make('achang-husa-knife', { style: 'small', display: 'beside' }), blade = bounds(g, 'blade'), sheath = bounds(g, 'sheath'), knife = bounds(g, 'grip').union(blade), h = (b: Box3) => b.max.y - b.min.y;
    expect(h(blade) / h(knife)).toBeGreaterThan(.58); expect(h(blade) / h(knife)).toBeLessThan(.65);
    expect(h(sheath) / h(knife)).toBeGreaterThan(.68); expect(h(sheath) / h(knife)).toBeLessThan(.76);
    const shut = make('achang-husa-knife', { style: 'small' });
    expect(touches(part(shut, 'blade'), part(shut, 'sheath'))).toBe(false);
    expect(touches(part(shut, 'grip'), part(shut, 'sheath'))).toBe(true);
    // The hanging ends stay off the ground and clear of the sheath.
    expect(bounds(shut, 'cord_ends').min.y).toBeGreaterThan(.003);
    expect(touches(part(shut, 'cord_ends'), part(shut, 'sheath'))).toBe(false);
  });

  it.each(['silver', 'wooden', 'short', 'small'])('stands the drawn %s knife clear of its sheath', style => {
    const g = make('achang-husa-knife', { style, display: 'beside' });
    expect(bounds(g, 'blade').max.x).toBeLessThan(bounds(g, 'sheath').min.x);
    for (const n of ['blade', 'sheath']) expect(bounds(g, n).min.y, n).toBeCloseTo(0, 3);
  });

  it('leaves the wooden sheath open in front', () => {
    const g = make('achang-husa-knife', { style: 'wooden' }), c = bounds(g, 'blade').getCenter(new Vector3());
    expect(hits(g, [c.x, .2, 1], [0, 0, -1])[0]!.object.name).toBe('blade');
    expect(hits(g, [c.x, .2, -1], [0, 0, 1])[0]!.object.name).toBe('sheath');
  });
});

describe('Derung bamboo shoulder basket', () => {
  it.each([{}, { display: 'hung' }, { stripes: false, height: .16 }])('ties the cord to both sides of the rim on %j', input => {
    const g = make('derung-bamboo-bag', input);
    expect(touches(part(g, 'cord'), part(g, 'cord_knots'))).toBe(true);
    expect(touches(part(g, 'cord'), part(g, 'weave_over'))).toBe(false);
    if (input.display === 'hung') expect(touches(part(g, 'cord'), part(g, 'stand'))).toBe(true);
    expect(floatingParts(g, .001)).toEqual([]);
  });

  it('is open at the mouth down to the floor', () => {
    const g = make('derung-bamboo-bag'), c = new Box3().setFromObject(part(g, 'floor')).getCenter(new Vector3());
    expect(hits(g, [c.x + .003, 1, c.z + .002], [0, -1, 0])[0]!.object.name).toBe('floor');
  });
});

describe('Dai stilt house', () => {
  const bounds = (g: Group, n: string) => new Box3().setFromObject(part(g, n));
  it.each([1.6, 2, 2.6])('opens the door and windows right through at floor height %s', stilts => {
    const g = make('dai-bamboo-house', { stilts }), pot = bounds(g, 'hearth_pot').getCenter(new Vector3());
    const seen = (from: [number, number, number], dir: [number, number, number]) => hits(g, from, dir)[0]!.object.name;
    // The doorway sits left of the hearth axis, so look in a little to the side.
    expect(seen([pot.x + 5, pot.y + .35, pot.z + .3], [-1, 0, 0])).not.toMatch(/walls|frame/);
    const frames = bounds(g, 'window_frames');
    const front = hits(g, [pot.x - .8, stilts + 1.33, frames.max.z + 1], [0, 0, -1]).map(h => h.object.name);
    expect(front[0]).not.toMatch(/woven/);
  });

  it.each(['thatch', 'tile'])('keeps every post under the %s roof', roof => {
    const g = make('dai-bamboo-house', { roof }), posts = bounds(g, 'posts');
    for (const x of [posts.min.x + .12, posts.max.x - .12]) for (const z of [-1.1, 1.1]) {
      const mid = (posts.min.z + posts.max.z) / 2;
      expect(hits(g, [x, 20, mid + z], [0, -1, 0])[0]!.object.name).toMatch(/^roof/);
    }
  });

  it('crosses the gable boards only on the thatched roof', () => {
    const above = (roof: string) => { const g = make('dai-bamboo-house', { roof }); return bounds(g, 'gable_boards').max.y - bounds(g, 'ridge').max.y; };
    expect(above('thatch')).toBeGreaterThan(.3);
    expect(above('tile')).toBeLessThan(.1);
  });
});

describe('gourd flute', () => {
  it('has open finger holes in front and one behind', () => {
    const g = make('hulusi', { tassel: false }), pipe = new Box3().setFromObject(part(g, 'melody'));
    const c = pipe.getCenter(new Vector3());
    const wallAt = (y: number, dz: number) => hits(g, [c.x, pipe.min.y + y, c.z + dz], [0, 0, -Math.sign(dz)])[0]!;
    for (const y of [.022, .08, .097, .109, .129, .147, .1705]) expect(wallAt(y, 1).distance, `front ${y}`).toBeGreaterThan(1);
    expect(wallAt(.191, -1).distance).toBeGreaterThan(1);
    expect(wallAt(.06, 1).distance).toBeLessThan(1);
    expect(wallAt(.147, -1).distance).toBeLessThan(1);
  });

  it.each(['two', 'three'])('ties the strips of %s pipes to the melody pipe', pipes => {
    const g = make('hulusi', { pipes });
    for (const n of ['melody', 'long_drone', ...(pipes === 'three' ? ['short_drone'] : [])])
      expect(new Box3().setFromObject(part(g, n)).intersectsBox(new Box3().setFromObject(part(g, 'strip_binding'))), n).toBe(true);
    expect(floatingParts(g, .001)).toEqual([]);
  });

  it('keeps every stage part attached', () => {
    expect(floatingParts(make('hulusi', { style: 'stage' }), .001)).toEqual([]);
    // Every finger hole opens onto the dark wall of the bore.
    const open = make('hulusi', { tassel: false }), box = new Box3().setFromObject(part(open, 'bore_shadow'));
    expect(new Box3().setFromObject(part(open, 'melody')).containsBox(box)).toBe(true);
    const reveal = part(open, 'finger_holes').geometry.getAttribute('position');
    const ys = Array.from({ length: reveal.count }, (_, i) => reveal.getY(i)), foot = new Box3().setFromObject(part(open, 'melody')).min.y;
    const upper = ys.filter(y => y > foot + .05);
    expect(Math.min(...upper)).toBeGreaterThan(box.min.y);
    expect(Math.max(...upper)).toBeLessThan(box.max.y);
    expect(touches(part(make('hulusi'), 'tassel_cord'), part(make('hulusi'), 'melody'))).toBe(true);
  });
});

describe('Dai elephant-foot drum', () => {
  const size = (g: Group, n: string) => new Box3().setFromObject(part(g, n)).getSize(new Vector3());
  it('matches the measured long drum from Ruili', () => {
    const g = make('dai-elephant-drum', { length: 1.8 });
    expect(size(g, 'drumhead').x).toBeCloseTo(.345, 2);
    expect(size(g, 'foot').x).toBeCloseTo(.4, 2);
    expect(size(g, 'waist').x).toBeLessThan(.12);
  });

  it.each(['long', 'goblet'])('laces the %s head from rim to base and leaves the foot open', form => {
    for (const length of [1.6, 1.8, 2]) {
      const g = make('dai-elephant-drum', { form, length });
      // The long drum's straps reach the rim cord; the middle drum's hang from loops tied to it.
      const upper = form === 'long' ? 'rim_cord' : 'rim_loops';
      for (const n of [upper, 'tension_rings', 'shell']) expect(touches(part(g, 'lacing'), part(g, n)), `${n} at ${length}`).toBe(true);
      if (form === 'goblet') expect(touches(part(g, 'rim_loops'), part(g, 'rim_cord')), `loops at ${length}`).toBe(true);
      expect(floatingParts(g, .001)).toEqual([]);
      const c = new Box3().setFromObject(part(g, 'drumhead')).getCenter(new Vector3());
      expect(hits(g, [c.x + .003, -1, c.z + .002], [0, 1, 0])[0]!.object.name).toBe('drumhead');
    }
  });

  it('paints the bowl and skin of the middle drum and hangs its straps from cord loops', () => {
    const g = make('dai-elephant-drum', { form: 'goblet', length: 1.8 });
    const c = new Box3().setFromObject(part(g, 'drumhead')).getCenter(new Vector3());
    const down = (r: number) => hits(g, [c.x + r, 3, c.z + .004], [0, -1, 0])[0]!.object.name;
    expect(down(.03)).toBe('head_center');
    expect(down(.11)).toBe('head_ring');
    // Front of the bowl: a red patch lies on the wood, just in front of it.
    const front = hits(g, [c.x + .004, .5, 3], [0, 0, -1]);
    expect(front[0]!.object.name).toBe('patches');
    expect(front.find(o => o.object.name === 'shell')!.distance - front[0]!.distance).toBeLessThan(.0015);
    for (const n of ['lacing', 'shell']) expect(touches(part(g, 'rim_loops'), part(g, n)), n).toBe(true);
    expect(make('dai-elephant-drum').getObjectByName('patches')).toBeUndefined();
  });
});

describe('Jino great drum', () => {
  const bounds = (g: Group, n: string) => new Box3().setFromObject(part(g, n));
  it('matches the measured museum drum', () => {
    const g = make('jino-sun-drum', { stand: false, mallets: false });
    expect(bounds(g, 'heads').getSize(new Vector3()).x).toBeCloseTo(.55, 2);
    expect(bounds(g, 'sun_pegs').getSize(new Vector3()).y).toBeGreaterThan(.8);
    expect(bounds(g, 'sun_pegs').min.y).toBeCloseTo(0, 3);
  });

  it('opens a sound hole through each side', () => {
    const g = make('jino-sun-drum'), c = bounds(g, 'heads').getCenter(new Vector3());
    // Through both holes a ray meets no wood at all; a little further along it hits the shell.
    expect(hits(g, [c.x + 1, c.y + .003, c.z + .01], [-1, 0, 0])).toEqual([]);
    expect(hits(g, [c.x + 1, c.y + .003, c.z + .1], [-1, 0, 0])[0]!.object.name).toBe('shell');
  });

  it.each([1.1, 1.3, 1.5])('carries pegs, studs and loops at length %s', depth => {
    const g = make('jino-sun-drum', { depth });
    expect(floatingParts(g, .001)).toEqual([]);
    for (const n of ['sun_pegs', 'studs']) expect(touches(part(g, n), part(g, 'heads')), n).toBe(true);
    expect(touches(part(g, 'carrying_loops'), part(g, 'shell'))).toBe(true);
    expect(touches(part(g, 'sun_pegs'), part(g, 'stand_cradles'))).toBe(false);
  });
});

describe('Shui baby carrier', () => {
  const size = (g: Group, n: string) => new Box3().setFromObject(part(g, n)).getSize(new Vector3());
  it('matches the measured museum carrier', () => {
    const cloth = size(make('shui-baby-carrier'), 'panels');
    expect(cloth.x).toBeCloseTo(.57, 2);
    expect(cloth.y).toBeCloseTo(1.06, 2);
    const plain = size(make('shui-baby-carrier', { form: 'medallion' }), 'panels');
    expect(plain.x).toBeCloseTo(.438, 2);
    expect(plain.y).toBeCloseTo(1.151, 2);
  });

  it.each([{}, { tail: false }, { coins: false }])('keeps the medallion form whole and its embroidery on the cloth on %j', input => {
    const g = make('shui-baby-carrier', { form: 'medallion', ...input }), cloth = new Box3().setFromObject(part(g, 'panels'));
    expect(floatingParts(g, .0016)).toEqual([]);
    for (const n of ['fret_border', 'brocade_frame', 'silk_ground', 'silk_fill', 'horsetail_cords']) {
      const b = new Box3().setFromObject(part(g, n));
      expect(b.min.x, n).toBeGreaterThan(cloth.min.x); expect(b.max.x, n).toBeLessThan(cloth.max.x);
      expect(b.min.y, n).toBeGreaterThan(cloth.min.y); expect(b.max.y, n).toBeLessThan(cloth.max.y);
    }
    expect(part(g, 'hanging_loops')).toBeTruthy();
    expect(g.children.some(c => c.name === 'straps')).toBe(false);
  });

  it.each([{}, { tail: false }, { coins: false }])('keeps the embroidery on the cloth and the straps over the rail on %j', input => {
    const g = make('shui-baby-carrier', input), cloth = new Box3().setFromObject(part(g, 'panels'));
    for (const n of ['panel_grounds', 'silk_fill', 'gold_braid']) {
      const b = new Box3().setFromObject(part(g, n));
      expect(b.min.x, n).toBeGreaterThan(cloth.min.x); expect(b.max.x, n).toBeLessThan(cloth.max.x);
      expect(b.min.y, n).toBeGreaterThan(cloth.min.y); expect(b.max.y, n).toBeLessThan(cloth.max.y);
      expect(b.max.z - cloth.max.z, n).toBeLessThan(.006);
    }
    expect(touches(part(g, 'straps'), part(g, 'panels'))).toBe(true);
    expect(new Box3().setFromObject(part(g, 'straps')).max.y).toBeGreaterThan(cloth.max.y);
  });
});

describe('Bronze drum', () => {
  it.each([['frog', .77, .535], ['low', .55, .28]] as const)('matches the measured %s drum', (form, diameter, height) => {
    const body = part(make('zhuang-bronze-drum', { form, diameter }), 'body');
    expect(new Box3().setFromObject(body).getSize(new Vector3()).y).toBeCloseTo(height, 2);
    const c = new Box3().setFromObject(body).getCenter(new Vector3());
    // Open underneath: the first metal above the ground is the inside of the face.
    const up = new Raycaster(new Vector3(c.x + .02, -.1, c.z + .01), new Vector3(0, 1, 0)).intersectObject(body)[0]!;
    expect(up.point.y).toBeGreaterThan(height * .9);
  });

  it('stands the frogs on the face only on the tall drum', () => {
    const g = make('zhuang-bronze-drum'), frogs = new Box3().setFromObject(part(g, 'frogs')), body = new Box3().setFromObject(part(g, 'body'));
    expect(frogs.min.y).toBeLessThan(body.max.y); expect(frogs.min.y).toBeGreaterThan(body.max.y - .005);
    expect(make('zhuang-bronze-drum', { form: 'low' }).getObjectByName('frogs')).toBeUndefined();
  });

  it('stands two riders between the frogs, opposite each other and clear of them', () => {
    const g = make('zhuang-bronze-drum'), riders = part(g, 'riders'), body = new Box3().setFromObject(part(g, 'body'));
    const box = new Box3().setFromObject(riders);
    expect(box.min.y).toBeLessThan(body.max.y); expect(box.min.y).toBeGreaterThan(body.max.y - .005);
    expect(box.min.z).toBeCloseTo(-box.max.z, 3);
    expect(touches(riders, part(g, 'frogs'))).toBe(false);
    expect(make('zhuang-bronze-drum', { riders: false }).getObjectByName('riders')).toBeUndefined();
    expect(make('zhuang-bronze-drum', { form: 'low' }).getObjectByName('riders')).toBeUndefined();
  });

  it('keeps the wall of the tall drum closed all the way down', () => {
    const g = only(make('zhuang-bronze-drum'), 'body'), R = .385;
    for (let y = .01; y < .48; y += .02) {
      const [outer, inner] = hits(g, [2, y, .01], [-1, 0, 0]);
      expect(outer!.point.x - inner!.point.x, `y ${y}`).toBeGreaterThan(R * .012);
    }
  });

  it.each(['frog', 'low'])('joins the handles to the %s drum', form => {
    const g = make('zhuang-bronze-drum', { form });
    expect(touches(part(g, 'handles'), part(g, 'body'))).toBe(true);
    // They stay in the hollow under the chest and hardly widen the drum.
    const wide = (name: string) => new Box3().setFromObject(part(g, name)).getSize(new Vector3()).x;
    expect(wide('handles')).toBeLessThan(wide('body') * 1.06);
    expect(floatingParts(g, .0016)).toEqual([]);
  });
});

describe('Uyghur aywan house', () => {
  const open = make('uyghur-aywan-house', { openRoof: true, grapeTrellis: false });
  const centre = new Box3().setFromObject(part(open, 'skylight_lattice')).getCenter(new Vector3());

  it('lets daylight into the hall through all four sides of the skylight', () => {
    const g = make('uyghur-aywan-house', { grapeTrellis: false });
    const solid = ['skylight_lattice', 'skylight_curb', 'skylight_roof', 'skylight_cap', 'parapet', 'flat_roof'].map(n => part(g, n));
    const c = new Box3().setFromObject(part(g, 'skylight_lattice')).getCenter(new Vector3()).add(new Vector3(.18, 0, .18));
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) expect(new Raycaster(c, new Vector3(d[0], 0, d[1])).intersectObjects(solid)).toHaveLength(0);
  });

  it('keeps the doorways between hall and rooms open and the platforms clear of them', () => {
    const walls = part(open, 'inner_walls'), blocks = part(open, 'platforms');
    const ground = new Box3().setFromObject(part(open, 'terrace')).max.y;
    for (const d of [[1, 0], [-1, 0], [0, -1]]) for (const h of [.2, 1.9]) {
      const ray = new Raycaster(new Vector3(centre.x, ground + h, centre.z), new Vector3(d[0], 0, d[1]), 0, 3.2);
      expect(ray.intersectObjects([walls, blocks])).toHaveLength(0);
    }
  });

  it('carries the skylight on the hall posts', () => {
    for (const [a, c] of [['hall_posts', 'hall_beams'], ['skylight_curb', 'hall_beams'], ['skylight_lattice', 'skylight_curb'], ['hall_posts', 'terrace']] as const) {
      expect(touches(part(open, a), part(open, c)), `${a} on ${c}`).toBe(true);
    }
  });
});

describe('Hani mushroom house', () => {
  it.each(['four', 'two'])('crosses the ridge poles above the %s-sided thatch and rests them on it', roof => {
    const g = make('hani-mushroom-house', { roof }), poles = part(g, 'ridge_poles'), thatch = part(g, 'thatch');
    expect(copiesOf(poles, 4)).toHaveLength(4);
    expect(touches(poles, thatch)).toBe(true);
    const a = new Box3().setFromObject(poles), t = new Box3().setFromObject(thatch);
    expect(a.max.y).toBeGreaterThan(t.max.y + .3);
    expect(a.min.y).toBeLessThan(t.max.y - 1);
  });
  it('stands the thatch clear above the earthen loft and covers its corners', () => {
    const g = make('hani-mushroom-house', { grain: false }), loft = part(g, 'earth_loft'), thatch = part(g, 'thatch');
    const l = new Box3().setFromObject(loft), c = l.getCenter(new Vector3());
    // From outside, thatch hides every corner of the loft.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const corner = new Vector3(sx < 0 ? l.min.x : l.max.x, l.max.y, sz < 0 ? l.min.z : l.max.z);
      const down = new Raycaster(corner.clone().add(new Vector3(0, 5, 0)), new Vector3(0, -1, 0));
      expect(down.intersectObjects([thatch, loft])[0]!.object.name).toBe('thatch');
    }
    const up = new Raycaster(new Vector3(c.x + .4, l.max.y + .01, c.z + .4), new Vector3(0, 1, 0)).intersectObject(thatch)[0]!;
    expect(up.point.y - l.max.y).toBeGreaterThan(2);
    expect(touches(part(g, 'loft_poles'), thatch)).toBe(true);
  });

  it('uncovers the hearth only when the roof is lifted', () => {
    for (const openRoof of [false, true]) {
      const g = make('hani-mushroom-house', { openRoof }), hearth = part(g, 'hearth');
      const c = new Box3().setFromObject(hearth).getCenter(new Vector3());
      const hit = new Raycaster(new Vector3(c.x + .45, 20, c.z + .45), new Vector3(0, -1, 0)).intersectObject(g, true)[0]!;
      expect(hit.object.name === 'hearth').toBe(openRoof);
    }
  });
});

describe('atlas silk', () => {
  const dyed = ['silk_ground', 'dyed_main', 'dyed_second', 'dyed_core'];
  it.each(['almond', 'comb', 'lute', 'lattice', 'drop', 'ringed'])('covers the whole 40 cm width on both faces with the %s pattern', pattern => {
    const g = make('uyghur-atlas-silk', { pattern });
    const box = new Box3();
    for (const n of dyed) box.expandByObject(part(g, n));
    expect(box.max.x - box.min.x).toBeCloseTo(0.4, 3);
    const narrow = make('uyghur-atlas-silk', { pattern, width: .3 });
    expect(new Box3().setFromObject(part(narrow, 'silk_over_rail')).getSize(new Vector3()).x).toBeCloseTo(.3, 3);
    const selvedge = pattern === 'ringed' ? 'dyed_second' : 'dyed_main';
    expect(new Box3().setFromObject(part(narrow, selvedge)).getSize(new Vector3()).x).toBeCloseTo(.3, 3);
    const meshes = dyed.map(n => part(g, n));
    for (let x = -0.19; x < 0.195; x += 0.019) for (let k = 0.03; k < 0.75; k += 0.057) {
      const y = box.min.y + (box.max.y - box.min.y) * k;
      for (const z of [1, -1]) {
        const ray = new Raycaster(new Vector3(x + 0.0007, y, z), new Vector3(0, 0, -z));
        const hit = ray.intersectObjects(meshes);
        expect(hit.length, `${x} ${y} ${z}`).toBeGreaterThan(0);
      }
    }
  });
});

describe('atlas silk drops', () => {
  it('runs three across, each wide below and narrow above', () => {
    const g = make('uyghur-atlas-silk', { pattern: 'drop', folds: 0, fringe: false }), silk = new Box3().setFromObject(part(g, 'silk_ground'));
    const meshes = ['silk_ground', 'dyed_main', 'dyed_second', 'dyed_core'].map(n => part(g, n));
    const repeat = (silk.max.y - silk.min.y) / 3;
    const row = (k: number) => {
      const runs: number[] = []; let run = 0;
      for (let x = -.19; x < .19; x += .0011) {
        const name = new Raycaster(new Vector3(x, silk.min.y + repeat * k, 1), new Vector3(0, 0, -1)).intersectObjects(meshes)[0]!.object.name;
        if (name === 'dyed_main' || name === 'dyed_core') run++; else if (run) { runs.push(run); run = 0; }
      }
      return run ? [...runs, run] : runs;
    };
    const low = row(1.28), high = row(1.75);
    expect(low).toHaveLength(3); expect(high).toHaveLength(3);
    expect(Math.min(...low)).toBeGreaterThan(Math.max(...high) * 1.8);
  });
});

describe('atlas silk ringed drops', () => {
  const g = make('uyghur-atlas-silk', { pattern: 'ringed', folds: 0, fringe: false }), silk = new Box3().setFromObject(part(g, 'silk_ground'));
  const meshes = ['silk_ground', 'dyed_main', 'dyed_second', 'dyed_core'].map(n => part(g, n)), repeat = (silk.max.y - silk.min.y) / 3;
  const at = (x: number, k: number) => new Raycaster(new Vector3(x, silk.min.y + repeat * k, 1), new Vector3(0, 0, -1)).intersectObjects(meshes)[0]!.object.name;
  it('sets three white hearts across and half ones at the yellow edges', () => {
    const hearts: { from: number; width: number }[] = []; let on = false;
    for (let x = -.199; x < .199; x += .001) {
      const core = at(x, 1.36) === 'dyed_core';
      if (core && !on) hearts.push({ from: x, width: 0 });
      if (core) hearts.at(-1)!.width += .001;
      on = core;
    }
    expect(hearts).toHaveLength(5);
    expect(hearts[0]!.from).toBeLessThan(-.185);
    expect(hearts[0]!.width).toBeLessThan(hearts[2]!.width * .75);
    expect(at(-.197, 1.36)).toBe('dyed_second'); expect(at(.197, 1.36)).toBe('dyed_second');
  });
  it('draws an unbroken thin line up from the middle drop', () => {
    for (let k = .7; k < 1.15; k += .01) expect(at(.0001, k), String(k)).toBe('dyed_main');
    let run = 0;
    for (let x = -.03; x < .03; x += .0005) if (at(x, .85) === 'dyed_main') run += .0005;
    expect(run).toBeLessThan(.01);
  });
});

describe('khushtar', () => {
  it('lays the bone inlay on the board and fingerboard', () => {
    const g = make('uyghur-khushtar', { decoration: 'inlaid', bow: false });
    expect(floatingParts(g, .0016)).toEqual([]);
    for (const [name, base] of [['edge_inlay', 'soundboard'], ['edge_teeth', 'soundboard'], ['fingerboard_inlay', 'fingerboard']] as const) {
      const pos = part(g, name).geometry.getAttribute('position'), under = only(make('uyghur-khushtar', { decoration: 'inlaid', bow: false }), base);
      for (let i = 0; i < pos.count; i += 3) {
        const c = [0, 1, 2].map(k => (pos.getComponent(i, k) + pos.getComponent(i + 1, k) + pos.getComponent(i + 2, k)) / 3) as [number, number, number];
        const hit = hits(under, [c[0], c[1], 1], [0, 0, -1])[0];
        expect(hit, name).toBeDefined();
        const gap = c[2] - hit!.point.z;
        expect(gap, name).toBeGreaterThan(.0001);
        expect(gap, name).toBeLessThan(.0012);
      }
    }
  });
  const size = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  it('has the published sizes', () => {
    const g = make('uyghur-khushtar', { bow: false });
    const all = new Box3().setFromObject(g), bowl = size(g, 'resonator');
    expect(all.max.y - all.min.y).toBeCloseTo(0.68, 2);
    expect(bowl.max.y - bowl.min.y).toBeCloseTo(0.345, 3);
    expect(bowl.max.x - bowl.min.x).toBeCloseTo(0.175, 2);
  });
  it.each([true, false])('holds every piece and carries the strings from tail to peg (sympathetic %s)', sympathetic => {
    for (const bow of [true, false]) expect(floatingParts(make('uyghur-khushtar', { sympathetic, bow }), 0.0016)).toEqual([]);
    const g = make('uyghur-khushtar', { sympathetic });
    expect(g.userData.courseLayout.totalStrings).toBe(sympathetic ? 11 : 4);
    for (const name of ['tailpiece', 'bridge', 'nut', 'tuning_pegs', 'bow_hair']) expect(touches(part(g, 'main_strings'), part(g, name), 0.0008), name).toBe(true);
    if (sympathetic) for (const name of ['bridge', 'fingerboard', 'sympathetic_pegs']) expect(touches(part(g, 'sympathetic_strings'), part(g, name), 0.0008), name).toBe(true);
  });
  it('is widest a third of the way up and deeply scooped above that', () => {
    const g = make('uyghur-khushtar', { bow: false }), bowl = size(g, 'resonator');
    const reach = (name: string, h: number) => {
      const only1 = only(make('uyghur-khushtar', { bow: false }), name), y = bowl.min.y + h * 0.345;
      let x = 0.1;
      while (x > 0 && !hits(only1, [x, y, 1], [0, 0, -1]).length) x -= 0.0005;
      return x;
    };
    const wide = reach('soundboard', 0.33);
    expect(wide).toBeGreaterThan(reach('soundboard', 0.15));
    expect(wide).toBeGreaterThan(reach('soundboard', 0.44));
    expect(reach('soundboard', 0.55) / wide).toBeLessThan(0.65);
    expect(reach('resonator', 0.55) / wide).toBeGreaterThan(0.75);
  });
  it('puts all sympathetic pegs on one side', () => {
    const g = make('uyghur-khushtar', { bow: false }), neck = size(g, 'neck');
    expect(size(g, 'sympathetic_pegs').max.x).toBeLessThan((neck.min.x + neck.max.x) / 2);
  });
  it('opens the sound holes into a hollow bowl', () => {
    const g = make('uyghur-khushtar', { bow: false }), foot = size(g, 'resonator').min.y;
    const front = size(g, 'soundboard').max.z;
    for (const x of [-0.05, 0.05]) {
      const hit = hits(g, [x, foot + 0.134, 1], [0, 0, -1])[0]!;
      expect(hit.object.name).toBe('resonator_hollow');
      expect(front - hit.point.z).toBeGreaterThan(0.03);
    }
  });
});

describe('aijieke', () => {
  it('lays the inlay flat on a wooden fingerboard, clear of the strings', () => {
    const g = make('uyghur-aijieke', { bow: false }), box = (n: string) => new Box3().setFromObject(part(g, n));
    const [board, marks] = [box('fingerboard'), box('neck_motifs')];
    expect(marks.max.z - board.max.z).toBeGreaterThan(0);
    expect(marks.max.z - board.max.z).toBeLessThan(.001);
    expect(marks.min.y).toBeGreaterThan(board.min.y);
    expect(marks.max.y).toBeLessThan(board.max.y);
    for (const n of ['neck_motifs', 'neck_collar']) expect(touches(part(g, 'main_strings'), part(g, n)), n).toBe(false);
    expect(make('uyghur-aijieke', { form: 'hami' }).getObjectByName('neck_motifs')).toBeUndefined();
  });

  const size = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  const height = (g: Group) => { const b = new Box3().setFromObject(g); return b.max.y - b.min.y; };
  it('has the published sizes', () => {
    const modern = make('uyghur-aijieke'), hami = make('uyghur-aijieke', { form: 'hami' });
    expect(height(modern)).toBeCloseTo(0.7, 2);
    expect(size(modern, 'post').min.y).toBeCloseTo(0, 4);
    expect(height(hami)).toBeCloseTo(0.97, 2);
    const tube = new Box3().union(size(hami, 'resonator')).union(size(hami, 'skin'));
    expect(tube.max.z - tube.min.z).toBeCloseTo(0.175, 2);
    expect(tube.max.x - tube.min.x).toBeCloseTo(0.124, 2);
  });
  it.each(['modern', 'hami'])('holds every piece and carries the strings from tail to peg (%s)', form => {
    for (const bow of [true, false]) expect(floatingParts(make('uyghur-aijieke', { form, bow }), 0.0016)).toEqual([]);
    const g = make('uyghur-aijieke', { form });
    for (const name of ['tailpiece', 'bridge', 'nut', 'tuning_pegs', 'bow_hair']) expect(touches(part(g, 'main_strings'), part(g, name), 0.0009), name).toBe(true);
    if (form === 'hami') for (const name of ['bridge', 'neck', 'sympathetic_pegs']) expect(touches(part(g, 'sympathetic_strings'), part(g, name), 0.0009), name).toBe(true);
  });
  it('has a body about a fifth of its length and a crescent at the foot', () => {
    const g = make('uyghur-aijieke', { bow: false }), body = size(g, 'resonator');
    expect((body.max.x - body.min.x) / height(g)).toBeCloseTo(0.21, 1);
    // The crescent arches: only its two tips reach the ground.
    const post = size(g, 'post'), c = post.getCenter(new Vector3());
    expect(hits(g, [c.x, -1, c.z], [0, 1, 0])[0]!.point.y).toBeGreaterThan(0.012);
    expect(post.max.x - post.min.x).toBeGreaterThan(0.1);
  });
  it('threads the Hami bow over one main string and under the other', () => {
    const g = make('uyghur-aijieke', { form: 'hami' }), y = (size(g, 'bow_hair').min.y + size(g, 'bow_hair').max.y) / 2;
    const body = size(g, 'neck'), cx = (body.min.x + body.max.x) / 2;
    const first = [-1, 1].map(k => {
      for (let dx = 0.0045; dx < 0.0068; dx += 0.0001) {
        const names = hits(g, [cx + k * dx, y, 0.5], [0, 0, -1]).map(h => h.object.name).filter(n => n === 'bow_hair' || n === 'main_strings');
        if (names.includes('main_strings')) return names[0];
      }
      return undefined;
    });
    expect([...first].sort()).toEqual(['bow_hair', 'main_strings']);
  });
  it('opens round holes that look in on the skin', () => {
    const g = only(make('uyghur-aijieke', { bow: false }), 'staves_dark', 'membrane');
    const box = size(g, 'membrane'), c = box.getCenter(new Vector3());
    let open = 0;
    for (let i = 0; i < 720; i++) {
      const a = i / 360 * Math.PI, r = i % 2 ? 0.0625 : 0.064;
      const first = hits(g, [c.x + r * Math.cos(a), c.y + r * Math.sin(a), 1], [0, 0, -1])[0];
      if (first?.object.name === 'membrane') open++;
    }
    expect(open).toBeGreaterThan(8);
  });
});

describe('satar', () => {
  const size = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  it('matches the museum piece: 140 by 20 by 15 cm, 13 strings and 26 frets', () => {
    const g = make('uyghur-satar', { bow: false }), all = new Box3().setFromObject(g);
    expect(all.max.y - all.min.y).toBeCloseTo(1.4, 2);
    expect(size(g, 'resonator').max.x - size(g, 'resonator').min.x).toBeCloseTo(0.2, 2);
    expect(size(g, 'soundboard').max.z - size(g, 'resonator').min.z).toBeCloseTo(0.15, 2);
    expect(g.userData.courseLayout.totalStrings).toBe(13);
    copiesOf(part(g, 'frets'), 19);
    copiesOf(part(g, 'shoulder_frets'), 7);
  });
  it('holds every piece, and every string meets the bridge and a peg', () => {
    for (const bow of [true, false]) for (const inlay of [true, false]) expect(floatingParts(make('uyghur-satar', { bow, inlay }), 0.0016)).toEqual([]);
    const g = make('uyghur-satar');
    for (const s of ['main_string', 'sympathetic_strings']) for (const name of ['tailpiece', 'bridge', 'nut', 'tuning_pegs']) expect(touches(part(g, s), part(g, name), 0.001), s + ' ' + name).toBe(true);
  });
  it('sets small pegs below the nut and stout ones on the head', () => {
    const g = make('uyghur-satar', { bow: false }), nut = size(g, 'nut').max.y, q = part(g, 'tuning_pegs').geometry.getAttribute('position');
    const reach = { low: 0, high: 0 };
    for (let i = 0; i < q.count; i++) reach[q.getY(i) < nut ? 'low' : 'high'] = Math.max(reach[q.getY(i) < nut ? 'low' : 'high'], -q.getX(i));
    expect(reach.low).toBeGreaterThan(0.02);
    expect(reach.high - reach.low).toBeGreaterThan(0.004);
  });
  it('bows the raised main string and nothing else', () => {
    const g = make('uyghur-satar');
    expect(touches(part(g, 'bow_hair'), part(g, 'main_string'), 0.0005)).toBe(true);
    for (const name of ['sympathetic_strings', 'soundboard', 'bridge']) expect(touches(part(g, 'bow_hair'), part(g, name), 0.002), name).toBe(false);
  });
});

describe('dutar', () => {
  const size = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  it('matches the museum piece: 140 by 27 by 24 cm with 16 frets', () => {
    const g = make('uyghur-dutar'), all = new Box3().setFromObject(g), bowl = size(g, 'resonator');
    expect(all.max.y - all.min.y).toBeCloseTo(1.4, 2);
    expect(bowl.max.x - bowl.min.x).toBeCloseTo(0.27, 2);
    expect(size(g, 'soundboard').max.z - bowl.min.z).toBeCloseTo(0.24, 2);
    copiesOf(part(g, 'frets'), 16);
  });
  it('gives the broad body the proportions of the photographed dutar, with no fret over the bowl', () => {
    const g = make('uyghur-dutar', { body: 'broad', length: 1.4 }), board = size(g, 'soundboard');
    expect((board.max.y - board.min.y) / 1.4).toBeCloseTo(0.44, 1);
    expect((board.max.x - board.min.x) / 1.4).toBeCloseTo(0.233, 2);
    expect(size(g, 'frets').min.y).toBeGreaterThan(size(g, 'joint_block').max.y);
    copiesOf(part(g, 'frets'), 12);
  });
  it('holds every piece at each size, and each string meets bridge, nut and peg', () => {
    for (const body of ['slender', 'broad']) for (const length of [0.8, 1.4, 1.45]) for (const inlay of [true, false]) {
      const g = make('uyghur-dutar', { body, length, inlay });
      expect(floatingParts(g, 0.0016)).toEqual([]);
      for (const s of ['string_low', 'string_high']) for (const name of ['tailpiece', 'bridge', 'nut', 'tuning_pegs']) expect(touches(part(g, s), part(g, name), 0.001), s + ' ' + name).toBe(true);
    }
  });
  it('faces one peg forward and one to the left', () => {
    const g = make('uyghur-dutar'), pegs = size(g, 'tuning_pegs'), neck = size(g, 'neck');
    expect(neck.min.x - pegs.min.x).toBeGreaterThan(0.015);
    expect(pegs.max.z - neck.max.z).toBeGreaterThan(0.015);
  });
});

describe('kobyz', () => {
  const size = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  it('matches the museum piece: 72 by 18.5 by 8 cm', () => {
    const g = make('kazakh-kobyz', { bow: false }), all = new Box3().setFromObject(g), body = size(g, 'body');
    expect(all.max.y - all.min.y).toBeCloseTo(0.72, 2);
    expect(body.max.x - body.min.x).toBeCloseTo(0.185, 3);
    expect(size(g, 'front_rim').max.z - body.min.z).toBeCloseTo(0.08, 2);
  });
  it('leaves the upper bowl open and covers the lower half with skin', () => {
    const g = make('kazakh-kobyz', { bow: false }), foot = size(g, 'body').min.y, front = size(g, 'front_rim').max.z;
    for (const x of [-0.05, -0.03, 0.03, 0.05]) {
      const hit = hits(g, [x, foot + 0.29, 1], [0, 0, -1])[0]!;
      expect(hit.object.name).toBe('body_hollow');
      expect(front - hit.point.z).toBeGreaterThan(0.045);
    }
    for (const y of [0.09, 0.15, 0.19]) expect(hits(g, [0.02, foot + y, 1], [0, 0, -1])[0]!.object.name).toBe('skin');
  });
  it('holds every piece and carries both strings from tail to peg', () => {
    for (const bow of [true, false]) for (const inlay of [true, false]) expect(floatingParts(make('kazakh-kobyz', { bow, inlay }), 0.0016)).toEqual([]);
    const g = make('kazakh-kobyz');
    for (const s of ['string_1', 'string_2']) {
      for (const name of ['tailpiece', 'bridge', 'nut', 'tuning_pegs', 'bow_hair']) expect(touches(part(g, s), part(g, name), 0.001), s + ' ' + name).toBe(true);
      // The strings pass through their holes without cutting the head.
      expect(touches(part(g, s), part(g, 'head')), s).toBe(false);
    }
  });
});

describe('tanbur', () => {
  const size = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  const names = (g: Group) => g.children.map(c => c.name);
  it('has the recorded length and frets of each regional form', () => {
    for (const [form, length, frets] of [['northern', 1.47, 18], ['southern', 1.3, 16]] as const) {
      const g = make('uyghur-tanbur', { form }), all = new Box3().setFromObject(g);
      expect(all.max.y - all.min.y).toBeCloseTo(length, 2);
      copiesOf(part(g, 'frets'), frets);
      expect(names(g).includes('board_frets')).toBe(form === 'northern');
    }
    const g = make('uyghur-tanbur');
    copiesOf(part(g, 'board_frets'), 9);
    expect(size(g, 'board_frets').max.y).toBeLessThan(size(g, 'soundboard').max.y);
  });
  it('keeps the neck nearly even and sets three stout pegs down the middle of the head', () => {
    const g = make('uyghur-tanbur'), n = size(g, 'neck'), q = part(g, 'neck').geometry.getAttribute('position');
    let top = 0;
    for (let i = 0; i < q.count; i++) if (q.getY(i) > n.max.y - 0.001) top = Math.max(top, q.getX(i));
    expect(top / n.max.x).toBeGreaterThan(0.75);
    expect((n.max.x - n.min.x) / (size(g, 'soundboard').max.x * 2)).toBeCloseTo(0.27, 1);
    const pegs = size(g, 'tuning_pegs');
    expect(pegs.min.x).toBeLessThan(-0.03);
    expect(pegs.max.x).toBeLessThan(0.02);
  });
  it('slants the shoulder plate down to the right, under every glued fret', () => {
    const g = make('uyghur-tanbur'), n = size(g, 'shoulder'), frets = size(g, 'board_frets');
    const at = (x: number, y: number) => hits(only(make('uyghur-tanbur'), 'shoulder'), [x, y, 1], [0, 0, -1]).length > 0;
    const low = n.min.y + 0.012;
    expect(at(n.max.x - 0.004, low)).toBe(true);
    expect(at(-n.max.x + 0.004, low)).toBe(false);
    expect(at(frets.min.x + 0.003, frets.min.y)).toBe(true);
    expect(at(frets.max.x - 0.001, frets.min.y)).toBe(true);
  });
  it('opens two sound holes in the southern board only', () => {
    const g = make('uyghur-tanbur', { form: 'southern', inlay: false }), foot = size(g, 'soundboard').min.y;
    for (const x of [-0.0212, 0.0212]) {
      const hit = hits(g, [x, foot + 0.245, 1], [0, 0, -1])[0]!;
      expect(hit.object.name).toBe('resonator_hollow');
      expect(size(g, 'soundboard').max.z - hit.point.z).toBeGreaterThan(0.03);
    }
  });
  it('holds every piece and carries five strings from tail to peg above the frets', () => {
    for (const form of ['northern', 'southern']) for (const inlay of [true, false]) {
      const g = make('uyghur-tanbur', { form, inlay });
      expect(floatingParts(g, 0.0016)).toEqual([]);
      for (let i = 1; i <= 5; i++) {
        const s = part(g, `string_${i}`);
        for (const name of ['tailpiece', 'bridge', 'nut', 'tuning_pegs']) {
          expect(touches(s, part(g, name), 0.001), `${form} ${i} ${name}`).toBe(true);
          expect(touches(s, part(g, name), 0.0002), `${form} ${i} ${name} exact`).toBe(true);
        }
        expect(touches(s, part(g, 'frets')), `${form} ${i} frets`).toBe(false);
      }
    }
  });
});

describe('dombra', () => {
  const size = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  it('matches the recorded length and width', () => {
    const g = make('dombra'), all = new Box3().setFromObject(g), board = size(g, 'soundboard');
    expect(all.max.y - all.min.y).toBeCloseTo(1.03, 2);
    expect(board.max.x - board.min.x).toBeCloseTo(0.245, 2);
  });
  it('gives the Abai body a flat back and a straight foot, the Jambyl a deep round one', () => {
    const flat = make('dombra', { body: 'abai' }), pear = make('dombra');
    const depth = (g: Group) => size(g, 'soundboard').max.z - size(g, 'soundbox').min.z;
    expect(depth(flat)).toBeLessThan(0.06);
    expect(depth(pear)).toBeGreaterThan(0.095);
    const reaches = (g: Group) => hits(g, [0.07, size(g, 'soundboard').min.y + 0.004, 1], [0, 0, -1]).length > 0;
    expect(reaches(flat)).toBe(true);
    expect(reaches(pear)).toBe(false);
  });
  it('widens the narrow old body slowly from the neck, with three holes and a short foot', () => {
    const g = make('dombra', { body: 'leaf', inlay: false }), board = size(g, 'soundboard'), z = board.max.z + 1;
    expect(board.max.x - board.min.x).toBeCloseTo(0.172, 2);
    const half = (y: number) => { let x = 0.1; while (x > 0 && !hits(only(make('dombra', { body: 'leaf' }), 'soundboard'), [x, board.min.y + y, z], [0, 0, -1]).length) x -= 0.002; return x; };
    const [foot, wide, shoulder, throat] = [0.004, 0.18, 0.34, 0.42].map(half) as [number, number, number, number];
    expect(wide).toBeGreaterThan(shoulder); expect(shoulder).toBeGreaterThan(throat); expect(foot).toBeLessThan(wide * 0.65);
    for (const [x, y] of [[0, 0.321], [-0.009, 0.305], [0.009, 0.305]]) expect(board.max.z - hits(g, [x! + 0.001, board.min.y + y!, z], [0, 0, -1])[0]!.point.z).toBeGreaterThan(0.03);
  });
  it('opens the sound hole, ties the chosen frets and turns the pegs from behind', () => {
    for (const body of ['jambyl', 'abai', 'leaf']) for (const [frets, n] of [['nine', 9], ['thirteen', 13]] as const) for (const inlay of [true, false]) {
      const g = make('dombra', { body, frets, inlay }), board = size(g, 'soundboard');
      expect(floatingParts(g, 0.0016)).toEqual([]);
      copiesOf(part(g, 'frets'), n);
      const hit = hits(g, [0.001, board.min.y + ({ jambyl: 0.278, abai: 0.26, leaf: 0.321 }[body]!), 1], [0, 0, -1])[0]!;
      expect(board.max.z - hit.point.z, `${body} hole`).toBeGreaterThan(0.03);
      expect(size(g, 'head').min.z - size(g, 'tuning_pegs').min.z).toBeGreaterThan(0.02);
      for (const s of ['string_low', 'string_high']) for (const name of ['tailpiece', 'bridge', 'nut', 'tuning_pegs']) {
        expect(touches(part(g, s), part(g, name), 0.001), `${body} ${s} ${name}`).toBe(true);
        expect(touches(part(g, s), part(g, name), 0.0002), `${body} ${s} ${name} exact`).toBe(true);
      }
    }
  });
});

describe('Yi four-string lute', () => {
  const size = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  it('matches the museum piece with a dragon head and is shorter without', () => {
    const height = (head: string) => { const q = new Box3().setFromObject(make('yi-four-string', { head })); return q.max.y - q.min.y; };
    expect(height('dragon')).toBeCloseTo(0.81, 2);
    expect(height('plain')).toBeCloseTo(0.69, 2);
    const board = size(make('yi-four-string'), 'soundboard');
    expect(board.max.x - board.min.x).toBeCloseTo(0.36, 2);
  });
  it('cuts all sixteen petals through the board', () => {
    for (const body of ['round', 'octagonal']) {
      const g = make('yi-four-string', { body }), foot = size(g, 'body').min.y;
      for (const u of [-1, 1]) for (const v of [-1, 1]) for (const a of [-1, 1]) for (const c of [-1, 1]) {
        const hit = hits(g, [u * 0.086 + a * 0.0155, foot + 0.18 + v * 0.086 + c * 0.0155, 1], [0, 0, -1])[0]!;
        expect(hit.object.name).toBe('box_inside');
      }
    }
  });
  it('opens the carved board between gilded ribs round a mirror', () => {
    const g = make('yi-four-string', { board: 'carved' }), at = (deg: number, d: number) => {
      const a = deg * Math.PI / 180;
      return hits(make('yi-four-string', { board: 'carved' }), [Math.cos(a) * d, 0.18 + Math.sin(a) * d, 1], [0, 0, -1])[0]!.object.name;
    };
    for (let i = 0; i < 8; i++) expect(at(22.5 + i * 45, 0.08)).toBe('box_inside');
    for (const deg of [0, 45, 135, 180, 225, 315]) expect(at(deg, 0.08)).toBe('gilding');
    expect(at(10, 0.01)).toBe('mirrors');
    expect(at(11.25, 0.143)).toBe('mirrors');
    expect(part(g, 'pompons')).toBeDefined();
    expect(make('yi-four-string', { board: 'carved', head: 'plain' }).getObjectByName('pompons')).toBeUndefined();
    // The wool hangs clear of the strings and pegs, and only on the painted lute.
    for (const name of ['wool_balls_pink', 'wool_balls_yellow', 'wool_ball_green', 'yarn_tails_pink', 'yarn_tail_yellow']) {
      for (const played of ['string_1', 'string_4', 'tuning_pegs']) expect(touches(part(g, name), part(g, played)), name + played).toBe(false);
      expect(make('yi-four-string').getObjectByName(name)).toBeUndefined();
    }
  });
  it('turns the dragon forward and holds every piece', () => {
    const d = size(make('yi-four-string'), 'dragon_head'), box = size(make('yi-four-string'), 'pegbox');
    expect(d.max.z - box.max.z).toBeGreaterThan(0.05);
    for (const body of ['round', 'octagonal']) for (const head of ['dragon', 'plain']) for (const board of ['flowers', 'carved']) expect(floatingParts(make('yi-four-string', { body, head, board }), 0.0016)).toEqual([]);
  });
  it('ties each string to the bridge and winds it on its own peg clear of the frets', () => {
    const g = make('yi-four-string');
    for (let i = 1; i <= 4; i++) {
      const s = part(g, `string_${i}`);
      for (const name of ['bridge', 'nut', 'tuning_pegs']) expect(touches(s, part(g, name), 0.001), `${i} ${name}`).toBe(true);
      for (const name of ['frets', 'pegbox']) expect(touches(s, part(g, name)), `${i} ${name}`).toBe(false);
    }
  });
});

describe('qalun', () => {
  const size = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  it('has the published box: 72 cm in front, 42 behind, 50 deep and 13 high, straight only at the right', () => {
    const g = make('uyghur-qalun'), q = size(g, 'resonator'), front = q.max.z, back = q.min.z;
    expect(q.max.x - q.min.x).toBeCloseTo(0.72, 2);
    expect(front - back).toBeCloseTo(0.5, 1);
    expect(size(g, 'soundboard').max.y - q.min.y).toBeCloseTo(0.13, 3);
    const covered = (x: number, z: number) => hits(g, [x, -1, z], [0, 1, 0])[0]?.object.name === 'resonator';
    for (const z of [front - 0.01, back + 0.01]) expect(covered(q.max.x - 0.005, z)).toBe(true);
    expect(covered(q.min.x + 0.01, front - 0.01)).toBe(true);
    expect(covered(q.max.x - 0.415, back + 0.005)).toBe(true);
    expect(covered(q.max.x - 0.45, back + 0.005)).toBe(false);
  });
  it('gives every string its own peg and carries it across both bridges', () => {
    for (const [courses, n] of [['sixteen', 16], ['eighteen', 18]] as const) for (const carving of [true, false]) {
      const g = make('uyghur-qalun', { courses, carving });
      expect(floatingParts(g, 0.0016)).toEqual([]);
      copiesOf(part(g, 'strings'), n * 2);
      copiesOf(part(g, 'tuning_pegs'), n * 2);
      copiesOf(part(g, 'movable_bridges'), n);
      for (const name of ['tuning_pegs', 'curved_rail', 'movable_bridges', 'arched_bridge', 'bridge', 'right_rail']) expect(touches(part(g, 'strings'), part(g, name), 0.001), name).toBe(true);
    }
  });
  it('winds the strings on upright iron pins and rests them on one bent strip', () => {
    for (const [courses, n] of [['sixteen', 16], ['eighteen', 18]] as const) for (const carving of [true, false]) {
      const g = make('uyghur-qalun', { form: 'pins', courses, carving });
      expect(floatingParts(g, 0.0016)).toEqual([]);
      copiesOf(part(g, 'strings'), n * 2);
      copiesOf(part(g, 'tuning_pegs'), n * 2);
      copiesOf(part(g, 'bridge_feet'), 7);
      for (const name of ['tuning_pegs', 'bridge', 'right_rail']) expect(touches(part(g, 'strings'), part(g, name), 0.001), name).toBe(true);
      expect(touches(part(g, 'strings'), part(g, 'curved_rail'))).toBe(false);
      expect(g.children.some(c => c.name === 'movable_bridges')).toBe(false);
    }
  });
  it('keeps the curve smooth to its back corner', () => {
    // The last pegs once swung round because the curve was measured from its first segment.
    const p = part(make('uyghur-qalun'), 'tuning_pegs').geometry.getAttribute('position'), per = p.count / 32;
    const last = new Box3();
    for (let i = p.count - per; i < p.count; i++) last.expandByPoint(new Vector3().fromBufferAttribute(p, i));
    expect(last.max.x - last.min.x).toBeGreaterThan(2 * (last.max.z - last.min.z)); // it points left, out of the curve
  });
  it('shortens the strings from front to back and opens the flower in the board', () => {
    const g = make('uyghur-qalun'), pegs = size(g, 'tuning_pegs'), top = size(g, 'soundboard').max.y;
    expect(pegs.max.x - pegs.min.x).toBeGreaterThan(0.28);
    expect(pegs.max.x).toBeLessThan(size(g, 'movable_bridges').max.x);
    const board = size(g, 'soundboard'), hit = hits(g, [board.max.x - 0.2325, 1, board.max.z - 0.21], [0, -1, 0]).find(h => h.object.name !== 'strings')!;
    expect(top - hit.point.y).toBeGreaterThan(0.1);
  });
});

describe('komuz', () => {
  const size = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  it('matches the museum piece: 86 by 22 by 3 cm, without frets', () => {
    const g = make('kyrgyz-komuz'), all = new Box3().setFromObject(g), body = size(g, 'body');
    expect(all.max.y - all.min.y).toBeCloseTo(0.86, 2);
    expect(body.max.x - body.min.x).toBeCloseTo(0.22, 2);
    expect(size(g, 'soundboard').max.z - body.min.z).toBeCloseTo(0.03, 3);
    expect(g.children.some(c => c.name.includes('fret'))).toBe(false);
  });
  it('puts all three pegs on the left and opens the hollow body', () => {
    const g = make('kyrgyz-komuz'), pegs = size(g, 'tuning_pegs'), foot = size(g, 'body').min.y, front = size(g, 'soundboard').max.z;
    expect(-pegs.min.x).toBeGreaterThan(pegs.max.x + 0.015);
    const hit = hits(g, [0.0025, foot + 0.284, 1], [0, 0, -1])[0]!;
    expect(hit.object.name).toBe('body');
    expect(front - hit.point.z).toBeGreaterThan(0.02);
  });
  it('holds every piece and carries three strings from foot to peg', () => {
    for (const length of [0.8, 0.86, 1]) for (const neck of ['red', 'natural']) {
      const g = make('kyrgyz-komuz', { length, neck });
      expect(floatingParts(g, 0.0016)).toEqual([]);
      for (let i = 1; i <= 3; i++) for (const name of ['tailpiece', 'bridge', 'nut', 'tuning_pegs']) expect(touches(part(g, `string_${i}`), part(g, name), 0.001), `${neck} ${i} ${name}`).toBe(true);
    }
  });
});

describe('fish-skin coat', () => {
  const FORMS = [['robe', 1.105, 1.17], ['jacket', 0.69, 1.04]] as const;
  const span = (g: Group) => ['skin_strips_light', 'skin_strips_dark', 'dark_bands'].reduce((b, n) => b.expandByObject(part(g, n)), new Box3());
  it('matches the length and chest of the two museum garments', () => {
    for (const [form, length, round] of FORMS) {
      const g = make('hezhen-fish-skin-coat', { form }), b = span(g);
      expect(b.max.y - b.min.y, form).toBeCloseTo(length, 2);
      const y = b.max.y - 0.236, xs = [-1, 1].map(k => hits(g, [k * 0.5, y - 0.004, 0.0001], [-k, 0, 0]).find(h => h.object.name !== 'display_stand')!.point.x);
      expect(2 * (xs[1]! - xs[0]!), form).toBeCloseTo(round, 1);
    }
  });
  it('has no belt, and a standing collar on the jacket only', () => {
    const names = (form: string) => make('hezhen-fish-skin-coat', { form }).children.map(c => c.name);
    expect(names('robe').some(n => /belt|collar/.test(n))).toBe(false);
    expect(names('jacket')).toContain('standing_collar');
  });
  it('closes on the wearer\u2019s right and is hollow from hem to neck', () => {
    for (const [form] of FORMS) {
      const g = make('hezhen-fish-skin-coat', { form }), band = new Box3().setFromObject(part(g, 'right_closing_band'));
      expect(-band.min.x).toBeGreaterThan(band.max.x + 0.05);
      expect(hits(g, [0.03, 0.09, 0], [0, 1, 0]).filter(h => h.object.name !== 'display_stand')).toEqual([]);
    }
  });
  it('covers the back of the robe with mirrored clouds that lie on the skin', () => {
    const g = make('hezhen-fish-skin-coat'), clouds = part(g, 'back_clouds'), pos = clouds.geometry.getAttribute('position');
    const centers = Array.from({ length: pos.count / 3 }, (_, i) => [0, 1, 2].reduce((v, j) => v.add(new Vector3().fromBufferAttribute(pos, i * 3 + j)), new Vector3()).divideScalar(3).applyMatrix4(clouds.matrixWorld));
    // Pale curls may cover a triangle's centre; the garment itself never may.
    const sunk = centers.filter(c => /skin_strips|dark_bands/.test(hits(g, [c.x, c.y, -2], [0, 0, 1])[0]!.object.name));
    expect(sunk.length).toBeLessThan(centers.length * 0.02);
    for (const c of centers) expect(centers.some(o => Math.abs(o.x + c.x) < 1e-3 && Math.abs(o.y - c.y) < 1e-3)).toBe(true);
    expect(make('hezhen-fish-skin-coat', { applique: 'plain' }).getObjectByName('back_clouds')).toBeUndefined();
    expect(make('hezhen-fish-skin-coat', { form: 'jacket' }).getObjectByName('back_yoke')).toBeUndefined();
  });
  it('opens down the middle in the third form, with a waist pieced in points', () => {
    const g = make('hezhen-fish-skin-coat', { form: 'open' }), b = span(g);
    expect(b.max.y - b.min.y).toBeCloseTo(0.762, 2);
    expect(part(g, 'standing_collar')).toBeDefined();
    expect(g.getObjectByName('right_closing_band')).toBeUndefined();
    const cords = new Box3().setFromObject(part(g, 'knotted_cords'));
    expect(Math.abs(cords.min.x + cords.max.x)).toBeLessThan(0.02);
    // Points of the waist seam show on the outside, front and back.
    for (const s of [1, -1]) {
      const y = b.min.y + 0.36, seen = new Set(Array.from({ length: 30 }, (_, i) => hits(g, [-0.27 + i * 0.0186, y, s], [0, 0, -s])[0]!.object.name));
      expect(seen.has('waist_points_light') && seen.has('waist_points_dark')).toBe(true);
    }
    // The bar stays inside the sleeves.
    for (let x = -0.85; x <= 0.85; x += 0.05) for (const s of [1, -1]) for (const d of [0.012, 0.022, 0.032])
      expect(hits(g, [x, b.max.y - d, s], [0, 0, -s])[0]!.object.name).not.toBe('display_stand');
  });
  it('faces the front, hem and cuffs of the fourth form with dark skin', () => {
    const g = make('hezhen-fish-skin-coat', { form: 'faced' }), b = span(g);
    expect(b.max.y - b.min.y).toBeCloseTo(0.7, 2);
    expect(g.getObjectByName('waist_points_light')).toBeUndefined();
    for (const k of [-1, 1]) {
      expect(hits(g, [k * 0.02, b.min.y + 0.31, 1], [0, 0, -1])[0]!.object.name).toBe('front_facings');
      expect(hits(g, [k * 0.2, b.min.y + 0.02, 1], [0, 0, -1])[0]!.object.name).toBe('dark_bands');
      expect(hits(g, [k * 0.095, b.max.y - 0.03, 1], [0, 0, -1])[0]!.object.name).toBe('neck_facing');
    }
    // The garment never shows through the piece around the neck.
    const piece = part(g, 'neck_facing').geometry.getAttribute('position'), root = part(g, 'neck_facing').matrixWorld;
    for (let i = 0; i < piece.count; i += 3) {
      const c = [0, 1, 2].reduce((v, j) => v.add(new Vector3().fromBufferAttribute(piece, i + j)), new Vector3()).divideScalar(3).applyMatrix4(root);
      expect(hits(g, [c.x, c.y, 1], [0, 0, -1])[0]!.object.name).not.toMatch(/skin_strips|front_facings/);
    }
  });
  it('hangs from the bar, with every ornament on the skin', () => {
    for (const [form] of [...FORMS, ['open'], ['faced']] as const) for (const applique of ['scroll', 'plain']) {
      const g = make('hezhen-fish-skin-coat', { form, applique });
      expect(touches(part(g, 'display_stand'), part(g, 'lining'), 0.0016)).toBe(true);
      expect(floatingParts(g, 0.008), `${form} ${applique}`).toEqual([]);
    }
  });
});

describe('Medog stone pot', () => {
  const size = (g: Group, name: string) => new Box3().setFromObject(part(g, name));
  it('is a straight tub, hollow under a lid that rests on the rim', () => {
    for (const base of ['flat', 'round']) for (const surface of ['smooth', 'chiselled']) for (const diameter of [0.1, 0.3]) {
      const g = make('medog-stone-pot', { base, surface, diameter, lid: 'none' }), rim = size(g, 'rim'), body = size(g, 'body');
      expect(rim.max.x / body.max.x).toBeGreaterThan(0.94);
      expect((body.max.y - body.min.y) / diameter).toBeCloseTo(0.72, 2);
      const hit = hits(g, [0.002, 1, 0.001], [0, -1, 0])[0]!;
      expect(hit.object.name).toBe('inside');
      expect(hit.point.y - body.min.y).toBeGreaterThan(0.008);
    }
    for (const lid of ['arch', 'knob']) {
      const g = make('medog-stone-pot', { lid });
      expect(size(g, 'lid').min.y).toBeCloseTo(size(g, 'rim').max.y, 5);
      expect(touches(part(g, 'lid'), part(g, 'lid_handle'))).toBe(true);
    }
  });
  it('keeps the wall whole behind the lugs and nothing floating', () => {
    for (const base of ['flat', 'round']) for (const hearth of [true, false]) for (const diameter of [0.1, 0.32]) for (const lid of ['arch', 'knob', 'none']) {
      const g = make('medog-stone-pot', { base, hearth, diameter, lid });
      expect(floatingParts(g, 0.0016), `${base} ${hearth} ${diameter} ${lid}`).toEqual([]);
      const y = size(g, 'lugs').getCenter(new Vector3()).y;
      expect(hits(g, [0.001, y, 0.001], [1, 0, 0])[0]!.object.name).toBe('inside');
    }
  });
});

describe('Yi wine set', () => {
  it.each([.2, .28, .36])('stands eight separate cups and a jug on the tray at %s m', diameter => {
    const g = make('yi-lacquer-dish', { foot: 'set', diameter }), k = diameter / 300;
    expect(floatingParts(g, .0016)).toEqual([]);
    const floor = new Box3().setFromObject(part(g, 'tray_center')).max.y;
    expect(new Box3().setFromObject(part(g, 'cup_feet')).min.y).toBeCloseTo(floor, 4);
    expect(new Box3().setFromObject(part(g, 'jug_body')).min.y).toBeCloseTo(floor, 4);
    // The rims come cup by cup: none may touch another cup or the jug's belly.
    const p = part(g, 'cup_rims').geometry.getAttribute('position'), n = p.count / 8;
    const cups = Array.from({ length: 8 }, (_, c) => new Box3().setFromPoints(Array.from({ length: n }, (_, i) => new Vector3().fromBufferAttribute(p, c * n + i))));
    const at = cups.map(c => c.getCenter(new Vector3()).setY(0)), r = 30 * k;
    const jug = new Box3().setFromObject(part(g, 'jug_body')), belly = jug.getCenter(new Vector3()).setY(0);
    at.forEach((a, i) => {
      for (const b of at.slice(i + 1)) expect(a.distanceTo(b)).toBeGreaterThan(2 * r);
      expect(a.distanceTo(belly)).toBeGreaterThan(r + (jug.max.x - jug.min.x) / 2);
    });
  });
});

describe('Bai tie-dye cloth', () => {
  it('shows the same dyed pattern on both faces, never buried in a fold', () => {
    for (const pattern of ['medallion', 'rings', 'panel', 'butterflies', 'spiders']) for (const [folds, size] of [[0, 1.15], [2, 1.15], [3, 1.15], [3, .75]] as const) {
      const g = make('bai-tie-dye-cloth', { pattern, folds, size });
      const seen = (x: number, y: number, s: number) => hits(g, [x, y, s], [0, 0, -s])[0]?.object.name;
      const p = part(g, 'resist_white').geometry.getAttribute('position');
      let front = 0, back = 0, n = 0;
      // Faces come in two equal halves: the front pattern, then the back.
      for (let i = 0; i < p.count / 2; i += 3 * 7, n++) {
        const at = (o: number, f: 'getX' | 'getY') => (p[f](o) + p[f](o + 1) + p[f](o + 2)) / 3;
        const white = (o: number, s: number) => ['resist_white', 'pegs'].includes(seen(at(o, 'getX'), at(o, 'getY'), s) ?? '');
        front += +white(i, 1); back += +white(i + p.count / 2, -1);
      }
      expect(front / n, `${pattern} ${folds} ${size}`).toBeGreaterThan(0.97);
      expect(back / n, `${pattern} ${folds} ${size}`).toBeGreaterThan(0.97);
    }
  });
  it('hangs the long panel upright, with the whole pattern inside its edges', () => {
    for (const size of [0.75, 1.6]) {
      const g = make('bai-tie-dye-cloth', { pattern: 'panel', size }), b = new Box3().setFromObject(part(g, 'cloth')), dye = new Box3().setFromObject(part(g, 'resist_white'));
      expect(b.max.y - b.min.y).toBeCloseTo(size, 3);
      expect((b.max.x - b.min.x) / size).toBeCloseTo(0.69, 2);
      expect(dye.min.x).toBeGreaterThan(b.min.x); expect(dye.max.x).toBeLessThan(b.max.x);
      expect(dye.min.x + dye.max.x).toBeCloseTo(0, 3);
      expect(floatingParts(g, 0.003)).toEqual([]);
    }
  });
  it('is a square held by its pegs', () => {
    for (const size of [0.75, 1.15, 1.6]) {
      const g = make('bai-tie-dye-cloth', { size }), b = new Box3().setFromObject(part(g, 'cloth'));
      expect(b.max.x - b.min.x).toBeCloseTo(size, 3);
      expect(b.max.y - b.min.y).toBeCloseTo(size, 3);
      expect(floatingParts(g, 0.003)).toEqual([]);
    }
  });
});

describe('Mulao tie-dye cloth', () => {
  it.each([[0, .75], [1, .5], [2, .75], [2, 1.1]])('shows its flowers and seams on both faces with %d folds at %d m', (folds, size) => {
    const g = make('mulao-tie-dye-cloth', { folds, size });
    expect(floatingParts(g, .004)).toEqual([]);
    const p = part(g, 'resist').geometry.getAttribute('position');
    let front = 0, back = 0, n = 0;
    for (let i = 0; i < p.count / 2; i += 3 * 5, n++) {
      const seen = (o: number, s: number) => {
        const at = (f: 'getX' | 'getY') => (p[f](o) + p[f](o + 1) + p[f](o + 2)) / 3;
        return +['resist', 'join', 'pegs'].includes(hits(g, [at('getX'), at('getY'), s], [0, 0, -s])[0]?.object.name ?? '');
      };
      front += seen(i, 1); back += seen(i + p.count / 2, -1);
    }
    expect(front / n).toBeGreaterThan(.97);
    expect(back / n).toBeGreaterThan(.97);
  });
});

describe('Dong pipa head', () => {
  const inputs = (['large', 'medium', 'small'] as const).flatMap(size => (['three', 'four', 'five'] as const).map(strings => ({ size, strings })));
  it.each(inputs)('winds every string on its own peg inside an open slot %o', input => {
    const model = make('dong-pipa', { ...input, ribbon: false });
    const head = part(model, 'head'), pegs = part(model, 'pegs');
    const n = input.strings === 'three' ? 3 : input.strings === 'four' ? 4 : 5;
    const pegCopies = copiesOf(pegs, n);
    for (let i = 0; i < n; i++) {
      const string = part(model, `string_${i + 1}_peg`);
      expect(touches(string, pegCopies[i]!), 'string ' + (i + 1)).toBe(true);
      expect(touches(string, head), 'string ' + (i + 1) + ' cuts the head').toBe(false);
      expect(touches(pegCopies[i]!, head)).toBe(true);
    }
    const a = new Box3().setFromObject(pegCopies[0]!), b = new Box3().setFromObject(pegCopies[1]!);
    const between = (a.max.y + b.min.y) / 2;
    expect(hits(only(model, 'head'), [.0003, between, 1], [0, 0, -1]).length, 'slot is open').toBe(0);
  });
  it('bends back, and ties the silk onto the head', () => {
    const model = make('dong-pipa');
    const head = new Box3().setFromObject(part(model, 'head')), neck = new Box3().setFromObject(part(model, 'neck'));
    expect(head.min.z).toBeLessThan(neck.max.z - .06);
    expect(head.max.x - head.min.x).toBeGreaterThan(.07);
    expect(touches(part(model, 'silk_knot'), part(model, 'head'))).toBe(true);
  });
});

describe('Manchu octagonal drum cymbals', () => {
  const inputs = [.165, .17, .19].flatMap(diameter => (['two', 'three'] as const).map(jingles => ({ diameter, jingles })));
  it.each(inputs)('threads them through open flower-shaped holes, clear of the wood %o', input => {
    const model = make('manchu-octagonal-drum', input);
    const wires = copiesOf(part(model, 'jingle_wires'), 7);
    const discs = copiesOf(part(model, 'jingles'), input.jingles === 'two' ? 14 : 21);
    const frame = part(model, 'frame'), stand = part(model, 'stand');
    for (const wire of wires) expect(touches(wire, frame)).toBe(true);
    const drum = new Box3().setFromObject(part(model, 'back_edge')), centre = drum.getCenter(new Vector3());
    for (const disc of discs) {
      expect(wires.some(w => touches(disc, w))).toBe(true);
      expect(touches(disc, frame)).toBe(false);
      expect(touches(disc, stand)).toBe(false);
      const b = new Box3().setFromObject(disc);
      // Parallel to the skin: thin along the drum's axis, wide across it.
      expect(b.max.z - b.min.z).toBeLessThan(.004);
      expect(Math.max(b.max.x - b.min.x, b.max.y - b.min.y)).toBeGreaterThan(.025);
      const c = b.getCenter(new Vector3());
      expect(Math.hypot(c.x - centre.x, c.y - centre.y)).toBeLessThan(input.diameter / 2);
    }
    expect(touches(stand, part(model, 'back_edge'))).toBe(true);
  });
  it('covers the rim with skin above a line of bone and leaves the back open', () => {
    const model = make('manchu-octagonal-drum');
    const box = (name: string) => new Box3().setFromObject(part(model, name));
    const skin = box('skin'), bone = box('bone_line'), frame = box('frame');
    expect(skin.max.z - skin.min.z).toBeGreaterThan(.012);
    expect(skin.max.z).toBeGreaterThan(frame.max.z);
    expect(skin.max.x).toBeGreaterThan(frame.max.x);
    expect(Math.abs(bone.max.z - skin.min.z)).toBeLessThan(.001);
    const c = skin.getCenter(new Vector3());
    expect(hits(model, [c.x + .01, c.y + .01, -1], [0, 0, 1])[0]!.object.name).toBe('skin');
  });
});

describe('Hezhen fish spear head', () => {
  const inputs = ([.22, .3, .7] as const).flatMap(headLength => (['fewer', 'more'] as const).map(barbs => ({ headLength, barbs })));
  it.each(inputs)('stands tallest in the middle and carries the recorded barbs %o', input => {
    const model = make('hezhen-fish-spear', input);
    const [left, middle, right] = copiesOf(part(model, 'tines'), 3).map(m => new Box3().setFromObject(m));
    expect(middle!.max.y - left!.max.y).toBeGreaterThan(input.headLength * .2);
    expect(left!.max.y).toBeCloseTo(right!.max.y, 6);
    const tines = copiesOf(part(model, 'tines'), 3);
    const barbs = copiesOf(part(model, 'barbs'), input.barbs === 'fewer' ? 4 : 10);
    const held = tines.map(t => barbs.filter(q => touches(q, t)).length);
    expect(held).toEqual(input.barbs === 'fewer' ? [1, 2, 1] : [3, 4, 3]);
  });
});

describe('Blang lute shape', () => {
  it.each(['round', 'peach', 'melon'] as const)('rounds the back of the neck and seats it in the %s body', body => {
    const model = make('blang-ding', { body });
    checkShell(only(make('blang-ding', { body }), 'neck'));
    const neck = part(model, 'neck'), p = neck.geometry.getAttribute('position');
    const b = new Box3().setFromObject(neck);
    const cx = b.getCenter(new Vector3()).x;
    let backWidth = 0;
    for (let i = 0; i < p.count; i++) if (p.getZ(i) < b.min.z + .003) backWidth = Math.max(backWidth, Math.abs(p.getX(i) - cx));
    expect(backWidth).toBeLessThan((b.max.x - cx) * .6);
    expect(touches(neck, part(model, 'soundboard'))).toBe(true);
    expect(touches(neck, part(model, 'head'))).toBe(true);
  });
  it('draws in the waisted body between two lobes', () => {
    const sides = part(make('blang-ding', { body: 'melon' }), 'body_sides');
    const p = sides.geometry.getAttribute('position'), cx = new Box3().setFromObject(sides).getCenter(new Vector3()).x;
    const width = (lo: number, hi: number) => {
      let w = 0;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > lo && p.getY(i) < hi) w = Math.max(w, p.getX(i) - cx);
      return w;
    };
    expect(width(.125, .14)).toBeLessThan(width(.06, .08) * .8);
    expect(width(.125, .14)).toBeLessThan(width(.19, .21) * .9);
  });
});

describe('Pumi ram-head lute', () => {
  it.each(['hexagon', 'round'] as const)('matches the museum box and nails the skin to it (%s)', body => {
    const model = make('pumi-goat-lute', { body, strap: false });
    const all = new Box3().setFromObject(model), sides = new Box3().setFromObject(part(model, 'body_sides'));
    expect(all.max.y - all.min.y).toBeGreaterThan(.9);
    expect(all.max.y - all.min.y).toBeLessThan(.92);
    const front = new Box3().setFromObject(part(model, 'soundboard')).max.z, back = new Box3().setFromObject(part(model, 'body_back')).min.z;
    expect(front - back).toBeGreaterThan(.088);
    expect(front - back).toBeLessThan(.094);
    if (body === 'hexagon') expect(sides.max.x - sides.min.x).toBeCloseTo(.224, 3);
    for (const stud of copiesOf(part(model, 'skin_studs'), 36)) expect(touches(stud, part(model, 'soundboard'))).toBe(true);
    // The back is open into the hollow box.
    const c = sides.getCenter(new Vector3());
    expect(hits(only(model, 'body_back', 'body_sides', 'soundboard'), [c.x, c.y, -1], [0, 0, 1])[0]!.object.name).toBe('soundboard');
  });
  it('roots both horns, ears and eyes in the head', () => {
    const model = make('pumi-goat-lute');
    const head = part(model, 'ram_head');
    for (const name of ['ram_horns', 'ram_ears', 'ram_eyes']) for (const one of copiesOf(part(model, name), 2)) expect(touches(one, head), name).toBe(true);
    expect(touches(head, part(model, 'ram_neck'))).toBe(true);
    expect(touches(part(model, 'ram_neck'), part(model, 'head'))).toBe(true);
    expect(touches(part(model, 'ram_ears'), part(model, 'ram_horns'))).toBe(false);
  });
});

describe('Nu fretless lute', () => {
  it.each(['pear', 'oval', 'trapezoid'] as const)('stands on a flat base with a 27 by 13.5 cm face (%s)', body => {
    const face = part(make('nu-dabiya', { body }), 'soundboard'), size = new Box3().setFromObject(face).getSize(new Vector3());
    expect(size.y).toBeCloseTo(.27, 3);
    expect(size.x).toBeCloseTo(.135, 3);
    const p = face.geometry.getAttribute('position'), c = new Box3().setFromObject(face).getCenter(new Vector3()).x;
    const base = Array.from({ length: p.count }, (_, i) => i).filter(i => p.getY(i) < .001).map(i => Math.abs(p.getX(i) - c));
    expect(Math.max(...base)).toBeGreaterThan(.049);
  });
  it('gives the oval lute a square head wider than its neck', () => {
    const width = (body: string, name: string) => new Box3().setFromObject(part(make('nu-dabiya', { body }), name)).getSize(new Vector3()).x;
    expect(width('oval', 'head')).toBeGreaterThan(width('oval', 'neck') + .006);
    expect(width('pear', 'head')).toBeLessThan(width('pear', 'neck'));
  });
  it.each(['pear', 'oval'] as const)('shows a dark hollow through the holes (%s)', body => {
    const g = make('nu-dabiya', { body }), c = new Box3().setFromObject(part(g, 'soundboard')).getCenter(new Vector3());
    const y = body === 'pear' ? .186 : .204;
    expect(hits(only(g, 'soundboard', 'cavity', 'body_back'), [c.x, y, 1], [0, 0, -1])[0]!.object.name).toBe('cavity');
    expect(touches(part(g, 'cavity'), part(g, 'body_back'))).toBe(true);
  });
});

describe('Bonan belt knife', () => {
  it.each(['layered', 'horn'] as const)('closes the %s grip and opens it into a fan', handle => {
    checkShell(only(make('baoan-knife', { handle }), 'grip_horn', 'grip_metal'));
    const model = make('baoan-knife', { handle }), grip = only(make('baoan-knife', { handle }), 'grip_horn', 'grip_metal');
    const box = new Box3().setFromObject(grip), h = box.max.y - box.min.y;
    const width = (k: number) => {
      const y = box.min.y + h * k, z = (box.min.z + box.max.z) / 2;
      return hits(grip, [1, y, z], [-1, 0, 0])[0]!.point.x - hits(grip, [-1, y, z], [1, 0, 0])[0]!.point.x;
    };
    expect(width(.88)).toBeGreaterThan(width(.4) * 1.3);
    expect(touches(part(model, 'grip_horn'), part(model, 'bolster'))).toBe(true);
  });
  it('keeps the published proportions', () => {
    const model = make('baoan-knife', { length: .36 }), size = (name: string) => new Box3().setFromObject(part(model, name)).getSize(new Vector3());
    expect(size('blade').y).toBeCloseTo(.2, 2);
    expect(size('blade').x).toBeCloseTo(.029, 2);
  });
  it.each([['three', 3], ['five', 5], ['seven', 7]] as const)('counts the mouth among %s bands', (bands, n) => {
    const model = make('baoan-knife', { bands }), sheath = part(model, 'sheath');
    const hoops = copiesOf(part(model, 'sheath_bands'), n - 1);
    for (const hoop of hoops) expect(touches(hoop, sheath)).toBe(true);
    const lowest = Math.min(...hoops.map(h => new Box3().setFromObject(h).min.y));
    expect(lowest).toBeGreaterThan(new Box3().setFromObject(part(model, 'sheath_tip')).max.y);
    expect(touches(part(model, 'hanging_ring'), sheath)).toBe(true);
    expect(touches(part(model, 'sheath_cord'), sheath)).toBe(true);
    const all = new Box3().setFromObject(sheath), bare = (lowest - all.min.y) / (all.max.y - all.min.y);
    if (n === 7) { expect(bare).toBeGreaterThan(.3); expect(bare).toBeLessThan(.42); }
  });
  it.each(['slant', 'curved'] as const)('fits the %s blade inside the sheath', blade => {
    const g = make('baoan-knife', { blade, display: 'sheathed', bands: 'seven' });
    expect(touches(part(g, 'blade'), part(g, 'sheath'))).toBe(false);
    const open = make('baoan-knife', { blade, bands: 'seven' });
    expect(touches(part(open, 'sheath_ribs'), part(open, 'sheath'))).toBe(true);
    expect(copiesOf(part(open, 'sheath_brass'), 3)).toHaveLength(3);
    // Shut, the collar stops at the mouth.
    expect(touches(part(g, 'bolster'), part(g, 'sheath_mouth'))).toBe(true);
    // The mark on each face sits on the steel, whichever blade it is.
    const mark = blade === 'curved' ? 'blade_groove' : 'blade_stars', b = new Box3().setFromObject(part(open, mark)), steel = new Box3().setFromObject(part(open, 'blade'));
    expect(b.min.x).toBeGreaterThan(steel.min.x); expect(b.max.x).toBeLessThan(steel.max.x);
    expect(b.max.z - steel.max.z).toBeGreaterThan(0); expect(b.max.z - steel.max.z).toBeLessThan(.0004);
  });
});

describe('Yengisar knife', () => {
  const blades = ['crescent', 'fishBelly', 'straight'] as const, handles = ['birdHead', 'curved', 'straight'] as const;
  it.each(blades)('slides the %s blade through an open sheath', blade => {
    for (const handle of handles) for (const knife of ['halfDrawn', 'sheathed'] as const) {
      const model = make('yengisar-knife', { blade, handle, knife });
      for (const wall of ['sheath', 'sheath_tip', 'belt_loop']) expect(touches(part(model, 'blade'), part(model, wall)), `${handle} ${knife} ${wall}`).toBe(false);
      expect(touches(part(model, 'bolster'), part(model, 'sheath')), `${handle} ${knife}`).toBe(knife === 'sheathed');
      expect(touches(part(model, 'pommel'), part(model, 'belt_loop'))).toBe(false);
    }
    const open = make('yengisar-knife', { blade }), box = new Box3().setFromObject(part(open, 'sheath')), c = box.getCenter(new Vector3());
    expect(hits(only(open, 'sheath', 'sheath_tip', 'sheath_welt'), [c.x, 1, 0], [0, -1, 0])[0]!.point.y).toBeLessThan(box.min.y + (box.max.y - box.min.y) * .3);
  });
  it.each(handles)('joins and closes every section of the %s handle', handle => {
    checkShell(only(make('yengisar-knife', { handle, inlay: false }), 'bolster', 'plates', 'pommel'));
    const model = make('yengisar-knife', { handle, inlay: false });
    expect(touches(part(model, 'blade'), part(model, 'bolster'))).toBe(true);
    expect(touches(part(model, 'plates'), part(model, 'bolster'))).toBe(true);
    expect(touches(part(model, 'plates'), part(model, 'pommel'))).toBe(true);
  });
  it('pieces the grip from two colors and winds a thong round the sheath', () => {
    for (const handle of handles) {
      const model = make('yengisar-knife', { handle, segments: true });
      expect(touches(part(model, 'plates'), part(model, 'second_plates'))).toBe(true);
      expect(touches(part(model, 'second_plates'), part(model, 'pommel'))).toBe(true);
    }
    for (const blade of blades) for (const knife of ['halfDrawn', 'sheathed']) {
      const model = make('yengisar-knife', { blade, knife });
      for (const name of ['sheath', 'belt_loop']) expect(touches(part(model, 'thong'), part(model, name), .0005), `${blade} ${name}`).toBe(true);
      for (const name of ['blade', 'bolster', 'plates', 'pommel']) expect(touches(part(model, 'thong'), part(model, name)), `${blade} ${knife} ${name}`).toBe(false);
    }
  });
  it('sweeps the point back and hooks the head forward', () => {
    const model = make('yengisar-knife'), box = (n: string) => new Box3().setFromObject(part(model, n));
    expect(box('blade').min.x).toBeLessThan(box('bolster').min.x - .005);
    expect(box('pommel').max.x).toBeGreaterThan(box('plates').max.x + .006);
    // The beak comes down past the base of the head.
    const p = part(model, 'pommel').geometry.getAttribute('position'), x = box('pommel').max.x - .006;
    let low = 1;
    for (let i = 0; i < p.count; i++) if (p.getX(i) > x) low = Math.min(low, p.getY(i));
    expect(low).toBeLessThan(box('plates').max.y + .0085);
  });
});

describe('Yugur tasselled hat', () => {
  it.each(['pointed', 'flat'] as const)('hangs thirty threads round the %s crown', crown => {
    const hat = make('yugur-tassel-hat', { crown }), top = part(hat, 'crown_top');
    for (const name of ['threads', 'threads_alternate']) for (const thread of copiesOf(part(hat, name), 15)) {
      const box = new Box3().setFromObject(thread);
      expect(touches(thread, top) || touches(thread, part(hat, 'crown_upper'))).toBe(true);
      expect(box.max.y - box.min.y).toBeGreaterThan(.1);
      expect(touches(thread, part(hat, 'brim_slope'))).toBe(false);
    }
  });
  it('gathers the western threads over a narrow rounded top', () => {
    const hat = make('yugur-tassel-hat'), size = (g: Group | Mesh) => new Box3().setFromObject(g), top = size(part(hat, 'crown_top')), brim = size(part(hat, 'brim_binding'));
    expect((top.max.x - top.min.x) / (brim.max.x - brim.min.x)).toBeLessThan(.22);
    expect(top.max.y).toBeCloseTo(size(hat).max.y, 5);
  });
  it('turns the brim up behind, further on the western hat', () => {
    const rise = (crown: string) => {
      const p = part(make('yugur-tassel-hat', { crown }), 'brim_binding').geometry.getAttribute('position');
      let front = 1, back = 0;
      for (let i = 0; i < p.count; i++) if (p.getZ(i) > .16) front = Math.min(front, p.getY(i)); else if (p.getZ(i) < -.16) back = Math.max(back, p.getY(i));
      return back - front;
    };
    expect(rise('pointed')).toBeGreaterThan(rise('flat') + .01);
    expect(rise('flat')).toBeGreaterThan(.008);
  });
});

describe('Yao long drum', () => {
  it.each([.7, .9, 1.2])('runs cords from hoop to hoop clear of a %s m shell', length => {
    const drum = make('yao-long-drum', { length }), cords = part(drum, 'cords');
    expect(touches(cords, part(drum, 'body'))).toBe(false);
    for (const side of ['left', 'right']) expect(touches(cords, part(drum, side + '_head'))).toBe(true);
    for (const tube of copiesOf(part(drum, 'tuning_tubes'), 6)) expect(touches(tube, cords)).toBe(true);
    expect(floatingParts(make('yao-long-drum', { length }), .0016)).toEqual([]);
  });
  it('keeps the small drum to its published sizes', () => {
    const drum = make('yao-long-drum', { form: 'small', length: .8, trim: false });
    const size = new Box3().setFromObject(drum).getSize(new Vector3());
    expect(size.x).toBeCloseTo(.8, 2);
    expect(size.z).toBeGreaterThan(.08);
    expect(size.z).toBeLessThan(.1);
    expect(drum.children.some(c => /cord|tube|sash/.test(c.name))).toBe(false);
    for (const side of ['left', 'right']) for (const peg of copiesOf(part(drum, side + '_pegs'), 14)) expect(touches(peg, part(drum, side + '_head'))).toBe(true);
    expect(floatingParts(make('yao-long-drum', { form: 'small' }), .0016)).toEqual([]);
  });
  it('hangs the sashes outside the cords and above the ground', () => {
    const drum = make('yao-long-drum');
    for (const side of ['left', 'right']) {
      const sash = part(drum, side + '_sash');
      expect(touches(sash, part(drum, 'cords'))).toBe(false);
      expect(new Box3().setFromObject(sash).min.y).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('Tajik eagle-bone flute', () => {
  it.each([.22, .25, .28])('keeps its holes and ends to size on a %s m flute', length => {
    const flute = make('tajik-eagle-flute', { set: 'single', length, engraving: false, cord: false });
    const tube = new Box3().setFromObject(part(flute, 'single_flute'));
    const holes = copiesOf(part(flute, 'single_finger_holes'), 3).map(o => new Box3().setFromObject(o));
    const [first, second, third] = holes.map(o => (o.min.x + o.max.x) / 2).sort((a, b) => b - a) as [number, number, number];
    // The bone curves, so its cut end leans a little past the axis.
    expect(Math.abs(tube.max.x - first - .022)).toBeLessThan(.001);
    expect(first - second).toBeCloseTo(.022, 3);
    expect(second - third).toBeCloseTo(.022, 3);
    for (const o of holes) expect(o.max.x - o.min.x).toBeCloseTo(.007, 3);
    const pos = part(flute, 'single_flute').geometry.getAttribute('position');
    const across = (near: (x: number) => boolean) => {
      const z = Array.from({ length: pos.count }, (_, i) => i).filter(i => near(pos.getX(i))).map(i => pos.getZ(i));
      return Math.max(...z) - Math.min(...z);
    };
    expect(across(x => x < tube.min.x + .003)).toBeCloseTo(.0155, 2);
    expect(across(x => x > tube.max.x - .003)).toBeCloseTo(.0105, 2);
  });
});

describe('Lahu gourd mouth organ', () => {
  it('keeps the round gourd in proportion to the pipes', () => {
    const organ = make('lahu-gourd-sheng'), h = new Box3().setFromObject(organ).getSize(new Vector3()).y;
    expect(h).toBeCloseTo(.38, 3);
    // Measured on the middle one of the three gifts: gourd about .24 of the height.
    const gourd = new Box3().setFromObject(part(organ, 'gourd')).getSize(new Vector3());
    expect(Math.abs(gourd.z / h - .237)).toBeLessThan(.01);
  });
  it('keeps the proportions of the photographed long-necked instrument', () => {
    const organ = make('lahu-gourd-sheng', { gourd: 'long', height: .43 }), size = new Box3().setFromObject(organ).getSize(new Vector3());
    expect(size.x).toBeCloseTo(.215, 2);
    expect(size.y).toBeCloseTo(.43, 3);
    expect(size.z).toBeCloseTo(.075, 2);
  });
  it.each(['round', 'long'])('passes every pipe through the %s gourd', form => {
    const organ = make('lahu-gourd-sheng', { gourd: form }), gourd = part(organ, 'gourd'), shell = new Box3().setFromObject(gourd);
    for (const seals of ['wax_seals', 'lower_seals']) for (const seal of copiesOf(part(organ, seals), 5)) {
      expect(touches(seal, gourd)).toBe(true);
      expect(touches(seal, part(organ, 'bamboo_pipes'))).toBe(true);
    }
    expect(new Box3().setFromObject(part(organ, 'bamboo_pipes')).min.y).toBeLessThan(shell.min.y - .002);
    expect(floatingParts(make('lahu-gourd-sheng', { gourd: form }), .0016)).toEqual([]);
  });
});

describe('Qiang flute', () => {
  it.each(['six', 'five'])('shaves both pipes square with %s pairs of holes', holes => {
    const flute = make('qiang-flute', { holes, tassel: false }), count = holes === 'six' ? 6 : 5;
    const pos = part(flute, 'pipes').geometry.getAttribute('position'), whole = new Box3().setFromObject(part(flute, 'pipes'));
    const middle = Array.from({ length: pos.count }, (_, i) => i).filter(i => Math.abs(pos.getX(i) - whole.min.x) < .001);
    const span = (at: (i: number) => number) => Math.max(...middle.map(at)) - Math.min(...middle.map(at));
    // Each pipe is 1 cm across, and the foot is thicker.
    expect(span(i => pos.getZ(i))).toBeCloseTo(.02, 3);
    expect(span(i => pos.getY(i))).toBeCloseTo(.01, 4);
    expect(whole.max.y - whole.min.y).toBeGreaterThan(.012);
    const bores = copiesOf(part(flute, 'finger_holes'), count * 2).map(o => new Box3().setFromObject(o));
    for (const o of bores) {
      expect(o.max.x - o.min.x).toBeCloseTo(.0042, 4);
      expect(o.max.z - o.min.z).toBeCloseTo(.0042, 3);
    }
    checkShell(only(make('qiang-flute', { holes, tassel: false }), 'pipes', 'finger_holes'));
  });
});

describe('iron-ring rattle', () => {
  it.each([['wood', .36], ['wood', .5], ['horn', .57]] as const)('passes both big rings round the %s body at %s m', (kind, length) => {
    const rattle = make('sapayi', { kind, length }), rods = part(rattle, 'rods');
    const small = copiesOf(part(rattle, 'small_rings'), 16), bigs = copiesOf(part(rattle, 'big_rings'), 2);
    expect(copiesOf(rods, kind === 'horn' ? 1 : 2)).toHaveLength(kind === 'horn' ? 1 : 2);
    expect(copiesOf(part(rattle, 'staples'), kind === 'horn' ? 2 : 4)).toHaveLength(kind === 'horn' ? 2 : 4);
    const middle = new Box3().setFromObject(rods);
    for (const ring of bigs) {
      const box = new Box3().setFromObject(ring), size = box.getSize(new Vector3());
      // 11 cm across, hung square to the rods, with the rods inside it.
      expect(size.z).toBeGreaterThan(.105);
      expect(size.z).toBeLessThan(.115);
      expect(size.x).toBeLessThan(.007);
      expect(box.min.z).toBeLessThan(middle.min.z);
      expect(box.max.z).toBeGreaterThan(middle.max.z);
      expect(small.filter(o => touches(o, ring))).toHaveLength(8);
    }
    expect(touches(bigs[0]!, bigs[1]!)).toBe(false);
    expect(touches(part(rattle, 'small_rings'), part(rattle, 'stand'))).toBe(false);
  });
});

describe('the prayer wheel keeps its weight tied to the drum in every form', () => {
  for (const form of ['flared', 'flat', 'discs']) for (const turning of [true, false]) {
    it(`${form}, ${turning ? 'turning' : 'at rest'}`, () => {
      const wheel = make('tibetan-prayer-wheel', { form, turning });
      expect(floatingParts(wheel, .0016)).toEqual([]);
      expect(touches(part(wheel, 'chain'), part(wheel, 'weight'))).toBe(true);
      expect(touches(part(wheel, 'chain'), part(wheel, form === 'flared' ? 'drum_panels' : 'drum_bands'))).toBe(true);
    });
  }
  it('sets the plain drum between two broad discs, with room to grip at every size', () => {
    for (const length of [.2, .3, .4]) for (const drumDiameter of [5, 8, 11]) for (const turning of [true, false]) for (const stand of [true, false]) {
      const wheel = make('tibetan-prayer-wheel', { form: 'discs', length, drumDiameter, turning, stand });
      const span = (n: string) => new Box3().setFromObject(part(wheel, n)).getSize(new Vector3());
      expect(floatingParts(wheel, .0016)).toEqual([]);
      for (const disc of ['drum_base', 'lid']) expect(span(disc).x / span('drum').x).toBeGreaterThan(1.4);
      expect(span('handle').y).toBeGreaterThan(.03);
      // The chain clears both discs.
      for (const disc of ['drum_base', 'lid']) for (const n of ['chain', 'weight']) expect(touches(part(wheel, n), part(wheel, disc))).toBe(false);
    }
  });
});

describe('the butter-tea churn', () => {
  for (const material of ['staves', 'bamboo']) for (const plunger of ['down', 'raised', 'beside']) {
    it(`keeps its brass on the ${material} barrel with the plunger ${plunger}`, () => {
      const churn = make('tibetan-tea-churn', { material, plunger });
      expect(floatingParts(churn, .0016)).toEqual([]);
      for (const collar of ['collar_top', 'collar_bottom']) expect(touches(part(churn, 'collar_lobes'), part(churn, collar))).toBe(true);
      // The chased curls face outward and lie on the brass.
      const curls = part(churn, 'collar_curls').geometry.getAttribute('position');
      for (let i = 0; i < curls.count; i += 3) {
        const c = new Vector3(), foot = new Box3().setFromObject(part(churn, 'collar_bottom')).getCenter(new Vector3());
        for (let k = 0; k < 3; k++) c.add(new Vector3().fromBufferAttribute(curls, i + k));
        c.divideScalar(3);
        const inward = new Vector3(foot.x - c.x, 0, foot.z - c.z).normalize(), from = c.clone().addScaledVector(inward, -.05);
        const seen = hits(churn, from.toArray(), inward.toArray()).filter(h => !h.object.name.startsWith('strap'));
        expect(seen[0]!.object.name).toBe('collar_curls');
        expect(seen[1]!.distance - seen[0]!.distance).toBeLessThan(.002);
      }
      expect(touches(part(churn, 'plunger_ferrule'), part(churn, 'plunger_stick'))).toBe(true);
    });
  }
});

describe('Yao tasselled comb', () => {
  const box = (g: Group, n: string) => new Box3().setFromObject(part(g, n));
  it.each([{}, { tassel: .2 }, { tassel: .36 }, { display: 'upright' }, { display: 'upright', tassel: .2 }, { display: 'upright', tassel: .36 }, { dots: false }])('keeps the recorded sizes and every part attached on %j', input => {
    const g = make('yao-tasselled-comb', input);
    expect(floatingParts(g, .0016)).toEqual([]);
    const comb = box(g, 'slats').union(box(g, 'slats_alternate')).getSize(new Vector3());
    expect(Math.abs(comb.x - .0889)).toBeLessThan(.002);
    const balls = box(g, 'wool_balls').getSize(new Vector3());
    expect(Math.abs(Math.min(balls.y, balls.z) - .0762)).toBeLessThan(.005);
    // Hanging tassels stop short of the foot of the stand.
    if (input.display === 'upright') expect(box(g, 'tassels').min.y).toBeGreaterThan(.012);
  });
});

describe('Salar mouth harp', () => {
  const box = (g: Group, n: string) => new Box3().setFromObject(part(g, n));
  it.each([{}, { length: .024 }, { length: .033 }, { wireHeight: .011 }, { wireHeight: .018 }, { wire: 'straight' }])('stays under one cun with the wire held only at the round end on %j', input => {
    const g = make('salar-mouth-harp', input);
    expect(floatingParts(g, .0002)).toEqual([]);
    const frame = box(g, 'frame'), wire = box(g, 'wire');
    expect(frame.max.x - frame.min.x).toBeLessThanOrEqual(.0334);
    // Halfway along and at the mouth the wire swings free between the arms.
    for (const f of [.5, .97]) {
      const x = frame.min.x + (frame.max.x - frame.min.x) * f;
      const arms = hits(only(make('salar-mouth-harp', input), 'frame'), [x, (wire.min.y + .0002), 0], [0, 0, 1]);
      expect(arms.length).toBeGreaterThan(0);
      expect(arms[0]!.distance - wire.max.z).toBeGreaterThan(.0001);
    }
    if ('wire' in input) expect(wire.max.x - frame.max.x).toBeGreaterThan(.01);
    else expect(wire.max.y).toBeGreaterThan(.01);
  });
});

describe('Hui hanging jar', () => {
  const box = (g: Group, n: string) => new Box3().setFromObject(part(g, n));
  it.each([{}, { form: 'jar' }, { height: .22 }, { height: .36 }, { form: 'jar', height: .36 }, { stopper: false }, { rope: false }, { form: 'jar', rope: false }])('holds water and hangs by its ears on %j', input => {
    const g = make('hui-hanging-jar', input);
    expect(floatingParts(g, .0016)).toEqual([]);
    const body = box(g, 'body'), h = body.max.y - body.min.y;
    // Open at the top, with the floor near the foot.
    const inside = hits(only(make('hui-hanging-jar', input), 'body'), [.04, 1, .003], [0, -1, 0]);
    expect(inside[0]!.point.y).toBeLessThan(body.min.y + h * .12);
  });
  it('plugs the hole in the base of the earthen jar', () => {
    const through = (stopper: boolean) => hits(make('hui-hanging-jar', { form: 'jar', rope: false, stopper }), [.001, -.1, .001], [0, 1, 0]).length;
    expect(through(true)).toBeGreaterThan(0);
    expect(through(false)).toBe(0);
  });
});

describe('Tu Nadun masks', () => {
  it.each([['slayer', .71, .4], ['ox', .33, .3], ['tiger', .32, .33], ['monkey', .33, .34]] as const)('gives the %s its recorded size, whole and hollow', (role, h, w) => {
    const g = make('tu-nadun-mask', { role });
    expect(floatingParts(g, .0016)).toEqual([]);
    const size = new Box3().setFromObject(g).getSize(new Vector3());
    expect(Math.abs(size.y - h)).toBeLessThan(.012);
    expect(Math.abs(size.x - w)).toBeLessThan(.02);
    // From behind, a wearer's face meets the lining well inside the mask.
    const back = hits(g, [.004, .19, -1], [0, 0, 1])[0]!;
    expect(back.object.name).toBe('inside');
    expect(back.point.z - new Box3().setFromObject(part(g, 'rim')).min.z).toBeGreaterThan(.09);
  });
});

describe('Maonan wooden masks', () => {
  it.each([['lady', .292, .153], ['fairy', .265, .145]] as const)('gives the %s its recorded size, hollowed from behind', (role, h, w) => {
    const g = make('maonan-wood-mask', { role });
    expect(floatingParts(g, .0016)).toEqual([]);
    const size = new Box3().setFromObject(g).getSize(new Vector3());
    expect(size.y).toBeCloseTo(h, 3);
    expect(size.x).toBeCloseTo(w, 3);
    const back = hits(g, [.004, .15, -1], [0, 0, 1])[0]!;
    expect(back.object.name).toBe('inside');
    expect(back.point.z - new Box3().setFromObject(part(g, 'rim')).min.z).toBeGreaterThan(.045);
  });
  it.each(['lady', 'fairy'])('keeps the lining of the %s inside the carved front', role => {
    const g = make('maonan-wood-mask', { role });
    for (const x of [-.05, -.03, 0, .03, .05]) for (const y of [.03, .06, .09, .12, .18, .24]) {
      const lining = hits(only(make('maonan-wood-mask', { role }), 'inside'), [x, y, -1], [0, 0, 1])[0];
      const face = hits(g, [x, y, 1], [0, 0, -1])[0]!;
      if (lining) expect(face.point.z - lining.point.z).toBeGreaterThan(.003);
    }
  });
});

describe('De’ang water drum', () => {
  it.each([{}, { length: 1 }, { length: 1.2, mud: false }, { size: 'small' }, { size: 'small', length: 1.2 }])('holds together and stands on the ground on %j', input => {
    const g = make('deang-water-drum', { ...input, mallet: false });
    expect(floatingParts(g, .0016)).toEqual([]);
    expect(new Box3().setFromObject(g).min.y).toBeCloseTo(0, 4);
  });
  it('matches the published length and head sizes', () => {
    const size = (n: string) => new Box3().setFromObject(part(make('deang-water-drum'), n)).getSize(new Vector3());
    expect(size('head_large').x).toBeCloseTo(.55, 1);
    expect(size('head_small').x).toBeCloseTo(.28, 1);
    expect(size('body').z).toBeCloseTo(1.1, 1);
  });
  it.each(['large', 'small'])('lets water through the hole into the hollow %s drum', size => {
    const g = make('deang-water-drum', { size, mallet: false });
    const c = new Box3().setFromObject(part(g, 'water_hole')).getCenter(new Vector3());
    const down = hits(g, [c.x, c.y + .5, c.z], [0, -1, 0])[0]!;
    expect(down.object.name).toBe('bore');
    expect(c.y - down.point.y).toBeGreaterThan(.15);
  });
});

describe('Blang bee-barrel drum', () => {
  it.each([{}, { finish: 'painted' }, { length: .8, finish: 'painted' }, { length: .6, strap: false, mallet: false }])('joins every rope, sash and stick on %j', input => {
    const g = make('blang-bee-drum', input);
    expect(floatingParts(g, .0016)).toEqual([]);
    expect(new Box3().setFromObject(g).min.y).toBeCloseTo(0, 4);
  });
  it.each([[.45, .25], [.75, .28]])('stands %d m tall with skins about %d m across', (length, d) => {
    const size = new Box3().setFromObject(part(make('blang-bee-drum', { length }), 'hide')).getSize(new Vector3());
    expect(size.y).toBeCloseTo(length, 2);
    expect(Math.abs(size.x - d)).toBeLessThan(.02);
  });
});

describe('Tujia bamboo reed pipe', () => {
  it.each([{}, { length: .1 }, { length: .14, pipes: 'double' }])('opens three holes and a reed slot into the bore on %j', input => {
    const g = make('tujia-reed-pipe', input);
    expect(floatingParts(g, .0002)).toEqual([]);
    const pipe = new Box3().setFromObject(part(make('tujia-reed-pipe', { ...input, pipes: 'single' }), 'pipe')), L = pipe.max.x - pipe.min.x;
    const down = (t: number) => hits(make('tujia-reed-pipe', { ...input, pipes: 'single' }), [pipe.min.x + L * t, 1, .0003], [0, -1, 0])[0]!;
    for (const t of [.43, .705, .845]) {
      expect(down(t).object.name).toBe('bore');
      expect(down(t).point.y).toBeLessThan(.003);
    }
    expect(down(.1).object.name).toBe('reed');
    expect(down(.6).object.name).toBe('pipe');
  });
  it('stays closed at the joint and open at the foot', () => {
    const g = make('tujia-reed-pipe');
    expect(hits(g, [-1, .004, .0005], [1, 0, 0])[0]!.point.x).toBeCloseTo(-.06, 3);
    expect(hits(g, [1, .004, .0005], [-1, 0, 0])[0]!.point.x).toBeLessThan(-.05);
  });
});

describe('Xibe bow', () => {
  it.each([{}, { form: 'wood' }, { length: 1.3, arrows: 6 }, { length: 1.72, arrows: 0 }])('rests on the stand with nothing loose on %j', input => {
    expect(floatingParts(make('xibe-bow', input), .0016)).toEqual([]);
  });
  it.each([1.3, 1.6, 1.72])('runs the string over both bridges and clear of the limbs and arrows at %s m', length => {
    const g = make('xibe-bow', { length, arrows: 6 });
    const box = (name: string) => new Box3().setFromObject(part(g, name));
    const string = box('string'), bridges = box('string_bridges');
    expect(string.min.y).toBeCloseTo(bridges.min.y, 2);
    expect(string.min.y).toBeGreaterThan(box('arrow_vanes').max.y + .03);
    expect(box('limbs').min.y).toBeGreaterThan(string.min.y);
    expect(box('nocks').min.y).toBeGreaterThan(bridges.max.y);
  });
  it.each(['felt', 'leather'].flatMap(quiver => [0, 5, 6].map(arrows => ({ quiver, arrows }))))('seats the quiver on the lower arms with the feathers outside on %j', input => {
    const g = make('xibe-bow', input), box = (n: string) => new Box3().setFromObject(part(g, n));
    expect(floatingParts(g, .0016)).toEqual([]);
    expect(touches(part(g, 'quiver'), part(g, 'stand'))).toBe(true);
    expect(box('quiver').max.y).toBeLessThan(box('string').min.y);
    expect(g.getObjectByName('arrowheads')).toBeUndefined();
    if (input.arrows) {
      expect(box('arrow_vanes').max.x).toBeLessThan(box('quiver').min.x);
      expect(box('arrow_shafts').max.x).toBeLessThan(box('quiver').max.x);
      expect(touches(part(g, 'arrow_vanes'), part(g, 'stand'))).toBe(false);
    }
  });
  it.each([1.3, 1.6, 1.72].flatMap(length => ['horn', 'wood'].map(form => ({ length, form }))))('rests a cased bow on the arms, tips and string ends outside, on %j', input => {
    const g = make('xibe-bow', { ...input, bowCase: true, quiver: 'felt' }), box = (n: string) => new Box3().setFromObject(part(g, n));
    expect(floatingParts(g, .0016)).toEqual([]);
    expect(touches(part(g, 'bow_case'), part(g, 'stand'))).toBe(true);
    expect(touches(part(g, 'bow_case'), part(g, 'quiver_tufts'))).toBe(false);
    const cover = box('bow_case'), size = (n: string) => box(n).max.x - box(n).min.x;
    expect(size('bow_case') / size('string')).toBeLessThan(.65);
    expect(cover.min.x).toBeGreaterThan(box('tips').min.x + .1);
    // Along the middle of the bow nothing pokes through the felt.
    const seen = only(g, 'bow_case', 'limbs', ...(input.form === 'horn' ? ['belly_horn'] : []));
    for (const x of [-.2, -.1, 0, .1, .2]) for (let y = cover.min.y + .02; y < cover.max.y - .02; y += .03) {
      const first = hits(seen, [x, y, 1], [0, 0, -1])[0];
      if (first) expect(first.object.name).toBe('bow_case');
    }
  });
  it('faces the string with horn and lays the arrows clear of the posts', () => {
    const g = make('xibe-bow', { arrows: 6 });
    const horn = new Box3().setFromObject(part(g, 'belly_horn')), z = (horn.min.z + horn.max.z) / 2;
    expect(hits(only(make('xibe-bow'), 'limbs', 'belly_horn'), [.35, 0, z], [0, 1, 0])[0]!.object.name).toBe('belly_horn');
    expect(new Box3().setFromObject(part(g, 'arrow_vanes')).max.x).toBeLessThan(-.21);
  });
});

describe('Lahu bamboo weaving', () => {
  it('keeps the proportions worked out from the photograph', () => {
    const g = make('lahu-bamboo-basket'), mouth = new Box3().setFromObject(part(g, 'edge')).getSize(new Vector3()).x;
    const ties = new Box3().setFromObject(part(g, 'foot_ties')).getSize(new Vector3()), body = new Box3().setFromObject(g).getSize(new Vector3()).y;
    expect((ties.x - .009) / mouth).toBeGreaterThan(.45); expect((ties.x - .009) / mouth).toBeLessThan(.55);
    expect(body / mouth).toBeGreaterThan(.8); expect(body / mouth).toBeLessThan(.9);
  });

  it.each([{}, { form: 'bag' }, { size: .8 }, { size: 1.6, form: 'bag' }])('holds together on %j', input => {
    expect(floatingParts(make('lahu-bamboo-basket', input), .0016)).toEqual([]);
  });
  it('goes from a square foot to a round mouth and stands on its corners', () => {
    const g = make('lahu-bamboo-basket');
    const reach = (y: number, angle: number) => hits(only(make('lahu-bamboo-basket'), 'body', 'edge'), [Math.cos(angle), y, Math.sin(angle)], [-Math.cos(angle), 0, -Math.sin(angle)])[0]!.distance;
    expect(reach(.012, 0) - reach(.012, Math.PI / 4)).toBeGreaterThan(.012);
    expect(Math.abs(reach(.13, 0) - reach(.13, Math.PI / 4))).toBeLessThan(.002);
    expect(new Box3().setFromObject(part(g, 'underside')).max.y).toBeGreaterThan(.006);
  });
  it('is open at the mouth and patterned on the outside', () => {
    expect(hits(make('lahu-bamboo-basket'), [.01, 1, .01], [0, -1, 0])[0]!.object.name).toBe('floor');
    const seen = new Set(Array.from({ length: 40 }, (_, i) => hits(make('lahu-bamboo-basket'), [(i - 20) * .001 + .0003, .06, 1], [0, 0, -1])[0]!.object.name));
    expect(seen).toEqual(new Set(['body', 'pattern']));
  });
});

describe('Tatar pouch cap', () => {
  const bounds = (g: Group, n: string) => new Box3().setFromObject(part(g, n));
  it.each([{}, { fringe: false }, { drop: .12 }, { drop: .22 }])('holds together on %j', input => {
    expect(floatingParts(make('tatar-pouch-cap', input), .0016)).toEqual([]);
  });
  it.each([.12, .17, .22])('hangs a pouch of %s m behind the band and clear of the ground', drop => {
    const g = make('tatar-pouch-cap', { drop }), pouch = bounds(g, 'pouch'), band = bounds(g, 'band');
    expect(pouch.max.y - pouch.min.y).toBeGreaterThan(drop * .95); expect(pouch.max.y - pouch.min.y).toBeLessThan(drop + .06);
    expect(pouch.min.z).toBeLessThan(band.min.z - .04);
    expect(bounds(g, 'fringe').min.y).toBeGreaterThan(.005);
  });
  it('carries the crown back level to a fold that ends in two corners', () => {
    const g = only(make('tatar-pouch-cap'), 'band', 'pouch'), band = bounds(g, 'band'), z = band.getCenter(new Vector3()).z;
    const top = (x: number, dz: number) => hits(g, [x, 1, z + dz], [0, -1, 0])[0]!.point.y;
    expect(Math.abs(top(.001, .03) - top(.001, -.07))).toBeLessThan(.015);
    for (const x of [-.078, .078]) expect(top(x, -.1)).toBeGreaterThan(band.max.y + .005);
  });
  it('is open underneath, and its band sits higher on the brow than at the nape', () => {
    const g = only(make('tatar-pouch-cap'), 'band', 'pouch', 'lining'), band = bounds(g, 'band'), z = band.getCenter(new Vector3()).z;
    expect(hits(g, [.03, 0, z], [0, 1, 0])[0]!.object.name).toBe('lining');
    const low = (dz: number) => hits(g, [.001, 0, z + dz], [0, 1, 0])[0]!.point.y;
    const front = hits(g, [.001, band.min.y + .02, 1], [0, 0, -1])[0]!, back = band.min.y;
    expect(low(.05)).toBeGreaterThan(back);
    expect(front.point.z).toBeLessThan(band.max.z - .01); // looks under the raised brow to the inside of the back
  });
});

describe('Pumi striped sash', () => {
  it.each([{}, { cloth: 'plain' }, { fringe: false }, { width: .14 }, { width: .22, cloth: 'plain' }])('holds together on %j', input => {
    expect(floatingParts(make('pumi-striped-sash', input), .0016)).toEqual([]);
  });
  it('closes round the waist with no gaps and leaves room for the body', () => {
    for (const input of [{ fringe: false }, { fringe: false, cloth: 'plain' }]) {
      const g = make('pumi-striped-sash', input);
      expect(hits(g, [0, 1, 0], [0, -1, 0])).toEqual([]);
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12 + .03, out = hits(g, [0, .09, 0], [Math.sin(a), 0, Math.cos(a)]);
        expect(out[0]?.object.name).toBe('inside');
      }
    }
  });
  it('hangs its fringe below the band, and only when shown', () => {
    const size = (input: object) => new Box3().setFromObject(make('pumi-striped-sash', input)).getSize(new Vector3()).y;
    expect(size({}) - size({ fringe: false })).toBeGreaterThan(.06);
  });
});

describe('Yugur braid plaques', () => {
  it.each([{}, { length: 1.2 }, { length: 1.5 }, { tassels: false }])('holds together on %j', input => {
    expect(floatingParts(make('yugur-head-plaques', input), .0016)).toEqual([]);
  });
  it('hangs clear of the ground and of the stand', () => {
    for (const length of [1.2, 1.38, 1.5]) {
      const g = make('yugur-head-plaques', { length });
      const tassel = new Box3().setFromObject(part(g, 'green_tassels')), stand = new Box3().setFromObject(part(g, 'stand'));
      expect(tassel.min.y).toBeGreaterThan(.0825); // above the lower rail
      expect(stand.min.y).toBeCloseTo(0, 5);
      expect(new Box3().setFromObject(part(g, 'shell_buttons')).max.y - tassel.min.y).toBeCloseTo(length, 1);
    }
  });
  it('shows its beadwork to the front only', () => {
    const g = make('yugur-head-plaques'), y = new Box3().setFromObject(part(g, 'backing')).max.y - .2;
    expect(hits(g, [.105 + .05, y, 1], [0, 0, -1])[0]!.object.name).toBe('coral_ground');
    expect(hits(g, [.105 + .05, y, -1], [0, 0, 1])[0]!.object.name).toBe('backing');
  });
});

describe('Jing formal hat', () => {
  it.each([{}, { tilt: 30 }, { tilt: 75 }, { embroidery: false }])('holds together on %j', input => {
    expect(floatingParts(make('jing-festival-hat', input), .0016)).toEqual([]);
  });
  it('is open at the crown and turns its embroidered side to the front', () => {
    const g = make('jing-festival-hat'), all = new Box3().setFromObject(g), y = (all.min.y + all.max.y) / 2;
    expect(hits(g, [0, y - .02, 1], [0, 0, -1])).toEqual([]);
    expect(['embroidery', 'folded_face']).toContain(hits(g, [.03, all.max.y - .05, 1], [0, 0, -1])[0]!.object.name);
    expect(hits(g, [.03, all.max.y - .05, -1], [0, 0, 1])[0]!.object.name).toBe('back');
    // Tilted back on the head: the front edge is high, the rear edge low behind the neck.
    const rim = part(g, 'rim').geometry.getAttribute('position');
    const v = Array.from({ length: rim.count }, (_, i) => new Vector3().fromBufferAttribute(rim, i));
    const top = v.reduce((a, c) => c.y > a.y ? c : a), low = v.reduce((a, c) => c.y < a.y ? c : a);
    expect(top.z - low.z).toBeGreaterThan(.1);
  });
});

describe('Jino pointed hood', () => {
  it.each([{}, { cuff: true }, { drop: .26 }, { drop: .36, cuff: true }])('holds together on %j', input => {
    expect(floatingParts(make('jino-pointed-hood', input), .0016)).toEqual([]);
  });
  it('shows the cut edge of the cloth from below', () => {
    const g = make('jino-pointed-hood'), p = part(g, 'edges').geometry.getAttribute('position');
    let down = 0, up = 0;
    for (let i = 0; i < p.count; i += 3) {
      const [a, b, c] = [0, 1, 2].map(k => new Vector3().fromBufferAttribute(p, i + k)) as [Vector3, Vector3, Vector3];
      const n = b.clone().sub(a).cross(c.clone().sub(a)), len = n.length();
      if (len && n.y / len < -.7) down++;
      if (len && n.y / len > .7) up++;
    }
    expect(down).toBeGreaterThan(10);
    expect(up).toBe(0);
  });
  it('is open at the face, closed at the back and highest at the seam', () => {
    const g = make('jino-pointed-hood');
    // A look into the face meets the inside of the back, not a gap along the seam.
    for (const x of [-.03, -.001, .0005, .03]) for (const y of [.04, .12, .19]) {
      const first = hits(make('jino-pointed-hood'), [x, y, 1], [0, 0, -1])[0]!;
      expect(['lining', 'seam']).toContain(first.object.name);
      expect(first.point.z).toBeLessThan(-.05);
    }
    const seam = new Box3().setFromObject(part(g, 'seam')), all = new Box3().setFromObject(g);
    expect(seam.max.y).toBeCloseTo(all.max.y, 3);
    expect(all.max.y - all.min.y).toBeCloseTo(.3, 2);
  });
});

describe('She phoenix crown', () => {
  it.each([{}, { tassels: false }, { peak: .18 }, { peak: .28 }])('holds together on %j', input => {
    expect(floatingParts(make('she-phoenix-crown', input), .0016)).toEqual([]);
  });
  it('shows the core in front, the silver plate behind and cloth all round the back', () => {
    const g = make('she-phoenix-crown');
    const top = new Box3().setFromObject(g).max.y, z = new Box3().setFromObject(part(g, 'peak_top')).getCenter(new Vector3()).z;
    const from = (deg: number, y: number) => {
      const a = deg * Math.PI / 180, dir: [number, number, number] = [-Math.sin(a), 0, -Math.cos(a)];
      return hits(make('she-phoenix-crown'), [Math.sin(a) + .0007, y, Math.cos(a) + z], dir)[0]!.object.name;
    };
    expect(from(0, top - .15)).toBe('core');
    expect(from(180, top - .05)).toBe('back_plate');
    for (const deg of [90, 130, 230, 270]) expect(from(deg, top - .1)).toBe('peak_cloth');
  });
  it('hangs both tassels clear of the stand and the table', () => {
    const g = make('she-phoenix-crown');
    for (const side of ['left', 'right']) expect(new Box3().setFromObject(part(g, side + '_tassel')).min.y).toBeGreaterThan(.01);
  });
});

describe('Hezhen dog sled', () => {
  const box = (g: Group, name: string) => new Box3().setFromObject(part(g, name));

  it('lays willow rods lengthwise between the rails, on the beams', () => {
    for (const runners of ['both', 'front']) for (const width of [0.5, 0.6, 0.7]) {
      const g = make('hezhen-sled', { runners, width }), rods = box(g, 'willow_deck');
      expect(rods.max.z - rods.min.z).toBeGreaterThan(3 * (rods.max.x - rods.min.x));
      expect(rods.max.x).toBeLessThan(box(g, 'side_rail_right').min.x);
      for (const n of ['cross_beam_front', 'cross_beam_rear', 'end_bars', 'lashings']) expect(touches(part(g, 'willow_deck'), part(g, n)), n).toBe(true);
    }
  });
  it('bends up at both ends, or only in front as the gazetteer has it', () => {
    const lift = (g: Group, z: number) => hits(g, [box(g, 'runner_right').max.x - 0.03, -1, z], [0, 1, 0]).find(h => h.object.name === 'runner_right')!.point.y;
    const both = make('hezhen-sled'), front = make('hezhen-sled', { runners: 'front' });
    expect(lift(both, 1.15)).toBeGreaterThan(0.1);
    expect(lift(both, -1.15)).toBeCloseTo(lift(both, 1.15), 2);
    expect(lift(front, 1.15)).toBeGreaterThan(0.1);
    expect(lift(front, -1.15)).toBeLessThan(0.02);
  });
  it('holds together in every form', () => {
    for (const runners of ['both', 'front']) for (const deck of ['willow', 'boards']) for (const poles of ['none', 'stowed', 'braking']) for (const height of [0.36, 0.5])
      expect(floatingParts(make('hezhen-sled', { runners, deck, poles, height, traces: 3 }), 0.0016), `${runners} ${deck} ${poles} ${height}`).toEqual([]);
  });
});

describe('Hezhen fish spear heads', () => {
  it('sockets and nails the fixed head to the shaft', () => {
    for (const shaftLength of [1.2, 1.8, 4]) for (const headLength of [0.22, 0.7]) for (const tines of ['two', 'three']) {
      const g = make('hezhen-fish-spear', { type: 'fixed', shaftLength, headLength, tines });
      const y = new Box3().setFromObject(part(g, 'socket')).min.y;
      expect(new Box3().setFromObject(part(g, 'shaft')).max.y).toBeGreaterThan(y + 0.05);
      // The wood never shows through the iron.
      for (let k = 0.05; k < 1; k += 0.1) expect(hits(g, [0.0005, y + k * headLength * 0.3, 1], [0, 0, -1])[0]!.object.name).toMatch(/^socket/);
      expect(floatingParts(g, 0.0016)).toEqual([]);
    }
  });
  it('turns the outer barbs outward in the museum form and inward in the written one', () => {
    const reach = (barbs: string, name: string) => new Box3().setFromObject(part(make('hezhen-fish-spear', { barbs }), name)).max.x;
    expect(reach('fewer', 'barbs')).toBeGreaterThan(reach('fewer', 'tines') + 0.005);
    expect(reach('more', 'barbs')).toBeLessThan(reach('more', 'tines') + 0.005);
  });
});

describe('Evenki cradle', () => {
  it('ties the bands to thong loops and hangs every charm from the rim', () => {
    for (const form of ['wood', 'birch']) for (const width of [0.26, 0.36]) for (const wall of [0.055, 0.09]) for (const angle of [30, 50]) {
      const g = make('evenki-cradle', { form, width, wall, angle, rope: true });
      expect(floatingParts(g, 0.0016), `${form} ${width} ${wall} ${angle}`).toEqual([]);
      expect(touches(part(g, 'thongs'), part(g, 'rim'))).toBe(true);
      expect(touches(part(g, 'swaddling_band'), part(g, 'thongs'))).toBe(true);
    }
  });
});

describe('buildings that stand on posts', () => {
  const options = (id: string) => [{}, ...Object.entries(asset(id).params).flatMap(([key, d]) =>
    (d.type === 'choice' ? d.options : d.type === 'toggle' ? [true, false] : d.type === 'range' ? [d.min, d.max] : []).map(v => ({ [key]: v })))];
  it.each(['oren', 'hezhen-storehouse', 'xianrenzhu', 'dai-bamboo-house', 'dong-drum-tower', 'miao-stilt-house'])('carries the roof, floor and contents of %s', id => {
    // Bark sheets on the lodge lap loosely, up to 15 mm apart.
    for (const input of options(id)) expect(floatingParts(make(id, input), id === 'xianrenzhu' ? 0.015 : 0.012), JSON.stringify(input)).toEqual([]);
  }, 30000);
});

describe('Miao stilt house', () => {
  it.each(['leigong', 'rongshui'])('shows tile rolls on all four slopes of the %s roof', style => {
    const g = make('miao-stilt-house', { style }), sides = new Box3().setFromObject(part(g, 'roof_right')).getCenter(new Vector3());
    const rolls = (at: (t: number) => [number, number, number]) => Array.from({ length: 200 }, (_, i) => hits(g, at(i / 199), [0, -1, 0])[0]?.object.name).filter(n => n === 'roof_rolls').length;
    for (const s of [-1, 1]) {
      expect(rolls(t => [s * (sides.x + .3), 20, -1.5 + 3 * t]), `side ${s}`).toBeGreaterThan(10);
      expect(rolls(t => [-2 + 4 * t, 20, s * 2 + (s > 0 ? 0 : -.2)]), `slope ${s}`).toBeGreaterThan(10);
    }
  });
  it('keeps the Rongshui veranda open behind its boards', () => {
    const g = make('miao-stilt-house', { style: 'rongshui' });
    const railing = new Box3().setFromObject(part(g, 'railings')), x = railing.getCenter(new Vector3()).x + .8;
    expect(hits(g, [x, railing.max.y - .3, 20], [0, 0, -1])[0]!.object.name).toBe('railings');
    const beyond = hits(g, [x, railing.max.y + .5, railing.max.z + .1], [0, 0, -1])[0]!;
    expect(railing.max.z - beyond.point.z).toBeGreaterThan(1);
  });
});

describe('small parts that must be held', () => {
  const variants = (id: string) => [{}, ...Object.entries(asset(id).params).flatMap(([key, d]) =>
    (d.type === 'choice' ? d.options : d.type === 'toggle' ? [true, false] : d.type === 'range' ? [d.min, d.max] : []).map(v => ({ [key]: v })))];
  it.each(['daur-hockey', 'lusheng', 'deang-water-drum', 'ordos-headdress'])('leaves nothing in the air on %s', id => {
    for (const input of variants(id)) expect(floatingParts(make(id, input), 0.0016), JSON.stringify(input)).toEqual([]);
  }, 30000);
});
