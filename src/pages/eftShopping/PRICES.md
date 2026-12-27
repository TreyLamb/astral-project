# EFT prices — where the data actually comes from

Written 2026-09-10, after Trey asked whether PVE prices were impossible "because there's no data
for it publicly", and then pushed back on the answer:

> "The sources are 99% likely PUBLIC somewhere or else those sites using them are using bots to
> scan prices constantly - which seems excessive and unlikely."

**He was right.** There is a public, unauthenticated, live flea-price API serving all three game
modes, and it is the upstream that tarkov.dev itself consumes. This file exists so nobody repeats
the four hours of probing that found it.

---

## TL;DR — use this

```
GET https://publicfleaapi.asoloproject.xyz/api/v2/flea-advanced/{gameType}/items-overview
GET https://publicfleaapi.asoloproject.xyz/api/v2/flea-advanced/{gameType}/traders/offers
```

| our `GAME_MODES` id | `gameType` in the URL | verified |
|---|---|---|
| `regular` (PVP) | `eft` | 200, 11.4 MB, 3,837 items |
| `pve` | `pve` | 200, 14.4 MB, 3,837 items |
| *(not modelled yet)* `pvp-season` | `season` | 200, 12.3 MB |

**No API key. No auth header. All three return distinct data** (different MD5s — this was checked,
because two other endpoints silently ignore the mode; see the graveyard below).

Freshness, measured: PVE sample stamped `2026-09-10 19:54:18 UTC` when fetched at `20:18 UTC` —
**24 minutes old**. Not a stale dump.

Prices genuinely differ per mode, which is the whole point:

| Bolts | robustAvgPrice | minPrice | listings |
|---|---|---|---|
| PVP (`eft`) | 30,486.95 | 24,444 | 59 |
| **PVE** | **42,872.04** | 36,000 | 121 |

---

## How this was found

`the-hideout/tarkov-data-manager` is open source. Its
`src/tarkov-data-manager/jobs/update-flea-prices.mjs` calls `spApi.fleaPrices(gameMode)`, and
`modules/tarkov-data-sp.mjs` builds that URL. The `getGameType()` mapping above is copied from
that file, not guessed:

```js
const getGameType = (gameMode) => {
    if (gameMode === 'regular') return 'eft';
    if (gameMode === 'pvp-season') return 'season';
    return gameMode;
}
```

⚠ The same module has a **second** upstream, `SP_DUMPS_URL`, which *does* require
`x-api-key` + Cloudflare Access headers. That one is not usable. Only the `flea-advanced` path is
open — note `FleaApiRequest` passes no headers at all.

**So the answer to "are these sites running constant scanners?" is: yes, but not each of them
separately.** There is one scanning operation (asoloproject) and tarkov.dev is a *consumer* of it,
same as we would be. tarkov.dev's own `TarkovMonitor` app collects only raid queue times, not
prices — that was checked and is a dead end for pricing.

## Payload shape

`items-overview` returns `{ items: [...] }`. Per item:

- `tarkovId` — the BSG template id, so it joins directly to `itemNames.json` / `hideoutSnapshot`
- `shortName`, `localizedName`, `normalizedName`, `sellable`, `fleaLevelRequirement`
- `isStale`, `isLowConfidence` — **trust flags, use them**; don't display a stale price as live
- `latestPriceSample` — `robustAvgPrice`, `minPrice`, `maxPrice`, `listingCount`, `volumeUnits`,
  `sampleTimeEpoch`
- `lastValid30dPriceSample` — same shape, the last sample considered valid in 30 days
- (2026-12-16) **Use the newest sample that has a price, not just the newest sample.** The latest pass can come back
  empty (0 listings, no price) while the one before it saw offers: 1,317 of 4,050 PVE items at once, a can of herring
  dropping from ~50k to its 8,643 trader price (Trey: *"that cant be right"*). `eftPriceBuild.js` and the scanner's
  `prices.py` both fall back to `lastValid30dPriceSample`, which keeps its own time so the age shown stays honest.
- `sparkLine` — 12 points of % change plus `totalChange`, for a trend arrow
- `traderPrices[]` — per trader, per loyalty level, with currency

⚠ **The response is 11–14 MB and most of it is `latestSupplyPressure`** — every individual live
offer, with seller nicknames and expiry timestamps. We want none of that. A fetch script must
strip to roughly `{tarkovId, robustAvgPrice, minPrice, listingCount, sampleTimeEpoch, isStale}`
plus trader prices; that should land in the low hundreds of KB.

⚠ **Be a good citizen.** tarkov.dev throttles its own calls to this host with a Bottleneck at
30 requests / 10s. We need **one request per mode per refresh**, so this is trivially satisfied —
but never put this behind a per-keystroke or per-render fetch. Cache it like every other snapshot
in this folder, and send a real User-Agent.

