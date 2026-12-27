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

## Read when the work touches it (moved out 2026-12-25 to keep this file under 200 lines)
| File | Covers |
|---|---|
| `docs/keys-markers-search-quests.md` | 🔑 EFT key locations: mapgenie already had them — do NOT transcribe a community map image; The drawing: a key in clear space with a leader, not a pin on the door; 🔴 Marker tooltips are FORMATTED now — never inject `marker.desc` raw again; 🔎 Map search reaches every marker, and knows renamed quests (2026-11-27); 🗺️ Ground Zero's basemap is PINNED to default-v1, and the fetch script keeps it (2026-11-29); 🧭 Quests on more than one map (2026-11-29); 📍 Your own markers = waypoints with a category (2026-11-29); 🗺️ "My quests" layer: paste a quest-list screenshot, flip the map to just those spots (2026-11-27) |
| `docs/maps-wired-and-sources.md` | ℹ️ EFT maps: 12 of 13 are wired; 5 of those are rebuilt, not scraped; Map reference sites (Trey's, 2026-08-16 — also in `EftShoppingPlan.md`) |
| `docs/btr-stops.md` | ℹ️ EFT map: BTR stops are drawn as NAMES, not pins — a deliberate override |
