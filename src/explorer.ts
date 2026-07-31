import * as THREE from 'three';
import { World } from './scene/World';
import { CameraController } from './camera/CameraController';
import { introHtml, SECTIONS, type SectionDef } from './content/sections';
import { createStation } from './stations/StationFactory';
import { Station } from './stations/Station';
import { AudioEngine } from './audio/AudioEngine';
import { Spaceship } from './ship/Spaceship';

function required<T extends Element>(selector: string, root: ParentNode = document): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Required interface element is missing: ${selector}`);
  return element;
}

const loadingScreen = required<HTMLElement>('#loading-screen');
const explorerInterface = required<HTMLElement>('#explorer-interface');
const skipLink = required<HTMLAnchorElement>('.skip-link');
const overlay = required<HTMLElement>('#overlay');
const topbar = required<HTMLElement>('#topbar');
const atlasToggle = required<HTMLButtonElement>('#atlas-toggle');
const atlasPanel = required<HTMLElement>('#atlas-panel');
const atlasClose = required<HTMLButtonElement>('#atlas-close');
const atlasBackdrop = required<HTMLElement>('#atlas-backdrop');
const atlasList = required<HTMLElement>('#atlas-list');
const briefingBtn = required<HTMLButtonElement>('#briefing-btn');
const homeBtn = required<HTMLButtonElement>('#home-btn');
const modeToggle = required<HTMLButtonElement>('#mode-toggle');
const modeLabel = required<HTMLElement>('#mode-label');
const soundToggle = required<HTMLButtonElement>('#sound-toggle');
const soundIcon = required<HTMLElement>('#sound-icon');
const progressCount = required<HTMLElement>('#progress-count');
const atlasProgressLabel = required<HTMLElement>('#atlas-progress-label');
const atlasProgressBar = required<HTMLElement>('#atlas-progress-bar');
const locationLabel = required<HTMLElement>('#location-label');
const readingPanel = required<HTMLElement>('#reading-panel');
const panelTitle = required<HTMLElement>('.section-title', readingPanel);
const panelContent = required<HTMLElement>('.content', readingPanel);
const panelKicker = required<HTMLElement>('#panel-kicker', readingPanel);
const panelTakeaway = required<HTMLElement>('#panel-takeaway', readingPanel);
const evidenceRow = required<HTMLElement>('#evidence-row', readingPanel);
const evidenceStatus = required<HTMLElement>('#evidence-status', readingPanel);
const reviewedAt = required<HTMLElement>('#reviewed-at', readingPanel);
const panelIndex = required<HTMLElement>('#panel-index', readingPanel);
const readingTime = required<HTMLElement>('#reading-time', readingPanel);
const readingProgress = required<HTMLElement>('#reading-progress span', readingPanel);
const closeBtn = required<HTMLButtonElement>('.close-btn', readingPanel);
const copyLinkBtn = required<HTMLButtonElement>('#copy-link-btn', readingPanel);
const previousSignalBtn = required<HTMLButtonElement>('#previous-signal', readingPanel);
const nextSignalBtn = required<HTMLButtonElement>('#next-signal', readingPanel);
const previousSignalTitle = required<HTMLElement>('.chapter-title', previousSignalBtn);
const nextSignalTitle = required<HTMLElement>('.chapter-title', nextSignalBtn);
const hud = required<HTMLElement>('#hud');
const hudModeLabel = required<HTMLElement>('#hud-mode-label');
const hudInstructions = required<HTMLElement>('#hud-instructions');
const worldKeyboardHelp = required<HTMLElement>('#world-keyboard-help');
const flightControls = required<HTMLElement>('#flight-controls');
const toast = required<HTMLElement>('#toast');

const TOTAL_SIGNALS = SECTIONS.length;
const VISITED_KEY = 'fermi-explorer:visited:v1';
const HOME_POSITION = new THREE.Vector3(0, 30, 80);
const ORIGIN = new THREE.Vector3(0, 0, 0);
const HUD_ORBIT = 'Drag to orbit · scroll to zoom · select a signal to read';
const HUD_FLY = 'W/S thrust · A/D turn · Space/Shift altitude · F to exit';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointer = window.matchMedia('(pointer: coarse)');
type HistoryView = 'world' | 'briefing' | 'station';

function preferredPixelRatio() {
  const pointerCap = coarsePointer.matches ? 1.5 : 1.75;
  const pixelBudgetRatio = Math.sqrt(4_000_000 / (window.innerWidth * window.innerHeight));
  return Math.min(window.devicePixelRatio, pointerCap, pixelBudgetRatio);
}

let renderer: THREE.WebGLRenderer | null = null;
try {
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(preferredPixelRatio());
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
} catch {
  document.body.classList.add('text-only-mode');
}

const worldCanvas = renderer?.domElement ?? document.createElement('canvas');
worldCanvas.tabIndex = -1;
worldCanvas.setAttribute('aria-describedby', 'world-keyboard-help');
if (renderer) {
  explorerInterface.prepend(worldCanvas);
} else {
  worldCanvas.hidden = true;
  worldCanvas.setAttribute('aria-hidden', 'true');
}

const world = new World();
const camCtrl = new CameraController(worldCanvas);
camCtrl.setOrbitView(HOME_POSITION, ORIGIN);
worldCanvas.tabIndex = -1;
const audioEngine = new AudioEngine();

const stations: Station[] = SECTIONS.map((definition) => {
  const station = createStation(definition);
  world.scene.add(station.group);
  return station;
});
const stationById = new Map(stations.map((station) => [station.def.id, station]));
const hitSpheres = stations.map((station) => station.hitSphere);

const ship = new Spaceship();
ship.reset(new THREE.Vector3(0, 0, 15), Math.PI);
world.scene.add(ship.group);
if (renderer) {
  void renderer.compileAsync(world.scene, camCtrl.camera).catch(() => {
    // Shader compilation will fall back to the first rendered frame.
  });
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const atlasButtons = new Map<string, HTMLButtonElement>();
const visited = loadVisited();
let activeStation: Station | null = null;
let hoveredStation: Station | null = null;
let activeIndex: number | null = null;
let panelView: 'briefing' | 'station' | null = null;
let panelOpen = false;
let atlasOpen = false;
let started = false;
let runtimeLoopStarted = false;
let lastFocusedElement: HTMLElement | null = null;
let atlasReturnFocus: HTMLElement | null = null;
let cameraVicinityStation: Station | null = null;
let panelFocusRestoreTimer: number | undefined;
let toastTimer: number | undefined;
let mouseDownPosition = { x: 0, y: 0 };
let touchStartPosition = { x: 0, y: 0 };
let touchSelectionCancelled = false;

buildAtlas();
syncVisitedInterface();
updateProgress();
updateSoundInterface();
updateModeInterface();
initializeHistory();

function loadVisited(): Set<string> {
  try {
    const stored = JSON.parse(localStorage.getItem(VISITED_KEY) ?? '[]');
    if (!Array.isArray(stored)) return new Set();
    return new Set(stored.filter((id): id is string => typeof id === 'string' && stationById.has(id)));
  } catch {
    return new Set();
  }
}

function saveVisited() {
  try {
    localStorage.setItem(VISITED_KEY, JSON.stringify([...visited]));
  } catch {
    // Progress remains available for the current session when storage is unavailable.
  }
}

function buildAtlas() {
  const groups: SectionDef['family'][] = [
    'Origins',
    'Probability & filters',
    'Silence strategies',
    'Frames & frontiers',
    'Origins of life',
    'Evidence & anomalies',
    'Alien minds',
  ];

  groups.forEach((family) => {
    const group = document.createElement('section');
    group.className = 'atlas-group';

    const heading = document.createElement('h3');
    heading.className = 'atlas-group-title';
    heading.textContent = family;
    group.appendChild(heading);

    SECTIONS.filter((section) => section.family === family).forEach((section) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'atlas-signal';
      button.dataset.stationId = section.id;
      button.style.setProperty('--signal-color', section.accentColor);
      button.title = section.takeaway;

      const index = document.createElement('span');
      index.className = 'atlas-signal-index';
      index.textContent = String(section.ordinal).padStart(2, '0');

      const title = document.createElement('span');
      title.className = 'atlas-signal-title';
      title.textContent = section.shortTitle;

      const status = document.createElement('span');
      status.className = 'atlas-signal-status';
      status.setAttribute('aria-hidden', 'true');

      button.append(index, title, status);
      button.addEventListener('click', () => openStation(section));
      group.appendChild(button);
      atlasButtons.set(section.id, button);
    });

    atlasList.appendChild(group);
  });
}

function updateProgress() {
  const explored = visited.size;
  const percent = TOTAL_SIGNALS === 0 ? 0 : (explored / TOTAL_SIGNALS) * 100;
  progressCount.textContent = String(explored).padStart(2, '0');
  atlasProgressLabel.textContent = `${explored} of ${TOTAL_SIGNALS} signals explored`;
  atlasProgressBar.style.width = `${percent}%`;
}

function syncVisitedInterface() {
  stations.forEach((station) => {
    const isVisited = visited.has(station.def.id);
    station.setVisited(isVisited);
    const button = atlasButtons.get(station.def.id);
    button?.classList.toggle('visited', isVisited);
    button?.setAttribute(
      'aria-label',
      `Signal ${station.def.ordinal}: ${station.def.shortTitle}${isVisited ? ', explored' : ''}`,
    );
  });
}

function syncModalIsolation() {
  const modalOpen = panelOpen || atlasOpen;
  skipLink.inert = modalOpen;
  topbar.inert = modalOpen;
  overlay.inert = modalOpen;
  hud.inert = modalOpen;
  worldKeyboardHelp.inert = modalOpen;
  flightControls.inert = modalOpen;
  worldCanvas.inert = modalOpen;
  worldCanvas.tabIndex = renderer && started && !modalOpen ? 0 : -1;
}

function setAtlasOpen(open: boolean, restoreFocus = true) {
  const wasOpen = atlasOpen;
  if (open && !wasOpen) {
    const current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    atlasReturnFocus =
      current &&
      !loadingScreen.contains(current) &&
      !readingPanel.contains(current) &&
      current !== skipLink
        ? current
        : atlasToggle;
  }
  atlasOpen = open;
  atlasPanel.classList.toggle('open', open);
  atlasPanel.setAttribute('aria-hidden', String(!open));
  atlasPanel.inert = !open;
  atlasToggle.setAttribute('aria-expanded', String(open));
  atlasToggle.setAttribute('aria-label', open ? 'Close signal atlas' : 'Open signal atlas');
  document.body.classList.toggle('atlas-open', open);
  if (camCtrl.mode === 'fly') ship.frozen = open || panelOpen;
  syncModalIsolation();
  if (open) {
    briefingBtn.focus({ preventScroll: true });
  } else if (wasOpen && restoreFocus) {
    window.setTimeout(() => focusValidTarget(atlasReturnFocus, atlasToggle), 40);
  }
}

function setHoveredStation(station: Station | null) {
  if (hoveredStation === station) return;
  hoveredStation?.setHovered(false);
  hoveredStation = station;
  hoveredStation?.setHovered(true);
  worldCanvas.style.cursor = station ? 'pointer' : 'grab';
}

function getPointedStation(event: Pick<MouseEvent, 'clientX' | 'clientY'>): Station | null {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camCtrl.camera);
  const intersections = raycaster.intersectObjects(hitSpheres);
  if (intersections.length === 0) return null;
  const id = (intersections[0].object as THREE.Mesh & { stationId?: string }).stationId;
  return id ? stationById.get(id) ?? null : null;
}

function markVisited(station: Station) {
  if (visited.has(station.def.id)) return;
  visited.add(station.def.id);
  saveVisited();
  syncVisitedInterface();
  updateProgress();
  showToast(`Signal ${String(station.def.ordinal).padStart(2, '0')} added to expedition log`);
}

function setPanelAccent(color: string) {
  readingPanel.style.setProperty('--panel-color', color);
  document.documentElement.style.setProperty('--accent', color);
}

function preparePanelContent(html: string, enhancement?: 'drake-lab') {
  panelContent.innerHTML = html;
  const words = panelContent.textContent?.trim().split(/\s+/).filter(Boolean).length ?? 0;
  readingTime.textContent = `${Math.max(1, Math.ceil(words / 220))} min read`;

  panelContent.querySelectorAll<HTMLAnchorElement>('a').forEach((anchor) => {
    const href = anchor.getAttribute('href') ?? '';
    if (/^https?:\/\//i.test(href)) {
      anchor.target = '_blank';
      anchor.rel = 'noreferrer noopener';
    }
  });

  if (enhancement === 'drake-lab') {
    const mount = document.createElement('div');
    mount.className = 'interactive-loading';
    mount.setAttribute('role', 'status');
    mount.textContent = 'Preparing the uncertainty lab…';
    const paragraphs = panelContent.querySelectorAll(':scope > p');
    if (paragraphs[1]) paragraphs[1].after(mount);
    else panelContent.appendChild(mount);

    void import('./ui/DrakeLab')
      .then(({ createDrakeLab }) => {
        if (mount.isConnected) mount.replaceWith(createDrakeLab());
      })
      .catch(() => {
        if (mount.isConnected) {
          mount.textContent = 'The uncertainty lab could not load. The chapter remains available.';
        }
      });
  }
}

function appendEvidenceDossier(definition: SectionDef) {
  const dossier = document.createElement('aside');
  dossier.className = 'evidence-dossier';
  dossier.setAttribute('aria-label', 'Scientific evidence and sources');

  const heading = document.createElement('h3');
  heading.textContent = 'Evidence dossier';

  const note = document.createElement('p');
  note.textContent =
    'These references anchor the central claim. The status describes the kind of evidence available, not a confidence score.';

  const list = document.createElement('ol');
  definition.sources.forEach((source) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = source.url;
    link.textContent = source.title;
    link.target = '_blank';
    link.rel = 'noreferrer noopener';
    item.appendChild(link);
    list.appendChild(item);
  });

  const reviewed = document.createElement('p');
  reviewed.className = 'evidence-reviewed';
  reviewed.textContent = `Reviewed ${formatReviewDate(definition.reviewedAt)}`;
  dossier.append(heading, note, list, reviewed);
  panelContent.appendChild(dossier);
}

function formatReviewDate(date: string) {
  const parsed = new Date(`${date}T12:00:00Z`);
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

function revealPanel() {
  window.clearTimeout(panelFocusRestoreTimer);
  if (!panelOpen) {
    const current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lastFocusedElement =
      current && !atlasPanel.contains(current) && !loadingScreen.contains(current)
        ? current
        : atlasToggle;
  }
  panelOpen = true;
  setAtlasOpen(false, false);
  camCtrl.clearInput();
  ship.frozen = true;
  readingPanel.inert = false;
  readingPanel.setAttribute('aria-hidden', 'false');
  readingPanel.classList.add('open');
  document.body.classList.add('panel-open');
  updateCameraComposition();
  syncModalIsolation();
  readingPanel.scrollTop = 0;
  readingProgress.style.transform = 'scaleX(0)';
  panelTitle.focus({ preventScroll: true });
}

function openBriefing(options: { updateHistory?: boolean } = {}) {
  activeStation?.setActive(false);
  activeStation = null;
  activeIndex = null;
  panelView = 'briefing';
  setPanelAccent('#8aabff');
  panelKicker.textContent = 'Field briefing';
  panelTitle.textContent = 'Why is the universe so quiet?';
  panelTakeaway.textContent =
    'Twenty-two signals map what we know, what models imply, and where speculation begins.';
  evidenceRow.hidden = true;
  panelIndex.textContent = 'Start here';
  preparePanelContent(introHtml);
  readingPanel.dataset.entrance = 'fade';
  audioEngine.stopSection();
  if (options.updateHistory !== false) setHistoryView('briefing');
  updateChapterNavigation();
  updateActiveInterface();
  locationLabel.textContent = 'Field briefing / listening post';
  revealPanel();
  animatePanelEntrance('fade');
}

function openStation(definition: SectionDef, options: { updateHistory?: boolean } = {}) {
  const station = stationById.get(definition.id);
  if (!station) return;

  activeStation?.setActive(false);
  activeStation = station;
  activeStation.setActive(true);
  cameraVicinityStation = station;
  activeIndex = definition.ordinal - 1;
  panelView = 'station';

  setPanelAccent(definition.accentColor);
  panelKicker.textContent = `${definition.zone === 'fermi' ? 'Fermi signal' : 'Beyond Fermi'} · ${definition.family}`;
  panelTitle.textContent = definition.title;
  panelTakeaway.textContent = definition.takeaway;
  evidenceRow.hidden = false;
  evidenceStatus.textContent = definition.evidenceStatus;
  evidenceStatus.dataset.status = definition.evidenceStatus.toLowerCase().replace(/[^a-z]+/g, '-');
  reviewedAt.textContent = `Reviewed ${formatReviewDate(definition.reviewedAt)}`;
  panelIndex.textContent = `Signal ${String(definition.ordinal).padStart(2, '0')} / ${TOTAL_SIGNALS}`;
  preparePanelContent(
    definition.htmlContent,
    definition.id === 'drake-equation' ? 'drake-lab' : undefined,
  );
  appendEvidenceDossier(definition);
  readingPanel.dataset.entrance = definition.entranceAnim;

  audioEngine.playSection(definition.id, definition.audio);
  markVisited(station);
  updateChapterNavigation();
  updateActiveInterface();
  locationLabel.textContent = `Signal ${String(definition.ordinal).padStart(2, '0')} / ${definition.shortTitle}`;

  const stationPosition = new THREE.Vector3(...definition.position);
  const defaultViewDirection = new THREE.Vector3(1, 0.28, 1).normalize();
  const cameraOffset = stationPosition.lengthSq() < 1
    ? defaultViewDirection.clone()
    : stationPosition.clone().normalize().lerp(defaultViewDirection, 0.28).normalize();
  const cameraDistance = Math.max(20, station.interactionRadius * 1.5 + 8);
  cameraOffset.multiplyScalar(cameraDistance);
  camCtrl.transitionTo(stationPosition.clone().add(cameraOffset), stationPosition, reduceMotion.matches ? 0.01 : 1.65);

  if (options.updateHistory !== false) setHistoryView('station', definition.id);
  revealPanel();
  animatePanelEntrance(definition.entranceAnim);
}

function closePanel(options: { clearUrl?: boolean; restoreFocus?: boolean } = {}) {
  if (!panelOpen) return;
  panelOpen = false;
  readingPanel.classList.remove('open');
  readingPanel.setAttribute('aria-hidden', 'true');
  readingPanel.inert = true;
  document.body.classList.remove('panel-open');
  syncModalIsolation();
  updateCameraComposition();
  const closedStation = activeStation;
  activeStation?.setActive(false);
  activeStation = null;
  activeIndex = null;
  panelView = null;
  audioEngine.stopSection();
  ship.frozen = false;

  if (camCtrl.mode === 'fly') {
    camCtrl.returnToOrbit();
    camCtrl.resetChaseFollow();
  } else {
    camCtrl.returnToOrbit();
  }

  if (options.clearUrl !== false) setHistoryView('world', undefined, 'replace');
  updateActiveInterface();
  if (!renderer) {
    locationLabel.textContent = 'Text atlas / choose another signal';
    setAtlasOpen(true);
    return;
  }
  const vicinityStation = closedStation ?? cameraVicinityStation;
  locationLabel.textContent =
    camCtrl.mode === 'fly'
      ? 'Flight mode / free navigation'
      : vicinityStation
        ? `Orbit mode / ${vicinityStation.def.shortTitle} vicinity`
        : 'Origin / listening post';
  if (options.restoreFocus !== false) {
    window.clearTimeout(panelFocusRestoreTimer);
    panelFocusRestoreTimer = window.setTimeout(
      () => focusValidTarget(lastFocusedElement, atlasToggle),
      80,
    );
  }
}

function focusValidTarget(candidate: HTMLElement | null, fallback: HTMLElement) {
  const candidateIsUsable =
    candidate !== null &&
    candidate.isConnected &&
    !candidate.inert &&
    !candidate.closest('[inert]') &&
    candidate.getClientRects().length > 0;
  (candidateIsUsable ? candidate : fallback).focus({ preventScroll: true });
}

function animatePanelEntrance(type: SectionDef['entranceAnim']) {
  if (reduceMotion.matches) return;
  const keyframes: Record<SectionDef['entranceAnim'], Keyframe[]> = {
    fade: [
      { opacity: 0 },
      { opacity: 1 },
    ],
    slide: [
      { opacity: 0, transform: 'translateX(18px)' },
      { opacity: 1, transform: 'translateX(0)' },
    ],
    scale: [
      { opacity: 0, transform: 'scale(0.985)', transformOrigin: '50% 0%' },
      { opacity: 1, transform: 'scale(1)', transformOrigin: '50% 0%' },
    ],
    glitch: [
      { opacity: 0, transform: 'translateX(-7px)', filter: 'blur(2px)' },
      { opacity: 0.85, transform: 'translateX(4px)', filter: 'blur(0)' },
      { opacity: 1, transform: 'translateX(0)', filter: 'blur(0)' },
    ],
  };
  panelTitle.animate(keyframes[type], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
  panelContent.animate(keyframes[type], {
    duration: 520,
    delay: 70,
    easing: 'cubic-bezier(.22,1,.36,1)',
    fill: 'backwards',
  });
}

function updateCameraComposition() {
  const useOffset = panelOpen && window.innerWidth > 900;
  if (useOffset) {
    const panelWidth = readingPanel.getBoundingClientRect().width;
    camCtrl.camera.setViewOffset(
      window.innerWidth,
      window.innerHeight,
      panelWidth * 0.34,
      0,
      window.innerWidth,
      window.innerHeight,
    );
  } else {
    camCtrl.camera.clearViewOffset();
  }
  camCtrl.camera.updateProjectionMatrix();
}

function updateChapterNavigation() {
  if (panelView === 'briefing') {
    previousSignalBtn.disabled = true;
    previousSignalTitle.textContent = '';
    nextSignalBtn.disabled = false;
    nextSignalTitle.textContent = SECTIONS[0]?.shortTitle ?? '';
    return;
  }

  if (panelView !== 'station' || activeIndex === null) {
    previousSignalBtn.disabled = true;
    nextSignalBtn.disabled = true;
    return;
  }

  previousSignalBtn.disabled = false;
  previousSignalTitle.textContent =
    activeIndex === 0 ? 'Field briefing' : SECTIONS[activeIndex - 1].shortTitle;

  const next = SECTIONS[activeIndex + 1];
  nextSignalBtn.disabled = !next;
  nextSignalTitle.textContent = next?.shortTitle ?? 'Expedition complete';
}

function updateActiveInterface() {
  atlasButtons.forEach((button, id) => {
    const isActive = activeStation?.def.id === id;
    button.classList.toggle('active', isActive);
    if (isActive) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
}

function setHistoryView(
  view: HistoryView,
  stationId?: string,
  mode: 'push' | 'replace' = 'push',
) {
  const base = `${window.location.pathname}${window.location.search}`;
  const url = view === 'station' && stationId
    ? `${base}#${encodeURIComponent(stationId)}`
    : base;
  const existingState =
    window.history.state && typeof window.history.state === 'object'
      ? window.history.state
      : {};
  const state = {
    ...existingState,
    fermiView: view,
    stationId: view === 'station' ? stationId : undefined,
  };
  const currentState = window.history.state as { fermiView?: HistoryView; stationId?: string } | null;
  if (
    mode === 'push' &&
    window.location.href === new URL(url, window.location.href).href &&
    currentState?.fermiView === view &&
    currentState.stationId === state.stationId
  ) {
    return;
  }
  window.history[mode === 'push' ? 'pushState' : 'replaceState'](state, '', url);
}

