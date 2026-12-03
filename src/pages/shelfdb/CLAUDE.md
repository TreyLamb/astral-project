# CLAUDE.md: ShelfDB (`/shelfdb`)

Local store price history ("SteamDB for groceries and auto parts") for Trey's stores around Orem, UT. The root
`CLAUDE.md` still applies on top of this.

## 🧭 Trey's background sets the pitch, never the limit (2026-11-30)
Trey has an automation background, so pitch technical explanations at that level, but never let it narrow what a project could become. He has no background in engineering, physics, space science, art, hair styling or most other fields, and that must never limit which options get considered: research the field like a professional and bring him the full range.

1. **Read `PROJECT.md` first, every time.** It is the plan, the requirement checklist (R1-R30), the decisions waiting on
   Trey (D1-D10) and the binding rules (its section 10). Update its section 0 and change log when you stop.
2. `RESEARCH.md` has what already exists and every candidate data source. Don't re-research what it settles. Extend it.
3. **Never hand-type a price** into the repo or database. A price is a dated, sourced observation. `data/catalog.test.js`
   keeps the catalog price-free.
4. Unit prices only via `engine/units.js`; history math only via `engine/priceStats.js`. Both are pure and tested:
   `npx vitest run src/pages/shelfdb` (run from PowerShell; bash on the lowercase `c:` path breaks vitest's config).
5. CSS prefix `sdb-`. Sub-app routes live in `ShelfDbApp.jsx`.
6. Observations go to Firestore, not committed files (this repo is the website, not a database). Collector scripts that
   don't run as an `api/` function go in `trey-ops` (decision D5).
