// Package sizes -> one comparable unit, so a 1 qt bottle, a 5 qt jug and a 6 x 1 qt Costco pack
// can be ranked on price per quart. This is the "do I have to buy in bulk?" answer.

const UNITS = {
  oz: ['weight', 1], lb: ['weight', 16], g: ['weight', 0.0352739619], kg: ['weight', 35.2739619],
  fl_oz: ['volume', 1], ml: ['volume', 0.0338140227], l: ['volume', 33.8140227], pt: ['volume', 16], qt: ['volume', 32], gal: ['volume', 128],
  each: ['count', 1], dozen: ['count', 12],
  sq_ft: ['area', 1], sq_in: ['area', 1 / 144], sq_m: ['area', 10.7639104],
  load: ['load', 1],
};

const ALIASES = {
  ounce: 'oz', ounces: 'oz', pound: 'lb', pounds: 'lb', lbs: 'lb', gram: 'g', grams: 'g', kilogram: 'kg', kilograms: 'kg',
  'fl oz': 'fl_oz', 'fl. oz': 'fl_oz', 'fl.oz': 'fl_oz', floz: 'fl_oz', 'fluid ounce': 'fl_oz', 'fluid ounces': 'fl_oz',
  milliliter: 'ml', milliliters: 'ml', liter: 'l', liters: 'l', litre: 'l', litres: 'l',
  pint: 'pt', pints: 'pt', quart: 'qt', quarts: 'qt', gallon: 'gal', gallons: 'gal',
  ct: 'each', count: 'each', pk: 'each', pack: 'each', ea: 'each', piece: 'each', pieces: 'each', pods: 'each', pod: 'each', bags: 'each', bag: 'each', tablets: 'each', tablet: 'each',
  doz: 'dozen', 'sq ft': 'sq_ft', 'sq. ft': 'sq_ft', sqft: 'sq_ft', 'sq in': 'sq_in', 'sq m': 'sq_m', loads: 'load',
};

export const dimensionOf = (unit) => UNITS[unit]?.[0] ?? null;

function normalizeUnit(raw, preferVolume) {
  const u = raw.toLowerCase().replace(/\s+/g, ' ').replace(/\.$/, '').trim();
  // "oz" on a bottle of oil or shampoo means fluid ounces; the label often drops the "fl".
  if (u === 'oz' && preferVolume) return 'fl_oz';
  if (UNITS[u]) return u;
  return ALIASES[u] ?? null;
}

/**
 * "5 qt", "6 x 1 qt", "24 x 16.9 fl oz", "1.5 L", "12 ct", "per lb" -> { qty, unit }.
 * `prefer` is the compare unit's dimension, used only to read a bare "oz" as fluid ounces.
 * Returns null for anything it cannot read exactly (e.g. "6 rolls": a roll has no fixed size).
 */
export function parseSize(text, prefer = null) {
  const s = String(text ?? '').trim();
  const per = s.match(/^per\s+([a-z. ]+)$/i);
  if (per) {
    const unit = normalizeUnit(per[1], prefer === 'volume');
    return unit ? { qty: 1, unit } : null;
  }
  const m = s.match(/^(?:(\d+(?:\.\d+)?)\s*[x×]\s*)?(\d+(?:\.\d+)?)\s*([a-z][a-z. ]*)$/i);
  if (!m) return null;
  const unit = normalizeUnit(m[3], prefer === 'volume');
  if (!unit) return null;
  const qty = Number(m[2]) * (m[1] ? Number(m[1]) : 1);
  return { qty, unit };
}

/** How many `toUnit` are in `qty fromUnit`, or null if they measure different things. */
export function convert(qty, fromUnit, toUnit) {
  const a = UNITS[fromUnit];
  const b = UNITS[toUnit];
  if (!a || !b || a[0] !== b[0]) return null;
  return (qty * a[1]) / b[1];
}

/**
 * Price per compareUnit. `size` is a string or { qty, unit }. `yieldFactor` covers concentrates:
 * a gallon of coolant concentrate makes 2 gal of 50/50, so it is priced against 2 gal.
 */
export function unitPrice(price, size, compareUnit, { yieldFactor = 1 } = {}) {
  const parsed = typeof size === 'string' ? parseSize(size, dimensionOf(compareUnit)) : size;
  if (!parsed || !(price >= 0)) return null;
  const amount = convert(parsed.qty, parsed.unit, compareUnit);
  if (!amount) return null;
  return price / (amount * yieldFactor);
}

/**
 * Offers [{ price, size, ...anything }] -> the same offers with `unitPrice` and `overCheapest`
 * (fraction above the cheapest), cheapest first. Offers whose size cannot be converted go last
 * with unitPrice null, never silently dropped.
 */
export function rankOffers(offers, compareUnit) {
  const priced = offers.map((o) => ({ ...o, unitPrice: unitPrice(o.price, o.size, compareUnit, o) }));
  const ok = priced.filter((o) => o.unitPrice != null).sort((a, b) => a.unitPrice - b.unitPrice);
  const best = ok[0]?.unitPrice;
  return [
    ...ok.map((o) => ({ ...o, overCheapest: best ? o.unitPrice / best - 1 : 0 })),
    ...priced.filter((o) => o.unitPrice == null).map((o) => ({ ...o, overCheapest: null })),
  ];
}

export const UNIT_LABEL = {
  oz: 'oz', lb: 'lb', g: 'g', kg: 'kg', fl_oz: 'fl oz', ml: 'mL', l: 'L', pt: 'pt', qt: 'qt', gal: 'gal',
  each: 'each', dozen: 'dozen', sq_ft: 'sq ft', sq_in: 'sq in', sq_m: 'sq m', load: 'load',
};
