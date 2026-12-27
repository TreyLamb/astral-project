// The tarkov.dev queries and the raw-response -> app-shape normalizer.
//
// Imported by BOTH the browser data layer (eftApi.js) and the snapshot
// generator (scripts/eft-fetch-hideout.mjs). Keeping them on one copy is the
// point: a live fetch and the committed snapshot must be indistinguishable to
// every component downstream, or every view needs two code paths.
//
// No browser or node APIs in here — plain data in, plain data out.

export const GAME_MODES = [
  { id: 'regular', label: 'PVP', blurb: 'Live PVP economy' },
  { id: 'pve', label: 'PVE', blurb: 'PVE co-op economy' },
];

export const ITEM_FIELDS = `
  id name shortName basePrice width height backgroundColor wikiLink
  avg24hPrice lastLowPrice low24hPrice high24hPrice
  types
  category { name normalizedName }
  sellFor { priceRUB vendor { normalizedName name } }
  buyFor  { priceRUB vendor { normalizedName name } }
`;

// The 7 wearable/protective ItemTypes — the "is this gear" universe for the
// Item Uses tab's Armor tag. Not the full item catalog; see
// scripts/eft-fetch-gear-catalog.mjs for why the wiki, not this query, seeds the
// committed snapshot while tarkov.dev is down.
export const GEAR_TYPES = ['armor', 'armorPlate', 'backpack', 'glasses', 'headphones', 'helmet', 'rig'];

export const slugName = (s) => String(s || '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Price-only refresh. Scoped to the ids already in the snapshot rather than
// the whole item table — a few hundred ids instead of a few thousand items,
// and nothing outside the snapshot could be displayed anyway.
export const pricesQuery = (mode, ids) => `{
  items(gameMode: ${mode}, ids: [${ids.map((id) => `"${id}"`).join(',')}]) {
    id avg24hPrice lastLowPrice
    sellFor { priceRUB vendor { normalizedName name } }
    buyFor  { priceRUB vendor { normalizedName name } }
  }
}`;

const isFlea = (v) => v === 'flea-market';

function pick(list, { exclude, lowest }) {
  let out = null;
  for (const p of list || []) {
    const vendor = p.vendor?.normalizedName || '';
    if (exclude && exclude(vendor)) continue;
    if (p.priceRUB == null) continue;
    const better = !out || (lowest ? p.priceRUB < out.price : p.priceRUB > out.price);
    if (better) out = { price: p.priceRUB, vendor: p.vendor?.name || vendor };
  }
  return out;
}

/** Just the price fields, for the opt-in live-price overlay. */
export function normalizePrices(raw) {
  return {
    fleaAvailable: (raw.buyFor || []).some((p) => isFlea(p.vendor?.normalizedName)),
    avg24hPrice: raw.avg24hPrice ?? null,
    lastLowPrice: raw.lastLowPrice ?? null,
    bestTraderSell: pick(raw.sellFor, { exclude: isFlea, lowest: false }),
    bestTraderBuy: pick(raw.buyFor, { exclude: isFlea, lowest: true }),
    fleaBuy: pick(raw.buyFor, { exclude: (v) => !isFlea(v), lowest: true }),
  };
}

export function normalizeItem(raw) {
  const w = raw.width ?? 1;
  const h = raw.height ?? 1;
  return {
    id: raw.id,
    name: raw.name,
    shortName: raw.shortName || raw.name,
    basePrice: raw.basePrice ?? 0,
    width: w,
    height: h,
    slots: w * h,
    backgroundColor: raw.backgroundColor || 'default',
    wikiLink: raw.wikiLink || null,
    category: raw.category?.name || null,
    types: raw.types || [],
    // No flea buy offer = banned from the flea (or quest/craft-only).
    fleaAvailable: (raw.buyFor || []).some((p) => isFlea(p.vendor?.normalizedName)),
    avg24hPrice: raw.avg24hPrice ?? null,
    lastLowPrice: raw.lastLowPrice ?? null,
    bestTraderSell: pick(raw.sellFor, { exclude: isFlea, lowest: false }),
    bestTraderBuy: pick(raw.buyFor, { exclude: isFlea, lowest: true }),
    fleaBuy: pick(raw.buyFor, { exclude: (v) => !isFlea(v), lowest: true }),
  };
}

