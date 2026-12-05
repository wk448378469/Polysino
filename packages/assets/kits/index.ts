import { Group, Mesh } from 'three';
import type { Kit, Season } from '@polysino/core';
import { getAsset } from '../index.ts';
import { createAsset as createTerrain, heightAt } from '../terrain/steppe/index.ts';
import { steppeCamp } from './steppe-camp.ts';

export const kits: readonly Kit[] = [steppeCamp];

/**
 * Build a kit as one Group. `season` (and any other shared params passed in
 * `shared`) is applied to the terrain and to every asset that has that param.
 */
export function buildKit(kit: Kit, shared: { season?: Season } = {}): Group {
  const root = new Group();
  root.name = kit.id;
  const terrainParams = { ...kit.terrain, ...shared };
  const terrain = createTerrain(terrainParams as never);
  terrain.name = 'terrain';
  root.add(terrain);

  kit.placements.forEach((pl, i) => {
    const asset = getAsset(pl.asset);
    if (!asset) throw new Error(`kit ${kit.id}: unknown asset "${pl.asset}"`);
    const params: Record<string, unknown> = { ...pl.params };
    for (const [k, v] of Object.entries(shared)) if (k in asset.params && v !== undefined) params[k] = v;
    const g = asset.createAsset(params as never);
    g.name = `${pl.asset}_${i}`;
    const [x, z] = pl.at;
    // Sit on the lowest of a few nearby ground samples so nothing floats.
    const r = Math.max(0.5, asset.meta.dimensions[0] / 3);
    const ys = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].map(([dx, dz]) =>
      heightAt(x + dx!, z + dz!, terrainParams as never),
    );
    g.position.set(x, Math.min(...ys), z);
    g.rotation.y = pl.rotationY ?? 0;
    root.add(g);
  });
  root.traverse((o) => {
    if ((o as Mesh).isMesh) o.castShadow = o.receiveShadow = true;
  });
  return root;
}
