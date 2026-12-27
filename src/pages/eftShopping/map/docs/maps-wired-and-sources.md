<!-- Moved word for word from `CLAUDE.md` on 2026-12-25 (200-line rule). Read when the work touches it. -->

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
  committed Pro snapshots are the last good copies; `eft-fetch-map-markers.mjs` now refuses to overwrite a map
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
  `npm run eft:gamespots` (`scripts/eft-build-game-spots.mjs`, `map/eftGameSpots.js`) converts them onto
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
  `eft-fetch-map-markers.mjs` now does exactly that (headless Chromium, ~3 s; every mapgenie.io request goes out from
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
