import './drake-lab.css';

type ParameterKey = 'rStar' | 'fPlanets' | 'nEarthlike' | 'fLife' | 'fIntelligence' | 'fCommunicating' | 'lYears';

interface ParameterDefinition {
  key: ParameterKey;
  symbol: string;
  name: string;
  description: string;
  unit: string;
  fraction: boolean;
}

interface Range {
  min: number;
  max: number;
}

interface Preset {
  label: string;
  description: string;
  ranges: Record<ParameterKey, Range>;
}

interface SimulationResult {
  probabilityBelowOne: number;
  medianLog10: number;
  lowerLog10: number;
  upperLog10: number;
  histogramMinLog10: number;
  histogramMaxLog10: number;
  histogram: number[];
}

const SAMPLE_COUNT = 25_000;
const HISTOGRAM_BINS = 32;
const FIXED_SEED = 0x4645_524d;

const PARAMETERS: ParameterDefinition[] = [
  {
    key: 'rStar',
    symbol: 'R*',
    name: 'Star formation rate',
    description: 'Potentially suitable stars formed in the Milky Way each year.',
    unit: 'stars/year',
    fraction: false,
  },
  {
    key: 'fPlanets',
    symbol: 'fₚ',
    name: 'Fraction with planets',
    description: 'Share of suitable stars that form planetary systems.',
    unit: 'fraction',
    fraction: true,
  },
  {
    key: 'nEarthlike',
    symbol: 'nₑ',
    name: 'Potentially habitable worlds',
    description: 'Average candidate worlds per planetary system.',
    unit: 'worlds/system',
    fraction: false,
  },
  {
    key: 'fLife',
    symbol: 'fₗ',
    name: 'Fraction where life emerges',
    description: 'Share of candidate worlds on which life begins.',
    unit: 'fraction',
    fraction: true,
  },
  {
    key: 'fIntelligence',
    symbol: 'fᵢ',
    name: 'Fraction developing intelligence',
    description: 'Share of life-bearing worlds that develop technological intelligence.',
    unit: 'fraction',
    fraction: true,
  },
  {
    key: 'fCommunicating',
    symbol: 'f꜀',
    name: 'Fraction becoming detectable',
    description: 'Share of technological civilizations that produce detectable signals.',
    unit: 'fraction',
    fraction: true,
  },
  {
    key: 'lYears',
    symbol: 'L',
    name: 'Detectable lifetime',
    description: 'Years a civilization remains detectable.',
    unit: 'years',
    fraction: false,
  },
];

const PRESETS: Record<string, Preset> = {
  broad: {
    label: 'Broad uncertainty',
    description: 'Wide ranges across the least constrained biological and social factors.',
    ranges: {
      rStar: { min: 1, max: 5 },
      fPlanets: { min: 0.5, max: 1 },
      nEarthlike: { min: 0.05, max: 1 },
      fLife: { min: 1e-12, max: 1 },
      fIntelligence: { min: 1e-9, max: 1 },
      fCommunicating: { min: 1e-4, max: 1 },
      lYears: { min: 100, max: 1e7 },
    },
  },
  rare: {
    label: 'Rare emergence',
    description: 'A thought experiment in which life and technological intelligence are difficult to produce.',
    ranges: {
      rStar: { min: 1, max: 3 },
      fPlanets: { min: 0.5, max: 1 },
      nEarthlike: { min: 0.05, max: 0.5 },
      fLife: { min: 1e-15, max: 1e-5 },
      fIntelligence: { min: 1e-12, max: 1e-4 },
      fCommunicating: { min: 1e-4, max: 0.1 },
      lYears: { min: 10, max: 1e5 },
    },
  },
  enduring: {
    label: 'Long-lived signals',
    description: 'A thought experiment with easier emergence and long detectable lifetimes.',
    ranges: {
      rStar: { min: 1, max: 5 },
      fPlanets: { min: 0.5, max: 1 },
      nEarthlike: { min: 0.1, max: 1 },
      fLife: { min: 1e-3, max: 1 },
      fIntelligence: { min: 1e-4, max: 1 },
      fCommunicating: { min: 1e-2, max: 1 },
      lYears: { min: 1e4, max: 1e8 },
    },
  },
};

