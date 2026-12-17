# eftscan — what is each item in my bag worth?

**Start it:** the **EFT Bag Scan** shortcut on your Desktop / Start menu (`python make_shortcut.py` makes it).
Right-click → *Show more options* → **Pin to taskbar**. Runs windowless (`pythonw`), one copy at a time;
errors go to `cache/scanner.log`. `run_scanner.bat` starts it with a console for debugging.
New PC: `pip install opencv-python numpy pillow requests rapidocr-onnxruntime`, `python fetch_icons.py`,
`python modrank.py` (mod ranks and the bag/rig list; run it again after a wipe), `python make_shortcut.py`.

| Default hotkey | What it does |
|---|---|
| **Ctrl+Shift+Q** | ShareX-style: the screen dims, drag a box round your rig / backpack / stash, release - it scans that box |
| **Ctrl+Shift+Enter** | Scan the whole screen |

- (2026-12-17) **Right-drag adds a picture to the scan already showing** (the box turns gold and says ADD). Left-drag is
  a new scan, as before. Trey: *"need a way … to indicate that i need to take more than one picture for the 'scan' (not
  the tally) … i dont really want to tab out of the game to click a button and usually its a one-off"*. The list
  becomes one list over every picture, an item in two pictures keeps one number (and counts twice: do not overlap
  them), and the pictures are drawn one under the other. Each picture is still saved on its own in the scans folder.
  Test: section 7 of `test_panel.py`.

Both can be changed in **Settings** (click *Record*). Nothing is saved unless every setting is valid
(needs Ctrl/Alt/Shift, not a Windows combo, the two differ, and Windows really hands it over).

