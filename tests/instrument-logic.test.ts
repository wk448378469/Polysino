import { Box3, Vector3, type Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { assets } from '@polysino/assets';

const meshes = (root: Object3D) => {
  const out: { name: string; box: Box3 }[] = [];
  root.traverse((o) => {
    if ((o as { isMesh?: boolean }).isMesh) out.push({ name: o.name, box: new Box3().setFromObject(o) });
  });
  return out;
};

const coordinate = (v: Box3['min'], axis: 'x' | 'y' | 'z') => axis === 'x' ? v.x : axis === 'y' ? v.y : v.z;
const overlap = (a: Box3, b: Box3, axis: 'x' | 'y' | 'z') => {
  const lo = Math.max(coordinate(a.min, axis), coordinate(b.min, axis));
  const hi = Math.min(coordinate(a.max, axis), coordinate(b.max, axis));
  return hi - lo;
};

const gap = (a: Box3, b: Box3, axis: 'x' | 'y' | 'z') => Math.max(0, -overlap(a, b, axis));

const surfacePairs: Record<string, [string, string]> = {
  'morin-khuur': ['soundbox', 'soundboard'],
  tovshuur: ['body', 'soundboard'],
  'dong-pipa': ['box', 'soundboard'],
  rawap: ['bowl', 'skin'],
  'tibetan-lute': ['body', 'skin'],
  'yi-four-string': ['body', 'soundboard'],
};

const bridgePairs: Record<string, [string, string]> = {
  'morin-khuur': ['soundboard', 'bridge'],
  tovshuur: ['soundboard', 'bridge'],
  'dong-pipa': ['soundboard', 'bridge'],
  rawap: ['skin', 'bridge'],
  'tibetan-lute': ['skin', 'bridge'],
  'yi-four-string': ['soundboard', 'bridge'],
};

const playingSurfaceParts: Record<string, string[]> = {
  hulusi: ['gourd', 'mouthpiece'],
  'dai-elephant-drum': ['shell', 'drumhead'],
  janggu: ['body', 'low_head', 'high_head'],
  dap: ['frame', 'skin'],
  gayageum: ['soundboard', 'strings'],
};

describe('instrument structural logic', () => {
  it('keeps instrument metadata close to the generated default envelope', () => {
    for (const asset of assets.filter((candidate) => candidate.meta.category === 'instruments')) {
      const bounds = new Box3();
      asset.createAsset().traverse((object) => {
        if ((object as { isMesh?: boolean }).isMesh) bounds.expandByObject(object);
      });
      const size = bounds.getSize(new Vector3());
      const ratios = [size.x / asset.meta.dimensions[0], size.y / asset.meta.dimensions[1], size.z / asset.meta.dimensions[2]];
      expect(ratios.every((ratio) => ratio > 0.55 && ratio < 1.65), `${asset.meta.id} metadata envelope`).toBe(true);
    }
  });

  it('keeps each stringed instrument surface attached to its body', () => {
    for (const [id, [bodyName, faceName]] of Object.entries(surfacePairs)) {
      const asset = assets.find((candidate) => candidate.meta.id === id)!;
      const parts = new Map(meshes(asset.createAsset()).map((part) => [part.name, part.box]));
      const body = parts.get(bodyName)!;
      const face = parts.get(faceName)!;
      const strings = parts.get('strings');
      expect(body, `${id} body`).toBeDefined();
      expect(face, `${id} face`).toBeDefined();
      expect(gap(body, face, 'z'), `${id} body/face gap`).toBeLessThan(0.012);
      if (strings) {
        expect(overlap(strings, face, 'x'), `${id} strings miss face width`).toBeGreaterThan(0);
        expect(overlap(strings, face, 'y'), `${id} strings miss face length`).toBeGreaterThan(0);
        expect(gap(strings, face, 'z'), `${id} strings float from face`).toBeLessThan(0.025);
      }
      if (id === 'yi-four-string') {
        const pegs = parts.get('tuning_pegs');
        expect(pegs, `${id} tuning pegs`).toBeDefined();
        expect(gap(strings!, pegs!, 'z'), `${id} strings miss tuning pegs`).toBeLessThan(0.012);
        expect(overlap(strings!, pegs!, 'y'), `${id} strings miss pegbox height`).toBeGreaterThan(0);
      }
    }
  });

  it('keeps wind and percussion parts inside the main playing surface', () => {
    for (const [id, names] of Object.entries(playingSurfaceParts)) {
      const asset = assets.find((candidate) => candidate.meta.id === id)!;
      const parts = new Map(meshes(asset.createAsset()).map((part) => [part.name, part.box]));
      for (const name of names) expect(parts.get(name), `${id} ${name}`).toBeDefined();
      if (id === 'hulusi') {
        const gourd = parts.get('gourd')!;
        const mouthpiece = parts.get('mouthpiece')!;
        expect(gap(gourd, mouthpiece, 'y'), `${id} mouthpiece gap`).toBeLessThan(0.004);
      }
      if (id === 'dai-elephant-drum') {
        const shell = parts.get('shell')!;
        const head = parts.get('drumhead')!;
        expect(gap(shell, head, 'y'), `${id} head gap`).toBeLessThan(0.004);
      }
      if (id === 'gayageum') {
        const top = parts.get('soundboard')!;
        const strings = parts.get('strings')!;
        expect(gap(top, strings, 'y'), `${id} strings gap`).toBeLessThan(0.07);
      }
      if (id === 'janggu') {
        const body = parts.get('body')!;
        for (const name of ['low_head', 'high_head']) {
          const head = parts.get(name)!;
          expect(gap(body, head, 'x'), `${id} ${name} end gap`).toBeLessThan(0.012);
          expect(overlap(body, head, 'y'), `${id} ${name} misses body height`).toBeGreaterThan(0);
          expect(overlap(body, head, 'z'), `${id} ${name} misses body depth`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('puts each bridge on its playing surface', () => {
    for (const [id, [surfaceName, bridgeName]] of Object.entries(bridgePairs)) {
      const asset = assets.find((candidate) => candidate.meta.id === id)!;
      const parts = new Map(meshes(asset.createAsset()).map((part) => [part.name, part.box]));
      const surface = parts.get(surfaceName)!;
      const bridge = parts.get(bridgeName)!;
      expect(gap(surface, bridge, 'z'), `${id} bridge gap`).toBeLessThan(0.003);
      expect(overlap(surface, bridge, 'x'), `${id} bridge misses surface width`).toBeGreaterThan(0);
      expect(overlap(surface, bridge, 'y'), `${id} bridge misses surface length`).toBeGreaterThan(0);
    }
  });
});
