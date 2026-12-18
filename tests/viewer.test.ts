import { existsSync, readFileSync } from 'node:fs';
import { Box3, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { assets, ethnicGroups, getAsset } from '@polysino/assets';
import { collection, matches } from '../packages/viewer/src/catalog.ts';
import { composition, viewDirection } from '../packages/viewer/src/composition.ts';
import { firstPhoto } from '../packages/viewer/src/references.ts';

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
