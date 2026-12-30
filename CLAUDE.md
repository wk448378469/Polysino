# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Core, viewer and exporter are in, plus twelve Mongolian assets: morin khuur, tovshuur, sihu, ger, tulga, milk-tea pot (dombo), Mongolian knife set, urga (lasso pole), Ordos headdress, lele cart, ovoo, sülde. Oroqen (2026-12-09): xianrenzhu (conical pole lodge, also tagged evenki), birch-bark canoe, oren (raised storehouse), birch-bark vessel, roe-deer head hat. Daur (2026-12-14): farmhouse (`daur-house`), hockey sticks and balls (`daur-hockey`, category `games`), jaw harp (`mukulian`). Evenki (2026-12-14): reindeer saddle, cradle, sunflower pendant (`evenki-*`). Hezhen (2026-12-14): dog sled, fish spear, storehouse with drying rack (`hezhen-*`). Korean (2026-12-14): `janggu`, `gayageum`, `sangmo` (ribbon hat); `nativeName` is in Hangul. Tibetan (2026-12-14): `tibetan-prayer-wheel` (sacred; mantra panels deliberately blank, never fake script), `tibetan-tea-churn`, `tibetan-lute`; `nativeName` is in Tibetan script. Uyghur (2026-12-14): `rawap`, `dap`, `yengisar-knife` (no maker's marks); `nativeName` is in Uyghur Arabic script. Miao (2026-12-14): `lusheng` (also tagged dong), `miao-silver-horns`, `miao-stilt-house`; no `nativeName` (the modern script is Latin). Dong (2026-12-14): `dong-drum-tower`, `dong-wind-rain-bridge` (category `architecture`; tiered roofs come from `polygonEave()` in core), `dong-pipa`; no `nativeName`. Ethnic group ids are registered with display names in `packages/assets/index.ts` (`ethnicGroups`, test-enforced); the viewer filters on all tags, including shared traditions. Added 2026-12-15: hulusi (Dai, De’ang and Achang), long elephant-foot drum (Dai) and Jingxi embroidered ball (Zhuang). Added 2026-12-17: Zhuang bronze drum (also tagged Dong, Miao and Shui), Miao silver collar, Hani mushroom house, Bai tie-dye cloth and Yi dragon-head four-string lute. Added 2026-12-22 (20 assets, 18 new groups): `jing-monochord`, `wa-wooden-drum` (sacred), `qiang-watchtower`, `tujia-brocade`, `yao-long-drum`, `tao-plank-boat` (group id `gaoshan`), `tajik-eagle-flute`, `kyrgyz-felt-hat`, `jingpo-festival-pillars` (sacred), `lahu-gourd-sheng`, `maonan-flower-hat`, `baoan-knife` (group id `bonan`), `lisu-crossbow`, `manchu-platform-shoes`, `yugur-tassel-hat`, `hui-ewer`, `jino-sun-drum` (sacred), `tu-wheel-swing`, `dai-bamboo-house`, `li-boat-house`; no `nativeName` yet. Second batch of 2026-12-22 (20 assets, 17 new groups, so all 55 minority groups are now represented): `blang-ding`, `pumi-goat-lute`, `nu-dabiya`, `qiang-flute`, `manchu-octagonal-drum`, `sapayi` (Uzbek and Uyghur), `gelao-bamboo-ball`, `mulao-coal-pot`, `medog-stone-pot` (Monpa and Lhoba), `paiwan-linked-cup` (group id `gaoshan`), `tatar-embroidered-cap`, `naxi-star-cape`, `shui-baby-carrier`, `derung-blanket`, `dongxiang-felt-bow`, `xibe-xili-mama` (sacred), `buyei-slab-house`, `salar-wattle-house`, `russian-log-house`, `medog-rattan-bridge` (Lhoba and Monpa); no `nativeName` yet; only four of them have reference photos. `packages/core/src/lute.ts` (`addLute`) builds long-necked lutes with real string contacts; `display.ts` has the garment `rack`, `stoneCourses` and `wattle`. `packages/core/src/surfaces.ts` has the surface helpers (`surfaceRibbon`, `surfaceDisc`, `pipe`) for ornament that follows a curved face. Added 2026-12-23: `nu-bamboo-cup` (second Nu item), `bai-coin-drum` (second Bai item), `lisu-waist-fiddle` (second Lisu item), `naxi-hand-drum` (second Naxi item), `jingpo-horn-oboe` (second Jingpo item), `achang-husa-knife` (first item of the Achang alone), `derung-bamboo-bag` (second Derung item), `kyrgyz-komuz` (second Kyrgyz item). Added 2026-12-26: `wa-silver-box` (second Wa item, also tagged Dai), `hani-cowrie-belt` (second Hani item), `buyei-applique-band` (second Buyei item). Added 2026-12-27: `yao-tasselled-comb` (second Yao item). Added 2026-12-28: `salar-mouth-harp` (second Salar item), `hui-hanging-jar` (second Hui item), `tu-nadun-mask` (second Tu item, sacred), `deang-water-drum` (first item of the De’ang alone), `blang-bee-drum` (second Blang item), `tujia-reed-pipe` (second Tujia item), `xibe-bow` (second Xibe item, `nativeName` in Xibe script), `lahu-bamboo-basket` (second Lahu item), `jino-pointed-hood` (second Jino item), `she-phoenix-crown` (second She item, Cangnan form), `ximeng-drum` (Wa and Dai bronze drum with stacked frogs). Added 2026-12-29: `maonan-wood-mask` (second Maonan item, sacred), `mulao-tie-dye-cloth` (second Mulao item; shares `peggedCloth()` in core with the Bai cloth), `tatar-pouch-cap` (second Tatar item). Added 2026-12-30: `jing-festival-hat` (second Jing item), `pumi-striped-sash` (second Pumi item), `yugur-head-plaques` (second Yugur item). Groups without a script of their own (e.g. Oroqen, Daur) have no `nativeName`. Cultural notes still have items marked 待核实 (to verify) awaiting the user's review. Scope decisions (2026-12-05): no terrain, no animals, no standalone clothing (clothing waits for a character system; adornments/accessories are in scope), no global `season` param and no kits/scenes for now. A state that reflects a real practice is a per-asset param named after that practice (e.g. the ger's `felt`: down / rolledUp / doubled). Rejected by the user as low-recognizability or off-target: saddle, bowls, painted chest, snuff bottle. Knives: each ethnic tradition is its own asset (`mongolian-knife`, later `tibetan-knife`, `yengisar-knife`, `baoan-knife`) sharing only `bladeOutline()` from core; never one knife with an ethnic-group dropdown. Model what makes an item distinctive (e.g. the Mongolian knife is the worn ensemble: knife + chopsticks in one sheath + fire steel). The structural generation rules and instrument checks are in `docs/modeling-logic.md`; read them before adding or revising assets. The research and roadmap are in `docs/research-and-plan.md` (Chinese), so read it before starting work.

