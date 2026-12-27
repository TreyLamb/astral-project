# Astral project: state

**Purpose:** where work on the website stands right now, so any session can pick it up. What the site is for lives in
`PROJECT.md`; how to work on the code lives in `CLAUDE.md`. The summary below stays under 30 lines.

## RESUME HERE (updated 2026-12-27, by cloud)
- Project #4, the front end refactor, is on branch `claude/project-thread-vo94pv`. It is built on top of
  `claude/project-thread-op6ggf` (CLAUDE.md trims) and has `claude/project-thread-ncn0i3` (EFT data docs) merged in.
  The plan is `astral-refactor/PLAN.md` in the multiproject-plan channel's shared folder.
- Done: phase 0 guardrails; 6 AFROTC PDFs linked to their source copies; folder renames to camelCase; routes renamed
  (`/code-trials`, `/planning-sheet`, `/POGO-RAIDS`); TKB Subjects are now Decks; Lexicon merged into Vocab Vault;
  shared code in `src/shared/`, `src/lib/`, `tests/`; every CLAUDE.md and SKILL.md under 200 lines.
- Also done: `src/data/` moved into page folders, 61 scripts renamed, phase 1 lazy routes (first-visit bundle 16.2M -> 616K;
  `/TKB` 8.2M -> 748K, AFOQT and courses load when opened). Phase 2 done 2026-12-27: dead files and 77 unused
  functions deleted, `export` dropped from 197 own-file-only ones; unsure items kept (`astral-refactor/DELETIONS.md`).
  Phase 3 is a list only (`docs/move-later.md`, Trey 2026-12-27: nothing moves now).
- Project #2 (the look): Trey picked "Clean dark" (2026-12-27). Shared tokens `--ap-*` in `src/index.css`; on every EFT
  tab but the map (Sell has a side rail and a "Show a sample stash" button) and Home (card grid). QA Tracker stays as it
  was (Trey 2026-12-27: "leave qa skills tracker format alone completely"). Waits for Trey's review of the EFT tabs.

## Questions waiting on Trey
- AFROTC PDFs: 6 files (39.9M) wait for Firebase Storage, which needs the Firebase project on the Blaze plan. Then
  `npm run afrotc:pdfs-upload -- --go`.
- `.vercelignore` made the Vercel preview fail; it needs the Vercel build log before it comes back.

## Baseline before #4 (2026-12-25, `vite build`)
- `dist/` 158M: `public/` copy about 100M, `dist/assets/` 59M.
- Main bundle `index-*.js` 16.2M (4.5M gzipped), loaded on every first visit, because no route is lazy-loaded.
- `npm run lint:unused`: 13 unused files, 179 unused exports.

## Back burner
- Moving the calendar out of MyFitnessTracker. Trey, 2026-12-26: "its a workout calendar not an everything calendar",
  and the move is a big change for no reason right now. MFT stays as it is.
- Move the remaining quiz screens onto the shared runner (with project #2, the look).

## Change log
- 2026-12-25: phase 0, AFROTC PDF links, renames, shared-code homes, 200-line split (see git log on the branch).
