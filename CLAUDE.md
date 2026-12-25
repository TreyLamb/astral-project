# CLAUDE.md: Astral Project (the website)

Loads every session in this repo. **Hard limit: 100 lines (a test enforces it).** No CLAUDE.md or SKILL.md anywhere passes
200 lines (Trey, 2026-12-25; `tests/claudeMdLimits.test.js`): one that reaches it means stopping to talk with him about
re-organizing it, never trimming it silently or raising the limit. A rule about one tool lives in that
tool's own folder and loads only when work touches it. Backstories live in `LESSONS.md` files that never load by
themselves. How to work with Trey in any repo: the global `C:\Users\Trey\.claude\CLAUDE.md`.
Read `PROJECT.md` (what the site is for) and `STATE.md` (RESUME HERE, active work, questions) first.

## Protected (never move, rename, reformat or clean; `tests/protectedPaths.test.js` enforces it)
- `pokemonOg/`, `src/pages/pokeredPage/`, `public/pokered/`, `tools/extract-pokered.cjs`: game files (Trey, 2026-12-22).
  A deliberate change to one needs Trey's yes, then `npm run protected:stamp` (2026-12-25).

## Where things live
| If the work is about | Read this (it loads when you work in that folder) |
|---|---|
| Escape from Tarkov: hideout, crafts, quests, barters, prices, loops | `src/pages/eftShopping/CLAUDE.md` |
| The EFT raid map: markers, routes, basemaps, BTR stops, Leaflet | `src/pages/eftShopping/map/CLAUDE.md` |
| AFOQT, any quiz, test, drill or question engine | `src/pages/knowledgeBase/CLAUDE.md` (quiz rules are in it) |
| Course material, school dashboards, calendar, ROTC schedule | `src/pages/knowledgeBase/courses/CLAUDE.md` + the `chief-of-staff` skill |
| Fitness tracker, running plan, the calendar | `src/pages/fitnessTracker/CLAUDE.md` |
| Transcript / GPA tool | `src/pages/transcriptTool/CLAUDE.md` |
| BashMon, GitMon (branching: red and blue branches) | `src/pages/bashmon/CLAUDE.md` |
| Pokered, PogoFilters, ShelfDB | the `CLAUDE.md` in each folder |
| Error boundaries (every page has one; do not remove) | `src/components/errors/CLAUDE.md` |
| Page layout and UI | `webdesign.md` (read before any layout work) |
| Games / new features and scope | `gamedesign.md` / `featuredesign.md` |
| Question generators (any subtest or course engine) | the `question-engine-quality` skill, first |
| Stack, new-page steps, standalone tools, routes, nav registry, key files | `docs/WEBSITE-REFERENCE.md` |
| Deploys, Vercel, env vars, serverless `api/`, the login manifest | `docs/OPS.md` |
| Which project is in what state, what is waiting on Trey | Drive `_Orchestrator\PORTFOLIO.md` (the `orchestrator` skill) |
| Planning, deadlines, "what is due" | the `chief-of-staff` skill |
| Why a rule exists (the history) | the `LESSONS.md` next to the rule's file |
| How Trey wants things done, by topic | `PREFERENCES.md` is only a map to the file that holds each rule |

## When Trey corrects you or says how he wants something
Fix it, then write the general rule as ONE dated line in the file that owns that area (table above), and put the story
behind it in that area's `LESSONS.md`. A rule goes in this root file only if it applies to the whole website. Enforce it in
code or a test where you can. Say in your reply which file got the rule.

