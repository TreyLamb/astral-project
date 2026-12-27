# CLAUDE.md: EFT Shopping (hideout, crafts, quests, barters, prices, loops)

Loads when work touches `src/pages/eftShopping/`. The raid map has its own file: `map/CLAUDE.md`. Website-wide rules: the root `CLAUDE.md`.

<!-- Moved word for word from the old root CLAUDE.md on 2026-12-02. Rules first; history in LESSONS.md. -->

## 🔄 Where each kind of EFT data comes from, and how it stays current (2026-12-22)
Trey: *"Hit it all. Get it all as automatic as possible."* Every snapshot that can refresh without a person does, in
`.github/workflows/eft-data.yml`: daily, each run starting with a patch watch, plus a weekly watch (BSG's Steam posts and a fingerprint of
tarkov.dev's hideout, crafts and barters, `scripts/eft-patch-watch.mjs`). `npm run eft:refresh` is the same run by hand.
**Read `DATA.md` first:** every source and fallback, the workflow, rerunning by hand, what stays manual, known gaps.
- **json.tarkov.dev is the primary source** for hideout, crafts, barters, item names, gear and the quest tree
  (`scripts/eft-sources.mjs`, mapping in `eftTarkovDevJson.js`, tested). Its GraphQL API was retired in July 2026; never
  re-add a GraphQL call. The SPT mirror froze in August 2026 (before patch 1.3.0) and is only a fallback.
- A fetch that fails, or comes back smaller than its `mustHave` floor, keeps the committed file. Never lower a floor
  to make a run pass.
- **Recipe hand fixes** are `KNOWN_CRAFT_ERRATA` in `eftTarkovDevJson.js`, written as the correct recipe and applied to
  whichever source built the file; the snapshot's `errata` says which are still needed. History: `LESSONS.md`.
- Saved hideout progress is keyed by station `normalizedName`, so `keepStationKeys` keeps an existing station's key
  whatever a new source calls it.
- **`data/dataStatus.json`** records each category's build time, source, last refresh and the accuracy audit
  (`scripts/eft-audit-data.mjs`, checks in `eftAudit.js`). Settings shows it; the top bar says how many are out of date.
  Anything built before the latest patch counts as out of date whatever its age. Run fetch scripts through `npm run
  eft:*` (they update the status file); a test fails if the status file no longer matches the snapshots.
- Not automatic: map markers (mapgenie's bot check, and Trey reviews marker changes first, `map/CLAUDE.md`).
- Crafts with no buildable station (the seasonal Christmas Tree) live in the snapshot's `extraCrafts`; keep them.
  A recipe eating its own output is not automatically a bug (CALOK-B, DSP radio transmitter recharge a used copy).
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
- The wiki is **prose, not a schema**, so `scripts/eft-fetch-quests.mjs` parses it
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

- **The Sell list says only what to sell and how many (Trey, 2026-12-27).** No keep counts, reasons or "not kept"
  labels on it. What stays off it is set where the item is starred (`StarItem`, keep number on the star; the station
  picker on My Crafts is the main place), and every `ItemCell` carries the star. Wipes live in Settings > Account reset.
  Story: `LESSONS.md`.

---

## Read when the work touches it (moved out 2026-12-25 to keep this file under 200 lines)
| File | Covers |
|---|---|
| `docs/uses-prices-space-loops.md` | ℹ️ EFT `/EFTsh/uses` (Item Uses tab): barters + gear catalog, new sources needing wipe upkeep; EFT PRICES: read `src/pages/eftShopping/PRICES.md` before touching prices; 🔓 SPT's full `items.json` IS reachable — via SP-Tushonka, not sp-tarkov; ℹ️ EFT Stash Space (`/EFTsh/space`) — mod-on-mod packing, computed, not listed; ℹ️ EFT craft loops (`/EFTsh/loops`) — a generic engine, not a hand-written list |
