# EFT data: where it comes from, how it refreshes, what is still manual

Read this before touching any EFT fetch script, snapshot or the refresh workflow. Rules live in `CLAUDE.md`
(section "Where each kind of EFT data comes from"); prices have their own contract in `PRICES.md`; the history is in
`LESSONS.md` (2026-12-22). Written 2026-12-23, after the move to json.tarkov.dev and the first automatic runs.

## Sources, one row per category

Each category is one entry in `DATA_CATEGORIES` (`eftDataStatus.js`) and one or two steps in `scripts/eft-refresh.mjs`.
All files are in `data/` unless a path says otherwise.

| Category | Files | Primary source | Fallback | Command |
|---|---|---|---|---|
| Hideout and crafts | `hideoutSnapshot.json` | json.tarkov.dev `regular/` hideout, crafts, items, traders (+ `_en`) | SPT mirror (frozen Aug 2026, before patch 1.3.0) | `npm run eft:snapshot` |
| Barters | `barterSnapshot.json` | json.tarkov.dev `regular/barters` (cash-only offers dropped) | wiki "Barter trades" page | `npm run eft:barters` |
| Flea prices, trader sell prices, trader cash offers | `prices/pve.json`, `prices/regular.json` | publicfleaapi.asoloproject.xyz (the live trader assortment, cash and barter) | none; the committed file stays | `npm run eft:prices` |
| Quest text, items, gates | `questIndex.json`, `questDetail.json` | Fandom wiki API | none | `npm run eft:quests` |
| Quest tree (unlock order) | `questTree.json` | json.tarkov.dev tasks + TarkovTracker overlay | none | `npm run eft:questtree` |
| Item names | `itemNames.json` | SP-Tushonka locale + json.tarkov.dev `items_en` + quest items from `tasks` | wiki quest index names a quest item neither locale has | `npm run eft:items` |
| Gear catalog | `gearCatalog.json` | json.tarkov.dev items (types, armour class) | wiki categories | `npm run eft:gear` |
| Ammo | `ammoSnapshot.json` | eft-ammo.com | none | `npm run eft:ammo` |
| Item sizes (stash space) | `spaceSnapshot.json` | SP-Tushonka item templates | none | `npm run eft:space` |
| Map quest and BTR spots | `gameSpots.json`, `questMaps.json` | json.tarkov.dev tasks/maps, tarkovquestie, `questDetail.json` | none | `npm run eft:gamespots`, `eft:questmaps` |
| Map markers and locks | `map/data/markers/*.json`, `lockIndex.json` | mapgenie | none | `npm run eft:markers` then `--apply` (by hand, see below) |

Trader cash offers are not from the wiki: they are the `offers` list in the price snapshot, which `eftPrices.js`
turns into `bestTraderBuy`. The wiki is only the barter fallback. tarkov.dev's JSON has cash offers inside
`items[].buyFromTrader` too, but nothing reads them yet.

A fetch that fails, or comes back below its `mustHave` floor (`scripts/eft-sources.mjs`), throws; `eft-refresh.mjs`
then puts that step's files back as they were, so one broken upstream never ships a half-written file.

## The automatic refresh: `.github/workflows/eft-data.yml`

- **When:** daily at 09:17 UTC (full refresh), and Mondays at 15:47 UTC (patch watch; refreshes only if it saw
  something). GitHub can start scheduled runs late. GitHub turns off schedules in a repo with no commits for 60 days;
  the daily run commits whenever data changes, so that should not happen.
- **Order:** patch watch (`scripts/eft-patch-watch.mjs`), refresh (`scripts/eft-refresh.mjs`), audit
  (`scripts/eft-audit-data.mjs`), then `npx vitest run src/pages/eftShopping && npm run build`.
- **Commit rule:** it commits `src/pages/eftShopping/data/` and pushes to the branch it ran on (main for the schedule)
  **only if the EFT tests and the build passed**. If either fails, nothing is committed and the live data stays as
  it was. Only the EFT suites gate it, so an unrelated failing test elsewhere on the site does not block it.
