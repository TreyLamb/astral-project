# CLAUDE.md: EFT Shopping (hideout, crafts, quests, barters, prices, loops)

Loads when work touches `src/pages/eftShopping/`. The raid map has its own file: `map/CLAUDE.md`. Website-wide rules: the root `CLAUDE.md`.

<!-- Moved word for word from the old root CLAUDE.md on 2026-12-02. Rules first; history in LESSONS.md. -->

## ℹ️ EFT craft recipes come from the game files, NOT tarkov.dev
As of 2026-08-14, `hideout/production.json` in the SPT mirror is the source for
every hideout recipe — 204 of them, with tool requirements (not consumed),
quest locks, `continuous` flags and game-edition gates. It is a static file
mirror, so the craft tree works while tarkov.dev is down (it was, the day this
was built). `crafts` is no longer in the snapshot's `gaps` list.

- Recipes whose area has no build stages (the seasonal Christmas Tree, 17 of
  them) have no station to attach to and live in the snapshot's top-level
  `extraCrafts`. Don't "clean that up" — dropping it loses real recipes.
- tarkov.dev is still the only source for **prices**, and it only fills crafts
  for a station the game files had nothing for.
- The graph itself is `src/pages/eftShopping/eftCraftGraph.js` (pure, tested);
  the view is `views/CraftTreeView.jsx`.
- ⚠️ **The SPT mirror can be individually wrong even while broadly current.**
  Found 2026-08-28: Trey reported the craft tree charting RDG-2B smoke grenade
  → Zarya stun grenade. Fetching SPT's live `production.json` at the time
  showed that recipe *unchanged from our committed snapshot* — same wrong
  level (2), same phantom RDG-2B input — so it wasn't our fetch/transform
  logic, it's SPT's own data lagging a live patch on this one recipe. Cross-
  checked against the wiki's per-item pages (Zarya's own "Crafting" section,
  and RDG-2B's own page, which shows zero relationship to Zarya): the real
  recipe is Workbench **level 1**, just 5x UZRGM grenade fuze + 1x Gunpowder
  "Kite" — no RDG-2B at all. (The next link in that reported chain, Zarya →
  23x75mm Zvezda flashbang round, checked out exactly against Zvezda's own
  page and was left alone — not everything flagged as "old" turns out wrong.)
  Fixed via `KNOWN_ERRATA` in `scripts/fetchEftHideout.mjs`, applied to the
  raw SPT data on every fetch so a plain `npm run eft:snapshot` re-run can't
  silently reintroduce it. **Also surfaced a second, separate gap**: SPT's
  `production.json` has no recipe at all for RDG-2B smoke grenade itself
  (the wiki has one — Lavatory level 1, chlorine + matches + duct tape +
  toilet paper), so with the phantom Zarya link removed, RDG-2B currently has
  zero craft ties anywhere in the snapshot. Not fixed — Trey hasn't said
  whether he wants it added; ask before synthesizing a recipe SPT doesn't
  have at all rather than just correcting one SPT already has wrong.
  **Lesson for next time a recipe looks off**: check SPT's live file first
  (rules out a stale local snapshot / bad transform), then cross-check the
  ITEM'S OWN wiki page specifically — the Workbench station page itself is a
  giant transcluded template (skill-unlock sidebars, Cultist Circle tables,
  per-station build-cost tabs all interleaved) and grepping it directly is
  much more likely to mislead than checking `/wiki/<Item name>`'s own
  "Crafting" section.

- **Second SPT erratum (2026-09-19)**: Surv12's Medstation 3 recipe (in `KNOWN_ERRATA`; story in `LESSONS.md`).
  ⚠️ **A recipe eating its own output is not automatically a bug**: CALOK-B and the DSP radio transmitter really do
  recharge a used copy into a fresh one. Don't "fix" those.

---

## ℹ️ EFT quest + ammo data: the wiki and eft-ammo.com, NOT tarkov.dev or SPT
As of 2026-08-15 the EFT sub-app has two more committed snapshots, each with its
own fetch script. **Both exist because the two "obvious" sources are unusable**,
and that reasoning is worth keeping:

- **tarkov.dev has been down for days** — `GraphQL server unavailable`, and
  `status.tarkov.dev` itself 523s. Still the only source for flea prices.
- **The SPT mirror is stale for anything BSG reshuffles per wipe.**
  `templates/quests.json` was last touched **2025-03-17 for EFT 0.16.0**. It is
  fine for hideout structure (which barely moves) and wrong for quests.
  `templates/items.json` is additionally a **Git-LFS pointer** on the raw
  endpoint — you get 133 bytes unless you go via `media.githubusercontent.com`.

