<!-- Moved word for word from `CLAUDE.md` on 2026-12-25 (200-line rule). Read when the work touches it. -->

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
  the same contract `eft-fetch-quests.mjs` has.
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
map broken again. `eft-fetch-map-markers.mjs` now carries any `tiles.pinnedVersion` from the committed file into the new
one, and `eftMapSource.test.js` fails if Ground Zero leaves v1.

🔴 **A refresh never overwrites a committed map (Trey, 2026-11-29: "we should be referencing their changes first and
if its worth REPLACING the map completely then yes do it, but not blindly replacing").** `npm run eft:markers` now
writes to `.cache/eft-map-incoming/` (gitignored) and prints, per map, what would change (`map/eftMarkerDiff.js`,
tested): basemap version, markers added / removed / moved / renamed, categories, and a loud line when a map would be
emptied. Read it, open the map if the basemap changed, then `npm run eft:markers -- --apply <map>... [assets]`.
⚠️ **Open: the basemap images themselves are still hot-linked from mapgenie's CDN.** If they block, delete or change
them, our maps go blank. A full copy is ~70-220 MB per map (~1.5-2 GB for all 13, measured 2026-11-29 at z12 and
extrapolated); where to keep it is Trey's decision (asked 2026-11-29).
2026-11-30, Trey: *"Our whole site should be as independent as possible for the things we can control"* (and the
hot-linking was an oversight that should have been raised earlier). The plan, plus the list of everything else the live site
loads from outside (item pictures, voice models, Tesseract, Pyodide, sprites, fonts), is in Drive
`_StoragePlan/Cloudflare-Site-Independence-Plan.md`: one PMTiles file per map in Cloudflare R2 behind a free Worker (the
Worker's free daily cap keeps reads under R2's free tier). Cloudflare Pages does NOT fit: 20,000 files per free site, and the
tiles run to hundreds of thousands. Waiting on Trey's Cloudflare sign-up.
**Our copy exists now: `npm run eft:tiles [-- <map>...]`** (`scripts/eft-backup-tiles.mjs`) crawls each map's pyramid into
`.cache/eft-tiles/<map>.mbtiles` (gitignored, resumable) and copies it to Drive `_SiteBackups/eft-map-tiles/`. mapgenie pads
every map to a full square with ONE repeated filler image (73% of Icebreaker's tiles) and every child of a filler tile is filler
(checked: 15,712 of 15,712), so the crawl stops under filler and stores the filler image in the archive's metadata
(`filler_base64`); whatever serves the archive must answer a missing tile with it. Re-run after an approved basemap change.
All 12 maps were backed up 2026-11-30: about 2.0 GB, about 152,000 tiles, about 2 hours at 6 requests in flight; Reserve
(579 MB) and the Lab (550 MB) are most of it. The crawl also found that **Shoreline and the Lab declare z16 but serve none of
it** (every z16 tile answers 403), so full zoom drew blank squares. `tiles.nativeMaxZoom` (15 on both) feeds Leaflet's
`maxNativeZoom`, and `eft-fetch-map-markers.mjs` measures it on every refresh (`nativeMaxZoom()`) instead of trusting the
range mapgenie declares.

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
