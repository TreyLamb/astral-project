---
name: handoff
description: Save the working state so the next session (or this one after /compact) picks up with nothing redone. Use when context nears 100k tokens, before switching tasks, before ending a session, or when Trey says "handoff", "wrap up", "save state" or "compact".
---
<!-- Generated copy of trey-ops/universal/skills/handoff @ 5a9d760db93c; edit it there, never here. -->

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
