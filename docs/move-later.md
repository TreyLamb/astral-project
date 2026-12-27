# Files to move out of the website repo later

Listed 2026-12-26 for refactor #4, phase 3. **Nothing here has been moved.** Trey (2026-12-27): "we aren't moving files out
right now ... just mark them in an .md file for later". Each line: path, what it is, where it would go. Before moving one,
update every pointer to it in the same change.

## Notes and plans (would go to Google Drive)
| Path | What it is | Would go to |
|---|---|---|
| `SESSION_HANDOFF_2026-08-04.md` | an agent's hand-off note from August, marked "all work complete" | Drive |
| `asvabMasterStudyGuide.md` | an ASVAB study guide written as a document (76K) | Drive |
| `vocab-calibration.html`, `vocab-calibration.md` | a one-time vocabulary level check and your reply to it | Drive |
| `hopedesign.md` | your notes on training Claude to build games from a short idea | Drive |
| `homeMockups/icon-styles.png` | a picture comparing icon styles for the Home page | Drive |
| `src/pages/Oasis/` | idea notes for Project Oasis (automation ideas); no code | Drive |
| `src/pages/ReceiptScanner/` | idea notes for a receipt scanner; no code | Drive |
| `src/pages/RunningRouteMap/` | idea notes for a running route map; no code | Drive |
| `src/claudeContextCapture/` | a design doc for a Claude context capture tool; nothing built | Drive |
| `src/pages/pokemongames.md` | notes for the Pokémon-style games (BashMon, GitMon) | the bashmon folder's `docs/` |
| `src/pages/antiquityQuest/dashboardchoices/` | 16 mock-up pages and a zip used to pick the scoreboard look; the chosen ones are already built | Drive |
| `src/pages/fitnessTracker/calendar-mockups/` | 10 pictures of proposed calendar changes | Drive |
| `src/pages/eftShopping/items_test_screenshots/` | 6 game screenshots used once to test item reading (3.3M) | Drive |
| `src/pages/leagueBuild/reference/` | 4 reference pictures for the League Build page | Drive |
| `src/pages/afrotc/fundamentals/*.html` | AFROTC briefs and a rank quiz saved as pages; no page of the site opens them | Drive, or `public/afrotc/` if they should open on the site |

## Tools that are not the website (would go to trey-ops)
| Path | What it is | Would go to |
|---|---|---|
| `scripts/canvasAutoCapture.mjs`, `scripts/canvasFetch.mjs`, `scripts/browser/canvasCapture.js`, `scripts/browser/canvasDownloadFiles.js` | pull your Canvas course pages and files into Drive | trey-ops (its README already lists them) |
| `scripts/academiq-fetch.mjs`, `academiq-import.mjs`, `academiq-figures.mjs`, `scripts/browser/academiqCapture.js` | pull Academiq course material | trey-ops |
| `scripts/planCalendar.mjs`, `planCalendar.template.html`, `scripts/plan-to-html.mjs` | draw your week as a calendar page for Drive | trey-ops (listed in its README) |
| `scripts/whenisgood/` | read WhenIsGood poll results into a PDF | trey-ops (listed in its README) |
| `scripts/vscodeCleanup.ps1` | tidies VS Code on your PC | trey-ops |
| `server/` | an old Python server for the Google Photos tool's sign-in | trey-ops |
| `AiCompressionAssist/` | a local tool that shortens terminal output for Claude Code on your PC | trey-ops |
| `PogoFilters/` (root) | research notes, CSVs and number tables behind the POGO Filters page | `src/pages/pogoFilters/docs/` (notes) and Drive (tables) |
| `AP_Minimal.code-workspace`, `pokemon_workspace.code-workspace` | VS Code window layouts for your PC | trey-ops |

## Reference docs that stay, in a better place (would go to `docs/`)
| Path | What it is | Would go to |
|---|---|---|
| `webdesign.md`, `gamedesign.md`, `featuredesign.md` | the site's page-layout, game and feature rules | `docs/web-design.md`, `docs/game-design.md`, `docs/feature-design.md` |
| `cloudflareTunnel.md` | how to open the site from your laptop on your phone | `docs/phone-testing.md` |

## Data builders (would go to `scripts/`)
| Path | What it is | Would go to |
|---|---|---|
| `src/pages/medalDex/data/buildSpeciesFacts.mjs` | rebuilds MedalDex's species facts | `scripts/medaldex-build-species-facts.mjs` |
| `src/pages/pogoFilters/data/buildSeed.mjs` | rebuilds POGO Filters' starting data | `scripts/pogofilters-build-seed.mjs` |
| `src/pages/pogoRaids/data/refresh.mjs` | refreshes POGO Raids' species and mega data | `scripts/pogoraids-refresh.mjs` |
| `src/pages/planningSheet/samples/generate-pushup-plan.mjs` | makes the push-up sample spreadsheet | `scripts/planningsheet-sample.mjs` |
| `src/pages/knowledgeBase/courses/chem/data/buildSiPrefixCards.mjs` | makes the chem SI prefix flashcards | `scripts/chem-build-si-prefix-cards.mjs` |

## Personal data
| Path | What it is | Would go to |
|---|---|---|
| `src/pages/transcriptTool/Transcript-2026-08-06.txt` | your real transcript, used by one test | replaced by a made-up transcript; the real one to Drive |