## Rules for the whole website
- **Reuse before build.** Find the existing version first (repo, git history, his Drive), extend it, never fork a second
  one; sibling features match. (2026-12-18) Something community sites already have (a quest tree) starts from their
  open-source code, permissive licence credited in a comment, with ours built on top. Shared pieces to use:
  | Need | Use |
  |---|---|
  | A quiz, drill or test | the shared runner `src/pages/knowledgeBase/quiz/QuizRunner.jsx`; features come from `quiz/quizDefaults.js`, a quiz names only its overrides (2026-12-20) |
  | A flashcard deck | `src/shared/FlipDeck.jsx` |
  | Text to speech | `src/lib/ttsEngine.js` + `ttsCache.js` |
  | A battle screen (games) | `src/shared/GameBattle.jsx` |
  | Error handling for a risky panel | `src/components/errors/Boundary.jsx` |
  | A tool's own top bar | `src/components/HubLink.jsx` + `OWN_TOPBAR_ROUTES` in `Navbar.jsx` |
  | A nav entry / Home card | one entry in `src/siteLinks.js` |
  | Random numbers, shuffles, spaced queues | `src/pages/knowledgeBase/engine/` (`rng.js`, `queue.js`, `selection.js`, `cycle.js`) |
  | localStorage + Firestore sync | the per-sub-app storage module pattern (`mymdbStorage.js`, `rotcStore.jsx`) |
- **New page = 5 steps** (full text in `docs/WEBSITE-REFERENCE.md`): `Name.jsx` + `Name.css` in `src/pages/`; import and
  `<Route>` in `src/App.jsx`; ONE entry in `src/siteLinks.js` (gives the navbar item and the Home card); a page with its
  own top bar puts `<HubLink />` first and is added to `OWN_TOPBAR_ROUTES` in `Navbar.jsx` (both or neither); tools named
  by an abbreviation use an UPPERCASE `caseSensitive` route listed in `src/routeAliases.js`.
- **CSS:** one scoped CSS file per page; a sub-app prefixes every class (mymdb `mdb-`, RS Market `rs-`); global styles only
  in `src/index.css` and `src/App.css`.
- **One thing, one name** (Trey, 2026-12-25): no two features with near-identical names, and a folder, its entry file, its
  route and its nav name all say the same thing. Rename the label and the folder, never a storage key or Firestore path;
  old routes redirect through `src/routeAliases.js`. Story: `LESSONS.md`.
- **Never edit** `dist/` or `node_modules/`. `public/` is served byte for byte (standalone tools, plain `<a href>`).
- Windows resolves imports case-insensitively: never two files in one folder whose names differ only by case.
## Code style preferences
- No unnecessary abstractions. If something is used once, don't extract it.
- No comments explaining what code does. Only comments for non-obvious WHY.
- No error handling for things that can't fail internally.
- Keep CSS scoped — never reach outside a component's own file.

## 🧭 Trey's background sets the pitch, never the limit (2026-11-30)
Trey has an automation background, so pitch technical explanations at that level, but never let it narrow what a project could become. He has no background in engineering, physics, space science, art, hair styling or most other fields, and that must never limit which options get considered: research the field like a professional and bring him the full range.

## 🗂️ This repo is the WEBSITE, not a database (Trey, 2026-11-18)
*"We've started using astral project as a database and it's not for that."* Website code and the data a page renders
live here. Documents go to Google Drive. **Everything else (capture/automation tools, form fillers, personal data,
one-off ops scripts) goes to the private ops repo `TreyLamb/trey-ops`** (`C:\Projects\trey-ops`); its README
has the layout and the list of scripts still to move out of here. A new script that does not ship with the site starts
there.

---

## Recurring checks (do silently; speak only if something needs doing)
- **Vercel storage:** read `VERCEL-DEPLOYMENTS.md` `Last checked`. Under 2 days: do nothing. Older: `npm run vercel:prune --
  --status`, then `npm run vercel:prune`. **Never run `vercel remove <project-name>`** (it deletes the whole project).
- **PC settings:** `PC-SETTINGS.md` `Last checked` under 7 days: do nothing; older: run its checks and re-stamp it.
- **A side branch may be pushed without asking; `main` (it deploys live to Vercel) only when Trey says so** (2026-12-21). Verify on the live site before saying it works.
- Tool output may be minimally filtered by `AiCompressionAssist/` (a dev tool; skip it in full-repo scans).
