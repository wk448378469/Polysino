# Polysino

**Parametric low-poly 3D models of the artifacts and material heritage of China's many ethnic groups.** [中文](README.md)

Every Polysino model is **a program, not a mesh**: a three.js ES module that rebuilds its geometry from typed parameters such as color, form, region, season and state. The same morin khuur can have a carved or an abstract horse head, a skin or a wooden face, with or without its bow.

- **poly**: many peoples and traditions, and also the "poly" of low-poly
- **Sino**: China

The first set is Mongolian: the morin khuur, the ger, the lele cart, the ovoo, the sülde, the deel and steppe terrain. Other ethnic groups will follow.

## Features

- **Open code and open models**: generators are MIT; exported models are CC BY 4.0
- **Cultural notes**: every model ships a `culture.md` covering its traditional form, regional variants, etiquette and sources
- **One consistent low-poly style**: flat shading, vertex colors, one material per model, mergeable into a single draw call
- **Engine-ready**: GLB export, plus a "zone materials" mode that turns each color zone into a named material for Unity and Unreal

## Assets

The first set is eight Mongolian assets plus one scene. Every asset with a `season` param shares the same values, so one global switch changes a whole scene.

| Model | Category | Main params |
|---|---|---|
| Morin khuur (horse-head fiddle) | Instruments | length, soundbox taper, head style, soundboard (wood/skin), ornament, bow |
| Ger | Dwellings | wall sections (4–12), season, roof flap, stove pipe, ornament bands |
| Lele cart | Vehicles | type (open/covered/water), cargo, wheel diameter, spokes |
| Mongolian horse | Animals | height, season (winter coat), saddle, silverwork; coat presets use Mongolian color names |
| Ovoo | Ritual (sacred) | tiers, branches/pole, khadags, prayer flag lines, season |
| Sülde | Ritual (sacred) | height, trident/single blade, stone base, khadag; black/white presets |
| Deel | Clothing | season (unlined/lined/fur), boots |
| Steppe terrain chunk | Terrain | size, resolution, relief, feature size, seed, chunk coords (seamless), season |
| **Scene: Steppe camp** | kit | gers, lele carts, horses, a sülde and a distant ovoo, all driven by the global season |

Assets marked sacred (ovoo, sülde) carry etiquette notes: please never make them destructible, pickable or objects of mockery.

## Quick start

Requires Node 22+ and pnpm.

```bash
pnpm install
pnpm dev          # browse assets, drag params, export GLB
pnpm test         # asset contract tests (determinism, triangle budgets, schemas)
pnpm export:glb   # batch GLB export to dist/glb (--zones, --merge)
pnpm build:mjs    # standalone .mjs modules + {id}-params.json in dist/modules
```

In your own three.js project:

```js
import { createAsset } from './morin-khuur.mjs';

const khuur = createAsset({ headStyle: 'carved', soundboard: 'skin', bow: true });
scene.add(khuur);
```

## Asset contract

- `createAsset(params) => THREE.Group` is pure: the same params always produce the same geometry, and `createAsset()` returns the default model
- Four param types only: `color | choice | toggle | range`, each with a bilingual (zh/en) `label` and `describe`
- Meters, Y up, origin at bottom-center, front facing +Z
- Parts have semantic names (`soundbox`, `horse_head`, `strings`, ...)
- Triangle budgets: props < 2k, buildings < 5k, terrain chunks < 20k

## Contributing

Contributions from members of every ethnic group are welcome: models, cultural research, and corrections. A cultural correction matters as much as a code fix.

## License

- Code: MIT
- Generated models and cultural notes: CC BY 4.0
