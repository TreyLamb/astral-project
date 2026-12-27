# webdesign.md — layout rules for this site

Counterpart to `gamedesign.md` and `featuredesign.md`. **Read this before
building or restyling any page layout.** These are not preferences to re-litigate
each session; they are settled decisions that keep getting re-broken.

---

## 1. Stop centring everything in a narrow column

**This has been raised three separate times and keeps coming back. It is the
single most common layout mistake made on this site.**

The default instinct — `max-width: 1200px; margin: 0 auto;` — wraps a page in
enormous dead margins on a wide monitor. Trey runs a wide display. A tool that
uses 55% of the screen and pads the other 45% with background is wasting the
screen, and it reads as an unfinished template.

**Rules:**

- **Tool and app pages get the full window.** Padding is a gutter (24px, see "How much gutter" below), not
  a design feature. No `max-width` on the outer shell of a working tool.
- **A `max-width` is only justified for long-form prose**, where line length
  genuinely affects readability (~70ch). An article page may centre. A dashboard,
  a table, a map, a tracker, a grid of cards may not.
- **If content does not fill the width, that is a content problem, not a reason
  to shrink the container.** Widen the grid, add columns, let tables breathe,
  give panels more room. Do not pad the sides to hide it.
- **Canvas-type pages (maps, editors, games) take essentially the whole
  viewport.** Chrome around them should be measured in tens of pixels, not
  hundreds. Target ≥95% of the window for the working surface.

Before shipping a layout, look at it at 1920px wide and ask what fraction of the
window is doing work. If the answer is "about half", it is wrong.

### How much gutter, exactly

Raised again 2026-08-14 on `/EFTsh`, which shipped with
`max-width: 1500px; margin: 0 auto`. The number is not a matter of taste:

- **24px of side padding, the `--ap-gutter` token in `src/index.css`** (Trey, 2026-12-27, when he
  picked the "Clean dark" base). It replaced the old 5–10px budget, which left content touching
  the window edge. Gaps between cards and panels are 24px too (`--ap-gap`). Anything with a
  `max-width` on the outer shell is still wrong. Story: `LESSONS.md`.
- **`width: 100%`, never `margin: 0 auto`.** Auto margins on a capped shell are
  exactly the pattern being banned. If you catch yourself writing
  `max-width: NNNNpx; margin: 0 auto;` on a shell, stop.
- This applies to the outer shell only. Inner panels, modals and prose blocks
  may still cap their own width where it genuinely helps.

---

## 1b. Responsive means fluid, not mobile-first

Pages should adapt to the screen they are on — **relative to the viewport**.
That is not the same as building everything for a phone and letting desktop
inherit the phone layout.

- **Design for the real screen first** (a wide desktop display), then let it
  reflow down. Don't design a 380px column and stretch it.
- **Prefer intrinsically fluid CSS over breakpoints**: `repeat(auto-fill,
  minmax(280px, 1fr))`, `flex-wrap`, `%`/`fr`/`vw` units, `clamp()`. A grid that
  reflows on its own beats three hand-written media queries.
- **Breakpoints are for genuine layout changes** — collapsing a two-column split
  into one, hiding a rail — not for re-specifying padding at every size.
- **A phone-sized layout must not leak upward.** Single-column stacks, giant tap
  targets and hidden columns belong inside a `max-width` media query, never in
  the base rules.

The test: the layout should look deliberate at 1920px AND usable at 400px,
without either one being a compromise made for the other.

---

## 1c. Body text size — the recurring failure this section exists to stop

**Raised again 2026-08-30, after it had already happened on roughly ten tools in a row.** The
pattern every time: headers, nav bars and chrome come out looking fine, and the actual body
copy — the paragraphs, notes and explanations someone is meant to sit and READ — ships at
11–14px. Nobody decides this on purpose; it's what `font-size: .75rem` /  `.8rem` / `.85rem`
default to look like when scattered across a stylesheet one declaration at a time with no floor
anyone is checking against. `/TKB` (and by inheritance `/TKB/afoqt`) was found with **thirteen**
separate `.8rem` declarations and **eleven** separate `.85rem` ones doing exactly this to its own
lesson prose, explanations and review text — the "questions" and "answers" a user is meant to
read closely, not skim.

**The floor, stated as numbers so it's checkable, not a feeling:**

- **Body/paragraph copy — anything meant to be READ, not glanced at — never below `1rem` (16px),
  and prefer `1.05–1.2rem` (17–19px) for anything long-form or explanation-heavy.** A worked
  explanation, a lesson paragraph, a card's descriptive text, an article body: this tier.
- **Secondary/meta text (timestamps, counts, small captions) floors at `0.85rem` (13.6px).**
  Below that is for badges and tags only, never for a sentence someone reads.