function readHashStationId() {
  const rawHash = window.location.hash.slice(1);
  if (!rawHash) return '';
  try {
    return decodeURIComponent(rawHash);
  } catch {
    return '';
  }
}

function initializeHistory() {
  const stationId = readHashStationId();
  if (stationId && stationById.has(stationId)) {
    setHistoryView('station', stationId, 'replace');
  } else {
    setHistoryView('world', undefined, 'replace');
  }
}

function updateSoundInterface() {
  const muted = audioEngine.isMuted;
  soundToggle.setAttribute('aria-pressed', String(!muted));
  soundToggle.title = muted ? 'Turn ambient sound on' : 'Mute ambient sound';
  soundIcon.textContent = muted ? '◖×' : '◖))';
}

function updateModeInterface() {
  const flying = camCtrl.mode === 'fly';
  modeToggle.setAttribute('aria-pressed', String(flying));
  modeLabel.textContent = flying ? 'Exit flight' : 'Pilot ship';
  hudModeLabel.textContent = flying ? 'Flight mode' : 'Orbit mode';
  hudInstructions.textContent = flying ? HUD_FLY : HUD_ORBIT;
  flightControls.hidden = !flying;
  document.body.classList.toggle('fly-mode', flying);
}

function toggleFlyMode() {
  if (!renderer) {
    showToast('Flight mode requires WebGL. The text atlas remains available.');
    return;
  }
  if (panelOpen || camCtrl.transitioning) return;

  if (camCtrl.mode === 'orbit') {
    cameraVicinityStation = null;
    const cameraDirection = new THREE.Vector3();
    camCtrl.camera.getWorldDirection(cameraDirection);
    const spawnPosition = camCtrl.camera.position.clone().addScaledVector(cameraDirection, 25);
    const heading = Math.atan2(cameraDirection.x, cameraDirection.z);
    ship.reset(spawnPosition, heading);
    camCtrl.enterFlyMode(ship);
    worldCanvas.focus({ preventScroll: true });
    locationLabel.textContent = 'Flight mode / free navigation';
    showToast('Flight controls online');
  } else {
    camCtrl.exitFlyMode(ship);
    camCtrl.clearInput();
    locationLabel.textContent = 'Orbit mode / ship position';
  }

  updateModeInterface();
}

