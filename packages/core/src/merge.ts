import { Group, Matrix4, Mesh, MeshStandardMaterial, type BufferGeometry, type Object3D } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function meshesOf(root: Object3D): Mesh[] {
  const out: Mesh[] = [];
  root.traverse((o) => {
    if ((o as Mesh).isMesh) out.push(o as Mesh);
  });
  return out;
}

export function countTriangles(root: Object3D): number {
  let n = 0;
  for (const m of meshesOf(root)) {
    const g = m.geometry;
    n += (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  }
  return n;
}

export interface MergedPart {
  name: string;
  zone: string;
  /** First vertex and vertex count inside the merged geometry. */
  start: number;
  count: number;
}

/**
 * Collapse every part into one mesh (one draw call). Part names and zones are
 * kept as vertex ranges in `mesh.userData.parts`.
 */
export function mergeAsset(root: Group): Mesh {
  root.updateMatrixWorld(true);
  const inverse = new Matrix4().copy(root.matrixWorld).invert();
  const geometries: BufferGeometry[] = [];
  const parts: MergedPart[] = [];
  let start = 0;
  let material: Mesh['material'] | undefined;
  for (const m of meshesOf(root)) {
    const g = m.geometry.clone().applyMatrix4(new Matrix4().multiplyMatrices(inverse, m.matrixWorld));
    const count = g.getAttribute('position').count;
    parts.push({ name: m.name, zone: String(m.userData.zone), start, count });
    start += count;
    geometries.push(g);
    material ??= m.material;
  }
  const merged = mergeGeometries(geometries, false);
  if (!merged) throw new Error('mergeAsset: incompatible part geometries');
  geometries.forEach((g) => g.dispose());
  const mesh = new Mesh(merged, material);
  mesh.name = root.name;
  mesh.userData = { ...root.userData, parts };
  return mesh;
}

/**
 * Clone the asset with one named material per color zone and vertex colors
 * removed. Unity/Unreal ignore glTF COLOR_0, so this is the form to export for
 * engines (and the input for FBX/USD conversion).
 */
export function toZoneMaterials(root: Group): Group {
  const zones = (root.userData.zones ?? {}) as Record<string, string>;
  const materials = new Map<string, MeshStandardMaterial>();
  const clone = root.clone(true);
  for (const m of meshesOf(clone)) {
    const zone = String(m.userData.zone);
    let mat = materials.get(zone);
    if (!mat) {
      mat = new MeshStandardMaterial({
        name: zone,
        color: zones[zone] ?? '#ffffff',
        flatShading: true,
        roughness: 0.85,
        metalness: 0,
      });
      materials.set(zone, mat);
    }
    const g = m.geometry.clone();
    g.deleteAttribute('color');
    m.geometry = g;
    m.material = mat;
  }
  return clone;
}
