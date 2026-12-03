// Balanced reactions for the gas-stoichiometry generators, written as plain equations and PARSED, so a molar
// mass is computed from the formula and a reaction that does not balance throws the moment the module loads
// (selftest and every vitest import it). Nothing here is hand-typed twice.
//
// States matter: a stem that burns propane to CO₂(g) and H₂O(l) has only 3 volumes of gas product, not 7, and
// that is exactly what the book's own propane example turns on.

const SUBS = '₀₁₂₃₄₅₆₇₈₉';
export const ATOMIC_MASS = {
  H: 1.008, C: 12.01, N: 14.01, O: 16.00, F: 19.00, Na: 22.99, Mg: 24.31, Al: 26.98, S: 32.06, Cl: 35.45,
  K: 39.10, Ca: 40.08, Fe: 55.85, Zn: 65.38, Ga: 69.72, Hg: 200.59,
};

/** 'Ca(OH)₂' -> { Ca: 1, O: 2, H: 2 } */
export function parseFormula(text) {
  let i = 0;
  const readNumber = () => {
    let s = '';
    while (i < text.length && (SUBS.includes(text[i]) || /\d/.test(text[i]))) {
      s += SUBS.includes(text[i]) ? String(SUBS.indexOf(text[i])) : text[i];
      i++;
    }
    return s === '' ? 1 : Number(s);
  };
  const readGroup = () => {
    const counts = {};
    while (i < text.length && text[i] !== ')') {
      if (text[i] === '(') {
        i++;
        const inner = readGroup();
        i++;                                   // the closing parenthesis
        const mult = readNumber();
        for (const [el, n] of Object.entries(inner)) counts[el] = (counts[el] ?? 0) + n * mult;
      } else {
        const m = /^[A-Z][a-z]?/.exec(text.slice(i));
        if (!m) throw new Error(`cannot parse formula "${text}" at ${i}`);
        i += m[0].length;
        counts[m[0]] = (counts[m[0]] ?? 0) + readNumber();
      }
    }
    return counts;
  };
  return readGroup();
}

export function molarMassOf(formula) {
  const counts = parseFormula(formula);
  return Object.entries(counts).reduce((s, [el, n]) => {
    if (!(el in ATOMIC_MASS)) throw new Error(`no atomic mass for ${el} in ${formula}`);
    return s + ATOMIC_MASS[el] * n;
  }, 0);
}

const TERM = /^(\d*)\s*([A-Za-z0-9₀-₉()]+)\((g|l|s|aq)\)$/;

/** 'C₃H₈(g) + 5 O₂(g) → 3 CO₂(g) + 4 H₂O(l)' -> structured, balance-checked reaction. */
export function parseReaction(equation, extra = {}) {
  const [lhs, rhs] = equation.split('→').map((s) => s.trim());
  const side = (s) => s.split(' + ').map((t) => {
    const m = TERM.exec(t.trim());
    if (!m) throw new Error(`cannot parse term "${t}" in ${equation}`);
    const [, c, f, state] = m;
    return { coef: c === '' ? 1 : Number(c), f, state, el: parseFormula(f), M: molarMassOf(f) };
  });
  const reactants = side(lhs);
  const products = side(rhs);
  const tally = (sp) => sp.reduce((acc, s) => { for (const [el, n] of Object.entries(s.el)) acc[el] = (acc[el] ?? 0) + n * s.coef; return acc; }, {});
  const a = tally(reactants);
  const b = tally(products);
  for (const el of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if ((a[el] ?? 0) !== (b[el] ?? 0)) throw new Error(`reaction does not balance in ${el}: ${equation}`);
  }
  return { equation, reactants, products, ...extra };
}

const R = (eq, extra) => parseReaction(eq, extra);

