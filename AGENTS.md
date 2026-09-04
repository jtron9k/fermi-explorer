# AGENTS.md

This file provides guidance to coding agents (Claude Code, Codex, Cursor, Copilot, and others) when working with code in this repository.

## What this is

Fermi Explorer is an interactive spatial essay about the Fermi paradox and cosmic silence: a Three.js star map with 22 illustrated argument stations, generative Web Audio, a navigable field guide, and an uncertainty-based Drake Equation lab. TypeScript, Vite 8, Three.js, and `marked`. It has no server-side runtime and no external data dependency.

## Session start

1. Run `git status --short --branch` and `git remote -v`, then `git pull --ff-only`. Origin is `https://github.com/jtron9k/fermi-explorer.git` and `main` tracks `origin/main`.
2. Read `next_steps.md`. It is the current handoff. Verify its claims against the repository and update it before ending a session when material tasks remain.
3. Run `npm run check` before editing so you know the baseline is green.

## Commands

- `npm install`
- `npm run dev`: Vite dev server
- `npm test`: runs `node scripts/verify.mjs`, the content and interface integrity gate
- `npm run build`: `tsc && vite build` (strict TypeScript, then the production build)
- `npm run check`: `npm test && npm run build`. This is the gate. Run it before every commit.
- `npm run preview`: serve the production build

## Layout and key files

- `src/main.ts`: entry bootstrap and deferred explorer preload
- `src/explorer.ts`: world, navigation, panels, audio, fallbacks, and browser history
- `src/content/raw.md`: the maintained 22-chapter essay
- `src/content/sections.ts`: station definitions and Markdown compilation
- `src/content/provenance.ts`: evidence status, takeaway, and two sources per chapter
- `src/stations/`: `Station.ts` (labels and glow state), `StationFactory.ts` (object type registry), `objects/`, `effects/`
- `src/scene/`, `src/camera/`, `src/ship/`, `src/audio/`: star field and world, camera controller, flight mode, synthesized audio
- `src/ui/DrakeLab.ts`: the Drake Equation uncertainty lab (25,000 deterministic Monte Carlo draws)
- `scripts/verify.mjs`: integrity checks (see below)
- `compass_artifact_wf-63e87536-a086-4c25-bbd0-82605eca3d22_text_markdown.md`: source artifact for the 12-chapter core
- `vite.config.ts`: only adds `**/*.md` to `assetsInclude`

## What `scripts/verify.mjs` enforces

- 22 `##` chapters in `src/content/raw.md`, 22 unique URL-safe station IDs, and every `objectType` registered in `StationFactory.ts`.
- A one-to-one provenance map with two HTTPS sources per chapter.
- The 12-chapter maintained core (everything in `raw.md` before the `## Panspermia` separator) must match the `compass_artifact_…` source file exactly. Editing a core chapter means editing both files.
- Presence of every DOM control the runtime needs, plus checks for pre-entry isolation, deferred 3D loading, the text-only fallback, browser history, visible canvas focus, and idle-glow draw suppression.

## Gotchas

- Vite reports an advisory warning for the deferred explorer chunk exceeding 500 kB. This is expected. Splitting Three.js into another chunk relocates the warning without reducing transfer, so do not treat chunk splitting as the fix.
- Update the visible review date whenever claims or sources in `raw.md` change, and keep `provenance.ts` in step.
- Source and build checks do not prove visual correctness. Use a browser to verify rendering changes.
- Plain `git push` works. The `gh` CLI token was reported invalid on 2026-07-30, so run `gh auth login -h github.com` only when a workflow specifically needs `gh`.

## Pointers

- `README.md`: experience, controls, accessibility, performance, and verification notes
- `next_steps.md`: objective, verified state, and the prioritized work list
