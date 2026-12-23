---
name: project-standard
description: Trey's layout standard for every repo and project: where a new project goes, the four project files (CLAUDE.md, PROJECT.md, STATE.md, LESSONS.md), folder maps, naming, protected game folders, templates, and how universal skills stay synced. Use before creating or reorganizing any project, folder, repo, plan or state file, and whenever unsure where something belongs.
---
<!-- Generated copy of trey-ops/universal/skills/project-standard @ ea4125c3b40e; edit it there, never here. -->

# Project standard

Approved by Trey on 2026-12-23. Every project, anywhere, has the same control files in the same place, so any agent (PC or
cloud) knows where to start in its first minute. Why it exists and what it replaced: `trey-ops/LESSONS.md`.

**Quick start:** a new project folder inside a repo follows section 13. A new repo runs the `new-repo` skill.
A session that starts on a project reads its `PROJECT.md` and `STATE.md` (RESUME HERE) first.

---

## 1. Where a new project goes

| The project is | It lives in |
|---|---|
| Something the website shows (a page, a tool, a quiz, a game) | `astral-project/src/pages/<project>/` |
| A script, automation, data collector, form filler, personal data | `trey-ops` (already the rule in astral's root `CLAUDE.md`) |
| Its own deploy, its own stack, or big enough to bloat the site build | Its own repo |

When unsure, it goes in `trey-ops` and moves later. Never in astral's root.

## 2. The four project files (every project, every repo)

Trey (2026-12-23): every project needs one file that says what THAT app is for and its rules, and one that tracks what is
active, open or back-burnered. So four files, not five: a separate "plan" file would only split these two.

| File | Answers | Holds | Changes |
|---|---|---|---|
| `CLAUDE.md` | How do I work on the code without breaking it? | Commands, where things live, code traps. No goals, no status. | Rarely |
| `PROJECT.md` | What is this app and what must it do? | Goal and purpose, Trey's ask in his words, who it is for, the app's own rules ("filter length is never a constraint"), end point, requirements. | Only when Trey changes the goal or a rule |
| `STATE.md` | Where are we right now? | `RESUME HERE` on top, active work, questions waiting on Trey, back burner (ideas for later), change log. | Every step |
| `LESSONS.md` | Why does this rule exist? | The story behind rules in `CLAUDE.md` and `PROJECT.md`. Optional until the first story. | When a rule is added |

Only `CLAUDE.md` loads by itself, so it opens with "Read `PROJECT.md` and `STATE.md` first." These four replace every
Plan/PLAN/HANDOFF/guidelines/BACKBURNER file. A project split into sub-projects (TKB courses) gives each sub-project its own
four; the parent's `STATE.md` lists them.

## 2a. Protected folders (never moved, renamed, reformatted or cleaned)
Trey (2026-12-23): game files can't be messed with. In astral-project: `pokemonOg/` (all of it, including `PokeRed_OG/`)
and `src/pages/pokeredPage/` (including `extractedOgData/`). Every repo's root `CLAUDE.md` lists its protected folders
under "Protected", #4 skips them, and the cleanup test skips them. Adding a project file beside one is fine only if Trey asks.

## 3. Folder map: a project inside astral-project

```
src/pages/<project>/            camelCase folder, e.g. fitnessTracker, eftShopping
  CLAUDE.md                     agent rules, at most 150 lines (the test enforces it)
  PROJECT.md                    goal, purpose, rules of this app (section 2)
  STATE.md                      RESUME HERE, active work, questions, back burner
  LESSONS.md                    optional
  <Project>.jsx + <Project>.css one page; or <Project>App.jsx for a sub-app with its own routes
  components/                   PascalCase.jsx, only when there is more than one
  engine/                       pure logic (no React), each file with a .test.js beside it
  data/                         JSON the page imports (generated files say so in their name: *.data.json)
  docs/                         reference material the agent reads on demand (kebab-case.md)
```

Plus, outside the folder: the `<Route>` in `src/App.jsx`, one entry in `src/siteLinks.js`, and a row in the root
`CLAUDE.md` "where things live" table (only if it has its own `CLAUDE.md`). Scripts that ship with the page go in
`scripts/<project>-*.mjs` with an `npm run <project>:*` alias. Large files (PDFs, audio, scans) go to Drive, not the repo.

## 4. Folder map: a standalone repo

```
<repo>/
  CLAUDE.md                     at most 100 lines: what it is, where things live table, commands, branch and deploy rules
  PROJECT.md                    goal, purpose, rules (for a repo with sub-projects: a short list pointing to each one's)
  STATE.md                      RESUME HERE, active work, questions, back burner
  LESSONS.md                    optional
  README.md                     one screen, for humans: what it is and how to run it
  .gitignore
  .claude/
    settings.json               permissions and hooks for this repo only
    skills/<skill-name>/SKILL.md  skills this repo's agents need (committed, so cloud agents get them)
  docs/                         reference, never auto-loaded
  src/  scripts/  tests next to the code they test
```

Nothing else at the root except the stack's own config files (`package.json`, `vite.config.js` and the like).

## 5. Naming rules

| Thing | Style | Example |
|---|---|---|
| Control files | UPPERCASE, fixed names | `CLAUDE.md`, `PROJECT.md`, `STATE.md`, `LESSONS.md`, `README.md` |
| Other docs | kebab-case | `docs/data-sources.md` |
| Folders | camelCase (one word = lowercase) | `fitnessTracker`, `afrotc` |
| React components | PascalCase | `QuizRunner.jsx` |
| JS modules, tests | camelCase | `priceStats.js`, `priceStats.test.js` |
| Scripts | `<project>-<verb>.mjs` | `eft-refresh.mjs` |
| npm scripts | `<project>:<verb>` | `eft:refresh` |
| Skills | kebab-case folder, always `SKILL.md` inside | `.claude/skills/question-engine-quality/SKILL.md` |
| Branches | `claude/<topic>` for agents; never commit straight to `main` | `claude/biology-exam-2` |
| Dates in file names | none; dates go inside the file | not `SESSION_HANDOFF_2026-08-04.md` |
| Paths to his PC in docs | `~\` or `%USERPROFILE%\`, never a user name | `~\.claude\skills\` |

Routes and CSS prefixes keep astral's existing rules (lowercase routes; uppercase `caseSensitive` for abbreviations;
2-4 letter class prefix per sub-app).

## 6. Where rules and skills live

| Kind | Home | Seen by |
|---|---|---|
| How to work with Trey anywhere (brief replies, $0 a month, background sets the pitch) | `~/.claude/CLAUDE.md` on the PC, AND a 5-line "Working with Trey" block in each repo's root `CLAUDE.md` | Global file: PC agents only. Root block: cloud agents too. |
| Rules for one whole repo | that repo's root `CLAUDE.md` | Every agent in that repo |
| Rules for one project or area | that folder's `CLAUDE.md` | Agents working in that folder |
| A skill one repo needs | `<repo>/.claude/skills/<name>/SKILL.md`, at the repo root only (nested `.claude/` folders are not reliable) | PC and cloud |
| A universal skill (project-standard, handoff, chief-of-staff, orchestrator, study-guide, paper-final-edit, council) | Edited only in `trey-ops/universal/skills/<name>/`; synced out as section 11 says | PC and cloud |
| The PC-wide CLAUDE.md | Edited only in `trey-ops/universal/global-CLAUDE.md`; synced to `~/.claude/CLAUDE.md` | PC (its essentials also sit in each repo's root block) |

A paragraph appears in exactly one of these files. A rule that every page needs goes in the root, not pasted per folder.

## 7. CLAUDE.md templates

### Repo root (at most 100 lines)
```markdown
# CLAUDE.md: <repo name>

<One line: what this repo is and where it deploys.> Start every session with the root `STATE.md` (RESUME HERE) and the
project's own `PROJECT.md` and `STATE.md`.

## Working with Trey (same as ~/.claude/CLAUDE.md, kept here for cloud agents)
- Brief, direct replies. He sets strategy; you make design calls and propose them.
- His background sets the pitch, never the limit: research the field and bring the full range.
- Update `STATE.md` RESUME HERE after every step. Compact near 100k tokens (see `/handoff`).
- Side branches push freely. Work he must review: Vercel preview link first, merge to `main` after he says it works.
  Work he doesn't need to review: merge to `main` on push.
- If the session-start skill check reports a problem, fix it first (section 11).

## Protected (never move, rename or reformat)
- <folders>

## Where things live
| If the work is about | Read |
|---|---|

## Commands
- install / dev / test / build

## Rules for the whole repo
- (one dated line each; the story goes in LESSONS.md)
```

### Project folder (at most 150 lines)
```markdown
# CLAUDE.md: <project> (`/<route>`)

Loads when work touches `<path>/`. Read `PROJECT.md` and `STATE.md` here first. Root rules still apply.

## Code rules that are not obvious
1. (dated; story in LESSONS.md)

## Commands and tests
- `npx vitest run <path>`
```

## 8. PROJECT.md and STATE.md templates

```markdown
# <Project>: what it is

## Goal
<two or three lines: what this app does and for whom>

## What Trey asked for (his words, dated)
> quote

## Rules of this app
1. <product rule, dated>

## End point and how we check it
## Requirements (R1..Rn, each with status)
```

```markdown
# <Project>: state

## RESUME HERE (updated <YYYY-MM-DD HH:MM>, by <PC | cloud>)
- **Stage:** <Defining | Building | Live | Paused | Done>
- **Branch:** <branch> @ <short sha>   **Live?** <yes, at /route | no>
- **Just done:** <one or two lines>
- **Next step:** <the exact next action, specific enough to start cold>
- **Waiting on Trey:** <question, or "nothing">
- **Keep in mind:** <up to 5 lines a fresh agent would otherwise get wrong>

## Active work
## Questions for Trey (open first, then answered with his answer and date)
## Back burner (ideas he parked for later, dated)
## Change log (newest first, one line per working block)
```

Rules for `STATE.md`:
- `RESUME HERE` is rewritten, not appended, and stays under 25 lines. What it no longer needs moves to the change log.
- Update it after every step that changes the state, before any push, and before compacting.
- A fresh agent starts from `RESUME HERE` + `git log --oneline -10` + `git status`. It never digs through old chat transcripts.
- When Trey changes the goal or a rule of the app, that goes in `PROJECT.md`, not here.

## 9. Enforcement (built in #4, not now)
- Extend `claudeMdLimits.test.js`: every folder with a `CLAUDE.md` also has `PROJECT.md` and `STATE.md`, `STATE.md`'s first
  `##` is `RESUME HERE`, no `*Plan.md`, `HANDOFF*.md`, `SESSION_HANDOFF*` or `BACKBURNER.md` exists, and protected folders
  are untouched.
- The `project-standard` skill has a "new project folder" step that creates the four files from these templates (plus, in
  astral, the route and the `siteLinks.js` entry).
- The skill check in section 11.

## 10. Applying it (order)
1. Approved by Trey, 2026-12-23.
2. Built `trey-ops/universal/` (section 11): `project-standard`, `new-repo`, `handoff`, the global CLAUDE.md, the sync script
   and the session-start hook. A PC agent then moves chief-of-staff, orchestrator, study-guide, paper-final-edit and council
   from `~/.claude/skills/` into it (only the PC can see those).
3. #4 on astral-project and trey-ops (the only repos today): split each existing plan file into `PROJECT.md` + `STATE.md`
   (content kept), write the four files for folders without them, de-duplicate the pasted paragraph, clear root clutter.
   Protected folders are skipped. One project per commit, on a side branch, reviewed by preview.
4. #2 (CSS, naming, unused functions) comes last, on top of the cleaned structure.

## 11. Universal skills: automatic, checked, never missing

Trey (2026-12-23): universal skills live in trey-ops, and he must never have to remember to load them into a repo or a new
folder, or find one missing.

```
trey-ops/universal/
  README.md                     "edit here; everything else is a generated copy"
  global-CLAUDE.md              the one source for ~/.claude/CLAUDE.md
  skills/<name>/SKILL.md        every universal skill
  sync.mjs                      the sync and check script (Node: runs on Windows and in the cloud)
  check-universal-skills.mjs    copied into every repo's .claude/: the skill-copy test
  hooks/session-start.mjs       the check that runs when any session starts
```

Each repo then holds `.claude/skills/<name>/` (stamped copies), `.claude/universal-skills.json` (the list and a hash of
every copied file) and `.claude/check-universal-skills.mjs` (run with `node`; fails on a missing or hand-edited copy).

**One rule:** a universal skill or the global CLAUDE.md is edited only in trey-ops. Every other copy is generated.

How it stays automatic, in plain words:

1. **Every repo gets every universal skill.** No list of which repo wants which skill, so nothing to forget. A new folder
   inside a repo needs nothing, because skills are repo-wide (they sit in the repo root's `.claude/skills/`).
2. **On his PC, a check runs at the start of every session, in every repo.** A `SessionStart` hook in `~/.claude/settings.json`
   (set up once by the sync) runs `hooks/session-start.mjs`. It pulls trey-ops, refreshes the PC's skill links and global
   CLAUDE.md, and if the repo you opened is missing a skill or has an old copy, it copies the current one in and tells the
   agent to commit it. A brand-new repo opened on the PC gets its skills in its first session.
   **Cost (Trey asked, 2026-12-23):** the hook is a plain script, not the model, so it costs no tokens to run. When everything
   is current it prints nothing, so nothing enters the session. When it fixed something it prints one line (about 20 tokens).
   The trey-ops pull runs at most once a day (a timestamp file); other sessions only compare local files, which takes well
   under a second.
3. **For cloud agents, GitHub keeps the copies current.** A GitHub Action in trey-ops runs whenever a universal skill changes
   and once a night. It lists every repo the sync app is installed on that has a `CLAUDE.md`, and pushes fresh copies into each one's
   `.claude/skills/`. So a cloud agent always opens a repo with current skills, and a new repo is picked up the first night.
4. **Each copy is stamped and tested.** Every copied `SKILL.md` carries, right under its frontmatter, "Generated copy of
   trey-ops/universal/skills/<name> @ <hash>; edit it there." (the hash is of the skill's content, so a trey-ops commit that
   leaves a skill alone changes nothing in other repos). A test in each repo fails if a copy was hand-edited or a stamped skill is missing, so a broken copy shows
   up in the build, not when he needs it.
5. **Agents are told to watch.** The global and repo-root `CLAUDE.md` say: if the session-start check reports a problem, fix
   it before other work; if a skill you expect is not loaded, check `trey-ops/universal/skills/` and report it.

**Access (Trey, 2026-12-23):** the Action signs in as Trey's own GitHub App (Contents read/write; secrets `APP_ID` and
`APP_PRIVATE_KEY` in trey-ops). It writes only to repos the app is installed on; adding a repo to the app's installation
is the one step for a new repo (`universal/README.md`). Steps 2, 4 and 5 cover his PC and catch any gap in the cloud.

