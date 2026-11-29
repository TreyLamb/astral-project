# ShelfDB: project plan (the source of truth)

**Read this whole file before doing any work on ShelfDB.** It records what Trey asked for, what was decided, what is
waiting on him, and the rules every agent follows. Update section 0 and the change log at the end of every working
block. "ShelfDB" and `/shelfdb` are working names (decision D8).

## 0. Status at a glance
| | |
|---|---|
| **Phase** | 0 (setup), done 2026-11-27. Phase 1 is blocked on Trey's answers to D1-D7 (section 9). |
| **Project manager** | Claude (this repo's agent). The engineering may be handed to a Sonnet/Opus agent with this file as its brief (section 12). The project manager audits everything before it is called done. |
| **Live?** | Not pushed. Skeleton page at `/shelfdb` builds locally (Compare calculator, Items, Stores). |
| **Next action** | Trey answers section 9. Then Phase 1: storage, a phone "log a price" form, the cheapest-now view, and the first collector (Smith's, via Kroger's official API). |

---

## 1. What Trey asked for (2026-11-27, by voice-to-text; odd wording is the dictation, not him)
> "I want to build a website that keeps like a historical log of prices for common, like, groceries, commonly bought,
> like, automotive items like oil and stuff."

> "One of these things that is a reference, so you have a very clear idea of what I'm talking about, is SteamDB.
> SteamDB is specifically for video games on Steam, and it tracks how often they go on sale, what their prices are ...
> I want the same thing, but SteamDB is more specific for sales."

> "I also just want to know if I want to buy a specific type of oil, motor oil, what store out of 10 stores, I'll pick
> all the local stores around me, what store has it the cheapest? If I want to buy windshield washer fluid, who has it?
> When does it go on sale? If it goes on sale, when should I buy it? Do I have to buy it in bulk, etc."

> "If we're making something and there's already a product out there that's great, then there's no reason to reinvent
> the wheel." (So the research in section 3 / `RESEARCH.md` came first.)

> "This might become a major project. So it'll be built in the Astral project GitHub repo ... make a new folder for
> this, as well as start up industrial documentation, build a project management markdown file explaining what it is
> that I want, what the main goal is ... anything that we're going to want tracked as far as the initial setup and the
> end goal, things like that, I want them listed so that I do not have to repeat any of this."

> "You are in charge of this. You are the project manager. You are the engineer ... you are in charge of making sure
> this comes out correct and done right."

He lives in **Orem, Utah** (from the plan files); the store list is built around that.

## 2. The goal
**SteamDB for the things Trey buys at his local stores.** For any item he buys regularly (groceries, household,
personal care, and automotive things like motor oil and washer fluid), across the ~10 stores he picks, ShelfDB answers:

| # | Question | Where the answer comes from |
|---|---|---|
| Q1 | Which of my stores has it cheapest **right now**, per unit? | latest observation per store, `units.js` ranking |
| Q2 | What has it cost **over time** at each store? Lowest ever, typical, highest? | price history, chart, `priceStats.summarize` |
| Q3 | **How often** does it go on sale, how deep, how long do sales last? | sale episodes, `priceStats` |
| Q4 | **When** is the next sale likely? | median gap between past sales |
| Q5 | **Should I buy now or wait?** | verdict: lowest / good / typical / high / not enough data |
| Q6 | **Do I have to buy in bulk?** Is the big size actually cheaper per unit? | `rankOffers` per compare unit |
| Q7 | **How many** should I buy when it is on sale? | `stockUp` (use rate x days to next sale, capped by shelf life) |
| Q8 | **Who even carries it?** (washer fluid at a parts store vs a grocery store) | which stores have observations for the item |

SteamDB's own feature set is the bar for "history" and "sales": a price chart over time, lowest recorded price, a list
of past sales with their depth, and how long since the last one.

## 3. Did something already exist? (research done 2026-11-27, details and links in `RESEARCH.md`)
**Verdict: nothing found does what he described, so we build it. But we piggyback on data sources and link out to
existing trackers instead of rebuilding them.**

- **Closest for "cheapest now": GroceryChop** (grocerychop.com, free). Current prices across 100+ grocery chains by ZIP,
  including Smith's, Costco, Sam's, Target, WinCo and Sprouts. **No price history, no sale tracking, no automotive**,
  and Walmart is not listed. Its own about page says it publishes "never store-vs-store price comparisons" in its index.
  Useful for spot checks today.
- **Closest for "history": Endless** (endless.page). Records every price change per product for Walmart, Target, Costco,
  Sam's, Home Depot, Lowe's, Advance Auto and NAPA, with lowest/highest. **Online prices only (not your store)**, no
  Kroger/Smith's or grocery chains, no unit-price comparison, and alerts cost $9.99-$39.99 a month.
- **Amazon:** Keepa and camelcamelcamel already keep full Amazon price history. **Link out; never rebuild.**
  camelmart.com does the same for Walmart online.
- **BrickSeek:** local store price and stock for Target, Home Depot, Lowe's and Walmart (Walmart stock now "Unknown").
  It shows current prices only; alerts are paid.
- **Flipp:** weekly ad circulars. It shows sales announced this week, with no history.
- **"Price book" apps** (Price Logger, Cart Ledger, My Price Log, and others): you type every price yourself and get a
  personal history. This is the manual version of our idea, with no automatic collection.
- **Open Prices** (Open Food Facts): an open, crowdsourced price database with a free API under the ODbL licence. It is
  food only and its US coverage is thin. A possible contributor or source later.
- **BLS average prices:** monthly US city averages for eggs, milk, gasoline and more. Useful as a national baseline, not
  as local store prices.

**The single most important finding:** no service sells or shares the **price history at your local stores**. That
history exists only from the day someone starts recording it. **So collection has to start as early as possible**
(requirement R14). Every week we wait is a week of history we can never get back. SteamDB's value is its years of data.

## 4. Requirements checklist
Status: ✅ done · 🟡 partial · ⬜ not started. IDs are permanent; never renumber.

**MUST**
| ID | Requirement | Status |
|---|---|---|
| R1 | His chosen ~10 local stores (from `data/stores.json` candidates; D1) | 🟡 candidates listed, he hasn't picked |
| R2 | Item catalog: groceries, household, personal care, automotive; editable | 🟡 50-item starter list (13 automotive, 22 grocery, 9 household, 6 personal care) in `data/items.json`, he hasn't trimmed it |
| R3 | Items matched by **spec**, not brand (store brand counts when the spec matches: 5W-30 full synthetic, -20 F washer fluid) | 🟡 `match` rules written per item; matching code not built |
| R4 | Unit-price conversion so sizes and bulk packs compare fairly | ✅ `engine/units.js` + tests |
| R5 | **Cheapest now:** every store's latest price for an item, per unit, ranked, with each price's age | ⬜ |
| R6 | Price history per product per store, stored as dated, sourced observations, kept forever | ⬜ |
| R7 | History view: chart, lowest ever, highest, typical (SteamDB parity) | 🟡 math in `engine/priceStats.js`; no chart yet |
| R8 | Sale tracking: when, how often, how deep, how long | 🟡 math done (`saleEpisodes`, `summarize`) |
| R9 | Buy-now-or-wait verdict, and it says "not enough data" honestly | 🟡 math done |
| R10 | Bulk: is the bigger size cheaper per unit, and how many to buy | 🟡 `rankOffers` + `stockUp` done; Compare tab live locally |
| R11 | Works on his iPhone in Safari at phone width (tap targets, no hover-only controls) | 🟡 skeleton is phone-first |
| R12 | Free to run (free tiers only). No paid data feed without asking him first | ✅ so far |
| R13 | **Never invent a price.** Every number traces to a source and a date | ✅ enforced by `catalog.test.js` (no prices in the catalog) |
| R14 | Start collecting as early as possible, because local history can't be backfilled | ⬜ blocked on D4/D5 |

**SHOULD**
| ID | Requirement | Status |
|---|---|---|
| R15 | Automatic daily collection for chains that publish per-store prices online | ⬜ |
| R16 | Fast manual entry on the phone (and later receipts) for stores with no online prices (Costco warehouse, WinCo) | ⬜ |
| R17 | Weekly-ad ingestion, so announced sales show up before they start | ⬜ |
| R18 | Deals view: which of my items are at or near their lowest price right now, at any store | ⬜ |
| R19 | Price alerts shown **inside the app**. No phone push: his standing preference is no phone notifications | ⬜ |
| R20 | Online vs in-store price, and membership stores, clearly flagged | 🟡 in the store data |
| R21 | Link out to Keepa / camelcamelcamel for Amazon instead of rebuilding | ⬜ |
| R22 | Sync across his devices when signed in (Firestore), like the other sub-apps | ⬜ |

**COULD**
| ID | Requirement | Status |
|---|---|---|
| R23 | Shopping-list optimizer: which store, or which two stores, for this whole list | ⬜ |
| R24 | Gas prices (GasBuddy already exists; D9) | ⬜ |
| R25 | BLS national/regional average shown as a baseline line on charts | ⬜ (series ids already on items) |
| R26 | Seasonal patterns ("washer fluid goes on sale in October"); needs a year of data | ⬜ |
| R27 | Price-match helper (which stores match which competitors) | ⬜ |
| R28 | Pull from / contribute to Open Prices | ⬜ |
| R29 | Per-serving compare units (protein per 25 g, not per lb) | ⬜ |
| R30 | His own purchase log and spending by category | ⬜ |

## 5. Data model
| Thing | What it is | Example |
|---|---|---|
| **Item** | A kind of thing he buys, with the rules that make products equivalent and the unit to compare by | "Motor oil, 5W-30 full synthetic", per qt |
| **Product** | One specific thing on a shelf: brand, size, UPC, store SKU | Mobil 1 5W-30 5 qt, UPC ..., Walmart item ... |
| **Store** | One physical location (or "online") | Smith's, 45 S State St, Orem |
| **Observation** | One price seen at one store on one date: price, regular price, promo text, online or in-store, source, who/what recorded it | Smith's, 2027-01-05, $27.99, regular $34.99, "Kroger API" |
| **Sale** | Derived, never stored by hand: a run of on-sale observations | Jan 5-11, 20% off |

Rules:
- **An observation is stored when the price or promo changes**, plus a `lastSeen` date on the product-at-store record.
  That keeps history compact (the approach Endless describes) and keeps Firestore writes well under the free quota.
- The catalog (items, stores) is static JSON in the repo. Observations are data, so they go to Firestore, not to
  committed files (repo rule: "this repo is the WEBSITE, not a database").
- Product-to-item matching uses UPC first, then the item's `match` rules. **A wrong match is worse than no match**
  (EFT lesson): a 5W-20 jug matched to the 5W-30 item would make the wrong store look cheapest. Uncertain matches go
  to a review list, never straight into the comparison.

## 6. Data sources, per store (what's available, best first)
| Tier | Source | Stores | Notes |
|---|---|---|---|
| A, official | **Kroger Products API** (free developer account; per-store regular and promo price with a `locationId`; 10,000 calls a day) | Smith's | Best source on the list. Needs D4. Check commercial-use terms (this is personal use). |
| B, unofficial store sites | The store's own website / app endpoints | Walmart, Target (RedSky), Home Depot, Lowe's, AutoZone, O'Reilly, Advance, NAPA, Sam's, Walgreens, CVS | Not documented for outside use; bot protection (Target uses HUMAN/PerimeterX); can break or block without warning. Needs D6. |
| C, weekly ads | Flipp's public search backend (undocumented, unauthenticated, used by many open-source projects) | Most chains that print circulars | Gives **announced** sales and their dates; flyer price, not shelf price. |
| D, by hand / receipts | Phone entry form; later receipt photos | Costco warehouse, WinCo (no online store), Harmons, Macey's, Maverik | The only option where a store publishes nothing. Also fills any gap. |
| Baseline | BLS average-price API (free) | none (national/region) | Context line only. |
| Link out | Keepa, camelcamelcamel, camelmart | Amazon, Walmart online | Already have full history. |

**Online price is not always the shelf price.** Costco's online prices differ from its warehouse prices, and some chains
price by store. Every observation records whether it is an online or in-store price, and the views say which.

## 7. Architecture and where things live
- **Website:** `src/pages/shelfdb/`, sub-app pattern (`ShelfDbApp.jsx` owns nested routes), CSS prefix `sdb-`, its own
  top bar with `<HubLink />`, `/shelfdb` in `OWN_TOPBAR_ROUTES`, one `SITE_LINKS` entry. Pure logic in `engine/`
  (tested). Static catalog in `data/`.
- **Storage:** Firestore under `users/{uid}/shelfdb/...` for observations and his picks, with localStorage for signed-out
  use, following the per-sub-app storage module pattern (`mymdbStorage.js`, `rotcStore.jsx`). The free Spark plan's
  daily write quota (20,000 at last check; verify) covers daily change-only collection for 10 stores easily.
- **Collector (decision D5):** collecting prices automatically is an automation tool, and the repo rule (2026-11-18)
  sends those to **`trey-ops`**, unless it is a narrow serverless function in `api/`. Options:
  1. **Vercel Cron + `api/` function** writing Firestore through `api/_lib/firebaseAdmin.js`. Free, and runs with his PC
     off. Hobby crons run at most once a day (verify). Good for the Kroger API. But store websites often block datacenter
     addresses like Vercel's.
  2. **His PC, Windows Task Scheduler, script in `trey-ops`.** A home internet address is far less likely to be blocked
     by store websites. It only runs when the PC is on.
  3. **GitHub Actions cron.** Free minutes, also a datacenter address.

  **PM recommendation:** the Kroger API on Vercel cron (option 1), and website-reading collectors on his PC from
  trey-ops (option 2). Both write to the same Firestore collection.

## 8. Phases and exit criteria
| Phase | Scope | Done when |
|---|---|---|
| **0, setup** ✅ 2026-11-27 | Research, this plan, candidate stores, starter items, unit-price and stats engine with tests, skeleton page with a working Compare calculator | All true |
| **1, foundation** | Trey's picks (D1-D3, D7) applied; Firestore schema + storage module; phone "log a price" form (item, then store, then price and size; under 15 seconds per entry); **Cheapest now** item page (R5); Kroger collector for Smith's started (D4, D5) | He can open any tracked item on his phone and see each picked store's latest per-unit price with its date, and Smith's prices arrive daily on their own |
| **2, automatic history** | Collectors for the online-priced chains he picked; product matching with a review list; per-product history chart; lowest/typical/highest | 5+ stores collecting daily for 2 weeks with no silent gaps; every chart point traces to a source |
| **3, sale intelligence** | Sale list per product, frequency/depth/gap, next likely sale, buy-or-wait verdict, stock-up suggestion, Deals view, weekly-ad ingestion, in-app alerts | For any item he can answer Q1-Q8 from one screen |
| **4, extras** | Receipt photos, shopping-list optimizer, gas, BLS baseline line, seasonality (after a year), price-match helper, Open Prices | Picked by Trey as wanted |

## 9. Decisions waiting on Trey (ask these; don't guess)
| ID | Question | Why it matters |
|---|---|---|
| D1 | Which ~10 stores do you actually shop at? (candidates on the Stores tab / `data/stores.json`; add any that are missing) | Everything is per store |
| D2 | Trim and add to the item list: what do you actually buy, and any brands you stick to? | Keeps the list to real purchases |
| D3 | Your car (year, make, model, engine) | Sets the oil viscosity, filters, wipers, battery group, coolant and ATF specs |
| D4 | OK to create a **free** Kroger developer account for the Smith's prices? (It gives a key and secret. Free, no billing.) | Smith's is the one store with an official price API |
| D5 | Where should the collector run? (Recommendation: Vercel cron for Kroger plus your PC for store websites; section 7) | Reliability vs blocking |
| D6 | OK to read store websites (Walmart, Target, AutoZone...) automatically at low volume, for personal use? Unofficial, can break, against some sites' terms | Most stores have no official API |
| D7 | Do you have a Costco and/or Sam's Club membership? | Membership stores only count if you can shop there |
| D8 | Name: keep "ShelfDB" at `/shelfdb`, or something else? | Cosmetic, cheap to change now |
| D9 | Gas prices in scope, or leave that to GasBuddy? | Scope |
| D10 | Do you want to log your own purchases (type it in or photograph the receipt)? | The only data source for Costco warehouse and WinCo |

## 10. Rules for any agent working on ShelfDB (binding)
1. **Read this file first. Update section 0 and the change log when you stop.** Record decisions in section 9 with his
   words and the date.
2. **Never type a price into the repo or the database by hand**, and never quote one from memory. A price is an
   observation with a source, a date, a store and whether it was online or in-store. `catalog.test.js` keeps the
   catalog price-free.
3. **Unit prices come only from `engine/units.js`.** If a size can't be parsed ("6 rolls"), show that it can't be
   compared. Never guess.
4. **"No data" is not "not sold" and not "cheapest".** Show the difference.
5. **A wrong product match is worse than a missing one.** Uncertain matches wait for review.
6. **No phone push notifications** (Trey's standing preference). Alerts live in the app.
7. **Phone first:** iPhone Safari at phone width is the main way he will use it.
8. **Free only.** A paid data source or API is a question for Trey, never something to quietly rule out or quietly use.
9. **Never declare a data source "unavailable" from one try** (root CLAUDE.md, external data rule). List what was
   checked.
10. **Be polite to store sites:** at most one request per product per store per day, and cache everything.
11. Repo rules still apply: reuse before build, one push when he says "push", verify on the live site, write new
    preferences to `PREFERENCES.md` the same turn.

## 11. Risks
| Risk | Plan |
|---|---|
| Store websites change or block automated reads | Tier the sources (section 6), keep manual entry as the fallback, and run website reads from a home connection |
| Online price differs from the shelf | Flag online vs in-store on every observation |
| Wrong product match makes the wrong store look cheapest | UPC first, spec rules, review list (rule 5) |
| Early on there is too little history for sale stats | The verdict says "not enough data" until 5+ samples (`MIN_SAMPLES`) |
| Firestore free quota | Store changes only (section 5) |
| Scope creep before collection starts | Phase 1 puts collection first (R14) |

## 12. Handing engineering to another agent
When delegating, give the agent: this file, `RESEARCH.md`, the folder `CLAUDE.md`, the exact requirement IDs it owns
(copied verbatim from section 4), and the instruction to **write each file to disk as soon as it is done, keeping it
valid at every step** (root CLAUDE.md subagent rule). One agent at a time; never more than two. The project manager
then reads the output against every listed requirement ID, runs `npx vitest run src/pages/shelfdb` and the build, and
checks the page at phone width before anything is reported as done.

## Change log
- **2026-11-27:** Project started. Researched existing products and data sources (`RESEARCH.md`). Wrote this plan, the
  candidate stores (21) and starter items (50), the unit-price and price-history engine with 17 passing tests, and a
  skeleton `/shelfdb` page with a working unit-price Compare calculator. Not pushed. Waiting on D1-D10.
