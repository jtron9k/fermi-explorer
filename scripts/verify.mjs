import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const index = read('index.html');
const main = read('src/main.ts');
const explorer = read('src/explorer.ts');
const runtime = `${main}\n${explorer}`;
const styles = read('src/styles.css');
const sections = read('src/content/sections.ts');
const factory = read('src/stations/StationFactory.ts');
const station = read('src/stations/Station.ts');
const glowEffect = read('src/stations/effects/GlowEffect.ts');
const raw = read('src/content/raw.md');
const provenance = read('src/content/provenance.ts');
const sourceArtifact = read('compass_artifact_wf-63e87536-a086-4c25-bbd0-82605eca3d22_text_markdown.md');

function invariant(condition, message) {
  if (!condition) throw new Error(message);
}

const headings = [...raw.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
const stationIds = [...sections.matchAll(/^\s{4}id: '([^']+)'/gm)].map((match) => match[1]);
const objectTypes = [...sections.matchAll(/^\s{4}objectType: '([^']+)'/gm)].map((match) => match[1]);
const registeredTypes = new Set(
  [...factory.matchAll(/^\s{2}([A-Za-z]+): \{ create:/gm)].map((match) => match[1]),
);

invariant(headings.length === 22, `Expected 22 content chapters; found ${headings.length}.`);
invariant(stationIds.length === 22, `Expected 22 station definitions; found ${stationIds.length}.`);
invariant(new Set(stationIds).size === stationIds.length, 'Station IDs must be unique.');
invariant(
  stationIds.every((id) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)),
  'Station IDs must remain URL-safe slugs.',
);
invariant(
  objectTypes.every((type) => registeredTypes.has(type)),
  `Unknown station type: ${objectTypes.find((type) => !registeredTypes.has(type))}.`,
);

const provenanceIds = [
  ...provenance.matchAll(/^\s{2}(?:'([^']+)'|([a-z]+)):\s\{$/gm),
].map((match) => match[1] ?? match[2]);
invariant(provenanceIds.length === 22, `Expected 22 provenance entries; found ${provenanceIds.length}.`);
invariant(
  new Set(provenanceIds).size === provenanceIds.length,
  'Provenance IDs must be unique.',
);
invariant(
  stationIds.every((id) => provenanceIds.includes(id)),
  `Missing provenance for station: ${stationIds.find((id) => !provenanceIds.includes(id))}.`,
);
invariant(
  provenanceIds.every((id) => stationIds.includes(id)),
  `Provenance references an unknown station: ${provenanceIds.find((id) => !stationIds.includes(id))}.`,
);
const sourceUrls = [...provenance.matchAll(/url: '([^']+)'/g)].map((match) => match[1]);
invariant(
  sourceUrls.length === provenanceIds.length * 2,
  `Expected two sources per station; found ${sourceUrls.length} sources for ${provenanceIds.length} stations.`,
);
invariant(
  sourceUrls.every((url) => /^https:\/\//.test(url)),
  'Every provenance source must use HTTPS.',
);
const evidenceStatuses = [
  ...provenance.matchAll(/^\s{4}evidenceStatus: '([^']+)'/gm),
].map((match) => match[1]);
const allowedEvidenceStatuses = new Set([
  'Observed',
  'Model-dependent',
  'Active debate',
  'Speculative',
]);
invariant(
  evidenceStatuses.length === provenanceIds.length,
  'Every provenance entry must define an evidence status.',
);
invariant(
  evidenceStatuses.every((status) => allowedEvidenceStatuses.has(status)),
  `Unknown evidence status: ${evidenceStatuses.find((status) => !allowedEvidenceStatuses.has(status))}.`,
);
invariant(
  [...provenance.matchAll(/^\s{4}takeaway:/gm)].length === provenanceIds.length,
  'Every provenance entry must define a takeaway.',
);

const requiredIdSelectors = [
  ...runtime.matchAll(/required<[^>]+>\('#([a-z0-9-]+)'/gi),
].map((match) => match[1]);
for (const id of requiredIdSelectors) {
  invariant(index.includes(`id="${id}"`), `main.ts requires #${id}, but index.html does not define it.`);
}

for (const documentText of [raw, sourceArtifact]) {
  invariant(
    !documentText.includes('pursno senator'),
    'The known conclusion-text corruption has returned.',
  );
}

const maintainedCore = raw.split('\n---\n\n## Panspermia')[0].trim();
invariant(
  maintainedCore === sourceArtifact.trim(),
  'The 12-chapter source artifact and maintained core content have diverged.',
);

invariant(raw.startsWith("# Fermi's Paradox"), 'The field guide introduction is missing.');
invariant(
  runtime.includes("definition.id === 'drake-equation' ? 'drake-lab'"),
  'The Drake uncertainty lab is no longer connected to its station.',
);
invariant(
  main.includes("import('./explorer')"),
  'The 3D explorer must remain in a deferred dynamic chunk.',
);
invariant(
  explorer.includes("loadingScreen.classList.add('hidden');\n  startRuntimeLoop();") &&
    explorer.includes('if (runtimeLoopStarted) return;'),
  'Intent preload must not start the render loop before explicit entry.',
);
invariant(
  explorer.includes("import('./ui/DrakeLab')"),
  'The Drake uncertainty lab must remain lazy-loaded from its chapter.',
);
invariant(
  index.includes('id="explorer-interface" aria-hidden="true" inert'),
  'The pre-entry explorer interface must remain hidden and inert.',
);
invariant(
  explorer.includes('loadingScreen.inert = true') &&
    explorer.includes('explorerInterface.inert = false'),
  'Entry must transfer interaction from the loading screen to the explorer.',
);
const beginExperienceStart = explorer.indexOf('export async function beginExperience');
const entryDestinationStart = explorer.indexOf('const deepLink = readHashStationId();', beginExperienceStart);
const entryDisplayTimerStart = explorer.indexOf('window.setTimeout(', entryDestinationStart);
invariant(
  beginExperienceStart >= 0 &&
    entryDestinationStart > beginExperienceStart &&
    entryDisplayTimerStart > entryDestinationStart,
  'Entry must focus the atlas or deep-linked chapter before the loading transition completes.',
);
invariant(
  explorer.includes("document.body.classList.add('text-only-mode')"),
  'A text-only fallback must remain available when WebGL cannot initialize.',
);
invariant(
  explorer.includes("locationLabel.textContent = 'Text atlas / choose another signal';") &&
    explorer.includes("showToast('Signal atlas ready');"),
  'Text-only Close and Home actions must return visitors to the signal atlas.',
);
invariant(
  styles.includes('canvas:focus-visible'),
  'The keyboard-operable star map must retain a visible focus treatment.',
);
invariant(
  explorer.includes('skipLink.inert = modalOpen;') &&
    explorer.includes('hud.inert = modalOpen;') &&
    explorer.includes('worldKeyboardHelp.inert = modalOpen;'),
  'Modal dialogs must isolate skip-link and HUD content from assistive technology.',
);
invariant(
  explorer.includes("window.addEventListener('popstate'"),
  'Browser history must remain connected to article navigation.',
);
invariant(
  explorer.includes("if (panelOpen) closePanel({ clearUrl: false });"),
  'Browser history must restore focus when it closes the reading dialog.',
);
invariant(
  glowEffect.includes('new THREE.Mesh(geometry, material)') &&
    !glowEffect.includes('geometry.clone()'),
  'Glow shells must share source geometry.',
);
invariant(
  station.includes('glow.visible = glowOpacity > 0.005'),
  'Idle station glow shells must remain outside the draw list.',
);
invariant(
  station.includes('if (transform !== this.lastLabelTransform)') &&
    explorer.includes('const showWorldLabels = !panelOpen && !atlasOpen;') &&
    !styles.includes('backdrop-filter: blur(6px)'),
  'Moving station labels must avoid unchanged DOM writes and backdrop blur.',
);
invariant(
  styles.includes('top: calc(12px + env(safe-area-inset-top, 0px));') &&
    styles.includes('left: calc(12px + env(safe-area-inset-left, 0px));') &&
    styles.includes('width: min(1180px, 100%);') &&
    /\.chapter-direction\s*\{\s*color: var\(--muted\);/.test(styles),
  'Entry reflow, skip-link safe areas, and chapter navigation contrast must remain accessible.',
);
invariant(
  /reviewedAt: '\d{4}-\d{2}-\d{2}'/.test(sections),
  'The scientific review date must remain an ISO date.',
);

console.log(
  `Verified ${headings.length} chapters, ${stationIds.length} unique stations, ` +
  `${new Set(objectTypes).size} registered object types, ${sourceUrls.length} evidence sources, ` +
  `and ${requiredIdSelectors.length} required UI controls.`,
);
