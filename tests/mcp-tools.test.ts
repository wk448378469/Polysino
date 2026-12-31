import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { assets } from '@polysino/assets';
import { exportGlb, getModel, getVariant, searchModels } from '../packages/mcp/src/tools.ts';

let folder = '';
beforeAll(async () => { folder = await mkdtemp(join(tmpdir(), 'polysino-')); });
afterAll(() => rm(folder, { recursive: true }));

/** The JSON chunk at the start of a binary glTF file. */
function gltf(data: Buffer) {
  expect(data.toString('latin1', 0, 4)).toBe('glTF');
  return JSON.parse(data.toString('utf8', 20, 20 + data.readUInt32LE(12)));
}

describe('model search for agents', () => {
  it('finds models by word, people and category in both languages', () => {
    expect(searchModels({ limit: 200 }).total).toBe(assets.length);
    expect(searchModels({ query: '马头琴' }).models.map(m => m.id)).toEqual(['morin-khuur']);
    expect(searchModels({ people: '苗族', category: 'instruments', lang: 'zh' }).models.map(m => m.name)).toContain('芦笙');
    expect(searchModels({ people: 'Miao' }).models).toEqual(searchModels({ people: 'miao' }).models);
    expect(searchModels({ query: 'ovoo' }).models[0]).toMatchObject({ id: 'ovoo', sacred: true });
    expect(() => searchModels({ people: 'nobody' })).toThrow(/Unknown people/);
  });

  it('describes every model, and suggests ids for a wrong one', () => {
    for (const { meta, params } of assets) {
      const model = getModel({ id: meta.id });
      expect(Object.keys(model.params)).toEqual(Object.keys(params));
      if (meta.sacred) expect(model.etiquette).toBeTruthy();
    }
    expect(() => getModel({ id: 'drum-tower' })).toThrow(/dong-drum-tower/);
  });

  it('applies params over a preset and links to the result', () => {
    const v = getVariant({ id: 'ger', preset: 'redDoor', params: { walls: 8 } });
    expect(v.params).toMatchObject({ walls: 8 });
    expect(v.viewer).toContain('/ger/?walls=8&');
    expect(v.code).toContain("from 'polysino/ger'");
    expect(() => getVariant({ id: 'ger', params: { wall: 8 } })).toThrow(/unknown param "wall"/);
    expect(() => getVariant({ id: 'ger', preset: 'nope' })).toThrow(/Known: classic/);
  });
});

describe('GLB export for agents', () => {
  it('writes named parts, one mesh, or one material per color zone', async () => {
    const plain = await exportGlb({ id: 'morin-khuur', directory: folder });
    const file = gltf(await readFile(plain.file));
    expect(file.nodes.map((n: { name: string }) => n.name)).toContain('soundbox');
    expect(file.materials).toHaveLength(1);
    const merged = gltf(await readFile((await exportGlb({ id: 'morin-khuur', directory: folder, format: 'merged', filename: 'one.glb' })).file));
    expect(merged.meshes).toHaveLength(1);
    const zones = gltf(await readFile((await exportGlb({ id: 'morin-khuur', directory: folder, format: 'zones' })).file));
    expect(zones.materials.map((m: { name: string }) => m.name)).toContain('wood');
    expect(zones.meshes[0].primitives[0].attributes.COLOR_0).toBeUndefined();
  });

  it('never replaces a file or leaves the folder unless told to', async () => {
    await exportGlb({ id: 'ger', directory: folder });
    await expect(exportGlb({ id: 'ger', directory: folder })).rejects.toThrow(/already exists/);
    await expect(exportGlb({ id: 'ger', directory: folder, overwrite: true })).resolves.toBeTruthy();
    for (const filename of ['../ger.glb', '/tmp/ger.glb', 'a/b.glb', '.glb', 'ger.txt']) {
      await expect(exportGlb({ id: 'ger', directory: folder, filename }), filename).rejects.toThrow(/plain .glb file name/);
    }
    expect((await readdir(folder)).every(f => f.endsWith('.glb'))).toBe(true);
  });
});
