import './node-polyfills.ts';
import type { Group } from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mergeAsset, toZoneMaterials } from '@polysino/core';

/**
 * - `vertex-color`: named parts sharing one vertex-color material
 * - `merged`: the same in a single mesh (one draw call)
 * - `zones`: one named material per color zone, for Unity and Unreal (no COLOR_0)
 */
export const GLB_FORMATS = ['vertex-color', 'merged', 'zones'] as const;
export type GlbFormat = (typeof GLB_FORMATS)[number];

/** Encode an asset as a binary glTF file, in Node or the browser. */
export async function toGlb(group: Group, format: GlbFormat = 'vertex-color'): Promise<Uint8Array> {
  const root = format === 'zones' ? toZoneMaterials(group) : format === 'merged' ? mergeAsset(group) : group;
  return new Uint8Array(await new GLTFExporter().parseAsync(root, { binary: true }) as ArrayBuffer);
}
