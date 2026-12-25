# Astral project: what it is

## Goal
Trey's website, deployed on Vercel from `main`: a personal hub of tools, study apps and games. It should be about 90%
public and work well enough that anyone can use it without being told workarounds or what is broken.

## What Trey asked for (his words, dated)
- 2026-11-18: "We've started using astral project as a database and it's not for that." Website code and the data a page
  renders live here; documents go to Google Drive; personal and ops tooling goes to `TreyLamb/trey-ops`.
- 2026-12-22: "Dont touch the files/folders of pokemonOG pokered etc. they are a game file they cant be messed with."
- 2026-12-25: project #4 "was supposed to be the full front end refactor and architecture organization". Anything
  confusing or badly named "needs updated to something else".

## Rules of this site
- Every quiz, drill or exam runs on the one shared quiz runner; per-quiz features are flags, not forks.
- Nothing EFT related needs iPhone compatibility.
- Every project folder carries `CLAUDE.md`, `PROJECT.md`, `STATE.md` and, once there is a story, `LESSONS.md`
  (the `project-standard` skill).
- The build stays small: no page loads another page's code or data.

## End point and how we check it
The #4 refactor is done when every page is reachable, looks as it did before, passes its tests, loads only its own code,
and the folder and file names follow the `project-standard` skill. Plan: `STATE.md` links it.
