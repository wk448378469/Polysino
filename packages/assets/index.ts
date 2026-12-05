import type { AssetModule } from '@polysino/core';
import * as ger from './dwellings/ger/index.ts';
import * as morinKhuur from './instruments/morin-khuur/index.ts';
import * as ovoo from './ritual/ovoo/index.ts';
import * as sulde from './ritual/sulde/index.ts';
import * as leleCart from './vehicles/lele-cart/index.ts';

/** Every published asset. Add new assets here (keep ids unique). */
export const assets: readonly AssetModule[] = [
  morinKhuur,
  ger,
  leleCart,
  ovoo,
  sulde,
] as unknown as AssetModule[];

export function getAsset(id: string): AssetModule | undefined {
  return assets.find((a) => a.meta.id === id);
}