| Data | Script | Source | Why |
|---|---|---|---|
| Quests | `npm run eft:quests` | Fandom wiki API (wikitext, 50 pages/batch) | Community-edited within minutes of a patch — verified live edits during the pull. 857 quests. |
| Ammo | `npm run eft:ammo` | `eft-ammo.com` `__NEXT_DATA__` | Trey named it the source of truth. The page embeds its whole dataset, incl. the hand-tuned class1–6 armour ratings that are the entire point of that layout. 186 rounds. |

- Quests ship as **two files on purpose**: `questIndex.json` (~330 KB, eager —
  the hideout search needs it on the first keystroke) and `questDetail.json`
  (~1.3 MB, dynamically imported on first quest-detail open). Prose is 4/5 of
  the bytes; do not merge them back into one blob.
- The wiki is **prose, not a schema**, so `scripts/fetchEftQuests.mjs` parses it
  and every quest keeps its raw objective/requirement lines alongside the parsed
  fields — a parse miss degrades to "shown verbatim", never to "silently gone".
- **"Find 3 X in raid" + "Hand over the 3 X" is ONE requirement**, not two. Counts
  are taken as a max per item per quest, never summed. That phrasing covers
  roughly a third of all fetch quests.
- **JavaScript has no `\Z`.** A `(?=^==[^=]|\Z)` section lookahead silently means
  "or a literal Z" and truncated every section at its first capital Z — it cut
  "[[Ground Zero]]" in half and halved the guide count. `section()` walks by
  index instead. There is a regression test for this.
- 🔴 **REVERSED 2026-11-27: every item a quest or barter uses IS in the hideout item search.** The old
  rule kept quest-only items (Secure Folder 0048) out. Then Trey could not find the Golden 1GPhone (a
  Skier barter + two quests, no station): *"EVERY item used for quest or barter should be in our
  database of items."* The search pool is `withTradeableItems()` in `eftHideoutLogic.js`: hideout
  items + every quest/barter item + every priced item. Priced alone misses ~200 quest/barter items with
  no flea or trader price (VSS Vintorez, Medicine case). `items` itself is NOT widened. A row never
  reads "safe to sell" while a quest, craft or barter still uses the item.

---

## ℹ️ EFT `/EFTsh/uses` (Item Uses tab): barters + gear catalog, new sources needing wipe upkeep

As of 2026-08-27 "what is this item used for" (hideout / crafting / quests /
barter / armor) lives in one place — `/EFTsh/uses` — instead of scattered
across three tabs plus a duplicate reverse-craft index FrugalView had rolled
by hand (`views/FrugalView.jsx`'s `reverseIndex`, left as-is; a noted, deferred
cleanup, not touched by this feature). `eftItemUses.js` is the aggregation
module; it is pure and tested like `eftQuestLogic.js`/`eftCraftGraph.js`.

Two data sources didn't exist before this and both need the same "re-check
every wipe" treatment quests already get, for the same reason:

- **Barters** (`data/barterSnapshot.json`, `npm run eft:barters`) — scraped
  from `escapefromtarkov.fandom.com/wiki/Barter_trades`, NOT tarkov.dev. Its
  schema has a real `barters` query, but the API is down the same way it's
  been down for other EFT data in this repo, and barters are wipe-shuffled
  trader data exactly like quests — so this needs periodic re-scraping
  regardless of whether the API ever comes back. `give` (what you pay) is an
  array since ~191 of 443 current barters need more than one distinct item;
  `get` (the reward) is always a single item. A barter's "used for" tag is the
  give side ONLY — the reward item doesn't get a Barter tag from that trade.
