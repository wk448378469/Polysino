import type { AssetModule } from '@polysino/core';
import * as ordosHeaddress from './adornment/ordos-headdress/index.ts';
import * as ger from './dwellings/ger/index.ts';
import * as tulga from './household/tulga/index.ts';
import * as sihu from './instruments/sihu/index.ts';
import * as morinKhuur from './instruments/morin-khuur/index.ts';
import * as tovshuur from './instruments/tovshuur/index.ts';
import * as ovoo from './ritual/ovoo/index.ts';
import * as sulde from './ritual/sulde/index.ts';
import * as mongolianKnife from './tools/mongolian-knife/index.ts';
import * as urga from './tools/urga/index.ts';
import * as leleCart from './vehicles/lele-cart/index.ts';
import * as milkTeaPot from './vessels/milk-tea-pot/index.ts';

/** Every published asset. Add new assets here (keep ids unique). */
export const assets: readonly AssetModule[] = [
  morinKhuur,
  tovshuur,
  sihu,
  ger,
  tulga,
  milkTeaPot,
  mongolianKnife,
  urga,
  ordosHeaddress,
  leleCart,
  ovoo,
  sulde,
] as unknown as AssetModule[];

export function getAsset(id: string): AssetModule | undefined {
  return assets.find((a) => a.meta.id === id);
}