- **Tags, chips, and single-word labels may go to `0.75rem` (12px)** as the absolute floor —
  never smaller, and never applied to anything longer than a couple of words.
- **When in doubt, go bigger, not smaller.** The failure mode has been "too small" ten times in a
  row and "too large" essentially never — there is no evidence the other direction needs guarding.

**The reference implementation is `/EFTsh`** (`EftShopping.css`): `.eft-app` sets its own
`font-size: 19.5px` (17.5px before the 2026-12-17 +2px change) on the page's root container rather than leaving everything at the browser
default and hoping component-level `rem`s land somewhere reasonable. New tools should do the
same — set a real base size on the page's own top-level wrapper, not just on scattered leaf
elements — and Trey has explicitly signed off on EFT's resulting scale as "good" after iterating
on it. When extending an EXISTING tool's stylesheet, match its established scale rather than
inventing a smaller one for the new bit you're adding.

**On the mobile excuse specifically**: shrinking body text to make a layout survive a phone
screen is exactly the anti-pattern §1b above already bans, just applied to typography instead of
layout. The fix for "reads fine on desktop, cramped on mobile" is the same fluid-layout toolkit
already prescribed there — reflow, wrap, `clamp()`, a narrower single column — never a smaller
font. Nobody has asked for smaller text on a phone; several people have now complained about
smaller text on a DESKTOP monitor because a phone-safe size got shipped as the only size.

**Check this specifically before calling a layout done**: don't just glance at the headers and
nav — read a paragraph of the page's actual body content out loud at 100% zoom. If it's not
comfortable, the layout isn't done regardless of how the header looks.

