# CLAUDE.md: EFT raid map (`/EFTsh/map`)

Loads when work touches `src/pages/eftShopping/map/`. Hideout, crafts, quests and prices: `../CLAUDE.md`.

<!-- Moved word for word from the old root CLAUDE.md on 2026-12-02. Rules first; history in LESSONS.md. -->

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
2026-11-30, Trey: *"Our whole site should be as independent as possible for the things we can control"* (and the
hot-linking was an oversight that should have been raised earlier). The plan, plus the list of everything else the live site
loads from outside (item pictures, voice models, Tesseract, Pyodide, sprites, fonts), is in Drive
`_StoragePlan/Cloudflare-Site-Independence-Plan.md`: one PMTiles file per map in Cloudflare R2 behind a free Worker (the
Worker's free daily cap keeps reads under R2's free tier). Cloudflare Pages does NOT fit: 20,000 files per free site, and the
tiles run to hundreds of thousands. Waiting on Trey's Cloudflare sign-up.
**Our copy exists now: `npm run eft:tiles [-- <map>...]`** (`scripts/backupEftTiles.mjs`) crawls each map's pyramid into
`.cache/eft-tiles/<map>.mbtiles` (gitignored, resumable) and copies it to Drive `_SiteBackups/eft-map-tiles/`. mapgenie pads
every map to a full square with ONE repeated filler image (73% of Icebreaker's tiles) and every child of a filler tile is filler
(checked: 15,712 of 15,712), so the crawl stops under filler and stores the filler image in the archive's metadata
(`filler_base64`); whatever serves the archive must answer a missing tile with it. Re-run after an approved basemap change.
All 12 maps were backed up 2026-11-30: about 2.0 GB, about 152,000 tiles, about 2 hours at 6 requests in flight; Reserve
(579 MB) and the Lab (550 MB) are most of it. The crawl also found that **Shoreline and the Lab declare z16 but serve none of
it** (every z16 tile answers 403), so full zoom drew blank squares. `tiles.nativeMaxZoom` (15 on both) feeds Leaflet's
`maxNativeZoom`, and `fetchEftMapMarkers.mjs` measures it on every refresh (`nativeMaxZoom()`) instead of trusting the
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
- 🔴 **2026-12-16: mapgenie now blocks scripts entirely.** `/api/v1/maps/{id}/data` and, after a few requests, every
  `/tarkov/maps/<slug>` page answer 200 with a "Client Challenge" page (a JavaScript bot check), so `npm run eft:markers`
  fails on all 12 maps through plain `fetch`. 🔴 **A bot check is a step to get past, not a stopping point** (Trey,
  2026-12-16: *"There's no reason not to try and get around it or worst case scenario i can click the button"*): load
  the site in a real browser (Playwright) so the check runs as it would for him; if it needs a click, open a visible
  window and ask him to click it. Never report a source as lost because a script was challenged.
  `fetchEftMapMarkers.mjs` now does exactly that (headless Chromium, ~3 s; every mapgenie.io request goes out from
  inside the page; tiles stay on plain fetch). Same day: the 7 free maps refreshed, only Customs had changed (Gate Near
  Medblock added; RUAF Roadblock dropped by mapgenie but kept, because the game data still lists it). The 5 Pro maps
  still return 0 markers: that is mapgenie's paywall, not the bot check, and reading them needs a Pro account.
- (2026-12-16) **The game renamed "Shared bedroom marked key" to "Substation marked key"** (same item id); its lock is
  ~1.2 km from mapgenie's pre-rework "Shared Bedroom Door" marker, so that door correctly no longer joins to it.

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

---

## Preferences moved here from PREFERENCES.md (2026-12-02)

- (2026-11-24) **Two different things never share one name.** On the EFT map "waypoints and routes are 2 different
  systems": a waypoint is one of his saved pins (My Waypoints); the dots that make up a route are "points". When he
  says a word, answer about the thing the app labels with it, and keep the on-screen text from using one word for two things.

- (2026-11-23) **Opening one panel must never cover, clip or hide another.** Trey, on the EFT map rail: *"if one is open it can
  overlap and cover the filters... it makes it so u HAVE to keep menus closed or else u cant access all ur filters."* In a stacked
  side rail, panels keep their full height (`flex-shrink: 0`) and the RAIL scrolls. A long list keeps a fixed, generous height
  (about 60% of the window) with its own scrollbar, and is never squeezed to make room for other panels (2026-11-24:
  squeezing it to a floor left it *"scrunched"*). Test with every panel open at a short window height before saying done.
  Pinned for the EFT map by `map/eftMapRail.test.js`.

- (2026-11-24) **A map tool shows only what you are working on.** Drawing a zone hid nothing else, so the selected route's
  translucent corridor (wider than the screen when zoomed in) washed the whole map pink. Overlays from another tool stay
  out of the way while one tool is in use.

- (2026-11-27) **A search box searches EVERYTHING the data has, not only what the filters show, and its results stand out.**
  Trey, on the EFT map: every quest location *"should be searchable. They don't need to permanently be ON the map"*, and matches
  get a highlight (cyan glow, same size). A search also finds things under the names he actually uses: current names over a
  source's stale ones (renamed quests), and it tolerates a source's typos. Pinned by `map/eftMapSearch.test.js`.

- (2026-11-27) **A layer or view switch changes only the picture, never his settings.** Trey, on the My quests layer: *"all
  previous settings and everything stay the same, it's just like flipping between layers real fast."* Flipping back must
  restore exactly what was there (filters, zones, routes, pins, view), and a list he builds from a screenshot is easy to
  swap in (paste or pick, add to it, clear it), never a re-upload chore.

- (2026-11-27) **Every item any quest or barter uses is in every item search,** priced or not, in the game's
  name list or not. Trey, after the EFT hideout search could not find the Golden 1GPhone: *"EVERY item used for quest or
  barter should be in our database of items."* A box that says "search any item" must find any item. Pinned by
  `eftHideoutLogic.test.js` (every quest and barter item is in the pool).

- 2026-11-29 (Trey, EFT map routes, restating the spec he gave when the feature was built): **a route has three independent settings and every combination must work.** Inside the route: "Custom" (DEFAULT; the route's own picks, which start as a copy of the map ticks; the map ticks are never changed) or "Map filters". Outside the route: "Hide" (DEFAULT; nothing beyond the corridor) or "Show" (the map as normal). Behind locked doors: "Leave out" (DEFAULT) or "Include". (Defaults set by Trey later the same day: "custom, hide, leave out".) The route switched ON governs the map whether or not it is being edited; OFF releases it. A 0 m corridor still hides the outside. No "minimal"/"maximal" labels, and no "show every category" mode on a route. With no route, the map filters are the source. Opening a route must immediately hide everything outside it. Spec at the top of `map/eftMapFilters.js`; every combination is a test in `eftMapFilters.test.js`.

- 2026-11-29 (Trey: "when i click to add a way point i want it to go the next place i click on the map, not some random place"): **a new map waypoint is placed by the next click on the map**, never dropped at the centre of the view. While its form is open, another click moves it.

- 2026-11-29 (Trey: "i need a quick selection to just show the ones i've chosen"): **the EFT map has a one-click "Pins only" view** in the top bar: only pinned markers, waypoints, zones and routes, with the filter ticks left exactly as they were. A search still shows its hits so he can keep pinning.

- 2026-11-29 (Trey: "Extracts should ALWAYS show regardless of route filter. that's going to be ALWAYS controlled by map filter"): **on the EFT map, extracts (Extraction and Transit) answer to the map filter ticks only.** No route setting (inside, outside, locked doors) and no zone ever hides or shows them. Stairs/ramps ("Transition") are not extracts. Enforced in `eftMapFilters.test.js`.

- 2026-11-29 (Trey: "move the 'my quests' tab towards the bottom ... 'routes' should be immediately below the main filter section"): **EFT map left rail order: Filters, Routes, My waypoints, My quests, Zones, Along route (the route's "what you pass" list), Presets.** (Order revised the same day: "move along route below zones; my quests can go below waypoints".)

- 2026-11-29 (Trey): **a new EFT map route's corridor starts at 100 m** (it was 40 m). Routes he already made keep their own width.

- 2026-11-29 (Trey: "changing the corridor width is affected by ctrl+z ctrl+y. That is NOT SUPPOSED TO HAPPEN"): **undo/redo on the EFT map only walks back drawing** (points, curves, loops, merges, deletes). A route's settings (width, inside/outside/locked, name, colour, on/off) are never changed by Ctrl+Z / Ctrl+Y. Tested in eftMapFilters.test.js.

- 2026-11-29 (Trey: "size down the filters section ... so if i want to see enemies or more i need to scroll down"): **the EFT map's Filters box ends exactly at the bottom of its first group (Loot)**, measured per map; Enemies and the rest are reached by scrolling inside the box, and the panels below stay in view.

- 2026-11-29 (Trey: "if I double click a waypoint I want to be able to edit the name"): **double-clicking a waypoint, on the map or in the My waypoints list, opens its rename form with the name selected.** A double-click anywhere else on the map still zooms.

- 2026-11-29 (Trey: "the route shouldnt be hiding things like mines its in my preset filter. Just make mines always default to on for every filter"): **on the EFT map, mines are on at load on every map** (the one exception to "only what a preset holds auto-selects"), and **like extracts, no route or zone ever hides them**; only the map filter ticks do.

- 2026-11-29 (Trey: "within the routes menu i want a toggle so that when toggled on i can right click icons and they will hide. and then a toggle that will reset all of them or hide them all ... i want a checkbox to see if its on or not for both"): **each EFT map route has two CHECKBOXES**: "Right-click hides icons" (while ticked, a right-click on any icon hides it for that route once the route is done being edited) and "Hide the icons I've right-clicked (N)" (all or nothing; unticking brings them all back without forgetting them), plus "Forget all". The list is saved with the route and undo never touches it; a search still finds a hidden icon so it can be right-clicked back.

- 2026-11-29 (Trey: "i dont want the route to start hiding other icons until it's saved. in editing mode, everything should show as if theres no route filter"): **an EFT map route filters NOTHING while it is open for editing**; the map shows exactly what it would with no route. Pressing **done** (the edit button's other state) or **Save** hands the map to the route; a loaded saved route filters straight away. The corridor count and Along route list still preview what the route will do while editing.

- 2026-11-29 (Trey: "why am i standing in building 1 on lighthouse and there's 2 pc blocks by me but they arent on the map"): **when mapgenie's markers are stale or incomplete, fill the gap from the game's own data** (tarkov.dev's static container list, converted with the measured fit) instead of telling him the source lacks it; added markers say in their tooltip that they come from game data.

- 2026-11-29 (Trey, on route right-click checkboxes that sat only in the edit card while the feature only worked after "done": "You thought this was a good way to implement this?"): **a control lives where its feature works.** Never make him switch modes to reach a setting and switch back to use it, and never ship help text that explains a workaround ("tick this, press done, then..."); if the text needs that, the design is wrong. Checkbox labels read as plain sentence-case text on one line each, never the tracked capitals of a field label.

- 2026-11-29 (Trey: "The amount of text on this now pushes the header away from the bar so the bar looks like it has no meaning"): **a control's label sits directly on the control, on one line.** Notes never go between a label and its slider or input; a mode note goes at the top of the card, one short line, and a note that just restates the label is cut.

- 2026-11-29 (Trey: BTR stops "aren't showing up along my route even though they should"): **anything that is a way to move around or leave the map (extracts, transits, BTR stops) and mines is never hidden by a route or zone**; only its own map filter tick decides. When adding a new category of that kind, add it to `mapOnlyCategories` in MapView the same turn.

- 2026-11-29 (Trey: "guess its time to add a way for me to add my own icons that will be saved into the database permanently"): **on the EFT map, a waypoint given a category is his own marker of that kind**: same icon, follows that category's filter tick, routes, zones and search, saved to his account (users/{uid}/eft_waypoints). Built on the existing waypoints rather than a second kind of user marker. Reachable from the waypoint form, from right-clicking a category in Filters, and from right-clicking any marker of that kind.

- 2026-11-29 (Trey: "it keeps reading this as broadcast part 1" for a Broadcast - Part 2 row): **a part number is a quest's identity, never a detail to fuzz.** Reading a quest name, "Part 2" must match only a 2 right after "Part" (the reader glues it on: "Part2"), and when the number cannot be read at all, say which parts it could be instead of quietly picking Part 1. `eftQuestLayer.test.js` checks every quest in the index reads back as itself, number spaced or glued.

- 2026-11-29 (Trey: "when i right click an icon i want another option to superhighlight it ... bright red ... with the cyan outline. so i can prioritize that icon over all other icons"): **on the EFT map, right-click → Super-highlight recolours that icon bright red (glyph stays white) with the cyan search outline, draws it above every other icon, name and callout, and keeps it on the map whatever the filters say.** Saved per map like pins; cleared from the same menu or Quick erase. Cyan stays the "search / highlight" colour; red is now "this one matters most".

- 2026-11-29 (Trey: "tarkov butcher is a 2 part quest, its just saying its on ground zero instead of listing the 2nd part location which is on streets"): **a quest that runs across maps is listed on every map it touches**, and where this map has no marker for it, the My quests row says what the quest wants done HERE (its objective text), never just the other map's name. Maps come from the objectives (`data/questMaps.json`, `npm run eft:questmaps`), not only the wiki infobox's one map.

- 2026-11-29 (Trey: "Ground zeros map is completely broken ... I thought this was an old bug? or did it never get fixed?"): **a fix to fetched data must survive the next fetch.** A hand decision written only into a generated file is undone by the next re-run; put the guard in the script that writes the file, and add a test that fails if the generated file loses it. (Ground Zero's basemap pin was lost this way on 10-19.)

- 2026-11-29 (Trey: "We should not be default using only mapgenie's maps now. What if they block them? delete them? ... we should be referencing their changes first and if its worth REPLACING the map completely then yes do it, but not blindly replacing"): **no outside source may silently overwrite what we have.** Every refresh of third-party data lands in a holding area with a printed list of what changed, and replaces the committed copy only after review (`eft:markers` does this now). An outside source is never the only copy of something the site depends on; keeping our own copy is the default question to raise.

- 2026-11-29 (Trey: "mapgenie is not the only source we can reference. and you should still be able to guess closely"): **when one alignment or source fails, try other anchors and sources before calling something unplaceable.** And: a spot placed BY HAND (a guess, not data) is an edge case; every time one is added, tell him which spot and why, and mark it as a guess on the map.

- 2026-11-29 (Trey, on Glory to CPSU: "IDC if its even that accurate just mark it as the museum"): **an approximate spot beats no spot.** If the exact point is unknown but the building is known, mark the building (labelled as approximate) rather than saying "no spot on this map".

- 2026-11-29 (Trey: "the quest needle in a haystack is like 6-7 locations and the script only put ONE waypoint down. This is similar to the 'part' fail. this is bad"): **an answer about a quest covers the whole quest, not just what is on screen.** If part of it is elsewhere (another map, another part), say so where he is looking, with the count and a one-click way there. Check a result against the quest's full objective list before showing it, and test it across every quest, not the one he reported.

- 2026-11-30 (Trey: "Our whole site should be as independent as possible for the things we can control." Said after learning the EFT map images still load from mapgenie's servers, which he called an oversight that should have been raised earlier): **the site keeps its own copy of everything it loads that we are allowed to keep.** Before shipping a feature that loads images, data, models or scripts from someone else's server at run time, say so in the report and propose where our copy would live. Live data that only exists upstream (prices) is the exception; a snapshot of it is still kept.
