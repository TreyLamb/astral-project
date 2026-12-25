# Astral project: state

## RESUME HERE (updated 2026-12-25 19:40 UTC, by cloud)
Project #4 (front end refactor and architecture), phase 0 (guardrails) is on branch `claude/project-thread-vo94pv`,
built on top of `claude/project-thread-op6ggf`. The plan lives in the project's shared folder:
`astral-refactor/PLAN.md` (multiproject-plan channel). Next: phase 1, lazy-loaded routes.

## Active work
- #4 refactor, phase 0 done: Protected section and test, this file and `PROJECT.md`, `knip.json`. A `.vercelignore`
  made the Vercel preview fail and was taken out; it needs the Vercel build log before it comes back.
- Waiting for the next combined astral merge: `claude/project-thread-op6ggf` (CLAUDE.md trims),
  `claude/project-thread-ncn0i3` (EFT data docs), and this branch.

## Baseline before #4 (2026-12-25, `vite build` at op6ggf)
- `dist/` 158M: `public/` copy about 100M, `dist/assets/` 59M.
- Main bundle `index-*.js` 16.2M (4.5M gzipped), loaded on every first visit, because no route is lazy-loaded.
- Two ONNX `.wasm` files (text to speech) 34M; `kokoro` 2.2M; EFT `questDetail` 1.4M.
- `npm run lint:unused`: 13 unused files, 179 unused exports, 1 unlisted dependency (`sharp`).

## Questions waiting on Trey
- AFROTC PDFs, option 3 (2026-12-25): 6 publications now open their source copies. 6 files (39.9M) wait for Firebase
  Storage, which needs Trey to put the Firebase project on the Blaze plan; then `npm run afrotc:pdfs-upload -- --go`.

## Back burner
- Move the remaining quiz screens onto the shared runner (with project #2, the look).

## Change log
- 2026-12-25: phase 0 guardrails added.
- 2026-12-25: 6 AFROTC PDFs (14M) replaced by links to their source copies; Firebase upload script ready, not run.
