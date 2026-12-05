import type { Mesh } from 'three';
import { describe, expect, it } from 'vitest';
import { createAsset, heightAt } from '../packages/assets/terrain/steppe/index.ts';

const edge = (chunkX: number, side: 'west' | 'east') => {
  const g = createAsset({ chunkX, rocks: false, size: 16, resolution: 8 });
  const pos = (g.getObjectByName('ground') as Mesh).geometry.getAttribute('position');
  const x = side === 'west' ? -8 : 8;
  const pts = new Map<string, number>();
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(pos.getX(i) - x) < 1e-6) pts.set(pos.getZ(i).toFixed(4), pos.getY(i));
  }
  return pts;
};

describe('steppe terrain', () => {
  it('neighbouring chunks share their edge heights', () => {
    const east = edge(0, 'east');
    const west = edge(1, 'west');
    expect(east.size).toBe(9);
    for (const [z, y] of east) expect(west.get(z)).toBeCloseTo(y, 5);
  });

  it('heightAt matches the mesh', () => {
    const p = { size: 16, resolution: 8, rocks: false };
    const g = createAsset(p);
    const pos = (g.getObjectByName('ground') as Mesh).geometry.getAttribute('position');
    expect(heightAt(pos.getX(0), pos.getZ(0), p)).toBeCloseTo(pos.getY(0), 5);
  });
});
