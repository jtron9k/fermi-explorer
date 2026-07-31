import './styles.css';

function required<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Required entry element is missing: ${selector}`);
  return element;
}

const loadingScreen = required<HTMLElement>('#loading-screen');
const bootStatusCopy = required<HTMLElement>('#boot-status-copy');
const enterBtn = required<HTMLButtonElement>('#enter-btn');
const enterLabel = required<HTMLElement>('#enter-label');
const enterSilentBtn = required<HTMLButtonElement>('#enter-silent-btn');

let launching = false;
let explorerPromise: Promise<typeof import('./explorer')> | null = null;

function loadExplorer() {
  explorerPromise ??= import('./explorer');
  return explorerPromise;
}

function preloadExplorer() {
  void loadExplorer().catch(() => {
    explorerPromise = null;
  });
}

async function launch(withSound: boolean) {
  if (launching) return;
  launching = true;
  loadingScreen.setAttribute('aria-busy', 'true');
  enterBtn.disabled = true;
  enterSilentBtn.disabled = true;
  enterLabel.textContent = 'Calibrating the field…';
  bootStatusCopy.textContent = 'Preparing the interactive atlas';

  try {
    const { beginExperience } = await loadExplorer();
    await beginExperience(withSound);
  } catch {
    launching = false;
    loadingScreen.removeAttribute('aria-busy');
    enterBtn.disabled = false;
    enterSilentBtn.disabled = false;
    enterLabel.textContent = 'Try the expedition again';
    bootStatusCopy.textContent = 'The 3D field could not start in this browser';
  }
}

enterBtn.addEventListener('click', () => void launch(true));
enterSilentBtn.addEventListener('click', () => void launch(false));

for (const button of [enterBtn, enterSilentBtn]) {
  button.addEventListener('pointerenter', preloadExplorer, { once: true });
  button.addEventListener('focus', preloadExplorer, { once: true });
  button.addEventListener('touchstart', preloadExplorer, { once: true, passive: true });
}
