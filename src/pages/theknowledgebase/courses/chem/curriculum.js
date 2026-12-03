// Pure data: the CHEM 1210 (Chem 1 / first-term) curriculum. Concepts are grounded in the real
// ACS "Preparing for Your ACS Examination in General Chemistry" 2nd ed. study guide — the
// Toolbox concepts come from its own "Specific topics covered" list (PDF p.7); every other
// chapter's concepts are deduplicated from the "Knowledge Required:" tag under every one of
// that chapter's Study Questions (extracted directly from the PDF, offset = printed page + 7 —
// see courses/PLAN.md's 2026-08-28 entry). Never the question text itself — see chem/PLAN.md.
//
// Mirrors afoqt/curriculum/chapters.js's shape (id/title/order/concepts/prereqs/testOutPass/
// minutes), minus AFOQT-only fields (track/subtest/bands/subtest-pacing) Chem doesn't need.

/**
 * @typedef {Object} ChemChapter
 * @property {string} id
 * @property {number} order
 * @property {string} title
 * @property {string} summary        one line, shown on the curriculum map
 * @property {number} minutes        honest reading estimate for the lesson
 * @property {string[]} prereqs      chapter ids; a locked chapter names what unlocks it
 * @property {number} testOutPass    correct answers out of 5 needed to skip the lesson
 * @property {string[]} concepts     every concept the lesson teaches - all must be tested
 */

