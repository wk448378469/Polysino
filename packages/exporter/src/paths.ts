import { join, resolve } from 'node:path';
import type { AssetMeta } from '@polysino/core';

export const root = resolve(import.meta.dirname, '../../..');
/** Path of an asset's folder from the repository root. */
export const folder = (meta: AssetMeta) => `packages/assets/${meta.category}/${meta.id}`;
export const entry = (meta: AssetMeta) => join(root, folder(meta), 'index.ts');
