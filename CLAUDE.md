# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

M0–M2 are in: core, viewer, exporter, all 8 Mongolian MVP assets (morin khuur, ger, lele cart, Mongolian horse, ovoo, sülde, deel, steppe terrain) and the `steppe-camp` kit. Cultural notes still have items marked 待核实 (to verify) awaiting the user's review. The research and roadmap are in `docs/research-and-plan.md` (Chinese), so read it before starting work.

Decided so far: TypeScript (bundled to standalone `.mjs` per asset), and pure-code procedural modeling (three.js `Shape`/`ExtrudeGeometry`, `LatheGeometry`, low-subdivision noise meshes). The Blender-base-mesh hybrid is reserved for organic forms like animals. Rigged characters are out of MVP scope.

## Commands

pnpm workspace (Node 22+). Sources are `.ts` run directly by Vite / vitest / tsx; there is no separate compile step.

- `pnpm dev`: viewer at http://localhost:5173 (asset list, param panel, presets, GLB export)
- `pnpm test`: contract tests in `tests/` run against every asset in `packages/assets/index.ts` (schema lint, determinism, triangle budget for every choice/toggle/range-extreme combo, unique part names, origin, merge and zone export). Single test: `pnpm vitest run -t morin-khuur`
- `pnpm typecheck`
- `pnpm export:glb [--zones] [--merge] [--only id]`: GLBs to `dist/glb`
- `pnpm build:mjs`: esbuild bundles to `dist/modules/{id}.mjs` (three external) + `{id}-params.json` + `catalog.json`
- The npm registry is slow through this machine's proxy; `pnpm install --network-concurrency=2 --fetch-timeout=300000` helps.

## Adding an asset

1. `packages/assets/<category>/<id>/index.ts` exporting `meta`, `params` (via `defineParams`), `presets`, `createAsset` (+ default export). Start from `instruments/morin-khuur`.
2. Inside `createAsset`: `resolveParams(params, input)`, then an `AssetBuilder`: declare zones with `.zone(name, color)` (every color param is a zone; fixed internal zones like `shadow` are allowed), add parts with `.add(name, geometry, zone, { shade })`, return `.finish({...})`. Bake transforms into geometry so the root group stays at identity.
3. Register it in `packages/assets/index.ts`; write `culture.md`; run `pnpm test`.
4. Season: use `seasonParam(describe)` from core, never a hand-written season param (a test enforces identical options). Sacred items set `meta.sacred` and must have `meta.etiquette`.
5. Organic forms use `loft()` (elliptical/rect sections along a path); rocks/felt use `jitter()` / `rock()`, which are hash-based and deterministic. Lathe profiles go bottom-to-top (or a CCW closed loop) so faces point outward.

## Kits

`packages/assets/kits/` (import `@polysino/assets/kits`): a `Kit` is terrain params + placements (`asset`, `params`, `at: [x, z]`, `rotationY`). `buildKit(kit, { season })` applies shared params to everything and drops assets onto `heightAt()` of the steppe terrain. +Z is south in kits. The viewer lists kits under 场景 and has a global season select.

## What this project is

**Polysino** ("poly" means many ethnic groups and traditions, and also low-poly; "Sino" means China). The primary audience is an international one: the project shows China's many ethnic groups and traditions to the world, but the repo `README.md` is in Chinese (primary), with an English `README.en.md` alongside; the GitHub repo description stays in English. It is an open-source library of **parametric low-poly 3D models of Chinese ethnic and traditional culture**, starting with **Mongolian** culture (morin khuur, ger, lele cart, ovoo, sülde, deel, steppe terrain). It is modeled on Polyfork (polyfork.dev): every asset is a **program, not a mesh**. It is a three.js ES module that rebuilds geometry from typed parameters such as color, season, region, and state. Unlike Polyfork, the generator code itself is open source.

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
- Triangle budgets: props < 2k, buildings < 5k, terrain chunks < 20k.
- Shared cross-asset params (e.g. `season`: spring/summer/autumn/winter, `region`) must use the same key and enum values across assets, so one global setting drives a whole scene.

## Cultural accuracy

- Every asset needs a `culture.md` with sources, regional variants (Inner Mongolian leagues vs. Khalkha, Oirat, Buryat, etc.), and usage taboos. For example, a ger door traditionally faces south or southeast, and sülde and ovoo are sacred, so they should not be designed as destructible props.
- Reference traditional forms only. Do not copy a specific artisan's or museum's piece. Record image sources (own photos or openly licensed ones).
- The repo, website, and param labels are bilingual: Chinese and English only. An artifact's name in its own ethnic language goes in the optional `meta.nativeName` field and in `culture.md`.
- Public-facing text (README, site) is about the culture itself and does not foreground the author's personal background.

## Licensing

Code is MIT (`LICENSE`); generated models/exports and `culture.md` texts are CC BY 4.0.

## Repo rules

Never run `git push`. Commit locally and tell the user how many commits are ahead.