function returnHome() {
  if (!renderer) {
    if (panelOpen) closePanel({ clearUrl: false, restoreFocus: false });
    setHistoryView('world', undefined, 'replace');
    setAtlasOpen(true);
    locationLabel.textContent = 'Text atlas / choose a signal';
    showToast('Signal atlas ready');
    return;
  }

  if (panelOpen) closePanel({ clearUrl: false, restoreFocus: false });
  setAtlasOpen(false);
  if (camCtrl.mode === 'fly') camCtrl.exitFlyMode(ship);
  camCtrl.clearInput();
  cameraVicinityStation = null;
  camCtrl.transitionTo(HOME_POSITION, ORIGIN, reduceMotion.matches ? 0.01 : 1.4);
  setHistoryView('world', undefined, 'replace');
  updateModeInterface();
  locationLabel.textContent = 'Origin / listening post';
  showToast('Returning to the listening post');
}

export async function beginExperience(withSound: boolean) {
  if (started) return;
  started = true;

  if (withSound) {
    try {
      await audioEngine.resume();
    } catch {
      audioEngine.setMuted(true);
      showToast('Audio could not start. The expedition will remain silent.');
    }
  } else {
    audioEngine.setMuted(true);
  }

  updateSoundInterface();
  explorerInterface.inert = false;
  explorerInterface.setAttribute('aria-hidden', 'false');
  loadingScreen.inert = true;
  loadingScreen.setAttribute('aria-hidden', 'true');
  document.body.classList.add('started');
  syncModalIsolation();
  loadingScreen.classList.add('hidden');
  startRuntimeLoop();
  if (!renderer) {
    modeToggle.hidden = true;
    hudModeLabel.textContent = 'Text atlas';
    hudInstructions.textContent = 'Choose a signal from the atlas to begin reading';
    locationLabel.textContent = 'Text atlas / 3D unavailable';
  }
  const deepLink = readHashStationId();
  const linkedStation = deepLink ? stationById.get(deepLink) : undefined;
  if (linkedStation) {
    openStation(linkedStation.def, { updateHistory: false });
  } else {
    setAtlasOpen(true);
  }
  if (!renderer) {
    showToast('3D graphics are unavailable. Every chapter remains accessible in the atlas.');
  }
  window.setTimeout(
    () => {
      loadingScreen.style.display = 'none';
    },
    reduceMotion.matches ? 0 : 700,
  );
}