let instanceCount = 0;

/**
 * Creates an interactive Drake Equation uncertainty lab.
 *
 * The component imports its own stylesheet and can be appended directly to a
 * reading panel. Each instance owns its state and event listeners.
 */
export function createDrakeLab(): HTMLElement {
  instanceCount += 1;
  const idPrefix = `drake-lab-${instanceCount}`;
  const root = document.createElement('section');
  root.className = 'drake-lab';
  root.setAttribute('aria-labelledby', `${idPrefix}-title`);
  root.innerHTML = `
    <header class="drake-lab__header">
      <p class="drake-lab__eyebrow">Interactive uncertainty lab</p>
      <h3 id="${idPrefix}-title">How wide assumptions reshape the Drake Equation</h3>
      <p>
        Set a lower and upper bound for each factor. The lab draws every factor
        independently and uniformly in log space, then multiplies them to estimate
        <i>N</i>, the number of detectable civilizations in the Milky Way.
      </p>
      <p class="drake-lab__caveat">
        These ranges are illustrative thought experiments. They are not measured
        probability distributions or endorsed scientific priors.
      </p>
    </header>

    <form class="drake-lab__form" novalidate>
      <fieldset class="drake-lab__presets">
        <legend>Choose an illustrative preset</legend>
        <div class="drake-lab__preset-buttons"></div>
        <p class="drake-lab__preset-description"></p>
      </fieldset>

      <div class="drake-lab__equation" aria-label="N equals R star times f p times n e times f l times f i times f c times L">
        <i>N</i> = <i>R*</i> × <i>f</i><sub>p</sub> × <i>n</i><sub>e</sub> ×
        <i>f</i><sub>l</sub> × <i>f</i><sub>i</sub> × <i>f</i><sub>c</sub> × <i>L</i>
      </div>

      <div class="drake-lab__ranges">
        <div class="drake-lab__range-head" aria-hidden="true">
          <span>Factor</span>
          <span>Lower bound</span>
          <span>Upper bound</span>
        </div>
      </div>

      <div class="drake-lab__actions">
        <button class="drake-lab__run" type="submit">Run 25,000 deterministic draws</button>
        <p>Positive values only. Fraction bounds cannot exceed 1.</p>
      </div>
    </form>

    <section class="drake-lab__results" aria-labelledby="${idPrefix}-results-title">
      <div class="drake-lab__results-heading">
        <div>
          <p class="drake-lab__eyebrow">Simulation output</p>
          <h4 id="${idPrefix}-results-title">Distribution of <i>N</i></h4>
        </div>
        <span class="drake-lab__sample-note">Fixed seed · 25,000 draws · chart scale: 1st to 99th percentile</span>
      </div>

      <div class="drake-lab__stats">
        <div class="drake-lab__stat">
          <span class="drake-lab__stat-label">Illustrative P(<i>N</i> &lt; 1)</span>
          <output class="drake-lab__probability">Pending</output>
        </div>
        <div class="drake-lab__stat">
          <span class="drake-lab__stat-label">Median <i>N</i></span>
          <output class="drake-lab__median">Pending</output>
        </div>
        <div class="drake-lab__stat">
          <span class="drake-lab__stat-label">Central 80% interval</span>
          <output class="drake-lab__interval">Pending</output>
        </div>
      </div>

      <div class="drake-lab__distribution" role="img">
        <div class="drake-lab__histogram" aria-hidden="true"></div>
        <div class="drake-lab__interval-track" aria-hidden="true">
          <span class="drake-lab__interval-band"></span>
          <span class="drake-lab__median-mark"></span>
        </div>
        <div class="drake-lab__axis" aria-hidden="true">
          <span class="drake-lab__axis-min"></span>
          <span>log₁₀(<i>N</i>)</span>
          <span class="drake-lab__axis-max"></span>
        </div>
      </div>

      <p class="drake-lab__interpretation">
        P(<i>N</i> &lt; 1) is the share of these illustrative parameter draws that
        produce <i>N</i> below one. It is not the probability that humanity is alone.
      </p>
      <p class="drake-lab__live sr-only" role="status" aria-live="polite"></p>
    </section>
  `;

  const form = required<HTMLFormElement>(root, '.drake-lab__form');
  const presetButtons = required<HTMLElement>(root, '.drake-lab__preset-buttons');
  const presetDescription = required<HTMLElement>(root, '.drake-lab__preset-description');
  const rangesContainer = required<HTMLElement>(root, '.drake-lab__ranges');
  const probabilityOutput = required<HTMLOutputElement>(root, '.drake-lab__probability');
  const medianOutput = required<HTMLOutputElement>(root, '.drake-lab__median');
  const intervalOutput = required<HTMLOutputElement>(root, '.drake-lab__interval');
  const distribution = required<HTMLElement>(root, '.drake-lab__distribution');
  const histogram = required<HTMLElement>(root, '.drake-lab__histogram');
  const intervalBand = required<HTMLElement>(root, '.drake-lab__interval-band');
  const medianMark = required<HTMLElement>(root, '.drake-lab__median-mark');
  const axisMin = required<HTMLElement>(root, '.drake-lab__axis-min');
  const axisMax = required<HTMLElement>(root, '.drake-lab__axis-max');
  const liveRegion = required<HTMLElement>(root, '.drake-lab__live');

  const inputs = new Map<ParameterKey, { min: HTMLInputElement; max: HTMLInputElement }>();

  for (const parameter of PARAMETERS) {
    const group = document.createElement('fieldset');
    group.className = 'drake-lab__range-row';
    group.innerHTML = `
      <legend class="drake-lab__factor">
        <span class="drake-lab__symbol">${parameter.symbol}</span>
        <span>
          <strong>${parameter.name}</strong>
          <small>${parameter.description}</small>
        </span>
      </legend>
      <label>
        <span class="sr-only">${parameter.name} lower bound</span>
        <input
          id="${idPrefix}-${parameter.key}-min"
          name="${parameter.key}-min"
          type="number"
          inputmode="decimal"
          min="1e-300"
          ${parameter.fraction ? 'max="1"' : ''}
          step="any"
          required
        />
        <span class="drake-lab__unit">${parameter.unit}</span>
      </label>
      <label>
        <span class="sr-only">${parameter.name} upper bound</span>
        <input
          id="${idPrefix}-${parameter.key}-max"
          name="${parameter.key}-max"
          type="number"
          inputmode="decimal"
          min="1e-300"
          ${parameter.fraction ? 'max="1"' : ''}
          step="any"
          required
        />
        <span class="drake-lab__unit">${parameter.unit}</span>
      </label>
    `;
    rangesContainer.appendChild(group);
    inputs.set(parameter.key, {
      min: required<HTMLInputElement>(group, `#${idPrefix}-${parameter.key}-min`),
      max: required<HTMLInputElement>(group, `#${idPrefix}-${parameter.key}-max`),
    });
  }

  for (const [presetKey, preset] of Object.entries(PRESETS)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'drake-lab__preset';
    button.dataset.preset = presetKey;
    button.textContent = preset.label;
    button.addEventListener('click', () => {
      applyPreset(presetKey);
      runAndRender();
    });
    presetButtons.appendChild(button);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runAndRender(true);
  });

  for (const { min, max } of inputs.values()) {
    min.addEventListener('input', markCustomRanges);
    max.addEventListener('input', markCustomRanges);
  }

  function markCustomRanges(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      event.currentTarget.setCustomValidity('');
      event.currentTarget.removeAttribute('aria-invalid');
    }
    for (const button of presetButtons.querySelectorAll<HTMLButtonElement>('.drake-lab__preset')) {
      button.setAttribute('aria-pressed', 'false');
    }
    presetDescription.textContent = 'Custom illustrative ranges. Run the draws to update the results.';
  }

  function applyPreset(presetKey: string): void {
    const preset = PRESETS[presetKey];
    if (!preset) return;

    for (const parameter of PARAMETERS) {
      const controls = inputs.get(parameter.key);
      if (!controls) continue;
      controls.min.value = serializeNumber(preset.ranges[parameter.key].min);
      controls.max.value = serializeNumber(preset.ranges[parameter.key].max);
      controls.min.setCustomValidity('');
      controls.max.setCustomValidity('');
      controls.min.removeAttribute('aria-invalid');
      controls.max.removeAttribute('aria-invalid');
    }

    for (const button of presetButtons.querySelectorAll<HTMLButtonElement>('.drake-lab__preset')) {
      button.setAttribute('aria-pressed', String(button.dataset.preset === presetKey));
    }
    presetDescription.textContent = `${preset.description} These values are illustrative, not scientific priors.`;
  }

  function readRanges(reportErrors: boolean): Record<ParameterKey, Range> | null {
    let firstInvalid: HTMLInputElement | null = null;
    const ranges = {} as Record<ParameterKey, Range>;

    for (const parameter of PARAMETERS) {
      const controls = inputs.get(parameter.key);
      if (!controls) continue;

      const min = Number(controls.min.value);
      const max = Number(controls.max.value);
      const minValid = Number.isFinite(min) && min > 0;
      const maxValid = Number.isFinite(max) && max > 0 && (!parameter.fraction || max <= 1);
      const ordered = minValid && maxValid && min <= max;

      controls.min.setCustomValidity(minValid ? '' : 'Enter a finite number greater than zero.');
      controls.max.setCustomValidity(
        !maxValid
          ? parameter.fraction
            ? 'Enter a finite number greater than zero and no greater than one.'
            : 'Enter a finite number greater than zero.'
          : !ordered
            ? 'The upper bound must be greater than or equal to the lower bound.'
            : '',
      );

      if (minValid && maxValid && !ordered) {
        controls.min.setCustomValidity('The lower bound must be less than or equal to the upper bound.');
      }

      for (const input of [controls.min, controls.max]) {
        if (input.validity.valid) {
          input.removeAttribute('aria-invalid');
        } else {
          input.setAttribute('aria-invalid', 'true');
          firstInvalid ??= input;
        }
      }

      if (minValid && maxValid && ordered) {
        ranges[parameter.key] = { min, max };
      }
    }

    if (firstInvalid) {
      if (reportErrors) firstInvalid.reportValidity();
      return null;
    }
    return ranges;
  }

  function runAndRender(reportErrors = false): void {
    const ranges = readRanges(reportErrors);
    if (!ranges) return;

    const result = simulate(ranges);
    const lower = formatFromLog10(result.lowerLog10);
    const median = formatFromLog10(result.medianLog10);
    const upper = formatFromLog10(result.upperLog10);
    const probability = formatProbability(result.probabilityBelowOne);

    probabilityOutput.value = probability;
    probabilityOutput.textContent = probability;
    medianOutput.value = median;
    medianOutput.textContent = median;
    intervalOutput.value = `${lower} to ${upper}`;
    intervalOutput.textContent = `${lower} to ${upper}`;

    renderHistogram(histogram, result.histogram);
    const span = Math.max(result.histogramMaxLog10 - result.histogramMinLog10, Number.EPSILON);
    const lowerPosition = clampPercent((result.lowerLog10 - result.histogramMinLog10) / span);
    const medianPosition = clampPercent((result.medianLog10 - result.histogramMinLog10) / span);
    const upperPosition = clampPercent((result.upperLog10 - result.histogramMinLog10) / span);

    intervalBand.style.left = `${lowerPosition}%`;
    intervalBand.style.width = `${Math.max(upperPosition - lowerPosition, 0.4)}%`;
    medianMark.style.left = `${medianPosition}%`;
    axisMin.textContent = formatLogAxis(result.histogramMinLog10);
    axisMax.textContent = formatLogAxis(result.histogramMaxLog10);

    const chartDescription =
      `Deterministic Monte Carlo distribution of N. The central 80 percent interval is ${lower} to ${upper}, ` +
      `with a median of ${median}. The illustrative probability that N is below one is ${probability}.`;
    distribution.setAttribute('aria-label', chartDescription);
    liveRegion.textContent = `Results updated. ${chartDescription}`;
  }

  applyPreset('broad');
  runAndRender();

  return root;
}