**Permission status:** the host's `robots.txt` is Cloudflare's content-signals boilerplate with
**zero actual directives** — no `Disallow`, and no content-signal set either way, which under its
own clause (c) "neither grants nor restricts". Combined with the name (`publicfleaapi`), the
absence of any auth, and its documented use by a public open-source project, there is nothing here
asking us not to. Contrast tarkov-market below, which explicitly says no.

---

## The graveyard — everything else probed, so it isn't re-probed

| Route | Result (2026-09-10) |
|---|---|
| `api.tarkov.dev/graphql` — what `pricesQuery()` already uses | **Down.** 400/422 `GraphQL server unavailable` for `pve` AND `regular`. `status.tarkov.dev` itself 523s. Never a PVE-specific problem. |
| `api.tarkov.dev/api/v1/items` | **Up**, 5,312 items, Tarkov-Market-shaped. But **PVP-only and stale** (rows dated 2026-09-05). `/api/v1/pve/items`, `/api/v1/items/pve`, `?mode=pve` and `/season/items` are **all byte-identical to it** — same MD5. The mode is silently ignored. Do not be fooled by the 200. |
| `tarkov.dev/api/graphql` | 405 Method Not Allowed on POST — static-site catch-all, not an API. |
| `cache.tarkov.dev` (their real caching service) | **401**, `www-authenticate: Basic realm="restricted"`. Internal only. |
| `api.tarkov-market.app/api/v1` | Genuine PVE + season support, but **401 `Access denied`** without a key; key requires paid "Pro". 300 req/min. |
| Scraping `tarkov-market.com` item pages | SSR HTML carries prices but **PVP only**, and there is **no anonymous PVE toggle on the page**. Every data fetch it makes goes to `/api/be/`, which **their `robots.txt` explicitly Disallows**. Don't. |
| `tarkovforge.com` | Republishes tarkov.dev (26 in-page references) — shares the outage. |
| `tarkovguide.net` | 429 to curl on three attempts across two UAs; **loads fine in a real browser** (so the 429 is bot-blocking, not an outage). Has a working PVE flea table — but 45 `tarkov.dev` references in-page, so it is a republisher too, and its best columns are paywalled "Premium Required". |
| `norvinsk-sys.ru` | 200 but a 9 KB client-rendered shell, no data in the HTML. |
| `eft.su` | 200, PVE toggle present but `disabled`; price history "available to subscribers". |

---

## What is wired up (2026-09-10)

`npm run eft:prices` → `data/prices/<mode>.json` (~500 KB each, dynamically imported so only
the economy in play is ever fetched). `scripts/eft-fetch-prices.mjs` pulls both endpoints per
mode and strips them to what we use:

| key | shape | what it is |
|---|---|---|
| `flea[id]` | `[robustAvg, min, listings, flags, fleaLevelReq]` | flags: 1 stale, 2 low-confidence, **4 buildPriced** |
| `vendor[id]` | `[rub, traderName, loyalty]` | the best price any trader **pays you** |
| `offers[]` | `[itemId, traderIdx, loyalty, stack, unlimited, buyRestrictionMax, pay[]]` | the live assortment; `pay` entries are `["RUB"\|"USD"\|"EUR"\|<itemId>, count]` |
| `fx` | `{RUB:1, USD:170.36, EUR:199.14}` | **derived**, see below |

Three things in there were not obvious and cost time:

- ⚠️ **`traders/offers` is the whole trader assortment**, not just prices — cash AND barter
  offers, loyalty level, `unlimitedCount`, and `buyRestrictionMax` (the per-restock purchase
  cap). That last pair is what makes `eftCraftLoops.js` possible at all: an unlimited offer is
  what makes a craft repeatable, and the restriction is what makes it *semi*-infinite.
- ⚠️ **FX is derived from the data, never hardcoded.** Every offer carries `requirementsCost`,
  the RUB value of its price side, so a single-requirement cash offer states the rate directly.
  It is the **buy** rate and it differs from the one implied by `traderPrices` (~128 ₽/$, what
  Peacekeeper pays *you*); using the wrong one misprices every Peacekeeper input by a third.
  A currency with no derived rate makes its offers **skipped**, not priced at 1.
- ⚠️ **A weapon's `robustAvgPrice` is for MODDED BUILDS, not the bare gun.** A craft outputting
  a stock AKM looked like it netted 1.79 m. Matched on the exact handbook root `"Weapons"` —
  a loose `/weapon/i` also catches `"Weapon parts & mods"`, which is 2,244 items whose prices
  *are* the bare part, and mislabels 1,649 items instead of 433.

