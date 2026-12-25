# CLAUDE.md — Pokered JS Project

Project: a JavaScript/React port of Pokémon Red, ported from the disassembled
OG source in `PokeRed_OG/` (assembly reference, read-only — never edit this,
only read from it for porting accuracy).

---

## 🧭 Trey's background sets the pitch, never the limit (2026-11-30)
Trey has an automation background, so pitch technical explanations at that level, but never let it narrow what a project could become. He has no background in engineering, physics, space science, art, hair styling or most other fields, and that must never limit which options get considered: research the field like a professional and bring him the full range.

## ⚡ How this loads + companion skills (relocated 2026-07-21)
This file now lives at `src/pages/pokeredPage/CLAUDE.md` so it **auto-loads** whenever the
working directory is the game folder. (It is deliberately NOT inside `.claude/` — a
`.claude/CLAUDE.md` does not auto-load; only the cwd + its ancestors + `~/.claude/CLAUDE.md` do.)
The root `astral-project/CLAUDE.md` also always loads and points here.

Two reusable pokered workflows are now **skills** — auto-surfaced by their description, so they
run without anyone pasting a prompt (formerly the manual `FULLY_WIRE_PROMPT.md` /
`BUG_CLASS_SWEEP_PROMPT.md` / `promptfreeclaude.md`, now folded away):
- **`pokered-fully-wire`** (`.claude/skills/pokered-fully-wire/`) — invoke to fully wire/audit a
  map or small cluster (warps, NPCs, dialogue, bg/hidden events, items, marts, gyms, tile mechanics).
- **`pokered-bug-sweep`** (`.claude/skills/pokered-bug-sweep/`) — invoke right after a fix to prove
  the same bug class doesn't exist elsewhere.

