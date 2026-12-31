import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { assets, ethnicGroups } from '@polysino/assets';
import { categories } from '@polysino/assets/search.ts';
import { GLB_FORMATS } from '@polysino/exporter/glb.ts';
import { exportGlb, getModel, getVariant, searchModels } from './tools.ts';

const lang = z.enum(['en', 'zh']).optional().describe('Language of names and descriptions. Default en.');
const id = z.string().describe('Model id from search_models, e.g. "ger" or "morin-khuur".');
const variant = {
  id,
  preset: z.string().optional().describe('Name of a preset listed by get_model.'),
  params: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional()
    .describe('Values to change, applied over the preset. Colors are #rrggbb, numbers are clamped to their range, unknown names are an error.'),
};

/** Run a tool and report its result, or its error message, as text the model can read. */
const answer = <T>(run: (input: T) => unknown) => async (input: T) => {
  try {
    return { content: [{ type: 'text' as const, text: JSON.stringify(await run(input), null, 1) }] };
  } catch (error) {
    return { isError: true, content: [{ type: 'text' as const, text: (error as Error).message }] };
  }
};

export function createServer(version: string) {
  const server = new McpServer({ name: 'polysino', version }, {
    instructions: `${assets.length} parametric low-poly 3D models of objects and buildings of ${Object.keys(ethnicGroups).length} ethnic groups of China. `
      + 'Find a model with search_models, read its params with get_model, try settings with get_variant, then save a file with export_glb. '
      + 'Units are meters, Y is up, the origin is at the bottom center and the front faces +Z. '
      + 'Follow the etiquette text of a model. Never make a model marked sacred destructible, loot, or a joke. '
      + 'Keep each object with the people it belongs to: do not relabel it or mix peoples in one costume.',
  });
  const readOnly = { readOnlyHint: true, openWorldHint: false };
  server.registerTool('search_models', {
    title: 'Search models', annotations: readOnly,
    description: 'Search the collection by words (English or Chinese), people and category. With no arguments it lists everything, up to the limit.',
    inputSchema: {
      query: z.string().optional().describe('Words that must all occur in the name, people, category or tags, e.g. "bowed lute" or "芦笙".'),
      people: z.string().optional().describe('Id or name of an ethnic group, e.g. "miao" or "苗族".'),
      category: z.enum(Object.keys(categories) as [string, ...string[]]).optional(),
      limit: z.number().int().min(1).max(200).optional().describe('Default 20.'),
      lang,
    },
  }, answer(searchModels));
  server.registerTool('get_model', {
    title: 'Get model details', annotations: readOnly,
    description: 'Everything about one model: params with their ranges and options, presets, etiquette, size and a link to its cultural notes.',
    inputSchema: { id, lang },
  }, answer(getModel));
  server.registerTool('get_variant', {
    title: 'Try settings', annotations: readOnly,
    description: 'Check a set of params without writing a file. Returns triangle count, size, a link that shows the result in the browser, and three.js code.',
    inputSchema: variant,
  }, answer(getVariant));
  server.registerTool('export_glb', {
    title: 'Export GLB', annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    description: 'Write a model to a .glb file on this computer. Use format "zones" for Unity or Unreal, which ignore vertex colors.',
    inputSchema: {
      ...variant,
      format: z.enum(GLB_FORMATS).optional().describe('vertex-color (default): named parts, one material. merged: a single mesh. zones: one named material per color zone.'),
      directory: z.string().optional().describe('Folder for the file, created if missing. Default: the current folder.'),
      filename: z.string().optional().describe('Plain file name ending in .glb. Default: the model id.'),
      overwrite: z.boolean().optional().describe('Replace an existing file. Default false.'),
    },
  }, answer(exportGlb));
  return server;
}