async function toggleSound() {
  const shouldMute = !audioEngine.isMuted;
  if (!shouldMute) {
    try {
      await audioEngine.resume();
    } catch {
      showToast('Audio is unavailable in this browser');
      return;
    }
  }
  audioEngine.setMuted(shouldMute);
  updateSoundInterface();
  showToast(shouldMute ? 'Sound muted' : 'Sound online');
}

function showToast(message: string) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2600);
}

function isWorldFocused() {
  return document.activeElement === worldCanvas || document.activeElement === document.body;
}

skipLink.addEventListener('click', (event) => {
  event.preventDefault();
  setAtlasOpen(true);
});
atlasToggle.addEventListener('click', () => setAtlasOpen(!atlasOpen));
atlasClose.addEventListener('click', () => setAtlasOpen(false));
atlasBackdrop.addEventListener('click', () => {
  if (panelOpen) closePanel();
  else setAtlasOpen(false);
});
briefingBtn.addEventListener('click', () => openBriefing());
homeBtn.addEventListener('click', returnHome);
modeToggle.addEventListener('click', toggleFlyMode);
soundToggle.addEventListener('click', () => void toggleSound());
closeBtn.addEventListener('click', () => closePanel());

previousSignalBtn.addEventListener('click', () => {
  if (panelView !== 'station' || activeIndex === null) return;
  if (activeIndex === 0) openBriefing();
  else openStation(SECTIONS[activeIndex - 1]);
});

