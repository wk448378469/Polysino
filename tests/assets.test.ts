import { Box3, type Mesh, type Object3D } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { countTriangles, lintSchema, mergeAsset, resolveParams, toZoneMaterials, type AnyParamValues, type ParamSchema } from '@polysino/core';
import { assets, ethnicGroups } from '@polysino/assets';
import { invertedShells } from './mesh-assertions.ts';

const meshes = (root: Object3D) => {
  const out: Mesh[] = [];
  root.traverse((o) => (o as Mesh).isMesh && out.push(o as Mesh));
  return out;
};

const fingerprint = (root: Object3D) =>
  meshes(root).map((m) => [m.name, Array.from(m.geometry.getAttribute('position').array as Float32Array)]);

/**
 * Every combination of choice/toggle values, each at all-default, all-min and
 * all-max ranges (a full product over ranges would explode).
 */
function variants(schema: ParamSchema): AnyParamValues[] {
  let combos: AnyParamValues[] = [{}];
  for (const [key, def] of Object.entries(schema)) {
    const values = def.type === 'choice' ? def.options : def.type === 'toggle' ? [true, false] : null;
    if (!values) continue;
    combos = combos.flatMap((c) => values.map((v) => ({ ...c, [key]: v })));
  }
  const ranges = Object.entries(schema).filter(([, d]) => d.type === 'range') as [string, { min: number; max: number }][];
  if (!ranges.length) return combos;
  const lo = Object.fromEntries(ranges.map(([k, d]) => [k, d.min]));
  const hi = Object.fromEntries(ranges.map(([k, d]) => [k, d.max]));
  return combos.flatMap((c) => [c, { ...c, ...lo }, { ...c, ...hi }]);
}

// The tests are synchronous; yield between them so the worker can answer vitest
// (it gives up with "Timeout calling onTaskUpdate" after 60 s of silence).
afterEach(() => new Promise<void>((done) => setImmediate(done)));

describe.each(assets.map((a) => [a.meta.id, a] as const))('%s', (_id, asset) => {
  it('has a valid bilingual schema', () => {
    expect(lintSchema(asset.params)).toEqual([]);
    expect(asset.meta.name.zh && asset.meta.name.en).toBeTruthy();
  });

  it('winds every closed shell outward', () => {
    const options = Object.entries(asset.params).flatMap(([key, d]) =>
      (d.type === 'choice' ? d.options : d.type === 'toggle' ? [true, false] : []).map((v) => ({ [key]: v })));
    for (const input of [{}, ...options]) expect(invertedShells(asset.createAsset(input)), JSON.stringify(input)).toEqual([]);
  });

  it('is deterministic and createAsset() equals the defaults', () => {
    const defaults = Object.fromEntries(Object.entries(asset.params).map(([k, d]) => [k, d.default]));
    expect(fingerprint(asset.createAsset())).toEqual(fingerprint(asset.createAsset(defaults)));
  });

  it('content is Chinese + English; only nativeName holds the traditional script', () => {
    const { nativeName, ...rest } = asset.meta;
    if (nativeName !== undefined) expect(typeof nativeName).toBe('string');
    const content = JSON.stringify([rest, asset.params, Object.keys(asset.presets), asset.presetLabels]);
    expect(content).not.toMatch(/[Ѐ-ӿ]/); // no Cyrillic
    expect(content).not.toMatch(/[᠀-᢯]/); // traditional Mongolian only in nativeName
  });

  it('ethnic groups are registered', () => {
    expect(asset.meta.ethnicGroups.length).toBeGreaterThan(0);
    for (const g of asset.meta.ethnicGroups) expect(ethnicGroups[g]).toBeDefined();
  });

  it('sacred assets carry etiquette', () => {
    if (asset.meta.sacred) expect(asset.meta.etiquette?.zh && asset.meta.etiquette?.en).toBeTruthy();
  });

  it('rejects unknown params', () => {
    expect(() => asset.createAsset({ notAParam: 1 } as never)).toThrow(/unknown param/);
  });

  it('every preset has a bilingual label', () => {
    expect(Object.keys(asset.presetLabels).sort()).toEqual(Object.keys(asset.presets).sort());
    for (const l of Object.values(asset.presetLabels)) expect(l.zh && l.en).toBeTruthy();
  });

  it('presets resolve', () => {
    for (const preset of Object.values(asset.presets)) {
      expect(() => resolveParams(asset.params, preset)).not.toThrow();
    }
  });

  it.each(variants(asset.params).map((v) => [JSON.stringify(v), v]))('variant %s stays in contract', (_k, v) => {
    const g = asset.createAsset(v);
    expect(countTriangles(g)).toBeLessThan(asset.meta.triangleBudget);

    const ms = meshes(g);
    const names = ms.map((m) => m.name);
    expect(new Set(names).size).toBe(names.length);
    const zones = g.userData.zones as Record<string, string>;
    const material = ms[0]!.material;
    for (const m of ms) {
      expect(m.name).toMatch(/^[a-z][a-z0-9_]*$/);
      expect(zones[m.userData.zone]).toBeDefined();
      expect(m.material).toBe(material); // one shared material
      // Face normals must be unit length (no degenerate triangles).
      const n = m.geometry.getAttribute('normal');
      // One assertion per part: an expect() per vertex made the suite ten times slower.
      let bad = 0;
      for (let i = 0; i < n.count; i++) {
        if (!(Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1) < 1e-3)) bad++;
      }
      expect(bad, `${m.name}: vertices with a non-unit normal`).toBe(0);
    }

    // Origin at bottom-center: rests on y = 0, roughly centered on X.
    const bb = new Box3().setFromObject(g);
    expect(bb.min.y).toBeCloseTo(0, 3);
    // (relative tolerance: seeded scatter such as loose stones is not symmetric)
    expect(Math.abs(bb.min.x + bb.max.x) / 2).toBeLessThan(Math.max(0.05, 0.03 * (bb.max.x - bb.min.x)));
  });

  it('merges to one mesh and exports zone materials', () => {
    const g = asset.createAsset();
    const merged = mergeAsset(g);
    expect(countTriangles(merged)).toBe(countTriangles(g));
    expect(merged.userData.parts.length).toBe(meshes(g).length);

    const zoned = toZoneMaterials(g);
    const names = new Set(meshes(zoned).map((m) => (m.material as { name: string }).name));
    expect([...names].sort()).toEqual(Object.keys(g.userData.zones).filter((z) => names.has(z)).sort());
    expect(meshes(zoned).every((m) => !m.geometry.getAttribute('color'))).toBe(true);
  });
});