- **Gear catalog** (`data/gearCatalog.json`, `npm run eft:gear`) — the only
  source that lets a piece of gear (glasses, a helmet, a rig) show an Armor
  tag even with zero quest/craft/barter ties. tarkov.dev's `items(types:
  [...])` query is the real source and is tried first; while it's down this
  falls back to Fandom wiki categories resolved through the same SPT locale
  name table quests use. Ten categories as of 2026-09-09: `Armor_vests`,
  `Armor_plates`, `Backpacks`, `Eyewear`, `Earpieces`, `Headwear`,
  `Chest_rigs`, `Face_cover`, `Armbands`, `Secure_containers`.
  ⚠ **SPT's `templates/items.json` was tried FIRST and abandoned** — it's an
  18 MB Git-LFS object and this repo's LFS bandwidth quota is exhausted
  (confirmed: `raw.githubusercontent.com` gives the expected 133-byte
  pointer, but `media.githubusercontent.com` — the documented pointer-bypass
  used elsewhere in this file — 404s instead of serving it). Don't retry that
  path without checking whether the quota has reset.
  ⚠ **The wiki-category-to-gear-type mapping is provisional**, found by
  probing search results, not from a real index of the wiki's category tree.
  `npm run eft:gear` prints a per-type count — a type at or near 0 means the
  wiki renamed the category, not that the gear vanished.
  🔴 **This file used to say "no category was found for the catch-all
  `wearable` ItemType; it's left out rather than guessed at." That was wrong**
  and it cost real trust — Trey searched `/EFTsh/uses` for the Aybolit mask
  and got nothing at all. `Category:Face cover` exists and holds 132 pages;
  `Category:Armbands` 38; `Category:Secure containers` 11. **181 pieces of
  gear had never been fetched.** One search returning empty is not evidence a
  wiki category does not exist — the same standard the external-data rule
  above sets for APIs applies to a wiki taxonomy.
  ⚠ `CATEGORY_BY_TYPE` (wiki) and `GEAR_TYPES` (`eftNormalize.js`) are
  **deliberately different lists and must not be merged**: `GEAR_TYPES` is
  injected raw into a tarkov.dev GraphQL enum, so a value tarkov.dev doesn't
  define breaks the whole query. Face covers and secure containers have no
  tarkov.dev ItemType of their own, which is why they were easy to miss.
  `armorClass` is null on every wiki-sourced row (getting it means opening
  every item's own infobox); wire it up once tarkov.dev is reachable.
### EFT PRICES: read `src/pages/eftShopping/PRICES.md` before touching prices

- (2026-12-10) **Never quote, rank or sort by the flea AVERAGE.** Trey: *"we don't go off the average it's wrong 90% of
  the time."* Use the smart price (`smart_price` in `trey-ops/eft/eftscan/prices.py`, the scanner's default basis), and the
  cheapest listing as the second figure when one helps. A table that shows "flea average" is wrong by construction.
- (2026-12-13) **A thin flea sample (10 or fewer offers) is priced at its cheapest listing and visibly marked rough** (`~` on the value and the number, dashed box; `THIN_OFFERS` in trey-ops/eft/eftscan/scanner.py, pinned in test_tally.py). Trey: *"Show cheapest with some formatting ... to show it's not super accurate based on the low data."*

🔴 **There IS a public, unauthenticated, live flea-price API covering PVP, PVE and season, and it
is the upstream tarkov.dev itself consumes** —
`publicfleaapi.asoloproject.xyz/api/v2/flea-advanced/{eft|pve|season}/items-overview`. No key.
Verified 2026-09-10: three distinct payloads, samples ~24 minutes old.

This exists in writing because the wrong answer was given first. Asked whether PVE prices were
impossible "because there's no data for it publicly", the honest-looking answer was "tarkov.dev is
down and the only alternative wants money". Trey pushed back — *"the sources are 99% likely PUBLIC
somewhere or else those sites using them are using bots to scan prices constantly, which seems
excessive and unlikely"* — and he was right. The answer was in `the-hideout/tarkov-data-manager`,
which is open source: read `jobs/update-flea-prices.mjs` and `modules/tarkov-data-sp.mjs`.
**When a dozen sites all have data nobody appears to publish, find their shared upstream instead
of ranking the resellers.**

`PRICES.md` carries the full contract, the payload shape (11–14 MB raw, mostly per-offer noise
that must be stripped), the freshness evidence, the politeness limits, and a graveyard of the
nine other routes already probed and ruled out — including three tarkov.dev endpoints that return
200 while **silently ignoring the game-mode parameter** (byte-identical MD5s). Don't re-probe
them; don't trust a 200 to mean the mode took.

`npm run eft:prices` builds `data/prices/pve.json` AND `data/prices/regular.json` from it
(flea + trader sell-back + the **live trader assortment**, ~500 KB each). **The whole app runs
on it** as of 2026-09-11: `eftPrices.js` translates the snapshot into the tarkov.dev field
names every view was already written against, `loadEftData` merges it, and the PVP/PVE toggle
picks the file. Traps, all written up in `PRICES.md`: FX must be *derived* from
`requirementsCost` and is a different rate from the one in `traderPrices`; a weapon's flea
average is for modded builds, not the bare gun; an offer in a currency with no derived rate is
skipped, never priced at 1; `fleaBuy` is the robust average, not `minPrice`, because
`unitCost()` reads it first; and 🔴 **`fleaAvailable` is only ever raised to true, never lowered
to false** — 1,151 items have no flea sample and "no sample" is not "flea-banned", but three
views truthy-check that field to print a chip saying exactly that.

The live tarkov.dev refresh moved from the top bar to **Settings → Data source**. It is usually
down, its REST fallback is PVP-only, and a prominent "Get prices" button next to a page already
full of prices invited you to replace good numbers with worse ones.

### 🔓 SPT's full `items.json` IS reachable — via SP-Tushonka, not sp-tarkov

Found 2026-10-14. The "LFS quota exhausted, don't retry" note above is about **sp-tarkov/server**.
tarkov.dev's own pipeline (`the-hideout/tarkov-data-manager`, `modules/tarkov-data-spt.mjs`)
reads BSG's templates from **`SP-Tushonka/server-csharp`** (pushed 2026-10-12), whose LFS
objects are served by **its own server**, `lfs.sp-tushonka.com/sp-tushonka/server-csharp/objects/<oid>`
— no GitHub quota. Raw path:
`raw.githubusercontent.com/SP-Tushonka/server-csharp/main/Libraries/SPTushonka.Server.Assets/SPT_Data/database/`.
`fetchMaybeLfs()` in `scripts/fetchEftSpace.mjs` resolves a pointer to the blob. That gives the
full 19.6 MB templates file (every Width/Height/ExtraSize/slot filter/grid), the locale, and the
handbook. Other EFT scripts still use the old sp-tarkov paths; switch them over only when one
actually needs the newer data.

### ℹ️ EFT Stash Space (`/EFTsh/space`) — mod-on-mod packing, computed, not listed

Added 2026-10-14 (`eftSpaceLogic.js`, pure + tested; `npm run eft:space` builds
`data/spaceSnapshot.json`, lazy-loaded). Trey wanted the mount/handguard space tricks he
*doesn't* know, so nothing is hand-written — every pairing falls out of the game's size rule:
**assembly = root Width×Height + per-direction MAX ExtraSize of every attached mod (any depth)
+ SUM of ExtraSizeForceAdd mods. A child's own Width/Height never counts.** Read from SPT's
`InventoryHelper.GetSizeByInventoryItemHash`, which mirrors the client; folding is not modelled.
- `bestFill` is **greedy and depth-capped** — a strong lower bound, not a proven optimum.
- Only **handbook** items count; without that a dev "Lucky DEVELOPER junkbox" and a retired
  6×50 Terraplane topped the container chart.
- ✂️ Weapons aren't modelled as hosts, and the pile planner gives one host per item type (no
  stash bin-packing, and it doesn't reuse hosts you already have).

### ℹ️ EFT craft loops (`/EFTsh/loops`) — a generic engine, not a hand-written list

Added 2026-09-10. Trey described a loop he runs — buy Scav Vests and PACA armour cheaply,
craft them into Ripstop and Aramid fabric, which feed a BNTI Module-3M — and asked for **an
engine that finds loops like it**, so it keeps working every wipe. `eftCraftLoops.js` is that
engine (pure, tested); `npm run eft:loops` prints its results; the tab draws them as cards.
It finds his exact loop without being told about it, and there is a test asserting that.

- **One fixed point, not a recursion.** `unit[item] = min(cheapest BUY, cheapest CRAFT)`,
  relaxed to convergence. The two definitions are mutually recursive (a barter can want a
  crafted item and vice versa), and a DFS with memoisation is wrong here — a result computed
  under one cycle-guard stack is not valid for a different caller.
- **Barter ladders are followed to the bottom, and that changes answers.** Scav Vest is a
  Jaeger barter for Slickers, which is a barter for Pack of Vita juice: 15,833 ₽ against
  26,500 ₽ to buy the vest outright. 🔴 It also means **a route that looks trader-fed may not
  be** — that ladder ends at the *flea*, and the card claimed "trader-fed" until `touchesFlea`
  walked it. Same for throughput: the tightest link governs, not the offer at the top.
- **A plan is a MATERIAL BALANCE** — buy what the steps consume and don't produce, sell what
  they produce and don't consume. The first version listed each feeder's gross output as
  revenue, so a chain that made 9 Piles of meds and then ate 7 booked all nine as profit and
  "sell the parts" won every time.
- **`multiplying` is not `infinite`.** Three real cycles multiply the item they cycle (Pile of
  meds ↔ AI-2 medkit is 9× a lap) but every one also consumes something from outside the loop,
  so none is free money. Only `ratio > 1 && sideInputs.length === 0` would be, and a test
  asserts the game currently has none.
- Farms are **collapsed by their winning plan's steps**, not by the craft they were found
  from: four armour recipes all reduce to "make the two fabrics and sell them raw", and the
  losing terminals are kept on the card as `alsoFeeds` with what that branch would cost.
  A farm is **named by what it sells** — naming it after the craft it was discovered from
  billed the Broken LCD farm as "Working LCD", which is its *input*.
- **Not modelled, on purpose:** the flea sales fee (its coefficients have changed between
  patches; guessing would put invented numbers on the page, and the sell-raw-vs-craft
  comparison is between two flea sales anyway).

- **Complete item table** (`data/itemNames.json`, `npm run eft:items`) —
  every item in the game, id → name + short name, from SPT's
  `locales/global/en.json` (the one SPT path the LFS problem doesn't block).
  🔴 **The Item Uses index contains EVERY item, including ones with no uses
  at all.** Trey's ruling, 2026-09-09: *"even if an item doesn't have a usage
  it needs to be in there or i'll just assume our data isn't complete."*
  `buildItemUsesIndex` used to end with `.filter(rec => rec.tags.length)`, so
  its universe was only what other snapshots happened to mention — ~700 of
  ~4,100 items — and searching any of the other 3,400 returned silence, which
  is indistinguishable from a broken snapshot. "No known uses" is an answer;
  an empty result set is not. `rec.hasUses` separates the two and
  `searchItemUses` ranks used items first so real answers stay on top.
  ⚠ **"Is it an item" is decided by whether it has a `ShortName`.** A bare
  `<id> Name` scan returns 4,760 entries including factions (BEAR), maps
  (Customs) and orgs (TERRAGROUP); none of those have a short name and every
  real inventory item does. That cut is exact, not a threshold, and leaves
  4,137. The printed count is the canary.
- (2026-12-18) **Quest tree `/EFTsh/quests`** (`eftQuestTree.js`, `views/QuestTreeView.jsx`, `npm run eft:questtree`):
  quests, links, loyalty and items given at the start come from tarkov.dev's static json plus the **TarkovTracker data
  overlay** (code MIT, data CC BY-NC 4.0), which names the quests behind each "N of trader T's loyalty-level-L quests"
  counter. (Rewritten 2026-12-18) **Never take unlock links from a game file older than patch 1.1.0** (SP-Tushonka's
  `quests.json` made Fuel Crisis tick Big Sale and Huntsman Path tick Tarkov Shooter Part 3). A counter is shown as
  "have/need" and never ticks a named quest; an "active" link is offered ("I finished it too"), never ticked. Tested in
  `eftQuestTree.test.js` (both of Trey's cases, every quest reachable). Ticks are the shared `questsDone`.
- (2026-12-18) **The bag scanner lives in the private trey-ops repo, `trey-ops/eft/eftscan`**, never back in this public
  repo (Trey: *"yes move it to trey-ops"*). It still reads this folder's item, price and ammo data and writes
  `data/itemNicknames.json`; its `astral.py` finds this repo as trey-ops' sibling folder (or `ASTRAL_DIR`).
- (2026-12-18) **Sell `/EFTsh/sell` and My Crafts `/EFTsh/mycrafts`** (`eftSellLogic.js`, `eftKeepLists.js`): a stash
  scan is sold only after holding back the Shopping List's hideout goals, the hand-ins of quests not ticked on the
  Quest Tree (minus items a quest gives at start), and each craft or barter's own keep number (blank = keep all). A
  found-in-raid need takes only found-in-raid copies; other copies are valued at a trader (the flea needs found in
  raid). The scanner sends `#scan=<base64url JSON>` (`decodeScan`; built by trey-ops `eft/eftscan`: change both or
  neither). Only rows the scanner was sure of are sold or fill hideout "have" counts. Tests: `eftSellLogic.test.js`.
  (2026-12-21) **Bags, rigs and cases are never on the sell list** (a Dogtag case was offered at 158,100): decided by
  category (`storageKindOf`: spaceSnapshot.json's BSG class, then gearCatalog.json), name only for items newer than both.
- (2026-12-17) **The `/EFTsh/list` hideout list has exactly three columns, Total, Level 2, Level 3**: an item only level 2 or only level 3 wants goes in that column, everything else (several levels, level 1, level 4+) is summed under Total (`levelSections`, tested from a fresh save). A row is picture, name, need, have; hovering the picture or name shows "Station - lvlX" lines. **Check any EFT page against a save with unbuilt stations, never a fresh browser's defaults** (that hid a Level 1 column; `LESSONS.md`).
