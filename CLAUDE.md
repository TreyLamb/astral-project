# CLAUDE.md — Astral Project

This file is for Claude. Read it before touching anything.

## 🔴 Read `PREFERENCES.md` (repo root) first, every session. And WRITE to it.
It is the list of how Trey wants things done: label wording, colours, what goes in which list, how to work with him.
Trey, 2026-11-03: *"you just do what i say and you don't learn HOW i want things done for the future. i hate having to
repeat myself."* **When he corrects you or states a preference, fix it AND add the general rule to `PREFERENCES.md` in the
same turn** (and enforce it in code/tests where you can). Do not wait to be asked.

---

## 🗂️ This repo is the WEBSITE, not a database (Trey, 2026-11-18)
*"We've started using astral project as a database and it's not for that."* Website code and the data a page renders
live here. Documents go to Google Drive. **Everything else (capture/automation tools, form fillers, personal data,
one-off ops scripts) goes to the private ops repo `TreyLamb/trey-ops`** (`C:\Projects\trey-ops`); its README
has the layout and the list of scripts still to move out of here. A new script that does not ship with the site starts
there.

---

## 🔴🔴 REUSE BEFORE BUILD: follow the architecture that already exists. Read this before writing any feature.

Trey, 2026-11-02, after the CHEM practice test turned out to be a from-scratch runner with no Back/Next, no hints and A-D
answer hotkeys he had already asked to be removed: *"IT SHOULDN'T BE SAID THAT AGENTS SHOULD BE FOLLOWING THE SAME
ARCHITECTURE OF THE WHOLE REST OF THE PROJECT ... IT'S COMMON SENSE ... WE SHOULDN'T EVEN HAVE TO HAVE RULES FOR THIS."*
He is right. These rules exist because it happened anyway; treat every one as binding.