function simulate(ranges: Record<ParameterKey, Range>): SimulationResult {
  const random = mulberry32(FIXED_SEED);
  const logRanges = PARAMETERS.map(({ key }) => {
    const range = ranges[key];
    return {
      min: Math.log10(range.min),
      width: Math.log10(range.max) - Math.log10(range.min),
    };
  });
  const values = new Array<number>(SAMPLE_COUNT);
  let belowOne = 0;

  for (let sampleIndex = 0; sampleIndex < SAMPLE_COUNT; sampleIndex += 1) {
    let logN = 0;
    for (const range of logRanges) {
      logN += range.min + random() * range.width;
    }
    values[sampleIndex] = logN;
    if (logN < 0) belowOne += 1;
  }

  values.sort((a, b) => a - b);
  let histogramMinLog10 = quantile(values, 0.01);
  let histogramMaxLog10 = quantile(values, 0.99);
  if (Math.abs(histogramMaxLog10 - histogramMinLog10) < 1e-12) {
    histogramMinLog10 -= 0.5;
    histogramMaxLog10 += 0.5;
  }
  const histogram = new Array<number>(HISTOGRAM_BINS).fill(0);
  const histogramSpan = Math.max(histogramMaxLog10 - histogramMinLog10, Number.EPSILON);

  for (const value of values) {
    if (value < histogramMinLog10 || value > histogramMaxLog10) continue;
    const normalized = (value - histogramMinLog10) / histogramSpan;
    const index = Math.min(HISTOGRAM_BINS - 1, Math.max(0, Math.floor(normalized * HISTOGRAM_BINS)));
    histogram[index] += 1;
  }

  return {
    probabilityBelowOne: belowOne / SAMPLE_COUNT,
    medianLog10: quantile(values, 0.5),
    lowerLog10: quantile(values, 0.1),
    upperLog10: quantile(values, 0.9),
    histogramMinLog10,
    histogramMaxLog10,
    histogram,
  };
}

