# EFT Shopping: why the rules exist

The stories behind rules in `CLAUDE.md` here. Never loaded by itself; open it when a rule is unclear.

## 2026-12-22: every EFT category moved to the freshest source, and refreshes on its own

Trey asked for a list of what the EFT tools check (traders and barters, quests, hideout and crafts, item stats,
prices, maps, patches) and for it to be as automatic as possible, after the page kept going out of date and an agent
that "checked" for updates took shortcuts. A read of the code found every category refreshed by hand, and hideout and
crafts built from the SPT mirror on Oct 5, which had frozen in August, so nothing from patch 1.3.0 (Oct 29) was in
them. The fetch scripts only ever tried tarkov.dev's GraphQL API (down since July, then retired) before falling back;
none tried tarkov.dev's static JSON export, which was up and current the whole time. Its shape was read through a page
fetch because this cloud session's network could not reach json.tarkov.dev. The first offline audit of the committed
data (same day) found: hideout on the frozen SPT copy, 8 of 11 categories past their age limit, 396 of 404 barters
matching the independent trader scan, 223 of 232 comparable quest hand-ins agreeing between tarkov.dev and the wiki,
and 10 quest items missing from the item table. tarkov.dev already had the Zarya recipe right.

### The rule this replaced (moved from CLAUDE.md word for word)

#### ℹ️ (old rule) EFT craft recipes come from the game files, NOT tarkov.dev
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
  Fixed via `KNOWN_ERRATA` in `scripts/eft-fetch-hideout.mjs`, applied to the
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


## 2026-12-17: the hideout list showed a Level 1 column after I told Trey it did not

Trey asked for the hideout shopping list to be one summed list, split by level only where the levels do not
overlap, "so a 'total' 'level 2' 'level 3' could exist". The first build made a column for EVERY level that had
items no other level wanted. Its test and its live check both used a save with every station already at level 1,
so level 1 never had anything left to buy and no Level 1 column appeared. I reported "Total / Level 2 / Level 3"
from that check. His real save has unbuilt stations, so his page showed a Level 1 column. Trey: *"i literally told
you that we didnt need a level 1 it should be total, level 2, levl 3. yo ustill have level 1. you even told me in a
check otherwise."*

Fix: `levelSections` only ever makes Level 2 and Level 3 columns (`OWN_COLUMN_LEVELS`); everything else is summed
under Total. The test now builds the list from a fresh save (every station at level 0, aimed at level 3 and at max)
and was run against the old code first to prove it fails there. The general lesson: a check of any page that
depends on his saved progress must use a save shaped like his, not whatever a fresh browser defaults to.

Same day he asked that hovering an item show what it is for, "just 'name - lvlx'": the hover box on the row's
picture and name (`.eft-hrow-tip`), which replaced the browser's slow built-in tooltip.

## 2026-09-19: the second SPT recipe erratum (moved here from CLAUDE.md, 2026-12-18)

Trey noticed the craft tree showing the Surv12 field surgical kit's Medstation-level-3 recipe consuming a Surv12 itself
as an input. Checked live `production.json` (`5ede0053879619077751cff1`, still wrong upstream as of this date) against
the item's own wiki "Crafting" section: two separate errors, not one. The real input is a **CMS surgical kit** x1
(5d02778e86f774203e7dedbe), not another Surv12, AND the splint is **Aluminum splint** x1 (5af0454c86f7746bf20992e8), not
"Immobilizing splint" x2 (544fb3364bdc2d34748b456a): a different item, not just a wrong count. Fixed in the same
`KNOWN_ERRATA` array. Scanning all of `production.json` for self-referencing recipes turned up two more (CALOK-B
hemostatic applicator, Digital secure DSP radio transmitter) and both check out exactly against their own wiki pages:
they are legitimate "recharge a used copy into a fresh one" mechanics, real in-game.

## 2026-12-18: the quest tree, and why its unlock order comes from the game file

Trey asked for a quest tree that shows only quests he has unlocked, lets him tick them one by one, and ticks every
earlier quest when he ticks a deep one. He also said to borrow code from sites that already have quest trees, so the
layout and pan and zoom are adapted from TarkovKappaNavi (MIT), credited in the code.

The first data source, tarkov.dev's static task files, left **168 quests open on a fresh level 1 save**. Since a 2026
patch most story gates appear there only as an unnamed "global variable" counter, with nothing saying which quests
raise it. SP-Tushonka's copy of BSG's `quests.json` (August 2026, 467 of the 502 PvE quests) still has those gates as
plain "after quest X" links, and with it a fresh save opens 18 quests, the real 1.0 starting set. Merging the two
sources then created a loop: BSG had reordered The Survivalist Path after the game file was copied, so an old link
pointed back up the new chain and **98 quests could never open**. The build now skips any game-file link that would
close a loop, and a test replays a whole wipe from a fresh save to prove every quest can be reached. Ten quests still
have only the unnamed counter and no known unlock quest; they carry a "Story" tag instead of a guessed link.

**Same day, that approach turned out to be wrong.** Trey: *"I don't have Big Sale finished but this quest tree says
that because I've done Fuel Crisis, so Big Sale is done ... Something is inaccurate, making me question the rest of the
tree"*, then *"same with Tarkov Shooter 3 being checked as done just because I'm on the Huntsman Path quest."* The game
file was from before patch 1.1.0 (3 August 2026), which replaced most side-quest chains with loyalty level plus a
counter: "finish any N of this trader's loyalty-level-L quests". Big Sale really needs 2 of Ragman's LL2 quests, any of
them; the old file said "after Fuel Crisis". Of the 106 links the file added, the wiki agreed with only 10. The second
bug was separate: the tick walked "active" links (the earlier quest only had to be accepted), so ticking a Huntsman Path
quest ticked Tarkov Shooter Part 3. The fix: the TarkovTracker data overlay, which lists the quests in each counter
pool; counters shown as "have/need" and never ticked; trader loyalty set on each lane; active-only links offered with an
"I finished it too" button. A fresh level 1 save now opens 36 quests (Fence, BTR Driver and event quests included).

**2026-12-22, quest tree fill from screenshots.** Trey's 15 active Streets quests (the map's saved screenshot text)
needed only one finished earlier quest between them: since patch 1.1.0 most quests open on trader loyalty and player
level, not on a link. So ticking link chains alone fills little; the fill also raises level and each trader's loyalty to
what the listed quests (and the quests they required) needed, never lowering either. Counters still tick nothing.

**2026-12-27, Magnet "not used".** The Sell page said "nothing needs it" for Magnet while its own Save for list showed 11
uses (6 crafts, 5 barters). It meant nothing on his lists held it back; he read it as the game having no use for it and
thought the recipe data was wrong. The data matched tarkovforge.com and xgamingserver.com on all 6 crafts. The label now
names the uses. Same day: the daily refresh had held back patch 1.4.0.0's recipes because one stale flea scan failed the
craft-loop tests; scripts/eft-gate.mjs now retries with the committed prices.

**2026-12-27, stars and a bare Sell list.** Even the "not kept: used in..." label was too much: Trey wants the Sell list
to read "sell this many" and nothing else, and to set what he keeps when he saves an item. So every item lookup got a
star with its own keep number (blank keeps all, a number is a floor the Sell list never goes under), My Crafts got a
station picker laid out like the game's craft screen for starring ingredients, and the old Save x numbers moved into
stars. Collector and Lightkeeper switches moved to Settings.
