import { BufferAttribute, Color, Group, Mesh, MeshStandardMaterial, Vector3, type BufferGeometry } from 'three';

export function createAssetMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    name: 'polysino_vertex_color',
    vertexColors: true,
    flatShading: true,
    roughness: 0.85,
    metalness: 0,
  });
}

const _a = new Vector3();
const _b = new Vector3();
const _c = new Vector3();

/**
 * Remove zero-area triangles (e.g. from lathe profiles that touch the axis).
 * They have no valid face normal and only waste the triangle budget.
 */
function dropDegenerateTriangles(g: BufferGeometry): void {
  const pos = g.getAttribute('position');
  const keep: number[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    _a.fromBufferAttribute(pos, i);
    _b.fromBufferAttribute(pos, i + 1).sub(_a);
    _c.fromBufferAttribute(pos, i + 2).sub(_a);
    if (_b.cross(_c).lengthSq() > 1e-18) keep.push(i);
  }
  if (keep.length * 3 === pos.count) return;
  const out = new Float32Array(keep.length * 9);
  keep.forEach((v, t) => {
    for (let k = 0; k < 9; k++) out[t * 9 + k] = pos.array[v * 3 + k]!;
  });
  g.setAttribute('position', new BufferAttribute(out, 3));
  g.clearGroups();
}

/**
 * Bring a geometry into the shared asset format: non-indexed, face normals
 * (so flat shading survives export to engines that ignore `flatShading`),
 * no UVs, and a per-vertex color attribute.
 */
export function paint(geometry: BufferGeometry, color: string, shade = 1): BufferGeometry {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  if (g !== geometry) geometry.dispose();
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  dropDegenerateTriangles(g);
  g.computeVertexNormals();
  const c = new Color(color).multiplyScalar(shade);
  const n = g.getAttribute('position').count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new BufferAttribute(colors, 3));
  return g;
}

export interface AddOptions {
  /** Multiply the zone color (e.g. 0.8 for a shaded side). */
  shade?: number;
}

/**
 * Collects semantically named parts that all share one vertex-color material.
 * Each part belongs to exactly one color zone; zones become named materials on
 * engine export (see `toZoneMaterials`).
 */
export class AssetBuilder {
  readonly material = createAssetMaterial();
  readonly group: Group;
  private readonly zones: Record<string, string> = {};
  private readonly names = new Set<string>();

  constructor(name: string) {
    this.group = new Group();
    this.group.name = name;
  }

  zone(name: string, color: string): this {
    this.zones[name] = color;
    return this;
  }

  add(name: string, geometry: BufferGeometry, zone: string, opts: AddOptions = {}): Mesh {
    const color = this.zones[zone];
    if (!color) throw new Error(`zone "${zone}" not declared`);
    if (this.names.has(name)) throw new Error(`duplicate part name "${name}"`);
    this.names.add(name);
    const mesh = new Mesh(paint(geometry, color, opts.shade), this.material);
    mesh.name = name;
    mesh.userData.zone = zone;
    this.group.add(mesh);
    return mesh;
  }

  finish(userData: Record<string, unknown> = {}): Group {
    Object.assign(this.group.userData, userData, { zones: { ...this.zones } });
    return this.group;
  }
}