function quantile(sortedValues: number[], probability: number): number {
  if (sortedValues.length === 0) return Number.NaN;
  const position = (sortedValues.length - 1) * probability;
  const lowerIndex = Math.floor(position);
  const upperIndex = Math.ceil(position);
  const weight = position - lowerIndex;
  const lower = sortedValues[lowerIndex];
  const upper = sortedValues[upperIndex];
  return lower + (upper - lower) * weight;
}

function mulberry32(initialSeed: number): () => number {
  let seed = initialSeed >>> 0;
  return () => {
    seed = (seed + 0x6d2b_79f5) >>> 0;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function renderHistogram(container: HTMLElement, bins: number[]): void {
  const maxCount = Math.max(...bins, 1);
  container.replaceChildren(
    ...bins.map((count) => {
      const bar = document.createElement('span');
      bar.style.height = count === 0 ? '0' : `${Math.max((count / maxCount) * 100, 1)}%`;
      return bar;
    }),
  );
}

function formatProbability(probability: number): string {
  if (probability === 0) return '0.00%';
  if (probability === 1) return '100.00%';
  if (probability < 0.0001) return '<0.01%';
  if (probability > 0.9999) return '>99.99%';
  return `${(probability * 100).toFixed(2)}%`;
}

function formatFromLog10(logValue: number): string {
  if (!Number.isFinite(logValue)) return 'undefined';
  if (logValue > 308) return '>1e308';
  if (logValue < -323) return '<1e−323';

  const value = 10 ** logValue;
  const absolute = Math.abs(value);
  if (absolute >= 1e6 || absolute < 0.001) {
    return value.toExponential(2).replace('e-', 'e−').replace('e+', 'e+');
  }
  return new Intl.NumberFormat(undefined, {
    maximumSignificantDigits: 3,
  }).format(value);
}

function formatLogAxis(value: number): string {
  if (!Number.isFinite(value)) return '';
  return value.toFixed(Math.abs(value) >= 10 ? 0 : 1).replace('-', '−');
}

function serializeNumber(value: number): string {
  return String(value);
}

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, value * 100));
}

function required<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Drake Lab could not find required element: ${selector}`);
  return element;
}
