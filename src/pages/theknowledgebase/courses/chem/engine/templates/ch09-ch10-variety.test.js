// @vitest-environment node
// Chapters 9 and 10 (gases, intermolecular forces): data tables are right, and the generators really vary.
// Written 2026-11-30 with the templates. Thresholds were set from measured runs, not guessed:
// the thinnest concept-only (mental) generator gave 17 distinct stems in 100 draws, the thinnest
// calculation gave 24. A generator that falls under these is one sentence with new numbers.
import { describe, it, expect } from 'vitest';
import './index.js';
import { allChemTemplates, generateChemInstance } from '../generator.js';
import { VOLUME_RXNS, GAS_PRODUCT_RXNS, GAS_REACTANT_RXNS } from './_reactions.js';
import { SUBSTANCES, HYDRIDE_GROUPS, ISOMER_FAMILIES, predict, agrees } from './_imf.js';

const NEW = allChemTemplates().filter((t) => /^chem1-(09|10)-/.test(t.id));
const DRAWS = 100;
const seedOf = (i) => (i * 2654435761 + 12345) >>> 0;

describe('chapters 9-10: reaction table', () => {
  it('every reaction balances atom by atom and has real molar masses', () => {
    const all = [...VOLUME_RXNS, ...GAS_PRODUCT_RXNS, ...GAS_REACTANT_RXNS];
    expect(all.length).toBeGreaterThanOrEqual(30);
    for (const r of all) {
      const tally = (sp) => sp.reduce((acc, s) => { for (const [el, n] of Object.entries(s.el)) acc[el] = (acc[el] ?? 0) + n * s.coef; return acc; }, {});
      expect(tally(r.reactants), r.equation).toEqual(tally(r.products));
      for (const s of [...r.reactants, ...r.products]) expect(s.M, `${s.f} in ${r.equation}`).toBeGreaterThan(0);
    }
  });
});

describe('chapters 9-10: intermolecular-force data', () => {
  it('agrees() rejects the pairs where the textbook rules would name the wrong boiler, and keeps plenty of good ones', () => {
    const f = (sym) => SUBSTANCES.find((s) => s.f === sym);
    // Measured 2026-11-30: the bare rules (type first, then size) name the wrong winner in about 11% of the pairs they will answer.
    // He against H2 and Xe against C6H14 are two of them; a template that skipped agrees() would teach the rule wrongly.
    expect(predict(f('He'), f('H₂')).winner.f).toBe('He');
    expect(agrees(f('He'), f('H₂'))).toBe(false);
    expect(predict(f('Xe'), f('C₆H₁₄')).winner.f).toBe('Xe');
    expect(agrees(f('Xe'), f('C₆H₁₄'))).toBe(false);
    let good = 0;
    for (const a of SUBSTANCES) for (const b of SUBSTANCES) if (a !== b && agrees(a, b)) good += 1;
    expect(good).toBeGreaterThan(2000);
  });

  it('hydride boiling points: the first-row anomaly sits above its group, the rest rise with molar mass', () => {
    for (const g of HYDRIDE_GROUPS) {
      const bps = g.members.map((m) => m[2]);
      const rest = g.anomaly ? g.members.slice(1) : g.members;
      for (let i = 1; i < rest.length; i++) expect(rest[i][2], `group ${g.group}`).toBeGreaterThan(rest[i - 1][2]);
      if (g.anomaly) expect(bps[0], `group ${g.group} anomaly`).toBeGreaterThan(g.members[1][2]);
    }
  });

  it('isomer families are listed straight chain first and boil lower as the shape gets more compact', () => {
    for (const f of ISOMER_FAMILIES) {
      const bps = f.members.map((m) => m[2]);
      for (let i = 1; i < bps.length; i++) expect(bps[i], f.formula).toBeLessThan(bps[i - 1]);
    }
  });
});

describe('chapters 9-10: the generators vary', () => {
  it('covers both chapters', () => {
    expect(NEW.length).toBeGreaterThanOrEqual(70);
  });

  for (const t of NEW) {
    it(`${t.id}: ${DRAWS} draws are varied, well formed and keep the answer moving`, () => {
      const stems = new Set();
      const answers = new Set();
      const positions = new Set();
      for (let i = 0; i < DRAWS; i++) {
        const q = generateChemInstance(t.id, seedOf(i));
        expect(q, `${t.id} seed ${seedOf(i)}`).toBeTruthy();
        expect(q.choices.length).toBeGreaterThanOrEqual(3);
        expect(new Set(q.choices).size, `duplicate options in ${t.id}`).toBe(q.choices.length);
        const text = `${q.stem} ${q.choices.join(' ')} ${q.explanation ?? ''}`;
        // "NaN" on its own is the JavaScript failure; NaN₃ (sodium azide) and NaNO₃ are chemistry.
        expect(text).not.toMatch(/(?<![A-Za-z])NaN(?![A-Za-z₀-₉])|Infinity|undefined|\[object/);
        stems.add(q.stem);
        answers.add(q.choices[q.correctIndex]);
        positions.add(q.correctIndex);
      }
      expect(stems.size, 'distinct stems').toBeGreaterThanOrEqual(t.mental ? 12 : 20);
      expect(answers.size, 'distinct right answers').toBeGreaterThanOrEqual(4);
      expect(positions.size, 'right answer lands in several positions').toBeGreaterThanOrEqual(3);
    });
  }
});