## The window
**Left:** the list — one row per item, highest value first. **Right:** your screenshot with a thin coloured box
and a bold coloured number on each item (the number is just coloured text); the numbers are the list's rows.
**Bags, rigs and secure containers** (from the flea feed's categories and the game's own item classes) are left out of the
list, the tally and the screenshot highlight by default (bags and rigs 2026-12-10, secure containers 2026-12-13). Only the
container itself: what is inside it is scanned as separate items and still shows. *Settings → Hide bags, rigs and secure
containers* turns that off.
Default view = what **ONE** of each item is worth (two defibs = one row; twenty TNT = one row).
*Settings → Bag mode* adds counts, slots and a bag total (off by default).
Colours: five levels, thresholds and colours are yours (Settings).
**Ammo is hidden** (2026-12-16, Trey: *"ammo prices dont need included at all, similar to how we ignore rigs and
bags"*): loose rounds, ammo packs and grenade rounds (the feed's whole Ammo category) are left out of the list, the
tally and the screenshot. *Settings → Hide ammo* brings them back, ranked S–D by tier, not priced (the rule is
provisional; double-click an ammo row to pin a tier). **UNSURE** rows are bold red, never valued —
double-click one and type your own price and it becomes a normal row.
- (2026-12-16) **The list ends with a bold TOTAL row**: what everything scanned is worth, every piece counted (a stack of
  3 adds 3, and the row says so when the one-of-each Value column alone adds up to less). Ammo and UNSURE rows add
  nothing, and the row says "ammo not counted" when there is ammo (Trey: *"add a total sum to the bottom of the scan
  table"*, *"have it ignore ammo"*). It is not an item, so clicking it never opens the nickname or price editor.

## Tally: many screenshots, one count
**Tally: OFF** (right of the Prices button) turns it on. While it is on, your scan hotkeys and buttons only
*collect* a screenshot (cropped to the box you drag) instead of scanning, so you can flip through stash pages
fast. **Send** reads them all and adds every item up across the screenshots: one row per item with Qty, Each,
Per slot, Total, Slots, which screenshots it was in, and where the price came from. No pictures.
The **Tally** tab has search, a highlight (most items / highest total / highest each / highest per slot, top N),
*Only highlighted*, a minimum total (`50k` works), ammo and unsure switches, and sorting by clicking a column title.
**Open in Excel** writes what the list is showing (filtered, sorted, highlighted rows filled) to
`cache/tallies/tally-<time>.xlsx` and opens it. The tally stays until **Clear tally** or closing the app; more
screenshots can be added and sent again. Two screenshots showing the same items count them twice.
Ammo rows count stacks, not rounds (loose rounds are not priced). Double-click a row to set your own price.

## How it finds items (v2 — by the NAME the game prints)
Every item shows its short name in its top-right corner. The scan OCRs the area once, looks each name up
(exact, truncated, covered-by-the-slot-number-tag, or an OCR slip), then confirms with the icon picture in a window
anchored to that label. That also handles equipped slots (rig, pockets, backpack, special slots), whose icons are
scaled to fit. No label = no item, so empty slots can't turn into items. A picture-only scan is kept as a back-up
and must be very sure (and have a label nearby) to count. Built-in things are ignored (the locked Special-slot
Camera; ALL-CAPS section headings like BODY ARMOR).
- (2026-12-14) **The weapon-modding parts list prints names at the TOP-LEFT** of each square, and every part there sits in
  one square whatever its stash size. Anchoring those names on the right slid every box a square left, made 2-square
  boxes, and the overlaps dropped 7 of 19 parts (Trey: *"The dashed boxes are super crazy"*). `_label_corner` in
  `labels.py` checks for a clearly outlined square starting at the name's left edge; it changed nothing in 60 saved
  stash scans. Test: `test_the_weapon_modding_parts_list_boxes_one_square_each`.
- (2026-12-14) **The item name list must be the live game's** (`npm run eft:items`, then `python fetch_icons.py` for the
  new pictures). It was September's: 4,137 items against 5,792 now, so newer parts ("DD VFG", the AK-12 BRT M24 adapter)
  could not be read at all.
- (2026-12-14) **Two labels side by side can come back as ONE word with no spaces** ("AFG BLK" + "M-LOK 4.1"" read
  "AFGBLKM-LOK4.1"), which lost both parts (Trey: *"this last pic only got 2/4?"*). `split_merged` now also cuts such a
  word into runs that are each a name exactly (`_partition_chars`). Test: `test_two_labels_read_as_one_word_are_split`.
- (2026-12-16) **A whole row of the same item reads as one word too**, with the name cut short to fit its tile:
  "ToothpastToothpastToothpastToothpast" lost 7 of 18 toothpastes (Trey: *"why would it have issues recognizin the
  same item again and again"*). A piece may now be a cut-short name (`NameIndex.is_piece`): at least 5 letters, at
  least 80% of the name, and only ONE item it could be. The game drops a letter or two (Toothpast, Humpbac: 86-90%);
  the lookup's looser 60% made "WEAPON BOX" a Stolen weapon case and "USP .45 Tactical" a magazine. Up to 10 pieces,
  one per tile across a row. On 60 saved scans: 20 more real items found, one false one gone, nothing real lost.
  Test: `test_a_row_of_the_same_cut_short_name_is_split_tile_by_tile`.

## Safe and light
Reads pixels of your own screen only (what a screenshot tool does); nothing touches the game. Hotkeys are
registered with Windows so the game never receives them. Idle between scans; a scan is ~2-7 s on two threads at
below-normal priority. The panel is invisible for the instant of the screenshot and never takes focus from the game.

## Known limits
- Needs the game's item names shown (the default). With names off it falls back to picture-only matching.
- Weapons with mods: identified by name; their flea price is for builds. Ambiguous short names ("APB" = pistol and stock)
  can pick the wrong one.
- No price = not on the flea / no trader value in the feed → double-click to enter your own.
- Tested at 1080p / 100% UI scale, borderless. Not yet tested: pressing the real hotkeys during a raid.
- **Look-alike twins:** some items print the same label with a pixel-identical icon (the Secure, Encrypted and Decrypted
  flash drives). The scan cannot tell them apart, so it takes the one the market trades most and the row says
  "same picture and label as ...". Double-click to price it yourself if yours is the other one.
- **Open windows:** a window's title ("LBT-1476A", "BlackRock") is not counted - it names the container you opened, not
  an item in view. Scan the container's own tile in your stash to count it.
- **Items newer than the game files** (the "YMXC" thermos, "Tigzresq", 2026-11-27) are not in the item list at all and
  cannot be recognised until the SPT data catches up. Rebuild the name list after a game update (see above).
- **OCR misses:** in the parts list the RTM Pillau read as "Pmau" and the Stark SE-5's name was not read at all, so those
  two are still missed there (2026-12-14).

How labels are read (2026-11-27 fixes): the game font makes the OCR read i as l ("Sait", "Nalls", "Pllers", "H202"), so
look-alike letters are folded before lookup; names that differ only in capitals ("CAT" tourniquet vs "Cat" figurine)
are told apart by the capitals; an equipped-slot reading must clearly beat the normal grid placement before it can
resize an item; a picture-only guess is dropped when the tile's own label names something else; and a group of the
same item is only unsure when every copy is.

(2026-12-16) **A picture match with no label read gets its own tile read again before it is called an empty slot.**
Trey: *"the scanner missed 2-3 items completely"*. Toilet paper matched its picture at 0.995, but reading the whole
selected area skipped its tiny "TP" label, so the no-label-no-item rule threw it away; read alone at 3x the strip says
"TP". Only picture matches of 0.88 or better are re-read, so empty slots still never count. The same scan read the
screwdriver's "Scdr." as "Sedr." at every size, so c and e now fold together like i and l. Rechecked on the last 60
saved scans: 10 gained items (14 in all: toilet paper in five, a radiator helix, F-1 grenade, hard drive, sodium
bicarbonate...), every one checked by eye as real, and none lost anything. Pinned in `test_labels.py`.

(2026-12-17) **Big dragged boxes miss nothing readable either.** Trey, on a 1216x821 box over a rig, a crate and three
bags: *"look at my last picture and see if your current fix fixes that"*. It did not; five more causes, all fixed:
- The picture back-up was skipped on any box over 1100x800. Now it is skipped only when the box is most of the screen
  (over 70%). Costs about 4 s on a box that size.
- The back-up looked at no more than 60 squares of a size; a box holding ~80 one-square items lost some. Now the cap
  grows with the box.
- Digits-only names ("42" tea, and 18 more like "553", "1911") look like stack counts, so they were thrown away. Now one
  counts when it is exactly the short name of the item the picture matched.
- Accented and Cyrillic letters were dropped from names, so "Pâté" became "pt" (pistol ammo). Accents and Cyrillic
  look-alikes (the "С-1" keycard, "ТТ" ammo packs) now become plain Latin first.
- The read of a whole area skipped a perfectly clear "F-1", whose picture no longer matches the game's art. Every
  one-square tile nothing claimed, with pale text in its name strip, now has that strip read alone: cut to the
  right-aligned text, recognition only, about 0.02 s a tile.
A re-read label must name the very item the picture matched (a pale bit of icon may add a letter: "OTP", "6Salewa").
Never trim a label blind: "P226 FDE" cut to "FDE" and trimmed to "DE" named a Desert Eagle magazine. On the last 60
saved scans: 106 items gained, each checked by eye as real; the 5 "losses" were all old mistakes now corrected (an M60
bipod that is an M600 mount, a tan grip that is black, a Ronin drawn over four items). Still missed: labels the game's
top bar cuts in half when a container is scrolled under it ("Nuts" read "SION"): scroll it into view.

Every scan saves the screenshot, the marked copy and the raw result under `cache/scans/`.
Tests: `python test_hotkeys.py`, `python test_panel.py`, `python test_tally.py`, `python test_labels.py`, `python test_flea.py`, `python test_pricing.py`, `python test_modrank.py`.

## Trader pays more: cyan (2026-12-10)
When a trader's best price beats the flea price, the screenshot box gets a cyan outer frame and the row's text is cyan
(list and tally). No words: Trey wanted a visual difference only. The row still values at the flea price.

## Dog tags: priced by level (2026-12-16)
A dog tag cannot be sold on the flea market (every tag in the game data says so; the feed carries none), so its value
is what Therapist pays: **roubles per level of the dead PMC × that level**. Rates from the EFT wiki's Dogtag page:
459 a level, Prestige 1 535.5, Prestige 2 561, Prestige 3 586.5, Prestige 4-6 612. The game server's own rule is the
same shape (`worth *= Dogtag.Level`). Trey: *"they scale linearly, i think, with level"*. `dogtags.py`.
- The tag's label is the dead player's NAME, so tags are found by picture. The **level is read from the bottom-left**
  of the tile (one OCR pass, like money stack counts). Unread = "level not read", no price.
- BEAR or USEC and the tag's style do not matter (Trey). The **Prestige tier is used where the picture shows it**;
  when a close runner-up picture (within 0.02) is another tier, the lower one is used.
- One row per level and tier ("Dog tag, level 55, Prestige 1"). **Your own tag** in the gear slot (it prints your
  faction, "BEAR", and no level) is left out.
- Checked on 8 tags in 6 saved scans: every level read right. Test: `test_dogtags.py`.
- **Confirmed against Therapist's own PvE sell window** (2026-12-16): all seven tags in it matched to the rouble,
  Prestige 2 included (37 × 561 = 20,757). The game rounds DOWN (21 × 535.5 = 11,245.5 pays 11,245).
- **Trader windows** print each tile's PRICE at the top-LEFT ("P 16065") and no name, so a picture match there had no
  label and every tag was dropped (Trey: *"it didnt recognize any of them"*). A rouble/dollar/euro price tag at a tile's
  top-left now counts as proof that something is there (`TRADER_PRICE` in `labels.py`).

## Thin flea samples: cheapest listing, marked ~ (2026-12-13)
When the feed's sample saw `THIN_OFFERS` (10) or fewer offers, there are too few to find where the cheap offers cluster
(a SCAR rail read 71k off 10 offers when it sold for 29k). Trey's call: price it at the **cheapest listing** and show it
is rough. The value in the list and the tally gets a `~` in front, the screenshot number gets a `~` after it, and the box
is dashed (one pixel, just inside the square so neighbouring dashes never share a line; 2026-12-14). A price you read off the flea screen yourself, or set by hand, is never thin. About half of PVE items sit at 10
offers or fewer (2026-12-13: median 10); for those the cheapest is a median 0-17% under the smart price.

## Mod ranks: S+, then S to D in thirds (S, S-, A+, A, A- ... D-), then F; shown as rank / true rank (2026-12-10)
Every weapon mod whose worth is its ergonomics and recoil (stocks, handguards, grips, muzzle devices, receivers,
mounts, barrels...) gets a rank in the bottom-right corner of its box, in the list and in the tally (sortable).
Magazines, sights, lights and bipods are not ranked: their worth is capacity, optics or modes. **Economic only**
(Trey, 2026-12-10): quests and the hideout play no part.
- (2026-12-14) **Stats come from the live game, and the same stats on the same guns give the same rank.** The data
  branch was `4.1x-dev`, which still had the pre-rework numbers (an AK battle grip at +12 ergonomics; the game shows
  +3), so two parts with identical stats in Trey's screenshot ranked A and D. It is now `5.0x-dev`, checked against the
  wiki; `test_stats_are_the_live_games` fails if the data goes stale again. Parts with the same stats on DIFFERENT guns
  can still differ by a letter (the AR-15 has more +5 and +6 grips than the AK). His round 1 and 3 letters judged the old
  numbers, so the agreement tests run on those (`rank_training_pool.json`), and any new ranking sheet must show live stats.
- (2026-12-14) **The stat rank is for the guns a part fits.** Trey: *"if a grip matches pistols, i want the rank to be
  for PISTOLS"*. Parts that fit many guns (about 30 foregrips) still compare with each other; 10 pistol grips are never
  compared with shotgun grips. His round-1 sheet mixed guns only to feed the formula.
- (2026-12-16) **A rail counts as part of what it is bolted to.** Trey: *"top row items have identical stats why are
  they ranked different?"* The Magpul AFG (Picatinny) and AFG M-LOK are both +8 ergonomics and go on the same
  handguards, but M-LOK foregrips were only compared with the 8 other M-LOK foregrips, so the M-LOK one was an S and
  the rail one a B. Now a part on a rail also fits the rail's host, so M-LOK, KeyMod and Picatinny parts for one
  handguard are peers (all three AFGs are B). Rails themselves keep their own peers. It moved 55 of 1,710 ranks; every
  one of his hand-ranked stocks that moved went toward his own letter (DS150, PRS, MOE, B5, Hera CQR).
  Rebuild the ranks with `python modrank.py` after changing the formula. Comparing across a whole gun instead was tried
  and rejected: it moved 414 ranks, because adapters let one gun reach almost everything.
- (2026-12-16) **Grades come in thirds (+ and -), and a group is measured against its own spread.** Trey, on a scan of
  16 stocks where the AR-15 ones were all B: *"lower ar stock ratings down: anything like #16, 8,- move to C / anything
  like 6, anything that is a B basically, 11 ergo, change to B- ... for ALL mods, we want a more even spread of what
  belongs where. If nothing belongs in F, then what's the point of 100 B's ... it IS possible, maybe like in the stocks
  as example, to not have any objectively 'bad' stocks."* Two causes: whole letters only, and "behind the best" was
  measured in the spread of EVERY stock in the game, so a letter was about 7 points wide and 30 of the 42 AR-15 stocks
  fell in one letter. Now the distance is measured in the peer group's own spread (never under half the type's, so near
  twins are not stretched across the scale), and the grade is rounded to a third of a letter. A group with no bad
  parts still gets no F. His six calls now land within a third: DS150, Slim Line and CTR B-, GL-CORE B (he said B-),
  MOE C+ (he said C), M4SS C; nothing in that scan is below C-. Grades across all 1,710 mods use every + and - step and
  no single grade holds more than 12%. `test_his_ar_stock_calls_and_a_real_spread` pins it; round 3 stays 24 of 25
  within a letter and round 1 rose from 29 to 31 of 38. A third-letter grade keeps its third when the true rank drops
  it (B- at 5x a cheaper part's price is C-).
- (2026-12-14) **Ranks come from a reasoned formula built on his notes, not a flat weighting.** Trey: *"You are meant to
  translate all of this into a SMART algorithim."* The whole formula, and which note drives each part of it, is the
  top of `modrank.py`. In short:
  - **Points** = ergonomics + 0.58 x recoil reduction (ergonomics first; his notes put the trade between 0.5 and 0.67:
    "-2 ergo is not worth +3 recoil", and on the USP slides "the 1 ergo does NOT out weigh the recoil decrease").
    Muzzle devices and suppressors are recoil devices: 1.5 x recoil. Being linear, a part with dreadful ergonomics and
    great recoil is **niche** and never ranks high.
  - **Grade** = how far its points sit behind the best part for the same gun, in that group's own spread (never under
    half its type's normal spread), blended 60/40 with where it sits in the whole type, so the best part of a weak group
    is not an S (the Saiga-9 brake). The only part for a gun is judged on its type. Rounded to a third of a letter.
  - **Purpose:** the best recoil reducer for a gun is never below A-, unless its ergonomics make it niche.
  - **Adapters** (stock adapters, buffer tubes, thread adapters: parts that pass a slot through and do little
    themselves) are ranked only against adapters, never against the stocks they carry; the only adapter for a gun is
    at least A-.
  - (2026-12-14) **Unlocks are worth two letters.** Trey: a Glock thread adapter *"would be worth +2 letter grades.
    so let's start with that as an assumption on other parts that are similar."* Found from the game's slot tree, gun
    by gun: a part that opens a way to a suppressor or a stock, where that slot cannot take one directly and only a few
    of its parts can (three at most, 60% at most). On the Glock 17 that is the three threaded barrels (Double Diamond,
    Lone Wolf AlphaWolf, SAI); the two stock barrels cannot take a suppressor. 17 parts in all, mostly threaded barrels.
  - (2026-12-14) **Barrels: amazing (S), good (B) or sucks (D), nothing finer.** Trey: *"barrels should not be ranked only
    on ergo/recoil ... mostly we want to see if a barrel sucks, is good, or is amazing."* Against the other barrels for
    the same gun: ergonomics 30%, bullet speed 25%, accuracy 25%, recoil 10%, wear and heat 5% each (`BARREL_STATS`).
  - Checked by `test_modrank.py` against both of his sheets (`rank_training.json`): round 3, ranked gun by gun, 24 of
    25 within one letter; round 1, ranked across guns, 31 of 38.
- **Rank vs all guns** (2026-12-14): kept for every mod. *Settings → Also show each mod's rank against ALL guns* adds it
  after the normal rank, `A/B (C)`, in the list, the tally and the screenshot. Off by default.
- **True rank** (Trey, 2026-12-14): compared only with the SAME type of part that fits the SAME gun (shares a slot;
  an AR-15 muzzle is never compared with a shotgun's; adapters only with adapters), is cheaper, and is at most two
  letters worse. Every 4x an alternative's price costs a letter, two at most, and against a worse alternative it never
  falls below that alternative's letter. His example: an S+ at 1,000,000 among A's at 100,000 is an S. The step is a
  price RATIO, never a fixed ruble amount.
- Bug fixed 2026-12-14: one build-slot entry in the game files accepts every item, which made every part "fit" every
  gun, so the true rank compared an AK brake with a 1,000-rouble 9mm one. Only mod-class filters count now.
- **S+** is a whole type's single best item, well past its top, or a pin. Pins (`PINS` in `modrank.py`) are for parts
  whose worth is what they enable: the AA-12 stock (S+) and the RE-SCAR stock adapter (A).
- To re-tune: Trey ranks more items, add them to `rank_training.json` (round 1 uses 1-10, round 3 letters with + and -),
  rebuild with `python modrank.py`, and keep `test_modrank.py` green.

## Setting your own price - and saying WHY
Double-click any row. Under the price box, **Why this price?** lets you tag it. Tick **Barter item** (and,
optionally, what it trades for - e.g. *Propital*) and the list shows `your price - barter: Propital`. Leave it
blank and it is just your price (it was missing, or you think it's more accurate). More reasons are one line in
`PRICE_REASONS` at the top of `panel.py`.

## Which flea price
(2026-12-16) The price cache (`cache/prices_*.json`) is written to a temp file and swapped in whole, and a garbled
copy is downloaded again instead of crashing: two programs refreshing at once had left a file ending in a stray `}`.
**Settings → Which flea price**: *Lowest listing* (default), *Average*, or *Halfway*. The average follows what sellers
ask, so a few absurd listings drag it up (a Toolset: ~170k average vs ~35k cheapest); the lowest listing is nearer a real
sale. Your own prices and trader prices are unaffected. The price dialog shows both numbers.
- (2026-12-16) **When the feed's newest check of an item saw no offers, the price comes from its last check that did**
  (`_priced_sample` in `prices.py`), and the row says how old that price is. Before this, herring showed only its trader
  price (Trey: *"herring used to be worth a TON"*); 1,317 items were hit at once. Same rule on the website: `PRICES.md`.

## Real prices from the in-game flea market
The feed is sampled by a third party about hourly (and sometimes sees few offers), so it is never live. When a scan
lands on the **flea market offer list** it reads the offers instead of inventory items: item name, "Total N", price per
item - builds the same cheapest-offers ladder, applies the smart estimate and remembers it with the time
(`cache/learned_prices.json`). A reading is used only while it is **newer than the feed's own sample** for that item.
Tips: sort by **Price (ascending)** so the visible rows are the cheapest; any scan hotkey works (the list is detected by
its PURCHASE buttons). Items you check this way stay accurate; you don't need to do all of them - the list flags prices that
are old ("price 84 min old") or thin ("only 8 offers seen") so you know which are worth a look.
A scan that recognises nothing now keeps its screenshot (`cache/scans/*-unrecognised.png`).

## Nicknames
Click an item's **name** in the list to rename it (Enter saves, Esc cancels, empty removes it). A nickname only changes
what this list shows - the official name is untouched. They are stored as plain JSON keyed by the item's BSG id in
`src/pages/eftShopping/data/itemNicknames.json`, inside the EFT Shopping site, so the site can import the same file
later. (It only reaches the live site once that file is committed and pushed.) Columns are `#`, item, rank, value,
then **per slot** as the rightmost column (bag mode adds qty before value and total after it); there is no Size column.
(2026-12-16) Per slot is always the rightmost column of the scan list, in both views; a test pins it.
