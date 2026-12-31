import { VIEWER_URL } from '@polysino/core';
import { assets, ethnicGroups } from '@polysino/assets';

const REPO = 'https://github.com/wk448378469/Polysino';

/** The collection as a short guide for AI assistants (https://llmstxt.org). */
export function llmsText(): string {
  const groups = Object.entries(ethnicGroups).map(([id, name]) => {
    const own = assets.filter((a) => a.meta.ethnicGroups[0] === id);
    if (!own.length) return '';
    return `### ${name.en} (${name.zh})\n\n${own.map(({ meta }) => {
      const shared = meta.ethnicGroups.slice(1).map((g) => ethnicGroups[g]!.en).join(', ');
      return `- [${meta.name.en}](${VIEWER_URL}#${meta.id}): ${meta.name.zh}, ${meta.category}${shared && `, also ${shared}`}${meta.sacred ? ', sacred' : ''}`;
    }).join('\n')}`;
  }).filter(Boolean);
  return `# Polysino

> ${assets.length} open-source parametric low-poly 3D models of objects and buildings of ${Object.keys(ethnicGroups).length} ethnic groups of China. Every model is a three.js module that rebuilds its geometry from typed params. Code is MIT, models and cultural notes are CC BY 4.0.

## Use a model

- In a browser, without installing: \`import { createAsset } from '${VIEWER_URL}modules/ger.mjs'\`, with an import map that points \`three\` and \`three/\` to a copy of three.js.
- From npm: \`npm install polysino three\`, then \`import { createAsset } from 'polysino/ger'\`.
- As a tool: the MCP server \`npx -y polysino\` searches models, checks params and writes GLB files.
- As a file: open a viewer link below and choose Export model, or take the GLB archives from ${REPO}/releases.

\`createAsset(params)\` returns a \`THREE.Group\` of named parts. Units are meters, Y is up, the origin is at the bottom center and the front faces +Z. The same params always give the same geometry.

## Params

Each model describes its params in \`{id}-params.json\`. There are four types: \`color\` (\`#rrggbb\`), \`choice\` (one of \`options\`), \`toggle\` (boolean) and \`range\` (number from \`min\` to \`max\`). Unknown names throw an error. A viewer link can carry changed params: \`${VIEWER_URL}#ger?walls=8&felt=rolledUp&doorColor=8e1f2b\` (colors without \`#\`, toggles as 1 or 0).

- [Catalog as JSON](${VIEWER_URL}modules/catalog.json): names, peoples, categories, sizes, summaries, presets and etiquette of all models

## Etiquette

- Follow the \`etiquette\` text of a model where there is one.
- Never make a model marked sacred destructible, loot, or a joke.
- Keep an object with the people it belongs to. Do not relabel it, and do not mix peoples in one costume.
- Credit “Polysino” with a link.

## Models

The part of a link after \`#\` is the model id. Its other files follow from the id and category:

- Params: \`${VIEWER_URL}modules/{id}-params.json\`
- Module: \`${VIEWER_URL}modules/{id}.mjs\`
- Cultural notes and sources, in Chinese with an English summary: \`${REPO}/blob/main/packages/assets/{category}/{id}/culture.md\`

${groups.join('\n\n')}
`;
}
