# EFT Shopping: why the rules exist

The stories behind rules in `CLAUDE.md` here. Never loaded by itself; open it when a rule is unclear.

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
