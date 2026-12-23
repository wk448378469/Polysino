import { Box3, Raycaster, Vector3, type Mesh, type Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { assets } from '@polysino/assets';
import { touches } from './mesh-assertions.ts';

const meshes = (root: Object3D) => {
  const out: { name: string; box: Box3 }[] = [];
  root.traverse((o) => {
    if ((o as { isMesh?: boolean }).isMesh) out.push({ name: o.name, box: new Box3().setFromObject(o) });
  });
  return out;
};

const mergedBox = (parts: { name: string; box: Box3 }[], matches: (name: string) => boolean) => {
  const out = new Box3();
  for (const part of parts) if (matches(part.name)) out.union(part.box);
  return out.isEmpty() ? undefined : out;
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
  sihu: ['resonator', 'skin'],
  'dong-pipa': ['box', 'soundboard'],
  rawap: ['bowl', 'skin'],
  'tibetan-lute': ['body', 'skin'],
  gayageum: ['frame', 'soundboard'],
  'yi-four-string': ['body', 'soundboard'],
  dombra: ['soundbox', 'soundboard'],
  'kazakh-kobyz': ['resonator', 'skin'],
  'uyghur-dutar': ['resonator', 'soundboard'],
  'uyghur-satar': ['resonator', 'soundboard'],
  'uyghur-tanbur': ['resonator', 'soundboard'],
  'uyghur-aijieke': ['resonator', 'skin'],
  'uyghur-qalun': ['resonator', 'soundboard'],
  'uyghur-khushtar': ['resonator', 'soundboard'],
};

const bridgePairs: Record<string, [string, string]> = {
  'morin-khuur': ['soundboard', 'bridge'],
  tovshuur: ['soundboard', 'bridge'],
  'dong-pipa': ['soundboard', 'bridge'],
  rawap: ['skin', 'bridge'],
  'tibetan-lute': ['skin', 'bridge'],
  sihu: ['skin', 'bridge'],
  gayageum: ['soundboard', 'bridge_1'],
  'yi-four-string': ['soundboard', 'bridge'],
  dombra: ['soundboard', 'bridge'],
  'kazakh-kobyz': ['skin', 'bridge'],
  'uyghur-dutar': ['soundboard', 'bridge'],
  'uyghur-satar': ['soundboard', 'bridge'],
  'uyghur-tanbur': ['soundboard', 'bridge'],
  'uyghur-aijieke': ['skin', 'bridge'],
  'uyghur-qalun': ['soundboard', 'bridge'],
  'uyghur-khushtar': ['soundboard', 'bridge'],
};

const playingSurfaceParts: Record<string, string[]> = {
  hulusi: ['gourd', 'melody'],
  'dai-elephant-drum': ['shell', 'drumhead'],
  janggu: ['body', 'low_head', 'high_head'],
  dap: ['frame', 'skin'],
  gayageum: ['soundboard'],
};

const tuningParts: Record<string, [string, string]> = {
  'morin-khuur': ['strings', 'peg'],
  tovshuur: ['strings', 'peg'],
  sihu: ['strings', 'peg'],
  'dong-pipa': ['strings', 'pegs'],
  rawap: ['main_string', 'pegs'],
  'tibetan-lute': ['strings', 'pegs'],
  'yi-four-string': ['strings', 'tuning_pegs'],
  dombra: ['strings', 'tuning_pegs'],
  'kazakh-kobyz': ['strings', 'tuning_pegs'],
  'uyghur-dutar': ['strings', 'tuning_pegs'],
  'uyghur-satar': ['main_string', 'tuning_pegs'],
  'uyghur-tanbur': ['strings', 'tuning_pegs'],
  'uyghur-aijieke': ['main_strings', 'tuning_pegs'],
  'uyghur-khushtar': ['main_strings', 'tuning_pegs'],
};

const nutParts: Record<string, [string, string]> = {
  'morin-khuur': ['strings', 'nut'],
  tovshuur: ['strings', 'nut'],
  sihu: ['strings', 'qianjin'],
  'dong-pipa': ['strings', 'nut'],
  rawap: ['main_string', 'nut'],
  'tibetan-lute': ['strings', 'nut'],
  gayageum: ['strings', 'nut'],
  'yi-four-string': ['strings', 'nut'],
  dombra: ['strings', 'nut'],
  'kazakh-kobyz': ['strings', 'nut'],
  'uyghur-dutar': ['strings', 'nut'],
  'uyghur-satar': ['main_string', 'nut'],
  'uyghur-tanbur': ['strings', 'nut'],
  'uyghur-aijieke': ['main_strings', 'nut'],
  'uyghur-khushtar': ['main_strings', 'nut'],
};

const tailParts: Record<string, [string, string, 'y' | 'x']> = {
  'morin-khuur': ['strings', 'tailpiece', 'y'],
  tovshuur: ['strings', 'tailpiece', 'y'],
  sihu: ['strings', 'tail_anchor', 'y'],
  'dong-pipa': ['strings', 'tailpiece', 'y'],
  rawap: ['main_string', 'string_holder', 'y'],
  'tibetan-lute': ['strings', 'tailpiece', 'y'],
  'gayageum': ['strings', 'string_knots', 'x'],
  'yi-four-string': ['strings', 'tail_pins', 'y'],
  dombra: ['strings', 'tailpiece', 'y'],
  'kazakh-kobyz': ['strings', 'tailpiece', 'y'],
  'uyghur-dutar': ['strings', 'tailpiece', 'y'],
  'uyghur-satar': ['main_string', 'tailpiece', 'y'],
  'uyghur-tanbur': ['strings', 'tailpiece', 'y'],
  'uyghur-aijieke': ['main_strings', 'tailpiece', 'y'],
  'uyghur-khushtar': ['main_strings', 'tailpiece', 'y'],
};

const bowParts: Record<string, [string, string, 'threaded' | 'separate']> = {
  sihu: ['strings', 'bow_hair_a', 'threaded'],
  'kazakh-kobyz': ['strings', 'bow_hair', 'separate'],
  'uyghur-satar': ['main_string', 'bow_hair', 'separate'],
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
      const strings = parts.get('strings') ?? mergedBox(meshes(asset.createAsset()), (name) => name === 'strings' || name.startsWith('string'));
      expect(body, `${id} body`).toBeDefined();
      expect(face, `${id} face`).toBeDefined();
      expect(gap(body, face, 'z'), `${id} body/face gap`).toBeLessThan(0.012);
      if (strings) {
        expect(overlap(strings, face, 'x'), `${id} strings miss face width`).toBeGreaterThan(0);
        if (id === 'uyghur-qalun') {
          expect(overlap(strings, face, 'z'), `${id} strings miss horizontal face width`).toBeGreaterThan(0);
          expect(gap(strings, face, 'y'), `${id} strings float from horizontal face`).toBeLessThan(0.03);
        } else {
          expect(overlap(strings, face, 'y'), `${id} strings miss face length`).toBeGreaterThan(0);
          expect(gap(strings, face, 'z'), `${id} strings float from face`).toBeLessThan(0.025);
        }
      }
      if (id === 'yi-four-string') {
        const pegs = parts.get('tuning_pegs');
        expect(pegs, `${id} tuning pegs`).toBeDefined();
        expect(gap(strings!, pegs!, 'z'), `${id} strings miss tuning pegs`).toBeLessThan(0.012);
        expect(overlap(strings!, pegs!, 'y'), `${id} strings miss pegbox height`).toBeGreaterThan(0);
      }
    }
  });

  it('routes each string bundle to visible tuning hardware', () => {
    for (const [id, [stringsName, tuningName]] of Object.entries(tuningParts)) {
      const asset = assets.find((candidate) => candidate.meta.id === id)!;
      const parts = meshes(asset.createAsset());
      const strings = mergedBox(parts, (name) => name === stringsName || name.startsWith(`${stringsName}_`) || (stringsName === 'strings' && (name === 'strings' || name.startsWith('string_'))));
      const tuning = mergedBox(parts, (name) => name === tuningName || name.startsWith(`${tuningName}_`) || (tuningName === 'peg' && name.startsWith('peg_')));
      expect(strings, `${id} strings`).toBeDefined();
      expect(tuning, `${id} tuning hardware`).toBeDefined();
      expect(gap(strings!, tuning!, 'y'), `${id} strings stop before tuning hardware`).toBeLessThan(0.03);
      expect(gap(strings!, tuning!, 'z'), `${id} strings float from tuning hardware`).toBeLessThan(0.03);
    }
  });

  it('keeps zither strings on both end supports', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'gayageum')!;
    const traditional = meshes(asset.createAsset());
    const modern = meshes(asset.createAsset({ strings: 'eighteen' }));
    for (const [label, parts, tailName] of [['traditional', traditional, 'string_knots'], ['modern', modern, 'tail_bridge']] as const) {
      const strings = mergedBox(parts, (name) => name === 'strings' || name.startsWith('string_'));
      const nut = mergedBox(parts, (name) => name === 'nut');
      const tail = mergedBox(parts, (name) => name === tailName);
      expect(strings, `gayageum ${label} strings`).toBeDefined();
      expect(nut, `gayageum ${label} nut`).toBeDefined();
      expect(tail, `gayageum ${label} tail support`).toBeDefined();
      expect(gap(strings!, nut!, 'x'), `gayageum ${label} strings miss nut`).toBeLessThan(0.02);
      expect(gap(strings!, tail!, 'x'), `gayageum ${label} strings miss tail support`).toBeLessThan(0.02);
      expect(gap(strings!, tail!, 'y'), `gayageum ${label} strings float above tail support`).toBeLessThan(0.03);
    }
  });

  it('keeps each gayageum string on its own movable bridge', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'gayageum')!;
    for (const input of [{}, { strings: 'eighteen' }] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const n = input.strings === 'eighteen' ? 18 : 12;
      const nut = mergedBox(parts, (name) => name === 'nut');
      const tail = mergedBox(parts, (name) => name === 'string_knots' || name === 'tail_bridge');
      expect(root.userData.courseLayout).toEqual({ courses: n, stringsPerCourse: 1, totalStrings: n, traditional: n === 12 });
      expect(nut, 'gayageum nut').toBeDefined();
      expect(tail, 'gayageum tail support').toBeDefined();
      for (let i = 1; i <= n; i++) {
        const string = mergedBox(parts, (name) => name === `string_${i}`);
        const bridge = mergedBox(parts, (name) => name === `bridge_${i}`);
        expect(string, `gayageum string ${i}`).toBeDefined();
        expect(bridge, `gayageum bridge ${i}`).toBeDefined();
        expect(gap(string!, bridge!, 'y'), `gayageum string ${i} floats above bridge`).toBeLessThan(0.03);
        expect(overlap(string!, bridge!, 'z'), `gayageum string ${i} misses its bridge`).toBeGreaterThan(0);
        expect(gap(string!, nut!, 'x'), `gayageum string ${i} misses nut`).toBeLessThan(0.02);
        expect(gap(string!, tail!, 'x'), `gayageum string ${i} misses tail support`).toBeLessThan(0.02);
      }
    }
  });

  it('keeps each string bundle crossing a nut or neck support', () => {
    for (const [id, [stringsName, nutName]] of Object.entries(nutParts)) {
      const asset = assets.find((candidate) => candidate.meta.id === id)!;
      const parts = meshes(asset.createAsset());
      const strings = mergedBox(parts, (name) => name === stringsName || name.startsWith(`${stringsName}_`) || (stringsName === 'strings' && name.startsWith('string')));
      const nut = mergedBox(parts, (name) => name === nutName || name.startsWith(`${nutName}_`));
      expect(strings, `${id} strings`).toBeDefined();
      expect(nut, `${id} nut or neck support`).toBeDefined();
      expect(gap(strings!, nut!, 'y'), `${id} strings stop before nut`).toBeLessThan(0.02);
      expect(overlap(strings!, nut!, 'x'), `${id} strings miss nut width`).toBeGreaterThan(0);
    }
  });

  it('keeps each string bundle on a visible tail anchor', () => {
    for (const [id, [stringsName, tailName, axis]] of Object.entries(tailParts)) {
      const asset = assets.find((candidate) => candidate.meta.id === id)!;
      const parts = meshes(asset.createAsset());
      const strings = mergedBox(parts, (name) => name === stringsName || name.startsWith(`${stringsName}_`) || (stringsName === 'strings' && name.startsWith('string')));
      const tail = mergedBox(parts, (name) => name === tailName || name.startsWith(`${tailName}_`));
      expect(strings, `${id} strings`).toBeDefined();
      expect(tail, `${id} tail anchor`).toBeDefined();
      expect(gap(strings!, tail!, axis), `${id} strings stop before tail anchor`).toBeLessThan(0.03);
    }
    const sihu = assets.find((candidate) => candidate.meta.id === 'sihu')!;
    const oldSihu = meshes(sihu.createAsset({ foot: false }));
    const strings = mergedBox(oldSihu, (name) => name === 'strings' || name.startsWith('string'));
    const cord = mergedBox(oldSihu, (name) => name === 'tail_cord');
    expect(strings, 'sihu no-foot strings').toBeDefined();
    expect(cord, 'sihu no-foot tail cord').toBeDefined();
    expect(gap(strings!, cord!, 'y'), 'sihu no-foot strings stop before tail cord').toBeLessThan(0.03);
  });

  it('keeps bowed-instrument hair near, but separate from, the strings', () => {
    for (const [id, [stringsName, bowName, mode]] of Object.entries(bowParts)) {
      const asset = assets.find((candidate) => candidate.meta.id === id)!;
      const parts = meshes(asset.createAsset());
      const strings = mergedBox(parts, (name) => name === stringsName || name.startsWith(`${stringsName}_`) || (stringsName === 'strings' && name.startsWith('string')));
      const bow = mergedBox(parts, (name) => name === bowName || name.startsWith(`${bowName}_`));
      expect(strings, `${id} strings`).toBeDefined();
      expect(bow, `${id} bow hair`).toBeDefined();
      expect(overlap(strings!, bow!, 'y'), `${id} bow misses string span`).toBeGreaterThan(0);
      const distance = gap(strings!, bow!, 'z');
      if (mode === 'threaded') expect(distance, `${id} threaded bow misses strings`).toBeLessThan(0.004);
      else {
        expect(distance, `${id} bow intersects strings`).toBeGreaterThan(0.001);
        expect(distance, `${id} bow too far from strings`).toBeLessThan(0.16);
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
        const mouthpiece = meshes(asset.createAsset({ style: 'stage' })).find((part) => part.name === 'mouthpiece')!.box;
        const staged = meshes(asset.createAsset({ style: 'stage' })).find((part) => part.name === 'gourd')!.box;
        expect(gourd.max.y).toBeGreaterThan(parts.get('melody')!.max.y);
        expect(gap(staged, mouthpiece, 'y'), `${id} mouthpiece gap`).toBeLessThan(0.004);
      }
      if (id === 'dai-elephant-drum') {
        const shell = parts.get('shell')!;
        const head = parts.get('drumhead')!;
        expect(gap(shell, head, 'y'), `${id} head gap`).toBeLessThan(0.004);
      }
      if (id === 'gayageum') {
        const top = parts.get('soundboard')!;
        const strings = mergedBox(meshes(asset.createAsset()), (name) => name.startsWith('string_'))!;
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


  it('keeps satar sympathetic strings on their dedicated supports', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'uyghur-satar')!;
    for (const input of [{ sympatheticStrings: 'twelve' }, { sympatheticStrings: 'nine' }] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const sympathy = mergedBox(parts, (name) => name === 'sympathetic_strings');
      const guide = mergedBox(parts, (name) => name === 'sympathetic_bridge');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const pegs = mergedBox(parts, (name) => name === 'tuning_pegs');
      const tail = mergedBox(parts, (name) => name === 'tail_anchor' || name.startsWith('tail_anchor_'));
      expect(sympathy, 'satar sympathetic strings').toBeDefined();
      expect(guide, 'satar sympathetic guide bridge').toBeDefined();
      expect(nut, 'satar nut').toBeDefined();
      expect(pegs, 'satar sympathetic tuning pegs').toBeDefined();
      expect(tail, 'satar sympathetic tail anchors').toBeDefined();
      expect(gap(sympathy!, guide!, 'z'), 'satar sympathetic strings float above guide bridge').toBeLessThan(0.025);
      expect(overlap(sympathy!, guide!, 'x'), 'satar sympathetic strings miss guide bridge').toBeGreaterThan(0);
      expect(gap(sympathy!, nut!, 'y'), 'satar sympathetic strings stop before nut').toBeLessThan(0.025);
      expect(overlap(sympathy!, nut!, 'x'), 'satar sympathetic strings miss nut').toBeGreaterThan(0);
      expect(gap(sympathy!, pegs!, 'y'), 'satar sympathetic strings stop before tuning pegs').toBeLessThan(0.03);
      expect(gap(sympathy!, tail!, 'y'), 'satar sympathetic strings miss tail anchors').toBeLessThan(0.03);
    }
  });



  it('keeps morin khuur thick and thin strings on their full route', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'morin-khuur')!;
    for (const input of [{}, { soundboard: 'skin', bow: true }, { headStyle: 'abstract', taper: 1, bow: true }] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      expect(root.userData.courseLayout).toEqual({ courses: 2, stringsPerCourse: 1, totalStrings: 2, material: 'horsehair' });
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const pegs = mergedBox(parts, (name) => name.startsWith('peg_'));
      const tail = mergedBox(parts, (name) => name === 'tailpiece');
      expect(bridge, 'morin khuur bridge').toBeDefined();
      expect(nut, 'morin khuur nut').toBeDefined();
      expect(pegs, 'morin khuur pegs').toBeDefined();
      expect(tail, 'morin khuur tailpiece').toBeDefined();
      for (const name of ['string_thick', 'string_thin']) {
        const strings = mergedBox(parts, (part) => part === name || part.startsWith(`${name}_`));
        expect(strings, `morin khuur ${name}`).toBeDefined();
        expect(gap(strings!, bridge!, 'z'), `morin khuur ${name} floats above bridge`).toBeLessThan(0.025);
        expect(overlap(strings!, bridge!, 'x'), `morin khuur ${name} misses bridge`).toBeGreaterThan(0);
        expect(gap(strings!, nut!, 'y'), `morin khuur ${name} stops before nut`).toBeLessThan(0.025);
        expect(overlap(strings!, nut!, 'x'), `morin khuur ${name} misses nut`).toBeGreaterThan(0);
        expect(gap(strings!, pegs!, 'y'), `morin khuur ${name} stops before pegs`).toBeLessThan(0.03);
        expect(gap(strings!, tail!, 'y'), `morin khuur ${name} misses tailpiece`).toBeLessThan(0.03);
      }
      if (input.bow) {
        const bow = mergedBox(parts, (name) => name === 'bow_hair');
        const soundbox = mergedBox(parts, (name) => name === 'soundbox');
        expect(bow, 'morin khuur bow hair').toBeDefined();
        expect(soundbox, 'morin khuur soundbox').toBeDefined();
        expect(gap(bow!, soundbox!, 'z'), 'morin khuur bow intersects soundbox').toBeGreaterThan(0.08);
      }
    }
  });

  it('keeps Yi dragon-head four-string routes on bridge, nut, pegs and tail pins', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'yi-four-string')!;
    for (const input of [{}, { strings: 'two', head: 'plain' }, { strings: 'four', body: 'octagonal' }] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const pegs = mergedBox(parts, (name) => name === 'tuning_pegs');
      const tail = mergedBox(parts, (name) => name === 'tail_pins');
      const expectedStrings = input.strings === 'two' ? 2 : 4;
      expect(root.userData.courseLayout).toEqual({ courses: expectedStrings, stringsPerCourse: 1, totalStrings: expectedStrings });
      expect(bridge, 'Yi bridge').toBeDefined();
      expect(nut, 'Yi nut').toBeDefined();
      expect(pegs, 'Yi tuning pegs').toBeDefined();
      expect(tail, 'Yi tail pins').toBeDefined();
      for (let i = 1; i <= expectedStrings; i++) {
        const string = mergedBox(parts, (name) => name === `string_${i}_tail` || name === `string_${i}_neck` || name === `string_${i}_peg`);
        expect(string, `Yi string ${i}`).toBeDefined();
        expect(gap(string!, bridge!, 'z'), `Yi string ${i} floats above bridge`).toBeLessThan(0.025);
        expect(overlap(string!, bridge!, 'x'), `Yi string ${i} misses bridge`).toBeGreaterThan(0);
        expect(gap(string!, nut!, 'y'), `Yi string ${i} stops before nut`).toBeLessThan(0.025);
        expect(overlap(string!, nut!, 'x'), `Yi string ${i} misses nut`).toBeGreaterThan(0);
        expect(gap(string!, pegs!, 'y'), `Yi string ${i} stops before tuning pegs`).toBeLessThan(0.03);
        expect(gap(string!, tail!, 'y'), `Yi string ${i} misses tail pins`).toBeLessThan(0.03);
      }
    }
  });

  it('keeps kobyz horsehair strings seated on the skin and routed to hardware', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'kazakh-kobyz')!;
    for (const input of [{}, { body: 'round', pegs: 'three' }] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const skin = mergedBox(parts, (name) => name === 'skin');
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const pegs = mergedBox(parts, (name) => name === 'tuning_pegs');
      const tail = mergedBox(parts, (name) => name === 'tailpiece');
      const bow = mergedBox(parts, (name) => name === 'bow_hair');
      expect(root.userData.courseLayout).toEqual({ courses: 2, stringsPerCourse: 1, totalStrings: 2, material: 'horsehair' });
      expect(skin, 'kobyz skin').toBeDefined();
      expect(bridge, 'kobyz bridge').toBeDefined();
      expect(nut, 'kobyz nut').toBeDefined();
      expect(pegs, 'kobyz tuning pegs').toBeDefined();
      expect(tail, 'kobyz tailpiece').toBeDefined();
      expect(bow, 'kobyz bow hair').toBeDefined();
      for (let i = 1; i <= 2; i++) {
        const string = mergedBox(parts, (name) => name === `string_${i}_tail` || name === `string_${i}_neck` || name === `string_${i}_peg`);
        expect(string, `kobyz string ${i}`).toBeDefined();
        expect(gap(string!, skin!, 'z'), `kobyz string ${i} floats above skin`).toBeLessThan(0.025);
        expect(overlap(string!, bridge!, 'x'), `kobyz string ${i} misses bridge`).toBeGreaterThan(0);
        expect(gap(string!, nut!, 'y'), `kobyz string ${i} stops before nut`).toBeLessThan(0.025);
        expect(overlap(string!, nut!, 'x'), `kobyz string ${i} misses nut`).toBeGreaterThan(0);
        expect(gap(string!, pegs!, 'y'), `kobyz string ${i} stops before tuning pegs`).toBeLessThan(0.03);
        expect(gap(string!, tail!, 'y'), `kobyz string ${i} misses tailpiece`).toBeLessThan(0.03);
      }
      const firstString = mergedBox(parts, (name) => name.startsWith('string_1_'));
      expect(firstString, 'kobyz first string').toBeDefined();
      expect(overlap(firstString!, bow!, 'y'), 'kobyz bow misses string span').toBeGreaterThan(0);
    }
  });

  it('keeps dombra and tovshuur strings seated through the neck joint', () => {
    for (const [id, inputs] of [
      ['dombra', [{}, { body: 'oval', frets: 'raised' }]],
      ['tovshuur', [{}, { body: 'trapezoid', soundboard: 'wood' }]],
    ] as const) {
      const asset = assets.find((candidate) => candidate.meta.id === id)!;
      for (const input of inputs) {
        const root = asset.createAsset(input);
        const parts = meshes(root);
        const surface = mergedBox(parts, (name) => name === 'soundboard');
        const bridge = mergedBox(parts, (name) => name === 'bridge');
        const nut = mergedBox(parts, (name) => name === 'nut');
        const tail = mergedBox(parts, (name) => name === 'tailpiece');
        const strings = mergedBox(parts, (name) => name.startsWith('string_'));
        expect(root.userData.courseLayout).toEqual({ courses: 2, stringsPerCourse: 1, totalStrings: 2 });
        expect(surface, `${id} soundboard`).toBeDefined();
        expect(bridge, `${id} bridge`).toBeDefined();
        expect(nut, `${id} nut`).toBeDefined();
        expect(tail, `${id} tailpiece`).toBeDefined();
        expect(strings, `${id} strings`).toBeDefined();
        expect(gap(strings!, surface!, 'z'), `${id} strings float above soundboard`).toBeLessThan(0.03);
        expect(gap(strings!, bridge!, 'z'), `${id} strings float above bridge`).toBeLessThan(0.03);
        expect(gap(strings!, nut!, 'y'), `${id} strings stop before nut`).toBeLessThan(0.03);
        expect(gap(strings!, tail!, 'y'), `${id} strings miss tailpiece`).toBeLessThan(0.03);
      }
    }
  });

  it('keeps sihu paired strings on qianjin, bridge, pegs and tail', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'sihu')!;
    for (const input of [{}, { size: 'bass', foot: false, bow: true }, { size: 'middle', body: 'round' }] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const skin = mergedBox(parts, (name) => name === 'skin');
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const qianjin = mergedBox(parts, (name) => name === 'qianjin');
      const pegs = mergedBox(parts, (name) => name.startsWith('peg_') && !name.startsWith('peg_grip'));
      const tail = mergedBox(parts, (name) => name === 'tail_anchor' || name === 'tail_cord');
      expect(root.userData.courseLayout).toEqual({ courses: 2, stringsPerCourse: 2, totalStrings: 4 });
      expect(skin, 'sihu skin').toBeDefined();
      expect(bridge, 'sihu bridge').toBeDefined();
      expect(qianjin, 'sihu qianjin').toBeDefined();
      expect(pegs, 'sihu tuning pegs').toBeDefined();
      expect(tail, 'sihu tail anchor').toBeDefined();
      for (let i = 1; i <= 4; i++) {
        const string = mergedBox(parts, (name) => name === `string_${i}` || name === `string_${i}_upper` || name === `string_${i}_tail`);
        expect(string, `sihu string ${i}`).toBeDefined();
        expect(gap(string!, skin!, 'z'), `sihu string ${i} floats above skin`).toBeLessThan(0.03);
        expect(gap(string!, bridge!, 'z'), `sihu string ${i} misses bridge`).toBeLessThan(0.03);
        expect(gap(string!, qianjin!, 'z'), `sihu string ${i} misses qianjin`).toBeLessThan(0.03);
        expect(gap(string!, pegs!, 'y'), `sihu string ${i} stops before pegs`).toBeLessThan(0.03);
        expect(gap(string!, tail!, 'y'), `sihu string ${i} misses tail anchor`).toBeLessThan(0.03);
      }
      const bow = mergedBox(parts, (name) => name === 'bow_hair_a' || name === 'bow_hair_b');
      expect(bow, 'sihu bow hair').toBeDefined();
    }
  });

  it('keeps Dong pipa strings on bridge, nut, pegs and tailpiece', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'dong-pipa')!;
    for (const input of [{}, { strings: 'three', size: 'small' }, { strings: 'five', size: 'medium' }] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const pegs = mergedBox(parts, (name) => name === 'pegs');
      const tail = mergedBox(parts, (name) => name === 'tailpiece');
      const n = input.strings === 'three' ? 3 : input.strings === 'five' ? 5 : 4;
      expect(root.userData.courseLayout).toEqual({ courses: n, stringsPerCourse: 1, totalStrings: n });
      expect(bridge, 'Dong pipa bridge').toBeDefined();
      expect(nut, 'Dong pipa nut').toBeDefined();
      expect(pegs, 'Dong pipa tuning pegs').toBeDefined();
      expect(tail, 'Dong pipa tailpiece').toBeDefined();
      for (let i = 1; i <= n; i++) {
        const string = mergedBox(parts, (name) => name === `string_${i}_tail` || name === `string_${i}_neck` || name === `string_${i}_peg`);
        expect(string, `Dong pipa string ${i}`).toBeDefined();
        expect(gap(string!, bridge!, 'z'), `Dong pipa string ${i} floats above bridge`).toBeLessThan(0.025);
        expect(overlap(string!, bridge!, 'x'), `Dong pipa string ${i} misses bridge`).toBeGreaterThan(0);
        expect(gap(string!, nut!, 'y'), `Dong pipa string ${i} stops before nut`).toBeLessThan(0.03);
        expect(overlap(string!, nut!, 'x'), `Dong pipa string ${i} misses nut`).toBeGreaterThan(0);
        expect(gap(string!, pegs!, 'y'), `Dong pipa string ${i} stops before pegs`).toBeLessThan(0.03);
        expect(gap(string!, tail!, 'y'), `Dong pipa string ${i} misses tailpiece`).toBeLessThan(0.03);
      }
    }
  });

  it('keeps dutar low and high strings on bridge, nut, pegs and tailpiece', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'uyghur-dutar')!;
    for (const input of [{}, { body: 'gourd', frets: 'eighteen' }] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const pegs = mergedBox(parts, (name) => name === 'tuning_pegs');
      const tail = mergedBox(parts, (name) => name === 'tailpiece');
      expect(root.userData.courseLayout).toEqual({ courses: 2, stringsPerCourse: 1, totalStrings: 2 });
      expect(bridge, 'dutar bridge').toBeDefined();
      expect(nut, 'dutar nut').toBeDefined();
      expect(pegs, 'dutar tuning pegs').toBeDefined();
      expect(tail, 'dutar tailpiece').toBeDefined();
      for (const name of ['string_low', 'string_high']) {
        const string = mergedBox(parts, (part) => part === name || part.startsWith(`${name}_`));
        expect(string, `dutar ${name}`).toBeDefined();
        expect(gap(string!, bridge!, 'z'), `dutar ${name} floats above bridge`).toBeLessThan(0.025);
        expect(overlap(string!, bridge!, 'x'), `dutar ${name} misses bridge`).toBeGreaterThan(0);
        expect(gap(string!, nut!, 'y'), `dutar ${name} stops before nut`).toBeLessThan(0.03);
        expect(overlap(string!, nut!, 'x'), `dutar ${name} misses nut`).toBeGreaterThan(0);
        expect(gap(string!, pegs!, 'y'), `dutar ${name} stops before pegs`).toBeLessThan(0.03);
        expect(gap(string!, tail!, 'y'), `dutar ${name} misses tailpiece`).toBeLessThan(0.03);
      }
    }
  });

  it('keeps Tibetan lute three paired courses on bridge, nut, pegs and tailpiece', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'tibetan-lute')!;
    for (const input of [{}, { head: 'plain' }, { soundbox: 0.48, skin: 'python' }] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const strings = mergedBox(parts, (name) => name === 'strings');
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const pegs = mergedBox(parts, (name) => name === 'pegs');
      const tail = mergedBox(parts, (name) => name === 'tailpiece');
      expect(root.userData.courseLayout).toEqual({ courses: 3, stringsPerCourse: 2, totalStrings: 6 });
      expect(strings, 'tibetan lute six strings').toBeDefined();
      expect(bridge, 'tibetan lute bridge').toBeDefined();
      expect(nut, 'tibetan lute nut').toBeDefined();
      expect(pegs, 'tibetan lute shafts').toBeDefined();
      expect(tail, 'tibetan lute tailpiece').toBeDefined();
      expect(gap(strings!, bridge!, 'z'), 'tibetan lute strings float above bridge').toBeLessThan(0.025);
      expect(overlap(strings!, bridge!, 'x'), 'tibetan lute strings miss bridge').toBeGreaterThan(0);
      expect(gap(strings!, nut!, 'y'), 'tibetan lute strings stop before nut').toBeLessThan(0.025);
      expect(overlap(strings!, nut!, 'x'), 'tibetan lute strings miss nut').toBeGreaterThan(0);
      expect(gap(strings!, pegs!, 'y'), 'tibetan lute strings stop before pegs').toBeLessThan(0.03);
      expect(gap(strings!, tail!, 'y'), 'tibetan lute strings miss tailpiece').toBeLessThan(0.03);
    }
  });

  it('keeps rawap melody and sympathetic strings on their full hardware route', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'rawap')!;
    for (const input of [{ resonators: 'four' }, { resonators: 'six' }] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const main = mergedBox(parts, (name) => name === 'main_string');
      const sympathy = mergedBox(parts, (name) => name === 'sympathetic_strings');
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const pegs = mergedBox(parts, (name) => name === 'pegs');
      const tail = mergedBox(parts, (name) => name === 'string_holder');
      const expectedTotal = input.resonators === 'six' ? 7 : 5;
      expect(root.userData.courseLayout).toEqual({
        courses: expectedTotal,
        stringsPerCourse: 1,
        totalStrings: expectedTotal,
        melodyStrings: 1,
        sympatheticStrings: expectedTotal - 1,
      });
      expect(main, 'rawap melody string').toBeDefined();
      expect(sympathy, 'rawap sympathetic strings').toBeDefined();
      expect(bridge, 'rawap bridge').toBeDefined();
      expect(nut, 'rawap nut').toBeDefined();
      expect(pegs, 'rawap tuning pegs').toBeDefined();
      expect(tail, 'rawap tail holder').toBeDefined();
      for (const [label, strings] of [['melody', main!], ['sympathetic', sympathy!]] as const) {
        expect(gap(strings, bridge!, 'z'), `rawap ${label} strings float above bridge`).toBeLessThan(0.025);
        expect(overlap(strings, bridge!, 'x'), `rawap ${label} strings miss bridge`).toBeGreaterThan(0);
        expect(gap(strings, nut!, 'y'), `rawap ${label} strings stop before nut`).toBeLessThan(0.025);
        expect(overlap(strings, nut!, 'x'), `rawap ${label} strings miss nut`).toBeGreaterThan(0);
        expect(gap(strings, pegs!, 'y'), `rawap ${label} strings stop before pegs`).toBeLessThan(0.03);
        expect(gap(strings, tail!, 'y'), `rawap ${label} strings miss tail holder`).toBeLessThan(0.03);
      }
    }
  });


  it('keeps khushtar melody and sympathetic strings on their full route', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'uyghur-khushtar')!;
    for (const input of [
      { mainStrings: 'two', sympatheticStrings: 'seven' },
      {},
      { mainStrings: 'four', sympatheticStrings: 'eleven' },
      { mainStrings: 'four', sympatheticStrings: 'none' },
    ] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const main = mergedBox(parts, (name) => name === 'main_strings');
      const sympathy = mergedBox(parts, (name) => name === 'sympathetic_strings');
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const guide = mergedBox(parts, (name) => name === 'sympathetic_bridge');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const pegs = mergedBox(parts, (name) => name === 'tuning_pegs');
      const tail = mergedBox(parts, (name) => name === 'tailpiece');
      const bow = mergedBox(parts, (name) => name === 'bow_hair');
      const mainCount = input.mainStrings === 'two' ? 2 : 4;
      const sympathyCount = input.sympatheticStrings === 'none' ? 0 : input.sympatheticStrings === 'eleven' ? 11 : 7;
      expect(root.userData.courseLayout).toEqual({ courses: mainCount + sympathyCount, stringsPerCourse: 1, totalStrings: mainCount + sympathyCount, melodyStrings: mainCount, sympatheticStrings: sympathyCount });
      expect(main, 'khushtar melody strings').toBeDefined();
      expect(bridge, 'khushtar main bridge').toBeDefined();
      expect(nut, 'khushtar nut').toBeDefined();
      expect(pegs, 'khushtar main pegs').toBeDefined();
      expect(tail, 'khushtar tailpiece').toBeDefined();
      expect(bow, 'khushtar bow hair').toBeDefined();
      expect(gap(main!, bridge!, 'z'), 'khushtar melody strings float above bridge').toBeLessThan(0.025);
      expect(overlap(main!, bridge!, 'x'), 'khushtar melody strings miss bridge').toBeGreaterThan(0);
      expect(gap(main!, nut!, 'y'), 'khushtar melody strings stop before nut').toBeLessThan(0.025);
      expect(overlap(main!, nut!, 'x'), 'khushtar melody strings miss nut').toBeGreaterThan(0);
      expect(gap(main!, pegs!, 'y'), 'khushtar melody strings stop before pegs').toBeLessThan(0.03);
      expect(gap(main!, tail!, 'y'), 'khushtar melody strings miss tailpiece').toBeLessThan(0.03);
      expect(overlap(main!, bow!, 'y'), 'khushtar bow misses melody span').toBeGreaterThan(0);
      if (input.sympatheticStrings !== 'none') {
        const sympatheticPegs = mergedBox(parts, (name) => name === 'sympathetic_pegs');
        const anchors = mergedBox(parts, (name) => name === 'tail_anchor');
        expect(sympathy, 'khushtar sympathetic strings').toBeDefined();
        expect(guide, 'khushtar sympathetic bridge').toBeDefined();
        expect(sympatheticPegs, 'khushtar sympathetic pegs').toBeDefined();
        expect(anchors, 'khushtar tail anchors').toBeDefined();
        expect(gap(sympathy!, guide!, 'z'), 'khushtar sympathetic strings float above guide').toBeLessThan(0.025);
        expect(overlap(sympathy!, guide!, 'x'), 'khushtar sympathetic strings miss guide').toBeGreaterThan(0);
        expect(gap(sympathy!, nut!, 'y'), 'khushtar sympathetic strings stop before nut').toBeLessThan(0.025);
        expect(gap(sympathy!, sympatheticPegs!, 'y'), 'khushtar sympathetic strings stop before pegs').toBeLessThan(0.03);
        expect(gap(sympathy!, anchors!, 'y'), 'khushtar sympathetic strings miss tail anchors').toBeLessThan(0.03);
      }
    }
  });

  it('keeps qalun paired strings on the horizontal nut, bridge and tail posts', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'uyghur-qalun')!;
    for (const input of [{ courses: 'sixteen' }, { courses: 'eighteen' }] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const strings = mergedBox(parts, (name) => name === 'strings');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const pegs = mergedBox(parts, (name) => name === 'tuning_pegs');
      const tail = mergedBox(parts, (name) => name === 'tail_anchors' || name === 'tail_posts');
      const courses = input.courses === 'eighteen' ? 18 : 16;
      expect(root.userData.courseLayout).toEqual({ courses, stringsPerCourse: 2, totalStrings: courses * 2 });
      expect(strings, 'qalun strings').toBeDefined();
      expect(nut, 'qalun nut').toBeDefined();
      expect(bridge, 'qalun bridge').toBeDefined();
      expect(pegs, 'qalun tuning pegs').toBeDefined();
      expect(tail, 'qalun tail posts').toBeDefined();
      expect(gap(strings!, nut!, 'y'), 'qalun strings float above nut').toBeLessThan(0.03);
      expect(gap(strings!, bridge!, 'y'), 'qalun strings float above bridge').toBeLessThan(0.03);
      expect(gap(strings!, pegs!, 'y'), 'qalun strings miss left tuning pegs').toBeLessThan(0.03);
      expect(gap(strings!, tail!, 'y'), 'qalun strings miss right tail posts').toBeLessThan(0.03);
      expect(overlap(strings!, nut!, 'z'), 'qalun strings miss nut width').toBeGreaterThan(0);
      expect(overlap(strings!, bridge!, 'z'), 'qalun strings miss bridge width').toBeGreaterThan(0);
      expect(overlap(strings!, tail!, 'z'), 'qalun strings miss tail posts').toBeGreaterThan(0);
      expect(overlap(strings!, pegs!, 'z'), 'qalun strings miss tuning peg bank').toBeGreaterThan(0);
    }
  });

  it('keeps aijieke melody and sympathetic strings on separate hardware routes', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'uyghur-aijieke')!;
    for (const input of [
      { mainStrings: 'one', sympatheticStrings: 'six' },
      {},
      { mainStrings: 'three', sympatheticStrings: 'twelve' },
    ] as const) {
      const root = asset.createAsset(input);
      const parts = meshes(root);
      const main = mergedBox(parts, (name) => name === 'main_strings');
      const sympathy = mergedBox(parts, (name) => name === 'sympathetic_strings');
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const guide = mergedBox(parts, (name) => name === 'sympathetic_bridge');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const pegs = mergedBox(parts, (name) => name === 'tuning_pegs');
      const sympatheticPegs = mergedBox(parts, (name) => name === 'sympathetic_pegs');
      const tail = mergedBox(parts, (name) => name === 'tailpiece');
      const anchors = mergedBox(parts, (name) => name === 'tail_anchor');
      const bow = mergedBox(parts, (name) => name === 'bow_hair');
      const mainCount = input.mainStrings === 'one' ? 1 : input.mainStrings === 'three' ? 3 : 2;
      const sympathyCount = input.sympatheticStrings === 'six' ? 6 : input.sympatheticStrings === 'twelve' ? 12 : 8;
      expect(root.userData.courseLayout).toEqual({ courses: mainCount + sympathyCount, stringsPerCourse: 1, totalStrings: mainCount + sympathyCount, melodyStrings: mainCount, sympatheticStrings: sympathyCount });
      expect(main, 'aijieke melody strings').toBeDefined();
      expect(sympathy, 'aijieke sympathetic strings').toBeDefined();
      expect(bridge, 'aijieke main bridge').toBeDefined();
      expect(guide, 'aijieke sympathetic bridge').toBeDefined();
      expect(nut, 'aijieke nut').toBeDefined();
      expect(pegs, 'aijieke melody pegs').toBeDefined();
      expect(sympatheticPegs, 'aijieke sympathetic pegs').toBeDefined();
      expect(tail, 'aijieke tailpiece').toBeDefined();
      expect(anchors, 'aijieke tail anchors').toBeDefined();
      expect(bow, 'aijieke bow hair').toBeDefined();
      for (const [label, strings] of [['melody', main!], ['sympathetic', sympathy!]] as const) {
        const support = label === 'melody' ? bridge! : guide!;
        const hardware = label === 'melody' ? pegs! : sympatheticPegs!;
        expect(gap(strings, support, 'z'), `aijieke ${label} strings float above bridge`).toBeLessThan(0.025);
        expect(overlap(strings, support, 'x'), `aijieke ${label} strings miss bridge`).toBeGreaterThan(0);
        expect(gap(strings, nut!, 'y'), `aijieke ${label} strings stop before nut`).toBeLessThan(0.025);
        expect(overlap(strings, nut!, 'x'), `aijieke ${label} strings miss nut`).toBeGreaterThan(0);
        expect(gap(strings, hardware, 'y'), `aijieke ${label} strings stop before pegs`).toBeLessThan(0.03);
        expect(gap(strings, tail!, 'y'), `aijieke ${label} strings miss tailpiece`).toBeLessThan(0.03);
      }
      expect(gap(sympathy!, anchors!, 'y'), 'aijieke sympathetic strings miss tail anchors').toBeLessThan(0.03);
      expect(overlap(main!, bow!, 'y'), 'aijieke bow misses melody span').toBeGreaterThan(0);
      expect(overlap(main!, bow!, 'x'), 'aijieke bow is not between melody strings').toBeGreaterThan(0);
    }
  });

  it('keeps tanbur five-string courses on bridge, nut, pegs and tail pins', () => {
    const asset = assets.find((candidate) => candidate.meta.id === 'uyghur-tanbur')!;
    for (const input of [{ frets: 'twentySix' }, {}, { frets: 'thirty' }] as const) {
      const parts = meshes(asset.createAsset(input));
      const strings = mergedBox(parts, (name) => name === 'strings');
      const bridge = mergedBox(parts, (name) => name === 'bridge');
      const nut = mergedBox(parts, (name) => name === 'nut');
      const pegs = mergedBox(parts, (name) => name === 'tuning_pegs');
      const tail = mergedBox(parts, (name) => name === 'tail_pins');
      expect(strings, 'tanbur strings').toBeDefined();
      expect(bridge, 'tanbur bridge').toBeDefined();
      expect(nut, 'tanbur nut').toBeDefined();
      expect(pegs, 'tanbur tuning pegs').toBeDefined();
      expect(tail, 'tanbur tail pins').toBeDefined();
      expect(gap(strings!, bridge!, 'z'), 'tanbur strings float above bridge').toBeLessThan(0.025);
      expect(overlap(strings!, bridge!, 'x'), 'tanbur strings miss bridge').toBeGreaterThan(0);
      expect(gap(strings!, nut!, 'y'), 'tanbur strings stop before nut').toBeLessThan(0.025);
      expect(overlap(strings!, nut!, 'x'), 'tanbur strings miss nut').toBeGreaterThan(0);
      expect(gap(strings!, pegs!, 'y'), 'tanbur strings stop before pegs').toBeLessThan(0.03);
      expect(gap(strings!, tail!, 'y'), 'tanbur strings miss tail pins').toBeLessThan(0.03);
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
      if (id === 'uyghur-qalun') expect(overlap(surface, bridge, 'y'), `${id} bridge misses horizontal surface thickness`).toBeGreaterThan(0);
      else expect(overlap(surface, bridge, 'y'), `${id} bridge misses surface length`).toBeGreaterThan(0);
    }
  });
});