nextSignalBtn.addEventListener('click', () => {
  if (panelView === 'briefing') {
    openStation(SECTIONS[0]);
    return;
  }
  if (panelView === 'station' && activeIndex !== null && SECTIONS[activeIndex + 1]) {
    openStation(SECTIONS[activeIndex + 1]);
  }
});

copyLinkBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    showToast('Expedition link copied');
  } catch {
    showToast('Copy the current address from your browser');
  }
});

stations.forEach((station) => {
  station.labelEl.addEventListener('click', () => {
    if (!panelOpen && camCtrl.mode === 'orbit') openStation(station.def);
  });
  station.labelEl.addEventListener('pointerenter', () => setHoveredStation(station));
  station.labelEl.addEventListener('pointerleave', () => setHoveredStation(null));
  station.labelEl.addEventListener('focus', () => setHoveredStation(station));
  station.labelEl.addEventListener('blur', () => setHoveredStation(null));
});

worldCanvas.addEventListener('mousedown', (event) => {
  mouseDownPosition = { x: event.clientX, y: event.clientY };
});

worldCanvas.addEventListener('mouseup', (event) => {
  const distance = Math.hypot(
    event.clientX - mouseDownPosition.x,
    event.clientY - mouseDownPosition.y,
  );
  if (distance > 5 || panelOpen || camCtrl.mode === 'fly') return;
  const station = getPointedStation(event);
  if (station) openStation(station.def);
});

