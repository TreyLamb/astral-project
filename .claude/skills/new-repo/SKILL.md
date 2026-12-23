---
name: new-repo
description: Create a new repo for Trey that follows his project standard, so he never has to remember the steps. Use whenever he asks for a new repo, a new standalone project, or says a project should get its own repo.
---
<!-- Generated copy of trey-ops/universal/skills/new-repo @ ae41c278d362; edit it there, never here. -->

# /new-repo

Trey does not run these steps; you do. Confirm only the repo name and whether it deploys on Vercel, then do all of it.

1. **Create** it private under his GitHub account, default branch `main`. (Creating a repo needs his yes in the same message
   that asked for it; if he only said "new project", ask once.)
2. **Skeleton** (project-standard skill, section 4): `CLAUDE.md` from the repo-root template, with the "Working with Trey"
   block and a "Protected" list (empty if none); `PROJECT.md` with his ask quoted in his words; `STATE.md` with RESUME HERE;
   `README.md`; `.gitignore` for the stack; `.claude/settings.json`.
3. **Skills:** run `node universal/sync.mjs --repo <path>` from trey-ops so every universal skill is copied in with its stamp.
   No list to update: the nightly sync finds any repo with a `CLAUDE.md`.
4. **Tests:** add the size test (root `CLAUDE.md` at most 100 lines, folder files 150; trey-ops'
   `tests/claudeMdLimits.test.mjs` is the model) and make the repo's test command also run
   `node .claude/check-universal-skills.mjs` (the skill-copy test the sync put there).
5. **Vercel** (only if it deploys): connect the repo so side branches get preview links and `main` deploys live.
6. **Claude Duet:** tell Trey which channel should have the repo attached (and trey-ops too if skills will change there).
   Attaching is his step in the app.
7. **First commit** on `claude/setup`, merged to `main` on push (setup is not review work). RESUME HERE names the next step.
8. Report in two lines: the repo link, and anything only he can do (Vercel sign-in, channel attach).
