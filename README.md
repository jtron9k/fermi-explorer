# Fermi Explorer

Fermi Explorer is an interactive spatial essay about cosmic silence. It combines a
Three.js star map, 22 illustrated argument stations, generative audio, a navigable
field guide, and an uncertainty-based Drake Equation lab.

## Experience

- The signal atlas groups the material into seven conceptual families.
- Every station remains available through both the 3D world and semantic HTML controls.
- Opening a station records progress locally and creates a shareable URL fragment.
- Browser Back moves through previously opened signals and returns to the world.
- The reader includes reading time, chapter navigation, scroll progress, focus handling,
  and a responsive full-screen mobile layout.
- Every chapter includes an evidence classification, a concise takeaway, a visible
  review date, and two external sources for further reading.
- The Drake Equation station includes 25,000 deterministic Monte Carlo draws over
  editable illustrative ranges. The component labels those ranges as thought
  experiments rather than scientific priors.
- Audio starts only after an explicit choice and remains controllable from the top bar.
- If WebGL cannot initialize, the complete atlas and reading experience remain
  available in a text-first mode.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Orbit | Drag | Drag |
| Zoom | Scroll | Pinch |
| Open a signal | Select its object, label, or atlas entry | Tap its label or atlas entry |
| Open the atlas | Top-left menu or `G` while the star map has focus | Top-left menu |
| Flight mode | Top-bar control or `F` while the star map has focus | Top-bar control |
| Flight thrust | `W` / `S` | On-screen controls |
| Flight turn | `A` / `D` | On-screen controls |
| Flight altitude | `Space` / `Shift`, with `E` / `Q` as alternates | On-screen controls |
| Mute | Top-bar control or `M` while the star map has focus | Top-bar control |
| Close a panel | `Escape` or close control | Close control |

## Development

```sh
npm install
npm run dev
```

The application uses Vite, TypeScript, Three.js, `marked`, and the Web Audio API.
It has no server-side runtime or external data dependency.

## Verification

```sh
npm run check
```

`npm run check` performs content and interface integrity tests, runs strict TypeScript
checking, and creates a production build. The integrity tests verify:

- 22 Markdown chapters and 22 unique, URL-safe station IDs
- registration of every referenced 3D object type
- a complete one-to-one provenance map with two HTTPS sources per chapter
- exact synchronization between the maintained 12-chapter core and its source artifact
- presence of every DOM control required by the runtime
- continued integration of the Drake uncertainty lab
- pre-entry isolation, deferred 3D loading, text-only fallback, browser history,
  visible canvas focus, and idle-glow draw suppression
- absence of a previously identified source-text corruption

## Accessibility and performance

- The atlas duplicates every canvas destination as a keyboard-accessible HTML control.
- The reader uses dialog semantics, restores focus, traps focus while open, supports
  `Escape`, and provides previous and next chapter controls.
- The entry screen isolates hidden controls, supports short viewports and high text
  zoom, and transfers focus cleanly into the atlas or reader.
- Motion-sensitive visitors receive static ambient objects and near-instant camera
  transitions through `prefers-reduced-motion`; decorative ship and station easing
  also stops.
- Touch users receive pinch zoom and complete on-screen flight controls. Those
  controls also support keyboards and synthesized assistive-technology clicks.
- Rendering uses a four-million-pixel budget, precompiles scene shaders, removes
  idle glow shells from the draw list, shares glow geometry, caches
  compositor-positioned labels, and throttles the obscured 3D world while menus
  or articles cover it.
- Audio initializes lazily, so silent entry works even if Web Audio is unavailable.

The initial entry script is approximately 1.4 kB compressed. The Three.js experience
loads on entry intent and remains a deferred chunk of approximately 184 kB compressed;
the Drake lab is a separate 4.2 kB compressed chunk loaded only from its chapter.
Vite still reports its advisory 500 kB raw-chunk warning for the deferred explorer.
Splitting Three.js solely to relocate that warning would not reduce first-visit transfer.