worldCanvas.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || panelOpen || camCtrl.mode === 'fly') return;
  setHoveredStation(getPointedStation(event));
});

worldCanvas.addEventListener('pointerleave', () => setHoveredStation(null));

worldCanvas.addEventListener('touchstart', (event) => {
  if (event.touches.length !== 1) {
    touchSelectionCancelled = true;
    return;
  }
  touchSelectionCancelled = false;
  touchStartPosition = {
    x: event.touches[0].clientX,
    y: event.touches[0].clientY,
  };
}, { passive: true });

worldCanvas.addEventListener('touchmove', (event) => {
  if (event.touches.length !== 1) {
    touchSelectionCancelled = true;
    return;
  }
  const distance = Math.hypot(
    event.touches[0].clientX - touchStartPosition.x,
    event.touches[0].clientY - touchStartPosition.y,
  );
  if (distance > 8) touchSelectionCancelled = true;
}, { passive: true });

worldCanvas.addEventListener('touchend', (event) => {
  if (touchSelectionCancelled) {
    if (event.touches.length === 0) touchSelectionCancelled = false;
    return;
  }
  const touch = event.changedTouches[0];
  if (!touch || panelOpen || camCtrl.mode === 'fly') return;
  const distance = Math.hypot(
    touch.clientX - touchStartPosition.x,
    touch.clientY - touchStartPosition.y,
  );
  if (distance > 8) return;
  const station = getPointedStation(touch);
  if (station) openStation(station.def);
  if (event.touches.length === 0) touchSelectionCancelled = false;
});

