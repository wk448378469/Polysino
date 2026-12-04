import type { AssetModule } from '@polysino/core';
import * as morinKhuur from './instruments/morin-khuur/index.ts';

/** Every published asset. Add new assets here (keep ids unique). */
export const assets: readonly AssetModule[] = [morinKhuur as unknown as AssetModule];

export function getAsset(id: string): AssetModule | undefined {
  return assets.find((a) => a.meta.id === id);
}
