# Polysino

**139 low-poly 3D models of objects from 55 ethnic groups of China. Each one is a small program you can reshape.**

**[Open the viewer](https://wk448378469.github.io/Polysino/)** · [All models](docs/catalog.md) · [Download](https://github.com/wk448378469/Polysino/releases/latest) · [简体中文](README.zh-CN.md)

[![Low-poly models from the collection: a horse-head fiddle, a ger, an embroidered ball, a Dong drum tower, Miao silver horns, a Hani mushroom house, a bronze drum, a Tao plank boat and others](docs/media/collection.jpg)](https://wk448378469.github.io/Polysino/)

A Dong drum tower can have five tiers of eaves or fifteen. A ger grows from four wall sections to twelve, and its felt rolls up for the summer. The settings follow how these things are made and used, and every model comes with notes on its form, regional variants, etiquette and sources.

![Changing the tiers of a drum tower, the size of a ger, the spans of a bridge and the soundboard of a fiddle in the viewer](docs/media/customize.gif)

## Why use it

- **Everything is open.** The generator code is MIT. The models and cultural notes are CC BY 4.0.
- **It is researched.** Each model has a [`culture.md`](packages/assets/dwellings/ger/culture.md) that separates what the sources say from what we estimated.
- **It is light.** Props stay under 2,000 triangles and buildings under 5,000. A model has one vertex-color material and merges into a single draw call.
- **It fits your engine.** Export GLB files with vertex colors, or with one named material per color for Unity and Unreal.
- **It is easy to share.** A link keeps your settings, like [this ger with eight wall sections and the felt rolled up](https://wk448378469.github.io/Polysino/#ger?walls=8&felt=rolledUp).

## Use the models

### Download a file

Open a model in the [viewer](https://wk448378469.github.io/Polysino/), adjust it and choose **Export model**. The [latest release](https://github.com/wk448378469/Polysino/releases/latest) has every model and preset as GLB files in one archive.

### In three.js

```bash
npm install polysino three
```

```js
import { createAsset } from 'polysino/morin-khuur';

const fiddle = createAsset({ headStyle: 'carved', soundboard: 'skin', bow: true });
scene.add(fiddle);
```

Settings are typed, so your editor lists them with their ranges. Helpers for merging, engine materials and search are described in the [package readme](packages/exporter/npm/README.md).

A web page can also load a model without installing anything:

```html
<script type="importmap">
  { "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
    "three/": "https://cdn.jsdelivr.net/npm/three@0.187.0/"
  } }
</script>
<script type="module">
  import * as THREE from 'three';
  import { createAsset } from 'https://wk448378469.github.io/Polysino/modules/ger.mjs';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e6f1ef');
  scene.add(createAsset({ walls: 6 }), new THREE.HemisphereLight('#fff', '#9ab', 3));

  const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight);
  camera.position.set(6, 5, 13);
  camera.lookAt(0, 1, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  document.body.append(renderer.domElement);
  renderer.render(scene, camera);
</script>
```

### With an AI assistant

The package includes an MCP server that searches the collection, checks settings and saves GLB files on your computer:

```json
{ "mcpServers": { "polysino": { "command": "npx", "args": ["-y", "polysino"] } } }
```

Assistants without MCP can read [`llms.txt`](https://wk448378469.github.io/Polysino/llms.txt).

## Some of the collection

| Model | People | What you can change |
|---|---|---|
| [Dong drum tower](https://wk448378469.github.io/Polysino/#dong-drum-tower) | Dong | tiers of eaves, square, octagonal or changing plan, honeycomb brackets |
| [Ger](https://wk448378469.github.io/Polysino/#ger) | Mongol | wall sections, felt down, rolled up or doubled, roof flap |
| [Morin khuur](https://wk448378469.github.io/Polysino/#morin-khuur) | Mongol | carved or abstract horse head, wooden, skin or painted face, bow |
| [Silver horns](https://wk448378469.github.io/Polysino/#miao-silver-horns) | Miao | horn width and height, dragons, fan, feathers, crown |
| [Bronze drum](https://wk448378469.github.io/Polysino/#zhuang-bronze-drum) | Zhuang, Dong, Miao, Shui | tall or low form, frogs and riders |
| [Mushroom house](https://wk448378469.github.io/Polysino/#hani-mushroom-house) | Hani | four-sided, two-sided or flat roof, drying grain, roof off to look inside |
| [Plank boat](https://wk448378469.github.io/Polysino/#tao-plank-boat) | Gaoshan (Tao) | size, painted or plain, oars |
| [Hourglass drum](https://wk448378469.github.io/Polysino/#janggu) | Korean | length and diameters, position of the tuning sleeves, sticks |
| [Six-string lute](https://wk448378469.github.io/Polysino/#tibetan-lute) | Tibetan | goatskin or python face, dragon or plain head, painted trim |
| [Platform shoes](https://wk448378469.github.io/Polysino/#manchu-platform-shoes) | Manchu | sole shape and height, ridged or appliqué upper, embroidery |

See [all 139 models](docs/catalog.md).

## Treat them with care

Some of these objects are sacred, such as the ovoo, the sülde and the hand prayer wheel. Please never make them destructible, loot, or a joke. Others have rules of use: nobody steps over a lasso pole, and the Ordos headdress is worn only by married women. The viewer shows these notes next to each model.

## Work on the code

You need Node 22 or newer and pnpm.

```bash
pnpm install
pnpm dev             # the viewer at http://localhost:5173
pnpm test            # checks every model: geometry, triangle budget, settings, notes
pnpm export:glb      # all GLB files in dist/glb (--zones, --merge, --only <id>)
pnpm build:npm       # the npm package and MCP server in dist/npm
```

```
packages/
  core/       geometry helpers, coloring, settings, merging
  assets/     one folder per model: <category>/<id>/{index.ts, culture.md, refs/}
  viewer/     the website (Vite and three.js)
  exporter/   GLB files, modules, the npm package and release archives
  mcp/        the MCP server
docs/         catalog, research, modeling rules and roadmap
```

`createAsset(params)` always returns the same geometry for the same settings. Settings have four types: `color`, `choice`, `toggle` and `range`. Units are meters, Y is up, the origin is at the bottom center and the front faces +Z.

## Contribute

Corrections matter as much as code. If something about an object is wrong or missing, [tell us](https://github.com/wk448378469/Polysino/issues/new?template=correction.yml), above all if it belongs to your own people. You can also [suggest an object](https://github.com/wk448378469/Polysino/issues/new?template=object.yml) or open a pull request. The notes of some models still mark open questions with 待核实 (to be verified), and those are a good place to start.

## License

Code is [MIT](LICENSE). Models and cultural notes are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): credit “Polysino” with a link. Reference photos and fonts keep their own licenses. [NOTICE.md](NOTICE.md) has the details.
