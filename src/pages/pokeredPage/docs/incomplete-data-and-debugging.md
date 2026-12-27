<!-- Moved word for word from `CLAUDE.md` on 2026-12-25 (200-line rule). Read when the work touches it. -->

## Known-incomplete data conversion areas

- `bgEvents` (OG-sourced signs/TVs/furniture text, extracted from
  `data/maps/objects/*.asm`) are merged into `gameData.json` for all 70
  maps that have them, and wired into `objectText()` in
  `PokeredOverworld.jsx` with priority over the legacy `OBJECT_TEXT`
  constant. `OBJECT_TEXT` now only holds REDS_HOUSE_2F — its PC and SNES are
  OG-canonical via `hidden_events.asm`, not bg_events (see "three event
  tables" above); only the bookshelf is a confirmed non-canon addition, kept
  intentionally. REDS_HOUSE_1F was removed from `OBJECT_TEXT` since bgEvents
  now supersedes it.
- Known gap: REDS_HOUSE_1F's TV only shows the "facing up" movie text — OG
  also has a "wrong side" text variant for other approach directions (see
  the "Multi-file split data" precedent above) that we haven't replicated.
- 8 entries (vending machines, elevators, prize vendors) only have
  placeholder text ("It's an elevator." etc.) — real purchase/floor-select
  logic is a separate, not-yet-requested feature, not a bug.
- Any hardcoded coordinate data (signs, furniture, NPC text triggers) found
  anywhere in the JS source should still be treated as suspect until
  verified against the matching OG source — check ALL THREE event tables
  (bg_events, object_events, hidden_events.asm), not just
  `data/maps/objects/*.asm`. We've found odd-coordinate bugs (data correct
  but unreachable due to even-tile movement), fully fabricated entries with
  no OG basis at all (confirmed: REDS_HOUSE_2F's bookshelf), AND entries
  that look fabricated but actually aren't because they live in a table we
  hadn't checked yet (REDS_HOUSE_2F's PC/SNES, via hidden_events.asm). Don't
  conclude accurate OR inaccurate without checking all three tables first.

## Debugging coordinate/collision issues

Fastest way to get ground truth on what tile a player/NPC is actually
interacting with: temporarily console.log the computed `fx, fy` (facing
tile) and `facedId`/`tileId` right where the Z-key interaction check or
movement collision check happens in `PokeredOverworld.jsx`. Walk to the
spot in question in a running dev session and read the real values — don't
guess coordinates from visually estimating the canvas or from assuming OG's
raw bg_event coordinates carry over unmodified (they don't, due to the
2-tile-step conversion above).

---
