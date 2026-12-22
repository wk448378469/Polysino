import { existsSync, readFileSync } from 'node:fs';
import { Box3, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { assets, ethnicGroups, getAsset } from '@polysino/assets';
import { collection, matches } from '../packages/viewer/src/catalog.ts';
import { composition, detailView, viewDirection } from '../packages/viewer/src/composition.ts';
import { introduction } from '../packages/viewer/src/labels.ts';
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

  it.each(['li', 'she', 'yi', 'dai', 'mongol'])('matches the exact English name of %s as a people', group => {
    const query = ethnicGroups[group]!.en.toUpperCase();
    expect(collection.filter(a => matches(a, query, '', ''))).toEqual(collection.filter(a => a.meta.ethnicGroups.includes(group)));
  });

  it('combines a people with material, location and category queries', () => {
    expect(matches(getAsset('li-tube-skirt')!, 'Li 海南', '', 'clothing')).toBe(true);
    expect(matches(getAsset('she-bamboo-hat')!, 'She 竹编', 'she', 'clothing')).toBe(true);
    expect(matches(getAsset('li-tube-skirt')!, 'She', 'li', '')).toBe(false);
    expect(matches(getAsset('morin-khuur')!, 'Mongolian', '', '')).toBe(true);
  });

  it.each([
    ['qiang-watchtower', { ladder: false }, '二层', 'second level'],
    ['tajik-eagle-flute', { set: 'single' }, '一支', 'single flute'],
    ['tao-plank-boat', { painted: false }, '白船', 'plain white'],
    ['tujia-brocade', { pattern: 'diamonds' }, '菱纹', 'Nested diamonds'],
    ['baoan-knife', { handle: 'horn' }, '一整块牛角', 'piece of horn'],
    ['dai-bamboo-house', { deck: false }, '前廊', 'covered porch'],
    ['dong-drum-tower', { hearth: false }, '长鼓', 'drum'],
    ['she-bamboo-hat', { trim: 'none' }, '笠腔', 'hollow'],
    ['she-bamboo-hat', { trim: 'ties' }, '绸带', 'ribbons'],
    ['li-tube-skirt', { figures: false }, '素色', 'plain'],
    ['li-tube-skirt', { drape: 0 }, '平铺', 'flat'],
    ['li-tube-skirt', { drape: 1 }, '裙口', 'open waist'],
    ['jingxi-ball', { sideTassels: false }, '底穗', 'single tassel'],
    ['yengisar-pottery-jar', { lid: false }, '内壁', 'chamber'],
    ['yengisar-pottery-jar', { glazed: false }, '素陶', 'bare clay'],
    ['tibetan-wooden-bowl', { silverRim: true }, '银边', 'silver'],
    ['tibetan-wooden-bowl', { grain: false }, '浅凹', 'recess'],
    ['miao-silver-bracelet', { weave: 'plain' }, '素面', 'smooth'],
    ['miao-silver-collar', { coils: 1 }, '一根', 'single'],
    ['miao-silver-collar', { pendant: 'bell' }, '小铃', 'bell'],
    ['yi-lacquer-dish', { painted: false }, '黑漆', 'black'],
  ] as const)('describes the displayed variation of %s in both languages', (id, values, zh, en) => {
    const asset = getAsset(id)!;
    expect(introduction(asset, 'zh', values)).toContain(zh);
    expect(introduction(asset, 'en', values)).toContain(en);
    expect(introduction(asset, 'zh', values)).not.toBe(introduction(asset, 'zh'));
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
      const urls = bibliography.match(/https?:\/\//g) ?? [];
      const links = sourceLinks(text);
      expect(links.length, meta.id).toBeGreaterThan(0);
      expect(links.length, meta.id).toBe(urls.length);
      for (const { href } of links) {
        expect(['http:', 'https:'], meta.id).toContain(new URL(href).protocol);
        expect(bibliography.includes('<' + href + '>') || bibliography.includes('](' + href + ')'), href).toBe(true);
      }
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

describe('detail camera', () => {
  it('centres a visible surface at the picked point without changing the view angle', () => {
    const model = getAsset('li-tube-skirt')!.createAsset();
    const camera = new PerspectiveCamera(29, 1, .001, 10);
    camera.position.set(0, .16, 1);
    const detail = detailView(model, camera, .24, .34, 1)!;
    expect(detail.target.z).toBeGreaterThan(0);
    const picked = detail.target.clone().project(camera);
    expect(picked.x).toBeCloseTo(.24, 5);
    expect(picked.y).toBeCloseTo(.34, 5);
    expect(detail.position.distanceTo(detail.target)).toBeCloseTo(1 / 3, 5);
    camera.position.copy(detail.position);
    camera.updateMatrixWorld();
    const centered = detail.target.clone().project(camera);
    expect(Math.hypot(centered.x, centered.y)).toBeLessThan(1e-6);
    expect(detailView(model, camera, 0, 0, 1)!.position.distanceTo(detail.target)).toBeLessThan(.2);
  });

  it('returns no detail for the background or an opening', () => {
    const skirt = getAsset('li-tube-skirt')!.createAsset({ drape: 1 });
    const camera = new PerspectiveCamera(29, 1, .001, 10);
    camera.position.set(0, 1, 0);
    camera.lookAt(0, 0, 0);
    expect(detailView(skirt, camera, 0, 0, 1)).toBeUndefined();
    expect(detailView(skirt, camera, .98, .96, 1)).toBeUndefined();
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

describe('garments and dwellings', () => {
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
});
