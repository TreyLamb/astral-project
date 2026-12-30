---
name: handoff
description: Save the working state so the next session (or this one after /compact) picks up with nothing redone. Use when context nears 100k tokens, before switching tasks, before ending a session, or when Trey says "handoff", "wrap up", "save state" or "compact". Also PARKING a project for an unknown time - when he says "table", "backburner", "park", "put this on the back burner" or "document this project's context so we can backburner it".
---
<!-- Generated copy of trey-ops/universal/skills/handoff @ 617bfee8ad7e; edit it there, never here. -->

# /handoff

1. Find the `STATE.md` for the project you worked on (the folder's own, or the repo root's). Create it from the
   `project-standard` skill's STATE.md template if it is missing.
2. Rewrite its `## RESUME HERE` (do not append), under 25 lines:
   - Stage; branch @ short sha; live or not.
   - Just done (one or two lines).
   - Next step: the exact action, specific enough for an agent starting cold.
   - Waiting on Trey: the open question in full, or "nothing".
   - Keep in mind: up to 5 facts a fresh agent would otherwise get wrong (traps, decisions, file paths).
3. Move anything `RESUME HERE` no longer needs into the change log as one line. New open questions go under
   "Questions for Trey"; ideas he parked go under "Back burner" (a whole new MAIN project he tabled goes in `MAIN_PROJECTS_TABLED.md` at the root of his Drive instead). If he changed the app's goal or a rule, update `PROJECT.md`.
4. If Trey corrected you this session, check the rule is written as one dated line in the owning `CLAUDE.md`
   (story in `LESSONS.md`).
5. Commit `STATE.md` (and `PROJECT.md` if changed) on the current side branch. Push only if this is the planned last step or he asked.
6. Reply in two lines: what you saved, and "Ready for /compact." (Agents can't run /compact themselves; he types it.)
7. After the compact, your first action is to read `RESUME HERE` and `git log --oneline -5`.

## Parking: "table", "backburner", "park", "document this project's context so we can backburner it"

Same job as a handoff, for a project going cold for an unknown time. Defined by Trey 2026-12-30. The point: **nothing
lives only in the chat.** A transcript is never read again; whatever was decided or learned goes into the files.

1. **Bare idea, no context yet:** one row in the parking list (step 5) is the whole job. Stop there.
2. **Otherwise make sure it has its files** (home picked by `project-standard` section 1): `PROJECT.md` and `STATE.md` always;
   `CLAUDE.md` only once there is code; `LESSONS.md` once there is a story. Use the `project-standard` templates.
3. **Move the conversation into them, each fact in its one home:**
   | What came up | Goes in |
   |---|---|
   | Goal, his ask in his words, rules of the app | `PROJECT.md` |
   | Why a decision was made, options rejected, dead ends tried | `LESSONS.md` |
   | Research facts and sources | the topic's research folder (`FINDINGS.md`, `SOURCES.md`), linked from `STATE.md`. Facts that go stale (prices, free-tier limits, versions, hardware) carry "checked YYYY-MM-DD" |
   | Files made, open questions, what is uncommitted | `STATE.md` |
4. **Rewrite `RESUME HERE`** with `Stage: Parked (YYYY-MM-DD)` and two extra lines: **Why parked** and **Unpark when**
   (the event or decision that brings it back). Next step = the first concrete action on return. Keep in mind = up to 5
   facts a fresh agent would get wrong (the machine it runs on goes here only when it matters).
5. **List it:** a project not already built out gets a row in `MAIN_PROJECTS_TABLED.md` at the root of his Drive (probe
   the drive letter); a part of a built project goes in that project's `STATE.md` back burner. The row points to the folder.
6. **Commit** on a side branch (or say plainly what is left uncommitted), leave nothing running, and reply in one line:
   where it went.
