# polysino

Parametric low-poly 3D models of objects and buildings of China's ethnic groups. Every model is a small three.js module that rebuilds its geometry from typed settings.

[Browse the collection](https://wk448378469.github.io/Polysino/) · [Source and cultural notes](https://github.com/wk448378469/Polysino)

```bash
npm install polysino three
```

```js
import { createAsset } from 'polysino/morin-khuur';

const fiddle = createAsset({ headStyle: 'carved', soundboard: 'skin', bow: true });
scene.add(fiddle);
```

`createAsset()` returns a `THREE.Group` of named parts that share one vertex-color material. Units are meters, Y is up, the origin is at the bottom center and the front faces +Z. Settings are typed, so your editor lists them with their ranges.

```js
import { assets, getAsset, mergeAsset, toZoneMaterials } from 'polysino';

assets.filter(a => a.meta.ethnicGroups.includes('miao'));   // search the collection
mergeAsset(getAsset('ger').createAsset());                  // one mesh, one draw call
toZoneMaterials(getAsset('ger').createAsset());             // one named material per color, for Unity and Unreal
```

## MCP server

Lets an AI assistant search the collection, try settings and save GLB files on your computer. It needs Node 20 or newer.

```json
{ "mcpServers": { "polysino": { "command": "npx", "args": ["-y", "polysino"] } } }
```

## License

Code is MIT. Generated models are CC BY 4.0: credit “Polysino” with a link. Some objects are sacred or carry rules of use, given in `meta.etiquette`. Please follow them.