Decided so far: TypeScript (bundled to standalone `.mjs` per asset), and pure-code procedural modeling (three.js `Shape`/`ExtrudeGeometry`, `LatheGeometry`, low-subdivision noise meshes). The Blender-base-mesh hybrid is reserved for organic forms like animals. Rigged characters are out of MVP scope.

## Commands

pnpm workspace (Node 22+). Sources are `.ts` run directly by Vite / vitest / tsx; there is no separate compile step.

- `pnpm dev`: viewer at http://localhost:5173 (asset list, param panel, presets, GLB export)
- `pnpm test`: contract tests in `tests/` run against every asset in `packages/assets/index.ts` (schema lint, determinism, triangle budget for every choice/toggle/range-extreme combo, unique part names, origin, merge and zone export). Single test: `pnpm vitest run -t morin-khuur`
- `pnpm typecheck`
- Deploy: pushing to `main` runs `.github/workflows/deploy.yml` (typecheck, test, build, then GitHub Pages at https://wk448378469.github.io/Polysino/). The viewer must keep working from a subpath (`base: "./"`).
- `pnpm export:glb [--zones] [--merge] [--only id]`: GLBs to `dist/glb`
- `pnpm build:mjs`: esbuild bundles to `dist/modules/{id}.mjs` (three external) + `{id}-params.json` + `catalog.json`
- The npm registry is slow through this machine's proxy; `pnpm install --network-concurrency=2 --fetch-timeout=300000` helps.

## Adding an asset

1. `packages/assets/<category>/<id>/index.ts` exporting `meta`, `params` (via `defineParams`), `presets`, `presetLabels` (zh/en name of every preset, shown on the viewer's buttons), `createAsset` (+ default export). Start from `instruments/morin-khuur`.
2. Inside `createAsset`: `resolveParams(params, input)`, then an `AssetBuilder`: declare zones with `.zone(name, color)` (every color param is a zone; fixed internal zones like `shadow` are allowed), add parts with `.add(name, geometry, zone, { shade })`, return `.finish({...})`. Bake transforms into geometry so the root group stays at identity.
3. Register it in `packages/assets/index.ts`; write `culture.md`; run `pnpm test`.
   Reference photos go in `<asset>/refs/` (Wikimedia Commons only: PD / CC0 / CC BY / CC BY-SA; jpg, long side ≤ 1280 px), each listed in the culture.md「参考图片」table with author, license and source page. They keep their own licenses (see `LICENSE`).
   Research: search the web directly and read primary sources first. Cite the specific facts they support in `culture.md` and mark design estimates separately. Use a second source for actual gaps or conflicts. Poe is optional and only for unresolved questions, never a routine batch step. See `docs/review-checklist.md`.
4. Sacred items set `meta.sacred` and must have `meta.etiquette` (a test enforces it).
5. Swept/curved forms use `loft()` (elliptical/rect sections along a path); stones/felt use `jitter()` / `rock()`, which are hash-based and deterministic. Lathe profiles go bottom-to-top (or a CCW closed loop) so faces point outward.

## What this project is

**Polysino** ("poly" means many ethnic groups and traditions, and also low-poly; "Sino" means China). The primary audience is an international one: the project shows China's many ethnic groups and traditions to the world, but the repo `README.md` is in Chinese (primary), with an English `README.en.md` alongside; the GitHub repo description stays in English. It is an open-source library of **parametric low-poly 3D models of Chinese ethnic and traditional culture**, starting with **Mongolian** culture. It is modeled on Polyfork (polyfork.dev): every asset is a **program, not a mesh**. It is a three.js ES module that rebuilds geometry from typed parameters such as color, form, region, and state. Unlike Polyfork, the generator code itself is open source.

## Planned architecture (from docs/research-and-plan.md)

- `packages/core`: shared low-poly geometry helpers, vertex-color palettes, param-schema validation, merging into a single mesh
- `packages/assets/<category>/<asset-id>/` (organized by category, e.g. instruments/dwellings/vehicles; ethnic groups are a multi-valued `meta.ethnicGroups` tag because many artifacts are shared across groups; Mongolian is only the first group, and the scope is artifacts and tangible heritage of China's ethnic minorities): `index.ts` (exports `meta`, `params`, `presets`, `createAsset`), `culture.md` (sources and cultural notes), thumbnail
- `packages/viewer`: Vite + three.js site to browse assets, drag params, and export GLB
- `packages/exporter`: batch GLB generation via `GLTFExporter`; FBX/USD conversion through headless Blender
- `packages/mcp`: MCP server (search / get / variant / export) plus `llms.txt`

## Asset contract (keep all assets consistent)

- `createAsset(params) => THREE.Group` must be deterministic. Use a seeded PRNG for any randomness.
- Param schema (shape-compatible with Polyfork's `{id}-params.json`): `{ type: 'color'|'choice'|'toggle'|'range', default, min?, max?, step?, options?, affects?: 'geometry', label: { zh, en }, describe: { zh, en } }`. Modules also export `presets` (colorways), optionally `rig` / `night`. `createAsset()` with no args reproduces the published default exactly.
- Each `color` param is a color zone; GLB/FBX/USD export must turn zones into named materials, because Unity/Unreal ignore vertex colors (COLOR_0).
- Polyfork `.mjs` sources are under a proprietary license. Borrow only ideas from their public docs, and never copy or port their module code.
- Units are meters with Y up, the origin at bottom-center, and the front facing +Z.
- Use flat shading, vertex colors, and one `MeshStandardMaterial({ vertexColors: true, flatShading: true })` per asset. `createAsset` returns named part meshes that share that one material (geometry is non-indexed with face normals so flat shading survives export); `mergeAsset()` collapses them into one mesh / one draw call, and `toZoneMaterials()` produces the per-zone-material form for engines.
- Give parts semantic names (e.g. `soundbox`, `horse_head`, `strings`).
- Triangle budgets: props < 2k, buildings < 5k.
- If a param is shared across assets (e.g. a future `region`), use the same key and enum values everywhere.

## Cultural accuracy

- Every asset needs a `culture.md` with sources, regional variants (Inner Mongolian leagues vs. Khalkha, Oirat, Buryat, etc.), and usage taboos. For example, a ger door traditionally faces south or southeast, and sülde and ovoo are sacred, so they should not be designed as destructible props.
- Reference traditional forms only. Do not copy a specific artisan's or museum's piece. Record image sources (own photos or openly licensed ones).
- Core content (param labels, names, summaries, README, website) is Simplified Chinese + English only. The one exception is the artifact's name in its own group's traditional script (e.g. traditional Mongolian): `meta.nativeName` (a plain string) and the first line of `culture.md`; the viewer shows it on the detail panel only. No Cyrillic and no Latin transliterations anywhere in content (labels, summaries, culture notes, preset names, which are shown as buttons); names that are established English words for the thing (ger, morin khuur, ovoo, sülde, tovshuur, janggu, gayageum, sangmo, rawap, dap, lusheng) count as English. Internal code identifiers (part names, option values, asset ids) are exempt.
- Public-facing text (README, site) is about the culture itself and does not foreground the author's personal background.

## Licensing

Code is MIT (`LICENSE`); generated models/exports and `culture.md` texts are CC BY 4.0.

## Repo rules

Never run `git push`. Commit locally and tell the user how many commits are ahead.