flightControls.querySelectorAll<HTMLButtonElement>('[data-flight-key]').forEach((button) => {
  const key = button.dataset.flightKey ?? '';
  let pressed = false;
  let keyboardClickPending = false;
  let fallbackReleaseTimer: number | undefined;
  const press = () => {
    if (pressed) return;
    pressed = true;
    camCtrl.setVirtualKey(key, true);
    button.classList.add('active');
  };
  const release = () => {
    if (!pressed) return;
    pressed = false;
    camCtrl.setVirtualKey(key, false);
    button.classList.remove('active');
  };
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    press();
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
  button.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    keyboardClickPending = true;
    press();
  });
  button.addEventListener('keyup', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    release();
    window.setTimeout(() => {
      keyboardClickPending = false;
    }, 0);
  });
  button.addEventListener('click', (event) => {
    if (event.detail !== 0 || keyboardClickPending) return;
    window.clearTimeout(fallbackReleaseTimer);
    press();
    fallbackReleaseTimer = window.setTimeout(release, 180);
  });
  button.addEventListener('blur', release);
});

readingPanel.addEventListener('scroll', () => {
  const scrollable = readingPanel.scrollHeight - readingPanel.clientHeight;
  const progress = scrollable <= 0 ? 1 : readingPanel.scrollTop / scrollable;
  readingProgress.style.transform = `scaleX(${THREE.MathUtils.clamp(progress, 0, 1)})`;
}, { passive: true });

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (panelOpen) closePanel();
    else if (atlasOpen) setAtlasOpen(false);
    return;
  }

  if (event.key === 'Tab' && panelOpen) {
    const focusable = Array.from(
      readingPanel.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => !element.inert);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (first && last) {
      if (!readingPanel.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === panelTitle)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    return;
  }

  if (event.key === 'Tab' && atlasOpen) {
    const focusable = Array.from(
      atlasPanel.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex]:not([tabindex="-1"])'),
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (first && last) {
      if (!atlasPanel.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    return;
  }

  if (!isWorldFocused()) return;
  const key = event.key.toLowerCase();
  if (key === 'f' && !event.repeat) toggleFlyMode();
  if (key === 'm' && !event.repeat) void toggleSound();
  if (key === 'g' && !event.repeat) setAtlasOpen(!atlasOpen);
  if (camCtrl.mode === 'fly' && (event.key === ' ' || event.key === 'Shift')) {
    event.preventDefault();
  }
});

window.addEventListener('popstate', (event) => {
  if (!started) return;
  const state = event.state as { fermiView?: HistoryView; stationId?: string } | null;
  const stationId = state?.stationId ?? readHashStationId();
  const station = stationId ? stationById.get(stationId) : undefined;

  if ((state?.fermiView === 'station' || stationId) && station) {
    openStation(station.def, { updateHistory: false });
    return;
  }
  if (state?.fermiView === 'briefing') {
    openBriefing({ updateHistory: false });
    return;
  }

  if (!renderer) {
    if (panelOpen) closePanel({ clearUrl: false, restoreFocus: false });
    if (!atlasOpen) setAtlasOpen(true, false);
    locationLabel.textContent = 'Text atlas / choose a signal';
    return;
  }

  if (panelOpen) closePanel({ clearUrl: false });
  if (atlasOpen) setAtlasOpen(false, false);
});

window.addEventListener('resize', () => {
  renderer?.setSize(window.innerWidth, window.innerHeight);
  renderer?.setPixelRatio(preferredPixelRatio());
  camCtrl.camera.aspect = window.innerWidth / window.innerHeight;
  updateCameraComposition();
});

if (renderer) {
  worldCanvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    showToast('The star map paused while graphics recover');
  });

  worldCanvas.addEventListener('webglcontextrestored', () => {
    showToast('Star map restored');
  });
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    void audioEngine.suspend();
  } else if (started && !audioEngine.isMuted) {
    void audioEngine.resume().catch(() => {
      audioEngine.setMuted(true);
      updateSoundInterface();
    });
  }
});

