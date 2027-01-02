import type { Listing } from '@polysino/assets/search.ts';
import type { AssetModule } from '@polysino/core';
import objects from 'virtual:objects';
import { arrange } from './catalog.ts';

export const collection = arrange(objects);

const modules = import.meta.glob<AssetModule>('../../assets/*/*/index.ts');
/** The code of an object, fetched the first time it is needed. */
export const load = ({ meta }: Listing) => modules[`../../assets/${meta.category}/${meta.id}/index.ts`]!();