/** Every reactant and the gas products are gases, so volumes at the same T and P follow the coefficients. */
export const VOLUME_RXNS = [
  R('C₃H₈(g) + 5 O₂(g) → 3 CO₂(g) + 4 H₂O(l)'),
  R('2 C₂H₂(g) + 5 O₂(g) → 4 CO₂(g) + 2 H₂O(g)'),
  R('N₂(g) + 3 H₂(g) → 2 NH₃(g)'),
  R('C₂H₄(g) + 3 O₂(g) → 2 CO₂(g) + 2 H₂O(g)'),
  R('CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(l)'),
  R('2 CO(g) + O₂(g) → 2 CO₂(g)'),
  R('2 NO(g) + O₂(g) → 2 NO₂(g)'),
  R('4 NH₃(g) + 5 O₂(g) → 4 NO(g) + 6 H₂O(g)'),
  R('2 SO₂(g) + O₂(g) → 2 SO₃(g)'),
  R('2 C₄H₁₀(g) + 13 O₂(g) → 8 CO₂(g) + 10 H₂O(g)'),
  R('2 H₂(g) + O₂(g) → 2 H₂O(g)'),
  R('2 C₂H₆(g) + 7 O₂(g) → 4 CO₂(g) + 6 H₂O(g)'),
  R('H₂(g) + Cl₂(g) → 2 HCl(g)'),
  R('2 H₂S(g) + 3 O₂(g) → 2 SO₂(g) + 2 H₂O(g)'),
];

/** A solid, liquid or aqueous reactant makes a gas. `gas` is the gas product, `from` the species the mass is given for. */
export const GAS_PRODUCT_RXNS = [
  R('2 Ga(s) + 6 HCl(aq) → 2 GaCl₃(aq) + 3 H₂(g)', { from: 'Ga', gas: 'H₂', excess: 'hydrochloric acid' }),
  R('Zn(s) + 2 HCl(aq) → ZnCl₂(aq) + H₂(g)', { from: 'Zn', gas: 'H₂', excess: 'hydrochloric acid' }),
  R('Mg(s) + 2 HCl(aq) → MgCl₂(aq) + H₂(g)', { from: 'Mg', gas: 'H₂', excess: 'hydrochloric acid' }),
  R('2 Al(s) + 6 HCl(aq) → 2 AlCl₃(aq) + 3 H₂(g)', { from: 'Al', gas: 'H₂', excess: 'hydrochloric acid' }),
  R('2 KClO₃(s) → 2 KCl(s) + 3 O₂(g)', { from: 'KClO₃', gas: 'O₂', excess: null }),
  R('CaCO₃(s) → CaO(s) + CO₂(g)', { from: 'CaCO₃', gas: 'CO₂', excess: null }),
  R('2 NaN₃(s) → 2 Na(s) + 3 N₂(g)', { from: 'NaN₃', gas: 'N₂', excess: null }),
  R('2 H₂O₂(aq) → 2 H₂O(l) + O₂(g)', { from: 'H₂O₂', gas: 'O₂', excess: null }),
  R('2 HgO(s) → 2 Hg(l) + O₂(g)', { from: 'HgO', gas: 'O₂', excess: null }),
  R('NaHCO₃(s) + HCl(aq) → NaCl(aq) + H₂O(l) + CO₂(g)', { from: 'NaHCO₃', gas: 'CO₂', excess: 'hydrochloric acid' }),
  R('CaC₂(s) + 2 H₂O(l) → C₂H₂(g) + Ca(OH)₂(aq)', { from: 'CaC₂', gas: 'C₂H₂', excess: 'water' }),
  R('2 Na(s) + 2 H₂O(l) → 2 NaOH(aq) + H₂(g)', { from: 'Na', gas: 'H₂', excess: 'water' }),
];

/** A gas reacts with a solid to give a solid: the volume of gas is given, the mass of solid is wanted. */
export const GAS_REACTANT_RXNS = [
  R('2 Mg(s) + O₂(g) → 2 MgO(s)', { solid: 'Mg', product: 'MgO', gas: 'O₂' }),
  R('4 Fe(s) + 3 O₂(g) → 2 Fe₂O₃(s)', { solid: 'Fe', product: 'Fe₂O₃', gas: 'O₂' }),
  R('2 Na(s) + Cl₂(g) → 2 NaCl(s)', { solid: 'Na', product: 'NaCl', gas: 'Cl₂' }),
  R('CaO(s) + CO₂(g) → CaCO₃(s)', { solid: 'CaO', product: 'CaCO₃', gas: 'CO₂' }),
  R('2 Al(s) + 3 Cl₂(g) → 2 AlCl₃(s)', { solid: 'Al', product: 'AlCl₃', gas: 'Cl₂' }),
];

export const find = (rxn, formula) => [...rxn.reactants, ...rxn.products].find((s) => s.f === formula);
export const gasesOnly = (species) => species.filter((s) => s.state === 'g');
