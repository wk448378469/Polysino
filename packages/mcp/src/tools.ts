import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Box3, Vector3 } from 'three';
import { countTriangles, encodeLink, encodeParams, resolveParams, VIEWER_URL, type AnyParamValues, type AssetModule, type Localized } from '@polysino/core';
import { assets, ethnicGroups, getAsset } from '@polysino/assets';
import { categories, groupId, matches } from '@polysino/assets/search.ts';
import { toGlb, type GlbFormat } from '@polysino/exporter/glb.ts';

type Lang = keyof Localized;
const REPO = 'https://github.com/wk448378469/Polysino/blob/main/packages/assets/';

function find(id: string): AssetModule {
  const asset = getAsset(id);
  if (asset) return asset;
  const near = assets.filter(a => matches(a, id.replaceAll('-', ' '), '', '')).slice(0, 5).map(a => a.meta.id);
  throw new Error(`No model "${id}". ${near.length ? 'Did you mean ' + near.join(', ') + '?' : 'Use search_models to find an id.'}`);
}

const peoples = (a: AssetModule, lang: Lang) => a.meta.ethnicGroups.map(g => ethnicGroups[g]![lang]);

export function searchModels(input: { query?: string; people?: string; category?: string; limit?: number; lang?: Lang }) {
  const { query = '', category = '', limit = 20, lang = 'en' } = input;
  const people = input.people ? groupId(input.people) : '';
  if (people === undefined) throw new Error(`Unknown people "${input.people}". Known: ${Object.entries(ethnicGroups).map(([id, n]) => `${id} (${n[lang]})`).join(', ')}`);
  if (category && !Object.hasOwn(categories, category)) throw new Error(`Unknown category "${category}". Known: ${Object.keys(categories).join(', ')}`);
  const found = assets.filter(a => matches(a, query, people, category));
  return {
    total: found.length,
    models: found.slice(0, limit).map(a => ({
      id: a.meta.id, name: a.meta.name[lang], peoples: peoples(a, lang), category: a.meta.category, summary: a.meta.summary[lang],
      ...(a.meta.sacred && { sacred: true }),
    })),
  };
}

export function getModel({ id, lang = 'en' }: { id: string; lang?: Lang }) {
  const asset = find(id);
  const { meta } = asset;
  return {
    id, name: meta.name[lang], nativeName: meta.nativeName, peoples: peoples(asset, lang), category: meta.category, summary: meta.summary[lang],
    ...(meta.sacred && { sacred: true }), etiquette: meta.etiquette?.[lang],
    sizeInMeters: meta.dimensions,
    params: Object.fromEntries(Object.entries(asset.params).map(([key, d]) => [key, {
      type: d.type, default: d.default, label: d.label[lang], describe: d.describe[lang],
      ...(d.type === 'choice' && { options: Object.fromEntries(d.options.map(o => [o, d.optionLabels?.[o]?.[lang] ?? o])) }),
      ...(d.type === 'range' && { min: d.min, max: d.max, step: d.step, unit: d.unit }),
    }])),
    presets: Object.fromEntries(Object.entries(asset.presets).map(([key, p]) => [key, { label: asset.presetLabels[key]![lang], params: p }])),
    viewer: VIEWER_URL + encodeLink(id, asset.params, {}, lang),
    culturalNotes: REPO + meta.category + '/' + id + '/culture.md',
    license: 'Model CC BY 4.0, credit "Polysino" with a link. Code MIT.',
  };
}

interface VariantInput { id: string; preset?: string; params?: AnyParamValues }

/** Check the settings and build the model, so that mistakes surface before anything is written. */
function build({ id, preset, params = {} }: VariantInput) {
  const asset = find(id);
  if (preset && !Object.hasOwn(asset.presets, preset)) throw new Error(`Unknown preset "${preset}". Known: ${Object.keys(asset.presets).join(', ')}`);
  const values = resolveParams(asset.params, { ...(preset && asset.presets[preset]), ...params }) as AnyParamValues;
  const group = asset.createAsset(values);
  const size = new Box3().setFromObject(group).getSize(new Vector3()).toArray().map(n => Number(n.toFixed(3)));
  const changed = Object.fromEntries(Object.entries(values).filter(([key, value]) => value !== asset.params[key]!.default));
  return {
    group,
    report: {
      id, params: changed, triangles: countTriangles(group), parts: group.children.length, sizeInMeters: size,
      viewer: VIEWER_URL + encodeLink(id, asset.params, values),
      ...(asset.meta.etiquette && { etiquette: asset.meta.etiquette.en }),
    },
    suffix: preset && encodeParams(asset.params, params) === '' ? '-' + preset : '',
  };
}

export function getVariant(input: VariantInput) {
  const { report } = build(input);
  const args = Object.keys(report.params).length ? JSON.stringify(report.params) : '';
  return { ...report, code: `import { createAsset } from 'polysino/${input.id}';\nscene.add(createAsset(${args}));` };
}

export async function exportGlb(input: VariantInput & { format?: GlbFormat; directory?: string; filename?: string; overwrite?: boolean }) {
  const { format = 'vertex-color', directory = '.', overwrite = false } = input;
  const { group, report, suffix } = build(input);
  const name = input.filename ?? `${input.id}${suffix}${format === 'zones' ? '.zones' : ''}.glb`;
  // The name is only ever a name: the folder is chosen by `directory` alone.
  if (!/^[\w][\w.-]*\.glb$/.test(name)) throw new Error(`"${name}" is not a plain .glb file name. Use "directory" for the folder.`);
  const folder = resolve(directory);
  const file = join(folder, name);
  const data = await toGlb(group, format);
  await mkdir(folder, { recursive: true });
  try {
    await writeFile(file, data, { flag: overwrite ? 'w' : 'wx' });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') throw new Error(`${file} already exists. Pass overwrite: true or another filename.`);
    throw error;
  }
  return { file, bytes: data.byteLength, format, ...report, license: 'CC BY 4.0: credit "Polysino" and link to ' + VIEWER_URL };
}
