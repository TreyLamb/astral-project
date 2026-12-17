// Interim frame gate (Trey, 2026-12-07: "get rid of the 31% of questions that dont closely match any acs guide").
// A generated question ships only when its wording, with substances, numbers and extreme words blanked out, is close
// to a real guide question of its own generator. This is a similarity score, not proof; the proof is the per-item
// clone design in ACS-FOUNDATION-PLAN.md, which replaces this gate.

const ELEMENTS = `hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminum
aluminium silicon phosphorus sulfur chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt
nickel copper zinc gallium germanium arsenic selenium bromine krypton rubidium strontium yttrium zirconium niobium molybdenum
technetium ruthenium rhodium palladium silver cadmium indium tin antimony tellurium iodine xenon cesium barium lanthanum
platinum gold mercury lead bismuth polonium radon radium uranium tungsten francium thallium plutonium`.split(/\s+/);
const SUBSTANCES = `water ammonia ozone methane ethane propane butane pentane hexane heptane octane ethene ethylene ethyne acetylene
propene benzene methanol ethanol propanol glucose sucrose acetone air`.split(/\s+/);
const ANION = /^(mono|di|tri|tetra|penta|hexa|hepta|octa|hypo|per|bi|thio)*(sulf|nitr|phosph|carbon|chlor|brom|iod|fluor|acet|hydrox|oxal|chrom|mangan|cyan|ox|hydr|selen|arsen|bor|silic|perox|az|hydrogen)(ide|ate|ite|ic|ous)$/;
const NUMBER_WORDS = new Set(`one two three four five six seven eight nine ten twelve half third quarter fourth twice double doubled
triple tripled halved quadrupled thirds halves`.split(/\s+/));
const EXTREMES = new Set(`highest lowest largest smallest greatest least most fewest higher lower larger smaller greater fewer more
stronger strongest weaker weakest longer longest shorter shortest faster fastest slower slowest bigger biggest increase increases
decrease decreases increased decreased`.split(/\s+/));
const STOP = new Set(['the', 'and', 'for', 'are', 'its', 'this', 'that', 'with', 'what', 'which', 'from', 'has', 'have', 'into', 'per',
  'will', 'how', 'many', 'much', 'was', 'were', 'than', 'each', 'these', 'those', 'iii', 'vii', 'viii']);
const VARIABLE = new Set([...ELEMENTS, ...SUBSTANCES]);

export function frameWords(stem) {
  return new Set(String(stem)
    .replace(/\(The guide[^()]*(\([^()]*\)[^()]*)*\)/g, ' ')
    .replace(/[A-Z][a-z]?[A-Za-z₀-₉⁰-⁹⁺⁻()·]*[₀-₉⁰-⁹⁺⁻][A-Za-z₀-₉⁰-⁹⁺⁻()·]*/g, ' F ')
    .replace(/[-−]?\d[\d.,]*/g, ' # ')
    .toLowerCase()
    .split(/[^a-z#σπ*]+/)
    .map((w) => (VARIABLE.has(w) || ANION.test(w) ? 'F' : NUMBER_WORDS.has(w) ? '#' : EXTREMES.has(w) ? 'X' : w))
    .filter((w) => (w.length > 2 && !STOP.has(w)) || w === '#' || w === 'F' || w === 'X'));
}

export function frameScore(a, b) {
  let n = 0;
  for (const x of a) if (b.has(x)) n++;
  return (2 * n) / (a.size + b.size || 1);
}

export const FRAME_MIN = 0.6;

/** The closest guide item to a stem: { item, score }, or null when none is listed. */
export function nearestItem(stem, items) {
  const f = frameWords(stem);
  let best = null;
  for (const item of items) {
    const score = frameScore(f, frameWords(item.stem));
    if (!best || score > best.score) best = { item, score };
  }
  return best;
}
