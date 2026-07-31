export type EvidenceStatus =
  | 'Observed'
  | 'Model-dependent'
  | 'Active debate'
  | 'Speculative';

export interface ProvenanceEntry {
  evidenceStatus: EvidenceStatus;
  takeaway: string;
  sources: readonly { title: string; url: string }[];
}

export const SECTION_PROVENANCE = {
  'the-1950-conversation': {
    evidenceStatus: 'Observed',
    takeaway:
      "The surviving eyewitness record places Fermi's question at a 1950 Los Alamos lunch, while the familiar colonization inference was developed in later literature.",
    sources: [
      {
        title: "'Where is everybody?' An Account of Fermi's Question",
        url: 'https://www.osti.gov/biblio/5746675',
      },
      {
        title: "The Fermi Paradox Is Neither Fermi's Nor a Paradox",
        url: 'https://journals.sagepub.com/doi/abs/10.1089/ast.2014.1247',
      },
    ],
  },
  'drake-equation': {
    evidenceStatus: 'Model-dependent',
    takeaway:
      'The Drake equation organizes relevant factors, but its numerical output remains dominated by biological and technological terms that observations do not yet constrain.',
    sources: [
      {
        title: 'The Drake Equation',
        url: 'https://www.seti.org/research/seti-101/drake-equation/',
      },
      {
        title: 'Life in the Universe: What Are the Odds?',
        url: 'https://science.nasa.gov/universe/exoplanets/life-in-the-universe-what-are-the-odds/',
      },
    ],
  },
  'statistical-dissolution': {
    evidenceStatus: 'Model-dependent',
    takeaway:
      'Propagating broad uncertainties and priors can make an empty Galaxy plausible, although the result remains sensitive to the distributions chosen.',
    sources: [
      {
        title: 'Dissolving the Fermi Paradox',
        url: 'https://arxiv.org/abs/1806.02404',
      },
      {
        title: 'Life Might Be Rare Despite Its Early Emergence on Earth',
        url: 'https://pubmed.ncbi.nlm.nih.gov/22198766/',
      },
    ],
  },
  'the-great-filter': {
    evidenceStatus: 'Speculative',
    takeaway:
      'A Great Filter follows conditionally from assumptions about expansion and detectability; available evidence neither identifies a hard step nor locates one before or after humanity.',
    sources: [
      {
        title: 'The Great Filter: Are We Almost Past It?',
        url: 'https://mason.gmu.edu/~rhanson/greatfilter.html',
      },
      {
        title: 'A Reassessment of the Hard-Steps Model for the Evolution of Intelligent Life',
        url: 'https://pubmed.ncbi.nlm.nih.gov/39951518/',
      },
    ],
  },
  'rare-earth': {
    evidenceStatus: 'Active debate',
    takeaway:
      'Several environmental features may affect long-lived complex life, but proposed requirements such as a Jupiter shield are disputed and their joint frequency remains unknown.',
    sources: [
      {
        title: 'Rare Earth: Why Complex Life Is Uncommon in the Universe',
        url: 'https://link.springer.com/book/10.1007/b97646',
      },
      {
        title: 'Jupiter: Friend or Foe? I: The Asteroids',
        url: 'https://arxiv.org/abs/0806.2795',
      },
    ],
  },
  'sociological-resolutions': {
    evidenceStatus: 'Speculative',
    takeaway:
      'Deliberate silence, non-interference, and growth limits can resolve nondetection in models, but alien behavior and universal compliance are not empirically constrained.',
    sources: [
      {
        title: 'The Zoo Hypothesis',
        url: 'https://www.sciencedirect.com/science/article/pii/0019103573901115',
      },
      {
        title: 'The Sustainability Solution to the Fermi Paradox',
        url: 'https://arxiv.org/abs/0906.0568',
      },
    ],
  },
  'communication-problem': {
    evidenceStatus: 'Observed',
    takeaway:
      'Published SETI surveys cover only a minute fraction of plausible signal space, so nondetections constrain specific signal classes rather than the overall prevalence of technology.',
    sources: [
      {
        title: 'How Much SETI Has Been Done? Finding Needles in the n-Dimensional Cosmic Haystack',
        url: 'https://arxiv.org/abs/1809.07252',
      },
      {
        title: 'NASA and the Search for Technosignatures',
        url: 'https://www.hou.usra.edu/meetings/technosignatures2018/agenda/Technosignature-Report.pdf',
      },
    ],
  },
  'exotic-resolutions': {
    evidenceStatus: 'Speculative',
    takeaway:
      'Aestivation and expanding-alien models are quantifiable hypotheses whose conclusions follow from untested assumptions about alien goals, timing, and detectability.',
    sources: [
      {
        title: "That Is Not Dead Which Can Eternal Lie: The Aestivation Hypothesis",
        url: 'https://arxiv.org/abs/1705.03394',
      },
      {
        title: 'If Loud Aliens Explain Human Earliness, Quiet Aliens Are Also Rare',
        url: 'https://arxiv.org/abs/2102.01522',
      },
    ],
  },
  'philosophy-physics': {
    evidenceStatus: 'Speculative',
    takeaway:
      'Anthropic selection can condition which universes observers measure, but it does not currently select a unique cosmology or directly explain extraterrestrial absence.',
    sources: [
      {
        title: 'Large Number Coincidences and the Anthropic Principle in Cosmology',
        url: 'https://link.springer.com/chapter/10.1007/978-94-010-2220-0_25',
      },
      {
        title: 'Anthropic Bound on the Cosmological Constant',
        url: 'https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.59.2607',
      },
    ],
  },
  'paradox-as-non-paradox': {
    evidenceStatus: 'Active debate',
    takeaway:
      "The 'paradox' is a tension among assumptions rather than a formal contradiction, and its force changes with expansion, detectability, and search-completeness premises.",
    sources: [
      {
        title: 'An Explanation for the Absence of Extraterrestrials on Earth',
        url: 'https://articles.adsabs.harvard.edu/pdf/1975QJRAS..16..128H',
      },
      {
        title: "The Fermi Paradox Is Neither Fermi's Nor a Paradox",
        url: 'https://arxiv.org/abs/1605.09187',
      },
    ],
  },
  'frontier-developments': {
    evidenceStatus: 'Observed',
    takeaway:
      'Technosignature searches are becoming more systematic, but no artificial signal or artifact is confirmed and candidate anomalies require decisive follow-up.',
    sources: [
      {
        title: 'NASA ExoPAG SAG 25: Technosignatures',
        url: 'https://science.nasa.gov/astrophysics/programs/exep/exopag/sags/',
      },
      {
        title: 'Project Hephaistos IV: JWST Observations of Two Dyson Sphere Candidates',
        url: 'https://arxiv.org/abs/2607.09460',
      },
    ],
  },
  conclusion: {
    evidenceStatus: 'Active debate',
    takeaway:
      'The present nondetection is compatible with both rare technological life and extremely incomplete searches, so current evidence does not select a single resolution of the Fermi question.',
    sources: [
      {
        title: 'Dissolving the Fermi Paradox',
        url: 'https://arxiv.org/abs/1806.02404',
      },
      {
        title: 'How Much SETI Has Been Done? Finding Needles in the n-Dimensional Cosmic Haystack',
        url: 'https://arxiv.org/abs/1809.07252',
      },
    ],
  },
  panspermia: {
    evidenceStatus: 'Speculative',
    takeaway:
      'Experiments and transfer models show that some microbes can survive parts of an interplanetary journey, but no observation shows that life on Earth arrived this way.',
    sources: [
      {
        title: 'DNA Damage and Survival of Deinococcal Cell Pellets During 3 Years in Space',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7479814/',
      },
      {
        title: 'Natural Transfer of Viable Microbes in Space',
        url: 'https://pubmed.ncbi.nlm.nih.gov/11543506/',
      },
    ],
  },
  'directed-panspermia': {
    evidenceStatus: 'Speculative',
    takeaway:
      'Deliberate seeding is physically conceivable, but no evidence links the origin of terrestrial life to an extraterrestrial intervention.',
    sources: [
      {
        title: 'Directed Panspermia',
        url: 'https://www.sciencedirect.com/science/article/pii/0019103573901103',
      },
      {
        title: 'COSPAR Policy on Planetary Protection',
        url: 'https://cosparhq.cnes.fr/cospar-policy-on-planetary-protection/',
      },
    ],
  },
  'shadow-biosphere': {
    evidenceStatus: 'Speculative',
    takeaway:
      'A chemically independent terrestrial biosphere remains a testable search idea, but every confirmed organism found so far belongs to known Earth life.',
    sources: [
      {
        title: 'Signatures of a Shadow Biosphere',
        url: 'https://journals.sagepub.com/doi/10.1089/ast.2008.0251',
      },
      {
        title: 'The Possibility of Alternative Microbial Life on Earth',
        url: 'https://www.cambridge.org/core/journals/international-journal-of-astrobiology/article/possibility-of-alternative-microbial-life-on-earth/FDE27A80963B06A43D83D51BDB3BABC2',
      },
    ],
  },
  'ocean-worlds': {
    evidenceStatus: 'Observed',
    takeaway:
      'Spacecraft observations support subsurface oceans and bioessential chemistry on icy moons, while no life has been detected there.',
    sources: [
      {
        title: 'Europa Clipper',
        url: 'https://science.nasa.gov/mission/europa-clipper/',
      },
      {
        title: "Detection of Phosphates Originating from Enceladus's Ocean",
        url: 'https://www.nature.com/articles/s41586-023-05987-9',
      },
    ],
  },
  biosignatures: {
    evidenceStatus: 'Active debate',
    takeaway:
      'JWST spectra of K2-18 b support competing molecular retrievals, and the published data do not establish DMS, DMDS, or life.',
    sources: [
      {
        title: 'New Constraints on DMS and DMDS in the Atmosphere of K2-18 b',
        url: 'https://arxiv.org/abs/2504.12267',
      },
      {
        title: 'Insufficient Evidence for DMS and DMDS in the Atmosphere of K2-18 b',
        url: 'https://arxiv.org/abs/2505.13407',
      },
    ],
  },
  technosignatures: {
    evidenceStatus: 'Model-dependent',
    takeaway:
      'Technosignature searches can test defined predictions, but candidate anomalies require natural-confounder follow-up and none has been confirmed as alien technology.',
    sources: [
      {
        title: 'Nine Axes of Merit for Technosignature Searches',
        url: 'https://www.cambridge.org/core/journals/international-journal-of-astrobiology/article/nine-axes-of-merit-for-technosignature-searches/2F3C599B95AB00A0DF414F1389089D58',
      },
      {
        title: 'Project Hephaistos IV: JWST Observations of Two Dyson Sphere Candidates',
        url: 'https://arxiv.org/abs/2607.09460',
      },
    ],
  },
  oumuamua: {
    evidenceStatus: 'Active debate',
    takeaway:
      "'Oumuamua's interstellar orbit and nongravitational acceleration are measured, while its detailed composition remains uncertain and an artificial origin lacks affirmative evidence.",
    sources: [
      {
        title: "Could Solar Radiation Pressure Explain 'Oumuamua's Peculiar Acceleration?",
        url: 'https://arxiv.org/abs/1810.11490',
      },
      {
        title: "The Natural History of 'Oumuamua",
        url: 'https://www.nature.com/articles/s41550-019-0816-x',
      },
    ],
  },
  uap: {
    evidenceStatus: 'Active debate',
    takeaway:
      'UAP reports are documented, but poor data prevent resolution in many cases and official reviews have verified no extraterrestrial technology.',
    sources: [
      {
        title: 'NASA Unidentified Anomalous Phenomena Independent Study',
        url: 'https://science.nasa.gov/uap/',
      },
      {
        title: 'AARO Historical Record Report, Volume 1',
        url: 'https://media.defense.gov/2024/Mar/08/2003409233/-1/-1/0/AARO_Historical_Record_Report_Vol_1_2024.pdf',
      },
    ],
  },
  'convergent-evolution': {
    evidenceStatus: 'Active debate',
    takeaway:
      'Evolution often repeats functional solutions under similar pressures, but historical contingency remains strong enough that Earth data cannot predict human-like extraterrestrial intelligence.',
    sources: [
      {
        title: 'Contingency and Determinism in Replicated Adaptive Radiations of Island Lizards',
        url: 'https://repository.si.edu/items/eb73079d-d1e0-491f-8df2-5b34d6419415',
      },
      {
        title: 'Historical Contingency and the Evolution of a Key Innovation in E. coli',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2430337/',
      },
    ],
  },
  postbiological: {
    evidenceStatus: 'Speculative',
    takeaway:
      'Machine-dominated civilizations and cosmic aestivation extrapolate from human technology and thermodynamics without any extraterrestrial observations.',
    sources: [
      {
        title: 'Cultural Evolution, the Postbiological Universe and SETI',
        url: 'https://www.cambridge.org/core/journals/international-journal-of-astrobiology/article/abs/cultural-evolution-the-postbiological-universe-and-seti/D8FB8F56B12DD52A25ECC40F46E0984A',
      },
      {
        title: "Comment on 'The Aestivation Hypothesis for Resolving Fermi's Paradox'",
        url: 'https://arxiv.org/abs/1902.06730',
      },
    ],
  },
} as const satisfies Record<string, ProvenanceEntry>;
