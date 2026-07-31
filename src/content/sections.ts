import { marked } from 'marked';
import rawMd from './raw.md?raw';
import { SECTION_PROVENANCE, type EvidenceStatus } from './provenance';

export interface SectionAudioParams {
  rootNote: number;  // MIDI note
  scale: number[];   // intervals from root
  tempo: number;     // BPM
  pattern: (number | null)[];  // scale indices, null = rest
  waveform: OscillatorType;
  filterCutoff: number;
  reverbMix: number;
}

export interface SectionDef {
  id: string;
  ordinal: number;
  zone: 'fermi' | 'beyond';
  family:
    | 'Origins'
    | 'Probability & filters'
    | 'Silence strategies'
    | 'Frames & frontiers'
    | 'Origins of life'
    | 'Evidence & anomalies'
    | 'Alien minds';
  evidenceStatus: EvidenceStatus;
  takeaway: string;
  sources: readonly { title: string; url: string }[];
  reviewedAt: string;
  title: string;
  shortTitle: string;
  htmlContent: string;
  primaryColor: string;
  accentColor: string;
  glowColor: string;
  position: [number, number, number];
  objectType: string;
  audio: SectionAudioParams;
  entranceAnim: 'slide' | 'fade' | 'glitch' | 'scale';
}

function parseMarkdownSections(): { intro: string; sections: { title: string; body: string }[] } {
  const lines = rawMd.split('\n');
  const sections: { title: string; body: string }[] = [];
  let intro = '';
  let currentTitle = '';
  let currentLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (currentTitle) {
        sections.push({ title: currentTitle, body: currentLines.join('\n') });
      } else {
        intro = currentLines.join('\n');
      }
      currentTitle = line.replace('## ', '').trim();
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }
  if (currentTitle) {
    sections.push({ title: currentTitle, body: currentLines.join('\n') });
  }

  return { intro, sections };
}

const { intro, sections: rawSections } = parseMarkdownSections();

export const introHtml = marked.parse(intro) as string;

const sectionMeta: Omit<
  SectionDef,
  | 'htmlContent'
  | 'title'
  | 'ordinal'
  | 'zone'
  | 'family'
  | 'evidenceStatus'
  | 'takeaway'
  | 'sources'
  | 'reviewedAt'
