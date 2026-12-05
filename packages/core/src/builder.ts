import {
  Box3,
  BufferAttribute,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  type BufferGeometry,
} from 'three';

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
 * Expects a non-indexed geometry; filters every attribute.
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
  for (const [name, attr] of Object.entries(g.attributes)) {
    const size = attr.itemSize;
    const out = new Float32Array(keep.length * 3 * size);
    keep.forEach((v, t) => {
      for (let k = 0; k < 3 * size; k++) out[t * 3 * size + k] = attr.array[v * size + k]!;
    });
    g.setAttribute(name, new BufferAttribute(out, size));
  }
  g.clearGroups();
}

/**
 * Bring a geometry into the shared asset format: non-indexed, face normals
 * (so flat shading survives export to engines that ignore `flatShading`),
 * no UVs, and a per-vertex color attribute.
 *
 * With `color === null` an existing `color` attribute is kept (e.g. terrain
 * painted per face); otherwise the whole part is filled with one color.
 */
export function paint(geometry: BufferGeometry, color: string | null, shade = 1): BufferGeometry {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  if (g !== geometry) geometry.dispose();
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  if (color === null && !g.getAttribute('color')) throw new Error('paint: no color attribute to keep');
  if (color !== null) g.deleteAttribute('color');
  dropDegenerateTriangles(g);
  g.computeVertexNormals();
  if (color === null) return g;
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
  /** Keep the geometry's own per-vertex `color` attribute (linear RGB). */
  keepColors?: boolean;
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
    const mesh = new Mesh(paint(geometry, opts.keepColors ? null : color, opts.shade), this.material);
    mesh.name = name;
    mesh.userData.zone = zone;
    this.group.add(mesh);
    return mesh;
  }

  /** Uniformly scale every part's geometry (keeps the root at identity). */
  scale(s: number): this {
    if (s !== 1) for (const c of this.group.children) (c as Mesh).geometry.scale(s, s, s);
    return this;
  }

  /**
   * Translate all parts so the footprint is centered on X/Z and (optionally)
   * the lowest point sits on y = 0. Returns the applied offset.
   */
  centerOnGround(opts: { x?: boolean; y?: boolean; z?: boolean } = {}): Vector3 {
    const box = new Box3();
    for (const c of this.group.children) {
      const g = (c as Mesh).geometry;
      g.computeBoundingBox();
      box.union(g.boundingBox!);
    }
    const center = box.getCenter(new Vector3());
    const off = new Vector3(
      opts.x === false ? 0 : -center.x,
      opts.y === false ? 0 : -box.min.y,
      opts.z === false ? 0 : -center.z,
    );
    for (const c of this.group.children) (c as Mesh).geometry.translate(off.x, off.y, off.z);
    return off;
  }

  finish(userData: Record<string, unknown> = {}): Group {
    Object.assign(this.group.userData, userData, { zones: { ...this.zones } });
    return this.group;
  }
}