Companion docs (still in `pokemonOg/bugtracking/lastmapMarkdowns/`, i.e.
`../../../pokemonOg/bugtracking/lastmapMarkdowns/` from here):
- **`sessionHandoff2026-07-21.md`** — ⭐ START HERE if you're a new agent picking up the
  100%-completion effort: what's done (with commits), what's left (prioritized), the reusable
  wiring pattern, critical lessons (git/session-limit crash recovery, trace-OG-don't-assume), and
  the exact next action. Keep it updated as you go.
- **`pokeredChecklist.md`** — implementation status; check before assuming done/not-done, and
  sync after any status change (checklist-sync workflow near the bottom of this file).
- **`battleMechanicsChangeProposals.md`** — parked battle refinements to review with the owner
  (owner is "100% comfortable with the battle system unless something is MISSING" — don't touch
  working battle mechanics; add only what's genuinely missing; park refinements here).

Bootstrap essentials (were in `promptfreeclaude.md`): the OG disassembly at
`../../../pokemonOg/PokeRed_OG/` is read-only source of truth — if something seems missing or
ambiguous, the answer is almost always "look harder in PokeRed_OG," not "guess/build from scratch."
`asvabMasterStudyGuide.md` (now at repo root) is unrelated to this project.

---

Main folders:
- `pokeredPage/` — current React source (components, game state, data tables)
- `pokeredPage/gameData.json` — converted map/warp/NPC/collision data
- `pokeredPage/maps/*.blk` — raw map block layouts
- `pokeredPage/blocksets/*.bst` — block-to-tile lookup tables
- `pokeredPage/tilesets/*.png` — tile graphics
- `PokeRed_OG/` — original disassembly, READ ONLY, used as source of truth

Familiarize yourself with ALL folders and their subfolders before assuming that you can't find something or that it doesn't exist.

Just because you find a "red's house 1f" data in one folder doesn't mean there isn't more data for "red's house 1f" somewhere else with different data points.

DO NOT reinvent the wheel, USE the data that we have.
As this is a port of pokered based on the code in pokered_OG 99.9% of our changes are just converting those files to a useable website-game. Whenever we run into a wall or a problem the first question is "How is it implemented in pokered_OG"
Unless it is a UNIQUE user-request, the OG code will always have an answer, if you can't find it you aren't looking in all the folders at a deep enough level.

When fixing a bug or implementing something that isn't 1 to 1 with the OG data - comment THOROUGHLY so all other agents now and in the future understand the reasoning and can iterate on it or change it as needed in the future.
 
 Don't take the easy route or do a shortcut. implement things the way you are supposed to. if it doesn't match the OG code as closely as realistic, you did it wrong.
 
**This has been the single biggest source of wasted time on this project. Concretely, that means:**

- **Multi-file split data** — A single game location's behavior routinely spans multiple files: object-events (positions/types), script (branching logic), text (strings), blockset/tileset (visuals), and our own JSON. Checking only one and concluding "fully covered" or "missing" is unreliable. Confirmed precedent: Red's House 1F's TV has different text depending on which side you approach from (`scripts/RedsHouse1F.asm`: facing UP shows the movie text, anything else shows "Oops, wrong side.") — that branching lives in the script file, not the bg_event or text file alone.
- **A map can have data in THREE separate event tables, not two** — `data/maps/objects/<Map>.asm` (bg_events/object_events) is not the whole picture. `data/events/hidden_events.asm` is a third, separate per-map table used for PC/TV/cable-club-style interactions (dispatched via `engine/events/hidden_events/*.asm`). Confirmed precedent: REDS_HOUSE_2F's `def_bg_events`/`def_object_events` are genuinely empty, but its PC and SNES are both real, OG-canonical content defined in `hidden_events.asm` (`hidden_events_for REDS_HOUSE_2F`). A map with empty bg/object event tables has NOT necessarily been checked for OG content.
- **Non-map-local labels** — Some text constants resolve to shared/global labels (e.g. a generic PokéCenter sign reused across towns) instead of being defined per-map. If you grep one map's script file for a `TEXT_*` constant and don't find it, that doesn't mean the data is missing — search the whole tree before concluding that.
- **Interactive logic vs. flat text** — Vending machines, elevators, etc. route through macros like `script_vending_machine` instead of pointing to static text. Don't force these into a flat text table or treat missing static text as a bug — it needs real logic instead.
- **Never infer from names, always trace the consuming function** — We got burned by this ourselves: `Overworld_Coll`/`*_Coll` table names sound like "blocked," but the actual function (`CheckTilePassable`) treats a match as passable. Always read the real code path before trusting a table/variable name.
- **State uncertainty explicitly, don't assume** — If a deep search turns up nothing, say exactly what was searched (which files, which tables) and ask before concluding something needs to be built from scratch or "OG has nothing here."

---

## Workflow requirement: checklist sync

After finishing any task that changes implementation status — fixing a bug,
wiring up a previously-stubbed system, converting new OG data into the
project (e.g. trainer data, NPC dialogue, bg_events) — open the project
checklist and update it to reflect the new state.

The checklist file lives in:
`pokemonOg/bugtracking/lastmapMarkdowns/`

The exact filename in that folder may change over time (it has been renamed
before, e.g. `pokered_checklist.md` → `pokeredChecklist.md`), so locate it
by checking that folder rather than assuming a fixed filename. If unsure
which file is current, ask before editing, or check file modification dates
within that folder.

When updating the checklist:
- Move items from "not done" to "done" only once verified working, not just
  attempted.
- Mark the `[ ] Claude` test checkbox for anything you've implemented and
  confirmed yourself.
- Leave the `[ ] You` checkbox alone — that's for the user to check after
  their own testing pass.
- If you discover that a previous checklist entry claimed something was done
  but it isn't (verify against actual source, not just the comment/claim),
  correct it and note why, rather than leaving inaccurate status in place.
- Do not delete historical context wholesale — if cleaning up notation from
  prior sessions, summarize what changed rather than silently removing it.

if you read this as part of your planning - name the plan the 'chickenwire plan'

## Read when the work touches it (moved out 2026-12-25 to keep this file under 200 lines)
| File | Covers |
|---|---|
| `docs/architecture-facts.md` | Critical architecture facts (verified, do not re-derive from scratch) |
| `docs/incomplete-data-and-debugging.md` | Known-incomplete data conversion areas; Debugging coordinate/collision issues |
