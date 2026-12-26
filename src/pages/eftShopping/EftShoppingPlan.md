# EFT Shopping — feature spec & coverage checklist

## Objective
A companion tool for Escape from Tarkov: set the level of every hideout station,
get a live shopping list of everything still needed. Plus a rebuild of Trey's
manual `Tarkov_RAID Sheet.xlsx` (raid packing lists, ammo tiers, buy-below
thresholds, food price-per-slot, keep/don't-use reference, bail-out calculator).

## Mode
Full build.

## Constraints
- React 18/19 + Vite SPA, React Router v7 nested routes, sub-app pattern
  (`src/pages/eftShopping/`, shell owns a nested `<Routes>`).
- All CSS namespaced `eft-`.
- localStorage only (no Firestore) — user's choice.
- Data: json.tarkov.dev static export (GraphQL retired Jul 2026) + committed snapshots, refreshed by .github/workflows/eft-data.yml.

## Data & sourcing needs
- tarkov.dev GraphQL (`https://api.tarkov.dev/graphql`) — hideout stations,
  levels, item/trader/skill/station requirements, bonuses, crafts, item icons,
  flea + trader prices. Takes `gameMode: regular | pve`.
- `assets.tarkov.dev` — item icon CDN (independent of the API worker).
- Fallback source for snapshot regeneration if the API is down:
  SPT game files (`sp-tarkov/server` `hideout/areas.json` + `locales/global/en.json`).
- Barters: `escapefromtarkov.fandom.com/wiki/Barter_trades` (`npm run eft:barters`) —
  see the CLAUDE.md note on `/EFTsh/uses` for why not tarkov.dev/SPT.
- Gear catalog: tarkov.dev `items(types: [...])` when reachable, Fandom wiki
  categories otherwise (`npm run eft:gear`) — same CLAUDE.md note.

---

## Requirements

### A. Data layer
- [MUST]   A1. GraphQL client hitting `api.tarkov.dev/graphql`.
- [MUST]   A2. `gameMode` (regular/pve) threaded through every query.
- [MUST]   A3. Committed snapshot JSON so the tool fully works offline / during an API outage.
- [MUST]   A4. localStorage cache of live data with TTL, "last updated" display, manual refresh.
- [SHOULD] A5. Snapshot generator script (`npm run eft:snapshot`) with the SPT game-file fallback source.
- [SHOULD] A6. Prices fetched on a short TTL separately from static hideout data (long TTL).
- [SHOULD] A7. Visible degraded-mode banner when running on snapshot data.

### B. Hideout core
- [MUST]   B1. Every hideout station listed with a current-level selector (0..max).
- [MUST]   B2. Shopping list = aggregated item requirements across the chosen scope.
- [MUST]   B3. Scope "EVERYTHING" — all remaining levels of all stations.
- [MUST]   B4. Scope "NEXT LEVEL ONLY".
- [MUST]   B5. Toggle individual stations out of / into the list.
- [MUST]   B6. Isolate a single station (solo).
- [MUST]   B7. Per-station target level (stop at N, not just max).
- [SHOULD] B8. Item icon on every shopping-list row.
- [SHOULD] B9. Group the list by item / by station / by item category.
- [SHOULD] B10. Text search + filters inside the shopping list.
- [SHOULD] B11. Found-in-raid marking on requirements that need FIR.
- [SHOULD] B12. Per-station completion progress bars.
- [SHOULD] B13. Copy / export the shopping list as text.
- [COULD]  B14. Print-friendly stylesheet.

### C. Inventory
- [MUST]   C1. Per-item on-hand count, persisted.
- [MUST]   C2. Shopping list nets on-hand out (need / have / short).
- [SHOULD] C3. Inline +/- on-hand editing straight from the shopping list.
- [SHOULD] C4. "Have all of this" one-click per row.
- [SHOULD] C5. Overall completion percentage.

### D. Blockers & build order
- [MUST]   D1. Trader loyalty requirements shown per upgrade.
- [MUST]   D2. Skill requirements shown per upgrade.
- [MUST]   D3. Prerequisite station levels shown per upgrade.
- [MUST]   D4. "Buildable right now" view.
- [SHOULD] D5. User profile of trader LLs + skill levels, used to compute blockers.
- [SHOULD] D6. Suggested build order (dependency-ordered).
- [SHOULD] D7. Construction time per upgrade, and cumulative for a plan.

### E. Costs
- [MUST]   E1. Flea price per item and a running ₽ total for the list.
- [SHOULD] E2. Best trader buy price, flag when a trader beats the flea.
- [SHOULD] E3. Flag flea-banned items.
- [SHOULD] E4. Cost broken down per station.
- [COULD]  E5. Barter availability flag.

### F. Upgrade payoff
- [MUST]   F1. Bonuses granted by each station level.
- [SHOULD] F2. Crafts unlocked at each station level.
- [SHOULD] F3. Construction time surfaced on the station card.

### G. Spreadsheet tabs rebuilt
- [MUST]   G1. Watchlist / buy-below thresholds (`crafts` tab + Sheet6) with live price verdict.
- [MUST]   G2. Food & hydration tier list, price-per-slot, auto-computed from live prices.
- [MUST]   G3. "Being frugal" keep / don't-use ingredient reference, seeded from the sheet.
- [MUST]   G4. Per-map raid packing checklist (Customs, Woods, Shoreline, Interchange, Reserve, Factory, Labs).
- [MUST]   G5. Ammo tier guide by caliber (Best / Garbage / Else + notes) from the sheet.
- [MUST]   G6. Loot value / bail-out calculator (container slots × ₽ per slot → verdict).
- [SHOULD] G7. Sights: like / meh / dogshit list.
- [SHOULD] G8. Ammo guide enriched with live penetration / damage / armour damage.
- [SHOULD] G9. Frugal reference auto-derived from the API (what each item is used to craft).
- [SHOULD] G10. Medstation notes from Sheet6 preserved.
- [SHOULD] G11. Everything seeded from the sheet is user-editable and persisted.

### I. Item Uses lookup
- [MUST]   I1. Single search box, comma-separated OR terms, matches item name/shortName substrings.
- [MUST]   I2. Every match shows every use it's connected to: hideout construction, crafting ingredient/tool, quest turn-in/FIR, barter (item paid), gear/armor tag.
- [MUST]   I3. Gear items with zero other uses still appear, tagged Armor only (e.g. low-value sunglasses).
- [SHOULD] I4. Barter data added — none existed before (`data/barterSnapshot.json`, `npm run eft:barters`, wiki-sourced).
- [SHOULD] I5. Gear catalog added, narrow 7-type subset only (armor/armorPlate/backpack/glasses/headphones/helmet/rig), not the full item catalog.
- [COULD]  I6. Expandable per-item detail (station/level/count, recipe+station, quest name, barter trader+level+reward, gear type+class).

### H. Cross-cutting
- [MUST]   H1. Tarkov-styled theme, every class `eft-` prefixed.
- [MUST]   H2. PVE / PVP mode toggle that actually re-sources prices.
- [MUST]   H3. Registered in App.jsx, siteLinks.js, routeAliases.js.
- [MUST]   H4. All user state persisted to localStorage.
- [SHOULD] H5. Export / import the whole dataset as JSON (backup).
- [SHOULD] H6. Usable on a phone.
- [SHOULD] H7. Item detail popover with a wiki link.




###  Map Website references

MapGenie: website we are basically trying to replicate - treats some PUBLIC information as 'PRO' (pay to view).
https://mapgenie.io/tarkov/maps


Public sites with remaining information: Reference  these as well when we can't get something from mapgenie:
https://escapefromtarkov.fandom.com/wiki/Map_of_Tarkov
https://tarkov-market.com/maps

### Key-usage overlay (2026-09-13)

"Where do I USE this key" is live on `/EFTsh/map` for all 12 mapped maps — 258 locked
doors, drawn as a key in clear space with a leader back to the door (`calloutStyle` in
`map/eftMapLabels.js`). The data is mapgenie's own `locked_door` category, parsed by
`eftLocks.js` and joined to real item ids by `npm run eft:locks`.

Community "key location" map images (PhotonReady's Reserve map and its equivalents) are
NOT needed and should not be transcribed: on Reserve, mapgenie's set is a strict superset
of that image, and it refreshes with `npm run eft:markers` instead of going stale. Full
reasoning, the three matcher guards, and the 13 keys SPT's locale is missing: root
`CLAUDE.md` → "EFT key locations".

Marker tooltips are now built by `map/eftMarkerTip.js` rather than injecting `marker.desc`
raw — mapgenie writes descriptions in wiki markdown and they were rendering with the
asterisks and full URLs still in them.

## Stash sell list (planned 2026-12-17, built 2026-12-18: steps below)
Trey: *"take a picture of my tarkov stash and have the website give me a list of things I can comfortably sell. It
should take into account future quests, a list of items I frequently barter, items I use in crafting, items I need for
hideout upgrade."* Proposed shape: the `trey-ops/eft/eftscan` scanner reads the stash (Tally mode) and hands the counts to a new
Sell page on /EFTsh, which decides (the site holds his progress and already has `searchItemNeeds`' safe-to-sell check).
His requirements so far, verbatim where quoted:
- **Quest tree.** *"if I don't have certain quests unlocked it shouldn't show me other quests that are locked behind that
  quest. So I should be able to go down a tree clicking one by one what I've done, or look down the tree for one I've
  done and it auto completes everything before it."* Only unlocked quests show; ticking one reveals what it unlocks;
  finding a deeper quest and ticking it marks every quest before it done.
- **Items a quest gives you are not required.** *"some quests GIVE the required items when you start them. If the item is
  given it shouldn't be marked as required by this tool."* tarkov.dev's quest file (`json.tarkov.dev/pve/tasks`, free, no
  key) has `startRewards`: 63 of 502 PvE quests give items at start, 13 of them the very item you plant or hand over.
- **The scan fills his "have" counts** *"if the scanner is not making mistakes"*: only rows the scanner is sure of.
- Two new lists: **My crafts** (seed: the Frugal list) and **My barters** (seed: Buy-below rows that name a barter).
- Data found 2026-12-17: `questIndex.json` (fandom wiki) has 912 quests, 415 of them not in tarkov.dev's current list
  (event, seasonal-mode, removed); its `previous` links form the tree (531 quests, chains up to 33 deep, one dead link
  "Tour"). tarkov.dev and the wiki disagree on about 32 unlock links each way, and tarkov.dev's `kappaRequired` flags
  only 11 quests where the wiki flags 174, so use tarkov.dev for which quests exist and what they give, and check the
  disagreements by hand.
- Found-in-raid copies carry a small circled check in the tile's bottom-right corner (seen in his saved scans); the
  scanner reads it since 2026-12-18 (see step 4 below).
- **Answers, 2026-12-18.** "Picture" means a screenshot on his PC through the scanner, never a phone photo, so no
  in-browser scanner. Quest progress is ticked in the NEW tree we build (no TarkovTracker import). Collector and
  Lightkeeper are optional toggles: *"for some, like collector, toggle it ON early and maybe for lighthouse, I've never
  done those before so I don't know."* Collector is on from the start (its 44 hand-ins are found-in-raid collectibles
  picked up all wipe); Lightkeeper was recommended on (his 14 PvE quests plant only about ten stash items).
- **Answers, 2026-12-18 (second).** Keep-amount is **a number he sets on each starred craft or barter** (*"give me a #
  place to set a threshold. it will be different per item-craft/barter"*), no global default. The quest tree is
  **borrowed from an existing open-source one, then checkboxes added** (*"multiple sites already have quest trees ...
  borrow code from what you can to save time"*): TarkovKappaNavi's `TaskFlowView` (MIT, React, trader swimlanes,
  columns by unlock depth, pan/zoom/pinch) was picked over mcserep/tarkov-graph (BSD-3, one giant Cytoscape graph, two
  heavy libraries) and TarkovTracker (GPL-3, no tree view).
- **Built 2026-12-18 (not pushed yet): step 1, the quest tree** at `/EFTsh/quests` (tab "Quest Tree"). Only done
  and open quests show until "Show locked quests" is on; ticking a quest ticks every quest before it; unticking clears
  the quests that needed it; an Undo bar covers both; search finds locked quests; your level, faction (BEAR/USEC) and a
  trader filter. Data and its traps: the 2026-12-18 rule in `CLAUDE.md` and the story in `LESSONS.md`.
  Pushed 2026-12-18 (cf51d38), then **rebuilt the same day** on the TarkovTracker overlay after Trey's Big Sale and
  Tarkov Shooter reports (not pushed yet): loyalty level per trader on each lane, counters as "have/need", lock reasons
  on hover. The "?" popup on the tree now uses the tree's own links (it walked the wiki chain and ticked extras).
- **Built 2026-12-18 (not pushed yet): steps 2-4.**
  (2) **My Crafts** `/EFTsh/mycrafts` (`views/MyCraftsView.jsx`, `eftKeepLists.js`): his crafts and barters (seeded:
  11 crafts, 1 barter, 4 notes with no current recipe), search to add, a "Keep for N runs" number on each (blank =
  all), the totals, and a star on every craft and barter row of Item Uses. Tests: `eftKeepLists.test.js`.
  (3) **Sell** `/EFTsh/sell` (`views/SellView.jsx`, `eftSellLogic.js`): holds back hideout goals, quest hand-ins of
  unticked quests minus items given at start (Collector and Lightkeeper switches, both on), the keep numbers, then
  "any one of these" hand-ins from the cheapest match; prices what is left (found-in-raid copies at flea or trader,
  the rest trader only). Tests: `eftSellLogic.test.js`.
  (4) **Scanner hand-off**: "Send to Sell page" in the scanner opens `/EFTsh/sell#scan=<base64url JSON>`; the page
  saves the scan, fills hideout "have" counts from rows the scanner was sure of (Undo), and lists unsure rows to
  check by eye. The found-in-raid mark reader is in the scanner (trey-ops `eft/eftscan`, its README).
- **2026-12-21: the Sell page skips bags, rigs and cases** (Trey's Dogtag case was offered at 158,100). They are left
  off every list, named in one line under the summary. `storageKindOf` in `eftSellLogic.js` decides by category, names
  only for items newer than the snapshots. Branch `claude/eft-sell-skip-containers-m0lz4j`, merged to main 2026-12-25.
- **Built 2026-12-22 on branch `claude/project-thread-oj11d9`, merged to main 2026-12-25: "Fill from screenshots" on the Quest Tree** (several screenshots per paste or drop, × removes a misread, one "Fill the tree" with Undo; ticks finished chains, raises level and loyalty, offers started-only quests). Needs Trey's check with real screenshots on live. Was: **Queued 2026-12-18 ("later"): fill the quest tree from a quest-list screenshot.** Trey: *"a tool that reviews my
  quests screenshots and automatically updates my quest tree for me with all the quests that I would have had to have
  finished in order to be actively on those given quests."* Reuse, do not rebuild: the map's reader
  (`map/questScreenshot.js`, Tesseract.js in the browser, free, no key) and `readQuestNames` in `map/eftQuestLayer.js`
  already turn a pasted screenshot into quest names; the tree's `prerequisitesOf` gives what came before. Traps to
  handle: the map matches names against its own quest list, so map them onto the tree's ids (wiki slug or `td-<id>`);
  the active quests themselves are NOT done; and a quest that only had to be ACCEPTED (an "active" link) is not
  proof it was finished, so tick only what a "complete" link chain requires and show the rest for him to confirm,
  with the usual Undo.
- **2026-12-18: the bag scanner moved to `trey-ops/eft/eftscan`** (removed from this repo's git, old folder deleted
  after a file-by-file check, Desktop / Start menu / taskbar shortcuts repointed).