const PROXIMITY_OPEN = 12;
const PROXIMITY_CLEAR = 18;
let lastProximityStation: Station | null = null;

function distanceToStation(station: Station): number {
  const [x, y, z] = station.def.position;
  return Math.hypot(
    ship.position.x - x,
    ship.position.y - y,
    ship.position.z - z,
  );
}

function checkProximity() {
  if (panelOpen || camCtrl.mode !== 'fly' || camCtrl.transitioning) return;

  if (lastProximityStation && distanceToStation(lastProximityStation) > PROXIMITY_CLEAR) {
    lastProximityStation = null;
  }

  let nearest: { station: Station; distance: number } | null = null;
  for (const station of stations) {
    const distance = distanceToStation(station);
    if (!nearest || distance < nearest.distance) nearest = { station, distance };
  }

  if (nearest && nearest.distance < PROXIMITY_OPEN && nearest.station !== lastProximityStation) {
    lastProximityStation = nearest.station;
    openStation(nearest.station.def);
  }
}

const clock = new THREE.Clock();
let lastRenderedAt = 0;

function startRuntimeLoop() {
  if (runtimeLoopStarted) return;
  runtimeLoopStarted = true;

  if (renderer) {
    renderer.setAnimationLoop(animate);
  } else {
    window.setInterval(() => audioEngine.tick(), 50);
  }
}

function animate(now = 0) {
  const interfaceObscuresWorld = !started || panelOpen || atlasOpen;
  const minimumFrameInterval = interfaceObscuresWorld ? 80 : 0;
  if (now - lastRenderedAt < minimumFrameInterval) return;
  lastRenderedAt = now;

  const delta = Math.min(clock.getDelta(), interfaceObscuresWorld ? 0.1 : 0.05);
  const elapsed = clock.elapsedTime;
  const visualTime = reduceMotion.matches ? 0 : elapsed;

  if (!reduceMotion.matches) world.update(visualTime);
  ship.update(delta, camCtrl.keys, camCtrl.mode === 'fly', reduceMotion.matches);

  if (panelOpen) {
    camCtrl.update(delta);
  } else if (camCtrl.mode === 'fly' && !camCtrl.transitioning) {
    camCtrl.updateFly(delta, ship);
  } else {
    camCtrl.update(delta);
  }

  audioEngine.tick();
  const showWorldLabels = !panelOpen && !atlasOpen;
  stations.forEach((station) => {
    station.update(
      visualTime,
      camCtrl.camera,
      overlay,
      reduceMotion.matches,
      showWorldLabels,
    );
  });
  checkProximity();
  renderer?.render(world.scene, camCtrl.camera);
}

(window as Window & {
  __fermi?: {
    ship: Spaceship;
    camCtrl: CameraController;
    stations: Station[];
    openStation: (id: string) => void;
    openBriefing: () => void;
  };
}).__fermi = {
  ship,
  camCtrl,
  stations,
  openStation: (id: string) => {
    const station = stationById.get(id);
    if (station) openStation(station.def);
  },
  openBriefing,
};
