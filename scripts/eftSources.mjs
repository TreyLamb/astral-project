// Shared fetch helpers for the EFT refresh scripts.
//
// json.tarkov.dev is the primary source for everything BSG changes per patch (hideout,
// crafts, barters, items, traders, tasks, maps). It sits behind Cloudflare, which has
// rejected some custom user agents (the-hideout/tarkov-api #494), so this sends a plain
// descriptive one and retries once on a 5xx or a dropped connection.

export const TD = 'https://json.tarkov.dev';
export const UA = 'Mozilla/5.0 (compatible; astral-project-eftsh/1.0; +https://astral-project.vercel.app/EFTsh)';

export async function getJson(url, { tries = 3, headers = {} } = {}) {
  let last;
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, ...headers } });
      if (res.ok) return JSON.parse(await res.text());
      last = new Error(`HTTP ${res.status} ${url}`);
      if (res.status < 500 && res.status !== 429) break;
    } catch (err) {
      last = err;
    }
    await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
  }
  throw last;
}

/** One json.tarkov.dev file; `_en` translation files are fetched with `{ en: true }`. */
export const td = (mode, file, { en = false } = {}) => getJson(`${TD}/${mode}/${file}${en ? '_en' : ''}`);

/** Throw (so the caller keeps its committed snapshot) when a fresh pull is suspiciously small. */
export function mustHave(label, n, min) {
  if (!(n >= min)) throw new Error(`${label}: only ${n} (expected at least ${min}); refusing to overwrite the snapshot`);
}

const SPT_LOCALE = 'https://raw.githubusercontent.com/sp-tarkov/server/master/project/assets/database/locales/global/en.json';

/**
 * BSG's item locale ("<id> Name" -> text) for matching wiki item names to ids: the SPT copy
 * (frozen Aug 2026, but it has every template id) with json.tarkov.dev's live items_en on top,
 * so items and renames since August resolve too. Either one alone is enough.
 */
export async function itemLocale() {
  const out = {};
  let ok = 0;
  for (const load of [() => getJson(SPT_LOCALE), async () => (await td('regular', 'items', { en: true })).data]) {
    try { Object.assign(out, await load()); ok += 1; } catch (err) { console.warn(`  item locale part skipped: ${err.message}`); }
  }
  if (!ok) throw new Error('no item locale reachable');
  return out;
}