describe('Jing monochord string path', () => {
  const build = (input: Record<string, string | number | boolean> = {}) => {
    const root = assets.find(a => a.meta.id === 'jing-monochord')!.createAsset(input);
    return (name: string) => root.getObjectByName(name) as Mesh;
  };

  it('matches the measured box and stands on its two ends', () => {
    const box = build()('soundbox'), size = new Box3().setFromObject(box).getSize(new Vector3());
    expect(size.x).toBeCloseTo(1.01, 2);
    expect(size.z).toBeCloseTo(.125, 2);
    const bounds = new Box3().setFromObject(box), mid = bounds.getCenter(new Vector3());
    const under = (x: number) => new Raycaster(new Vector3(x, -.05, mid.z + .01), new Vector3(0, 1, 0)).intersectObject(box)[0]!.point.y;
    expect(under(mid.x)).toBeGreaterThan(.01);
    for (const x of [bounds.min.x + .06, bounds.max.x - .1]) expect(under(x)).toBeCloseTo(0, 5);
  });

  it('leaves the split bamboo open underneath', () => {
    const tube = build({ body: 'bamboo' })('soundbox');
    const mid = new Box3().setFromObject(tube).getCenter(new Vector3());
    const hit = new Raycaster(new Vector3(mid.x, -.05, mid.z + .005), new Vector3(0, 1, 0)).intersectObject(tube)[0]!;
    expect(hit.point.y).toBeGreaterThan(.055);
  });

  it.each(['wood', 'bamboo'])('ties both ends and seats the bridge on the %s body', body => {
    for (const length of [.8, 1.05, 1.2]) {
      const root = assets.find(a => a.meta.id === 'jing-monochord')!.createAsset({ body, length });
      const part = (name: string) => root.getObjectByName(name) as Mesh;
      const string = part('string'), bridge = part('bridge');
      for (const name of ['rod', 'string_tie', 'bridge', 'tuning_peg']) {
        expect(touches(string, part(name)), name).toBe(true);
      }
      expect(touches(bridge, part(body === 'wood' ? 'top_board' : 'soundbox'))).toBe(true);
      const eye = new Box3().setFromObject(part('string_hole')).getCenter(new Vector3());
      const top = new Box3().setFromObject(bridge).max;
      const tie = new Box3().setFromObject(part('string_tie')).getCenter(new Vector3());
      expect(tie.x).toBeLessThan(top.x);
      expect(top.x).toBeLessThan(eye.x);
      expect(top.y).toBeLessThan(tie.y);
      expect(top.y).toBeGreaterThan(eye.y + .01);
      const down = new Raycaster(eye.clone().add(new Vector3(0, .01, 0)), new Vector3(0, -1, 0), 0, .025);
      const deck = body === 'wood' ? [part('top_board'), part('tail_cap'), part('soundbox')] : [part('soundbox')];
      expect(down.intersectObjects(deck)).toHaveLength(0);
      expect(down.intersectObject(string).length).toBeGreaterThan(0);
    }
  });
});