**Two files, one per economy** — `data/prices/pve.json` and `data/prices/regular.json`,
written by `npm run eft:prices` (both by default; `--mode=` for one). PVE and PVP are genuinely
different markets, so the app imports the one matching the PVP/PVE toggle and nothing else:
`loadPriceSnapshot(mode)` is a template-literal import, which Vite globs into a chunk per mode.
`pvp-season` is a third economy the upstream serves for free and the app does not model.

**Consumers:** everything. `eftPrices.js` (pure, tested) translates the snapshot into the
tarkov.dev field names every view was already written against — `avg24hPrice`, `lastLowPrice`,
`fleaBuy`, `bestTraderBuy`, `bestTraderSell` — and `loadEftData` merges it, so `unitCost()`,
`traderBeatsFlea()`, the shopping-list totals, the build-order estimates, Buy Below, Food/Slot
and the item detail modal all light up without learning a second vocabulary. `eftCraftLoops.js`
takes the RAW snapshot instead, because it needs the trader assortment and the FX table, which
do not belong on an item record. `/EFTsh/uses` shows a sell price per result via `priceOf()`,
which covers all ~4,100 items rather than the 397 the hideout snapshot carries.

Three mapping decisions that are not obvious:

- **`fleaBuy` is the robust AVERAGE, not `minPrice`.** `unitCost()` reads `fleaBuy` first and
  feeds every cost estimate in the tool; the single cheapest listing is a snipe, not a price you
  can plan a stack of ten around. `lastLowPrice` carries the cheapest listing.
- **`bestTraderBuy` is cash offers only.** A barter's real cost depends on how you get the
  give-item — a supply question `eftCraftLoops.js` answers properly and a one-line "Trader buy:
  X" field cannot. Quoting one would put a number next to a trader who will not take money.
- 🔴 **`fleaAvailable` is only ever raised to TRUE, never lowered to false.** 1,151 items have
  no flea sample and "no sample" is not "flea-banned" — it also covers an item nobody happens to
  be listing. Three views truthy-check that field to print a "No flea" / "Flea-banned" chip, so
  writing `false` on an unknown would print a confident lie in each of them.

The live tarkov.dev refresh still exists and still layers on top when someone pulls it, but it
moved from the top bar to **Settings → Data source**: it is usually down, its REST fallback is
PVP-only, and a prominent "Get prices" button next to a page already full of prices invited you
to replace good numbers with worse ones.

## Open items
- 🔴 **`GAME_MODES` in `eftNormalize.js` has only `regular` and `pve`.** tarkov.dev's own
  `game-modes.mjs` declares **three**: `regular` (0), `pve` (1), `pvp-season` (2). The season
  profile is a separate economy with separate prices. Trey plays **PVE**, so this was left alone
  deliberately rather than missed — but the upstream serves `season` for free whenever it matters.
- `armorClass` is still null on every wiki-sourced gear row (see the root `CLAUDE.md`); this
  upstream does not carry it either.

## In-app refresh (added 2026-10-04)

`/EFTsh/flea` has a **Refresh PVE/PVP prices** button. The upstream sends
`access-control-allow-origin: *`, so the browser pulls `items-overview` + `traders/offers` for the
selected mode directly (~15 MB, ~1 s), runs them through `eftPriceBuild.js` (the SAME transform
`npm run eft:prices` uses) and keeps the result in `localStorage` (`eftsh_pricesnap_<mode>_v1`).
`loadPriceSnapshot` takes whichever of {committed file, local copy} has the newer upstream scan
time, so a stale local copy can never beat a freshly committed file. A banner offers the refresh
when the numbers are over a day old. Don't move the transform back into the script only.

## RaidSignal (raidsignal.com) - checked 2026-10-06, NOT a source for us
A Laravel + Inertia site with a full flea market. Its own page says "Live prices come from tarkov.dev" and its page
props carry `source: "tarkov.dev"`, `lastSync` (about 20-30 min old when read) and per-item `flea_price`, `offer_count`,
`price_per_slot`, `best_vendor_price`, 48 h `change_percent`, `priced_at`. So it is a **consumer of tarkov.dev**, one
step further from the data than we are - not an independent upstream. Its `robots.txt` also disallows `/items/` and
`/keys/` to AI/model crawlers, so it is not something to scrape.
What it IS useful for: a spot check. Medical bloodset PvE read 25,439 / 32 offers there (matching the in-game flea), against
47,777 / 8 offers in the asoloproject sample we use - because tarkov.dev's data manager stores every asoloproject sample in a
price history (`jobs/update-flea-prices.mjs`) and so smooths a thin or odd one, while we used a single raw sample.
`api.tarkov.dev/graphql` still answered 422 "GraphQL server unavailable" on 2026-10-06 (5 tries, GET and POST).