**Why copies and not a git submodule:** a submodule of a private repo needs extra access in every cloud session and breaks
quietly when that is missing; committed copies with a stamp and a test always load.

## 12. Starting a new repo or project: skills, not checklists
Trey (2026-12-23): he should not have to remember the steps. Two universal skills carry them:
- **`new-repo`** (draft: `skills/new-repo/SKILL.md`): creates the repo skeleton from section 4, the four files, protected
  list, size test, skill copies, Vercel link-up, and the first branch. An agent runs it whenever he asks for a new repo.
- **`project-standard`**: this file, plus a "new project folder" step for a project inside an existing repo.
Both are universal, so every repo has them (section 11).

## 13. A new project folder inside an existing repo
1. Pick the home from section 1. Name the folder by section 5. Never inside a Protected folder.
2. Write the four files from the templates in sections 7 and 8: `CLAUDE.md` (agent rules only), `PROJECT.md` (Trey's ask
   quoted in his words, the goal, the app's own rules), `STATE.md` (RESUME HERE filled in), `LESSONS.md` only when there is
   a first story.
3. In astral-project also: the `<Route>` in `src/App.jsx`, one entry in `src/siteLinks.js`, and a row in the root
   `CLAUDE.md` "where things live" table.
4. Nothing to do for skills: universal skills are repo-wide and already present.
5. Commit on a side branch and write RESUME HERE before you push.
