import { describe, expect, it } from 'vitest';
import { SEASONS } from '@polysino/core';
import { buildKit, kits } from '@polysino/assets/kits';

describe.each(kits.map((k) => [k.id, k] as const))('kit %s', (_id, kit) => {
  it.each(SEASONS)('builds in %s', (season) => {
    const g = buildKit(kit, { season });
    expect(g.children.length).toBe(kit.placements.length + 1);
    for (const child of g.children) {
      if (child.userData.params && 'season' in child.userData.params) {
        expect(child.userData.params.season).toBe(season);
      }
    }
  });
});