- (2026-12-17) **Every text size on the site went up 2px** (Trey: *"across the whole website size up all text by 2px per
  item"*). The floors above move with it: body 18px (1.125rem), meta 15.6px (0.975rem), chips 14px (0.875rem). `body` is
  18px in `src/index.css`; `/EFTsh`'s root is 19.5px. Write new CSS at this scale.

---

## 1d. A list's stretchy column goes LAST, never first (2026-12-17)

Trey, on `/EFTsh/list`: *"there's a big ass gap in the middle of the screen, i do not understand why agents design this
way even though i get mad at them for it but they continue to."* The cause, every time: a row built as
`grid-template-columns: minmax(0, 1fr) 58px 118px 196px`. The NAME column takes all the spare width, so on a 1920px
screen the numbers land ~1,000px from the names they belong to.

- Size the name column to its content (cap it around 400px; ellipsis past that), put the numbers right after it, and
  give the leftover width to the LAST column (stations, notes) or to more useful columns.
- A list of short rows fits the left ~3/4 of a wide screen; the right quarter does something useful.
- Enforced by `tests/rowLayout.test.js` (a "row" class whose only stretchy column is the first one fails).

---

## 2. Chrome collapses; the working surface does not

On any page whose point is a large working surface:

- Menus, tab bars, filter panels, and stat strips are **collapsed by default**
  and open on demand. They overlay the surface rather than shrinking it.
- Nothing decorative gets permanent vertical space. A stat strip that is nice to
  glance at once is a setting, not a fixture.
- Collapse state persists, so a layout the user closed stays closed.
- Reference how mapgenie.io and the Tarkov wiki do it: full-bleed map, a thin
  floating rail, everything else behind a toggle.

---

## 3. One top bar per tool

**This is the standing pattern. Every tool follows it. Rolled out site-wide
2026-08-14 — do not reintroduce the two-bar layout on anything new.**

A tool that renders its own top bar must not ALSO show the global Astral Hub
navbar. Two stacked bars waste the most valuable band on the page and make the
tool look like it is embedded in something else.

The rule, in four parts:

1. **The tool's own bar is the only bar.** The global site nav is suppressed.
2. **The Astral Hub link is the first thing in that bar, far-left**, where the
   site logo would have been. Clicking it goes to `/`, exactly as the site logo
   does.
3. **It is styled by the tool, not by the hub.** `HubLink` renders with the
   near-styleless `.hub-link` class, which inherits font and colour from the bar
   it sits in. A tool that wants more control adds its own prefixed rule.
4. **The home page and bar-less pages keep the global navbar.** It is their only
   bar, and it already carries the logo far-left.

### How to apply it

```jsx
import HubLink from '../../components/HubLink';   // '../components/...' from src/pages/

<div className="yourtool-topbar">
  <HubLink className="yourtool-site-home" />      {/* FIRST child, always */}
  ...the rest of your bar...
</div>
```

Then add the route prefix to `OWN_TOPBAR_ROUTES` in
`src/components/Navbar.jsx`.

**Both steps or neither.** Suppressing the nav without adding the link strands
the user in a tool with no way out.

### Two layout cases

- **Flex-row bars** — the common case. `HubLink` goes in flow as the first
  child and needs no extra CSS.
- **Centred hero headers** (`text-align: center`, no flex row — stashmap,
  medaldex, POGO-ACCS) — a link in flow would push the title off-centre, so pass
  `className="hub-link-pinned"` and give the header `position: relative`. The
  link is then absolutely positioned top-left.

### Gated and loading screens count

If a tool returns early for a signed-out or loading state, **that branch needs
the link too**. MyMDB's sign-in screen was exactly this trap: it returns before
its top bar renders, so suppressing the site nav made it a dead end. Any early
`return` in a tool's render is a place a user can land.

---

## Preferences moved here from PREFERENCES.md (2026-12-02)

- **Every input must look like an input**: bordered, themed, with a visible placeholder. An unstyled box reads as a blank bar and he
  concludes the feature is missing (song looper B time, 2026-11-04). Screenshot new controls at phone width before saying done.

- **A button must do something in every view it appears in.** If it cannot, hide it or change its meaning for that view.
  Song page: every song tab (Air Force Song, Space Force Song, Airman's Creed) opens a player with a recording, never an empty one;
  give each a `videos` list in `SongMemorizer.jsx`. React keys must be unique across SIBLINGS (player vs editor shared `key="af"` and left a stale player behind). (2026-11-04)

- **Optional side panels (rails, stats columns) default OFF**; he turns them on. (2026-11-03)

- (2026-11-24) **Any page where he builds up temporary state gets a Quick erase:** one button, a dialog that lists exactly what
  will be erased with counts (ticked by default) and what is never erased, Yes or No, then an Undo.

- (2026-11-23) **A long filter or category list gets a Favorites group at the top**, filled by right-clicking an item.
  Favourites stay in their home group too (marked ★), so a tick in either place is the same filter.

- (2026-12-18) **A box or card with a checkbox ticks when clicked ANYWHERE on it**, not only on the little square (Trey, on
  the EFT quest tree: *"i want the WHOLE button to count as checking the box"*). Its details open from a small round "?"
  in the top-right corner, kept outside the label. On a pannable canvas a drag that starts on a box pans and must not
  tick it. Pattern: `QuestNode` in `src/pages/eftShopping/views/QuestTreeView.jsx`.

- 2026-11-30 (Trey: "the gray text you're using on this white background is impossible to read", then: "it was just the ONE section i menteioned was bad you didnt need to remake the whole damn thing"): **Change ONLY what he points at.** When he names one section, element or line, fix that and leave the rest of the page exactly as it was; do not restyle, recolour or rebuild the whole file. He liked the overall look. Text on white cards (the finals cards) is near-black, never pale gray. Before a global change (a shared colour variable, a theme), say so and ask.

- 2026-11-30 (Trey: "WHY DID YOU JUST RE-OPEN THE WHITE VERSION"): **Open a page in his browser only the FIRST time it is built, or when he asks.** After an edit or rebuild, say it is updated and where; do not reopen it (I reopened the finals brief on every edit). A page he asked to be dark or light stays that way; ask which file he means before changing a theme.

- 2026-11-30 (Trey, on the finals brief: "This is white. i dont have any dark modes on my computer"): **His plan and brief pages are DARK by default** (dark background, light text), set in the page itself, not through a system dark-mode switch (his computer has none). `trey-ops/briefs/finalsBrief.mjs` is dark now; make new brief pages dark the same way.

- 2026-11-30 (Trey, on the dark finals brief: "this general vibe is the general css i want for briefs moving forward. make a note somewhere"): **The brief theme is `trey-ops/briefs/briefTheme.css`** (dark page, light text, cards, course-colour stripes, red deadlines, red-outlined today, Sun-Sat calendar grid that turns into an agenda on a phone, one card per exam). Every new brief inlines THIS file (see `briefs/finalsBrief.mjs`: `<style>${THEME}</style>`); never write fresh CSS per brief, and change the look in that one file. Same rule for the week-by-week pages: dark, readable, calendar first.

- (2026-11-30) Pale highlights (light blue, light yellow) blend into a white page for him. Mark suggestions with a strong fill and force the text colour (dark purple pill with white text worked). When a piece has a length limit, every wording suggestion must shorten it or keep it the same length; anything that adds characters is flagged as a required fix or left out. He writes briefly on purpose.

- (2026-11-30) His browser is in DARK MODE. Design every HTML page for dark first (set data-theme=dark or force the brief theme colours), never rely on prefers-color-scheme light. On dark: no bright or pale fills behind text; mark things with underlines and coloured bold text (light blue #8fd0e6 suggestions, green #7ee2a8 accepted, red #ff9a90 problems). Screenshot the page with Playwright in dark mode and look at it before telling him it is fixed.
