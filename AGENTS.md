# Repository Guidelines

## Project Structure & Module Organization

This is a pnpm TypeScript monorepo for the Polysino cultural 3D viewer.

- `packages/core/src` contains shared geometry helpers, asset builders, and parameter types.
- `packages/assets/<category>/<asset-id>` contains one published model per directory. Each asset keeps `index.ts` and `culture.md` together.
- `packages/assets/index.ts` is the published registry and ethnic-group label map.
- `packages/viewer/src` contains the Vite viewer, catalog, composition, labels, and source-note rendering.
- `packages/exporter/src` contains GLB and module exporters.
- `tests` contains Vitest suites for asset geometry, instrument logic, and viewer behavior.
- `docs` contains research notes, review checklists, and the ethnic-content roadmap.

## Build, Test, and Development Commands

Run commands from the repository root.

```bash
pnpm install
pnpm dev          # Start the viewer in Vite development mode
pnpm typecheck    # Run TypeScript without emitting files
pnpm test         # Run the complete Vitest suite
pnpm build        # Build the production viewer
pnpm export:glb   # Export registered assets as GLB files
```

Before committing model or viewer changes, run `pnpm typecheck && pnpm test && pnpm build`.

## Coding Style & Naming Conventions

Use TypeScript with two-space indentation and single quotes. Keep asset IDs lowercase kebab-case, such as `mongolian-deel`, and use matching directory names. Use descriptive semantic mesh names such as `right_lapel` or `waist_sash`. Keep localized user-facing text in `{ zh, en }` objects. There is no separate formatter or linter configured, so preserve surrounding style and run `git diff --check`.

## Testing Guidelines

Tests use Vitest. Name tests after observable behavior, for example `keeps the deel closure semantic`. Every published asset should have a culture note, registered ethnic tags, a valid initial camera composition, and semantic-part regression coverage when its structure matters. Add focused tests in `tests/viewer.test.ts` or `tests/instrument-logic.test.ts`, and run the full suite before pushing.

## Commit & Pull Request Guidelines

Use short imperative commit subjects, such as `Add Mongolian deel clothing asset` or `Fix culture source link parsing`. A change should include its model, `culture.md`, registry updates, viewer metadata, and tests when applicable. Pull requests should explain the cultural or UI change, list validation commands, link related issues, and include screenshots or a deployed preview for visible viewer changes.

## Cultural and Source Notes

Prefer museum, government, UNESCO, or intangible-heritage sources. State regional variation and modeling approximations in `culture.md`. Do not present one local form as a universal standard. Keep source links in the `## 来源` section so the story dialog can expose them.