/** @type {ChemChapter[]} */
export const CHEM_CHAPTERS = [
  {
    id: 'chem1-00-toolbox',
    order: 0,
    title: 'Toolbox: Foundational Concepts',
    summary: 'Unit conversions, significant figures, scientific notation, nomenclature, density, classifying matter.',
    minutes: 8,
    prereqs: [],
    testOutPass: 4,
    concepts: [
      'unit-conversions',
      'significant-figures',
      'scientific-notation',
      'nomenclature-ionic-covalent',
      'density',
      'classification-of-matter',
      'properties-representations-of-matter',
      // Added 2026-09-09 from the instructor's own "Ch 1-2 Review" sheet (the exam blueprint —
      // IMG_0008/IMG_0009 in SupplementalCourseDocs). Both were tested there and neither existed
      // anywhere in the bank. See templates/rev1-ch00-toolbox.js.
      'accuracy-vs-precision',
      'nomenclature-acids',
    ],
  },
  {
    id: 'chem1-01-atomic-structure',
    order: 1,
    title: 'Atomic Structure',
    summary: 'Isotopes and ions, nuclear symbol notation, atomic number vs. mass number, average atomic mass, the periodic table.',
    minutes: 9,
    prereqs: ['chem1-00-toolbox'],
    testOutPass: 4,
    concepts: [
      'isotope-and-ion-definitions',
      'nuclear-symbol-notation',
      'atomic-number-vs-mass-number',
      'ion-charge-electrons-protons',
      'relative-abundance-weighted-average',
      'periodic-table-groups-diatomics',
      'element-classification-periodic-table',
      'predicting-ionic-formulas',
      // Added 2026-09-09 from the instructor's "Ch 1-2 Review" sheet — see the note above.
      'law-of-definite-proportions',
      'ionic-vs-molecular-classification',
    ],
  },
  {
    id: 'chem1-02-electronic-structure',
    order: 2,
    title: 'Electronic Structure',
    summary: 'Photon energy and the Rydberg formula, quantum numbers, electron configuration, periodic trends (Zeff, radius, ionization energy).',
    minutes: 11,
    prereqs: ['chem1-01-atomic-structure'],
    testOutPass: 4,
    concepts: [
      'rydberg-formula-energy-levels',
      'photon-energy-wavelength-relationship',
      'absorption-vs-emission',
      'quantum-number-rules',
      'electron-configuration-periodic-table',
      'valence-electrons',
      'cation-electron-removal-order',
      'orbital-diagrams-paramagnetism',
      'effective-nuclear-charge-zeff',
      'periodic-trend-atomic-radius',
      'periodic-trend-ionic-radius',
      'ionization-energy-trend',
    ],
  },
  {
    id: 'chem1-03-mole-calculations',
    order: 3,
    title: 'Formula Calculations and the Mole',
    summary: "Molar mass, Avogadro's number, mass-to-mole conversions, mole ratios from a formula.",
    minutes: 8,
    prereqs: ['chem1-02-electronic-structure'],
    testOutPass: 4,
    concepts: [
      'average-atomic-mass-lookup',
      'molar-mass-calculation',
      'mass-to-moles-conversion',
      'avogadros-number',
      'mole-ratios-from-formula',
      'moles-to-mass-conversion',
      'empirical-formula-atomic-ratios',
      // Moved here 2026-09-09 from chem1-02-electronic-structure. "What a mole is" was filed
      // under Electronic Structure and mapped to section 6-4 (Electron Configurations), which
      // is simply wrong - the mole is introduced in book section 3-2. Nothing flagged it because
      // both coverage checks only ask whether a concept has SOME chapter and SOME section, never
      // whether it is the right one.
      'mole-definition',
      // Added 2026-10-06 from AcademiQ §3-3 (Exam 2) - the book teaches both, nothing tested either.
      'percent-composition',
      'molecular-formula-from-empirical',
    ],
  },
  {
    id: 'chem1-04-stoichiometry',
    order: 4,
    title: 'Stoichiometry',
    summary: 'Balancing equations, mole ratios from coefficients, mass-to-mass stoichiometry, limiting reactant and theoretical yield.',
    minutes: 9,
    prereqs: ['chem1-03-mole-calculations'],
    testOutPass: 5,
    concepts: [
      'balancing-chemical-equations',
      'mole-ratios-from-coefficients',
      'moles-to-mass-stoichiometry',
      'limiting-reactant-theoretical-yield',
      'molecules-to-moles-relationship',
      // Added 2026-10-06 from AcademiQ §4-2 / §4-5 (Exam 2).
      'chemical-equation-notation',
      'percent-yield',
    ],
  },
  {
    id: 'chem1-05-solutions-aqueous-1',
    order: 5,
    title: 'Solutions and Aqueous Reactions, Part 1',
    summary: 'Electrolytes, molarity and dilution, solubility rules and precipitation, net ionic equations, oxidation numbers.',
    minutes: 10,
    prereqs: ['chem1-04-stoichiometry'],
    testOutPass: 4,
    concepts: [
      'electrolyte-strong-vs-weak',
      'molar-concentration-definition',
      'molarity-from-mass',
      'dilution-calculations',
      'solubility-rules-precipitation',
      'net-ionic-equations',
      'weak-acid-particulate-representation',
      'oxidation-number-rules',
      'oxidation-reduction-definitions',
      // Added 2026-10-06 from AcademiQ §4-3 (acid-base half) and §4-6 (Exam 2).
      'acid-base-neutralization',
      'titration-calculations',
      'gravimetric-analysis',
      'combustion-analysis',
      'oxidizing-reducing-agents',
    ],
  },
  {
    id: 'chem1-06-heat-enthalpy',
    order: 6,
    title: 'Heat and Enthalpy',
    summary: 'Specific heat, the first law of thermodynamics, bomb calorimetry, enthalpy of formation, Hess’s law.',
    minutes: 9,
    prereqs: ['chem1-05-solutions-aqueous-1'],
    testOutPass: 4,
    concepts: [
      'specific-heat-definition',
      'heat-mass-temperature-relationship',
      'first-law-thermodynamics',
      'energy-per-mole-reaction',
      'bomb-calorimetry',
      'enthalpy-of-formation',
      'hess-law',
      // Added 2026-10-27 for Exam 3 from AcademiQ §5-3..5-5 worked examples, which teach all three
      // and which nothing in the bank could ask.
      'thermal-equilibrium-heat-transfer',
      'coffee-cup-calorimetry',
      'thermochemical-stoichiometry',
    ],
  },
  {
    id: 'chem1-07-structure-bonding',
    order: 7,
    title: 'Structure and Bonding',
    summary: 'Lattice energy, bond type and electronegativity, Lewis structures, formal charge, resonance, VSEPR geometry, molecular orbital theory.',
    minutes: 12,
    prereqs: ['chem1-06-heat-enthalpy'],
    testOutPass: 5,
    concepts: [
      'lattice-energy-definition',
      'bond-type-electronegativity',
      'lewis-dot-structures',
      'formal-charge-calculation',
      'resonance-structures',
      'bond-enthalpy-reaction-enthalpy',
      'covalent-bond-concepts',
      'molecular-geometry-vsepr',
      'molecular-polarity',
      'valence-bond-theory-orbital-overlap',
      'molecular-orbital-diagrams-bond-order',
    ],
  },
  {
    id: 'chem1-08-states-of-matter',
    order: 8,
    title: 'States of Matter',
    summary: 'Gas pressure and manometers, the gas laws, the ideal gas law, density and molar mass, partial pressure, gas stoichiometry, kinetic molecular theory, Graham’s law, real gases, intermolecular forces, heating curves, vapor pressure, phase diagrams.',
    minutes: 11,
    prereqs: ['chem1-07-structure-bonding'],
    testOutPass: 4,
    concepts: [
      'ideal-gas-properties',
      'ideal-gas-law',
      'combined-gas-law',
      'gas-stoichiometry',
      'partial-pressure-dalton',
      'kinetic-molecular-theory',
      'maxwell-boltzmann-distribution',
      'hydrogen-bonding',
      'intermolecular-forces-boiling-point',
      'vapor-pressure',
      'unit-cell-density',
      'phase-diagrams',
      // Added 2026-11-30 for the ACS final (course chapters 9-10), walked section by section from
      // AcademiQ ch09-gases.md and ch10-intermolecular-forces.md, then the syllabus's own Ch 9 lecture
      // objectives (rms speed, van der Waals), then the ACS guide's States of Matter chapter.
      // Chapter 9 (Gases):
      'pressure-units-manometer',        // 9-2: P = F/A, unit conversion, open/closed manometers, barometers
      'gas-law-relationships',           // 9-3: Boyle, Charles, Gay-Lussac (Amontons), Avogadro, absolute zero
      'gas-density-molar-mass',          // 9-4: d = MP/RT, M = mRT/PV, empirical -> molecular formula
      'effusion-diffusion-grahams-law',  // 9-5: effusion vs diffusion, rate and time ratios, molar mass of an unknown
      'real-gas-van-der-waals',          // 9-5 (syllabus lecture objective): deviations from ideality, a and b
      // Chapter 10 (Intermolecular Forces):
      'intermolecular-force-types',      // 10-2: which forces a substance has (dispersion, dipole-dipole, hydrogen bonding)
      'dispersion-forces-polarizability',// 10-2: size, polarizability, surface area
      'intermolecular-vs-intramolecular',// 10-2: what a phase change breaks, KE vs IMF
      'heating-curve-calculations',      // 10-3: q = mcΔT per phase, q = nΔH per transition
      'heating-curve-concepts',          // 10-3: plateaus, slopes, endothermic/exothermic transitions
    ],
  },
];

const CHAPTER_BY_ID = new Map(CHEM_CHAPTERS.map((c) => [c.id, c]));

export const getChemChapter = (id) => CHAPTER_BY_ID.get(id) ?? null;

export const ALL_CHEM_CONCEPTS = [...new Set(CHEM_CHAPTERS.flatMap((c) => c.concepts))];

export const TOTAL_CHEM_LESSON_MINUTES = CHEM_CHAPTERS.reduce((n, c) => n + c.minutes, 0);

/** Same rule as afoqt/curriculum/chapters.js's isUnlocked: every prereq must be done. */
export function isChemChapterUnlocked(chapter, chaptersProgress = {}) {
  return (chapter.prereqs ?? []).every((p) => {
    const st = chaptersProgress[p];
    return st && (st.status === 'complete' || st.testedOut);
  });
}
