# Polysino

**Parametric low-poly 3D models of the artifacts and material heritage of China's many ethnic groups.** [中文](README.md)

**Live viewer:** <https://wk448378469.github.io/Polysino/>

Every Polysino model is **a program, not a mesh**: a three.js ES module that rebuilds its geometry from typed parameters such as color, form, region and state. The same morin khuur can have a carved or an abstract horse head, a skin or a wooden face, with or without its bow.

- **poly**: many peoples and traditions, and also the "poly" of low-poly
- **Sino**: China

The scope is **artifacts and material heritage**: instruments, dwellings, vehicles, ritual objects, household vessels, adornments and the like. The collection began with Mongolian objects and now includes 49 models across 17 ethnic groups. Shared traditions appear under each relevant group.

## Features

- **Open code and open models**: generators are MIT; exported models are CC BY 4.0
- **Cultural notes**: every model ships a `culture.md` covering its traditional form, regional variants, etiquette and sources
- **One consistent low-poly style**: flat shading, vertex colors, one material per model, mergeable into a single draw call
- **Engine-ready**: GLB export, plus a "zone materials" mode that turns each color zone into a named material for Unity and Unreal

## Assets

### Mongol

| Model | Category | Main params |
|---|---|---|
| Morin khuur (horse-head fiddle) | Instruments | length, soundbox taper, head style, soundboard (wood/skin), ornament, bow |
| Tovshuur | Instruments | length, body shape (oval/pear/trapezoid), head (swan/scroll/horse), soundboard (skin/wood), trim |
| Sihu | Instruments | size (treble/middle/bass), resonator (octagonal/hexagonal/round), head (crescent/flat), foot block, inlay, bow |
| Ger | Dwellings | wall sections (4–12), wall felt (down / rolled up for summer / doubled for winter), roof flap, stove pipe, ornament bands |
| Hearth stand | Household | rings, legs, cauldron of milk tea, fire (dung/wood/none) |
| Copper milk-tea pot | Vessels | shape (tall jug / round kettle), size, bands, spout |
| Mongolian knife set | Tools / adornment | knife and chopsticks in one sheath, fire steel, silver/plain, sheathed/half drawn, length |
| Lasso pole | Tools | length (3.5–8 m), two/three pieces, held/leaning, butt knob, horsehair braid |
| Ordos headdress | Adornment | back panel (none/small/large), side pendant length, forehead fringe, braid sheaths, cap, display head |
| Lele cart | Vehicles | type (open/covered/water), cargo, wheel diameter, spokes |
| Ovoo | Ritual (sacred) | tiers, branches/pole, khadags, prayer flag lines |
| Sülde | Ritual (sacred) | height, trident/single blade, stone base, khadag; black/white presets |

### Oroqen

| Model | Category | Main params |
|---|---|---|
| Conical pole lodge (also Evenki) | Dwellings | diameter, poles, cover (birch bark / roe-deer hide / bare frame), door curtain |
| Birch-bark canoe (also Evenki) | Vehicles | length, beam, end rise, resin seams, double paddle and pole |
| Raised storehouse | Architecture | height, store (log store / bark arch), posts (cut trees / set posts), ladder (laid down / at the door) |
| Birch-bark vessel | Household | form (bucket/box/bowl/basket), size, pattern |
| Roe-deer head hat | Adornment | antlers, ear flaps (up/down), forehead patch, display head |

### Daur

| Model | Category | Main params |
|---|---|---|
| Daur farmhouse | Dwellings | two/three rooms, east room windows, thatch thickness, roof battens, window lattice (bars/grid/diamond), willow fence |
| Daur hockey sticks and balls | Games | one/two sticks, length, bend, ball (wood/hair/fire), fire ball lit |
| Daur jaw harp | Instruments | length, bow width, tongue gap, tip bend |

### Evenki

| Model | Category | Main params |
|---|---|---|
| Evenki reindeer saddle | Tools | length, bridge height, bridge pattern (antler/geometric/plain), rear strap |
| Evenki cradle | Household | wood/birch bark, width, side height, bend angle, hoop, bones and beads, hanging rope |
| Evenki sunflower pendant | Adornment | diameter, bead rings, fur length, center (stone/plain hide), cord |

### Hezhen

| Model | Category | Main params |
|---|---|---|
| Hezhen dog sled | Vehicles | length, width, deck height, deck (willow/boards), braking poles (stowed/crossed), dog traces |
| Hezhen fish spear | Tools | detachable/fixed head, head released, shaft length, head length, tines |
| Hezhen fish storehouse | Architecture | posts (four/six), floor height, walls (logs/wattle), ladder, drying rack, fish per pole |

