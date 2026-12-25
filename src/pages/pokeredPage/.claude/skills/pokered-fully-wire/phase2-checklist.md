<!-- Moved word for word from SKILL.md (Phase 2) on 2026-12-25 (200-line rule). -->

# PHASE 2 — Category checklist (verify EACH item against the current JS/JSON)


For every entity in the Phase 1 inventory, check ALL of the following that
apply, and mark each PASS / FAIL / N-A with a one-line reason:

**Warps**
- [ ] Coordinates match OG source exactly (native units, no stray ×2 or +4)
- [ ] Destination map + destination warp index resolve to the correct tile
- [ ] Direction/facing on arrival matches OG (`dir` field)
- [ ] Walking back through the warp immediately (round-trip) lands you back
      at a sane, walkable tile — not into a wall or off-map

**NPCs (every single one, not just "the important ones")**
- [ ] Position matches OG exactly
- [ ] Facing direction matches OG object_event args (this is the clerk bug —
      check it explicitly for every NPC, don't assume)
- [ ] Movement type (STAY/WALK_UD/WALK_LR/WALK_ANY) matches OG
- [ ] The tile the player must stand on / face to interact resolves to THIS
      npc, not a neighboring one or nothing (trace the actual interaction
      hit-test function, don't assume adjacency math is right)
- [ ] Dialogue text is real OG text (from `npcDialogue.json`/`trainerText.json`),
      not a generic placeholder/fallback string
- [ ] If it's a trainer: sight line, trainerClass, party, beaten-state
      tracking all wired
- [ ] If it's a clerk: mart inventory wired (see Marts below)
- [ ] If it's a nurse/mom: heal action actually triggers
- [ ] If dialogue branches by approach direction or flag state (check
      `scripts/<Map>.asm`) — is that branch implemented, or only the
      default case?

**bg_events (signs, TVs, furniture text)**
- [ ] Every bg_event coordinate from the .asm is present and reachable
- [ ] Text matches OG, not a placeholder
- [ ] No fabricated entries that don't exist in OG source (verify each one
      traces back to a real bg_event or hidden_event — don't assume
      something "looks right" is real)

**hidden_events (PC, vending machines, elevators, prize corners, etc.)**
- [ ] Checked `hidden_events.asm` for this map even if bg_events/object_events
      were empty
- [ ] PC opens the actual PC/box UI, not static text
- [ ] Elevators/vending machines have real logic if in scope, or are
      explicitly flagged as known-placeholder (not silently left broken)

**Items**
- [ ] Every entry in `itemLocations.json` for this map is a real, pickable
      ground item at the right tile
- [ ] Every entry in `hiddenItems.json` for this map is present and requires
      the Action Button / correct interaction to reveal — don't skip these,
      they're easy to forget entirely
- [ ] Picked-up state persists (doesn't respawn on map reload)

**Marts / PC Box / Healing**
- [ ] Clerk inventory matches `marts.json` for this exact map (watch for
      multi-clerk maps — verify by clerk position/index, not just map ID)
- [ ] Buy deducts money and adds item; blocked if unaffordable or price is 0
      (not-for-sale)
- [ ] Sell only works on sellable items, pays the correct price
- [ ] PC box deposit/withdraw wired if this map has a PC
- [ ] Healing NPC actually heals the party, not just prints text

**Gym-specific / badge gating**
- [ ] Locked doors/guards check the correct badge(s) in `gameState.badges`
- [ ] Gym trainers + leader wired with correct party and post-battle state
- [ ] Special gym floor tiles (spinners, warps-as-puzzle, trainer sight
      quirks) — check `scripts/<Map>.asm`, these are almost always
      script-driven, not plain tile data

**Tile-level field mechanics**
- [ ] Cuttable trees: gated on the player having Cut (HM) — check
      `data/tilesets/toggleable_objects.asm` or equivalent, verify the tile
      actually disappears/updates state after use
- [ ] Surf-required water tiles: gated on Surf, correctly walkable only then
- [ ] Ledges (if any touch this map): stand tile + half-step + landing all
      still correct after any change here (see ledge notes in CLAUDE.md —
      do NOT touch `isWalkable`/`isValidLedge`/`isHalfStepBlocked` without
      re-reading those notes first)
- [ ] Any tile absent from the tileset's passable list that's actually meant
      to be walkable in real play — check block usage (single-block
      decorative speck over otherwise-walkable terrain) before assuming the
      passable-list absence is correct, same class of bug as the tile-3/
      tile-80 fixes already made

**Connections vs. warps**
- [ ] Map-edge scrolling connections (if any) use the right offset math for
      the CURRENT coordinate system (metatile-unit, no stray ×2)
- [ ] Not confused with warp-based transitions (gates, doors) — these are
      different systems, don't apply connection logic to a warp or vice versa
