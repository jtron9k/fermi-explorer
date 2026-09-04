# Fermi Explorer: Next Steps

Last updated: 2026-07-30

## Objective

Make Fermi Explorer a scientifically careful, fast, accessible, resilient
interactive spatial essay that is ready to publish.

## Start here next session

1. Follow the startup instruction in `AGENTS.md`: run
   `git status --short --branch` and `git remote -v`, then pull with
   `git pull --ff-only` before editing.
2. Confirm that `origin` remains
   `https://github.com/jtron9k/fermi-explorer.git` and that the active branch
   tracks `origin/main`.
3. Reread this handoff after synchronization and verify its claims against the
   integrated files.
4. Run `npm run check` before making further changes.
5. Git fetch, pull, and push use a working credential path. The separate
   `gh auth status` check reported an invalid GitHub CLI token on 2026-07-30;
   run `gh auth login -h github.com` before a workflow specifically needs `gh`.

## Verified handoff state

`npm run check` passed on 2026-07-30. It verified 22 chapters, 22 unique
stations, 22 registered object types, 44 evidence sources, and 41 required
interface controls; strict TypeScript checking and the production build also
passed.

Local `main` tracks `origin/main`. Commit `4d40af3` established the verified
project as the repository's initial history, and `git pull --ff-only` reported
that local and remote were synchronized immediately after publication.

The current production build contains:

- a 2.87 kB entry script, 1.37 kB gzip;
- a deferred 681.53 kB explorer script, 184.07 kB gzip;
- a lazy 12.18 kB Drake lab script, 4.16 kB gzip;
- 26.21 kB of initial CSS, 6.71 kB gzip; and
- 8.67 kB of Drake lab CSS, 2.32 kB gzip.

The deferred explorer still triggers Vite's advisory warning for raw chunks
larger than 500 kB. Splitting Three.js into another chunk would relocate the
warning without reducing transfer, so do not treat chunk splitting alone as a
performance improvement.

## Completed in the current pass

- Built a cinematic entry screen, signal atlas, 22 station field, reading
  dialog, exploration progress, deep links, browser history, touch controls,
  flight mode, and opt-in generative audio.
- Added a deterministic 25,000-draw Drake Equation uncertainty lab with
  editable illustrative ranges and explicit caveats.
- Added an evidence classification, takeaway, review date, and two scientific
  sources to every chapter.
- Corrected material scientific framing for K2-18 b, Project Hephaistos,
  panspermia, shadow biospheres, technosignatures, 'Oumuamua, UAP, and
  postbiological aestivation.
- Kept the maintained 12-chapter core byte-identical to the original source
  artifact.
- Expanded `scripts/verify.mjs` to enforce the content, provenance, source
  synchronization, DOM, accessibility, fallback, navigation, and performance
  contracts.
- Isolated all explorer controls until entry with `inert` and `aria-hidden`.
- Added a text-first fallback that keeps the atlas and every article usable
  when WebGL construction fails.
- Repaired dialog focus, modal isolation, accessible state labels, keyboard
  flight controls, high-zoom entry scrolling, canvas focus help, safe areas,
  multi-touch cancellation, reduced motion, and station state announcements.
- Corrected the final static accessibility re-audit findings: Back navigation
  restores focus, entry focuses its destination before the fade completes,
  modal isolation includes the skip link and HUD, text-only Close and Home
  return to the atlas, chapter navigation meets normal-text contrast, and the
  entry shell respects padded 320-pixel viewports.
- Added browser Back and Forward behavior for stations and the briefing.
- Introduced a four-million-pixel render budget with device-pixel-ratio caps of
  1.75 on desktop and 1.5 on coarse-pointer devices.
- Shared glow geometry and station-level glow materials, then removed all 117
  idle glow shells from the draw list. The audit measured unique scene geometry
  falling from 305 to 188 and geometry storage falling from 2.90 MB to 1.71 MB.
- Replaced moving station-label backdrop blur with an opaque treatment, moved
  label positioning to compositor transforms, cached unchanged presentation
  state, and skipped label projection while a modal covers the world.
- Split the lightweight entry shell from the Three.js explorer and lazy-loaded
  the Drake lab from its chapter.
- Cached the deferred explorer import and preloaded it on clear entry intent.
  The render loop now starts only after explicit entry, so hover or focus
  preloading does not leave a covered scene rendering.
- Updated dependencies; the last completed `npm audit` reported zero
  vulnerabilities.
- Established `jtron9k/fermi-explorer` as the canonical public GitHub
  repository on the `main` branch. The remote was empty before this verified
  project became its initial history.

## Next work, in priority order

### 1. Complete live experience validation

Run the production build in a real browser and test:

- desktop pointer and keyboard-only navigation;
- mobile touch, pinch, and on-screen flight controls;
- screen-reader names, dialog boundaries, and focus restoration;
- reduced motion;
- 400 percent zoom and the 320 by 256 CSS-pixel reflow case;
- Back and Forward traversal through stations and briefing;
- direct station URL fragments, including malformed fragments;
- WebGL initialization failure and text-only recovery; and
- power and frame behavior before entry, while panels obscure the world, and
  after returning to the scene.

The prior environment had no usable in-app browser backend, so source and build
checks do not prove visual correctness.

### 2. Remove the remaining measured render hot spots

1. Move particle-ring vertical animation into a vertex shader. The current CPU
   path recalculates 5,500 vertices and uploads 22 position buffers per frame,
   totaling 66 kB per frame.
2. Add sustained-frame-time adaptation that lowers the pixel budget when frame
   time remains above approximately 20 to 22 ms. Keep the existing four-million
   pixel ceiling as the initial cap.

### 3. Reduce the deferred explorer bundle

Compile `src/content/raw.md` at build time so `marked` does not ship to visitors.
The controlled audit estimated that the runtime parser contributes about 41 kB
raw and 11 kB Brotli, plus a roughly 17 ms cold parse in the local benchmark.
Verify current Vite 8 virtual-module hooks before implementing this change, move
`marked` to development dependencies, and add an integrity assertion for the
generated content path.

### 4. Finish scientific and publication checks

- Run a status-only live check of all 44 provenance URLs. Some publishers may
  return bot challenges; record those separately from broken links and never
  stream response bodies into the terminal.
- Perform a second editorial audit for overconfident or time-sensitive claims
  in `src/content/raw.md`.
- Update the review date whenever claims or sources change.
- Generate and visually inspect a site-specific social preview image before
  adding Open Graph and X image metadata.
- Confirm the hosting target. This project has no `.openai/hosting.json`.
- Run `npm audit`, `npm run check`, and a production smoke test immediately
  before publishing.

## Key files

- `src/main.ts`: entry bootstrap and deferred explorer preload
- `src/explorer.ts`: world, navigation, panels, audio, fallbacks, and history
- `src/content/raw.md`: maintained 22-chapter essay
- `src/content/provenance.ts`: evidence status, takeaway, and sources
- `src/content/sections.ts`: station definitions and Markdown compilation
- `src/ui/DrakeLab.ts`: uncertainty lab
- `src/stations/effects/ParticleRing.ts`: remaining CPU animation hot spot
- `src/stations/Station.ts`: station labels and glow state
- `scripts/verify.mjs`: integrity gate
- `README.md`: experience, controls, and verification notes