>[] = [
  {
    id: 'the-1950-conversation',
    shortTitle: 'The 1950 Conversation',
    primaryColor: '#d4a053',
    accentColor: '#f5d89a',
    glowColor: '#d4a053',
    position: [45, 5, -20],
    objectType: 'RadioTower',
    entranceAnim: 'fade',
    audio: {
      rootNote: 60, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 72,
      pattern: [0, null, 2, 4, null, 2, 0, null, 4, 5, null, 4, 2, null, 0, null],
      waveform: 'square', filterCutoff: 1200, reverbMix: 0.4,
    },
  },
  {
    id: 'drake-equation',
    shortTitle: 'The Drake Equation',
    primaryColor: '#00cc88',
    accentColor: '#66ffcc',
    glowColor: '#00cc88',
    position: [-35, 15, -40],
    objectType: 'EquationSphere',
    entranceAnim: 'scale',
    audio: {
      rootNote: 64, scale: [0, 2, 4, 7, 9], tempo: 110,
      pattern: [0, 2, 4, 2, 0, null, 4, 2, 0, 2, 4, null, 0, null, 2, 4],
      waveform: 'sawtooth', filterCutoff: 1800, reverbMix: 0.3,
    },
  },
  {
    id: 'statistical-dissolution',
    shortTitle: 'Statistical Dissolution',
    primaryColor: '#6688cc',
    accentColor: '#aaccff',
    glowColor: '#6688cc',
    position: [20, -10, -55],
    objectType: 'ProbabilityCloud',
    entranceAnim: 'glitch',
    audio: {
      rootNote: 67, scale: [0, 1, 3, 5, 7, 8, 10], tempo: 90,
      pattern: [0, null, 3, null, 5, 1, null, 7, null, 3, 5, null, 0, null, null, 1],
      waveform: 'square', filterCutoff: 900, reverbMix: 0.6,
    },
  },
  {
    id: 'the-great-filter',
    shortTitle: 'The Great Filter',
    primaryColor: '#cc3300',
    accentColor: '#ff6633',
    glowColor: '#cc3300',
    position: [-50, -5, 10],
    objectType: 'MonolithWall',
    entranceAnim: 'slide',
    audio: {
      rootNote: 48, scale: [0, 1, 5, 7], tempo: 55,
      pattern: [0, null, null, null, 1, null, null, 0, null, null, null, null, 0, null, 1, null],
      waveform: 'sawtooth', filterCutoff: 600, reverbMix: 0.7,
    },
  },
  {
    id: 'rare-earth',
    shortTitle: 'Rare Earth',
    primaryColor: '#2288aa',
    accentColor: '#55ccdd',
    glowColor: '#33aacc',
    position: [55, 10, 25],
    objectType: 'Planet',
    entranceAnim: 'fade',
    audio: {
      rootNote: 62, scale: [0, 2, 4, 7, 9], tempo: 78,
      pattern: [0, 2, null, 4, 2, 0, null, null, 4, null, 2, 0, null, 4, 2, null],
      waveform: 'triangle', filterCutoff: 1400, reverbMix: 0.5,
    },
  },
  {
    id: 'sociological-resolutions',
    shortTitle: 'Sociological Resolutions',
    primaryColor: '#7733aa',
    accentColor: '#bb77ee',
    glowColor: '#7733aa',
    position: [-25, 20, 45],
    objectType: 'DarkForest',
    entranceAnim: 'glitch',
    audio: {
      rootNote: 55, scale: [0, 1, 3, 6, 7, 10], tempo: 66,
      pattern: [0, null, null, 1, null, 3, null, null, 6, null, 7, null, null, 3, null, 1],
      waveform: 'square', filterCutoff: 800, reverbMix: 0.5,
    },
  },
  {
    id: 'communication-problem',
    shortTitle: 'The Communication Problem',
    primaryColor: '#ccaa00',
    accentColor: '#ffdd44',
    glowColor: '#ccaa00',
    position: [40, -15, 50],
    objectType: 'RadioDish',
    entranceAnim: 'scale',
    audio: {
      rootNote: 69, scale: [0, 2, 5, 7, 10], tempo: 95,
      pattern: [0, 0, null, 2, null, 5, null, 7, 5, null, 2, null, 0, null, null, 10],
      waveform: 'square', filterCutoff: 2000, reverbMix: 0.3,
    },
  },
  {
    id: 'exotic-resolutions',
    shortTitle: 'Exotic Resolutions',
    primaryColor: '#dd44aa',
    accentColor: '#ff88cc',
    glowColor: '#dd44aa',
    position: [-55, -12, -30],
    objectType: 'Tesseract',
    entranceAnim: 'glitch',
    audio: {
      rootNote: 65, scale: [0, 1, 4, 6, 7, 10], tempo: 100,
      pattern: [0, 4, null, 6, 1, null, 7, null, 10, null, 4, 6, null, 1, null, 0],
      waveform: 'sawtooth', filterCutoff: 1500, reverbMix: 0.4,
    },
  },
  {
    id: 'philosophy-physics',
    shortTitle: 'Philosophy & Physics',
    primaryColor: '#3344aa',
    accentColor: '#7788dd',
    glowColor: '#4455bb',
    position: [10, 25, -45],
    objectType: 'DysonSpheres',
    entranceAnim: 'fade',
    audio: {
      rootNote: 57, scale: [0, 2, 4, 7, 9, 11], tempo: 58,
      pattern: [0, null, null, 4, null, null, 7, null, null, 9, null, null, 4, null, 0, null],
      waveform: 'triangle', filterCutoff: 700, reverbMix: 0.8,
    },
  },
  {
    id: 'paradox-as-non-paradox',
    shortTitle: 'Paradox as Non-Paradox',
    primaryColor: '#888899',
    accentColor: '#bbbbcc',
    glowColor: '#888899',
    position: [-15, -20, 55],
    objectType: 'Mirror',
    entranceAnim: 'fade',
    audio: {
      rootNote: 63, scale: [0, 2, 3, 5, 7, 8, 10], tempo: 82,
      pattern: [0, 2, 3, null, 5, 3, 2, null, 0, null, 7, 5, null, 3, 2, null],
      waveform: 'square', filterCutoff: 1100, reverbMix: 0.5,
    },
  },
  {
    id: 'frontier-developments',
    shortTitle: 'Frontier Developments',
    primaryColor: '#00aacc',
    accentColor: '#44ddff',
    glowColor: '#00bbdd',
    position: [30, 18, 40],
    objectType: 'TelescopeArray',
    entranceAnim: 'scale',
    audio: {
      rootNote: 67, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 105,
      pattern: [0, 2, 4, 5, null, 7, 9, null, 11, 9, 7, null, 5, 4, 2, null],
      waveform: 'square', filterCutoff: 2200, reverbMix: 0.3,
    },
  },
  {
    id: 'conclusion',
    shortTitle: 'Conclusion',
    primaryColor: '#aa88ff',
    accentColor: '#ddccff',
    glowColor: '#aa88ff',
    position: [0, 0, 0],
    objectType: 'Beacon',
    entranceAnim: 'scale',
    audio: {
      rootNote: 60, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 80,
      pattern: [0, 4, 7, null, 9, 7, 4, null, 0, 2, 4, 7, null, 9, 11, null],
      waveform: 'triangle', filterCutoff: 1600, reverbMix: 0.6,
    },
  },
  // --- Beyond Fermi: ten galaxies of broader ET / alien-life theory ---
  {
    id: 'panspermia',
    shortTitle: 'Panspermia',
    primaryColor: '#2dd4bf',
    accentColor: '#5eead4',
    glowColor: '#2dd4bf',
    position: [140, 15, 0],
    objectType: 'SpiralGalaxy',
    entranceAnim: 'fade',
    audio: {
      rootNote: 67, scale: [0, 2, 4, 7, 9], tempo: 96,
      pattern: [0, 4, null, 7, 2, null, 9, 4, null, 0, 7, null, 4, null, 2, null],
      waveform: 'triangle', filterCutoff: 1500, reverbMix: 0.5,
    },
  },
  {
    id: 'directed-panspermia',
    shortTitle: 'Directed Panspermia',
    primaryColor: '#ff6b8b',
    accentColor: '#fda4af',
    glowColor: '#ff6b8b',
    position: [117, -10, 85],
    objectType: 'BarredSpiralGalaxy',
    entranceAnim: 'glitch',
    audio: {
      rootNote: 65, scale: [0, 2, 3, 7, 8], tempo: 88,
      pattern: [0, 2, 3, null, 7, null, 3, 2, null, 0, 8, 7, null, 3, null, 2],
      waveform: 'sawtooth', filterCutoff: 1300, reverbMix: 0.5,
    },
  },
  {
    id: 'shadow-biosphere',
    shortTitle: 'Shadow Biosphere',
    primaryColor: '#4a7a8a',
    accentColor: '#7da3b1',
    glowColor: '#4a7a8a',
    position: [40, 20, 124],
    objectType: 'IrregularGalaxy',
    entranceAnim: 'glitch',
    audio: {
      rootNote: 58, scale: [0, 1, 4, 6, 9], tempo: 70,
      pattern: [0, null, 4, null, 1, null, 6, null, null, 9, null, 4, null, null, 1, null],
      waveform: 'square', filterCutoff: 800, reverbMix: 0.7,
    },
  },
  {
    id: 'ocean-worlds',
    shortTitle: 'Ocean Worlds',
    primaryColor: '#93c5fd',
    accentColor: '#bfdbfe',
    glowColor: '#93c5fd',
    position: [-46, 5, 143],
    objectType: 'RingedGalaxy',
    entranceAnim: 'fade',
    audio: {
      rootNote: 72, scale: [0, 2, 5, 7, 10], tempo: 65,
      pattern: [0, null, 5, null, 7, null, null, 10, null, 5, null, 2, null, null, 0, null],
      waveform: 'triangle', filterCutoff: 1100, reverbMix: 0.8,
    },
  },
  {
    id: 'biosignatures',
    shortTitle: 'Atmospheric Biosignatures',
    primaryColor: '#a78bfa',
    accentColor: '#c4b5fd',
    glowColor: '#a78bfa',
    position: [-109, -15, 79],
    objectType: 'EllipticalGalaxy',
    entranceAnim: 'scale',
    audio: {
      rootNote: 64, scale: [0, 2, 4, 7, 9, 11], tempo: 84,
      pattern: [0, 2, 4, null, 7, null, 9, 11, 9, 7, null, 4, 2, null, 0, null],
      waveform: 'sawtooth', filterCutoff: 1700, reverbMix: 0.4,
    },
  },
  {
    id: 'technosignatures',
    shortTitle: 'Technosignatures',
    primaryColor: '#fb923c',
    accentColor: '#fdba74',
    glowColor: '#fb923c',
    position: [-145, 25, 0],
    objectType: 'LenticularGalaxy',
    entranceAnim: 'scale',
    audio: {
      rootNote: 70, scale: [0, 2, 4, 5, 7, 11], tempo: 110,
      pattern: [0, 2, 4, 5, 7, null, 11, 7, 5, null, 4, 2, 0, null, 11, null],
      waveform: 'square', filterCutoff: 2000, reverbMix: 0.3,
    },
  },
  {
    id: 'oumuamua',
    shortTitle: "'Oumuamua",
    primaryColor: '#c87f3a',
    accentColor: '#e8a96e',
    glowColor: '#c87f3a',
    position: [-113, -20, -82],
    objectType: 'PeculiarGalaxy',
    entranceAnim: 'glitch',
    audio: {
      rootNote: 61, scale: [0, 1, 3, 6, 8, 11], tempo: 78,
      pattern: [0, null, 6, null, 1, 8, null, 3, null, 11, null, 6, 1, null, null, 0],
      waveform: 'sawtooth', filterCutoff: 1200, reverbMix: 0.6,
    },
  },
  {
    id: 'uap',
    shortTitle: 'UAP',
    primaryColor: '#d1d5db',
    accentColor: '#f3f4f6',
    glowColor: '#d1d5db',
    position: [-46, 10, -143],
    objectType: 'DwarfGalaxy',
    entranceAnim: 'glitch',
    audio: {
      rootNote: 59, scale: [0, 1, 3, 5, 6, 10], tempo: 72,
      pattern: [0, null, null, 1, null, 3, null, null, 6, null, null, 10, null, 5, null, 1],
      waveform: 'square', filterCutoff: 950, reverbMix: 0.6,
    },
  },
  {
    id: 'convergent-evolution',
    shortTitle: 'Convergent Evolution',
    primaryColor: '#84cc16',
    accentColor: '#bef264',
    glowColor: '#84cc16',
    position: [42, -5, -128],
    objectType: 'SpiralPairGalaxy',
    entranceAnim: 'fade',
    audio: {
      rootNote: 62, scale: [0, 2, 4, 5, 7, 9], tempo: 92,
      pattern: [0, 4, 7, null, 2, 5, 9, null, 0, 4, null, 7, 5, null, 2, null],
      waveform: 'triangle', filterCutoff: 1400, reverbMix: 0.5,
    },
  },
  {
    id: 'postbiological',
    shortTitle: 'Postbiological Intelligence',
    primaryColor: '#22d3ee',
    accentColor: '#67e8f9',
    glowColor: '#22d3ee',
    position: [117, 18, -85],
    objectType: 'AGNGalaxy',
    entranceAnim: 'scale',
    audio: {
      rootNote: 76, scale: [0, 2, 4, 7, 11], tempo: 60,
      pattern: [0, null, 4, null, 7, null, 11, null, 7, null, 4, null, 2, null, 0, null],
      waveform: 'triangle', filterCutoff: 1900, reverbMix: 0.7,
    },
  },
];

if (rawSections.length !== sectionMeta.length) {
  throw new Error(
    `Content mismatch: found ${rawSections.length} markdown sections for ${sectionMeta.length} station definitions.`,
  );
}

export const SECTIONS: SectionDef[] = rawSections.map((raw, i) => {
  const meta = sectionMeta[i];
  const provenance = SECTION_PROVENANCE[meta.id as keyof typeof SECTION_PROVENANCE];
  if (!provenance) throw new Error(`Missing provenance for station: ${meta.id}`);

  return {
    ...meta,
    ...provenance,
    ordinal: i + 1,
    zone: i < 12 ? 'fermi' : 'beyond',
    family:
      i < 2 ? 'Origins'
      : i < 5 ? 'Probability & filters'
      : i < 8 ? 'Silence strategies'
      : i < 12 ? 'Frames & frontiers'
      : i < 16 ? 'Origins of life'
      : i < 20 ? 'Evidence & anomalies'
      : 'Alien minds',
    reviewedAt: '2026-07-30',
    title: raw.title,
    htmlContent: marked.parse(raw.body) as string,
  };
});