### Korean

| Model | Category | Main params |
|---|---|---|
| Janggu (hourglass drum) | Instruments | length, head diameter, body diameter, sleeve position, mallet and whip |
| Gayageum (zither) | Instruments | strings (12/18/21), length, bridge slant, head inlay |
| Sangmo (ribbon hat) | Adornment | ribbon/feathers, whirling/still, ribbon length, stand |

### Tibetan

| Model | Category | Main params |
|---|---|---|
| Hand prayer wheel (sacred) | Ritual | length, drum diameter, turning/at rest, inlay, stand |
| Butter-tea churn | Household | height, diameter, staves/bamboo, plunger position, hoops, strap |
| Tibetan six-string lute | Instruments | length, body length, goatskin/python, dragon/plain head, trim |

### Uyghur

| Model | Category | Main params |
|---|---|---|
| Rawap (lute) | Instruments | length, resonating strings, peg box bent/straight, inlay |
| Dap (frame drum) | Instruments | diameter, rings, goatskin/python, pose, frame inlay |
| Yengisar knife | Tools | blade length, blade shape, handle shape, sheathed/drawn, inlay |

### Miao

| Model | Category | Main params |
|---|---|---|
| Lusheng (mouth organ; also Dong) | Instruments | height, pipes, tube/cone resonator, ribbon |
| Miao silver horns | Adornment | width, height, dragons, silver fan, feathers, crown |
| Miao stilt house | Dwellings | bays, slope/level, pen below, tile/bark roof, harvest |

### Dong

| Model | Category | Main params |
|---|---|---|
| Dong drum tower | Architecture | tiers of eaves (odd), four/eight/changing plan, honeycomb brackets, hearth, painted frieze |
| Dong wind-and-rain bridge | Architecture | spans, span length, pavilion tiers, skirt roof |
| Dong pipa (lute) | Instruments | size, box shape, three to five strings, red silk |

### Dai, De’ang and Achang

| Model | Category | Main params |
|---|---|---|
| [Gourd flute](packages/assets/instruments/hulusi/culture.md) (shared) | Instruments | one to three pipes, gourd, bamboo and binding colors |
| [Long elephant-foot drum](packages/assets/instruments/dai-elephant-drum/culture.md) (Dai) | Instruments | length, body, waist and ring colors |

### Zhuang

| Model | Category | Main params |
|---|---|---|
| [Jingxi embroidered ball](packages/assets/adornment/jingxi-ball/culture.md) | Adornment | diameter, side tassels, fabric and thread colors |


### Zhuang and Miao

| Model | Category | Main params |
|---|---|---|
| [Zhuang bronze drum](packages/assets/instruments/zhuang-bronze-drum/culture.md) (also tagged Dong and Miao) | Instruments | face diameter, body profile, sun rays, frogs |
| [Miao silver collar](packages/assets/adornment/miao-silver-collar/culture.md) | Adornment | inner circumference, wire strands, clasp, silver tone |

## Explore the collection

Pick a thumbnail or use the left and right arrow keys. Open **Collection** to search in English or Chinese and filter by people and category. **Read story** opens cultural notes, etiquette and sources, with credited reference photographs where available.

**Customize** updates the live model. **Export model** downloads a GLB with vertex colors or named materials. A URL ending in `#ger`, for example, opens the ger with its default settings.

The ovoo, sülde and hand prayer wheel carry etiquette notes for sacred objects. Please never make them destructible, pickable or objects of mockery. Other assets, such as the lasso pole and the Ordos headdress, carry etiquette notes too (never step over a lasso pole; the headdress is for married women only).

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
- Triangle budgets: props < 2k, buildings < 5k

## Contributing

Contributions from members of every ethnic group are welcome: models, cultural research, and corrections. A cultural correction matters as much as a code fix.

## License

- Code: MIT
- Generated models and cultural notes: CC BY 4.0
- Reference images in each asset's `refs/` folder come from Wikimedia Commons and keep their own licenses (listed in the asset's `culture.md`); neither license above applies to them
- The viewer bundles DM Sans, a title subset of Noto Serif SC, Noto Sans Mongolian and Noto Serif Tibetan under the SIL Open Font License 1.1 (see `packages/viewer/src/fonts/OFL.txt`)
