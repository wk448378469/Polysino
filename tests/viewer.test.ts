import { existsSync, readFileSync } from 'node:fs';
import { Box3, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { assets, ethnicGroups, getAsset } from '@polysino/assets';
import { collection, matches } from '../packages/viewer/src/catalog.ts';
import { composition, viewDirection } from '../packages/viewer/src/composition.ts';
import { firstPhoto, sourceLinks } from '../packages/viewer/src/references.ts';

describe('collection', () => {
  it('includes every model once and makes every ethnic tag discoverable', () => {
    expect(new Set(collection.map(a => a.meta.id)).size).toBe(assets.length);
    for (const [group, label] of Object.entries(ethnicGroups)) {
      const items = collection.filter(a => matches(a, '', group, ''));
      expect(items.length).toBeGreaterThan(0);
      for (const a of items) {
        expect(matches(a, label.zh, '', '')).toBe(true);
        expect(matches(a, label.en, '', '')).toBe(true);
      }
    }
    expect(matches(getAsset('lusheng')!, '芦笙', 'dong', 'instruments')).toBe(true);
    expect(matches(getAsset('hulusi')!, "De'ang 葫芦", 'achang', 'instruments')).toBe(true);
    expect(matches(getAsset('hulusi')!, 'Dai', 'dai', 'architecture')).toBe(false);
    expect(matches(getAsset('ger')!, '蒙古包', 'dong', '')).toBe(false);
  });

  it('pairs displayed reference photos with the credits in their own notes', () => {
    for (const { meta } of assets) {
      const folder = new URL('../packages/assets/' + meta.category + '/' + meta.id + '/', import.meta.url);
      const text = readFileSync(new URL('culture.md', folder), 'utf8');
      if (!text.includes('| `refs/01-')) continue;
      const photo = firstPhoto(text);
      expect(photo, meta.id).toBeDefined();
      expect(existsSync(new URL(photo!.file, folder))).toBe(true);
      expect(photo!.author && photo!.license && photo!.href).toBeTruthy();
    }
  });

  it('keeps a culture note for every published asset', () => {
    for (const { meta } of assets) {
      const folder = new URL('../packages/assets/' + meta.category + '/' + meta.id + '/', import.meta.url);
      expect(existsSync(new URL('culture.md', folder)), meta.id).toBe(true);
    }
  });

  it('extracts every external source link from culture notes', () => {
    for (const { meta } of assets) {
      const folder = new URL('../packages/assets/' + meta.category + '/' + meta.id + '/', import.meta.url);
      const text = readFileSync(new URL('culture.md', folder), 'utf8');
      const bibliography = text.split('## 来源')[1]?.split('\n## ')[0] ?? '';
      const urls = [...bibliography.matchAll(/https?:\/\/[^ >)]+/g)];
      const links = sourceLinks(text);
      expect(links.length, meta.id).toBe(urls.length);
      expect(links.every(link => /^https?:\/\//.test(link.href)), meta.id).toBe(true);
      expect(links.every(link => link.title.length > 0), meta.id).toBe(true);
    }
  });

  it('keeps every published category represented in the collection', () => {
    const categories = new Set(collection.map(asset => asset.meta.category));
    expect(categories).toEqual(new Set(assets.map(asset => asset.meta.category)));
    expect(categories.has('clothing')).toBe(true);
    expect(categories.has('dwellings')).toBe(true);
    expect(categories.has('household')).toBe(true);
  });
});

describe('initial camera', () => {
  it.each([.65, 1.5, 3])('centers every model inside the frame at aspect %s', aspect => {
    for (const asset of assets) {
      const model = asset.createAsset();
      const size = new Box3().setFromObject(model).getSize(new Vector3());
      const dir = viewDirection(asset.meta.id, size);
      const camera = new PerspectiveCamera(29, aspect);
      const { target, distance } = composition(model, camera, dir, .82);
      camera.position.copy(target).addScaledVector(dir, distance);
      camera.near = distance * .002;
      camera.far = distance * 30;
      camera.updateProjectionMatrix();
      camera.lookAt(target);
      camera.updateMatrixWorld();
      const extent = new Box3();
      const point = new Vector3();
      model.traverse(node => {
        if (!(node instanceof Mesh)) return;
        const pos = node.geometry.getAttribute('position');
        for (let i = 0; i < pos.count; i++) {
          extent.expandByPoint(point.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld).project(camera));
        }
      });
      const { min, max } = extent;
      expect(Math.max(-min.x, -min.y, max.x, max.y), asset.meta.id).toBeCloseTo(.82, 5);
      expect(Math.max(-min.z, max.z)).toBeLessThan(1);
    }
  });
});

describe('new textile assets', () => {
  it('keeps doppa panels and optional details semantic', () => {
    const asset = getAsset('uyghur-doppa')!;
    const plain = asset.createAsset({ embroidery: false, beads: false });
    const detailed = asset.createAsset({ embroidery: true, beads: true, pattern: 'flower' });
    const names = (root: Mesh['parent']) => {
      const out: string[] = [];
      root?.traverse(object => { if (object instanceof Mesh) out.push(object.name); });
      return out;
    };
    expect(names(plain)).toEqual(expect.arrayContaining(['panel_front', 'panel_back', 'panel_left', 'panel_right', 'crown_top']));
    expect(names(plain)).not.toContain('embroidery_front');
    expect(names(detailed)).toEqual(expect.arrayContaining(['embroidery_front', 'embroidery_back', 'embroidery_crown', 'edge_beads']));
  });

  it('keeps flower felt motifs above the felt ground', () => {
    const asset = getAsset('uyghur-flower-felt')!;
    const root = asset.createAsset({ pattern: 'panel', border: true, fringe: true });
    const parts = new Map<string, Box3>();
    root.traverse(object => {
      if (object instanceof Mesh) parts.set(object.name, new Box3().setFromObject(object));
    });
    expect(parts.get('felt_base')).toBeDefined();
    expect(parts.get('border_front')).toBeDefined();
    expect(parts.get('central_motif')).toBeDefined();
    expect(parts.get('corner_motifs')).toBeDefined();
    expect(parts.get('fringe_front_back')).toBeDefined();
    expect(parts.get('central_motif')!.min.y).toBeGreaterThan(parts.get('felt_base')!.max.y - 0.001);
    expect(parts.get('corner_motifs')!.min.y).toBeGreaterThan(parts.get('felt_base')!.max.y - 0.001);
  });

  it('keeps the aywan house spatial parts separate', () => {
    const asset = getAsset('uyghur-aywan-house')!;
    const open = asset.createAsset({ grapeTrellis: false, supa: false });
    const shaded = asset.createAsset({ grapeTrellis: true, supa: true, aywan: 'deep' });
    const names = (root: Mesh['parent']) => {
      const out: string[] = [];
      root?.traverse(object => { if (object instanceof Mesh) out.push(object.name); });
      return out;
    };
    expect(names(open)).toEqual(expect.arrayContaining(['courtyard_walls', 'aywan_columns', 'aywan_beam', 'aywan_rafters']));
    expect(names(open)).not.toContain('grape_trellis');
    expect(names(open)).not.toContain('supa_platform');
    expect(names(shaded)).toEqual(expect.arrayContaining(['grape_trellis', 'supa_platform', 'supa_edge']));
  });

  it('keeps syrmak inlay, border, and fringe parts separate', () => {
    const asset = getAsset('kazakh-syrmak-felt')!;
    const root = asset.createAsset({ pattern: 'horn', border: true, fringe: true });
    const names: string[] = [];
    root.traverse(object => { if (object instanceof Mesh) names.push(object.name); });
    expect(names).toEqual(expect.arrayContaining(['felt_ground', 'border_front', 'border_back', 'central_inlay', 'corner_inlays', 'stitched_cords', 'fringe']));
  });
});

describe('new clothing assets', () => {
  it('keeps the deel closure, cuffs, riding slits, and sash semantic', () => {
    const asset = getAsset('mongolian-deel')!;
    const plain = asset.createAsset({ trimStyle: 'plain', sash: false });
    const dressed = asset.createAsset({ trimStyle: 'gold', sash: true });
    const names = (root: Mesh['parent']) => {
      const out: string[] = [];
      root?.traverse(object => { if (object instanceof Mesh) out.push(object.name); });
      return out;
    };
    expect(names(plain)).toEqual(expect.arrayContaining([
      'deel_body', 'high_collar', 'right_lapel', 'sleeve_left', 'sleeve_right',
      'cuff_left', 'cuff_right', 'side_slit_left', 'side_slit_right',
    ]));
    expect(names(plain)).not.toContain('waist_sash');
    expect(names(dressed)).toEqual(expect.arrayContaining(['hem_trim', 'waist_sash', 'sash_knot', 'sash_tail']));
  });
});
