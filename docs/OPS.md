# OPS: deploys, Vercel, env vars, serverless `api/`, login manifest (never auto-loaded)

Read when deploying, changing env vars, touching `api/`, pruning Vercel, or auth/login behaviour. The root `CLAUDE.md` carries the recurring checks.

<!-- Moved word for word from the old root CLAUDE.md on 2026-12-02. Rules first; history in LESSONS.md. -->

## ℹ️ Deferred env vars (Google Photos / App Check) — flag to check later, do NOT proactively raise
As of 2026-07-24, Trey has **shelved the Google Photos project (uninterested for now)** and is deferring these two local env vars indefinitely. Both degrade gracefully (nothing crashes):
- `VITE_PHOTOS_API_HOST` — used in `src/pages/GooglePhotos.jsx`; without it, API calls fall back to relative paths. **It worked last time Trey tried it (weeks ago).** When he **next works on Google Photos**, check whether this needs setting — until then it's not a priority and is NOT to be flagged as broken.
- `VITE_FIREBASE_APPCHECK_SITE_KEY` — used in `src/firebase.js`; without it, Firebase App Check just doesn't initialize (optional hardening).

**Only revisit when Trey next touches Google Photos, or if he reports it's actually broken.** Don't nag him. (He's also deferring the MyFitnessPal-import Vercel vars — `FIREBASE_SERVICE_ACCOUNT_KEY` / `MFP_IMPORT_SECRET` / `FITNESS_UID` — same rule.)

---

## ℹ️ Tool output may be minimally filtered (AI Compression Assist)
If the `AiCompressionAssist/` PostToolUse hook is enabled in `.claude/settings.json`, the **tool output you read** (bash/command results) has been **minimally filtered** before it reached you — long redundant test `PASS` runs, npm/pip download bars, and repeated `node_modules`/cache path lines are collapsed into `… [N … collapsed] …` markers. App files, line numbers, and error/stack-trace lines are preserved. It is conservative and fail-open (only filters when there's clear noise), so this rarely matters — but if you're deep-diagnosing a bug and need the *exact* unedited output:

- Read `AiCompressionAssist/logs/history_1.md` first (most recent), then `history_2.md`, then `history_3.md` for older context. Only outputs that were actually filtered are logged; each entry has a stats line (raw vs cleaned size) so you can locate one by size.
- Files rotate FIFO at 600 lines each. `logs/` is git-ignored. This is a local, free, deterministic script — no model, nothing leaves the machine. It does **not** wire into the React site — see `AiCompressionAssist/README.md`.

**Do not read the whole `AiCompressionAssist/` folder during a full-repo scan/review.** It's a standalone dev tool, not app code — pulling its full source + logs into a general codebase review burns exactly the tokens this tool exists to save. Only open files inside it when the task is specifically about the compression tool itself (debugging it, extending its filters) or when deep-diagnosing a bug per the bullet above.

---

## 📲 The web app manifest exists to keep the login — do NOT remove it

Added 2026-09-12 after Trey reported the site had stopped saving his login on mobile.

**Diagnosis, in order.** `getAuth()` in `src/firebase.js` uses the SDK default persistence chain
— `[indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence]` (verified in
the installed firebase 12.14.0, not from memory). Every one of those is **script-writable
storage**, and iOS Safari's ITP deletes all of it after **7 consecutive days without a
first-party visit**. Firebase keeps its refresh token there, so a week away = signed out. Nothing
in our code regressed; the last auth commit only added logging.

⚠️ **The `authDomain` theory was checked and RULED OUT — don't re-chase it.** `vercel.json`
reverse-proxies `/__/auth/*` to `astral-project-10a35.firebaseapp.com` so the sign-in handoff
stays same-origin, which only works if `VITE_FIREBASE_AUTH_DOMAIN` is the app's own domain. Those
vars live only in Vercel's dashboard and aren't readable from the repo — but the value is **baked
into the shipped bundle**, so `curl` the live site's `/assets/index-*.js` and grep it. It reads
`authDomain:"astral-project.vercel.app"`. Correct. That trick settles any build-time env question
in about a minute; use it instead of guessing or asking him to open the dashboard.

**The fix is `public/manifest.webmanifest` plus the `apple-*` meta tags in `index.html`.** A
home-screen web app is exempt from the 7-day sweep and gets its own storage partition. Deleting
the manifest, or dropping `apple-mobile-web-app-capable` (iOS reads the meta tags, **not** the
manifest, for standalone mode / label / icon), brings the weekly sign-out straight back.

- **Static files beat the SPA rewrite on Vercel** — the filesystem is checked before `rewrites`,
  so the `/(.*)  -> /index.html` catch-all does not swallow `/manifest.webmanifest` or
  `/icons/*`. Confirmed live (`/vite.svg` returns `image/svg+xml`, not the SPA HTML).
- **Status bar is `black`, not `black-translucent`** — translucent draws content up under the
  status bar and `body` already carries `padding-top: 80px` for the fixed navbar.
- ✂️ **Not done: the heavier, browser-independent fix.** Firebase Admin's `createSessionCookie()`
  / `verifySessionCookie()` with an `api/` endpoint would put the session in an **HttpOnly
  server-set cookie**, which ITP's 7-day cap does not touch — so it would survive in plain Safari
  with no install required. We already have `api/_lib/firebaseAdmin.js`. It was skipped because it
  rebuilds site-wide auth to solve a problem the manifest solves for free; revisit only if the
  installed-app route doesn't stick.
- **`probeAuthStorage()` in `AuthContext.jsx` decides this next time instead of inferring it.**
  It logs into the existing diagnostic trace that `WelcomeGate` already renders. `idb=absent
  localStorage=absent` means the storage was **wiped** (ITP; sign in again). `idb=present` means
  the token is still on disk and **our** load path failed to use it — e.g. the 6s hang fallback
  forcing signed-out — which is our bug and a refresh would likely fix it.

## Backend / serverless functions (`api/`)
Added 2026-07-22 for the first one (MyFitnessPal-via-Apple-Health import). The site is still fundamentally a static SPA — this is a deliberate, narrow exception for cases that need a trusted server context (e.g. writing to Firestore from outside the browser, hiding a real secret), not a general invitation to build server-side features.

- Each endpoint is a Vercel serverless function: `api/<name>.js`, default-exporting `(req, res) => {...}`. ESM (`package.json` has `"type": "module"`).
- Shared helpers live in `api/_lib/` (Vercel does not route anything under a `_`-prefixed folder as an endpoint):
  - `api/_lib/auth.js` — `requireSecret(req, res, envVarName)`. This is a single-owner personal site, not a multi-user product, so auth is one long-lived bearer secret per endpoint (set in Vercel's env vars), not a full auth system. **Every new endpoint must call this before doing anything else** — reuse it, don't reinvent a header check per function.
  - `api/_lib/firebaseAdmin.js` — `adminDb()`, a Firebase Admin SDK Firestore handle for server-side writes. Uses `FIREBASE_SERVICE_ACCOUNT_KEY` (full JSON service-account key). This bypasses client Firestore security rules entirely (trusted server context) — that's exactly why `requireSecret()` must always run first.
- Env vars for these functions are **plain Vercel env vars read via `process.env`**, NOT `VITE_*`/`import.meta.env` — those are build-time/client-only and don't exist in a serverless function's runtime. Set them in the Vercel dashboard (Project Settings → Environment Variables), never commit them. Current vars: `FIREBASE_SERVICE_ACCOUNT_KEY`, `MFP_IMPORT_SECRET`, `FITNESS_UID`.
- Local testing: `npm run dev` (Vite) does NOT run `api/` functions — you need `vercel dev` (Vercel CLI) for that, with the same env vars in a gitignored `.env.local`. Not required just to ship; only if you want to iterate on a function locally before deploying.
- Cost/ops: Vercel Hobby (free) + Firestore Spark (free) both comfortably cover low-volume personal-use traffic like this. No server to patch or reboot — Vercel/Firebase own uptime.

### To do (Trey, later): turn on the scanner and site learning store (`api/eft-idk.js`, added 2026-12-27)
Nothing reaches the site until these are set. Trey, 2027-01-02: *"track that i need to do the vercel stuff later and the
steps to do it"*.
1. Pick a long random string for the key (a password manager's generator is fine).
2. Vercel > astral-project > Settings > Environment Variables, for Production and Preview: add `EFT_IDK_SECRET` = that
   string, and `EFT_UID` = your Firebase user id (Firebase console > Authentication > Users, the User UID column).
3. Check `FIREBASE_SERVICE_ACCOUNT_KEY` is there too (the whole service-account JSON, Firebase console > Project
   settings > Service accounts > Generate new private key). The Orbit AI tidy and the workout import use the same one.
4. Redeploy (Deployments > the latest > Redeploy) so the function reads the new values.
5. In the bag scanner: Settings > Website key, paste the same string, Save settings.
6. Check: open /EFTsh/idk signed in; after the app's next close it lists what the scanner could not name.

---

## 🖥️ PC settings — re-check weekly, silently

**`PC-SETTINGS.md` (repo root)** lists Windows settings Trey changed on purpose (e.g. the classic
right-click menu), each with a Check / Fix / Revert. Read its `**Last checked:**` date. **Under
7 days old: do nothing and don't mention it.** Older: run every Check once, re-stamp the date,
and speak up only if something had reset. Its own header has the full rules.

---

## 🗓️ Vercel Deployment Storage — prune it every couple of days (MANUAL, nothing automates it)

Added 2026-09-14 at 75% of the 10 GB free-tier cap. **`VERCEL-DEPLOYMENTS.md` (repo root) is the
live state** — it carries a `**Last checked:**` date that the script re-stamps on every run.

**The rule: read that date. If it is under ~2 days old, do nothing and do not mention it.** If it
is older, run `npm run vercel:prune -- --status`, then `npm run vercel:prune` to clear old builds.
Don't re-check this every session, and never hand-edit the date — a stale date is the signal.

- **Deployment Storage is bytes at rest, NOT traffic.** Source + build output + build cache across
  every retained deployment. Bandwidth is metered separately (Fast Data Transfer, Edge Requests),
  so this warning says nothing about how much the site is being visited.
- 🔴 **Retention CAN be shortened — this note first said it could not.** The original claim here
  was that Hobby's 30-day cap "cannot be raised or lowered", and the whole case for a manual
  prune rested on it. The docs only say *capped*; the floor was an assumption and it was wrong.
  **Settings → Security → Deployment Retention Policy offers 30 days / 2 weeks / 1 week / 1 day**
  per state. Set 2026-09-14 to Canceled 1 day, Errored / Pre-Production / **Production 1 week** —
  Production is the only one that matters here (139 of 141 deployments; every push to `main` is a
  production build). So retention handles the routine case and the prune script is a **backstop**.
  Not 1 day, because the exceptions keep the last 20 production Ready regardless of age — ~5 days
  of rollback either way, so 1 day saves little and buys no safety.
- **~30 builds are protected permanently regardless of age** by retention's own exceptions (last
  10 created, last 20 production Ready, last 20 non-production Ready, production alias, live PR
  branch). No retention setting gets below that floor, which is why the script still exists.
- 🔴 **The red dashboard figure and the daily figure disagree BY DESIGN — do not chase the red
  one, and never tell Trey to "prune and watch Usage drop" (that advice was given here once and
  is wrong).** Vercel bills in GB-months: it records each project's **maximum stored amount per
  billing day** and **sums those days across the period**. So the dashboard total **only ever
  goes up within a cycle** — deleting cannot lower an already-banked day. Observed 2026-09-14:
  the dashboard read over 10 GB in the red while the same day's Usage drill-in read under 2 GB,
  down from ~7.5 GB pre-prune. Nothing was broken; the prune had worked. **Only the per-day
  figure responds to a prune.**
- 🔴 **NEVER run `vercel remove <project-name>`.** With a project name it **deletes the whole
  project** unless `--safe` is passed, and `--safe` only skips deployments holding an active
  preview URL or production domain — that is NOT the same guard as the retention exceptions, so it
  deletes recent builds too. `scripts/vercel-prune-deployments.mjs` deletes by explicit URL for
  exactly this reason, keeping the newest 30 with a hard 7-day age floor.
- Deletions are recoverable for 30 days under Settings → Security → Recently Deleted.

Full reasoning, measurements and the dedup finding: `VERCEL-DEPLOYMENTS.md`.

---

---

## Preferences moved here from PREFERENCES.md (2026-12-02)

- 2026-11-18 (Trey): the second repo (TreyLamb/trey-ops, private) holds personal tooling and data that is neither website nor Drive. astral-project is the website; it is not a database. New capture scripts, form fillers and personal data go to the second repo; documents go to Drive. See that repo's README for the layout and the migration list.

- 2026-11-26 (Trey: "we can't do a new push to astral project everytime i ask for something"): **a tool he uses again and again gets its content at run time** (paste, the clipboard, a link, the database), never by editing the repo and pushing for each use. One push to install the tool is fine; a push per use is a design bug.