- **Patch watch:** BSG's Steam announcements (app 3932890, a title that reads like a patch, hotfix, update or wipe)
  and a fingerprint of tarkov.dev's hideout, crafts and barters. State is in `data/patchWatch.json`. The newest
  Steam patch becomes `lastPatch`, and every snapshot built before it shows as out of date.
- **Cost:** the repo is public, so standard GitHub runners are free. A run takes a few minutes.

## Status, audit and the UI

- `data/dataStatus.json` holds, per category: build time, source, last automatic run (ok, changed, error), plus the
  latest patch, the recipe errata state and the audit findings. `scripts/eft-status.mjs` writes it; every `npm run
  eft:*` fetch goes through `scripts/eft-run.mjs`, which updates it after the script succeeds.
- `eftDataStatus.test.js` fails if the status file no longer matches the snapshots' own build times. Fix: `npm run
  eft:status`.
- **The audit** (`eftAudit.js`, offline) checks: hideout source (an error if it fell back to SPT), each category's age
  against its limit and the latest patch, barters against the trader scan in the price snapshot, quest hand-ins
  (tarkov.dev against the wiki), and that every item a recipe, barter or quest uses is in the item table. Inside
  Actions the findings also go into the run summary.
- **/EFTsh/settings → Data freshness** shows every category, its age, state, source and last run, then the audit's
  warnings and errors. The top bar shows "N out of date" (prices have their own dot).

## Running it by hand

- Everything: `npm run eft:refresh` (refresh, then audit). Some categories: `node scripts/eft-refresh.mjs
  --only=hideout,barters` (keys are the `category` values in `eft-refresh.mjs`), then `npm run eft:audit`.
- One script: its `npm run eft:*` command from the table (it updates the status file). Then `npm run eft:audit`.
- Patch watch alone: `npm run eft:watch`.
- On GitHub without a local checkout: Actions → "EFT data refresh" → Run workflow, with an optional comma-separated
  category list. Same from a shell: `gh api -X POST repos/TreyLamb/astral-project/actions/workflows/eft-data.yml/dispatches
  -f ref=main -f 'inputs[only]=items'`. This commits to main under the same test-and-build rule.
- A cloud agent session may not be able to reach json.tarkov.dev, the wiki or publicfleaapi (its network settings
  block them). Use the workflow then; do not hand-edit a snapshot.

## What stays manual

- **Map markers and locks.** mapgenie answers scripts with a bot check, and Trey reviews marker changes before they
  replace a map (`map/CLAUDE.md`): `npm run eft:markers` writes to a holding folder and prints the diff, `--apply`
  takes a map. Then `npm run eft:locks` and `eft:markerquests`.
- **Recipe errata.** `KNOWN_CRAFT_ERRATA` in `eftTarkovDevJson.js`. Both current entries (Zarya, Surv12) were already
  right in tarkov.dev on 2026-12-22; they stay as guards. Add one only after checking the item's own wiki page.
- **In-app price refresh.** The Flea page can pull live prices into the browser; the committed snapshot is refreshed
  daily by the workflow.

## Known gaps (2026-12-23)

- **Recipe flags.** `continuous`, `locked` and the per-run limit come from the frozen SPT table by recipe id; a recipe
  added after August 2026 gets false/0.
- **Trader gates.** Only 5 station levels need trader loyalty in tarkov.dev's data (28 in the old SPT copy). A second
  tracker agrees; not checked in game.
- **One hideout economy.** Hideout and crafts are built from `regular`; PVE is assumed to match.
- **Quests.** 26 tarkov.dev PVE-zone quests have no page in the wiki snapshot, and about 7 comparable hand-ins differ
  between tarkov.dev and the wiki (mostly cash hand-ins). The wiki is still the source of quest text.
- **Barters.** About 36 of 888 are not in the trader scan (quest-locked offers the scanner does not see, or changes).
- **Item sizes** come from SP-Tushonka, which may lag a patch.
- **Map data** from tarkov.dev has known errors upstream (the-hideout/tarkov-dev #1276, #1277).
- **tarkov.dev's JSON shape** was read through page fetches, not a published schema. The mapper is tested on fixtures
  and on the real run of 2026-12-22; a shape change shows up as a `mustHave` failure and a kept file.