**Before you build**
1. **Find the existing version first.** Before writing any component, page, runner, deck, store or script, search the repo
   for something that already does it (Grep the concept, not just one file name: "quiz", "drill", "runner", "deck", "hint",
   "next"). Then search his Drive (`G:\My Drive\SupplementalCourseDocs\`) for anything a previous session built there.
2. **Extend or reuse it. Never fork a second version.** If the existing one is close but not right, generalise it (props,
   config) and use it in both places. A from-scratch copy drifts, and every fix then has to be made twice.
3. **If you truly must build new, copy the established pattern feature for feature** and list in your report which existing
   file you modelled it on.
4. **Never claim a feature "doesn't exist" or "never existed" from one search.** Check the whole repo, git history and his
   Drive. If a sibling surface has it and this one doesn't, this one is the bug, not the baseline.
5. **Parity is the default.** Something that works one way in one sub-app works the same way in every sibling: same keys,
   same buttons, same layout, same storage behaviour. A difference needs a stated reason.

**Shared pieces that already exist (use them)**
| Need | Use |
|---|---|
| A quiz, drill or test | AFOQT `src/pages/theknowledgebase/afoqt/views/DrillRunner.jsx` / `ExamRunner.jsx` pattern (see the TKB CLAUDE.md rule for what every runner must have) |
| A flashcard deck | `src/pages/shared/FlipDeck.jsx` |
| Text to speech | `src/pages/shared/ttsEngine.js` + `ttsCache.js` |
| A battle screen (games) | `src/pages/shared/GameBattle.jsx` |
| Error handling for a risky panel | `src/components/errors/Boundary.jsx` |
| A tool's own top bar | `src/components/HubLink.jsx` + `OWN_TOPBAR_ROUTES` in `Navbar.jsx` |
| A nav entry / Home card | one entry in `src/siteLinks.js` |
| Random numbers, shuffles, spaced queues | `src/pages/theknowledgebase/engine/` (`rng.js`, `queue.js`, `selection.js`, `cycle.js`) |
| localStorage + Firestore sync | the per-sub-app storage module pattern (`mymdbStorage.js`, `rotcStore.jsx`) |

**Every quiz / test / drill, without being asked**
6. Back / Next between questions (buttons and arrow keys), and answers can be changed until it is finished.
7. A hint ladder per question (5-7 steps). The first hints name what you need to know (constants, equations) WITHOUT values;
   no hint ever states the answer.
8. **No letter hotkeys for answering.** Tap or click only. No hotkey ever fires on a Ctrl/Cmd/Alt chord (Ctrl+C was answering
   questions).
9. Hotkeys are ignored while typing in an input or the Notes panel.
10. A results screen that shows every question, his answer, the right answer and the explanation.
11. The course reference sheet opens mid-run where the course has one.
12. A direct, obvious way to START a test from the place he will look for it. A study page that lists templates with no start
   button is a dead end.
13. Works on his iPhone in Safari at phone width: tap targets, no hover-only controls.

**Working with him**
14. **Batch the fixes and push ONCE.** No series of small pushes (Trey, 2026-11-02: "DO NOT DO MULTIPLE PUSHES. FIX IT ALL AND
   DO ONE PUSH").
15. Verify on the live site before telling him something works, and say what you checked.
16. When he is about to use something under time pressure (an exam today), check it the way he will use it, end to end, before
   handing it over.
17. When he says something used to exist, believe it enough to search properly before answering. Lead with what you found.

---

## ℹ️ Deferred env vars (Google Photos / App Check) — flag to check later, do NOT proactively raise
As of 2026-07-24, Trey has **shelved the Google Photos project (uninterested for now)** and is deferring these two local env vars indefinitely. Both degrade gracefully (nothing crashes):
- `VITE_PHOTOS_API_HOST` — used in `src/pages/GooglePhotos.jsx`; without it, API calls fall back to relative paths. **It worked last time Trey tried it (weeks ago).** When he **next works on Google Photos**, check whether this needs setting — until then it's not a priority and is NOT to be flagged as broken.
- `VITE_FIREBASE_APPCHECK_SITE_KEY` — used in `src/firebase.js`; without it, Firebase App Check just doesn't initialize (optional hardening).

**Only revisit when Trey next touches Google Photos, or if he reports it's actually broken.** Don't nag him. (He's also deferring the MyFitnessPal-import Vercel vars — `FIREBASE_SERVICE_ACCOUNT_KEY` / `MFP_IMPORT_SECRET` / `FITNESS_UID` — same rule.)

---

## 🏃 MFT training docs: act as a running coach, and NEVER hand-write paces

**Trigger: any work touching `src/pages/fitnesstracker/runningworkouts/**`, `training.md`,
`cycle.md`, the PFRA docs, or MFT's training/forecast features.**

Added 2026-08-18 after a real failure. Paces were prescribed from an Aug 1–2 time trial that was
2.5 weeks stale, run in 91°F at 4,575 ft, and whose "fresh 400m = 1:56" was actually run *after* a
1600m and an 800m the same session. Trey was prescribed 400s @ 2:00 and an easy run @ 11:00/mi;
he ran **1:43/1:47/1:49** and **10:23/mi**. Volume was ramped on a fixed ~8%-per-cycle formula.
His words: *"it's just assuming that i gain experience and then level up like a video game"* and
*"you don't know where i currently stand fitness-wise, but you also didn't even think to check."*

1. **Act as a coach/trainer/running professional, and do the research first.** Trey's standing
   instruction, verbatim: *"EVERY TIME i ask you to touch this document or related MFT documents
   i expect the agent handling it to act as a coach/trainer/running professional - and to do the
   research required to do-so before touching or making changes."*
2. **Trey is NOT a running expert and says so.** *"i'm relying on you knowing MORE than me! so if
   i say something you shouldn't blindly trust it in regard to how the running program is set."*
   Broad fitness experience, not running. Evaluate his programming claims as a coach would —
   agreeing because he said it is the exact failure mode he is warning about.
3. **Never hand-write a pace. Derive it.** The app already does this and none of it was wired up:
   `calc/goals.js` → `estimateRunBaseline(workouts)` (logged runs → VDOT) and `calc/vdot.js` →
   `trainingPaces(vdot)` (VDOT → Daniels E/M/T/I/R). Both tested. **Check his actual logged
   workouts before writing anything.**
4. **Every session states a purpose** and is either faster than the last comparable session or
   deliberately easier **with the reason named** (recovery / deload / niggle).
5. **Volume moves on ACWR** (`calc/load.js`, sweet spot 0.8–1.3), never on a fixed % per cycle.
6. Governing methodology is `guidelinesForecast.md` (*"the only manual input is ever a real
   result"*), bound to the running plan by `runningworkouts/methodology.md`.

**Known facts — do not ask him again:** Apple Watch → Apple Fitness is the data source. Event is
the **USAF PFRA**; targets 2-mile **13:56**, push-ups **56**, sit-ups **52**; male, 35–39. He owns
push-up/sit-up programming himself. Ankle history (no sustained hills before Phase 2) and a calf
issue flagged 2026-08-17.

---

## ℹ️ Tool output may be minimally filtered (AI Compression Assist)
If the `AiCompressionAssist/` PostToolUse hook is enabled in `.claude/settings.json`, the **tool output you read** (bash/command results) has been **minimally filtered** before it reached you — long redundant test `PASS` runs, npm/pip download bars, and repeated `node_modules`/cache path lines are collapsed into `… [N … collapsed] …` markers. App files, line numbers, and error/stack-trace lines are preserved. It is conservative and fail-open (only filters when there's clear noise), so this rarely matters — but if you're deep-diagnosing a bug and need the *exact* unedited output:

- Read `AiCompressionAssist/logs/history_1.md` first (most recent), then `history_2.md`, then `history_3.md` for older context. Only outputs that were actually filtered are logged; each entry has a stats line (raw vs cleaned size) so you can locate one by size.
- Files rotate FIFO at 600 lines each. `logs/` is git-ignored. This is a local, free, deterministic script — no model, nothing leaves the machine. It does **not** wire into the React site — see `AiCompressionAssist/README.md`.

**Do not read the whole `AiCompressionAssist/` folder during a full-repo scan/review.** It's a standalone dev tool, not app code — pulling its full source + logs into a general codebase review burns exactly the tokens this tool exists to save. Only open files inside it when the task is specifically about the compression tool itself (debugging it, extending its filters) or when deep-diagnosing a bug per the bullet above.

---

## ⚠️ Deferred: the EFT map's Vector basemap is broken — do NOT spend time on it
As of 2026-08-13, `/EFTsh/map` has two basemaps. **Tiles (mapgenie's own raster
pyramid) is correct and is the default.** The **Vector** option (tarkov.dev's open
SVG maps + the two-landmark calibration solver) renders badly and Trey has
explicitly deprioritised it: *"The vector maps are super messed up. put it on a
note to fix later. idc about it right now."*

Do not fix, tune, or refactor it unasked. The picker labels it as broken and the
map menu shows a warning when it's selected. Its only long-term value is Terminal
(which mapgenie lacks) and multi-floor maps. Revisit only when Trey asks.

---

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

- **Second confirmed SPT erratum, 2026-09-19**: Trey noticed the craft tree
  showing the Surv12 field surgical kit's Medstation-level-3 recipe consuming
  a Surv12 itself as an input. Checked live `production.json`
  (`5ede0053879619077751cff1`, still wrong upstream as of this date) against
  the item's own wiki "Crafting" section: two separate errors, not one — the
  real input is a **CMS surgical kit** x1 (5d02778e86f774203e7dedbe), not
  another Surv12, AND the splint is **Aluminum splint** x1
  (5af0454c86f7746bf20992e8), not "Immobilizing splint" x2
  (544fb3364bdc2d34748b456a) — a different item, not just a wrong count. Fixed
  in the same `KNOWN_ERRATA` array. ⚠️ **A recipe eating its own output is not
  automatically a bug** — scanning all of `production.json` for
  self-referencing recipes turned up two more (CALOK-B hemostatic applicator,
  Digital secure DSP radio transmitter) and both check out exactly against
  their own wiki pages: they're legitimate "recharge a used copy into a fresh
  one" mechanics, real in-game. Don't "fix" those.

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

---

## 🔑 EFT key locations: mapgenie already had them — do NOT transcribe a community map image

Added 2026-09-13. Trey asked for the PhotonReady-style "where do I USE this key" overlay
(the annotated Reserve screenshot the community passes around) and, separately, whether
those images could be found for the other maps. **Neither was needed.** mapgenie's own
`locked_door` category is one marker per lock on every map, with the key named in its
description, and `npm run eft:markers` already commits it. Measured that day: **258 locked
doors across 12 maps**, and on Reserve the data is a **strict superset of the screenshot** —
every key on it plus `RB-MP11`, `RB-PKPM`, `RB-PKPTS` and `RB-RLSA`. Trey had already
suspected this ("this map i'm using may be out of date.. i think there's 1 or 2 keys that
are not on here"); it was four, and the answer refreshes with the markers every wipe
instead of going stale in a PNG.

- **`eftLocks.js` is the parser** (pure, tested) and `npm run eft:locks` builds
  `data/lockIndex.json` from the markers + `itemNames.json`. `--audit` prints every lock
  and its match; `--misses` prints only the unresolved ones. Re-run it after
  `eft:markers` or `eft:items`, i.e. once a wipe.
- **The descriptions are wiki markdown, not a schema.** Every lock keeps its `raw`
  description, so a parse miss degrades to "shown verbatim", never to "silently gone" —
  the same contract `fetchEftQuests.mjs` has.
- **The key→item join is fuzzy because mapgenie's wording is not the game's**
  ("Rogue USEC barracks key" vs "barrack", "RB-VO Key" vs "RB-VO marked key", "Key to
  Utility Room of OLI Outlet" vs "OLI outlet utility room key"). 188 of 201 named keys
  join. Three guards, each added after a real wrong pairing:
  - 🔴 **A WRONG key is worse than no key.** A match must beat its runner-up by a margin
    *below* score 0.75 (above it, the Health Resort's thirty sibling room keys tie
    legitimately and the margin rule was eating real matches).
  - 🔴 **Coverage ≥ 0.75 of the query's own words.** The margin cannot catch the case
    where the right item is *absent from the pool*, because then a sibling wins
    uncontested: **"Old House Toilet Key" took "Old house room key"** at 0.67 with nothing
    to beat. An unexplained word in the query ("toilet") is the tell.
  - **`(off)`-prefixed rows are excluded outright** — SPT keeps removed content in the
    locale and `(off)Black Keycard` beat the real Labs keycard on a plain name match.
- ⚠️ **13 named keys are real in-game but absent from `itemNames.json`**, so they show
  mapgenie's name with no item id and no price: Icebreaker's Compartment C-1/C-3 and
  Boreas engine room keycards, five Labyrinth keys, Knossos LLC facility, Cardinal
  apartment, Reshala's bunkhouse, RB-PKPTS, Old house toilet. **All were confirmed to
  exist on the wiki, and SPT's LIVE locale was fetched to check** (2026-09-13, 28,659
  entries) — it has none of them. This is the documented SPT-lags-new-content pattern, not
  a parse bug and not something `npm run eft:items` fixes. Don't "fix" it by loosening the
  matcher.
- **A callout label must identify its own door.** The game's short name for "Old house room
  key" is *Depot*, and Woods drew two callouts both reading DEPOT. `dedupeCodes()` rewrites
  a colliding code to the room — but only when the KEYS differ, because several doors
  sharing one key (the Labs keycards, Streets' three Iron Gates) is the true answer.

### The drawing: a key in clear space with a leader, not a pin on the door

Trey: *"it would make sense to have an icon of the key and a narrow arrow pointing to the
map location rather than a floating icon over the location."* mapgenie ships these as a
`#453A49` padlock pin whose tip is the door — near-black on brown terrain, with the art
covering the room you are trying to identify.

- `calloutStyle()` in `eftMapLabels.js` is the override, and `drawsPin()` excludes locked
  doors exactly the way it excludes BTR stops. Matched on the category **icon**
  (`locked_door`), never its id.
- Drawn by `SpriteMarkerLayer`: a target ring on the door, a hairline leader (dark casing
  under a bright line so it survives both pale concrete and treeline), and a bordered box
  with a key glyph plus the code. Brass `#ffc046` for a door with a key; cool grey
  `#9fb3c8` with a padlock glyph for a keypad / breachable / unknown door, so it never
  looks like a key you should be carrying.
- 🔴 **The key glyph is drawn on a diagonal on purpose.** Horizontal at ~12px, a ring plus
  a shaft is exactly a lowercase "o" followed by a dash — the first build read as the word
  **"On"** in front of every code on the map. Tilting it off the text baseline stops it
  parsing as a letter.
- **Its bow is a thick-stroked ring, NOT a fill with the middle punched out.**
  `destination-out` cuts through the callout's own background and shows the basemap
  through the hole — it is all one shared canvas.
- **Callouts are settled LAST**, against the finished label picture, then fan out through
  eight directions at four distances. A door is never dropped on collision; if nothing is
  clear it draws anyway.
- **`Locked Door` is NOT auto-on** (reversed 2026-10-13). Trey's rule: only categories inside a
  preset flagged ★ default auto-select on load. It is 5 callouts on Woods and 55 on Streets.

### 🔴 Marker tooltips are FORMATTED now — never inject `marker.desc` raw again

The tooltip was `<strong>title</strong><span>${marker.desc}</span>`, and the description is
wiki markdown, so a locked door read as one unbroken run of `**Key Required:**
[RB-ORB1 Key](https://mapgenie.io/tarkov/maps/reserve?locationIds=66967) (+ Jackets/Scavs)`
— asterisks, brackets and the whole URL. Trey, 2026-09-13: *"The formatting is terrible for
a tooltip like this. it's all jumbled. no formatting tbh. NO reason to link the mapgenie
links... They all need cleaned up so humans can actually read them."*

`map/eftMarkerTip.js` is the fix and it is **not a locked-door fix**: mapgenie uses one
`**Label:**` convention across every category (Location, Quest, Quest Giver, Requirements,
Possible Spawns, Note, Leads To — 435 of 1,540 descriptions on Streets alone), so parsing
it once reformats every tooltip on every map.

- **No URL ever reaches a tooltip.** The link TEXT is kept, the target dropped — they are
  deep links to a page the user is not on. Bare URLs are stripped too.
- **Everything is escaped.** This is third-party text going into `innerHTML`; it was not
  escaped before.
- **A repeated spawn list folds to a count.** "Spawn #1, Spawn #2, …" only differed by
  their links, and the links are gone.
- On a lock the key is promoted to its own row showing the **game's** name for it, so the
  tooltip answers "what am I looking for in my stash".

### 🔎 Map search reaches every marker, and knows renamed quests (2026-11-27)

Search used to be one more filter over what the category ticks already showed, so a Quest Item marker in a
switched-off category could never be found, and Trey concluded Corporate Perks and Urban Medicine had no marker.
Both were in the data. Now (`map/eftMapSearch.js`, tested): a search shows every match on the map whatever is
ticked, matches glow cyan at normal size, and a long word may be off by a letter or two (mapgenie spells it
"Chemical Labotary"). **mapgenie names quest markers by the quest's OLD name** ("Developer's Secrets - Part 1" is
Corporate Perks; "Ambulances Again" is Paramedic). The wiki keeps no redirects for these, so
`npm run eft:markerquests` (`eftMarkerQuests.js`) joins them to `questIndex.json` and writes
`data/markerQuests.json`; the tooltip shows the current name. A join is accepted only when exactly one quest on
that map fits. The strongest evidence is the current quest's wiki IMAGE file names, which keep the old name;
guide prose that merely mentions another quest is not evidence. A "Part 2" is never guessed. `--audit` prints
every join and the ~64 old names left unmatched (still searchable as written). Re-run after `eft:markers` or
`eft:quests`.

### 🗺️ Ground Zero's basemap is PINNED to default-v1, and the fetch script keeps it (2026-11-29)

mapgenie's Ground Zero default-v2 answers 200 for every tile and is four broken fragments. It was pinned to v1 on
09-11, but only inside `ground-zero.json`, so the 10-19 `eft:markers` re-run wrote v2 straight back and Trey found the
map broken again. `fetchEftMapMarkers.mjs` now carries any `tiles.pinnedVersion` from the committed file into the new
one, and `eftMapSource.test.js` fails if Ground Zero leaves v1.

🔴 **A refresh never overwrites a committed map (Trey, 2026-11-29: "we should be referencing their changes first and
if its worth REPLACING the map completely then yes do it, but not blindly replacing").** `npm run eft:markers` now
writes to `.cache/eft-map-incoming/` (gitignored) and prints, per map, what would change (`map/eftMarkerDiff.js`,
tested): basemap version, markers added / removed / moved / renamed, categories, and a loud line when a map would be
emptied. Read it, open the map if the basemap changed, then `npm run eft:markers -- --apply <map>... [assets]`.
⚠️ **Open: the basemap images themselves are still hot-linked from mapgenie's CDN.** If they block, delete or change
them, our maps go blank. A full copy is ~70-220 MB per map (~1.5-2 GB for all 13, measured 2026-11-29 at z12 and
extrapolated); where to keep it is Trey's decision (asked 2026-11-29).

### 🧭 Quests on more than one map (2026-11-29)

`questIndex.json` has one map per quest (the wiki infobox's). `npm run eft:questmaps` reads every quest's objectives
(`map/eftQuestMaps.js`, tested) into `data/questMaps.json`: 456 quests name a map, 120 of them one the index does not
(The Tarkov Butcher: Ground Zero, then the stash on Streets). The My quests list uses it to name every map and, where
the current map has no marker, show the objective for this map.
🔴 **A quest row accounts for EVERY spot of the quest, on every map** (Trey, 2026-11-29: *"needle in a haystack is like 6-7
locations and the script only put ONE waypoint down ... This is similar to the 'part' fail. this is bad"*). It has 6 spots
on 4 maps and the row showed the 1 on screen and nothing else. `questMaps.json` now also carries `spots: { [map key]: n }`,
built by joining every committed map exactly as the layer does, and each row lists the other maps as buttons that switch
to them. A mapgenie spot on a map the quest's current objectives never name is shown as "not in current objectives"
(The Tarkov Butcher still has mapgenie's old Shoreline stash). `eftQuestMaps.test.js` checks every multi-map quest
from every one of its maps. Re-run `eft:questmaps` after `eft:quests`, `eft:markers`, `eft:markerquests` or
`eft:gamespots`.

### 📍 Your own markers = waypoints with a category (2026-11-29)

Trey wanted to add icons mapgenie lacks and keep them permanently. `map/eftMyMarkers.js` (tested) turns every
waypoint that has a `catId` into an ordinary marker of that category (`mine: true`), merged into `data` in
`MapView` on top of `baseData` (mapgenie + game data). It draws with the category's icon, obeys that filter tick,
routes, zones and search, and syncs through the existing `users/{uid}/eft_waypoints` collection. A waypoint
with no category stays a plain always-on pin. Entry points: the waypoint form, "+ Add my own X" on a Filters
row's right-click menu and on any marker's right-click menu; a marker that is his has Move/Delete there.
Do not build a second user-marker store; extend this one.

### 🗺️ "My quests" layer: paste a quest-list screenshot, flip the map to just those spots (2026-11-27)

Ctrl+V (or drop, or Choose image on a phone) on `/EFTsh/map` reads a screenshot of the in-game quest list in
the browser with **Tesseract.js** (free; no key, which Trey cannot use; library and model load on first use).
Each paste ADDS to the list (his list spans two screenshots); `Clear list` restarts it. The **My quests** button
in the top bar flips between the normal map and a layer showing only those quests' spots, numbered in list
order with cyan badges; filters, zones, routes and pins are untouched. Stored in localStorage and
`users/{uid}/prefs/eftQuestLayer` (newest `at` wins).
- **Reading is closed-set** (`map/eftQuestLayer.js`, tested on the exact text read from his two real
  screenshots): each OCR line is matched word by word against `questIndex.json`, never as a whole line, because
  trader portraits read as junk letters around the name and the in-game search highlight garbles one word
  ("Revision - SHflBBHE of Tarkov"). One-word names must match exactly: fuzzily, the column header "Trader"
  became the quest "Tracker".
- **Spots come only from the map data**: a marker's `**Quest:**` name, or its `markerQuests.json` rename join.
  Trey said he does not want hand-placed extras. A quest with none says "no spot on this map" or "on Customs".
  Glory to CPSU has no mapgenie spot on Streets (mapgenie only has "Part 2", and the join refuses to guess), but
  since 2026-11-29 the game's own quest zones place it: three journal spawns 2-6 m from mapgenie's "Museum" label.

---

## ℹ️ EFT maps: 12 of 13 are wired; 5 of those are rebuilt, not scraped
As of 2026-08-16 every mapgenie map is committed under
`src/pages/eftShopping/map/data/markers/`. `npm run eft:markers` takes two
different paths and the difference matters:

- **Free maps** (Customs, Factory, Interchange, Shoreline, The Lab, The
  Labyrinth, Woods) read everything off `/tarkov/maps/<slug>`.
- **Pro maps** (Ground Zero, Icebreaker, Lighthouse, Reserve, Streets) 302 that
  page to `/tarkov/upgrade`. Their record is reassembled from the endpoints
  mapgenie serves openly to an anonymous client — `/api/v1/maps/{id}/data` for
  locations, `/api/v1/maps/{id}` for the initial view, and the tile CDN. **No
  session or cookie is forged; nothing logs in.** Each file records which path
  produced it as `taxonomySource: 'page' | 'derived'`.

Consequences worth knowing before touching this:
- **Category ids are game-wide**, which is the only reason the Pro path works —
  the names come from the free maps' taxonomies. `main()` seeds that table from
  the already-committed files and fetches free maps first. Two categories
  (`4736` Rogue, `4738` Lightkeeper) appear on Pro maps *only* and are the one
  hand-written thing in the script.
- **The tile version suffix is per map and unguessable** (`default-v1` …
  `default-v7`, `.jpg` or `.png`), so it is probed against the CDN. A missing
  tile answers **403, not 404**.
- **A throttled mapgenie answers 200 with the generic landing page**, not 429.
  Treating that as "this map has no data" is what made the first run look like
  five maps were broken.
- **The tile version counts DOWN, not up.** mapgenie redraws a map most wipes
  and bumps `default-vN`, but every superseded pyramid stays on the CDN — Woods
  is on v11 and v5 still answers 200. The first probe walked upward and took the
  first hit, so it found the *oldest* surviving basemap on every map: Streets
  shipped on v1 when v10 was current. Measured against the free maps, where
  mapgenie publishes the right answer: **ascending 4/7 patterns correct,
  descending 7/7.** Also probe every zoom level rather than stopping at the first
  miss — the pyramid is not a square and Lighthouse has a hole at z10 in its
  centre column. Note the probe finds what the CDN *serves*, which is sometimes
  wider than what mapgenie *declares*: Factory declares z9-14 but serves real
  256x256 tiles at z8 and z15. Wider, not wrong — a Pro map just gets one more
  zoom step in each direction than mapgenie's own site allows.
- **Terminal ships as a basemap-only record** (`basemapOnlyRecord()`, `tiles:
  null`, zero markers) so the map opens and takes zones and routes instead of
  showing a scaffold notice. The picker flags it "no pins". It draws on the
  tarkov.dev SVG — the deferred Vector path above — so a rough render there is
  the known issue, not a new bug. ✂️ No marker source exists: mapgenie's entry
  (id 73) is `enabled: false` with zero locations and no tiles at any zoom, and
  tarkov.dev is down (`422 GraphQL server unavailable`; `status.tarkov.dev`
  523s). Per Trey, that is fine — if none of the sources have it, the player
  base doesn't either. Build with what's there.

- 🔴 **2026-11-23: the Pro-map path is shut, and Lighthouse is pre-rework.** `/api/v1/maps/{id}/data` now
  answers 200 with `locations: []` for all five Pro maps (Woods, a free map, still returns its 809). The
  committed Pro snapshots are the last good copies; `fetchEftMapMarkers.mjs` now refuses to overwrite a map
  with zero markers. Separately, **mapgenie never updated Lighthouse for patch 1.1.5's rework** (its
  `locations_count` is still 1,209, the same as our 10-19 snapshot): it still shows Rogues and machine guns at
  the water treatment plant, which 1.1.5 removed, and it has **no BTR Stop category on Lighthouse at all**,
  though the BTR runs there since 1.1.5 (wiki: BTR Driver page lists Lighthouse, Streets, Woods). Eight
  stop NAMES are known (allthings.how, north to south: WTP Building 2 Parking, Northern Checkpoint, WTP
  Building 1 Parking, Construction Site, UN Checkpoint, Road to Lighthouse, Southern Road, Village Crossroads)
  🔴 **This note used to end "no source checked had coordinates", and that was a failure, not a fact.**
  2026-11-29, Trey: *"IT 10000% HAS BTR locations ... just because it's not on the 2 sources that you check
  every time doesn't mean it doesn't exist."* One extended web search for "Lighthouse BTR stops interactive map"
  turned up five trackers; **tarkovquestie.com/tarkov-tools/btr-tracker/lighthouse embeds all eight stops in
  GAME coordinates** in its Next.js page data (verified against the game files on Woods/Streets, same to 2 m).
  `npm run eft:gamespots` (`scripts/buildEftGameSpots.mjs`, `map/eftGameSpots.js`) converts them onto
  mapgenie's basemap (fit from locked doors: 1 m median on Lighthouse) and merges them at load, together with
  tarkov.dev's quest zones (from `json.tarkov.dev/regular/*`, which stays up while the API is down). 🔴 **CORRECTED 2026-11-29: the art was never the problem, the locked doors were.** This used to say Customs,
  Reserve and Streets could not be placed because "mapgenie's art is not to scale". Fitted on extracts, transits and
  BTR stops (joined by name) instead of locked doors, Streets is 4 m, Customs 8 m, Reserve 5 m, Ground Zero 4 m. The
  build fits both anchor sets per map and keeps the better (`fit.source` in gameSpots.json). Still unplaced:
  Shoreline (24 m), Factory, Interchange and The Lab (indoor / multi-floor; 169-500 m), Labyrinth and Icebreaker (no
  shared anchors). Trey, same day: *"our map is similar to their map 99% of the time"*; he was right.
  A quest zone that is an area draws its own outline (`ring`), e.g. The Tarkov Butcher's 70 m stash in front of the
  MVD Academy.
  **Loot containers too (2026-11-29).** Trey was standing by two PC blocks in Lighthouse WTP Building 1 that the
  map did not show: mapgenie's Lighthouse predates the 1.1.5 rework. `json.tarkov.dev/regular/maps` lists every
  static loot container (type id + game x/y/z; names from SPT's locale), so `eft:gamespots` now also adds each
  container with no mapgenie marker of the same kind within max(8 m, 2x fit error), into the mapgenie category
  with the same ICON (`CONTAINER_ICON` in `eftGameSpots.js`). Stacked drawers within 1.5 m become one marker
  ("Drawer x4"); drawers get their own off-by-default "Drawer (game data)" category. Lighthouse gained 158,
  Woods 105, Labs 181. mapgenie markers the game has no container for are left alone (not proof it is gone).
  ⚠️ Also: the SP-Tushonka mirror's default branch is now **`4.1x-dev`**; `main` 404s every path.

### Map reference sites (Trey's, 2026-08-16 — also in `EftShoppingPlan.md`)
Use these in order when mapgenie doesn't have something. **mapgenie treats
public information as Pro; that does not make it secret** — but the gate is
server-side and a crawler UA does not move it (Googlebot, Googlebot-Smartphone,
Bingbot and an empty UA all 302 to `/tarkov/upgrade`; bare `curl` gets 403).
Don't re-test that.

| Site | Good for | Not good for |
|---|---|---|
| `mapgenie.io/tarkov/maps` | Everything currently used: tiles, markers, taxonomy, sprites | The 5 Pro pages |
| `escapefromtarkov.fandom.com/wiki/Map_of_Tarkov` | Confirming the map roster (13 incl. Terminal), features, mine/sniper zones | Coordinates — it is prose and an imagemap |
| `tarkov-market.com/maps/<slug>` | All 12 mapgenie maps incl. every Pro one; live (redeployed daily) | Terminal (500). Markers are community "packs" in its own image pixel space, not lat/lng — a cross-check, not a drop-in |

---

## ℹ️ `/TT` transcript data — the source file is NOT JSON, and UVU's scale isn't standard
As of 2026-08-16 the GPA what-if tool at `/TT` is built. Four things about the
data will bite anyone who assumes the obvious:

- **`src/pages/TranscriptTool/Transcript.json` is raw registrar text**, despite
  the extension. Vite parses `.json` at import, so `import x from
  './Transcript.json'` **fails the build**. It is the source of record —
  never rename, reformat, or hand-edit courses into it. `npm run tt:parse`
  reads it and emits the real `transcript.data.json` that the page imports.
- **Rows collide in the source.** Where a row ends in an R (repeat) flag, the
  next course's subject code is fused to it with no separator — one line in the
  2012 FALL block holds *three* courses (`…0.00 EMICR 2065 …0.00 EPES 1097 …`).
  `parseTranscript.js` therefore scans by regex offset, not by line. Splitting
  on `\n` silently loses courses and still prints a plausible GPA. There is a
  regression test for each fused line. Related trap: matching the flag with
  `\s*` lets a flagless row swallow the first letter of the next line's subject
  (`…11.10\nEXSC 4550` → flag `E` + subject `XSC`), so it uses `[ \t]*`.
- **UVU's plus/minus steps are ±0.4/0.7, not ±0.3/0.7**, and it **truncates**
  the displayed GPA rather than rounding (2012 SPRING is 50.80/13 = 3.9077 and
  prints 3.90). Both are needed to reproduce the printed 3.05. The "standard"
  US scale is available as a toggle but is not the default — defaulting to it
  would show a GPA that disagrees with the transcript.
- **An `R` column value of `E` removes an attempt from the GPA entirely** — zero
  hours *and* zero points, not merely zero points. Ignoring the flags takes GPA
  hours from 171 to 189. `ZOOL 2320` appears three times.

The transcript prints its own per-term footers and grand total, so the parser is
validated against the registrar rather than against anyone's reading of the
file: `npm run tt:parse` exits non-zero if any of the 15 terms or the total
disagrees, and the same reconciliation runs in vitest.

---

## ℹ️ EFT map: BTR stops are drawn as NAMES, not pins — a deliberate override

Added 2026-09-11. mapgenie ships BTR stops as `displayType: 'marker'` with a dark purple pin
(#453A49) and no label, which on Woods and Streets means six to eight identical anonymous
teardrops — you can see that a taxi stops somewhere and not which stop it is, which is the
only thing you need from them. Trey: *"the BTR STOPS icon text is super messed up. fix it and
just name the stops the names - instead of an icon make the icons be replaced with bold red
text - so it stands out from all the other text."*

Everything else on these maps still follows the source's own display type. This is the one
place we override it, so **do not "fix" it back** to match mapgenie.

- **Matched on the category's ICON (`btr_stop`), not its id.** 4743 happens to be the id on
  both maps that have them today, but ids are mapgenie's and have been reshuffled before.
- `drawsPin(category)` is the override point, kept separate from `hasPin(displayType)` —
  that one answers "what does the source say", which is still a real question and is tested
  as such. Red is `#ff2d3a` and nothing else on these maps uses it.
- 🔴 **`persist: true` means the label holds full size at EVERY zoom**, bypassing the
  shrink-then-drop ramp in `textSizeForZoom`. That ramp exists because a place name written
  across a building is in the way once you are close — but a BTR label has no pin behind it,
  so shrinking it shrinks the marker and dropping it deletes the stop from the map at exactly
  the zoom you went looking for its door.
- **Labels that persist also dodge.** The first version collided with the white place names
  underneath ("BTR SAW~ILL Lumber", "BTR U~EC CHE~KPOINT") — which is the same complaint in a
  new colour. `SpriteMarkerLayer._draw` now measures every ordinary label first, then settles
  the persisting ones against that finished picture, nudging vertically. A BTR label is never
  dropped on collision, only moved; if every candidate collides it draws anyway, on top.
- **A route or zone never hides BTR stops** (2026-11-29): like extracts and mines, `isBtrCategory()` puts them in
  `mapOnlyCategories`, so only the BTR Stop filter tick decides.
- **`BTR Stop` is NOT auto-on** (reversed 2026-10-13, same rule as Locked Door above). The
  09-22 preset migration had copied it into his stored "Default view" preset; migration v2 in
  `MapView.jsx` strips it, and nothing is ever folded into an existing preset again.

---

## 🔴 `_leaflet_pos` on the EFT map: `map._loaded` is NOT a sufficient guard

This exact TypeError — `Cannot read properties of undefined (reading '_leaflet_pos')` — has now
been chased **twice**, and the first fix was documented as sufficient when it covered only half
the problem. A Leaflet map has THREE lifecycle states and two of them are unsafe to project
through (`containerPointToLatLng`, `latLngToContainerPoint`, `panTo`, `getCenter`, `getBounds`):

| state | `_loaded` | `_mapPane` | safe? |
|---|---|---|---|
| constructed, before the first `setView()` | `false` | exists | **no** |
| ready | `true` | positioned | yes |
| **after `map.remove()`** | **`true`** | **deleted** | **no — and `_loaded` lies** |

Read `leaflet-src.js`'s `remove()`: it ends with `delete this._mapPane` and **never touches
`this._loaded`**. `_getMapPanePos()` is `getPosition(this._mapPane)`, which is
`el._leaflet_pos`. So a torn-down map passes an `if (map._loaded)` check and throws anyway.

- **2026-08-19** was the first state. `mapRef` is assigned the instant `L.map()` returns, but
  the pane has no position until `setView()`, and `useMapDrawing`'s `mergeTolerance` projects
  on every render while the async marker chunk is still loading. `_loaded` was added and fixes
  that window. Local-only testing never hit it — the chunk resolves off disk before the map is
  even built; it needs a real network to open.
- **2026-09-11** was the third state, reported from production by Trey: *"I get this randomly
  on eftsh/map and then when i refresh it all just works normal."* `MapCanvas` is keyed
  `` `${mapKey}-${base}` ``, so **switching maps remounts it** and its cleanup calls
  `map.remove()`. But the instance had been handed to `MapView` through `onReady`, and nothing
  ever invalidated *that* ref — so between the old cleanup and the new mount's effect, MapView
  held a dead map that still reported `_loaded === true`. Reproduced in Playwright: the error
  boundary fires within **four map switches** before the fix and survives **39** after it.

The fix is two parts, and the first is the real one:
1. **`MapCanvas` calls `onReady?.(null)` in its cleanup.** A component that hands an object out
   must hand out its death too — otherwise every consumer is holding a corpse.
2. **`map/mapSafety.js`** — `isLiveMap(map)` checks `_loaded` AND `_mapPane`; `withMap(map, fn)`
   for the one-liners. Use these, never a bare `map?.` or `map._loaded`, at any call site that
   reaches into Leaflet. `mapSafety.test.js` asserts each of the three states by name, including
   that a removed map still reports `_loaded === true` — if that assertion ever flips, the crash
   is back.

**Both crashes were caught by the route boundary and neither blanked the site**, which is the
error-boundary work below doing its job — but a map that dies on a map switch is still broken.

---

## 🛡️ Error boundaries — every page has one, don't remove them
Added 2026-08-20 after the **second** outage in three days where one broken
component blanked the whole site (`/EFTsh/map` `_leaflet_pos` on 08-17,
`/TT` `band2 is not a function` on 08-20). React unmounts the **entire tree**
when anything throws during render — `#root` empties and you see `index.css`'s
body gradient with nothing on it. That is the "blank blue page".

Everything lives in `src/components/errors/`. Three layers, all the same class
component with different props:

| Layer | Where | Catches |
|---|---|---|
| `RootBoundary` | `main.jsx`, **outside** `<Router>` | a crash in Router / AuthProvider / Firebase init |
| `RouteBoundary` | `App.jsx`, around `<Routes>` | any page or sub-app; keeps the Navbar alive |
| `<Boundary>` | opt-in, per panel | one widget, so the page survives |

- **`<Boundary title="…">` is the one you'll use.** Wrap a panel that does
  something risky (a map, a canvas, a big table, anything parsing a file). It
  renders an inline strip instead of the panel. Currently on `MapView`,
  `CourseTable` and `<Navbar />` — everything else is covered by the route layer.
- **Boundaries do NOT catch** event handlers, `setTimeout`, or promise
  rejections — React isn't on the stack for those. `errorNotifier.js` covers
  them with `window.onerror` / `unhandledrejection`.
- **`errorNotifier.js` is deliberately not React** and must stay that way: it
  reports crashes *after React is gone*, so it is plain DOM with inline styles,
  no imports that could themselves be broken, installed before React renders.
  A React toast cannot report that React died.
- **The banner** (bottom-right, persists until dismissed) has Open / Copy /
  Console. `window.astralErrorReport()` does the same from devtools.
  `localStorage.setItem('astral_error_alert','1')` upgrades crashes to a
  blocking `alert()`, capped at 3 per session.
- **A real pop-up window needs a click** — browsers block `window.open()`
  outside a user gesture. That's why the banner appears automatically and its
  Open button does the window. Not a limitation worth fighting.
- **`/crash-test` is dev-only** (`import.meta.env.DEV` in App.jsx) and throws
  five different ways so you can see which layer catches which.
- **`toolStorage.js` maps a route to its localStorage prefixes** for the
  fallback's reset button. It is a convenience — the "show all keys" path needs
  no registry. Adding a new tool there is optional; forgetting costs a shortcut,
  not a capability.
- **`__BUILD_ID__`** (git sha + time, from `vite.config.js`) is stamped into
  every report, so "works locally, broken live" is answerable in one glance.

**Tests:** `src/components/errors/*.test.jsx` are the repo's only rendering
tests. They opt into jsdom per file with `// @vitest-environment jsdom`; the
vitest default stays `node` so every other suite is unaffected. Use that same
docblock for any future component test.

---

## 📲 The web app manifest exists to keep the login — do NOT remove it

Added 2026-09-12 after Trey reported the site had stopped saving his login on mobile.

**Diagnosis, in order.** `getAuth()` in `src/firebase.js` uses the SDK default persistence chain
— `[indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence]` (verified in
the installed firebase 12.14.0, not from memory). Every one of those is **script-writable
storage**, and iOS Safari's ITP deletes all of it after **7 consecutive days without a
first-party visit**. Firebase keeps its refresh token there, so a week away = signed out. Nothing
in our code regressed; the last auth commit only added logging.

⚠️ **The `authDomain` theory was checked and RULED OUT — don't re-chase it.** `vercel.json`
reverse-proxies `/__/auth/*` to `astral-project-10a35.firebaseapp.com` so the sign-in handoff
stays same-origin, which only works if `VITE_FIREBASE_AUTH_DOMAIN` is the app's own domain. Those
vars live only in Vercel's dashboard and aren't readable from the repo — but the value is **baked
into the shipped bundle**, so `curl` the live site's `/assets/index-*.js` and grep it. It reads
`authDomain:"astral-project.vercel.app"`. Correct. That trick settles any build-time env question
in about a minute; use it instead of guessing or asking him to open the dashboard.

**The fix is `public/manifest.webmanifest` plus the `apple-*` meta tags in `index.html`.** A
home-screen web app is exempt from the 7-day sweep and gets its own storage partition. Deleting
the manifest, or dropping `apple-mobile-web-app-capable` (iOS reads the meta tags, **not** the
manifest, for standalone mode / label / icon), brings the weekly sign-out straight back.

- **Static files beat the SPA rewrite on Vercel** — the filesystem is checked before `rewrites`,
  so the `/(.*)  -> /index.html` catch-all does not swallow `/manifest.webmanifest` or
  `/icons/*`. Confirmed live (`/vite.svg` returns `image/svg+xml`, not the SPA HTML).
- **Status bar is `black`, not `black-translucent`** — translucent draws content up under the
  status bar and `body` already carries `padding-top: 80px` for the fixed navbar.
- ✂️ **Not done: the heavier, browser-independent fix.** Firebase Admin's `createSessionCookie()`
  / `verifySessionCookie()` with an `api/` endpoint would put the session in an **HttpOnly
  server-set cookie**, which ITP's 7-day cap does not touch — so it would survive in plain Safari
  with no install required. We already have `api/_lib/firebaseAdmin.js`. It was skipped because it
  rebuilds site-wide auth to solve a problem the manifest solves for free; revisit only if the
  installed-app route doesn't stick.
- **`probeAuthStorage()` in `AuthContext.jsx` decides this next time instead of inferring it.**
  It logs into the existing diagnostic trace that `WelcomeGate` already renders. `idb=absent
  localStorage=absent` means the storage was **wiped** (ITP; sign in again). `idb=present` means
  the token is still on disk and **our** load path failed to use it — e.g. the 6s hang fallback
  forcing signed-out — which is our bug and a refresh would likely fix it.

## 🎓 School ops — the agent OWNS chem quizzes, the coursework dashboard and calendar sync
Since 2026-10-06 (Trey: *"TAKE POINT 100% … build it and maintain it when i ask about it"*).
Live state, open asks and decisions: **`src/pages/theknowledgebase/courses/SCHOOL-OPS.md`** —
read it before answering anything about quizzes, homework, exams, due dates or calendars, and
answer status questions with its §0 protocol (live + links, next 7 days ranked, what's stale,
exact asks). Surfaces: `/TKB/courses/chem/quizzes`, `/TKB/courses/chem/exam`, `/MFT/school`,
MFT → Settings → Calendars (Google Calendar is the hub; iPhone syncs with Google natively).

**Planning, "what's due", "update me", ROTC duties, busy weeks → use the `chief-of-staff` skill**
(user-level: `C:\Users\Trey\.claude\skills\chief-of-staff\`, works in every repo). The live plan across ALL
courses + AFROTC is `G:\My Drive\SupplementalCourseDocs\_ChiefOfStaff\STATE.md` (Google Drive: cloud-backed,
readable on his phone); read it first and update it as facts arrive. A backup of the skill sits beside it. Added 2026-10-14 at Trey's
request: *"I don't have to walk you through what i want from you."*

🔒 **Scheduling rules, set 2026-10-25 — every agent that schedules for Trey follows these without being told** (full text: the skill's
"STANDING SCHEDULING PRINCIPLES" and the top of STATE.md): **FEASIBILITY FIRST and a REALISTIC day (Trey, 11-11: committed time incl. classes/ROTC/travel <= 11 h, 45-min meals, a break before every work block, 45+ min downtime, a conversation with numbers when a goal does not fit; enforced by studyPlan.test.js); stay AHEAD of deadlines — start each item when it unlocks, NEVER plan a late
submission** (Trey: *"to take care of assignments as SOON as they are available, not the day it closes or the day before … always on average AHEAD,
not floating barely above water"*); EASY MINIMUM + 2-3 EXTRAS at the end of every day (Trey, 11-10: the minimum must get done, the extras are for a locked-in day to get ahead; kind 'extra' in studyPlan.js, enforced by its test); ONE sitting per paper (Trey, 11-9: 'i always push them off and do them all at once anyways'): a single ~2-hour block to write it (skeleton/brief made by me ahead of time), then my final edit, then he submits; the old 3-day method is retired; one ESMG
discussion post/reply a day until the extra credit is earned; **MICR 2060 AIWPs submitted the DAY THEY OPEN** (agent drafts, Trey reviews + submits); ~5 focused hr/day default (push weeks only when he says); ~2 hr/week of MICR 2060
reading in its own blocks; name the course on every quiz; show the week as a calendar (`node scripts/planCalendar.mjs`, source
`src/pages/fitnesstracker/studyPlan.js`). **CHEM study is not the quizzes:** quizzes are benchmarks; his real exams are ~3x harder and AFOQT-paced (~2 min/question);
real study = the CURRENT chapter tuned to the national ACS exam. He views CHEM difficulty as three internal "bands" (1 = basics, 2 = professor quizzes, 3 = national exam);
**never show or discuss "bands" in his course UI** — just build and plan to it. Agents share no memory: if he states a standing preference, write it into
the skill + STATE.md + this file + the memory folder the same turn.
⏱️ **Time tracking (Trey, 2026-10-26): log how long each assignment REALLY takes** — `_ChiefOfStaff/time-log.csv` + `timelog.mjs` (`import-canvas`, `summary` → `TIME_AVERAGES.md`). When he says "start X"/"done X", stamp the clock and log net minutes, planned minutes, focus and reason; **if he gives no reason or the actual is outside 0.7x-1.4x of planned, get curious and ask one specific question.** Size future blocks from the MEDIANS, not guesses.
✍️ **Emails and messages Trey will send: write in HIS voice — use the `trey-voice` skill** (Trey, 2026-11-09: *"I want you to start getting better at writing in my voice ... improve every time we have a new chance"*). Knowledge lives on Drive in `_ChiefOfStaff/voice/` (VOICE.md, SAMPLES.md, REVISIONS.md); skill backup in `_ChiefOfStaff/skill-backup/trey-voice/`. Whenever he pastes what he actually sent, log it verbatim, diff it against the draft, and update the profile the same turn.
📣 **AFROTC events / "what's coming up" from Teams: run the Teams capture yourself**: `npm run capture` in the private **TreyLamb/trey-ops** repo (`C:/Users/clown/projects/trey-ops` on the home PC; clone it on any other computer) (2026-11-09, Trey: *"one script that YOU can run … autonomous of me"*; moved out of astral-project 2026-11-12 at his request). ~1 min, hidden browser, saved session in that repo's `.auth/teams-profile` (one per device); reads Announcements 1-6, GMC Official, Flight Charlie, Yankee Flight - ODC, Holy War Ball Run (last 14 days) into `_ChiefOfStaff/teams-capture/teams-digest.md`. The Det's Teams is in **BYU's** tenant (he's a UVU guest). Exit 2 = session expired → `npm run login` and he signs in once. Charlie Flight GMC is informal chatter, never a source of truth. Details: `trey-ops/CHANNELS.md`.
🎓 **BYU Learning Suite (AEROS 110 / 210 / 100R / 143R): read it yourself, it is in the same trey-ops repo** (`learningsuite/`, added 2026-11-12). `npm run ls:crawl -- <cid> <outDir>` pulls Content pages, every attached file, Schedule, Grades, Exams, Announcements; `ls:extract` turns PDFs/PPTX into text; `ls:discussion` reads a discussion board. Session expires every few days: `npm run ls:login` (one Duo push). **AEROS 110 was never in the plan and its 50% Mid-Term was missed 2026-11-11 because of it: check Learning Suite deadlines for every AEROS course whenever you plan his week.** Course ids + full usage: the repo README.
📄 **Memorandums: use the `trey-memo` skill** (2026-11-09). Format verified against The Tongue and Quill ch. 14 + the Det 855 template; `_ChiefOfStaff/voice/memo/make_memo.py` builds the .docx/.pdf on the Det letterhead. Never hand-format a memo (his printed AERO memo had spacing errors from the template's styles); always render the PDF and look at it before handing it over.
🧪 **SUPERSEDED 2026-11-26 (Trey: "I want a new plan that doesnt focus on chem study it just makes sure i'm always 2-3 days ahead of due assignemnts, i will study chem in the time that im free otherwise"): no CHEM study blocks; every graded item is planned 2-3 days before its due date (studyPlan.test.js enforces 2+), and the open time each day is his CHEM time. CHEM quizzes are assignments and stay in the plan.** Old rule (Trey, 2026-11-02), history only: ~~CHEM 1210 gets 3 hr every day, class included~~ (2 hr prep the night before on the next slides,
then class), **and a workout is scheduled 5-6 days a week** (before 7 AM; Tue/Thu PT counts). Weekday model = a 7-3 "school shift";
template `_ChiefOfStaff/Week_Template_7to3.pdf`. Block these first in every plan.
🪖 **Daily (Trey, 2026-10-28): 30 min of Warrior Knowledge review** (roster names/faces/ranks, insignia, cards, Song and Creed; can be split into 5-minute pieces) goes in every daily plan, and the agent reminds him and calls it out when missed. **Every "do today" list accounts for the next 2-3 days**: pull work forward when later days can't hold it, and say why.

---

## 📚 "Build me a curriculum" = public courses + links, NOT Claude-written lessons
Trey, 2026-11-01: *"I do not want YOU to build it all from scratch with your wording. Instead i want my curriculum to already
consist of curriculums that exist publicly"*, written *"by a teacher/professional ... FOR humans by humans"*, with *"a direct link
to the exact page i need to go to so i can just click and read."* Use the user-level **`public-curriculum` skill**
(`C:\Users\Trey\.claude\skills\public-curriculum\SKILL.md`). The source database he can browse himself is
`G:\My Drive\SupplementalCourseDocs\_LearningSources\` (`INDEX.md` has topic quick links): read it first, add to it every time,
and verify every URL before writing it (a URL from memory was a 404 the day this was set up). His enrolled courses still run on
their own assigned material first; public sources supplement them.

---

## 🎨 webdesign.md is required reading before any layout work
`webdesign.md` (same directory) is the binding contract for page layout, the
counterpart to `gamedesign.md` and `featuredesign.md`. Written 2026-08-13 after
the **third** time the same complaint came up. Core rules:
- **No huge side padding.** Tool/app pages use the full window. `max-width` on a
  centred column is only for long-form prose, never for a dashboard, table, map
  or tracker.
- **Canvas pages take ~99% of the viewport**; chrome floats over the surface and
  collapses, it does not take a slice out of it.
- **One top bar per tool.** A tool with its own bar hides the global navbar and
  carries `<HubLink />` as that bar's first child (far-left, styled by the tool).
  Rolled out site-wide 2026-08-14 — see step 6 of the new-page checklist below.
  `Navbar.jsx` → `OWN_TOPBAR_ROUTES` is the single list controlling this.

---

## What this project is
A React single-page app about astral projection, deployed on Vercel. The owner (Trey) also uses it as a personal hub — it hosts unrelated personal tools (MyMDB, RS Market, QA Tracker, etc.) alongside the main astral content. The site is live.

---

## Other CLAUDE.md files exist in this repo — check for them
This root file only auto-loads when your working directory is at or above repo root. Subfolders (e.g. `pokemonOg/bugtracking/lastmapMarkdowns/CLAUDE.md`) can have their own CLAUDE.md with folder-specific rules that will NOT auto-load otherwise. Before assuming you know all the project rules, check whether the folder(s) you're working in — or their parents — have their own CLAUDE.md, and read it. If you find one not listed here, note its path in this section so it's easier to spot next time.

Known nested CLAUDE.md files:
- `src/pages/pokeredPage/CLAUDE.md` — pokered (Pokemon Red port) project rules, architecture facts, checklist-sync workflow. Auto-loads when the cwd is the game folder. (Moved here 2026-07-21 from `pokemonOg/bugtracking/lastmapMarkdowns/`.) It also registers two pokered skills — `pokered-fully-wire` and `pokered-bug-sweep` — in `src/pages/pokeredPage/.claude/skills/`.
- `src/pages/pogofilters/CLAUDE.md` — PogoFilters (Pokémon GO search-filter manager) rules. Read it before touching `src/pages/pogofilters/` **or** the `PogoFilters/` docs folder at repo root, since the two are one project. Covers the non-obvious constraints (filter length is never a concern; the tool never guesses a CP tier), which doc is authoritative for what, the Node-vs-Vite JSON import trap that makes the build pass while the safety tests silently fail to load, and the open questions only an in-game test can settle.
- `src/pages/theknowledgebase/CLAUDE.md` — TKB + **AFOQT** rules. Read before touching `src/pages/theknowledgebase/`. Carries the two binding question-generation rules (iterate at the SAME difficulty band; no orphan concepts), why the old ASVAB deck was polluted and must not be repeated, the copyright line on the calibration books (ruler, not corpus — because they are third-party commercial test-prep products, **not** because the site is public; the repo and the Vercel deployment are both **private**, and that rule explicitly does NOT extend to `courses/`, where quoting exact definitions and real quiz questions is required), and the AFOQT facts that are easy to get wrong (Form S vs T, disputed composite count, inverted instrument bank, shifting Block Counting answer ranges). Full docs in that folder's `docs/afoqt/`, where `PLAN.md` is the live session-handoff state.
- `src/pages/shelfdb/CLAUDE.md` — **ShelfDB** (local store price history, "SteamDB for groceries and auto parts", started 2026-11-27). Read before touching `src/pages/shelfdb/`; it points to `PROJECT.md` there, the plan / requirement checklist / decisions waiting on Trey.

---

## Stack
- React 18 + Vite
- React Router v6 (BrowserRouter, Link, useNavigate, useParams)
- SPA data layer stays client-side: localStorage or static JSON files by default; Firestore (`src/firebase.js`, per-sub-app `*Firestore.js` files) for signed-in cloud sync — this already existed before any serverless functions did.
- As of 2026-07-22: narrow serverless webhook endpoints are allowed, living in `api/` (see "Backend / serverless functions" below). Still no traditional always-on server for the main site — `server/` is a separate, local-only, manually-run Flask dev tool for the Google Photos page, not part of the deployed site.
- Deployed to Vercel. `vercel.json` handles SPA routing rewrites (Vercel resolves `api/*` functions before applying those rewrites, so the two don't conflict).

---

## Backend / serverless functions (`api/`)
Added 2026-07-22 for the first one (MyFitnessPal-via-Apple-Health import). The site is still fundamentally a static SPA — this is a deliberate, narrow exception for cases that need a trusted server context (e.g. writing to Firestore from outside the browser, hiding a real secret), not a general invitation to build server-side features.

- Each endpoint is a Vercel serverless function: `api/<name>.js`, default-exporting `(req, res) => {...}`. ESM (`package.json` has `"type": "module"`).
- Shared helpers live in `api/_lib/` (Vercel does not route anything under a `_`-prefixed folder as an endpoint):
  - `api/_lib/auth.js` — `requireSecret(req, res, envVarName)`. This is a single-owner personal site, not a multi-user product, so auth is one long-lived bearer secret per endpoint (set in Vercel's env vars), not a full auth system. **Every new endpoint must call this before doing anything else** — reuse it, don't reinvent a header check per function.
  - `api/_lib/firebaseAdmin.js` — `adminDb()`, a Firebase Admin SDK Firestore handle for server-side writes. Uses `FIREBASE_SERVICE_ACCOUNT_KEY` (full JSON service-account key). This bypasses client Firestore security rules entirely (trusted server context) — that's exactly why `requireSecret()` must always run first.
- Env vars for these functions are **plain Vercel env vars read via `process.env`**, NOT `VITE_*`/`import.meta.env` — those are build-time/client-only and don't exist in a serverless function's runtime. Set them in the Vercel dashboard (Project Settings → Environment Variables), never commit them. Current vars: `FIREBASE_SERVICE_ACCOUNT_KEY`, `MFP_IMPORT_SECRET`, `FITNESS_UID`.
- Local testing: `npm run dev` (Vite) does NOT run `api/` functions — you need `vercel dev` (Vercel CLI) for that, with the same env vars in a gitignored `.env.local`. Not required just to ship; only if you want to iterate on a function locally before deploying.
- Cost/ops: Vercel Hobby (free) + Firestore Spark (free) both comfortably cover low-volume personal-use traffic like this. No server to patch or reboot — Vercel/Firebase own uptime.

---

## Critical folder rules

| Folder | Purpose | Rule |
|---|---|---|
| `src/pages/` | React pages | One `.jsx` + one `.css` per page |
| `src/components/` | Shared UI | Currently only Navbar |
| `src/data/` | Static data imported by React | JSON, txt |
| `public/` | Standalone HTML tools, NOT React | Served byte-for-byte, never compiled |
| `dist/` | Build output | Never edit. Auto-generated by `npm run build` |
| `node_modules/` | Installed packages | Never edit |
| `AiCompressionAssist/` | Dev tool (PostToolUse hook), not app code | Skip in full-repo scans — see note above |
| `api/` | Vercel serverless functions (backend exceptions) | See "Backend / serverless functions" below. `api/_lib/` = shared helpers, not routes |
| `server/` | Local-only manual Flask dev tool for Google Photos OAuth | NOT deployed with the site — unrelated to `api/` |

---

## Adding a new React page — ALL 5 steps required

1. `src/pages/YourPage.jsx` + `src/pages/YourPage.css`
2. Import in `src/App.jsx`
3. `<Route path="/your-path" element={<YourPage />} />` in App.jsx Routes block
4. ~~`<Link>` in Navbar.jsx~~ — no longer needed, the dropdown is generated (see step 5)
5. **Add it to `src/siteLinks.js`** — one entry in `SITE_LINKS`
   (`{ to, name, desc, icon, bg, accent, rgb }`; add `ext: true` for a `public/`
   link). This single entry produces BOTH the navbar dropdown item and the Home
   card, so steps 4 and 5 are now one step. A feature is not "done" until it is
   in `SITE_LINKS`.

Steps 4 and 5 have collapsed into step 5 — the navbar no longer has hand-written
`<Link>`s to edit.

6. **If the page/sub-app renders its OWN top bar, it must be the ONLY bar.**
   Put `<HubLink />` (`src/components/HubLink.jsx`) as the **first child** of
   that bar so the Astral Hub link sits far-left where the site logo would be,
   then add the route prefix to `OWN_TOPBAR_ROUTES` in
   `src/components/Navbar.jsx` so the global navbar is suppressed.
   **Both, or neither** — hiding the nav without the link strands the user with
   no way back. Centred hero headers use `<HubLink className="hub-link-pinned" />`
   plus `position: relative` on the header. Early returns for signed-out or
   loading states need the link too. Full pattern: `webdesign.md` §3.

---

## Adding a standalone tool (public/ — no React)
- Drop folder in `public/` → accessible at `/folder-name/index.html`
- In Navbar use plain `<a href="/folder-name/index.html">` NOT `<Link>` — Link will break it
- Current public/ tools: `chinese-idioms/` (standalone page), `lexicon/` (data + node scripts only), `flight-drill/` (below)
- **`flight-drill/` — the Flight Drill Sim** (added 2026-10-28; linked from `/AFROTC` → ORI Procedures). Classic
  `<script>`s, no modules or build, **so it also runs by double-clicking `index.html`** — keep it that way (a
  `type="module"` script fails over `file://`). `engine.js` (geometry, counts, maneuvers) and `commands.js` (catalog:
  each command's validity rule, foot, description, ¶ source) and `scripts.js` (Det 855 ORI + AFJROTC 30-step) are pure;
  `ui.js` draws. `src/pages/afrotc/flightDrill.test.js` loads the same files through `node:vm` and pins the drill
  geometry to the manual — change a movement, run it. Sources: DAFPAM 34-1203 / AFMAN 36-2203 ch. 3-4 (¶ numbers are
  AFMAN's), `public/afrotc/ori/` (the Det ORI doc), AFJROTC Drill Pamphlet (Aug 2022). Distances: 24" pace, 40"
  center-to-center interval and distance, 64" between opened ranks, 22" close interval. The Det doc's "even number of
  ranks (rows)" centering rule is read as the number of cadets *across* an element — the only reading under which its own
  Figure 4.1 comes out centered on a person.
- ⚠️ **Windows resolves imports case-insensitively.** `KnowledgeList.jsx` beside `knowledgeList.js` made
  `import './KnowledgeList'` resolve to the data file and broke `vite build` locally (it would have passed on Vercel's
  Linux). Never give two files in one folder names that differ only by case.
- **LOCAL-ONLY public/ tools (gitignored, NOT deployed):** `birds/`, `rustioclone/`, `rustpunkio/`.
  Untracked 2026-09-14 to cut Vercel Deployment Storage — 28.45 MB of source plus ~28 MB of build
  output, since Vite copies `public/` into `dist/` verbatim. They still run under `npm run dev`
  (Vite serves `public/` off the disk and ignores `.gitignore`). Their `SITE_LINKS` entries were
  removed with them, so do NOT re-add a card for them — a deployed link would 404. The files live
  only in the working tree, in Trey's own off-repo backup, and in git history (tracked through
  2b2f6c6); a fresh clone will not have them.
  ⚠️ **Do not repeat the sizing claim that was first written here.** This note originally said the
  three cost "~58 MB of every deployment, roughly half the build", projected from local `du`. The
  billed number disagrees: 7.5 GB across 141 deployments is **~54 MB per deployment**, so Vercel
  evidently **deduplicates unchanged files across builds** and an asset that never changes is not
  stored once per deployment. Trimming static assets helps much less than file sizes suggest.
  Never project a storage saving from `du` — compare Usage → Deployment Storage before and after.

---

## 🖥️ PC settings — re-check weekly, silently

**`PC-SETTINGS.md` (repo root)** lists Windows settings Trey changed on purpose (e.g. the classic
right-click menu), each with a Check / Fix / Revert. Read its `**Last checked:**` date. **Under
7 days old: do nothing and don't mention it.** Older: run every Check once, re-stamp the date,
and speak up only if something had reset. Its own header has the full rules.

---

## 🗓️ Vercel Deployment Storage — prune it every couple of days (MANUAL, nothing automates it)

Added 2026-09-14 at 75% of the 10 GB free-tier cap. **`VERCEL-DEPLOYMENTS.md` (repo root) is the
live state** — it carries a `**Last checked:**` date that the script re-stamps on every run.

**The rule: read that date. If it is under ~2 days old, do nothing and do not mention it.** If it
is older, run `npm run vercel:prune -- --status`, then `npm run vercel:prune` to clear old builds.
Don't re-check this every session, and never hand-edit the date — a stale date is the signal.

- **Deployment Storage is bytes at rest, NOT traffic.** Source + build output + build cache across
  every retained deployment. Bandwidth is metered separately (Fast Data Transfer, Edge Requests),
  so this warning says nothing about how much the site is being visited.
- 🔴 **Retention CAN be shortened — this note first said it could not.** The original claim here
  was that Hobby's 30-day cap "cannot be raised or lowered", and the whole case for a manual
  prune rested on it. The docs only say *capped*; the floor was an assumption and it was wrong.
  **Settings → Security → Deployment Retention Policy offers 30 days / 2 weeks / 1 week / 1 day**
  per state. Set 2026-09-14 to Canceled 1 day, Errored / Pre-Production / **Production 1 week** —
  Production is the only one that matters here (139 of 141 deployments; every push to `main` is a
  production build). So retention handles the routine case and the prune script is a **backstop**.
  Not 1 day, because the exceptions keep the last 20 production Ready regardless of age — ~5 days
  of rollback either way, so 1 day saves little and buys no safety.
- **~30 builds are protected permanently regardless of age** by retention's own exceptions (last
  10 created, last 20 production Ready, last 20 non-production Ready, production alias, live PR
  branch). No retention setting gets below that floor, which is why the script still exists.
- 🔴 **The red dashboard figure and the daily figure disagree BY DESIGN — do not chase the red
  one, and never tell Trey to "prune and watch Usage drop" (that advice was given here once and
  is wrong).** Vercel bills in GB-months: it records each project's **maximum stored amount per
  billing day** and **sums those days across the period**. So the dashboard total **only ever
  goes up within a cycle** — deleting cannot lower an already-banked day. Observed 2026-09-14:
  the dashboard read over 10 GB in the red while the same day's Usage drill-in read under 2 GB,
  down from ~7.5 GB pre-prune. Nothing was broken; the prune had worked. **Only the per-day
  figure responds to a prune.**
- 🔴 **NEVER run `vercel remove <project-name>`.** With a project name it **deletes the whole
  project** unless `--safe` is passed, and `--safe` only skips deployments holding an active
  preview URL or production domain — that is NOT the same guard as the retention exceptions, so it
  deletes recent builds too. `scripts/pruneVercelDeployments.mjs` deletes by explicit URL for
  exactly this reason, keeping the newest 30 with a hard 7-day age floor.
- Deletions are recoverable for 30 days under Settings → Security → Recently Deleted.

Full reasoning, measurements and the dedup finding: `VERCEL-DEPLOYMENTS.md`.

---

## CSS rules — follow these exactly
- Every page has its own scoped CSS file. No cross-page style sharing except `SharedPages.css`.
- Sub-apps MUST namespace all their CSS classes with a prefix to prevent leaking into the rest of the app:
  - mymdb → `mdb-` prefix on every class
  - RS Market → `rs-` prefix on every class
  - New sub-apps → pick a short prefix and use it on everything
- Global styles only in `src/index.css` and `src/App.css`
- Do not add styles to existing global files for page-specific things

---

## Sub-app pattern (mymdb is the reference implementation)
When a feature needs its own internal pages/routes:
- Lives in `src/pages/yourapp/` subfolder
- Has a shell component (`YourAppApp.jsx`) that owns a nested `<Routes>` block
- Registered in App.jsx as `<Route path="/yourapp/*" element={<YourApp />} />`
- Manages shared state (toasts, etc.) via React Context inside the shell
- CSS scoped with a prefix (see above)
- See `src/pages/mymdb/` for the complete working example

---

## Current routes

Tools whose NAME is an abbreviation use that abbreviation as the URL, in
UPPERCASE. Those routes are declared `caseSensitive` so `/mft` does NOT silently
match `/MFT` — it falls through to `RouteFallback`, which redirects to the
canonical casing. Legacy paths redirect the same way. Both live in
`src/routeAliases.js`.

| Path | Component | Notes |
|---|---|---|
| `/` | Home.jsx | Tile grid, user-configurable (see below) |
| `/daily-idiom` | DailyIdiom.jsx | Pulls from public/chinese-idioms data |
| `/daily-idiom-widget` | DailyIdiomWidget.jsx | |
| `/lexicon` | Lexicon.jsx | Word study tool |
| `/google-photos` | GooglePhotos.jsx | |
| `/mymdb/*` | mymdb/MymdbApp.jsx | Movie/book library |
| `/MFT/*` | fitnesstracker/FitnessTrackerApp.jsx | was `/fitness-tracker`. `/MFT/schedule` is the recurring class week, transcribed from `G:\My Drive\SupplementalCourseDocs\ClassSchedule_2026Fall22.xlsx` ("Template" sheet) and laid out to match it — see `FitnessTrackerPlan.md` Phase 11. The calendar's right rail also reads TKB's `canvasSchedule.json` directly. |
| `/VV/*` | lang/LangApp.jsx | Vocab Vault — was `/vocab-vault`, `/lang` |
| `/TKB/*` | theknowledgebase/TkbApp.jsx | was `/tkb` |
| `/QA` | QATracker.jsx | was `/qa-tracker` |
| `/RS` | RSMarket.jsx | was `/rs-market` |
| `/POGO` | pgotracker/PgoTracker.jsx | **POGO Tracker** — was `/pgo-tracker` |
| `/POGO-ACCS/*` | pogoaccs/PogoAccsApp.jsx | was `/pogo-accs` |
| `/EFTsh/*` | eftShopping/EftShoppingApp.jsx | **EFT Shopping** — Tarkov hideout shopping list + raid companion. Built from BSG's own game files (SPT mirror) with tarkov.dev layered on top for prices only. `npm run eft:snapshot` regenerates the committed snapshot. Includes `/EFTsh/crafts`, a left-to-right craft flow chart — see the craft-data note below. `/EFTsh/uses` is the one-stop "what is this item used for" search (hideout/craft/quest/barter/armor) — see the barters + gear catalog note below. `/EFTsh/loops` finds the semi-infinite craft loops from data — see the craft-loops note below. |
| `/TT` | TranscriptTool/TranscriptToolApp.jsx | **Transcript / GPA what-if calculator.** Deliberately NOT in `SITE_LINKS` — URL-only, at Trey's request, so it appears in neither the navbar dropdown nor Home. `TT` is still in `CANONICAL_SEGMENTS` so `/tt` redirects rather than 404s. See the transcript-parsing note below. |
| `/AFROTC` | afrotc/AfrotcApp.jsx | **AFROTC page — ALL AFROTC lives here, never under TKB (moved 2026-10-25).** Study tabs (`study/`): recitation, rank drill, knowledge cards, song & creed memorizer, airframe briefs; reference docs in `fundamentals/`. Old `/TKB/afoqt/afrotc` links redirect. **AFROTC document hub** — tabs for the QRC study packet (23 pages as images in `public/afrotc/qrc/`, source PDF beside it; a MARCH cross-reference page plus AFTTP 3-4 pages 64-76, 13 (QRC 7.1 only) and 51-58 — all of TCCC 19.1-19.14, MEDEVAC, weapon safety, 5-Cs/IED/UXO), the Det 855 handbook transcript (markdown), and links into TKB's AFROTC study tools. Add a document = one entry in `DOCS` in `AfrotcApp.jsx`. **Air Force Library + How-to's (2026-11-17):** `src/pages/afrotc/library/` — `pubCatalog.js` lists every publication; `npm run afrotc:pubs` copies each PDF found under Drive `SupplementalCourseDocs/AFROTC/Publications/` to `public/afrotc/pubs/` and splits its text into numbered paragraphs (`pubText.js`), searchable from the page's search box. e-Publishing and every .mil host 403 to scripts (WebFetch too): Trey saves those by hand. Two Drive 'PDFs' (AFH 1, AFH 36-2647 in the AEROS 110 folder) were Access Denied pages saved as .pdf; the script now refuses non-PDFs. `howTos.js` holds the how-to's; `howTos.test.js` fails if a citation does not resolve. Drill citations point at the 2013 AFMAN 36-2203 only until DAFPAM 34-1203 is saved: then re-point them. `?doc=refs` redirects to the library. |
| `/medaldex/*` | medaldex/MedalDexApp.jsx | |
| `/stashmap/*` | stashmap/StashMapApp.jsx | |
| `/antiquityquest/*` | antiquityquest/AntiquityQuestApp.jsx | |
| `/timer-tool/*` | TimerTool/TimerToolApp.jsx | |
| `/league-build/*` | leagueBuild/LeagueBuildApp.jsx | |
| `/orbit/*` | orbit/OrbitApp.jsx | |
| `/planning-tool` | planningTool/PlanningToolApp.jsx | |
| `/pokered/*`, `/gitmon/*`, `/bashmon/*`, `/signal-lost/*`, `/python-game/*` | games | |
| `/shelfdb/*` | shelfdb/ShelfDbApp.jsx | **ShelfDB** — local store prices and price history. Plan: `src/pages/shelfdb/PROJECT.md`. |
| `*` | RouteFallback.jsx | Alias redirect, else a real 404 |

**`RouteFallback` is not optional.** `vercel.json` rewrites every path to
`index.html`, so before it existed an unrouted URL rendered a blank white page
with no error anywhere. `/planning-tool` shipped in exactly that state — page
files committed, `<Route>` not — and the only symptom was nothing at all.

---

## Navbar + Home cards — ONE shared registry

Both read from **`src/siteLinks.js`** (`SITE_LINKS`). Do not hand-maintain two
lists again; they drifted before.

- **Navbar dropdown renders ALL of `SITE_LINKS`, always.** This is the guarantee
  that a tool stays reachable even when its Home card is hidden.
- **Home renders a user-chosen subset, in a user-chosen order.** `⚙ Customize`
  on the Home page toggles cards on/off and drags them into order.
  `src/homeLayout.js` persists it: localStorage always (works signed-out),
  mirrored to `users/{uid}/prefs/homeLayout` when signed in.
- A tool added to `SITE_LINKS` but missing from a saved layout is **appended
  visible** — new things show up rather than silently never appearing.

---

## Key files to know

| File | Why it matters |
|---|---|
| `src/App.jsx` | All routes live here. Entry point for understanding the whole app. |
| `src/components/Navbar.jsx` | All nav links. Link vs a distinction matters here. |
| `src/data/qaSkillsTracker.json` | Data for QA Tracker. Skills are `item.tool` inside `cat.items[]`. |
| `src/data/toolsToAdd.txt` | Scratch pad for skills to add to QA tracker later. Not used by app. |
| `src/pages/mymdb/mymdbStorage.js` | Reference for localStorage data layer pattern |
| `src/pages/shared/FlipDeck.jsx` | **Every flashcard deck uses this** (Trey, 2026-10-30: the Gemini Notebook card, dark card on a glowing background that flips, back / ✗ / ✓ / next). AFROTC Knowledge cards, Knowledge list cards, Rank drill flashcards use it outright; AFOQT word cards and the original TKB review only take its look (`FlipDeck.css` + a turn animation) because their controls were specified separately. A new deck uses FlipDeck, never its own card. |
| `public/lexicon/words.json` | Word list for Lexicon page |
| `vercel.json` | SPA rewrite rule — don't remove or all deep links break on Vercel |

---

## State and data patterns
- **Page-local state**: `useState` / `useEffect` directly in the page component
- **Persistent data**: localStorage via a storage module (see mymdbStorage.js)
- **Shared state within a sub-app**: React Context (see ToastContext in MymdbApp.jsx)
- **Static data**: JSON files in `src/data/` imported directly, or in `public/` fetched at runtime

---

## Code style preferences
- No unnecessary abstractions. If something is used once, don't extract it.
- No comments explaining what code does. Only comments for non-obvious WHY.
- No error handling for things that can't fail internally.
- Keep CSS scoped — never reach outside a component's own file.

## BashMon / GitMon git branching strategy

**READ THIS BEFORE TOUCHING EITHER GAME.**

There are three branches:

| Branch | Purpose |
|---|---|
| `main` | Shared React/JSX/CSS + all non-game pages. The games live here as thin wrappers. |
| `red` | BashMon-only files: `src/pages/bashmon/content/*.json` + `bashmonEngine.js` |
| `blue` | GitMon-only files: `src/pages/gitmon/content/*.json` + `gitmonEngine.js` |

**Workflow:**
1. Bug fixes, shared logic, UI changes → commit to `main`
2. After `main` is stable → `git merge main` into `red` and `blue`
3. Bash-specific content/engine changes → `red` branch only
4. Git-specific content/engine changes → `blue` branch only
5. Never put bash/git command logic, move data, or area data on `main`

**What stays on main (shared):**
- `src/pages/shared/GameBattle.jsx` — unified battle component (NEVER put game-specific content here)
- `src/pages/bashmon/BashmonBattle.jsx` — thin wrapper, passes config to GameBattle
- `src/pages/gitmon/GitmonBattle.jsx` — thin wrapper, passes config to GameBattle
- All overworld JSX, starter select JSX, app shells

**What stays on red/blue (game-specific):**
- `src/pages/bashmon/content/pokemon.json`, `moves.json`, `gyms.json`
- `src/pages/bashmon/bashmonEngine.js`
- `src/pages/gitmon/content/pokemon.json`, `moves.json`, `gyms.json`, `items.json`
- `src/pages/gitmon/gitmonEngine.js`

The two games are ~99% identical. Keeping the engines/content on their own branches means a single feature landed on main (e.g., a new battle phase) propagates to both games with one merge. No 2x work.

---

## External data sources — never declare one "unavailable" from a sample of one

**Trigger: any time an external API/site/feed you planned to use is down, rate-limited, paywalled, or missing a field you need.**

Added 2026-08-09 after a real failure: tarkov.dev's API was down for a whole
session. Alternatives were researched for *structural* data (SPT game files were
found and used) but **zero searches were run for backup price sources**. The
result — "flea prices are unavailable" — was reported to Trey as an external
fact. It was not. It was an unresearched gap, and he already knew of a source.

Before you write, say, or build around "X is unavailable / there's no source for this":

1. **Search for alternatives, explicitly.** At minimum a web search for
   competitors/mirrors plus a direct probe of each candidate endpoint. Don't
   reason from memory about what exists.
2. **Check whether "alternatives" are actually independent.** Several Tarkov
   price sites just re-publish tarkov.dev — they share its outage and are not a
   backup. Verify the upstream before counting a source.
3. **Report the search, not just the conclusion.** Give the list of what was
   checked and what each returned. "I checked A, B, C; A needs a paid key, B is
   encrypted, C mirrors the dead one" is useful. "It's unavailable" is not.
4. **Escalate paid/keyed options as a question, never silently discard them.**
   A source that needs an API key or a subscription is a decision for Trey, not
   a dead end for you to quietly rule out.
5. **Frame it as your gap until proven otherwise.** Say "I couldn't find another
   source — do you know one?" rather than "no source exists." The second is a
   claim about the world you usually haven't earned.

### 🔴 The usual sources are where the search STARTS (Trey, 2026-11-29)

*"IT 10000% HAS BTR locations and has for a long time. effing find them. don't half ass it like before. just
because it's not on the 2 sources that you check every time doesn't mean it doesn't exist. Whatever is making
you not be smart enough or look hard enough change it in the claude.md."*

What went wrong: Lighthouse BTR stops were checked against mapgenie, tarkov.dev, wand.com, tarkov-market and a
wiki image, then written down as "no source had coordinates". The game had shipped them; a community tool had
them in game coordinates the whole time. What found them in one pass, and is now the method:

1. **If the thing exists in the game, someone publishes its data.** A gap in the sources we already use is a
   reason to look further, never an answer. When Trey says it exists, it exists: keep going until you have it
   or have exhausted the list below, and report that list.
2. **Run an `extended` web search for the tools players use** ("<thing> <map> interactive map", "tracker",
   "routes", "locations"), not for the data itself. Open EVERY tool site it returns.
3. **Read the page source, not the page.** `curl` it and grep for the names you know: Next.js sites embed their
   whole dataset (`__NEXT_DATA__`, `self.__next_f.push`), Nuxt has `__NUXT__`, others ship a JSON or chunk.
   TarkovQuestie's eight Lighthouse stops were in the HTML, with x/z.
4. **Search GitHub code** (`gh search code "<a name only the data would contain>"`) and check open-source
   trackers' data folders. Check the static mirrors behind dead APIs (json.tarkov.dev serves while
   api.tarkov.dev is down).
5. **Verify a new source against something already known** (the same tracker's Woods stops matched the game
   files) before building on it, and say what you verified.
6. **Images count as a source of last resort, not a dead end:** a map image can be aligned to our basemap on
   shared landmarks and its points converted, with the error measured.

This applies to data sources, libraries, assets, and docs alike.

## Game design — required reading

When creating or discussing a game, read `gamedesign.md` (same directory as this file) before doing anything else. It is the source of truth for all game work and should be iterated on as games evolve — changes to the workflow apply to all future games.

## Feature design & scope fidelity — required reading

When creating, extending, or "dropping a task" to build any **non-game feature/product**, read `featuredesign.md` (same directory) before doing anything else — it is the binding contract for feature work, the counterpart to `gamedesign.md`. Core rules:
- **Default = full build.** Unless the request is explicitly labeled *demo / sample / part-work / skeleton*, build the whole thing — across multiple sessions if needed. Never self-downgrade to a demo.
- **Completeness beats interpretation-correctness** — 120%-then-trim over a polished 20%.
- **Checklist first, then double it.** Derive a numbered MUST/SHOULD/COULD checklist, then re-read and expand it (recover downgraded / assumed-away items). On autonomous runs, post the checklist AND start building simultaneously — don't wait (plan mode is the path when the user wants to review first).
- **Never silently drop scope.** Still attempt a best guess — and report anything you can't fully meet as a **live blocker with its explanation**: what's blocked, why, what you actually tried (listed), and what would unblock it. "Say so plainly" is not enough; a bare "X is unavailable" reads as a settled fact and gets filed as resolved. Frame it as your gap ("I couldn't find one — do you know?"), and never quietly rule out an option just because it costs money or needs a key. See `featuredesign.md` → "Pushback, don't drop".
- **Mark every agent-initiated omission / deferral / downgrade with ✂️** so the user can scan or Ctrl-F for it.
- **Report coverage, not a demo** — a matrix of every requirement Done/Partial/Missing/Cut; correctness verification (build/tests/runtime) is a separate section and never a substitute.

## "Go further" phrasing is a literal instruction, not filler

When a request includes phrasing like **"go above and beyond," "get creative," "surprise me," "don't take shortcuts," "make it unique," or "think beyond what I've said"** — every one of these is a real, literal instruction. Never treat them as decoration to nod at while doing the minimum.

Reason through what's actually being asked and deliver genuinely more than the literal words: research the topic like a domain professional would, add real adjacent functionality, make substantive creative choices. A token gesture does not satisfy this — this has been an explicit, repeated complaint (2026-07-21: "I keep asking you to try and think further ahead and you keep just giving me the literal bare minimum").

Concrete pattern to watch for: when a new feature has multiple natural entry points (a new data type, a new panel, a toggle), wire it into every place a user would reasonably expect to reach it from — not just the one place the request happened to describe. Example of getting this wrong: building a "Goals" feature only reachable from a Dashboard tab, when the obvious adjacent need (adjust it and see the calendar update immediately, no tab-switching) should have been built in from the start.

## UI feature contract

Three shipped bugs (2026-07-21, FitnessTracker Goals/Meals) all trace back to the same class of mistake — codifying it here so it doesn't recur:
- **Don't lock an open-ended value behind a fixed-preset `<select>`.** If a value could reasonably be anything (a distance, a quantity, a name), give free-text entry — presets can exist as optional quick-pick buttons alongside it, never as the only path in.
- **A toggle must do the thing it claims, in every mode it claims to affect** — not silently no-op unless some other unrelated mode/tab is also active. If a feature only works from one specific sub-state, that's a bug, not a shippable v1.
- **"More detail at this zoom level" must actually change size/detail**, not just container height. If Week/Day views exist as more-zoomed-in alternatives to Month, their content (icons, text, chips) needs to visibly scale up too, or the zoom levels are cosmetic and pointless.
- **A feature must be genuinely usable with zero prior data**, not just usable once history has accumulated. Don't gate a primary action (e.g. "accept and save") behind an auto-estimated value that silently stays null for a new user — always give a manual override.

## 🧪 Question engines (AFOQT, course engines, every future test): read the skill FIRST

Trey, 2026-10-25: *"The engine and the templates being bad: this is reoccurring. I've brought it up a dozen times now. I'm tired of
agents building shallow flimsy templates. I should be able to say 'I want a 100 question test on ONLY this one thing' and get 100
questions that never repeat and vary as much as possible, questions that would be seen on a real test, not garbage worded weird to
make '1 more' unique question … a general comment for every single section of my AFOQT and future tests we build with engines."*

**Before you create, extend, audit or report on ANY question generator, template, bank or drill, read
`.claude/skills/question-engine-quality/SKILL.md`.** It is the standard: a generator is a data model with many variants and many
kinds of question, never one sentence with new numbers; the acceptance test is `npm run afoqt:concept-audit -- --concept=<id> --n=100`
(read the output); `npm run afoqt:audit-all` ranks every topic in every subtest. Live scoreboard:
`src/pages/theknowledgebase/docs/afoqt/ENGINE-AUDIT.md`. This applies to AR, MK, AI, WK, VA, RC, PS, SJ, IC, BC, TR and the CHEM and other course engines alike.

## subagent spawning
when using subagents use haiku more often for simple-er tasks ONLY. user does not trust haiku's work unless the tasks are very cut-and-dry and/or sonnet or higher agent will be verifying work.

Make sure that if i ask you to spin up subagents that we have planned it thoroughly enough using a higher level agent so that haiku can't mess up any of the complicated logic/reasoning.
Haiku to parse the data, something smarter to understand it

When you delegate feature work, pass the full requirement checklist verbatim to each sub-agent, give each explicit per-requirement ownership, and audit every line against their actual output before reporting — scope is most often lost at the hand-off (see `featuredesign.md`).

### 🔴 NEVER RUN MORE THAN 2 SUBAGENTS AT ONCE. DEFAULT TO 1.

Trey, 2026-09-11, verbatim: **"DON'T EVER GO OVER 2 PARALELL AGENTS (2+YOU) UNLESS TOLD TO. AND
NORMALLY JUST STICK WITH 1 + YOU."**

He said it after ten Sonnet agents were spawned at once to author AFOQT reading passages. Two
separate problems, and the second is the one that bites:

1. It is more concurrency than he wants running against his account without being asked.
2. **The ten-way fan-out is what exhausted the session rate limit**, which killed eight of them
   mid-flight and lost about an hour of work. Spawning wide did not go faster — it went to zero.
   Two at a time would have finished.

**The rule:** one agent, wait, audit, launch the next. Two only when the tasks are genuinely
independent and each is short. Splitting a big job into many agent-sized batches is still correct;
running those batches *simultaneously* is not — queue them.

**If a job looks like it wants more parallelism, ask first** — say how many and why. Do not scale
up on your own judgement. That is the decision he took away, and it is not yours to take back.

### 🔴 A SUBAGENT'S WORK ONLY EXISTS ONCE IT IS ON DISK — write incrementally, always

**Trigger: every single time you spawn an agent that produces content.** Added 2026-09-11 after
ten parallel Sonnet agents authoring AFOQT reading passages were all killed mid-flight by one
session rate limit (`429 · resets 4:20pm`). Roughly an hour of work. **Three survived and seven
were lost, and the only difference was whether the agent had already written a file.** The
survivors had saved their output; the losers were composing in context, planning one big write at
the end. One died on the literal sentence *"Now I'll assemble the full file with all six
passages."* Everything it had written was in its context window, and the context window is gone.

Trey: *"that happens WAY WAY too often... it will be more efficient than losing an hr of parallel
agent everytime."* He is right, and the fix costs nothing.

**The rule, in every prompt that asks an agent to produce content:**

1. **Write to the real destination file after EACH unit of work** — each passage, each function,
   each section — never once at the end. This is also the cheapest option: no scratch copies, no
   serialisation, no extra tokens. The file you were going to write anyway, written six times
   instead of once.
2. **Every intermediate save must be syntactically valid**, so a half-finished file is still
   usable rather than a parse error. Close the array, close the export, and append into it next
   time. Partial-but-valid is recoverable; partial-and-broken is the same as nothing.
3. **Never hold a completed unit in context waiting for its siblings.** If unit 3 of 8 is done,
   unit 3 belongs on disk before unit 4 starts.
4. **Say this in the prompt explicitly.** Agents default to composing then writing; they will not
   do it unless told. One sentence — *"write your file after each item, keeping it valid at every
   step; do not batch the write to the end"* — is the whole intervention.

**On the parent's side:**

- **Land finished work as soon as it is verified.** Do not hold three clean batches waiting for
  the other seven. Integrate and commit what passes; the rest can follow.
- **Design the unit of delegation so partial delivery is worth something.** Ten agents each
  owning a self-contained file meant losing seven cost exactly seven files, not the whole job.
  One agent owning all of it would have lost everything.
- **Check the disk before believing a failure report.** A "failed" agent may well have written
  most or all of its output — one of the three survivors here reported failure and its file was
  complete and passed every check. Never re-run a batch without looking first.
- **The scratchpad is fine for throwaways, but content belongs at its destination.** A file the
  parent has to go find and move is one more place the work can be dropped.

## use haiku more often for simple file reads. use sonnet for responding logicially. 
